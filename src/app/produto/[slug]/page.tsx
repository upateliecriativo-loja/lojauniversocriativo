import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomerEmail } from "@/lib/customer-auth";
import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";
import { ProductPersonalizer } from "@/components/product/product-personalizer";
import { ProductGallery } from "@/components/product/product-gallery";
import { FavoriteButton } from "@/components/storefront/favorite-button";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const email = await getCurrentCustomerEmail();

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { order: "asc" } },
      variants: { where: { active: true } },
      finishes: { where: { active: true }, orderBy: { order: "asc" } },
      discountRule: true,
    },
  });

  if (!product || !product.active) notFound();

  const isFavorited = email
    ? Boolean(await prisma.favorite.findUnique({ where: { email_productId: { email, productId: product.id } } }))
    : false;

  const showcaseImages = product.images.filter((i) => !i.isReadyModel);
  const mainImage = showcaseImages[0] ?? product.images[0];
  const readyModels = product.images.filter((i) => i.isReadyModel);

  return (
    <>
      <StorefrontHeader />
      <main className="flex-1">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 lg:grid-cols-2">
          <ProductGallery
            images={showcaseImages.map((i) => ({ url: i.url, alt: i.alt }))}
            productName={product.name}
            discountRule={product.discountRule}
          />

          <div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="font-display text-3xl text-wine-800">{product.name}</h1>
              <FavoriteButton
                productId={product.id}
                initialFavorited={isFavorited}
                loggedIn={Boolean(email)}
                className="shrink-0 border border-wine-900/10"
              />
            </div>
            <p className="mt-3 text-ink-900/70">{product.description}</p>

            <div className="mt-8">
              <ProductPersonalizer
                productId={product.id}
                productSlug={product.slug}
                productName={product.name}
                basePriceCents={product.basePriceCents}
                discountRule={product.discountRule}
                aspectRatio={product.widthCm / product.heightCm}
                mainImage={mainImage?.url ?? ""}
                variants={product.variants.map((v) => ({
                  id: v.id,
                  name: v.name,
                  priceCents: v.priceCents,
                  unitsCount: v.unitsCount,
                }))}
                finishes={product.finishes.map((f) => ({
                  id: f.id,
                  name: f.name,
                  isDefault: f.isDefault,
                  extraCostCents: f.extraCostCents,
                }))}
                readyModels={readyModels.map((m) => ({
                  id: m.id,
                  url: m.url,
                  alt: m.alt,
                }))}
                allowsReadyModel={product.allowsReadyModel && readyModels.length > 0}
                maxUploadImages={product.maxUploadImages}
              />
            </div>
          </div>
        </div>
      </main>
      <StorefrontFooter />
    </>
  );
}
