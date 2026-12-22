"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [mode, setMode] = useState<"PASSWORD" | "OTP">("PASSWORD");
  const [otpSent, setOtpSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "OTP" && !otpSent) {
      setOtpSent(true);
      showToast("OTP sent to your email / +91 mobile (demo)");
      return;
    }
    showToast("Signed in as Rohan Mehta");
    router.push("/account");
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-[1440px] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md border border-[#2e2e2e] bg-[#191919] p-6 sm:p-8">
        <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-[#d6ff00]">
          <Lock className="h-3.5 w-3.5" /> MEMBER ACCESS // INDIA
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
                setOtpSent(false);
              }}
              className={cn(
                "py-2 font-mono text-[11px] font-bold",
                mode === m
                  ? "bg-[#d6ff00] text-[#101010]"
                  : "bg-[#101010] text-neutral-400"
              )}
            >
              {m === "PASSWORD" ? "EMAIL / PASSWORD" : "EMAIL / +91 OTP"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="font-mono text-[10px] text-neutral-400">
              {mode === "OTP" ? "EMAIL OR +91 MOBILE" : "EMAIL ADDRESS"}
            </label>
            <input
              required
              placeholder={mode === "OTP" ? "rohan@example.in or 9820144120" : "rohan@example.in"}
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
                placeholder="••••••••"
                className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
              />
            </div>
          )}

          {mode === "OTP" && otpSent && (
            <div>
              <label className="font-mono text-[10px] text-[#d6ff00]">
                ENTER 6-DIGIT OTP (DEMO: 123456)
              </label>
              <input
                required
                maxLength={6}
                placeholder="123456"
                className="mt-1.5 w-full border border-[#d6ff00] bg-[#101010] px-3.5 py-2.5 font-mono text-sm tracking-[0.3em] focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-[#d6ff00] py-3 font-mono text-xs font-bold tracking-wider text-[#101010] hover:bg-[#c5eb00]"
          >
            {mode === "OTP" && !otpSent ? "SEND OTP →" : "SIGN IN →"}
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
