"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { homeFor } from "@/lib/roles";
import { PAGE_BG, SURFACE, BTN_PRIMARY } from "@/components/ui/kit";
import { AuthBackLink, AuthPublicFooter } from "@/components/auth/auth-chrome";

export default function SignupPage() {
  const router = useRouter();
  const { data: session, status } = useSession();

  // Offering "create an account" to someone who is signed in is the same dead
  // end as the login page had.
  useEffect(() => {
    if (status === "authenticated") {
      const role = String((session?.user as { role?: string } | undefined)?.role || "");
      router.replace(homeFor(role));
    }
  }, [status, session, router]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [company, setCompany] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    const res = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, company }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Signup failed.");
      return;
    }

    router.push("/login?signup=success");
  }

  return (
    <div className={`${PAGE_BG} flex flex-col items-center justify-center px-4 py-10`}>
      <AuthBackLink />

      <div className={`${SURFACE} w-full max-w-md p-8`}>
        <h1 className="text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          MR sign up
        </h1>
        <p className="mb-6 mt-1 text-center text-sm text-slate-500 dark:text-slate-400">
          Create your Medical Representative account
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div>
            <input
              type="text"
              placeholder="Company (e.g. Sun Pharma)"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Shown publicly when you confirm a doctor&apos;s status, so your
              updates carry your name and company. Your phone number stays private.
            </p>
          </div>
          <input
            type="password"
            placeholder="Password (min 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {error && (
            <p className="text-sm text-red-600 text-center">{error}</p>
          )}

          <button type="submit" disabled={loading} className={`${BTN_PRIMARY} w-full`}>
            {loading ? "Creating account…" : "Sign up"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
            Log in
          </Link>
        </p>
      </div>

      <AuthPublicFooter />
    </div>
  );
}