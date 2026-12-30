import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomerEmail } from "@/lib/customer-auth";
import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";
import { ProductCard } from "@/components/storefront/product-card";
import { HeroPolaroids } from "@/components/storefront/hero-polaroids";
import { SectionTitle } from "@/components/storefront/section-title";
import { DiscountCornerBadge } from "@/components/storefront/discount-label";
import { formatCents } from "@/lib/format";
import { applyDiscountRule } from "@/lib/discount";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const email = await getCurrentCustomerEmail();

  const [config, featuredProducts, kits, favorites] = await Promise.all([
    prisma.siteConfig.findUnique({ where: { id: 1 } }),
    prisma.product.findMany({
      where: { active: true, featured: true },
      include: { images: { orderBy: { order: "asc" }, take: 1 }, discountRule: true },
      orderBy: { order: "asc" },
    }),
    prisma.kit.findMany({
      where: { active: true, featured: true },
      include: {
        items: { include: { product: true } },
        images: { orderBy: { order: "asc" }, take: 1 },
        discountRule: true,
      },
      take: 2,
    }),
    email
      ? prisma.favorite.findMany({ where: { email }, select: { productId: true } })
      : Promise.resolve([]),
  ]);
  const favoritedIds = new Set(favorites.map((f) => f.productId));

  return (
    <>
      <StorefrontHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-ink-900 text-sand-100">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-10 lg:grid-cols-2 lg:items-center lg:py-14">
            <div className="border-l-2 border-gold-400/60 pl-6">
              <p className="font-display text-sm uppercase tracking-[0.3em] text-gold-300">
                feito à mão, com a sua história
              </p>
              <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
                <span className="block text-sand-50">{config?.heroTitle}</span>
                <span className="font-script block whitespace-nowrap text-3xl italic text-gold-400 sm:text-4xl lg:text-[2.6rem] xl:text-5xl">
                  {config?.heroHighlight}
                </span>
              </h1>
              <p className="mt-5 max-w-lg text-sand-200/80">
                {config?.heroSubtitle}
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link
                  href="/loja"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-gold-400 px-6 py-3 text-center text-sm font-semibold text-gold-200 transition-colors hover:bg-white hover:text-wine-700"
                >
                  Ver todos os produtos
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/kits"
                  className="inline-flex items-center justify-center rounded-full border border-gold-400/30 px-6 py-3 text-center text-sm font-semibold text-gold-200/90 transition-colors hover:bg-white hover:text-wine-700"
                >
                  Kits com desconto
                </Link>
              </div>
            </div>

            <div className="hidden lg:flex lg:justify-end">
              <HeroPolaroids
                image1={config?.heroImage1Url}
                image2={config?.heroImage2Url}
                image3={config?.heroImage3Url}
              />
            </div>
          </div>
          <div className="pointer-events-none absolute -left-16 -bottom-20 h-56 w-56 rounded-full border border-gold-400/20" />
          <div className="pointer-events-none absolute -left-4 -bottom-32 h-72 w-72 rounded-full border border-gold-400/10" />
          <div className="pointer-events-none absolute -right-20 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-gold-500/10 blur-3xl" />
        </section>

        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <SectionTitle as="h2" className="text-2xl">
                Destaques
              </SectionTitle>
              <p className="mt-1 text-sm text-ink-900/60">
                Itens especiais para tornar sua coleção ainda mais completa!
              </p>
            </div>
            <Link
              href="/loja"
              className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-wine-700 hover:underline"
            >
              ver todos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isFavorited={favoritedIds.has(product.id)}
                loggedIn={Boolean(email)}
              />
            ))}
          </div>
        </section>

        {kits.length > 0 ? (
          <section className="bg-sand-100/60 py-16">
            <div className="mx-auto max-w-6xl px-6">
              <SectionTitle as="h2" className="mb-8 text-2xl">
                Kits com desconto
              </SectionTitle>
              <div className="grid gap-6 sm:grid-cols-2">
                {kits.map((kit) => {
                  const baseSubtotalCents = kit.items.reduce(
                    (sum, item) => sum + item.product.basePriceCents * item.quantity,
                    0,
                  );
                  const startingPriceCents = applyDiscountRule(baseSubtotalCents, kit.discountRule);

                  return (
                    <Link
                      key={kit.id}
                      href={`/kits/${kit.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gold-400/40 bg-white shadow-sm transition-shadow hover:shadow-lg"
                    >
                      {kit.images[0] ? (
                        <div className="relative aspect-video w-full overflow-hidden bg-sand-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={kit.images[0].url} alt={kit.name} className="h-full w-full object-cover" />
                          <DiscountCornerBadge rule={kit.discountRule} />
                        </div>
                      ) : null}
                      <div className="flex flex-1 flex-col p-6">
                        <p className="font-display text-xl font-semibold text-wine-800">{kit.name}</p>
                        <p className="mt-2 text-sm text-ink-900/70">{kit.description}</p>
                        <ul className="mt-4 space-y-1 text-sm text-ink-900/60">
                          {kit.items.map((item) => (
                            <li key={item.id}>
                              {item.quantity}x {item.product.name}
                            </li>
                          ))}
                        </ul>
                        {kit.discountRule && kit.discountRule.labelStyle === "INLINE" ? (
                          <span className="mt-4 inline-block w-fit rounded-full bg-wine-700 px-3 py-1 text-xs font-semibold text-gold-100">
                            {kit.discountRule.name}
                          </span>
                        ) : null}
                        <p className="mt-4 text-sm text-ink-900/60">
                          a partir de{" "}
                          <span className="font-semibold text-wine-700">{formatCents(startingPriceCents)}</span>
                        </p>
                        <div className="mt-auto pt-4">
                          <span className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-wine-700 px-4 py-2 text-sm font-medium text-gold-100 transition-colors group-hover:bg-wine-800">
                            Personalizar kit
                            <ArrowRight className="h-4 w-4 shrink-0" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <StorefrontFooter />
    </>
  );
}
