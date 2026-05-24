import { activityMessage } from "@/lib/activity";
import type { ActivityEntry } from "@/lib/directoryQueries";
import { CommentForm } from "@/components/CommentForm";

export function ActivityFeed({
  emoji,
  pseudonym,
  activities,
  canComment,
}: {
  emoji: string;
  pseudonym: string;
  activities: ActivityEntry[];
  canComment: boolean;
}) {
  if (activities.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">No activity yet.</p>
    );
  }

  return (
    <ul className="flex w-full flex-col gap-3">
      {activities.map((a) => (
        <li
          key={a.id}
          className="rounded-lg border border-zinc-200 p-3 text-sm dark:border-zinc-800"
        >
          <div className="flex items-center gap-2">
            <span className="text-lg" aria-hidden>
              {emoji}
            </span>
            <span>
              <span className="font-medium">{pseudonym}</span>{" "}
              {activityMessage(a.type)}
            </span>
          </div>

          {a.comments.length > 0 && (
            <ul className="mt-2 flex flex-col gap-1 border-l border-zinc-200 pl-3 dark:border-zinc-700">
              {a.comments.map((c) => (
                <li key={c.id} className="text-zinc-700 dark:text-zinc-300">
                  <span aria-hidden>{c.authorAvatar}</span>{" "}
                  <span className="font-medium">{c.authorName}</span> {c.body}
                </li>
              ))}
            </ul>
          )}

          {canComment && <CommentForm activityId={a.id} />}
        </li>
      ))}
    </ul>
  );
}
