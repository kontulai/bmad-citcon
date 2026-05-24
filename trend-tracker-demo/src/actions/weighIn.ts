"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { slimmers, weighIns, activities } from "@/db/schema";
import { requireSession } from "@/lib/auth";
import { todayUtcISO } from "@/lib/date";
import { computeTrend } from "@/lib/trend";
import { weighInSchema, type WeighInInput } from "@/lib/validation/weighIn";
import type { ActivityType } from "@/lib/activity";
import type { ActionResult } from "@/types/action";

// Records a once-only activity (dedup by slimmer + type).
function recordActivityOnce(slimmerId: string, type: ActivityType): void {
  const exists = db
    .select({ id: activities.id })
    .from(activities)
    .where(and(eq(activities.slimmerId, slimmerId), eq(activities.type, type)))
    .get();
  if (!exists) {
    db.insert(activities).values({ slimmerId, type }).run();
  }
}

// Logs (or updates) today's weigh-in for the signed-in Slimmer. One row per day.
export async function logWeighIn(
  input: WeighInInput,
): Promise<ActionResult<{ day: string; value: number }>> {
  const session = await requireSession();
  if (!session) return { ok: false, error: "Please sign in first." };

  const parsed = weighInSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid weight." };
  }

  const slimmer = db
    .select({ id: slimmers.id, targetWeight: slimmers.targetWeight })
    .from(slimmers)
    .where(eq(slimmers.userId, session.user.id))
    .get();
  if (!slimmer) {
    return { ok: false, error: "Finish setting up your profile first." };
  }

  const day = todayUtcISO();
  const existing = db
    .select({ id: weighIns.id })
    .from(weighIns)
    .where(and(eq(weighIns.slimmerId, slimmer.id), eq(weighIns.day, day)))
    .get();

  if (existing) {
    db.update(weighIns)
      .set({ value: parsed.data.value })
      .where(eq(weighIns.id, existing.id))
      .run();
  } else {
    db.insert(weighIns)
      .values({ slimmerId: slimmer.id, day, value: parsed.data.value })
      .run();
    // First weigh-in clears the "new" flag.
    db.update(slimmers).set({ isNew: false }).where(eq(slimmers.id, slimmer.id)).run();
  }

  // Activity: first weigh-in (deduped, so fires only once).
  recordActivityOnce(slimmer.id, "first_weigh_in");

  // Activity: reached target when the EWMA trend is at/under target.
  if (slimmer.targetWeight !== null) {
    const all = db
      .select({ day: weighIns.day, value: weighIns.value })
      .from(weighIns)
      .where(eq(weighIns.slimmerId, slimmer.id))
      .all();
    const trend = computeTrend(all);
    const latest = trend[trend.length - 1];
    if (latest && latest.trend <= slimmer.targetWeight) {
      recordActivityOnce(slimmer.id, "reached_target");
    }
  }

  revalidatePath("/home");
  return { ok: true, data: { day, value: parsed.data.value } };
}
