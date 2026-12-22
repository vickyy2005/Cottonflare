import { NextRequest, NextResponse } from "next/server";
import { markOrderPaidByRazorpayOrderId } from "@/lib/db";
import { isRazorpayConfigured, verifyRazorpayPaymentSignature } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const razorpayOrderId = String(body.razorpay_order_id ?? "");
    const razorpayPaymentId = String(body.razorpay_payment_id ?? "");
    const razorpaySignature = String(body.razorpay_signature ?? "");
    const paymentMethod = String(body.paymentMethod || "Razorpay");

    if (!razorpayOrderId || !razorpayPaymentId) {
      return NextResponse.json(
        { error: "Missing payment verification fields." },
        { status: 400 }
      );
    }

    if (isRazorpayConfigured()) {
      const valid = verifyRazorpayPaymentSignature({
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      });
      if (!valid) {
        return NextResponse.json(
          { error: "Invalid Razorpay payment signature." },
          { status: 400 }
        );
      }
    } else if (!razorpayOrderId.startsWith("order_demo_")) {
      return NextResponse.json(
        { error: "Invalid demo order reference." },
        { status: 400 }
      );
    }

    const order = await markOrderPaidByRazorpayOrderId(
      razorpayOrderId,
      razorpayPaymentId,
      paymentMethod
    );

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ verified: true, order });
  } catch (error) {
    console.error("Verify payment error:", error);
    return NextResponse.json(
      { error: "Payment verification failed." },
      { status: 500 }
    );
  }
}
