import Link from "next/link";
import {
  Package,
  Layers,
  Tag,
  FolderTree,
  Wallet,
  ShoppingBag,
  Receipt,
  Clock,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCents } from "@/lib/format";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { RevenueChart, type RevenuePoint } from "@/components/admin/revenue-chart";
import { TopProductsList, type TopProductRow } from "@/components/admin/top-products-list";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, REVENUE_STATUSES } from "@/lib/order-status";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const last30Start = new Date(now);
  last30Start.setDate(last30Start.getDate() - 29);
  last30Start.setHours(0, 0, 0, 0);

  const [
    productCount,
    kitCount,
    discountCount,
    categoryCount,
    monthOrders,
    pendingCount,
    last30Orders,
    revenueItems,
    recentOrders,
    statusCounts,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.kit.count(),
    prisma.discountRule.count(),
    prisma.category.count(),
    prisma.order.findMany({
      where: { createdAt: { gte: startOfMonth }, status: { in: REVENUE_STATUSES } },
      select: { totalCents: true },
    }),
    prisma.order.count({ where: { status: "AGUARDANDO_PAGAMENTO" } }),
    prisma.order.findMany({
      where: { createdAt: { gte: last30Start }, status: { in: REVENUE_STATUSES } },
      select: { createdAt: true, totalCents: true },
    }),
    prisma.orderItem.findMany({
      where: { order: { status: { in: REVENUE_STATUSES } } },
      select: {
        productId: true,
        quantity: true,
        unitPriceCents: true,
        product: { select: { name: true } },
      },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { items: true },
    }),
    prisma.order.groupBy({ by: ["status"], _count: true }),
  ]);

  const revenueThisMonthCents = monthOrders.reduce((sum, o) => sum + o.totalCents, 0);
  const ordersThisMonth = monthOrders.length;
  const avgTicketCents = ordersThisMonth > 0 ? Math.round(revenueThisMonthCents / ordersThisMonth) : 0;

  // Monta os 30 baldes diários, já zerados, e soma a receita de cada pedido no dia certo.
  const dayBuckets: { key: string; label: string; cents: number }[] = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(last30Start);
    d.setDate(d.getDate() + i);
    dayBuckets.push({
      key: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
      cents: 0,
    });
  }
  const bucketByKey = new Map(dayBuckets.map((b) => [b.key, b]));
  for (const order of last30Orders) {
    const key = order.createdAt.toISOString().slice(0, 10);
    const bucket = bucketByKey.get(key);
    if (bucket) bucket.cents += order.totalCents;
  }
  const revenueData: RevenuePoint[] = dayBuckets.map((b, i) => ({
    label: i % 5 === 0 || i === dayBuckets.length - 1 ? b.label : "",
    cents: b.cents,
  }));

  const productTotals = new Map<string, TopProductRow>();
  for (const item of revenueItems) {
    if (!item.productId) continue;
    const existing = productTotals.get(item.productId);
    const revenueCents = item.unitPriceCents * item.quantity;
    if (existing) {
      existing.quantity += item.quantity;
      existing.revenueCents += revenueCents;
    } else {
      productTotals.set(item.productId, {
        productId: item.productId,
        name: item.product?.name ?? "Produto removido",
        quantity: item.quantity,
        revenueCents,
      });
    }
  }
  const topProducts = [...productTotals.values()]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const countByStatus = new Map(statusCounts.map((s) => [s.status, s._count]));
  const totalOrders = statusCounts.reduce((sum, s) => sum + s._count, 0);

  const kpiCards = [
    { label: "Receita este mês", value: formatCents(revenueThisMonthCents), icon: Wallet },
    { label: "Pedidos este mês", value: String(ordersThisMonth), icon: ShoppingBag },
    { label: "Ticket médio", value: formatCents(avgTicketCents), icon: Receipt },
    { label: "Aguardando pagamento", value: String(pendingCount), icon: Clock },
  ];

  const catalogCards = [
    { label: "Produtos", value: productCount, href: "/admin/produtos", icon: Package },
    { label: "Kits", value: kitCount, href: "/admin/kits", icon: Layers },
    { label: "Regras de desconto", value: discountCount, href: "/admin/configuracoes/descontos", icon: Tag },
    { label: "Categorias", value: categoryCount, href: "/admin/produtos", icon: FolderTree },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl text-wine-800">Dashboard</h1>
      <p className="mt-1 text-ink-900/60">Visão geral de vendas e da loja.</p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-wine-900/10 bg-white p-6 shadow-sm">
            <card.icon className="h-6 w-6 text-wine-700" />
            <p className="mt-4 text-2xl font-display text-ink-900">{card.value}</p>
            <p className="text-sm text-ink-900/60">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-wine-900/10 bg-white p-6 lg:col-span-2">
          <h2 className="font-display text-lg text-wine-800">Receita nos últimos 30 dias</h2>
          <div className="mt-4">
            <RevenueChart data={revenueData} />
          </div>
        </section>

        <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
          <h2 className="font-display text-lg text-wine-800">Mais vendidos</h2>
          <p className="mt-1 text-xs text-ink-900/50">Por quantidade, entre pedidos pagos.</p>
          <div className="mt-4">
            <TopProductsList data={topProducts} />
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-wine-900/10 bg-white p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg text-wine-800">Pedidos recentes</h2>
            <Link href="/admin/pedidos" className="text-sm text-wine-700 hover:underline">
              Ver todos →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-wine-900/5">
            {recentOrders.map((order) => (
              <Link
                key={order.id}
                href={`/admin/pedidos/${order.id}`}
                className="flex items-center justify-between gap-3 py-3 text-sm hover:bg-sand-50"
              >
                <div>
                  <p className="font-medium text-ink-900">
                    #{order.id.slice(-8).toUpperCase()} — {order.customerName ?? "—"}
                  </p>
                  <p className="text-xs text-ink-900/50">
                    {order.createdAt.toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-medium text-ink-900">{formatCents(order.totalCents)}</span>
                  <OrderStatusBadge status={order.status} />
                </div>
              </Link>
            ))}
            {recentOrders.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-900/50">Nenhum pedido ainda.</p>
            ) : null}
          </div>
        </section>

        <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
          <h2 className="font-display text-lg text-wine-800">Pedidos por status</h2>
          <div className="mt-4 space-y-3">
            {ORDER_STATUSES.map((status) => {
              const count = countByStatus.get(status) ?? 0;
              const pct = totalOrders > 0 ? (count / totalOrders) * 100 : 0;
              return (
                <Link
                  key={status}
                  href={`/admin/pedidos?status=${status}`}
                  className="block text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-ink-900/70">{ORDER_STATUS_LABELS[status]}</span>
                    <span className="text-ink-900/60">{count}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-sand-100">
                    <div
                      className="h-full rounded-full bg-wine-600"
                      style={{ width: `${Math.max(count > 0 ? 3 : 0, pct)}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {catalogCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-2xl border border-wine-900/10 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <card.icon className="h-6 w-6 text-wine-700" />
            <p className="mt-4 text-3xl font-display text-ink-900">{card.value}</p>
            <p className="text-sm text-ink-900/60">{card.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
