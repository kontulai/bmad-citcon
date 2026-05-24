import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { slimmers, weighIns, activities, comments } from "@/db/schema";
import { buildPublicSlimmer, type DirectoryEntry } from "@/lib/directory";
import type { ActivityType } from "@/lib/activity";

// Public directory, ordered by most recent weigh-in (nulls last). Serializes every
// row through buildPublicSlimmer → toPublicSlimmer; raw rows never reach the client.
export function getPublicDirectory(): DirectoryEntry[] {
  const rows = db
    .select({
      id: slimmers.id,
      pseudonym: slimmers.pseudonym,
      emoji: slimmers.emoji,
      isNew: slimmers.isNew,
      isLost: slimmers.isLost,
      targetWeight: slimmers.targetWeight,
    })
    .from(slimmers)
    .all();

  const projected = rows.map((row) => {
    const w = db
      .select({ day: weighIns.day, value: weighIns.value })
      .from(weighIns)
      .where(eq(weighIns.slimmerId, row.id))
      .all();
    return { id: row.id, ...buildPublicSlimmer(row, w) };
  });

  projected.sort((a, b) => {
    const byRecency = (b.last_weigh_in_at ?? "").localeCompare(
      a.last_weigh_in_at ?? "",
    );
    // Stable tiebreak so equal-recency rows don't reshuffle between requests.
    return byRecency !== 0 ? byRecency : a.name.localeCompare(b.name);
  });
  return projected;
}

// One Slimmer's public projection, or null if not found. Same serialization path.
export function getPublicSlimmer(id: string): DirectoryEntry | null {
  const row = db
    .select({
      id: slimmers.id,
      pseudonym: slimmers.pseudonym,
      emoji: slimmers.emoji,
      isNew: slimmers.isNew,
      isLost: slimmers.isLost,
      targetWeight: slimmers.targetWeight,
    })
    .from(slimmers)
    .where(eq(slimmers.id, id))
    .get();
  if (!row) return null;

  const w = db
    .select({ day: weighIns.day, value: weighIns.value })
    .from(weighIns)
    .where(eq(weighIns.slimmerId, id))
    .all();

  return { id: row.id, ...buildPublicSlimmer(row, w) };
}

export type CommentView = {
  id: string;
  authorName: string;
  authorAvatar: string;
  body: string;
  createdAt: Date;
};
export type ActivityEntry = {
  id: string;
  type: ActivityType;
  createdAt: Date;
  comments: CommentView[];
};

// A Slimmer's activity timeline, newest first, each with its comments (author shown as
// pseudonym + emoji only — public fields explicitly selected, never raw rows).
export function getActivityFeed(slimmerId: string): ActivityEntry[] {
  const rows = db
    .select({
      id: activities.id,
      type: activities.type,
      createdAt: activities.createdAt,
    })
    .from(activities)
    .where(eq(activities.slimmerId, slimmerId))
    .orderBy(desc(activities.createdAt))
    .all();

  return rows.map((a) => ({
    ...a,
    comments: db
      .select({
        id: comments.id,
        authorName: slimmers.pseudonym,
        authorAvatar: slimmers.emoji,
        body: comments.body,
        createdAt: comments.createdAt,
      })
      .from(comments)
      .innerJoin(slimmers, eq(comments.slimmerId, slimmers.id))
      .where(eq(comments.activityId, a.id))
      .orderBy(asc(comments.createdAt))
      .all(),
  }));
}
