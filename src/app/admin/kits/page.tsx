import { prisma } from "@/lib/prisma";
import { KitForm } from "@/components/admin/kit-form";
import { KitListItem } from "@/components/admin/kit-list-item";

export const dynamic = "force-dynamic";

export default async function AdminKitsPage() {
  const [kits, products, discountRules] = await Promise.all([
    prisma.kit.findMany({
      include: {
        items: { include: { product: true } },
        images: { orderBy: { order: "asc" } },
        discountRule: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.discountRule.findMany({ where: { active: true } }),
  ]);

  return (
    <div>
      <h1 className="font-display text-3xl text-wine-800">Kits</h1>
      <p className="mt-1 text-ink-900/60">
        Monte combinações de produtos com desconto aplicado automaticamente.
      </p>

      <div className="mt-8">
        <KitForm products={products} discountRules={discountRules} />
      </div>

      <div className="mt-8 space-y-4">
        {kits.map((kit) => (
          <KitListItem key={kit.id} kit={kit} products={products} discountRules={discountRules} />
        ))}

        {kits.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-wine-900/15 p-8 text-center text-ink-900/50">
            Nenhum kit cadastrado ainda.
          </p>
        ) : null}
      </div>
    </div>
  );
}
