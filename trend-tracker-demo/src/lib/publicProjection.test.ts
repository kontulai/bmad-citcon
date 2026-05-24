import { describe, it, expect } from "vitest";
import { toPublicSlimmer } from "./publicProjection";

const ALLOWED_KEYS = [
  "avatar",
  "excess",
  "last_weigh_in_at",
  "lost",
  "name",
  "new",
].sort();

describe("toPublicSlimmer", () => {
  it("maps to exactly the allowed public fields", () => {
    const out = toPublicSlimmer({
      pseudonym: "QuietFox",
      emoji: "🦊",
      isNew: true,
      isLost: false,
      lastWeighInAt: "2026-05-23",
      excess: -2,
    });
    expect(Object.keys(out).sort()).toEqual(ALLOWED_KEYS);
    expect(out).toEqual({
      name: "QuietFox",
      avatar: "🦊",
      last_weigh_in_at: "2026-05-23",
      excess: -2,
      new: true,
      lost: false,
    });
  });

  it("does NOT leak private fields present on the input object", () => {
    // Simulate a caller accidentally passing a richer row (e.g. a raw Drizzle row).
    const leaky = {
      pseudonym: "QuietFox",
      emoji: "🦊",
      isNew: false,
      isLost: false,
      lastWeighInAt: "2026-05-23",
      excess: 1,
      // private fields that must never appear in output:
      email: "mara@example.com",
      userId: "user_123",
      targetWeight: 70,
      value: 78.4,
    };
    const out = toPublicSlimmer(leaky) as Record<string, unknown>;
    for (const forbidden of ["email", "userId", "user_id", "targetWeight", "target_weight", "value"]) {
      expect(out).not.toHaveProperty(forbidden);
    }
    expect(Object.keys(out).sort()).toEqual(ALLOWED_KEYS);
  });
});
