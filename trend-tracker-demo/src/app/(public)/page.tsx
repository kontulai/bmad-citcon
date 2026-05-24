import Link from "next/link";

// Public landing — entry points into the app. No auth required.
export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-8 text-center">
      <div className="flex flex-col items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">
          Trend Tracker Demo
        </h1>
        <p className="max-w-md text-zinc-600 dark:text-zinc-400">
          Because no one wants their friends to know their weight. Track your
          weight anonymously, see your real trend, and cheer on strangers.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/register"
          className="rounded-full bg-foreground px-6 py-3 text-background"
        >
          Create an account
        </Link>
        <Link
          href="/login"
          className="rounded-full border border-zinc-300 px-6 py-3 dark:border-zinc-700"
        >
          Sign in
        </Link>
        <Link
          href="/slimmers"
          className="rounded-full border border-zinc-300 px-6 py-3 dark:border-zinc-700"
        >
          Browse slimmers
        </Link>
      </div>
    </main>
  );
}
