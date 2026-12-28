import { NextResponse } from "next/server";
import { getStoreData } from "@/lib/db";
import { getRazorpayKeyId, isRazorpayConfigured } from "@/lib/razorpay";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getStoreData();
  return NextResponse.json({
    ...data,
    integrations: {
      supabaseConfigured: data.backendMode === "supabase",
      razorpayConfigured: isRazorpayConfigured(),
      razorpayKeyId: getRazorpayKeyId() || null,
    },
  });
}
