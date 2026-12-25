import { NextResponse } from "next/server";
import { z } from "zod";
import { COLLECTIONS } from "@/lib/firebase/collections";
import { sendOrderConfirmedEmail } from "@/lib/server/email";
import { getAdminDb, getAdminFieldValue, verifyBearerToken } from "@/lib/server/firebase-admin";
import { computeServerOrderSummaryLive } from "@/lib/server/pricing";
import type { CatalogProduct } from "@/lib/catalog-data";

const CreateOrderSchema = z.object({
  items: z
    .array(
      z.object({
        variantSku: z.string().min(1),
        productSlug: z.string().min(1),
        quantity: z.number().int().min(1).max(10),
      })
    )
    .min(1),
  couponCode: z.string().nullable().optional(),
  paymentMethod: z.enum(["UPI", "CARD", "NET_BANKING", "COD"]),
  customer: z.object({
    fullName: z.string().min(2),
    phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
    email: z.string().email(),
    addressLine1: z.string().min(5),
    city: z.string().min(2),
    state: z.string().min(2),
    pinCode: z.string().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit Indian PIN code"),
  }),
});

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = CreateOrderSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid checkout payload.",
        },
        { status: 400 }
      );
    }

    const { items, couponCode, paymentMethod, customer } = parsed.data;
    const summary = await computeServerOrderSummaryLive({
      items,
      couponCode,
      buyerState: customer.state,
    });

    const decodedUser = await verifyBearerToken(req);
    const orderNumber = `TMC-${Math.floor(10000 + Math.random() * 89999)}`;

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    let razorpayOrderId: string | null = null;
    let amountPaise = summary.grandTotalInr * 100;
    let currency = "INR";
    let mode: "COD" | "RAZORPAY" | "TEST_SIMULATED" =
      paymentMethod === "COD" ? "COD" : keyId && keySecret ? "RAZORPAY" : "TEST_SIMULATED";

    // Create Razorpay order BEFORE reserving stock if live Razorpay is active
    if (mode === "RAZORPAY" && keyId && keySecret) {
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: "INR",
          receipt: orderNumber,
          notes: {
            brand: "THE_MENS_CLUB",
            orderNumber,
            customerEmail: customer.email.toLowerCase(),
            pinCode: customer.pinCode,
          },
        }),
      });

      if (!rzpRes.ok) {
        const errText = await rzpRes.text();
        return NextResponse.json(
          { ok: false, error: `Razorpay order creation failed: ${errText}` },
          { status: 502 }
        );
      }

      const rzpOrder = (await rzpRes.json()) as { id: string; amount: number; currency: string };
      razorpayOrderId = rzpOrder.id;
      amountPaise = rzpOrder.amount;
      currency = rzpOrder.currency;
    }

    // Persist order & atomically reserve/decrement variant stock when Admin SDK is active
    const adminDb = await getAdminDb();
    let persistedByServer = false;

    if (adminDb) {
      const FieldValue = await getAdminFieldValue();
      await adminDb.runTransaction(async (tx) => {
        // Deduplicate product docs to read/write inside the transaction
        const productIds = Array.from(new Set(summary.items.map((i) => i.productId)));
        const prodSnaps = await Promise.all(
          productIds.map((id) => tx.get(adminDb.collection(COLLECTIONS.products).doc(id)))
        );

        const updates = new Map<string, CatalogProduct["variants"]>();
        prodSnaps.forEach((snap, idx) => {
          if (!snap.exists) return;
          const data = snap.data() as CatalogProduct;
          updates.set(productIds[idx], data.variants.map((v) => ({ ...v })));
        });

        for (const line of summary.items) {
          const variants = updates.get(line.productId);
          if (!variants) continue; // catalog seeded fallback
          const v = variants.find((x) => x.sku === line.variantSku);
          if (!v) continue;
          if (v.stockQty < line.quantity) {
            throw new Error(
              `Insufficient stock for ${line.productName} (${line.size}). Only ${v.stockQty} left.`
            );
          }
          v.stockQty -= line.quantity;
        }

        for (const [productId, variants] of updates.entries()) {
          tx.update(adminDb.collection(COLLECTIONS.products).doc(productId), {
            variants,
            updatedAt: FieldValue.serverTimestamp(),
          });
        }

        const orderRef = adminDb.collection(COLLECTIONS.orders).doc(orderNumber);
        tx.set(orderRef, {
          orderNumber,
          userId: decodedUser?.uid ?? null,
          customerName: customer.fullName.trim(),
          customerEmail: customer.email.trim().toLowerCase(),
          phone: customer.phone,
          addressLine1: customer.addressLine1.trim(),
          cityState: `${customer.city.trim()}, ${customer.state}`,
          pinCode: customer.pinCode,
          items: summary.items,
          itemsSummary: summary.items
            .map((i) => `${i.productName} (${i.size}) × ${i.quantity}`)
            .join(", "),
          itemCount: summary.items.reduce((s, i) => s + i.quantity, 0),
          subtotalInr: summary.subtotalInr,
          discountInr: summary.discountInr,
          shippingInr: summary.shippingInr,
          gstInr: summary.gstIncludedInr,
          cgstInr: summary.cgstInr,
          sgstInr: summary.sgstInr,
          igstInr: summary.igstInr,
          totalInr: summary.grandTotalInr,
          appliedCoupon: summary.appliedCoupon,
          paymentMethod,
          paymentStatus: mode === "TEST_SIMULATED" ? "PAID" : "PENDING",
          razorpayOrderId,
          stockReserved: true,
          status: "NEW",
          placedDate: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });

        if (summary.appliedCoupon) {
          tx.set(
            adminDb.collection(COLLECTIONS.coupons).doc(summary.appliedCoupon),
            { usedCount: FieldValue.increment(1), updatedAt: FieldValue.serverTimestamp() },
            { merge: true }
          );
        }
      });
      persistedByServer = true;
    }

    if (mode === "COD") {
      void sendOrderConfirmedEmail({
        to: customer.email.trim().toLowerCase(),
        customerName: customer.fullName.trim(),
        orderNumber,
        totalInr: summary.grandTotalInr,
        itemsSummary: summary.items
          .map((i) => `${i.productName} (${i.size}) × ${i.quantity}`)
          .join(", "),
        paymentMethod: "COD",
      });
      return NextResponse.json({
        ok: true,
        mode,
        orderNumber,
        persistedByServer,
        summary,
      });
    }

    if (mode === "RAZORPAY") {
      return NextResponse.json({
        ok: true,
        mode,
        keyId,
        razorpayOrderId,
        amountPaise,
        currency,
        orderNumber,
        persistedByServer,
        summary,
      });
    }

    return NextResponse.json({
      ok: true,
      mode: "TEST_SIMULATED",
      orderNumber,
      persistedByServer,
      summary,
      note: "Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Firebase App Hosting env to activate live UPI/Card checkout.",
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Server checkout error." },
      { status: 400 }
    );
  }
}
