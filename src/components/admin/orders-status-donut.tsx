"use client";

import Link from "next/link";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { ORDER_STATUS_LABELS, type OrderStatusValue } from "@/lib/order-status";

const STATUS_HEX: Record<OrderStatusValue, string> = {
  AGUARDANDO_PAGAMENTO: "#f59e0b",
  PAGO: "#10b981",
  EM_PRODUCAO: "#6b1b28",
  ENVIADO: "#6366f1",
  ENTREGUE: "#64748b",
  CANCELADO: "#ef4444",
};

export type OrdersByStatus = { status: OrderStatusValue; count: number };

export function OrdersStatusDonut({ data, total }: { data: OrdersByStatus[]; total: number }) {
  const chartData = data.filter((d) => d.count > 0);

  return (
    <div className="flex items-center gap-6">
      <div className="relative h-36 w-36 shrink-0">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="count"
                nameKey="status"
                innerRadius="68%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
                stroke="none"
              >
                {chartData.map((d) => (
                  <Cell key={d.status} fill={STATUS_HEX[d.status]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full rounded-full border-[14px] border-sand-100" />
        )}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-display text-ink-900">{total}</span>
          <span className="text-xs text-ink-900/50">Pedidos</span>
        </div>
      </div>

      <div className="flex-1 space-y-2.5">
        {chartData.map((d) => {
          const pct = total > 0 ? Math.round((d.count / total) * 100) : 0;
          return (
            <Link
              key={d.status}
              href={`/admin/pedidos?status=${d.status}`}
              className="flex items-center justify-between gap-3 text-sm hover:text-wine-700"
            >
              <span className="flex items-center gap-2 text-ink-900/70">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: STATUS_HEX[d.status] }}
                />
                {ORDER_STATUS_LABELS[d.status]}
              </span>
              <span className="shrink-0 text-ink-900/60">
                {d.count} <span className="text-ink-900/40">· {pct}%</span>
              </span>
            </Link>
          );
        })}
        {chartData.length === 0 ? (
          <p className="text-sm text-ink-900/50">Nenhum pedido ainda.</p>
        ) : null}
      </div>
    </div>
  );
}
