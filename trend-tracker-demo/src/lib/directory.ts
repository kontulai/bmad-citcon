import { computeTrend, excessVsTarget, type WeighInPoint } from "./trend";
import { toPublicSlimmer, type PublicSlimmer } from "./publicProjection";

export type SlimmerRow = {
  pseudonym: string;
  emoji: string;
  isNew: boolean;
  isLost: boolean;
  targetWeight: number | null;
};

// Directory entry = the public projection plus the slimmer's public surrogate id
// (the same id used in the chart URL; safe to expose, not personally identifying).
export type DirectoryEntry = PublicSlimmer & { id: string };

// Pure: derive the public projection for one Slimmer from their row + weigh-ins.
// `excess` is the integer relative gap to target (negative = below); null with no target.
// No DB import here so it stays unit-testable.
export function buildPublicSlimmer(
  row: SlimmerRow,
  weighInRows: WeighInPoint[],
): PublicSlimmer {
  const trend = computeTrend(weighInRows);
  const lastWeighInAt = trend.length ? trend[trend.length - 1].day : null;
  const excessRaw = excessVsTarget(trend, row.targetWeight);
  const excess = excessRaw === null ? null : Math.round(excessRaw);

  return toPublicSlimmer({
    pseudonym: row.pseudonym,
    emoji: row.emoji,
    isNew: row.isNew,
    isLost: row.isLost,
    lastWeighInAt,
    excess,
  });
}
