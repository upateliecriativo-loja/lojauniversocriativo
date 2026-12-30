"use client";

import { useMemo, useState } from "react";
import { TrendingUp, TrendingDown, Minus, LineChart } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatCents } from "@/lib/format";
import { RevenueChart, type RevenuePoint } from "./revenue-chart";

type HistoryPoint = { date: string; cents: number };

const PERIODS = [
  { key: "7", label: "7 dias", days: 7 },
  { key: "30", label: "30 dias", days: 30 },
  { key: "90", label: "90 dias", days: 90 },
  { key: "365", label: "1 ano", days: 365 },
] as const;

type PeriodKey = (typeof PERIODS)[number]["key"];

function formatDayLabel(dateKey: string) {
  const d = new Date(`${dateKey}T00:00:00`);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

function formatMonthLabel(monthKey: string) {
  const d = new Date(`${monthKey}-01T00:00:00`);
  const month = d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
  const year = d.toLocaleDateString("pt-BR", { year: "2-digit" });
  return `${month}/${year}`;
}

export function RevenueOverviewCard({ history }: { history: HistoryPoint[] }) {
  const [period, setPeriod] = useState<PeriodKey>("30");
  const days = PERIODS.find((p) => p.key === period)!.days;

  const { points, currentSum, deltaPct } = useMemo(() => {
    const current = history.slice(history.length - days);
    const previous = history.slice(history.length - days * 2, history.length - days);
    const currentSum = current.reduce((sum, p) => sum + p.cents, 0);
    const previousSum = previous.reduce((sum, p) => sum + p.cents, 0);
    const hasPrevious = previous.length === days;
    const deltaPct = hasPrevious && previousSum > 0 ? ((currentSum - previousSum) / previousSum) * 100 : null;

    let points: RevenuePoint[];
    if (period === "365") {
      const monthly = new Map<string, number>();
      for (const p of current) {
        const monthKey = p.date.slice(0, 7);
        monthly.set(monthKey, (monthly.get(monthKey) ?? 0) + p.cents);
      }
      const monthKeys = [...monthly.keys()].sort();
      const everyNth = monthKeys.length > 8 ? 2 : 1;
      points = monthKeys.map((key, i) => ({
        label: i % everyNth === 0 || i === monthKeys.length - 1 ? formatMonthLabel(key) : "",
        cents: monthly.get(key)!,
      }));
    } else {
      const everyNth = days <= 7 ? 1 : days <= 30 ? 5 : 15;
      points = current.map((p, i) => ({
        label: i % everyNth === 0 || i === current.length - 1 ? formatDayLabel(p.date) : "",
        cents: p.cents,
      }));
    }

    return { points, currentSum, deltaPct };
  }, [history, period, days]);

  return (
    <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display text-lg text-wine-800">
          <LineChart className="h-5 w-5 text-gold-600" />
          Receita no período
        </h2>
        <div className="flex gap-1 rounded-full bg-sand-100 p-1">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPeriod(p.key)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                period === p.key ? "bg-wine-700 text-gold-100" : "text-ink-900/60 hover:text-wine-700",
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-baseline gap-3">
        <span className="font-display text-3xl text-ink-900">{formatCents(currentSum)}</span>
        {deltaPct !== null ? (
          <span
            className={cn(
              "flex items-center gap-1 text-sm font-medium",
              Math.abs(deltaPct) < 1
                ? "text-ink-900/40"
                : deltaPct > 0
                  ? "text-emerald-600"
                  : "text-red-600",
            )}
          >
            {Math.abs(deltaPct) < 1 ? (
              <Minus className="h-3.5 w-3.5" />
            ) : deltaPct > 0 ? (
              <TrendingUp className="h-3.5 w-3.5" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5" />
            )}
            {Math.abs(deltaPct).toFixed(1).replace(".", ",")}%
          </span>
        ) : null}
      </div>
      <p className="text-xs text-ink-900/40">vs. período anterior</p>

      <div className="mt-4">
        <RevenueChart data={points} />
      </div>
    </section>
  );
}
