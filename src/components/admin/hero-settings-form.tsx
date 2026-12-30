"use client";

import { useState } from "react";
import { ImageUploader } from "@/components/product/image-uploader";

type HeroSettingsData = {
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  heroImage1Url: string | null;
  heroImage2Url: string | null;
  heroImage3Url: string | null;
};

export function HeroSettingsForm({ initialData }: { initialData: HeroSettingsData }) {
  const [form, setForm] = useState(initialData);
  const [heroImage1, setHeroImage1] = useState<string[]>(
    initialData.heroImage1Url ? [initialData.heroImage1Url] : [],
  );
  const [heroImage2, setHeroImage2] = useState<string[]>(
    initialData.heroImage2Url ? [initialData.heroImage2Url] : [],
  );
  const [heroImage3, setHeroImage3] = useState<string[]>(
    initialData.heroImage3Url ? [initialData.heroImage3Url] : [],
  );
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function set<K extends keyof HeroSettingsData>(key: K, value: HeroSettingsData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await fetch("/api/admin/site-config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        heroImage1Url: heroImage1[0] ?? null,
        heroImage2Url: heroImage2[0] ?? null,
        heroImage3Url: heroImage3[0] ?? null,
      }),
    });
    setSubmitting(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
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

      <button type="submit" disabled={submitting} className="btn-primary">
        {submitting ? "Salvando..." : saved ? "Salvo ✓" : "Salvar configurações"}
      </button>
    </form>
  );
}
