import { describe, it, expect } from "vitest";
import {
  computeTrend,
  dailyDeficit,
  excessVsTarget,
  EWMA_ALPHA,
  KCAL_PER_KG,
} from "./trend";

describe("computeTrend", () => {
  it("returns [] for no weigh-ins", () => {
    expect(computeTrend([])).toEqual([]);
  });

  it("seeds the trend with the first value", () => {
    const out = computeTrend([{ day: "2026-05-01", value: 80 }]);
    expect(out[0].trend).toBe(80);
  });

  it("pins the EWMA math (α=0.1)", () => {
    // t0 = 80
    // t1 = 80 + 0.1*(82-80)   = 80.2
    // t2 = 80.2 + 0.1*(78-80.2) = 79.98
    const out = computeTrend([
      { day: "2026-05-01", value: 80 },
      { day: "2026-05-02", value: 82 },
      { day: "2026-05-03", value: 78 },
    ]);
    expect(out.map((p) => p.trend)).toEqual([80, 80.2, 79.98]);
    expect(EWMA_ALPHA).toBe(0.1);
  });

  it("sorts unsorted input by day", () => {
    const out = computeTrend([
      { day: "2026-05-03", value: 78 },
      { day: "2026-05-01", value: 80 },
      { day: "2026-05-02", value: 82 },
    ]);
    expect(out.map((p) => p.day)).toEqual([
      "2026-05-01",
      "2026-05-02",
      "2026-05-03",
    ]);
    expect(out[0].trend).toBe(80);
  });
});

describe("dailyDeficit", () => {
  it("is null with fewer than two points", () => {
    expect(dailyDeficit(computeTrend([{ day: "2026-05-01", value: 80 }]))).toBeNull();
  });

  it("is negative (a deficit) on a downward trend, in kcal/day", () => {
    const points = computeTrend([
      { day: "2026-05-01", value: 80 },
      { day: "2026-05-02", value: 78 },
    ]);
    const d = dailyDeficit(points)!;
    // trend: [80, 79.8] over 1 day → -0.2 kg/day
    expect(d.kgPerDay).toBeCloseTo(-0.2, 10);
    expect(d.kcalPerDay).toBeCloseTo(-0.2 * KCAL_PER_KG, 6);
  });
});

describe("excessVsTarget", () => {
  const points = computeTrend([
    { day: "2026-05-01", value: 80 },
    { day: "2026-05-02", value: 78 },
  ]);

  it("is null when no target set", () => {
    expect(excessVsTarget(points, null)).toBeNull();
  });

  it("is signed against the target (negative = below)", () => {
    // latest trend = 79.8
    expect(excessVsTarget(points, 75)).toBeCloseTo(4.8, 10);
    expect(excessVsTarget(points, 82)).toBeCloseTo(-2.2, 10);
  });
});
