import { ShopClient } from "@/components/store/ShopClient";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; badge?: string; fit?: string }>;
}) {
  const sp = await searchParams;
  return (
    <ShopClient
      initialCategory={sp.category}
      initialQuery={sp.q}
      initialBadge={sp.badge}
      initialFit={sp.fit}
    />
  );
}
