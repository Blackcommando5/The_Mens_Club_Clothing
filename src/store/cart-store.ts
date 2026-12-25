"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { COUPONS, type CouponRule } from "@/lib/catalog-data";
import { FREE_SHIPPING_THRESHOLD_INR, FLAT_SHIPPING_FEE_INR } from "@/lib/utils";

export interface CartEntry {
  variantSku: string;
  productSlug: string;
  productName: string;
  image: string;
  colorName: string;
  size: string;
  unitPriceInr: number;
  gstRatePercent: number;
  quantity: number;
}

type AppliedCouponMeta = Pick<CouponRule, "code" | "label" | "type" | "value" | "minSpendInr">;

interface CartState {
  items: CartEntry[];
  couponCode: string | null;
  couponRule: AppliedCouponMeta | null;
  wishlistSlugs: string[];
  addItem: (entry: Omit<CartEntry, "quantity">, qty?: number) => void;
  updateQty: (variantSku: string, quantity: number) => void;
  removeItem: (variantSku: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  setVerifiedCoupon: (rule: AppliedCouponMeta) => void;
  removeCoupon: () => void;
  toggleWishlist: (productSlug: string) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      couponRule: null,
      wishlistSlugs: [],
      addItem: (entry, qty = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantSku === entry.variantSku);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.variantSku === entry.variantSku
                  ? { ...i, quantity: Math.min(i.quantity + qty, 10) }
                  : i
              ),
            };
          }
          return { items: [...state.items, { ...entry, quantity: qty }] };
        }),
      updateQty: (variantSku, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.variantSku !== variantSku)
              : state.items.map((i) =>
                  i.variantSku === variantSku ? { ...i, quantity: Math.min(quantity, 10) } : i
                ),
        })),
      removeItem: (variantSku) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantSku !== variantSku),
        })),
      clearCart: () => set({ items: [], couponCode: null, couponRule: null }),
      applyCoupon: (rawCode) => {
        const code = rawCode.trim().toUpperCase();
        const coupon = COUPONS.find((c) => c.code === code && c.isActive);
        if (!coupon) {
          return { ok: false, message: "Invalid or expired promo code." };
        }
        const subtotal = get().items.reduce((s, i) => s + i.unitPriceInr * i.quantity, 0);
        if (subtotal < coupon.minSpendInr) {
          return {
            ok: false,
            message: `Add ₹${(coupon.minSpendInr - subtotal).toLocaleString("en-IN")} more to use ${code}.`,
          };
        }
        set({
          couponCode: code,
          couponRule: {
            code: coupon.code,
            label: coupon.label,
            type: coupon.type,
            value: coupon.value,
            minSpendInr: coupon.minSpendInr,
          },
        });
        return { ok: true, message: `${code} applied — ${coupon.label}` };
      },
      setVerifiedCoupon: (rule) => set({ couponCode: rule.code, couponRule: rule }),
      removeCoupon: () => set({ couponCode: null, couponRule: null }),
      toggleWishlist: (productSlug) =>
        set((state) => ({
          wishlistSlugs: state.wishlistSlugs.includes(productSlug)
            ? state.wishlistSlugs.filter((s) => s !== productSlug)
            : [...state.wishlistSlugs, productSlug],
        })),
    }),
    { name: "tmc-india-cart-v1" }
  )
);

export function computeCartTotals(
  items: CartEntry[],
  couponCode: string | null,
  couponRule?: AppliedCouponMeta | null
) {
  const subtotal = items.reduce((sum, i) => sum + i.unitPriceInr * i.quantity, 0);
  const coupon =
    couponRule && couponCode && couponRule.code === couponCode
      ? couponRule
      : couponCode
        ? COUPONS.find((c) => c.code === couponCode && c.isActive)
        : null;

  let discount = 0;
  let freeShipCoupon = false;
  if (coupon && subtotal >= coupon.minSpendInr) {
    if (coupon.type === "PERCENTAGE") {
      discount = Math.round((subtotal * coupon.value) / 100);
    } else if (coupon.type === "FLAT_INR") {
      discount = coupon.value;
    } else if (coupon.type === "FREE_SHIPPING") {
      freeShipCoupon = true;
    }
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping =
    subtotal === 0 || freeShipCoupon || afterDiscount >= FREE_SHIPPING_THRESHOLD_INR
      ? 0
      : FLAT_SHIPPING_FEE_INR;

  // GST is inclusive on Indian apparel MRP/selling price
  const gstIncluded = items.reduce((sum, i) => {
    const lineTotal = i.unitPriceInr * i.quantity;
    const lineRatio = subtotal > 0 ? lineTotal / subtotal : 0;
    const taxableInclusive = Math.max(0, lineTotal - discount * lineRatio);
    return sum + Math.round(taxableInclusive - taxableInclusive / (1 + i.gstRatePercent / 100));
  }, 0);

  return {
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
    subtotal,
    discount,
    shipping,
    gstIncluded,
    total: afterDiscount + shipping,
  };
}
