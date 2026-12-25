import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from "firebase/storage";
import { getFirebaseStorage } from "@/lib/firebase/client";

const MAX_PRODUCT_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB input limit (matches storage.rules)
const MAX_RETURN_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB input limit (matches storage.rules)

// Auto-optimize uploads to WebP for fast customer storefront loading
const PRODUCT_MAX_WIDTH = 1200;
const PRODUCT_MAX_HEIGHT = 1600;
const RETURN_MAX_DIMENSION = 1200;
const WEBP_QUALITY = 0.8;

function sanitizeBaseName(name: string): string {
  const withoutExt = name.replace(/\.[^.]+$/, "");
  const clean = withoutExt.toLowerCase().replace(/[^a-z0-9_-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  return clean || "image";
}

function getExtensionForMime(mime: string, fallbackName: string): string {
  if (mime === "image/webp") return "webp";
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/png") return "png";
  if (mime === "image/avif") return "avif";
  const match = fallbackName.toLowerCase().match(/\.([a-z0-9]+)$/);
  return match ? match[1] : "webp";
}

function validateImageFile(file: File, maxBytes: number): void {
  if (!file.type.startsWith("image/")) {
    throw new Error("Only image files (JPG, PNG, WebP, AVIF) are allowed.");
  }
  if (file.size > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    throw new Error(`Image must be smaller than ${maxMb} MB.`);
  }
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image for optimization."));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Resizes and converts any uploaded photo to compressed WebP in the browser
 * before uploading to Firebase Storage (cuts typical 2-5 MB photos down to ~60-150 KB).
 */
async function optimizeImageToWebp(
  file: File,
  maxWidth: number,
  maxHeight: number,
  quality = WEBP_QUALITY
): Promise<{ blob: Blob; contentType: string; ext: string }> {
  // Skip animated GIFs and vector SVGs
  if (
    typeof window === "undefined" ||
    file.type === "image/gif" ||
    file.type === "image/svg+xml"
  ) {
    return {
      blob: file,
      contentType: file.type,
      ext: getExtensionForMime(file.type, file.name),
    };
  }

  try {
    const img = await loadImageElement(file);
    const scale = Math.min(1, maxWidth / img.naturalWidth, maxHeight / img.naturalHeight);
    const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
    const targetH = Math.max(1, Math.round(img.naturalHeight * scale));

    // If it's already a small WebP within dimensions, upload directly
    if (file.type === "image/webp" && scale === 1 && file.size <= 200 * 1024) {
      return { blob: file, contentType: "image/webp", ext: "webp" };
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return {
        blob: file,
        contentType: file.type,
        ext: getExtensionForMime(file.type, file.name),
      };
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Prefer WebP; fall back to JPEG if browser cannot encode WebP
    let blob = await canvasToBlob(canvas, "image/webp", quality);
    let contentType = "image/webp";
    if (!blob || blob.type !== "image/webp") {
      blob = await canvasToBlob(canvas, "image/jpeg", quality);
      contentType = "image/jpeg";
    }

    if (!blob) {
      return {
        blob: file,
        contentType: file.type,
        ext: getExtensionForMime(file.type, file.name),
      };
    }

    // If input was already WebP and canvas output is somehow larger, keep original
    if (file.type === "image/webp" && scale === 1 && blob.size >= file.size) {
      return { blob: file, contentType: "image/webp", ext: "webp" };
    }

    return {
      blob,
      contentType,
      ext: contentType === "image/webp" ? "webp" : "jpg",
    };
  } catch {
    // Graceful fallback to original file if browser decoding fails
    return {
      blob: file,
      contentType: file.type,
      ext: getExtensionForMime(file.type, file.name),
    };
  }
}

function uploadWithProgress(
  path: string,
  data: Blob,
  contentType: string,
  onProgress?: (percent: number) => void
): Promise<string> {
  const storage = getFirebaseStorage();
  if (!storage) {
    throw new Error("Firebase Storage is not configured.");
  }

  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path);
    const task = uploadBytesResumable(storageRef, data, {
      contentType,
      cacheControl: "public,max-age=31536000,immutable",
    });

    task.on(
      "state_changed",
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          onProgress(
            Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
          );
        }
      },
      (err) => reject(err),
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function uploadProductImage(
  masterSku: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  validateImageFile(file, MAX_PRODUCT_IMAGE_BYTES);
  const optimized = await optimizeImageToWebp(
    file,
    PRODUCT_MAX_WIDTH,
    PRODUCT_MAX_HEIGHT,
    WEBP_QUALITY
  );
  const safeSku = (masterSku || "draft").toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  const path = `products/${safeSku}/${Date.now()}-${sanitizeBaseName(file.name)}.${optimized.ext}`;
  return uploadWithProgress(path, optimized.blob, optimized.contentType, onProgress);
}

export async function uploadReturnProofImage(
  userId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  validateImageFile(file, MAX_RETURN_IMAGE_BYTES);
  const optimized = await optimizeImageToWebp(
    file,
    RETURN_MAX_DIMENSION,
    RETURN_MAX_DIMENSION,
    WEBP_QUALITY
  );
  const path = `returns/${userId}/${Date.now()}-${sanitizeBaseName(file.name)}.${optimized.ext}`;
  return uploadWithProgress(path, optimized.blob, optimized.contentType, onProgress);
}

export async function deleteStorageFileByUrl(url: string): Promise<void> {
  const storage = getFirebaseStorage();
  if (!storage || !url.includes("firebasestorage.googleapis.com")) return;
  try {
    const fileRef = ref(storage, url);
    await deleteObject(fileRef);
  } catch {
    // ignore if file already removed or external/local asset
  }
}
