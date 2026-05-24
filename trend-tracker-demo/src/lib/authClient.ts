import { createAuthClient } from "better-auth/react";

// Browser-side Better Auth client. Same-origin, so no baseURL needed.
export const authClient = createAuthClient();
