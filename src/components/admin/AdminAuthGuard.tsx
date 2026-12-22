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
        <div className="font-mono text-xs tracking-widest text-[#d6ff00]">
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
        <ShieldAlert className="h-12 w-12 text-[#ef4444]" />
        <p className="mt-4 font-mono text-xs font-bold tracking-widest text-[#ef4444]">
          ERROR 403 // ACCESS DENIED
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold">
          STAFF ROLE REQUIRED
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-300">
          Signed in as <span className="font-mono text-white">{profile?.email}</span>{" "}
          (role: <span className="font-mono text-amber-400">{profile?.role ?? "CUSTOMER"}</span>).
          To grant Admin access, open Firebase Console → Firestore →{" "}
          <span className="font-mono text-[#d6ff00]">users/{user.uid}</span> and set{" "}
          <span className="font-mono text-[#d6ff00]">role: &quot;SUPER_ADMIN&quot;</span>.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.replace("/admin/login");
            }}
            className="bg-[#d6ff00] px-5 py-2.5 font-mono text-xs font-bold text-[#101010]"
          >
            SIGN OUT &amp; SWITCH
          </button>
          <Link
            href="/"
            className="border border-[#404040] bg-[#191919] px-5 py-2.5 font-mono text-xs font-bold text-white"
          >
            BACK TO STORE
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
