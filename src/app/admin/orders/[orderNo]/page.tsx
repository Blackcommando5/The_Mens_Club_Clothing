"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DEMO_ORDERS, type DemoOrder } from "@/lib/catalog-data";
import { getOrderByNoFs } from "@/lib/firebase/firestore-service";
import { formatInr } from "@/lib/utils";
import { OrderActionsClient } from "@/components/admin/OrderActionsClient";
import { OrderFulfillmentClient } from "@/components/admin/OrderFulfillmentClient";

export default function AdminOrderDetailPage() {
  const params = useParams<{ orderNo: string }>();
  const orderNo = decodeURIComponent(params?.orderNo ?? "");
  const [order, setOrder] = useState<(DemoOrder & { internalNotes?: string }) | null>(() =>
    DEMO_ORDERS.find((o) => o.orderNumber === orderNo) ?? null
  );
  const [loading, setLoading] = useState(!order);

  useEffect(() => {
    if (!orderNo) return;
    let active = true;
    setLoading(true);
    void getOrderByNoFs(orderNo)
      .then((found) => {
        if (active && found) setOrder(found);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderNo]);

  if (loading && !order) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center font-mono text-xs text-neutral-600">
        LOADING ORDER #{orderNo}...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="border border-dashed border-[#bdbdbd] bg-[#f5f5f5] p-12 text-center">
        <p className="font-mono text-xs font-bold text-black">ORDER NOT FOUND</p>
        <h1 className="mt-2 font-display text-4xl font-bold">#{orderNo}</h1>
        <Link
          href="/admin/orders"
          className="mt-6 inline-block bg-black px-6 py-3 font-mono text-xs font-bold text-white"
        >
          BACK TO ORDERS
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e5e5] pb-5">
        <div>
          <p className="font-mono text-[10px] text-neutral-500">
            <Link href="/admin/orders" className="hover:text-black">
              ORDERS
            </Link>{" "}
            / #{order.orderNumber} // {order.placedDate.toUpperCase()}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            ORDER #{order.orderNumber} — {order.customerName.toUpperCase()}
          </h1>
        </div>
        <OrderActionsClient order={order} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">
                ORDER LINE ITEMS ({order.itemCount})
              </h2>
              <span className="border border-black/60 px-2.5 py-1 font-mono text-[10px] font-bold text-black">
                {order.status}
              </span>
            </div>
            <p className="mt-4 text-sm text-neutral-800">{order.itemsSummary}</p>

            <div className="mt-6 space-y-2 border-t border-[#e5e5e5] pt-4 text-right font-mono text-xs">
              <div className="text-neutral-500">
                Subtotal: {formatInr(order.subtotalInr)} // Discount: -
                {formatInr(order.discountInr)}
              </div>
              <div className="text-neutral-500">
                Shipping:{" "}
                {order.shippingInr === 0 ? "FREE" : formatInr(order.shippingInr)} // Incl.
                GST: {formatInr(order.gstInr)}
              </div>
              <div className="text-lg font-bold text-black">
                TOTAL PAID: {formatInr(order.totalInr)}
              </div>
            </div>
          </div>

          <OrderFulfillmentClient order={order} />
        </div>

        <div className="space-y-6 xl:col-span-4">
          <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5">
            <h2 className="font-display text-2xl font-bold">CUSTOMER &amp; ADDRESS</h2>
            <p className="mt-3 font-semibold text-black">{order.customerName}</p>
            <p className="font-mono text-xs text-neutral-500">
              {order.customerEmail} // {order.phone}
            </p>
            <p className="mt-3 font-mono text-[10px] font-bold text-black">
              SHIPPING &amp; BILLING
            </p>
            <p className="mt-1 text-xs text-neutral-700">
              {order.cityState} — PIN {order.pinCode}
            </p>
          </div>

          <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5 font-mono text-xs">
            <h2 className="font-display text-2xl font-bold text-black">
              PAYMENT (RAZORPAY)
            </h2>
            <div className="mt-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-neutral-500">Method</span>
                <span>{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Status</span>
                <span className="text-black">{order.paymentStatus}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
