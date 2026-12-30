import Link from "next/link";
import { TrendingUp, TrendingDown, Minus, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

type Accent = "wine" | "gold" | "sand" | "amber";

const ACCENT_STYLES: Record<Accent, { badge: string; icon: string; circle1: string; circle2: string }> = {
  wine: { badge: "bg-wine-50", icon: "text-wine-700", circle1: "bg-wine-100/60", circle2: "bg-wine-100/30" },
  gold: { badge: "bg-gold-50", icon: "text-gold-600", circle1: "bg-gold-100/70", circle2: "bg-gold-100/35" },
  sand: { badge: "bg-sand-100", icon: "text-ink-900/60", circle1: "bg-sand-200/70", circle2: "bg-sand-200/35" },
  amber: { badge: "bg-amber-50", icon: "text-amber-600", circle1: "bg-amber-100/70", circle2: "bg-amber-100/35" },
};

export type KpiTrend = { direction: "up" | "down" | "flat"; text: string };

export function KpiCard({
  label,
  value,
  icon: Icon,
  accent,
  trend,
  caption,
  href,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  accent: Accent;
  trend?: KpiTrend | null;
  caption?: string;
  href?: string;
}) {
  const styles = ACCENT_STYLES[accent];
  const cardClassName = cn(
    "relative block overflow-hidden rounded-2xl border border-wine-900/10 bg-white p-6 shadow-sm",
    href && "transition-shadow hover:shadow-md",
  );

  const content = (
    <>
      <div className={cn("pointer-events-none absolute -right-6 -top-8 h-28 w-28 rounded-full", styles.circle1)} />
      <div className={cn("pointer-events-none absolute -right-1 -top-12 h-20 w-20 rounded-full", styles.circle2)} />

      <div className="relative">
        <span className={cn("inline-flex h-10 w-10 items-center justify-center rounded-xl", styles.badge)}>
          <Icon className={cn("h-5 w-5", styles.icon)} />
        </span>
        <p className="mt-4 text-2xl font-display text-ink-900">{value}</p>
        <p className="text-sm text-ink-900/60">{label}</p>

        {trend ? (
          <p
            className={cn(
              "mt-2 flex items-center gap-1 text-xs font-medium",
              trend.direction === "up" && "text-emerald-600",
              trend.direction === "down" && "text-red-600",
              trend.direction === "flat" && "text-ink-900/40",
            )}
          >
            {trend.direction === "up" ? <TrendingUp className="h-3.5 w-3.5" /> : null}
            {trend.direction === "down" ? <TrendingDown className="h-3.5 w-3.5" /> : null}
            {trend.direction === "flat" ? <Minus className="h-3.5 w-3.5" /> : null}
            {trend.text}
          </p>
        ) : caption ? (
          <p className="mt-2 text-xs text-ink-900/40">{caption}</p>
        ) : null}
      </div>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={cardClassName}>
        {content}
      </Link>
    );
  }

  return <div className={cardClassName}>{content}</div>;
}
