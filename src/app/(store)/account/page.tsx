"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Plus, Upload, X } from "lucide-react";
import type { DemoOrder } from "@/lib/catalog-data";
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
  const [exchangeOrder, setExchangeOrder] = useState("");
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
    city: "Salem",
    state: "Tamil Nadu",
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
      if (active) {
        setMyOrders(rows);
        if (rows.length > 0) setExchangeOrder(rows[0].orderNumber);
      }
    });
    void listUserReturnsFs(user.uid).then((rows) => {
      if (active) setMyReturns(rows);
    });
    return () => {
      active = false;
    };
  }, [user, profile?.email]);

  const activeOrder = myOrders[0] ?? null;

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
    setNewAddr({ name: "", line1: "", city: "Salem", state: "Tamil Nadu", pin: "", phone: "" });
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
        <div className="font-mono text-xs tracking-widest text-black">
          LOADING MEMBER PROFILE...
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8 lg:py-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
        {/* Sidebar */}
        <aside className="border border-[#e5e5e5] bg-[#f5f5f5] p-5">
          <p className="font-mono text-[10px] font-bold tracking-widest text-black">
            {(profile?.tier ?? "MEMBER").replace("_", " ")}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold">
            {profile?.name || "CLUB MEMBER"}
          </h1>
          <p className="font-mono text-xs text-neutral-500">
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
                    ? "border-black bg-[#efefef] text-black"
                    : "border-transparent text-neutral-500 hover:text-black"
                )}
              >
                {t}
              </button>
            ))}
          </nav>

          <div className="mt-5 space-y-2">
            <Link
              href="/wishlist"
              className="block border border-[#e5e5e5] bg-white px-3 py-2.5 text-center font-mono text-xs font-bold text-black hover:border-black"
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
              className="block w-full border border-[#e5e5e5] bg-white px-3 py-2 text-center font-mono text-[11px] text-neutral-500 hover:border-black hover:text-black"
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
              <div key={k.label} className="border border-[#e5e5e5] bg-[#f5f5f5] p-5">
                <p className="font-mono text-[11px] text-neutral-500">{k.label}</p>
                <div
                  className={cn(
                    "mt-2 font-display text-4xl font-bold",
                    k.accent ? "text-black" : "text-black"
                  )}
                >
                  {k.value}
                </div>
              </div>
            ))}
          </div>

          {(tab === "OVERVIEW & PROFILE" || tab === "ORDERS & TRACKING") && (
            <>
              {activeOrder && (
                <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-bold text-black">
                        ORDER #{activeOrder.orderNumber}
                      </p>
                      <h2 className="mt-1 font-display text-3xl font-bold">
                        {activeOrder.status}
                        {activeOrder.courier ? ` — ${activeOrder.courier.toUpperCase()}` : ""}
                      </h2>
                    </div>
                    {activeOrder.awb && (
                      <span className="border border-black/60 bg-white px-3 py-1.5 font-mono text-[11px] text-black">
                        AWB: {activeOrder.awb}
                      </span>
                    )}
                  </div>
                  <div className="mt-6 grid grid-cols-4 gap-2">
                    {["PLACED", "PACKED", "SHIPPED", "DELIVERED"].map((stepLabel, idx) => {
                      const activeStep =
                        activeOrder.status === "DELIVERED"
                          ? 3
                          : activeOrder.status === "SHIPPED"
                            ? 2
                            : activeOrder.status === "PACKED"
                              ? 1
                              : 0;
                      return (
                        <div key={stepLabel}>
                          <div
                            className={cn(
                              "h-1.5 w-full",
                              idx <= activeStep ? "bg-black" : "bg-[#e5e5e5]"
                            )}
                          />
                          <div
                            className={cn(
                              "mt-2 font-mono text-[10px] font-bold sm:text-xs",
                              idx <= activeStep ? "text-black" : "text-neutral-500"
                            )}
                          >
                            {stepLabel}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-6">
                <h2 className="font-display text-2xl font-bold">RECENT ORDERS</h2>
                {myOrders.length === 0 ? (
                  <div className="mt-4 border border-dashed border-[#bdbdbd] bg-white p-8 text-center font-mono text-xs text-neutral-500">
                    You haven&apos;t placed any orders yet.{" "}
                    <Link href="/shop" className="font-bold text-black underline">
                      Browse latest drops →
                    </Link>
                  </div>
                ) : (
                  <div className="mt-4 divide-y divide-[#e5e5e5]">
                    {myOrders.map((ord) => (
                      <div
                        key={ord.orderNumber}
                        className="flex flex-wrap items-center justify-between gap-3 py-4"
                      >
                        <div>
                          <div className="font-mono text-xs font-bold text-black">
                            #{ord.orderNumber} // {ord.itemsSummary}
                          </div>
                          <div className="mt-1 font-mono text-[11px] text-neutral-500">
                            {ord.placedDate} • {ord.paymentMethod} • {ord.cityState}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm font-bold">
                            {formatInr(ord.totalInr)}
                          </span>
                          <span className="border border-black/50 bg-white px-2.5 py-1 font-mono text-[10px] font-bold text-black">
                            {ord.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {tab === "SAVED ADDRESSES" && (
            <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold">SAVED INDIA ADDRESSES</h2>
                <button
                  type="button"
                  onClick={() => setAddrModalOpen(true)}
                  className="flex items-center gap-1.5 bg-black px-4 py-2 font-mono text-xs font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> ADD ADDRESS
                </button>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {addresses.map((a) => (
                  <div
                    key={a.id}
                    className={cn(
                      "border bg-white p-4 font-mono text-xs",
                      a.isDefault ? "border-black/50" : "border-[#e5e5e5]"
                    )}
                  >
                    {a.isDefault && (
                      <span className="bg-black px-2 py-0.5 text-[10px] font-bold text-white">
                        DEFAULT
                      </span>
                    )}
                    <p className="mt-2 font-sans text-sm font-semibold text-black">
                      {a.name}
                    </p>
                    <p className="mt-1 text-neutral-500">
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
            <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-6">
              <h2 className="font-display text-2xl font-bold">
                7-DAY FREE SIZE EXCHANGE
              </h2>
              <p className="mt-2 max-w-xl text-sm text-neutral-500">
                Need a looser tee, smaller waist, or longer jacket? Select your delivered
                order to lock your replacement size and book a free reverse pickup across
                India.
              </p>
              <button
                type="button"
                onClick={() => setExchangeModalOpen(true)}
                className="mt-5 bg-black px-6 py-3 font-mono text-xs font-bold text-white"
              >
                REQUEST SIZE EXCHANGE
              </button>
            </div>
          )}

          {tab === "CLUB POINTS" && (
            <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-6">
              <h2 className="font-display text-2xl font-bold">
                CLUB POINTS LEDGER // {profile?.clubPoints ?? 0} PTS
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                Earn 10 pts per ₹100 spent. Redeem 500 pts = ₹250 off at checkout.
              </p>
              <div className="mt-5 border border-dashed border-[#bdbdbd] bg-white p-8 text-center font-mono text-xs text-neutral-500">
                Your live Club Points balance is{" "}
                <span className="font-bold text-black">{profile?.clubPoints ?? 0} PTS</span>.
                Points earned from completed orders will reflect here automatically.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Address Modal */}
      {addrModalOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg border border-[#e5e5e5] bg-[#f5f5f5] p-6">
            <div className="flex items-center justify-between border-b border-[#e5e5e5] pb-4">
              <h2 className="font-display text-2xl font-bold">ADD INDIA ADDRESS</h2>
              <button
                type="button"
                onClick={() => setAddrModalOpen(false)}
                className="border border-[#e5e5e5] p-1.5"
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
                className="col-span-2 border border-[#bdbdbd] bg-white px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Flat / Street Address"
                value={newAddr.line1}
                onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                className="col-span-2 border border-[#bdbdbd] bg-white px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="City"
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                className="border border-[#bdbdbd] bg-white px-3 py-2 text-sm"
              />
              <select
                value={newAddr.state}
                onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                className="border border-[#bdbdbd] bg-white px-3 py-2 text-sm"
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
                className="border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-sm"
              />
              <input
                required
                placeholder="+91 Mobile"
                value={newAddr.phone}
                onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                className="border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-sm"
              />
              <button
                type="submit"
                className="col-span-2 mt-2 bg-black py-3 font-mono text-xs font-bold text-white"
              >
                SAVE ADDRESS
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Size Exchange Modal */}
      {exchangeModalOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg border border-[#e5e5e5] bg-[#f5f5f5] p-6">
            <div className="flex items-center justify-between border-b border-[#e5e5e5] pb-4">
              <h2 className="font-display text-2xl font-bold">BOOK SIZE EXCHANGE</h2>
              <button
                type="button"
                onClick={() => setExchangeModalOpen(false)}
                className="border border-[#e5e5e5] p-1.5"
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
                  const chosen = myOrders.find((o) => o.orderNumber === exchangeOrder);
                  const reqId = await createReturnRequestFs({
                    orderNo: exchangeOrder || "ORDER",
                    userId: user.uid,
                    customer: profile?.name || user.email || "Member",
                    garment: chosen?.itemsSummary || "Garment exchange request",
                    type: "SIZE_EXCHANGE",
                    detail: `Replacement size ${exchangeSize} (${exchangeReason})${proofUrl ? " [Photo attached]" : ""}`,
                    amountInr: chosen?.totalInr ?? 0,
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
                <label className="font-mono text-[10px] text-neutral-500">ORDER</label>
                {myOrders.length > 0 ? (
                  <select
                    value={exchangeOrder}
                    onChange={(e) => setExchangeOrder(e.target.value)}
                    className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs"
                  >
                    {myOrders.map((o) => (
                      <option key={o.orderNumber} value={o.orderNumber}>
                        #{o.orderNumber} — {o.itemsSummary}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    required
                    value={exchangeOrder}
                    onChange={(e) => setExchangeOrder(e.target.value)}
                    placeholder="Enter order number"
                    className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs"
                  />
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-mono text-[10px] text-neutral-500">
                    REPLACEMENT SIZE
                  </label>
                  <select
                    value={exchangeSize}
                    onChange={(e) => setExchangeSize(e.target.value)}
                    className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs"
                  >
                    <option value="M">M</option>
                    <option value="XL">XL</option>
                    <option value="S">S</option>
                  </select>
                </div>
                <div>
                  <label className="font-mono text-[10px] text-neutral-500">REASON</label>
                  <select
                    value={exchangeReason}
                    onChange={(e) => setExchangeReason(e.target.value)}
                    className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2 text-xs"
                  >
                    <option>Too large / boxy</option>
                    <option>Too tight</option>
                    <option>Length issue</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-500">
                  GARMENT / TAG PHOTO (OPTIONAL, MAX 5 MB)
                </label>
                <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 border border-dashed border-[#bdbdbd] bg-white px-3 py-3 font-mono text-[11px] text-neutral-700 hover:border-black hover:text-black">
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
                className="w-full bg-black py-3 font-mono text-xs font-bold text-white disabled:opacity-60"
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
