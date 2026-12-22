"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Menu, Search, ShoppingCart, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const NAV_ITEMS = [
  { label: "HOME", href: "/" },
  { label: "CATALOGUE", href: "/catalogue" },
  { label: "CONTACT", href: "/contact" },
  { label: "ABOUT US", href: "/about" },
];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const {
    settings,
    products,
    cartCount,
    wishlist,
    setIsCartOpen,
    setIsWishlistOpen,
    setSelectedProduct,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categorySlug.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [searchQuery, products]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDropdown(false);
    const q = searchQuery.trim();
    router.push(q ? `/catalogue?q=${encodeURIComponent(q)}` : "/catalogue");
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F9D8DF]/75 backdrop-blur-xl backdrop-saturate-150 border-b border-white/60 shadow-[0_8px_32px_rgba(184,35,52,0.08)] text-[#222222] transition-all">
      {/* Subtle Top Glass Sheen */}
      <div className="bg-gradient-to-b from-white/35 via-white/10 to-transparent">
        {/* Main Header Row */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 pb-2.5 grid grid-cols-[1fr_auto] md:grid-cols-12 items-center gap-2 sm:gap-3 md:gap-4">
          {/* Brand Logo (Left) */}
          <div className="md:col-span-3 flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-full bg-white/50 hover:bg-white/80 border border-white/70 backdrop-blur-md transition-colors shrink-0 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>

            <Link href="/" className="flex items-center gap-2 min-w-0 group">
              <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white border border-white/90 shadow-sm overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
                <img
                  src="/images/cotton-flare-logo.png"
                  alt={`${settings.brandName} logo`}
                  className="w-full h-full object-cover"
                />
              </span>
              <span
                className="text-[25px] sm:text-[32px] lg:text-[38px] leading-none tracking-wide text-[#222222] group-hover:text-[#B82334] transition-colors whitespace-nowrap truncate"
                style={{ fontFamily: "var(--font-great-vibes)" }}
              >
                {settings.brandName}
              </span>
            </Link>
          </div>

          {/* Center Frosted Search Bar */}
          <div className="col-span-2 md:col-span-6 order-3 md:order-2 w-full relative">
            <form
              onSubmit={handleSearchSubmit}
              className="flex w-full bg-white/80 hover:bg-white/95 focus-within:bg-white backdrop-blur-md rounded-full overflow-hidden shadow-[0_2px_14px_rgba(0,0,0,0.06)] border border-white/90 focus-within:ring-2 focus-within:ring-[#B82334]/20 transition-all p-1"
            >
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowDropdown(true);
                }}
                placeholder="Search crochet bouquets, pots, gajras..."
                className="flex-1 bg-transparent px-4 py-1.5 text-sm text-[#222222] placeholder:text-[#7A6B6E] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="bg-[#F6C945] hover:bg-[#EBB92E] text-[#222222] px-5 py-2 rounded-full flex items-center justify-center transition-colors shadow-xs cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {/* Frosted Instant Search Suggestions */}
            {showDropdown && suggestions.length > 0 && (
              <div className="absolute left-2 right-2 top-full mt-2 bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/80 z-50 overflow-hidden">
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseDown={() => {
                      setSelectedProduct(item);
                      setShowDropdown(false);
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-[#F9D8DF]/35 text-left border-b border-neutral-200/60 last:border-0 transition-colors cursor-pointer"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-10 h-10 object-cover rounded-lg bg-[#F7F1E8]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-[#222] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#C63B2B] font-semibold">
                        Rs. {item.price.toFixed(2)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Frosted Pill Actions: Wish Lists & Cart */}
          <div className="md:col-span-3 order-2 md:order-3 flex items-center justify-end gap-1.5 sm:gap-2.5 text-xs shrink-0">
            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              className="inline-flex items-center gap-1.5 bg-white/50 hover:bg-white/85 backdrop-blur-md border border-white/75 px-2.5 sm:px-3.5 py-2 rounded-full shadow-xs hover:text-[#B82334] transition-all cursor-pointer"
            >
              <Heart className="w-4 h-4 stroke-[1.75]" />
              <span className="hidden sm:inline font-medium">Wish Lists</span>
              {wishlist.length > 0 && (
                <span className="bg-[#B82334] text-white text-[10px] font-semibold px-1.5 py-0.2 rounded-full min-w-[18px] text-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-1.5 sm:gap-2 bg-white/60 hover:bg-white/90 backdrop-blur-md border border-white/85 px-2.5 sm:px-3.5 py-2 rounded-full shadow-xs hover:text-[#B82334] transition-all cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 stroke-[1.75]" />
              <span className="hidden sm:inline font-medium">Cart</span>
              <span className="bg-[#B82334] text-white text-[10px] font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center leading-none">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Centered Frosted Pill Navigation Bar */}
        <nav
          className={`${
            mobileMenuOpen ? "block" : "hidden"
          } md:block border-t border-white/40 md:border-t-0`}
        >
          <ul className="max-w-7xl mx-auto px-4 sm:px-6 pb-3 pt-1 flex flex-col md:flex-row md:items-center md:justify-center gap-1.5 md:gap-3 text-[11px] sm:text-[12px] font-semibold tracking-wider uppercase text-[#222222]">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`inline-block px-4 py-1.5 rounded-full transition-all ${
                      isActive
                        ? "bg-white/75 text-[#B82334] border border-white/85 shadow-xs backdrop-blur-md"
                        : "hover:bg-white/45 hover:text-[#B82334] border border-transparent"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
