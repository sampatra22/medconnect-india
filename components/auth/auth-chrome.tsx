import Link from "next/link";
import { Stethoscope, ArrowLeft } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// Navigation for the standalone pages that don't carry SiteHeader — login,
// signup, account.
//
// The bug this fixes: those pages had NO way back. Once you were on /login the
// only exit was the browser's back button, which is a thing experienced users
// reach for and first-time visitors do not. A page with no exit reads as a
// wall, and a wall on the first screen is a bounce.
//
// They deliberately don't use SiteHeader: that header offers "Log in / Sign Up",
// which on the login page is a loop. What these pages need is the way OUT, not
// the way in — so this is a smaller, purpose-built pair.
// ─────────────────────────────────────────────────────────────────────────────

/** The brand, as the way home. People already expect a logo to be a link. */
export function AuthBackLink({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`group mb-6 inline-flex items-center gap-2 text-slate-500 transition hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-300 ${className}`}
    >
      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
      <Stethoscope className="h-5 w-5 text-blue-600 dark:text-blue-400" />
      <span className="font-bold text-slate-900 dark:text-white">
        MedConnect <span className="text-emerald-600 dark:text-emerald-400">India</span>
      </span>
    </Link>
  );
}

/**
 * The second exit. Most people who reach a login form by accident wanted a
 * doctor, not an account — offering the directory turns a dead end into the
 * thing they came for, and it needs no login at all.
 */
export function AuthPublicFooter({ className = "" }: { className?: string }) {
  return (
    <p className={`mt-6 text-center text-sm text-slate-500 dark:text-slate-400 ${className}`}>
      Just looking for a doctor?{" "}
      <Link
        href="/doctors"
        className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
      >
        Browse the directory
      </Link>{" "}
      — no account needed.
    </p>
  );
}
