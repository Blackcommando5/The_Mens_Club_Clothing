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
      <div className="w-full max-w-md border border-[#e5e5e5] bg-[#f5f5f5] p-6 sm:p-8">
        <p className="font-mono text-[11px] font-bold text-black">
          ACCOUNT RECOVERY // FIREBASE AUTH
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold">RESET PASSWORD</h1>

        {sent ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-2 border border-black/60 bg-white p-4 font-mono text-xs text-black">
              <Check className="h-4 w-4 shrink-0" />
              Reset link sent to {email}. Check your inbox &amp; spam folder.
            </div>
            <Link
              href="/login"
              className="block w-full bg-black py-3 text-center font-mono text-xs font-bold text-white"
            >
              BACK TO SIGN IN
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <div className="border border-black/60 bg-[#f5f5f5] p-3 font-mono text-[11px] text-black">
                {error}
              </div>
            )}
            <p className="text-xs text-neutral-500">
              Enter your registered email to receive a Firebase password reset link.
            </p>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.in"
              className="w-full border border-[#bdbdbd] bg-white px-3.5 py-2.5 font-mono text-sm focus:border-black focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-black py-3 font-mono text-xs font-bold text-white disabled:opacity-60"
            >
              {submitting ? "SENDING..." : "SEND RESET LINK →"}
            </button>
            <Link
              href="/login"
              className="block text-center font-mono text-xs text-neutral-500 hover:text-black"
            >
              ← Back to Sign In
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}
