import { NextResponse } from "next/server";
import { z } from "zod";
import { COLLECTIONS } from "@/lib/firebase/collections";
import { sendRestockAlertEmail } from "@/lib/server/email";
import {
  getAdminDb,
  getAdminFieldValue,
  requireStaffRequest,
} from "@/lib/server/firebase-admin";

const RestockSchema = z.object({
  productSlug: z.string().min(1),
  productName: z.string().min(1),
  variantSku: z.string().min(1),
  size: z.string().min(1),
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
    const parsed = RestockSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid payload." },
        { status: 400 }
      );
    }

    const adminDb = await getAdminDb();
    if (!adminDb) {
      return NextResponse.json(
        { ok: false, error: "Firebase Admin SDK is not configured." },
        { status: 503 }
      );
    }
    const FieldValue = await getAdminFieldValue();

    const { productSlug, productName, variantSku, size } = parsed.data;
    const snap = await adminDb
      .collection(COLLECTIONS.restockAlerts)
      .where("variantSku", "==", variantSku)
      .where("notified", "==", false)
      .get();

    let notifiedCount = 0;
    const batch = adminDb.batch();

    for (const docSnap of snap.docs) {
      const data = docSnap.data() as { contact?: string };
      const contact = String(data.contact ?? "").trim();
      if (contact.includes("@")) {
        const res = await sendRestockAlertEmail({
          to: contact,
          productName,
          productSlug,
          size,
        });
        if (res.sent) notifiedCount += 1;
      }
      batch.update(docSnap.ref, {
        notified: true,
        notifiedAt: FieldValue.serverTimestamp(),
      });
    }

    await batch.commit();

    await adminDb.collection(COLLECTIONS.auditLogs).add({
      action: "RESTOCK_NOTIFY",
      variantSku,
      notifiedCount,
      subscribersChecked: snap.size,
      staffUid: authCheck.uid,
      staffEmail: authCheck.email,
      createdAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      ok: true,
      variantSku,
      subscribersChecked: snap.size,
      notifiedCount,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Restock alert failed." },
      { status: 500 }
    );
  }
}
