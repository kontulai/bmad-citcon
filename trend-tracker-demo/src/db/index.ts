import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

// Single Drizzle client over the SQLite file. Server-only by nature (better-sqlite3
// is a native Node module): raw rows must never reach the client except via the owner;
// non-owners go through lib/publicProjection.ts (added in Epic 3).
const dbPath = process.env.DATABASE_PATH ?? "./data/app.db";
const sqlite = new Database(dbPath);

export const db = drizzle(sqlite, { schema });
