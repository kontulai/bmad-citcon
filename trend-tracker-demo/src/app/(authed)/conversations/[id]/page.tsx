import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import {
  getSlimmerIdForUser,
  getConversationThread,
} from "@/lib/conversationQueries";
import { ConversationView } from "@/components/ConversationView";

export default async function ThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const myId = session ? getSlimmerIdForUser(session.user.id) : null;
  if (!myId) notFound();

  // Returns null if the viewer is not a participant — enforces scoping server-side.
  const thread = getConversationThread(id, myId);
  if (!thread) notFound();

  return (
    <main className="mx-auto flex max-w-md flex-col p-6">
      <ConversationView thread={thread} />
    </main>
  );
}
