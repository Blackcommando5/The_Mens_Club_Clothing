import crypto from "crypto";
import { NextResponse } from "next/server";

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
    const event = JSON.parse(rawBody) as { event?: string };
    // Ready for firebase-admin order status reconciliation & stock release
    return NextResponse.json({
      ok: true,
      received: true,
      event: event.event ?? "unknown",
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed JSON." }, { status: 400 });
  }
}
