"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DEMO_ORDERS, type DemoOrder } from "@/lib/catalog-data";
import { cn, formatInr } from "@/lib/utils";
import { listOrdersFs } from "@/lib/firebase/firestore-service";

const STATUS_TABS = [
  "ALL",
  "NEW",
  "PROCESSING",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "RETURNED",
  "REFUNDED",
] as const;

export default function AdminOrdersPage() {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [orders, setOrders] = useState<DemoOrder[]>(DEMO_ORDERS);
  const [activeOrder, setActiveOrder] = useState<DemoOrder>(DEMO_ORDERS[0]);

  useEffect(() => {
    let active = true;
    void listOrdersFs().then((rows) => {
      if (active && rows.length > 0) {
        setOrders(rows);
        setActiveOrder(rows[0]);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered =
    statusFilter === "ALL"
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2e2e2e] pb-5">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          ORDERS &amp; CUSTOMERS
        </h1>
        <span className="bg-[#d6ff00] px-4 py-2 font-mono text-xs font-bold text-[#101010]">
          ORDERS ({orders.length})
        </span>
      </div>

      {/* Status Chips */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={cn(
              "shrink-0 border px-3.5 py-2 font-mono text-[11px] font-bold transition",
              statusFilter === s
                ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
                : "border-[#2e2e2e] bg-[#191919] text-neutral-300"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="overflow-x-auto border border-[#2e2e2e] bg-[#191919] xl:col-span-8">
          <table className="w-full min-w-[620px] text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-[#2e2e2e] bg-[#141414] text-[10px] text-neutral-400">
                <th className="px-4 py-3">ORDER</th>
                <th className="px-4 py-3">CUSTOMER</th>
                <th className="px-4 py-3">PAYMENT</th>
                <th className="px-4 py-3">STATUS</th>
                <th className="px-4 py-3 text-right">TOTAL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2e2e2e]">
              {filtered.map((o) => (
                <tr
                  key={o.orderNumber}
                  onClick={() => setActiveOrder(o)}
                  className={cn(
                    "cursor-pointer transition",
                    activeOrder.orderNumber === o.orderNumber
                      ? "bg-[#202020]"
                      : "hover:bg-[#202020]/60"
                  )}
                >
                  <td className="px-4 py-3.5 font-bold text-[#d6ff00]">
                    #{o.orderNumber}
                  </td>
                  <td className="px-4 py-3.5 font-sans text-white">
                    {o.customerName}
                  </td>
                  <td className="px-4 py-3.5 text-neutral-300">
                    {o.paymentMethod} // {o.paymentStatus}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={cn(
                        "border px-2 py-0.5 text-[10px] font-bold",
                        o.status === "RETURNED"
                          ? "border-[#ef4444]/60 text-[#ef4444]"
                          : o.status === "DELIVERED"
                            ? "border-[#22c55e]/60 text-[#22c55e]"
                            : "border-amber-400/60 text-amber-400"
                      )}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-bold">
                    {formatInr(o.totalInr)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Quick Inspect Drawer */}
        <aside className="border border-[#2e2e2e] bg-[#191919] p-5 xl:col-span-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-sm font-bold text-[#d6ff00]">
              #{activeOrder.orderNumber}
            </span>
            <Link
              href={`/admin/orders/${activeOrder.orderNumber}`}
              className="border border-[#404040] bg-[#101010] px-3 py-1.5 font-mono text-[10px] font-bold hover:border-[#d6ff00] hover:text-[#d6ff00]"
            >
              FULL DETAIL →
            </Link>
          </div>

          <div className="mt-5 space-y-4 text-sm">
            <div>
              <p className="font-mono text-[10px] text-neutral-500">CUSTOMER</p>
              <p className="mt-1 font-semibold text-white">{activeOrder.customerName}</p>
              <p className="text-xs text-neutral-400">
                {activeOrder.cityState} — {activeOrder.pinCode}
              </p>
              <p className="font-mono text-xs text-neutral-400">{activeOrder.phone}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] text-neutral-500">GARMENTS</p>
              <p className="mt-1 text-xs text-neutral-300">{activeOrder.itemsSummary}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] text-neutral-500">AWB / COURIER</p>
              <p className="mt-1 font-mono text-xs text-white">
                {activeOrder.awb
                  ? `${activeOrder.courier} // ${activeOrder.awb}`
                  : "Not dispatched yet"}
              </p>
            </div>
            <Link
              href={`/admin/orders/${activeOrder.orderNumber}`}
              className="block w-full bg-[#d6ff00] py-2.5 text-center font-mono text-xs font-bold text-[#101010]"
            >
              MANAGE FULFILLMENT &amp; REFUND
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
