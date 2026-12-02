import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { doctorSlug } from "@/lib/doctor-slug";
import { istDayKey } from "@/lib/ist";
import { statusFreshness } from "@/lib/status-freshness";
import { SITE_URL, preLaunchRobots } from "@/lib/site";
import { cityOf, hubCounts, hubSlug, isThin, peopleOf } from "@/lib/hubs";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { DoctorAvatar } from "@/components/doctor-avatar";

// One server-rendered page for every hub: /doctors/in/<city>,
// /doctors/specialty/<specialty> and /doctors/in/<city>/<specialty>.
// Only VERIFIED doctors appear, and in public view: no MR names, no phones
// (the doctor page itself offers the call button).

const STATUS_LABEL: Record<string, string> = {
  available: "Available", busy: "Busy", token_full: "Token Full", no_mr_today: "No MR Today",
  holiday: "Holiday", opd_closed: "OPD Closed",
};

export type HubKind = { city?: string; specialty?: string };

export function hubTitle({ city, specialty }: HubKind): string {
  if (city && specialty) return `${peopleOf(specialty)} in ${city}`;
  if (city) return `Doctors in ${city}`;
  return `${peopleOf(specialty ?? "")} in India`;
}

export function hubPath({ city, specialty }: HubKind): string {
  if (city && specialty) return `/doctors/in/${hubSlug(city)}/${hubSlug(specialty)}`;
  if (city) return `/doctors/in/${hubSlug(city)}`;
  return `/doctors/specialty/${hubSlug(specialty ?? "")}`;
}

/** Every verified doctor's city + specialty: the source of truth for which hubs exist. */
export async function verifiedFacets() {
  const rows = await prisma.doctor.findMany({ where: { verified: true }, select: { specialty: true, chamberAddress: true } });
  return { rows, ...hubCounts(rows) };
}

async function doctorsFor({ city, specialty }: HubKind) {
  const docs = await prisma.doctor.findMany({
    where: {
      verified: true,
      ...(specialty ? { specialty: { equals: specialty, mode: "insensitive" as const } } : {}),
      ...(city ? { chamberAddress: { endsWith: city, mode: "insensitive" as const } } : {}),
    },
    select: {
      id: true, name: true, photo: true, specialty: true, qualification: true, hospital: true, chamberAddress: true,
      status: true, statusUpdatedAt: true, statusUpdatedByRole: true, weeklyTimetable: true,
    },
    orderBy: { name: "asc" },
  });
  // endsWith("Kolkata") would also match "North Kolkata": keep exact city matches only.
  return city ? docs.filter((d) => cityOf(d.chamberAddress).toLowerCase() === city.toLowerCase()) : docs;
}

export async function hubMetadata(kind: HubKind, count: number): Promise<Metadata> {
  const title = hubTitle(kind);
  const url = SITE_URL + hubPath(kind);
  const description = `${count} ${count === 1 ? "doctor" : "doctors"} listed. See who is sitting today, chamber hours and how to reach them on MedConnect India before you travel.`;
  return {
    title,
    description,
    // Pre-launch: noindex everywhere. After launch: thin hubs stay noindex, follow.
    robots: preLaunchRobots ?? (isThin(count) ? { index: false, follow: true } : undefined),
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website" },
  };
}

export async function DoctorHub({ kind }: { kind: HubKind }) {
  const [docs, facets] = await Promise.all([doctorsFor(kind), verifiedFacets()]);
  const today = istDayKey();
  const cards = docs.map((d) => ({ d, f: statusFreshness(d.status, d.statusUpdatedAt, d.statusUpdatedByRole) }));
  const live = cards.filter((c) => c.f.isLive).length;
  const title = hubTitle(kind);
  const pageUrl = SITE_URL + hubPath(kind);

  // Sibling hubs worth linking: other specialties in this city, this specialty in other cities.
  const siblings: { href: string; label: string; n: number }[] = [];
  if (kind.city) {
    for (const [key, n] of facets.both) {
      const [c, s] = key.split("\u0000");
      if (c.toLowerCase() === kind.city.toLowerCase() && s !== kind.specialty) siblings.push({ href: hubPath({ city: c, specialty: s }), label: peopleOf(s), n });
    }
  }
  if (kind.specialty) {
    for (const [key, n] of facets.both) {
      const [c, s] = key.split("\u0000");
      if (s.toLowerCase() === kind.specialty.toLowerCase() && c !== kind.city) siblings.push({ href: hubPath({ city: c, specialty: s }), label: `in ${c}`, n });
    }
  }
  siblings.sort((a, b) => b.n - a.n);

  const crumbs = [
    { name: "Doctors", item: `${SITE_URL}/doctors` },
    ...(kind.city ? [{ name: kind.city, item: SITE_URL + hubPath({ city: kind.city }) }] : []),
    ...(kind.specialty ? [{ name: peopleOf(kind.specialty), item: pageUrl }] : []),
  ];
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.item })),
    },
    {
      "@context": "https://schema.org", "@type": "ItemList", name: title, numberOfItems: docs.length,
      itemListElement: docs.map((d, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/doctors/${doctorSlug(d)}`, name: d.name })),
    },
  ];

  return (
    <div className="min-h-screen bg-blue-50 flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8">
        <nav className="text-sm text-slate-500 mb-3" aria-label="Breadcrumb">
          <Link href="/doctors" className="hover:text-blue-600">Doctors</Link>
          {kind.city ? <> › <Link href={hubPath({ city: kind.city })} className="hover:text-blue-600">{kind.city}</Link></> : null}
          {kind.specialty ? <> › <span>{peopleOf(kind.specialty)}</span></> : null}
        </nav>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-2 text-slate-600">
          {docs.length} {docs.length === 1 ? "doctor" : "doctors"} listed
          {live > 0 ? `, ${live} confirmed their status today` : ". Nobody has confirmed a status yet today, so the usual hours are shown"}.
          {" "}Always call the chamber before you travel.
        </p>

        <ul className="mt-6 grid gap-3">
          {cards.map(({ d, f }) => {
            const hours = (d.weeklyTimetable as Record<string, string> | null)?.[today];
            return (
              <li key={d.id}>
                <Link href={`/doctors/${doctorSlug(d)}`}
                  className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 hover:border-blue-400">
                  <DoctorAvatar name={d.name} photo={d.photo} size={48} />
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{d.name}</p>
                    <p className="text-sm text-slate-500 truncate">{[d.specialty, d.qualification].filter(Boolean).join(" · ")}</p>
                    <p className="mt-1 text-sm text-slate-700 truncate">{[d.hospital, d.chamberAddress].filter(Boolean).join(", ")}</p>
                    <p className="mt-1 text-xs font-semibold">
                      {f.isLive
                        ? <span className="text-emerald-700">{STATUS_LABEL[d.status] ?? d.status} · confirmed today</span>
                        : <span className="text-slate-500">{hours ? `Usual hours today: ${hours}` : "Not confirmed today"}</span>}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        {siblings.length > 0 ? (
          <section className="mt-10">
            <h2 className="text-lg font-bold text-slate-900">{kind.city && !kind.specialty ? `Specialties in ${kind.city}` : "Related"}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {siblings.slice(0, 24).map((s) => (
                <Link key={s.href} href={s.href} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm hover:border-blue-400">
                  {s.label} <span className="text-slate-400">({s.n})</span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </main>
      <SiteFooter />
    </div>
  );
}
