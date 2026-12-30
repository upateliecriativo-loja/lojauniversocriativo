import Link from "next/link";
import {
  ChevronRight,
  Package,
  Layers,
  Tag,
  FolderTree,
  Wallet,
  ShoppingBag,
  Receipt,
  Clock,
  Trophy,
  ClipboardList,
  PieChart,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCents } from "@/lib/format";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { KpiCard, type KpiTrend } from "@/components/admin/kpi-card";
import { RevenueOverviewCard } from "@/components/admin/revenue-overview-card";
import { TopProductsList, type TopProductRow } from "@/components/admin/top-products-list";
import { OrdersStatusDonut } from "@/components/admin/orders-status-donut";
import { ORDER_STATUSES, REVENUE_STATUSES } from "@/lib/order-status";

export const dynamic = "force-dynamic";

const HISTORY_DAYS = 731; // ~2 anos, o suficiente para comparar qualquer período (até 1 ano) com o anterior equivalente

function buildDailyBuckets(startDate: Date, days: number) {
  const buckets: { key: string; cents: number }[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    buckets.push({ key: d.toISOString().slice(0, 10), cents: 0 });
  }
  return buckets;
}

function computeTrend(currentCents: number, previousCents: number): KpiTrend | null {
  if (previousCents <= 0) {
    return currentCents > 0 ? { direction: "up", text: "novo vs. mês anterior" } : null;
  }
  const pct = ((currentCents - previousCents) / previousCents) * 100;
  if (Math.abs(pct) < 1) return { direction: "flat", text: "estável" };
  const rounded = Math.abs(pct).toFixed(1).replace(".", ",");
  return {
    direction: pct > 0 ? "up" : "down",
    text: `${rounded}% vs. mês anterior`,
  };
}

