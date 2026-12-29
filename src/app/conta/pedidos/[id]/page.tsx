import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCents } from "@/lib/format";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { CUSTOMER_SESSION_COOKIE, verifyCustomerSessionValue } from "@/lib/customer-auth";
import { RequestAccessForm } from "@/components/account/request-access-form";
import { SectionTitle } from "@/components/storefront/section-title";

export const dynamic = "force-dynamic";

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cookieStore = await cookies();
  const email = await verifyCustomerSessionValue(cookieStore.get(CUSTOMER_SESSION_COOKIE)?.value);

  if (!email) {
    return (
      <div>
        <SectionTitle className="text-3xl">Meus pedidos</SectionTitle>
        <p className="mt-1 text-ink-900/60">Acesse com o e-mail usado na compra para ver este pedido.</p>
        <div className="mt-6">
          <RequestAccessForm />
        </div>
      </div>
    );
  }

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

  if (!order || order.customerEmail?.toLowerCase() !== email.toLowerCase()) notFound();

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
        href="/conta/pedidos"
        className="inline-flex items-center gap-1.5 text-sm text-ink-900/60 hover:text-wine-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para meus pedidos
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <SectionTitle className="text-3xl">
            Pedido #{order.id.slice(-8).toUpperCase()}
          </SectionTitle>
          <p className="mt-1 text-sm text-ink-900/60">
            Feito em{" "}
            {order.createdAt.toLocaleDateString("pt-BR", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-wine-900/10 bg-white p-6 lg:col-span-2">
          <h2 className="font-display text-lg text-wine-800">Itens</h2>
          <div className="mt-4 divide-y divide-wine-900/5">
            {order.items.map((item) => (
              <div key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-sand-100">
                  {item.personalizationImages[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.personalizationImages[0].url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-ink-900">
                    {item.quantity}x {item.product?.name ?? "Produto"}
                    {item.variant ? ` — ${item.variant.name}` : ""}
                  </p>
                  {item.kit ? <p className="text-xs text-wine-700">Kit: {item.kit.name}</p> : null}
                </div>
                <p className="font-medium text-ink-900">
                  {formatCents(item.unitPriceCents * item.quantity)}
                </p>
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
  );
}
