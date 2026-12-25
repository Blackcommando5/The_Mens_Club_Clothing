import {
  CATEGORIES,
  COUPONS,
  JOURNAL_POSTS,
  PRODUCTS,
  type CatalogCategory,
  type CatalogProduct,
  type CouponRule,
} from "@/lib/catalog-data";

export interface JournalPostItem {
  issue: number | string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  image: string;
}
import { COLLECTIONS } from "@/lib/firebase/collections";
import { getAdminDb } from "@/lib/server/firebase-admin";

export async function listPublishedProductsServer(): Promise<CatalogProduct[]> {
  const db = await getAdminDb();
  if (!db) return PRODUCTS;

  try {
    const snap = await db
      .collection(COLLECTIONS.products)
      .where("status", "==", "PUBLISHED")
      .get();
    if (snap.empty) return PRODUCTS;
    return snap.docs.map((d) => ({
      ...(d.data() as CatalogProduct),
      id: d.id,
    }));
  } catch {
    return PRODUCTS;
  }
}

export async function getPublishedProductBySlugServer(
  slug: string
): Promise<CatalogProduct | undefined> {
  const db = await getAdminDb();
  if (db) {
    try {
      const snap = await db
        .collection(COLLECTIONS.products)
        .where("slug", "==", slug)
        .limit(1)
        .get();
      if (!snap.empty) {
        const d = snap.docs[0];
        const data = d.data() as CatalogProduct;
        if (data.status === "PUBLISHED") {
          return { ...data, id: d.id };
        }
      }
    } catch {
      // fall through to static catalog
    }
  }
  return PRODUCTS.find((p) => p.slug === slug);
}

export async function listCategoriesServer(): Promise<CatalogCategory[]> {
  const db = await getAdminDb();
  if (!db) return CATEGORIES;

  try {
    const snap = await db.collection(COLLECTIONS.categories).get();
    if (snap.empty) return CATEGORIES;
    return snap.docs.map((d) => ({
      ...(d.data() as CatalogCategory),
      id: d.id,
    }));
  } catch {
    return CATEGORIES;
  }
}

export async function getActiveCouponServer(
  rawCode: string
): Promise<CouponRule | undefined> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return undefined;

  const db = await getAdminDb();
  if (db) {
    try {
      const snap = await db.collection(COLLECTIONS.coupons).doc(code).get();
      if (snap.exists) {
        const rule = snap.data() as CouponRule;
        return rule.isActive ? { ...rule, code: snap.id } : undefined;
      }
    } catch {
      // fall through to static coupons
    }
  }
  return COUPONS.find((c) => c.code === code && c.isActive);
}

export async function listJournalPostsServer(): Promise<JournalPostItem[]> {
  const db = await getAdminDb();
  if (!db) return JOURNAL_POSTS;

  try {
    const snap = await db
      .collection(COLLECTIONS.journal)
      .where("isPublished", "==", true)
      .get();
    if (snap.empty) return JOURNAL_POSTS;
    return snap.docs.map((d) => d.data() as JournalPostItem);
  } catch {
    return JOURNAL_POSTS;
  }
}
