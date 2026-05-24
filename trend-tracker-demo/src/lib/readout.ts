import type { DailyDeficit } from "./trend";

// Friendly, low-shame phrasing for the daily deficit/excess. Negative slope = deficit.
export function formatDailyDeficit(deficit: DailyDeficit): string {
  if (!deficit) return "Keep logging to see your daily trend.";
  const kcal = Math.round(Math.abs(deficit.kcalPerDay));
  if (deficit.kcalPerDay <= 0) return `Daily deficit ≈ ${kcal} kcal`;
  return `Daily excess ≈ ${kcal} kcal`;
}

// Relative, signed excess vs target — never an absolute weight. Null when no target.
export function formatExcess(
  excess: number | null,
  unit: "kg" | "lb",
): string | null {
  if (excess === null) return null;
  const magnitude = Math.abs(excess).toFixed(1);
  if (excess <= 0) return `${magnitude} ${unit} below target`;
  return `${magnitude} ${unit} above target`;
}
