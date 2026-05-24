// A weigh-in "day" is a calendar date in UTC, formatted YYYY-MM-DD.
export function todayUtcISO(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

// Whole calendar days from `a` to `b` (both YYYY-MM-DD). Positive when b is later.
export function daysBetween(a: string, b: string): number {
  const ms = Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

export type ChartRange = "all" | "year" | "3m";

// Inclusive lower-bound day for a chart range, or null for "all time".
export function rangeCutoffISO(
  range: ChartRange,
  today: Date = new Date(),
): string | null {
  if (range === "all") return null;
  const d = new Date(today);
  // Subtract whole days (not calendar units) to avoid month/leap-day overflow
  // (e.g. Feb 29 − 1 year normalizing to Mar 1). year ≈ 365d, 3m ≈ 90d.
  d.setUTCDate(d.getUTCDate() - (range === "year" ? 365 : 90));
  return d.toISOString().slice(0, 10);
}
