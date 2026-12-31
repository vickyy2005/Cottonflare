"use client";

import React from "react";
import { Heart, ShoppingBag } from "lucide-react";
import { Product } from "@/types/store";
import { useStore } from "@/context/StoreContext";

export function formatINR(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted, setSelectedProduct } =
    useStore();
  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;

  return (
    <div
      onClick={() => setSelectedProduct(product)}
      className="group flex flex-col rounded-2xl bg-white/85 backdrop-blur-md border border-[#F3E3E7] p-3 shadow-[0_6px_24px_rgba(184,35,52,0.06)] hover:shadow-[0_14px_34px_rgba(184,35,52,0.14)] hover:-translate-y-1 transition-all duration-300 cursor-pointer"
    >
      {/* Square Product Image Container */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F7F1E8]">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Discount Badge */}
        {product.discountPercent > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-gradient-to-r from-[#DA3818] to-[#B82334] text-white text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide shadow-sm">
            {product.discountPercent}% OFF
          </span>
        )}

        {/* Quick Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label="Toggle wishlist"
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-sm backdrop-blur-md border ${
            wishlisted
              ? "bg-[#B82334] border-[#B82334] text-white opacity-100"
              : "bg-white/80 border-white text-[#333] opacity-90 sm:opacity-0 group-hover:opacity-100 hover:bg-white hover:text-[#B82334]"
          } cursor-pointer`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? "fill-current" : ""}`} />
        </button>

        {outOfStock ? (
          <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px] flex items-center justify-center">
            <span className="bg-white/95 text-[#222] text-xs font-semibold px-3.5 py-1 rounded-full uppercase tracking-wider shadow">
              Out of Stock
            </span>
          </div>
        ) : (
          product.stock <= 5 && (
            <span className="absolute bottom-2.5 right-2.5 bg-amber-100/95 text-amber-900 border border-amber-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
              Only {product.stock} left
            </span>
          )
        )}
      </div>

      {/* Product Info */}
      <div className="pt-3.5 pb-3 text-center flex-1 flex flex-col justify-between px-1">
        <div>
          <span className="text-[10px] uppercase tracking-[0.14em] text-[#B82334]/75 font-semibold">
            {product.categorySlug.replace("-", " ")}
          </span>
          <h3
            className="mt-0.5 block w-full text-[13px] sm:text-[14px] font-semibold text-[#222222] group-hover:text-[#B82334] transition-colors line-clamp-1"
            title={product.name}
          >
            {product.name}
          </h3>
        </div>

        <div className="mt-2 flex items-center justify-center gap-2 text-[13px]">
          {product.originalPrice > product.price && (
            <span className="text-[#999999] line-through text-xs">
              {formatINR(product.originalPrice)}
            </span>
          )}
          <span className="font-bold text-[#C63B2B] text-[14px]">
            {formatINR(product.price)}
          </span>
        </div>
      </div>

      {/* Rounded Gradient ADD TO CART Button */}
      <button
        type="button"
        disabled={outOfStock}
        onClick={(e) => {
          e.stopPropagation();
          addToCart(product);
        }}
        className="w-full bg-gradient-to-r from-[#B82334] to-[#CE2C3E] hover:from-[#991B29] hover:to-[#B82334] disabled:from-neutral-300 disabled:to-neutral-300 disabled:cursor-not-allowed text-white text-[11px] font-semibold uppercase tracking-wider py-2.5 rounded-xl shadow-xs hover:shadow transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <ShoppingBag className="w-3.5 h-3.5" />
        <span>{outOfStock ? "OUT OF STOCK" : "ADD TO CART"}</span>
      </button>
    </div>
  );
}
