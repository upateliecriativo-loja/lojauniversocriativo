export const ORDER_STATUSES = [
  "AGUARDANDO_PAGAMENTO",
  "PAGO",
  "EM_PRODUCAO",
  "ENVIADO",
  "ENTREGUE",
  "CANCELADO",
] as const;

export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatusValue, string> = {
  AGUARDANDO_PAGAMENTO: "Aguardando pagamento",
  PAGO: "Pago",
  EM_PRODUCAO: "Em produção",
  ENVIADO: "Enviado",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado",
};

export const ORDER_STATUS_STYLES: Record<
  OrderStatusValue,
  { dot: string; bg: string; text: string }
> = {
  AGUARDANDO_PAGAMENTO: { dot: "bg-amber-500", bg: "bg-amber-50", text: "text-amber-700" },
  PAGO: { dot: "bg-emerald-500", bg: "bg-emerald-50", text: "text-emerald-700" },
  EM_PRODUCAO: { dot: "bg-wine-600", bg: "bg-wine-50", text: "text-wine-700" },
  ENVIADO: { dot: "bg-indigo-500", bg: "bg-indigo-50", text: "text-indigo-700" },
  ENTREGUE: { dot: "bg-slate-500", bg: "bg-slate-100", text: "text-slate-700" },
  CANCELADO: { dot: "bg-red-500", bg: "bg-red-50", text: "text-red-700" },
};

/** Status que representam uma venda efetivada, para fins de receita e ranking. */
export const REVENUE_STATUSES: OrderStatusValue[] = ["PAGO", "EM_PRODUCAO", "ENVIADO", "ENTREGUE"];
