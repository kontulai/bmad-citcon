import {
  sqliteTable,
  text,
  integer,
  real,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

// Drizzle schema — single source of truth for the database shape.
// App tables (slimmers, weigh_ins, …) follow plural snake_case and are added by the
// stories that need them. The auth tables below are owned by Better Auth and keep its
// canonical names. Email/password live here (private) — never on a public surface.

// --- Better Auth core tables (Story 1.2) ---

export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" })
    .notNull()
    .default(false),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp" }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp" }),
  scope: text("scope"),
  password: text("password"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }),
});

// --- App tables ---

// Public identity of a member. Holds ONLY non-identifying fields shown publicly
// (pseudonym + emoji) plus flags. Email/password stay on the auth `user` table.
// target_weight/unit are added in Story 1.5; weigh-ins reference this in Story 2.1.
export const slimmers = sqliteTable("slimmers", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  pseudonym: text("pseudonym").notNull().unique(),
  emoji: text("emoji").notNull(),
  // Private goal weight (Story 1.5) — drives excess + gold coloring; never public.
  targetWeight: real("target_weight"),
  unit: text("unit", { enum: ["kg", "lb"] }).notNull().default("kg"),
  isNew: integer("is_new", { mode: "boolean" }).notNull().default(true),
  isLost: integer("is_lost", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One weight entry per Slimmer per calendar day (UTC `YYYY-MM-DD`), same-day editable.
// Raw `value` is private (owner-only); trend/excess derive from it server-side.
export const weighIns = sqliteTable(
  "weigh_ins",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    slimmerId: text("slimmer_id")
      .notNull()
      .references(() => slimmers.id, { onDelete: "cascade" }),
    day: text("day").notNull(),
    value: real("value").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [uniqueIndex("weigh_ins_slimmer_day_uq").on(t.slimmerId, t.day)],
);

// Qualitative progress events on a Slimmer's public timeline. NEVER stores weights.
export const activities = sqliteTable("activities", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  slimmerId: text("slimmer_id")
    .notNull()
    .references(() => slimmers.id, { onDelete: "cascade" }),
  type: text("type", {
    enum: ["joined", "first_weigh_in", "reached_target"],
  }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Encouraging comments left on a Slimmer's activity. Author shown as pseudonym+emoji.
export const comments = sqliteTable("comments", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  activityId: text("activity_id")
    .notNull()
    .references(() => activities.id, { onDelete: "cascade" }),
  slimmerId: text("slimmer_id")
    .notNull()
    .references(() => slimmers.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Private 1:1 conversation. Participants stored in canonical order (a < b) so the
// unique index dedupes A↔B and B↔A to one row.
export const conversations = sqliteTable(
  "conversations",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    participantAId: text("participant_a_id")
      .notNull()
      .references(() => slimmers.id, { onDelete: "cascade" }),
    participantBId: text("participant_b_id")
      .notNull()
      .references(() => slimmers.id, { onDelete: "cascade" }),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [
    uniqueIndex("conversations_pair_uq").on(t.participantAId, t.participantBId),
  ],
);

export const messages = sqliteTable("messages", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  conversationId: text("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),
  senderId: text("sender_id")
    .notNull()
    .references(() => slimmers.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});
