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

// ============================================================
// MEN'S CLOTHING CATEGORIES ONLY (No Accessories)
// ============================================================

export const CATEGORIES: CatalogCategory[] = [
  { id: "cat-ovt", name: "Oversized T-Shirts", slug: "oversized-tees", groupName: "TOPS", sizeSystem: "ALPHA", pieceCount: 24 },
  { id: "cat-reg", name: "Regular Fit Tees", slug: "regular-tees", groupName: "TOPS", sizeSystem: "ALPHA", pieceCount: 16 },
  { id: "cat-sht", name: "Casual Shirts", slug: "shirts", groupName: "TOPS", sizeSystem: "ALPHA", pieceCount: 14 },
  { id: "cat-ovs", name: "Overshirts", slug: "overshirts", groupName: "TOPS", sizeSystem: "ALPHA", pieceCount: 12 },
  { id: "cat-dnm", name: "Denim", slug: "denim", groupName: "BOTTOMS", sizeSystem: "WAIST", pieceCount: 10 },
  { id: "cat-bgy", name: "Baggy Jeans", slug: "baggy-jeans", groupName: "BOTTOMS", sizeSystem: "WAIST", pieceCount: 15 },
  { id: "cat-crg", name: "Cargo Pants", slug: "cargos", groupName: "BOTTOMS", sizeSystem: "WAIST", pieceCount: 18 },
  { id: "cat-jgr", name: "Joggers", slug: "joggers", groupName: "BOTTOMS", sizeSystem: "WAIST", pieceCount: 11 },
  { id: "cat-jkt", name: "Jackets & Bombers", slug: "outerwear", groupName: "OUTERWEAR", sizeSystem: "ALPHA", pieceCount: 19 },
];

export const TOTAL_CLOTHING_PIECES = CATEGORIES.reduce((sum, c) => sum + c.pieceCount, 0); // 139

// ============================================================
// CANONICAL MEN'S CLOTHING PRODUCTS (Consistent SKUs & INR Pricing)
// ============================================================

