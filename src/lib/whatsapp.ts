export const WHATSAPP_NUMBER = "918745856055";
export const WHATSAPP_DISPLAY = "+91 8745856055";

export function getWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  if (!message?.trim()) return base;
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}
