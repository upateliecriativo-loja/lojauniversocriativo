import { prisma } from "@/lib/prisma";
import { KitForm } from "@/components/admin/kit-form";
import { DeleteButton } from "@/components/admin/delete-button";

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
          <div key={kit.id} className="rounded-2xl border border-wine-900/10 bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-sand-100">
                  {kit.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={kit.images[0].url} alt={kit.name} className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div>
                  <p className="font-display text-lg text-wine-800">{kit.name}</p>
                  <p className="text-sm text-ink-900/60">{kit.description}</p>
                </div>
              </div>
              <DeleteButton url={`/api/admin/kits/${kit.id}`} confirmText="Excluir este kit?" />
            </div>
            <ul className="mt-3 space-y-1 text-sm text-ink-900/70">
              {kit.items.map((item) => (
                <li key={item.id}>{item.quantity}x {item.product.name}</li>
              ))}
            </ul>
            {kit.discountRule ? (
              <span className="mt-3 inline-block rounded-full bg-wine-700/10 px-3 py-1 text-xs font-medium text-wine-700">
                {kit.discountRule.name}
              </span>
            ) : null}
          </div>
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
