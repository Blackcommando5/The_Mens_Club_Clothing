import { NextResponse } from "next/server";
import { TOTAL_CLOTHING_PIECES } from "@/lib/catalog-data";

export async function GET() {
  return NextResponse.json({
    ok: true,
    brand: "THE_MENS_CLUB",
    market: "IN",
    currency: "INR",
    clothingPieces: TOTAL_CLOTHING_PIECES,
    firebaseConfigured: Boolean(
      process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
        process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
        process.env.NEXT_PUBLIC_FIREBASE_APP_ID
    ),
    timestamp: new Date().toISOString(),
  });
}
