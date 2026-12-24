import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCents } from "@/lib/format";
import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";

export const dynamic = "force-dynamic";

export default async function KitDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const kit = await prisma.kit.findUnique({
    where: { slug },
    include: {
      items: { include: { product: { include: { images: { take: 1 } } } } },
      images: { orderBy: { order: "asc" } },
      discountRule: true,
    },
  });

  if (!kit || !kit.active) notFound();

  const subtotalCents = kit.items.reduce(
    (sum, item) => sum + item.product.basePriceCents * item.quantity,
    0,
  );

  let totalCents = subtotalCents;
  if (kit.discountRule) {
    if (kit.discountRule.type === "PERCENTAGE") {
      totalCents = Math.round(subtotalCents * (1 - kit.discountRule.value / 100));
    } else if (kit.discountRule.type === "FIXED_AMOUNT") {
      totalCents = Math.max(0, subtotalCents - kit.discountRule.value);
    } else if (kit.discountRule.type === "FIXED_PRICE") {
      totalCents = kit.discountRule.value;
    }
  }

  return (
    <>
      <StorefrontHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-6 py-12">
          {kit.images.length > 0 ? (
            <div className="mb-8 grid gap-3 sm:grid-cols-3">
              {kit.images.map((img) => (
                <div key={img.id} className="aspect-square overflow-hidden rounded-2xl bg-sand-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={kit.name} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          ) : null}
          <h1 className="font-display text-3xl text-wine-800">{kit.name}</h1>
          <p className="mt-2 text-ink-900/70">{kit.description}</p>

          <div className="mt-8 space-y-4">
            {kit.items.map((item) => (
              <Link
                key={item.id}
                href={`/produto/${item.product.slug}`}
                className="flex items-center gap-4 rounded-2xl border border-wine-900/10 bg-white p-4 hover:shadow-md"
              >
                <div className="h-16 w-16 overflow-hidden rounded-lg bg-sand-100">
                  {item.product.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.product.images[0].url} alt={item.product.name} className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-ink-900">{item.quantity}x {item.product.name}</p>
                  <p className="text-sm text-ink-900/60">personalizar neste item →</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-gold-400/40 bg-white p-6">
            <div className="flex justify-between text-sm text-ink-900/60">
              <span>Subtotal</span>
              <span>{formatCents(subtotalCents)}</span>
            </div>
            <div className="mt-1 flex justify-between font-display text-xl text-wine-800">
              <span>Preço do kit</span>
              <span>{formatCents(totalCents)}</span>
            </div>
            {kit.discountRule ? (
              <p className="mt-2 text-xs text-ink-900/50">{kit.discountRule.name} aplicado</p>
            ) : null}
            <p className="mt-4 text-sm text-ink-900/60">
              Personalize cada item do kit na página do produto e adicione ao carrinho —
              o desconto do kit será conferido no fechamento do pedido.
            </p>
          </div>
        </div>
      </main>
      <StorefrontFooter />
    </>
  );
}
