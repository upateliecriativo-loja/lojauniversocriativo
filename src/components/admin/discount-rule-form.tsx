"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { parseReaisToCents, centsToReaisInput } from "@/lib/currency";
import { formatCents } from "@/lib/format";
import { KitBuilderRuleToggle } from "@/components/admin/kit-builder-rule-toggle";
import { ColorPickerInput } from "@/components/admin/color-picker-input";
import { DiscountCornerBadge, type DiscountLabelStyle } from "@/components/storefront/discount-label";

const TYPE_LABELS: Record<string, string> = {
  PERCENTAGE: "Percentual",
  FIXED_AMOUNT: "Valor fixo",
  FIXED_PRICE: "Preço fechado",
};

const LABEL_STYLE_OPTIONS: { value: DiscountLabelStyle; label: string }[] = [
  { value: "INLINE", label: "Texto no card (atual)" },
  { value: "CIRCLE", label: "Círculo no canto da imagem" },
  { value: "RIBBON", label: "Tarja diagonal no canto" },
  { value: "PILL", label: "Etiqueta arredondada (pill)" },
  { value: "STAR", label: "Selo (estrela)" },
];

type DiscountRule = {
  id: string;
  name: string;
  description: string | null;
  type: "PERCENTAGE" | "FIXED_AMOUNT" | "FIXED_PRICE";
  value: number;
  minQuantity: number;
  isKitBuilderRule: boolean;
  labelStyle: DiscountLabelStyle;
  labelBgColor: string;
  labelTextColor: string;
  labelIconSize: number;
  labelFontSize: number;
};

