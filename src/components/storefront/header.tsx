import Link from "next/link";
import { User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CartIcon } from "@/components/cart/cart-icon";

export async function StorefrontHeader() {
  const [categories, config] = await Promise.all([
    prisma.category.findMany({ orderBy: { order: "asc" } }),
    prisma.siteConfig.findUnique({ where: { id: 1 } }),
  ]);
  const promoBarText = config?.promoBarEnabled ? config.promoBarText?.trim() : "";

  return (
    <header className="sticky top-0 z-30 border-b border-wine-900/10 bg-sand-50/90 backdrop-blur">
      {promoBarText ? (
        <div className="bg-wine-700 px-4 py-2 text-center text-sm font-medium text-gold-100">
          {promoBarText}
        </div>
      ) : null}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="flex shrink-0 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Universo Particular"
            className="h-14 w-auto object-contain"
          />
        </Link>

        <nav className="hidden flex-1 flex-wrap items-center justify-center gap-x-1 gap-y-1 text-sm font-bold text-ink-900/80 md:flex">
          <Link
            href="/loja"
            className="max-w-[7rem] rounded-full px-3 py-1.5 text-center leading-snug transition-colors hover:bg-wine-900/5 hover:text-wine-700"
          >
            Todos os produtos
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/loja?categoria=${c.slug}`}
              className="max-w-[7rem] rounded-full px-3 py-1.5 text-center leading-snug transition-colors hover:bg-wine-900/5 hover:text-wine-700"
            >
              {c.name}
            </Link>
          ))}
          <Link
            href="/kits"
            className="max-w-[7rem] rounded-full px-3 py-1.5 text-center leading-snug transition-colors hover:bg-wine-900/5 hover:text-wine-700"
          >
            Kits com desconto
          </Link>
          <Link
            href="/monte-seu-kit"
            className="max-w-[7rem] rounded-full px-3 py-1.5 text-center leading-snug transition-colors hover:bg-wine-900/5 hover:text-wine-700"
          >
            Monte seu kit
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-4">
          <span className="h-6 w-px bg-wine-900/15" aria-hidden="true" />
          <Link
            href="/conta"
            className="rounded-full p-2 text-ink-900/70 hover:bg-wine-900/5 hover:text-wine-700"
            aria-label="Minha conta"
          >
            <User className="h-5 w-5" strokeWidth={2.5} />
          </Link>
          <CartIcon />
        </div>
      </div>
    </header>
  );
}
