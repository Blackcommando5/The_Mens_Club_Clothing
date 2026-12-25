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
import { useAuth } from "@/components/auth/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const { user } = useAuth();
  const [notifyingSku, setNotifyingSku] = useState<string | null>(null);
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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e5e5] pb-5">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          PRODUCTS &amp; INVENTORY
        </h1>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-1.5 bg-black px-5 py-2.5 font-mono text-xs font-bold text-white hover:bg-neutral-800"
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
              ? "border-black bg-black text-white"
              : "border-[#e5e5e5] bg-[#f5f5f5] text-neutral-700"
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
              ? "border-black bg-black text-white"
              : "border-[#e5e5e5] bg-[#f5f5f5] text-neutral-700"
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
                className="w-full max-w-xs border border-[#e5e5e5] bg-[#f5f5f5] px-3.5 py-2 font-mono text-xs focus:border-black focus:outline-none"
              />
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="border border-[#e5e5e5] bg-[#f5f5f5] px-3 py-2 font-mono text-xs focus:border-black focus:outline-none"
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
              className="flex items-center gap-1.5 border border-[#e5e5e5] bg-[#f5f5f5] px-4 py-2 font-mono text-xs text-neutral-700 hover:border-black hover:text-black"
            >
              <Download className="h-3.5 w-3.5" /> EXPORT CSV ({filtered.length})
            </button>
          </div>

          <div className="overflow-x-auto border border-[#e5e5e5] bg-[#f5f5f5]">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-[#e5e5e5] bg-[#fafafa] font-mono text-[10px] text-neutral-500">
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
              <tbody className="divide-y divide-[#e5e5e5]">
                {filtered.map((p) => {
                  const totalStock = getTotalStock(p);
                  const disc = calcDiscountPercent(p.sellingPriceInr, p.compareAtInr);
                  return (
                    <tr key={p.id} className="hover:bg-[#efefef]/80">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selected.includes(p.id)}
                          onChange={() => toggleRow(p.id)}
                          className="h-4 w-4 accent-[#000000]"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-10 shrink-0 overflow-hidden border border-[#e5e5e5]">
                            <Image
                              src={p.images[0]}
                              alt={p.name}
                              fill
                              className="object-cover object-top"
                            />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-black">{p.name}</div>
                            <div className="font-mono text-[11px] text-neutral-500">
                              {p.masterSku}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-neutral-700">
                        {p.categoryName}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-neutral-700">
                        {p.variants.length} SKUs // {p.sizeSystem}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        <div className="font-bold text-black">
                          {formatInr(p.sellingPriceInr)}
                          {disc > 0 && (
                            <span className="ml-1.5 text-black">(-{disc}%)</span>
                          )}
                        </div>
                        <div className="text-[10px] text-neutral-500">
                          GST {p.gstRatePercent}% • HSN {p.hsnCode}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        <span className={totalStock <= 15 ? "font-bold text-black" : "text-black"}>
                          {totalStock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="border border-black/50 bg-white px-2.5 py-1 font-mono text-[10px] font-bold text-black">
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[11px]">
                        <div className="flex items-center justify-end gap-3">
                          <Link
                            href={`/admin/products/${p.id}/edit`}
                            className="text-neutral-700 hover:text-black"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(p)}
                            aria-label={`Delete ${p.name}`}
                            className="text-neutral-500 hover:text-black"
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
        <div className="overflow-x-auto border border-[#e5e5e5] bg-[#f5f5f5]">
          <table className="w-full min-w-[640px] text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-[#e5e5e5] bg-[#fafafa] text-[10px] text-neutral-500">
                <th className="px-4 py-3">VARIANT SKU</th>
                <th className="px-4 py-3">GARMENT</th>
                <th className="px-4 py-3">COLOR / SIZE</th>
                <th className="px-4 py-3">REMAINING</th>
                <th className="px-4 py-3">THRESHOLD</th>
                <th className="px-4 py-3 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e5e5]">
              {lowStock.map(({ product, variant }) => (
                <tr key={variant.sku}>
                  <td className="px-4 py-3 font-bold text-black">{variant.sku}</td>
                  <td className="px-4 py-3 font-sans text-black">{product.name}</td>
                  <td className="px-4 py-3 text-neutral-700">
                    {variant.colorName} / {variant.size}
                  </td>
                  <td className="px-4 py-3 font-bold text-black">
                    {variant.stockQty} LEFT
                  </td>
                  <td className="px-4 py-3 text-neutral-500">
                    ≤ {variant.lowStockThreshold}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={notifyingSku === variant.sku}
                      onClick={async () => {
                        setNotifyingSku(variant.sku);
                        try {
                          const token = user ? await user.getIdToken() : null;
                          if (!token) {
                            showToast("Sign in as staff to send restock emails", "error");
                            return;
                          }
                          const res = await fetch("/api/admin/notify-restock", {
                            method: "POST",
                            headers: {
                              "Content-Type": "application/json",
                              Authorization: `Bearer ${token}`,
                            },
                            body: JSON.stringify({
                              productSlug: product.slug,
                              productName: product.name,
                              variantSku: variant.sku,
                              size: variant.size,
                            }),
                          });
                          const data = (await res.json()) as {
                            ok: boolean;
                            subscribersChecked?: number;
                            notifiedCount?: number;
                            error?: string;
                          };
                          if (res.ok && data.ok) {
                            showToast(
                              `Checked ${data.subscribersChecked ?? 0} subscribers (${data.notifiedCount ?? 0} emailed) ✓`
                            );
                          } else {
                            showToast(data.error || "Restock notify unavailable", "info");
                          }
                        } catch {
                          showToast("Could not trigger restock notification", "error");
                        } finally {
                          setNotifyingSku(null);
                        }
                      }}
                      className="border border-[#bdbdbd] bg-white px-3 py-1.5 font-mono text-[10px] font-bold hover:border-black hover:bg-black hover:text-white disabled:opacity-50"
                    >
                      {notifyingSku === variant.sku ? "SENDING..." : "NOTIFY WAITLIST"}
                    </button>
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
