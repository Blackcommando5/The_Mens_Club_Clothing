"use client";

import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { cn, formatInr } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  tier: "BLACK_TIER" | "SILVER" | "MEMBER";
  ordersCount: number;
  ltvInr: number;
  clubPoints: number;
  preferredSizes: string;
  lastOrder: string;
}

const DEMO_CUSTOMERS: CustomerRow[] = [
  { id: "c1", name: "Rohan Mehta", email: "rohan.mehta@example.in", phone: "+91 98201 44120", city: "Mumbai, MH", tier: "BLACK_TIER", ordersCount: 7, ltvInr: 28490, clubPoints: 2450, preferredSizes: "Top L / Waist 32", lastOrder: "19 Dec 2026" },
  { id: "c2", name: "Arjun Nair", email: "arjun.nair@example.in", phone: "+91 99001 77231", city: "Bengaluru, KA", tier: "SILVER", ordersCount: 4, ltvInr: 16290, clubPoints: 1120, preferredSizes: "Top M / Waist 30", lastOrder: "18 Dec 2026" },
  { id: "c3", name: "Kabir Verma", email: "kabir.verma@example.in", phone: "+91 98110 33098", city: "New Delhi, DL", tier: "BLACK_TIER", ordersCount: 6, ltvInr: 24800, clubPoints: 1980, preferredSizes: "Top L / Waist 34", lastOrder: "14 Dec 2026" },
  { id: "c4", name: "Tariq Ali", email: "tariq.ali@example.in", phone: "+91 97012 88219", city: "Hyderabad, TS", tier: "MEMBER", ordersCount: 2, ltvInr: 7398, clubPoints: 340, preferredSizes: "Top XL / Waist 32", lastOrder: "10 Dec 2026" },
  { id: "c5", name: "Siddharth Rao", email: "sid.rao@example.in", phone: "+91 98902 11904", city: "Pune, MH", tier: "SILVER", ordersCount: 3, ltvInr: 9840, clubPoints: 620, preferredSizes: "Top M / Waist 32", lastOrder: "20 Dec 2026" },
];

