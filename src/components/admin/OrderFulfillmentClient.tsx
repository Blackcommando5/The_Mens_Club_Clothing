"use client";

import { useState } from "react";
import type { DemoOrder } from "@/lib/catalog-data";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { updateOrderFulfillmentFs } from "@/lib/firebase/firestore-service";

const STEPS = [
  "1. PLACED",
  "2. CONFIRMED",
  "3. PROCESSING",
  "4. PACKED",
  "5. SHIPPED",
  "6. DELIVERED",
];

export function OrderFulfillmentClient({
  order,
}: {
  order: DemoOrder & { internalNotes?: string };
}) {
  const { showToast } = useToast();
  const { user } = useAuth();
  const [courier, setCourier] = useState(order.courier ?? "Delhivery Express");
  const [awb, setAwb] = useState(order.awb ?? `DLV-${order.orderNumber}-IN`);
  const [status, setStatus] = useState(order.status);
  const [note, setNote] = useState(
    order.internalNotes ?? "VIP member — verify size tag before sealing parcel."
  );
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
      const idToken = user ? await user.getIdToken() : null;
      if (idToken) {
        const res = await fetch("/api/admin/shipment", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            orderNumber: order.orderNumber,
            courier,
            awb: awb.trim(),
          }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          emailSent?: boolean;
          error?: string;
        };
        if (res.ok && data.ok) {
          setStatus("SHIPPED");
          showToast(
            data.emailSent
              ? `Dispatched & email sent: ${courier} // ${awb} ✓`
              : `Shipment saved with audit log: ${courier} // ${awb} ✓`
          );
          return;
        }
        if (res.status !== 503) {
          showToast(data.error || "Shipment failed", "error");
          return;
        }
      }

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
      <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5 sm:p-6">
        <h2 className="font-display text-2xl font-bold">
          FULFILLMENT &amp; COURIER TRACKING (INDIA)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            value={courier}
            onChange={(e) => setCourier(e.target.value)}
            className="border border-[#bdbdbd] bg-white px-3 py-2.5 font-mono text-xs"
          >
            <option>Delhivery Express</option>
            <option>Blue Dart Air</option>
            <option>Shiprocket Surface</option>
            <option>DTDC Priority</option>
          </select>
          <input
            value={awb}
            onChange={(e) => setAwb(e.target.value)}
            className="border border-[#bdbdbd] bg-white px-3 py-2.5 font-mono text-xs"
          />
          <button
            type="button"
            disabled={savingShip}
            onClick={() => void handleCreateShipment()}
            className="border border-black bg-black px-4 py-2.5 font-mono text-xs font-bold text-white hover:bg-neutral-800 disabled:opacity-60"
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
                  ? "border-black/50 bg-white text-black"
                  : i === currentIdx
                    ? "border-black bg-black text-white"
                    : "border-[#e5e5e5] bg-white text-neutral-500"
              )}
            >
              {label}
            </div>
          ))}
        </div>
      </div>

      <div className="border border-[#e5e5e5] bg-[#f5f5f5] p-5">
        <h2 className="font-display text-2xl font-bold">INTERNAL NOTES</h2>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="mt-3 w-full border border-[#bdbdbd] bg-white p-3 text-xs focus:border-black focus:outline-none"
        />
        <button
          type="button"
          disabled={savingNote}
          onClick={() => void handleSaveNote()}
          className="mt-3 border border-[#bdbdbd] bg-[#efefef] px-5 py-2 font-mono text-[11px] font-bold hover:border-black hover:text-black disabled:opacity-60"
        >
          {savingNote ? "SAVING..." : "SAVE NOTE"}
        </button>
      </div>
    </div>
  );
}
