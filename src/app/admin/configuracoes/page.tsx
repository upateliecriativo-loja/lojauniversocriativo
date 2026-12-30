import { prisma } from "@/lib/prisma";
import { BrandSettingsForm } from "@/components/admin/brand-settings-form";

export const dynamic = "force-dynamic";

export default async function AdminGeneralSettingsPage() {
  const config = await prisma.siteConfig.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });

  return (
    <div>
      <h1 className="font-display text-3xl text-wine-800">Geral</h1>
      <p className="mt-1 text-ink-900/60">Logo, cores da marca e informações de contato.</p>

      <div className="mt-8 max-w-3xl">
        <BrandSettingsForm initialData={config} />
      </div>
    </div>
  );
}
