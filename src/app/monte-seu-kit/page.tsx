import { prisma } from "@/lib/prisma";
import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";
import { KitBuilderContent } from "@/components/kit-builder/kit-builder-content";

export const dynamic = "force-dynamic";

export default async function MonteSeuKitPage() {
  const [products, discountRule] = await Promise.all([
    prisma.product.findMany({
      where: { active: true },
      include: {
        images: { orderBy: { order: "asc" } },
        variants: { where: { active: true } },
        finishes: { where: { active: true }, orderBy: { order: "asc" } },
      },
      orderBy: { order: "asc" },
    }),
    prisma.discountRule.findFirst({ where: { isKitBuilderRule: true, active: true } }),
  ]);

  const items = products.map((product) => {
    const showcaseImages = product.images.filter((i) => !i.isReadyModel);
    const readyModels = product.images.filter((i) => i.isReadyModel);
    const mainImage = showcaseImages[0] ?? product.images[0];
    return {
      id: product.id,
      slug: product.slug,
      name: product.name,
      basePriceCents: product.basePriceCents,
      mainImageUrl: mainImage?.url ?? "",
      aspectRatio: product.widthCm / product.heightCm,
      allowsReadyModel: product.allowsReadyModel && readyModels.length > 0,
      maxUploadImages: product.maxUploadImages,
      variants: product.variants.map((v) => ({
        id: v.id,
        name: v.name,
        priceCents: v.priceCents,
        unitsCount: v.unitsCount,
      })),
      finishes: product.finishes.map((f) => ({
        id: f.id,
        name: f.name,
        isDefault: f.isDefault,
        extraCostCents: f.extraCostCents,
      })),
      readyModels: readyModels.map((m) => ({ id: m.id, url: m.url, alt: m.alt })),
    };
  });

  return (
    <>
      <StorefrontHeader />
      <main className="flex-1">
        <KitBuilderContent
          products={items}
          minQuantity={discountRule?.minQuantity ?? 3}
          discountRule={
            discountRule ? { type: discountRule.type, value: discountRule.value } : null
          }
        />
      </main>
      <StorefrontFooter />
    </>
  );
}
