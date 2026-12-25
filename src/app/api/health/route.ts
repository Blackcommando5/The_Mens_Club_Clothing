import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    brand: "THE_MENS_CLUB",
    market: "IN",
    currency: "INR",
    firebaseConfigured: Boolean(
      process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
        process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
        process.env.NEXT_PUBLIC_FIREBASE_APP_ID
    ),
    timestamp: new Date().toISOString(),
  });
}
