import { prisma } from "@/lib/prisma";
import { formatCents } from "@/lib/format";
import { DiscountRuleForm } from "@/components/admin/discount-rule-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { KitBuilderRuleToggle } from "@/components/admin/kit-builder-rule-toggle";

const TYPE_LABELS: Record<string, string> = {
  PERCENTAGE: "Percentual",
  FIXED_AMOUNT: "Valor fixo",
  FIXED_PRICE: "Preço fechado",
};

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
        <DiscountRuleForm />
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-wine-900/10 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-sand-100/60 text-left text-ink-900/60">
            <tr>
              <th className="px-5 py-3 font-medium">Nome</th>
              <th className="px-5 py-3 font-medium">Tipo</th>
              <th className="px-5 py-3 font-medium">Valor</th>
              <th className="px-5 py-3 font-medium">Qtd. mínima</th>
              <th className="px-5 py-3 font-medium">Monte seu kit</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {rules.map((rule) => (
              <tr key={rule.id} className="border-t border-wine-900/5">
                <td className="px-5 py-3 font-medium text-ink-900">{rule.name}</td>
                <td className="px-5 py-3 text-ink-900/60">{TYPE_LABELS[rule.type]}</td>
                <td className="px-5 py-3 text-ink-900/60">
                  {rule.type === "PERCENTAGE" ? `${rule.value}%` : formatCents(rule.value)}
                </td>
                <td className="px-5 py-3 text-ink-900/60">{rule.minQuantity}</td>
                <td className="px-5 py-3">
                  <KitBuilderRuleToggle ruleId={rule.id} isActive={rule.isKitBuilderRule} />
                </td>
                <td className="px-5 py-3 text-right">
                  <DeleteButton
                    url={`/api/admin/discount-rules/${rule.id}`}
                    confirmText="Excluir esta regra de desconto?"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rules.length === 0 ? (
          <p className="p-8 text-center text-ink-900/50">Nenhuma regra cadastrada ainda.</p>
        ) : null}
      </div>
    </div>
  );
}
