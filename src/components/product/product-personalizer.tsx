"use client";

import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatCents } from "@/lib/format";
import { useCart } from "@/components/cart/cart-context";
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
};

export function ProductPersonalizer({
  productId,
  productSlug,
  productName,
  basePriceCents,
  mainImage,
  variants,
  finishes,
  readyModels,
  allowsReadyModel,
  maxUploadImages,
}: {
  productId: string;
  productSlug: string;
  productName: string;
  basePriceCents: number;
  mainImage: string;
  variants: Variant[];
  finishes: Finish[];
  readyModels: ReadyModel[];
  allowsReadyModel: boolean;
  maxUploadImages: number;
}) {
  const { addItem } = useCart();
  const [variantId, setVariantId] = useState(variants[0]?.id);
  const [mode, setMode] = useState<"upload" | "modelo-pronto">(
    allowsReadyModel ? "modelo-pronto" : "upload",
  );
  const [selectedModelId, setSelectedModelId] = useState<string | undefined>(
    readyModels[0]?.id,
  );
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [kitPicks, setKitPicks] = useState<string[]>([]);
  const [finishId, setFinishId] = useState<string | undefined>(
    finishes.find((f) => f.isDefault)?.id ?? finishes[0]?.id,
  );
  const [added, setAdded] = useState(false);

  const selectedVariant = variants.find((v) => v.id === variantId);
  const unitPriceCents = selectedVariant?.priceCents ?? basePriceCents;
  const unitsCount = selectedVariant?.unitsCount ?? 1;
  const isKit = unitsCount > 1;
  const selectedFinish = finishes.find((f) => f.id === finishId);

  const pool = useMemo(
    () => (mode === "modelo-pronto" ? readyModels.map((m) => m.url) : uploadedImages),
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

  function removeKitPick(index: number) {
    setKitPicks((prev) => prev.filter((_, i) => i !== index));
  }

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

    addItem({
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
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-display text-3xl text-wine-800">
          {formatCents(unitPriceCents)}
        </p>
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
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div>
        <p className="mb-2 text-sm font-medium text-ink-900">
          {isKit ? `Personalização (escolha ${unitsCount} fotos)` : "Personalização"}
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
                {pool.map((url, i) => (
                  <button
                    key={url + i}
                    type="button"
                    onClick={() => addKitPick(url)}
                    disabled={kitPicks.length >= unitsCount}
                    className="relative aspect-square overflow-hidden rounded-xl border-2 border-transparent hover:border-wine-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="h-full w-full object-cover" />
                  </button>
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
              <p className="mb-2 text-xs font-medium text-ink-900">
                {kitPicks.length} de {unitsCount} escolhidas
              </p>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {Array.from({ length: unitsCount }).map((_, i) => {
                  const url = kitPicks[i];
                  return (
                    <div
                      key={i}
                      className="relative aspect-square overflow-hidden rounded-xl border-2 border-dashed border-wine-900/20 bg-sand-100"
                    >
                      {url ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={url} alt="" className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeKitPick(i)}
                            className="absolute right-1.5 top-1.5 rounded-full bg-ink-900/70 p-1 text-sand-100"
                            aria-label="Remover escolha"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <span className="flex h-full items-center justify-center text-xs text-ink-900/40">
                          Item {i + 1}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : mode === "modelo-pronto" ? (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {readyModels.map((model) => (
              <button
                key={model.id}
                type="button"
                onClick={() => setSelectedModelId(model.id)}
                className={cn(
                  "relative aspect-square overflow-hidden rounded-xl border-2",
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
            ))}
          </div>
        ) : null}
      </div>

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
        {added ? "Adicionado ao carrinho ✓" : "Adicionar ao carrinho"}
      </button>
    </div>
  );
}
