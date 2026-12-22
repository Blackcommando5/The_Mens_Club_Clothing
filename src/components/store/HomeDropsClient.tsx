"use client";

import { useEffect, useState } from "react";
import { PRODUCTS, type CatalogProduct } from "@/lib/catalog-data";
import { listProductsFs } from "@/lib/firebase/firestore-service";
import { ProductCard } from "@/components/store/ProductCard";

export function HomeDropsClient({
  sliceStart = 0,
  sliceEnd = 4,
}: {
  sliceStart?: number;
  sliceEnd?: number;
}) {
  const [products, setProducts] = useState<CatalogProduct[]>(PRODUCTS);

  useEffect(() => {
    let active = true;
    void listProductsFs(false).then((rows) => {
      if (active && rows.length > 0) setProducts(rows);
    });
    return () => {
      active = false;
    };
  }, []);

  const visible = products.slice(sliceStart, sliceEnd);
  return (
    <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
      {visible.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
