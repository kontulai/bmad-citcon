import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { slimmers, weighIns } from "@/db/schema";
import { requireSession } from "@/lib/auth";
import { todayUtcISO } from "@/lib/date";
import { computeTrend, dailyDeficit, excessVsTarget } from "@/lib/trend";
import { WeighInKeypad } from "@/components/WeighInKeypad";
import { ChartRangeToggle } from "@/components/ChartRangeToggle";
import { TrendReadout } from "@/components/TrendReadout";

export default async function HomePage() {
  const session = await requireSession();
  const slimmer = session
    ? db
        .select({
          id: slimmers.id,
          pseudonym: slimmers.pseudonym,
          emoji: slimmers.emoji,
          unit: slimmers.unit,
          targetWeight: slimmers.targetWeight,
        })
        .from(slimmers)
        .where(eq(slimmers.userId, session.user.id))
        .get()
    : undefined;

  // No profile yet → send them to finish onboarding.
  if (!slimmer) {
    return (
      <main className="mx-auto flex max-w-sm flex-col items-center gap-4 p-8 text-center">
        <p className="text-zinc-600 dark:text-zinc-400">
          Finish setting up your identity to start tracking.
        </p>
        <Link
          href="/register/identity"
          className="rounded-full bg-foreground px-5 py-2 text-background"
        >
          Pick your pseudonym
        </Link>
      </main>
    );
  }

  const rows = db
    .select({ day: weighIns.day, value: weighIns.value })
    .from(weighIns)
    .where(eq(weighIns.slimmerId, slimmer.id))
    .all();

  const trend = computeTrend(rows);
  const deficit = dailyDeficit(trend);
  const excess = excessVsTarget(trend, slimmer.targetWeight);
  const today = rows.find((r) => r.day === todayUtcISO());

  return (
    <main className="mx-auto flex max-w-sm flex-col items-center gap-6 p-6">
      <h1 className="text-xl font-semibold tracking-tight">
        {slimmer.emoji} {slimmer.pseudonym}
      </h1>
      <div className="w-full">
        <ChartRangeToggle slimmerId={slimmer.id} />
      </div>
      <TrendReadout deficit={deficit} excess={excess} unit={slimmer.unit} />
      <WeighInKeypad todaysValue={today?.value ?? null} unit={slimmer.unit} />
    </main>
  );
}
