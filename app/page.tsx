import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MrDoorCta } from "@/components/mr-door-cta";
import { DoctorSearch } from "@/components/doctor-search";
import { orgAndSiteJsonLd, faqJsonLd, FAQ } from "@/lib/structured-data";
import { getHomeStats, type SpecialtyCount } from "@/lib/home-stats";
import { LIVE_FILTER } from "@/lib/status-freshness";
import {
  Search,
  MapPin,
  Clock,
  BadgeCheck,
  ArrowRight,
  Users,
  Stethoscope,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// The landing page.
//
// It has exactly two jobs, in this order:
//   1. get the visitor into the search box, or
//   2. get them into the directory with one tap.
// Everything on the page is judged against those two. There is no third job —
// no newsletter, no app store badge, no partner logos. A section that doesn't
// end in "search" or "browse" is a section that leaks visitors.
//
// The visual language, and why:
//   · One accent that means one thing. Blue = the product. EMERALD IS RESERVED
//     FOR LIVENESS — the pulse dot, "confirmed today", the MR door (the people
//     who create liveness). Green never decorates here, so when a visitor sees
//     green on a doctor's card later, it already means something.
//   · Numbers are counted from the database or absent. Never estimated. See
//     lib/home-stats.ts.
//   · Atkinson Hyperlegible (set in layout) is a reading face, not a display
//     face — so hierarchy comes from size, weight and tracking rather than a
//     second font. Eyebrows use the mono variable already loaded.
//   · Every card-shaped thing on this page is a LINK. If it looks tappable it
//     goes somewhere; nothing is decorative furniture shaped like a control.
// ─────────────────────────────────────────────────────────────────────────────

// Counted figures, cached for five minutes: fresh enough that "confirmed today"
// is true, cheap enough that the front page never waits on the database.
export const revalidate = 300;

const HOW_IT_WORKS = [
  {
    icon: Search,
    title: "Search the doctor",
    text: "Type a name, specialty or hospital. Suggestions appear as you type, each showing whether that doctor is sitting today.",
  },
  {
    icon: Clock,
    title: "Check today's status",
    text: "Available, Busy, Token Full or OPD Closed — confirmed today by the chamber, the doctor, or a visiting MR. Never yesterday's word.",
  },
  {
    icon: PhoneCall,
    title: "Call, then travel",
    text: "Chamber address, OPD hours and the desk number that actually answers. Ring first, then make the trip.",
  },
];

export default async function Home() {
  const stats = await getHomeStats();

  return (
    <main className="flex min-h-screen flex-col bg-white dark:bg-slate-950">
      {/* SEO: who we are + the search action. AEO/GEO: the FAQ graph below. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgAndSiteJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <SiteHeader />

      {/* ───────────────────────── HERO ─────────────────────────
          Everything above the fold exists to get one query typed. The dot
          grid and the two soft colour washes give the search bar a surface to
          sit on — flat white made it read as an afterthought under the
          headline rather than the point of the page. */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-blue-50/80 via-white to-white dark:border-slate-800 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
        <div
          className="pointer-events-none absolute inset-0 mc-dots text-blue-300/40 dark:text-slate-700/40"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blue-300/25 blur-3xl dark:bg-blue-900/20"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-20 top-32 h-64 w-64 rounded-full bg-emerald-300/20 blur-3xl dark:bg-emerald-900/15"
          aria-hidden
        />

        <div className="relative mx-auto max-w-3xl px-4 py-14 text-center sm:px-6 sm:py-20">
          {/* Eyebrow. When the database has something live to say, it says the
              counted thing; otherwise it says what the page is. Never a claim
              dressed up as a metric. */}
          {/* A pulsing green dot next to a number reads as clickable whether or
              not it is one — so when there IS a number, it goes to exactly the
              doctors it counted. Without a count there is nothing to open, so
              it stays plain text rather than a link to a promise. */}
          {stats && stats.confirmedToday > 0 ? (
            <Link
              href={`/doctors?status=${LIVE_FILTER}`}
              className="group inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700 shadow-sm backdrop-blur transition hover:border-emerald-400 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 dark:border-emerald-900 dark:bg-slate-900/80 dark:text-emerald-400 dark:hover:border-emerald-700"
            >
              <span className="relative inline-block h-2 w-2 rounded-full bg-emerald-500 text-emerald-500 mc-live" />
              {stats.confirmedToday} doctors confirmed today
              <ArrowRight className="h-3 w-3 shrink-0 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700 shadow-sm backdrop-blur dark:border-emerald-900 dark:bg-slate-900/80 dark:text-emerald-400">
              <span className="relative inline-block h-2 w-2 rounded-full bg-emerald-500 text-emerald-500 mc-live" />
              Live doctor availability
            </p>
          )}

          <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-balance text-slate-900 sm:text-6xl dark:text-white">
            Is the doctor available{" "}
            <span className="bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-emerald-400">
              right now?
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Search a doctor by name and see whether they&apos;re sitting today —
            with chamber address, OPD hours and a number that answers.
            Free to check, no login.
          </p>

          {/* The point of the page. */}
          <div className="mx-auto mt-8 max-w-xl text-left">
            <DoctorSearch variant="hero" />
          </div>

          {/* Teaching the box what it can take. People type a name and stop;
              this is how they learn it also holds specialties and hospitals. */}
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            Try a name, a specialty like{" "}
            <Link
              href="/doctors?q=Cardiology"
              className="font-semibold text-blue-700 underline-offset-2 hover:underline dark:text-blue-300"
            >
              Cardiology
            </Link>
            , or a hospital.
          </p>

          {/* Browse-by-tap, for everyone who doesn't have a name in mind —
              which on a first visit is most people. Real specialties, real
              counts, straight into a filtered directory. */}
          {stats && stats.topSpecialties.length > 0 ? (
            <div className="mt-7">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Or browse
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <Link
                  href="/doctors?status=available"
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-sm font-semibold text-emerald-800 transition hover:border-emerald-500 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Available now
                </Link>
                {stats.topSpecialties.slice(0, 6).map((s) => (
                  <SpecialtyChip key={s.name} specialty={s} />
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-8 flex flex-col items-center">
            <div className="flex w-full max-w-xs items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
              <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              or
              <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>
            <Link
              href="/doctors"
              className="group mt-4 inline-flex items-center gap-2 rounded-full border-2 border-blue-200 bg-white px-6 py-3 text-sm font-bold text-blue-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-600 hover:bg-blue-50 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:text-base dark:border-blue-900 dark:bg-slate-900 dark:text-blue-300 dark:hover:bg-slate-800"
            >
              <Users className="h-4 w-4 shrink-0" />
              Browse all doctors
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* ─────────────── COUNTED NUMBERS ───────────────
          Three tiles, every one of them a link — a number a visitor can't act
          on is just a boast. Rendered only when the database answered. */}
      {stats ? (
        <section className="border-b border-slate-100 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mx-auto grid max-w-4xl grid-cols-3 divide-x divide-slate-200 px-4 py-6 sm:px-6 dark:divide-slate-800">
            <StatTile
              href="/doctors"
              value={stats.totalDoctors.toLocaleString("en-IN")}
              label="Doctors listed"
            />
            {/* Was ?status=available, which counted one thing and opened
                another: a chamber that reported Busy or OPD Closed today is
                confirmed, and dropping it made this tile land on a shorter
                list than its own number — sometimes an empty one. */}
            <StatTile
              href={`/doctors?status=${LIVE_FILTER}`}
              value={stats.confirmedToday.toLocaleString("en-IN")}
              label="Confirmed today"
              accent
            />
            <StatTile href="/doctors" value="₹0" label="Always free" />
          </div>
        </section>
      ) : null}

      {/* ─────────────── HOW IT WORKS ───────────────
          Three steps, numbered, on a rule that reads left-to-right on desktop
          and top-to-bottom on a phone. Each step ends in the search box or the
          directory, so the section itself is a path, not a brochure. */}
      <section className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">
            How it works
          </p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Three steps, no account
          </h2>
        </div>

        <div className="relative mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6">
          {/* The connecting rule sits behind the tiles on desktop only. */}
          <div
            className="pointer-events-none absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent sm:block dark:via-slate-800"
            aria-hidden
          />
          {HOW_IT_WORKS.map((s, i) => (
            <div key={s.title} className="relative flex flex-col items-center text-center">
              <div className="relative grid h-14 w-14 place-items-center rounded-2xl border border-blue-100 bg-white text-blue-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-blue-400">
                <s.icon className="h-6 w-6" />
                <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-blue-600 font-mono text-[10px] font-bold text-white">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-4 font-bold text-slate-900 dark:text-white">{s.title}</h3>
              <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {s.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ─────────────── BROWSE BY SPECIALTY ───────────────
          The second half of the ask: browsing by tapping. Big targets, real
          counts, each one a filtered directory. This is the section that
          serves everybody who arrives without a name in their head. */}
      {stats && stats.topSpecialties.length > 0 ? (
        <section className="border-y border-slate-100 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">
                  Browse by specialty
                </p>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                  Don&apos;t have a name? Start here.
                </h2>
              </div>
              <Link
                href="/doctors"
                className="group inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:underline dark:text-blue-300"
              >
                All specialties
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.topSpecialties.map((s) => (
                <Link
                  key={s.name}
                  href={`/doctors?specialty=${encodeURIComponent(s.name)}`}
                  className="mc-card-hover group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-blue-400 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900"
                >
                  <Stethoscope className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <div className="mt-6">
                    <p className="truncate font-bold text-slate-900 dark:text-white">
                      {s.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {s.count} {s.count === 1 ? "doctor" : "doctors"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ─────────────── WHY THE STATUS IS WORTH TRUSTING ───────────────
          A directory lives or dies on whether a visitor believes the green dot.
          Saying plainly how the data gets there — and what we refuse to show —
          does more for conversion than any testimonial we could write. */}
      <section className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white to-blue-50/60 p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:from-slate-900 dark:to-slate-900">
          <div className="grid gap-8 sm:grid-cols-2 sm:items-center">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400">
                Why trust it
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-balance text-slate-900 sm:text-3xl dark:text-white">
                A status expires at midnight. Every time.
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                Availability is confirmed by the doctor, their chamber staff, or
                a medical representative visiting that day — and every card
                shows who said it and how long ago. If nobody confirmed today,
                you see the doctor&apos;s usual hours in grey, clearly marked as
                a pattern. You will never see yesterday&apos;s availability
                dressed up as today&apos;s.
              </p>
              <Link
                href="/doctors"
                className="group mt-6 inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:underline dark:text-blue-300"
              >
                See it on the directory
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <ul className="space-y-3">
              {[
                { icon: ShieldCheck, t: "Confirmed, not guessed", d: "Each status carries a name, a role and a timestamp." },
                { icon: Clock, t: "Today or nothing", d: "Statuses expire at IST midnight — no stale green dots." },
                { icon: MapPin, t: "Chamber-level detail", d: "Address, OPD hours and MR visiting window on every card." },
                { icon: BadgeCheck, t: "Free and open", d: "Browsing and calling need no account, ever." },
              ].map((r) => (
                <li
                  key={r.t}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-950/50"
                >
                  <r.icon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{r.t}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{r.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ─────────────── MR DOOR ───────────────
          A second audience with a different job, so it gets a visually distinct
          surface — dark, emerald-accented — rather than a fourth blue band a
          patient has to read past. */}
      <section className="border-y border-slate-800 bg-slate-900 dark:border-slate-800">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-4 py-12 text-center sm:flex-row sm:px-6 sm:text-left">
          <div>
            <p className="flex items-center justify-center gap-2 text-lg font-bold text-white sm:justify-start">
              <BadgeCheck className="h-5 w-5 text-emerald-400" />
              Medical Representative?
            </p>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-300">
              Plan your day&apos;s visits, update doctor status for your beat and
              track your monthly calls — free. The statuses you report are what
              make this directory live.
            </p>
          </div>
          <MrDoorCta />
        </div>
      </section>

      {/* ─────────────── FAQ ─────────────── */}
      <section className="bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <div className="text-center">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">
              Common questions
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Before you travel
            </h2>
          </div>
          <div className="mt-10 space-y-3">
            {FAQ.map((f) => (
              <div
                key={f.q}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <h3 className="font-bold text-slate-900 dark:text-white">{f.q}</h3>
                <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── CLOSING CTA ───────────────
          The page opens and closes on the same action. Anyone who read to the
          bottom should not have to scroll back up to act. */}
      <section className="relative overflow-hidden border-t border-slate-200 bg-gradient-to-b from-white to-blue-50 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900">
        <div
          className="pointer-events-none absolute inset-0 mc-dots text-blue-300/30 dark:text-slate-700/30"
          aria-hidden
        />
        <div className="relative mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-balance text-slate-900 sm:text-4xl dark:text-white">
            See who&apos;s sitting right now
          </h2>
          <p className="mx-auto mt-3 max-w-md text-slate-600 dark:text-slate-300">
            Live status, today&apos;s hours and chamber details for every doctor
            on MedConnect India — filter by city, specialty or hospital.
          </p>
          <Link
            href="/doctors"
            className="group mt-8 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-8 py-4 text-base font-bold text-white shadow-lg shadow-blue-600/25 transition-all hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Browse all doctors
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Free · No login needed
            {stats ? ` · ${stats.totalDoctors.toLocaleString("en-IN")} doctors listed` : ""}
          </p>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

/** A counted figure that goes somewhere. Emerald marks the live one — the
 *  only number on this page that changes hour to hour. */
function StatTile({
  href,
  value,
  label,
  accent = false,
}: {
  href: string;
  value: string;
  label: string;
  accent?: boolean;
}) {
  return (
    <Link href={href} className="group px-2 text-center">
      <p
        className={`text-2xl font-bold tracking-tight sm:text-3xl ${
          accent
            ? "text-emerald-600 dark:text-emerald-400"
            : "text-slate-900 dark:text-white"
        }`}
      >
        {value}
      </p>
      <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 group-hover:text-blue-600 dark:text-slate-400">
        {label}
      </p>
    </Link>
  );
}

function SpecialtyChip({ specialty }: { specialty: SpecialtyCount }) {
  return (
    <Link
      href={`/doctors?specialty=${encodeURIComponent(specialty.name)}`}
      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-500 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-blue-300"
    >
      {specialty.name}
      <span className="font-mono text-[10px] text-slate-400">{specialty.count}</span>
    </Link>
  );
}
