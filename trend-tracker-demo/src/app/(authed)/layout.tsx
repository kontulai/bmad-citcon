import Link from "next/link";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { SignOutButton } from "@/components/SignOutButton";

const NAV = [
  { href: "/home", label: "Home" },
  { href: "/slimmers", label: "Slimmers" },
  { href: "/conversations", label: "Messages" },
  { href: "/dr-cynthia", label: "Dr Cynthia" },
  { href: "/settings", label: "Settings" },
];

// Server guard for every authenticated route. No session → redirect to /login.
export default async function AuthedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();
  if (!session) redirect("/login");

  return (
    <div className="min-h-screen">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <nav className="flex flex-wrap gap-4 text-sm">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <SignOutButton />
      </header>
      {children}
    </div>
  );
}
