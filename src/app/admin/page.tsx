import Link from "next/link";
import { Package, Layers, Tag, FolderTree } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [productCount, kitCount, discountCount, categoryCount] = await Promise.all([
    prisma.product.count(),
    prisma.kit.count(),
    prisma.discountRule.count(),
    prisma.category.count(),
  ]);

  const cards = [
    { label: "Produtos", value: productCount, href: "/admin/produtos", icon: Package },
    { label: "Kits", value: kitCount, href: "/admin/kits", icon: Layers },
    { label: "Regras de desconto", value: discountCount, href: "/admin/descontos", icon: Tag },
    { label: "Categorias", value: categoryCount, href: "/admin/produtos", icon: FolderTree },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl text-wine-800">Dashboard</h1>
      <p className="mt-1 text-ink-900/60">
        Visão geral da loja. Use o menu ao lado para gerenciar produtos, kits,
        descontos e as configurações da página.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-2xl border border-wine-900/10 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <card.icon className="h-6 w-6 text-wine-700" />
            <p className="mt-4 text-3xl font-display text-ink-900">{card.value}</p>
            <p className="text-sm text-ink-900/60">{card.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
