import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebaseAuth, getFirestoreDb } from "@/lib/firebase/client";
import { COLLECTIONS } from "@/lib/firebase/collections";

export type UserRole =
  | "CUSTOMER"
  | "SUPER_ADMIN"
  | "MERCHANDISER"
  | "WAREHOUSE"
  | "SUPPORT"
  | "ANALYST";

export const STAFF_ROLES: UserRole[] = [
  "SUPER_ADMIN",
  "MERCHANDISER",
  "WAREHOUSE",
  "SUPPORT",
  "ANALYST",
];

export function isStaffRole(role?: UserRole | null): boolean {
  return Boolean(role && STAFF_ROLES.includes(role));
}

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
  tier: "MEMBER" | "SILVER" | "BLACK_TIER";
  clubPoints: number;
}

export function mapAuthError(err: unknown): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code)
      : "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Invalid email or password. Please try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and retry.";
    case "auth/operation-not-allowed":
      return "Email/Password sign-in is not enabled yet in Firebase Console → Authentication.";
    case "auth/network-request-failed":
      return "Network error. Check your internet connection.";
    default:
      return err instanceof Error ? err.message : "Authentication failed.";
  }
}

export async function fetchUserProfile(user: User): Promise<UserProfile> {
  const db = getFirestoreDb();
  const fallback: UserProfile = {
    uid: user.uid,
    email: user.email ?? "",
    name: user.displayName || user.email?.split("@")[0] || "Club Member",
    phone: user.phoneNumber ?? "",
    role: "CUSTOMER",
    tier: "MEMBER",
    clubPoints: 0,
  };

  if (!db) return fallback;

  const ref = doc(db, COLLECTIONS.users, user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    return fallback;
  }

  const data = snap.data();
  return {
    uid: user.uid,
    email: typeof data.email === "string" ? data.email : fallback.email,
    name: typeof data.name === "string" ? data.name : fallback.name,
    phone: typeof data.phone === "string" ? data.phone : fallback.phone,
    role: STAFF_ROLES.includes(data.role) || data.role === "CUSTOMER" ? data.role : "CUSTOMER",
    tier:
      data.tier === "BLACK_TIER" || data.tier === "SILVER" || data.tier === "MEMBER"
        ? data.tier
        : "MEMBER",
    clubPoints: typeof data.clubPoints === "number" ? data.clubPoints : 0,
  };
}

export async function signUpCustomer(params: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<UserProfile> {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error("Firebase is not configured.");

  const cred = await createUserWithEmailAndPassword(
    auth,
    params.email.trim(),
    params.password
  );
  await updateProfile(cred.user, { displayName: params.name.trim() });

  const profile: UserProfile = {
    uid: cred.user.uid,
    email: params.email.trim().toLowerCase(),
    name: params.name.trim(),
    phone: params.phone.trim(),
    role: "CUSTOMER",
    tier: "MEMBER",
    clubPoints: 250,
  };

  const db = getFirestoreDb();
  if (db) {
    await setDoc(doc(db, COLLECTIONS.users, cred.user.uid), {
      ...profile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  return profile;
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<{ user: User; profile: UserProfile }> {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error("Firebase is not configured.");

  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  let profile: UserProfile;

  try {
    profile = await fetchUserProfile(cred.user);
    const db = getFirestoreDb();
    if (db) {
      const ref = doc(db, COLLECTIONS.users, cred.user.uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          ...profile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch {
    // Firestore might not be initialized yet — fall back to Auth user fields
    profile = {
      uid: cred.user.uid,
      email: cred.user.email ?? email.trim(),
      name: cred.user.displayName || email.split("@")[0],
      phone: cred.user.phoneNumber ?? "",
      role: "CUSTOMER",
      tier: "MEMBER",
      clubPoints: 0,
    };
  }

  return { user: cred.user, profile };
}

export async function signInWithGoogle(): Promise<{ user: User; profile: UserProfile }> {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error("Firebase is not configured.");

  const provider = new GoogleAuthProvider();
  const cred = await signInWithPopup(auth, provider);
  const db = getFirestoreDb();

  let profile: UserProfile = {
    uid: cred.user.uid,
    email: cred.user.email ?? "",
    name: cred.user.displayName || cred.user.email?.split("@")[0] || "Club Member",
    phone: cred.user.phoneNumber ?? "",
    role: "CUSTOMER",
    tier: "MEMBER",
    clubPoints: 250,
  };

  if (db) {
    const ref = doc(db, COLLECTIONS.users, cred.user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      profile = await fetchUserProfile(cred.user);
    } else {
      await setDoc(ref, {
        ...profile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  return { user: cred.user, profile };
}

export async function sendResetEmail(email: string): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error("Firebase is not configured.");
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutUser(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) return;
  await signOut(auth);
}
