"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { SizeSystem } from "@/lib/catalog-data";
import { cn } from "@/lib/utils";

const ALPHA_ROWS = [
  { size: "S", chestIn: 42, shoulderIn: 20, lengthIn: 27 },
  { size: "M", chestIn: 44, shoulderIn: 21, lengthIn: 28 },
  { size: "L", chestIn: 46, shoulderIn: 22, lengthIn: 29 },
  { size: "XL", chestIn: 48, shoulderIn: 23, lengthIn: 30 },
  { size: "XXL", chestIn: 50, shoulderIn: 24, lengthIn: 31 },
];

const WAIST_ROWS = [
  { size: "28", waistIn: 28, hipIn: 38, inseamIn: 30 },
  { size: "30", waistIn: 30, hipIn: 40, inseamIn: 30.5 },
  { size: "32", waistIn: 32, hipIn: 42, inseamIn: 31 },
  { size: "34", waistIn: 34, hipIn: 44, inseamIn: 31.5 },
  { size: "36", waistIn: 36, hipIn: 46, inseamIn: 32 },
];

export function SizeGuideModal({
  open,
  onClose,
  sizeSystem,
}: {
  open: boolean;
  onClose: () => void;
  sizeSystem: SizeSystem;
}) {
  const [unit, setUnit] = useState<"IN" | "CM">("IN");
  if (!open) return null;

  const fmt = (valIn: number) =>
    unit === "IN" ? `${valIn}"` : `${Math.round(valIn * 2.54)} cm`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl border border-[#2e2e2e] bg-[#191919] p-6">
        <div className="flex items-start justify-between border-b border-[#2e2e2e] pb-4">
          <div>
            <span className="font-mono text-[11px] font-bold text-[#d6ff00]">
              {sizeSystem === "ALPHA" ? "TOPS & OUTERWEAR" : "PANTS, DENIM & CARGOS"}
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold">SIZE GUIDE</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="border border-[#2e2e2e] bg-[#202020] p-2 hover:border-[#d6ff00]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-neutral-400">
            Garment measurements taken flat. Size down for a closer fit.
          </p>
          <div className="flex border border-[#2e2e2e]">
            {(["IN", "CM"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={cn(
                  "px-3 py-1 font-mono text-[11px] font-bold",
                  unit === u
                    ? "bg-[#d6ff00] text-[#101010]"
                    : "bg-[#101010] text-neutral-400"
                )}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b border-[#2e2e2e] bg-[#101010] text-left text-neutral-400">
                <th className="px-3 py-2.5">SIZE</th>
                {sizeSystem === "ALPHA" ? (
                  <>
                    <th className="px-3 py-2.5">CHEST</th>
                    <th className="px-3 py-2.5">SHOULDER</th>
                    <th className="px-3 py-2.5">LENGTH</th>
                  </>
                ) : (
                  <>
                    <th className="px-3 py-2.5">WAIST</th>
                    <th className="px-3 py-2.5">HIP</th>
                    <th className="px-3 py-2.5">INSEAM</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {sizeSystem === "ALPHA"
                ? ALPHA_ROWS.map((r) => (
                    <tr key={r.size} className="border-b border-[#2e2e2e]">
                      <td className="px-3 py-2.5 font-bold text-[#d6ff00]">{r.size}</td>
                      <td className="px-3 py-2.5">{fmt(r.chestIn)}</td>
                      <td className="px-3 py-2.5">{fmt(r.shoulderIn)}</td>
                      <td className="px-3 py-2.5">{fmt(r.lengthIn)}</td>
                    </tr>
                  ))
                : WAIST_ROWS.map((r) => (
                    <tr key={r.size} className="border-b border-[#2e2e2e]">
                      <td className="px-3 py-2.5 font-bold text-[#d6ff00]">{r.size}</td>
                      <td className="px-3 py-2.5">{fmt(r.waistIn)}</td>
                      <td className="px-3 py-2.5">{fmt(r.hipIn)}</td>
                      <td className="px-3 py-2.5">{fmt(r.inseamIn)}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
