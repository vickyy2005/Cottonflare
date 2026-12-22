"use client";

import React from "react";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export default function WhatsAppFloat() {
  const href = getWhatsAppUrl(
    "Hi Cotton Flare! I have a question about your handcrafted crochet blooms."
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Connect on WhatsApp"
      title="Connect on WhatsApp"
      className="fixed bottom-5 right-5 z-30 w-13 h-13 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white flex items-center justify-center shadow-[0_8px_24px_rgba(37,211,102,0.42)] hover:shadow-[0_12px_28px_rgba(37,211,102,0.55)] hover:scale-105 transition-all"
    >
      <svg
        viewBox="0 0 32 32"
        className="w-7 h-7 fill-current"
        aria-hidden="true"
      >
        <path d="M16.04 2.67c-7.36 0-13.33 5.97-13.33 13.33 0 2.35.61 4.64 1.78 6.66L2.6 29.5l7.01-1.84a13.28 13.28 0 0 0 6.43 1.67h.01c7.36 0 13.33-5.97 13.33-13.33 0-3.56-1.39-6.91-3.91-9.42a13.24 13.24 0 0 0-9.43-3.91Zm0 24.42h-.01a11.04 11.04 0 0 1-5.63-1.54l-.4-.24-4.16 1.09 1.11-4.05-.26-.42a11.04 11.04 0 0 1-1.7-5.92c0-6.12 4.98-11.09 11.1-11.09 2.96 0 5.75 1.15 7.84 3.25a11.02 11.02 0 0 1 3.25 7.84c0 6.12-4.98 11.08-11.14 11.08Zm6.08-8.3c-.33-.17-1.97-.97-2.28-1.08-.31-.11-.53-.17-.75.17-.22.33-.86 1.08-1.06 1.3-.19.22-.39.25-.72.08-.33-.17-1.41-.52-2.68-1.66-.99-.88-1.66-1.97-1.85-2.31-.19-.33-.02-.51.15-.68.15-.15.33-.39.5-.58.17-.19.22-.33.33-.55.11-.22.06-.42-.03-.58-.08-.17-.75-1.81-1.03-2.48-.27-.65-.55-.56-.75-.57h-.64c-.22 0-.58.08-.89.42-.31.33-1.17 1.14-1.17 2.78 0 1.64 1.2 3.23 1.36 3.45.17.22 2.35 3.59 5.7 5.03.8.34 1.42.55 1.9.7.8.25 1.53.22 2.1.13.64-.1 1.97-.81 2.25-1.59.28-.78.28-1.45.19-1.59-.08-.14-.3-.22-.64-.39Z" />
      </svg>
    </a>
  );
}
