import { NextResponse } from "next/server";
import { z } from "zod";

const PinSchema = z.object({
  pinCode: z.string().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit Indian PIN code."),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = PinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, serviceable: false, message: parsed.error.issues[0]?.message },
        { status: 400 }
      );
    }

    const pin = parsed.data.pinCode;
    const prefix = pin[0];
    const isMetro = ["1", "4", "5", "6"].includes(prefix);
    const hub = ["5", "6"].includes(prefix) ? "Bengaluru Hub" : "Mumbai Hub";

    return NextResponse.json({
      ok: true,
      serviceable: true,
      pinCode: pin,
      hub,
      codAvailable: true,
      upiAvailable: true,
      etaDays: isMetro ? "2–3 business days" : "4–6 business days",
      message: `${isMetro ? "Express" : "Standard"} delivery in ${
        isMetro ? "2–3" : "4–6"
      } business days from ${hub}. COD & UPI eligible.`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, serviceable: false, message: "Invalid request." },
      { status: 400 }
    );
  }
}
