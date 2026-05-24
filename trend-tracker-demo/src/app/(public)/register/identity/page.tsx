"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { profileSchema } from "@/lib/validation/profile";
import { createProfile } from "@/actions/profile";

export default function IdentityPage() {
  const router = useRouter();
  const [pseudonym, setPseudonym] = useState("");
  const [emoji, setEmoji] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = profileSchema.safeParse({ pseudonym, emoji });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your details.");
      return;
    }

    setPending(true);
    const result = await createProfile(parsed.data);
    setPending(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push("/home");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pick your identity</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Strangers will only ever see this — never your real name.
        </p>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1 text-sm">
          Pseudonym
          <input
            value={pseudonym}
            onChange={(e) => setPseudonym(e.target.value)}
            placeholder="QuietFox"
            className="rounded border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
          />
          <span className="text-xs text-zinc-500">Letters and numbers only.</span>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Emoji avatar
          <input
            value={emoji}
            onChange={(e) => setEmoji(e.target.value)}
            placeholder="🦊"
            className="w-20 rounded border border-zinc-300 px-3 py-2 text-2xl dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>

        {(pseudonym || emoji) && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Preview: <span className="text-lg">{emoji || "🙂"}</span> {pseudonym || "…"}
          </p>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-foreground px-5 py-2 text-background disabled:opacity-60"
        >
          {pending ? "Saving…" : "Continue"}
        </button>
      </form>
    </main>
  );
}
