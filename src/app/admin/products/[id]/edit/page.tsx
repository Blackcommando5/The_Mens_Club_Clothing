"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PRODUCTS, type CatalogProduct } from "@/lib/catalog-data";
import { getProductByIdFs } from "@/lib/firebase/firestore-service";
import { ProductEditorClient } from "@/components/admin/ProductEditorClient";

export default function EditProductDynamicPage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params?.id ?? "");
  const [product, setProduct] = useState<CatalogProduct | null>(() =>
    PRODUCTS.find((p) => p.id === id) ?? null
  );
  const [loading, setLoading] = useState(!product);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    void getProductByIdFs(id)
      .then((found) => {
        if (active && found) setProduct(found);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading && !product) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center font-mono text-xs text-neutral-600">
        LOADING PRODUCT...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="border border-dashed border-[#bdbdbd] bg-[#f5f5f5] p-12 text-center">
        <p className="font-mono text-xs font-bold text-black">PRODUCT NOT FOUND</p>
        <Link
          href="/admin/products"
          className="mt-6 inline-block bg-black px-6 py-3 font-mono text-xs font-bold text-white"
        >
          BACK TO PRODUCTS
        </Link>
      </div>
    );
  }

  return <ProductEditorClient product={product} />;
}
