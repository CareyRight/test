import "../styles/globals.css";
import { ReactNode } from "react";
import { Providers } from "@/components/providers";
import { auth } from "@/lib/auth";
import Link from "next/link";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  return (
    <html lang="en">
      <body className="min-h-screen">
        <Providers>
          <header className="border-b bg-white shadow-sm">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
              <Link href="/dashboard" className="font-bold text-primary">
                HabitGroup
              </Link>
              <nav className="flex items-center gap-4 text-sm font-medium">
                {session ? (
                  <>
                    <Link href="/dashboard">Dashboard</Link>
                    <Link href="/goals">Goals</Link>
                    <Link href="/reports">Reports</Link>
                    <Link href="/notifications">Notifications</Link>
                    {(session.user as any)?.role === "ADMIN" && <Link href="/admin">Admin</Link>}
                    <Link href="/api/auth/signout">Logout</Link>
                  </>
                ) : (
                  <Link href="/login">Login</Link>
                )}
              </nav>
            </div>
          </header>
          <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
