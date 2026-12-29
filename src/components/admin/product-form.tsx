"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { slugify } from "@/lib/slug";
import { parseReaisToCents, centsToReaisInput } from "@/lib/currency";
import { ImageUploader } from "@/components/product/image-uploader";
import { ReadyModelUploader, type ReadyModelItem } from "@/components/product/ready-model-uploader";

const PACKAGING_TYPES: { value: string; label: string }[] = [
  { value: "ENVELOPE", label: "Envelope" },
  { value: "CAIXA_PEQUENA", label: "Caixa pequena" },
  { value: "CAIXA_MEDIA", label: "Caixa média" },
  { value: "TUBO", label: "Tubo" },
];

type Variant = { id?: string; name: string; sku: string; priceReais: string; unitsCount: number };
type ImageItem = { url: string; alt: string | null; isReadyModel: boolean };

export type ProductFormInitialData = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  categoryId: string | null;
  discountRuleId: string | null;
  basePriceCents: number;
  isPersonalizable: boolean;
  allowsReadyModel: boolean;
  maxUploadImages: number;
  weightGrams: number;
  widthCm: number;
  heightCm: number;
  depthCm: number;
  packagingType: string;
  active: boolean;
  featured: boolean;
  images: ImageItem[];
  variants: { id?: string; name: string; sku: string; priceCents: number; unitsCount: number }[];
};

