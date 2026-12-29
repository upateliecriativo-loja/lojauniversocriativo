"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { useCart, type CartItem } from "@/components/cart/cart-context";
import { ProductPersonalizer } from "@/components/product/product-personalizer";
import { formatCents } from "@/lib/format";
import { applyDiscountRule, allocateProportionally } from "@/lib/discount";
import { DiscountCornerBadge, type DiscountLabelStyle } from "@/components/storefront/discount-label";

type Variant = { id: string; name: string; priceCents: number; unitsCount: number };
type Finish = { id: string; name: string; isDefault: boolean; extraCostCents: number };
type ReadyModel = { id: string; url: string; alt: string | null };

type KitProduct = {
  id: string;
  slug: string;
  name: string;
  basePriceCents: number;
  mainImageUrl: string;
  aspectRatio: number;
  allowsReadyModel: boolean;
  maxUploadImages: number;
  variants: Variant[];
  finishes: Finish[];
  readyModels: ReadyModel[];
};

type KitItem = { kitItemId: string; quantity: number; product: KitProduct };

export function FixedKitContent({
  kitId,
  kitName,
  kitDescription,
  kitImages,
  items,
  discountRule,
}: {
  kitId: string;
  kitName: string;
  kitDescription: string | null;
  kitImages: string[];
  items: KitItem[];
  discountRule:
    | {
        type: "PERCENTAGE" | "FIXED_AMOUNT" | "FIXED_PRICE";
        value: number;
        name: string;
        labelStyle: DiscountLabelStyle;
        labelBgColor: string;
        labelTextColor: string;
        labelIconSize: number;
        labelFontSize: number;
      }
    | null;
}) {
  const router = useRouter();
  const { addItem } = useCart();
  const [selections, setSelections] = useState<Record<string, Omit<CartItem, "id"> | undefined>>({});
  const [activeKitItemId, setActiveKitItemId] = useState<string | null>(null);

  const activeKitItem = items.find((i) => i.kitItemId === activeKitItemId) ?? null;
  const completedCount = Object.values(selections).filter(Boolean).length;
  const allPersonalized = completedCount === items.length;

  const { subtotalCents, discountedTotalCents } = useMemo(() => {
    const entries = items
      .map((i) => ({ kitItem: i, selection: selections[i.kitItemId] }))
      .filter((e) => e.selection);

    const subtotal = entries.reduce(
      (sum, e) => sum + e.selection!.unitPriceCents * e.kitItem.quantity,
      0,
    );

    if (!discountRule || entries.length === 0) return { subtotalCents: subtotal, discountedTotalCents: subtotal };

    const baseTotals = entries.map((e) => {
      const finish = e.kitItem.product.finishes.find((f) => f.id === e.selection!.finishId);
      const basePerUnit = e.selection!.unitPriceCents - (finish?.extraCostCents ?? 0);
      return basePerUnit * e.kitItem.quantity;
    });
    const finishTotals = entries.map((e, i) => e.selection!.unitPriceCents * e.kitItem.quantity - baseTotals[i]);
    const baseSubtotal = baseTotals.reduce((a, b) => a + b, 0);
    const discountedBase = applyDiscountRule(baseSubtotal, discountRule);
    const finishSubtotal = finishTotals.reduce((a, b) => a + b, 0);
    return { subtotalCents: subtotal, discountedTotalCents: discountedBase + finishSubtotal };
  }, [items, selections, discountRule]);

  function handlePersonalize(kitItemId: string, item: Omit<CartItem, "id">) {
    setSelections((prev) => ({ ...prev, [kitItemId]: item }));
    setActiveKitItemId(null);
  }

  function handleAddToCart() {
    if (!allPersonalized) return;

    const entries = items.map((i) => ({ kitItem: i, selection: selections[i.kitItemId]! }));

    let finalEntries = entries;
    if (discountRule) {
      const baseTotals = entries.map((e) => {
        const finish = e.kitItem.product.finishes.find((f) => f.id === e.selection.finishId);
        const basePerUnit = e.selection.unitPriceCents - (finish?.extraCostCents ?? 0);
        return basePerUnit * e.kitItem.quantity;
      });
      const baseSubtotal = baseTotals.reduce((a, b) => a + b, 0);
      const discountedBase = applyDiscountRule(baseSubtotal, discountRule);
      const allocated = allocateProportionally(discountedBase, baseTotals);

      finalEntries = entries.map((e, i) => {
        const finishExtraTotal = e.selection.unitPriceCents * e.kitItem.quantity - baseTotals[i];
        const newUnitPriceCents = Math.round((allocated[i] + finishExtraTotal) / e.kitItem.quantity);
        return { ...e, selection: { ...e.selection, unitPriceCents: newUnitPriceCents } };
      });
    }

    for (const { kitItem, selection } of finalEntries) {
      addItem({ ...selection, quantity: kitItem.quantity, kitId, kitName });
    }
    router.push("/carrinho");
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      {kitImages.length > 0 ? (
        <div className="mb-8 grid gap-3 sm:grid-cols-3">
          {kitImages.map((url, index) => (
            <div key={url} className="relative aspect-square overflow-hidden rounded-2xl bg-sand-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={kitName} className="h-full w-full object-cover" />
              {index === 0 ? <DiscountCornerBadge rule={discountRule} /> : null}
            </div>
          ))}
        </div>
      ) : null}
      <h1 className="font-display text-3xl text-wine-800">{kitName}</h1>
      <p className="mt-2 text-ink-900/70">{kitDescription}</p>
      <p className="mt-4 text-sm text-ink-900/60">
        Este kit já vem com os itens e quantidades definidos — personalize a foto de cada um
        abaixo para adicionar ao carrinho.
      </p>

      <div className="mt-8 space-y-4">
        {items.map((item) => {
          const selection = selections[item.kitItemId];
          return (
            <button
              key={item.kitItemId}
              type="button"
              onClick={() => setActiveKitItemId(item.kitItemId)}
              className="flex w-full items-center gap-4 rounded-2xl border border-wine-900/10 bg-white p-4 text-left hover:shadow-md"
            >
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-sand-100">
                {item.product.mainImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.product.mainImageUrl}
                    alt={item.product.name}
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className="flex-1">
                <p className="font-medium text-ink-900">
                  {item.quantity}x {item.product.name}
                </p>
                <p className={selection ? "text-sm text-wine-700" : "text-sm text-ink-900/60"}>
                  {selection ? "Personalizado ✓ — clique para alterar" : "clique para personalizar →"}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-8 rounded-2xl border border-gold-400/40 bg-white p-6">
        <p className="text-sm text-ink-900/60">
          {allPersonalized
            ? "Todos os itens do kit já foram personalizados ✓"
            : `Personalize todos os itens do kit para continuar — faltam ${items.length - completedCount} de ${items.length}`}
        </p>
        <div className="mt-3 flex justify-between text-sm text-ink-900/60">
          <span>Subtotal</span>
          <span>{formatCents(subtotalCents)}</span>
        </div>
        <div className="mt-1 flex justify-between font-display text-xl text-wine-800">
          <span>Preço do kit</span>
          <span>{formatCents(discountedTotalCents)}</span>
        </div>
        {discountRule ? (
          <p className="mt-2 text-xs text-ink-900/50">{discountRule.name} aplicado</p>
        ) : null}

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!allPersonalized}
          className={
            allPersonalized
              ? "mt-4 w-full rounded-full bg-gradient-to-r from-gold-400 to-gold-600 px-6 py-3 text-sm font-semibold text-ink-900 shadow-lg shadow-gold-900/20 hover:brightness-105"
              : "mt-4 w-full cursor-not-allowed rounded-full bg-sand-200 px-6 py-3 text-sm font-semibold text-ink-900/40"
          }
        >
          Adicionar ao carrinho
        </button>
      </div>

      {activeKitItem ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/70 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6">
            <div className="mb-4 flex items-start justify-between">
              <h2 className="font-display text-xl text-wine-800">{activeKitItem.product.name}</h2>
              <button
                type="button"
                onClick={() => setActiveKitItemId(null)}
                className="text-ink-900/40 hover:text-wine-700"
                aria-label="Fechar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ProductPersonalizer
              productId={activeKitItem.product.id}
              productSlug={activeKitItem.product.slug}
              productName={activeKitItem.product.name}
              basePriceCents={activeKitItem.product.basePriceCents}
              mainImage={activeKitItem.product.mainImageUrl}
              aspectRatio={activeKitItem.product.aspectRatio}
              variants={activeKitItem.product.variants}
              finishes={activeKitItem.product.finishes}
              readyModels={activeKitItem.product.readyModels}
              allowsReadyModel={activeKitItem.product.allowsReadyModel}
              maxUploadImages={activeKitItem.product.maxUploadImages}
              onAdd={(item) => handlePersonalize(activeKitItem.kitItemId, item)}
              addButtonLabel="Salvar personalização"
              initialSelection={selections[activeKitItem.kitItemId]}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
