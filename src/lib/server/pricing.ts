import { COUPONS, PRODUCTS, type CatalogProduct, type CouponRule } from "@/lib/catalog-data";
import { getActiveCouponServer, listPublishedProductsServer } from "@/lib/server/catalog-server";
import { FLAT_SHIPPING_FEE_INR, FREE_SHIPPING_THRESHOLD_INR } from "@/lib/utils";

export interface CheckoutLineInput {
  variantSku: string;
  productSlug: string;
  quantity: number;
}

export interface ServerOrderSummary {
  items: Array<{
    productId: string;
    productSlug: string;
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

function buildOrderSummary(params: {
  items: CheckoutLineInput[];
  products: CatalogProduct[];
  couponRule?: CouponRule | null;
  buyerState: string;
  sellerState?: string;
}): ServerOrderSummary {
  const sellerState = params.sellerState ?? "Maharashtra";
  const resolvedItems: ServerOrderSummary["items"] = [];

  for (const input of params.items) {
    const product = params.products.find((p) => p.slug === input.productSlug);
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
      productId: product.id,
      productSlug: product.slug,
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

  const rule = params.couponRule;
  if (rule && rule.isActive && subtotalInr >= rule.minSpendInr) {
    appliedCoupon = rule.code.toUpperCase();
    if (rule.type === "PERCENTAGE") {
      discountInr = Math.round((subtotalInr * rule.value) / 100);
    } else if (rule.type === "FLAT_INR") {
      discountInr = Math.min(subtotalInr, rule.value);
    } else if (rule.type === "FREE_SHIPPING") {
      freeShipCoupon = true;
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

/**
 * Synchronous pricing helper using canonical catalog data.
 */
export function computeServerOrderSummary(params: {
  items: CheckoutLineInput[];
  couponCode?: string | null;
  buyerState: string;
  sellerState?: string;
}): ServerOrderSummary {
  const code = params.couponCode?.trim().toUpperCase();
  const rule = code ? COUPONS.find((c) => c.code === code && c.isActive) : null;
  return buildOrderSummary({
    items: params.items,
    products: PRODUCTS,
    couponRule: rule,
    buyerState: params.buyerState,
    sellerState: params.sellerState,
  });
}

/**
 * Authoritative live server-side order pricing using Firestore products & coupons
 * (via Admin SDK) with graceful fallback to canonical catalog data.
 */
export async function computeServerOrderSummaryLive(params: {
  items: CheckoutLineInput[];
  couponCode?: string | null;
  buyerState: string;
  sellerState?: string;
}): Promise<ServerOrderSummary> {
  const [products, couponRule] = await Promise.all([
    listPublishedProductsServer(),
    params.couponCode ? getActiveCouponServer(params.couponCode) : Promise.resolve(undefined),
  ]);

  return buildOrderSummary({
    items: params.items,
    products,
    couponRule: couponRule ?? null,
    buyerState: params.buyerState,
    sellerState: params.sellerState,
  });
}
