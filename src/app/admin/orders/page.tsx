"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { DemoOrder } from "@/lib/catalog-data";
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
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [activeOrder, setActiveOrder] = useState<DemoOrder | null>(null);

  useEffect(() => {
    let active = true;
    void listOrdersFs().then((rows) => {
      if (active) {
        setOrders(rows);
        setActiveOrder(rows[0] ?? null);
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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e5e5] pb-5">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          ORDERS &amp; CUSTOMERS
        </h1>
        <span className="bg-black px-4 py-2 font-mono text-xs font-bold text-white">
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
                ? "border-black bg-black text-white"
                : "border-[#e5e5e5] bg-[#f5f5f5] text-neutral-700"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="border border-dashed border-[#bdbdbd] bg-[#f5f5f5] p-12 text-center font-mono text-xs text-neutral-500">
          No orders yet. Live customer orders from /checkout appear here automatically.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="overflow-x-auto border border-[#e5e5e5] bg-[#f5f5f5] xl:col-span-8">
            <table className="w-full min-w-[620px] text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[#e5e5e5] bg-[#fafafa] text-[10px] text-neutral-500">
                  <th className="px-4 py-3">ORDER</th>
                  <th className="px-4 py-3">CUSTOMER</th>
                  <th className="px-4 py-3">PAYMENT</th>
                  <th className="px-4 py-3">STATUS</th>
                  <th className="px-4 py-3 text-right">TOTAL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e5e5]">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-10 text-center font-mono text-xs text-neutral-500"
                    >
                      No orders with status {statusFilter}.
                    </td>
                  </tr>
                ) : (
                  filtered.map((o) => (
                    <tr
                      key={o.orderNumber}
                      onClick={() => setActiveOrder(o)}
                      className={cn(
                        "cursor-pointer transition",
                        activeOrder?.orderNumber === o.orderNumber
                          ? "bg-[#efefef]"
                          : "hover:bg-[#efefef]/80"
                      )}
                    >
                      <td className="px-4 py-3.5 font-bold text-black">
                        #{o.orderNumber}
                      </td>
                      <td className="px-4 py-3.5 font-sans text-black">
                        {o.customerName}
                      </td>
                      <td className="px-4 py-3.5 text-neutral-700">
                        {o.paymentMethod} // {o.paymentStatus}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="border border-black/60 px-2 py-0.5 text-[10px] font-bold text-black">
                          {o.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold">
                        {formatInr(o.totalInr)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {activeOrder && (
            <aside className="border border-[#e5e5e5] bg-[#f5f5f5] p-5 xl:col-span-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-black">
                  #{activeOrder.orderNumber}
                </span>
                <Link
                  href={`/admin/orders/${activeOrder.orderNumber}`}
                  className="border border-[#bdbdbd] bg-white px-3 py-1.5 font-mono text-[10px] font-bold hover:border-black hover:text-black"
                >
                  FULL DETAIL →
                </Link>
              </div>

              <div className="mt-5 space-y-4 text-sm">
                <div>
                  <p className="font-mono text-[10px] text-neutral-500">CUSTOMER</p>
                  <p className="mt-1 font-semibold text-black">{activeOrder.customerName}</p>
                  <p className="text-xs text-neutral-500">
                    {activeOrder.cityState} — {activeOrder.pinCode}
                  </p>
                  <p className="font-mono text-xs text-neutral-500">{activeOrder.phone}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] text-neutral-500">GARMENTS</p>
                  <p className="mt-1 text-xs text-neutral-700">{activeOrder.itemsSummary}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] text-neutral-500">AWB / COURIER</p>
                  <p className="mt-1 font-mono text-xs text-black">
                    {activeOrder.awb
                      ? `${activeOrder.courier} // ${activeOrder.awb}`
                      : "Not dispatched yet"}
                  </p>
                </div>
                <Link
                  href={`/admin/orders/${activeOrder.orderNumber}`}
                  className="block w-full bg-black py-2.5 text-center font-mono text-xs font-bold text-white"
                >
                  MANAGE FULFILLMENT &amp; REFUND
                </Link>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
