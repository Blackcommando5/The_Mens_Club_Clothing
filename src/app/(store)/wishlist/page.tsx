"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { CatalogProduct } from "@/lib/catalog-data";
import { listProductsFs } from "@/lib/firebase/firestore-service";
import { useCartStore } from "@/store/cart-store";
import { formatInr } from "@/lib/utils";

export default function WishlistPage() {
  const [mounted, setMounted] = useState(false);
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const wishlistSlugs = useCartStore((s) => s.wishlistSlugs);
  const toggleWishlist = useCartStore((s) => s.toggleWishlist);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    setMounted(true);
    let active = true;
    void listProductsFs(false).then((rows) => {
      if (active) setProducts(rows);
    });
    return () => {
      active = false;
    };
  }, []);

  const savedProducts = mounted
    ? products.filter((p) => wishlistSlugs.includes(p.slug))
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
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e5e5e5] pb-6">
        <div>
          <p className="font-mono text-[11px] font-bold tracking-widest text-black">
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
            className="bg-black px-6 py-3 font-mono text-xs font-bold text-white hover:bg-neutral-800"
          >
            ADD ALL AVAILABLE TO BAG
          </button>
        )}
      </div>

      {savedProducts.length === 0 ? (
        <div className="mt-10 border border-dashed border-[#bdbdbd] bg-[#f5f5f5] px-6 py-16 text-center">
          <p className="font-mono text-xs font-bold text-black">0 SAVED GARMENTS</p>
          <h2 className="mt-2 font-display text-3xl font-bold">
            YOUR ARCHIVE IS EMPTY
          </h2>
          <p className="mt-2 text-sm text-neutral-500">
            Tap the heart icon on any shirt, tee, cargo, or jacket to save it here.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block bg-black px-7 py-3 font-mono text-xs font-bold text-white"
          >
            BROWSE CATALOG
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {savedProducts.map((p) => {
            const avail = p.variants.find((v) => v.stockQty > 0);
            return (
              <div key={p.id} className="border border-[#e5e5e5] bg-[#f5f5f5]">
                <div className="relative aspect-[3/4] overflow-hidden bg-[#fafafa]">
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
                    className="absolute right-2.5 top-2.5 border border-[#e5e5e5] bg-white/90 p-1.5 text-black hover:border-black hover:text-black"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="p-4">
                  <div className="font-mono text-[10px] text-neutral-500">
                    SKU: {p.masterSku}
                  </div>
                  <Link
                    href={`/product/${p.slug}`}
                    className="mt-1 block text-sm font-semibold hover:text-black"
                  >
                    {p.name}
                  </Link>
                  <div className="mt-1 font-mono text-sm font-bold text-black">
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
                    className="mt-4 w-full bg-black py-2.5 font-mono text-xs font-bold text-white disabled:bg-[#e5e5e5] disabled:text-neutral-500"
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
