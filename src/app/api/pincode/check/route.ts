import { NextResponse } from "next/server";
import { z } from "zod";
import { checkShiprocketServiceability } from "@/lib/server/shiprocket";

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

    const result = await checkShiprocketServiceability(parsed.data.pinCode);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { ok: false, serviceable: false, message: "Invalid request." },
      { status: 400 }
    );
  }
}
