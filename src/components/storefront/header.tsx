import Link from "next/link";
import { User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CartIcon } from "@/components/cart/cart-icon";
import { getPromoIcon } from "@/lib/promo-icons";

export async function StorefrontHeader() {
  const [categories, config, promoBarItems] = await Promise.all([
    prisma.category.findMany({ orderBy: { order: "asc" } }),
    prisma.siteConfig.findUnique({ where: { id: 1 } }),
    prisma.promoBarItem.findMany({ orderBy: { order: "asc" } }),
  ]);
  const showPromoBar = config?.promoBarEnabled && promoBarItems.length > 0;

  return (
    <header className="sticky top-0 z-30 bg-sand-50/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 border-b border-wine-900/10 px-6 py-4">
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
      {showPromoBar ? (
        <div className="overflow-hidden bg-wine-700">
          {/* Mobile: faixa com rolagem automática contínua (sem interação do usuário) */}
          <div className="py-4 sm:hidden">
            <div className="flex w-max animate-promo-marquee gap-x-10">
              {[...promoBarItems, ...promoBarItems].map((item, index) => {
                const Icon = getPromoIcon(item.icon);
                return (
                  <div
                    key={`${item.id}-${index}`}
                    className="flex shrink-0 items-center gap-2.5 whitespace-nowrap px-2 text-sm text-white"
                  >
                    <Icon className="h-6 w-6 shrink-0 text-gold-200" strokeWidth={1.75} />
                    {item.text}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Desktop: grade de colunas iguais, cabe tudo sem precisar rolar */}
          <div
            className="mx-auto hidden max-w-6xl items-center gap-x-6 px-6 py-5 text-sm text-white sm:grid"
            style={{ gridTemplateColumns: `repeat(${promoBarItems.length}, minmax(max-content, 1fr))` }}
          >
            {promoBarItems.map((item) => {
              const Icon = getPromoIcon(item.icon);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-center gap-2.5 whitespace-nowrap border-gold-100/20 px-4 first:border-l-0 sm:border-l"
                >
                  <Icon className="h-7 w-7 shrink-0 text-gold-200" strokeWidth={1.75} />
                  {item.text}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </header>
  );
}
