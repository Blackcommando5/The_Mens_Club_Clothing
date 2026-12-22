"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Star, Upload, X } from "lucide-react";
import { CATEGORIES, type CatalogProduct } from "@/lib/catalog-data";
import { formatInr, getApparelGstRate } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import { saveProductFs } from "@/lib/firebase/firestore-service";
import {
  deleteStorageFileByUrl,
  uploadProductImage,
} from "@/lib/firebase/storage-service";

export function ProductEditorClient({
  product,
}: {
  product?: CatalogProduct;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const isNew = !product;

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [sku, setSku] = useState(product?.masterSku ?? "TMC-NEW-001");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product ? String(product.sellingPriceInr) : "1999");
  const [compareAt, setCompareAt] = useState(
    product?.compareAtInr ? String(product.compareAtInr) : ""
  );
  const [costPrice, setCostPrice] = useState(
    product ? String(product.costPriceInr) : ""
  );
  const [categorySlug, setCategorySlug] = useState(
    product?.categorySlug ?? CATEGORIES[0].slug
  );
  const [hsnCode, setHsnCode] = useState(product?.hsnCode ?? "6109");
  const [weightGrams, setWeightGrams] = useState(
    product ? String(product.weightGrams) : "450"
  );
  const [saved, setSaved] = useState(false);
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [uploadingPct, setUploadingPct] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [saving, setSaving] = useState(false);
  const gstSlab = getApparelGstRate(Number(price) || 0);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    try {
      for (const file of files) {
        setUploadingPct(0);
        const url = await uploadProductImage(sku, file, (pct) => setUploadingPct(pct));
        setImages((prev) => [...prev, url]);
      }
      showToast(`Uploaded ${files.length} garment photo${files.length > 1 ? "s" : ""} ✓`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Upload failed (check Firebase Storage)",
        "error"
      );
    } finally {
      setUploadingPct(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function promoteToMain(idx: number) {
    setImages((prev) => {
      const picked = prev[idx];
      return [picked, ...prev.filter((_, i) => i !== idx)];
    });
    showToast("Updated main garment photo");
  }

  async function removeImage(idx: number) {
    const target = images[idx];
    setImages((prev) => prev.filter((_, i) => i !== idx));
    await deleteStorageFileByUrl(target);
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const chosenCat =
      CATEGORIES.find((c) => c.slug === categorySlug) ?? CATEGORIES[0];
    const finalSlug =
      slug.trim() ||
      name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    const payload: CatalogProduct = {
      id: product?.id ?? `prod-${Date.now()}`,
      slug: finalSlug || `garment-${Date.now()}`,
      masterSku: sku.trim().toUpperCase(),
      name: name.trim(),
      categorySlug: chosenCat.slug,
      categoryName: chosenCat.name,
      groupName: chosenCat.groupName,
      collection: product?.collection ?? "Drop 04 — Obsidian Archive",
      badge: product?.badge ?? "NEW DROP",
      description: description.trim() || "Heavyweight architectural men's garment.",
      fit: product?.fit ?? "Relaxed Boxy",
      fabric: product?.fabric ?? "100% Combed Heavyweight Cotton",
      finish: product?.finish ?? "Enzyme-washed matte",
      careInstructions: product?.careInstructions ?? "Cold wash inside out.",
      modelInfo: product?.modelInfo ?? "Model is 6'0\" wearing Size L",
      hsnCode: hsnCode.trim() || "6109",
      gstRatePercent: gstSlab === 5 ? 5 : 12,
      sellingPriceInr: Number(price) || 1999,
      compareAtInr: compareAt ? Number(compareAt) : undefined,
      costPriceInr: Number(costPrice) || 600,
      weightGrams: Number(weightGrams) || 450,
      sizeSystem: chosenCat.sizeSystem,
      images: images.length > 0 ? images : ["/images/prod-obsidian-tee.jpg"],
      rating: product?.rating ?? 5.0,
      reviewCount: product?.reviewCount ?? 0,
      tags: product?.tags ?? ["FW26", "Drop 04"],
      status: "PUBLISHED",
      variants:
        product?.variants?.length
          ? product.variants
          : [
              {
                sku: `${sku.trim().toUpperCase()}-BLK-${chosenCat.sizeSystem === "WAIST" ? "32" : "L"}`,
                colorName: "Matte Black",
                colorHex: "#191919",
                size: chosenCat.sizeSystem === "WAIST" ? "32" : "L",
                stockQty: 20,
                lowStockThreshold: 5,
              },
            ],
    };

    try {
      await saveProductFs(payload);
      setSaved(true);
      showToast(
        isNew
          ? `Created "${payload.name}" in Firestore ✓`
          : `Saved "${payload.name}" to Firestore ✓`
      );
      if (isNew) {
        setTimeout(() => router.push("/admin/products"), 600);
      } else {
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to save (check staff role)",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handlePublish} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2e2e2e] pb-5">
        <div>
          <p className="font-mono text-[10px] text-neutral-400">
            <Link href="/admin/products" className="hover:text-[#d6ff00]">
              PRODUCTS
            </Link>{" "}
            / {isNew ? "NEW GARMENT" : `EDIT ${product.masterSku}`}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            {name || "NEW MEN'S GARMENT"}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/products"
            className="border border-[#2e2e2e] bg-[#191919] px-4 py-2.5 font-mono text-xs font-bold text-neutral-300"
          >
            DISCARD
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-1.5 bg-[#d6ff00] px-6 py-2.5 font-mono text-xs font-bold text-[#101010] hover:bg-[#c5eb00] disabled:opacity-60"
          >
            {saved && <Check className="h-4 w-4" />}
            {saving
              ? "SAVING..."
              : saved
                ? "SAVED TO FIRESTORE"
                : isNew
                  ? "CREATE PRODUCT"
                  : "SAVE CHANGES"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <div className="border border-[#2e2e2e] bg-[#191919] p-5 sm:p-6">
            <h2 className="font-display text-2xl font-bold">
              1. BASIC INFORMATION &amp; DESCRIPTION
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="font-mono text-[11px] text-neutral-400">
                  PRODUCT NAME *
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Heavyweight Relaxed Poplin Shirt"
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 text-sm focus:border-[#d6ff00] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-mono text-[11px] text-neutral-400">
                    URL SLUG
                  </label>
                  <input
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="heavyweight-poplin-shirt"
                    className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 font-mono text-xs focus:border-[#d6ff00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-mono text-[11px] text-neutral-400">
                    MASTER SKU
                  </label>
                  <input
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 font-mono text-xs focus:border-[#d6ff00] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="font-mono text-[11px] text-neutral-400">
                  GARMENT DESCRIPTION
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe fabric GSM, fit drape, stitching & hardware..."
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 text-sm focus:border-[#d6ff00] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="border border-[#2e2e2e] bg-[#191919] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-bold">2. GARMENT MEDIA</h2>
              <span className="font-mono text-[10px] text-neutral-400">
                FIREBASE STORAGE // MAX 8 MB • JPG / PNG / WEBP
              </span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {images.map((img, i) => (
                <div
                  key={`${img}-${i}`}
                  className="group relative aspect-[3/4] overflow-hidden border border-[#d6ff00]/60 bg-[#101010]"
                >
                  <Image src={img} alt={name || "Garment"} fill className="object-cover object-top" />
                  <span className="absolute left-2 top-2 bg-[#d6ff00] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#101010]">
                    {i === 0 ? "MAIN" : `0${i + 1}`}
                  </span>
                  <div className="absolute right-1.5 top-1.5 flex gap-1 opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100">
                    {i > 0 && (
                      <button
                        type="button"
                        onClick={() => promoteToMain(i)}
                        title="Set as main image"
                        className="border border-[#2e2e2e] bg-[#101010]/90 p-1 text-[#d6ff00] hover:border-[#d6ff00]"
                      >
                        <Star className="h-3 w-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void removeImage(i)}
                      title="Remove image"
                      className="border border-[#2e2e2e] bg-[#101010]/90 p-1 text-[#ef4444] hover:border-[#ef4444]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                disabled={uploadingPct !== null}
                onClick={() => fileInputRef.current?.click()}
                className="flex aspect-[3/4] flex-col items-center justify-center gap-2 border border-dashed border-[#404040] bg-[#101010] font-mono text-[10px] text-neutral-400 hover:border-[#d6ff00] hover:text-[#d6ff00] disabled:opacity-60"
              >
                <Upload className="h-5 w-5" />
                {uploadingPct !== null ? `UPLOADING ${uploadingPct}%` : "ADD VIEW"}
              </button>
            </div>
          </div>

          <div className="border border-[#2e2e2e] bg-[#191919] p-5 sm:p-6">
            <h2 className="font-display text-2xl font-bold">
              3. INR PRICING, GST SLAB &amp; VARIANT MATRIX
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <label className="font-mono text-[10px] text-neutral-400">
                  SELLING PRICE (₹)
                </label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-400">
                  MRP / COMPARE (₹)
                </label>
                <input
                  type="number"
                  value={compareAt}
                  onChange={(e) => setCompareAt(e.target.value)}
                  placeholder="Optional"
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-400">
                  COST PRICE (₹)
                </label>
                <input
                  type="number"
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value)}
                  placeholder="e.g. 680"
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-400">
                  AUTO GST SLAB
                </label>
                <div className="mt-1.5 border border-[#d6ff00]/50 bg-[#101010] px-3 py-2 font-mono text-xs font-bold text-[#d6ff00]">
                  Apparel GST {gstSlab}%
                </div>
              </div>
            </div>

            {product ? (
              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[540px] font-mono text-xs">
                  <thead>
                    <tr className="border-b border-[#2e2e2e] text-left text-[10px] text-neutral-400">
                      <th className="py-2">COLOR / SIZE</th>
                      <th className="py-2">VARIANT SKU</th>
                      <th className="py-2">PRICE</th>
                      <th className="py-2">STOCK</th>
                      <th className="py-2">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2e2e2e]">
                    {product.variants.map((v) => (
                      <tr key={v.sku}>
                        <td className="py-2.5 text-white">
                          {v.colorName} / {v.size}
                        </td>
                        <td className="py-2.5 text-neutral-400">{v.sku}</td>
                        <td className="py-2.5 text-white">{formatInr(Number(price) || 0)}</td>
                        <td className="py-2.5 font-bold text-white">{v.stockQty}</td>
                        <td className="py-2.5">
                          <span
                            className={
                              v.stockQty === 0
                                ? "text-[#ef4444]"
                                : v.stockQty <= v.lowStockThreshold
                                  ? "text-amber-400"
                                  : "text-[#22c55e]"
                            }
                          >
                            {v.stockQty === 0
                              ? "SOLD OUT"
                              : v.stockQty <= v.lowStockThreshold
                                ? "LOW STOCK"
                                : "ACTIVE"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-5 border border-dashed border-[#404040] bg-[#101010] p-4 font-mono text-[11px] text-neutral-400">
                Save basic info to auto-generate Color × Size variants (Alpha S–XL for tops / Waist 28–36 for bottoms).
              </p>
            )}
          </div>
        </div>

        <div className="space-y-6 xl:col-span-4">
          <div className="border border-[#2e2e2e] bg-[#191919] p-5">
            <h2 className="font-display text-2xl font-bold">
              PUBLISHING &amp; ORGANIZATION
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="font-mono text-[10px] text-neutral-400">STATUS</label>
                <select
                  defaultValue={product?.status ?? "DRAFT"}
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 text-xs"
                >
                  <option value="PUBLISHED">Published (Live)</option>
                  <option value="DRAFT">Draft</option>
                </select>
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-400">
                  CLOTHING CATEGORY
                </label>
                <select
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 text-xs"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-400">
                  HSN CODE (INDIA)
                </label>
                <input
                  value={hsnCode}
                  onChange={(e) => setHsnCode(e.target.value)}
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>
          </div>

          <div className="border border-[#2e2e2e] bg-[#191919] p-5">
            <h2 className="font-display text-2xl font-bold">SHIPPING &amp; SEO</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="font-mono text-[10px] text-neutral-400">
                  PACKAGE WEIGHT (GRAMS)
                </label>
                <input
                  type="number"
                  value={weightGrams}
                  onChange={(e) => setWeightGrams(e.target.value)}
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-400">
                  META TITLE
                </label>
                <input
                  defaultValue={
                    product ? `${product.name} | THE_MENS_CLUB India` : ""
                  }
                  placeholder="Garment Name | THE_MENS_CLUB India"
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
