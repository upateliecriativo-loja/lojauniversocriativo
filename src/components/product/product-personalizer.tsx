"use client";

import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatCents } from "@/lib/format";
import { useCart } from "@/components/cart/cart-context";
import { ImageUploader } from "./image-uploader";

type Variant = {
  id: string;
  name: string;
  priceModifierCents: number;
};

type ReadyModel = {
  id: string;
  url: string;
  alt: string | null;
};

export function ProductPersonalizer({
  productId,
  productSlug,
  productName,
  basePriceCents,
  mainImage,
  variants,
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
  const [added, setAdded] = useState(false);

  const selectedVariant = variants.find((v) => v.id === variantId);
  const unitPriceCents = basePriceCents + (selectedVariant?.priceModifierCents ?? 0);

  const canAdd = useMemo(() => {
    if (mode === "modelo-pronto") return Boolean(selectedModelId);
    return uploadedImages.length > 0;
  }, [mode, selectedModelId, uploadedImages]);

  function handleAddToCart() {
    if (!canAdd) return;

    const personalizationImages =
      mode === "modelo-pronto"
        ? [readyModels.find((m) => m.id === selectedModelId)?.url ?? ""]
        : uploadedImages;

    addItem({
      productId,
      productSlug,
      productName,
      variantId: selectedVariant?.id,
      variantName: selectedVariant?.name,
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
                onClick={() => setVariantId(v.id)}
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

      <div>
        <p className="mb-2 text-sm font-medium text-ink-900">Personalização</p>

        {allowsReadyModel ? (
          <div className="mb-4 flex gap-2">
            <button
              type="button"
              onClick={() => setMode("modelo-pronto")}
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
              onClick={() => setMode("upload")}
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

        {mode === "modelo-pronto" ? (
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
        ) : (
          <ImageUploader
            maxImages={maxUploadImages}
            value={uploadedImages}
            onChange={setUploadedImages}
          />
        )}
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
