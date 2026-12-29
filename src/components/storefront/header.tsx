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
    <header className="sticky top-0 z-30 border-b border-wine-900/10 bg-sand-50/90 backdrop-blur">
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
      {showPromoBar ? (
        <div className="overflow-x-auto bg-wine-700">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-6 py-4 text-sm font-medium text-gold-100 sm:justify-between">
            {promoBarItems.map((item, index) => {
              const Icon = getPromoIcon(item.icon);
              return (
                <div key={item.id} className="flex shrink-0 items-center gap-4">
                  {index > 0 ? (
                    <span className="hidden h-7 w-px bg-gold-100/20 sm:block" aria-hidden="true" />
                  ) : null}
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <Icon className="h-5 w-5 shrink-0 text-gold-100" strokeWidth={1.75} />
                    {item.text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </header>
  );
}
