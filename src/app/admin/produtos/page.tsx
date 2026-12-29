import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductsTable } from "@/components/admin/products-table";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { category: true, discountRule: true },
    orderBy: { order: "asc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl text-wine-800">Produtos</h1>
        <Link href="/admin/produtos/novo" className="btn-primary flex items-center gap-2">
          <Plus className="h-4 w-4" /> Novo produto
        </Link>
      </div>
      <p className="mt-1 text-ink-900/60">
        Use as setas para definir a ordem de exibição dos produtos na loja.
      </p>

      <ProductsTable
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          categoryName: p.category?.name ?? null,
          basePriceCents: p.basePriceCents,
          active: p.active,
          discountRuleName: p.discountRule?.name ?? null,
        }))}
      />
    </div>
  );
}
