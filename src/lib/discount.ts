export type DiscountRule = {
  type: "PERCENTAGE" | "FIXED_AMOUNT" | "FIXED_PRICE";
  value: number;
};

export function applyDiscountRule(subtotalCents: number, rule: DiscountRule | null | undefined) {
  if (!rule) return subtotalCents;
  if (rule.type === "PERCENTAGE") {
    return Math.round(subtotalCents * (1 - rule.value / 100));
  }
  if (rule.type === "FIXED_AMOUNT") {
    return Math.max(0, subtotalCents - rule.value);
  }
  // FIXED_PRICE
  return rule.value;
}

// Distribui um total em centavos entre pesos (ex: valor base de cada item),
// mantendo a soma exata — o resto vai para os itens com maior parte fracionária.
export function allocateProportionally(totalCents: number, weights: number[]): number[] {
  const sumWeights = weights.reduce((a, b) => a + b, 0);
  if (sumWeights <= 0) return weights.map(() => 0);
  const raw = weights.map((w) => (totalCents * w) / sumWeights);
  const floors = raw.map((r) => Math.floor(r));
  const remainder = totalCents - floors.reduce((a, b) => a + b, 0);
  const order = raw
    .map((r, i) => ({ i, frac: r - Math.floor(r) }))
    .sort((a, b) => b.frac - a.frac);
  const result = [...floors];
  for (let k = 0; k < remainder; k++) {
    result[order[k % order.length].i] += 1;
  }
  return result;
}
