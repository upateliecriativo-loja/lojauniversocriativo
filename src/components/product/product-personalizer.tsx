"use client";

import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatCents } from "@/lib/format";
import { applyDiscountRule, type DiscountRule } from "@/lib/discount";
import { useCart, type CartItem } from "@/components/cart/cart-context";
import { ImageUploader } from "./image-uploader";

type Variant = {
  id: string;
  name: string;
  priceCents: number;
  unitsCount: number;
};

type ReadyModel = {
  id: string;
  url: string;
  alt: string | null;
};

type Finish = {
  id: string;
  name: string;
  isDefault: boolean;
  extraCostCents: number;
};

export function ProductPersonalizer({
  productId,
  productSlug,
  productName,
  basePriceCents,
  discountRule,
  mainImage,
  variants,
  finishes,
  readyModels,
  allowsReadyModel,
  maxUploadImages,
  aspectRatio = 1,
  onAdd,
  addButtonLabel,
  initialSelection,
}: {
  productId: string;
  productSlug: string;
  productName: string;
  basePriceCents: number;
  discountRule?: (DiscountRule & { name: string }) | null;
  mainImage: string;
  aspectRatio?: number;
  variants: Variant[];
  finishes: Finish[];
  readyModels: ReadyModel[];
  allowsReadyModel: boolean;
  maxUploadImages: number;
  onAdd?: (item: Omit<CartItem, "id">) => void;
  addButtonLabel?: string;
  initialSelection?: Omit<CartItem, "id">;
}) {
  const { addItem } = useCart();
  const initialUnitsCount = initialSelection
    ? (variants.find((v) => v.id === initialSelection.variantId)?.unitsCount ?? 1)
    : 1;
  const [variantId, setVariantId] = useState(initialSelection?.variantId ?? variants[0]?.id);
  const [mode, setMode] = useState<"upload" | "modelo-pronto">(
    initialSelection?.personalization.mode ?? (allowsReadyModel ? "modelo-pronto" : "upload"),
  );
  const [selectedModelId, setSelectedModelId] = useState<string | undefined>(
    initialSelection && initialUnitsCount === 1 && initialSelection.personalization.mode === "modelo-pronto"
      ? readyModels.find((m) => m.url === initialSelection.personalization.images[0])?.id
      : readyModels[0]?.id,
  );
  const [uploadedImages, setUploadedImages] = useState<string[]>(
    initialSelection && initialUnitsCount === 1 && initialSelection.personalization.mode === "upload"
      ? initialSelection.personalization.images
      : [],
  );
  const [kitPicks, setKitPicks] = useState<string[]>(
    initialSelection && initialUnitsCount > 1 ? initialSelection.personalization.images : [],
  );
  const [finishId, setFinishId] = useState<string | undefined>(
    initialSelection?.finishId ?? finishes.find((f) => f.isDefault)?.id ?? finishes[0]?.id,
  );
  const [added, setAdded] = useState(false);

  const selectedVariant = variants.find((v) => v.id === variantId);
  const unitsCount = selectedVariant?.unitsCount ?? 1;
  const isKit = unitsCount > 1;
  const selectedFinish = finishes.find((f) => f.id === finishId);
  const basePriceForVariant = selectedVariant?.priceCents ?? basePriceCents;
  const discountedBasePriceForVariant = applyDiscountRule(basePriceForVariant, discountRule);
  const hasDiscount = Boolean(discountRule) && discountedBasePriceForVariant < basePriceForVariant;
  const unitPriceCents =
    discountedBasePriceForVariant + (selectedFinish?.extraCostCents ?? 0) * unitsCount;

  const pool = useMemo(
    () =>
      mode === "modelo-pronto"
        ? readyModels.map((m) => ({ url: m.url, alt: m.alt }))
        : uploadedImages.map((url) => ({ url, alt: null as string | null })),
    [mode, readyModels, uploadedImages],
  );

  function handleVariantChange(id: string) {
    setVariantId(id);
    setKitPicks([]);
  }

  function handleModeChange(newMode: "upload" | "modelo-pronto") {
    setMode(newMode);
    setKitPicks([]);
  }

  function addKitPick(url: string) {
    if (kitPicks.length >= unitsCount) return;
    setKitPicks((prev) => [...prev, url]);
  }

  function removeKitPick(url: string) {
    setKitPicks((prev) => {
      const index = prev.lastIndexOf(url);
      if (index === -1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  }

  const groupedKitPicks = useMemo(() => {
    const order: string[] = [];
    const counts = new Map<string, number>();
    for (const url of kitPicks) {
      if (!counts.has(url)) order.push(url);
      counts.set(url, (counts.get(url) ?? 0) + 1);
    }
    return order.map((url) => ({ url, count: counts.get(url)! }));
  }, [kitPicks]);

  const canAdd = useMemo(() => {
    if (finishes.length > 0 && !finishId) return false;
    if (isKit) return kitPicks.length === unitsCount;
    if (mode === "modelo-pronto") return Boolean(selectedModelId);
    return uploadedImages.length > 0;
  }, [finishes, finishId, isKit, kitPicks, unitsCount, mode, selectedModelId, uploadedImages]);

  function handleAddToCart() {
    if (!canAdd) return;

    const personalizationImages = isKit
      ? kitPicks
      : mode === "modelo-pronto"
        ? [readyModels.find((m) => m.id === selectedModelId)?.url ?? ""]
        : uploadedImages;

    const item: Omit<CartItem, "id"> = {
      productId,
      productSlug,
      productName,
      variantId: selectedVariant?.id,
      variantName: selectedVariant?.name,
      finishId: selectedFinish?.id,
      finishName: selectedFinish?.name,
      image: mainImage,
      unitPriceCents,
      quantity: 1,
      personalization: { mode, images: personalizationImages },
    };

    if (onAdd) {
      onAdd(item);
      return;
    }

    addItem(item);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="space-y-8">
      <div>
        {hasDiscount ? (
          <div className="flex items-baseline gap-2">
            <p className="text-lg text-ink-900/40 line-through">
              {formatCents(basePriceForVariant + (selectedFinish?.extraCostCents ?? 0) * unitsCount)}
            </p>
            <p className="font-display text-3xl text-wine-800">{formatCents(unitPriceCents)}</p>
          </div>
        ) : (
          <p className="font-display text-3xl text-wine-800">{formatCents(unitPriceCents)}</p>
        )}
      </div>

      {variants.length > 1 ? (
        <div>
          <p className="mb-2 text-sm font-medium text-ink-900">Modelo / tamanho</p>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => handleVariantChange(v.id)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm",
                  variantId === v.id
                    ? "border-wine-700 bg-wine-700 text-gold-100"
                    : "border-wine-900/15 text-ink-900/70 hover:border-wine-700",
                )}
              >
                {v.name}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {finishes.length > 0 ? (
        <div>
          <p className="mb-2 text-sm font-medium text-ink-900">Acabamento</p>
          <div className="flex flex-wrap gap-2">
            {finishes.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFinishId(f.id)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm",
                  finishId === f.id
                    ? "border-wine-700 bg-wine-700 text-gold-100"
                    : "border-wine-900/15 text-ink-900/70 hover:border-wine-700",
                )}
              >
                {f.name}
                {f.extraCostCents > 0 ? ` (+${formatCents(f.extraCostCents)})` : ""}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div>
        <p className="mb-2 text-sm font-medium text-ink-900">
          {isKit ? `Escolha sua imagem (escolha ${unitsCount} fotos)` : "Escolha sua imagem"}
        </p>

        {allowsReadyModel ? (
          <div className="mb-4 flex gap-2">
            <button
              type="button"
              onClick={() => handleModeChange("modelo-pronto")}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm",
                mode === "modelo-pronto"
                  ? "border-wine-700 bg-wine-700 text-gold-100"
                  : "border-wine-900/15 text-ink-900/70 hover:border-wine-700",
              )}
            >
              Escolher modelo pronto
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("upload")}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm",
                mode === "upload"
                  ? "border-wine-700 bg-wine-700 text-gold-100"
                  : "border-wine-900/15 text-ink-900/70 hover:border-wine-700",
              )}
            >
              Enviar minha foto
            </button>
          </div>
        ) : null}

        {mode === "upload" ? (
          <ImageUploader
            maxImages={maxUploadImages}
            value={uploadedImages}
            onChange={setUploadedImages}
            aspect={aspectRatio}
          />
        ) : null}

        {isKit ? (
          <div className="mt-4 space-y-4">
            <div>
              <p className="mb-2 text-xs text-ink-900/60">
                Clique nas fotos abaixo para escolher, podendo repetir a mesma foto mais de
                uma vez.
              </p>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {pool.map((item, i) => (
                  <div key={item.url + i}>
                    <button
                      type="button"
                      onClick={() => addKitPick(item.url)}
                      disabled={kitPicks.length >= unitsCount}
                      className="relative aspect-square w-full overflow-hidden rounded-xl border-2 border-transparent hover:border-wine-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.url} alt="" className="h-full w-full object-cover" />
                    </button>
                    {item.alt ? (
                      <p className="mt-1 truncate text-center text-xs text-ink-900/60">
                        {item.alt}
                      </p>
                    ) : null}
                  </div>
                ))}
                {pool.length === 0 ? (
                  <p className="col-span-full text-sm text-ink-900/50">
                    {mode === "upload"
                      ? "Envie suas fotos acima para poder escolher."
                      : "Nenhum modelo pronto disponível."}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <p
                className={cn(
                  "mb-2 text-xs font-medium",
                  kitPicks.length === unitsCount ? "text-wine-700" : "text-ink-900",
                )}
              >
                {kitPicks.length} de {unitsCount} escolhidas
                {kitPicks.length < unitsCount
                  ? ` — faltam ${unitsCount - kitPicks.length}`
                  : ""}
              </p>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {groupedKitPicks.map((group) => (
                  <div
                    key={group.url}
                    className="relative aspect-square overflow-hidden rounded-xl border-2 border-wine-700/40 bg-sand-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={group.url} alt="" className="h-full w-full object-cover" />
                    <span className="absolute bottom-1.5 left-1.5 rounded-full bg-wine-700 px-2 py-0.5 text-xs font-semibold text-gold-100">
                      ×{group.count}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeKitPick(group.url)}
                      className="absolute right-1.5 top-1.5 rounded-full bg-ink-900/70 p-1 text-sand-100"
                      aria-label="Remover uma unidade desta foto"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                {Array.from({ length: Math.max(0, unitsCount - kitPicks.length) }).map((_, i) => (
                  <div
                    key={`empty-${i}`}
                    className="flex aspect-square items-center justify-center rounded-xl border-2 border-dashed border-wine-900/20 bg-sand-100 text-xs text-ink-900/40"
                  >
                    vazio
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : mode === "modelo-pronto" ? (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {readyModels.map((model) => (
              <div key={model.id}>
                <button
                  type="button"
                  onClick={() => setSelectedModelId(model.id)}
                  className={cn(
                    "relative aspect-square w-full overflow-hidden rounded-xl border-2",
                    selectedModelId === model.id
                      ? "border-wine-700"
                      : "border-transparent",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={model.url}
                    alt={model.alt ?? "Modelo pronto"}
                    className="h-full w-full object-cover"
                  />
                  {selectedModelId === model.id ? (
                    <span className="absolute right-1.5 top-1.5 rounded-full bg-wine-700 p-1 text-gold-100">
                      <Check className="h-3 w-3" />
                    </span>
                  ) : null}
                </button>
                {model.alt ? (
                  <p className="mt-1 truncate text-center text-xs text-ink-900/60">
                    {model.alt}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {!canAdd ? (
        <p className="text-sm text-wine-700">
          {isKit && kitPicks.length < unitsCount
            ? `Escolha mais ${unitsCount - kitPicks.length} foto(s) para completar o kit de ${unitsCount} itens.`
            : finishes.length > 0 && !finishId
              ? "Escolha um acabamento para continuar."
              : "Escolha uma foto para continuar."}
        </p>
      ) : null}

      <button
        type="button"
        onClick={handleAddToCart}
        disabled={!canAdd}
        className={cn(
          "w-full rounded-full px-6 py-3 text-sm font-semibold transition-colors",
          canAdd
            ? "bg-gradient-to-r from-gold-400 to-gold-600 text-ink-900 shadow-lg shadow-gold-900/20 hover:brightness-105"
            : "cursor-not-allowed bg-sand-200 text-ink-900/40",
        )}
      >
        {added ? "Adicionado ao carrinho ✓" : addButtonLabel ?? "Adicionar ao carrinho"}
      </button>
    </div>
  );
}
