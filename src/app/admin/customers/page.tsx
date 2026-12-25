"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { cn, formatInr } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import {
  adjustCustomerPointsFs,
  listCustomersFs,
  updateCustomerNotesFs,
  type CustomerDirectoryRecord,
} from "@/lib/firebase/firestore-service";

const FALLBACK_CUSTOMERS: CustomerDirectoryRecord[] = [
  { uid: "c1", name: "Rohan Mehta", email: "rohan.mehta@example.in", phone: "+91 98201 44120", city: "Mumbai, Maharashtra", tier: "BLACK_TIER", ordersCount: 7, ltvInr: 28490, clubPoints: 2450, lastOrder: "19 Dec 2026" },
  { uid: "c2", name: "Arjun Nair", email: "arjun.nair@example.in", phone: "+91 99001 77231", city: "Bengaluru, Karnataka", tier: "SILVER", ordersCount: 4, ltvInr: 16290, clubPoints: 1120, lastOrder: "18 Dec 2026" },
];

export default function AdminCustomersPage() {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState<CustomerDirectoryRecord[]>(FALLBACK_CUSTOMERS);
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState("ALL");
  const [active, setActive] = useState<CustomerDirectoryRecord | null>(null);
  const [bonusPts, setBonusPts] = useState("250");
  const [notesDraft, setNotesDraft] = useState("");

  useEffect(() => {
    let mounted = true;
    void listCustomersFs().then((rows) => {
      if (mounted && rows.length > 0) setCustomers(rows);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = customers.filter((c) => {
    if (tier !== "ALL" && c.tier !== tier) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
      );
    }
    return true;
  });

  async function creditPoints() {
    if (!active) return;
    const delta = Number(bonusPts) || 0;
    if (!delta) return;
    try {
      await adjustCustomerPointsFs(active.uid, delta);
      const updated = { ...active, clubPoints: active.clubPoints + delta };
      setActive(updated);
      setCustomers((prev) => prev.map((c) => (c.uid === active.uid ? updated : c)));
      showToast(`+${delta} Club Points credited to ${active.name} ✓`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to credit points", "error");
    }
  }

  async function saveNotes() {
    if (!active) return;
    try {
      await updateCustomerNotesFs(active.uid, notesDraft);
      setCustomers((prev) =>
        prev.map((c) => (c.uid === active.uid ? { ...c, notes: notesDraft } : c))
      );
      showToast(`Notes saved for ${active.name} ✓`);
      setActive(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save notes", "error");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e5e5] pb-5">
        <div>
          <p className="font-mono text-[10px] text-black">CRM // LIVE FIRESTORE USERS</p>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            CUSTOMERS ({customers.length})
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, city..."
            className="border border-[#e5e5e5] bg-[#f5f5f5] px-3.5 py-2 font-mono text-xs focus:border-black focus:outline-none"
          />
          <select
            value={tier}
            onChange={(e) => setTier(e.target.value)}
            className="border border-[#e5e5e5] bg-[#f5f5f5] px-3 py-2 font-mono text-xs"
          >
            <option value="ALL">All Tiers</option>
            <option value="BLACK_TIER">Black Tier</option>
            <option value="SILVER">Silver</option>
            <option value="MEMBER">Member</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto border border-[#e5e5e5] bg-[#f5f5f5]">
        <table className="w-full min-w-[700px] text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-[#e5e5e5] bg-[#fafafa] text-[10px] text-neutral-500">
              <th className="px-4 py-3">CUSTOMER</th>
              <th className="px-4 py-3">CITY</th>
              <th className="px-4 py-3">TIER</th>
              <th className="px-4 py-3">ORDERS</th>
              <th className="px-4 py-3">CLUB PTS</th>
              <th className="px-4 py-3 text-right">LTV</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e5e5]">
            {filtered.map((c) => (
              <tr
                key={c.uid}
                onClick={() => {
                  setActive(c);
                  setNotesDraft(c.notes || "");
                }}
                className="cursor-pointer transition hover:bg-[#efefef]"
              >
                <td className="px-4 py-3.5">
                  <div className="font-sans text-sm font-semibold text-black">{c.name}</div>
                  <div className="text-[11px] text-neutral-500">{c.email}</div>
                </td>
                <td className="px-4 py-3.5 text-neutral-700">{c.city}</td>
                <td className="px-4 py-3.5">
                  <span
                    className={cn(
                      "border px-2 py-0.5 text-[10px] font-bold",
                      c.tier === "BLACK_TIER"
                        ? "border-black bg-white text-black"
                        : "border-[#bdbdbd] text-neutral-700"
                    )}
                  >
                    {c.tier.replace("_", " ")}
                  </span>
                </td>
                <td className="px-4 py-3.5">{c.ordersCount}</td>
                <td className="px-4 py-3.5 text-black">{c.clubPoints}</td>
                <td className="px-4 py-3.5 text-right font-bold text-black">
                  {formatInr(c.ltvInr)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {active && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/50" onClick={() => setActive(null)} />
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[#e5e5e5] bg-[#fafafa] p-6">
            <div className="space-y-6">
              <div className="flex items-start justify-between border-b border-[#e5e5e5] pb-4">
                <div>
                  <span className="font-mono text-[10px] font-bold text-black">
                    {active.tier.replace("_", " ")} // 360 PROFILE
                  </span>
                  <h2 className="mt-1 font-display text-3xl font-bold">{active.name}</h2>
                  <p className="font-mono text-xs text-neutral-500">
                    {active.email} {active.phone ? `• ${active.phone}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActive(null)}
                  className="border border-[#e5e5e5] p-2"
                  aria-label="Close drawer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 font-mono">
                <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-4">
                  <div className="text-[10px] text-neutral-500">LIFETIME VALUE</div>
                  <div className="mt-1 text-xl font-bold text-black">
                    {formatInr(active.ltvInr)}
                  </div>
                </div>
                <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-4">
                  <div className="text-[10px] text-neutral-500">CLUB POINTS</div>
                  <div className="mt-1 text-xl font-bold text-black">
                    {active.clubPoints}
                  </div>
                </div>
              </div>

              <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-4">
                <label className="font-mono text-[10px] text-neutral-500">
                  ADJUST CLUB POINTS (FIRESTORE)
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    type="number"
                    value={bonusPts}
                    onChange={(e) => setBonusPts(e.target.value)}
                    className="flex-1 border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void creditPoints()}
                    className="bg-black px-4 py-2 font-mono text-xs font-bold text-white"
                  >
                    CREDIT
                  </button>
                </div>
              </div>

              <div>
                <label className="font-mono text-[10px] text-neutral-500">
                  INTERNAL VIP NOTES
                </label>
                <textarea
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Add fit preference or VIP handling notes..."
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-[#f5f5f5] p-3 text-xs"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => void saveNotes()}
              className="mt-6 w-full bg-black py-3 font-mono text-xs font-bold text-white"
            >
              SAVE CUSTOMER RECORD
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
