import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calcDiscountPercent(
  sellingPrice: number,
  compareAtPrice?: number | null
): number {
  if (!compareAtPrice || compareAtPrice <= sellingPrice) return 0;
  return Math.round(((compareAtPrice - sellingPrice) / compareAtPrice) * 100);
}

/**
 * India Apparel GST calculation (prices on storefront are GST-inclusive).
 * <= ₹1,000 -> 5% GST | > ₹1,000 -> 12% GST
 */
export function getApparelGstRate(unitPriceInr: number): number {
  return unitPriceInr <= 1000 ? 5 : 12;
}

export function extractGstAmount(inclusiveTotalInr: number, gstPercent: number): number {
  return Math.round(inclusiveTotalInr - inclusiveTotalInr / (1 + gstPercent / 100));
}

export const FREE_SHIPPING_THRESHOLD_INR = 2499;
export const FLAT_SHIPPING_FEE_INR = 149;

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu & Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;
