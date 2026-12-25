"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog-data";
import { listProductsFs } from "@/lib/firebase/firestore-service";
import { ProductCard } from "@/components/store/ProductCard";

export function HomeDropsClient({
  sliceStart = 0,
  sliceEnd = 4,
}: {
  sliceStart?: number;
  sliceEnd?: number;
}) {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    void listProductsFs(false)
      .then((rows) => {
        if (active) setProducts(rows);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const visible = products.slice(sliceStart, sliceEnd);

  if (!loaded) {
    return (
      <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="aspect-[3/4] animate-pulse border border-[#e5e5e5] bg-[#f5f5f5]"
          />
        ))}
      </div>
    );
  }

  if (visible.length === 0) {
    if (sliceStart > 0) return null;
    return (
      <div className="border border-dashed border-[#bdbdbd] bg-[#f5f5f5] px-6 py-14 text-center">
        <p className="font-mono text-xs font-bold text-black">NO PRODUCTS PUBLISHED YET</p>
        <p className="mt-2 text-sm text-neutral-500">
          Add your first garments in the Admin dashboard to display them here live.
        </p>
        <Link
          href="/admin/products/new"
          className="mt-5 inline-block bg-black px-6 py-2.5 font-mono text-xs font-bold text-white"
        >
          ADD PRODUCT IN ADMIN
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
      {visible.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
