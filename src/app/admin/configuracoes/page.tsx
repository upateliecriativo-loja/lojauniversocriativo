import { prisma } from "@/lib/prisma";
import { SiteConfigForm } from "@/components/admin/site-config-form";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const config = await prisma.siteConfig.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  return (
    <div>
      <h1 className="font-display text-3xl text-wine-800">Configurações da página</h1>
      <p className="mt-1 text-ink-900/60">
        Edite o logo, o banner principal, as cores da marca e as informações de contato.
      </p>
      <div className="mt-8 max-w-3xl">
        <SiteConfigForm initialData={config} />
      </div>
    </div>
  );
}
