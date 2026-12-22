"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { listCmsBannersFs, type CmsBannerDoc } from "@/lib/firebase/firestore-service";

export function HeroBannerClient() {
  const [banner, setBanner] = useState<CmsBannerDoc>({
    slot: "HERO_MAIN",
    headline: "OWN YOUR LOOK.",
    subtext:
      "Not made to fit in. Architectural men's clothing — 420GSM oversized tees, relaxed shirts, baggy denim, ripstop cargos & cropped bombers.",
    ctaLabel: "SHOP NOW",
    ctaHref: "/shop",
    imageUrl: "/images/hero-archive.jpg",
    isLive: true,
  });

  useEffect(() => {
    let active = true;
    void listCmsBannersFs().then((map) => {
      if (active && map.HERO_MAIN?.headline) {
        setBanner((prev) => ({ ...prev, ...map.HERO_MAIN }));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="relative overflow-hidden border-b border-[#2e2e2e]">
      <div className="relative min-h-[540px] w-full sm:min-h-[620px] lg:min-h-[700px]">
        <Image
          src={banner.imageUrl || "/images/hero-mobile.jpg"}
          alt="THE_MENS_CLUB FW26 Archive 04"
          fill
          priority
          className="object-cover object-top lg:hidden"
        />
        <Image
          src={banner.imageUrl || "/images/hero-archive.jpg"}
          alt="THE_MENS_CLUB FW26 Archive 04"
          fill
          priority
          className="hidden object-cover object-center lg:block"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-[#101010]/65 to-[#101010]/30 lg:bg-gradient-to-r lg:from-[#101010]/95 lg:via-[#101010]/60 lg:to-transparent" />

        <div className="relative z-10 mx-auto flex min-h-[540px] max-w-[1440px] flex-col justify-end px-4 pb-12 pt-20 sm:min-h-[620px] lg:min-h-[700px] lg:justify-center lg:px-8 lg:pb-16">
          <div className="max-w-xl">
            <p className="font-mono text-xs font-bold tracking-[0.14em] text-[#d6ff00]">
              FALL / WINTER 2026 // ARCHIVE 04 — INDIA
            </p>
            <h1 className="mt-3 font-display text-6xl font-bold leading-[0.95] text-white sm:text-7xl lg:text-[84px]">
              {banner.headline}
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-300 sm:text-base">
              {banner.subtext}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href={banner.ctaHref || "/shop"}
                className="inline-flex items-center justify-center bg-[#d6ff00] px-8 py-3.5 font-mono text-xs font-bold tracking-wider text-[#101010] transition hover:bg-[#c5eb00]"
              >
                {banner.ctaLabel || "SHOP NOW"}
              </Link>
              <Link
                href="/shop?collection=drop-04"
                className="inline-flex items-center justify-center border border-[#404040] bg-[#191919]/90 px-8 py-3.5 font-mono text-xs font-bold tracking-wider text-white transition hover:border-[#d6ff00] hover:text-[#d6ff00]"
              >
                DISCOVER DROP 04
              </Link>
            </div>
          </div>

          <div className="mt-8 hidden self-end border border-[#2e2e2e] bg-[#141414]/90 px-5 py-3.5 lg:block">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#d6ff00]" />
              <div>
                <div className="font-mono text-xs font-bold tracking-wider text-white">
                  OBSIDIAN CAPSULE
                </div>
                <div className="font-mono text-[10px] text-neutral-400">
                  14 PIECES // LIMITED RUN
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
