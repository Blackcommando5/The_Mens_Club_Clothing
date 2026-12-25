"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Database, Trash2, X } from "lucide-react";
import { COUPONS, PRODUCTS, type CatalogProduct, type CouponRule } from "@/lib/catalog-data";
import { cn, formatInr } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import {
  DEFAULT_STYLE_OF_WEEK,
  deleteJournalPostFs,
  listAuditLogsFs,
  listCmsBannersFs,
  listCouponsFs,
  listJournalPostsFs,
  listProductsFs,
  saveCmsBannerFs,
  saveCouponFs,
  saveJournalPostFs,
  seedFirestoreCatalog,
  type AuditLogRecord,
  type CmsBannerDoc,
  type JournalPostDoc,
} from "@/lib/firebase/firestore-service";

const TABS = ["MARKETING & CMS", "STAFF & PERMISSIONS", "SETTINGS & AUDIT LOGS"] as const;
type TabName = (typeof TABS)[number];

export function AdminMarketingClient({ initialTab = "MARKETING & CMS" }: { initialTab?: TabName }) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<TabName>(initialTab);
  const [coupons, setCoupons] = useState<CouponRule[]>(COUPONS);
  const [products, setProducts] = useState<CatalogProduct[]>(PRODUCTS);
  const [journalPosts, setJournalPosts] = useState<JournalPostDoc[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [couponModal, setCouponModal] = useState(false);
  const [bannerModal, setBannerModal] = useState(false);
  const [styleModal, setStyleModal] = useState(false);
  const [journalModal, setJournalModal] = useState(false);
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
  const [styleOfWeek, setStyleOfWeek] = useState<CmsBannerDoc>(DEFAULT_STYLE_OF_WEEK);
  const [announcementText, setAnnouncementText] = useState(
    "DROP 04: OBSIDIAN ARCHIVE LIVE NOW // FREE EXPRESS SHIPPING OVER ₹2,499 // CODE: CLUB15"
  );

  const [editingPost, setEditingPost] = useState<JournalPostDoc>({
    id: "",
    issue: 4,
    date: new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" }).toUpperCase(),
    readTime: "4 MIN READ",
    title: "",
    excerpt: "",
    image: "/images/editorial-atelier.jpg",
    isPublished: true,
  });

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
    void listProductsFs(true).then((rows) => {
      if (active && rows.length > 0) setProducts(rows);
    });
    void listJournalPostsFs().then((rows) => {
      if (active) setJournalPosts(rows);
    });
    void listAuditLogsFs(30).then((rows) => {
      if (active) setAuditLogs(rows);
    });
    void listCmsBannersFs().then((map) => {
      if (!active) return;
      if (map.HERO_MAIN?.headline) setHeroBanner((p) => ({ ...p, ...map.HERO_MAIN }));
      if (map.STYLE_OF_WEEK?.headline) {
        setStyleOfWeek({ ...DEFAULT_STYLE_OF_WEEK, ...map.STYLE_OF_WEEK });
      }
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

  async function handleSaveStyleOfWeek(e: React.FormEvent) {
    e.preventDefault();
    try {
      await saveCmsBannerFs({
        ...styleOfWeek,
        slot: "STYLE_OF_WEEK",
        isLive: true,
      });
      setStyleModal(false);
      showToast("Style of the Week bundle updated live ✓");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Bundle save failed", "error");
    }
  }

  async function handleSaveJournalPost(e: React.FormEvent) {
    e.preventDefault();
    const issueNum = Number(editingPost.issue) || journalPosts.length + 1;
    const postId = editingPost.id || `issue-${issueNum}-${Date.now().toString().slice(-4)}`;
    const payload: JournalPostDoc = { ...editingPost, id: postId, issue: issueNum };
    try {
      await saveJournalPostFs(payload);
      setJournalPosts((prev) =>
        [payload, ...prev.filter((p) => p.id !== postId)].sort(
          (a, b) => Number(b.issue) - Number(a.issue)
        )
      );
      setJournalModal(false);
      showToast(`Journal Issue ${issueNum} saved to Firestore ✓`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save journal post", "error");
    }
  }

  async function handleDeleteJournalPost(id: string) {
    try {
      await deleteJournalPostFs(id);
      setJournalPosts((prev) => prev.filter((p) => p.id !== id));
      showToast("Journal post deleted");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  }

  async function handleSeed() {
    setSeeding(true);
    try {
      const res = await seedFirestoreCatalog();
      showToast(
        `Firestore seeded: ${res.counts.products} products, ${res.counts.categories} cats, ${res.counts.coupons} coupons`
      );
      const [updatedCoupons, updatedJournal] = await Promise.all([
        listCouponsFs(),
        listJournalPostsFs(),
      ]);
      setCoupons(updatedCoupons);
      setJournalPosts(updatedJournal);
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

  function openNewJournalModal() {
    const nextIssue =
      journalPosts.reduce((max, p) => Math.max(max, Number(p.issue) || 0), 0) + 1;
    setEditingPost({
      id: "",
      issue: nextIssue,
      date: new Date()
        .toLocaleDateString("en-IN", { month: "short", year: "numeric" })
        .toUpperCase(),
      readTime: "4 MIN READ",
      title: "",
      excerpt: "",
      image: "/images/editorial-atelier.jpg",
      isPublished: true,
    });
    setJournalModal(true);
  }

  const bundleIds = styleOfWeek.bundleProductIds ?? ["prod-003", "prod-001", "prod-002"];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e5e5] pb-5">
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
                ? "border-black bg-black text-white"
                : "border-[#e5e5e5] bg-[#f5f5f5] text-neutral-700"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "MARKETING & CMS" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">ACTIVE COUPONS &amp; RULES</h2>
                <button
                  type="button"
                  onClick={() => setCouponModal(true)}
                  className="bg-black px-3 py-1.5 font-mono text-[10px] font-bold text-white hover:bg-neutral-800"
                >
                  + NEW COUPON
                </button>
              </div>
              <div className="mt-4 divide-y divide-[#e5e5e5] font-mono text-xs">
                {coupons.map((c) => (
                  <div key={c.code} className="flex items-center justify-between py-3.5">
                    <div>
                      <div className="font-bold text-black">{c.code}</div>
                      <div className="text-[11px] text-neutral-500">
                        {c.label}
                        {c.minSpendInr > 0 ? ` (Min ${formatInr(c.minSpendInr)})` : ""}
                      </div>
                    </div>
                    <span className="text-black">{c.usedCount} USES</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 border border-[#e5e5e5] bg-[#f5f5f5] p-5">
              <h2 className="font-display text-2xl font-bold">WEBSITE HERO &amp; BUNDLES</h2>
              <div className="flex items-center gap-4 border border-[#e5e5e5] bg-white p-3">
                <div className="relative h-16 w-24 shrink-0 overflow-hidden">
                  <Image
                    src={heroBanner.imageUrl || "/images/hero-archive.jpg"}
                    alt="Hero Banner"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-display text-xl font-bold">
                    {heroBanner.headline}
                  </div>
                  <div className="font-mono text-[11px] text-neutral-500">
                    Hero CTA: {heroBanner.ctaLabel || "SHOP NOW"} // Live
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setBannerModal(true)}
                  className="border border-[#bdbdbd] bg-[#efefef] px-3 py-1.5 font-mono text-[10px] font-bold hover:border-black hover:text-black"
                >
                  EDIT
                </button>
              </div>

              <div className="flex items-center gap-4 border border-[#e5e5e5] bg-white p-3">
                <div className="relative h-16 w-24 shrink-0 overflow-hidden">
                  <Image
                    src={styleOfWeek.imageUrl || "/images/editorial-monolith.jpg"}
                    alt="Style of the Week"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-display text-xl font-bold">
                    {styleOfWeek.headline}
                  </div>
                  <div className="font-mono text-[11px] text-neutral-500">
                    Bundle: {formatInr(styleOfWeek.bundlePriceInr ?? 8499)} // Save{" "}
                    {formatInr(styleOfWeek.bundleSaveInr ?? 1298)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStyleModal(true)}
                  className="border border-[#bdbdbd] bg-[#efefef] px-3 py-1.5 font-mono text-[10px] font-bold hover:border-black hover:text-black"
                >
                  EDIT
                </button>
              </div>
              <p className="font-mono text-[11px] text-neutral-500">
                NEWSLETTER SUBSCRIBERS: <span className="text-black">LIVE IN FIRESTORE</span>
              </p>
            </div>
          </div>

          {/* Journal CMS */}
          <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold">JOURNAL CMS (/JOURNAL)</h2>
                <p className="text-xs text-neutral-500">
                  Manage editorial dispatches rendered server-side on /journal.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewJournalModal}
                className="bg-black px-3.5 py-2 font-mono text-[10px] font-bold text-white hover:bg-neutral-800"
              >
                + NEW ISSUE
              </button>
            </div>
            <div className="mt-4 divide-y divide-[#e5e5e5]">
              {journalPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                      <span className="bg-black px-2 py-0.5 font-bold text-white">
                        ISSUE {post.issue}
                      </span>
                      <span className="text-neutral-500">
                        {post.date} // {post.readTime}
                      </span>
                      <span className="border border-[#bdbdbd] bg-white px-2 py-0.5 font-bold text-black">
                        {post.isPublished ? "PUBLISHED" : "DRAFT"}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-sm font-semibold text-black">
                      {post.title}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[10px]">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPost(post);
                        setJournalModal(true);
                      }}
                      className="border border-[#bdbdbd] bg-white px-3 py-1.5 font-bold hover:border-black"
                    >
                      EDIT
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteJournalPost(post.id)}
                      aria-label={`Delete ${post.title}`}
                      className="border border-[#e5e5e5] bg-white p-1.5 text-neutral-500 hover:border-black hover:text-black"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "STAFF & PERMISSIONS" && (
        <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5">
          <h2 className="font-display text-2xl font-bold">RBAC TEAM ACCESS</h2>
          <p className="mt-1 text-xs text-neutral-500">
            Update user roles directly inside Firestore →{" "}
            <span className="font-mono text-black">users/{"{uid}"}</span>.
          </p>
          <div className="mt-4 divide-y divide-[#e5e5e5] font-mono text-xs">
            {[
              { name: "Super Admin", role: "SUPER_ADMIN", scope: "Full Access + Staff & Seed" },
              { name: "Merchandiser", role: "MERCHANDISER", scope: "Catalog, Variants, Coupons & CMS" },
              { name: "Warehouse", role: "WAREHOUSE", scope: "Packing, AWB Dispatch & Stock" },
              { name: "Support Concierge", role: "SUPPORT", scope: "Tickets, Exchanges & Reviews" },
            ].map((s) => (
              <div key={s.role} className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                <div>
                  <div className="font-sans text-sm font-semibold text-black">{s.name}</div>
                  <div className="text-neutral-500">{s.scope}</div>
                </div>
                <span className="border border-black/50 bg-white px-2.5 py-1 text-[10px] font-bold text-black">
                  {s.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "SETTINGS & AUDIT LOGS" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5 font-mono text-xs">
              <h2 className="font-display text-2xl font-bold text-black">
                INDIA STORE CONFIGURATION
              </h2>
              <dl className="mt-4 space-y-2.5">
                <div className="flex justify-between">
                  <dt className="text-neutral-500">Database</dt>
                  <dd className="text-black">Cloud Firestore (LIVE)</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-500">Currency</dt>
                  <dd>INR (₹)</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-500">Apparel GST Rule</dt>
                  <dd>5% (≤₹1,000) / 12% (&gt;₹1,000)</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-500">Free Shipping</dt>
                  <dd>{formatInr(2499)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-500">Hosting Region</dt>
                  <dd>asia-southeast1</dd>
                </div>
              </dl>
            </div>

            <div className="border border-black/50 bg-[#f5f5f5] p-5">
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold text-black">
                <Database className="h-3.5 w-3.5" /> ONE-CLICK FIRESTORE INITIALIZER
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-black">
                SEED CLOTHING CATALOG
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-neutral-700">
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
                className="mt-5 w-full bg-black py-3 font-mono text-xs font-bold text-white hover:bg-neutral-800 disabled:opacity-60"
              >
                {seeding ? "SEEDING FIRESTORE..." : "SEED FIRESTORE DATABASE NOW"}
              </button>
            </div>
          </div>

          <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">
                SECURITY &amp; PAYMENT AUDIT LOGS
              </h2>
              <span className="font-mono text-[10px] text-neutral-500">
                SUPER_ADMIN ONLY
              </span>
            </div>
            {auditLogs.length === 0 ? (
              <p className="mt-4 border border-dashed border-[#bdbdbd] bg-white p-6 text-center font-mono text-xs text-neutral-500">
                No server audit events yet. Logs appear automatically once payments, refunds,
                shipments, webhooks, or restock alerts run through Admin SDK.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto border border-[#e5e5e5] bg-white">
                <table className="w-full min-w-[620px] text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-[#e5e5e5] bg-[#fafafa] text-[10px] text-neutral-500">
                      <th className="px-4 py-2.5">TIME</th>
                      <th className="px-4 py-2.5">ACTION</th>
                      <th className="px-4 py-2.5">ORDER / SKU</th>
                      <th className="px-4 py-2.5">ACTOR</th>
                      <th className="px-4 py-2.5 text-right">AMOUNT / DETAIL</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e5e5]">
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-4 py-2.5 text-neutral-500">{log.createdAtLabel}</td>
                        <td className="px-4 py-2.5 font-bold text-black">{log.action}</td>
                        <td className="px-4 py-2.5">{log.orderNumber ?? "—"}</td>
                        <td className="px-4 py-2.5 text-neutral-600">
                          {log.staffEmail ?? "SYSTEM"}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          {log.amountInr !== undefined
                            ? formatInr(log.amountInr)
                            : log.detail ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {bannerModal && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg border border-[#e5e5e5] bg-[#f5f5f5] p-6">
            <div className="flex items-center justify-between border-b border-[#e5e5e5] pb-4">
              <h2 className="font-display text-2xl font-bold">EDIT LIVE BANNERS</h2>
              <button
                type="button"
                onClick={() => setBannerModal(false)}
                className="border border-[#e5e5e5] p-1.5"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={(e) => void handleSaveBanners(e)} className="mt-4 space-y-4">
              <div>
                <label className="font-mono text-[10px] text-neutral-500">
                  ANNOUNCEMENT BAR TEXT
                </label>
                <input
                  required
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-500">
                  HERO HEADLINE
                </label>
                <input
                  required
                  value={heroBanner.headline}
                  onChange={(e) =>
                    setHeroBanner((p) => ({ ...p, headline: e.target.value }))
                  }
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-display text-xl"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-500">
                  HERO SUBTEXT
                </label>
                <textarea
                  rows={3}
                  value={heroBanner.subtext || ""}
                  onChange={(e) =>
                    setHeroBanner((p) => ({ ...p, subtext: e.target.value }))
                  }
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-mono text-[10px] text-neutral-500">
                    CTA LABEL
                  </label>
                  <input
                    value={heroBanner.ctaLabel || ""}
                    onChange={(e) =>
                      setHeroBanner((p) => ({ ...p, ctaLabel: e.target.value }))
                    }
                    className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] text-neutral-500">
                    CTA LINK
                  </label>
                  <input
                    value={heroBanner.ctaHref || ""}
                    onChange={(e) =>
                      setHeroBanner((p) => ({ ...p, ctaHref: e.target.value }))
                    }
                    className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-black py-3 font-mono text-xs font-bold text-white"
              >
                PUBLISH BANNERS LIVE
              </button>
            </form>
          </div>
        </div>
      )}

      {styleModal && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto border border-[#e5e5e5] bg-[#f5f5f5] p-6">
            <div className="flex items-center justify-between border-b border-[#e5e5e5] pb-4">
              <h2 className="font-display text-2xl font-bold">
                EDIT STYLE OF THE WEEK
              </h2>
              <button
                type="button"
                onClick={() => setStyleModal(false)}
                className="border border-[#e5e5e5] p-1.5"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={(e) => void handleSaveStyleOfWeek(e)} className="mt-4 space-y-4">
              <div>
                <label className="font-mono text-[10px] text-neutral-500">EYEBROW</label>
                <input
                  value={styleOfWeek.eyebrow || ""}
                  onChange={(e) =>
                    setStyleOfWeek((p) => ({ ...p, eyebrow: e.target.value }))
                  }
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-500">
                  BUNDLE HEADLINE
                </label>
                <input
                  required
                  value={styleOfWeek.headline}
                  onChange={(e) =>
                    setStyleOfWeek((p) => ({ ...p, headline: e.target.value }))
                  }
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-display text-xl"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-500">
                  DESCRIPTION
                </label>
                <textarea
                  rows={2}
                  value={styleOfWeek.subtext || ""}
                  onChange={(e) =>
                    setStyleOfWeek((p) => ({ ...p, subtext: e.target.value }))
                  }
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-mono text-[10px] text-neutral-500">
                    BUNDLE PRICE (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={styleOfWeek.bundlePriceInr ?? 8499}
                    onChange={(e) =>
                      setStyleOfWeek((p) => ({
                        ...p,
                        bundlePriceInr: Number(e.target.value) || 0,
                      }))
                    }
                    className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] text-neutral-500">
                    SAVINGS (₹)
                  </label>
                  <input
                    type="number"
                    value={styleOfWeek.bundleSaveInr ?? 0}
                    onChange={(e) =>
                      setStyleOfWeek((p) => ({
                        ...p,
                        bundleSaveInr: Number(e.target.value) || 0,
                      }))
                    }
                    className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-sm"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="font-mono text-[10px] text-neutral-500">
                  3 GARMENTS IN BUNDLE
                </label>
                {[0, 1, 2].map((slotIdx) => (
                  <select
                    key={slotIdx}
                    value={bundleIds[slotIdx] ?? products[slotIdx]?.id ?? ""}
                    onChange={(e) => {
                      const nextIds = [...bundleIds];
                      nextIds[slotIdx] = e.target.value;
                      setStyleOfWeek((p) => ({ ...p, bundleProductIds: nextIds }));
                    }}
                    className="w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs"
                  >
                    {products.map((prod) => (
                      <option key={prod.id} value={prod.id}>
                        {prod.name} ({formatInr(prod.sellingPriceInr)})
                      </option>
                    ))}
                  </select>
                ))}
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-500">
                  IMAGE URL
                </label>
                <input
                  value={styleOfWeek.imageUrl || ""}
                  onChange={(e) =>
                    setStyleOfWeek((p) => ({ ...p, imageUrl: e.target.value }))
                  }
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-black py-3 font-mono text-xs font-bold text-white"
              >
                PUBLISH BUNDLE LIVE
              </button>
            </form>
          </div>
        </div>
      )}

      {journalModal && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto border border-[#e5e5e5] bg-[#f5f5f5] p-6">
            <div className="flex items-center justify-between border-b border-[#e5e5e5] pb-4">
              <h2 className="font-display text-2xl font-bold">
                {editingPost.id ? `EDIT ISSUE ${editingPost.issue}` : "NEW JOURNAL ISSUE"}
              </h2>
              <button
                type="button"
                onClick={() => setJournalModal(false)}
                className="border border-[#e5e5e5] p-1.5"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={(e) => void handleSaveJournalPost(e)} className="mt-4 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-mono text-[10px] text-neutral-500">ISSUE #</label>
                  <input
                    type="number"
                    required
                    value={editingPost.issue}
                    onChange={(e) =>
                      setEditingPost((p) => ({ ...p, issue: Number(e.target.value) || 1 }))
                    }
                    className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] text-neutral-500">DATE</label>
                  <input
                    required
                    value={editingPost.date}
                    onChange={(e) => setEditingPost((p) => ({ ...p, date: e.target.value }))}
                    className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] text-neutral-500">READ TIME</label>
                  <input
                    required
                    value={editingPost.readTime}
                    onChange={(e) =>
                      setEditingPost((p) => ({ ...p, readTime: e.target.value }))
                    }
                    className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-500">TITLE</label>
                <input
                  required
                  value={editingPost.title}
                  onChange={(e) => setEditingPost((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Why 420GSM Cotton Holds Its Silhouette"
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-500">EXCERPT</label>
                <textarea
                  rows={3}
                  required
                  value={editingPost.excerpt}
                  onChange={(e) =>
                    setEditingPost((p) => ({ ...p, excerpt: e.target.value }))
                  }
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-500">IMAGE URL</label>
                <input
                  value={editingPost.image}
                  onChange={(e) => setEditingPost((p) => ({ ...p, image: e.target.value }))}
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs"
                />
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-700">
                <input
                  type="checkbox"
                  checked={editingPost.isPublished}
                  onChange={(e) =>
                    setEditingPost((p) => ({ ...p, isPublished: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#000000]"
                />
                Publish live on /journal
              </label>
              <button
                type="submit"
                className="w-full bg-black py-3 font-mono text-xs font-bold text-white"
              >
                SAVE JOURNAL ISSUE
              </button>
            </form>
          </div>
        </div>
      )}

      {couponModal && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md border border-[#e5e5e5] bg-[#f5f5f5] p-6">
            <div className="flex items-center justify-between border-b border-[#e5e5e5] pb-4">
              <h2 className="font-display text-2xl font-bold">CREATE PROMO CODE</h2>
              <button
                type="button"
                onClick={() => setCouponModal(false)}
                className="border border-[#e5e5e5] p-1.5"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateCoupon} className="mt-4 space-y-4">
              <div>
                <label className="font-mono text-[10px] text-neutral-500">CODE</label>
                <input
                  required
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="WINTER20"
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-sm uppercase"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-mono text-[10px] text-neutral-500">TYPE</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as CouponRule["type"])}
                    className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 text-xs"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FLAT_INR">Flat INR (₹)</option>
                    <option value="FREE_SHIPPING">Free Shipping</option>
                  </select>
                </div>
                <div>
                  <label className="font-mono text-[10px] text-neutral-500">VALUE</label>
                  <input
                    required
                    type="number"
                    disabled={newType === "FREE_SHIPPING"}
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-sm disabled:opacity-40"
                  />
                </div>
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-500">MIN SPEND (₹)</label>
                <input
                  type="number"
                  value={newMin}
                  onChange={(e) => setNewMin(e.target.value)}
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-black py-3 font-mono text-xs font-bold text-white"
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
