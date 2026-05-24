import { describe, it, expect } from "vitest";
import { messageSchema } from "./message";

describe("messageSchema", () => {
  it("accepts a normal message", () => {
    expect(messageSchema.safeParse({ body: "Hi there" }).success).toBe(true);
  });
  it("rejects empty / whitespace", () => {
    expect(messageSchema.safeParse({ body: "  " }).success).toBe(false);
  });
  it("rejects an over-long message", () => {
    expect(messageSchema.safeParse({ body: "x".repeat(2001) }).success).toBe(false);
  });
});
