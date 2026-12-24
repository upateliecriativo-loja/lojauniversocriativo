import { cn } from "@/lib/cn";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  type OrderStatusValue,
} from "@/lib/order-status";

export function OrderStatusBadge({ status }: { status: OrderStatusValue }) {
  const style = ORDER_STATUS_STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        style.bg,
        style.text,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} />
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
