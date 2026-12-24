import { prisma } from "@/lib/prisma";
import { FinishManager } from "@/components/admin/finish-manager";

export const dynamic = "force-dynamic";

export default async function AdminFinishesPage() {
  const [finishes, products] = await Promise.all([
    prisma.finish.findMany({
      include: { products: { select: { id: true, name: true } } },
      orderBy: { order: "asc" },
    }),
    prisma.product.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <h1 className="font-display text-3xl text-wine-800">Acabamentos</h1>
      <p className="mt-1 text-ink-900/60">
        Crie tipos de acabamento (ex: fosco, brilho) e escolha em quais produtos cada um
        aparece. Um acabamento marcado como padrão já vem selecionado para o cliente.
      </p>

      <div className="mt-8">
        <FinishManager finishes={finishes} products={products} />
      </div>
    </div>
  );
}
