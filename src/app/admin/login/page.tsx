"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import {
  isStaffRole,
  mapAuthError,
  signInWithEmail,
  signOutUser,
} from "@/lib/firebase/auth";
import { useAuth } from "@/components/auth/AuthProvider";

export default function AdminLoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user, isStaff, loading, refreshProfile } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user && isStaff) {
      router.replace("/admin");
    }
  }, [loading, user, isStaff, router]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { user: signedInUser, profile } = await signInWithEmail(email, password);
      if (!isStaffRole(profile.role)) {
        await signOutUser();
        setError(
          `Access denied: role "${profile.role}" cannot enter Admin. In Firestore → users/${signedInUser.uid}, set role: "SUPER_ADMIN".`
        );
        return;
      }
      await refreshProfile();
      showToast(`Signed in as ${profile.name} (${profile.role})`);
      router.replace("/admin");
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-[82vh] items-center justify-center px-4">
      <div className="w-full max-w-md border border-[#e5e5e5] bg-[#f5f5f5] p-6 sm:p-8">
        <div className="mb-4 flex flex-col items-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo.png"
            alt="The Men's Club — Only For Men"
            className="h-24 w-auto object-contain"
          />
          <span className="mt-2 bg-black px-2 py-0.5 font-mono text-[9px] font-bold tracking-widest text-white">
            ADMIN PORTAL
          </span>
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold">STAFF SIGN IN</h1>
        <p className="mt-1 flex items-center gap-1.5 font-mono text-[11px] text-neutral-500">
          <ShieldCheck className="h-3.5 w-3.5 text-black" /> FIREBASE AUTH // RBAC PROTECTED
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          {error && (
            <div className="border border-black/60 bg-[#f5f5f5] p-3 font-mono text-[11px] text-black">
              {error}
            </div>
          )}

          <div>
            <label className="font-mono text-[10px] text-neutral-500">WORK EMAIL</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@themensclub.in"
              className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3.5 py-2.5 font-mono text-sm focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label className="font-mono text-[10px] text-neutral-500">PASSWORD</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3.5 py-2.5 font-mono text-sm focus:border-black focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-black py-3 font-mono text-xs font-bold tracking-wider text-white hover:bg-neutral-800 disabled:opacity-60"
          >
            {submitting ? "VERIFYING..." : "ENTER ADMIN CONSOLE →"}
          </button>
        </form>
      </div>
    </div>
  );
}
