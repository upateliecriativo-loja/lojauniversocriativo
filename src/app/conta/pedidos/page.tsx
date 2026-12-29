import { cookies } from "next/headers";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCents } from "@/lib/format";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { CUSTOMER_SESSION_COOKIE, verifyCustomerSessionValue } from "@/lib/customer-auth";
import { RequestAccessForm } from "@/components/account/request-access-form";
import { SectionTitle } from "@/components/storefront/section-title";

export const dynamic = "force-dynamic";

export default async function PedidosPage() {
  const cookieStore = await cookies();
  const email = await verifyCustomerSessionValue(cookieStore.get(CUSTOMER_SESSION_COOKIE)?.value);

  if (!email) {
    return (
      <div>
        <SectionTitle className="text-3xl">Meus pedidos</SectionTitle>
        <p className="mt-1 text-ink-900/60">Acesse com o e-mail usado na compra para ver seus pedidos.</p>
        <div className="mt-6">
          <RequestAccessForm />
        </div>
      </div>
    );
  }

  const orders = await prisma.order.findMany({
    where: { customerEmail: { equals: email, mode: "insensitive" } },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return (
    <div>
      <SectionTitle className="text-3xl">Meus pedidos</SectionTitle>
      <p className="mt-1 text-ink-900/60">Pedidos feitos com o e-mail {email}.</p>

      <div className="mt-6 space-y-3">
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`/conta/pedidos/${order.id}`}
            className="flex items-center justify-between gap-3 rounded-2xl border border-wine-900/10 bg-white p-5 hover:shadow-md"
          >
            <div>
              <p className="font-medium text-ink-900">#{order.id.slice(-8).toUpperCase()}</p>
              <p className="text-sm text-ink-900/50">
                {order.createdAt.toLocaleDateString("pt-BR", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}{" "}
                · {order.items.reduce((sum, i) => sum + i.quantity, 0)} itens
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-medium text-ink-900">{formatCents(order.totalCents)}</span>
              <OrderStatusBadge status={order.status} />
            </div>
          </Link>
        ))}
        {orders.length === 0 ? (
          <p className="rounded-2xl border border-wine-900/10 bg-white p-6 text-center text-ink-900/50">
            Nenhum pedido encontrado para este e-mail.
          </p>
        ) : null}
      </div>
    </div>
  );
}
