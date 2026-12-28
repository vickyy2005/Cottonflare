"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { getWhatsAppUrl, WHATSAPP_CONTACT_NAME, WHATSAPP_DISPLAY } from "@/lib/whatsapp";

const TOPIC_CHIPS = [
  "Custom Bouquet Colors",
  "Wedding & Event Favors",
  "Bulk Gift Hampers",
  "Order Inquiry",
];

export default function ContactPage() {
  const { settings, showToast } = useStore();
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSent(true);
        setForm({ name: "", email: "", subject: "", message: "" });
        showToast("Message sent! We will reply within 24 hours.");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#FDF7F0] py-12 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 bg-[#FAF2E9] text-[#B82334] text-[10px] font-semibold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full shadow-[4px_4px_10px_#e4d8ca,-4px_-4px_10px_#ffffff] mb-3">
            <Sparkles className="w-3 h-3" />
            <span>Custom Orders &amp; Support</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#222222] tracking-tight">
            Get In Touch
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 mt-1.5 max-w-lg mx-auto">
            Custom bouquet colors, bulk wedding favors, or order questions—we’d
            love to craft something special for you.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
          {/* Left Neumorphic Studio Card */}
          <div className="md:col-span-5 bg-[#FAF2E9] rounded-3xl p-7 shadow-[12px_12px_28px_#e4d8ca,-12px_-12px_28px_#ffffff] border border-white/60 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-[#222222]">
                  {settings.brandName} Studio
                </h2>
                <p className="text-xs text-neutral-500 mt-1">
                  Handcrafting forever crochet blooms across India
                </p>
              </div>

              <div className="space-y-5 text-xs sm:text-sm text-neutral-700">
                <div className="flex items-start gap-3.5">
                  <span className="w-10 h-10 rounded-2xl bg-[#FAF2E9] shadow-[5px_5px_12px_#e2d5c6,-5px_-5px_12px_#ffffff] flex items-center justify-center text-[#B82334] shrink-0">
                    <Mail className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-semibold text-[#222]">Email</p>
                    <a
                      href={`mailto:${settings.supportEmail}`}
                      className="text-neutral-600 hover:text-[#B82334] transition-colors"
                    >
                      {settings.supportEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="w-10 h-10 rounded-2xl bg-[#FAF2E9] shadow-[5px_5px_12px_#e2d5c6,-5px_-5px_12px_#ffffff] flex items-center justify-center text-[#B82334] shrink-0">
                    <Phone className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-semibold text-[#222]">
                      WhatsApp &amp; Support
                    </p>
                    <p className="text-neutral-600">
                      {WHATSAPP_CONTACT_NAME} • {WHATSAPP_DISPLAY}
                    </p>
                    <a
                      href={getWhatsAppUrl("Hi Cotton Flare! I'd like to connect on WhatsApp.")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mt-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>Connect on WhatsApp</span>
                    </a>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      Mon–Sat, 10 AM – 7 PM IST
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="w-10 h-10 rounded-2xl bg-[#FAF2E9] shadow-[5px_5px_12px_#e2d5c6,-5px_-5px_12px_#ffffff] flex items-center justify-center text-[#B82334] shrink-0">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-semibold text-[#222]">Business Address</p>
                    <p className="text-neutral-600">
                      {settings.businessAddress ||
                        "Raghubir Vihar, Gharaunda, Haryana - 132114"}
                    </p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      Pan-India Delivery
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Recessed Promise Pill */}
            <div className="bg-[#FAF2E9] rounded-2xl p-4 shadow-[inset_4px_4px_10px_#e2d5c6,inset_-4px_-4px_10px_#ffffff] flex items-center gap-3 text-xs text-neutral-600">
              <Clock className="w-4 h-4 text-[#B82334] shrink-0" />
              <span>
                Average reply time: <strong className="text-[#222]">under 24 hours</strong>
              </span>
            </div>
          </div>

          {/* Right Neumorphic Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="md:col-span-7 bg-[#FAF2E9] rounded-3xl p-7 shadow-[12px_12px_28px_#e4d8ca,-12px_-12px_28px_#ffffff] border border-white/60 space-y-5"
          >
            {sent && (
              <div className="p-3.5 rounded-2xl bg-[#FAF2E9] shadow-[inset_4px_4px_10px_#e2d5c6,inset_-4px_-4px_10px_#ffffff] text-emerald-700 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Thank you for reaching out! Our studio team has received your
                  message.
                </span>
              </div>
            )}

            {/* Quick Topic Selector Chips */}
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-2">
                Quick Topic
              </span>
              <div className="flex flex-wrap gap-2">
                {TOPIC_CHIPS.map((topic) => {
                  const active = form.subject === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setForm({ ...form, subject: topic })}
                      className={`text-[11px] font-medium px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                        active
                          ? "bg-[#FAF2E9] text-[#B82334] font-semibold shadow-[inset_3px_3px_7px_#dfd1c1,inset_-3px_-3px_7px_#ffffff]"
                          : "bg-[#FAF2E9] text-neutral-700 shadow-[4px_4px_9px_#e3d6c7,-4px_-4px_9px_#ffffff] hover:text-[#B82334]"
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#333] mb-1.5">
                  Your Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ananya Sharma"
                  className="w-full bg-[#FAF2E9] rounded-2xl px-4 py-3 text-sm text-[#222] placeholder:text-neutral-400 shadow-[inset_5px_5px_11px_#e2d5c6,inset_-5px_-5px_11px_#ffffff] border border-white/40 focus:outline-none focus:ring-2 focus:ring-[#B82334]/25 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#333] mb-1.5">
                  Email Address *
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="ananya@example.com"
                  className="w-full bg-[#FAF2E9] rounded-2xl px-4 py-3 text-sm text-[#222] placeholder:text-neutral-400 shadow-[inset_5px_5px_11px_#e2d5c6,inset_-5px_-5px_11px_#ffffff] border border-white/40 focus:outline-none focus:ring-2 focus:ring-[#B82334]/25 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#333] mb-1.5">
                Subject
              </label>
              <input
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Custom bouquet order / Order inquiry"
                className="w-full bg-[#FAF2E9] rounded-2xl px-4 py-3 text-sm text-[#222] placeholder:text-neutral-400 shadow-[inset_5px_5px_11px_#e2d5c6,inset_-5px_-5px_11px_#ffffff] border border-white/40 focus:outline-none focus:ring-2 focus:ring-[#B82334]/25 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#333] mb-1.5">
                Message *
              </label>
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share your custom colors, flower count, occasion date, or questions..."
                className="w-full bg-[#FAF2E9] rounded-2xl px-4 py-3 text-sm text-[#222] placeholder:text-neutral-400 shadow-[inset_5px_5px_11px_#e2d5c6,inset_-5px_-5px_11px_#ffffff] border border-white/40 focus:outline-none focus:ring-2 focus:ring-[#B82334]/25 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full sm:w-auto bg-gradient-to-r from-[#B82334] to-[#E65A4F] hover:from-[#991B29] hover:to-[#C94338] text-white text-xs font-semibold uppercase tracking-wider px-8 py-3.5 rounded-2xl shadow-[6px_6px_16px_#decbc0,-4px_-4px_12px_#ffffff] hover:shadow-[4px_4px_10px_#decbc0,-2px_-2px_8px_#ffffff] active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{sending ? "Sending..." : "Send Message"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
