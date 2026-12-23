import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCents } from "@/lib/format";
import { ProductRowActions } from "@/components/admin/product-row-actions";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl text-wine-800">Produtos</h1>
        <Link href="/admin/produtos/novo" className="btn-primary flex items-center gap-2">
          <Plus className="h-4 w-4" /> Novo produto
        </Link>
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-wine-900/10 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-sand-100/60 text-left text-ink-900/60">
            <tr>
              <th className="px-5 py-3 font-medium">Produto</th>
              <th className="px-5 py-3 font-medium">Categoria</th>
              <th className="px-5 py-3 font-medium">Preço base</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-wine-900/5">
                <td className="px-5 py-3">
                  <Link href={`/admin/produtos/${p.id}`} className="font-medium text-ink-900 hover:text-wine-700">
                    {p.name}
                  </Link>
                </td>
                <td className="px-5 py-3 text-ink-900/60">{p.category?.name ?? "—"}</td>
                <td className="px-5 py-3 text-ink-900/60">{formatCents(p.basePriceCents)}</td>
                <td className="px-5 py-3">
                  <ProductRowActions productId={p.id} active={p.active} />
                </td>
                <td className="px-5 py-3 text-right">
                  <Link href={`/admin/produtos/${p.id}`} className="text-wine-700 hover:underline">
                    editar
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {products.length === 0 ? (
          <p className="p-8 text-center text-ink-900/50">Nenhum produto cadastrado ainda.</p>
        ) : null}
      </div>
    </div>
  );
}
