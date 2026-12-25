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
    <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg border border-[#e5e5e5] bg-[#f5f5f5] p-6">
        <div className="flex items-start justify-between border-b border-[#e5e5e5] pb-4">
          <div>
            <p className="font-mono text-[10px] font-bold text-black">
              VERIFIED BUYER REVIEW
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold">{productName}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-[#e5e5e5] bg-[#efefef] p-2 hover:border-black"
            aria-label="Close review modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="font-mono text-[10px] text-neutral-500">RATING</label>
            <div className="mt-2 flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className={cn(
                    "flex h-10 w-10 items-center justify-center border",
                    n <= rating
                      ? "border-black bg-black text-white"
                      : "border-[#e5e5e5] bg-white text-neutral-500"
                  )}
                >
                  <Star className={cn("h-4 w-4", n <= rating && "fill-current")} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] text-neutral-500">FIT FEEDBACK</label>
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
                      ? "border-black bg-black text-white"
                      : "border-[#e5e5e5] bg-white text-neutral-700"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-mono text-[10px] text-neutral-500">YOUR REVIEW *</label>
            <textarea
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="How's the GSM weight, shoulder drape, and sizing?"
              className="mt-1.5 w-full border border-[#bdbdbd] bg-white p-3 text-sm focus:border-black focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-black py-3 font-mono text-xs font-bold text-white disabled:opacity-60"
          >
            {saving ? "SUBMITTING..." : "SUBMIT REVIEW"}
          </button>
        </form>
      </div>
    </div>
  );
}
