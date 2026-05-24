"use client";

import { useState } from "react";
import { TrendChart } from "./TrendChart";
import type { ChartRange } from "@/lib/date";

const RANGES: { value: ChartRange; label: string }[] = [
  { value: "3m", label: "3 months" },
  { value: "year", label: "Last year" },
  { value: "all", label: "All time" },
];

export function ChartRangeToggle({ slimmerId }: { slimmerId: string }) {
  const [range, setRange] = useState<ChartRange>("all");

  return (
    <div className="flex w-full flex-col gap-2">
      <TrendChart slimmerId={slimmerId} range={range} />
      <div className="flex justify-center gap-2">
        {RANGES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => setRange(value)}
            aria-pressed={range === value}
            className={`rounded-full px-3 py-1 text-sm ${
              range === value
                ? "bg-foreground text-background"
                : "border border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
