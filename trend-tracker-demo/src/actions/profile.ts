"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { slimmers, activities } from "@/db/schema";
import { requireSession } from "@/lib/auth";
import {
  profileSchema,
  targetSchema,
  type ProfileInput,
  type TargetInput,
} from "@/lib/validation/profile";
import type { ActionResult } from "@/types/action";

// Creates the public identity (pseudonym + emoji) for the signed-in user.
export async function createProfile(
  input: ProfileInput,
): Promise<ActionResult<{ pseudonym: string }>> {
  const session = await requireSession();
  if (!session) return { ok: false, error: "Please sign in first." };

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid details." };
  }
  const { pseudonym, emoji } = parsed.data;

  // One profile per user.
  const existingProfile = db
    .select({ id: slimmers.id })
    .from(slimmers)
    .where(eq(slimmers.userId, session.user.id))
    .get();
  if (existingProfile) {
    return { ok: false, error: "You already have a profile." };
  }

  // Pseudonym must be unique across slimmers.
  const taken = db
    .select({ id: slimmers.id })
    .from(slimmers)
    .where(eq(slimmers.pseudonym, pseudonym))
    .get();
  if (taken) {
    return { ok: false, error: "That pseudonym is taken. Please pick another." };
  }

  let newId: string;
  try {
    const inserted = db
      .insert(slimmers)
      .values({ userId: session.user.id, pseudonym, emoji })
      .returning({ id: slimmers.id })
      .get();
    newId = inserted.id;
  } catch {
    // Unique constraints can still race; surface a safe, generic message.
    return { ok: false, error: "Could not save that pseudonym. Please pick another." };
  }

  // Activity: joined.
  db.insert(activities).values({ slimmerId: newId, type: "joined" }).run();

  revalidatePath("/home");
  return { ok: true, data: { pseudonym } };
}

// Sets/clears the caller's private target weight + unit.
export async function updateTargetWeight(
  input: TargetInput,
): Promise<ActionResult> {
  const session = await requireSession();
  if (!session) return { ok: false, error: "Please sign in first." };

  const parsed = targetSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid details." };
  }

  db.update(slimmers)
    .set({ targetWeight: parsed.data.targetWeight, unit: parsed.data.unit })
    .where(eq(slimmers.userId, session.user.id))
    .run();

  revalidatePath("/settings");
  revalidatePath("/home");
  return { ok: true, data: undefined };
}
