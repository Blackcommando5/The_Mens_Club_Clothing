"use client";

import { useEffect, useState } from "react";
import { cn, formatInr } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import { listReturnsFs, updateReturnStatusFs } from "@/lib/firebase/firestore-service";

interface ReturnItem {
  id: string;
  orderNo: string;
  customer: string;
  garment: string;
  type: "SIZE_EXCHANGE" | "RETURN_REFUND";
  detail: string;
  amountInr: number;
  status: "REQUESTED" | "APPROVED" | "PICKUP_SCHEDULED" | "COMPLETED" | "REJECTED";
}

export default function AdminReturnsPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<ReturnItem[]>([]);

  useEffect(() => {
    let active = true;
    void listReturnsFs().then((items) => {
      if (active) setRows(items);
    });
    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(id: string, status: ReturnItem["status"]) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    try {
      await updateReturnStatusFs(id, status);
      showToast(`${id} marked ${status}`);
    } catch {
      showToast(`${id} updated locally`, "info");
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#e5e5e5] pb-5">
        <p className="font-mono text-[10px] text-black">
          POST-PURCHASE // 7-DAY APPAREL GUARANTEE
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
          SIZE EXCHANGES &amp; RETURNS ({rows.length})
        </h1>
      </div>

      <div className="space-y-3">
        {rows.length === 0 ? (
          <div className="border border-dashed border-[#bdbdbd] bg-[#f5f5f5] p-12 text-center font-mono text-xs text-neutral-500">
            No size exchange or return requests yet.
          </div>
        ) : (
          rows.map((r) => (
          <div
            key={r.id}
            className="flex flex-col gap-4 border border-[#e5e5e5] bg-[#f5f5f5] p-5 lg:flex-row lg:items-center lg:justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="font-bold text-black">{r.id}</span>
                <span className="text-neutral-500">ORDER #{r.orderNo}</span>
                <span
                  className={cn(
                    "border px-2 py-0.5 text-[10px] font-bold",
                    r.type === "SIZE_EXCHANGE"
                      ? "border-black/50 text-black"
                      : "border-black/50 text-black"
                  )}
                >
                  {r.type.replace("_", " ")}
                </span>
              </div>
              <div className="mt-1.5 text-sm font-semibold text-black">
                {r.customer} — {r.garment}
              </div>
              <div className="mt-0.5 text-xs text-neutral-500">
                {r.detail} • Value: {formatInr(r.amountInr)}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="border border-[#bdbdbd] bg-white px-2.5 py-1.5 font-mono text-[10px] font-bold">
                {r.status}
              </span>
              {r.status === "REQUESTED" && (
                <>
                  <button
                    type="button"
                    onClick={() => updateStatus(r.id, "APPROVED")}
                    className="bg-black px-3.5 py-1.5 font-mono text-[10px] font-bold text-white"
                  >
                    APPROVE &amp; LOCK SIZE
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(r.id, "REJECTED")}
                    className="border border-black/60 px-3.5 py-1.5 font-mono text-[10px] font-bold text-black"
                  >
                    REJECT
                  </button>
                </>
              )}
              {r.status === "APPROVED" && (
                <button
                  type="button"
                  onClick={() => updateStatus(r.id, "PICKUP_SCHEDULED")}
                  className="border border-black px-3.5 py-1.5 font-mono text-[10px] font-bold text-black"
                >
                  BOOK REVERSE PICKUP
                </button>
              )}
              {r.status === "PICKUP_SCHEDULED" && (
                <button
                  type="button"
                  onClick={() => updateStatus(r.id, "COMPLETED")}
                  className="bg-black px-3.5 py-1.5 font-mono text-[10px] font-bold text-white"
                >
                  MARK COMPLETED
                </button>
              )}
            </div>
          </div>
          ))
        )}
      </div>
    </div>
  );
}
