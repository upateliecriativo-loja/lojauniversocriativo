import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCents } from "@/lib/format";
import { OrderStatusStepper } from "@/components/admin/order-status-stepper";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: true,
          variant: true,
          kit: true,
          personalizationImages: { orderBy: { order: "asc" } },
        },
      },
    },
  });

  if (!order) notFound();

  const addressLines = [
    order.shippingStreet
      ? `${order.shippingStreet}, ${order.shippingNumber ?? "s/n"}${
          order.shippingComplement ? ` — ${order.shippingComplement}` : ""
        }`
      : null,
    order.shippingDistrict || order.shippingCity || order.shippingState
      ? [order.shippingDistrict, order.shippingCity, order.shippingState].filter(Boolean).join(", ")
      : null,
    order.shippingZipCode ? `CEP ${order.shippingZipCode}` : null,
  ].filter(Boolean);

  return (
    <div>
      <Link
        href="/admin/pedidos"
        className="inline-flex items-center gap-1.5 text-sm text-ink-900/60 hover:text-wine-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para pedidos
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-wine-800">
            Pedido #{order.id.slice(-8).toUpperCase()}
          </h1>
          <p className="mt-1 text-sm text-ink-900/60">
            Feito em{" "}
            {order.createdAt.toLocaleDateString("pt-BR", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        <OrderStatusStepper orderId={order.id} status={order.status} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
            <h2 className="font-display text-lg text-wine-800">Itens</h2>
            <div className="mt-4 divide-y divide-wine-900/5">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="flex h-16 w-16 shrink-0 gap-1 overflow-hidden rounded-lg bg-sand-100">
                    {item.personalizationImages.slice(0, 1).map((img) => (
                      <a
                        key={img.id}
                        href={img.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Abrir foto enviada pelo cliente em tamanho original"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img.url} alt="" className="h-full w-full object-cover" />
                      </a>
                    ))}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-ink-900">
                      {item.quantity}x {item.product?.name ?? "Produto removido"}
                      {item.variant ? ` — ${item.variant.name}` : ""}
                    </p>
                    {item.kit ? (
                      <p className="text-xs text-wine-700">Kit: {item.kit.name}</p>
                    ) : null}
                    {item.personalizationImages.length > 1 ? (
                      <div className="mt-2 flex gap-1.5">
                        {item.personalizationImages.map((img) => (
                          <a
                            key={img.id}
                            href={img.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Abrir foto enviada pelo cliente em tamanho original"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={img.url} alt="" className="h-10 w-10 rounded-md object-cover" />
                          </a>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-ink-900">
                      {formatCents(item.unitPriceCents * item.quantity)}
                    </p>
                    <p className="text-xs text-ink-900/50">
                      {formatCents(item.unitPriceCents)} / un.
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1 border-t border-wine-900/10 pt-4 text-sm">
              <div className="flex justify-between text-ink-900/70">
                <span>Subtotal</span>
                <span>
                  {formatCents(order.totalCents - order.shippingCents + order.discountCents)}
                </span>
              </div>
              {order.discountCents > 0 ? (
                <div className="flex justify-between text-wine-700">
                  <span>Cupom {order.couponCode ? `(${order.couponCode})` : ""}</span>
                  <span>-{formatCents(order.discountCents)}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-ink-900/70">
                <span>Frete {order.shippingServiceName ? `(${order.shippingServiceName})` : ""}</span>
                <span>{formatCents(order.shippingCents)}</span>
              </div>
              <div className="flex justify-between font-display text-lg text-wine-800">
                <span>Total</span>
                <span>{formatCents(order.totalCents)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
            <h2 className="font-display text-lg text-wine-800">Pagamento</h2>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-ink-900/50">Status no Mercado Pago</dt>
                <dd className="text-ink-900">{order.mpStatus ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-ink-900/50">ID do pagamento</dt>
                <dd className="text-ink-900">{order.mpPaymentId ?? "—"}</dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
            <h2 className="font-display text-lg text-wine-800">Cliente</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div>
                <dt className="text-ink-900/50">Nome</dt>
                <dd className="text-ink-900">{order.customerName ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-ink-900/50">E-mail</dt>
                <dd className="text-ink-900">{order.customerEmail ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-ink-900/50">CPF</dt>
                <dd className="text-ink-900">{order.customerCpf ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-ink-900/50">Telefone</dt>
                <dd className="text-ink-900">{order.customerPhone ?? "—"}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
            <h2 className="font-display text-lg text-wine-800">Endereço de entrega</h2>
            <p className="mt-1 text-sm text-ink-900">{order.shippingRecipient}</p>
            <div className="mt-2 space-y-0.5 text-sm text-ink-900/70">
              {addressLines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
