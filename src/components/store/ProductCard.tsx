"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Check } from "lucide-react";
import { useState, useEffect } from "react";
import type { CatalogProduct } from "@/lib/catalog-data";
import { calcDiscountPercent, cn, formatInr } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";

export function ProductCard({ product }: { product: CatalogProduct }) {
  const [mounted, setMounted] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);

  const wishlistSlugs = useCartStore((s) => s.wishlistSlugs);
  const toggleWishlist = useCartStore((s) => s.toggleWishlist);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => setMounted(true), []);

  const isSaved = mounted && wishlistSlugs.includes(product.slug);
  const discount = calcDiscountPercent(product.sellingPriceInr, product.compareAtInr);

  // Unique colors & sizes for display
  const uniqueColors = Array.from(
    new Map(product.variants.map((v) => [v.colorName, v])).values()
  );
  const uniqueSizes = Array.from(new Set(product.variants.map((v) => v.size)));
  const firstInStock = product.variants.find((v) => v.stockQty > 0);

  function handleQuickAdd() {
    if (!firstInStock) return;
    addItem({
      variantSku: firstInStock.sku,
      productSlug: product.slug,
      productName: product.name,
      image: product.images[0],
      colorName: firstInStock.colorName,
      size: firstInStock.size,
      unitPriceInr: product.sellingPriceInr,
      gstRatePercent: product.gstRatePercent,
    });
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1200);
  }

  return (
    <article className="group flex flex-col border border-[#2e2e2e] bg-[#191919] transition hover:border-[#404040]">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#141414]">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover object-top transition duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        {product.badge && (
          <span
            className={cn(
              "absolute left-2.5 top-2.5 px-2 py-1 font-mono text-[10px] font-bold tracking-wider",
              product.badge === "LIMITED"
                ? "border border-[#d6ff00]/60 bg-[#101010]/90 text-[#d6ff00]"
                : "bg-[#d6ff00] text-[#101010]"
            )}
          >
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product.slug)}
          aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
          className={cn(
            "absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center border transition",
            isSaved
              ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
              : "border-[#2e2e2e] bg-[#101010]/85 text-white hover:border-[#d6ff00]"
          )}
        >
          <Heart className={cn("h-3.5 w-3.5", isSaved && "fill-current")} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-mono text-[10px] tracking-wider text-neutral-400">
            {product.categoryName.toUpperCase()}
          </span>
          <div className="flex items-center gap-1">
            {uniqueColors.map((c) => (
              <span
                key={c.colorName}
                title={c.colorName}
                className="h-2.5 w-2.5 rounded-full border border-neutral-500"
                style={{ backgroundColor: c.colorHex }}
              />
            ))}
          </div>
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="mt-1.5 line-clamp-1 text-sm font-semibold text-white transition hover:text-[#d6ff00] sm:text-[15px]"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex flex-wrap items-baseline gap-2 font-mono">
          <span className="text-sm font-bold text-white">
            {formatInr(product.sellingPriceInr)}
          </span>
          {product.compareAtInr && (
            <span className="text-xs text-neutral-500 line-through">
              {formatInr(product.compareAtInr)}
            </span>
          )}
          {discount > 0 && (
            <span className="text-[11px] font-bold text-[#d6ff00]">-{discount}%</span>
          )}
        </div>

        <div className="mt-1.5 font-mono text-[11px] text-neutral-500">
          {uniqueSizes.join(" / ")}
        </div>

        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={!firstInStock}
          className={cn(
            "mt-3.5 flex w-full items-center justify-center gap-1.5 border py-2.5 font-mono text-[11px] font-bold tracking-wider transition",
            !firstInStock
              ? "cursor-not-allowed border-[#2e2e2e] bg-[#202020] text-neutral-500"
              : addedFlash
                ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
                : "border-[#2e2e2e] bg-[#202020] text-white hover:border-[#d6ff00] hover:bg-[#d6ff00] hover:text-[#101010]"
          )}
        >
          {!firstInStock ? (
            "SOLD OUT"
          ) : addedFlash ? (
            <>
              <Check className="h-3.5 w-3.5" /> ADDED ({firstInStock.size})
            </>
          ) : (
            `QUICK ADD + (${firstInStock.size})`
          )}
        </button>
      </div>
    </article>
  );
}
