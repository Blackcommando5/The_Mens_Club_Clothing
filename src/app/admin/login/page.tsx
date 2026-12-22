"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

export default function AdminLoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [role, setRole] = useState("SUPER_ADMIN");

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    showToast(`Signed in to Admin (${role})`);
    router.push("/admin");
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
          <ShieldCheck className="h-3.5 w-3.5 text-[#d6ff00]" /> ROLE-PROTECTED CONSOLE
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="font-mono text-[10px] text-neutral-400">WORK EMAIL</label>
            <input
              required
              type="email"
              defaultValue="admin@themensclub.in"
              className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
            />
          </div>
          <div>
            <label className="font-mono text-[10px] text-neutral-400">PASSWORD</label>
            <input
              required
              type="password"
              defaultValue="Admin@2026!"
              className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
            />
          </div>
          <div>
            <label className="font-mono text-[10px] text-neutral-400">
              DEMO ROLE PREVIEW
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2.5 font-mono text-xs"
            >
              <option value="SUPER_ADMIN">SUPER_ADMIN (Full Access)</option>
              <option value="MERCHANDISER">MERCHANDISER (Catalog &amp; CMS)</option>
              <option value="WAREHOUSE">WAREHOUSE (Fulfillment &amp; Stock)</option>
              <option value="SUPPORT">SUPPORT (Tickets &amp; Exchanges)</option>
              <option value="ANALYST">ANALYST (Read-Only Reports)</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full bg-[#d6ff00] py-3 font-mono text-xs font-bold tracking-wider text-[#101010] hover:bg-[#c5eb00]"
          >
            ENTER ADMIN CONSOLE →
          </button>
        </form>
      </div>
    </div>
  );
}
