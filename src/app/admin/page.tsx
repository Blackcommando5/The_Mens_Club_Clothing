import Image from "next/image";
import Link from "next/link";
import { Bell } from "lucide-react";
import {
  DEMO_ORDERS,
  getLowStockVariants,
  PRODUCTS,
  TOTAL_CLOTHING_PIECES,
} from "@/lib/catalog-data";
import { formatInr } from "@/lib/utils";
import { RevenueVelocityChart } from "@/components/admin/AdminCharts";

export default function AdminOverviewPage() {
  const lowStockCount = getLowStockVariants().length;

  const kpis = [
    { label: "REVENUE (30D)", delta: "+18.4%", value: formatInr(2735924), tone: "default" },
    { label: "TOTAL ORDERS", delta: "+12.1%", value: "876", tone: "default" },
    { label: "CUSTOMERS (IN)", delta: "+9.6%", value: "5,420", tone: "default" },
    { label: "ACTIVE GARMENTS", delta: "9 CATS", value: String(TOTAL_CLOTHING_PIECES), tone: "default" },
    { label: "AVG ORDER VALUE", delta: "+₹210", value: formatInr(3123), tone: "default" },
    { label: "PENDING ORDERS", delta: "ACTION", value: "24", tone: "amber" },
    { label: "LOW STOCK SKUS", delta: "ALERT", value: String(lowStockCount), tone: "amber" },
    { label: "EXCHANGE / REFUNDS", delta: "REVIEW", value: "6", tone: "red" },
  ];

  const orderBars = [
    { label: "DELIVERED", pct: 70, color: "bg-[#22c55e]" },
    { label: "IN TRANSIT", pct: 20, color: "bg-[#d6ff00]" },
    { label: "PROCESSING", pct: 7, color: "bg-[#f59e0b]" },
    { label: "RETURNED / REFUNDED", pct: 3, color: "bg-[#ef4444]" },
  ];

  const bestsellers = [
    { product: PRODUCTS[0], sold: 412, revenue: 412 * PRODUCTS[0].sellingPriceInr },
    { product: PRODUCTS[1], sold: 214, revenue: 214 * PRODUCTS[1].sellingPriceInr },
    { product: PRODUCTS[3], sold: 118, revenue: 118 * PRODUCTS[3].sellingPriceInr },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2e2e2e] pb-5">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          EXECUTIVE OVERVIEW
        </h1>
        <div className="flex items-center gap-2">
          <span className="border border-[#d6ff00]/50 bg-[#191919] px-3 py-1.5 font-mono text-[11px] font-bold text-[#d6ff00]">
            LIVE // DROP 04 INDIA
          </span>
          <button
            type="button"
            aria-label="Notifications"
            className="border border-[#2e2e2e] bg-[#191919] p-2 text-neutral-300 hover:border-[#d6ff00]"
          >
            <Bell className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="border border-[#2e2e2e] bg-[#191919] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
              <span className="truncate text-neutral-400">{k.label}</span>
              <span
                className={
                  k.tone === "amber"
                    ? "text-amber-400"
                    : k.tone === "red"
                      ? "text-[#ef4444]"
                      : "text-[#d6ff00]"
                }
              >
                {k.delta}
              </span>
            </div>
            <div
              className={`mt-3 font-display text-3xl font-bold sm:text-4xl ${
                k.tone === "amber"
                  ? "text-amber-400"
                  : k.tone === "red"
                    ? "text-[#ef4444]"
                    : "text-white"
              }`}
            >
              {k.value}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="border border-[#2e2e2e] bg-[#191919] p-5 xl:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold">
                REVENUE VELOCITY (WEEKLY)
              </h2>
              <p className="text-xs text-neutral-400">
                Gross INR merchandise value across desktop &amp; mobile storefront
              </p>
            </div>
            <span className="font-mono text-xs font-bold text-[#d6ff00]">
              PEAK: {formatInr(78400)}
            </span>
          </div>
          <RevenueVelocityChart />
        </div>

        <div className="flex flex-col justify-between border border-[#2e2e2e] bg-[#191919] p-5 xl:col-span-4">
          <div>
            <h2 className="font-display text-2xl font-bold">ORDER ANALYTICS</h2>
            <div className="mt-5 space-y-4">
              {orderBars.map((b) => (
                <div key={b.label}>
                  <div className="mb-1.5 flex justify-between font-mono text-[11px]">
                    <span className="text-neutral-300">{b.label}</span>
                    <span className="font-bold text-white">{b.pct}%</span>
                  </div>
                  <div className="h-2 w-full bg-[#101010]">
                    <div className={`h-full ${b.color}`} style={{ width: `${b.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-6 border-t border-[#2e2e2e] pt-3 font-mono text-[11px] text-neutral-400">
            FULFILLMENT SLA: <span className="text-[#d6ff00]">99.1% ON TIME</span>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="border border-[#2e2e2e] bg-[#191919] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">BESTSELLING GARMENTS</h2>
            <Link href="/admin/products" className="font-mono text-[11px] text-[#d6ff00]">
              ALL SKUS →
            </Link>
          </div>
          <div className="divide-y divide-[#2e2e2e]">
            {bestsellers.map((row) => (
              <div key={row.product.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3">
                  <div className="relative h-12 w-10 shrink-0 overflow-hidden border border-[#2e2e2e]">
                    <Image
                      src={row.product.images[0]}
                      alt={row.product.name}
                      fill
                      className="object-cover object-top"
                    />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {row.product.name}
                    </div>
                    <div className="font-mono text-[11px] text-neutral-400">
                      {row.sold} units sold
                    </div>
                  </div>
                </div>
                <div className="font-mono text-sm font-bold text-[#d6ff00]">
                  {formatInr(row.revenue)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-[#2e2e2e] bg-[#191919] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">RECENT ORDERS</h2>
            <Link href="/admin/orders" className="font-mono text-[11px] text-[#d6ff00]">
              ALL ORDERS →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full font-mono text-xs">
              <thead>
                <tr className="border-b border-[#2e2e2e] text-left text-[10px] text-neutral-500">
                  <th className="pb-2.5">ORDER</th>
                  <th className="pb-2.5">CUSTOMER</th>
                  <th className="pb-2.5">STATUS</th>
                  <th className="pb-2.5 text-right">TOTAL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2e2e2e]">
                {DEMO_ORDERS.slice(0, 4).map((o) => (
                  <tr key={o.orderNumber}>
                    <td className="py-3 font-bold text-[#d6ff00]">
                      <Link href={`/admin/orders/${o.orderNumber}`}>#{o.orderNumber}</Link>
                    </td>
                    <td className="py-3 font-sans text-neutral-200">{o.customerName}</td>
                    <td className="py-3">
                      <span className="border border-[#2e2e2e] bg-[#101010] px-2 py-0.5 text-[10px] font-bold">
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-bold">{formatInr(o.totalInr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
