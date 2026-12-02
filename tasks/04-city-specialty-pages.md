# Task 04: city and specialty pages for Google ("Cardiologists in Kolkata")

**Owner:** Antigravity · **Branch:** `ag/04-city-specialty-pages` (from `main`) · **Reviewer:** Codex, then Claude · **Written by:** Claude, 2 Dec 2026

Read `AGENTS.md` first: this repo runs a Next.js version with breaking changes; read `node_modules/next/dist/docs/` before writing routing or metadata code.

## Why

Each verified doctor already has a page (`app/doctors/[slug]/page.tsx`, with Physician structured data). People search by need, though: "cardiologist in Salt Lake", "child specialist Howrah". Pages for city, specialty and city + specialty answer those searches and link to the doctor pages.

## What to build

1. Routes:
   - `/doctors/in/[city]`: every verified doctor in a city
   - `/doctors/specialty/[specialty]`: every verified doctor of a specialty
   - `/doctors/in/[city]/[specialty]`: both
   Slugs are lower-case words joined by hyphens (`salt-lake`, `general-physician`). Map a slug back to the real value by comparing with `slugifyName()` of the stored city (last part of `chamberAddress`, the same rule as `/api/doctors`) and `specialty`. An unknown slug is a 404.
2. Each page is server-rendered:
   - an H1 ("Cardiologists in Kolkata")
   - one honest line ("N doctors listed, M confirmed their status today")
   - the doctor cards (reuse the directory's card component; don't copy it), each linking to `/doctors/<doctorSlug>`
   - links to the sibling pages (other specialties in this city, this specialty in other cities)
3. Metadata: title, description, canonical, and `robots: preLaunchRobots` (from `lib/site.ts`). Structured data: `ItemList` of the doctors' page URLs plus `BreadcrumbList` (add helpers to `lib/structured-data.ts`).
4. **Thin-page rule:** a page with fewer than 3 verified doctors is still reachable but carries `noindex, follow` and is left out of the sitemap. (Google punishes empty pages; this protects the whole site.)
5. Sitemap: add the pages with 3+ doctors to `app/sitemap.ts`, still behind `SITE_LAUNCHED`.
6. Only `verified: true` doctors appear anywhere on these pages, never unverified ones, and never any MR's name or contact (public view rules in `lib/serialize.ts`: `publicView: true`).

## Done checklist

- [ ] `npx tsc --noEmit` passes; new pure helpers (slug matching, thin-page rule) have tests next to them in `lib/*.test.ts`
- [ ] 404 for unknown city/specialty slugs; noindex under 3 doctors; sitemap lists only 3+ pages and only after launch
- [ ] No doctor's phone or MR identity reaches these pages
- [ ] Commit on the branch only, never on `main`; don't push. Write `tasks/04-city-specialty-pages.result.md`.
