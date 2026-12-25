export type SizeSystem = "ALPHA" | "WAIST";

export interface CatalogVariant {
  sku: string;
  colorName: string;
  colorHex: string;
  size: string;
  stockQty: number;
  lowStockThreshold: number;
}

export interface CatalogCategory {
  id: string;
  name: string;
  slug: string;
  groupName: "TOPS" | "BOTTOMS" | "OUTERWEAR";
  sizeSystem: SizeSystem;
  pieceCount: number;
}

export interface CatalogProduct {
  id: string;
  slug: string;
  masterSku: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  groupName: "TOPS" | "BOTTOMS" | "OUTERWEAR";
  collection: string;
  badge?: "NEW DROP" | "LIMITED" | "BESTSELLER";
  description: string;
  fit: string;
  fabric: string;
  finish: string;
  careInstructions: string;
  modelInfo: string;
  hsnCode: string;
  gstRatePercent: 5 | 12;
  sellingPriceInr: number;
  compareAtInr?: number;
  costPriceInr: number;
  weightGrams: number;
  sizeSystem: SizeSystem;
  images: string[];
  rating: number;
  reviewCount: number;
  tags: string[];
  status: "PUBLISHED" | "DRAFT";
  variants: CatalogVariant[];
}

export interface CouponRule {
  code: string;
  label: string;
  type: "PERCENTAGE" | "FLAT_INR" | "FREE_SHIPPING";
  value: number;
  minSpendInr: number;
  usedCount: number;
  isActive: boolean;
}

export interface DemoOrder {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  cityState: string;
  pinCode: string;
  phone: string;
  itemsSummary: string;
  itemCount: number;
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  gstInr: number;
  totalInr: number;
  paymentMethod: "UPI" | "CARD" | "NET_BANKING" | "COD";
  paymentStatus: "PAID" | "PENDING" | "REFUNDED";
  status: "NEW" | "PROCESSING" | "PACKED" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "RETURNED" | "REFUNDED";
  awb?: string;
  courier?: string;
  placedDate: string;
}

// ============================================================
// MEN'S CLOTHING CATEGORY TAXONOMY (Structural only — live counts from Firestore)
// ============================================================

export const CATEGORIES: CatalogCategory[] = [
  { id: "cat-ovt", name: "Oversized T-Shirts", slug: "oversized-tees", groupName: "TOPS", sizeSystem: "ALPHA", pieceCount: 0 },
  { id: "cat-reg", name: "Regular Fit Tees", slug: "regular-tees", groupName: "TOPS", sizeSystem: "ALPHA", pieceCount: 0 },
  { id: "cat-sht", name: "Casual Shirts", slug: "shirts", groupName: "TOPS", sizeSystem: "ALPHA", pieceCount: 0 },
  { id: "cat-ovs", name: "Overshirts", slug: "overshirts", groupName: "TOPS", sizeSystem: "ALPHA", pieceCount: 0 },
  { id: "cat-dnm", name: "Denim", slug: "denim", groupName: "BOTTOMS", sizeSystem: "WAIST", pieceCount: 0 },
  { id: "cat-bgy", name: "Baggy Jeans", slug: "baggy-jeans", groupName: "BOTTOMS", sizeSystem: "WAIST", pieceCount: 0 },
  { id: "cat-crg", name: "Cargo Pants", slug: "cargos", groupName: "BOTTOMS", sizeSystem: "WAIST", pieceCount: 0 },
  { id: "cat-jgr", name: "Joggers", slug: "joggers", groupName: "BOTTOMS", sizeSystem: "WAIST", pieceCount: 0 },
  { id: "cat-jkt", name: "Jackets & Bombers", slug: "outerwear", groupName: "OUTERWEAR", sizeSystem: "ALPHA", pieceCount: 0 },
];

// All runtime catalog, order, coupon, journal, and analytics data comes strictly from Cloud Firestore.
export const TOTAL_CLOTHING_PIECES = 0;
export const PRODUCTS: CatalogProduct[] = [];
export const COUPONS: CouponRule[] = [];
export const DEMO_ORDERS: DemoOrder[] = [];
export const JOURNAL_POSTS: Array<{
  issue: number;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  image: string;
}> = [];
export const WEEKLY_REVENUE_DATA: Array<{ day: string; revenue: number }> = [];
export const CATEGORY_REPORT_DATA: Array<{
  category: string;
  units: number;
  gross: number;
  discounts: number;
  refunds: number;
  net: number;
}> = [];

export function getProductBySlug(slug: string): CatalogProduct | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getTotalStock(product: CatalogProduct): number {
  return product.variants.reduce((sum, v) => sum + v.stockQty, 0);
}

export function getLowStockVariants() {
  return PRODUCTS.flatMap((product) =>
    product.variants
      .filter((v) => v.stockQty > 0 && v.stockQty <= v.lowStockThreshold)
      .map((variant) => ({ product, variant }))
  );
}
