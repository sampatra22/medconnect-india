import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MrDoorCta } from "@/components/mr-door-cta";
import { orgAndSiteJsonLd, faqJsonLd, FAQ } from "@/lib/structured-data";
import { Search, MapPin, Clock, BadgeCheck, ArrowRight, Users } from "lucide-react";

// Simplified homepage: one job for the public (find a doctor, see live
// status) and one clear door for MRs (log in → dashboard). No fake stats,
// no placeholder sections, no links to pages that don't exist yet.
export default function Home() {
  return (
    <main className="min-h-screen bg-white dark:bg-slate-950 flex flex-col">
      {/* SEO: who we are + the search action. AEO/GEO: the FAQ graph below. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgAndSiteJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <SiteHeader />

      {/* Hero: one headline, one search box */}
      <section className="bg-gradient-to-b from-blue-50 to-white dark:from-slate-900 dark:to-slate-950">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
          <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight text-balance">
            Is the doctor available <span className="text-blue-600">right now?</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Live doctor availability, today&apos;s hours, and chamber details —
            updated from the field, free to check.
          </p>

          {/* Plain GET form: works without JavaScript, lands on /doctors?q=… */}
          <form
            action="/doctors"
            method="GET"
            className="mt-8 max-w-xl mx-auto flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-md p-2"
          >
            <Search className="h-5 w-5 text-slate-400 ml-2 shrink-0" />
            <input
              type="text"
              name="q"
              placeholder="Search doctor by name…"
              className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
            />
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700 rounded-xl shrink-0">
              Search
            </Button>
          </form>

          {/* Secondary CTA — a real button, not a text link. Anyone who
              doesn't know the doctor's name needs this door to /doctors. */}
          <div className="mt-6 flex flex-col items-center">
            <div className="flex items-center gap-3 w-full max-w-xs text-xs uppercase tracking-wider text-slate-400">
              <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              or
              <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>
            <Link
              href="/doctors"
              className="group mt-4 inline-flex items-center gap-2 rounded-full border-2 border-blue-200 dark:border-blue-900 bg-white dark:bg-slate-900 px-6 py-3 text-sm sm:text-base font-semibold text-blue-700 dark:text-blue-300 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-600 hover:bg-blue-50 hover:shadow-lg dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <Users className="h-4 w-4 shrink-0" />
              Browse all doctors
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
            </Link>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Free to check · No login needed
            </p>
          </div>
        </div>
      </section>

      {/* How it works — 3 steps, same story for patients and MRs */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-14 w-full">
        <div className="grid sm:grid-cols-3 gap-6 text-center">
          {[
            {
              icon: <Search className="h-6 w-6" />,
              title: "Search a doctor",
              text: "By name — city and specialty filters are on the directory.",
            },
            {
              icon: <Clock className="h-6 w-6" />,
              title: "Check live status",
              text: "Available, busy or OPD closed — with today's hours and who updated it.",
            },
            {
              icon: <MapPin className="h-6 w-6" />,
              title: "Visit at the right time",
              text: "Chamber address and timings on every card. No wasted trips.",
            },
          ].map((s, i) => (
            <div key={s.title} className="flex flex-col items-center">
              <div className="h-12 w-12 rounded-2xl bg-blue-50 dark:bg-slate-900 text-blue-600 grid place-items-center">
                {s.icon}
              </div>
              <p className="mt-3 font-semibold text-slate-900 dark:text-white">
                {i + 1}. {s.title}
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                {s.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* MR door */}
      <section className="bg-slate-50 dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left">
            <p className="font-bold text-slate-900 dark:text-white text-lg flex items-center gap-2 justify-center sm:justify-start">
              <BadgeCheck className="h-5 w-5 text-emerald-600" />
              Medical Representative?
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 max-w-md">
              Plan your day&apos;s visits, update doctor status for your beat,
              and track your monthly calls — free.
            </p>
          </div>
          <MrDoorCta />
        </div>
      </section>

      {/* Visible FAQ — genuinely useful to patients, and the content answer
          engines quote. Kept in sync with the FAQ schema (one source array). */}
      <section className="bg-white dark:bg-slate-950">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white text-center">
            Common questions
          </h2>
          <div className="mt-8 space-y-6">
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="font-semibold text-slate-900 dark:text-white">{f.q}</h3>
                <p className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA — the last thing on the page is the one action we want:
          open the directory. Mirrors the hero, primary weight this time. */}
      <section className="bg-gradient-to-b from-white to-blue-50 dark:from-slate-950 dark:to-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white text-balance">
            See who&apos;s available right now
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            Live status, today&apos;s hours and chamber details for every doctor
            on MedConnect India — filter by city, specialty or hospital.
          </p>
          <Link
            href="/doctors"
            className="group mt-8 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Browse all doctors
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Free · No login needed
          </p>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
