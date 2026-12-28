"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart, Instagram, Mail, MapPin, MessageCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { getWhatsAppUrl, WHATSAPP_CONTACT_NAME, WHATSAPP_DISPLAY } from "@/lib/whatsapp";

const INSTAGRAM_URL = "https://www.instagram.com/cottonflare_embroidery/";
const AMAZON_STORE_URL =
  "https://www.amazon.in/stores/CottonFlare/page/A117E5CE-9E4C-4370-BD32-0A6B2CF09034?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA81NjcwNjczNDMzNTI0MjcAAadh3fJp2LFyjmJ9aupJOoVxKri8YtuqHHdNcHNTnbT0VpkQrrZ3vukQo4obDQ_aem_0LsbTSDtH7KdOedLwLo_0w";

export default function Footer() {
  const { settings, showToast } = useStore();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || "Subscribed!");
        setEmail("");
      } else {
        showToast(data.error || "Could not subscribe.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="mt-16 bg-gradient-to-br from-[#FDE8EF] via-[#F8CDD9] to-[#F3B5C8] backdrop-blur-xl border-t border-white/80 text-[#3B1F2A] shadow-[0_-8px_32px_rgba(184,59,102,0.08)]">
      <div className="bg-gradient-to-b from-white/45 via-white/10 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Column 1: Brand Identity */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <span className="w-11 h-11 rounded-full bg-white border border-white shadow-sm overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
                <img
                  src="/images/cotton-flare-logo.png"
                  alt={`${settings.brandName} logo`}
                  className="w-full h-full object-cover"
                />
              </span>
              <span
                className="text-3xl leading-none tracking-wide text-[#2D1820]"
                style={{ fontFamily: "var(--font-great-vibes)" }}
              >
                {settings.brandName}
              </span>
            </Link>

            <p className="text-xs leading-relaxed text-[#5B3543] max-w-xs">
              Handcrafted forever crochet bouquets, potted blooms, and
              personalized floral keepsakes made with love.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram @cottonflare_embroidery"
                className="inline-flex items-center gap-1.5 bg-white/70 hover:bg-white border border-white/90 text-[#9F2B55] text-xs font-medium px-3.5 py-1.5 rounded-full shadow-xs transition-all"
              >
                <Instagram className="w-3.5 h-3.5" />
                <span>@cottonflare_embroidery</span>
              </a>
              <a
                href={AMAZON_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Shop Cotton Flare on Amazon.in"
                className="inline-flex items-center gap-1.5 bg-white/75 hover:bg-white border border-white/90 text-[#232F3E] text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-xs transition-all"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 shrink-0"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 15.5c4.5 3.2 10.5 3.3 15.2.3"
                    stroke="#FF9900"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                  />
                  <path
                    d="M17.2 14.3l2.6.9-.7 2.6"
                    stroke="#FF9900"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M8.8 11.4c0-1.6 1.2-2.6 3.1-2.6.7 0 1.4.1 2 .3v-.5c0-1-.6-1.5-1.7-1.5-.8 0-1.5.2-2.1.5l-.5-1.4c.8-.4 1.8-.6 2.8-.6 2.1 0 3.3 1 3.3 3v4.4h-1.6l-.1-.9c-.6.6-1.4 1-2.4 1-1.6 0-2.8-1-2.8-2.7Zm5.1-.5v-.6c-.5-.2-1-.3-1.6-.3-1 0-1.6.4-1.6 1.1 0 .6.5 1 1.3 1 .9 0 1.6-.5 1.9-1.2Z"
                    fill="#232F3E"
                  />
                </svg>
                <span>amazon.in</span>
              </a>
              <a
                href={getWhatsAppUrl("Hi Cotton Flare! I'd like to connect on WhatsApp.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-white/70 hover:bg-white border border-white/90 text-[#15803D] text-xs font-medium px-3.5 py-1.5 rounded-full shadow-xs transition-all"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                <span>{WHATSAPP_CONTACT_NAME} • {WHATSAPP_DISPLAY}</span>
              </a>
              <a
                href={`mailto:${settings.supportEmail}`}
                className="inline-flex items-center gap-1.5 bg-white/70 hover:bg-white border border-white/90 text-[#9F2B55] text-xs font-medium px-3.5 py-1.5 rounded-full shadow-xs transition-all"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{settings.supportEmail}</span>
              </a>
            </div>

            <p className="inline-flex items-start gap-1.5 text-xs text-[#5B3543] leading-relaxed">
              <MapPin className="w-3.5 h-3.5 text-[#9F2B55] shrink-0 mt-0.5" />
              <span>
                {settings.businessAddress ||
                  "Raghubir Vihar, Gharaunda, Haryana - 132114"}
              </span>
            </p>
          </div>

          {/* Column 2: Navigation */}
          <div className="lg:col-span-2">
            <h4 className="text-[#9F2B55] text-[11px] font-bold tracking-[0.18em] uppercase mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-xs font-medium text-[#4A2835]">
              <li>
                <Link
                  href="/"
                  className="hover:text-[#C84371] transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/catalogue"
                  className="hover:text-[#C84371] transition-colors"
                >
                  Catalogue
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-[#C84371] transition-colors"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-[#C84371] transition-colors"
                >
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Information */}
          <div className="lg:col-span-2">
            <h4 className="text-[#9F2B55] text-[11px] font-bold tracking-[0.18em] uppercase mb-4">
              Information
            </h4>
            <ul className="space-y-2.5 text-xs font-medium text-[#4A2835]">
              <li>
                <Link
                  href="/about#shipping"
                  className="hover:text-[#C84371] transition-colors"
                >
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/about#refund"
                  className="hover:text-[#C84371] transition-colors"
                >
                  Refund &amp; Return Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/about#privacy"
                  className="hover:text-[#C84371] transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/about#terms"
                  className="hover:text-[#C84371] transition-colors"
                >
                  Terms And Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Frosted Pink Newsletter Card */}
          <div className="lg:col-span-4">
            <div className="bg-gradient-to-br from-white/75 to-[#FFF0F5]/75 backdrop-blur-md border border-white/90 rounded-2xl p-5 shadow-xs">
              <h4 className="text-[#9F2B55] text-[11px] font-bold tracking-[0.18em] uppercase mb-1.5">
                Newsletter Sign Up
              </h4>
              <p className="text-xs text-[#5B3543] mb-3.5">
                Sign up for exclusive updates, seasonal blooms &amp; insider
                offers.
              </p>
              <form
                onSubmit={handleSubscribe}
                className="flex items-center bg-white/90 rounded-full p-1 border border-[#F8D6E2] shadow-xs focus-within:ring-2 focus-within:ring-[#C84371]/25"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 min-w-0 bg-transparent px-3.5 py-1.5 text-xs text-[#2D1820] placeholder:text-[#A37B8A] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-gradient-to-r from-[#C84371] to-[#E66B93] hover:from-[#AD325D] hover:to-[#D4557E] text-white text-[11px] font-semibold uppercase tracking-wider px-4 py-2 rounded-full transition-all inline-flex items-center gap-1 shrink-0 cursor-pointer shadow-xs"
                >
                  <span>{submitting ? "..." : "Submit"}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Payment Badges */}
        <div className="border-t border-white/60 bg-[#F2B3C6]/35">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#4A2835]">
            <p className="inline-flex items-center gap-1.5">
              <span>{settings.copyrightText}</span>
              <span className="text-[#C84371]">•</span>
              <span className="inline-flex items-center gap-1">
                Crafted with{" "}
                <Heart className="w-3 h-3 text-[#C84371] fill-[#C84371]" />
              </span>
            </p>
            <div className="flex items-center gap-2">
              <span className="bg-[#1A1F71] text-white font-bold px-2.5 py-1 rounded-md text-[10px] shadow-xs">
                VISA
              </span>
              <span className="bg-[#2D1820] text-white font-bold px-2.5 py-1 rounded-md text-[10px] shadow-xs">
                MC
              </span>
              <span className="bg-[#006FCF] text-white font-bold px-2.5 py-1 rounded-md text-[10px] shadow-xs">
                AMEX
              </span>
              <span className="bg-white text-[#222] border border-white font-bold px-2.5 py-1 rounded-md text-[10px] shadow-xs">
                G Pay
              </span>
              <span className="bg-[#072654] text-[#528FF0] font-bold px-2.5 py-1 rounded-md text-[10px] shadow-xs">
                Razorpay
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
