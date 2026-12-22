"use client";

import { useState } from "react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth/AuthProvider";
import { createSupportTicketFs } from "@/lib/firebase/firestore-service";

const FAQS = [
  {
    q: "How long does express dispatch take across India?",
    a: "Orders placed before 2:00 PM IST ship same day from our Mumbai or Bengaluru hubs. Metro delivery arrives in 2–3 business days; rest of India in 4–6 days.",
  },
  {
    q: "How do size exchanges work for shirts, tees & pants?",
    a: "Request an exchange within 7 days of delivery. We lock your replacement size immediately and schedule a free reverse pickup at your PIN code.",
  },
  {
    q: "My UPI or card payment was debited but order shows pending?",
    a: "Razorpay reconciles failed webhooks within 15 minutes. If not confirmed, the amount auto-refunds to your source account in 3–5 business days.",
  },
  {
    q: "Are prices GST inclusive?",
    a: "Yes. Every men's garment shows its final MRP inclusive of 5% (≤ ₹1,000) or 12% (> ₹1,000) Indian Apparel GST.",
  },
];

export default function SupportPage() {
  const { user, profile } = useAuth();
  const [tab, setTab] = useState<"FAQ" | "TICKET">("FAQ");
  const [openIdx, setOpenIdx] = useState<number>(0);
  const [submitted, setSubmitted] = useState(false);
  const [ticketNo, setTicketNo] = useState("TKT-4082");
  const [orderNo, setOrderNo] = useState("");
  const [topic, setTopic] = useState("Size Exchange Request");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2e2e2e] pb-6">
        <div>
          <p className="font-mono text-[11px] font-bold tracking-widest text-[#d6ff00]">
            CLIENT CONCIERGE // 24H RESPONSE SLA
          </p>
          <h1 className="mt-1 font-display text-4xl font-bold sm:text-5xl">
            SUPPORT &amp; HELP CENTER
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("FAQ")}
            className={cn(
              "border px-4 py-2 font-mono text-xs font-bold",
              tab === "FAQ"
                ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
                : "border-[#2e2e2e] bg-[#191919] text-neutral-300"
            )}
          >
            FAQ &amp; TOPICS
          </button>
          <button
            type="button"
            onClick={() => setTab("TICKET")}
            className={cn(
              "border px-4 py-2 font-mono text-xs font-bold",
              tab === "TICKET"
                ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
                : "border-[#2e2e2e] bg-[#191919] text-neutral-300"
            )}
          >
            CREATE TICKET
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="space-y-4 lg:col-span-4">
          <div className="border border-[#2e2e2e] bg-[#191919] p-5">
            <p className="font-mono text-[11px] font-bold text-[#d6ff00]">
              QUICK RESOLUTION
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold">COMMON TOPICS</h2>
            <div className="mt-4 space-y-2">
              {[
                "Order & Shipment Tracking",
                "UPI / Razorpay Failures",
                "Size Exchange & Returns",
                "Order Cancellation Window",
              ].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setTab("TICKET")}
                  className="flex w-full items-center justify-between border border-[#2e2e2e] bg-[#101010] px-3.5 py-3 text-left text-xs font-semibold transition hover:border-[#d6ff00]"
                >
                  <span>{topic}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#d6ff00]" />
                </button>
              ))}
            </div>
          </div>

          <div className="border border-[#2e2e2e] bg-[#191919] p-5 font-mono text-xs">
            <p className="text-neutral-400">DIRECT CONCIERGE</p>
            <p className="mt-1.5 font-bold text-white">concierge@themensclub.in</p>
            <p className="mt-1 text-neutral-500">MON–SAT // 09:00–21:00 IST</p>
          </div>
        </aside>

        <div className="lg:col-span-8">
          {tab === "FAQ" ? (
            <div className="space-y-3">
              <h2 className="mb-4 font-display text-3xl font-bold">
                FREQUENTLY ASKED QUESTIONS
              </h2>
              {FAQS.map((f, i) => (
                <div key={f.q} className="border border-[#2e2e2e] bg-[#191919]">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(openIdx === i ? -1 : i)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-white"
                  >
                    <span>{f.q}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-[#d6ff00] transition",
                        openIdx === i && "rotate-180"
                      )}
                    />
                  </button>
                  {openIdx === i && (
                    <div className="border-t border-[#2e2e2e] px-5 py-4 text-sm leading-relaxed text-neutral-300">
                      {f.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : submitted ? (
            <div className="border border-[#d6ff00]/60 bg-[#191919] p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center bg-[#d6ff00] text-[#101010]">
                <Check className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-3xl font-bold">
                TICKET CREATED // #{ticketNo}
              </h2>
              <p className="mt-2 text-sm text-neutral-300">
                Our support concierge will reply within 24 hours (IST).
              </p>
            </div>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSaving(true);
                try {
                  const id = await createSupportTicketFs({
                    orderNo,
                    topic,
                    message,
                    customer: profile?.name || "Storefront Guest",
                    userId: user?.uid,
                  });
                  setTicketNo(id);
                } finally {
                  setSaving(false);
                  setSubmitted(true);
                }
              }}
              className="space-y-4 border border-[#2e2e2e] bg-[#191919] p-6"
            >
              <h2 className="font-display text-3xl font-bold">CREATE SUPPORT TICKET</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-mono text-[11px] text-neutral-400">ORDER NUMBER</label>
                  <input
                    value={orderNo}
                    onChange={(e) => setOrderNo(e.target.value)}
                    placeholder="TMC-9048"
                    className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2.5 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-mono text-[11px] text-neutral-400">TOPIC</label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2.5 text-sm focus:border-[#d6ff00] focus:outline-none"
                  >
                    <option>Size Exchange Request</option>
                    <option>Order &amp; Tracking</option>
                    <option>UPI / Payment Issue</option>
                    <option>Damaged / Wrong Item</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-mono text-[11px] text-neutral-400">MESSAGE *</label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your request (include preferred size if exchanging)..."
                  className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3 py-2.5 text-sm focus:border-[#d6ff00] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="bg-[#d6ff00] px-7 py-3 font-mono text-xs font-bold text-[#101010] disabled:opacity-60"
              >
                {saving ? "SUBMITTING..." : "SUBMIT TICKET"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
