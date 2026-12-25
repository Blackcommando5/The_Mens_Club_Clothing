import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveCouponServer } from "@/lib/server/catalog-server";

const ValidateSchema = z.object({
  code: z.string().min(1).max(32),
  subtotalInr: z.number().nonnegative(),
});

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = ValidateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Enter a valid promo code." },
        { status: 400 }
      );
    }

    const code = parsed.data.code.trim().toUpperCase();
    const subtotalInr = parsed.data.subtotalInr;
    const rule = await getActiveCouponServer(code);

    if (!rule) {
      return NextResponse.json({
        ok: false,
        message: "Invalid or expired promo code.",
      });
    }

    if (subtotalInr < rule.minSpendInr) {
      const remaining = rule.minSpendInr - subtotalInr;
      return NextResponse.json({
        ok: false,
        message: `Add ₹${remaining.toLocaleString("en-IN")} more to use ${rule.code}.`,
      });
    }

    return NextResponse.json({
      ok: true,
      coupon: {
        code: rule.code,
        label: rule.label,
        type: rule.type,
        value: rule.value,
        minSpendInr: rule.minSpendInr,
      },
      message: `${rule.code} applied — ${rule.label}`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Could not validate promo code." },
      { status: 500 }
    );
  }
}
