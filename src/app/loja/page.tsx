import Link from "next/link";
import { cn } from "@/lib/cn";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomerEmail } from "@/lib/customer-auth";
import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";
import { ProductCard } from "@/components/storefront/product-card";
import { SectionTitle } from "@/components/storefront/section-title";

export const dynamic = "force-dynamic";

export default async function LojaPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { categoria } = await searchParams;
  const email = await getCurrentCustomerEmail();

  const [categories, products, favorites] = await Promise.all([
    prisma.category.findMany({ orderBy: { order: "asc" } }),
    prisma.product.findMany({
      where: {
        active: true,
        category: categoria ? { slug: categoria } : undefined,
      },
      include: { images: { orderBy: { order: "asc" }, take: 1 }, discountRule: true },
      orderBy: { order: "asc" },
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
        <div className="mx-auto max-w-6xl px-6 py-12">
          <SectionTitle className="text-3xl">
            {categoria
              ? categories.find((c) => c.slug === categoria)?.name
              : "Todos os produtos"}
          </SectionTitle>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/loja"
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm",
                !categoria
                  ? "border-wine-700 bg-wine-700 text-gold-100"
                  : "border-wine-900/15 text-ink-900/70 hover:border-wine-700",
              )}
            >
              Todos
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/loja?categoria=${c.slug}`}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm",
                  categoria === c.slug
                    ? "border-wine-700 bg-wine-700 text-gold-100"
                    : "border-wine-900/15 text-ink-900/70 hover:border-wine-700",
                )}
              >
                {c.name}
              </Link>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isFavorited={favoritedIds.has(product.id)}
                loggedIn={Boolean(email)}
              />
            ))}
          </div>

          {products.length === 0 ? (
            <p className="mt-10 text-ink-900/60">
              Nenhum produto encontrado nessa categoria.
            </p>
          ) : null}
        </div>
      </main>
      <StorefrontFooter />
    </>
  );
}
