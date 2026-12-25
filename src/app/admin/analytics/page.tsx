"use client";

import { useEffect, useState } from "react";
import type { DemoOrder } from "@/lib/catalog-data";
import { downloadCsv } from "@/lib/export-csv";
import { listOrdersFs, listReturnsFs } from "@/lib/firebase/firestore-service";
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
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [returnsCount, setReturnsCount] = useState(0);

  useEffect(() => {
    let active = true;
    void listOrdersFs().then((rows) => {
      if (active) setOrders(rows);
    });
    void listReturnsFs().then((rows) => {
      if (active) setReturnsCount(rows.length);
    });
    return () => {
      active = false;
    };
  }, []);

  const grossTotal = orders.reduce((s, o) => s + (o.subtotalInr || 0), 0);
  const discountTotal = orders.reduce((s, o) => s + (o.discountInr || 0), 0);
  const refundTotal = orders
    .filter((o) => o.status === "REFUNDED" || o.paymentStatus === "REFUNDED")
    .reduce((s, o) => s + (o.totalInr || 0), 0);
  const netTotal = Math.max(0, grossTotal - discountTotal - refundTotal);
  const exchangeRate =
    orders.length > 0 ? ((returnsCount / orders.length) * 100).toFixed(1) : "0.0";

  const paymentBreakdown = ["UPI", "CARD", "NET_BANKING", "COD"].map((method) => {
    const group = orders.filter((o) => o.paymentMethod === method);
    const gross = group.reduce((s, o) => s + (o.subtotalInr || 0), 0);
    const discounts = group.reduce((s, o) => s + (o.discountInr || 0), 0);
    const refunds = group
      .filter((o) => o.status === "REFUNDED" || o.paymentStatus === "REFUNDED")
      .reduce((s, o) => s + (o.totalInr || 0), 0);
    return {
      method,
      count: group.length,
      units: group.reduce((s, o) => s + (o.itemCount || 0), 0),
      gross,
      discounts,
      refunds,
      net: Math.max(0, gross - discounts - refunds),
    };
  });

  const comparisonData = orders.slice(0, 6).reverse().map((o) => ({
    label: `#${o.orderNumber.slice(-4)}`,
    current: o.totalInr || 0,
    previous: Math.max(0, (o.totalInr || 0) - (o.discountInr || 0)),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e5e5] pb-5">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          REPORTS &amp; BUSINESS ANALYTICS
        </h1>
        <div className="flex gap-2">
          <span className="border border-[#e5e5e5] bg-[#f5f5f5] px-3 py-2 font-mono text-[11px] text-neutral-700">
            Live Firestore Data
          </span>
          <button
            type="button"
            disabled={orders.length === 0}
            onClick={() => {
              downloadCsv(
                "the-mens-club-analytics-live.csv",
                ["Order", "Date", "Customer", "Payment", "Status", "Subtotal INR", "Discount INR", "Total INR"],
                orders.map((o) => [
                  o.orderNumber,
                  o.placedDate,
                  o.customerName,
                  o.paymentMethod,
                  o.status,
                  o.subtotalInr,
                  o.discountInr,
                  o.totalInr,
                ])
              );
              showToast("Analytics CSV exported ✓");
            }}
            className="bg-black px-4 py-2 font-mono text-[11px] font-bold text-white hover:bg-neutral-800 disabled:opacity-40"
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
                ? "border-black bg-black text-white"
                : "border-[#e5e5e5] bg-[#f5f5f5] text-neutral-700"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5">
          <p className="font-mono text-[10px] text-neutral-500">GROSS REVENUE</p>
          <div className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            {formatInr(grossTotal)}
          </div>
          <p className="mt-1 font-mono text-[10px] text-neutral-500">
            {orders.length} TOTAL ORDERS
          </p>
        </div>
        <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5">
          <p className="font-mono text-[10px] text-neutral-500">NET REVENUE</p>
          <div className="mt-2 font-display text-3xl font-bold text-black sm:text-4xl">
            {formatInr(netTotal)}
          </div>
          <p className="mt-1 font-mono text-[10px] text-neutral-500">
            AFTER DISCOUNTS &amp; REFUNDS
          </p>
        </div>
        <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5">
          <p className="font-mono text-[10px] text-neutral-500">DISCOUNTS USED</p>
          <div className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            {formatInr(discountTotal)}
          </div>
          <p className="mt-1 font-mono text-[10px] text-neutral-500">
            PROMO SAVINGS
          </p>
        </div>
        <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5">
          <p className="font-mono text-[10px] text-neutral-500">EXCHANGE / RETURN RATE</p>
          <div className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            {exchangeRate}%
          </div>
          <p className="mt-1 font-mono text-[10px] text-neutral-500">
            {returnsCount} REQUESTS
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5 xl:col-span-8">
          <div className="mb-4 flex flex-wrap justify-between gap-2">
            <h2 className="font-display text-2xl font-bold">
              RECENT ORDER TREND
            </h2>
            <span className="font-mono text-[10px] text-black">
              ORDER TOTAL (BLACK) // NET (GRAY)
            </span>
          </div>
          <PeriodComparisonChart data={comparisonData} />
        </div>

        <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5 xl:col-span-4">
          <h2 className="font-display text-2xl font-bold">SALES BY PAYMENT</h2>
          <div className="mt-5 space-y-4">
            {orders.length === 0 ? (
              <p className="font-mono text-xs text-neutral-500">No live orders yet.</p>
            ) : (
              paymentBreakdown.map((row) => {
                const pct =
                  grossTotal > 0 ? Math.round((row.gross / grossTotal) * 100) : 0;
                return (
                  <div key={row.method}>
                    <div className="mb-1 flex justify-between font-mono text-xs">
                      <span className="text-neutral-700">{row.method}</span>
                      <span className="font-bold text-black">{pct}%</span>
                    </div>
                    <div className="h-2 bg-white">
                      <div className="h-full bg-black" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto border border-[#e5e5e5] bg-[#f5f5f5]">
        <table className="w-full min-w-[680px] text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-[#e5e5e5] bg-[#fafafa] text-[10px] text-neutral-500">
              <th className="px-4 py-3">PAYMENT METHOD</th>
              <th className="px-4 py-3">ORDERS</th>
              <th className="px-4 py-3">UNITS</th>
              <th className="px-4 py-3">GROSS SALES</th>
              <th className="px-4 py-3">DISCOUNTS</th>
              <th className="px-4 py-3">REFUNDS</th>
              <th className="px-4 py-3 text-right">NET REVENUE</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e5e5]">
            {paymentBreakdown.map((row) => (
              <tr key={row.method}>
                <td className="px-4 py-3.5 font-sans font-semibold text-black">
                  {row.method}
                </td>
                <td className="px-4 py-3.5">{row.count}</td>
                <td className="px-4 py-3.5">{row.units}</td>
                <td className="px-4 py-3.5">{formatInr(row.gross)}</td>
                <td className="px-4 py-3.5 text-neutral-500">
                  -{formatInr(row.discounts)}
                </td>
                <td className="px-4 py-3.5 text-black">
                  -{formatInr(row.refunds)}
                </td>
                <td className="px-4 py-3.5 text-right font-bold text-black">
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
