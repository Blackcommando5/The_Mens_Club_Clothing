"use client";

import Link from "next/link";
import { useState } from "react";
import { PackageCheck, Search, Truck } from "lucide-react";
import type { DemoOrder } from "@/lib/catalog-data";
import { getOrderByNoFs } from "@/lib/firebase/firestore-service";
import { cn, formatInr } from "@/lib/utils";

const STEPS = ["PLACED", "PACKED", "SHIPPED", "DELIVERED"];

export default function TrackOrderPage() {
  const [orderInput, setOrderInput] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DemoOrder | null>(null);

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    const cleanId = orderInput.trim().toUpperCase().replace(/^#/, "");
    if (!cleanId) return;
    setLoading(true);
    try {
      const ord = await getOrderByNoFs(cleanId);
      if (!ord) {
        setError(`No order found matching #${cleanId}. Check your confirmation email.`);
        return;
      }
      if (pinInput.trim() && ord.pinCode && ord.pinCode !== pinInput.trim()) {
        setError("PIN code does not match this order.");
        return;
      }
      setResult(ord);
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
      <div className="border-b border-[#2e2e2e] pb-6">
        <p className="font-mono text-[11px] font-bold tracking-widest text-[#d6ff00]">
          INDIA DISPATCH // LIVE STATUS
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
          TRACK YOUR ORDER
        </h1>
        <p className="mt-2 text-sm text-neutral-400">
          Enter your order number (try sample <span className="font-mono text-white">TMC-9048</span>)
          and optional 6-digit delivery PIN code.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleTrack(e)}
        className="mt-8 grid grid-cols-1 gap-3 border border-[#2e2e2e] bg-[#191919] p-5 sm:grid-cols-[1fr_160px_auto]"
      >
        <input
          required
          value={orderInput}
          onChange={(e) => setOrderInput(e.target.value)}
          placeholder="Order ID (e.g. TMC-9048)"
          className="border border-[#404040] bg-[#101010] px-4 py-3 font-mono text-sm uppercase focus:border-[#d6ff00] focus:outline-none"
        />
        <input
          maxLength={6}
          value={pinInput}
          onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
          placeholder="PIN (optional)"
          className="border border-[#404040] bg-[#101010] px-4 py-3 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-[#d6ff00] px-6 py-3 font-mono text-xs font-bold text-[#101010] hover:bg-[#c5eb00] disabled:opacity-60"
        >
          <Search className="h-4 w-4" />
          {loading ? "CHECKING..." : "TRACK"}
        </button>
      </form>

      {error && (
        <div className="mt-5 border border-[#ef4444]/60 bg-[#ef4444]/10 p-4 font-mono text-xs text-[#ef4444]">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-6 space-y-5 border border-[#2e2e2e] bg-[#191919] p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-bold text-[#d6ff00]">
                ORDER #{result.orderNumber} // {result.placedDate.toUpperCase()}
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold">
                {result.status}
              </h2>
              <p className="mt-1 text-xs text-neutral-400">
                {result.cityState} — PIN {result.pinCode}
              </p>
            </div>
            {result.awb && (
              <div className="border border-[#d6ff00]/50 bg-[#101010] px-3.5 py-2 font-mono text-[11px] text-[#d6ff00]">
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
                    i <= stepIndex ? "bg-[#d6ff00]" : "bg-[#2e2e2e]"
                  )}
                />
                <div
                  className={cn(
                    "mt-2 font-mono text-[10px] font-bold sm:text-xs",
                    i <= stepIndex ? "text-[#d6ff00]" : "text-neutral-500"
                  )}
                >
                  {label}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2e2e2e] pt-4 text-xs">
            <div className="flex items-center gap-2 text-neutral-300">
              <PackageCheck className="h-4 w-4 text-[#d6ff00]" />
              <span>{result.itemsSummary}</span>
            </div>
            <span className="font-mono text-sm font-bold text-white">
              {formatInr(result.totalInr)}
            </span>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/account"
              className="border border-[#404040] bg-[#101010] px-4 py-2 font-mono text-[11px] font-bold hover:border-[#d6ff00] hover:text-[#d6ff00]"
            >
              REQUEST SIZE EXCHANGE
            </Link>
            <Link
              href="/support"
              className="border border-[#404040] bg-[#101010] px-4 py-2 font-mono text-[11px] font-bold hover:border-[#d6ff00] hover:text-[#d6ff00]"
            >
              CONTACT CONCIERGE
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
