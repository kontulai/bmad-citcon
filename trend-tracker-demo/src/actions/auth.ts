"use server";

import { auth } from "@/lib/auth";
import { registerSchema, type RegisterInput } from "@/lib/validation/auth";
import type { ActionResult } from "@/types/action";

// Server-side registration: validates email + password + TERMS acceptance with Zod
// before Better Auth persists anything (client validation alone is bypassable).
// The session cookie is set via the nextCookies plugin.
export async function registerAccount(
  input: RegisterInput,
): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid details." };
  }

  try {
    // `name` is a throwaway required by Better Auth; the public identity (pseudonym +
    // emoji) is set next, in onboarding. Email stays private.
    await auth.api.signUpEmail({
      body: {
        email: parsed.data.email,
        password: parsed.data.password,
        name: "slimmer",
      },
    });
  } catch {
    return {
      ok: false,
      error: "Could not create your account. Try a different email.",
    };
  }

  return { ok: true, data: undefined };
}
