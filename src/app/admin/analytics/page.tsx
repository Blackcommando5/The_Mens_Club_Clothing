"use client";

import { useState } from "react";
import { CATEGORY_REPORT_DATA } from "@/lib/catalog-data";
import { downloadCsv } from "@/lib/export-csv";
import { cn, formatInr } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import { PeriodComparisonChart } from "@/components/admin/AdminCharts";

const REPORT_TABS = [
  "SALES & REVENUE",
  "ORDERS",
  "PRODUCTS & CATEGORIES",
  "INVENTORY",
  "CUSTOMERS",
  "PAYMENTS & REFUNDS",
  "DISCOUNTS",
] as const;

export default function AdminAnalyticsPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<(typeof REPORT_TABS)[number]>("SALES & REVENUE");

  const grossTotal = CATEGORY_REPORT_DATA.reduce((s, r) => s + r.gross, 0);
  const netTotal = CATEGORY_REPORT_DATA.reduce((s, r) => s + r.net, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2e2e2e] pb-5">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          REPORTS &amp; BUSINESS ANALYTICS
        </h1>
        <div className="flex gap-2">
          <span className="border border-[#2e2e2e] bg-[#191919] px-3 py-2 font-mono text-[11px] text-neutral-300">
            Last 30 Days vs Previous
          </span>
          <button
            type="button"
            onClick={() => {
              downloadCsv(
                "the-mens-club-analytics-30d.csv",
                ["Category", "Units Sold", "Gross INR", "Discounts INR", "Refunds INR", "Net INR"],
                CATEGORY_REPORT_DATA.map((r) => [
                  r.category,
                  r.units,
                  r.gross,
                  r.discounts,
                  r.refunds,
                  r.net,
                ])
              );
              showToast("Analytics CSV exported ✓");
            }}
            className="bg-[#d6ff00] px-4 py-2 font-mono text-[11px] font-bold text-[#101010] hover:bg-[#c5eb00]"
          >
            EXPORT CSV
          </button>
        </div>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {REPORT_TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "shrink-0 border px-3.5 py-2 font-mono text-[11px] font-bold",
              tab === t
                ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
                : "border-[#2e2e2e] bg-[#191919] text-neutral-300"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="border border-[#2e2e2e] bg-[#191919] p-5">
          <p className="font-mono text-[10px] text-neutral-400">GROSS REVENUE (30D)</p>
          <div className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            {formatInr(grossTotal)}
          </div>
          <p className="mt-1 font-mono text-[10px] text-[#22c55e]">+18.4% VS PREV PERIOD</p>
        </div>
        <div className="border border-[#2e2e2e] bg-[#191919] p-5">
          <p className="font-mono text-[10px] text-neutral-400">NET REVENUE</p>
          <div className="mt-2 font-display text-3xl font-bold text-[#d6ff00] sm:text-4xl">
            {formatInr(netTotal)}
          </div>
          <p className="mt-1 font-mono text-[10px] text-neutral-500">
            AFTER DISCOUNTS &amp; REFUNDS
          </p>
        </div>
        <div className="border border-[#2e2e2e] bg-[#191919] p-5">
          <p className="font-mono text-[10px] text-neutral-400">CONVERSION RATE</p>
          <div className="mt-2 font-display text-3xl font-bold sm:text-4xl">3.84%</div>
          <p className="mt-1 font-mono text-[10px] text-[#22c55e]">+0.41% MOBILE UPI</p>
        </div>
        <div className="border border-[#2e2e2e] bg-[#191919] p-5">
          <p className="font-mono text-[10px] text-neutral-400">SIZE EXCHANGE RATE</p>
          <div className="mt-2 font-display text-3xl font-bold sm:text-4xl">2.10%</div>
          <p className="mt-1 font-mono text-[10px] text-[#22c55e]">-0.30% VS BENCHMARK</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="border border-[#2e2e2e] bg-[#191919] p-5 xl:col-span-8">
          <div className="mb-4 flex flex-wrap justify-between gap-2">
            <h2 className="font-display text-2xl font-bold">
              REVENUE VS PREVIOUS PERIOD
            </h2>
            <span className="font-mono text-[10px] text-[#d6ff00]">
              CURRENT (LIME) // PRIOR (MUTED)
            </span>
          </div>
          <PeriodComparisonChart />
        </div>

        <div className="border border-[#2e2e2e] bg-[#191919] p-5 xl:col-span-4">
          <h2 className="font-display text-2xl font-bold">SALES BY CATEGORY</h2>
          <div className="mt-5 space-y-4">
            {CATEGORY_REPORT_DATA.map((row) => {
              const pct = Math.round((row.gross / grossTotal) * 100);
              return (
                <div key={row.category}>
                  <div className="mb-1 flex justify-between font-mono text-xs">
                    <span className="text-neutral-300">{row.category}</span>
                    <span className="font-bold text-white">{pct}%</span>
                  </div>
                  <div className="h-2 bg-[#101010]">
                    <div className="h-full bg-[#d6ff00]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto border border-[#2e2e2e] bg-[#191919]">
        <table className="w-full min-w-[680px] text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-[#2e2e2e] bg-[#141414] text-[10px] text-neutral-400">
              <th className="px-4 py-3">CATEGORY</th>
              <th className="px-4 py-3">UNITS SOLD</th>
              <th className="px-4 py-3">GROSS SALES</th>
              <th className="px-4 py-3">DISCOUNTS</th>
              <th className="px-4 py-3">REFUNDS</th>
              <th className="px-4 py-3 text-right">NET REVENUE</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2e2e2e]">
            {CATEGORY_REPORT_DATA.map((row) => (
              <tr key={row.category}>
                <td className="px-4 py-3.5 font-sans font-semibold text-white">
                  {row.category}
                </td>
                <td className="px-4 py-3.5">{row.units}</td>
                <td className="px-4 py-3.5">{formatInr(row.gross)}</td>
                <td className="px-4 py-3.5 text-neutral-400">
                  -{formatInr(row.discounts)}
                </td>
                <td className="px-4 py-3.5 text-[#ef4444]">
                  -{formatInr(row.refunds)}
                </td>
                <td className="px-4 py-3.5 text-right font-bold text-[#d6ff00]">
                  {formatInr(row.net)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
