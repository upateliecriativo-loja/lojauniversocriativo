"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUp, ArrowDown } from "lucide-react";
import { formatCents } from "@/lib/format";
import { ProductRowActions } from "@/components/admin/product-row-actions";

type Product = {
  id: string;
  name: string;
  categoryName: string | null;
  basePriceCents: number;
  active: boolean;
  discountRuleName: string | null;
};

export function ProductsTable({ products: initialProducts }: { products: Product[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [saving, setSaving] = useState(false);

  async function persistOrder(next: Product[]) {
    setSaving(true);
    await fetch("/api/admin/products/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: next.map((p) => p.id) }),
    });
    setSaving(false);
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= products.length) return;
    const next = [...products];
    [next[index], next[target]] = [next[target], next[index]];
    setProducts(next);
    persistOrder(next);
  }

  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-wine-900/10 bg-white">
      <table className="w-full text-sm">
        <thead className="bg-sand-100/60 text-left text-ink-900/60">
          <tr>
            <th className="px-5 py-3 font-medium">Ordem</th>
            <th className="px-5 py-3 font-medium">Produto</th>
            <th className="px-5 py-3 font-medium">Categoria</th>
            <th className="px-5 py-3 font-medium">Preço base</th>
            <th className="px-5 py-3 font-medium">Desconto</th>
            <th className="px-5 py-3 font-medium">Status</th>
            <th className="px-5 py-3"></th>
          </tr>
        </thead>
        <tbody>
          {products.map((p, i) => (
            <tr key={p.id} className="border-t border-wine-900/5">
              <td className="px-5 py-3">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => move(i, -1)}
                    disabled={i === 0 || saving}
                    className="text-ink-900/40 hover:text-wine-700 disabled:cursor-not-allowed disabled:opacity-30"
                    aria-label="Mover para cima"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => move(i, 1)}
                    disabled={i === products.length - 1 || saving}
                    className="text-ink-900/40 hover:text-wine-700 disabled:cursor-not-allowed disabled:opacity-30"
                    aria-label="Mover para baixo"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              </td>
              <td className="px-5 py-3">
                <Link href={`/admin/produtos/${p.id}`} className="font-medium text-ink-900 hover:text-wine-700">
                  {p.name}
                </Link>
              </td>
              <td className="px-5 py-3 text-ink-900/60">{p.categoryName ?? "—"}</td>
              <td className="px-5 py-3 text-ink-900/60">{formatCents(p.basePriceCents)}</td>
              <td className="px-5 py-3 text-ink-900/60">{p.discountRuleName ?? "—"}</td>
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
  );
}
