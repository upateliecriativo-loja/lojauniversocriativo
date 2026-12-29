import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [product, categories, discountRules] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { images: true, variants: true },
    }),
    prisma.category.findMany({ orderBy: { order: "asc" } }),
    prisma.discountRule.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);

  if (!product) notFound();

  return (
    <div>
      <h1 className="font-display text-3xl text-wine-800">Editar produto</h1>
      <div className="mt-8">
        <ProductForm
          categories={categories}
          discountRules={discountRules}
          initialData={{
            id: product.id,
            name: product.name,
            slug: product.slug,
            description: product.description,
            categoryId: product.categoryId,
            discountRuleId: product.discountRuleId,
            basePriceCents: product.basePriceCents,
            isPersonalizable: product.isPersonalizable,
            allowsReadyModel: product.allowsReadyModel,
            maxUploadImages: product.maxUploadImages,
            weightGrams: product.weightGrams,
            widthCm: product.widthCm,
            heightCm: product.heightCm,
            depthCm: product.depthCm,
            packagingType: product.packagingType,
            active: product.active,
            featured: product.featured,
            images: product.images
              .sort((a, b) => a.order - b.order)
              .map((i) => ({ url: i.url, alt: i.alt, isReadyModel: i.isReadyModel })),
            variants: product.variants.map((v) => ({
              id: v.id,
              name: v.name,
              sku: v.sku,
              priceCents: v.priceCents,
              unitsCount: v.unitsCount,
            })),
          }}
        />
      </div>
    </div>
  );
}
