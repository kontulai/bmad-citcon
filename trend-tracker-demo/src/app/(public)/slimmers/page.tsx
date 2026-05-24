import { getPublicDirectory } from "@/lib/directoryQueries";
import { SlimmerCard } from "@/components/SlimmerCard";
import { PublicHeader } from "@/components/PublicHeader";

// Public roster — viewable without an account. Ordered by most recent weigh-in.
export default function DirectoryPage() {
  const slimmers = getPublicDirectory();

  return (
    <>
      <PublicHeader />
      <main className="mx-auto flex max-w-md flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Slimmers</h1>
      {slimmers.length === 0 ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          No slimmers yet. Be the first to join.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {slimmers.map(({ id, ...slimmer }) => (
            <li key={id}>
              <SlimmerCard slimmerId={id} slimmer={slimmer} />
            </li>
          ))}
        </ul>
      )}
      </main>
    </>
  );
}
