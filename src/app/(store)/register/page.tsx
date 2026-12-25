"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { mapAuthError, signUpCustomer } from "@/lib/firebase/auth";
import { useAuth } from "@/components/auth/AuthProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { refreshProfile } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signUpCustomer({ name, email, phone, password });
      await refreshProfile();
      showToast("Account created! +250 Club Points unlocked");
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
        <p className="font-mono text-[11px] font-bold text-black">
          JOIN THE CLUB // +250 WELCOME POINTS
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold">CREATE ACCOUNT</h1>
        <p className="mt-1 text-xs text-neutral-500">
          24-hour early access to Drop 04 restocks &amp; effortless size exchanges.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="border border-black/60 bg-[#f5f5f5] p-3 font-mono text-[11px] text-black">
              {error}
            </div>
          )}

          <div>
            <label className="font-mono text-[10px] text-neutral-500">FULL NAME *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3.5 py-2.5 text-sm focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label className="font-mono text-[10px] text-neutral-500">MOBILE (+91) *</label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9820144120"
              className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3.5 py-2.5 font-mono text-sm focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label className="font-mono text-[10px] text-neutral-500">EMAIL *</label>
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
            <label className="font-mono text-[10px] text-neutral-500">PASSWORD *</label>
            <input
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="mt-1.5 w-full border border-[#bdbdbd] bg-white px-3.5 py-2.5 font-mono text-sm focus:border-black focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-black py-3 font-mono text-xs font-bold tracking-wider text-white hover:bg-neutral-800 disabled:opacity-60"
          >
            {submitting ? "CREATING ACCOUNT..." : "CREATE ACCOUNT & JOIN →"}
          </button>
        </form>

        <div className="mt-6 border-t border-[#e5e5e5] pt-4 text-center font-mono text-xs text-neutral-500">
          Already a member?{" "}
          <Link href="/login" className="font-bold text-black hover:underline">
            SIGN IN
          </Link>
        </div>
      </div>
    </div>
  );
}
