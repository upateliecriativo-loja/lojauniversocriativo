"use client";

import { useState } from "react";
import { ImageUploader } from "@/components/product/image-uploader";
import { parseReaisToCents, centsToReaisInput } from "@/lib/currency";

type SiteConfigData = {
  logoUrl: string | null;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string | null;
  primaryColor: string;
  accentColor: string;
  sandColor: string;
  contactEmail: string | null;
  whatsapp: string | null;
  instagram: string | null;
  footerText: string | null;
  heroHighlight: string;
  heroImage1Url: string | null;
  heroImage2Url: string | null;
  heroImage3Url: string | null;
  freeShippingByRadiusEnabled: boolean;
  freeShippingRadiusKm: number | null;
  freeShippingFirstPurchaseEnabled: boolean;
  freeShippingByMinValueEnabled: boolean;
  freeShippingMinValueCents: number | null;
  fixedShippingByRadiusEnabled: boolean;
  fixedShippingRadiusKm: number | null;
  fixedShippingPriceCents: number | null;
};

export function SiteConfigForm({ initialData }: { initialData: SiteConfigData }) {
  const [form, setForm] = useState(initialData);
  const [logo, setLogo] = useState<string[]>(initialData.logoUrl ? [initialData.logoUrl] : []);
  const [heroImage1, setHeroImage1] = useState<string[]>(
    initialData.heroImage1Url ? [initialData.heroImage1Url] : [],
  );
  const [heroImage2, setHeroImage2] = useState<string[]>(
    initialData.heroImage2Url ? [initialData.heroImage2Url] : [],
  );
  const [heroImage3, setHeroImage3] = useState<string[]>(
    initialData.heroImage3Url ? [initialData.heroImage3Url] : [],
  );
  const [freeRadiusKm, setFreeRadiusKm] = useState(
    initialData.freeShippingRadiusKm != null ? String(initialData.freeShippingRadiusKm) : "",
  );
  const [minValueReais, setMinValueReais] = useState(
    initialData.freeShippingMinValueCents != null
      ? centsToReaisInput(initialData.freeShippingMinValueCents)
      : "",
  );
  const [fixedRadiusKm, setFixedRadiusKm] = useState(
    initialData.fixedShippingRadiusKm != null ? String(initialData.fixedShippingRadiusKm) : "",
  );
  const [fixedPriceReais, setFixedPriceReais] = useState(
    initialData.fixedShippingPriceCents != null
      ? centsToReaisInput(initialData.fixedShippingPriceCents)
      : "",
  );
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function set<K extends keyof SiteConfigData>(key: K, value: SiteConfigData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const toKm = (value: string) => {
      const trimmed = value.trim();
      return trimmed ? parseFloat(trimmed.replace(",", ".")) : null;
    };
    await fetch("/api/admin/site-config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        logoUrl: logo[0] ?? null,
        heroImage1Url: heroImage1[0] ?? null,
        heroImage2Url: heroImage2[0] ?? null,
        heroImage3Url: heroImage3[0] ?? null,
        freeShippingRadiusKm: toKm(freeRadiusKm),
        freeShippingMinValueCents: minValueReais.trim() ? parseReaisToCents(minValueReais) : null,
        fixedShippingRadiusKm: toKm(fixedRadiusKm),
        fixedShippingPriceCents: fixedPriceReais.trim() ? parseReaisToCents(fixedPriceReais) : null,
      }),
    });
    setSubmitting(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
        <h2 className="mb-4 font-display text-lg text-wine-800">Logo</h2>
        <ImageUploader maxImages={1} value={logo} onChange={setLogo} />
      </section>

      <section className="grid gap-5 rounded-2xl border border-wine-900/10 bg-white p-6 sm:grid-cols-2">
        <h2 className="sm:col-span-2 font-display text-lg text-wine-800">Banner principal (hero)</h2>
        <div>
          <label className="label">Título (linha branca)</label>
          <input className="input" value={form.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} />
        </div>
        <div>
          <label className="label">Destaque (linha dourada)</label>
          <input
            className="input"
            value={form.heroHighlight}
            onChange={(e) => set("heroHighlight", e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Subtítulo</label>
          <input className="input" value={form.heroSubtitle} onChange={(e) => set("heroSubtitle", e.target.value)} />
        </div>
        <div>
          <label className="label">Foto 1</label>
          <ImageUploader maxImages={1} value={heroImage1} onChange={setHeroImage1} />
        </div>
        <div>
          <label className="label">Foto 2</label>
          <ImageUploader maxImages={1} value={heroImage2} onChange={setHeroImage2} />
        </div>
        <div>
          <label className="label">Foto 3</label>
          <ImageUploader maxImages={1} value={heroImage3} onChange={setHeroImage3} />
        </div>
      </section>

      <section className="grid gap-5 rounded-2xl border border-wine-900/10 bg-white p-6 sm:grid-cols-3">
        <h2 className="sm:col-span-3 font-display text-lg text-wine-800">Cores da marca</h2>
        <div>
          <label className="label">Cor primária (bordô)</label>
          <input className="input" type="color" value={form.primaryColor} onChange={(e) => set("primaryColor", e.target.value)} />
        </div>
        <div>
          <label className="label">Cor de destaque (dourado)</label>
          <input className="input" type="color" value={form.accentColor} onChange={(e) => set("accentColor", e.target.value)} />
        </div>
        <div>
          <label className="label">Cor neutra (areia)</label>
          <input className="input" type="color" value={form.sandColor} onChange={(e) => set("sandColor", e.target.value)} />
        </div>
      </section>

      <section className="grid gap-5 rounded-2xl border border-wine-900/10 bg-white p-6 sm:grid-cols-2">
        <h2 className="sm:col-span-2 font-display text-lg text-wine-800">Contato</h2>
        <div>
          <label className="label">E-mail</label>
          <input className="input" value={form.contactEmail ?? ""} onChange={(e) => set("contactEmail", e.target.value)} />
        </div>
        <div>
          <label className="label">WhatsApp</label>
          <input className="input" value={form.whatsapp ?? ""} onChange={(e) => set("whatsapp", e.target.value)} />
        </div>
        <div>
          <label className="label">Instagram</label>
          <input className="input" value={form.instagram ?? ""} onChange={(e) => set("instagram", e.target.value)} />
        </div>
        <div>
          <label className="label">Texto do rodapé</label>
          <input className="input" value={form.footerText ?? ""} onChange={(e) => set("footerText", e.target.value)} />
        </div>
      </section>

      <section className="space-y-6 rounded-2xl border border-wine-900/10 bg-white p-6">
        <div>
          <h2 className="font-display text-lg text-wine-800">Frete dinâmico</h2>
          <p className="mt-1 text-sm text-ink-900/60">
            Cada regra de frete grátis abaixo pode ser ligada independente das outras; se mais de
            uma valer para o pedido, o cliente recebe frete grátis. Se nenhuma valer, verifica a
            zona de valor fixo; fora dela, o frete volta a ser calculado pela Melhor Envio
            normalmente.
          </p>
        </div>

        <div className="flex items-start gap-3 border-t border-wine-900/10 pt-4">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4"
            checked={form.freeShippingByRadiusEnabled}
            onChange={(e) => set("freeShippingByRadiusEnabled", e.target.checked)}
          />
          <div className="flex-1">
            <label className="label">Frete grátis por raio</label>
            <p className="text-sm text-ink-900/60">
              Grátis para entregas até a distância abaixo, a partir do CEP de origem da loja.
            </p>
            <input
              className="input mt-2 max-w-xs"
              type="number"
              min="0"
              step="1"
              placeholder="Raio em km"
              value={freeRadiusKm}
              onChange={(e) => setFreeRadiusKm(e.target.value)}
              disabled={!form.freeShippingByRadiusEnabled}
            />
          </div>
        </div>

        <div className="flex items-start gap-3 border-t border-wine-900/10 pt-4">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4"
            checked={form.freeShippingByMinValueEnabled}
            onChange={(e) => set("freeShippingByMinValueEnabled", e.target.checked)}
          />
          <div className="flex-1">
            <label className="label">Frete grátis a partir de um valor mínimo</label>
            <p className="text-sm text-ink-900/60">
              Grátis quando o subtotal do pedido atingir o valor abaixo.
            </p>
            <input
              className="input mt-2 max-w-xs"
              placeholder="Valor mínimo (R$)"
              value={minValueReais}
              onChange={(e) => setMinValueReais(e.target.value)}
              disabled={!form.freeShippingByMinValueEnabled}
            />
          </div>
        </div>

        <div className="flex items-start gap-3 border-t border-wine-900/10 pt-4">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4"
            checked={form.freeShippingFirstPurchaseEnabled}
            onChange={(e) => set("freeShippingFirstPurchaseEnabled", e.target.checked)}
          />
          <div className="flex-1">
            <label className="label">Frete grátis na primeira compra</label>
            <p className="text-sm text-ink-900/60">
              Grátis se o CPF do cliente não tiver nenhum pedido pago anterior.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 border-t border-wine-900/10 pt-4">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4"
            checked={form.fixedShippingByRadiusEnabled}
            onChange={(e) => set("fixedShippingByRadiusEnabled", e.target.checked)}
          />
          <div className="flex-1">
            <label className="label">Zona de frete com valor fixo</label>
            <p className="text-sm text-ink-900/60">
              Quando nenhuma regra de frete grátis acima valer, cobra um valor fixo para entregas
              até a distância abaixo (em vez de calcular pela Melhor Envio).
            </p>
            <div className="mt-2 flex max-w-md gap-3">
              <input
                className="input"
                type="number"
                min="0"
                step="1"
                placeholder="Raio em km"
                value={fixedRadiusKm}
                onChange={(e) => setFixedRadiusKm(e.target.value)}
                disabled={!form.fixedShippingByRadiusEnabled}
              />
              <input
                className="input"
                placeholder="Valor (R$)"
                value={fixedPriceReais}
                onChange={(e) => setFixedPriceReais(e.target.value)}
                disabled={!form.fixedShippingByRadiusEnabled}
              />
            </div>
          </div>
        </div>
      </section>

      <button type="submit" disabled={submitting} className="btn-primary">
        {submitting ? "Salvando..." : saved ? "Salvo ✓" : "Salvar configurações"}
      </button>
    </form>
  );
}
