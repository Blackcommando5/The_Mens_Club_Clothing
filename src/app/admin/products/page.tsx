"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Download } from "lucide-react";
import { downloadCsv } from "@/lib/export-csv";
import {
  CATEGORIES,
  getTotalStock,
  PRODUCTS,
  type CatalogProduct,
} from "@/lib/catalog-data";
import { calcDiscountPercent, cn, formatInr } from "@/lib/utils";
import { deleteProductFs, listProductsFs } from "@/lib/firebase/firestore-service";
import { useToast } from "@/components/ui/ToastProvider";

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<"CATALOG" | "ALERTS">("CATALOG");
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [items, setItems] = useState<CatalogProduct[]>(PRODUCTS);

  useEffect(() => {
    let active = true;
    void listProductsFs(true).then((rows) => {
      if (active && rows.length > 0) setItems(rows);
    });
    return () => {
      active = false;
    };
  }, []);

  const lowStock = useMemo(
    () =>
      items.flatMap((product) =>
        product.variants
          .filter((v) => v.stockQty > 0 && v.stockQty <= v.lowStockThreshold)
          .map((variant) => ({ product, variant }))
      ),
    [items]
  );

  const filtered = useMemo(() => {
    return items.filter((p) => {
      if (catFilter !== "all" && p.categorySlug !== catFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.masterSku.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, query, catFilter]);

  async function handleDelete(product: CatalogProduct) {
    try {
      await deleteProductFs(product.id);
      setItems((prev) => prev.filter((x) => x.id !== product.id));
      showToast(`Deleted "${product.name}" from Firestore`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  }

  function toggleRow(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2e2e2e] pb-5">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          PRODUCTS &amp; INVENTORY
        </h1>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-1.5 bg-[#d6ff00] px-5 py-2.5 font-mono text-xs font-bold text-[#101010] hover:bg-[#c5eb00]"
        >
          <Plus className="h-4 w-4" /> CREATE PRODUCT
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("CATALOG")}
          className={cn(
            "border px-4 py-2 font-mono text-xs font-bold",
            tab === "CATALOG"
              ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
              : "border-[#2e2e2e] bg-[#191919] text-neutral-300"
          )}
        >
          PRODUCTS CATALOG ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("ALERTS")}
          className={cn(
            "border px-4 py-2 font-mono text-xs font-bold",
            tab === "ALERTS"
              ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
              : "border-[#2e2e2e] bg-[#191919] text-neutral-300"
          )}
        >
          INVENTORY &amp; STOCK ALERTS ({lowStock.length})
        </button>
      </div>

      {tab === "CATALOG" ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-1 flex-wrap gap-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search SKU, garment name..."
                className="w-full max-w-xs border border-[#2e2e2e] bg-[#191919] px-3.5 py-2 font-mono text-xs focus:border-[#d6ff00] focus:outline-none"
              />
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="border border-[#2e2e2e] bg-[#191919] px-3 py-2 font-mono text-xs focus:border-[#d6ff00] focus:outline-none"
              >
                <option value="all">All Clothing Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => {
                downloadCsv(
                  "the-mens-club-products.csv",
                  ["SKU", "Name", "Category", "Price INR", "GST %", "HSN", "Total Stock", "Status"],
                  filtered.map((p) => [
                    p.masterSku,
                    p.name,
                    p.categoryName,
                    p.sellingPriceInr,
                    p.gstRatePercent,
                    p.hsnCode,
                    getTotalStock(p),
                    p.status,
                  ])
                );
                showToast(`Exported ${filtered.length} garments to CSV ✓`);
              }}
              className="flex items-center gap-1.5 border border-[#2e2e2e] bg-[#191919] px-4 py-2 font-mono text-xs text-neutral-300 hover:border-[#d6ff00] hover:text-[#d6ff00]"
            >
              <Download className="h-3.5 w-3.5" /> EXPORT CSV ({filtered.length})
            </button>
          </div>

          <div className="overflow-x-auto border border-[#2e2e2e] bg-[#191919]">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-[#2e2e2e] bg-[#141414] font-mono text-[10px] text-neutral-400">
                  <th className="w-10 px-4 py-3" />
                  <th className="px-4 py-3">GARMENT &amp; SKU</th>
                  <th className="px-4 py-3">CATEGORY</th>
                  <th className="px-4 py-3">VARIANTS</th>
                  <th className="px-4 py-3">PRICE / GST</th>
                  <th className="px-4 py-3">STOCK</th>
                  <th className="px-4 py-3">STATUS</th>
                  <th className="px-4 py-3 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2e2e2e]">
                {filtered.map((p) => {
                  const totalStock = getTotalStock(p);
                  const disc = calcDiscountPercent(p.sellingPriceInr, p.compareAtInr);
                  return (
                    <tr key={p.id} className="hover:bg-[#202020]/60">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selected.includes(p.id)}
                          onChange={() => toggleRow(p.id)}
                          className="h-4 w-4 accent-[#d6ff00]"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-10 shrink-0 overflow-hidden border border-[#2e2e2e]">
                            <Image
                              src={p.images[0]}
                              alt={p.name}
                              fill
                              className="object-cover object-top"
                            />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-white">{p.name}</div>
                            <div className="font-mono text-[11px] text-neutral-400">
                              {p.masterSku}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-neutral-300">
                        {p.categoryName}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-neutral-300">
                        {p.variants.length} SKUs // {p.sizeSystem}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        <div className="font-bold text-white">
                          {formatInr(p.sellingPriceInr)}
                          {disc > 0 && (
                            <span className="ml-1.5 text-[#d6ff00]">(-{disc}%)</span>
                          )}
                        </div>
                        <div className="text-[10px] text-neutral-500">
                          GST {p.gstRatePercent}% • HSN {p.hsnCode}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        <span className={totalStock <= 15 ? "font-bold text-amber-400" : "text-white"}>
                          {totalStock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="border border-[#22c55e]/50 bg-[#101010] px-2.5 py-1 font-mono text-[10px] font-bold text-[#22c55e]">
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[11px]">
                        <div className="flex items-center justify-end gap-3">
                          <Link
                            href={`/admin/products/${p.id}/edit`}
                            className="text-neutral-300 hover:text-[#d6ff00]"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(p)}
                            aria-label={`Delete ${p.name}`}
                            className="text-neutral-500 hover:text-[#ef4444]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="overflow-x-auto border border-[#2e2e2e] bg-[#191919]">
          <table className="w-full min-w-[640px] text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-[#2e2e2e] bg-[#141414] text-[10px] text-neutral-400">
                <th className="px-4 py-3">VARIANT SKU</th>
                <th className="px-4 py-3">GARMENT</th>
                <th className="px-4 py-3">COLOR / SIZE</th>
                <th className="px-4 py-3">REMAINING</th>
                <th className="px-4 py-3">THRESHOLD</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2e2e2e]">
              {lowStock.map(({ product, variant }) => (
                <tr key={variant.sku}>
                  <td className="px-4 py-3 font-bold text-[#d6ff00]">{variant.sku}</td>
                  <td className="px-4 py-3 font-sans text-white">{product.name}</td>
                  <td className="px-4 py-3 text-neutral-300">
                    {variant.colorName} / {variant.size}
                  </td>
                  <td className="px-4 py-3 font-bold text-amber-400">
                    {variant.stockQty} LEFT
                  </td>
                  <td className="px-4 py-3 text-neutral-500">
                    ≤ {variant.lowStockThreshold}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
