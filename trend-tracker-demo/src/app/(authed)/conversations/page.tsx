import Link from "next/link";
import { requireSession } from "@/lib/auth";
import {
  getSlimmerIdForUser,
  getConversationsForSlimmer,
} from "@/lib/conversationQueries";

export default async function ConversationsPage() {
  const session = await requireSession();
  const myId = session ? getSlimmerIdForUser(session.user.id) : null;

  if (!myId) {
    return (
      <main className="mx-auto flex max-w-md flex-col gap-3 p-6">
        <h1 className="text-2xl font-semibold tracking-tight">Conversations</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Finish setting up your profile to start messaging.
        </p>
      </main>
    );
  }

  const conversations = getConversationsForSlimmer(myId);

  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Conversations</h1>
      {conversations.length === 0 ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          No conversations yet. Open a slimmer&apos;s profile to start one.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {conversations.map((c) => (
            <li key={c.id}>
              <Link
                href={`/conversations/${c.id}`}
                className="flex items-center gap-3 rounded-lg border border-zinc-200 p-3 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
              >
                <span className="text-2xl" aria-hidden>
                  {c.otherAvatar}
                </span>
                <span className="font-medium">{c.otherName}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
