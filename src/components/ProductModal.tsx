"use client";

import React, { useEffect, useState } from "react";
import { ChevronDown, Heart, MessageCircle, Minus, Plus, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/components/ProductCard";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export default function ProductModal() {
  const {
    selectedProduct,
    setSelectedProduct,
    addToCart,
    toggleWishlist,
    isWishlisted,
    setIsCartOpen,
    setIsCheckoutOpen,
  } = useStore();

  const [activeImage, setActiveImage] = useState("");
  const [selectedVariant, setSelectedVariant] = useState("");
  const [customNote, setCustomNote] = useState("");
  const [qty, setQty] = useState(1);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (selectedProduct) {
      setActiveImage(selectedProduct.image);
      setSelectedVariant(selectedProduct.variants[0] || "Standard");
      setCustomNote("");
      setQty(1);
      setShowDetails(false);
    }
  }, [selectedProduct]);

  if (!selectedProduct) return null;

  const isHandkerchief = selectedProduct.categorySlug === "handkerchiefs";
  const nameNote = isHandkerchief ? customNote.trim() : "";
  const outOfStock = selectedProduct.stock <= 0;
  const wishlisted = isWishlisted(selectedProduct.id);
  const gallery =
    selectedProduct.images.length > 0
      ? selectedProduct.images
      : [selectedProduct.image];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]">
      <div
        className="fixed inset-0"
        onClick={() => setSelectedProduct(null)}
        aria-hidden="true"
      />
      <div className="relative bg-[#FDF7F0] w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden z-10 max-h-[92vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 border border-white/80">
        <button
          type="button"
          onClick={() => setSelectedProduct(null)}
          aria-label="Close modal"
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white shadow flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Image Gallery */}
        <div className="bg-[#FAF2E8] p-5 flex flex-col gap-3">
          <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-white">
            <img
              src={activeImage || selectedProduct.image}
              alt={selectedProduct.name}
              className="w-full h-full object-cover"
            />
            {selectedProduct.discountPercent > 0 && (
              <span className="absolute top-3 left-3 bg-gradient-to-r from-[#DA3818] to-[#B82334] text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm">
                {selectedProduct.discountPercent}% OFF
              </span>
            )}
            {outOfStock && (
              <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px] flex items-center justify-center">
                <span className="bg-white/95 text-[#222] text-xs font-semibold px-4 py-1.5 rounded-full uppercase tracking-wider shadow">
                  Out of Stock
                </span>
              </div>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {gallery.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`w-16 h-16 shrink-0 rounded-lg overflow-hidden border-2 cursor-pointer ${
                    activeImage === img
                      ? "border-[#B82334]"
                      : "border-transparent"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${selectedProduct.name} ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Product Details */}
        <div className="p-6 bg-white flex flex-col justify-between gap-5">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-[#E66B4F] font-semibold">
              {selectedProduct.categorySlug.replace("-", " ")}
            </p>
            <h2 className="text-xl font-semibold text-[#222] mt-1">
              {selectedProduct.name}
            </h2>

            <div className="mt-2.5 flex flex-wrap items-center gap-3">
              <span className="text-xl font-bold text-[#C63B2B]">
                {formatINR(selectedProduct.price)}
              </span>
              {selectedProduct.originalPrice > selectedProduct.price && (
                <span className="text-sm text-neutral-400 line-through">
                  {formatINR(selectedProduct.originalPrice)}
                </span>
              )}
              {outOfStock ? (
                <span className="bg-red-100 text-red-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
                  Out of Stock
                </span>
              ) : selectedProduct.stock <= 5 ? (
                <span className="bg-amber-100 text-amber-800 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                  Only {selectedProduct.stock} left
                </span>
              ) : (
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                  In Stock ({selectedProduct.stock})
                </span>
              )}
            </div>

            <p className="mt-3 text-xs sm:text-sm text-neutral-600 leading-relaxed">
              {selectedProduct.description}
            </p>

            {/* Expandable Product Specifications & About This Item */}
            {(selectedProduct.specs?.length ||
              selectedProduct.highlights?.length) && (
              <div className="mt-3 border border-[#EFE6DE] rounded-xl bg-[#FDF7F0]/60 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowDetails((v) => !v)}
                  className="w-full px-3.5 py-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#8C1D2B] hover:bg-[#FCEEF1]/50 transition-colors cursor-pointer"
                >
                  <span>Product Details &amp; About This Item</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      showDetails ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {showDetails && (
                  <div className="px-3.5 pb-3 pt-1 space-y-3 border-t border-[#EFE6DE] text-xs text-neutral-700">
                    {selectedProduct.specs &&
                      selectedProduct.specs.length > 0 && (
                        <dl className="grid grid-cols-1 gap-1.5 pt-1">
                          {selectedProduct.specs.map((spec) => (
                            <div
                              key={spec.label}
                              className="flex gap-2 text-[11px] leading-snug"
                            >
                              <dt className="font-semibold text-[#222] min-w-[92px] shrink-0">
                                {spec.label}:
                              </dt>
                              <dd className="text-neutral-600">{spec.value}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    {selectedProduct.highlights &&
                      selectedProduct.highlights.length > 0 && (
                        <ul className="space-y-1.5 list-disc pl-4 text-[11px] leading-relaxed text-neutral-600">
                          {selectedProduct.highlights.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      )}
                  </div>
                )}
              </div>
            )}

            {/* Variants */}
            {selectedProduct.variants.length > 0 && (
              <div className="mt-4">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#333] mb-1.5">
                  Style Option
                </label>
                <div className="flex flex-wrap gap-2">
                  {selectedProduct.variants.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                        selectedVariant === v
                          ? "border-[#B82334] bg-[#FFF2F4] text-[#B82334] font-medium"
                          : "border-neutral-300 text-neutral-700 hover:border-neutral-500"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Name (Handkerchiefs only) */}
            {isHandkerchief && (
              <div className="mt-4">
                <label
                  htmlFor="custom-req-input"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-[#333] mb-1.5"
                >
                  Custom Name / Initial
                </label>
                <input
                  id="custom-req-input"
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Enter name or initial to embroider..."
                  className="w-full rounded-xl border border-neutral-300 bg-[#FDF7F0]/60 px-3 py-2 text-xs text-[#222] placeholder:text-neutral-400 focus:outline-none focus:border-[#B82334] focus:bg-white transition-colors"
                />
              </div>
            )}

            {/* Quantity */}
            <div className="mt-4 flex items-center gap-3">
              <div className="inline-flex items-center border border-neutral-300 rounded-lg">
                <button
                  type="button"
                  disabled={outOfStock || qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-1.5 hover:bg-neutral-100 disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm font-medium">
                  {outOfStock ? 0 : qty}
                </span>
                <button
                  type="button"
                  disabled={outOfStock || qty >= selectedProduct.stock}
                  onClick={() =>
                    setQty((q) =>
                      Math.min(Math.max(1, selectedProduct.stock), q + 1)
                    )
                  }
                  className="px-3 py-1.5 hover:bg-neutral-100 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              {!outOfStock && selectedProduct.stock <= 5 && (
                <span className="text-[11px] text-amber-700 font-medium">
                  Max {selectedProduct.stock} available
                </span>
              )}
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-neutral-100">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => {
                  addToCart(selectedProduct, selectedVariant, qty, nameNote);
                  setSelectedProduct(null);
                  setIsCartOpen(true);
                }}
                className="flex-1 border border-[#B82334] bg-[#FFF5F7] hover:bg-[#FCEEF1] disabled:border-neutral-300 disabled:bg-neutral-100 disabled:text-neutral-400 disabled:cursor-not-allowed text-[#B82334] text-xs font-semibold uppercase tracking-wider py-3 rounded-xl transition-colors cursor-pointer"
              >
                {outOfStock ? "OUT OF STOCK" : "ADD TO CART"}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(selectedProduct.id)}
                className={`px-3.5 border rounded-xl cursor-pointer ${
                  wishlisted
                    ? "border-[#B82334] text-[#B82334] bg-[#FFF2F4]"
                    : "border-neutral-300 text-neutral-600 hover:border-neutral-500"
                }`}
                aria-label="Save to wishlist"
              >
                <Heart
                  className={`w-4 h-4 ${wishlisted ? "fill-current" : ""}`}
                />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                addToCart(selectedProduct, selectedVariant, qty, nameNote);
                setSelectedProduct(null);
                setIsCheckoutOpen(true);
              }}
              className="w-full bg-gradient-to-r from-[#B82334] to-[#E65A4F] hover:from-[#991B29] hover:to-[#C94338] disabled:from-neutral-300 disabled:to-neutral-300 disabled:cursor-not-allowed text-white text-xs font-semibold uppercase tracking-wider py-3 rounded-xl shadow-sm transition-all cursor-pointer"
            >
              {outOfStock ? "OUT OF STOCK" : "BUY NOW"}
            </button>

            <a
              href={getWhatsAppUrl(
                `Hi Cotton Flare! I'd like to connect on WhatsApp for:\nProduct: ${
                  selectedProduct.name
                }\nStyle Option: ${selectedVariant}\nQuantity: ${qty}\nPrice: ${formatINR(
                  selectedProduct.price * qty
                )}${nameNote ? `\nCustom Name: ${nameNote}` : ""}`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full border border-[#25D366]/60 bg-[#ECFDF3] hover:bg-[#DCFCE7] text-[#15803D] text-xs font-semibold uppercase tracking-wider py-3 rounded-xl transition-colors inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Connect on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
