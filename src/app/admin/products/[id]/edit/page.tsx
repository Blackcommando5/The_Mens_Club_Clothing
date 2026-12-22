import { notFound } from "next/navigation";
import { PRODUCTS } from "@/lib/catalog-data";
import { ProductEditorClient } from "@/components/admin/ProductEditorClient";

export default async function EditProductDynamicPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const found = PRODUCTS.find((p) => p.id === id);
  if (!found) notFound();
  return <ProductEditorClient product={found} />;
}
