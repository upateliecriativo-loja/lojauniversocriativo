"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatCents } from "@/lib/format";
import { parseReaisToCents, centsToReaisInput } from "@/lib/currency";

type Finish = {
  id: string;
  name: string;
  active: boolean;
  isDefault: boolean;
  extraCostCents: number;
  products: { id: string; name: string }[];
};

export function FinishManager({
  finishes,
  products,
}: {
  finishes: Finish[];
  products: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [extraCostReais, setExtraCostReais] = useState("0,00");
  const [productIds, setProductIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setEditingId(null);
    setName("");
    setIsDefault(false);
    setExtraCostReais("0,00");
    setProductIds([]);
  }

  function startEdit(finish: Finish) {
    setEditingId(finish.id);
    setName(finish.name);
    setIsDefault(finish.isDefault);
    setExtraCostReais(centsToReaisInput(finish.extraCostCents));
    setProductIds(finish.products.map((p) => p.id));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleProduct(id: string) {
    setProductIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const url = editingId ? `/api/admin/finishes/${editingId}` : "/api/admin/finishes";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          isDefault,
          extraCostCents: parseReaisToCents(extraCostReais),
          productIds,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Erro ao salvar acabamento.");
      }
      resetForm();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar acabamento.");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleActive(finish: Finish) {
    await fetch(`/api/admin/finishes/${finish.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !finish.active }),
    });
    router.refresh();
  }

  async function makeDefault(finish: Finish) {
    await fetch(`/api/admin/finishes/${finish.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDefault: true }),
    });
    router.refresh();
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir este acabamento?")) return;
    await fetch(`/api/admin/finishes/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div>
      <form
        onSubmit={handleCreate}
        className="space-y-5 rounded-2xl border border-wine-900/10 bg-white p-6"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Nome do acabamento</label>
            <input
              className="input"
              placeholder="ex: Fosco, Brilho, Com moldura"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">Custo adicional (R$)</label>
            <input
              className="input"
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              value={extraCostReais}
              onChange={(e) => setExtraCostReais(e.target.value)}
              onFocus={(e) => e.target.select()}
            />
          </div>
          <div className="flex items-center gap-2 pt-7">
            <input
              id="finish-default"
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
            />
            <label htmlFor="finish-default" className="text-sm">
              Selecionado por padrão para o cliente
            </label>
          </div>
        </div>

        <div>
          <p className="label">Aplica-se aos produtos</p>
          <div className="grid max-h-56 gap-2 overflow-y-auto rounded-lg border border-wine-900/10 p-3 sm:grid-cols-2">
            {products.map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={productIds.includes(p.id)}
                  onChange={() => toggleProduct(p.id)}
                />
                {p.name}
              </label>
            ))}
            {products.length === 0 ? (
              <p className="text-sm text-ink-900/50">Nenhum produto cadastrado ainda.</p>
            ) : null}
          </div>
        </div>

        {error ? <p className="text-sm text-wine-700">{error}</p> : null}

        <div className="flex gap-3">
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? "Salvando..." : editingId ? "Salvar alterações" : "Criar acabamento"}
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
              <th className="px-5 py-3 font-medium">Custo adicional</th>
              <th className="px-5 py-3 font-medium">Produtos</th>
              <th className="px-5 py-3 font-medium">Padrão</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {finishes.map((finish) => (
              <tr key={finish.id} className="border-t border-wine-900/5">
                <td className="px-5 py-3 font-medium text-ink-900">{finish.name}</td>
                <td className="px-5 py-3 text-ink-900/60">
                  {finish.extraCostCents > 0 ? `+${formatCents(finish.extraCostCents)}` : "Grátis"}
                </td>
                <td className="px-5 py-3 text-ink-900/60">
                  {finish.products.length > 0
                    ? finish.products.map((p) => p.name).join(", ")
                    : "—"}
                </td>
                <td className="px-5 py-3">
                  {finish.isDefault ? (
                    <span className="rounded-full bg-gold-400/20 px-3 py-1 text-xs font-medium text-wine-700">
                      Padrão
                    </span>
                  ) : (
                    <button
                      onClick={() => makeDefault(finish)}
                      className="text-xs text-ink-900/40 hover:text-wine-700"
                    >
                      tornar padrão
                    </button>
                  )}
                </td>
                <td className="px-5 py-3">
                  <button
                    onClick={() => toggleActive(finish)}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium",
                      finish.active ? "bg-wine-700/10 text-wine-700" : "bg-sand-200 text-ink-900/50",
                    )}
                  >
                    {finish.active ? "Ativo" : "Inativo"}
                  </button>
                </td>
                <td className="px-5 py-3 text-right">
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() => startEdit(finish)}
                      className="text-xs text-ink-900/60 hover:text-wine-700"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(finish.id)}
                      className="text-ink-900/40 hover:text-wine-700"
                      aria-label="Excluir acabamento"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {finishes.length === 0 ? (
          <p className="p-8 text-center text-ink-900/50">Nenhum acabamento cadastrado ainda.</p>
        ) : null}
      </div>
    </div>
  );
}
