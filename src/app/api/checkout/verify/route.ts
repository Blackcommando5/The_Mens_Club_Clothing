import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { COLLECTIONS } from "@/lib/firebase/collections";
import { sendOrderConfirmedEmail } from "@/lib/server/email";
import { getAdminDb, getAdminFieldValue } from "@/lib/server/firebase-admin";

const VerifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
  orderNumber: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = VerifySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid Razorpay verification payload." },
        { status: 400 }
      );
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json(
        { ok: false, error: "RAZORPAY_KEY_SECRET is not configured on the server." },
        { status: 500 }
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderNumber } =
      parsed.data;
    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuf = Buffer.from(expected, "utf8");
    const actualBuf = Buffer.from(razorpay_signature, "utf8");
    const valid =
      expectedBuf.length === actualBuf.length &&
      crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "Invalid payment signature." },
        { status: 400 }
      );
    }

    const adminDb = await getAdminDb();
    let updated = false;
    if (adminDb) {
      const FieldValue = await getAdminFieldValue();
      const orderRef = adminDb.collection(COLLECTIONS.orders).doc(orderNumber);
      let emailPayload: {
        to: string;
        customerName: string;
        totalInr: number;
        itemsSummary: string;
        paymentMethod: string;
      } | null = null;
      await adminDb.runTransaction(async (tx) => {
        const snap = await tx.get(orderRef);
        if (!snap.exists) return;
        const data = snap.data() as {
          customerEmail?: string;
          customerName?: string;
          totalInr?: number;
          itemsSummary?: string;
          paymentMethod?: string;
        };
        if (data.customerEmail) {
          emailPayload = {
            to: data.customerEmail,
            customerName: data.customerName || "Member",
            totalInr: Number(data.totalInr ?? 0),
            itemsSummary: data.itemsSummary || "",
            paymentMethod: data.paymentMethod || "RAZORPAY",
          };
        }
        tx.update(orderRef, {
          paymentStatus: "PAID",
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          paymentVerifiedAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });
        tx.set(adminDb.collection(COLLECTIONS.auditLogs).doc(), {
          action: "PAYMENT_VERIFIED",
          orderNumber,
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          createdAt: FieldValue.serverTimestamp(),
        });
      });
      updated = true;
      if (emailPayload) {
        const ep = emailPayload as {
          to: string;
          customerName: string;
          totalInr: number;
          itemsSummary: string;
          paymentMethod: string;
        };
        void sendOrderConfirmedEmail({ ...ep, orderNumber });
      }
    }

    return NextResponse.json({
      ok: true,
      verified: true,
      orderNumber,
      paymentId: razorpay_payment_id,
      updated,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Verification error." },
      { status: 500 }
    );
  }
}
