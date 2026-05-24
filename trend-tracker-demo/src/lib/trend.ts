import { daysBetween } from "./date";

// The Hacker's Diet EWMA. SINGLE SOURCE OF TRUTH for trend + excess — never recompute
// inline elsewhere (chart SVG and the directory's relative excess both consume this).
export const EWMA_ALPHA = 0.1;
export const KCAL_PER_KG = 7700;

export type WeighInPoint = { day: string; value: number };
export type TrendPoint = { day: string; value: number; trend: number };

// EWMA trend over chronologically-sorted weigh-ins, seeded with the first value.
export function computeTrend(
  weighIns: WeighInPoint[],
  alpha: number = EWMA_ALPHA,
): TrendPoint[] {
  const sorted = [...weighIns].sort((a, b) => a.day.localeCompare(b.day));
  let trend: number | null = null;
  return sorted.map((w) => {
    trend = trend === null ? w.value : trend + alpha * (w.value - trend);
    return { day: w.day, value: w.value, trend };
  });
}

export type DailyDeficit = { kgPerDay: number; kcalPerDay: number } | null;

// Daily deficit/excess from the trend slope between the last two trend points.
// Negative = losing (a deficit). Null until there are at least two points.
export function dailyDeficit(points: TrendPoint[]): DailyDeficit {
  if (points.length < 2) return null;
  const last = points[points.length - 1];
  const prev = points[points.length - 2];
  const span = daysBetween(prev.day, last.day) || 1;
  const kgPerDay = (last.trend - prev.trend) / span;
  return { kgPerDay, kcalPerDay: kgPerDay * KCAL_PER_KG };
}

// Signed gap between latest trend and target (negative = below target). Null when no
// target is set or there is no data.
export function excessVsTarget(
  points: TrendPoint[],
  target: number | null,
): number | null {
  if (target === null || points.length === 0) return null;
  return points[points.length - 1].trend - target;
}
