import { prisma } from "@/lib/prisma";
import { DiscountRuleForm } from "@/components/admin/discount-rule-form";

export const dynamic = "force-dynamic";

export default async function DiscountRulesPage() {
  const rules = await prisma.discountRule.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <h1 className="font-display text-3xl text-wine-800">Regras de desconto</h1>
      <p className="mt-1 text-ink-900/60">
        Crie regras para aplicar desconto automaticamente em kits ou quando o
        cliente levar uma quantidade mínima de itens.
      </p>

      <div className="mt-8">
        <DiscountRuleForm rules={rules} />
      </div>
    </div>
  );
}
