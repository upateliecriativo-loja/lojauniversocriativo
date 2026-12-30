"use client";

import { useState } from "react";
import { ImageUploader } from "@/components/product/image-uploader";

type BrandSettingsData = {
  logoUrl: string | null;
  primaryColor: string;
  accentColor: string;
  sandColor: string;
  contactEmail: string | null;
  whatsapp: string | null;
  instagram: string | null;
  footerText: string | null;
  ordersNotificationEmail: string | null;
};

export function BrandSettingsForm({ initialData }: { initialData: BrandSettingsData }) {
  const [form, setForm] = useState(initialData);
  const [logo, setLogo] = useState<string[]>(initialData.logoUrl ? [initialData.logoUrl] : []);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function set<K extends keyof BrandSettingsData>(key: K, value: BrandSettingsData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await fetch("/api/admin/site-config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, logoUrl: logo[0] ?? null }),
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
        <h2 className="sm:col-span-2 font-display text-lg text-wine-800">Notificações</h2>
        <div>
          <label className="label">E-mail de pedidos</label>
          <input
            className="input"
            type="email"
            value={form.ordersNotificationEmail ?? ""}
            onChange={(e) => set("ordersNotificationEmail", e.target.value)}
            placeholder="seuemail@exemplo.com"
          />
          <p className="mt-1 text-xs text-ink-900/50">
            Para onde vão os avisos de novo pedido recebido. Deixe em branco para não receber.
          </p>
        </div>
      </section>

      <button type="submit" disabled={submitting} className="btn-primary">
        {submitting ? "Salvando..." : saved ? "Salvo ✓" : "Salvar configurações"}
      </button>
    </form>
  );
}
