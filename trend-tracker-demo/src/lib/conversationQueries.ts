import { asc, desc, eq, or } from "drizzle-orm";
import { db } from "@/db";
import { conversations, messages, slimmers } from "@/db/schema";

export type ConversationSummary = {
  id: string;
  otherName: string;
  otherAvatar: string;
  lastMessageAt: Date | null;
};

// Resolve the signed-in user's own slimmer id (or null if no profile yet).
export function getSlimmerIdForUser(userId: string): string | null {
  const row = db
    .select({ id: slimmers.id })
    .from(slimmers)
    .where(eq(slimmers.userId, userId))
    .get();
  return row?.id ?? null;
}

// The viewer's conversations, most-recently-active first.
export function getConversationsForSlimmer(
  slimmerId: string,
): ConversationSummary[] {
  const rows = db
    .select({
      id: conversations.id,
      a: conversations.participantAId,
      b: conversations.participantBId,
    })
    .from(conversations)
    .where(
      or(
        eq(conversations.participantAId, slimmerId),
        eq(conversations.participantBId, slimmerId),
      ),
    )
    .all();

  const summaries = rows.map((c) => {
    const otherId = c.a === slimmerId ? c.b : c.a;
    const other = db
      .select({ name: slimmers.pseudonym, avatar: slimmers.emoji })
      .from(slimmers)
      .where(eq(slimmers.id, otherId))
      .get();
    const last = db
      .select({ createdAt: messages.createdAt })
      .from(messages)
      .where(eq(messages.conversationId, c.id))
      .orderBy(desc(messages.createdAt))
      .limit(1)
      .get();
    return {
      id: c.id,
      otherName: other?.name ?? "Unknown",
      otherAvatar: other?.avatar ?? "❓",
      lastMessageAt: last?.createdAt ?? null,
    };
  });

  summaries.sort(
    (x, y) => (y.lastMessageAt?.getTime() ?? 0) - (x.lastMessageAt?.getTime() ?? 0),
  );
  return summaries;
}

export type ThreadMessage = {
  id: string;
  senderName: string;
  senderAvatar: string;
  body: string;
  mine: boolean;
  createdAt: Date;
};
export type ConversationThread = {
  id: string;
  otherSlimmerId: string;
  otherName: string;
  otherAvatar: string;
  messages: ThreadMessage[];
};

// Full thread for a conversation the viewer participates in — else null (scoping).
export function getConversationThread(
  conversationId: string,
  viewerSlimmerId: string,
): ConversationThread | null {
  const c = db
    .select({
      id: conversations.id,
      a: conversations.participantAId,
      b: conversations.participantBId,
    })
    .from(conversations)
    .where(eq(conversations.id, conversationId))
    .get();
  if (!c) return null;
  if (c.a !== viewerSlimmerId && c.b !== viewerSlimmerId) return null;

  const otherId = c.a === viewerSlimmerId ? c.b : c.a;
  const other = db
    .select({ name: slimmers.pseudonym, avatar: slimmers.emoji })
    .from(slimmers)
    .where(eq(slimmers.id, otherId))
    .get();

  const rows = db
    .select({
      id: messages.id,
      senderId: messages.senderId,
      senderName: slimmers.pseudonym,
      senderAvatar: slimmers.emoji,
      body: messages.body,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .innerJoin(slimmers, eq(messages.senderId, slimmers.id))
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt))
    .all();

  return {
    id: c.id,
    otherSlimmerId: otherId,
    otherName: other?.name ?? "Unknown",
    otherAvatar: other?.avatar ?? "❓",
    messages: rows.map((m) => ({
      id: m.id,
      senderName: m.senderName,
      senderAvatar: m.senderAvatar,
      body: m.body,
      mine: m.senderId === viewerSlimmerId,
      createdAt: m.createdAt,
    })),
  };
}
