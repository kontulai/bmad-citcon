"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { slimmers, activities, comments } from "@/db/schema";
import { requireSession } from "@/lib/auth";
import { commentSchema } from "@/lib/validation/comment";
import type { ActionResult } from "@/types/action";

// Posts an encouraging comment on an activity. Auth required; self-comment allowed.
export async function postComment(
  activityId: string,
  body: string,
): Promise<ActionResult> {
  const session = await requireSession();
  if (!session) return { ok: false, error: "Please sign in to comment." };

  const parsed = commentSchema.safeParse({ body });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid comment." };
  }

  const author = db
    .select({ id: slimmers.id })
    .from(slimmers)
    .where(eq(slimmers.userId, session.user.id))
    .get();
  if (!author) return { ok: false, error: "Finish setting up your profile first." };

  const activity = db
    .select({ slimmerId: activities.slimmerId })
    .from(activities)
    .where(eq(activities.id, activityId))
    .get();
  if (!activity) return { ok: false, error: "That activity no longer exists." };

  db.insert(comments)
    .values({ activityId, slimmerId: author.id, body: parsed.data.body })
    .run();

  revalidatePath(`/slimmers/${activity.slimmerId}`);
  return { ok: true, data: undefined };
}
