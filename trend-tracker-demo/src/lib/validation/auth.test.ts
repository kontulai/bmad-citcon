import { describe, it, expect } from "vitest";
import {
  registerSchema,
  loginSchema,
  resetRequestSchema,
  resetConfirmSchema,
} from "./auth";

describe("registerSchema", () => {
  it("accepts a valid registration", () => {
    const r = registerSchema.safeParse({
      email: "mara@example.com",
      password: "longenough",
      terms: true,
    });
    expect(r.success).toBe(true);
  });

  it("rejects a short password", () => {
    const r = registerSchema.safeParse({
      email: "mara@example.com",
      password: "short",
      terms: true,
    });
    expect(r.success).toBe(false);
  });

  it("rejects a malformed email", () => {
    const r = registerSchema.safeParse({
      email: "not-an-email",
      password: "longenough",
      terms: true,
    });
    expect(r.success).toBe(false);
  });

  it("rejects when terms are not accepted", () => {
    const r = registerSchema.safeParse({
      email: "mara@example.com",
      password: "longenough",
      terms: false,
    });
    expect(r.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("accepts email + any non-empty password", () => {
    expect(
      loginSchema.safeParse({ email: "a@b.com", password: "x" }).success,
    ).toBe(true);
  });
  it("rejects an empty password", () => {
    expect(
      loginSchema.safeParse({ email: "a@b.com", password: "" }).success,
    ).toBe(false);
  });
});

describe("resetRequestSchema / resetConfirmSchema", () => {
  it("accepts a valid reset request email", () => {
    expect(resetRequestSchema.safeParse({ email: "a@b.com" }).success).toBe(true);
  });
  it("rejects a short new password", () => {
    expect(resetConfirmSchema.safeParse({ password: "short" }).success).toBe(false);
  });
  it("accepts a long enough new password", () => {
    expect(resetConfirmSchema.safeParse({ password: "longenough" }).success).toBe(true);
  });
});
