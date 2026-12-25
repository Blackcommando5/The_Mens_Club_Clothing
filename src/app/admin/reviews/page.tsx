"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import { listReviewsFs, updateReviewStatusFs } from "@/lib/firebase/firestore-service";

export default function AdminReviewsPage() {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<
    Array<{
      id: string;
      product: string;
      customer: string;
      rating: number;
      fit: string;
      body: string;
      status: "PENDING" | "APPROVED" | "HIDDEN";
    }>
  >([]);

  useEffect(() => {
    let active = true;
    void listReviewsFs().then((rows) => {
      if (active) {
        setReviews(
          rows.map((r) => ({
            id: r.id,
            product: r.productName,
            customer: r.customer,
            rating: r.rating,
            fit: r.fit,
            body: r.body,
            status: r.status,
          }))
        );
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function setStatus(id: string, status: "APPROVED" | "HIDDEN") {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    try {
      await updateReviewStatusFs(id, status);
      showToast(`Review ${id} updated to ${status}`);
    } catch {
      showToast(`Review ${id} updated locally`, "info");
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#e5e5e5] pb-5">
        <p className="font-mono text-[10px] text-black">
          UGC MODERATION // FIT FEEDBACK
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
          REVIEWS QUEUE ({reviews.length})
        </h1>
      </div>

      <div className="space-y-3">
        {reviews.length === 0 ? (
          <div className="border border-dashed border-[#bdbdbd] bg-[#f5f5f5] p-12 text-center font-mono text-xs text-neutral-500">
            No customer reviews submitted yet.
          </div>
        ) : (
          reviews.map((r) => (
          <div
            key={r.id}
            className="flex flex-col gap-4 border border-[#e5e5e5] bg-[#f5f5f5] p-5 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                <span className="flex items-center gap-1 font-bold text-black">
                  {r.rating}.0 <Star className="h-3 w-3 fill-current" />
                </span>
                <span className="border border-[#bdbdbd] bg-white px-2 py-0.5 text-neutral-700">
                  {r.fit.replaceAll("_", " ")}
                </span>
                <span className="text-neutral-500">
                  {r.customer} • {r.product}
                </span>
              </div>
              <p className="text-sm text-neutral-800">{r.body}</p>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "border px-2.5 py-1 font-mono text-[10px] font-bold",
                  r.status === "APPROVED"
                    ? "border-black/60 text-black"
                    : r.status === "HIDDEN"
                      ? "border-black/60 text-black"
                      : "border-black/60 text-black"
                )}
              >
                {r.status}
              </span>
              <button
                type="button"
                onClick={() => setStatus(r.id, "APPROVED")}
                className="bg-black px-3 py-1.5 font-mono text-[10px] font-bold text-white"
              >
                APPROVE
              </button>
              <button
                type="button"
                onClick={() => setStatus(r.id, "HIDDEN")}
                className="border border-[#bdbdbd] px-3 py-1.5 font-mono text-[10px] font-bold text-neutral-700"
              >
                HIDE
              </button>
            </div>
          </div>
          ))
        )}
      </div>
    </div>
  );
}
