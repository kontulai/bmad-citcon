import { notFound } from "next/navigation";
import { getPublicSlimmer, getActivityFeed } from "@/lib/directoryQueries";
import { requireSession } from "@/lib/auth";
import { ChartRangeToggle } from "@/components/ChartRangeToggle";
import { ActivityFeed } from "@/components/ActivityFeed";
import { StartConversation } from "@/components/StartConversation";
import { PublicHeader } from "@/components/PublicHeader";
import { db } from "@/db";
import { slimmers as slimmersTable } from "@/db/schema";
import { eq } from "drizzle-orm";

function excessLabel(excess: number | null): string | null {
  if (excess === null) return null;
  if (excess === 0) return "At target";
  return excess < 0 ? `${Math.abs(excess)} below target` : `${excess} above target`;
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const slimmer = getPublicSlimmer(id);
  if (!slimmer) notFound();

  const excess = excessLabel(slimmer.excess);
  const activities = getActivityFeed(id);
  const session = await requireSession();

  // The viewer's own slimmer id (to hide "message yourself" on their own profile).
  const viewerSlimmer = session
    ? db
        .select({ id: slimmersTable.id })
        .from(slimmersTable)
        .where(eq(slimmersTable.userId, session.user.id))
        .get()
    : undefined;
  const canMessage = !!viewerSlimmer && viewerSlimmer.id !== id;

  return (
    <>
      <PublicHeader />
      <main className="mx-auto flex max-w-md flex-col items-center gap-6 p-6">
      <h1 className="text-2xl font-semibold tracking-tight">
        {slimmer.avatar} {slimmer.name}
      </h1>
      {excess && (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{excess}</p>
      )}
      {canMessage && <StartConversation recipientSlimmerId={id} />}
      <div className="w-full">
        <ChartRangeToggle slimmerId={id} />
      </div>
      <section className="w-full">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Activity
        </h2>
        <ActivityFeed
          emoji={slimmer.avatar}
          pseudonym={slimmer.name}
          activities={activities}
          canComment={!!viewerSlimmer}
        />
      </section>
      </main>
    </>
  );
}
