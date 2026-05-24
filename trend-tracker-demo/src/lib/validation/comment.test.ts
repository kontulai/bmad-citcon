import { describe, it, expect } from "vitest";
import { commentSchema } from "./comment";

describe("commentSchema", () => {
  it("accepts a normal comment", () => {
    expect(commentSchema.safeParse({ body: "Keep going!" }).success).toBe(true);
  });
  it("rejects an empty / whitespace comment", () => {
    expect(commentSchema.safeParse({ body: "   " }).success).toBe(false);
  });
  it("rejects an over-long comment", () => {
    expect(commentSchema.safeParse({ body: "x".repeat(501) }).success).toBe(false);
  });
});
