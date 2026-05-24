import { defineConfig } from "drizzle-kit";

// Drizzle Kit configuration (SQLite via better-sqlite3).
// `pnpm db:push` syncs the schema in dev; `drizzle-kit migrate` for reproducible migrations.
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  dbCredentials: {
    url: process.env.DATABASE_PATH ?? "./data/app.db",
  },
});
