"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { computeCartTotals, useCartStore } from "@/store/cart-store";
import { formatInr, FREE_SHIPPING_THRESHOLD_INR } from "@/lib/utils";

export function CartDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);

  useEffect(() => setMounted(true), []);

  if (!open || !mounted) return null;

  const totals = computeCartTotals(items, couponCode);
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD_INR - totals.subtotal);
  const freeShipPct = Math.min(
    100,
    Math.round((totals.subtotal / FREE_SHIPPING_THRESHOLD_INR) * 100)
  );

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#2e2e2e] bg-[#141414]">
        <div className="flex items-center justify-between border-b border-[#2e2e2e] px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#d6ff00]" />
            <h2 className="font-display text-2xl font-bold">
              YOUR BAG ({totals.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="border border-[#2e2e2e] bg-[#191919] p-2 hover:border-[#d6ff00]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free shipping progress */}
        <div className="border-b border-[#2e2e2e] bg-[#191919] px-5 py-3">
          <p className="font-mono text-[11px] text-neutral-300">
            {remainingForFreeShip === 0 ? (
              <span className="font-bold text-[#d6ff00]">
                FREE EXPRESS SHIPPING UNLOCKED ✓
              </span>
            ) : (
              <>
                Add{" "}
                <span className="font-bold text-[#d6ff00]">
                  {formatInr(remainingForFreeShip)}
                </span>{" "}
                more for FREE express shipping
              </>
            )}
          </p>
          <div className="mt-2 h-1.5 w-full bg-[#101010]">
            <div
              className="h-full bg-[#d6ff00] transition-all duration-300"
              style={{ width: `${freeShipPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-neutral-600" />
              <p className="mt-3 font-display text-2xl font-bold">BAG IS EMPTY</p>
              <p className="mt-1 text-xs text-neutral-400">
                Add heavyweight tees, shirts, cargos, or denim to begin.
              </p>
              <Link
                href="/shop"
                onClick={onClose}
                className="mt-5 bg-[#d6ff00] px-6 py-2.5 font-mono text-xs font-bold text-[#101010]"
              >
                SHOP CATALOG
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#2e2e2e]">
              {items.map((item) => (
                <div key={item.variantSku} className="flex gap-3.5 py-4">
                  <div className="relative h-24 w-18 shrink-0 overflow-hidden border border-[#2e2e2e] bg-[#101010]">
                    <Image
                      src={item.image}
                      alt={item.productName}
                      fill
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/product/${item.productSlug}`}
                          onClick={onClose}
                          className="text-sm font-semibold text-white hover:text-[#d6ff00]"
                        >
                          {item.productName}
                        </Link>
                        <p className="mt-0.5 font-mono text-[10px] text-neutral-400">
                          {item.size} // {item.colorName.toUpperCase()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantSku)}
                        aria-label="Remove item"
                        className="text-neutral-500 hover:text-[#ef4444]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center border border-[#2e2e2e] bg-[#101010]">
                        <button
                          type="button"
                          onClick={() => updateQty(item.variantSku, item.quantity - 1)}
                          aria-label="Decrease"
                          className="px-2 py-1 text-neutral-300 hover:text-white"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center font-mono text-[11px] font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.variantSku, item.quantity + 1)}
                          aria-label="Increase"
                          className="px-2 py-1 text-neutral-300 hover:text-white"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-mono text-xs font-bold text-white">
                        {formatInr(item.unitPriceInr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="space-y-3 border-t border-[#2e2e2e] bg-[#191919] p-5">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-neutral-400">SUBTOTAL (INCL. GST)</span>
              <span className="text-lg font-bold text-white">
                {formatInr(totals.subtotal)}
              </span>
            </div>
            <Link
              href="/checkout"
              onClick={onClose}
              className="block w-full bg-[#d6ff00] py-3.5 text-center font-mono text-xs font-bold tracking-wider text-[#101010] hover:bg-[#c5eb00]"
            >
              PROCEED TO CHECKOUT →
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="w-full border border-[#2e2e2e] bg-[#101010] py-2.5 font-mono text-[11px] text-neutral-300 hover:border-[#404040]"
            >
              CONTINUE SHOPPING
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