export const PRODUCTS: CatalogProduct[] = [
  {
    id: "prod-001",
    slug: "obsidian-420gsm-box-tee",
    masterSku: "TMC-TEE-001",
    name: "Obsidian 420GSM Box Tee",
    categorySlug: "oversized-tees",
    categoryName: "Oversized T-Shirts",
    groupName: "TOPS",
    collection: "Drop 04 — Obsidian Archive",
    badge: "NEW DROP",
    description:
      "Cut from custom-milled 420GSM enzyme-washed combed cotton with dropped shoulders, a structured double-ribbed mock collar, and tonal high-density chest embroidery.",
    fit: "Boxy Oversized",
    fabric: "100% Combed Heavyweight Cotton (420GSM)",
    finish: "Enzyme-washed matte obsidian",
    careInstructions: "Cold machine wash inside out. Do not tumble dry.",
    modelInfo: "Model is 6'1\" (185 cm) wearing Size L",
    hsnCode: "6109",
    gstRatePercent: 12,
    sellingPriceInr: 1999,
    compareAtInr: 2499,
    costPriceInr: 680,
    weightGrams: 520,
    sizeSystem: "ALPHA",
    images: ["/images/prod-obsidian-tee.jpg", "/images/hero-mobile.jpg"],
    rating: 4.9,
    reviewCount: 48,
    tags: ["420GSM", "Box Fit", "FW26", "Drop 04"],
    status: "PUBLISHED",
    variants: [
      { sku: "TMC-TEE-001-OBS-S", colorName: "Washed Obsidian", colorHex: "#262626", size: "S", stockQty: 18, lowStockThreshold: 5 },
      { sku: "TMC-TEE-001-OBS-M", colorName: "Washed Obsidian", colorHex: "#262626", size: "M", stockQty: 42, lowStockThreshold: 5 },
      { sku: "TMC-TEE-001-OBS-L", colorName: "Washed Obsidian", colorHex: "#262626", size: "L", stockQty: 4, lowStockThreshold: 5 },
      { sku: "TMC-TEE-001-OBS-XL", colorName: "Washed Obsidian", colorHex: "#262626", size: "XL", stockQty: 0, lowStockThreshold: 5 },
      { sku: "TMC-TEE-001-ASH-M", colorName: "Ash Slate", colorHex: "#555759", size: "M", stockQty: 24, lowStockThreshold: 5 },
      { sku: "TMC-TEE-001-ASH-L", colorName: "Ash Slate", colorHex: "#555759", size: "L", stockQty: 16, lowStockThreshold: 5 },
    ],
  },
  {
    id: "prod-002",
    slug: "stealth-8-pocket-ripstop-cargo",
    masterSku: "TMC-CRG-001",
    name: "Stealth 8-Pocket Ripstop Cargo",
    categorySlug: "cargos",
    categoryName: "Cargo Pants",
    groupName: "BOTTOMS",
    collection: "Drop 04 — Obsidian Archive",
    badge: "LIMITED",
    description:
      "Articulated knee pleats, reinforced matte ripstop weave, eight gusseted utility pockets, and bungee toggle cuffs built for sharp streetwear proportions.",
    fit: "Relaxed Tapered",
    fabric: "280GSM Cotton-Nylon Ripstop",
    finish: "Water-repellent matte coating",
    careInstructions: "Gentle cold wash. Close zippers and toggles before washing.",
    modelInfo: "Model is 6'0\" (183 cm) wearing Waist 32",
    hsnCode: "6203",
    gstRatePercent: 12,
    sellingPriceInr: 3499,
    compareAtInr: 3999,
    costPriceInr: 1220,
    weightGrams: 690,
    sizeSystem: "WAIST",
    images: ["/images/prod-stealth-cargo.jpg"],
    rating: 4.8,
    reviewCount: 36,
    tags: ["Ripstop", "Utility", "Limited", "Drop 04"],
    status: "PUBLISHED",
    variants: [
      { sku: "TMC-CRG-001-BLK-30", colorName: "Matte Black", colorHex: "#191919", size: "30", stockQty: 12, lowStockThreshold: 5 },
      { sku: "TMC-CRG-001-BLK-32", colorName: "Matte Black", colorHex: "#191919", size: "32", stockQty: 3, lowStockThreshold: 5 },
      { sku: "TMC-CRG-001-BLK-34", colorName: "Matte Black", colorHex: "#191919", size: "34", stockQty: 14, lowStockThreshold: 5 },
      { sku: "TMC-CRG-001-BLK-36", colorName: "Matte Black", colorHex: "#191919", size: "36", stockQty: 0, lowStockThreshold: 5 },
    ],
  },
  {
    id: "prod-003",
    slug: "monolith-heavy-wool-overshirt",
    masterSku: "TMC-OVS-001",
    name: "Monolith Heavy Wool Overshirt",
    categorySlug: "overshirts",
    categoryName: "Overshirts",
    groupName: "TOPS",
    collection: "Drop 04 — Obsidian Archive",
    badge: "BESTSELLER",
    description:
      "Structured heavyweight brushed wool-blend overshirt with dual bellows chest pockets, matte gunmetal snap buttons, and clean straight hem for effortless layering.",
    fit: "Relaxed Boxy",
    fabric: "520GSM Brushed Wool Blend",
    finish: "Charcoal melange weave",
    careInstructions: "Dry clean recommended. Steam vertically.",
    modelInfo: "Model is 6'1\" (185 cm) wearing Size L",
    hsnCode: "6205",
    gstRatePercent: 12,
    sellingPriceInr: 4299,
    costPriceInr: 1550,
    weightGrams: 780,
    sizeSystem: "ALPHA",
    images: ["/images/prod-monolith-overshirt.jpg"],
    rating: 4.9,
    reviewCount: 29,
    tags: ["Layering", "Wool Blend", "Overshirt"],
    status: "PUBLISHED",
    variants: [
      { sku: "TMC-OVS-001-CHR-M", colorName: "Charcoal Slate", colorHex: "#313335", size: "M", stockQty: 19, lowStockThreshold: 5 },
      { sku: "TMC-OVS-001-CHR-L", colorName: "Charcoal Slate", colorHex: "#313335", size: "L", stockQty: 14, lowStockThreshold: 5 },
      { sku: "TMC-OVS-001-CHR-XL", colorName: "Charcoal Slate", colorHex: "#313335", size: "XL", stockQty: 7, lowStockThreshold: 5 },
    ],
  },
  {
    id: "prod-004",
    slug: "apex-cropped-nylon-bomber",
    masterSku: "TMC-JKT-001",
    name: "Apex Cropped Nylon Bomber",
    categorySlug: "outerwear",
    categoryName: "Jackets & Bombers",
    groupName: "OUTERWEAR",
    collection: "Drop 04 — Obsidian Archive",
    badge: "LIMITED",
    description:
      "Cropped flight-silhouette bomber engineered from weather-resistant technical twill nylon with heavy YKK two-way zipper and utility sleeve zip pocket.",
    fit: "Cropped Regular",
    fabric: "Technical Satin-Twill Nylon",
    finish: "Low-sheen carbon coating",
    careInstructions: "Gentle cold wash. Hang dry in shade.",
    modelInfo: "Model is 6'0\" (183 cm) wearing Size M",
    hsnCode: "6201",
    gstRatePercent: 12,
    sellingPriceInr: 5499,
    compareAtInr: 6499,
    costPriceInr: 2050,
    weightGrams: 840,
    sizeSystem: "ALPHA",
    images: ["/images/prod-apex-bomber.jpg"],
    rating: 4.9,
    reviewCount: 22,
    tags: ["Bomber", "Outerwear", "Limited", "Drop 04"],
    status: "PUBLISHED",
    variants: [
      { sku: "TMC-JKT-001-CRB-S", colorName: "Carbon Black", colorHex: "#141414", size: "S", stockQty: 8, lowStockThreshold: 4 },
      { sku: "TMC-JKT-001-CRB-M", colorName: "Carbon Black", colorHex: "#141414", size: "M", stockQty: 11, lowStockThreshold: 4 },
      { sku: "TMC-JKT-001-CRB-L", colorName: "Carbon Black", colorHex: "#141414", size: "L", stockQty: 4, lowStockThreshold: 4 },
    ],
  },
  {
    id: "prod-005",
    slug: "distressed-wide-baggy-denim",
    masterSku: "TMC-DNM-001",
    name: "Distressed Wide Baggy Denim",
    categorySlug: "baggy-jeans",
    categoryName: "Baggy Jeans",
    groupName: "BOTTOMS",
    collection: "Drop 04 — Obsidian Archive",
    badge: "NEW DROP",
    description:
      "14oz vintage-washed rigid denim cut in an effortless wide-leg baggy silhouette with subtle hand-finished distressing and stacked ankle drape.",
    fit: "Wide Baggy",
    fabric: "14oz 100% Cotton Rigid Denim",
    finish: "Washed charcoal vintage fade",
    careInstructions: "Wash sparingly in cold water. Line dry.",
    modelInfo: "Model is 5'11\" (180 cm) wearing Waist 32",
    hsnCode: "6203",
    gstRatePercent: 12,
    sellingPriceInr: 3899,
    costPriceInr: 1380,
    weightGrams: 820,
    sizeSystem: "WAIST",
    images: ["/images/prod-baggy-denim.jpg"],
    rating: 4.7,
    reviewCount: 19,
    tags: ["Baggy", "14oz Denim", "FW26"],
    status: "PUBLISHED",
    variants: [
      { sku: "TMC-DNM-001-VCH-30", colorName: "Vintage Charcoal", colorHex: "#2e2f31", size: "30", stockQty: 15, lowStockThreshold: 5 },
      { sku: "TMC-DNM-001-VCH-32", colorName: "Vintage Charcoal", colorHex: "#2e2f31", size: "32", stockQty: 20, lowStockThreshold: 5 },
      { sku: "TMC-DNM-001-VCH-34", colorName: "Vintage Charcoal", colorHex: "#2e2f31", size: "34", stockQty: 9, lowStockThreshold: 5 },
      { sku: "TMC-DNM-001-VCH-36", colorName: "Vintage Charcoal", colorHex: "#2e2f31", size: "36", stockQty: 6, lowStockThreshold: 5 },
    ],
  },
  {
    id: "prod-006",
    slug: "concrete-architectural-trench",
    masterSku: "TMC-JKT-002",
    name: "Concrete Architectural Trench",
    categorySlug: "outerwear",
    categoryName: "Jackets & Bombers",
    groupName: "OUTERWEAR",
    collection: "Drop 04 — Obsidian Archive",
    badge: "NEW DROP",
    description:
      "Full-length architectural overcoat cut from structured matte gabardine with clean storm flaps, concealed placket, and deep welt pockets.",
    fit: "Oversized Longline",
    fabric: "Heavyweight Cotton-Poly Gabardine",
    finish: "Deep matte noir",
    careInstructions: "Dry clean only.",
    modelInfo: "Model is 6'2\" (188 cm) wearing Size L",
    hsnCode: "6201",
    gstRatePercent: 12,
    sellingPriceInr: 7999,
    compareAtInr: 9499,
    costPriceInr: 2900,
    weightGrams: 1240,
    sizeSystem: "ALPHA",
    images: ["/images/prod-concrete-trench.jpg", "/images/editorial-monolith.jpg"],
    rating: 5.0,
    reviewCount: 11,
    tags: ["Trench", "Outerwear", "Drop 04"],
    status: "PUBLISHED",
    variants: [
      { sku: "TMC-JKT-002-BLK-M", colorName: "Matte Noir", colorHex: "#121212", size: "M", stockQty: 6, lowStockThreshold: 3 },
      { sku: "TMC-JKT-002-BLK-L", colorName: "Matte Noir", colorHex: "#121212", size: "L", stockQty: 5, lowStockThreshold: 3 },
    ],
  },
  {
    id: "prod-007",
    slug: "core-essential-regular-tee",
    masterSku: "TMC-TEE-002",
    name: "Core Essential Regular Tee",
    categorySlug: "regular-tees",
    categoryName: "Regular Fit Tees",
    groupName: "TOPS",
    collection: "Daily Uniform",
    badge: "BESTSELLER",
    description:
      "Everyday 220GSM breathable combed cotton crewneck tee engineered to retain collar tension and crisp silhouette wash after wash. Priced under ₹1,000 (5% GST slab).",
    fit: "Regular Tailored",
    fabric: "100% Super-Combed Cotton (220GSM)",
    finish: "Bio-washed soft matte",
    careInstructions: "Machine wash cold with similar colors.",
    modelInfo: "Model is 6'0\" (183 cm) wearing Size M",
    hsnCode: "6109",
    gstRatePercent: 5,
    sellingPriceInr: 899,
    compareAtInr: 1199,
    costPriceInr: 290,
    weightGrams: 260,
    sizeSystem: "ALPHA",
    images: ["/images/prod-obsidian-tee.jpg"],
    rating: 4.8,
    reviewCount: 94,
    tags: ["Daily Uniform", "Essential", "5% GST"],
    status: "PUBLISHED",
    variants: [
      { sku: "TMC-TEE-002-BLK-S", colorName: "Jet Black", colorHex: "#141414", size: "S", stockQty: 45, lowStockThreshold: 10 },
      { sku: "TMC-TEE-002-BLK-M", colorName: "Jet Black", colorHex: "#141414", size: "M", stockQty: 60, lowStockThreshold: 10 },
      { sku: "TMC-TEE-002-BLK-L", colorName: "Jet Black", colorHex: "#141414", size: "L", stockQty: 52, lowStockThreshold: 10 },
      { sku: "TMC-TEE-002-BLK-XL", colorName: "Jet Black", colorHex: "#141414", size: "XL", stockQty: 28, lowStockThreshold: 10 },
    ],
  },
  {
    id: "prod-008",
    slug: "utility-poplin-relaxed-shirt",
    masterSku: "TMC-SHT-001",
    name: "Utility Poplin Relaxed Shirt",
    categorySlug: "shirts",
    categoryName: "Casual Shirts",
    groupName: "TOPS",
    collection: "Daily Uniform",
    description:
      "Crisp long-sleeve casual shirt in dense cotton poplin with concealed button placket, subtle dropped shoulder, and curved architectural hem.",
    fit: "Relaxed",
    fabric: "100% Long-Staple Cotton Poplin",
    finish: "Garment-dyed carbon",
    careInstructions: "Cold wash, warm iron on reverse.",
    modelInfo: "Model is 6'1\" (185 cm) wearing Size L",
    hsnCode: "6205",
    gstRatePercent: 12,
    sellingPriceInr: 2299,
    compareAtInr: 2699,
    costPriceInr: 790,
    weightGrams: 340,
    sizeSystem: "ALPHA",
    images: ["/images/prod-monolith-overshirt.jpg"],
    rating: 4.6,
    reviewCount: 15,
    tags: ["Shirt", "Casual", "Poplin"],
    status: "PUBLISHED",
    variants: [
      { sku: "TMC-SHT-001-CRB-S", colorName: "Carbon", colorHex: "#232323", size: "S", stockQty: 12, lowStockThreshold: 5 },
      { sku: "TMC-SHT-001-CRB-M", colorName: "Carbon", colorHex: "#232323", size: "M", stockQty: 22, lowStockThreshold: 5 },
      { sku: "TMC-SHT-001-CRB-L", colorName: "Carbon", colorHex: "#232323", size: "L", stockQty: 18, lowStockThreshold: 5 },
      { sku: "TMC-SHT-001-CRB-XL", colorName: "Carbon", colorHex: "#232323", size: "XL", stockQty: 10, lowStockThreshold: 5 },
    ],
  },
];

