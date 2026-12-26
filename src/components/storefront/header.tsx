import Link from "next/link";
import { User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CartIcon } from "@/components/cart/cart-icon";

export async function StorefrontHeader() {
  const categories = await prisma.category.findMany({
    orderBy: { order: "asc" },
  });

  return (
    <header className="sticky top-0 z-30 border-b border-wine-900/10 bg-sand-50/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Universo Particular"
            className="h-14 w-auto object-contain"
          />
        </Link>

        <div className="flex items-center gap-4">
          <Link
            href="/conta"
            className="rounded-full p-2 text-ink-900/70 hover:bg-wine-900/5 hover:text-wine-700"
            aria-label="Minha conta"
          >
            <User className="h-5 w-5" />
          </Link>
          <CartIcon />
        </div>
      </div>

      <nav className="hidden flex-wrap items-center justify-center gap-x-7 gap-y-2 border-t border-wine-900/5 px-6 py-2.5 text-sm font-medium text-ink-900/80 md:flex">
        <Link href="/loja" className="whitespace-nowrap hover:text-wine-700">
          Todos os produtos
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/loja?categoria=${c.slug}`}
            className="whitespace-nowrap hover:text-wine-700"
          >
            {c.name}
          </Link>
        ))}
        <Link href="/kits" className="whitespace-nowrap hover:text-wine-700">
          Kits com desconto
        </Link>
        <Link href="/monte-seu-kit" className="whitespace-nowrap hover:text-wine-700">
          Monte seu kit
        </Link>
      </nav>
    </header>
  );
}
