import Link from "next/link";
import type { PublicSlimmer } from "@/lib/publicProjection";

function excessLabel(excess: number | null): string | null {
  if (excess === null) return null;
  if (excess === 0) return "at target";
  return excess < 0 ? `${Math.abs(excess)} below target` : `${excess} above target`;
}

export function SlimmerCard({
  slimmerId,
  slimmer,
}: {
  slimmerId: string;
  slimmer: PublicSlimmer;
}) {
  const excess = excessLabel(slimmer.excess);
  return (
    <Link
      href={`/slimmers/${slimmerId}`}
      className="flex items-center gap-3 rounded-lg border border-zinc-200 p-3 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
    >
      <span className="text-2xl" aria-hidden>
        {slimmer.avatar}
      </span>
      <span className="flex-1">
        <span className="font-medium">{slimmer.name}</span>
        {excess && (
          <span className="block text-xs text-zinc-500">{excess}</span>
        )}
      </span>
      <span className="flex items-center gap-1">
        {slimmer.new && (
          <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900 dark:text-blue-200">
            new
          </span>
        )}
        {slimmer.lost && (
          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            lost
          </span>
        )}
      </span>
    </Link>
  );
}
