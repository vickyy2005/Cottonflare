export const WHATSAPP_CONTACT_NAME = "Sangeeta Sahni";
export const WHATSAPP_NUMBER = "919518817585";
export const WHATSAPP_DISPLAY = "+91 9518817585";

export function getWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  if (!message?.trim()) return base;
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}
