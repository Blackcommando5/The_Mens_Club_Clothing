"use client";

import Image from "next/image";
import { useState } from "react";
import { ShoppingBag, X } from "lucide-react";
import { PRODUCTS } from "@/lib/catalog-data";
import { useCartStore } from "@/store/cart-store";
import { useToast } from "@/components/ui/ToastProvider";
import { formatInr } from "@/lib/utils";

const BUNDLE_ITEMS = [
  { product: PRODUCTS[2], label: "OVERLAYER", sizes: ["M", "L", "XL"] },
  { product: PRODUCTS[0], label: "BASE TEE", sizes: ["S", "M", "L"] },
  { product: PRODUCTS[1], label: "CARGO PANT", sizes: ["30", "32", "34"] },
];

export function BundleFitButton() {
  const [open, setOpen] = useState(false);
  const [sizes, setSizes] = useState<string[]>(["L", "L", "32"]);
  const addItem = useCartStore((s) => s.addItem);
  const { showToast } = useToast();

  function addBundle() {
    BUNDLE_ITEMS.forEach((b, idx) => {
      const targetSize = sizes[idx];
      const v =
        b.product.variants.find((x) => x.size === targetSize && x.stockQty > 0) ??
        b.product.variants.find((x) => x.stockQty > 0);
      if (v) {
        addItem({
          variantSku: v.sku,
          productSlug: b.product.slug,
          productName: b.product.name,
          image: b.product.images[0],
          colorName: v.colorName,
          size: v.size,
          unitPriceInr: b.product.sellingPriceInr,
          gstRatePercent: b.product.gstRatePercent,
        });
      }
    });
    showToast("3-Piece Monolith Fit added to bag ✓");
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-7 inline-flex items-center justify-center bg-[#d6ff00] px-8 py-3.5 font-mono text-xs font-bold tracking-wider text-[#101010] hover:bg-[#c5eb00]"
      >
        SHOP THE COMPLETE FIT
      </button>

      {open && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl border border-[#2e2e2e] bg-[#191919] p-6">
            <div className="flex items-start justify-between border-b border-[#2e2e2e] pb-4">
              <div>
                <p className="font-mono text-[10px] font-bold text-[#d6ff00]">
                  LOOK 07 // 3-PIECE OUTFIT BUILDER
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold">
                  THE CONCRETE MONOLITH
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="border border-[#2e2e2e] bg-[#202020] p-2 hover:border-[#d6ff00]"
                aria-label="Close bundle modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 divide-y divide-[#2e2e2e]">
              {BUNDLE_ITEMS.map((item, idx) => (
                <div key={item.product.id} className="flex items-center gap-4 py-3.5">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden border border-[#2e2e2e]">
                    <Image
                      src={item.product.images[0]}
                      alt={item.product.name}
                      fill
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="font-mono text-[10px] text-[#d6ff00]">{item.label}</div>
                    <div className="text-sm font-semibold">{item.product.name}</div>
                    <div className="font-mono text-xs text-neutral-400">
                      {formatInr(item.product.sellingPriceInr)}
                    </div>
                  </div>
                  <select
                    value={sizes[idx]}
                    onChange={(e) => {
                      const next = [...sizes];
                      next[idx] = e.target.value;
                      setSizes(next);
                    }}
                    className="border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-xs focus:border-[#d6ff00] focus:outline-none"
                  >
                    {item.sizes.map((sz) => (
                      <option key={sz} value={sz}>
                        {sz}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#2e2e2e] pt-4 font-mono">
              <div>
                <div className="text-[10px] text-neutral-400">BUNDLE TOTAL</div>
                <div className="text-xl font-bold text-[#d6ff00]">{formatInr(8499)}</div>
              </div>
              <button
                type="button"
                onClick={addBundle}
                className="flex items-center gap-2 bg-[#d6ff00] px-6 py-3 text-xs font-bold text-[#101010] hover:bg-[#c5eb00]"
              >
                <ShoppingBag className="h-4 w-4" /> ADD 3-PIECE FIT
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
