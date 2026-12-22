import { NextResponse } from "next/server";
import { z } from "zod";
import { computeServerOrderSummary } from "@/lib/server/pricing";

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
    const summary = computeServerOrderSummary({
      items,
      couponCode,
      buyerState: customer.state,
    });

    const orderNumber = `TMC-${Math.floor(9100 + Math.random() * 899)}`;

    // Cash on Delivery does not require Razorpay pre-order creation
    if (paymentMethod === "COD") {
      return NextResponse.json({
        ok: true,
        mode: "COD",
        orderNumber,
        summary,
      });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // Live Razorpay Order creation via REST API when credentials are configured
    if (keyId && keySecret) {
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: summary.grandTotalInr * 100, // paise
          currency: "INR",
          receipt: orderNumber,
          notes: {
            brand: "THE_MENS_CLUB",
            customerEmail: customer.email,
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
      return NextResponse.json({
        ok: true,
        mode: "RAZORPAY",
        keyId,
        razorpayOrderId: rzpOrder.id,
        amountPaise: rzpOrder.amount,
        currency: rzpOrder.currency,
        orderNumber,
        summary,
      });
    }

    // Safe test mode when RAZORPAY_KEY_ID / SECRET are not yet set in env
    return NextResponse.json({
      ok: true,
      mode: "TEST_SIMULATED",
      orderNumber,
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
