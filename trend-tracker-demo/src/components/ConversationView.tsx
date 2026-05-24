"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { messageSchema } from "@/lib/validation/message";
import { sendMessage } from "@/actions/messages";
import type { ConversationThread } from "@/lib/conversationQueries";

export function ConversationView({ thread }: { thread: ConversationThread }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // Light polling — no realtime infra at this scale.
  useEffect(() => {
    const t = setInterval(() => router.refresh(), 10_000);
    return () => clearInterval(t);
  }, [router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = messageSchema.safeParse({ body });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Write a message first.");
      return;
    }
    setPending(true);
    const result = await sendMessage(thread.otherSlimmerId, parsed.data.body);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setBody("");
    router.refresh();
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <h1 className="text-xl font-semibold tracking-tight">
        {thread.otherAvatar} {thread.otherName}
      </h1>

      <ul className="flex flex-col gap-2">
        {thread.messages.map((m) => (
          <li
            key={m.id}
            className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
              m.mine
                ? "self-end bg-foreground text-background"
                : "self-start border border-zinc-200 dark:border-zinc-800"
            }`}
          >
            {!m.mine && (
              <span className="mr-1" aria-hidden>
                {m.senderAvatar}
              </span>
            )}
            {m.body}
          </li>
        ))}
        {thread.messages.length === 0 && (
          <li className="text-sm text-zinc-500">No messages yet.</li>
        )}
      </ul>

      <form onSubmit={onSubmit} className="flex flex-col gap-1">
        <div className="flex gap-2">
          <input
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a message…"
            className="flex-1 rounded border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
          <button
            type="submit"
            disabled={pending}
            className="rounded-full bg-foreground px-4 py-2 text-sm text-background disabled:opacity-60"
          >
            {pending ? "…" : "Send"}
          </button>
        </div>
        {error && (
          <p role="alert" className="text-xs text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