export const COUPONS: CouponRule[] = [
  { code: "CLUB15", label: "15% off orders above ₹2,000", type: "PERCENTAGE", value: 15, minSpendInr: 2000, usedCount: 418, isActive: true },
  { code: "DROP04VIP", label: "Free express shipping", type: "FREE_SHIPPING", value: 0, minSpendInr: 0, usedCount: 192, isActive: true },
  { code: "FIRST500", label: "₹500 off first order above ₹2,999", type: "FLAT_INR", value: 500, minSpendInr: 2999, usedCount: 86, isActive: true },
];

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

// ============================================================
// ADMIN DEMO ORDERS (Consistent math & India fields)
// ============================================================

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

export const DEMO_ORDERS: DemoOrder[] = [
  {
    orderNumber: "TMC-9048",
    customerName: "Rohan Mehta",
    customerEmail: "rohan.mehta@example.in",
    cityState: "Mumbai, Maharashtra",
    pinCode: "400050",
    phone: "+91 98201 44120",
    itemsSummary: "Obsidian 420GSM Box Tee (L), Stealth 8-Pocket Cargo (32)",
    itemCount: 2,
    subtotalInr: 5498,
    discountInr: 825,
    shippingInr: 0,
    gstInr: 501,
    totalInr: 4673,
    paymentMethod: "UPI",
    paymentStatus: "PAID",
    status: "SHIPPED",
    courier: "Delhivery Express",
    awb: "DLV-9940-8821-IN",
    placedDate: "19 Dec 2026",
  },
  {
    orderNumber: "TMC-9047",
    customerName: "Arjun Nair",
    customerEmail: "arjun.nair@example.in",
    cityState: "Bengaluru, Karnataka",
    pinCode: "560038",
    phone: "+91 99001 77231",
    itemsSummary: "Apex Cropped Nylon Bomber (M)",
    itemCount: 1,
    subtotalInr: 5499,
    discountInr: 0,
    shippingInr: 0,
    gstInr: 589,
    totalInr: 5499,
    paymentMethod: "CARD",
    paymentStatus: "PAID",
    status: "PACKED",
    courier: "Blue Dart Air",
    awb: "BLD-4410-2091-IN",
    placedDate: "18 Dec 2026",
  },
  {
    orderNumber: "TMC-9046",
    customerName: "Kabir Verma",
    customerEmail: "kabir.verma@example.in",
    cityState: "New Delhi, Delhi",
    pinCode: "110024",
    phone: "+91 98110 33098",
    itemsSummary: "Monolith Heavy Wool Overshirt (L)",
    itemCount: 1,
    subtotalInr: 4299,
    discountInr: 0,
    shippingInr: 0,
    gstInr: 461,
    totalInr: 4299,
    paymentMethod: "UPI",
    paymentStatus: "PAID",
    status: "DELIVERED",
    courier: "Shiprocket Surface",
    awb: "SRP-7712-9012-IN",
    placedDate: "14 Dec 2026",
  },
  {
    orderNumber: "TMC-9045",
    customerName: "Tariq Ali",
    customerEmail: "tariq.ali@example.in",
    cityState: "Hyderabad, Telangana",
    pinCode: "500034",
    phone: "+91 97012 88219",
    itemsSummary: "Distressed Wide Baggy Denim (32)",
    itemCount: 1,
    subtotalInr: 3899,
    discountInr: 0,
    shippingInr: 0,
    gstInr: 418,
    totalInr: 3899,
    paymentMethod: "COD",
    paymentStatus: "PENDING",
    status: "RETURNED",
    courier: "Delhivery Surface",
    awb: "DLV-5501-4432-IN",
    placedDate: "10 Dec 2026",
  },
  {
    orderNumber: "TMC-9044",
    customerName: "Siddharth Rao",
    customerEmail: "sid.rao@example.in",
    cityState: "Pune, Maharashtra",
    pinCode: "411001",
    phone: "+91 98902 11904",
    itemsSummary: "Core Essential Regular Tee × 2 (M)",
    itemCount: 2,
    subtotalInr: 1798,
    discountInr: 0,
    shippingInr: 149,
    gstInr: 86,
    totalInr: 1947,
    paymentMethod: "NET_BANKING",
    paymentStatus: "PAID",
    status: "NEW",
    placedDate: "20 Dec 2026",
  },
];

