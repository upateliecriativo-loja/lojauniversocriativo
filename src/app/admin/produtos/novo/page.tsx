import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const [categories, discountRules] = await Promise.all([
    prisma.category.findMany({ orderBy: { order: "asc" } }),
    prisma.discountRule.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <h1 className="font-display text-3xl text-wine-800">Novo produto</h1>
      <div className="mt-8">
        <ProductForm categories={categories} discountRules={discountRules} />
      </div>
    </div>
  );
}
