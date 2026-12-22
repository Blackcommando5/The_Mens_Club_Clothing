"use client";

import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import {
  CATEGORIES,
  PRODUCTS,
  TOTAL_CLOTHING_PIECES,
  type CatalogProduct,
} from "@/lib/catalog-data";
import { listProductsFs } from "@/lib/firebase/firestore-service";
import { ProductCard } from "@/components/store/ProductCard";
import { cn } from "@/lib/utils";

const ALPHA_SIZES = ["S", "M", "L", "XL"];
const WAIST_SIZES = ["30", "32", "34", "36"];

export function ShopClient({
  initialCategory = "all",
  initialQuery = "",
  initialBadge = "",
  initialFit = "",
}: {
  initialCategory?: string;
  initialQuery?: string;
  initialBadge?: string;
  initialFit?: string;
}) {
  const [category, setCategory] = useState(initialCategory || "all");
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [onlyLimited, setOnlyLimited] = useState(initialBadge === "LIMITED");
  const [onlyNew, setOnlyNew] = useState(initialBadge === "NEW DROP");
  const [onlyOversized, setOnlyOversized] = useState(initialFit === "oversized");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"live" | "skeleton" | "empty">("live");
  const [catalogProducts, setCatalogProducts] = useState<CatalogProduct[]>(PRODUCTS);

  useEffect(() => {
    let active = true;
    void listProductsFs(false).then((rows) => {
      if (active && rows.length > 0) setCatalogProducts(rows);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setCategory(initialCategory || "all");
    setOnlyLimited(initialBadge === "LIMITED");
    setOnlyNew(initialBadge === "NEW DROP");
    setOnlyOversized(initialFit === "oversized");
  }, [initialCategory, initialBadge, initialFit, initialQuery]);

  function toggleSize(sz: string) {
    setSelectedSizes((prev) =>
      prev.includes(sz) ? prev.filter((x) => x !== sz) : [...prev, sz]
    );
  }

  function clearFilters() {
    setCategory("all");
    setSelectedSizes([]);
    setOnlyLimited(false);
    setOnlyNew(false);
    setOnlyOversized(false);
  }

  const filtered = useMemo(() => {
    let list = [...catalogProducts];

    if (category !== "all") {
      list = list.filter((p) => p.categorySlug === category);
    }
    if (initialQuery) {
      const q = initialQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.fit.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (selectedSizes.length > 0) {
      list = list.filter((p) =>
        p.variants.some((v) => selectedSizes.includes(v.size) && v.stockQty > 0)
      );
    }
    if (onlyLimited) list = list.filter((p) => p.badge === "LIMITED");
    if (onlyNew) list = list.filter((p) => p.badge === "NEW DROP");
    if (onlyOversized) {
      list = list.filter(
        (p) =>
          p.fit.toLowerCase().includes("oversized") ||
          p.fit.toLowerCase().includes("baggy") ||
          p.fit.toLowerCase().includes("boxy")
      );
    }

    if (sortBy === "price-asc") list.sort((a, b) => a.sellingPriceInr - b.sellingPriceInr);
    if (sortBy === "price-desc") list.sort((a, b) => b.sellingPriceInr - a.sellingPriceInr);
    return list;
  }, [catalogProducts, category, initialQuery, selectedSizes, onlyLimited, onlyNew, onlyOversized, sortBy]);

  const filterPanel = (
    <div className="space-y-5">
      <div className="border border-[#2e2e2e] bg-[#191919] p-4">
        <h3 className="font-display text-lg font-bold">TOPS / OUTERWEAR SIZE</h3>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {ALPHA_SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => toggleSize(sz)}
              className={cn(
                "border py-2 font-mono text-xs font-bold transition",
                selectedSizes.includes(sz)
                  ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
                  : "border-[#2e2e2e] bg-[#101010] text-neutral-300 hover:border-[#404040]"
              )}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      <div className="border border-[#2e2e2e] bg-[#191919] p-4">
        <h3 className="font-display text-lg font-bold">WAIST SIZE (PANTS)</h3>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {WAIST_SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => toggleSize(sz)}
              className={cn(
                "border py-2 font-mono text-xs font-bold transition",
                selectedSizes.includes(sz)
                  ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
                  : "border-[#2e2e2e] bg-[#101010] text-neutral-300 hover:border-[#404040]"
              )}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      <div className="border border-[#2e2e2e] bg-[#191919] p-4">
        <h3 className="font-display text-lg font-bold">FIT &amp; DROP</h3>
        <div className="mt-3 space-y-2.5 text-sm">
          {[
            { label: "New Drop (FW26)", checked: onlyNew, onChange: () => setOnlyNew((v) => !v) },
            { label: "Limited Edition", checked: onlyLimited, onChange: () => setOnlyLimited((v) => !v) },
            { label: "Boxy / Oversized / Baggy", checked: onlyOversized, onChange: () => setOnlyOversized((v) => !v) },
          ].map((opt) => (
            <label key={opt.label} className="flex cursor-pointer items-center gap-2.5 text-neutral-300">
              <input
                type="checkbox"
                checked={opt.checked}
                onChange={opt.onChange}
                className="h-4 w-4 accent-[#d6ff00]"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
        <button
          type="button"
          onClick={clearFilters}
          className="mt-4 w-full border border-[#2e2e2e] bg-[#101010] py-2 font-mono text-[11px] text-neutral-400 hover:border-[#d6ff00] hover:text-white"
        >
          RESET FILTERS
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2e2e2e] pb-6">
        <div>
          <p className="font-mono text-[11px] font-bold tracking-widest text-[#d6ff00]">
            {initialQuery
              ? `SEARCH RESULTS // "${initialQuery.toUpperCase()}"`
              : `MEN'S CLOTHING // ${TOTAL_CLOTHING_PIECES} PIECES`}
          </p>
          <h1 className="mt-1 font-display text-4xl font-bold sm:text-5xl">
            STREETWEAR CATALOG
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden border border-[#2e2e2e] sm:flex">
            {(["live", "skeleton", "empty"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={cn(
                  "px-3 py-2 font-mono text-[10px] font-bold uppercase",
                  viewMode === m
                    ? "bg-[#d6ff00] text-[#101010]"
                    : "bg-[#191919] text-neutral-400 hover:text-white"
                )}
              >
                {m}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="flex items-center gap-2 border border-[#2e2e2e] bg-[#191919] px-3.5 py-2 font-mono text-xs font-bold lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> FILTERS
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="border border-[#2e2e2e] bg-[#191919] px-3 py-2 font-mono text-xs text-white focus:border-[#d6ff00] focus:outline-none"
          >
            <option value="featured">Sort: Featured Drops</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
          </select>
        </div>
      </div>

      {/* Category Rail */}
      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={cn(
            "shrink-0 border px-4 py-2 font-mono text-xs font-bold tracking-wider transition",
            category === "all"
              ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
              : "border-[#2e2e2e] bg-[#191919] text-neutral-300 hover:border-[#404040]"
          )}
        >
          ALL
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.slug)}
            className={cn(
              "shrink-0 border px-4 py-2 font-mono text-xs font-bold tracking-wider transition",
              category === c.slug
                ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
                : "border-[#2e2e2e] bg-[#191919] text-neutral-300 hover:border-[#404040]"
            )}
          >
            {c.name.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Content Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">{filterPanel}</aside>

        <div>
          {viewMode === "skeleton" ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse border border-[#2e2e2e] bg-[#191919]">
                  <div className="aspect-[3/4] bg-[#202020]" />
                  <div className="space-y-2.5 p-4">
                    <div className="h-3 w-1/3 bg-[#282828]" />
                    <div className="h-4 w-3/4 bg-[#282828]" />
                    <div className="h-4 w-1/2 bg-[#282828]" />
                    <div className="h-9 w-full bg-[#282828]" />
                  </div>
                </div>
              ))}
            </div>
          ) : viewMode === "empty" || filtered.length === 0 ? (
            <div className="border border-dashed border-[#404040] bg-[#191919] px-6 py-16 text-center">
              <p className="font-mono text-xs font-bold text-[#d6ff00]">
                0 GARMENTS MATCHED
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold">NO PIECES FOUND</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-neutral-400">
                Try clearing your size or fit filters to view the full men&apos;s clothing
                archive.
              </p>
              <button
                type="button"
                onClick={() => {
                  clearFilters();
                  setViewMode("live");
                }}
                className="mt-6 bg-[#d6ff00] px-6 py-3 font-mono text-xs font-bold text-[#101010]"
              >
                RESET ALL FILTERS
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bottom Sheet Filters */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex items-end lg:hidden">
          <div
            className="fixed inset-0 bg-black/80"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative z-10 max-h-[85vh] w-full overflow-y-auto border-t border-[#2e2e2e] bg-[#141414] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">FILTER CLOTHING</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="border border-[#2e2e2e] bg-[#202020] p-2"
                aria-label="Close filters"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {filterPanel}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-5 w-full bg-[#d6ff00] py-3.5 font-mono text-xs font-bold text-[#101010]"
            >
              APPLY FILTERS ({filtered.length} PIECES)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
