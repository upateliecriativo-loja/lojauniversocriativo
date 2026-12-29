import { prisma } from "@/lib/prisma";
import { SiteConfigForm } from "@/components/admin/site-config-form";
import { PromoBarManager } from "@/components/admin/promo-bar-manager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ melhorenvio?: string }>;
}) {
  const [config, promoBarItems] = await Promise.all([
    prisma.siteConfig.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } }),
    prisma.promoBarItem.findMany({ orderBy: { order: "asc" } }),
  ]);
  const { melhorenvio } = await searchParams;
  const connected = Boolean(config.melhorEnvioAccessToken);

  return (
    <div>
      <h1 className="font-display text-3xl text-wine-800">Configurações da página</h1>
      <p className="mt-1 text-ink-900/60">
        Edite o logo, o banner principal, as cores da marca e as informações de contato.
      </p>

      <div className="mt-8 max-w-3xl rounded-2xl border border-wine-900/10 bg-white p-6">
        <h2 className="font-display text-xl text-wine-800">Frete (Melhor Envio)</h2>
        <p className="mt-1 text-sm text-ink-900/60">
          Conecte sua conta do Melhor Envio para calcular o frete real na loja.
        </p>
        <p className="mt-1 text-sm text-wine-700/80">
          Usada como padrão sempre que nenhuma das regras de frete dinâmico (abaixo) se aplicar ao
          pedido.
        </p>

        {melhorenvio === "conectado" ? (
          <p className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
            Conectado com sucesso!
          </p>
        ) : null}
        {melhorenvio === "erro" || melhorenvio === "erro_state" ? (
          <p className="mt-3 rounded-lg bg-wine-50 px-3 py-2 text-sm text-wine-700">
            Não foi possível conectar. Tente novamente.
          </p>
        ) : null}

        <div className="mt-4 flex items-center gap-3">
          <span
            className={
              connected
                ? "rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700"
                : "rounded-full bg-sand-200 px-3 py-1 text-xs font-medium text-ink-900/60"
            }
          >
            {connected ? "Conectado" : "Não conectado"}
          </span>
          <a
            href="/api/melhorenvio/connect"
            className="rounded-full bg-wine-700 px-4 py-1.5 text-sm font-medium text-gold-100 hover:bg-wine-800"
          >
            {connected ? "Reconectar" : "Conectar"} Melhor Envio
          </a>
        </div>
      </div>

      <div className="mt-8 max-w-3xl">
        <PromoBarManager enabled={config.promoBarEnabled} items={promoBarItems} />
      </div>

      <div className="mt-8 max-w-3xl">
        <SiteConfigForm initialData={config} />
      </div>
    </div>
  );
}
