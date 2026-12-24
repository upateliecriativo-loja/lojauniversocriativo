"use client";

import { usePathname } from "next/navigation";
import { normalizeWhatsappDigits } from "@/lib/contact-links";

const DEFAULT_WHATSAPP_NUMBER = "5547992817075";

export function WhatsappButton({ whatsapp }: { whatsapp?: string | null }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin") || pathname === "/login") return null;

  const number = whatsapp ? normalizeWhatsappDigits(whatsapp) : DEFAULT_WHATSAPP_NUMBER;

  return (
    <a
      href={`https://wa.me/${number}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Fale conosco no WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg shadow-ink-900/20 transition-transform hover:scale-105"
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-[30px] w-[30px] text-white" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.868-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.372-.01-.571-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.85.5 3.59 1.37 5.08L2 22l5.17-1.46a9.86 9.86 0 0 0 4.87 1.28h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.84 9.84 0 0 0 12.04 2zm0 17.93h-.01a8.18 8.18 0 0 1-4.17-1.14l-.3-.18-3.07.87.82-3-.19-.31a8.2 8.2 0 0 1-1.26-4.36c0-4.53 3.69-8.22 8.23-8.22a8.18 8.18 0 0 1 5.82 2.41 8.17 8.17 0 0 1 2.41 5.82c0 4.54-3.69 8.23-8.23 8.23z" />
      </svg>
    </a>
  );
}
