import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createPendingOrder, getProductById, getStoreData } from "@/lib/db";
import {
  getRazorpayInstance,
  getRazorpayKeyId,
  isRazorpayConfigured,
} from "@/lib/razorpay";
import { CartItem, Order, OrderItem } from "@/types/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const items = (body.items ?? []) as CartItem[];
    const customer = body.customer ?? {};

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }
    if (
      !customer.name?.trim() ||
      !customer.email?.trim() ||
      !customer.phone?.trim() ||
      !customer.address?.trim() ||
      !customer.city?.trim() ||
      !customer.pincode?.trim()
    ) {
      return NextResponse.json(
        { error: "Please fill in all shipping address fields." },
        { status: 400 }
      );
    }

    const orderItems: OrderItem[] = [];
    let subtotal = 0;

    for (const cartItem of items) {
      const product = await getProductById(cartItem.productId);
      if (!product || !product.isActive) {
        return NextResponse.json(
          { error: "One of the items in your cart is no longer available." },
          { status: 400 }
        );
      }
      const qty = Math.max(1, Math.floor(Number(cartItem.quantity) || 1));
      if (product.stock < qty) {
        return NextResponse.json(
          { error: `Only ${product.stock} left in stock for ${product.name}.` },
          { status: 400 }
        );
      }
      subtotal += product.price * qty;
      orderItems.push({
        productId: product.id,
        productName: product.name,
        productImage: product.image,
        variant: cartItem.variant || product.variants[0] || "Standard",
        quantity: qty,
        unitPrice: product.price,
        ...(cartItem.customNote?.trim()
          ? { customNote: cartItem.customNote.trim() }
          : {}),
      });
    }

    const { settings } = await getStoreData();
    const shippingFee = subtotal >= settings.freeShippingThreshold ? 0 : 79;
    const totalAmount = subtotal + shippingFee;
    const amountInPaise = Math.round(totalAmount * 100);
    const orderNumber = `CF-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    let razorpayOrderId = `order_demo_${crypto.randomBytes(6).toString("hex")}`;
    let mode: "razorpay" | "demo" = "demo";

    if (isRazorpayConfigured()) {
      const rzp = getRazorpayInstance();
      if (rzp) {
        const rzpOrder = await rzp.orders.create({
          amount: amountInPaise,
          currency: "INR",
          receipt: orderNumber,
          notes: {
            customer_email: String(customer.email),
            customer_name: String(customer.name),
          },
        });
        razorpayOrderId = rzpOrder.id;
        mode = "razorpay";
      }
    }

    const now = new Date().toISOString();
    const newOrder: Order = {
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      orderNumber,
      customerName: String(customer.name).trim(),
      customerEmail: String(customer.email).trim(),
      customerPhone: String(customer.phone).trim(),
      shippingAddress: String(customer.address).trim(),
      city: String(customer.city).trim(),
      state: String(customer.state || "").trim(),
      pincode: String(customer.pincode).trim(),
      items: orderItems,
      subtotal,
      discount: 0,
      shippingFee,
      totalAmount,
      status: "PENDING",
      paymentStatus: "CREATED",
      paymentMethod: mode === "razorpay" ? "Razorpay" : "Razorpay (Demo Simulator)",
      razorpayOrderId,
      notes: customer.notes ? String(customer.notes).trim() : undefined,
      createdAt: now,
      updatedAt: now,
    };

    await createPendingOrder(newOrder);

    return NextResponse.json({
      mode,
      keyId: getRazorpayKeyId() || "rzp_test_demo_cottonflare",
      razorpayOrderId,
      orderNumber,
      amountInPaise,
      totalAmount,
      currency: "INR",
    });
  } catch (error: unknown) {
    console.error("Create checkout order error:", error);
    const rzpDesc =
      typeof error === "object" &&
      error !== null &&
      "error" in error &&
      typeof (error as { error?: { description?: unknown } }).error?.description === "string"
        ? (error as { error: { description: string } }).error.description
        : null;
    const msg =
      rzpDesc
        ? `Payment gateway error: ${rzpDesc}`
        : error instanceof Error && error.message
        ? error.message
        : "Failed to initiate checkout order.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
