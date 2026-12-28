"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  FileText,
  Gift,
  Heart,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

const CRAFT_STEPS = [
  {
    step: "01",
    title: "Choose Your Palette",
    desc: "Select classic crimson, sunny yellow, pastel lilac, or share your own custom yarn shades.",
    icon: Palette,
  },
  {
    step: "02",
    title: "Crocheted Loop by Loop",
    desc: "Our artisans stitch every petal, leaf, and stem by hand using soft combed cotton yarn.",
    icon: Sparkles,
  },
  {
    step: "03",
    title: "Wrapped & Personalized",
    desc: "Finished in satin ribbons, craft newsprint, and paired with your handwritten gift note.",
    icon: Gift,
  },
  {
    step: "04",
    title: "Cushioned Pan-India Dispatch",
    desc: "Packed securely in sturdy keepsake boxes so every bloom arrives photo-ready.",
    icon: Truck,
  },
];

const FAQS = [
  {
    q: "Can I customize bouquet colors, flower count, or wrapping paper?",
    a: "Yes! On embroidered handkerchiefs, you can enter your custom Name / Initial directly in the product details modal before adding to cart or buying. For custom bouquet colors or bulk requests, connect with us directly on WhatsApp.",
  },
  {
    q: "How long do crochet flowers last and how do I clean them?",
    a: "Unlike real flowers, crochet blooms never wilt and last for years. Simply dust them gently with a soft dry brush or cool hair-dryer breeze whenever needed.",
  },
  {
    q: "Do you take bulk orders for weddings, haldi, or corporate gifting?",
    a: "Absolutely! We craft custom lotus/rose gajras, mini sunflower pots, and gift hampers for weddings and events. Reach out via our Contact page with your date and quantity.",
  },
  {
    q: "What if my parcel gets damaged during shipping?",
    a: "If anything arrives damaged, send us an unboxing video within 48 hours of delivery and we’ll arrange a free replacement or full Razorpay refund right away.",
  },
];

