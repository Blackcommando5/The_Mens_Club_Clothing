"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Lock, Minus, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { computeCartTotals, useCartStore } from "@/store/cart-store";
import { useAuth } from "@/components/auth/AuthProvider";
import { createOrderFs } from "@/lib/firebase/firestore-service";
import { cn, formatInr, INDIAN_STATES } from "@/lib/utils";

type Step = 1 | 2 | 3 | 4;

export default function CheckoutPage() {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<Step>(1);
  const [promoInput, setPromoInput] = useState("");
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [orderId, setOrderId] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const { user } = useAuth();

  // Address form (India)
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState<string>("Maharashtra");
  const [pinCode, setPinCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "CARD" | "NET_BANKING" | "COD">("UPI");

  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);
  const clearCart = useCartStore((s) => s.clearCart);

  useEffect(() => setMounted(true), []);

  const totals = mounted
    ? computeCartTotals(items, couponCode)
    : { itemCount: 0, subtotal: 0, discount: 0, shipping: 0, gstIncluded: 0, total: 0 };

  function handleApplyPromo(e: React.FormEvent) {
    e.preventDefault();
    const res = applyCoupon(promoInput);
    setPromoMsg({ ok: res.ok, text: res.message });
    if (res.ok) setPromoInput("");
  }

  async function handlePlaceOrder() {
    setCheckoutError(null);
    setPlacingOrder(true);
    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            variantSku: i.variantSku,
            productSlug: i.productSlug,
            quantity: i.quantity,
          })),
          couponCode,
          paymentMethod,
          customer: {
            fullName: fullName.trim() || "Rohan Mehta",
            phone: phone.replace(/\D/g, "").slice(-10),
            email: email.trim(),
            addressLine1: address.trim(),
            city: city.trim(),
            state: stateName,
            pinCode: pinCode.trim(),
          },
        }),
      });

      const data = (await res.json()) as {
        ok: boolean;
        mode?: "COD" | "RAZORPAY" | "TEST_SIMULATED";
        orderNumber?: string;
        keyId?: string;
        razorpayOrderId?: string;
        amountPaise?: number;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.orderNumber) {
        setCheckoutError(data.error || "Unable to create order. Please check details.");
        return;
      }

      if (data.mode === "RAZORPAY" && data.razorpayOrderId && data.keyId) {
        // Dynamically load Razorpay Checkout JS
        await new Promise<void>((resolve, reject) => {
          const existing = document.querySelector("script[src='https://checkout.razorpay.com/v1/checkout.js']");
          if (existing) return resolve();
          const s = document.createElement("script");
          s.src = "https://checkout.razorpay.com/v1/checkout.js";
          s.onload = () => resolve();
          s.onerror = () => reject(new Error("Could not load Razorpay Checkout."));
          document.body.appendChild(s);
        });

        type RzpResponse = {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        };
        const RzpCtor = (window as unknown as {
          Razorpay: new (opts: Record<string, unknown>) => { open: () => void };
        }).Razorpay;

        const rzp = new RzpCtor({
          key: data.keyId,
          amount: data.amountPaise,
          currency: "INR",
          name: "THE_MENS_CLUB",
          description: `Order #${data.orderNumber}`,
          order_id: data.razorpayOrderId,
          prefill: {
            name: fullName,
            email,
            contact: phone,
          },
          theme: { color: "#D6FF00" },
          handler: async (resp: RzpResponse) => {
            const verifyRes = await fetch("/api/checkout/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...resp, orderNumber: data.orderNumber }),
            });
            if (verifyRes.ok) {
              setOrderId(data.orderNumber ?? "");
              setStep(4);
              clearCart();
            } else {
              setCheckoutError("Payment signature verification failed. Contact concierge.");
            }
          },
        });
        rzp.open();
        return;
      }

      // Persist order to Firestore when permitted (staff/signed-in)
      try {
        await createOrderFs({
          orderNumber: data.orderNumber,
          userId: user?.uid,
          customerName: fullName.trim() || "Guest Buyer",
          customerEmail: email.trim().toLowerCase(),
          cityState: `${city.trim()}, ${stateName}`,
          pinCode: pinCode.trim(),
          phone: phone.trim(),
          itemsSummary: items.map((i) => `${i.productName} (${i.size}) × ${i.quantity}`).join(", "),
          itemCount: totals.itemCount,
          subtotalInr: totals.subtotal,
          discountInr: totals.discount,
          shippingInr: totals.shipping,
          gstInr: totals.gstIncluded,
          totalInr: totals.total,
          paymentMethod,
          paymentStatus: paymentMethod === "COD" ? "PENDING" : "PAID",
          status: "NEW",
          placedDate: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
        });
      } catch {
        // Firestore rules restrict direct client order writes; server Admin SDK handles in Sprint 8
      }

      // COD or safe test-mode confirmation when Razorpay env keys aren't added yet
      setOrderId(data.orderNumber);
      setStep(4);
      clearCart();
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setPlacingOrder(false);
    }
  }

  const steps = [
    { num: 1 as Step, label: "01 // SHOPPING BAG" },
    { num: 2 as Step, label: "02 // ADDRESS & SHIPPING" },
    { num: 3 as Step, label: "03 // PAYMENT" },
    { num: 4 as Step, label: "04 // CONFIRMATION" },
  ];

  if (!mounted) return null;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8 lg:py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#2e2e2e] pb-5">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {steps.map((s) => (
            <div
              key={s.num}
              className={cn(
                "shrink-0 border px-4 py-2.5 font-mono text-[11px] font-bold tracking-wider",
                step === s.num
                  ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
                  : step > s.num
                    ? "border-[#22c55e]/60 bg-[#191919] text-[#22c55e]"
                    : "border-[#2e2e2e] bg-[#191919] text-neutral-400"
              )}
            >
              {s.label}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[11px] text-neutral-400">
          <Lock className="h-3.5 w-3.5 text-[#d6ff00]" />
          ENCRYPTED CHECKOUT // RAZORPAY
        </div>
      </div>

      {step === 4 ? (
        <div className="mx-auto max-w-xl border border-[#d6ff00]/60 bg-[#191919] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center bg-[#d6ff00] text-[#101010]">
            <Check className="h-8 w-8" />
          </div>
          <p className="mt-5 font-mono text-xs font-bold text-[#d6ff00]">
            ORDER CONFIRMED // #{orderId}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold">
            THANK YOU FOR YOUR DROP
          </h1>
          <p className="mt-3 text-sm text-neutral-300">
            We&apos;ve sent your GST invoice and tracking updates to{" "}
            <span className="font-semibold text-white">{email || "your inbox"}</span>.
            Dispatching to PIN <span className="font-mono">{pinCode || "400050"}</span> via{" "}
            {paymentMethod}.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/account"
              className="bg-[#d6ff00] px-6 py-3 font-mono text-xs font-bold text-[#101010]"
            >
              TRACK ORDER
            </Link>
            <Link
              href="/shop"
              className="border border-[#404040] bg-[#101010] px-6 py-3 font-mono text-xs font-bold text-white"
            >
              CONTINUE SHOPPING
            </Link>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="border border-dashed border-[#404040] bg-[#191919] px-6 py-16 text-center">
          <p className="font-mono text-xs font-bold text-[#d6ff00]">BAG IS EMPTY</p>
          <h1 className="mt-2 font-display text-4xl font-bold">
            NO CLOTHING ADDED YET
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            Explore our latest tees, shirts, cargos, baggy denim, and bombers.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block bg-[#d6ff00] px-7 py-3 font-mono text-xs font-bold text-[#101010]"
          >
            SHOP LATEST DROPS
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Panel */}
          <div className="border border-[#2e2e2e] bg-[#191919] p-5 sm:p-7 lg:col-span-8">
            {step === 1 && (
              <>
                <h1 className="font-display text-3xl font-bold">
                  YOUR SHOPPING BAG ({totals.itemCount})
                </h1>
                <div className="mt-5 divide-y divide-[#2e2e2e]">
                  {items.map((item) => (
                    <div key={item.variantSku} className="flex gap-4 py-5">
                      <div className="relative h-28 w-22 shrink-0 overflow-hidden border border-[#2e2e2e] bg-[#101010]">
                        <Image
                          src={item.image}
                          alt={item.productName}
                          fill
                          className="object-cover object-top"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              href={`/product/${item.productSlug}`}
                              className="text-sm font-semibold text-white hover:text-[#d6ff00] sm:text-base"
                            >
                              {item.productName}
                            </Link>
                            <p className="mt-1 font-mono text-[11px] text-neutral-400">
                              SIZE: {item.size} // {item.colorName.toUpperCase()}
                            </p>
                          </div>
                          <div className="font-mono text-sm font-bold text-white">
                            {formatInr(item.unitPriceInr * item.quantity)}
                          </div>
                        </div>

                        <div className="mt-3 flex items-center gap-4">
                          <div className="flex items-center border border-[#2e2e2e] bg-[#101010]">
                            <button
                              type="button"
                              onClick={() => updateQty(item.variantSku, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="px-2.5 py-1.5 text-neutral-300 hover:text-white"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center font-mono text-xs font-bold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.variantSku, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="px-2.5 py-1.5 text-neutral-300 hover:text-white"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.variantSku)}
                            className="flex items-center gap-1 font-mono text-[11px] text-neutral-400 hover:text-[#ef4444]"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-full bg-[#d6ff00] px-8 py-3.5 font-mono text-xs font-bold tracking-wider text-[#101010] hover:bg-[#c5eb00] sm:w-auto"
                  >
                    CONTINUE TO SHIPPING →
                  </button>
                </div>
              </>
            )}

            {step === 2 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(3);
                }}
                className="space-y-4"
              >
                <h2 className="font-display text-3xl font-bold">
                  DELIVERY ADDRESS (INDIA)
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="font-mono text-[11px] text-neutral-400">FULL NAME *</label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Rohan Mehta"
                      className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 text-sm focus:border-[#d6ff00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[11px] text-neutral-400">MOBILE (+91) *</label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9820144120"
                      className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-mono text-[11px] text-neutral-400">EMAIL FOR INVOICE *</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rohan@example.in"
                      className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-mono text-[11px] text-neutral-400">
                      FLAT / HOUSE / STREET ADDRESS *
                    </label>
                    <input
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="402, Concrete Residency, Bandra West"
                      className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 text-sm focus:border-[#d6ff00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[11px] text-neutral-400">CITY *</label>
                    <input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Mumbai"
                      className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 text-sm focus:border-[#d6ff00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[11px] text-neutral-400">STATE *</label>
                    <select
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 text-sm focus:border-[#d6ff00] focus:outline-none"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-mono text-[11px] text-neutral-400">6-DIGIT PIN CODE *</label>
                    <input
                      required
                      maxLength={6}
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="400050"
                      className="mt-1.5 w-full border border-[#404040] bg-[#101010] px-3.5 py-2.5 font-mono text-sm focus:border-[#d6ff00] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="border border-[#404040] px-6 py-3 font-mono text-xs font-bold"
                  >
                    ← BACK TO BAG
                  </button>
                  <button
                    type="submit"
                    className="bg-[#d6ff00] px-8 py-3 font-mono text-xs font-bold text-[#101010]"
                  >
                    CONTINUE TO PAYMENT →
                  </button>
                </div>
              </form>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <h2 className="font-display text-3xl font-bold">
                  PAYMENT METHOD (INDIA)
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    { id: "UPI", label: "UPI (GPay / PhonePe / Paytm)", sub: "Instant zero-fee verification" },
                    { id: "CARD", label: "Credit / Debit Card", sub: "Visa, Mastercard, RuPay" },
                    { id: "NET_BANKING", label: "Net Banking", sub: "HDFC, ICICI, SBI, Axis & 40+ banks" },
                    { id: "COD", label: "Cash on Delivery (COD)", sub: "Pay when garment arrives" },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id as typeof paymentMethod)}
                      className={cn(
                        "border p-4 text-left transition",
                        paymentMethod === pm.id
                          ? "border-[#d6ff00] bg-[#202020]"
                          : "border-[#2e2e2e] bg-[#101010] hover:border-[#404040]"
                      )}
                    >
                      <div className="font-mono text-xs font-bold text-white">{pm.label}</div>
                      <div className="mt-1 text-xs text-neutral-400">{pm.sub}</div>
                    </button>
                  ))}
                </div>
                {checkoutError && (
                  <div className="border border-[#ef4444]/60 bg-[#ef4444]/10 p-3 font-mono text-[11px] text-[#ef4444]">
                    {checkoutError}
                  </div>
                )}
                <div className="flex items-center gap-2 border border-[#2e2e2e] bg-[#101010] p-3 font-mono text-[11px] text-neutral-400">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#d6ff00]" />
                  Server-verified INR pricing &amp; GST. Set RAZORPAY_KEY_ID / SECRET in App Hosting to activate live UPI/Card payments.
                </div>
                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="border border-[#404040] px-6 py-3 font-mono text-xs font-bold"
                  >
                    ← EDIT ADDRESS
                  </button>
                  <button
                    type="button"
                    disabled={placingOrder}
                    onClick={() => void handlePlaceOrder()}
                    className="bg-[#d6ff00] px-8 py-3.5 font-mono text-xs font-bold text-[#101010] hover:bg-[#c5eb00] disabled:opacity-60"
                  >
                    {placingOrder
                      ? "PROCESSING..."
                      : `PLACE ORDER (${formatInr(totals.total)})`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Order Summary */}
          <aside className="h-fit border border-[#2e2e2e] bg-[#191919] p-5 sm:p-6 lg:sticky lg:top-24 lg:col-span-4">
            <h2 className="font-display text-2xl font-bold">ORDER SUMMARY</h2>

            <form onSubmit={handleApplyPromo} className="mt-5">
              <label className="font-mono text-[10px] font-bold tracking-wider text-neutral-400">
                PROMO / DROP CODE (TRY: CLUB15)
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="CLUB15"
                  className="flex-1 border border-[#404040] bg-[#101010] px-3 py-2 font-mono text-xs uppercase text-white focus:border-[#d6ff00] focus:outline-none"
                />
                <button
                  type="submit"
                  className="border border-[#404040] bg-[#202020] px-4 py-2 font-mono text-xs font-bold hover:border-[#d6ff00] hover:text-[#d6ff00]"
                >
                  APPLY
                </button>
              </div>
              {couponCode && (
                <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-[#d6ff00]">
                  <span>{couponCode} APPLIED (-{formatInr(totals.discount)})</span>
                  <button type="button" onClick={removeCoupon} className="underline">
                    Remove
                  </button>
                </div>
              )}
              {promoMsg && !couponCode && (
                <p
                  className={cn(
                    "mt-2 font-mono text-[11px]",
                    promoMsg.ok ? "text-[#d6ff00]" : "text-[#ef4444]"
                  )}
                >
                  {promoMsg.text}
                </p>
              )}
            </form>

            <div className="mt-6 space-y-2.5 border-t border-[#2e2e2e] pt-5 font-mono text-xs">
              <div className="flex justify-between text-neutral-300">
                <span>Subtotal ({totals.itemCount} pieces)</span>
                <span>{formatInr(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-[#d6ff00]">
                  <span>Promo Discount</span>
                  <span>-{formatInr(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-300">
                <span>Express Shipping (India)</span>
                <span className={totals.shipping === 0 ? "text-[#d6ff00]" : ""}>
                  {totals.shipping === 0 ? "FREE" : formatInr(totals.shipping)}
                </span>
              </div>
              <div className="flex justify-between text-neutral-500">
                <span>Incl. Apparel GST</span>
                <span>{formatInr(totals.gstIncluded)}</span>
              </div>
            </div>

            <div className="mt-5 flex items-baseline justify-between border-t border-[#2e2e2e] pt-4">
              <span className="font-mono text-xs font-bold text-white">TOTAL</span>
              <span className="font-display text-4xl font-bold text-white">
                {formatInr(totals.total)}
              </span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
