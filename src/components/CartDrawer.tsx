"use client";

import React from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/components/ProductCard";

export default function CartDrawer() {
  const {
    cart,
    products,
    settings,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
    setIsCheckoutOpen,
  } = useStore();

  if (!isCartOpen) return null;

  const freeThreshold = settings.freeShippingThreshold;
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / freeThreshold) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]">
      <div
        className="fixed inset-0"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl z-10">
        {/* Header */}
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between bg-[#F9D8DF]/40">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#B82334]" />
            <h2 className="text-base font-semibold text-[#222]">
              Your Shopping Cart
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 rounded hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="px-5 py-3 bg-[#FFF8F9] border-b border-neutral-100">
          <p className="text-xs text-[#333] mb-1.5">
            {remainingForFree === 0
              ? "Yay! You unlocked FREE shipping across India!"
              : `Add ${formatINR(remainingForFree)} more for FREE shipping`}
          </p>
          <div className="w-full h-1.5 bg-neutral-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#B82334] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-neutral-300 mb-3" />
              <p className="text-sm font-medium text-[#333]">
                Your cart is currently empty
              </p>
              <p className="text-xs text-neutral-500 mt-1 mb-5">
                Explore our handcrafted crochet bouquets &amp; gifts!
              </p>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="bg-[#B82334] text-white text-xs font-semibold uppercase tracking-wider px-5 py-2.5 rounded-[3px] cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;
              return (
                <div
                  key={`${item.productId}-${item.variant}-${item.customNote || ""}`}
                  className="flex gap-3.5 pb-4 border-b border-neutral-100"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-20 h-20 object-cover rounded bg-[#F7F1E8] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-medium text-[#222] truncate">
                        {product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(
                            item.productId,
                            item.variant,
                            item.customNote
                          )
                        }
                        className="text-neutral-400 hover:text-[#B82334] cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      {item.variant}
                    </p>
                    {item.customNote && (
                      <p className="text-[11px] text-[#8C1D2B] bg-[#FFF5F7] border border-[#F5DCE2] rounded px-2 py-1 mt-1">
                        Custom Name: {item.customNote}
                      </p>
                    )}
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center border border-neutral-300 rounded">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(
                              item.productId,
                              item.variant,
                              item.quantity - 1,
                              item.customNote
                            )
                          }
                          className="px-2 py-1 hover:bg-neutral-100 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(
                              item.productId,
                              item.variant,
                              Math.min(product.stock, item.quantity + 1),
                              item.customNote
                            )
                          }
                          className="px-2 py-1 hover:bg-neutral-100 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#C63B2B]">
                        {formatINR(product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Checkout Button */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-neutral-200 bg-white space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-600">Subtotal</span>
              <span className="font-semibold text-[#222]">
                {formatINR(cartSubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-neutral-500">
              <span>Shipping</span>
              <span>
                {remainingForFree === 0 ? "FREE" : formatINR(79)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                setIsCheckoutOpen(true);
              }}
              className="w-full bg-[#B82334] hover:bg-[#991B29] text-white text-xs font-semibold uppercase tracking-wider py-3.5 rounded-[3px] transition-colors cursor-pointer"
            >
              Proceed to Checkout •{" "}
              {formatINR(
                cartSubtotal + (remainingForFree === 0 ? 0 : 79)
              )}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
