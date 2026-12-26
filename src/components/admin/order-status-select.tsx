"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, type OrderStatusValue } from "@/lib/order-status";

// Sequência "normal" de avanço de um pedido — cancelado fica de fora, pois não
// é um próximo passo, é uma saída da esteira.
const FORWARD_SEQUENCE: OrderStatusValue[] = [
  "AGUARDANDO_PAGAMENTO",
  "PAGO",
  "EM_PRODUCAO",
  "ENVIADO",
  "ENTREGUE",
];

export function OrderStatusSelect({
  orderId,
  status,
  showAdvance = false,
}: {
  orderId: string;
  status: OrderStatusValue;
  showAdvance?: boolean;
}) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [saving, setSaving] = useState(false);

  async function updateStatus(newStatus: OrderStatusValue) {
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

  const forwardIndex = FORWARD_SEQUENCE.indexOf(value);
  const nextStatus =
    forwardIndex >= 0 && forwardIndex < FORWARD_SEQUENCE.length - 1
      ? FORWARD_SEQUENCE[forwardIndex + 1]
      : null;

  return (
    <div className="flex items-center gap-1.5">
      <select
        value={value}
        disabled={saving}
        onChange={(e) => updateStatus(e.target.value as OrderStatusValue)}
        className="rounded-lg border border-wine-900/15 bg-white px-3 py-1.5 text-sm text-ink-900 disabled:opacity-50"
      >
        {ORDER_STATUSES.map((s) => (
          <option key={s} value={s}>
            {ORDER_STATUS_LABELS[s]}
          </option>
        ))}
      </select>
      {showAdvance && nextStatus ? (
        <button
          type="button"
          disabled={saving}
          onClick={() => updateStatus(nextStatus)}
          title={`Avançar para "${ORDER_STATUS_LABELS[nextStatus]}"`}
          className="shrink-0 rounded-lg border border-wine-900/15 px-2.5 py-1.5 text-sm text-wine-700 hover:border-wine-700 hover:bg-wine-50 disabled:opacity-50"
        >
          →
        </button>
      ) : null}
    </div>
  );
}
