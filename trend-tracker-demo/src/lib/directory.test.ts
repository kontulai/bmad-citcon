import { describe, it, expect } from "vitest";
import { buildPublicSlimmer } from "./directory";

const row = {
  pseudonym: "QuietFox",
  emoji: "🦊",
  isNew: false,
  isLost: false,
  targetWeight: 75 as number | null,
};

describe("buildPublicSlimmer", () => {
  it("projects only public fields with rounded relative excess", () => {
    const out = buildPublicSlimmer(row, [
      { day: "2026-05-21", value: 80 },
      { day: "2026-05-22", value: 78 },
      { day: "2026-05-23", value: 79 },
    ]);
    expect(Object.keys(out).sort()).toEqual([
      "avatar",
      "excess",
      "last_weigh_in_at",
      "lost",
      "name",
      "new",
    ]);
    expect(out.name).toBe("QuietFox");
    expect(out.last_weigh_in_at).toBe("2026-05-23");
    expect(typeof out.excess).toBe("number"); // integer gap to target
    expect(out).not.toHaveProperty("targetWeight");
    expect(out).not.toHaveProperty("value");
  });

  it("has null last_weigh_in_at and excess when no data / no target", () => {
    const out = buildPublicSlimmer({ ...row, targetWeight: null }, []);
    expect(out.last_weigh_in_at).toBeNull();
    expect(out.excess).toBeNull();
  });
});
