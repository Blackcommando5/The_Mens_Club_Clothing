import {
  CATEGORIES,
  type CatalogCategory,
  type CatalogProduct,
  type CouponRule,
} from "@/lib/catalog-data";
import { COLLECTIONS } from "@/lib/firebase/collections";
import { getAdminDb } from "@/lib/server/firebase-admin";

export interface JournalPostItem {
  issue: number | string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  image: string;
}

export async function listPublishedProductsServer(): Promise<CatalogProduct[]> {
  const db = await getAdminDb();
  if (!db) return [];

  try {
    const snap = await db
      .collection(COLLECTIONS.products)
      .where("status", "==", "PUBLISHED")
      .get();
    return snap.docs.map((d) => ({
      ...(d.data() as CatalogProduct),
      id: d.id,
    }));
  } catch {
    return [];
  }
}

export async function getPublishedProductBySlugServer(
  slug: string
): Promise<CatalogProduct | undefined> {
  const db = await getAdminDb();
  if (!db) return undefined;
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
    return undefined;
  }
  return undefined;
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
  if (!db) return undefined;
  try {
    const snap = await db.collection(COLLECTIONS.coupons).doc(code).get();
    if (snap.exists) {
      const rule = snap.data() as CouponRule;
      return rule.isActive ? { ...rule, code: snap.id } : undefined;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export async function listJournalPostsServer(): Promise<JournalPostItem[]> {
  const db = await getAdminDb();
  if (!db) return [];

  try {
    const snap = await db
      .collection(COLLECTIONS.journal)
      .where("isPublished", "==", true)
      .get();
    return snap.docs
      .map((d) => d.data() as JournalPostItem)
      .sort((a, b) => Number(b.issue || 0) - Number(a.issue || 0));
  } catch {
    return [];
  }
}
