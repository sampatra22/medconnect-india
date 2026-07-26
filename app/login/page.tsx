"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { homeFor } from "@/lib/roles";
import { PAGE_BG, SURFACE, BTN_PRIMARY } from "@/components/ui/kit";
import { AuthBackLink, AuthPublicFooter } from "@/components/auth/auth-chrome";

export default function LoginPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Already signed in? Asking someone to log in again is a dead end — send
  // them where they were going.
  useEffect(() => {
    if (status === "authenticated") {
      const role = String((session?.user as { role?: string } | undefined)?.role || "");
      router.replace(homeFor(role));
    }
  }, [status, session, router]);

  async function handleLogin(e?: React.FormEvent) {
    e?.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", { email, password, redirect: false });

    if (!res || res.error) {
      setLoading(false);
      setError("Invalid email or password");
      return;
    }

    // The sign-in response has just set the session cookie, but the client
    // SessionProvider that every dashboard's useSession() reads has NOT yet
    // refetched it. A client-side router.push would land on a dashboard that
    // still sees "unauthenticated" and bounces straight back here — which is
    // exactly the "have to click twice" bug.
    //
    // Read the fresh session server-side (the cookie is present now), then do
    // a FULL navigation: the destination loads with a fresh provider that
    // sees the cookie from the first byte. One click, every role.
    const session = await fetch("/api/auth/session", { cache: "no-store" })
      .then((r) => r.json())
      .catch(() => null);
    const role = String(session?.user?.role || "").toLowerCase();
    // Landing pages come from the central role config (one source of truth).
    window.location.assign(homeFor(role));
  }

  return (
    <div className={`${PAGE_BG} flex flex-col items-center justify-center px-4 py-10`}>
      {/* The way out. This page had none — the only exit was the browser's
          back button, which is not an exit a first-time visitor finds. The
          brand is the link people already expect to be one. */}
      <AuthBackLink />

      <form onSubmit={handleLogin} className={`${SURFACE} w-full max-w-md p-8`}>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Welcome back
        </h1>
        <p className="mb-6 mt-1 text-sm text-slate-500 dark:text-slate-400">
          Sign in to update doctor status for your beat.
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-3 mb-4 text-sm">
            {error}
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@medconnect.com"
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button type="submit" disabled={loading} className={`${BTN_PRIMARY} w-full`}>
          {loading ? "Signing in…" : "Sign in"}
        </button>

        <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
          New MR?{" "}
          <Link href="/signup" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
            Create an account
          </Link>
        </p>
      </form>

      {/* Most people who land here by accident want a doctor, not an account.
          Sending them to the directory is a better outcome than a bounce. */}
      <AuthPublicFooter />
    </div>
  );
}
