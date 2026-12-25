import { NextResponse } from "next/server";
import { z } from "zod";
import { COLLECTIONS } from "@/lib/firebase/collections";
import { sendOrderDispatchedEmail } from "@/lib/server/email";
import { getAdminDb, getAdminFieldValue, requireStaffRequest } from "@/lib/server/firebase-admin";

const ShipmentSchema = z.object({
  orderNumber: z.string().min(1),
  courier: z.string().min(2).max(80),
  awb: z.string().min(3).max(80),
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
    const parsed = ShipmentSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid shipment payload." },
        { status: 400 }
      );
    }

    const { orderNumber, courier, awb } = parsed.data;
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
        { ok: false, error: `Order #${orderNumber} not found.` },
        { status: 404 }
      );
    }

    const order = snap.data() as {
      customerEmail?: string;
      customerName?: string;
    };

    await orderRef.set(
      {
        courier: courier.trim(),
        awb: awb.trim(),
        status: "SHIPPED",
        dispatchedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    await adminDb.collection(COLLECTIONS.auditLogs).add({
      action: "ADMIN_SHIPMENT_CREATED",
      orderNumber,
      courier: courier.trim(),
      awb: awb.trim(),
      staffUid: authCheck.uid,
      staffEmail: authCheck.email,
      createdAt: FieldValue.serverTimestamp(),
    });

    let emailSent = false;
    if (order.customerEmail) {
      const emailRes = await sendOrderDispatchedEmail({
        to: order.customerEmail,
        customerName: order.customerName || "Member",
        orderNumber,
        courier: courier.trim(),
        awb: awb.trim(),
      });
      emailSent = emailRes.sent;
    }

    return NextResponse.json({
      ok: true,
      orderNumber,
      courier: courier.trim(),
      awb: awb.trim(),
      status: "SHIPPED",
      emailSent,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Shipment update failed." },
      { status: 500 }
    );
  }
}
