"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import { mapAuthError, signInWithEmail, signInWithGoogle } from "@/lib/firebase/auth";
import { useAuth } from "@/components/auth/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user, refreshProfile } = useAuth();
  const [mode, setMode] = useState<"PASSWORD" | "OTP">("PASSWORD");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) router.replace("/account");
  }, [user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (mode === "OTP") {
      setError("Phone/SMS OTP requires Firebase Phone Auth setup in Console (Step 3+). Use Email / Password for now.");
      return;
    }

    setSubmitting(true);
    try {
      const { profile } = await signInWithEmail(email, password);
      await refreshProfile();
      showToast(`Welcome back, ${profile.name}`);
      router.push("/account");
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-[1440px] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md border border-[#2e2e2e] bg-[#191919] p-6 sm:p-8">
        <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-[#d6ff00]">
          <Lock className="h-3.5 w-3.5" /> MEMBER ACCESS // FIREBASE AUTH
        </div>
        <h1 className="mt-2 font-display text-4xl font-bold">SIGN IN</h1>
        <p className="mt-1 text-xs text-neutral-400">
          Track orders, book 7-day size exchanges, and access Drop 04 early.
        </p>

        <div className="mt-5 grid grid-cols-2 border border-[#2e2e2e]">
          {(["PASSWORD", "OTP"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError(null);
              }}
              className={cn(
                "py-2 font-mono text-[11px] font-bold",
                mode === m
                  ? "bg-[#d6ff00] text-[#101010]"
                  : "bg-[#101010] text-neutral-400"
              )}
            >
              {m === "PASSWORD" ? "EMAIL / PASSWORD" : "+91 OTP (SOON)"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="border border-[#ef4444]/60 bg-[#ef4444]/10 p-3 font-mono text-[11px] text-[#ef4444]">
              {error}
            </div>
          )}

          <div>
            <label className="font-mono text-[10px] text-neutral-400">
              {mode === "OTP" ? "+91 MOBILE NUMBER" : "EMAIL ADDRESS"}
            </label>
            <input
              required
              type={mode === "OTP" ? "tel" : "email"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={mode === "OTP" ? "9820144120" : "rohan@example.in"}
              className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
            />
          </div>

          {mode === "PASSWORD" && (
            <div>
              <div className="flex items-center justify-between">
                <label className="font-mono text-[10px] text-neutral-400">PASSWORD</label>
                <Link
                  href="/forgot-password"
                  className="font-mono text-[10px] text-[#d6ff00] hover:underline"
                >
                  Forgot?
                </Link>
              </div>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#d6ff00] py-3 font-mono text-xs font-bold tracking-wider text-[#101010] hover:bg-[#c5eb00] disabled:opacity-60"
          >
            {submitting
              ? "SIGNING IN..."
              : mode === "OTP"
                ? "SMS OTP COMING SOON"
                : "SIGN IN →"}
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={async () => {
              setError(null);
              setSubmitting(true);
              try {
                const { profile } = await signInWithGoogle();
                await refreshProfile();
                showToast(`Signed in as ${profile.name}`);
                router.push("/account");
              } catch (err) {
                setError(mapAuthError(err));
              } finally {
                setSubmitting(false);
              }
            }}
            className="w-full border border-[#404040] bg-[#101010] py-3 font-mono text-xs font-bold tracking-wider text-white hover:border-[#d6ff00] hover:text-[#d6ff00] disabled:opacity-60"
          >
            CONTINUE WITH GOOGLE
          </button>
        </form>

        <div className="mt-6 border-t border-[#2e2e2e] pt-4 text-center font-mono text-xs text-neutral-400">
          New to THE_MENS_CLUB?{" "}
          <Link href="/register" className="font-bold text-[#d6ff00] hover:underline">
            CREATE ACCOUNT
          </Link>
        </div>
      </div>
    </div>
  );
}
