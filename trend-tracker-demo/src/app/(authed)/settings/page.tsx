import { eq } from "drizzle-orm";
import { db } from "@/db";
import { slimmers } from "@/db/schema";
import { requireSession } from "@/lib/auth";
import { SettingsForm } from "./SettingsForm";

// Server component: loads the caller's current target/unit for the form.
export default async function SettingsPage() {
  const session = await requireSession();
  const profile = session
    ? db
        .select({ targetWeight: slimmers.targetWeight, unit: slimmers.unit })
        .from(slimmers)
        .where(eq(slimmers.userId, session.user.id))
        .get()
    : undefined;

  return (
    <main className="mx-auto flex max-w-sm flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      <SettingsForm
        initialTarget={profile?.targetWeight ?? null}
        initialUnit={profile?.unit ?? "kg"}
      />
    </main>
  );
}
