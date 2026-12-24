/** "+60 19-504 0171" → "tel:+60195040171" */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** "60174262570" → "+60 17-426 2570" (Malaysian mobile numbers; others are shown as stored). */
export function formatPhone(number: string) {
  return number.replace(/^\+?(60)(1\d)(\d{3,4})(\d{4})$/, "+$1 $2-$3 $4");
}

export function whatsappHref(number: string, message?: string) {
  return `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export const mapEmbedUrl = (address: string) =>
  `https://www.google.com/maps?q=${encodeURIComponent(address)}&z=15&output=embed`;

export const isInternal = (href: string) => href.startsWith("/") && !href.startsWith("//");
