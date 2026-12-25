"use client";

import Link from "next/link";
import { useState } from "react";
import { PackageCheck, Search, Truck } from "lucide-react";
import { cn, formatInr } from "@/lib/utils";

interface TrackedOrder {
  orderNumber: string;
  status: string;
  placedDate: string;
  cityState: string;
  pinCode: string;
  courier?: string;
  awb?: string;
  itemsSummary: string;
  totalInr: number;
}

const STEPS = ["PLACED", "PACKED", "SHIPPED", "DELIVERED"];

export default function TrackOrderPage() {
  const [orderInput, setOrderInput] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackedOrder | null>(null);

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    const cleanId = orderInput.trim().toUpperCase().replace(/^#/, "");
    if (!cleanId) return;
    setLoading(true);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: cleanId,
          pinCode: pinInput.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        order?: TrackedOrder;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.order) {
        setError(
          data.error || `No order found matching #${cleanId}. Check your confirmation email.`
        );
        return;
      }
      setResult(data.order);
    } catch {
      setError("Could not look up order right now. Please sign in or contact concierge.");
    } finally {
      setLoading(false);
    }
  }

  const stepIndex = result
    ? result.status === "DELIVERED"
      ? 3
      : result.status === "SHIPPED"
        ? 2
        : result.status === "PACKED"
          ? 1
          : 0
    : 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 lg:px-8">
      <div className="border-b border-[#e5e5e5] pb-6">
        <p className="font-mono text-[11px] font-bold tracking-widest text-black">
          INDIA DISPATCH // LIVE STATUS
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
          TRACK YOUR ORDER
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Enter your order number (try sample <span className="font-mono text-black">TMC-9048</span>)
          and optional 6-digit delivery PIN code.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleTrack(e)}
        className="mt-8 grid grid-cols-1 gap-3 border border-[#e5e5e5] bg-[#f5f5f5] p-5 sm:grid-cols-[1fr_160px_auto]"
      >
        <input
          required
          value={orderInput}
          onChange={(e) => setOrderInput(e.target.value)}
          placeholder="Order ID (e.g. TMC-9048)"
          className="border border-[#bdbdbd] bg-white px-4 py-3 font-mono text-sm uppercase focus:border-black focus:outline-none"
        />
        <input
          maxLength={6}
          value={pinInput}
          onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
          placeholder="PIN (optional)"
          className="border border-[#bdbdbd] bg-white px-4 py-3 font-mono text-sm focus:border-black focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-black px-6 py-3 font-mono text-xs font-bold text-white hover:bg-neutral-800 disabled:opacity-60"
        >
          <Search className="h-4 w-4" />
          {loading ? "CHECKING..." : "TRACK"}
        </button>
      </form>

      {error && (
        <div className="mt-5 border border-black/60 bg-[#f5f5f5] p-4 font-mono text-xs text-black">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-6 space-y-5 border border-[#e5e5e5] bg-[#f5f5f5] p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-bold text-black">
                ORDER #{result.orderNumber} // {result.placedDate.toUpperCase()}
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold">
                {result.status}
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                {result.cityState} — PIN {result.pinCode}
              </p>
            </div>
            {result.awb && (
              <div className="border border-black/50 bg-white px-3.5 py-2 font-mono text-[11px] text-black">
                <Truck className="mr-1.5 inline h-3.5 w-3.5" />
                {result.courier}: {result.awb}
              </div>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2 pt-2">
            {STEPS.map((label, i) => (
              <div key={label}>
                <div
                  className={cn(
                    "h-1.5 w-full",
                    i <= stepIndex ? "bg-black" : "bg-[#e5e5e5]"
                  )}
                />
                <div
                  className={cn(
                    "mt-2 font-mono text-[10px] font-bold sm:text-xs",
                    i <= stepIndex ? "text-black" : "text-neutral-500"
                  )}
                >
                  {label}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e5e5] pt-4 text-xs">
            <div className="flex items-center gap-2 text-neutral-700">
              <PackageCheck className="h-4 w-4 text-black" />
              <span>{result.itemsSummary}</span>
            </div>
            <span className="font-mono text-sm font-bold text-black">
              {formatInr(result.totalInr)}
            </span>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/account"
              className="border border-[#bdbdbd] bg-white px-4 py-2 font-mono text-[11px] font-bold hover:border-black hover:text-black"
            >
              REQUEST SIZE EXCHANGE
            </Link>
            <Link
              href="/support"
              className="border border-[#bdbdbd] bg-white px-4 py-2 font-mono text-[11px] font-bold hover:border-black hover:text-black"
            >
              CONTACT CONCIERGE
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
