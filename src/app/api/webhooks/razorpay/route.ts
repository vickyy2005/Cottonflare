import { NextRequest, NextResponse } from "next/server";
import { markOrderPaidByRazorpayOrderId } from "@/lib/db";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature");

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  const event = JSON.parse(rawBody);
  if (event?.event === "payment.captured") {
    const payment = event.payload?.payment?.entity;
    if (payment?.order_id && payment?.id) {
      await markOrderPaidByRazorpayOrderId(
        String(payment.order_id),
        String(payment.id),
        String(payment.method || "Razorpay Webhook")
      );
    }
  }

  return NextResponse.json({ received: true });
}