export default async function AdminDashboard() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const historyStart = new Date(now);
  historyStart.setDate(historyStart.getDate() - (HISTORY_DAYS - 1));
  historyStart.setHours(0, 0, 0, 0);

  const [
    productCount,
    kitCount,
    discountCount,
    categoryCount,
    monthOrders,
    prevMonthOrders,
    pendingCount,
    revenueHistoryOrders,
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
    prisma.order.findMany({
      where: { createdAt: { gte: prevMonthStart, lt: startOfMonth }, status: { in: REVENUE_STATUSES } },
      select: { totalCents: true },
    }),
    prisma.order.count({ where: { status: "AGUARDANDO_PAGAMENTO" } }),
    prisma.order.findMany({
      where: { createdAt: { gte: historyStart }, status: { in: REVENUE_STATUSES } },
      select: { createdAt: true, totalCents: true },
    }),
    prisma.orderItem.findMany({
      where: { order: { status: { in: REVENUE_STATUSES } } },
      select: {
        productId: true,
        quantity: true,
        unitPriceCents: true,
        product: { select: { name: true, images: { take: 1, orderBy: { order: "asc" }, select: { url: true } } } },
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

  const revenuePrevMonthCents = prevMonthOrders.reduce((sum, o) => sum + o.totalCents, 0);
  const ordersPrevMonth = prevMonthOrders.length;
  const avgTicketPrevCents = ordersPrevMonth > 0 ? Math.round(revenuePrevMonthCents / ordersPrevMonth) : 0;

  const revenueTrend = computeTrend(revenueThisMonthCents, revenuePrevMonthCents);
  const ordersTrend = computeTrend(ordersThisMonth, ordersPrevMonth);
  const ticketTrend = computeTrend(avgTicketCents, avgTicketPrevCents);

  // Histórico diário de receita, usado pelo card de receita (cliente escolhe o período).
  const historyBuckets = buildDailyBuckets(historyStart, HISTORY_DAYS);
  const historyByKey = new Map(historyBuckets.map((b) => [b.key, b]));
  for (const order of revenueHistoryOrders) {
    const key = order.createdAt.toISOString().slice(0, 10);
    const bucket = historyByKey.get(key);
    if (bucket) bucket.cents += order.totalCents;
  }
  const revenueHistory = historyBuckets.map((b) => ({ date: b.key, cents: b.cents }));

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
        image: item.product?.images[0]?.url ?? null,
      });
    }
  }
  const topProducts = [...productTotals.values()]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const countByStatus = new Map(statusCounts.map((s) => [s.status, s._count]));
  const totalOrders = statusCounts.reduce((sum, s) => sum + s._count, 0);
  const ordersByStatus = ORDER_STATUSES.map((status) => ({ status, count: countByStatus.get(status) ?? 0 }));

  const catalogCards = [
    { label: "Produtos", value: productCount, href: "/admin/produtos", icon: Package, accent: "wine" as const },
    { label: "Kits", value: kitCount, href: "/admin/kits", icon: Layers, accent: "gold" as const },
    {
      label: "Regras de desconto",
      value: discountCount,
      href: "/admin/configuracoes/descontos",
      icon: Tag,
      accent: "sand" as const,
    },
    { label: "Categorias", value: categoryCount, href: "/admin/produtos", icon: FolderTree, accent: "amber" as const },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl text-wine-800">Dashboard</h1>
      <p className="mt-1 text-ink-900/60">Visão geral de vendas e da loja.</p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Receita do mês"
          value={formatCents(revenueThisMonthCents)}
          icon={Wallet}
          accent="wine"
          trend={revenueTrend}
        />
        <KpiCard
          label="Pedidos do mês"
          value={String(ordersThisMonth)}
          icon={ShoppingBag}
          accent="gold"
          trend={ordersTrend}
        />
        <KpiCard
          label="Ticket médio"
          value={formatCents(avgTicketCents)}
          icon={Receipt}
          accent="sand"
          trend={ticketTrend}
        />
        <KpiCard
          label="Pendências"
          value={String(pendingCount)}
          icon={Clock}
          accent="amber"
          caption="Aguardando pagamento"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueOverviewCard history={revenueHistory} />
        </div>

        <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-lg text-wine-800">
              <Trophy className="h-5 w-5 text-gold-600" />
              Mais vendidos
            </h2>
            <Link href="/admin/produtos" className="text-xs text-wine-700 hover:underline">
              Ver todos →
            </Link>
          </div>
          <p className="mt-1 text-xs text-ink-900/50">Por quantidade, entre pedidos pagos.</p>
          <div className="mt-4">
            <TopProductsList data={topProducts} />
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-wine-900/10 bg-white p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg text-wine-800">
              <ClipboardList className="h-5 w-5 text-gold-600" />
              Pedidos recentes
            </h2>
            <Link href="/admin/pedidos" className="text-sm text-wine-700 hover:underline">
              Ver todos →
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-[1fr_1fr_auto_auto_auto_auto] gap-x-4 border-b border-wine-900/10 pb-2 text-xs font-medium uppercase tracking-wide text-ink-900/40">
            <span>Pedido</span>
            <span>Cliente</span>
            <span>Data e hora</span>
            <span className="text-right">Valor</span>
            <span>Status</span>
            <span></span>
          </div>
          <div className="divide-y divide-wine-900/5">
            {recentOrders.map((order) => (
              <Link
                key={order.id}
                href={`/admin/pedidos/${order.id}`}
                className="grid grid-cols-[1fr_1fr_auto_auto_auto_auto] items-center gap-x-4 py-3 text-sm hover:bg-sand-50"
              >
                <span className="truncate font-medium text-ink-900">
                  #{order.id.slice(-8).toUpperCase()}
                </span>
                <span className="truncate text-ink-900/70">{order.customerName ?? "—"}</span>
                <span className="whitespace-nowrap text-ink-900/50">
                  {order.createdAt.toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <span className="whitespace-nowrap text-right font-medium text-ink-900">
                  {formatCents(order.totalCents)}
                </span>
                <OrderStatusBadge status={order.status} />
                <ChevronRight className="h-4 w-4 shrink-0 text-ink-900/30" />
              </Link>
            ))}
            {recentOrders.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-900/50">Nenhum pedido ainda.</p>
            ) : null}
          </div>
        </section>

        <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
          <h2 className="flex items-center gap-2 font-display text-lg text-wine-800">
            <PieChart className="h-5 w-5 text-gold-600" />
            Pedidos por status
          </h2>
          <div className="mt-5">
            <OrdersStatusDonut data={ordersByStatus} total={totalOrders} />
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {catalogCards.map((card) => (
          <KpiCard
            key={card.label}
            label={card.label}
            value={String(card.value)}
            icon={card.icon}
            accent={card.accent}
            href={card.href}
          />
        ))}
      </div>
    </div>
  );
}
