import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CATEGORIES, PRODUCTS, TOTAL_CLOTHING_PIECES } from "@/lib/catalog-data";
import { ProductCard } from "@/components/store/ProductCard";
import { formatInr } from "@/lib/utils";
import { NewsletterForm } from "@/components/store/NewsletterForm";
import { BundleFitButton } from "@/components/store/BundleFitButton";

export default function HomePage() {
  const latestDrops = PRODUCTS.slice(0, 4);
  const moreEssentials = PRODUCTS.slice(4, 8);

  return (
    <div className="bg-[#101010]">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#2e2e2e]">
        <div className="relative min-h-[540px] w-full sm:min-h-[620px] lg:min-h-[700px]">
          <Image
            src="/images/hero-mobile.jpg"
            alt="THE_MENS_CLUB FW26 Archive 04"
            fill
            priority
            className="object-cover object-top lg:hidden"
          />
          <Image
            src="/images/hero-archive.jpg"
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
                OWN YOUR LOOK.
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-300 sm:text-base">
                Not made to fit in. Architectural men&apos;s clothing — 420GSM oversized
                tees, relaxed shirts, baggy denim, ripstop cargos &amp; cropped bombers.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center bg-[#d6ff00] px-8 py-3.5 font-mono text-xs font-bold tracking-wider text-[#101010] transition hover:bg-[#c5eb00]"
                >
                  SHOP NOW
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

      {/* LATEST DROPS */}
      <section className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-widest text-[#d6ff00]">
              NEW ARRIVALS
            </p>
            <h2 className="mt-1 font-display text-4xl font-bold sm:text-5xl">
              LATEST DROPS
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-wider text-[#d6ff00] hover:underline"
          >
            VIEW ALL ({TOTAL_CLOTHING_PIECES}) <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {latestDrops.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* EDITORIAL SPLIT */}
      <section className="border-y border-[#2e2e2e] bg-[#141414]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-5 px-4 py-14 lg:grid-cols-12 lg:px-8">
          <div className="relative min-h-[380px] overflow-hidden border border-[#2e2e2e] lg:col-span-7">
            <Image
              src="/images/prod-baggy-denim.jpg"
              alt="Oversized Collection"
              fill
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-[#101010]/45 to-transparent" />
            <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-8">
              <p className="font-mono text-[11px] font-bold tracking-widest text-[#d6ff00]">
                PROPORTION STUDY
              </p>
              <h3 className="mt-1 font-display text-4xl font-bold sm:text-5xl">
                OVERSIZED COLLECTION
              </h3>
              <p className="mt-2 max-w-md text-sm text-neutral-300">
                Dropped shoulders, wide-leg distressed denim, and boxy heavyweight jersey
                built for effortless drape.
              </p>
              <Link
                href="/shop?fit=oversized"
                className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#d6ff00] hover:underline"
              >
                EXPLORE OVERSIZED <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-rows-[1fr_auto] gap-5 lg:col-span-5">
            <div className="flex flex-col justify-between border border-[#2e2e2e] bg-[#191919] p-6 sm:p-8">
              <div>
                <p className="font-mono text-[11px] font-bold tracking-widest text-[#d6ff00]">
                  NUMBERED ARCHIVE
                </p>
                <h3 className="mt-2 font-display text-4xl font-bold">
                  LIMITED EDITION
                </h3>
                <p className="mt-2 text-sm text-neutral-400">
                  Small-batch outerwear and numbered technical garments. Once sold out,
                  silhouettes never restock.
                </p>
              </div>
              <div className="mt-8 flex items-center justify-between border-t border-[#2e2e2e] pt-5">
                <span className="font-mono text-xs text-neutral-300">
                  42 UNITS REMAINING
                </span>
                <Link
                  href="/shop?badge=LIMITED"
                  className="bg-[#d6ff00] px-5 py-2.5 font-mono text-xs font-bold text-[#101010] hover:bg-[#c5eb00]"
                >
                  CLAIM PIECE
                </Link>
              </div>
            </div>

            <Link
              href="/shop?category=regular-tees"
              className="group flex items-center justify-between border border-[#2e2e2e] bg-[#191919] p-6 transition hover:border-[#d6ff00]"
            >
              <div>
                <p className="font-mono text-[11px] text-neutral-400">DAILY UNIFORM</p>
                <h4 className="mt-1 font-display text-2xl font-bold">
                  ESSENTIAL TEES &amp; SHIRTS
                </h4>
              </div>
              <span className="flex h-10 w-10 items-center justify-center border border-[#2e2e2e] bg-[#202020] transition group-hover:border-[#d6ff00] group-hover:text-[#d6ff00]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* SHOP BY CLOTHING CATEGORY */}
      <section className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-widest text-[#d6ff00]">
              MEN&apos;S CLOTHING
            </p>
            <h2 className="mt-1 font-display text-4xl font-bold sm:text-5xl">
              SHOP BY CATEGORY
            </h2>
          </div>
          <span className="font-mono text-xs text-neutral-400">
            {CATEGORIES.length} CORE SILHOUETTES // {TOTAL_CLOTHING_PIECES} PIECES
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3">
          {CATEGORIES.map((cat, idx) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group border border-[#2e2e2e] bg-[#191919] p-4 transition hover:border-[#d6ff00] sm:p-5"
            >
              <div className="flex items-center justify-between font-mono text-[11px] text-neutral-500">
                <span>{String(idx + 1).padStart(2, "0")}</span>
                <span className="text-[10px] tracking-wider">{cat.groupName}</span>
              </div>
              <div className="mt-3 font-display text-xl font-bold tracking-wide text-white transition group-hover:text-[#d6ff00] sm:text-2xl">
                {cat.name}
              </div>
              <div className="mt-1 font-mono text-xs text-neutral-400">
                {cat.pieceCount} pieces
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* STYLE OF THE WEEK — OUTFIT BUNDLE */}
      <section className="border-y border-[#2e2e2e] bg-[#141414]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-14 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-20">
          <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#2e2e2e]">
            <Image
              src="/images/editorial-monolith.jpg"
              alt="The Concrete Monolith Look 07"
              fill
              className="object-cover"
            />
          </div>
          <div>
            <p className="font-mono text-xs font-bold tracking-widest text-[#d6ff00]">
              STYLE OF THE WEEK // LOOK 07
            </p>
            <h2 className="mt-2 font-display text-5xl font-bold leading-[0.95] sm:text-6xl">
              THE CONCRETE MONOLITH
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-neutral-300 sm:text-base">
              Layered tonal armor built for winter nights: Heavy Wool Overshirt over the
              420GSM Box Tee, anchored by Stealth 8-Pocket Ripstop Cargos.
            </p>
            <div className="mt-6 flex gap-10 border-t border-[#2e2e2e] pt-5 font-mono">
              <div>
                <div className="text-[11px] text-neutral-400">3-PIECE FIT</div>
                <div className="mt-1 text-xl font-bold text-white">{formatInr(8499)}</div>
              </div>
              <div>
                <div className="text-[11px] text-neutral-400">BUNDLE SAVE</div>
                <div className="mt-1 text-xl font-bold text-[#d6ff00]">
                  -{formatInr(1298)}
                </div>
              </div>
            </div>
            <BundleFitButton />
          </div>
        </div>
      </section>

      {/* MORE ESSENTIALS */}
      <section className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-widest text-[#d6ff00]">
              ARCHIVE SELECTION
            </p>
            <h2 className="mt-1 font-display text-4xl font-bold sm:text-5xl">
              DENIM, SHIRTS &amp; OUTERWEAR
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {moreEssentials.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* MANIFESTO */}
      <section className="border-t border-[#2e2e2e] bg-[#141414]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-14 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-bold tracking-widest text-[#d6ff00]">
              OUR MANIFESTO
            </p>
            <h2 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
              CRAFTED IN THE UNDERGROUND
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-neutral-300">
              Born from late-night pattern rooms and brutalist architecture, THE_MENS_CLUB
              rejects fast-fashion disposability. Every shirt, tee, jean, cargo, and jacket
              is cut from custom-milled heavyweight textiles built to last.
            </p>
            <Link
              href="/journal"
              className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#d6ff00] hover:underline"
            >
              READ THE JOURNAL <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#2e2e2e] lg:col-span-7">
            <Image
              src="/images/editorial-atelier.jpg"
              alt="THE_MENS_CLUB garment workshop"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-6 border border-[#2e2e2e] bg-[#191919] p-6 sm:p-10 lg:grid-cols-2">
          <div>
            <p className="font-mono text-xs font-bold tracking-widest text-[#d6ff00]">
              PRIVATE ACCESS
            </p>
            <h2 className="mt-1 font-display text-4xl font-bold">JOIN THE CLUB</h2>
            <p className="mt-2 text-sm text-neutral-400">
              Get 24-hour early access to numbered drops, private archive sales, and
              restock alerts in India.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
