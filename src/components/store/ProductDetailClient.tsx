"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Check, Heart, Maximize2, Ruler, ShoppingBag, Star, Truck } from "lucide-react";
import {
  PRODUCTS,
  type CatalogProduct,
} from "@/lib/catalog-data";
import { calcDiscountPercent, cn, extractGstAmount, formatInr } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { SizeGuideModal } from "@/components/store/SizeGuideModal";
import { LightboxModal } from "@/components/store/LightboxModal";
import { ReviewModal } from "@/components/store/ReviewModal";
import { useToast } from "@/components/ui/ToastProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { createRestockAlertFs } from "@/lib/firebase/firestore-service";
import { ProductCard } from "@/components/store/ProductCard";

export function ProductDetailClient({ product }: { product: CatalogProduct }) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const colors = Array.from(
    new Map(product.variants.map((v) => [v.colorName, v])).values()
  );
  const [selectedColor, setSelectedColor] = useState(colors[0]?.colorName ?? "");
  const colorVariants = product.variants.filter((v) => v.colorName === selectedColor);
  const defaultSize =
    colorVariants.find((v) => v.stockQty > 0)?.size ?? colorVariants[0]?.size ?? "";
  const [selectedSize, setSelectedSize] = useState(defaultSize);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const { showToast } = useToast();
  const { user } = useAuth();
  const [pinCode, setPinCode] = useState("");
  const [pinStatus, setPinStatus] = useState<string | null>(null);
  const [notifyContact, setNotifyContact] = useState("");
  const [notifySaved, setNotifySaved] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const wishlistSlugs = useCartStore((s) => s.wishlistSlugs);
  const toggleWishlist = useCartStore((s) => s.toggleWishlist);

  useEffect(() => setMounted(true), []);

  const activeVariant =
    product.variants.find(
      (v) => v.colorName === selectedColor && v.size === selectedSize
    ) ?? colorVariants[0];

  const isSaved = mounted && wishlistSlugs.includes(product.slug);
  const discount = calcDiscountPercent(product.sellingPriceInr, product.compareAtInr);
  const gstAmt = extractGstAmount(product.sellingPriceInr, product.gstRatePercent);
  const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);

  function handleColorChange(colorName: string) {
    setSelectedColor(colorName);
    const nextVars = product.variants.filter((v) => v.colorName === colorName);
    const firstAvail = nextVars.find((v) => v.stockQty > 0) ?? nextVars[0];
    if (firstAvail) setSelectedSize(firstAvail.size);
    setNotifySaved(false);
  }

  function handleAddToBag(goCheckout = false) {
    if (!activeVariant || activeVariant.stockQty <= 0) return;
    addItem({
      variantSku: activeVariant.sku,
      productSlug: product.slug,
      productName: product.name,
      image: product.images[0],
      colorName: activeVariant.colorName,
      size: activeVariant.size,
      unitPriceInr: product.sellingPriceInr,
      gstRatePercent: product.gstRatePercent,
    });
    if (goCheckout) {
      router.push("/checkout");
    } else {
      showToast(`${product.name} (${activeVariant.size}) added to bag`);
      setAddedFlash(true);
      setTimeout(() => setAddedFlash(false), 1400);
    }
  }

  async function checkPinCode(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/pincode/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinCode: pinCode.trim() }),
      });
      const data = (await res.json()) as { message?: string };
      setPinStatus(data.message || "Enter a valid 6-digit Indian PIN code (e.g., 400050).");
    } catch {
      setPinStatus("Unable to check PIN code right now. Please retry.");
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 pb-28 lg:px-8 lg:py-12 lg:pb-16">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 font-mono text-[11px] text-neutral-500">
        <Link href="/" className="hover:text-black">HOME</Link>
        <span>/</span>
        <Link href={`/shop?category=${product.categorySlug}`} className="hover:text-black">
          {product.categoryName.toUpperCase()}
        </Link>
        <span>/</span>
        <span className="text-black">{product.name.toUpperCase()}</span>
      </nav>

      {/* Main Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Gallery */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row lg:col-span-7">
          {product.images.length > 1 && (
            <div className="flex flex-row gap-3 sm:flex-col">
              {product.images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    "relative h-20 w-16 shrink-0 overflow-hidden border bg-[#f5f5f5] sm:h-28 sm:w-22",
                    activeImage === i ? "border-black" : "border-[#e5e5e5]"
                  )}
                >
                  <Image src={img} alt={`${product.name} ${i + 1}`} fill className="object-cover object-top" />
                </button>
              ))}
            </div>
          )}

          <div className="relative aspect-[3/4] flex-1 overflow-hidden border border-[#e5e5e5] bg-[#fafafa]">
            <Image
              src={product.images[activeImage] ?? product.images[0]}
              alt={product.name}
              fill
              priority
              className="object-cover object-top"
            />
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="absolute bottom-3 right-3 flex items-center gap-1.5 border border-[#bdbdbd] bg-white/90 px-3 py-1.5 font-mono text-[10px] font-bold text-black backdrop-blur-sm hover:border-black hover:text-black"
            >
              <Maximize2 className="h-3 w-3" /> FULL VIEW
            </button>
          </div>
        </div>

        {/* Buy Box */}
        <div className="lg:col-span-5">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
            {product.badge && (
              <span className="bg-black px-2.5 py-1 font-bold text-white">
                {product.badge}
              </span>
            )}
            <span className="text-neutral-500">
              SKU: {activeVariant?.sku ?? product.masterSku}
            </span>
          </div>

          <h1 className="mt-3 font-display text-4xl font-bold leading-[0.98] sm:text-5xl">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3 font-mono">
            <span className="text-3xl font-bold text-black">
              {formatInr(product.sellingPriceInr)}
            </span>
            {product.compareAtInr && (
              <span className="text-base text-neutral-500 line-through">
                {formatInr(product.compareAtInr)}
              </span>
            )}
            {discount > 0 && (
              <span className="text-xs font-bold text-black">SAVE {discount}%</span>
            )}
          </div>
          <p className="mt-1 font-mono text-[11px] text-neutral-500">
            MRP inclusive of {product.gstRatePercent}% GST ({formatInr(gstAmt)}) • HSN{" "}
            {product.hsnCode}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-neutral-700">
            {product.description}
          </p>

          {/* Color Selector */}
          <div className="mt-6">
            <div className="font-mono text-xs text-neutral-500">
              COLOR: <span className="font-bold text-black">{selectedColor.toUpperCase()}</span>
            </div>
            <div className="mt-2.5 flex gap-2.5">
              {colors.map((c) => (
                <button
                  key={c.colorName}
                  type="button"
                  onClick={() => handleColorChange(c.colorName)}
                  title={c.colorName}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border-2 p-0.5 transition",
                    selectedColor === c.colorName ? "border-black" : "border-[#bdbdbd]"
                  )}
                >
                  <span
                    className="h-full w-full rounded-full"
                    style={{ backgroundColor: c.colorHex }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-neutral-500">
                {product.sizeSystem === "ALPHA" ? "SELECT SIZE" : "SELECT WAIST"}
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="flex items-center gap-1.5 font-bold text-black hover:underline"
              >
                <Ruler className="h-3.5 w-3.5" /> SIZE GUIDE
              </button>
            </div>
            <div className="mt-2.5 grid grid-cols-4 gap-2 sm:grid-cols-5">
              {colorVariants.map((v) => {
                const oos = v.stockQty <= 0;
                return (
                  <button
                    key={v.sku}
                    type="button"
                    onClick={() => {
                      setSelectedSize(v.size);
                      setNotifySaved(false);
                    }}
                    className={cn(
                      "border py-3 font-mono text-xs font-bold transition",
                      selectedSize === v.size
                        ? oos
                          ? "border-black bg-[#efefef] text-black"
                          : "border-black bg-black text-white"
                        : oos
                          ? "border-[#e5e5e5] bg-[#fafafa] text-neutral-500 line-through"
                          : "border-[#e5e5e5] bg-[#f5f5f5] text-black hover:border-[#bdbdbd]"
                    )}
                  >
                    {v.size}
                  </button>
                );
              })}
            </div>

            {activeVariant && activeVariant.stockQty > 0 && activeVariant.stockQty <= activeVariant.lowStockThreshold && (
              <p className="mt-2.5 font-mono text-[11px] font-semibold text-black">
                IN STOCK — ONLY {activeVariant.stockQty} LEFT IN SIZE {activeVariant.size}
              </p>
            )}
          </div>

          {/* CTA / Out-of-Stock Restock Alert */}
          {activeVariant && activeVariant.stockQty > 0 ? (
            <div className="mt-6 space-y-2.5">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => handleAddToBag(false)}
                  className="flex flex-1 items-center justify-center gap-2 bg-black py-3.5 font-mono text-xs font-bold tracking-wider text-white transition hover:bg-neutral-800"
                >
                  {addedFlash ? (
                    <>
                      <Check className="h-4 w-4" /> ADDED TO BAG
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" /> ADD TO BAG
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.slug)}
                  aria-label="Toggle wishlist"
                  className={cn(
                    "flex w-12 items-center justify-center border transition",
                    isSaved
                      ? "border-black bg-black text-white"
                      : "border-[#e5e5e5] bg-[#f5f5f5] text-black hover:border-black"
                  )}
                >
                  <Heart className={cn("h-4 w-4", isSaved && "fill-current")} />
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleAddToBag(true)}
                className="w-full border border-[#bdbdbd] bg-[#f5f5f5] py-3.5 font-mono text-xs font-bold tracking-wider text-black transition hover:border-black hover:text-black"
              >
                BUY NOW — EXPRESS CHECKOUT
              </button>
            </div>
          ) : (
            <div className="mt-6 border border-[#e5e5e5] bg-[#f5f5f5] p-4">
              <p className="font-mono text-xs font-bold text-black">
                SIZE {selectedSize} SOLD OUT — GET RESTOCK ALERT
              </p>
              {notifySaved ? (
                <p className="mt-2 font-mono text-xs text-black">
                  Saved! We&apos;ll notify you when Size {selectedSize} drops again.
                </p>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!notifyContact.trim()) return;
                    try {
                      await createRestockAlertFs({
                        productSlug: product.slug,
                        variantSku: activeVariant?.sku ?? product.masterSku,
                        size: selectedSize,
                        contact: notifyContact.trim(),
                        userId: user?.uid,
                      });
                    } catch {
                      // non-blocking fallback
                    }
                    setNotifySaved(true);
                    showToast(`Restock alert saved for Size ${selectedSize}`);
                  }}
                  className="mt-3 flex gap-2"
                >
                  <input
                    type="text"
                    required
                    value={notifyContact}
                    onChange={(e) => setNotifyContact(e.target.value)}
                    placeholder="Email or +91 mobile"
                    className="flex-1 border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs text-black focus:border-black focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-black px-4 py-2 font-mono text-xs font-bold text-white"
                  >
                    NOTIFY ME
                  </button>
                </form>
              )}
            </div>
          )}

          {/* India PIN Code Checker */}
          <div className="mt-6 border border-[#e5e5e5] bg-[#f5f5f5] p-4">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-black">
              <Truck className="h-4 w-4 text-black" />
              CHECK DELIVERY AVAILABILITY (INDIA)
            </div>
            <form onSubmit={checkPinCode} className="mt-3 flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit PIN (e.g. 400050)"
                className="flex-1 border border-[#bdbdbd] bg-white px-3 py-2 font-mono text-xs text-black focus:border-black focus:outline-none"
              />
              <button
                type="submit"
                className="border border-[#bdbdbd] bg-[#efefef] px-4 py-2 font-mono text-xs font-bold hover:border-black hover:text-black"
              >
                CHECK
              </button>
            </form>
            {pinStatus && (
              <p className="mt-2 font-mono text-[11px] text-neutral-700">{pinStatus}</p>
            )}
          </div>

          {/* Garment Specs */}
          <dl className="mt-6 divide-y divide-[#e5e5e5] border-y border-[#e5e5e5] text-xs">
            {[
              { label: "FIT", value: `${product.fit} // ${product.modelInfo}` },
              { label: "FABRIC", value: product.fabric },
              { label: "FINISH", value: product.finish },
              { label: "CARE", value: product.careInstructions },
            ].map((row) => (
              <div key={row.label} className="grid grid-cols-[90px_1fr] gap-3 py-3">
                <dt className="font-mono font-bold text-black">{row.label}</dt>
                <dd className="text-neutral-700">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Verified Reviews */}
      <section className="mt-16 border-t border-[#e5e5e5] pt-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="font-display text-3xl font-bold">
              VERIFIED REVIEWS ({product.reviewCount})
            </h2>
            <div className="mt-2 font-display text-5xl font-bold text-black">
              {product.rating.toFixed(1)} / 5.0
            </div>
            <p className="mt-1 text-xs text-neutral-500">
              96% of Indian buyers recommend true-to-size fit.
            </p>
            <button
              type="button"
              onClick={() => setReviewOpen(true)}
              className="mt-4 border border-[#bdbdbd] bg-[#f5f5f5] px-4 py-2 font-mono text-[11px] font-bold text-black hover:border-black hover:text-black"
            >
              + WRITE A REVIEW
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:col-span-8">
            {[
              {
                name: "Rohan M. // Mumbai",
                body: "The heavyweight drape feels unreal. Collar stays structured even after multiple washes.",
              },
              {
                name: "Vikram S. // Bengaluru",
                body: "Spot-on streetwear proportions. Paired this directly with the Stealth Ripstop Cargos.",
              },
            ].map((rev) => (
              <div key={rev.name} className="border border-[#e5e5e5] bg-[#f5f5f5] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-black">{rev.name}</span>
                  <span className="flex items-center gap-1 font-mono text-xs text-black">
                    5.0 <Star className="h-3 w-3 fill-current" />
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-neutral-500">{rev.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Complete The Fit */}
      <section className="mt-16 border-t border-[#e5e5e5] pt-12">
        <h2 className="mb-6 font-display text-3xl font-bold sm:text-4xl">
          COMPLETE THE FIT // RELATED DROPS
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Mobile Sticky Quick Buy Bar */}
      <div className="fixed bottom-[57px] left-0 right-0 z-30 flex items-center justify-between border-t border-[#e5e5e5] bg-[#fafafa]/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div>
          <div className="font-mono text-[10px] text-neutral-500">
            {activeVariant?.size ? `SIZE ${activeVariant.size}` : "SELECT SIZE"}
          </div>
          <div className="font-mono text-sm font-bold text-black">
            {formatInr(product.sellingPriceInr)}
          </div>
        </div>
        <button
          type="button"
          onClick={() => handleAddToBag(false)}
          disabled={!activeVariant || activeVariant.stockQty <= 0}
          className="bg-black px-6 py-2.5 font-mono text-xs font-bold text-white disabled:bg-[#e5e5e5] disabled:text-neutral-500"
        >
          {addedFlash ? "ADDED ✓" : "ADD TO BAG"}
        </button>
      </div>

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        sizeSystem={product.sizeSystem}
      />
      <LightboxModal
        open={lightboxOpen}
        images={product.images}
        activeIndex={activeImage}
        title={product.name}
        onChangeIndex={setActiveImage}
        onClose={() => setLightboxOpen(false)}
      />
      <ReviewModal
        open={reviewOpen}
        productId={product.id}
        productName={product.name}
        onClose={() => setReviewOpen(false)}
      />
    </div>
  );
}
