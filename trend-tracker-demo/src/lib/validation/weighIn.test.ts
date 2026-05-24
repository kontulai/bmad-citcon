import { describe, it, expect } from "vitest";
import { weighInSchema } from "./weighIn";

describe("weighInSchema", () => {
  it("accepts a positive weight", () => {
    expect(weighInSchema.safeParse({ value: 72.4 }).success).toBe(true);
  });
  it("rejects zero / negative", () => {
    expect(weighInSchema.safeParse({ value: 0 }).success).toBe(false);
    expect(weighInSchema.safeParse({ value: -5 }).success).toBe(false);
  });
  it("rejects implausibly large values", () => {
    expect(weighInSchema.safeParse({ value: 5000 }).success).toBe(false);
  });
});
