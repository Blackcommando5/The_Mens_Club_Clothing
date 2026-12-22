"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { PRODUCTS } from "@/lib/catalog-data";
import { useCartStore } from "@/store/cart-store";
import { formatInr } from "@/lib/utils";

export default function WishlistPage() {
  const [mounted, setMounted] = useState(false);
  const wishlistSlugs = useCartStore((s) => s.wishlistSlugs);
  const toggleWishlist = useCartStore((s) => s.toggleWishlist);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => setMounted(true), []);

  const savedProducts = mounted
    ? PRODUCTS.filter((p) => wishlistSlugs.includes(p.slug))
    : [];

  function addAllAvailable() {
    for (const p of savedProducts) {
      const v = p.variants.find((x) => x.stockQty > 0);
      if (v) {
        addItem({
          variantSku: v.sku,
          productSlug: p.slug,
          productName: p.name,
          image: p.images[0],
          colorName: v.colorName,
          size: v.size,
          unitPriceInr: p.sellingPriceInr,
          gstRatePercent: p.gstRatePercent,
        });
      }
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2e2e2e] pb-6">
        <div>
          <p className="font-mono text-[11px] font-bold tracking-widest text-[#d6ff00]">
            SAVED ARCHIVE // {savedProducts.length} PIECES
          </p>
          <h1 className="mt-1 font-display text-4xl font-bold sm:text-5xl">
            MY WISHLIST
          </h1>
        </div>
        {savedProducts.length > 0 && (
          <button
            type="button"
            onClick={addAllAvailable}
            className="bg-[#d6ff00] px-6 py-3 font-mono text-xs font-bold text-[#101010] hover:bg-[#c5eb00]"
          >
            ADD ALL AVAILABLE TO BAG
          </button>
        )}
      </div>

      {savedProducts.length === 0 ? (
        <div className="mt-10 border border-dashed border-[#404040] bg-[#191919] px-6 py-16 text-center">
          <p className="font-mono text-xs font-bold text-[#d6ff00]">0 SAVED GARMENTS</p>
          <h2 className="mt-2 font-display text-3xl font-bold">
            YOUR ARCHIVE IS EMPTY
          </h2>
          <p className="mt-2 text-sm text-neutral-400">
            Tap the heart icon on any shirt, tee, cargo, or jacket to save it here.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block bg-[#d6ff00] px-7 py-3 font-mono text-xs font-bold text-[#101010]"
          >
            BROWSE CATALOG
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {savedProducts.map((p) => {
            const avail = p.variants.find((v) => v.stockQty > 0);
            return (
              <div key={p.id} className="border border-[#2e2e2e] bg-[#191919]">
                <div className="relative aspect-[3/4] overflow-hidden bg-[#141414]">
                  <Link href={`/product/${p.slug}`}>
                    <Image
                      src={p.images[0]}
                      alt={p.name}
                      fill
                      className="object-cover object-top"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(p.slug)}
                    aria-label="Remove from wishlist"
                    className="absolute right-2.5 top-2.5 border border-[#2e2e2e] bg-[#101010]/85 p-1.5 text-white hover:border-[#ef4444] hover:text-[#ef4444]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="p-4">
                  <div className="font-mono text-[10px] text-neutral-400">
                    SKU: {p.masterSku}
                  </div>
                  <Link
                    href={`/product/${p.slug}`}
                    className="mt-1 block text-sm font-semibold hover:text-[#d6ff00]"
                  >
                    {p.name}
                  </Link>
                  <div className="mt-1 font-mono text-sm font-bold text-[#d6ff00]">
                    {formatInr(p.sellingPriceInr)}
                  </div>
                  <button
                    type="button"
                    disabled={!avail}
                    onClick={() => {
                      if (!avail) return;
                      addItem({
                        variantSku: avail.sku,
                        productSlug: p.slug,
                        productName: p.name,
                        image: p.images[0],
                        colorName: avail.colorName,
                        size: avail.size,
                        unitPriceInr: p.sellingPriceInr,
                        gstRatePercent: p.gstRatePercent,
                      });
                    }}
                    className="mt-4 w-full bg-[#d6ff00] py-2.5 font-mono text-xs font-bold text-[#101010] disabled:bg-[#282828] disabled:text-neutral-500"
                  >
                    {avail ? `MOVE TO BAG (${avail.size})` : "OUT OF STOCK"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
