import { slugifyName } from "@/lib/doctor-slug";

// City / specialty hub pages ("Cardiologists in Kolkata").
// Pure helpers, shared by the three hub routes and the sitemap so a URL in the
// sitemap can never point at a page the routes would 404.

/** A hub with fewer verified doctors than this is reachable but `noindex` and
 *  left out of the sitemap: Google punishes thin pages, and it would drag the
 *  whole site down with it. */
export const THIN_MIN = 3;

/** City = the last comma segment of the chamber address (the rule /api/doctors uses). */
export function cityOf(address: string | null | undefined): string {
  return (address ?? "").split(",").pop()?.trim() ?? "";
}

export const hubSlug = (s: string) => slugifyName(s);

/** The real value a slug stands for, out of the values that exist; null = 404. */
export function fromSlug(slug: string, values: Iterable<string>): string | null {
  const want = slug.toLowerCase();
  for (const v of values) if (v && hubSlug(v) === want) return v;
  return null;
}

export function isThin(count: number): boolean {
  return count < THIN_MIN;
}

/** "Cardiology" -> "Cardiologists"; unknown specialties fall back to "<x> doctors". */
const PEOPLE: Record<string, string> = {
  cardiology: "Cardiologists", dermatology: "Dermatologists", neurology: "Neurologists",
  orthopedics: "Orthopaedic doctors", orthopaedics: "Orthopaedic doctors", pediatrics: "Paediatricians",
  paediatrics: "Paediatricians", gynecology: "Gynaecologists", gynaecology: "Gynaecologists",
  psychiatry: "Psychiatrists", ophthalmology: "Eye specialists", ent: "ENT specialists",
  "general medicine": "General physicians", general: "General physicians", "general physician": "General physicians",
  urology: "Urologists", nephrology: "Nephrologists", gastroenterology: "Gastroenterologists",
  pulmonology: "Chest specialists", endocrinology: "Endocrinologists", oncology: "Oncologists",
  dentistry: "Dentists", dental: "Dentists",
};
export function peopleOf(specialty: string): string {
  return PEOPLE[specialty.trim().toLowerCase()] ?? `${specialty.trim()} doctors`;
}

export type HubRow = { specialty: string; chamberAddress: string };

/** Counts per city, per specialty and per city+specialty, from the verified rows. */
export function hubCounts(rows: HubRow[]) {
  const city = new Map<string, number>();
  const spec = new Map<string, number>();
  const both = new Map<string, number>();
  for (const r of rows) {
    const c = cityOf(r.chamberAddress);
    const s = (r.specialty ?? "").trim();
    if (c) city.set(c, (city.get(c) ?? 0) + 1);
    if (s) spec.set(s, (spec.get(s) ?? 0) + 1);
    if (c && s) both.set(`${c}\u0000${s}`, (both.get(`${c}\u0000${s}`) ?? 0) + 1);
  }
  return { city, spec, both };
}
