import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/cart-context";
import { WhatsappButton } from "@/components/storefront/whatsapp-button";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Universo Particular | Fotos e lembranças para colecionar e presentear",
  description:
    "Polaroides, fotos Instax, imãs, marcadores de página e tiras de fotos personalizados.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-sand-50 text-ink-900">
        <CartProvider>
          {children}
          <WhatsappButton />
        </CartProvider>
      </body>
    </html>
  );
}
