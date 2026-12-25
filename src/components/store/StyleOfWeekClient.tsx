"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog-data";
import {
  DEFAULT_STYLE_OF_WEEK,
  listCmsBannersFs,
  listProductsFs,
  type CmsBannerDoc,
} from "@/lib/firebase/firestore-service";
import { formatInr } from "@/lib/utils";
import { BundleFitButton } from "@/components/store/BundleFitButton";

export function StyleOfWeekClient() {
  const [bundle, setBundle] = useState<CmsBannerDoc>(DEFAULT_STYLE_OF_WEEK);
  const [catalog, setCatalog] = useState<CatalogProduct[]>([]);

  useEffect(() => {
    let active = true;
    void Promise.all([listCmsBannersFs(), listProductsFs(false)]).then(
      ([banners, prods]) => {
        if (!active) return;
        if (banners.STYLE_OF_WEEK?.headline) {
          setBundle({ ...DEFAULT_STYLE_OF_WEEK, ...banners.STYLE_OF_WEEK });
        }
        setCatalog(prods);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  if (!bundle.isLive || !bundle.headline) return null;

  const bundleProducts = (bundle.bundleProductIds ?? [])
    .map((id) => catalog.find((p) => p.id === id))
    .filter((p): p is CatalogProduct => Boolean(p));

  const fallbackProducts =
    bundleProducts.length > 0 ? bundleProducts : catalog.slice(0, 3);

  if (fallbackProducts.length === 0) return null;

  const bundlePrice = bundle.bundlePriceInr ?? 0;
  const bundleSave = bundle.bundleSaveInr ?? 0;

  return (
    <section className="border-y border-[#e5e5e5] bg-[#fafafa]">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-14 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-20">
        <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#e5e5e5]">
          <Image
            src={bundle.imageUrl || fallbackProducts[0].images[0]}
            alt={bundle.headline}
            fill
            className="object-cover"
          />
        </div>
        <div>
          <p className="font-mono text-xs font-bold tracking-widest text-black">
            {bundle.eyebrow || "STYLE OF THE WEEK"}
          </p>
          <h2 className="mt-2 font-display text-5xl font-bold leading-[0.95] sm:text-6xl">
            {bundle.headline}
          </h2>
          {bundle.subtext && (
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-neutral-700 sm:text-base">
              {bundle.subtext}
            </p>
          )}
          <div className="mt-6 flex gap-10 border-t border-[#e5e5e5] pt-5 font-mono">
            <div>
              <div className="text-[11px] text-neutral-600">
                {fallbackProducts.length}-PIECE FIT
              </div>
              <div className="mt-1 text-xl font-bold text-black">
                {formatInr(bundlePrice)}
              </div>
            </div>
            {bundleSave > 0 && (
              <div>
                <div className="text-[11px] text-neutral-600">BUNDLE SAVE</div>
                <div className="mt-1 text-xl font-bold text-black">
                  -{formatInr(bundleSave)}
                </div>
              </div>
            )}
          </div>
          <BundleFitButton
            title={bundle.headline}
            eyebrow={bundle.eyebrow || "OUTFIT BUILDER"}
            bundlePriceInr={bundlePrice}
            bundleProducts={fallbackProducts}
          />
        </div>
      </div>
    </section>
  );
}
