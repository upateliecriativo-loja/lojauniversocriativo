import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCents } from "@/lib/format";
import { applyDiscountRule } from "@/lib/discount";
import { getCurrentCustomerEmail } from "@/lib/customer-auth";
import { RequestAccessForm } from "@/components/account/request-access-form";
import { FavoriteButton } from "@/components/storefront/favorite-button";
import { SectionTitle } from "@/components/storefront/section-title";
import { DiscountCornerBadge } from "@/components/storefront/discount-label";

export const dynamic = "force-dynamic";

export default async function FavoritosPage() {
  const email = await getCurrentCustomerEmail();

  if (!email) {
    return (
      <div>
        <SectionTitle className="text-3xl">Favoritos</SectionTitle>
        <p className="mt-1 text-ink-900/60">Acesse com o e-mail usado na compra para ver seus favoritos.</p>
        <div className="mt-6">
          <RequestAccessForm />
        </div>
      </div>
    );
  }

  const favorites = await prisma.favorite.findMany({
    where: { email },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        include: { images: { orderBy: { order: "asc" }, take: 1 }, discountRule: true },
      },
    },
  });

  return (
    <div>
      <SectionTitle className="text-3xl">Favoritos</SectionTitle>
      <p className="mt-1 text-ink-900/60">Produtos que você salvou para ver depois.</p>

      <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3">
        {favorites.map((favorite) => {
          const product = favorite.product;
          const image = product.images[0];
          const discountRule = product.discountRule;
          const discountedPriceCents = applyDiscountRule(product.basePriceCents, discountRule);
          const hasDiscount = discountRule && discountedPriceCents < product.basePriceCents;
          return (
            <Link
              key={favorite.id}
              href={`/produto/${product.slug}`}
              className="group overflow-hidden rounded-2xl border border-wine-900/10 bg-white shadow-sm transition-shadow hover:shadow-lg"
            >
              <div className="relative aspect-square overflow-hidden bg-sand-100">
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={image.url}
                    alt={image.alt ?? product.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : null}
                <DiscountCornerBadge rule={discountRule} />
                <FavoriteButton
                  productId={product.id}
                  initialFavorited
                  loggedIn
                  className="absolute right-3 top-3"
                />
              </div>
              <div className="p-4">
                <p className="font-display text-base text-ink-900">{product.name}</p>
                <p className="mt-1 text-sm text-wine-700">
                  a partir de{" "}
                  {hasDiscount ? (
                    <>
                      <span className="mr-1 text-ink-900/40 line-through">
                        {formatCents(product.basePriceCents)}
                      </span>
                      <span className="font-semibold text-wine-700">
                        {formatCents(discountedPriceCents)}
                      </span>
                    </>
                  ) : (
                    formatCents(product.basePriceCents)
                  )}
                </p>
                {discountRule && discountRule.labelStyle === "INLINE" ? (
                  <span className="mt-2 inline-block w-fit rounded-full bg-wine-700 px-3 py-1 text-xs font-semibold text-gold-100">
                    {discountRule.name}
                  </span>
                ) : null}
              </div>
            </Link>
          );
        })}
      </div>

      {favorites.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-wine-900/10 bg-white p-6 text-center text-ink-900/50">
          Você ainda não favoritou nenhum produto.{" "}
          <Link href="/loja" className="text-wine-700 hover:underline">
            Ver produtos →
          </Link>
        </p>
      ) : null}
    </div>
  );
}
