import type { App } from "firebase-admin/app";
import type { DecodedIdToken } from "firebase-admin/auth";
import type { Firestore } from "firebase-admin/firestore";
import { COLLECTIONS } from "@/lib/firebase/collections";

type StaffRole =
  | "SUPER_ADMIN"
  | "MERCHANDISER"
  | "WAREHOUSE"
  | "SUPPORT"
  | "ANALYST";

const STAFF_ROLES: StaffRole[] = [
  "SUPER_ADMIN",
  "MERCHANDISER",
  "WAREHOUSE",
  "SUPPORT",
  "ANALYST",
];

let cachedApp: App | null = null;
let cachedDb: Firestore | null = null;

function hasServiceAccountEnv(): boolean {
  return Boolean(
    process.env.FIREBASE_ADMIN_PROJECT_ID &&
      process.env.FIREBASE_ADMIN_CLIENT_EMAIL &&
      process.env.FIREBASE_ADMIN_PRIVATE_KEY
  );
}

export function isAdminConfigured(): boolean {
  return hasServiceAccountEnv() || process.env.FIREBASE_USE_ADC === "true";
}

export async function getAdminApp(): Promise<App | null> {
  if (!isAdminConfigured()) return null;
  if (cachedApp) return cachedApp;

  const { cert, getApps, initializeApp } = await import("firebase-admin/app");
  const existing = getApps();
  if (existing.length > 0) {
    cachedApp = existing[0];
    return cachedApp;
  }

  if (hasServiceAccountEnv()) {
    const privateKey = (process.env.FIREBASE_ADMIN_PRIVATE_KEY ?? "").replace(/\\n/g, "\n");
    cachedApp = initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
        clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
        privateKey,
      }),
    });
    return cachedApp;
  }

  cachedApp = initializeApp({
    projectId:
      process.env.FIREBASE_ADMIN_PROJECT_ID ||
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  });
  return cachedApp;
}

export async function getAdminDb(): Promise<Firestore | null> {
  if (!isAdminConfigured()) return null;
  if (cachedDb) return cachedDb;
  const app = await getAdminApp();
  if (!app) return null;
  const { getFirestore } = await import("firebase-admin/firestore");
  cachedDb = getFirestore(app);
  return cachedDb;
}

export async function getAdminFieldValue() {
  const { FieldValue } = await import("firebase-admin/firestore");
  return FieldValue;
}

export async function verifyBearerToken(req: Request): Promise<DecodedIdToken | null> {
  if (!isAdminConfigured()) return null;
  const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) return null;

  const app = await getAdminApp();
  if (!app) return null;

  try {
    const { getAuth } = await import("firebase-admin/auth");
    return await getAuth(app).verifyIdToken(token);
  } catch {
    return null;
  }
}

export async function requireStaffRequest(
  req: Request
): Promise<
  | { ok: true; uid: string; email: string; role: StaffRole }
  | { ok: false; status: number; error: string }
> {
  const db = await getAdminDb();
  if (!db) {
    return {
      ok: false,
      status: 503,
      error: "Firebase Admin SDK is not configured on the server.",
    };
  }

  const decoded = await verifyBearerToken(req);
  if (!decoded) {
    return { ok: false, status: 401, error: "Authentication token required." };
  }

  const snap = await db.collection(COLLECTIONS.users).doc(decoded.uid).get();
  const role = snap.data()?.role as StaffRole | undefined;
  if (!role || !STAFF_ROLES.includes(role)) {
    return { ok: false, status: 403, error: "Staff role required for this action." };
  }

  return {
    ok: true,
    uid: decoded.uid,
    email: decoded.email ?? String(snap.data()?.email ?? ""),
    role,
  };
}
