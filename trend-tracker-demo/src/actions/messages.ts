"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { slimmers, conversations, messages } from "@/db/schema";
import { requireSession } from "@/lib/auth";
import { orderPair } from "@/lib/conversation";
import { messageSchema } from "@/lib/validation/message";
import type { ActionResult } from "@/types/action";

// Sends a message to another Slimmer, creating the conversation on first contact.
export async function sendMessage(
  recipientSlimmerId: string,
  body: string,
): Promise<ActionResult<{ conversationId: string }>> {
  const session = await requireSession();
  if (!session) return { ok: false, error: "Please sign in to send messages." };

  const parsed = messageSchema.safeParse({ body });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid message." };
  }

  const author = db
    .select({ id: slimmers.id })
    .from(slimmers)
    .where(eq(slimmers.userId, session.user.id))
    .get();
  if (!author) return { ok: false, error: "Finish setting up your profile first." };

  if (author.id === recipientSlimmerId) {
    return { ok: false, error: "You can't message yourself." };
  }

  const recipient = db
    .select({ id: slimmers.id })
    .from(slimmers)
    .where(eq(slimmers.id, recipientSlimmerId))
    .get();
  if (!recipient) return { ok: false, error: "That slimmer no longer exists." };

  const [a, b] = orderPair(author.id, recipientSlimmerId);

  let conversation = db
    .select({ id: conversations.id })
    .from(conversations)
    .where(
      and(
        eq(conversations.participantAId, a),
        eq(conversations.participantBId, b),
      ),
    )
    .get();

  if (!conversation) {
    try {
      conversation = db
        .insert(conversations)
        .values({ participantAId: a, participantBId: b })
        .returning({ id: conversations.id })
        .get();
    } catch {
      // Lost a find-or-create race against the unique pair index — the row now
      // exists, so re-select it instead of surfacing a constraint error.
      conversation = db
        .select({ id: conversations.id })
        .from(conversations)
        .where(
          and(
            eq(conversations.participantAId, a),
            eq(conversations.participantBId, b),
          ),
        )
        .get();
    }
  }
  if (!conversation) {
    return { ok: false, error: "Could not start the conversation. Please try again." };
  }

  db.insert(messages)
    .values({
      conversationId: conversation.id,
      senderId: author.id,
      body: parsed.data.body,
    })
    .run();

  revalidatePath(`/conversations/${conversation.id}`);
  revalidatePath("/conversations");
  return { ok: true, data: { conversationId: conversation.id } };
}
