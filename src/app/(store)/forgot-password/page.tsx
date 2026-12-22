"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { mapAuthError, sendResetEmail } from "@/lib/firebase/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await sendResetEmail(email);
      setSent(true);
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[1440px] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md border border-[#2e2e2e] bg-[#191919] p-6 sm:p-8">
        <p className="font-mono text-[11px] font-bold text-[#d6ff00]">
          ACCOUNT RECOVERY // FIREBASE AUTH
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold">RESET PASSWORD</h1>

        {sent ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-2 border border-[#d6ff00]/60 bg-[#101010] p-4 font-mono text-xs text-[#d6ff00]">
              <Check className="h-4 w-4 shrink-0" />
              Reset link sent to {email}. Check your inbox &amp; spam folder.
            </div>
            <Link
              href="/login"
              className="block w-full bg-[#d6ff00] py-3 text-center font-mono text-xs font-bold text-[#101010]"
            >
              BACK TO SIGN IN
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <div className="border border-[#ef4444]/60 bg-[#ef4444]/10 p-3 font-mono text-[11px] text-[#ef4444]">
                {error}
              </div>
            )}
            <p className="text-xs text-neutral-400">
              Enter your registered email to receive a Firebase password reset link.
            </p>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.in"
              className="w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#d6ff00] py-3 font-mono text-xs font-bold text-[#101010] disabled:opacity-60"
            >
              {submitting ? "SENDING..." : "SEND RESET LINK →"}
            </button>
            <Link
              href="/login"
              className="block text-center font-mono text-xs text-neutral-400 hover:text-white"
            >
              ← Back to Sign In
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}
