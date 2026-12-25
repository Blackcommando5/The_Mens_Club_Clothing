import { NextResponse } from "next/server";
import { z } from "zod";
import type { CatalogProduct } from "@/lib/catalog-data";
import { COLLECTIONS } from "@/lib/firebase/collections";
import { sendRefundProcessedEmail } from "@/lib/server/email";
import { getAdminDb, getAdminFieldValue, requireStaffRequest } from "@/lib/server/firebase-admin";

const RefundSchema = z.object({
  orderNumber: z.string().min(1),
  amountInr: z.number().int().positive(),
  reason: z.string().max(240).optional(),
  restock: z.boolean().optional(),
});

export async function POST(req: Request) {
  const authCheck = await requireStaffRequest(req);
  if (!authCheck.ok) {
    return NextResponse.json(
      { ok: false, error: authCheck.error },
      { status: authCheck.status }
    );
  }

  try {
    const raw = await req.json();
    const parsed = RefundSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid refund payload." },
        { status: 400 }
      );
    }

    const { orderNumber, amountInr, reason, restock } = parsed.data;
    const adminDb = await getAdminDb();
    if (!adminDb) {
      return NextResponse.json(
        { ok: false, error: "Firebase Admin SDK is not configured." },
        { status: 503 }
      );
    }
    const FieldValue = await getAdminFieldValue();

    const orderRef = adminDb.collection(COLLECTIONS.orders).doc(orderNumber);
    const snap = await orderRef.get();
    if (!snap.exists) {
      return NextResponse.json(
        { ok: false, error: `Order #${orderNumber} not found in Firestore.` },
        { status: 404 }
      );
    }

    const order = snap.data() as {
      totalInr?: number;
      customerEmail?: string;
      razorpayPaymentId?: string | null;
      stockReserved?: boolean;
      items?: Array<{ productId: string; variantSku: string; quantity: number }>;
    };

    const maxRefund = Number(order.totalInr ?? 0);
    if (maxRefund > 0 && amountInr > maxRefund) {
      return NextResponse.json(
        { ok: false, error: `Refund cannot exceed order total (₹${maxRefund}).` },
        { status: 400 }
      );
    }

    let razorpayRefundId: string | null = null;
    let gatewayMode: "RAZORPAY_LIVE" | "RECORDED_ONLY" = "RECORDED_ONLY";

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (keyId && keySecret && order.razorpayPaymentId) {
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rzpRes = await fetch(
        `https://api.razorpay.com/v1/payments/${order.razorpayPaymentId}/refund`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${authHeader}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: amountInr * 100,
            notes: {
              orderNumber,
              reason: reason || "Admin initiated refund",
              staffEmail: authCheck.email,
            },
          }),
        }
      );

      if (!rzpRes.ok) {
        const errText = await rzpRes.text();
        return NextResponse.json(
          { ok: false, error: `Razorpay refund failed: ${errText}` },
          { status: 502 }
        );
      }

      const refundData = (await rzpRes.json()) as { id: string };
      razorpayRefundId = refundData.id;
      gatewayMode = "RAZORPAY_LIVE";
    }

    await adminDb.runTransaction(async (tx) => {
      if (restock && order.stockReserved && Array.isArray(order.items)) {
        const productIds = Array.from(new Set(order.items.map((i) => i.productId)));
        const prodSnaps = await Promise.all(
          productIds.map((id) => tx.get(adminDb.collection(COLLECTIONS.products).doc(id)))
        );
        const updates = new Map<string, CatalogProduct["variants"]>();
        prodSnaps.forEach((pSnap, idx) => {
          if (!pSnap.exists) return;
          const pData = pSnap.data() as CatalogProduct;
          updates.set(productIds[idx], pData.variants.map((v) => ({ ...v })));
        });
        for (const line of order.items) {
          const variants = updates.get(line.productId);
          const v = variants?.find((x) => x.sku === line.variantSku);
          if (v) v.stockQty += line.quantity;
        }
        for (const [pid, variants] of updates.entries()) {
          tx.update(adminDb.collection(COLLECTIONS.products).doc(pid), {
            variants,
            updatedAt: FieldValue.serverTimestamp(),
          });
        }
      }

      tx.update(orderRef, {
        status: "REFUNDED",
        paymentStatus: "REFUNDED",
        refundAmountInr: amountInr,
        refundReason: reason || "Admin initiated refund",
        razorpayRefundId,
        stockReserved: restock ? false : order.stockReserved ?? false,
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.set(adminDb.collection(COLLECTIONS.auditLogs).doc(), {
        action: "ADMIN_REFUND",
        orderNumber,
        amountInr,
        restock: Boolean(restock),
        gatewayMode,
        razorpayRefundId,
        staffUid: authCheck.uid,
        staffEmail: authCheck.email,
        createdAt: FieldValue.serverTimestamp(),
      });
    });

    if (order.customerEmail) {
      void sendRefundProcessedEmail({
        to: order.customerEmail,
        orderNumber,
        amountInr,
        razorpayRefundId,
      });
    }

    return NextResponse.json({
      ok: true,
      orderNumber,
      amountInr,
      gatewayMode,
      razorpayRefundId,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Refund failed." },
      { status: 500 }
    );
  }
}
