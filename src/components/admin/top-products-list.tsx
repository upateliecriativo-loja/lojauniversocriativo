import { formatCents } from "@/lib/format";

export type TopProductRow = { productId: string; name: string; quantity: number; revenueCents: number };

export function TopProductsList({ data }: { data: TopProductRow[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-ink-900/50">Nenhuma venda registrada ainda.</p>;
  }

  const max = Math.max(...data.map((d) => d.revenueCents), 1);

  return (
    <div className="space-y-3">
      {data.map((row, i) => (
        <div key={row.productId}>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="truncate text-ink-900">
              <span className="mr-2 text-ink-900/40">{i + 1}.</span>
              {row.name}
            </span>
            <span className="shrink-0 text-ink-900/60">
              {formatCents(row.revenueCents)}{" "}
              <span className="text-ink-900/40">· {row.quantity} un.</span>
            </span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-sand-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-gold-400 to-gold-600"
              style={{ width: `${Math.max(4, (row.revenueCents / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
