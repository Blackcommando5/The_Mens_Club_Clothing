"use client";

import { useState } from "react";
import { Star, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { submitReviewFs } from "@/lib/firebase/firestore-service";

export function ReviewModal({
  open,
  productId = "prod-001",
  productName,
  onClose,
}: {
  open: boolean;
  productId?: string;
  productName: string;
  onClose: () => void;
}) {
  const { showToast } = useToast();
  const { user, profile } = useAuth();
  const [rating, setRating] = useState(5);
  const [fit, setFit] = useState<"RUNS_SMALL" | "TRUE_TO_SIZE" | "RUNS_LARGE">("TRUE_TO_SIZE");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await submitReviewFs({
        productId,
        productName,
        customer: profile?.name || "Verified Buyer",
        rating,
        fit,
        body: body.trim(),
        userId: user?.uid,
      });
      showToast("Review submitted to moderation queue ✓");
    } catch {
      showToast("Sign in to submit a verified review", "error");
    } finally {
      setSaving(false);
      setBody("");
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg border border-[#2e2e2e] bg-[#191919] p-6">
        <div className="flex items-start justify-between border-b border-[#2e2e2e] pb-4">
          <div>
            <p className="font-mono text-[10px] font-bold text-[#d6ff00]">
              VERIFIED BUYER REVIEW
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold">{productName}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-[#2e2e2e] bg-[#202020] p-2 hover:border-[#d6ff00]"
            aria-label="Close review modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="font-mono text-[10px] text-neutral-400">RATING</label>
            <div className="mt-2 flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className={cn(
                    "flex h-10 w-10 items-center justify-center border",
                    n <= rating
                      ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
                      : "border-[#2e2e2e] bg-[#101010] text-neutral-500"
                  )}
                >
                  <Star className={cn("h-4 w-4", n <= rating && "fill-current")} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] text-neutral-400">FIT FEEDBACK</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[
                { id: "RUNS_SMALL", label: "RUNS SMALL" },
                { id: "TRUE_TO_SIZE", label: "TRUE TO SIZE" },
                { id: "RUNS_LARGE", label: "RUNS LARGE" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFit(opt.id as typeof fit)}
                  className={cn(
                    "border py-2.5 font-mono text-[10px] font-bold",
                    fit === opt.id
                      ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
                      : "border-[#2e2e2e] bg-[#101010] text-neutral-300"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] text-neutral-400">YOUR REVIEW *</label>
            <textarea
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="How's the GSM weight, shoulder drape, and sizing?"
              className="mt-1.5 w-full border border-[#404040] bg-[#101010] p-3 text-sm focus:border-[#d6ff00] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-[#d6ff00] py-3 font-mono text-xs font-bold text-[#101010] disabled:opacity-60"
          >
            {saving ? "SUBMITTING..." : "SUBMIT REVIEW"}
          </button>
        </form>
      </div>
    </div>
  );
}
