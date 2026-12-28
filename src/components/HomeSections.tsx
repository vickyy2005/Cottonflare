"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Heart, Sparkles, Star, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import ProductCard from "@/components/ProductCard";
import { CustomerReview, Product } from "@/types/store";

function ProductCarouselSection({
  title,
  subtitle,
  products,
  viewAllHref,
  tinted = false,
}: {
  title: string;
  subtitle: string;
  products: Product[];
  viewAllHref: string;
  tinted?: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const width = scrollRef.current.clientWidth;
    scrollRef.current.scrollBy({
      left: dir === "left" ? -width * 0.8 : width * 0.8,
      behavior: "smooth",
    });
  };

  if (products.length === 0) return null;

  return (
    <section
      className={`py-10 relative ${
        tinted
          ? "bg-gradient-to-b from-[#FDF7F0] via-[#FCEFF2] to-[#FDF7F0]"
          : "bg-[#FDF7F0]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
        <div className="text-center mb-7">
          <div className="flex items-center justify-center gap-3 sm:gap-5">
            <span className="hidden sm:block h-px w-12 bg-gradient-to-r from-transparent to-[#E66B4F]/50" />
            <h2 className="text-lg sm:text-2xl font-bold text-[#222222] tracking-tight">
              {title}
            </h2>
            <span className="hidden sm:block h-px w-12 bg-gradient-to-l from-transparent to-[#E66B4F]/50" />
          </div>
          <p className="text-xs text-neutral-500 mt-1">{subtitle}</p>
        </div>

        <div className="relative group/carousel">
          {/* Left Frosted Circle Arrow */}
          <button
            type="button"
            onClick={() => scrollBy("left")}
            aria-label={`Previous ${title}`}
            className="hidden sm:flex absolute -left-3 top-[40%] -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/85 backdrop-blur-md border border-white text-[#333] hover:bg-[#B82334] hover:text-white items-center justify-center shadow-md transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Horizontal Grid / Snap Carousel */}
          <div
            ref={scrollRef}
            className="flex gap-5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory py-2 px-1"
          >
            {products.map((product) => (
              <div
                key={product.id}
                className="snap-start shrink-0 w-[72%] sm:w-[46%] md:w-[31%] lg:w-[23.6%]"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>

          {/* Right Frosted Circle Arrow */}
          <button
            type="button"
            onClick={() => scrollBy("right")}
            aria-label={`Next ${title}`}
            className="hidden sm:flex absolute -right-3 top-[40%] -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/85 backdrop-blur-md border border-white text-[#333] hover:bg-[#B82334] hover:text-white items-center justify-center shadow-md transition-all cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-7 flex justify-center">
          <Link
            href={viewAllHref}
            className="group/btn inline-flex items-center gap-2 bg-white/80 backdrop-blur-md border border-[#B82334]/35 hover:bg-[#B82334] text-[#B82334] hover:text-white text-xs font-semibold uppercase tracking-wider px-7 py-2.5 rounded-full shadow-xs hover:shadow-md transition-all"
          >
            <span>View All {title}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function HomeSections() {
  const { categories, products, reviews, settings } = useStore();
  const catScrollRef = useRef<HTMLDivElement>(null);
  const reviewScrollRef = useRef<HTMLDivElement>(null);
  const [isPausedCats, setIsPausedCats] = useState(false);
  const [isPausedReviews, setIsPausedReviews] = useState(false);
  const [activeReview, setActiveReview] = useState<CustomerReview | null>(null);

  const bestSellers = products.filter(
    (p) => p.isBestSeller || p.sectionTag === "best-sellers"
  );
  const jumboBouquets = products.filter(
    (p) =>
      p.sectionTag === "jumbo-bouquets" ||
      p.categorySlug === "bouquets" ||
      p.categorySlug === "jumbo-bouquets"
  );
  const hairAccessories = products.filter(
    (p) =>
      p.sectionTag === "hair-accessories" ||
      p.categorySlug === "hair-accessories"
  );

  useEffect(() => {
    const el = catScrollRef.current;
    if (!el || categories.length === 0) return;

    let frameId = 0;
    let lastTime = performance.now();
    const speedPxPerMs = 0.025;

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;

      if (!isPausedCats && el.scrollWidth > el.clientWidth) {
        el.scrollLeft += dt * speedPxPerMs;
        const half = el.scrollWidth / 2;
        if (el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPausedCats, categories.length]);

  const scrollCategories = (dir: "left" | "right") => {
    const el = catScrollRef.current;
    if (!el) return;
    const half = el.scrollWidth / 2;
    if (dir === "left" && el.scrollLeft < 280 && half > 0) {
      el.scrollLeft += half;
    }
    el.scrollBy({
      left: dir === "left" ? -280 : 280,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const el = reviewScrollRef.current;
    if (!el || reviews.length === 0) return;

    let frameId = 0;
    let lastTime = performance.now();
    const speedPxPerMs = 0.045;

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;

      if (!isPausedReviews && el.scrollWidth > el.clientWidth) {
        el.scrollLeft += dt * speedPxPerMs;
        const half = el.scrollWidth / 2;
        if (el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPausedReviews, reviews.length]);

  const scrollReviews = (dir: "left" | "right") => {
    const el = reviewScrollRef.current;
    if (!el) return;
    const half = el.scrollWidth / 2;
    if (dir === "left" && el.scrollLeft < 320 && half > 0) {
      el.scrollLeft += half;
    }
    el.scrollBy({
      left: dir === "left" ? -315 : 315,
      behavior: "smooth",
    });
  };

  return (
    <div className="bg-[#FDF7F0]">
      {/* 1. SHOP BY COLLECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FCEEF1] via-[#FDF6F1] to-[#FDF7F0] pt-9 pb-8">
        {/* Ambient Decorative Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 left-1/4 w-72 h-72 rounded-full bg-[#F9D8DF]/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 right-1/4 w-64 h-64 rounded-full bg-[#F6C945]/15 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          {/* Refined Section Title */}
          <div className="text-center mb-7">
            <span className="inline-flex items-center gap-1.5 bg-white/75 backdrop-blur-md border border-[#F3C5CE] text-[#B82334] text-[10px] font-semibold uppercase tracking-[0.2em] px-3.5 py-1 rounded-full shadow-xs mb-2.5">
              <Sparkles className="w-3 h-3" />
              <span>Handcrafted Collections</span>
            </span>
            <div className="flex items-center justify-center gap-3 sm:gap-5">
              <span className="hidden sm:block h-px w-14 bg-gradient-to-r from-transparent to-[#E66B4F]/60" />
              <h2 className="text-base sm:text-xl font-bold tracking-[0.16em] uppercase text-[#222222]">
                Shop By Collection
              </h2>
              <span className="hidden sm:block h-px w-14 bg-gradient-to-l from-transparent to-[#E66B4F]/60" />
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              Forever crochet blooms, gift hampers &amp; keepsakes made by hand
            </p>
          </div>

          <div
            className="relative"
            onMouseEnter={() => setIsPausedCats(true)}
            onMouseLeave={() => setIsPausedCats(false)}
            onTouchStart={() => setIsPausedCats(true)}
            onTouchEnd={() => setIsPausedCats(false)}
          >
            <button
              type="button"
              onClick={() => scrollCategories("left")}
              aria-label="Scroll collections left"
              className="hidden sm:flex absolute -left-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/85 backdrop-blur-md border border-white shadow-md items-center justify-center text-[#333] hover:bg-[#B82334] hover:text-white transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={catScrollRef}
              className="flex items-stretch gap-4 sm:gap-5 overflow-x-auto no-scrollbar px-2 sm:px-6 py-2"
            >
              {[...categories, ...categories].map((cat, loopIdx) => {
                const count = products.filter(
                  (p) => p.categorySlug === cat.slug
                ).length;
                return (
                  <Link
                    key={`${cat.id}-${loopIdx}`}
                    href={`/catalogue?category=${encodeURIComponent(cat.slug)}`}
                    className="group flex flex-col items-center shrink-0 w-36 sm:w-40 text-center bg-white/75 hover:bg-white/95 backdrop-blur-md border border-white/90 rounded-2xl p-3 sm:p-3.5 shadow-[0_6px_22px_rgba(184,35,52,0.06)] hover:shadow-[0_12px_28px_rgba(184,35,52,0.14)] hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="w-20 h-20 sm:w-[86px] sm:h-[86px] rounded-full p-[2.5px] bg-gradient-to-tr from-[#E66B4F] via-[#F29C79] to-[#B82334] shadow-sm">
                      <div className="w-full h-full rounded-full overflow-hidden bg-[#FAF3EB] border-2 border-white">
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                    </div>
                    <span className="mt-2.5 text-xs font-semibold text-[#222222] group-hover:text-[#B82334] transition-colors leading-snug">
                      {cat.name}
                    </span>
                    <span className="mt-0.5 text-[10px] text-neutral-500 group-hover:text-[#B82334]/80 transition-colors">
                      {count > 0 ? `${count} ${count === 1 ? "item" : "items"}` : "Explore"}
                    </span>
                  </Link>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollCategories("right")}
              aria-label="Scroll collections right"
              className="hidden sm:flex absolute -right-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/85 backdrop-blur-md border border-white shadow-md items-center justify-center text-[#333] hover:bg-[#B82334] hover:text-white transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. Best Sellers Carousel */}
      <ProductCarouselSection
        title="Best Sellers"
        subtitle="Customer-favorite crochet bundles & gifts loved across India"
        products={bestSellers}
        viewAllHref="/catalogue?filter=best-sellers"
      />

      {/* 3. Bouquets Carousel */}
      <ProductCarouselSection
        title="Bouquets"
        subtitle="Statement handmade bouquets wrapped in luxury satin & craft paper"
        products={jumboBouquets}
        viewAllHref="/catalogue?category=bouquets"
        tinted
      />

      {/* 4. Hair Accessories Carousel */}
      <ProductCarouselSection
        title="Hair Accessories"
        subtitle="Reusable floral gajras & crochet claw clips with zero wilting"
        products={hairAccessories}
        viewAllHref="/catalogue?category=hair-accessories"
      />

      {/* 5. Founder Story Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-6 sm:p-10 border border-white shadow-[0_12px_34px_rgba(184,35,52,0.07)] grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="md:col-span-5">
            <div className="overflow-hidden rounded-2xl border-4 border-white shadow-md bg-[#FAF5EF]">
              <img
                src={settings.founderImage}
                alt={settings.founderName}
                className="w-full aspect-[4/4.3] object-cover object-top"
              />
            </div>
          </div>
          <div className="md:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 bg-[#FCEEF1] text-[#B82334] text-[10px] font-semibold uppercase tracking-[0.18em] px-3 py-1 rounded-full">
              <Heart className="w-3 h-3 fill-[#B82334]" />
              <span>Our Story</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#B82334]">
              {settings.founderTitle}
            </h2>
            <p className="text-sm text-[#3A2B2F] leading-relaxed whitespace-pre-line">
              {settings.founderStory}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <p
                className="text-2xl text-[#222222]"
                style={{ fontFamily: "var(--font-great-vibes)" }}
              >
                {settings.founderName}
              </p>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B82334] hover:underline"
              >
                <span>Read More About Us</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Customer Love / Instagram DM Strip */}
      <section
        id="customer-love"
        className="relative overflow-hidden bg-gradient-to-b from-[#FDF7F0] via-[#FCEEF2] to-[#FDF7F0] py-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-8 left-1/3 w-80 h-80 rounded-full bg-[#F9D8DF]/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 right-1/4 w-72 h-72 rounded-full bg-[#F6C945]/15 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1.5 bg-white/80 backdrop-blur-md border border-[#F3C5CE] text-[#B82334] text-[10px] font-semibold uppercase tracking-[0.18em] px-3.5 py-1 rounded-full shadow-xs mb-2.5">
              <Heart className="w-3 h-3 fill-[#B82334]" />
              <span>Customer Love • 4.9★ Rated</span>
            </span>
            <div className="flex items-center justify-center gap-3 sm:gap-5">
              <span className="hidden sm:block h-px w-12 bg-gradient-to-r from-transparent to-[#E66B4F]/50" />
              <h2 className="text-lg sm:text-2xl font-bold text-[#222222] tracking-tight">
                Loved by Our Community
              </h2>
              <span className="hidden sm:block h-px w-12 bg-gradient-to-l from-transparent to-[#E66B4F]/50" />
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              Real DMs &amp; unboxing moments from happy Cotton Flare customers
            </p>
          </div>

          <div
            className="relative"
            onMouseEnter={() => setIsPausedReviews(true)}
            onMouseLeave={() => setIsPausedReviews(false)}
            onTouchStart={() => setIsPausedReviews(true)}
            onTouchEnd={() => setIsPausedReviews(false)}
          >
            <button
              type="button"
              onClick={() => scrollReviews("left")}
              aria-label="Previous customer review"
              className="hidden sm:flex absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/85 backdrop-blur-md border border-white text-[#333] hover:bg-[#B82334] hover:text-white items-center justify-center shadow-md transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={reviewScrollRef}
              className="flex gap-5 overflow-x-auto no-scrollbar py-2 px-1"
            >
              {[...reviews, ...reviews].map((rev, loopIdx) => (
                <button
                  key={`${rev.id}-${loopIdx}`}
                  type="button"
                  onClick={() => setActiveReview(rev)}
                  className="group text-left shrink-0 w-[250px] sm:w-[270px] bg-[#141418]/95 hover:bg-[#191920] backdrop-blur-xl rounded-2xl overflow-hidden border border-white/15 shadow-[0_10px_28px_rgba(0,0,0,0.25)] hover:shadow-[0_18px_40px_rgba(0,0,0,0.38)] hover:-translate-y-1 transition-all duration-300 flex flex-col cursor-pointer"
                >
                  <div className="relative w-full aspect-[3/4.6] bg-[#0E0E13] overflow-hidden">
                    <img
                      src={rev.productImage}
                      alt={`Customer review - ${rev.customerName}`}
                      className="w-full h-full object-contain bg-[#101015] transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-0.5 bg-black/70 backdrop-blur-md border border-white/15 px-2 py-0.5 rounded-full shadow-xs">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-2.5 h-2.5 text-[#F59E0B] fill-[#F59E0B]"
                        />
                      ))}
                    </div>
                    <span className="absolute bottom-2.5 right-2.5 bg-black/70 backdrop-blur-md border border-white/15 text-[#F9D8DF] text-[10px] font-semibold px-2.5 py-0.5 rounded-full shadow-xs">
                      Verified Order
                    </span>
                  </div>

                  <div className="px-3.5 py-2.5 border-t border-white/10 bg-[#18181F] flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold text-white truncate">
                      {rev.customerName}
                    </p>
                    <span className="text-[10px] text-neutral-400 shrink-0">
                      Tap to view
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollReviews("right")}
              aria-label="Next customer review"
              className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/85 backdrop-blur-md border border-white text-[#333] hover:bg-[#B82334] hover:text-white items-center justify-center shadow-md transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Review Screenshot Lightbox */}
      {activeReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div
            className="fixed inset-0"
            onClick={() => setActiveReview(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md bg-[#141418] border border-white/15 rounded-2xl overflow-hidden shadow-2xl">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 bg-[#1B1B22]">
              <p className="text-xs font-semibold text-white truncate">
                {activeReview.customerName}
              </p>
              <button
                type="button"
                onClick={() => setActiveReview(null)}
                aria-label="Close review"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 bg-[#0E0E13] max-h-[80vh] overflow-y-auto flex justify-center">
              <img
                src={activeReview.productImage}
                alt={activeReview.customerName}
                className="w-full h-auto max-h-[74vh] object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
