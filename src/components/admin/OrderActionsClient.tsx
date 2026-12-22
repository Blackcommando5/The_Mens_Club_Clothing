"use client";

import { useState } from "react";
import { Printer, X } from "lucide-react";
import type { DemoOrder } from "@/lib/catalog-data";
import { formatInr } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import { updateOrderFulfillmentFs } from "@/lib/firebase/firestore-service";

export function OrderActionsClient({ order }: { order: DemoOrder }) {
  const { showToast } = useToast();
  const [refundOpen, setRefundOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [refundAmt, setRefundAmt] = useState(String(order.totalInr));
  const [restock, setRestock] = useState(true);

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
          className="border border-[#2e2e2e] bg-[#191919] px-4 py-2 font-mono text-[11px] font-bold hover:border-[#d6ff00]"
        >
          GST INVOICE PDF
        </button>
        <button
          type="button"
          onClick={() => setRefundOpen(true)}
          className="border border-[#ef4444]/60 bg-[#ef4444]/15 px-4 py-2 font-mono text-[11px] font-bold text-[#ef4444] hover:bg-[#ef4444]/25"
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
          className="bg-[#d6ff00] px-4 py-2 font-mono text-[11px] font-bold text-[#101010] hover:bg-[#c5eb00]"
        >
          MARK PACKED
        </button>
      </div>

      {/* Refund Modal */}
      {refundOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md border border-[#ef4444]/60 bg-[#191919] p-6">
            <div className="flex items-start justify-between border-b border-[#2e2e2e] pb-4">
              <div>
                <p className="font-mono text-[10px] font-bold text-[#ef4444]">
                  RAZORPAY REFUND // #{order.orderNumber}
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold">INITIATE REFUND</h2>
              </div>
              <button
                type="button"
                onClick={() => setRefundOpen(false)}
                className="border border-[#2e2e2e] p-2"
                aria-label="Close refund modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setRefundOpen(false);
                try {
                  await updateOrderFulfillmentFs(order.orderNumber, {
                    status: "REFUNDED",
                    paymentStatus: "REFUNDED",
                  });
                  showToast(
                    `Refund of ${formatInr(Number(refundAmt) || 0)} recorded in Firestore ✓`
                  );
                } catch {
                  showToast(`Refund of ${formatInr(Number(refundAmt) || 0)} queued`, "info");
                }
              }}
              className="mt-5 space-y-4"
            >
              <div>
                <label className="font-mono text-[10px] text-neutral-400">
                  REFUND AMOUNT (MAX {formatInr(order.totalInr)})
                </label>
                <input
                  type="number"
                  required
                  max={order.totalInr}
                  min={1}
                  value={refundAmt}
                  onChange={(e) => setRefundAmt(e.target.value)}
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2.5 font-mono text-sm"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] text-neutral-400">REASON</label>
                <select className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2.5 text-xs">
                  <option>Customer returned garment</option>
                  <option>Requested size out of stock</option>
                  <option>Damaged / quality defect</option>
                  <option>Order cancelled before dispatch</option>
                </select>
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-300">
                <input
                  type="checkbox"
                  checked={restock}
                  onChange={(e) => setRestock(e.target.checked)}
                  className="h-4 w-4 accent-[#d6ff00]"
                />
                Automatically restock returned size into inventory
              </label>
              <button
                type="submit"
                className="w-full bg-[#ef4444] py-3 font-mono text-xs font-bold text-white"
              >
                CONFIRM REFUND ({formatInr(Number(refundAmt) || 0)})
              </button>
            </form>
          </div>
        </div>
      )}

      {/* GST Tax Invoice Preview Modal */}
      {invoiceOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl border border-[#2e2e2e] bg-[#141414] p-6 font-mono text-xs">
            <div className="flex items-start justify-between border-b border-[#2e2e2e] pb-4">
              <div>
                <div className="font-display text-2xl font-bold text-white">
                  TAX INVOICE // THE_MENS_CLUB
                </div>
                <p className="text-[10px] text-neutral-400">
                  GSTIN: 27AAACT1234F1Z5 • Mumbai, Maharashtra
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceOpen(false)}
                className="border border-[#2e2e2e] p-2"
                aria-label="Close invoice"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 text-[11px]">
              <div>
                <div className="text-neutral-500">BILLED TO</div>
                <div className="mt-1 font-sans text-sm font-semibold text-white">
                  {order.customerName}
                </div>
                <div className="text-neutral-400">
                  {order.cityState} — PIN {order.pinCode}
                </div>
              </div>
              <div className="text-right">
                <div className="text-neutral-500">INVOICE #INV-{order.orderNumber}</div>
                <div className="mt-1 text-white">{order.placedDate}</div>
                <div className="text-neutral-400">HSN: 6109 / 6203 / 6205</div>
              </div>
            </div>

            <div className="mt-5 border-y border-[#2e2e2e] py-4">
              <p className="font-sans text-sm text-white">{order.itemsSummary}</p>
            </div>

            <div className="mt-4 space-y-1.5 text-right">
              <div className="text-neutral-400">
                Taxable Subtotal: {formatInr(order.subtotalInr - order.discountInr - order.gstInr)}
              </div>
              {isIntraState ? (
                <>
                  <div className="text-neutral-400">
                    CGST ({halfRate}): {formatInr(halfGst)}
                  </div>
                  <div className="text-neutral-400">
                    SGST ({halfRate}): {formatInr(order.gstInr - halfGst)}
                  </div>
                </>
              ) : (
                <div className="text-neutral-400">
                  IGST ({effectiveGstPct}%): {formatInr(order.gstInr)}
                </div>
              )}
              <div className="pt-2 text-lg font-bold text-[#d6ff00]">
                GRAND TOTAL: {formatInr(order.totalInr)}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 bg-[#d6ff00] px-5 py-2.5 text-xs font-bold text-[#101010]"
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
