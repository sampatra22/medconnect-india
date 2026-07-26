"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { homeFor, ROLE_CONFIG } from "@/lib/roles";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  PAGE_BG,
  SURFACE,
  BTN_GHOST,
  Eyebrow,
  PageHeader,
} from "@/components/ui/kit";

// The landing pad for roles that don't have a dashboard of their own yet
// (chemist, stockist, company, clinic staff). It used to celebrate the login —
// a green tick and "Login Successful!" — which tells someone what they already
// know and gives them nothing to do. A role without its own tools should still
// leave here holding the two things this platform is for: who is sitting today,
// and their own account.
export default function Dashboard() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const user = session?.user as
    | { name?: string | null; email?: string | null; role?: string }
    | undefined;

  // Roles with a dashboard of their own get sent there; everyone else sees the
  // generic card below. Destinations come from the central role config so this
  // can't drift when a role's home moves (it already did once, for admin).
  const ownHome = user?.role ? homeFor(user.role) : "";
  const hasOwnHome = !!ownHome && ownHome !== "/dashboard";

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    else if (hasOwnHome) router.replace(ownHome);
  }, [status, hasOwnHome, ownHome, router]);

  if (status !== "authenticated" || !user || hasOwnHome) return null;

  const roleLabel = user.role ? ROLE_CONFIG[user.role]?.label ?? user.role : "";
  const firstName = (user.name ?? "").trim().split(" ")[0] || "there";

  return (
    <div className={`${PAGE_BG} flex flex-col`}>
      <SiteHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
        <PageHeader
          eyebrow={roleLabel ? `Signed in · ${roleLabel}` : "Signed in"}
          title={`Welcome back, ${firstName}`}
          purpose="Your role doesn't have its own workspace yet. Everything below is live today."
          actions={
            <button onClick={() => signOut({ callbackUrl: "/login" })} className={BTN_GHOST}>
              Log out
            </button>
          }
        />

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {/* The primary action, and the reason anyone is here. */}
          <Link
            href="/doctors"
            className="mc-card-hover group relative overflow-hidden rounded-2xl bg-blue-600 p-5 text-white shadow-md transition hover:shadow-xl sm:col-span-2"
          >
            <div
              className="pointer-events-none absolute inset-0 mc-dots text-white/20"
              aria-hidden
            />
            <div className="relative">
              <Eyebrow tone="slate" className="text-blue-100">
                Doctor directory
              </Eyebrow>
              <p className="mt-2 text-xl font-bold tracking-tight">
                Check who&apos;s sitting today
              </p>
              <p className="mt-1 max-w-md text-sm text-blue-100">
                Live status, chamber address, OPD hours and the desk number that
                answers.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-bold text-blue-700 transition group-hover:gap-2.5">
                Open the directory →
              </span>
            </div>
          </Link>

          <Link href="/status-board" className={`mc-card-hover ${SURFACE} block p-5 hover:border-blue-400`}>
            <p className="font-bold text-slate-900 dark:text-white">Today&apos;s status board</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Everyone confirmed today, on one page — shareable to WhatsApp in a tap.
            </p>
          </Link>

          <Link href="/account" className={`mc-card-hover ${SURFACE} block p-5 hover:border-blue-400`}>
            <p className="font-bold text-slate-900 dark:text-white">Account settings</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Change your password. Signed in as {user.email}.
            </p>
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
