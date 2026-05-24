import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// Better Auth catch-all handler (sign-up, sign-in, sign-out, reset, session).
export const { GET, POST } = toNextJsHandler(auth);
