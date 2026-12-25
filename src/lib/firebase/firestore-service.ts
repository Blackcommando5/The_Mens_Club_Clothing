import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { getFirestoreDb } from "@/lib/firebase/client";
import { COLLECTIONS } from "@/lib/firebase/collections";
import {
  CATEGORIES,
  COUPONS,
  DEMO_ORDERS,
  JOURNAL_POSTS,
  PRODUCTS,
  type CatalogProduct,
  type CouponRule,
  type DemoOrder,
} from "@/lib/catalog-data";

export interface SavedAddress {
  id: string;
  name: string;
  line1: string;
  city: string;
  state: string;
  pin: string;
  phone: string;
  isDefault: boolean;
}

export interface CmsBannerDoc {
  slot: "ANNOUNCEMENT_BAR" | "HERO_MAIN" | "STYLE_OF_WEEK";
  headline: string;
  subtext?: string;
  ctaLabel?: string;
  ctaHref?: string;
  imageUrl?: string;
  isLive: boolean;
  bundlePriceInr?: number;
  bundleSaveInr?: number;
  bundleProductIds?: string[];
  eyebrow?: string;
}

export interface JournalPostDoc {
  id: string;
  issue: number;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  image: string;
  isPublished: boolean;
}

export interface AuditLogRecord {
  id: string;
  action: string;
  orderNumber?: string;
  staffEmail?: string;
  amountInr?: number;
  detail?: string;
  createdAtLabel: string;
}

export const DEFAULT_STYLE_OF_WEEK: CmsBannerDoc = {
  slot: "STYLE_OF_WEEK",
  eyebrow: "STYLE OF THE WEEK // LOOK 07",
  headline: "THE CONCRETE MONOLITH",
  subtext:
    "Layered tonal armor built for winter nights: Heavy Wool Overshirt over the 420GSM Box Tee, anchored by Stealth 8-Pocket Ripstop Cargos.",
  imageUrl: "/images/editorial-monolith.jpg",
  bundlePriceInr: 8499,
  bundleSaveInr: 1298,
  bundleProductIds: ["prod-003", "prod-001", "prod-002"],
  isLive: true,
};

export interface CustomerDirectoryRecord {
  uid: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  tier: "BLACK_TIER" | "SILVER" | "MEMBER";
  clubPoints: number;
  notes?: string;
  ordersCount: number;
  ltvInr: number;
  lastOrder: string;
}

export interface FirestoreReturnRecord {
  id: string;
  orderNo: string;
  userId?: string;
  customer: string;
  garment: string;
  type: "SIZE_EXCHANGE" | "RETURN_REFUND";
  detail: string;
  amountInr: number;
  status: "REQUESTED" | "APPROVED" | "PICKUP_SCHEDULED" | "COMPLETED" | "REJECTED";
}

export interface FirestoreReviewRecord {
  id: string;
  productId: string;
  productName: string;
  customer: string;
  rating: number;
  fit: "RUNS_SMALL" | "TRUE_TO_SIZE" | "RUNS_LARGE";
  body: string;
  status: "PENDING" | "APPROVED" | "HIDDEN";
}

export interface FirestoreTicketRecord {
  id: string;
  userId?: string;
  customer: string;
  orderNo: string;
  topic: string;
  priority: "HIGH" | "NORMAL";
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  sla: string;
  messages: Array<{ sender: "CUSTOMER" | "STAFF"; text: string }>;
}

// ============================================================
// ONE-CLICK FIRESTORE SEEDER (Admin / Initial Setup)
// ============================================================

