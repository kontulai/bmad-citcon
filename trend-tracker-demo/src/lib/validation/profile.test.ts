import { describe, it, expect } from "vitest";
import { profileSchema, targetSchema } from "./profile";

describe("profileSchema", () => {
  it("accepts an alphanumeric pseudonym and a single emoji", () => {
    expect(
      profileSchema.safeParse({ pseudonym: "QuietFox", emoji: "🦊" }).success,
    ).toBe(true);
  });

  it("rejects a pseudonym with non-alphanumeric characters", () => {
    expect(
      profileSchema.safeParse({ pseudonym: "Quiet Fox!", emoji: "🦊" }).success,
    ).toBe(false);
  });

  it("rejects more than one emoji", () => {
    expect(
      profileSchema.safeParse({ pseudonym: "QuietFox", emoji: "🦊🐻" }).success,
    ).toBe(false);
  });

  it("rejects a non-emoji avatar", () => {
    expect(
      profileSchema.safeParse({ pseudonym: "QuietFox", emoji: "x" }).success,
    ).toBe(false);
  });
});

describe("targetSchema", () => {
  it("accepts a positive target in kg", () => {
    expect(targetSchema.safeParse({ targetWeight: 72.5, unit: "kg" }).success).toBe(true);
  });
  it("accepts a null target (no goal)", () => {
    expect(targetSchema.safeParse({ targetWeight: null, unit: "lb" }).success).toBe(true);
  });
  it("rejects a non-positive target", () => {
    expect(targetSchema.safeParse({ targetWeight: 0, unit: "kg" }).success).toBe(false);
  });
  it("rejects an unknown unit", () => {
    expect(targetSchema.safeParse({ targetWeight: 70, unit: "st" }).success).toBe(false);
  });
});
