import { describe, it, expect } from "vitest";
import { formatDailyDeficit, formatExcess } from "./readout";
import { KCAL_PER_KG } from "./trend";

describe("formatDailyDeficit", () => {
  it("prompts to keep logging when null", () => {
    expect(formatDailyDeficit(null)).toMatch(/keep logging/i);
  });
  it("reads as a deficit on a downward slope", () => {
    const d = { kgPerDay: -0.1, kcalPerDay: -0.1 * KCAL_PER_KG };
    expect(formatDailyDeficit(d)).toBe("Daily deficit ≈ 770 kcal");
  });
  it("reads as an excess on an upward slope", () => {
    const d = { kgPerDay: 0.05, kcalPerDay: 0.05 * KCAL_PER_KG };
    expect(formatDailyDeficit(d)).toBe("Daily excess ≈ 385 kcal");
  });
});

describe("formatExcess", () => {
  it("is null with no target", () => {
    expect(formatExcess(null, "kg")).toBeNull();
  });
  it("reads below target for a negative excess", () => {
    expect(formatExcess(-1.5, "kg")).toBe("1.5 kg below target");
  });
  it("reads above target for a positive excess", () => {
    expect(formatExcess(2.2, "lb")).toBe("2.2 lb above target");
  });
});
