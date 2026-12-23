// Inputs de dinheiro no admin usam vírgula como separador decimal (padrão BR).

export function parseReaisToCents(value: string): number {
  const normalized = value.trim().replace(/\./g, "").replace(",", ".");
  const n = parseFloat(normalized);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

export function centsToReaisInput(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}
