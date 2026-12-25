import { NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_ORDERS } from "@/lib/catalog-data";
import { COLLECTIONS } from "@/lib/firebase/collections";
import { getAdminDb } from "@/lib/server/firebase-admin";

const TrackSchema = z.object({
  orderNumber: z.string().min(3),
  pinCode: z.string().optional(),
});

interface SafeTrackResult {
  orderNumber: string;
  status: string;
  placedDate: string;
  cityState: string;
  pinCode: string;
  courier?: string;
  awb?: string;
  itemsSummary: string;
  totalInr: number;
}

function toSafeResult(data: Record<string, unknown>, fallbackId: string): SafeTrackResult {
  return {
    orderNumber: String(data.orderNumber ?? fallbackId),
    status: String(data.status ?? "NEW"),
    placedDate: String(data.placedDate ?? ""),
    cityState: String(data.cityState ?? "India"),
    pinCode: String(data.pinCode ?? ""),
    courier: data.courier ? String(data.courier) : undefined,
    awb: data.awb ? String(data.awb) : undefined,
    itemsSummary: String(data.itemsSummary ?? ""),
    totalInr: Number(data.totalInr ?? 0),
  };
}

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = TrackSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Enter a valid order number." },
        { status: 400 }
      );
    }

    const orderNumber = parsed.data.orderNumber.trim().toUpperCase().replace(/^#/, "");
    const pinCode = (parsed.data.pinCode ?? "").trim();

    const adminDb = await getAdminDb();
    if (adminDb) {
      const snap = await adminDb.collection(COLLECTIONS.orders).doc(orderNumber).get();
      if (snap.exists) {
        const data = snap.data() as Record<string, unknown>;
        const storedPin = String(data.pinCode ?? "").trim();
        // Protect real customer orders: require matching 6-digit PIN code
        if (storedPin && !pinCode) {
          return NextResponse.json(
            {
              ok: false,
              error: "Enter the 6-digit delivery PIN code to verify this order.",
            },
            { status: 400 }
          );
        }
        if (storedPin && storedPin !== pinCode) {
          return NextResponse.json(
            { ok: false, error: "PIN code does not match this order." },
            { status: 403 }
          );
        }
        return NextResponse.json({
          ok: true,
          order: toSafeResult(data, snap.id),
        });
      }
    }

    // Graceful fallback to sample demo orders (e.g. TMC-9048)
    const demo = DEMO_ORDERS.find((o) => o.orderNumber === orderNumber);
    if (!demo) {
      return NextResponse.json(
        { ok: false, error: `No order found matching #${orderNumber}.` },
        { status: 404 }
      );
    }
    if (pinCode && demo.pinCode && demo.pinCode !== pinCode) {
      return NextResponse.json(
        { ok: false, error: "PIN code does not match this order." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      ok: true,
      order: toSafeResult(demo as unknown as Record<string, unknown>, demo.orderNumber),
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not look up order right now." },
      { status: 500 }
    );
  }
}
