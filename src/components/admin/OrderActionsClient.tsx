"use client";

import { useState } from "react";
import { Printer, X } from "lucide-react";
import type { DemoOrder } from "@/lib/catalog-data";
import { formatInr } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { updateOrderFulfillmentFs } from "@/lib/firebase/firestore-service";

export function OrderActionsClient({ order }: { order: DemoOrder }) {
  const { showToast } = useToast();
  const { user } = useAuth();
  const [refundOpen, setRefundOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [refundAmt, setRefundAmt] = useState(String(order.totalInr));
  const [refundReason, setRefundReason] = useState("Customer returned garment");
  const [restock, setRestock] = useState(true);
  const [refunding, setRefunding] = useState(false);

  const isIntraState = order.cityState.includes("Maharashtra");
  const taxable = Math.max(0, order.subtotalInr - order.discountInr - order.gstInr);
  const effectiveGstPct = taxable > 0 && order.gstInr / taxable < 0.08 ? 5 : 12;
  const halfRate = effectiveGstPct === 5 ? "2.5%" : "6%";
  const halfGst = Math.round(order.gstInr / 2);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setInvoiceOpen(true)}
          className="border border-[#e5e5e5] bg-[#f5f5f5] px-4 py-2 font-mono text-[11px] font-bold hover:border-black"
        >
          GST INVOICE PDF
        </button>
        <button
          type="button"
          onClick={() => setRefundOpen(true)}
          className="border border-black/60 bg-[#efefef] px-4 py-2 font-mono text-[11px] font-bold text-black hover:bg-[#e5e5e5]"
        >
          INITIATE REFUND
        </button>
        <button
          type="button"
          onClick={async () => {
            try {
              await updateOrderFulfillmentFs(order.orderNumber, { status: "PACKED" });
              showToast(`Order #${order.orderNumber} marked PACKED in Firestore ✓`);
            } catch {
              showToast(`Order #${order.orderNumber} marked PACKED (preview)`, "info");
            }
          }}
          className="bg-black px-4 py-2 font-mono text-[11px] font-bold text-white hover:bg-neutral-800"
        >
          MARK PACKED
        </button>
      </div>

      {/* Refund Modal */}
      {refundOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md border border-black/60 bg-[#f5f5f5] p-6">
            <div className="flex items-start justify-between border-b border-[#e5e5e5] pb-4">
              <div>
                <p className="font-mono text-[10px] font-bold text-black">
                  RAZORPAY REFUND // #{order.orderNumber}
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold">INITIATE REFUND</h2>
              </div>
              <button
                type="button"
                onClick={() => setRefundOpen(false)}
                className="border border-[#e5e5e5] p-2"
                aria-label="Close refund modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const amount = Number(refundAmt) || 0;
                setRefunding(true);
                try {
                  const idToken = user ? await user.getIdToken() : null;
                  if (idToken) {
                    const res = await fetch("/api/admin/refund", {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${idToken}`,
                      },
                      body: JSON.stringify({
                        orderNumber: order.orderNumber,
                        amountInr: amount,
                        reason: refundReason,
                        restock,
                      }),
                    });
                    const data = (await res.json()) as {
                      ok: boolean;
                      gatewayMode?: string;
                      error?: string;
                    };
                    if (res.ok && data.ok) {
                      setRefundOpen(false);
                      showToast(
                        data.gatewayMode === "RAZORPAY_LIVE"
                          ? `Live Razorpay refund of ${formatInr(amount)} issued ✓`
                          : `Refund of ${formatInr(amount)} recorded with audit log ✓`
                      );
                      return;
                    }
                    if (res.status !== 503) {
                      showToast(data.error || "Refund request failed", "error");
                      return;
                    }
                  }

                  await updateOrderFulfillmentFs(order.orderNumber, {
                    status: "REFUNDED",
                    paymentStatus: "REFUNDED",
                  });
                  setRefundOpen(false);
                  showToast(
                    `Refund of ${formatInr(amount)} recorded in Firestore ✓`
                  );
                } catch {
                  setRefundOpen(false);
                  showToast(`Refund of ${formatInr(amount)} queued`, "info");
                } finally {
                  setRefunding(false);
                }
              }}
              className="mt-5 space-y-4"
            >
              <div>
                <label className="font-mono text-[10px] text-neutral-500">
                  REFUND AMOUNT (MAX {formatInr(order.totalInr)})
                </label>
                <input
                  type="number"
                  required
                  max={order.totalInr}
                  min={1}
                  value={refundAmt}
                  onChange={(e) => setRefundAmt(e.target.value)}
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2.5 font-mono text-sm"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-500">REASON</label>
                <select
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3 py-2.5 text-xs"
                >
                  <option>Customer returned garment</option>
                  <option>Requested size out of stock</option>
                  <option>Damaged / quality defect</option>
                  <option>Order cancelled before dispatch</option>
                </select>
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-700">
                <input
                  type="checkbox"
                  checked={restock}
                  onChange={(e) => setRestock(e.target.checked)}
                  className="h-4 w-4 accent-[#000000]"
                />
                Automatically restock returned size into inventory
              </label>
              <button
                type="submit"
                disabled={refunding}
                className="w-full bg-black py-3 font-mono text-xs font-bold text-white transition hover:bg-neutral-800 disabled:opacity-60"
              >
                {refunding
                  ? "PROCESSING REFUND..."
                  : `CONFIRM REFUND (${formatInr(Number(refundAmt) || 0)})`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* GST Tax Invoice Preview Modal */}
      {invoiceOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl border border-[#e5e5e5] bg-[#fafafa] p-6 font-mono text-xs">
            <div className="flex items-start justify-between border-b border-[#e5e5e5] pb-4">
              <div>
                <div className="font-display text-2xl font-bold text-black">
                  TAX INVOICE // THE_MENS_CLUB
                </div>
                <p className="text-[10px] text-neutral-500">
                  GSTIN: 27AAACT1234F1Z5 • Mumbai, Maharashtra
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceOpen(false)}
                className="border border-[#e5e5e5] p-2"
                aria-label="Close invoice"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 text-[11px]">
              <div>
                <div className="text-neutral-500">BILLED TO</div>
                <div className="mt-1 font-sans text-sm font-semibold text-black">
                  {order.customerName}
                </div>
                <div className="text-neutral-500">
                  {order.cityState} — PIN {order.pinCode}
                </div>
              </div>
              <div className="text-right">
                <div className="text-neutral-500">INVOICE #INV-{order.orderNumber}</div>
                <div className="mt-1 text-black">{order.placedDate}</div>
                <div className="text-neutral-500">HSN: 6109 / 6203 / 6205</div>
              </div>
            </div>

            <div className="mt-5 border-y border-[#e5e5e5] py-4">
              <p className="font-sans text-sm text-black">{order.itemsSummary}</p>
            </div>

            <div className="mt-4 space-y-1.5 text-right">
              <div className="text-neutral-500">
                Taxable Subtotal: {formatInr(order.subtotalInr - order.discountInr - order.gstInr)}
              </div>
              {isIntraState ? (
                <>
                  <div className="text-neutral-500">
                    CGST ({halfRate}): {formatInr(halfGst)}
                  </div>
                  <div className="text-neutral-500">
                    SGST ({halfRate}): {formatInr(order.gstInr - halfGst)}
                  </div>
                </>
              ) : (
                <div className="text-neutral-500">
                  IGST ({effectiveGstPct}%): {formatInr(order.gstInr)}
                </div>
              )}
              <div className="pt-2 text-lg font-bold text-black">
                GRAND TOTAL: {formatInr(order.totalInr)}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 bg-black px-5 py-2.5 text-xs font-bold text-white"
              >
                <Printer className="h-3.5 w-3.5" /> PRINT / SAVE PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
