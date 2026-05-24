import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { SignOutButton } from "@/components/SignOutButton";

// Top bar for public pages (directory, profiles). Auth-aware: signed-in viewers get
// a way back to Home + sign out; logged-out viewers get sign-in / create-account.
export async function PublicHeader() {
  const session = await requireSession();

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
      <Link href="/" className="font-semibold tracking-tight">
        🦊 Trend Tracker Demo
      </Link>
      <nav className="flex flex-wrap items-center gap-4 text-sm">
        <Link
          href="/slimmers"
          className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          Slimmers
        </Link>
        {session ? (
          <>
            <Link
              href="/home"
              className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Home
            </Link>
            <SignOutButton />
          </>
        ) : (
          <>
            <Link
              href="/login"
              className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-foreground px-3 py-1 text-background"
            >
              Create account
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
