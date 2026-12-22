import Link from "next/link";
import { notFound } from "next/navigation";
import { DEMO_ORDERS } from "@/lib/catalog-data";
import { cn, formatInr } from "@/lib/utils";
import { OrderActionsClient } from "@/components/admin/OrderActionsClient";

const STEPS = [
  "1. PLACED",
  "2. CONFIRMED",
  "3. PROCESSING",
  "4. PACKED",
  "5. SHIPPED",
  "6. DELIVERED",
];

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ orderNo: string }>;
}) {
  const { orderNo } = await params;
  const order = DEMO_ORDERS.find((o) => o.orderNumber === orderNo);
  if (!order) notFound();

  const currentIdx =
    order.status === "DELIVERED"
      ? 5
      : order.status === "SHIPPED"
        ? 4
        : order.status === "PACKED"
          ? 3
          : 2;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2e2e2e] pb-5">
        <div>
          <p className="font-mono text-[10px] text-neutral-400">
            <Link href="/admin/orders" className="hover:text-[#d6ff00]">ORDERS</Link> / #
            {order.orderNumber} // {order.placedDate.toUpperCase()}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            ORDER #{order.orderNumber} — {order.customerName.toUpperCase()}
          </h1>
        </div>
        <OrderActionsClient order={order} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <div className="border border-[#2e2e2e] bg-[#191919] p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">
                ORDER LINE ITEMS ({order.itemCount})
              </h2>
              <span
                className={cn(
                  "border px-2.5 py-1 font-mono text-[10px] font-bold",
                  order.status === "RETURNED" || order.status === "REFUNDED" || order.status === "CANCELLED"
                    ? "border-[#ef4444]/60 text-[#ef4444]"
                    : order.status === "DELIVERED"
                      ? "border-[#22c55e]/60 text-[#22c55e]"
                      : "border-amber-400/60 text-amber-400"
                )}
              >
                {order.status}
              </span>
            </div>
            <p className="mt-4 text-sm text-neutral-200">{order.itemsSummary}</p>

            <div className="mt-6 space-y-2 border-t border-[#2e2e2e] pt-4 text-right font-mono text-xs">
              <div className="text-neutral-400">
                Subtotal: {formatInr(order.subtotalInr)} // Discount: -
                {formatInr(order.discountInr)}
              </div>
              <div className="text-neutral-400">
                Shipping: {order.shippingInr === 0 ? "FREE" : formatInr(order.shippingInr)}{" "}
                // Incl. GST: {formatInr(order.gstInr)}
              </div>
              <div className="text-lg font-bold text-[#d6ff00]">
                TOTAL PAID: {formatInr(order.totalInr)}
              </div>
            </div>
          </div>

          <div className="border border-[#2e2e2e] bg-[#191919] p-5 sm:p-6">
            <h2 className="font-display text-2xl font-bold">
              FULFILLMENT &amp; COURIER TRACKING (INDIA)
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select
                defaultValue={order.courier ?? "Delhivery Express"}
                className="border border-[#404040] bg-[#101010] px-3 py-2.5 font-mono text-xs"
              >
                <option>Delhivery Express</option>
                <option>Blue Dart Air</option>
                <option>Shiprocket Surface</option>
                <option>DTDC Priority</option>
              </select>
              <input
                defaultValue={order.awb ?? "DLV-NEW-AWB-IN"}
                className="border border-[#404040] bg-[#101010] px-3 py-2.5 font-mono text-xs"
              />
              <button
                type="button"
                className="border border-[#404040] bg-[#202020] px-4 py-2.5 font-mono text-xs font-bold hover:border-[#d6ff00] hover:text-[#d6ff00]"
              >
                CREATE SHIPMENT
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {STEPS.map((label, i) => (
                <div
                  key={label}
                  className={cn(
                    "border px-3 py-2 font-mono text-[10px] font-bold",
                    i < currentIdx
                      ? "border-[#22c55e]/50 bg-[#101010] text-[#22c55e]"
                      : i === currentIdx
                        ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
                        : "border-[#2e2e2e] bg-[#101010] text-neutral-500"
                  )}
                >
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6 xl:col-span-4">
          <div className="border border-[#2e2e2e] bg-[#191919] p-5">
            <h2 className="font-display text-2xl font-bold">CUSTOMER &amp; ADDRESS</h2>
            <p className="mt-3 font-semibold text-white">{order.customerName}</p>
            <p className="font-mono text-xs text-neutral-400">
              {order.customerEmail} // {order.phone}
            </p>
            <p className="mt-3 font-mono text-[10px] font-bold text-[#d6ff00]">
              SHIPPING &amp; BILLING
            </p>
            <p className="mt-1 text-xs text-neutral-300">
              {order.cityState} — PIN {order.pinCode}
            </p>
          </div>

          <div className="border border-[#2e2e2e] bg-[#191919] p-5 font-mono text-xs">
            <h2 className="font-display text-2xl font-bold text-white">
              PAYMENT (RAZORPAY)
            </h2>
            <div className="mt-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-neutral-400">Method</span>
                <span>{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Status</span>
                <span className="text-[#22c55e]">{order.paymentStatus}</span>
              </div>
            </div>
          </div>

          <div className="border border-[#2e2e2e] bg-[#191919] p-5">
            <h2 className="font-display text-2xl font-bold">INTERNAL NOTES</h2>
            <textarea
              rows={3}
              defaultValue="VIP member — verify size tag before sealing parcel."
              className="mt-3 w-full border border-[#404040] bg-[#101010] p-3 text-xs focus:border-[#d6ff00] focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
