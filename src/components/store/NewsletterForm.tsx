"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { subscribeNewsletterFs } from "@/lib/firebase/firestore-service";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSaving(true);
    try {
      await subscribeNewsletterFs(email, "HOMEPAGE_FOOTER");
    } catch {
      // keep UX smooth even if Firestore rules block or DB is initializing
    } finally {
      setSaving(false);
      setJoined(true);
      setEmail("");
    }
  }

  if (joined) {
    return (
      <div className="flex items-center gap-2 border border-[#d6ff00]/50 bg-[#101010] px-4 py-3.5 font-mono text-xs font-bold text-[#d6ff00]">
        <Check className="h-4 w-4" /> YOU&apos;RE IN // CODE: CLUB15 UNLOCKED
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@domain.in"
        className="flex-1 border border-[#404040] bg-[#101010] px-4 py-3 font-mono text-sm text-white placeholder:text-neutral-500 focus:border-[#d6ff00] focus:outline-none"
      />
      <button
        type="submit"
        disabled={saving}
        className="bg-[#d6ff00] px-7 py-3 font-mono text-xs font-bold tracking-wider text-[#101010] transition hover:bg-[#c5eb00] disabled:opacity-60"
      >
        {saving ? "JOINING..." : "JOIN"}
      </button>
    </form>
  );
}
