"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { weighInSchema } from "@/lib/validation/weighIn";
import { logWeighIn } from "@/actions/weighIn";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"];

export function WeighInKeypad({
  todaysValue,
  unit,
}: {
  todaysValue: number | null;
  unit: "kg" | "lb";
}) {
  const router = useRouter();
  const alreadyToday = todaysValue !== null;
  const [entry, setEntry] = useState(alreadyToday ? String(todaysValue) : "");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function press(key: string) {
    setError(null);
    if (key === "⌫") {
      setEntry((e) => e.slice(0, -1));
      return;
    }
    if (key === "." && entry.includes(".")) return;
    setEntry((e) => (e + key).slice(0, 6));
  }

  async function submit() {
    setError(null);
    const value = Number(entry);
    const parsed = weighInSchema.safeParse({ value });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid weight.");
      return;
    }
    setPending(true);
    const result = await logWeighIn(parsed.data);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <div className="text-center">
        <div className="text-4xl font-semibold tabular-nums">
          {entry || "0"}
          <span className="ml-1 text-lg text-zinc-500">{unit}</span>
        </div>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {alreadyToday
            ? "You already entered your weight today but you can change it if you like."
            : "Enter your weight using the keypad."}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {KEYS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => press(k)}
            className="rounded-lg border border-zinc-200 py-4 text-xl tabular-nums hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            {k}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="text-center text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={pending || entry === ""}
        className="rounded-full bg-foreground px-5 py-3 text-background disabled:opacity-60"
      >
        {pending ? "Saving…" : alreadyToday ? "Update today's weight" : "Log weigh-in"}
      </button>
    </div>
  );
}
