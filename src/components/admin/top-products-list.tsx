import { cn } from "@/lib/cn";
import { formatCents } from "@/lib/format";

export type TopProductRow = {
  productId: string;
  name: string;
  quantity: number;
  revenueCents: number;
  image: string | null;
};

const RANK_STYLES = [
  "bg-gold-100 text-gold-700",
  "bg-slate-200 text-slate-700",
  "bg-orange-100 text-orange-700",
];

export function TopProductsList({ data }: { data: TopProductRow[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-ink-900/50">Nenhuma venda registrada ainda.</p>;
  }

  return (
    <div className="space-y-3">
      {data.map((row, i) => (
        <div key={row.productId} className="flex items-center gap-3">
          <span
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
              RANK_STYLES[i] ?? "bg-sand-100 text-ink-900/50",
            )}
          >
            {i + 1}
          </span>
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-sand-100">
            {row.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={row.image} alt="" className="h-full w-full object-cover" />
            ) : null}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-ink-900">{row.name}</p>
            <p className="text-xs text-ink-900/50">
              {row.quantity} un. · {formatCents(row.revenueCents)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
