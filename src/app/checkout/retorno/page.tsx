import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";
import { formatCents } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CheckoutRetornoPage({
  searchParams,
}: {
  searchParams: Promise<{ pedido?: string }>;
}) {
  const { pedido } = await searchParams;
  const order = pedido ? await prisma.order.findUnique({ where: { id: pedido } }) : null;

  return (
    <>
      <StorefrontHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-xl px-6 py-16 text-center">
          {!order ? (
            <>
              <h1 className="font-display text-2xl text-wine-800">Pedido não encontrado</h1>
              <p className="mt-2 text-ink-900/60">
                Não conseguimos localizar esse pedido. Se o valor foi cobrado, entre em contato
                conosco.
              </p>
            </>
          ) : order.status === "PAGO" ? (
            <>
              <h1 className="font-display text-2xl text-wine-800">Pagamento aprovado!</h1>
              <p className="mt-2 text-ink-900/60">
                Obrigado pela compra. Seu pedido já está em preparação.
              </p>
            </>
          ) : order.status === "CANCELADO" ? (
            <>
              <h1 className="font-display text-2xl text-wine-800">Pagamento não aprovado</h1>
              <p className="mt-2 text-ink-900/60">
                Seu pagamento não foi aprovado. Você pode tentar novamente pelo carrinho.
              </p>
            </>
          ) : (
            <>
              <h1 className="font-display text-2xl text-wine-800">Pagamento em processamento</h1>
              <p className="mt-2 text-ink-900/60">
                Assim que a confirmação chegar, atualizaremos seu pedido automaticamente.
              </p>
            </>
          )}

          {order ? (
            <p className="mt-4 text-sm text-ink-900/50">
              Pedido #{order.id.slice(-8).toUpperCase()} — {formatCents(order.totalCents)}
            </p>
          ) : null}

          <Link href="/loja" className="mt-8 inline-block text-wine-700 hover:underline">
            Voltar para a loja →
          </Link>
        </div>
      </main>
      <StorefrontFooter />
    </>
  );
}
