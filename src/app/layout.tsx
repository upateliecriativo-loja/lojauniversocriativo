import type { Metadata } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/cart-context";
import { WhatsappButton } from "@/components/storefront/whatsapp-button";
import { getSiteConfig } from "@/lib/site-config";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["italic"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "Universo Particular | Fotos e lembranças para colecionar e presentear",
  description:
    "Polaroides, fotos Instax, imãs, marcadores de página e tiras de fotos personalizados.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const config = await getSiteConfig();

  return (
    <html lang="pt-BR" className={`${manrope.variable} ${playfair.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-sand-50 text-ink-900">
        <CartProvider>
          {children}
          <WhatsappButton whatsapp={config?.whatsapp} />
        </CartProvider>
      </body>
    </html>
  );
}
