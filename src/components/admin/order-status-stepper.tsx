"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  type OrderStatusValue,
} from "@/lib/order-status";

// Etapas do fluxo normal de um pedido, na ordem em que acontecem. Cancelado
// não é uma etapa da esteira — é uma saída, por isso fica separado.
const STEPS: OrderStatusValue[] = [
  "AGUARDANDO_PAGAMENTO",
  "PAGO",
  "EM_PRODUCAO",
  "ENVIADO",
  "ENTREGUE",
];

export function OrderStatusStepper({
  orderId,
  status,
}: {
  orderId: string;
  status: OrderStatusValue;
}) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [saving, setSaving] = useState(false);

  async function updateStatus(newStatus: OrderStatusValue) {
    if (newStatus === value || saving) return;
    if (newStatus === "CANCELADO" && !confirm("Cancelar este pedido?")) return;

    const previous = value;
    setValue(newStatus);
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      setValue(previous);
      alert("Não foi possível atualizar o status. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {STEPS.map((s) => {
        const style = ORDER_STATUS_STYLES[s];
        const isCurrent = s === value;
        return (
          <button
            key={s}
            type="button"
            disabled={saving}
            onClick={() => updateStatus(s)}
            className={cn(
              "cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
              isCurrent
                ? cn(style.dot, "text-white shadow-sm")
                : "bg-sand-100 text-ink-900/50 hover:bg-sand-200",
            )}
          >
            {ORDER_STATUS_LABELS[s]}
          </button>
        );
      })}
      <button
        type="button"
        disabled={saving}
        onClick={() => updateStatus("CANCELADO")}
        className={cn(
          "ml-2 cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
          value === "CANCELADO"
            ? "bg-red-500 text-white shadow-sm"
            : "bg-sand-100 text-red-700/60 hover:bg-red-50",
        )}
      >
        {ORDER_STATUS_LABELS.CANCELADO}
      </button>
    </div>
  );
}
