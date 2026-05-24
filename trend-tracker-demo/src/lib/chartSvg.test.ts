import { describe, it, expect } from "vitest";
import { pointColor, renderChartSvg } from "./chartSvg";

describe("pointColor", () => {
  it("is gold at/under target (target wins)", () => {
    expect(pointColor(74, 80, 75)).toBe("#d4af37"); // ≤ target even though below trend
    expect(pointColor(75, 80, 75)).toBe("#d4af37");
  });
  it("is green below trend (no target)", () => {
    expect(pointColor(78, 80, null)).toBe("#16a34a");
  });
  it("is red above trend", () => {
    expect(pointColor(82, 80, null)).toBe("#dc2626");
  });
});

describe("renderChartSvg", () => {
  it("shows the empty state below the minimum points", () => {
    const svg = renderChartSvg([{ day: "2026-05-01", value: 80 }]);
    expect(svg).toContain("after a few more weigh-ins");
  });

  it("renders a trend path and one circle per point", () => {
    const svg = renderChartSvg([
      { day: "2026-05-01", value: 80 },
      { day: "2026-05-02", value: 82 },
      { day: "2026-05-03", value: 78 },
    ]);
    expect(svg).toContain("<svg");
    expect(svg).toContain("<path");
    // 3 base circles + 1 glow on the latest point
    expect(svg.match(/<circle/g)?.length).toBe(4);
  });

  it("does not embed absolute weight numbers as text labels", () => {
    const svg = renderChartSvg([
      { day: "2026-05-01", value: 80 },
      { day: "2026-05-02", value: 82 },
    ]);
    expect(svg).not.toContain("<text");
  });
});
