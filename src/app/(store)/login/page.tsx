"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ConfirmationResult } from "firebase/auth";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import {
  confirmPhoneOtp,
  mapAuthError,
  sendPhoneOtp,
  signInWithEmail,
  signInWithGoogle,
} from "@/lib/firebase/auth";
import { useAuth } from "@/components/auth/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user, refreshProfile } = useAuth();
  const [mode, setMode] = useState<"PASSWORD" | "OTP">("PASSWORD");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpConfirmation, setOtpConfirmation] = useState<ConfirmationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) router.replace("/account");
  }, [user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === "OTP") {
        if (!otpConfirmation) {
          const confirmation = await sendPhoneOtp(phone, "recaptcha-container");
          setOtpConfirmation(confirmation);
          showToast("6-digit OTP sent via SMS ✓");
        } else {
          const { profile } = await confirmPhoneOtp(otpConfirmation, otpCode);
          await refreshProfile();
          showToast(`Welcome back, ${profile.name}`);
          router.push("/account");
        }
        return;
      }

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
      <div className="w-full max-w-md border border-[#e5e5e5] bg-[#f5f5f5] p-6 sm:p-8">
        <div className="mb-4 flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo.png"
            alt="The Men's Club — Only For Men"
            className="h-24 w-auto object-contain"
          />
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-black">
          <Lock className="h-3.5 w-3.5" /> MEMBER ACCESS // FIREBASE AUTH
        </div>
        <h1 className="mt-2 font-display text-4xl font-bold">SIGN IN</h1>
        <p className="mt-1 text-xs text-neutral-500">
          Track orders, book 7-day size exchanges, and access Drop 04 early.
        </p>

        <div className="mt-5 grid grid-cols-2 border border-[#e5e5e5]">
          {(["PASSWORD", "OTP"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError(null);
                setOtpConfirmation(null);
                setOtpCode("");
              }}
              className={cn(
                "py-2 font-mono text-[11px] font-bold",
                mode === m ? "bg-black text-white" : "bg-white text-neutral-500"
              )}
            >
              {m === "PASSWORD" ? "EMAIL / PASSWORD" : "+91 PHONE OTP"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="border border-black/60 bg-white p-3 font-mono text-[11px] text-black">
              {error}
            </div>
          )}

          {mode === "PASSWORD" ? (
            <>
              <div>
                <label className="font-mono text-[10px] text-neutral-500">
                  EMAIL ADDRESS
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3.5 py-2.5 font-mono text-sm focus:border-black focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="font-mono text-[10px] text-neutral-500">
                    PASSWORD
                  </label>
                  <Link
                    href="/forgot-password"
                    className="font-mono text-[10px] text-black hover:underline"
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
                  className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3.5 py-2.5 font-mono text-sm focus:border-black focus:outline-none"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="font-mono text-[10px] text-neutral-500">
                  +91 MOBILE NUMBER
                </label>
                <div className="mt-1.5 flex">
                  <span className="flex items-center border border-r-0 border-[#bdbdbd] bg-[#efefef] px-3 font-mono text-sm font-bold text-black">
                    +91
                  </span>
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    disabled={Boolean(otpConfirmation)}
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="9820144120"
                    className="w-full border border-[#bdbdbd] bg-white px-3.5 py-2.5 font-mono text-sm focus:border-black focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>

              {otpConfirmation && (
                <div>
                  <div className="flex items-center justify-between">
                    <label className="font-mono text-[10px] text-neutral-500">
                      6-DIGIT SMS OTP
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpConfirmation(null);
                        setOtpCode("");
                      }}
                      className="font-mono text-[10px] text-black hover:underline"
                    >
                      Change number
                    </button>
                  </div>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) =>
                      setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="123456"
                    className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3.5 py-2.5 font-mono text-center text-lg tracking-[0.4em] focus:border-black focus:outline-none"
                  />
                </div>
              )}
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-black py-3 font-mono text-xs font-bold tracking-wider text-white hover:bg-neutral-800 disabled:opacity-60"
          >
            {submitting
              ? mode === "OTP"
                ? otpConfirmation
                  ? "VERIFYING OTP..."
                  : "SENDING OTP..."
                : "SIGNING IN..."
              : mode === "OTP"
                ? otpConfirmation
                  ? "VERIFY & SIGN IN →"
                  : "SEND OTP →"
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
            className="w-full border border-[#bdbdbd] bg-white py-3 font-mono text-xs font-bold tracking-wider text-black hover:border-black hover:text-black disabled:opacity-60"
          >
            CONTINUE WITH GOOGLE
          </button>
        </form>

        <div id="recaptcha-container" />

        <div className="mt-6 border-t border-[#e5e5e5] pt-4 text-center font-mono text-xs text-neutral-500">
          New to THE_MENS_CLUB?{" "}
          <Link href="/register" className="font-bold text-black hover:underline">
            CREATE ACCOUNT
          </Link>
        </div>
      </div>
    </div>
  );
}
