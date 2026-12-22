"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { COUPONS } from "@/lib/catalog-data";
import { cn, formatInr } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

const TABS = ["MARKETING & CMS", "STAFF & PERMISSIONS", "SETTINGS & AUDIT LOGS"] as const;
type TabName = (typeof TABS)[number];

export function AdminMarketingClient({ initialTab = "MARKETING & CMS" }: { initialTab?: TabName }) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<TabName>(initialTab);
  const [couponModal, setCouponModal] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2e2e2e] pb-5">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          OPERATIONS, STAFF &amp; SETTINGS
        </h1>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "shrink-0 border px-4 py-2 font-mono text-xs font-bold",
              tab === t
                ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
                : "border-[#2e2e2e] bg-[#191919] text-neutral-300"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "MARKETING & CMS" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="border border-[#2e2e2e] bg-[#191919] p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">ACTIVE COUPONS &amp; RULES</h2>
              <button
                type="button"
                onClick={() => setCouponModal(true)}
                className="bg-[#d6ff00] px-3 py-1.5 font-mono text-[10px] font-bold text-[#101010] hover:bg-[#c5eb00]"
              >
                + NEW COUPON
              </button>
            </div>
            <div className="mt-4 divide-y divide-[#2e2e2e] font-mono text-xs">
              {COUPONS.map((c) => (
                <div key={c.code} className="flex items-center justify-between py-3.5">
                  <div>
                    <div className="font-bold text-white">{c.code}</div>
                    <div className="text-[11px] text-neutral-400">
                      {c.label}
                      {c.minSpendInr > 0 ? ` (Min ${formatInr(c.minSpendInr)})` : ""}
                    </div>
                  </div>
                  <span className="text-[#d6ff00]">{c.usedCount} USES</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-[#2e2e2e] bg-[#191919] p-5">
            <h2 className="font-display text-2xl font-bold">WEBSITE HERO &amp; BANNERS</h2>
            <div className="mt-4 flex items-center gap-4 border border-[#2e2e2e] bg-[#101010] p-3">
              <div className="relative h-16 w-24 shrink-0 overflow-hidden">
                <Image
                  src="/images/hero-archive.jpg"
                  alt="Hero Banner"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1">
                <div className="font-display text-xl font-bold">OWN YOUR LOOK.</div>
                <div className="font-mono text-[11px] text-neutral-400">
                  Hero CTA: SHOP NOW // Live
                </div>
              </div>
              <button
                type="button"
                onClick={() => showToast("Hero banner CMS editor connects in Phase C", "info")}
                className="border border-[#404040] bg-[#202020] px-3 py-1.5 font-mono text-[10px] font-bold hover:border-[#d6ff00] hover:text-[#d6ff00]"
              >
                EDIT
              </button>
            </div>
            <p className="mt-4 font-mono text-[11px] text-neutral-400">
              NEWSLETTER SUBSCRIBERS: <span className="text-white">14,820</span> (+312 THIS WEEK)
            </p>
          </div>
        </div>
      )}

      {tab === "STAFF & PERMISSIONS" && (
        <div className="border border-[#2e2e2e] bg-[#191919] p-5">
          <h2 className="font-display text-2xl font-bold">RBAC TEAM ACCESS</h2>
          <div className="mt-4 divide-y divide-[#2e2e2e] font-mono text-xs">
            {[
              { name: "Alex Mercer", email: "admin@themensclub.in", role: "SUPER_ADMIN" },
              { name: "Priya Sharma", email: "catalog@themensclub.in", role: "MERCHANDISER" },
              { name: "Vikram Joshi", email: "warehouse@themensclub.in", role: "WAREHOUSE" },
              { name: "Neha Kulkarni", email: "concierge@themensclub.in", role: "SUPPORT" },
            ].map((s) => (
              <div key={s.email} className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                <div>
                  <div className="font-sans text-sm font-semibold text-white">{s.name}</div>
                  <div className="text-neutral-400">{s.email}</div>
                </div>
                <span className="border border-[#d6ff00]/50 bg-[#101010] px-2.5 py-1 text-[10px] font-bold text-[#d6ff00]">
                  {s.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "SETTINGS & AUDIT LOGS" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="border border-[#2e2e2e] bg-[#191919] p-5 font-mono text-xs">
            <h2 className="font-display text-2xl font-bold text-white">
              INDIA STORE CONFIGURATION
            </h2>
            <dl className="mt-4 space-y-2.5">
              <div className="flex justify-between"><dt className="text-neutral-400">Currency</dt><dd>INR (₹)</dd></div>
              <div className="flex justify-between"><dt className="text-neutral-400">Apparel GST Rule</dt><dd>5% (≤₹1,000) / 12% (&gt;₹1,000)</dd></div>
              <div className="flex justify-between"><dt className="text-neutral-400">Free Shipping Threshold</dt><dd>{formatInr(2499)}</dd></div>
              <div className="flex justify-between"><dt className="text-neutral-400">Payment Gateway</dt><dd>Razorpay (UPI / Cards / COD)</dd></div>
              <div className="flex justify-between"><dt className="text-neutral-400">Fulfillment Hubs</dt><dd>Mumbai &amp; Bengaluru</dd></div>
            </dl>
          </div>

          <div className="border border-[#2e2e2e] bg-[#191919] p-5 font-mono text-xs">
            <h2 className="font-display text-2xl font-bold text-white">
              RECENT AUDIT LOGS
            </h2>
            <div className="mt-4 space-y-3 text-[11px]">
              <div className="border-l-2 border-[#d6ff00] pl-3">
                <span className="text-white">PRICE_UPDATE</span> // TMC-TEE-001 → ₹1,999
                <div className="text-neutral-500">By Alex Mercer • Today 09:12 IST</div>
              </div>
              <div className="border-l-2 border-amber-400 pl-3">
                <span className="text-white">STOCK_EDIT</span> // TMC-CRG-001-BLK-32 → 3 left
                <div className="text-neutral-500">By Vikram Joshi • Yesterday 18:40 IST</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {couponModal && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md border border-[#2e2e2e] bg-[#191919] p-6">
            <div className="flex items-center justify-between border-b border-[#2e2e2e] pb-4">
              <h2 className="font-display text-2xl font-bold">CREATE PROMO CODE</h2>
              <button
                type="button"
                onClick={() => setCouponModal(false)}
                className="border border-[#2e2e2e] p-1.5"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setCouponModal(false);
                showToast("Coupon rule saved (UI preview)");
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="font-mono text-[10px] text-neutral-400">CODE</label>
                <input
                  required
                  placeholder="WINTER20"
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-sm uppercase"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-mono text-[10px] text-neutral-400">TYPE</label>
                  <select className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 text-xs">
                    <option>Percentage (%)</option>
                    <option>Flat INR (₹)</option>
                    <option>Free Shipping</option>
                  </select>
                </div>
                <div>
                  <label className="font-mono text-[10px] text-neutral-400">VALUE</label>
                  <input
                    required
                    type="number"
                    defaultValue={20}
                    className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-400">MIN SPEND (₹)</label>
                <input
                  type="number"
                  defaultValue={2499}
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#d6ff00] py-3 font-mono text-xs font-bold text-[#101010]"
              >
                SAVE COUPON RULE
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