export function DiscountRuleForm({ rules }: { rules: DiscountRule[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("PERCENTAGE");
  const [value, setValue] = useState("10");
  const [minQuantity, setMinQuantity] = useState("2");
  const [labelStyle, setLabelStyle] = useState<DiscountLabelStyle>("INLINE");
  const [labelBgColor, setLabelBgColor] = useState("#5b0e18");
  const [labelTextColor, setLabelTextColor] = useState("#faeec9");
  const [labelIconSize, setLabelIconSize] = useState(56);
  const [labelFontSize, setLabelFontSize] = useState(11);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isMoneyValue = type !== "PERCENTAGE";

  function resetForm() {
    setEditingId(null);
    setName("");
    setDescription("");
    setType("PERCENTAGE");
    setValue("10");
    setMinQuantity("2");
    setLabelStyle("INLINE");
    setLabelBgColor("#5b0e18");
    setLabelTextColor("#faeec9");
    setLabelIconSize(56);
    setLabelFontSize(11);
  }

  function startEdit(rule: DiscountRule) {
    setEditingId(rule.id);
    setName(rule.name);
    setDescription(rule.description ?? "");
    setType(rule.type);
    setValue(rule.type === "PERCENTAGE" ? String(rule.value) : centsToReaisInput(rule.value));
    setMinQuantity(String(rule.minQuantity));
    setLabelStyle(rule.labelStyle);
    setLabelBgColor(rule.labelBgColor);
    setLabelTextColor(rule.labelTextColor);
    setLabelIconSize(rule.labelIconSize);
    setLabelFontSize(rule.labelFontSize);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir esta regra de desconto?")) return;
    await fetch(`/api/admin/discount-rules/${id}`, { method: "DELETE" });
    if (editingId === id) resetForm();
    router.refresh();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const finalValue = isMoneyValue ? parseReaisToCents(value) : Number(value.replace(",", "."));
    try {
      const url = editingId ? `/api/admin/discount-rules/${editingId}` : "/api/admin/discount-rules";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          type,
          value: finalValue,
          minQuantity: Number(minQuantity) || 1,
          labelStyle,
          labelBgColor,
          labelTextColor,
          labelIconSize,
          labelFontSize,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Erro ao salvar regra de desconto.");
      }
      resetForm();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar regra de desconto.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-2xl border border-wine-900/10 bg-white p-6 sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          <label className="label">Nome da regra</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Descrição</label>
          <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div>
          <label className="label">Tipo de desconto</label>
          <select
            className="input"
            value={type}
            onChange={(e) => {
              const newType = e.target.value;
              setType(newType);
              setValue(newType === "PERCENTAGE" ? "10" : "0,00");
            }}
          >
            <option value="PERCENTAGE">Percentual (%)</option>
            <option value="FIXED_AMOUNT">Valor fixo (R$)</option>
            <option value="FIXED_PRICE">Preço fechado do kit (R$)</option>
          </select>
        </div>
        <div>
          <label className="label">{isMoneyValue ? "Valor (R$)" : "Valor (%)"}</label>
          <input
            className="input"
            type="text"
            inputMode="decimal"
            placeholder={isMoneyValue ? "0,00" : "10"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={(e) => e.target.select()}
            required
          />
        </div>
        <div>
          <label className="label">Quantidade mínima de itens</label>
          <input
            className="input"
            type="number"
            min={1}
            value={minQuantity}
            onChange={(e) => setMinQuantity(e.target.value)}
          />
        </div>

        <div className="sm:col-span-2 border-t border-wine-900/10 pt-4">
          <p className="mb-3 text-sm font-medium text-ink-900">Etiqueta de desconto na vitrine</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Exibição</label>
              <select
                className="input"
                value={labelStyle}
                onChange={(e) => setLabelStyle(e.target.value as DiscountLabelStyle)}
              >
                {LABEL_STYLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {labelStyle !== "INLINE" ? (
              <>
                <ColorPickerInput label="Cor de fundo" value={labelBgColor} onChange={setLabelBgColor} />
                <ColorPickerInput label="Cor do texto" value={labelTextColor} onChange={setLabelTextColor} />

                <div>
                  <label className="label">Tamanho do ícone ({labelIconSize}px)</label>
                  <input
                    className="w-full"
                    type="range"
                    min={32}
                    max={96}
                    step={2}
                    value={labelIconSize}
                    onChange={(e) => setLabelIconSize(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="label">Tamanho da fonte ({labelFontSize}px)</label>
                  <input
                    className="w-full"
                    type="range"
                    min={8}
                    max={20}
                    step={1}
                    value={labelFontSize}
                    onChange={(e) => setLabelFontSize(Number(e.target.value))}
                  />
                </div>

                <div className="sm:col-span-2">
                  <p className="label">Pré-visualização</p>
                  <div className="relative h-32 w-32 overflow-hidden rounded-xl bg-sand-200">
                    <DiscountCornerBadge
                      rule={{
                        labelStyle,
                        labelBgColor,
                        labelTextColor,
                        labelIconSize,
                        labelFontSize,
                        name: name || "Nome da regra",
                      }}
                    />
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>

        {error ? <p className="sm:col-span-2 text-sm text-wine-700">{error}</p> : null}

        <div className="sm:col-span-2 flex gap-3">
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? "Salvando..." : editingId ? "Salvar alterações" : "Criar regra de desconto"}
          </button>
          {editingId ? (
            <button type="button" onClick={resetForm} className="btn-secondary">
              Cancelar
            </button>
          ) : null}
        </div>
      </form>

      <div className="mt-8 overflow-hidden rounded-2xl border border-wine-900/10 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-sand-100/60 text-left text-ink-900/60">
            <tr>
              <th className="px-5 py-3 font-medium">Nome</th>
              <th className="px-5 py-3 font-medium">Tipo</th>
              <th className="px-5 py-3 font-medium">Valor</th>
              <th className="px-5 py-3 font-medium">Qtd. mínima</th>
              <th className="px-5 py-3 font-medium">Etiqueta</th>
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
                <td className="px-5 py-3 text-ink-900/60">
                  {LABEL_STYLE_OPTIONS.find((o) => o.value === rule.labelStyle)?.label}
                </td>
                <td className="px-5 py-3">
                  <KitBuilderRuleToggle ruleId={rule.id} isActive={rule.isKitBuilderRule} />
                </td>
                <td className="px-5 py-3 text-right">
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() => startEdit(rule)}
                      className="text-xs text-ink-900/60 hover:text-wine-700"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(rule.id)}
                      className="text-ink-900/40 hover:text-wine-700"
                      aria-label="Excluir regra de desconto"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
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
