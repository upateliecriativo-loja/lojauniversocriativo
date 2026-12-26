import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/cn";
import { formatCents } from "@/lib/format";
import { OrderStatusSelect } from "@/components/admin/order-status-select";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, type OrderStatusValue } from "@/lib/order-status";

export const dynamic = "force-dynamic";

function isOrderStatus(value: string | undefined): value is OrderStatusValue {
  return Boolean(value) && (ORDER_STATUSES as readonly string[]).includes(value!);
}

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const activeStatus = isOrderStatus(status) ? status : undefined;

  const [orders, statusCounts] = await Promise.all([
    prisma.order.findMany({
      where: activeStatus ? { status: activeStatus } : undefined,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { items: true },
    }),
    prisma.order.groupBy({ by: ["status"], _count: true }),
  ]);

  const countByStatus = new Map(statusCounts.map((s) => [s.status, s._count]));
  const totalOrders = statusCounts.reduce((sum, s) => sum + s._count, 0);

  return (
    <div>
      <h1 className="font-display text-3xl text-wine-800">Pedidos</h1>
      <p className="mt-1 text-ink-900/60">
        Acompanhe os pedidos feitos na loja e atualize o status conforme eles avançam.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/admin/pedidos"
          className={cn(
            "rounded-full border px-4 py-1.5 text-sm",
            !activeStatus
              ? "border-wine-700 bg-wine-700 text-gold-100"
              : "border-wine-900/15 text-ink-900/70 hover:border-wine-700",
          )}
        >
          Todos ({totalOrders})
        </Link>
        {ORDER_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin/pedidos?status=${s}`}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm",
              activeStatus === s
                ? "border-wine-700 bg-wine-700 text-gold-100"
                : "border-wine-900/15 text-ink-900/70 hover:border-wine-700",
            )}
          >
            {ORDER_STATUS_LABELS[s]} ({countByStatus.get(s) ?? 0})
          </Link>
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-wine-900/10 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-sand-100/60 text-left text-ink-900/60">
            <tr>
              <th className="px-5 py-3 font-medium">Pedido</th>
              <th className="px-5 py-3 font-medium">Cliente</th>
              <th className="px-5 py-3 font-medium">Data</th>
              <th className="px-5 py-3 font-medium">Itens</th>
              <th className="px-5 py-3 font-medium">Total</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-t border-wine-900/5 hover:bg-sand-50">
                <td className="px-5 py-3">
                  <Link
                    href={`/admin/pedidos/${order.id}`}
                    className="font-medium text-wine-700 hover:underline"
                  >
                    #{order.id.slice(-8).toUpperCase()}
                  </Link>
                </td>
                <td className="px-5 py-3 text-ink-900">
                  {order.customerName ?? "—"}
                  <p className="text-xs text-ink-900/50">{order.customerEmail}</p>
                </td>
                <td className="px-5 py-3 text-ink-900/60">
                  {order.createdAt.toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </td>
                <td className="px-5 py-3 text-ink-900/60">
                  {order.items.reduce((sum, i) => sum + i.quantity, 0)}
                </td>
                <td className="px-5 py-3 font-medium text-ink-900">
                  {formatCents(order.totalCents)}
                </td>
                <td className="px-5 py-3">
                  <OrderStatusSelect orderId={order.id} status={order.status} showAdvance />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 ? (
          <p className="p-8 text-center text-ink-900/50">Nenhum pedido encontrado.</p>
        ) : null}
      </div>
    </div>
  );
}
