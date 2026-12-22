"use client";

import React from "react";
import { Heart, ShoppingCart, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/components/ProductCard";

export default function WishlistDrawer() {
  const {
    wishlist,
    products,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    addToCart,
    setIsCartOpen,
  } = useStore();

  if (!isWishlistOpen) return null;

  const items = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]">
      <div
        className="fixed inset-0"
        onClick={() => setIsWishlistOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl z-10">
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between bg-[#F9D8DF]/40">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#B82334] fill-[#B82334]" />
            <h2 className="text-base font-semibold text-[#222]">
              Your Wish List ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsWishlistOpen(false)}
            className="p-1.5 rounded hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <Heart className="w-12 h-12 text-neutral-300 mb-3" />
              <p className="text-sm font-medium text-[#333]">
                No saved blooms yet
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                Tap the heart icon on any product to save it here.
              </p>
            </div>
          ) : (
            items.map((product) => (
              <div
                key={product.id}
                className="flex gap-3.5 pb-4 border-b border-neutral-100"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-20 h-20 object-cover rounded bg-[#F7F1E8]"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-medium text-[#222] truncate">
                      {product.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      className="text-neutral-400 hover:text-[#B82334] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-[#C63B2B] mt-1">
                    {formatINR(product.price)}
                  </p>
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() => {
                      addToCart(product);
                      setIsWishlistOpen(false);
                      setIsCartOpen(true);
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 bg-[#B82334] hover:bg-[#991B29] text-white text-[11px] font-semibold uppercase tracking-wider px-3 py-1.5 rounded-[3px] cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Move to Cart</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