export default function AdminCustomersPage() {
  const { showToast } = useToast();
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState("ALL");
  const [active, setActive] = useState<CustomerRow | null>(null);
  const [bonusPts, setBonusPts] = useState("250");

  const filtered = useMemo(() => {
    return DEMO_CUSTOMERS.filter((c) => {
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
  }, [query, tier]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2e2e2e] pb-5">
        <div>
          <p className="font-mono text-[10px] text-[#d6ff00]">CRM // INDIA MEMBERS</p>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            CUSTOMERS (5,420)
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, city..."
            className="border border-[#2e2e2e] bg-[#191919] px-3.5 py-2 font-mono text-xs focus:border-[#d6ff00] focus:outline-none"
          />
          <select
            value={tier}
            onChange={(e) => setTier(e.target.value)}
            className="border border-[#2e2e2e] bg-[#191919] px-3 py-2 font-mono text-xs"
          >
            <option value="ALL">All Tiers</option>
            <option value="BLACK_TIER">Black Tier</option>
            <option value="SILVER">Silver</option>
            <option value="MEMBER">Member</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto border border-[#2e2e2e] bg-[#191919]">
        <table className="w-full min-w-[760px] text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-[#2e2e2e] bg-[#141414] text-[10px] text-neutral-400">
              <th className="px-4 py-3">CUSTOMER</th>
              <th className="px-4 py-3">CITY</th>
              <th className="px-4 py-3">TIER</th>
              <th className="px-4 py-3">ORDERS</th>
              <th className="px-4 py-3">PREFERRED FIT</th>
              <th className="px-4 py-3">CLUB PTS</th>
              <th className="px-4 py-3 text-right">LTV</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2e2e2e]">
            {filtered.map((c) => (
              <tr
                key={c.id}
                onClick={() => setActive(c)}
                className="cursor-pointer transition hover:bg-[#202020]"
              >
                <td className="px-4 py-3.5">
                  <div className="font-sans text-sm font-semibold text-white">{c.name}</div>
                  <div className="text-[11px] text-neutral-400">{c.email}</div>
                </td>
                <td className="px-4 py-3.5 text-neutral-300">{c.city}</td>
                <td className="px-4 py-3.5">
                  <span
                    className={cn(
                      "border px-2 py-0.5 text-[10px] font-bold",
                      c.tier === "BLACK_TIER"
                        ? "border-[#d6ff00] bg-[#101010] text-[#d6ff00]"
                        : "border-[#404040] text-neutral-300"
                    )}
                  >
                    {c.tier.replace("_", " ")}
                  </span>
                </td>
                <td className="px-4 py-3.5">{c.ordersCount}</td>
                <td className="px-4 py-3.5 text-neutral-400">{c.preferredSizes}</td>
                <td className="px-4 py-3.5 text-[#d6ff00]">{c.clubPoints}</td>
                <td className="px-4 py-3.5 text-right font-bold text-white">
                  {formatInr(c.ltvInr)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Customer 360 Slide-Over Drawer */}
      {active && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/75" onClick={() => setActive(null)} />
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[#2e2e2e] bg-[#141414] p-6">
            <div className="space-y-6">
              <div className="flex items-start justify-between border-b border-[#2e2e2e] pb-4">
                <div>
                  <span className="font-mono text-[10px] font-bold text-[#d6ff00]">
                    {active.tier.replace("_", " ")} // 360 PROFILE
                  </span>
                  <h2 className="mt-1 font-display text-3xl font-bold">{active.name}</h2>
                  <p className="font-mono text-xs text-neutral-400">
                    {active.email} • {active.phone}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActive(null)}
                  className="border border-[#2e2e2e] p-2"
                  aria-label="Close drawer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 font-mono">
                <div className="border border-[#2e2e2e] bg-[#191919] p-4">
                  <div className="text-[10px] text-neutral-400">LIFETIME VALUE</div>
                  <div className="mt-1 text-xl font-bold text-[#d6ff00]">
                    {formatInr(active.ltvInr)}
                  </div>
                </div>
                <div className="border border-[#2e2e2e] bg-[#191919] p-4">
                  <div className="text-[10px] text-neutral-400">CLUB POINTS</div>
                  <div className="mt-1 text-xl font-bold text-white">
                    {active.clubPoints}
                  </div>
                </div>
              </div>

              <div className="border border-[#2e2e2e] bg-[#191919] p-4 font-mono text-xs">
                <div className="text-[10px] text-neutral-400">SIZING INTELLIGENCE</div>
                <p className="mt-1.5 text-white">{active.preferredSizes}</p>
                <p className="mt-1 text-neutral-400">Location: {active.city}</p>
                <p className="mt-1 text-neutral-400">Last Order: {active.lastOrder}</p>
              </div>

              <div className="border border-[#2e2e2e] bg-[#191919] p-4">
                <label className="font-mono text-[10px] text-neutral-400">
                  ADJUST CLUB POINTS
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    type="number"
                    value={bonusPts}
                    onChange={(e) => setBonusPts(e.target.value)}
                    className="flex-1 border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      showToast(`+${bonusPts} Club Points credited to ${active.name}`)
                    }
                    className="bg-[#d6ff00] px-4 py-2 font-mono text-xs font-bold text-[#101010]"
                  >
                    CREDIT
                  </button>
                </div>
              </div>

              <div>
                <label className="font-mono text-[10px] text-neutral-400">
                  INTERNAL VIP NOTES
                </label>
                <textarea
                  rows={3}
                  defaultValue="Prefers relaxed boxy drape. Priority dispatch for Drop 04 restocks."
                  className="mt-1.5 w-full border border-[#404040] bg-[#191919] p-3 text-xs"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                showToast(`Profile notes saved for ${active.name}`);
                setActive(null);
              }}
              className="mt-6 w-full bg-[#d6ff00] py-3 font-mono text-xs font-bold text-[#101010]"
            >
              SAVE CUSTOMER RECORD
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
