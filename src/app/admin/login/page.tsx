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
      <div className="w-full max-w-md border border-[#2e2e2e] bg-[#191919] p-6 sm:p-8">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 bg-[#d6ff00]" />
          <span className="font-display text-2xl font-bold">THE_MENS_CLUB</span>
          <span className="bg-[#d6ff00] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#101010]">
            ADMIN
          </span>
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold">STAFF SIGN IN</h1>
        <p className="mt-1 flex items-center gap-1.5 font-mono text-[11px] text-neutral-400">
          <ShieldCheck className="h-3.5 w-3.5 text-[#d6ff00]" /> FIREBASE AUTH // RBAC PROTECTED
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          {error && (
            <div className="border border-[#ef4444]/60 bg-[#ef4444]/10 p-3 font-mono text-[11px] text-[#ef4444]">
              {error}
            </div>
          )}

          <div>
            <label className="font-mono text-[10px] text-neutral-400">WORK EMAIL</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@themensclub.in"
              className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
            />
          </div>
          <div>
            <label className="font-mono text-[10px] text-neutral-400">PASSWORD</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#d6ff00] py-3 font-mono text-xs font-bold tracking-wider text-[#101010] hover:bg-[#c5eb00] disabled:opacity-60"
          >
            {submitting ? "VERIFYING..." : "ENTER ADMIN CONSOLE →"}
          </button>
        </form>
      </div>
    </div>
  );
}
