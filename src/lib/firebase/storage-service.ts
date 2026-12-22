import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from "firebase/storage";
import { getFirebaseStorage } from "@/lib/firebase/client";

const MAX_PRODUCT_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB (matches storage.rules)
const MAX_RETURN_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB (matches storage.rules)

function sanitizeFilename(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9._-]/g, "-");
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

function uploadWithProgress(
  path: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  const storage = getFirebaseStorage();
  if (!storage) {
    throw new Error("Firebase Storage is not configured.");
  }

  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path);
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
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
  const safeSku = (masterSku || "draft").toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  const path = `products/${safeSku}/${Date.now()}-${sanitizeFilename(file.name)}`;
  return uploadWithProgress(path, file, onProgress);
}

export async function uploadReturnProofImage(
  userId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  validateImageFile(file, MAX_RETURN_IMAGE_BYTES);
  const path = `returns/${userId}/${Date.now()}-${sanitizeFilename(file.name)}`;
  return uploadWithProgress(path, file, onProgress);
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
