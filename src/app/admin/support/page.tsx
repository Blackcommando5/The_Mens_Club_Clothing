"use client";

import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import {
  listTicketsFs,
  replyToTicketFs,
  type FirestoreTicketRecord,
} from "@/lib/firebase/firestore-service";

const INITIAL_TICKETS: FirestoreTicketRecord[] = [
  {
    id: "TKT-4082",
    customer: "Rohan Mehta",
    orderNo: "TMC-9048",
    topic: "Delivery ETA",
    priority: "HIGH",
    status: "OPEN",
    sla: "3h left",
    messages: [
      { sender: "CUSTOMER", text: "Hi, can my Delhivery parcel arrive before Friday evening in Bandra?" },
    ],
  },
  {
    id: "TKT-4079",
    customer: "Arjun Nair",
    orderNo: "TMC-9047",
    topic: "Size Advice",
    priority: "NORMAL",
    status: "IN_PROGRESS",
    sla: "14h left",
    messages: [
      { sender: "CUSTOMER", text: "I'm 5'10\" and 74kg. Should I take M or L in the Apex Cropped Bomber?" },
      { sender: "STAFF", text: "Hey Arjun! Size M gives a sharp cropped fit. Go L only if layering over heavy hoodies." },
    ],
  },
];

export default function AdminSupportInboxPage() {
  const { showToast } = useToast();
  const [tickets, setTickets] = useState<FirestoreTicketRecord[]>(INITIAL_TICKETS);
  const [activeId, setActiveId] = useState(INITIAL_TICKETS[0].id);
  const [reply, setReply] = useState("");

  const active = tickets.find((t) => t.id === activeId) ?? tickets[0];

  useEffect(() => {
    let mounted = true;
    void listTicketsFs().then((rows) => {
      if (mounted && rows.length > 0) {
        setTickets(rows);
        setActiveId(rows[0].id);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  async function sendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!reply.trim()) return;
    const nextMessages = [
      ...active.messages,
      { sender: "STAFF" as const, text: reply.trim() },
    ];
    setTickets((prev) =>
      prev.map((t) =>
        t.id === active.id ? { ...t, status: "IN_PROGRESS", messages: nextMessages } : t
      )
    );
    setReply("");
    try {
      await replyToTicketFs(active.id, nextMessages);
      showToast(`Reply saved on ${active.id}`);
    } catch {
      showToast(`Reply added locally on ${active.id}`, "info");
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#2e2e2e] pb-5">
        <p className="font-mono text-[10px] text-[#d6ff00]">
          CONCIERGE QUEUE // 24H IST SLA
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
          SUPPORT INBOX ({tickets.length})
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          {tickets.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveId(t.id)}
              className={cn(
                "w-full border p-4 text-left transition",
                active.id === t.id
                  ? "border-[#d6ff00] bg-[#202020]"
                  : "border-[#2e2e2e] bg-[#191919] hover:border-[#404040]"
              )}
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="font-bold text-[#d6ff00]">
                  {t.id} // #{t.orderNo}
                </span>
                <span className={t.priority === "HIGH" ? "text-[#ef4444]" : "text-neutral-400"}>
                  {t.sla}
                </span>
              </div>
              <div className="mt-1.5 text-sm font-semibold text-white">
                {t.customer} — {t.topic}
              </div>
              <p className="mt-1 line-clamp-1 text-xs text-neutral-400">
                {t.messages[t.messages.length - 1].text}
              </p>
            </button>
          ))}
        </div>

        <div className="flex flex-col justify-between border border-[#2e2e2e] bg-[#191919] p-5 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2e2e2e] pb-4">
              <div>
                <h2 className="font-display text-2xl font-bold">
                  {active.customer} ({active.id})
                </h2>
                <p className="font-mono text-[11px] text-neutral-400">
                  Order #{active.orderNo} • {active.topic}
                </p>
              </div>
              <span className="border border-[#d6ff00]/60 px-2.5 py-1 font-mono text-[10px] font-bold text-[#d6ff00]">
                {active.status}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {active.messages.map((m, i) => (
                <div
                  key={i}
                  className={cn(
                    "max-w-[85%] border p-3.5 text-sm",
                    m.sender === "STAFF"
                      ? "ml-auto border-[#d6ff00]/50 bg-[#101010] text-white"
                      : "border-[#2e2e2e] bg-[#202020] text-neutral-200"
                  )}
                >
                  <div className="mb-1 font-mono text-[9px] font-bold text-[#d6ff00]">
                    {m.sender}
                  </div>
                  {m.text}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={sendReply} className="mt-6 flex gap-2 border-t border-[#2e2e2e] pt-4">
            <input
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Write concierge reply..."
              className="flex-1 border border-[#404040] bg-[#101010] px-3.5 py-2.5 text-sm focus:border-[#d6ff00] focus:outline-none"
            />
            <button
              type="submit"
              className="flex items-center gap-1.5 bg-[#d6ff00] px-5 py-2.5 font-mono text-xs font-bold text-[#101010]"
            >
              <Send className="h-3.5 w-3.5" /> SEND
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
