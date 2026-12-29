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
  freeShippingRadiusKm: number | null;
  defaultShippingCents: number;
};

export function SiteConfigForm({ initialData }: { initialData: SiteConfigData }) {
  const [form, setForm] = useState(initialData);
  const [logo, setLogo] = useState<string[]>(initialData.logoUrl ? [initialData.logoUrl] : []);
  const [radiusKm, setRadiusKm] = useState(
    initialData.freeShippingRadiusKm != null ? String(initialData.freeShippingRadiusKm) : "",
  );
  const [defaultShippingReais, setDefaultShippingReais] = useState(
    centsToReaisInput(initialData.defaultShippingCents),
  );
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function set<K extends keyof SiteConfigData>(key: K, value: SiteConfigData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const trimmedRadius = radiusKm.trim();
    await fetch("/api/admin/site-config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        logoUrl: logo[0] ?? null,
        freeShippingRadiusKm: trimmedRadius ? parseFloat(trimmedRadius.replace(",", ".")) : null,
        defaultShippingCents: parseReaisToCents(defaultShippingReais),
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
        <div className="sm:col-span-2">
          <label className="label">Título</label>
          <input className="input" value={form.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Subtítulo</label>
          <input className="input" value={form.heroSubtitle} onChange={(e) => set("heroSubtitle", e.target.value)} />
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

      <section className="grid gap-5 rounded-2xl border border-wine-900/10 bg-white p-6 sm:grid-cols-2">
        <h2 className="sm:col-span-2 font-display text-lg text-wine-800">Frete dinâmico</h2>
        <p className="sm:col-span-2 -mt-2 text-sm text-ink-900/60">
          Frete grátis para clientes dentro do raio abaixo (medido a partir do CEP de origem da
          loja); fora do raio, ou se o raio ficar em branco, vale o valor padrão.
        </p>
        <div>
          <label className="label">Raio de frete grátis (km)</label>
          <input
            className="input"
            type="number"
            min="0"
            step="1"
            placeholder="Deixe em branco para desativar"
            value={radiusKm}
            onChange={(e) => setRadiusKm(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Valor do frete padrão (R$)</label>
          <input
            className="input"
            value={defaultShippingReais}
            onChange={(e) => setDefaultShippingReais(e.target.value)}
          />
        </div>
      </section>

      <button type="submit" disabled={submitting} className="btn-primary">
        {submitting ? "Salvando..." : saved ? "Salvo ✓" : "Salvar configurações"}
      </button>
    </form>
  );
}