export default function AboutPage() {
  const { settings } = useStore();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="bg-gradient-to-b from-[#FCEEF1]/55 via-[#FDF7F0] to-[#FDF7F0] py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-14">
        {/* Top Section Header */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 bg-white/80 backdrop-blur-md border border-[#F3C5CE] text-[#B82334] text-[10px] font-semibold uppercase tracking-[0.2em] px-3.5 py-1 rounded-full shadow-xs mb-3">
            <Heart className="w-3 h-3 fill-[#B82334]" />
            <span>Our Story &amp; Craft</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#222222] tracking-tight">
            Blooms Crafted to Stay Forever
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 mt-2">
            Every bouquet, pot, and hair accessory at {settings.brandName} is
            hand-crocheted loop by loop with soft cotton yarn and love.
          </p>
        </div>

        {/* Studio Highlights Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { value: "2,500+", label: "Blooms Gifted Across India" },
            { value: "100%", label: "Hand-Crocheted Cotton Yarn" },
            { value: "4.9 ★", label: "Average Customer Rating" },
            { value: "Custom", label: "Colors, Wraps & Notes" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white/75 backdrop-blur-md border border-white rounded-2xl p-4 text-center shadow-[0_6px_22px_rgba(184,35,52,0.05)]"
            >
              <p className="text-xl sm:text-2xl font-bold text-[#B82334]">
                {stat.value}
              </p>
              <p className="text-[11px] sm:text-xs text-neutral-600 mt-0.5">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Frosted Glass Brand Story Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-6 sm:p-10 border border-white shadow-[0_14px_38px_rgba(184,35,52,0.08)]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
            <div className="md:col-span-5 relative">
              <div className="overflow-hidden rounded-2xl border-4 border-white shadow-lg bg-[#FAF5EF]">
                <img
                  src={settings.founderImage}
                  alt={settings.founderName}
                  className="w-full object-cover object-top aspect-[4/4.3]"
                />
              </div>
              <div className="absolute -bottom-3 left-4 right-4 bg-white/90 backdrop-blur-md border border-white rounded-xl px-4 py-2.5 shadow-md flex items-center justify-between text-xs">
                <span className="font-semibold text-[#222]">
                  {settings.brandName} Studio
                </span>
                <span className="text-[#B82334] font-medium inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  100% Handmade
                </span>
              </div>
            </div>

            <div className="md:col-span-7 space-y-4 pt-3 md:pt-0">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#B82334]">
                {settings.founderTitle}
              </h2>
              <p className="text-sm text-[#3A2B2F] leading-relaxed whitespace-pre-line">
                {settings.founderStory}
              </p>
              <p
                className="text-2xl text-[#222222] pt-1"
                style={{ fontFamily: "var(--font-great-vibes)" }}
              >
                {settings.founderName}
              </p>

              <div className="flex flex-wrap gap-3 pt-3">
                <Link
                  href="/catalogue"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#B82334] to-[#E65A4F] hover:from-[#991B29] hover:to-[#C94338] text-white text-xs font-semibold uppercase tracking-wider px-6 py-3 rounded-full shadow-sm transition-all"
                >
                  <span>Explore Catalogue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 bg-[#FAF2E9] hover:bg-white border border-[#EBDCE0] text-[#222] hover:text-[#B82334] text-xs font-semibold uppercase tracking-wider px-6 py-3 rounded-full transition-colors"
                >
                  <span>Request Custom Order</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Step Craft Journey */}
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-xl sm:text-2xl font-bold text-[#222222]">
              How Every Bloom Comes to Life
            </h2>
            <p className="text-xs text-neutral-500 mt-1">
              From soft cotton yarn skeins to your doorstep
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CRAFT_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-[#FAF2E9] rounded-2xl p-6 shadow-[8px_8px_20px_#e5d9cb,-8px_-8px_20px_#ffffff] border border-white/60 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-xl bg-[#FAF2E9] shadow-[4px_4px_10px_#e2d5c6,-4px_-4px_10px_#ffffff] flex items-center justify-center text-[#B82334]">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-bold tracking-widest text-[#B82334]/50">
                      {item.step}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#222]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-neutral-600 leading-relaxed mt-1.5">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Studio FAQs */}
        <div className="max-w-3xl mx-auto space-y-5">
          <div className="text-center">
            <h2 className="text-xl sm:text-2xl font-bold text-[#222222]">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-neutral-500 mt-1">
              Quick answers on customization, care, and bulk gifting
            </p>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="bg-white/80 backdrop-blur-md border border-white rounded-2xl shadow-[0_6px_20px_rgba(184,35,52,0.05)] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-semibold text-[#222]">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#B82334] shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-neutral-600 leading-relaxed border-t border-[#F5E6EA] pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Store Policies */}
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-xl sm:text-2xl font-bold text-[#222222]">
              Store Care &amp; Policies
            </h2>
            <p className="text-xs text-neutral-500 mt-1">
              Everything you need to know about crafting timelines, delivery, and
              returns
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div
              id="shipping"
              className="bg-[#FAF2E9] rounded-2xl p-6 shadow-[8px_8px_20px_#e5d9cb,-8px_-8px_20px_#ffffff] border border-white/60 flex items-start gap-4"
            >
              <span className="w-10 h-10 rounded-xl bg-[#FAF2E9] shadow-[4px_4px_10px_#e2d5c6,-4px_-4px_10px_#ffffff] flex items-center justify-center text-[#B82334] shrink-0">
                <Truck className="w-4 h-4" />
              </span>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-[#222]">
                  Shipping Policy
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  Each bouquet and crochet gift is handcrafted to order and
                  dispatched carefully in protective boxes. Free shipping
                  applies on orders above Rs. {settings.freeShippingThreshold}.
                </p>
              </div>
            </div>

            <div
              id="refund"
              className="bg-[#FAF2E9] rounded-2xl p-6 shadow-[8px_8px_20px_#e5d9cb,-8px_-8px_20px_#ffffff] border border-white/60 flex items-start gap-4"
            >
              <span className="w-10 h-10 rounded-xl bg-[#FAF2E9] shadow-[4px_4px_10px_#e2d5c6,-4px_-4px_10px_#ffffff] flex items-center justify-center text-[#B82334] shrink-0">
                <RotateCcw className="w-4 h-4" />
              </span>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-[#222]">
                  Refund &amp; Return Policy
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  If your parcel arrives damaged in transit, share an unboxing
                  video within 48 hours of delivery for a free replacement or
                  full Razorpay refund.
                </p>
              </div>
            </div>

            <div
              id="privacy"
              className="bg-[#FAF2E9] rounded-2xl p-6 shadow-[8px_8px_20px_#e5d9cb,-8px_-8px_20px_#ffffff] border border-white/60 flex items-start gap-4"
            >
              <span className="w-10 h-10 rounded-xl bg-[#FAF2E9] shadow-[4px_4px_10px_#e2d5c6,-4px_-4px_10px_#ffffff] flex items-center justify-center text-[#B82334] shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-[#222]">
                  Privacy Policy
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  Your shipping details are used solely to fulfill and deliver
                  your orders. Payments are processed securely via Razorpay; we
                  never store card or UPI credentials.
                </p>
              </div>
            </div>

            <div
              id="terms"
              className="bg-[#FAF2E9] rounded-2xl p-6 shadow-[8px_8px_20px_#e5d9cb,-8px_-8px_20px_#ffffff] border border-white/60 flex items-start gap-4"
            >
              <span className="w-10 h-10 rounded-xl bg-[#FAF2E9] shadow-[4px_4px_10px_#e2d5c6,-4px_-4px_10px_#ffffff] flex items-center justify-center text-[#B82334] shrink-0">
                <FileText className="w-4 h-4" />
              </span>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-[#222]">
                  Terms And Conditions
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  Because every piece is crocheted by hand, slight organic
                  variations in petal shape and yarn dye lots make your bouquet
                  truly one of a kind.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
