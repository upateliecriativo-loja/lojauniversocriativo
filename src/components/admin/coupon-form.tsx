"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";

type Coupon = {
  id: string;
  code: string;
  name: string | null;
  percent: number;
  active: boolean;
  expiresAt: string | Date | null;
};

function toDateInputValue(value: string | Date | null) {
  if (!value) return "";
  const date = new Date(value);
  return date.toISOString().slice(0, 10);
}

function isExpired(value: string | Date | null) {
  if (!value) return false;
  return new Date(value).getTime() < Date.now();
}

export function CouponForm({ coupons }: { coupons: Coupon[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [percent, setPercent] = useState("10");
  const [expiresAt, setExpiresAt] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setEditingId(null);
    setCode("");
    setName("");
    setPercent("10");
    setExpiresAt("");
  }

  function startEdit(coupon: Coupon) {
    setEditingId(coupon.id);
    setCode(coupon.code);
    setName(coupon.name ?? "");
    setPercent(String(coupon.percent));
    setExpiresAt(toDateInputValue(coupon.expiresAt));
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir este cupom?")) return;
    await fetch(`/api/admin/cupons/${id}`, { method: "DELETE" });
    if (editingId === id) resetForm();
    router.refresh();
  }

  async function handleToggleActive(coupon: Coupon) {
    await fetch(`/api/admin/cupons/${coupon.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !coupon.active }),
    });
    router.refresh();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const url = editingId ? `/api/admin/cupons/${editingId}` : "/api/admin/cupons";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          name: name || null,
          percent: Number(percent.replace(",", ".")),
          expiresAt: expiresAt || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Erro ao salvar cupom.");
      }
      resetForm();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar cupom.");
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
        <div>
          <label className="label">Código</label>
          <input
            className="input uppercase"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="PROMO10"
            required
          />
        </div>
        <div>
          <label className="label">Nome (opcional)</label>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Promoção de aniversário"
          />
        </div>
        <div>
          <label className="label">Percentual de desconto (%)</label>
          <input
            className="input"
            type="text"
            inputMode="decimal"
            value={percent}
            onChange={(e) => setPercent(e.target.value)}
            onFocus={(e) => e.target.select()}
            required
          />
        </div>
        <div>
          <label className="label">Válido até (opcional)</label>
          <input
            className="input"
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
          />
        </div>

        {error ? <p className="sm:col-span-2 text-sm text-wine-700">{error}</p> : null}

        <div className="sm:col-span-2 flex gap-3">
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? "Salvando..." : editingId ? "Salvar alterações" : "Criar cupom"}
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
              <th className="px-5 py-3 font-medium">Código</th>
              <th className="px-5 py-3 font-medium">Nome</th>
              <th className="px-5 py-3 font-medium">Percentual</th>
              <th className="px-5 py-3 font-medium">Validade</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((coupon) => {
              const expired = isExpired(coupon.expiresAt);
              return (
                <tr key={coupon.id} className="border-t border-wine-900/5">
                  <td className="px-5 py-3 font-medium text-ink-900">{coupon.code}</td>
                  <td className="px-5 py-3 text-ink-900/60">{coupon.name || "—"}</td>
                  <td className="px-5 py-3 text-ink-900/60">{coupon.percent}%</td>
                  <td className="px-5 py-3 text-ink-900/60">
                    {coupon.expiresAt
                      ? new Date(coupon.expiresAt).toLocaleDateString("pt-BR")
                      : "Sem validade"}
                  </td>
                  <td className="px-5 py-3">
                    <button
                      onClick={() => handleToggleActive(coupon)}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        coupon.active && !expired
                          ? "bg-green-100 text-green-700"
                          : "bg-ink-900/10 text-ink-900/50"
                      }`}
                    >
                      {expired ? "Expirado" : coupon.active ? "Ativo" : "Inativo"}
                    </button>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button
                        onClick={() => startEdit(coupon)}
                        className="text-xs text-ink-900/60 hover:text-wine-700"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(coupon.id)}
                        className="text-ink-900/40 hover:text-wine-700"
                        aria-label="Excluir cupom"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {coupons.length === 0 ? (
          <p className="p-8 text-center text-ink-900/50">Nenhum cupom cadastrado ainda.</p>
        ) : null}
      </div>
    </div>
  );
}