export function ProductForm({
  categories,
  discountRules,
  initialData,
}: {
  categories: { id: string; name: string }[];
  discountRules: { id: string; name: string }[];
  initialData?: ProductFormInitialData;
}) {
  const router = useRouter();
  const isEdit = Boolean(initialData);

  const [name, setName] = useState(initialData?.name ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [categoryId, setCategoryId] = useState(initialData?.categoryId ?? "");
  const [discountRuleId, setDiscountRuleId] = useState(initialData?.discountRuleId ?? "");
  const [priceReais, setPriceReais] = useState(
    initialData ? centsToReaisInput(initialData.basePriceCents) : "",
  );
  const [isPersonalizable, setIsPersonalizable] = useState(
    initialData?.isPersonalizable ?? true,
  );
  const [allowsReadyModel, setAllowsReadyModel] = useState(
    initialData?.allowsReadyModel ?? true,
  );
  const [maxUploadImages, setMaxUploadImages] = useState(
    initialData?.maxUploadImages ?? 1,
  );
  const [weightGrams, setWeightGrams] = useState(initialData?.weightGrams ?? 15);
  const [widthCm, setWidthCm] = useState(initialData?.widthCm ?? 10);
  const [heightCm, setHeightCm] = useState(initialData?.heightCm ?? 15);
  const [depthCm, setDepthCm] = useState(initialData?.depthCm ?? 0.2);
  const [packagingType, setPackagingType] = useState(
    initialData?.packagingType ?? "ENVELOPE",
  );
  const [active, setActive] = useState(initialData?.active ?? true);
  const [featured, setFeatured] = useState(initialData?.featured ?? false);

  const [productImages, setProductImages] = useState<string[]>(
    initialData?.images.filter((i) => !i.isReadyModel).map((i) => i.url) ?? [],
  );
  const [readyModelImages, setReadyModelImages] = useState<ReadyModelItem[]>(
    initialData?.images
      .filter((i) => i.isReadyModel)
      .map((i) => ({ url: i.url, alt: i.alt ?? "" })) ?? [],
  );

  const [variants, setVariants] = useState<Variant[]>(
    initialData?.variants.map((v) => ({ ...v, priceReais: centsToReaisInput(v.priceCents) })) ?? [
      { name: "Unidade", sku: "", priceReais: priceReais || "0,00", unitsCount: 1 },
    ],
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateVariant(index: number, patch: Partial<Variant>) {
    setVariants((prev) => prev.map((v, i) => (i === index ? { ...v, ...patch } : v)));
  }

  function addVariant() {
    setVariants((prev) => [
      ...prev,
      { name: "", sku: "", priceReais: priceReais || "0,00", unitsCount: 1 },
    ]);
  }

  function removeVariant(index: number) {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      name,
      slug: slug || slugify(name),
      description,
      categoryId: categoryId || null,
      discountRuleId: discountRuleId || null,
      basePriceCents: parseReaisToCents(priceReais),
      isPersonalizable,
      allowsReadyModel,
      maxUploadImages,
      weightGrams,
      widthCm,
      heightCm,
      depthCm,
      packagingType,
      active,
      featured,
      images: [
        ...productImages.map((url) => ({ url, alt: null, isReadyModel: false })),
        ...readyModelImages.map((item) => ({
          url: item.url,
          alt: item.alt || null,
          isReadyModel: true,
        })),
      ],
      variants: variants
        .filter((v) => v.name && v.sku)
        .map(({ priceReais: variantPriceReais, ...v }) => ({
          ...v,
          priceCents: parseReaisToCents(variantPriceReais),
        })),
    };

    try {
      const res = await fetch(
        isEdit ? `/api/admin/products/${initialData!.id}` : "/api/admin/products",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      if (!res.ok) {
        const data = await res.json();
        throw new Error(JSON.stringify(data.error ?? "Erro ao salvar produto."));
      }
      router.push("/admin/produtos");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar produto.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      <section className="grid gap-5 rounded-2xl border border-wine-900/10 bg-white p-6 sm:grid-cols-3">
        <div className="sm:col-span-3">
          <label className="label">Nome do produto</label>
          <input
            className="input"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!isEdit) setSlug(slugify(e.target.value));
            }}
            required
          />
        </div>

        <div>
          <label className="label">Slug (URL)</label>
          <input className="input input-sm" value={slug} onChange={(e) => setSlug(e.target.value)} required />
        </div>

        <div>
          <label className="label">Categoria</label>
          <select
            className="input input-sm"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Sem categoria</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Regra de desconto</label>
          <select
            className="input input-sm"
            value={discountRuleId}
            onChange={(e) => setDiscountRuleId(e.target.value)}
          >
            <option value="">Sem desconto</option>
            {discountRules.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Preço base (R$)</label>
          <input
            className="input input-sm"
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={priceReais}
            onChange={(e) => setPriceReais(e.target.value)}
            onFocus={(e) => e.target.select()}
            required
          />
        </div>

        <div className="sm:col-span-3">
          <label className="label">Descrição</label>
          <textarea
            className="input"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <input
              id="active"
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />
            <label htmlFor="active" className="text-sm">Ativo na loja</label>
          </div>
          <div className="h-5 w-px bg-wine-900/15" />
          <div className="flex items-center gap-2">
            <input
              id="featured"
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            <label htmlFor="featured" className="text-sm">Produto em destaque</label>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
        <h2 className="mb-4 font-display text-lg text-wine-800">Personalização</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <input
                id="isPersonalizable"
                type="checkbox"
                checked={isPersonalizable}
                onChange={(e) => setIsPersonalizable(e.target.checked)}
              />
              <label htmlFor="isPersonalizable" className="text-sm">
                Produto é personalizável
              </label>
            </div>
            <div className="h-5 w-px bg-wine-900/15" />
            <div className="flex items-center gap-2">
              <input
                id="allowsReadyModel"
                type="checkbox"
                checked={allowsReadyModel}
                onChange={(e) => setAllowsReadyModel(e.target.checked)}
              />
              <label htmlFor="allowsReadyModel" className="text-sm">
                Permite escolher modelo pronto
              </label>
            </div>
          </div>
          <div>
            <label className="label">Máx. de fotos enviadas pelo cliente</label>
            <input
              className="input"
              type="number"
              min={1}
              max={30}
              value={maxUploadImages}
              onChange={(e) => setMaxUploadImages(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="label">Fotos do produto (vitrine)</p>
            <ImageUploader maxImages={6} value={productImages} onChange={setProductImages} />
          </div>
          <div>
            <p className="label">Modelos prontos (cliente escolhe em vez de enviar foto)</p>
            <ReadyModelUploader
              maxImages={8}
              value={readyModelImages}
              onChange={setReadyModelImages}
              aspect={widthCm / heightCm}
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
        <h2 className="mb-4 font-display text-lg text-wine-800">
          Características físicas (para cálculo de frete)
        </h2>
        <div className="grid gap-5 sm:grid-cols-4">
          <div>
            <label className="label">Peso (g)</label>
            <input
              className="input"
              type="number"
              min={1}
              value={weightGrams}
              onChange={(e) => setWeightGrams(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="label">Largura (cm)</label>
            <input
              className="input"
              type="number"
              step="0.1"
              value={widthCm}
              onChange={(e) => setWidthCm(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="label">Altura (cm)</label>
            <input
              className="input"
              type="number"
              step="0.1"
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="label">Profundidade (cm)</label>
            <input
              className="input"
              type="number"
              step="0.1"
              value={depthCm}
              onChange={(e) => setDepthCm(Number(e.target.value))}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Tipo de embalagem</label>
            <select
              className="input"
              value={packagingType}
              onChange={(e) => setPackagingType(e.target.value)}
            >
              {PACKAGING_TYPES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg text-wine-800">
            Variações (tamanho, quantidade no kit, etc.)
          </h2>
          <button type="button" onClick={addVariant} className="btn-secondary">
            <Plus className="h-4 w-4" /> Adicionar variação
          </button>
        </div>

        <div className="space-y-3">
          {variants.map((v, i) => (
            <div key={i} className="grid grid-cols-12 items-center gap-3">
              <input
                className="input col-span-4"
                placeholder="Nome (ex: Kit com 5 unidades)"
                value={v.name}
                onChange={(e) => updateVariant(i, { name: e.target.value })}
              />
              <input
                className="input col-span-2"
                placeholder="SKU"
                value={v.sku}
                onChange={(e) => updateVariant(i, { sku: e.target.value })}
              />
              <input
                className="input col-span-3"
                type="text"
                inputMode="decimal"
                placeholder="Preço (R$) ex: 30,00"
                value={v.priceReais}
                onChange={(e) => updateVariant(i, { priceReais: e.target.value })}
                onFocus={(e) => e.target.select()}
              />
              <input
                className="input col-span-2"
                type="number"
                min={1}
                max={50}
                title="Quantas fotos/itens o cliente deve escolher nessa variação"
                placeholder="Qtd. itens"
                value={v.unitsCount}
                onChange={(e) => updateVariant(i, { unitsCount: Number(e.target.value) || 1 })}
              />
              <button
                type="button"
                onClick={() => removeVariant(i)}
                className="col-span-1 text-ink-900/40 hover:text-wine-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-ink-900/50">
          &quot;Qtd. itens&quot; define quantas fotos o cliente precisa escolher quando
          selecionar essa variação (ex: um kit de 3 unidades exige 3 escolhas, podendo repetir a
          mesma foto).
        </p>
      </section>

      {error ? (
        <p className="rounded-lg bg-wine-50 px-4 py-2 text-sm text-wine-700">{error}</p>
      ) : null}

      <button type="submit" disabled={submitting} className="btn-primary">
        {submitting ? "Salvando..." : isEdit ? "Salvar alterações" : "Criar produto"}
      </button>
    </form>
  );
}
