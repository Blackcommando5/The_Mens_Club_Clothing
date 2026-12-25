"use client";

import Image from "next/image";
import { useState } from "react";
import { ShoppingBag, X } from "lucide-react";
import { PRODUCTS, type CatalogProduct } from "@/lib/catalog-data";
import { useCartStore } from "@/store/cart-store";
import { useToast } from "@/components/ui/ToastProvider";
import { formatInr } from "@/lib/utils";

const SLOT_LABELS = ["OVERLAYER", "BASE PIECE", "BOTTOMS"];

export function BundleFitButton({
  title = "THE CONCRETE MONOLITH",
  eyebrow = "LOOK 07 // 3-PIECE OUTFIT BUILDER",
  bundlePriceInr = 8499,
  bundleProducts,
}: {
  title?: string;
  eyebrow?: string;
  bundlePriceInr?: number;
  bundleProducts?: CatalogProduct[];
}) {
  const [open, setOpen] = useState(false);

  const resolvedProducts =
    bundleProducts && bundleProducts.length > 0
      ? bundleProducts
      : [PRODUCTS[2], PRODUCTS[0], PRODUCTS[1]].filter(Boolean);

  const [sizes, setSizes] = useState<string[]>(() =>
    resolvedProducts.map(
      (p) =>
        p.variants.find((v) => v.stockQty > 0)?.size ??
        p.variants[0]?.size ??
        "L"
    )
  );
  const addItem = useCartStore((s) => s.addItem);
  const { showToast } = useToast();

  function addBundle() {
    resolvedProducts.forEach((product, idx) => {
      const targetSize = sizes[idx];
      const v =
        product.variants.find((x) => x.size === targetSize && x.stockQty > 0) ??
        product.variants.find((x) => x.stockQty > 0);
      if (v) {
        addItem({
          variantSku: v.sku,
          productSlug: product.slug,
          productName: product.name,
          image: product.images[0],
          colorName: v.colorName,
          size: v.size,
          unitPriceInr: product.sellingPriceInr,
          gstRatePercent: product.gstRatePercent,
        });
      }
    });
    showToast(`${resolvedProducts.length}-Piece Fit added to bag ✓`);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-7 inline-flex items-center justify-center bg-black px-8 py-3.5 font-mono text-xs font-bold tracking-wider text-white hover:bg-neutral-800"
      >
        SHOP THE COMPLETE FIT
      </button>

      {open && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl border border-[#e5e5e5] bg-[#f5f5f5] p-6">
            <div className="flex items-start justify-between border-b border-[#e5e5e5] pb-4">
              <div>
                <p className="font-mono text-[10px] font-bold text-black">
                  {eyebrow}
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold">{title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="border border-[#e5e5e5] bg-[#efefef] p-2 hover:border-black"
                aria-label="Close bundle modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 divide-y divide-[#e5e5e5]">
              {resolvedProducts.map((product, idx) => {
                const availableSizes = Array.from(
                  new Set(product.variants.map((v) => v.size))
                );
                return (
                  <div key={product.id} className="flex items-center gap-4 py-3.5">
                    <div className="relative h-20 w-16 shrink-0 overflow-hidden border border-[#e5e5e5]">
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className="object-cover object-top"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="font-mono text-[10px] text-black">
                        {SLOT_LABELS[idx] ?? `PIECE 0${idx + 1}`}
                      </div>
                      <div className="text-sm font-semibold">{product.name}</div>
                      <div className="font-mono text-xs text-neutral-500">
                        {formatInr(product.sellingPriceInr)}
                      </div>
                    </div>
                    <select
                      value={sizes[idx] ?? availableSizes[0] ?? "L"}
                      onChange={(e) => {
                        const next = [...sizes];
                        next[idx] = e.target.value;
                        setSizes(next);
                      }}
                      className="border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs focus:border-black focus:outline-none"
                    >
                      {availableSizes.map((sz) => (
                        <option key={sz} value={sz}>
                          {sz}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#e5e5e5] pt-4 font-mono">
              <div>
                <div className="text-[10px] text-neutral-500">BUNDLE TOTAL</div>
                <div className="text-xl font-bold text-black">
                  {formatInr(bundlePriceInr)}
                </div>
              </div>
              <button
                type="button"
                onClick={addBundle}
                className="flex items-center gap-2 bg-black px-6 py-3 text-xs font-bold text-white hover:bg-neutral-800"
              >
                <ShoppingBag className="h-4 w-4" /> ADD {resolvedProducts.length}-PIECE FIT
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