export const JOURNAL_POSTS = [
  {
    issue: 14,
    date: "18 OCT 2026",
    readTime: "5 MIN READ",
    title: "The Architecture of 420GSM Heavyweight Cotton",
    excerpt:
      "Standard jersey collapses at the shoulder. For Archive 04, our pattern makers engineered a double-knit 420GSM combed cotton with an enzyme-washed matte finish that holds a structured boxy drape after fifty washes.",
    image: "/images/editorial-monolith.jpg",
  },
  {
    issue: 13,
    date: "02 OCT 2026",
    readTime: "3 MIN READ",
    title: "Inside the Midnight Concrete Shoot",
    excerpt: "Behind the lens with our Fall/Winter 2026 lookbook crew in Mumbai & Bengaluru.",
    image: "/images/editorial-atelier.jpg",
  },
  {
    issue: 12,
    date: "19 SEP 2026",
    readTime: "4 MIN READ",
    title: "Denim & Ripstop Care Protocol",
    excerpt: "Cold wash, zero tumble, and garment longevity guidelines for men's heavyweight apparel.",
    image: "/images/prod-baggy-denim.jpg",
  },
];

export const WEEKLY_REVENUE_DATA = [
  { day: "MON", revenue: 28400 },
  { day: "TUE", revenue: 31200 },
  { day: "WED", revenue: 36800 },
  { day: "THU", revenue: 44100 },
  { day: "FRI", revenue: 52600 },
  { day: "SAT", revenue: 61800 },
  { day: "SUN", revenue: 78400 },
];

export const CATEGORY_REPORT_DATA = [
  { category: "Oversized T-Shirts", units: 412, gross: 823588, discounts: 49200, refunds: 15992, net: 758396 },
  { category: "Cargo Pants", units: 214, gross: 748786, discounts: 38400, refunds: 17495, net: 692891 },
  { category: "Jackets & Bombers", units: 118, gross: 648882, discounts: 29500, refunds: 10998, net: 608384 },
  { category: "Baggy Jeans", units: 132, gross: 514668, discounts: 24800, refunds: 15596, net: 474272 },
];
