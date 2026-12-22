"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Database, X } from "lucide-react";
import { COUPONS, type CouponRule } from "@/lib/catalog-data";
import { cn, formatInr } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import {
  listCmsBannersFs,
  listCouponsFs,
  saveCmsBannerFs,
  saveCouponFs,
  seedFirestoreCatalog,
  type CmsBannerDoc,
} from "@/lib/firebase/firestore-service";

const TABS = ["MARKETING & CMS", "STAFF & PERMISSIONS", "SETTINGS & AUDIT LOGS"] as const;
type TabName = (typeof TABS)[number];

export function AdminMarketingClient({ initialTab = "MARKETING & CMS" }: { initialTab?: TabName }) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<TabName>(initialTab);
  const [coupons, setCoupons] = useState<CouponRule[]>(COUPONS);
  const [couponModal, setCouponModal] = useState(false);
  const [bannerModal, setBannerModal] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [heroBanner, setHeroBanner] = useState<CmsBannerDoc>({
    slot: "HERO_MAIN",
    headline: "OWN YOUR LOOK.",
    subtext:
      "Not made to fit in. Architectural men's clothing — 420GSM oversized tees, relaxed shirts, baggy denim, ripstop cargos & cropped bombers.",
    ctaLabel: "SHOP NOW",
    ctaHref: "/shop",
    imageUrl: "/images/hero-archive.jpg",
    isLive: true,
  });
  const [announcementText, setAnnouncementText] = useState(
    "DROP 04: OBSIDIAN ARCHIVE LIVE NOW // FREE EXPRESS SHIPPING OVER ₹2,499 // CODE: CLUB15"
  );

  const [newCode, setNewCode] = useState("");
  const [newType, setNewType] = useState<CouponRule["type"]>("PERCENTAGE");
  const [newValue, setNewValue] = useState("20");
  const [newMin, setNewMin] = useState("2499");

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    let active = true;
    void listCouponsFs().then((rows) => {
      if (active && rows.length > 0) setCoupons(rows);
    });
    void listCmsBannersFs().then((map) => {
      if (!active) return;
      if (map.HERO_MAIN?.headline) setHeroBanner((p) => ({ ...p, ...map.HERO_MAIN }));
      if (map.ANNOUNCEMENT_BAR?.headline) setAnnouncementText(map.ANNOUNCEMENT_BAR.headline);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSaveBanners(e: React.FormEvent) {
    e.preventDefault();
    try {
      await Promise.all([
        saveCmsBannerFs(heroBanner),
        saveCmsBannerFs({
          slot: "ANNOUNCEMENT_BAR",
          headline: announcementText,
          isLive: true,
        }),
      ]);
      setBannerModal(false);
      showToast("Homepage Hero & Announcement Bar saved live ✓");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Banner update failed", "error");
    }
  }

  async function handleSeed() {
    setSeeding(true);
    try {
      const res = await seedFirestoreCatalog();
      showToast(
        `Firestore seeded: ${res.counts.products} products, ${res.counts.categories} cats, ${res.counts.coupons} coupons`
      );
      const updated = await listCouponsFs();
      setCoupons(updated);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to seed Firestore (check SUPER_ADMIN role)",
        "error"
      );
    } finally {
      setSeeding(false);
    }
  }

  async function handleCreateCoupon(e: React.FormEvent) {
    e.preventDefault();
    const code = newCode.trim().toUpperCase();
    if (!code) return;
    const rule: CouponRule = {
      code,
      label:
        newType === "FREE_SHIPPING"
          ? "Free express shipping"
          : newType === "PERCENTAGE"
            ? `${Number(newValue) || 10}% off`
            : `₹${Number(newValue) || 500} off`,
      type: newType,
      value: newType === "FREE_SHIPPING" ? 0 : Number(newValue) || 0,
      minSpendInr: Number(newMin) || 0,
      usedCount: 0,
      isActive: true,
    };

    try {
      await saveCouponFs(rule);
      setCoupons((prev) => [rule, ...prev.filter((c) => c.code !== code)]);
      showToast(`Coupon ${code} saved to Firestore`);
      setCouponModal(false);
      setNewCode("");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save coupon", "error");
    }
  }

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
              {coupons.map((c) => (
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
                <div className="font-display text-xl font-bold">{heroBanner.headline}</div>
                <div className="font-mono text-[11px] text-neutral-400">
                  Hero CTA: {heroBanner.ctaLabel || "SHOP NOW"} // Live
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBannerModal(true)}
                className="border border-[#404040] bg-[#202020] px-3 py-1.5 font-mono text-[10px] font-bold hover:border-[#d6ff00] hover:text-[#d6ff00]"
              >
                EDIT
              </button>
            </div>
            <p className="mt-4 font-mono text-[11px] text-neutral-400">
              NEWSLETTER SUBSCRIBERS: <span className="text-white">LIVE IN FIRESTORE</span>
            </p>
          </div>
        </div>
      )}

      {tab === "STAFF & PERMISSIONS" && (
        <div className="border border-[#2e2e2e] bg-[#191919] p-5">
          <h2 className="font-display text-2xl font-bold">RBAC TEAM ACCESS</h2>
          <p className="mt-1 text-xs text-neutral-400">
            Update user roles directly inside Firestore → <span className="font-mono text-[#d6ff00]">users/{"{uid}"}</span>.
          </p>
          <div className="mt-4 divide-y divide-[#2e2e2e] font-mono text-xs">
            {[
              { name: "Super Admin", role: "SUPER_ADMIN", scope: "Full Access + Staff & Seed" },
              { name: "Merchandiser", role: "MERCHANDISER", scope: "Catalog, Variants, Coupons & CMS" },
              { name: "Warehouse", role: "WAREHOUSE", scope: "Packing, AWB Dispatch & Stock" },
              { name: "Support Concierge", role: "SUPPORT", scope: "Tickets, Exchanges & Reviews" },
            ].map((s) => (
              <div key={s.role} className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                <div>
                  <div className="font-sans text-sm font-semibold text-white">{s.name}</div>
                  <div className="text-neutral-400">{s.scope}</div>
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
              <div className="flex justify-between"><dt className="text-neutral-400">Database</dt><dd className="text-[#d6ff00]">Cloud Firestore (LIVE)</dd></div>
              <div className="flex justify-between"><dt className="text-neutral-400">Currency</dt><dd>INR (₹)</dd></div>
              <div className="flex justify-between"><dt className="text-neutral-400">Apparel GST Rule</dt><dd>5% (≤₹1,000) / 12% (&gt;₹1,000)</dd></div>
              <div className="flex justify-between"><dt className="text-neutral-400">Free Shipping</dt><dd>{formatInr(2499)}</dd></div>
              <div className="flex justify-between"><dt className="text-neutral-400">Hosting Region</dt><dd>asia-southeast1</dd></div>
            </dl>
          </div>

          <div className="border border-[#d6ff00]/50 bg-[#191919] p-5">
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold text-[#d6ff00]">
              <Database className="h-3.5 w-3.5" /> ONE-CLICK FIRESTORE INITIALIZER
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              SEED CLOTHING CATALOG
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-neutral-300">
              Pushes all 9 men&apos;s clothing categories, 8 canonical garments with
              variants, 3 coupons (<span className="font-mono">CLUB15</span>,{" "}
              <span className="font-mono">FIRST500</span>,{" "}
              <span className="font-mono">DROP04VIP</span>), banners, journal issues, and
              sample orders into Cloud Firestore.
            </p>
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="mt-5 w-full bg-[#d6ff00] py-3 font-mono text-xs font-bold text-[#101010] hover:bg-[#c5eb00] disabled:opacity-60"
            >
              {seeding ? "SEEDING FIRESTORE..." : "SEED FIRESTORE DATABASE NOW"}
            </button>
          </div>
        </div>
      )}

      {bannerModal && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg border border-[#2e2e2e] bg-[#191919] p-6">
            <div className="flex items-center justify-between border-b border-[#2e2e2e] pb-4">
              <h2 className="font-display text-2xl font-bold">EDIT LIVE BANNERS</h2>
              <button
                type="button"
                onClick={() => setBannerModal(false)}
                className="border border-[#2e2e2e] p-1.5"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={(e) => void handleSaveBanners(e)} className="mt-4 space-y-4">
              <div>
                <label className="font-mono text-[10px] text-neutral-400">
                  ANNOUNCEMENT BAR TEXT
                </label>
                <input
                  required
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-400">
                  HERO HEADLINE
                </label>
                <input
                  required
                  value={heroBanner.headline}
                  onChange={(e) =>
                    setHeroBanner((p) => ({ ...p, headline: e.target.value }))
                  }
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-display text-xl"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-400">
                  HERO SUBTEXT
                </label>
                <textarea
                  rows={3}
                  value={heroBanner.subtext || ""}
                  onChange={(e) =>
                    setHeroBanner((p) => ({ ...p, subtext: e.target.value }))
                  }
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-mono text-[10px] text-neutral-400">
                    CTA LABEL
                  </label>
                  <input
                    value={heroBanner.ctaLabel || ""}
                    onChange={(e) =>
                      setHeroBanner((p) => ({ ...p, ctaLabel: e.target.value }))
                    }
                    className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] text-neutral-400">
                    CTA LINK
                  </label>
                  <input
                    value={heroBanner.ctaHref || ""}
                    onChange={(e) =>
                      setHeroBanner((p) => ({ ...p, ctaHref: e.target.value }))
                    }
                    className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-[#d6ff00] py-3 font-mono text-xs font-bold text-[#101010]"
              >
                PUBLISH BANNERS LIVE
              </button>
            </form>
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
            <form onSubmit={handleCreateCoupon} className="mt-4 space-y-4">
              <div>
                <label className="font-mono text-[10px] text-neutral-400">CODE</label>
                <input
                  required
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="WINTER20"
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-sm uppercase"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-mono text-[10px] text-neutral-400">TYPE</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as CouponRule["type"])}
                    className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 text-xs"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FLAT_INR">Flat INR (₹)</option>
                    <option value="FREE_SHIPPING">Free Shipping</option>
                  </select>
                </div>
                <div>
                  <label className="font-mono text-[10px] text-neutral-400">VALUE</label>
                  <input
                    required
                    type="number"
                    disabled={newType === "FREE_SHIPPING"}
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-sm disabled:opacity-40"
                  />
                </div>
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-400">MIN SPEND (₹)</label>
                <input
                  type="number"
                  value={newMin}
                  onChange={(e) => setNewMin(e.target.value)}
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#d6ff00] py-3 font-mono text-xs font-bold text-[#101010]"
              >
                SAVE COUPON TO FIRESTORE
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
