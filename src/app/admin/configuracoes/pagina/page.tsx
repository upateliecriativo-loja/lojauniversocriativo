import { prisma } from "@/lib/prisma";
import { HeroSettingsForm } from "@/components/admin/hero-settings-form";
import { PromoBarManager } from "@/components/admin/promo-bar-manager";

export const dynamic = "force-dynamic";

export default async function AdminPageSettingsPage() {
  const [config, promoBarItems] = await Promise.all([
    prisma.siteConfig.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } }),
    prisma.promoBarItem.findMany({ orderBy: { order: "asc" } }),
  ]);

  return (
    <div>
      <h1 className="font-display text-3xl text-wine-800">Página</h1>
      <p className="mt-1 text-ink-900/60">Barra de informações e banner principal da loja.</p>

      <div className="mt-8 max-w-3xl">
        <PromoBarManager enabled={config.promoBarEnabled} items={promoBarItems} />
      </div>

      <div className="mt-8 max-w-3xl">
        <HeroSettingsForm initialData={config} />
      </div>
    </div>
  );
}
