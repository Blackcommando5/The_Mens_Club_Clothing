"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import type { CatalogProduct, DemoOrder } from "@/lib/catalog-data";
import {
  listCustomersFs,
  listOrdersFs,
  listProductsFs,
  listReturnsFs,
} from "@/lib/firebase/firestore-service";
import { formatInr } from "@/lib/utils";
import { RevenueVelocityChart } from "@/components/admin/AdminCharts";

export default function AdminOverviewPage() {
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [customerCount, setCustomerCount] = useState<number>(0);
  const [returnsCount, setReturnsCount] = useState<number>(0);

  useEffect(() => {
    let active = true;
    void listOrdersFs().then((rows) => {
      if (active) setOrders(rows);
    });
    void listProductsFs(true).then((rows) => {
      if (active) setProducts(rows);
    });
    void listCustomersFs().then((rows) => {
      if (active) setCustomerCount(rows.length);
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
    { label: "REVENUE (ORDERS)", delta: "LIVE", value: formatInr(totalRevenue) },
    { label: "TOTAL ORDERS", delta: "FIRESTORE", value: String(orders.length) },
    { label: "CUSTOMERS (IN)", delta: "MEMBERS", value: String(customerCount) },
    { label: "ACTIVE GARMENTS", delta: `${products.length} SKUs`, value: String(products.length) },
    { label: "AVG ORDER VALUE", delta: "INR", value: formatInr(avgOrder) },
    { label: "PENDING ORDERS", delta: "ACTION", value: String(pendingCount) },
    { label: "LOW STOCK SKUS", delta: "ALERT", value: String(lowStockCount) },
    { label: "OPEN EXCHANGES", delta: "REVIEW", value: String(returnsCount) },
  ];

  const orderBars = [
    { label: "DELIVERED", pct: deliveredPct, color: "bg-black" },
    { label: "IN TRANSIT", pct: shippedPct, color: "bg-neutral-700" },
    { label: "PROCESSING / PACKED", pct: procPct, color: "bg-neutral-500" },
    { label: "RETURNED / REFUNDED", pct: retPct, color: "bg-neutral-300" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e5e5] pb-5">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          EXECUTIVE OVERVIEW
        </h1>
        <div className="flex items-center gap-2">
          <span className="border border-black/50 bg-[#f5f5f5] px-3 py-1.5 font-mono text-[11px] font-bold text-black">
            LIVE // DROP 04 INDIA
          </span>
          <button
            type="button"
            aria-label="Notifications"
            className="border border-[#e5e5e5] bg-[#f5f5f5] p-2 text-neutral-700 hover:border-black"
          >
            <Bell className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="border border-[#e5e5e5] bg-[#f5f5f5] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
              <span className="truncate text-neutral-500">{k.label}</span>
              <span className="text-black">{k.delta}</span>
            </div>
            <div className="mt-3 font-display text-3xl font-bold text-black sm:text-4xl">
              {k.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5 xl:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold">
                REVENUE VELOCITY (WEEKLY)
              </h2>
              <p className="text-xs text-neutral-500">
                Gross INR merchandise value across desktop &amp; mobile storefront
              </p>
            </div>
            <span className="font-mono text-xs font-bold text-black">
              TOTAL: {formatInr(totalRevenue)}
            </span>
          </div>
          <RevenueVelocityChart
            data={orders.slice(0, 7).reverse().map((o) => ({
              day: `#${o.orderNumber.slice(-4)}`,
              revenue: o.totalInr || 0,
            }))}
          />
        </div>

        <div className="flex flex-col justify-between border border-[#e5e5e5] bg-[#f5f5f5] p-5 xl:col-span-4">
          <div>
            <h2 className="font-display text-2xl font-bold">ORDER ANALYTICS</h2>
            <div className="mt-5 space-y-4">
              {orderBars.map((b) => (
                <div key={b.label}>
                  <div className="mb-1.5 flex justify-between font-mono text-[11px]">
                    <span className="text-neutral-700">{b.label}</span>
                    <span className="font-bold text-black">{b.pct}%</span>
                  </div>
                  <div className="h-2 w-full bg-white">
                    <div className={`h-full ${b.color}`} style={{ width: `${b.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-6 border-t border-[#e5e5e5] pt-3 font-mono text-[11px] text-neutral-500">
            DATA SOURCE: <span className="text-black">CLOUD FIRESTORE</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">CATALOG HIGHLIGHTS</h2>
            <Link href="/admin/products" className="font-mono text-[11px] text-black">
              ALL SKUS →
            </Link>
          </div>
          {products.length === 0 ? (
            <div className="border border-dashed border-[#bdbdbd] bg-white p-10 text-center font-mono text-xs text-neutral-500">
              No products added yet.{" "}
              <Link href="/admin/products/new" className="font-bold text-black underline">
                Add product →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#e5e5e5]">
              {products.slice(0, 3).map((prod) => (
                <div key={prod.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-10 shrink-0 overflow-hidden border border-[#e5e5e5]">
                      <Image
                        src={prod.images[0]}
                        alt={prod.name}
                        fill
                        className="object-cover object-top"
                      />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-black">{prod.name}</div>
                      <div className="font-mono text-[11px] text-neutral-500">
                        {prod.masterSku} • {prod.variants.length} SKUs
                      </div>
                    </div>
                  </div>
                  <div className="font-mono text-sm font-bold text-black">
                    {formatInr(prod.sellingPriceInr)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">RECENT ORDERS</h2>
            <Link href="/admin/orders" className="font-mono text-[11px] text-black">
              ALL ORDERS →
            </Link>
          </div>
          {orders.length === 0 ? (
            <div className="border border-dashed border-[#bdbdbd] bg-white p-10 text-center font-mono text-xs text-neutral-500">
              No orders placed yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full font-mono text-xs">
                <thead>
                  <tr className="border-b border-[#e5e5e5] text-left text-[10px] text-neutral-500">
                    <th className="pb-2.5">ORDER</th>
                    <th className="pb-2.5">CUSTOMER</th>
                    <th className="pb-2.5">STATUS</th>
                    <th className="pb-2.5 text-right">TOTAL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5e5]">
                  {orders.slice(0, 4).map((o) => (
                    <tr key={o.orderNumber}>
                      <td className="py-3 font-bold text-black">
                        <Link href={`/admin/orders/${o.orderNumber}`}>#{o.orderNumber}</Link>
                      </td>
                      <td className="py-3 font-sans text-neutral-800">{o.customerName}</td>
                      <td className="py-3">
                        <span className="border border-[#e5e5e5] bg-white px-2 py-0.5 text-[10px] font-bold">
                          {o.status}
                        </span>
                      </td>
                      <td className="py-3 text-right font-bold">{formatInr(o.totalInr)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
