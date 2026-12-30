"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUp, ArrowDown, Trash2 } from "lucide-react";
import { PROMO_ICON_KEYS, PROMO_ICON_LABELS, getPromoIcon } from "@/lib/promo-icons";

type PromoBarItem = {
  id: string;
  icon: string;
  text: string;
};

export function PromoBarManager({
  enabled: initialEnabled,
  items: initialItems,
}: {
  enabled: boolean;
  items: PromoBarItem[];
}) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [items, setItems] = useState(initialItems);
  const [icon, setIcon] = useState(PROMO_ICON_KEYS[0]);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);

  async function toggleEnabled() {
    const next = !enabled;
    setEnabled(next);
    await fetch("/api/admin/site-config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ promoBarEnabled: next }),
    });
    router.refresh();
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/promo-bar-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ icon, text }),
      });
      const created = await res.json();
      setItems((prev) => [...prev, created]);
      setText("");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir este item da barra?")) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
    await fetch(`/api/admin/promo-bar-items/${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function persistOrder(next: PromoBarItem[]) {
    setSaving(true);
    await fetch("/api/admin/promo-bar-items/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: next.map((i) => i.id) }),
    });
    setSaving(false);
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    persistOrder(next);
  }

  return (
    <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
      <div className="flex items-start gap-3">
        <input type="checkbox" className="mt-1 h-4 w-4" checked={enabled} onChange={toggleEnabled} />
        <div>
          <h2 className="font-display text-lg text-wine-800">Barra de Informações</h2>
          <p className="text-sm text-ink-900/60">
            Faixa com ícone + texto exibida logo abaixo do menu, em todas as páginas da loja (ex:
            entrega, segurança, formas de pagamento).
          </p>
        </div>
      </div>

      <form onSubmit={handleCreate} className="mt-5 flex flex-wrap items-end gap-3 border-t border-wine-900/10 pt-5">
        <div>
          <label className="label">Ícone</label>
          <select className="input" value={icon} onChange={(e) => setIcon(e.target.value)}>
            {PROMO_ICON_KEYS.map((key) => (
              <option key={key} value={key}>
                {PROMO_ICON_LABELS[key]}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="label">Texto</label>
          <input
            className="input"
            placeholder="Ex: Enviamos para todo o Brasil"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "Adicionando..." : "Adicionar item"}
        </button>
      </form>

      <div className="mt-5 space-y-2">
        {items.map((item, index) => {
          const Icon = getPromoIcon(item.icon);
          return (
            <div
              key={item.id}
              className="flex items-center gap-3 rounded-xl border border-wine-900/10 bg-sand-50/60 px-4 py-3"
            >
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0 || saving}
                  className="text-ink-900/40 hover:text-wine-700 disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Mover para cima"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === items.length - 1 || saving}
                  className="text-ink-900/40 hover:text-wine-700 disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Mover para baixo"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>
              <Icon className="h-5 w-5 shrink-0 text-wine-700" />
              <span className="flex-1 text-sm text-ink-900">{item.text}</span>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="text-ink-900/40 hover:text-wine-700"
                aria-label="Excluir item"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          );
        })}

        {items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-wine-900/15 p-6 text-center text-sm text-ink-900/50">
            Nenhum item cadastrado ainda.
          </p>
        ) : null}
      </div>
    </section>
  );
}
