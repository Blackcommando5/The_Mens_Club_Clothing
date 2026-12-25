"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";

export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, isStaff, loading, logout } = useAuth();

  const isLoginRoute = pathname === "/admin/login";

  useEffect(() => {
    if (loading || isLoginRoute) return;
    if (!user) {
      router.replace("/admin/login");
    }
  }, [loading, isLoginRoute, user, router]);

  if (isLoginRoute) return <>{children}</>;

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="font-mono text-xs tracking-widest text-black">
          VERIFYING STAFF SESSION...
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (!isStaff) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <ShieldAlert className="h-12 w-12 text-black" />
        <p className="mt-4 font-mono text-xs font-bold tracking-widest text-black">
          ERROR 403 // ACCESS DENIED
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold">
          STAFF ROLE REQUIRED
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-700">
          Signed in as <span className="font-mono text-black">{profile?.email}</span>{" "}
          (role: <span className="font-mono text-black">{profile?.role ?? "CUSTOMER"}</span>).
          To grant Admin access, open Firebase Console → Firestore →{" "}
          <span className="font-mono text-black">users/{user.uid}</span> and set{" "}
          <span className="font-mono text-black">role: &quot;SUPER_ADMIN&quot;</span>.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.replace("/admin/login");
            }}
            className="bg-black px-5 py-2.5 font-mono text-xs font-bold text-white"
          >
            SIGN OUT &amp; SWITCH
          </button>
          <Link
            href="/"
            className="border border-[#bdbdbd] bg-[#f5f5f5] px-5 py-2.5 font-mono text-xs font-bold text-black"
          >
            BACK TO STORE
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
