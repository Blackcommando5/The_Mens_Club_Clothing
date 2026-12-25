import crypto from "crypto";
import { NextResponse } from "next/server";
import type { CatalogProduct } from "@/lib/catalog-data";
import { COLLECTIONS } from "@/lib/firebase/collections";
import { getAdminDb, getAdminFieldValue } from "@/lib/server/firebase-admin";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        notes?: { orderNumber?: string };
      };
    };
    refund?: {
      entity?: {
        id?: string;
        payment_id?: string;
        amount?: number;
        notes?: { orderNumber?: string };
      };
    };
  };
}

export async function POST(req: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers.get("x-razorpay-signature");
  const rawBody = await req.text();

  if (!webhookSecret) {
    return NextResponse.json(
      { ok: false, error: "RAZORPAY_WEBHOOK_SECRET not configured." },
      { status: 500 }
    );
  }

  if (!signature) {
    return NextResponse.json(
      { ok: false, error: "Missing x-razorpay-signature header." },
      { status: 400 }
    );
  }

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  const valid =
    expected.length === signature.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));

  if (!valid) {
    return NextResponse.json(
      { ok: false, error: "Invalid webhook signature." },
      { status: 401 }
    );
  }

  try {
    const body = JSON.parse(rawBody) as RazorpayWebhookPayload;
    const event = body.event ?? "unknown";
    const adminDb = await getAdminDb();

    if (adminDb) {
      const FieldValue = await getAdminFieldValue();
      const payment = body.payload?.payment?.entity;
      const refund = body.payload?.refund?.entity;
      const orderNumber =
        payment?.notes?.orderNumber || refund?.notes?.orderNumber || null;

      let orderRef = orderNumber
        ? adminDb.collection(COLLECTIONS.orders).doc(orderNumber)
        : null;

      if (!orderRef && payment?.order_id) {
        const snap = await adminDb
          .collection(COLLECTIONS.orders)
          .where("razorpayOrderId", "==", payment.order_id)
          .limit(1)
          .get();
        if (!snap.empty) orderRef = snap.docs[0].ref;
      }

      if (!orderRef && refund?.payment_id) {
        const snap = await adminDb
          .collection(COLLECTIONS.orders)
          .where("razorpayPaymentId", "==", refund.payment_id)
          .limit(1)
          .get();
        if (!snap.empty) orderRef = snap.docs[0].ref;
      }

      if (orderRef) {
        await adminDb.runTransaction(async (tx) => {
          const snap = await tx.get(orderRef);
          if (!snap.exists) return;
          const order = snap.data() as {
            orderNumber?: string;
            paymentStatus?: string;
            stockReserved?: boolean;
            items?: Array<{ productId: string; variantSku: string; quantity: number }>;
          };

          if (event === "payment.captured") {
            tx.update(orderRef, {
              paymentStatus: "PAID",
              razorpayPaymentId: payment?.id ?? null,
              updatedAt: FieldValue.serverTimestamp(),
            });
          } else if (event === "payment.failed" && order.paymentStatus !== "PAID") {
            // Release reserved stock atomically once
            if (order.stockReserved && Array.isArray(order.items)) {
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
              paymentStatus: "FAILED",
              status: "CANCELLED",
              stockReserved: false,
              updatedAt: FieldValue.serverTimestamp(),
            });
          } else if (event === "refund.processed") {
            tx.update(orderRef, {
              paymentStatus: "REFUNDED",
              status: "REFUNDED",
              razorpayRefundId: refund?.id ?? null,
              updatedAt: FieldValue.serverTimestamp(),
            });
          }

          tx.set(adminDb.collection(COLLECTIONS.auditLogs).doc(), {
            action: `WEBHOOK_${event.toUpperCase().replace(/[^A-Z0-9_]/g, "_")}`,
            orderNumber: order.orderNumber ?? orderRef.id,
            razorpayPaymentId: payment?.id ?? refund?.payment_id ?? null,
            createdAt: FieldValue.serverTimestamp(),
          });
        });
      }
    }

    return NextResponse.json({
      ok: true,
      received: true,
      event,
      reconciled: Boolean(adminDb),
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed JSON." }, { status: 400 });
  }
}
