"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { messageSchema } from "@/lib/validation/message";
import { sendMessage } from "@/actions/messages";

export function StartConversation({
  recipientSlimmerId,
}: {
  recipientSlimmerId: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full border border-zinc-300 px-4 py-1 text-sm dark:border-zinc-700"
      >
        Send a private message
      </button>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = messageSchema.safeParse({ body });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Write a message first.");
      return;
    }

    setPending(true);
    const result = await sendMessage(recipientSlimmerId, parsed.data.body);
    setPending(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push(`/conversations/${result.data.conversationId}`);
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-2">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Write a private message…"
        rows={3}
        className="rounded border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
      />
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-foreground px-4 py-1 text-sm text-background disabled:opacity-60"
        >
          {pending ? "Sending…" : "Send"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-full border border-zinc-300 px-4 py-1 text-sm dark:border-zinc-700"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
