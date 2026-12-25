import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedProductBySlugServer } from "@/lib/server/catalog-server";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.themensclubclothing.shop";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlugServer(slug);
  if (!product) notFound();
  return {
    title: `${product.name} | THE_MENS_CLUB India`,
    description: product.description,
    openGraph: {
      title: `${product.name} | THE_MENS_CLUB India`,
      description: product.description,
      images: product.images[0]
        ? [
            {
              url: product.images[0].startsWith("http")
                ? product.images[0]
                : `${SITE_URL}${product.images[0]}`,
            },
          ]
        : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getPublishedProductBySlugServer(slug);
  if (!product) notFound();

  const totalStock = product.variants.reduce((sum, v) => sum + v.stockQty, 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.masterSku,
    description: product.description,
    image: product.images.map((img) =>
      img.startsWith("http") ? img : `${SITE_URL}${img}`
    ),
    brand: { "@type": "Brand", name: "THE_MENS_CLUB" },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.sellingPriceInr,
      availability:
        totalStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/product/${product.slug}`,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient product={product} />
    </>
  );
}
