import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";
import { FixedKitContent } from "@/components/kit-builder/fixed-kit-content";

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
      items: {
        include: {
          product: {
            include: {
              images: { orderBy: { order: "asc" } },
              variants: { where: { active: true } },
              finishes: { where: { active: true }, orderBy: { order: "asc" } },
            },
          },
        },
      },
      images: { orderBy: { order: "asc" } },
      discountRule: true,
    },
  });

  if (!kit || !kit.active) notFound();

  const items = kit.items.map((kitItem) => {
    const product = kitItem.product;
    const showcaseImages = product.images.filter((i) => !i.isReadyModel);
    const readyModels = product.images.filter((i) => i.isReadyModel);
    const mainImage = showcaseImages[0] ?? product.images[0];
    return {
      kitItemId: kitItem.id,
      quantity: kitItem.quantity,
      product: {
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
      },
    };
  });

  return (
    <>
      <StorefrontHeader />
      <main className="flex-1">
        <FixedKitContent
          kitId={kit.id}
          kitName={kit.name}
          kitDescription={kit.description}
          kitImages={kit.images.map((i) => i.url)}
          items={items}
          discountRule={
            kit.discountRule
              ? {
                  type: kit.discountRule.type,
                  value: kit.discountRule.value,
                  name: kit.discountRule.name,
                  labelStyle: kit.discountRule.labelStyle,
                  labelBgColor: kit.discountRule.labelBgColor,
                  labelTextColor: kit.discountRule.labelTextColor,
                  labelIconSize: kit.discountRule.labelIconSize,
                  labelFontSize: kit.discountRule.labelFontSize,
                }
              : null
          }
        />
      </main>
      <StorefrontFooter />
    </>
  );
}
