import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// Co-located tests: `*.test.ts(x)` next to the code they cover.
// `lib/trend.test.ts` and `lib/publicProjection.test.ts` are mandatory.
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
