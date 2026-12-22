"use client";

import Image from "next/image";
import { useState } from "react";
import { JOURNAL_POSTS } from "@/lib/catalog-data";
import { cn } from "@/lib/utils";

const TABS = ["FASHION JOURNAL", "OUR STORY", "POLICIES"] as const;

export default function JournalPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("FASHION JOURNAL");
  const [lead, ...rest] = JOURNAL_POSTS;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2e2e2e] pb-6">
        <div>
          <p className="font-mono text-[11px] font-bold tracking-widest text-[#d6ff00]">
            EDITORIAL &amp; GOVERNANCE
          </p>
          <h1 className="mt-1 font-display text-4xl font-bold sm:text-5xl">
            ATELIER JOURNAL &amp; POLICIES
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                "border px-4 py-2 font-mono text-xs font-bold transition",
                tab === t
                  ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
                  : "border-[#2e2e2e] bg-[#191919] text-neutral-300"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === "FASHION JOURNAL" && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <article className="border border-[#2e2e2e] bg-[#191919] lg:col-span-8">
            <div className="relative aspect-[16/9] overflow-hidden">
              <Image src={lead.image} alt={lead.title} fill className="object-cover" />
            </div>
            <div className="p-6">
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
                <span className="bg-[#d6ff00] px-2.5 py-1 font-bold text-[#101010]">
                  ISSUE {lead.issue}
                </span>
                <span className="text-neutral-400">
                  {lead.date} // {lead.readTime}
                </span>
              </div>
              <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
                {lead.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                {lead.excerpt}
              </p>
            </div>
          </article>

          <aside className="space-y-4 lg:col-span-4">
            <h3 className="font-display text-2xl font-bold">MORE DISPATCHES</h3>
            {rest.map((post) => (
              <div key={post.issue} className="border border-[#2e2e2e] bg-[#191919] p-5">
                <span className="font-mono text-[11px] font-bold text-[#d6ff00]">
                  ISSUE {post.issue} // {post.readTime}
                </span>
                <h4 className="mt-2 text-base font-bold text-white">{post.title}</h4>
                <p className="mt-1.5 text-sm text-neutral-400">{post.excerpt}</p>
              </div>
            ))}
          </aside>
        </div>
      )}

      {tab === "OUR STORY" && (
        <div className="mt-8 grid grid-cols-1 gap-8 border border-[#2e2e2e] bg-[#191919] p-6 sm:p-10 lg:grid-cols-2">
          <div>
            <p className="font-mono text-xs font-bold text-[#d6ff00]">
              EST. INDIA // MEN&apos;S APPAREL ONLY
            </p>
            <h2 className="mt-2 font-display text-4xl font-bold">
              BUILT FOR WEIGHT, DRAPE &amp; LONGEVITY
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-neutral-300">
              THE_MENS_CLUB focuses exclusively on men&apos;s clothing — heavyweight tees,
              relaxed shirts, brushed overshirts, baggy denim, ripstop cargos, and cropped
              bombers. Every pattern is engineered for Indian climates and street silhouettes.
            </p>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden border border-[#2e2e2e]">
            <Image
              src="/images/editorial-atelier.jpg"
              alt="Garment workshop"
              fill
              className="object-cover"
            />
          </div>
        </div>
      )}

      {tab === "POLICIES" && (
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            {
              title: "SHIPPING POLICY (INDIA)",
              body: "Orders placed before 2:00 PM IST dispatch same day from Mumbai or Bengaluru. Free express delivery on orders above ₹2,499; flat ₹149 below.",
            },
            {
              title: "7-DAY SIZE EXCHANGES & RETURNS",
              body: "Unworn men's clothing with original tags may be exchanged for a different size or returned within 7 days of delivery.",
            },
            {
              title: "GST & INVOICING",
              body: "All prices displayed are inclusive of Indian Apparel GST (5% up to ₹1,000 per piece; 12% above ₹1,000 per piece). Tax invoices are emailed automatically.",
            },
            {
              title: "PRIVACY & SECURITY",
              body: "Payments are processed securely via Razorpay (PCI-DSS compliant). We never store card or UPI PIN credentials on our servers.",
            },
          ].map((pol) => (
            <div key={pol.title} className="border border-[#2e2e2e] bg-[#191919] p-6">
              <h3 className="font-display text-2xl font-bold text-[#d6ff00]">{pol.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-300">{pol.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
