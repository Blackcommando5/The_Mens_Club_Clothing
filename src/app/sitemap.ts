import type { MetadataRoute } from "next";
import {
  listCategoriesServer,
  listPublishedProductsServer,
} from "@/lib/server/catalog-server";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.themensclubclothing.shop";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([
    listCategoriesServer(),
    listPublishedProductsServer(),
  ]);

  const staticRoutes = [
    "",
    "/shop",
    "/track",
    "/journal",
    "/support",
    "/wishlist",
    "/policies/shipping",
    "/policies/returns",
    "/policies/privacy",
    "/policies/terms",
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency:
      route === "" || route === "/shop" ? ("daily" as const) : ("monthly" as const),
    priority: route === "" ? 1.0 : route === "/shop" ? 0.9 : 0.6,
  }));

  const categoryRoutes = categories.map((c) => ({
    url: `${SITE_URL}/shop?category=${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const productRoutes = products.map((p) => ({
    url: `${SITE_URL}/product/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
