"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Plus, Upload, X } from "lucide-react";
import { DEMO_ORDERS, type DemoOrder } from "@/lib/catalog-data";
import { cn, formatInr, INDIAN_STATES } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  createReturnRequestFs,
  listUserAddressesFs,
  listUserOrdersFs,
  listUserReturnsFs,
  saveUserAddressesFs,
  type FirestoreReturnRecord,
  type SavedAddress,
} from "@/lib/firebase/firestore-service";
import { uploadReturnProofImage } from "@/lib/firebase/storage-service";

const TABS = [
  "OVERVIEW & PROFILE",
  "ORDERS & TRACKING",
  "SAVED ADDRESSES",
  "SIZE EXCHANGES",
  "CLUB POINTS",
] as const;

export default function AccountPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user, profile, loading, logout } = useAuth();
  const [tab, setTab] = useState<(typeof TABS)[number]>("OVERVIEW & PROFILE");

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);
  const [addrModalOpen, setAddrModalOpen] = useState(false);
  const [exchangeModalOpen, setExchangeModalOpen] = useState(false);
  const [exchangeOrder, setExchangeOrder] = useState("TMC-9046");
  const [exchangeSize, setExchangeSize] = useState("M");
  const [exchangeReason, setExchangeReason] = useState("Too large / boxy");
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [proofUploading, setProofUploading] = useState(false);
  const [exchangeSubmitting, setExchangeSubmitting] = useState(false);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [myOrders, setMyOrders] = useState<DemoOrder[]>([]);
  const [myReturns, setMyReturns] = useState<FirestoreReturnRecord[]>([]);
  const [newAddr, setNewAddr] = useState({
    name: "",
    line1: "",
    city: "",
    state: "Karnataka",
    pin: "",
    phone: "",
  });

  useEffect(() => {
    if (!user) return;
    let active = true;
    void listUserAddressesFs(user.uid).then((rows) => {
      if (active) setAddresses(rows);
    });
    void listUserOrdersFs(profile?.email || user.email).then((rows) => {
      if (active) setMyOrders(rows);
    });
    void listUserReturnsFs(user.uid).then((rows) => {
      if (active) setMyReturns(rows);
    });
    return () => {
      active = false;
    };
  }, [user, profile?.email]);

  const activeOrder = myOrders[0] ?? DEMO_ORDERS[0];

  async function handleSaveAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const next: SavedAddress[] = [
      ...addresses,
      {
        id: `addr-${Date.now()}`,
        ...newAddr,
        isDefault: addresses.length === 0,
      },
    ];
    setAddresses(next);
    setNewAddr({ name: "", line1: "", city: "", state: "Karnataka", pin: "", phone: "" });
    setAddrModalOpen(false);
    try {
      await saveUserAddressesFs(user.uid, next);
      showToast("Delivery address saved to Firestore ✓");
    } catch {
      showToast("Address added locally", "info");
    }
  }

  if (loading || !user) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-[1440px] items-center justify-center px-4">
        <div className="font-mono text-xs tracking-widest text-[#d6ff00]">
          LOADING MEMBER PROFILE...
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8 lg:py-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
        {/* Sidebar */}
        <aside className="border border-[#2e2e2e] bg-[#191919] p-5">
          <p className="font-mono text-[10px] font-bold tracking-widest text-[#d6ff00]">
            {(profile?.tier ?? "MEMBER").replace("_", " ")}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold">
            {profile?.name || "CLUB MEMBER"}
          </h1>
          <p className="font-mono text-xs text-neutral-400">
            {profile?.email || user.email}
          </p>
          {profile?.phone && (
            <p className="mt-0.5 font-mono text-[11px] text-neutral-500">
              {profile.phone}
            </p>
          )}

          <nav className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={cn(
                  "shrink-0 border-l-2 px-3 py-2.5 text-left font-mono text-xs font-semibold transition",
                  tab === t
                    ? "border-[#d6ff00] bg-[#202020] text-white"
                    : "border-transparent text-neutral-400 hover:text-white"
                )}
              >
                {t}
              </button>
            ))}
          </nav>

          <div className="mt-5 space-y-2">
            <Link
              href="/wishlist"
              className="block border border-[#2e2e2e] bg-[#101010] px-3 py-2.5 text-center font-mono text-xs font-bold text-[#d6ff00] hover:border-[#d6ff00]"
            >
              OPEN WISHLIST
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
                showToast("Signed out cleanly");
                router.push("/");
              }}
              className="block w-full border border-[#2e2e2e] bg-[#101010] px-3 py-2 text-center font-mono text-[11px] text-neutral-400 hover:border-[#ef4444] hover:text-[#ef4444]"
            >
              SIGN OUT
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: "YOUR ORDERS", value: String(myOrders.length), accent: true },
              { label: "CLUB POINTS", value: String(profile?.clubPoints ?? 0) },
              { label: "EXCHANGE REQUESTS", value: String(myReturns.length) },
            ].map((k) => (
              <div key={k.label} className="border border-[#2e2e2e] bg-[#191919] p-5">
                <p className="font-mono text-[11px] text-neutral-400">{k.label}</p>
                <div
                  className={cn(
                    "mt-2 font-display text-4xl font-bold",
                    k.accent ? "text-[#d6ff00]" : "text-white"
                  )}
                >
                  {k.value}
                </div>
              </div>
            ))}
          </div>

          {(tab === "OVERVIEW & PROFILE" || tab === "ORDERS & TRACKING") && (
            <>
              <div className="border border-[#2e2e2e] bg-[#191919] p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#d6ff00]">
                      ORDER #{activeOrder.orderNumber}
                    </p>
                    <h2 className="mt-1 font-display text-3xl font-bold">
                      IN TRANSIT — {activeOrder.courier?.toUpperCase()}
                    </h2>
                  </div>
                  <span className="border border-[#d6ff00]/60 bg-[#101010] px-3 py-1.5 font-mono text-[11px] text-[#d6ff00]">
                    AWB: {activeOrder.awb}
                  </span>
                </div>
                <div className="mt-6 grid grid-cols-4 gap-2">
                  {["PLACED", "PACKED", "SHIPPED", "DELIVERED"].map((stepLabel, idx) => (
                    <div key={stepLabel}>
                      <div
                        className={cn(
                          "h-1.5 w-full",
                          idx <= 2 ? "bg-[#d6ff00]" : "bg-[#2e2e2e]"
                        )}
                      />
                      <div
                        className={cn(
                          "mt-2 font-mono text-[10px] font-bold sm:text-xs",
                          idx <= 2 ? "text-[#d6ff00]" : "text-neutral-500"
                        )}
                      >
                        {stepLabel}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-[#2e2e2e] bg-[#191919] p-6">
                <h2 className="font-display text-2xl font-bold">RECENT ORDERS</h2>
                <div className="mt-4 divide-y divide-[#2e2e2e]">
                  {DEMO_ORDERS.slice(0, 3).map((ord) => (
                    <div
                      key={ord.orderNumber}
                      className="flex flex-wrap items-center justify-between gap-3 py-4"
                    >
                      <div>
                        <div className="font-mono text-xs font-bold text-white">
                          #{ord.orderNumber} // {ord.itemsSummary}
                        </div>
                        <div className="mt-1 font-mono text-[11px] text-neutral-400">
                          {ord.placedDate} • {ord.paymentMethod} • {ord.cityState}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-bold">
                          {formatInr(ord.totalInr)}
                        </span>
                        <span className="border border-[#22c55e]/50 bg-[#101010] px-2.5 py-1 font-mono text-[10px] font-bold text-[#22c55e]">
                          {ord.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === "SAVED ADDRESSES" && (
            <div className="border border-[#2e2e2e] bg-[#191919] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold">SAVED INDIA ADDRESSES</h2>
                <button
                  type="button"
                  onClick={() => setAddrModalOpen(true)}
                  className="flex items-center gap-1.5 bg-[#d6ff00] px-4 py-2 font-mono text-xs font-bold text-[#101010]"
                >
                  <Plus className="h-3.5 w-3.5" /> ADD ADDRESS
                </button>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {addresses.map((a) => (
                  <div
                    key={a.id}
                    className={cn(
                      "border bg-[#101010] p-4 font-mono text-xs",
                      a.isDefault ? "border-[#d6ff00]/50" : "border-[#2e2e2e]"
                    )}
                  >
                    {a.isDefault && (
                      <span className="bg-[#d6ff00] px-2 py-0.5 text-[10px] font-bold text-[#101010]">
                        DEFAULT
                      </span>
                    )}
                    <p className="mt-2 font-sans text-sm font-semibold text-white">
                      {a.name}
                    </p>
                    <p className="mt-1 text-neutral-400">
                      {a.line1}
                      <br />
                      {a.city}, {a.state} — {a.pin}
                      <br />
                      {a.phone}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "SIZE EXCHANGES" && (
            <div className="border border-[#2e2e2e] bg-[#191919] p-6">
              <h2 className="font-display text-2xl font-bold">
                7-DAY FREE SIZE EXCHANGE
              </h2>
              <p className="mt-2 max-w-xl text-sm text-neutral-400">
                Need a looser tee, smaller waist, or longer jacket? Select your delivered
                order to lock your replacement size and book a free reverse pickup across
                India.
              </p>
              <button
                type="button"
                onClick={() => setExchangeModalOpen(true)}
                className="mt-5 bg-[#d6ff00] px-6 py-3 font-mono text-xs font-bold text-[#101010]"
              >
                REQUEST SIZE EXCHANGE
              </button>
            </div>
          )}

          {tab === "CLUB POINTS" && (
            <div className="border border-[#2e2e2e] bg-[#191919] p-6">
              <h2 className="font-display text-2xl font-bold">
                CLUB POINTS LEDGER // 2,450 PTS
              </h2>
              <p className="mt-1 text-xs text-neutral-400">
                Earn 10 pts per ₹100 spent. Redeem 500 pts = ₹250 off at checkout.
              </p>
              <div className="mt-5 divide-y divide-[#2e2e2e] font-mono text-xs">
                {[
                  { label: "Order #TMC-9048 (Drop 04)", date: "19 Dec 2026", pts: "+467" },
                  { label: "Order #TMC-9046 (Monolith Overshirt)", date: "14 Dec 2026", pts: "+430" },
                  { label: "Redeemed on #TMC-8991", date: "02 Dec 2026", pts: "-500" },
                  { label: "Black Tier Welcome Bonus", date: "12 Nov 2026", pts: "+1,000" },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between py-3.5">
                    <div>
                      <div className="text-white">{row.label}</div>
                      <div className="text-[10px] text-neutral-500">{row.date}</div>
                    </div>
                    <span
                      className={cn(
                        "font-bold",
                        row.pts.startsWith("+") ? "text-[#d6ff00]" : "text-[#ef4444]"
                      )}
                    >
                      {row.pts}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Address Modal */}
      {addrModalOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg border border-[#2e2e2e] bg-[#191919] p-6">
            <div className="flex items-center justify-between border-b border-[#2e2e2e] pb-4">
              <h2 className="font-display text-2xl font-bold">ADD INDIA ADDRESS</h2>
              <button
                type="button"
                onClick={() => setAddrModalOpen(false)}
                className="border border-[#2e2e2e] p-1.5"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveAddress} className="mt-4 grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Full Name"
                value={newAddr.name}
                onChange={(e) => setNewAddr({ ...newAddr, name: e.target.value })}
                className="col-span-2 border border-[#404040] bg-[#101010] px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Flat / Street Address"
                value={newAddr.line1}
                onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                className="col-span-2 border border-[#404040] bg-[#101010] px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="City"
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                className="border border-[#404040] bg-[#101010] px-3 py-2 text-sm"
              />
              <select
                value={newAddr.state}
                onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                className="border border-[#404040] bg-[#101010] px-3 py-2 text-sm"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st}>{st}</option>
                ))}
              </select>
              <input
                required
                maxLength={6}
                placeholder="PIN Code"
                value={newAddr.pin}
                onChange={(e) => setNewAddr({ ...newAddr, pin: e.target.value.replace(/\D/g, "") })}
                className="border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-sm"
              />
              <input
                required
                placeholder="+91 Mobile"
                value={newAddr.phone}
                onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                className="border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-sm"
              />
              <button
                type="submit"
                className="col-span-2 mt-2 bg-[#d6ff00] py-3 font-mono text-xs font-bold text-[#101010]"
              >
                SAVE ADDRESS
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Size Exchange Modal */}
      {exchangeModalOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg border border-[#2e2e2e] bg-[#191919] p-6">
            <div className="flex items-center justify-between border-b border-[#2e2e2e] pb-4">
              <h2 className="font-display text-2xl font-bold">BOOK SIZE EXCHANGE</h2>
              <button
                type="button"
                onClick={() => setExchangeModalOpen(false)}
                className="border border-[#2e2e2e] p-1.5"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setExchangeSubmitting(true);
                try {
                  const reqId = await createReturnRequestFs({
                    orderNo: exchangeOrder,
                    userId: user.uid,
                    customer: profile?.name || user.email || "Member",
                    garment:
                      exchangeOrder === "TMC-9046"
                        ? "Monolith Heavy Wool Overshirt (L)"
                        : "Obsidian 420GSM Box Tee (L)",
                    type: "SIZE_EXCHANGE",
                    detail: `L → ${exchangeSize} (${exchangeReason})${proofUrl ? " [Photo attached]" : ""}`,
                    amountInr: exchangeOrder === "TMC-9046" ? 4299 : 1999,
                  });
                  setExchangeModalOpen(false);
                  setProofUrl(null);
                  showToast(`Size exchange ${reqId} submitted ✓`);
                } catch (err) {
                  showToast(
                    err instanceof Error ? err.message : "Could not submit exchange",
                    "error"
                  );
                } finally {
                  setExchangeSubmitting(false);
                }
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="font-mono text-[10px] text-neutral-400">ORDER</label>
                <select
                  value={exchangeOrder}
                  onChange={(e) => setExchangeOrder(e.target.value)}
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-xs"
                >
                  <option value="TMC-9046">#TMC-9046 — Monolith Heavy Wool Overshirt (L)</option>
                  <option value="TMC-9048">#TMC-9048 — Obsidian 420GSM Box Tee (L)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-mono text-[10px] text-neutral-400">
                    REPLACEMENT SIZE
                  </label>
                  <select
                    value={exchangeSize}
                    onChange={(e) => setExchangeSize(e.target.value)}
                    className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-xs"
                  >
                    <option value="M">M</option>
                    <option value="XL">XL</option>
                    <option value="S">S</option>
                  </select>
                </div>
                <div>
                  <label className="font-mono text-[10px] text-neutral-400">REASON</label>
                  <select
                    value={exchangeReason}
                    onChange={(e) => setExchangeReason(e.target.value)}
                    className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2 text-xs"
                  >
                    <option>Too large / boxy</option>
                    <option>Too tight</option>
                    <option>Length issue</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-400">
                  GARMENT / TAG PHOTO (OPTIONAL, MAX 5 MB)
                </label>
                <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 border border-dashed border-[#404040] bg-[#101010] px-3 py-3 font-mono text-[11px] text-neutral-300 hover:border-[#d6ff00] hover:text-[#d6ff00]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>
                    {proofUploading
                      ? "UPLOADING TO STORAGE..."
                      : proofUrl
                        ? "PROOF PHOTO ATTACHED ✓"
                        : "UPLOAD TAG / GARMENT PHOTO"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setProofUploading(true);
                      try {
                        const url = await uploadReturnProofImage(user.uid, file);
                        setProofUrl(url);
                        showToast("Proof photo uploaded ✓");
                      } catch (err) {
                        showToast(
                          err instanceof Error ? err.message : "Upload failed",
                          "error"
                        );
                      } finally {
                        setProofUploading(false);
                      }
                    }}
                  />
                </label>
              </div>
              <button
                type="submit"
                disabled={exchangeSubmitting || proofUploading}
                className="w-full bg-[#d6ff00] py-3 font-mono text-xs font-bold text-[#101010] disabled:opacity-60"
              >
                {exchangeSubmitting ? "SUBMITTING..." : "CONFIRM FREE REVERSE PICKUP"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
