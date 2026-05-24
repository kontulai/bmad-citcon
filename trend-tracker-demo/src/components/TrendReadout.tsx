import { formatDailyDeficit, formatExcess } from "@/lib/readout";
import type { DailyDeficit } from "@/lib/trend";

export function TrendReadout({
  deficit,
  excess,
  unit,
}: {
  deficit: DailyDeficit;
  excess: number | null;
  unit: "kg" | "lb";
}) {
  const excessText = formatExcess(excess, unit);
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <p className="text-sm text-zinc-700 dark:text-zinc-300">
        {formatDailyDeficit(deficit)}
      </p>
      {excessText && (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{excessText}</p>
      )}
    </div>
  );
}
