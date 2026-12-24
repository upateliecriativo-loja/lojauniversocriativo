"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { useCart, type CartItem } from "@/components/cart/cart-context";
import { ProductPersonalizer } from "@/components/product/product-personalizer";
import { formatCents } from "@/lib/format";
import { applyDiscountRule, allocateProportionally } from "@/lib/discount";

type Variant = { id: string; name: string; priceCents: number; unitsCount: number };
type Finish = { id: string; name: string; isDefault: boolean; extraCostCents: number };
type ReadyModel = { id: string; url: string; alt: string | null };

export type KitBuilderProduct = {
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

type Selection = Omit<CartItem, "id"> & { key: string };

export function KitBuilderContent({
  products,
  minQuantity,
  discountRule,
}: {
  products: KitBuilderProduct[];
  minQuantity: number;
  discountRule: { type: "PERCENTAGE" | "FIXED_AMOUNT" | "FIXED_PRICE"; value: number } | null;
}) {
  const router = useRouter();
  const { addItem } = useCart();
  const [selections, setSelections] = useState<Selection[]>([]);
  const [activeProductId, setActiveProductId] = useState<string | null>(null);

  const activeProduct = products.find((p) => p.id === activeProductId) ?? null;

  function getUnitsCount(selection: Selection) {
    const product = products.find((p) => p.id === selection.productId);
    const variant = product?.variants.find((v) => v.id === selection.variantId);
    return variant?.unitsCount ?? 1;
  }

  const totalItemsCount = selections.reduce(
    (sum, s) => sum + getUnitsCount(s) * s.quantity,
    0,
  );
  const meetsMinimum = totalItemsCount >= minQuantity;

  function getBasePriceCents(selection: Selection) {
    const product = products.find((p) => p.id === selection.productId);
    const finish = product?.finishes.find((f) => f.id === selection.finishId);
    return selection.unitPriceCents - (finish?.extraCostCents ?? 0);
  }

  const { subtotalCents, discountedTotalCents } = useMemo(() => {
    const subtotal = selections.reduce((sum, s) => sum + s.unitPriceCents * s.quantity, 0);
    if (!meetsMinimum || !discountRule) return { subtotalCents: subtotal, discountedTotalCents: subtotal };

    const baseTotals = selections.map((s) => getBasePriceCents(s) * s.quantity);
    const finishTotals = selections.map((s, i) => s.unitPriceCents * s.quantity - baseTotals[i]);
    const baseSubtotal = baseTotals.reduce((a, b) => a + b, 0);
    const discountedBase = applyDiscountRule(baseSubtotal, discountRule);
    const finishSubtotal = finishTotals.reduce((a, b) => a + b, 0);
    return { subtotalCents: subtotal, discountedTotalCents: discountedBase + finishSubtotal };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selections, meetsMinimum, discountRule]);

  function handleAddSelection(productId: string, item: Omit<CartItem, "id">) {
    setSelections((prev) => [
      ...prev,
      { ...item, key: `${productId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` },
    ]);
    setActiveProductId(null);
  }

  function removeSelection(key: string) {
    setSelections((prev) => prev.filter((s) => s.key !== key));
  }

  function handleBuildKit() {
    if (!meetsMinimum) return;

    let finalSelections = selections;
    if (discountRule) {
      const baseTotals = selections.map((s) => getBasePriceCents(s) * s.quantity);
      const baseSubtotal = baseTotals.reduce((a, b) => a + b, 0);
      const discountedBase = applyDiscountRule(baseSubtotal, discountRule);
      const allocated = allocateProportionally(discountedBase, baseTotals);

      finalSelections = selections.map((s, i) => {
        const finishExtraCents = s.unitPriceCents * s.quantity - baseTotals[i];
        const newBaseTotal = allocated[i];
        const newUnitPriceCents = Math.round((newBaseTotal + finishExtraCents) / s.quantity);
        return { ...s, unitPriceCents: newUnitPriceCents };
      });
    }

    for (const { key, ...item } of finalSelections) {
      addItem({ ...item, isKitBuilder: true });
    }
    router.push("/carrinho");
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="font-display text-3xl text-wine-800">Monte seu kit</h1>
      <p className="mt-2 text-ink-900/70">
        Escolha pelo menos {minQuantity} itens — pode ser quantos produtos diferentes quiser, sem
        limite máximo, e a mesma foto pode se repetir contando como um item a mais. O desconto é
        aplicado automaticamente ao montar o kit.
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:col-span-2">
          {products.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => setActiveProductId(product.id)}
              className="group overflow-hidden rounded-2xl border border-wine-900/10 bg-white text-left hover:shadow-md"
            >
              <div className="aspect-square overflow-hidden bg-sand-100">
                {product.mainImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.mainImageUrl}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  />
                ) : null}
              </div>
              <div className="p-3">
                <p className="text-sm font-medium text-ink-900">{product.name}</p>
                <p className="text-sm text-wine-800">{formatCents(product.basePriceCents)}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="h-fit space-y-4 rounded-2xl border border-gold-400/40 bg-white p-6">
          <p className="font-display text-lg text-wine-800">Seu kit</p>
          <p
            className={
              meetsMinimum ? "text-sm text-wine-700" : "text-sm text-ink-900/60"
            }
          >
            {totalItemsCount} de {minQuantity} itens escolhidos
            {!meetsMinimum ? ` — faltam ${minQuantity - totalItemsCount}` : ""}
          </p>

          {selections.length > 0 ? (
            <ul className="space-y-2">
              {selections.map((s) => (
                <li
                  key={s.key}
                  className="flex items-center justify-between gap-2 rounded-lg bg-sand-100/60 px-3 py-2 text-sm"
                >
                  <span className="truncate">
                    {s.productName}
                    {s.variantName ? ` — ${s.variantName}` : ""}
                    {getUnitsCount(s) > 1 ? ` (${getUnitsCount(s)} itens)` : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeSelection(s.key)}
                    className="shrink-0 text-ink-900/40 hover:text-wine-700"
                    aria-label="Remover"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-900/50">
              Clique em um produto ao lado para personalizar e adicionar ao kit.
            </p>
          )}

          {selections.length > 0 ? (
            <div className="space-y-1 border-t border-wine-900/10 pt-3">
              {discountedTotalCents < subtotalCents ? (
                <div className="flex justify-between text-sm text-ink-900/50 line-through">
                  <span>Subtotal</span>
                  <span>{formatCents(subtotalCents)}</span>
                </div>
              ) : null}
              <div className="flex justify-between font-display text-lg text-wine-800">
                <span>Total do kit</span>
                <span>{formatCents(discountedTotalCents)}</span>
              </div>
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleBuildKit}
            disabled={!meetsMinimum}
            className={
              meetsMinimum
                ? "w-full rounded-full bg-gradient-to-r from-gold-400 to-gold-600 px-6 py-3 text-sm font-semibold text-ink-900 shadow-lg shadow-gold-900/20 hover:brightness-105"
                : "w-full cursor-not-allowed rounded-full bg-sand-200 px-6 py-3 text-sm font-semibold text-ink-900/40"
            }
          >
            Monte seu kit
          </button>
        </div>
      </div>

      {activeProduct ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/70 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6">
            <div className="mb-4 flex items-start justify-between">
              <h2 className="font-display text-xl text-wine-800">{activeProduct.name}</h2>
              <button
                type="button"
                onClick={() => setActiveProductId(null)}
                className="text-ink-900/40 hover:text-wine-700"
                aria-label="Fechar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ProductPersonalizer
              productId={activeProduct.id}
              productSlug={activeProduct.slug}
              productName={activeProduct.name}
              basePriceCents={activeProduct.basePriceCents}
              mainImage={activeProduct.mainImageUrl}
              aspectRatio={activeProduct.aspectRatio}
              variants={activeProduct.variants}
              finishes={activeProduct.finishes}
              readyModels={activeProduct.readyModels}
              allowsReadyModel={activeProduct.allowsReadyModel}
              maxUploadImages={activeProduct.maxUploadImages}
              onAdd={(item) => handleAddSelection(activeProduct.id, item)}
              addButtonLabel="Adicionar ao kit"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
