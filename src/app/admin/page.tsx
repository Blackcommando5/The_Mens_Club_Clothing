"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import {
  DEMO_ORDERS,
  PRODUCTS,
  type CatalogProduct,
  type DemoOrder,
} from "@/lib/catalog-data";
import {
  listCustomersFs,
  listOrdersFs,
  listProductsFs,
  listReturnsFs,
} from "@/lib/firebase/firestore-service";
import { formatInr } from "@/lib/utils";
import { RevenueVelocityChart } from "@/components/admin/AdminCharts";

export default function AdminOverviewPage() {
  const [orders, setOrders] = useState<DemoOrder[]>(DEMO_ORDERS);
  const [products, setProducts] = useState<CatalogProduct[]>(PRODUCTS);
  const [customerCount, setCustomerCount] = useState<number>(2);
  const [returnsCount, setReturnsCount] = useState<number>(0);

  useEffect(() => {
    let active = true;
    void listOrdersFs().then((rows) => {
      if (active && rows.length > 0) setOrders(rows);
    });
    void listProductsFs(true).then((rows) => {
      if (active && rows.length > 0) setProducts(rows);
    });
    void listCustomersFs().then((rows) => {
      if (active && rows.length > 0) setCustomerCount(rows.length);
    });
    void listReturnsFs().then((rows) => {
      if (active) setReturnsCount(rows.filter((r) => r.status === "REQUESTED").length);
    });
    return () => {
      active = false;
    };
  }, []);

  const totalRevenue = orders.reduce((s, o) => s + (o.totalInr || 0), 0);
  const avgOrder = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;
  const pendingCount = orders.filter((o) =>
    ["NEW", "PROCESSING", "PACKED"].includes(o.status)
  ).length;
  const lowStockCount = products.reduce(
    (s, p) =>
      s + p.variants.filter((v) => v.stockQty > 0 && v.stockQty <= v.lowStockThreshold).length,
    0
  );

  const deliveredPct = orders.length
    ? Math.round((orders.filter((o) => o.status === "DELIVERED").length / orders.length) * 100)
    : 0;
  const shippedPct = orders.length
    ? Math.round((orders.filter((o) => o.status === "SHIPPED").length / orders.length) * 100)
    : 0;
  const procPct = orders.length ? Math.round((pendingCount / orders.length) * 100) : 0;
  const retPct = Math.max(0, 100 - deliveredPct - shippedPct - procPct);

  const kpis = [
    { label: "REVENUE (ORDERS)", delta: "LIVE", value: formatInr(totalRevenue), tone: "default" },
    { label: "TOTAL ORDERS", delta: "FIRESTORE", value: String(orders.length), tone: "default" },
    { label: "CUSTOMERS (IN)", delta: "MEMBERS", value: String(customerCount), tone: "default" },
    { label: "ACTIVE GARMENTS", delta: `${products.length} SKUs`, value: String(products.length), tone: "default" },
    { label: "AVG ORDER VALUE", delta: "INR", value: formatInr(avgOrder), tone: "default" },
    { label: "PENDING ORDERS", delta: "ACTION", value: String(pendingCount), tone: "amber" },
    { label: "LOW STOCK SKUS", delta: "ALERT", value: String(lowStockCount), tone: "amber" },
    { label: "OPEN EXCHANGES", delta: "REVIEW", value: String(returnsCount), tone: "red" },
  ];

  const orderBars = [
    { label: "DELIVERED", pct: deliveredPct, color: "bg-[#22c55e]" },
    { label: "IN TRANSIT", pct: shippedPct, color: "bg-[#d6ff00]" },
    { label: "PROCESSING / PACKED", pct: procPct, color: "bg-[#f59e0b]" },
    { label: "RETURNED / REFUNDED", pct: retPct, color: "bg-[#ef4444]" },
  ];

  return (
    <div className="space-y-6">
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
              TOTAL: {formatInr(totalRevenue)}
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
            DATA SOURCE: <span className="text-[#d6ff00]">CLOUD FIRESTORE</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="border border-[#2e2e2e] bg-[#191919] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">CATALOG HIGHLIGHTS</h2>
            <Link href="/admin/products" className="font-mono text-[11px] text-[#d6ff00]">
              ALL SKUS →
            </Link>
          </div>
          <div className="divide-y divide-[#2e2e2e]">
            {products.slice(0, 3).map((prod) => (
              <div key={prod.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3">
                  <div className="relative h-12 w-10 shrink-0 overflow-hidden border border-[#2e2e2e]">
                    <Image
                      src={prod.images[0]}
                      alt={prod.name}
                      fill
                      className="object-cover object-top"
                    />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{prod.name}</div>
                    <div className="font-mono text-[11px] text-neutral-400">
                      {prod.masterSku} • {prod.variants.length} SKUs
                    </div>
                  </div>
                </div>
                <div className="font-mono text-sm font-bold text-[#d6ff00]">
                  {formatInr(prod.sellingPriceInr)}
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
                {orders.slice(0, 4).map((o) => (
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
