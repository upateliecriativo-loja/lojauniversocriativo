export function normalizeWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.startsWith("55") ? digits : `55${digits}`;
}

export function whatsappLink(raw: string): string {
  return `https://wa.me/${normalizeWhatsappDigits(raw)}`;
}

export function instagramLink(raw: string): string {
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const handle = trimmed
    .replace(/^@/, "")
    .replace(/^(www\.)?instagram\.com\//i, "")
    .replace(/\/$/, "");
  return `https://instagram.com/${handle}`;
}
