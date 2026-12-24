"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCents } from "@/lib/format";

export type RevenuePoint = { label: string; cents: number };

export function RevenueChart({ data }: { data: RevenuePoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5b0e18" stopOpacity={0.18} />
            <stop offset="100%" stopColor="#5b0e18" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#5b0e18" strokeOpacity={0.08} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: "#33080e99" }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#33080e99" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => `R$${Math.round(v / 100)}`}
          width={56}
        />
        <Tooltip
          formatter={(value) => [formatCents(Number(value ?? 0)), "Receita"] as [string, string]}
          contentStyle={{
            borderRadius: 12,
            border: "1px solid rgba(91,14,24,0.12)",
            fontSize: 13,
          }}
        />
        <Area type="monotone" dataKey="cents" stroke="#5b0e18" strokeWidth={2} fill="url(#revenueFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
