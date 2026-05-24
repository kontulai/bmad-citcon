import { z } from "zod";

// Registration input. Terms must be explicitly accepted (FR-1). Better Auth enforces
// the same 8-char minimum server-side; this mirrors it for friendly client validation.
export const registerSchema = z.object({
  email: z.email("Enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  terms: z.literal(true, { message: "You must accept the terms." }),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.email("Enter a valid email."),
  password: z.string().min(1, "Enter your password."),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const resetRequestSchema = z.object({
  email: z.email("Enter a valid email."),
});
export type ResetRequestInput = z.infer<typeof resetRequestSchema>;

export const resetConfirmSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters."),
});
export type ResetConfirmInput = z.infer<typeof resetConfirmSchema>;
