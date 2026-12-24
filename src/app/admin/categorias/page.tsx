import { prisma } from "@/lib/prisma";
import { CategoryManager } from "@/components/admin/category-manager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({ orderBy: { order: "asc" } });

  return (
    <div>
      <h1 className="font-display text-3xl text-wine-800">Categorias</h1>
      <p className="mt-1 text-ink-900/60">
        Organize os produtos em categorias exibidas na loja e usadas no
        cadastro de produtos.
      </p>

      <div className="mt-8">
        <CategoryManager categories={categories} />
      </div>
    </div>
  );
}