export async function seedFirestoreCatalog(): Promise<{ counts: Record<string, number> }> {
  const db = getFirestoreDb();
  if (!db) throw new Error("Firebase Firestore is not configured.");

  const batch = writeBatch(db);

  for (const cat of CATEGORIES) {
    batch.set(doc(db, COLLECTIONS.categories, cat.id), {
      ...cat,
      updatedAt: serverTimestamp(),
    });
  }

  for (const prod of PRODUCTS) {
    batch.set(doc(db, COLLECTIONS.products, prod.id), {
      ...prod,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const coupon of COUPONS) {
    batch.set(doc(db, COLLECTIONS.coupons, coupon.code), {
      ...coupon,
      updatedAt: serverTimestamp(),
    });
  }

  for (const post of JOURNAL_POSTS) {
    batch.set(doc(db, COLLECTIONS.journal, `issue-${post.issue}`), {
      ...post,
      isPublished: true,
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(doc(db, COLLECTIONS.cmsBanners, "ANNOUNCEMENT_BAR"), {
    slot: "ANNOUNCEMENT_BAR",
    headline: "DROP 04: OBSIDIAN ARCHIVE LIVE NOW // FREE EXPRESS SHIPPING OVER ₹2,499 // CODE: CLUB15",
    isLive: true,
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, COLLECTIONS.cmsBanners, "HERO_MAIN"), {
    slot: "HERO_MAIN",
    headline: "OWN YOUR LOOK.",
    subtext:
      "Architectural men's clothing — 420GSM oversized tees, relaxed shirts, baggy denim, ripstop cargos & cropped bombers.",
    ctaLabel: "SHOP NOW",
    ctaHref: "/shop",
    imageUrl: "/images/hero-archive.jpg",
    isLive: true,
    updatedAt: serverTimestamp(),
  });

  for (const ord of DEMO_ORDERS) {
    batch.set(doc(db, COLLECTIONS.orders, ord.orderNumber), {
      ...ord,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  await batch.commit();

  return {
    counts: {
      categories: CATEGORIES.length,
      products: PRODUCTS.length,
      coupons: COUPONS.length,
      journal: JOURNAL_POSTS.length,
      orders: DEMO_ORDERS.length,
    },
  };
}

// ============================================================
// PRODUCTS CRUD (with graceful fallback to canonical catalog)
// ============================================================

export async function listProductsFs(includeDrafts = false): Promise<CatalogProduct[]> {
  const db = getFirestoreDb();
  if (!db) return PRODUCTS;

  try {
    const colRef = collection(db, COLLECTIONS.products);
    const snap = includeDrafts
      ? await getDocs(colRef)
      : await getDocs(query(colRef, where("status", "==", "PUBLISHED")));

    if (snap.empty) return PRODUCTS;
    return snap.docs.map((d) => ({
      ...(d.data() as CatalogProduct),
      id: d.id,
    }));
  } catch {
    return PRODUCTS;
  }
}

export async function getProductBySlugFs(slug: string): Promise<CatalogProduct | undefined> {
  const db = getFirestoreDb();
  if (!db) return PRODUCTS.find((p) => p.slug === slug);
  try {
    const snap = await getDocs(
      query(collection(db, COLLECTIONS.products), where("slug", "==", slug))
    );
    if (!snap.empty) {
      const d = snap.docs[0];
      return { ...(d.data() as CatalogProduct), id: d.id };
    }
  } catch {
    // fallback below
  }
  return PRODUCTS.find((p) => p.slug === slug);
}

export async function getProductByIdFs(id: string): Promise<CatalogProduct | undefined> {
  const db = getFirestoreDb();
  if (!db) return PRODUCTS.find((p) => p.id === id);

  try {
    const snap = await getDoc(doc(db, COLLECTIONS.products, id));
    if (snap.exists()) {
      return { ...(snap.data() as CatalogProduct), id: snap.id };
    }
  } catch {
    // fallback below
  }
  return PRODUCTS.find((p) => p.id === id);
}

export async function saveProductFs(product: CatalogProduct): Promise<void> {
  const db = getFirestoreDb();
  if (!db) throw new Error("Firebase Firestore is not configured.");

  await setDoc(
    doc(db, COLLECTIONS.products, product.id),
    {
      ...product,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function deleteProductFs(productId: string): Promise<void> {
  const db = getFirestoreDb();
  if (!db) throw new Error("Firebase Firestore is not configured.");
  await deleteDoc(doc(db, COLLECTIONS.products, productId));
}

// ============================================================
// COUPONS CRUD
// ============================================================

export async function listCouponsFs(): Promise<CouponRule[]> {
  const db = getFirestoreDb();
  if (!db) return COUPONS;
  try {
    const snap = await getDocs(collection(db, COLLECTIONS.coupons));
    if (snap.empty) return COUPONS;
    return snap.docs.map((d) => d.data() as CouponRule);
  } catch {
    return COUPONS;
  }
}

export async function saveCouponFs(coupon: CouponRule): Promise<void> {
  const db = getFirestoreDb();
  if (!db) throw new Error("Firebase Firestore is not configured.");
  const code = coupon.code.trim().toUpperCase();
  await setDoc(
    doc(db, COLLECTIONS.coupons, code),
    { ...coupon, code, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

// ============================================================
// PUBLIC CAPTURE (Newsletter, Restock Alerts, Reviews, Tickets)
// ============================================================

export async function subscribeNewsletterFs(email: string, source = "FOOTER"): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;
  const clean = email.trim().toLowerCase();
  await setDoc(
    doc(db, COLLECTIONS.newsletter, clean.replace(/[^a-z0-9@._-]/g, "_")),
    {
      email: clean,
      source,
      createdAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function createRestockAlertFs(params: {
  productSlug: string;
  variantSku: string;
  size: string;
  contact: string;
  userId?: string;
}): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;
  await addDoc(collection(db, COLLECTIONS.restockAlerts), {
    ...params,
    notified: false,
    createdAt: serverTimestamp(),
  });
}

export async function submitReviewFs(params: {
  productId: string;
  productName: string;
  customer: string;
  rating: number;
  fit: "RUNS_SMALL" | "TRUE_TO_SIZE" | "RUNS_LARGE";
  body: string;
  userId?: string;
}): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;
  await addDoc(collection(db, COLLECTIONS.reviews), {
    ...params,
    status: "PENDING",
    createdAt: serverTimestamp(),
  });
}

export async function createSupportTicketFs(params: {
  orderNo: string;
  topic: string;
  message: string;
  customer: string;
  userId?: string;
}): Promise<string> {
  const db = getFirestoreDb();
  const ticketNo = `TKT-${Math.floor(4100 + Math.random() * 899)}`;
  if (!db) return ticketNo;

  await setDoc(doc(db, COLLECTIONS.tickets, ticketNo), {
    id: ticketNo,
    userId: params.userId ?? null,
    customer: params.customer,
    orderNo: params.orderNo || "GENERAL",
    topic: params.topic,
    priority: params.topic.toLowerCase().includes("upi") ? "HIGH" : "NORMAL",
    status: "OPEN",
    sla: "24h SLA",
    messages: [{ sender: "CUSTOMER", text: params.message }],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ticketNo;
}

// ============================================================
// ORDERS, RETURNS, REVIEWS, TICKETS & CUSTOMERS (ADMIN)
// ============================================================

export async function listOrdersFs(): Promise<DemoOrder[]> {
  const db = getFirestoreDb();
  if (!db) return DEMO_ORDERS;
  try {
    const snap = await getDocs(
      query(collection(db, COLLECTIONS.orders), orderBy("orderNumber", "desc"))
    );
    if (snap.empty) return DEMO_ORDERS;
    return snap.docs.map((d) => d.data() as DemoOrder);
  } catch {
    return DEMO_ORDERS;
  }
}

export async function getOrderByNoFs(orderNumber: string): Promise<DemoOrder | undefined> {
  const db = getFirestoreDb();
  if (!db) return DEMO_ORDERS.find((o) => o.orderNumber === orderNumber);
  try {
    const snap = await getDoc(doc(db, COLLECTIONS.orders, orderNumber));
    if (snap.exists()) return snap.data() as DemoOrder;
  } catch {
    // fallback below
  }
  return DEMO_ORDERS.find((o) => o.orderNumber === orderNumber);
}

export async function createOrderFs(order: DemoOrder & { userId?: string }): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;
  await setDoc(doc(db, COLLECTIONS.orders, order.orderNumber), {
    ...order,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function listUserOrdersFs(email?: string | null): Promise<DemoOrder[]> {
  const db = getFirestoreDb();
  if (!db || !email) return [];
  try {
    const snap = await getDocs(
      query(
        collection(db, COLLECTIONS.orders),
        where("customerEmail", "==", email.trim().toLowerCase())
      )
    );
    return snap.docs.map((d) => d.data() as DemoOrder);
  } catch {
    return [];
  }
}

export async function updateOrderFulfillmentFs(
  orderNumber: string,
  patch: Partial<Pick<DemoOrder, "status" | "courier" | "awb" | "paymentStatus">> & {
    internalNotes?: string;
  }
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;
  await setDoc(
    doc(db, COLLECTIONS.orders, orderNumber),
    { ...patch, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function listUserReturnsFs(userId: string): Promise<FirestoreReturnRecord[]> {
  const db = getFirestoreDb();
  if (!db || !userId) return [];
  try {
    const snap = await getDocs(
      query(collection(db, COLLECTIONS.returns), where("userId", "==", userId))
    );
    return snap.docs.map((d) => ({ ...(d.data() as FirestoreReturnRecord), id: d.id }));
  } catch {
    return [];
  }
}

export async function listCmsBannersFs(): Promise<Record<string, CmsBannerDoc>> {
  const db = getFirestoreDb();
  if (!db) return {};
  try {
    const snap = await getDocs(collection(db, COLLECTIONS.cmsBanners));
    const map: Record<string, CmsBannerDoc> = {};
    for (const d of snap.docs) {
      map[d.id] = d.data() as CmsBannerDoc;
    }
    return map;
  } catch {
    return {};
  }
}

export async function saveCmsBannerFs(banner: CmsBannerDoc): Promise<void> {
  const db = getFirestoreDb();
  if (!db) throw new Error("Firebase Firestore is not configured.");
  await setDoc(
    doc(db, COLLECTIONS.cmsBanners, banner.slot),
    { ...banner, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function listUserAddressesFs(uid: string): Promise<SavedAddress[]> {
  const db = getFirestoreDb();
  if (!db || !uid) return [];
  try {
    const snap = await getDoc(doc(db, COLLECTIONS.users, uid));
    const data = snap.data();
    return Array.isArray(data?.addresses) ? (data.addresses as SavedAddress[]) : [];
  } catch {
    return [];
  }
}

export async function saveUserAddressesFs(
  uid: string,
  addresses: SavedAddress[]
): Promise<void> {
  const db = getFirestoreDb();
  if (!db || !uid) return;
  await setDoc(
    doc(db, COLLECTIONS.users, uid),
    { addresses, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function listCustomersFs(): Promise<CustomerDirectoryRecord[]> {
  const db = getFirestoreDb();
  if (!db) return [];
  try {
    const [usersSnap, ordersSnap] = await Promise.all([
      getDocs(collection(db, COLLECTIONS.users)),
      getDocs(collection(db, COLLECTIONS.orders)),
    ]);
    const orders = ordersSnap.docs.map((d) => d.data() as DemoOrder);
    return usersSnap.docs.map((d) => {
      const data = d.data();
      const email = String(data.email ?? "").toLowerCase();
      const userOrders = orders.filter((o) => o.customerEmail?.toLowerCase() === email);
      const ltvInr = userOrders.reduce((s, o) => s + (o.totalInr || 0), 0);
      const addresses = Array.isArray(data.addresses)
        ? (data.addresses as SavedAddress[])
        : [];
      return {
        uid: d.id,
        name: String(data.name ?? "Club Member"),
        email: String(data.email ?? ""),
        phone: String(data.phone ?? ""),
        city: addresses[0] ? `${addresses[0].city}, ${addresses[0].state}` : "India",
        tier:
          data.tier === "BLACK_TIER" || data.tier === "SILVER" ? data.tier : "MEMBER",
        clubPoints: typeof data.clubPoints === "number" ? data.clubPoints : 0,
        notes: typeof data.notes === "string" ? data.notes : "",
        ordersCount: userOrders.length,
        ltvInr,
        lastOrder: userOrders[0]?.placedDate ?? "—",
      };
    });
  } catch {
    return [];
  }
}

export async function updateCustomerNotesFs(uid: string, notes: string): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;
  await setDoc(
    doc(db, COLLECTIONS.users, uid),
    { notes, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function updateOrderStatusFs(
  orderNumber: string,
  status: DemoOrder["status"]
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;
  await updateDoc(doc(db, COLLECTIONS.orders, orderNumber), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function listReturnsFs(): Promise<FirestoreReturnRecord[]> {
  const db = getFirestoreDb();
  if (!db) return [];
  try {
    const snap = await getDocs(collection(db, COLLECTIONS.returns));
    return snap.docs.map((d) => ({ ...(d.data() as FirestoreReturnRecord), id: d.id }));
  } catch {
    return [];
  }
}

export async function createReturnRequestFs(
  payload: Omit<FirestoreReturnRecord, "id" | "status">
): Promise<string> {
  const db = getFirestoreDb();
  const id = `${payload.type === "SIZE_EXCHANGE" ? "EXC" : "RET"}-${Math.floor(400 + Math.random() * 599)}`;
  if (!db) return id;
  await setDoc(doc(db, COLLECTIONS.returns, id), {
    ...payload,
    id,
    status: "REQUESTED",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return id;
}

export async function updateReturnStatusFs(
  id: string,
  status: FirestoreReturnRecord["status"]
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;
  await updateDoc(doc(db, COLLECTIONS.returns, id), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function listReviewsFs(): Promise<FirestoreReviewRecord[]> {
  const db = getFirestoreDb();
  if (!db) return [];
  try {
    const snap = await getDocs(collection(db, COLLECTIONS.reviews));
    return snap.docs.map((d) => ({ ...(d.data() as FirestoreReviewRecord), id: d.id }));
  } catch {
    return [];
  }
}

export async function updateReviewStatusFs(
  id: string,
  status: FirestoreReviewRecord["status"]
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;
  await updateDoc(doc(db, COLLECTIONS.reviews, id), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function listTicketsFs(): Promise<FirestoreTicketRecord[]> {
  const db = getFirestoreDb();
  if (!db) return [];
  try {
    const snap = await getDocs(collection(db, COLLECTIONS.tickets));
    return snap.docs.map((d) => ({ ...(d.data() as FirestoreTicketRecord), id: d.id }));
  } catch {
    return [];
  }
}

export async function replyToTicketFs(
  id: string,
  messages: FirestoreTicketRecord["messages"]
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;
  await updateDoc(doc(db, COLLECTIONS.tickets, id), {
    status: "IN_PROGRESS",
    messages,
    updatedAt: serverTimestamp(),
  });
}

export async function adjustCustomerPointsFs(uid: string, delta: number): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;
  await updateDoc(doc(db, COLLECTIONS.users, uid), {
    clubPoints: increment(delta),
    updatedAt: serverTimestamp(),
  });
}

// ============================================================
// JOURNAL CMS CRUD & AUDIT LOGS (ADMIN)
// ============================================================

export async function listJournalPostsFs(): Promise<JournalPostDoc[]> {
  const db = getFirestoreDb();
  if (!db) {
    return JOURNAL_POSTS.map((p) => ({
      ...p,
      id: `issue-${p.issue}`,
      isPublished: true,
    }));
  }
  try {
    const snap = await getDocs(collection(db, COLLECTIONS.journal));
    if (snap.empty) {
      return JOURNAL_POSTS.map((p) => ({
        ...p,
        id: `issue-${p.issue}`,
        isPublished: true,
      }));
    }
    return snap.docs
      .map((d) => ({
        ...(d.data() as Omit<JournalPostDoc, "id">),
        id: d.id,
      }))
      .sort((a, b) => Number(b.issue || 0) - Number(a.issue || 0));
  } catch {
    return JOURNAL_POSTS.map((p) => ({
      ...p,
      id: `issue-${p.issue}`,
      isPublished: true,
    }));
  }
}

export async function saveJournalPostFs(post: JournalPostDoc): Promise<void> {
  const db = getFirestoreDb();
  if (!db) throw new Error("Firebase Firestore is not configured.");
  await setDoc(
    doc(db, COLLECTIONS.journal, post.id),
    {
      issue: Number(post.issue) || 1,
      date: post.date.trim(),
      readTime: post.readTime.trim(),
      title: post.title.trim(),
      excerpt: post.excerpt.trim(),
      image: post.image.trim() || "/images/editorial-atelier.jpg",
      isPublished: Boolean(post.isPublished),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function deleteJournalPostFs(id: string): Promise<void> {
  const db = getFirestoreDb();
  if (!db) throw new Error("Firebase Firestore is not configured.");
  await deleteDoc(doc(db, COLLECTIONS.journal, id));
}

export async function listAuditLogsFs(maxItems = 30): Promise<AuditLogRecord[]> {
  const db = getFirestoreDb();
  if (!db) return [];
  try {
    const snap = await getDocs(
      query(collection(db, COLLECTIONS.auditLogs), orderBy("createdAt", "desc"))
    );
    return snap.docs.slice(0, maxItems).map((d) => {
      const data = d.data() as Record<string, unknown>;
      const ts = data.createdAt as { toDate?: () => Date } | undefined;
      const dt = ts?.toDate ? ts.toDate() : null;
      return {
        id: d.id,
        action: String(data.action ?? "EVENT"),
        orderNumber: data.orderNumber ? String(data.orderNumber) : undefined,
        staffEmail: data.staffEmail ? String(data.staffEmail) : undefined,
        amountInr: typeof data.amountInr === "number" ? data.amountInr : undefined,
        detail: data.awb
          ? `${String(data.courier ?? "")} // ${String(data.awb)}`
          : data.razorpayPaymentId
            ? String(data.razorpayPaymentId)
            : data.variantSku
              ? `${String(data.variantSku)} (${String(data.notifiedCount ?? 0)} notified)`
              : undefined,
        createdAtLabel: dt
          ? dt.toLocaleString("en-IN", {
              day: "2-digit",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "Just now",
      };
    });
  } catch {
    return [];
  }
}
