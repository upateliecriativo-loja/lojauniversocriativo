"use client";

import { useState } from "react";
import { DeleteButton } from "@/components/admin/delete-button";
import { KitForm } from "@/components/admin/kit-form";

type Kit = {
  id: string;
  name: string;
  description: string | null;
  discountRuleId: string | null;
  featured: boolean;
  images: { url: string }[];
  items: { id: string; productId: string; quantity: number; product: { name: string } }[];
  discountRule: { name: string } | null;
};

export function KitListItem({
  kit,
  products,
  discountRules,
}: {
  kit: Kit;
  products: { id: string; name: string }[];
  discountRules: { id: string; name: string }[];
}) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <KitForm
        products={products}
        discountRules={discountRules}
        initialKit={{
          id: kit.id,
          name: kit.name,
          description: kit.description,
          discountRuleId: kit.discountRuleId,
          featured: kit.featured,
          images: kit.images,
          items: kit.items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }}
        onDone={() => setEditing(false)}
      />
    );
  }

  return (
    <div className="rounded-2xl border border-wine-900/10 bg-white p-6">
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
        <div className="flex items-center gap-3">
          <button
            onClick={() => setEditing(true)}
            className="text-sm text-ink-900/60 hover:text-wine-700"
          >
            Editar
          </button>
          <DeleteButton url={`/api/admin/kits/${kit.id}`} confirmText="Excluir este kit?" />
        </div>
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
  );
}
