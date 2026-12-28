"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Building2,
  X,
  AlertCircle,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/components/ProductCard";
import { Order } from "@/types/store";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutModal() {
  const {
    cart,
    products,
    settings,
    cartSubtotal,
    isCheckoutOpen,
    setIsCheckoutOpen,
    clearCart,
    refreshStore,
  } = useStore();

  const [step, setStep] = useState<"shipping" | "simulator" | "confirmed">(
    "shipping"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    notes: "",
  });

  const [simMethod, setSimMethod] = useState<"UPI" | "Card" | "Netbanking">(
    "UPI"
  );
  const [pendingOrderData, setPendingOrderData] = useState<{
    razorpayOrderId: string;
    orderNumber: string;
    totalAmount: number;
  } | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!isCheckoutOpen) return null;

  const validCart = cart.filter((item) =>
    products.some((p) => p.id === item.productId && p.isActive)
  );
  const shippingFee =
    validCart.length === 0
      ? 0
      : cartSubtotal >= settings.freeShippingThreshold
      ? 0
      : 79;
  const totalAmount = cartSubtotal + shippingFee;

  const closeAll = () => {
    setIsCheckoutOpen(false);
    setError(null);
    if (step === "confirmed") {
      setStep("shipping");
      setConfirmedOrder(null);
    }
  };

  const verifyPaymentOnServer = async (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    paymentMethod: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Payment verification failed.");
        return;
      }
      setConfirmedOrder(data.order);
      clearCart();
      await refreshStore();
      setStep("confirmed");
    } catch {
      setError("Network error verifying payment.");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validCart.length === 0) {
      setError("Your cart has no available items. Please add a product first.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: validCart, customer }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create order.");
        setLoading(false);
        return;
      }

      if (data.mode === "razorpay") {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          setError("Could not load Razorpay Checkout script.");
          setLoading(false);
          return;
        }
        const rzp = new window.Razorpay({
          key: data.keyId,
          amount: data.amountInPaise,
          currency: data.currency,
          name: settings.brandName,
          description: `Order ${data.orderNumber}`,
          order_id: data.razorpayOrderId,
          prefill: {
            name: customer.name,
            email: customer.email,
            contact: customer.phone,
          },
          theme: { color: "#B82334" },
          handler: async (response: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            await verifyPaymentOnServer({
              ...response,
              paymentMethod: "Razorpay",
            });
          },
        });
        rzp.open();
        setLoading(false);
      } else {
        setPendingOrderData({
          razorpayOrderId: data.razorpayOrderId,
          orderNumber: data.orderNumber,
          totalAmount: data.totalAmount,
        });
        setStep("simulator");
        setLoading(false);
      }
    } catch {
      setError("Failed to start checkout.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]">
      <div className="relative bg-white w-full max-w-2xl rounded-md shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="px-6 py-4 bg-[#F9D8DF] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#B82334]" />
            <h2 className="text-base font-semibold text-[#222]">
              {step === "shipping" && "Checkout & Shipping Details"}
              {step === "simulator" && "Razorpay Secure Checkout (Test Mode)"}
              {step === "confirmed" && "Order Confirmed!"}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAll}
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 rounded bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: SHIPPING */}
          {step === "shipping" && (
            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#333] mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    value={customer.name}
                    onChange={(e) =>
                      setCustomer({ ...customer, name: e.target.value })
                    }
                    placeholder="Ananya Sharma"
                    className="w-full border border-neutral-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#B82334]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#333] mb-1">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={customer.email}
                    onChange={(e) =>
                      setCustomer({ ...customer, email: e.target.value })
                    }
                    placeholder="ananya@example.com"
                    className="w-full border border-neutral-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#B82334]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#333] mb-1">
                    Phone Number *
                  </label>
                  <input
                    required
                    value={customer.phone}
                    onChange={(e) =>
                      setCustomer({ ...customer, phone: e.target.value })
                    }
                    placeholder="+91 9876543210"
                    className="w-full border border-neutral-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#B82334]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#333] mb-1">
                    PIN Code *
                  </label>
                  <input
                    required
                    value={customer.pincode}
                    onChange={(e) =>
                      setCustomer({ ...customer, pincode: e.target.value })
                    }
                    placeholder="560038"
                    className="w-full border border-neutral-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#B82334]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#333] mb-1">
                  Street / Flat / Landmark *
                </label>
                <input
                  required
                  value={customer.address}
                  onChange={(e) =>
                    setCustomer({ ...customer, address: e.target.value })
                  }
                  placeholder="402 Blossom Residency, Indiranagar"
                  className="w-full border border-neutral-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#B82334]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#333] mb-1">
                    City *
                  </label>
                  <input
                    required
                    value={customer.city}
                    onChange={(e) =>
                      setCustomer({ ...customer, city: e.target.value })
                    }
                    placeholder="Bengaluru"
                    className="w-full border border-neutral-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#B82334]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#333] mb-1">
                    State *
                  </label>
                  <input
                    required
                    value={customer.state}
                    onChange={(e) =>
                      setCustomer({ ...customer, state: e.target.value })
                    }
                    placeholder="Karnataka"
                    className="w-full border border-neutral-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#B82334]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#333] mb-1">
                  Gift Note (Optional)
                </label>
                <input
                  value={customer.notes}
                  onChange={(e) =>
                    setCustomer({ ...customer, notes: e.target.value })
                  }
                  placeholder="Write a personal message to include in the parcel..."
                  className="w-full border border-neutral-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#B82334]"
                />
              </div>

              {/* Order Summary Box */}
              <div className="bg-[#FAF7F5] rounded p-4 border border-neutral-200 space-y-2 text-xs">
                <div className="font-semibold text-[#222] mb-1">
                  Order Summary ({validCart.reduce((s, i) => s + i.quantity, 0)}{" "}
                  items)
                </div>
                {validCart.map((item) => {
                  const p = products.find((x) => x.id === item.productId);
                  if (!p) return null;
                  return (
                    <div
                      key={`${item.productId}-${item.variant}-${item.customNote || ""}`}
                      className="flex justify-between gap-2 text-neutral-600"
                    >
                      <span>
                        {p.name} ({item.variant}) × {item.quantity}
                        {item.customNote && (
                          <span className="block text-[11px] text-[#8C1D2B]">
                            Custom Name: {item.customNote}
                          </span>
                        )}
                      </span>
                      <span className="font-medium text-[#222] shrink-0">
                        {formatINR(p.price * item.quantity)}
                      </span>
                    </div>
                  );
                })}
                <div className="border-t border-neutral-200 pt-2 flex justify-between text-neutral-600">
                  <span>Shipping</span>
                  <span>
                    {shippingFee === 0 ? "FREE" : formatINR(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-[#B82334]">
                  <span>Total Payable</span>
                  <span>{formatINR(totalAmount)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || validCart.length === 0}
                className="w-full bg-[#B82334] hover:bg-[#991B29] disabled:bg-neutral-300 text-white text-xs font-semibold uppercase tracking-wider py-3.5 rounded-[3px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {loading
                    ? "Creating Razorpay Order..."
                    : `Pay ${formatINR(totalAmount)} with Razorpay`}
                </span>
              </button>
            </form>
          )}

          {/* STEP 2: INTERACTIVE RAZORPAY TEST SIMULATOR */}
          {step === "simulator" && pendingOrderData && (
            <div className="space-y-5">
              <div className="bg-[#072654] text-white rounded-md p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-blue-200">
                    {settings.brandName} • {pendingOrderData.orderNumber}
                  </p>
                  <p className="text-xl font-bold mt-0.5">
                    {formatINR(pendingOrderData.totalAmount)}
                  </p>
                </div>
                <div className="text-right text-[11px] text-blue-200">
                  <span className="inline-block bg-white/15 px-2 py-0.5 rounded">
                    Razorpay Demo Simulator
                  </span>
                  <p className="mt-1">Add API keys in .env.local for live modal</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-2.5">
                  Select Payment Method
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: "UPI" as const, label: "UPI / GPay", icon: Smartphone },
                    { id: "Card" as const, label: "Debit / Credit", icon: CreditCard },
                    { id: "Netbanking" as const, label: "Netbanking", icon: Building2 },
                  ].map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSimMethod(m.id)}
                        className={`p-3 rounded border text-xs font-medium flex flex-col items-center gap-1.5 cursor-pointer ${
                          simMethod === m.id
                            ? "border-[#072654] bg-blue-50 text-[#072654]"
                            : "border-neutral-200 hover:border-neutral-400"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    verifyPaymentOnServer({
                      razorpay_order_id: pendingOrderData.razorpayOrderId,
                      razorpay_payment_id: `pay_demo_${Date.now()}`,
                      razorpay_signature: "demo_signature",
                      paymentMethod: `${simMethod} (Razorpay Demo)`,
                    })
                  }
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold uppercase tracking-wider py-3.5 rounded-[3px] cursor-pointer"
                >
                  {loading
                    ? "Verifying Signature..."
                    : `Simulate Payment Success (${simMethod})`}
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    setError(
                      "Simulated payment failure: Bank declined transaction. You can retry safely."
                    )
                  }
                  className="px-4 py-3.5 border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold uppercase tracking-wider rounded-[3px] cursor-pointer"
                >
                  Simulate Failure
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: CONFIRMED */}
          {step === "confirmed" && confirmedOrder && (
            <div className="text-center py-4 space-y-4">
              <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
              <div>
                <h3 className="text-xl font-semibold text-[#222]">
                  Thank you, {confirmedOrder.customerName}!
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 mt-1">
                  Your payment was verified and your handcrafted blooms are
                  queued for crafting.
                </p>
              </div>

              <div className="bg-[#FAF7F5] border border-neutral-200 rounded p-4 text-left text-xs space-y-1.5 max-w-md mx-auto">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Order Number</span>
                  <span className="font-bold text-[#B82334]">
                    {confirmedOrder.orderNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Payment ID</span>
                  <span className="font-mono text-[#222]">
                    {confirmedOrder.razorpayPaymentId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Amount Paid</span>
                  <span className="font-semibold">
                    {formatINR(confirmedOrder.totalAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Status</span>
                  <span className="font-semibold text-emerald-700">
                    {confirmedOrder.status}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeAll}
                  className="bg-[#B82334] hover:bg-[#991B29] text-white text-xs font-semibold uppercase tracking-wider px-6 py-2.5 rounded-[3px] cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
