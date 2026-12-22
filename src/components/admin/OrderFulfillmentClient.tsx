"use client";

import { useState } from "react";
import type { DemoOrder } from "@/lib/catalog-data";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import { updateOrderFulfillmentFs } from "@/lib/firebase/firestore-service";

const STEPS = [
  "1. PLACED",
  "2. CONFIRMED",
  "3. PROCESSING",
  "4. PACKED",
  "5. SHIPPED",
  "6. DELIVERED",
];

export function OrderFulfillmentClient({ order }: { order: DemoOrder }) {
  const { showToast } = useToast();
  const [courier, setCourier] = useState(order.courier ?? "Delhivery Express");
  const [awb, setAwb] = useState(order.awb ?? `DLV-${order.orderNumber}-IN`);
  const [status, setStatus] = useState(order.status);
  const [note, setNote] = useState("VIP member — verify size tag before sealing parcel.");
  const [savingShip, setSavingShip] = useState(false);
  const [savingNote, setSavingNote] = useState(false);

  const currentIdx =
    status === "DELIVERED"
      ? 5
      : status === "SHIPPED"
        ? 4
        : status === "PACKED"
          ? 3
          : 2;

  async function handleCreateShipment() {
    setSavingShip(true);
    try {
      await updateOrderFulfillmentFs(order.orderNumber, {
        courier,
        awb: awb.trim(),
        status: "SHIPPED",
      });
      setStatus("SHIPPED");
      showToast(`Shipment saved: ${courier} // ${awb} ✓`);
    } catch {
      setStatus("SHIPPED");
      showToast("Shipment updated locally (preview)", "info");
    } finally {
      setSavingShip(false);
    }
  }

  async function handleSaveNote() {
    setSavingNote(true);
    try {
      await updateOrderFulfillmentFs(order.orderNumber, { internalNotes: note });
      showToast("Internal note saved to Firestore ✓");
    } catch {
      showToast("Note updated locally", "info");
    } finally {
      setSavingNote(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="border border-[#2e2e2e] bg-[#191919] p-5 sm:p-6">
        <h2 className="font-display text-2xl font-bold">
          FULFILLMENT &amp; COURIER TRACKING (INDIA)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            value={courier}
            onChange={(e) => setCourier(e.target.value)}
            className="border border-[#404040] bg-[#101010] px-3 py-2.5 font-mono text-xs"
          >
            <option>Delhivery Express</option>
            <option>Blue Dart Air</option>
            <option>Shiprocket Surface</option>
            <option>DTDC Priority</option>
          </select>
          <input
            value={awb}
            onChange={(e) => setAwb(e.target.value)}
            className="border border-[#404040] bg-[#101010] px-3 py-2.5 font-mono text-xs"
          />
          <button
            type="button"
            disabled={savingShip}
            onClick={() => void handleCreateShipment()}
            className="border border-[#d6ff00] bg-[#d6ff00] px-4 py-2.5 font-mono text-xs font-bold text-[#101010] hover:bg-[#c5eb00] disabled:opacity-60"
          >
            {savingShip ? "DISPATCHING..." : "CREATE SHIPMENT"}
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

      <div className="border border-[#2e2e2e] bg-[#191919] p-5">
        <h2 className="font-display text-2xl font-bold">INTERNAL NOTES</h2>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="mt-3 w-full border border-[#404040] bg-[#101010] p-3 text-xs focus:border-[#d6ff00] focus:outline-none"
        />
        <button
          type="button"
          disabled={savingNote}
          onClick={() => void handleSaveNote()}
          className="mt-3 border border-[#404040] bg-[#202020] px-5 py-2 font-mono text-[11px] font-bold hover:border-[#d6ff00] hover:text-[#d6ff00] disabled:opacity-60"
        >
          {savingNote ? "SAVING..." : "SAVE NOTE"}
        </button>
      </div>
    </div>
  );
}
