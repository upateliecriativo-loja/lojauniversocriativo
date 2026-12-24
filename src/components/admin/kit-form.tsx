"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ImageUploader } from "@/components/product/image-uploader";

type KitItemDraft = { productId: string; quantity: number };

export type KitEditData = {
  id: string;
  name: string;
  description: string | null;
  discountRuleId: string | null;
  featured: boolean;
  images: { url: string }[];
  items: { productId: string; quantity: number }[];
};

export function KitForm({
  products,
  discountRules,
  initialKit,
  onDone,
}: {
  products: { id: string; name: string }[];
  discountRules: { id: string; name: string }[];
  initialKit?: KitEditData;
  onDone?: () => void;
}) {
  const router = useRouter();
  const isEditing = Boolean(initialKit);
  const [name, setName] = useState(initialKit?.name ?? "");
  const [description, setDescription] = useState(initialKit?.description ?? "");
  const [discountRuleId, setDiscountRuleId] = useState(initialKit?.discountRuleId ?? "");
  const [featured, setFeatured] = useState(initialKit?.featured ?? false);
  const [images, setImages] = useState<string[]>(initialKit?.images.map((i) => i.url) ?? []);
  const [items, setItems] = useState<KitItemDraft[]>(
    initialKit?.items.length ? initialKit.items : [{ productId: products[0]?.id ?? "", quantity: 1 }],
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateItem(index: number, patch: Partial<KitItemDraft>) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  }

  function addItem() {
    setItems((prev) => [...prev, { productId: products[0]?.id ?? "", quantity: 1 }]);
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const url = isEditing ? `/api/admin/kits/${initialKit!.id}` : "/api/admin/kits";
      const res = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          discountRuleId: discountRuleId || null,
          featured,
          images,
          items,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Erro ao salvar kit.");
      }
      if (isEditing) {
        onDone?.();
      } else {
        setName("");
        setDescription("");
        setImages([]);
        setItems([{ productId: products[0]?.id ?? "", quantity: 1 }]);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar kit.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-wine-900/10 bg-white p-6">
      <div>
        <label className="label">Nome do kit</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label className="label">Descrição</label>
        <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div>
        <p className="label">Fotos do kit</p>
        <ImageUploader maxImages={6} value={images} onChange={setImages} />
      </div>
      <div>
        <label className="label">Regra de desconto aplicada</label>
        <select className="input" value={discountRuleId} onChange={(e) => setDiscountRuleId(e.target.value)}>
          <option value="">Sem desconto</option>
          {discountRules.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="label mb-0">Produtos no kit</label>
          <button type="button" onClick={addItem} className="btn-secondary">
            <Plus className="h-4 w-4" /> Adicionar produto
          </button>
        </div>
        <div className="space-y-3">
          {items.map((item, i) => (
            <div key={i} className="grid grid-cols-12 items-center gap-3">
              <select
                className="input col-span-8"
                value={item.productId}
                onChange={(e) => updateItem(i, { productId: e.target.value })}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <input
                className="input col-span-3"
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) => updateItem(i, { quantity: Number(e.target.value) })}
              />
              <button
                type="button"
                onClick={() => removeItem(i)}
                className="col-span-1 text-ink-900/40 hover:text-wine-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input id="kit-featured" type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
        <label htmlFor="kit-featured" className="text-sm">Exibir na página inicial</label>
      </div>

      {error ? <p className="rounded-lg bg-wine-50 px-4 py-2 text-sm text-wine-700">{error}</p> : null}

      <div className="flex gap-3">
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "Salvando..." : isEditing ? "Salvar alterações" : "Criar kit"}
        </button>
        {isEditing ? (
          <button type="button" onClick={onDone} className="btn-secondary">
            Cancelar
          </button>
        ) : null}
      </div>
    </form>
  );
}
