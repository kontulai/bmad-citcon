import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { db } from "@/db";
import * as schema from "@/db/schema";

// Better Auth server instance — email/password + DB sessions, Drizzle/SQLite adapter.
// Email is private (auth-only); the public identity is pseudonym + emoji (slimmers, Story 1.3).
export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // Dev/console mailer — production email transport is deferred for the local build.
    sendResetPassword: async ({ user, url }) => {
      console.log(`[dev mailer] Password reset for ${user.email}: ${url}`);
    },
  },
  secret: process.env.AUTH_SECRET,
  // Lets server-side auth API calls (e.g. signup in a Server Action) set cookies.
  // Must be last in the plugins array.
  plugins: [nextCookies()],
});

// Returns the current session (with `user`) or null. Authed Server Actions and the
// (authed) route-group guard (Story 1.4) call this first.
export async function requireSession() {
  return auth.api.getSession({ headers: await headers() });
}
