import { describe, it, expect } from "vitest";
import { todayUtcISO, daysBetween, rangeCutoffISO } from "./date";

describe("todayUtcISO", () => {
  it("formats a date as YYYY-MM-DD (UTC)", () => {
    expect(todayUtcISO(new Date("2026-05-23T22:30:00Z"))).toBe("2026-05-23");
  });

  it("uses the UTC calendar day across the date boundary", () => {
    expect(todayUtcISO(new Date("2026-05-23T23:59:59Z"))).toBe("2026-05-23");
    expect(todayUtcISO(new Date("2026-05-24T00:00:01Z"))).toBe("2026-05-24");
  });
});

describe("daysBetween", () => {
  it("counts whole calendar days", () => {
    expect(daysBetween("2026-05-23", "2026-05-24")).toBe(1);
    expect(daysBetween("2026-05-01", "2026-05-31")).toBe(30);
    expect(daysBetween("2026-05-23", "2026-05-23")).toBe(0);
  });
});

describe("rangeCutoffISO", () => {
  const today = new Date("2026-05-23T12:00:00Z");
  it("returns null for all-time", () => {
    expect(rangeCutoffISO("all", today)).toBeNull();
  });
  it("returns one year back for year", () => {
    expect(rangeCutoffISO("year", today)).toBe("2025-05-23");
  });
  it("returns ~90 days back for 3m", () => {
    expect(rangeCutoffISO("3m", today)).toBe("2026-02-22");
  });
});
