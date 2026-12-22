import { COUPONS, PRODUCTS } from "@/lib/catalog-data";
import { FLAT_SHIPPING_FEE_INR, FREE_SHIPPING_THRESHOLD_INR } from "@/lib/utils";

export interface CheckoutLineInput {
  variantSku: string;
  productSlug: string;
  quantity: number;
}

export interface ServerOrderSummary {
  items: Array<{
    variantSku: string;
    productName: string;
    colorName: string;
    size: string;
    unitPriceInr: number;
    gstRatePercent: number;
    quantity: number;
    lineTotalInr: number;
  }>;
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  gstIncludedInr: number;
  cgstInr: number;
  sgstInr: number;
  igstInr: number;
  grandTotalInr: number;
  appliedCoupon: string | null;
}

/**
 * Authoritative server-side order pricing for India (INR, GST 5% / 12%).
 * Never trusts client-submitted prices or totals.
 */
export function computeServerOrderSummary(params: {
  items: CheckoutLineInput[];
  couponCode?: string | null;
  buyerState: string;
  sellerState?: string;
}): ServerOrderSummary {
  const sellerState = params.sellerState ?? "Maharashtra";
  const resolvedItems: ServerOrderSummary["items"] = [];

  for (const input of params.items) {
    const product = PRODUCTS.find((p) => p.slug === input.productSlug);
    if (!product) {
      throw new Error(`Product not found: ${input.productSlug}`);
    }
    const variant = product.variants.find((v) => v.sku === input.variantSku);
    if (!variant) {
      throw new Error(`Variant SKU not found: ${input.variantSku}`);
    }
    const qty = Math.max(1, Math.min(10, Math.floor(input.quantity)));
    if (variant.stockQty < qty) {
      throw new Error(
        `Insufficient stock for ${product.name} (${variant.size}). Only ${variant.stockQty} left.`
      );
    }

    resolvedItems.push({
      variantSku: variant.sku,
      productName: product.name,
      colorName: variant.colorName,
      size: variant.size,
      unitPriceInr: product.sellingPriceInr,
      gstRatePercent: product.gstRatePercent,
      quantity: qty,
      lineTotalInr: product.sellingPriceInr * qty,
    });
  }

  const subtotalInr = resolvedItems.reduce((sum, i) => sum + i.lineTotalInr, 0);

  let discountInr = 0;
  let freeShipCoupon = false;
  let appliedCoupon: string | null = null;

  if (params.couponCode) {
    const code = params.couponCode.trim().toUpperCase();
    const rule = COUPONS.find((c) => c.code === code && c.isActive);
    if (rule && subtotalInr >= rule.minSpendInr) {
      appliedCoupon = code;
      if (rule.type === "PERCENTAGE") {
        discountInr = Math.round((subtotalInr * rule.value) / 100);
      } else if (rule.type === "FLAT_INR") {
        discountInr = Math.min(subtotalInr, rule.value);
      } else if (rule.type === "FREE_SHIPPING") {
        freeShipCoupon = true;
      }
    }
  }

  const afterDiscount = Math.max(0, subtotalInr - discountInr);
  const shippingInr =
    subtotalInr === 0 || freeShipCoupon || afterDiscount >= FREE_SHIPPING_THRESHOLD_INR
      ? 0
      : FLAT_SHIPPING_FEE_INR;

  // Inclusive Indian apparel GST per item slab
  const gstIncludedInr = resolvedItems.reduce((sum, i) => {
    const ratio = subtotalInr > 0 ? i.lineTotalInr / subtotalInr : 0;
    const netInclusive = Math.max(0, i.lineTotalInr - discountInr * ratio);
    return sum + Math.round(netInclusive - netInclusive / (1 + i.gstRatePercent / 100));
  }, 0);

  const isIntraState =
    params.buyerState.trim().toLowerCase() === sellerState.trim().toLowerCase();
  const cgstInr = isIntraState ? Math.round(gstIncludedInr / 2) : 0;
  const sgstInr = isIntraState ? gstIncludedInr - cgstInr : 0;
  const igstInr = isIntraState ? 0 : gstIncludedInr;

  return {
    items: resolvedItems,
    subtotalInr,
    discountInr,
    shippingInr,
    gstIncludedInr,
    cgstInr,
    sgstInr,
    igstInr,
    grandTotalInr: afterDiscount + shippingInr,
    appliedCoupon,
  };
}
