import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";

export const dynamic = "force-dynamic";

export default async function KitsPage() {
  const kits = await prisma.kit.findMany({
    where: { active: true },
    include: {
      items: { include: { product: true } },
      images: { orderBy: { order: "asc" }, take: 1 },
      discountRule: true,
    },
  });

  return (
    <>
      <StorefrontHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <h1 className="font-display text-3xl text-wine-800">Kits com desconto</h1>
          <p className="mt-2 text-ink-900/60">
            Combine produtos e economize levando o kit completo.
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {kits.map((kit) => (
              <Link
                key={kit.id}
                href={`/kits/${kit.slug}`}
                className="overflow-hidden rounded-2xl border border-gold-400/40 bg-white shadow-sm transition-shadow hover:shadow-lg"
              >
                {kit.images[0] ? (
                  <div className="aspect-video w-full overflow-hidden bg-sand-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={kit.images[0].url} alt={kit.name} className="h-full w-full object-cover" />
                  </div>
                ) : null}
                <div className="p-6">
                <p className="font-display text-xl text-wine-800">{kit.name}</p>
                <p className="mt-2 text-sm text-ink-900/70">{kit.description}</p>
                <ul className="mt-4 space-y-1 text-sm text-ink-900/60">
                  {kit.items.map((item) => (
                    <li key={item.id}>{item.quantity}x {item.product.name}</li>
                  ))}
                </ul>
                {kit.discountRule ? (
                  <span className="mt-4 inline-block rounded-full bg-wine-700 px-3 py-1 text-xs font-semibold text-gold-100">
                    {kit.discountRule.name}
                  </span>
                ) : null}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <StorefrontFooter />
    </>
  );
}
