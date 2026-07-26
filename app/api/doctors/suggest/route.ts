import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { guarded } from "@/lib/api";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { doctorSlug } from "@/lib/doctor-slug";
import { statusFreshness } from "@/lib/status-freshness";
import {
  CANDIDATE_POOL,
  MIN_QUERY,
  SUGGEST_LIMIT,
  areaOf,
  rankCandidates,
  tokenize,
} from "@/lib/doctor-suggest";

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/doctors/suggest?q=…  →  at most five type-ahead rows.
//
// This is the search bar's endpoint, not a second directory API. The contract
// is deliberately narrow, and the narrowness IS the security design:
//
//  · `q` is required and must be ≥2 chars — there is no "list everything" call.
//  · The row count is a constant, not a `per` parameter a caller can raise.
//  · The payload carries only what a suggestion row renders. No phone, no
//    secretary contact, no full chamber address, no editor names — a scraper
//    walking the alphabet through this endpoint harvests strictly less than
//    one page of the public directory already shows.
//  · Per-IP rate limit sized for a human typing, not a loop.
//
// Ranking lives in lib/doctor-suggest.ts (pure + tested); freshness lives in
// lib/status-freshness.ts. This file only fetches and shapes.
// ─────────────────────────────────────────────────────────────────────────────

// One person typing lands maybe 20–40 requests a minute with the client's
// debounce. 150 leaves honest fast typists (and a shared office IP) alone
// while a scripted crawl trips it inside seconds.
const RATE_LIMIT = 150;
const RATE_WINDOW_MS = 60 * 1000;

/** Fields a suggestion row needs — and nothing else. */
const SELECT = {
  id: true,
  name: true,
  specialty: true,
  hospital: true,
  chamberAddress: true,
  consultationTiming: true,
  weeklyTimetable: true,
  status: true,
  statusUpdatedAt: true,
  statusUpdatedByRole: true,
} satisfies Prisma.DoctorSelect;

type Row = Prisma.DoctorGetPayload<{ select: typeof SELECT }>;

const empty = (extra: Record<string, unknown> = {}) =>
  NextResponse.json({ suggestions: [], ...extra });

export const GET = guarded(async (request: NextRequest) => {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80);
  const tokens = tokenize(q);
  // Below the floor we answer instantly with nothing rather than making the
  // database sort the entire directory for one letter.
  if (q.length < MIN_QUERY || tokens.length === 0) return empty();

  if (!rateLimit(`suggest:${clientIp(request)}`, RATE_LIMIT, RATE_WINDOW_MS)) {
    // 429 with an empty list, not an error shape: the box quietly stops
    // suggesting instead of showing a scary message to a fast typist.
    return NextResponse.json({ suggestions: [], throttled: true }, { status: 429 });
  }

  // Same visibility rule as the directory: the public sees verified profiles;
  // an MR also sees the ones they added and are waiting on approval for.
  const session = await auth();
  const u = session?.user as { id?: string; role?: string } | undefined;
  const visibility: Prisma.DoctorWhereInput =
    u?.role === "admin"
      ? {}
      : u?.id
        ? { OR: [{ verified: true }, { addedById: u.id }] }
        : { verified: true };

  const like = (t: string) => ({ contains: t, mode: "insensitive" as const });

  // Two pools fetched in parallel, then merged.
  //
  // Why not one query: a single `take(40)` over "matches any field" can fill
  // all forty rows with hospitals that happen to contain the letters and push
  // the doctor whose NAME the person typed off the end — the search would then
  // fail at the only job it has. Reserving a pool for name matches makes that
  // impossible, and running both at once costs one round trip, not two.
  const [byName, byAnything] = await Promise.all([
    prisma.doctor.findMany({
      where: { AND: [visibility, ...tokens.map((t) => ({ name: like(t) }))] },
      select: SELECT,
      take: CANDIDATE_POOL,
    }),
    prisma.doctor.findMany({
      where: {
        AND: [
          visibility,
          ...tokens.map((t) => ({
            OR: [
              { name: like(t) },
              { specialty: like(t) },
              { hospital: like(t) },
              { chamberAddress: like(t) },
            ],
          })),
        ],
      },
      select: SELECT,
      take: CANDIDATE_POOL,
    }),
  ]);

  const pool = new Map<string, Row>();
  for (const d of [...byName, ...byAnything]) pool.set(d.id, d);

  const now = new Date();
  const candidates = [...pool.values()].map((d) => ({
    id: d.id,
    name: d.name,
    specialty: d.specialty,
    hospital: d.hospital,
    chamberAddress: d.chamberAddress,
    // Only ever read from the one trust rule — never re-derived here.
    isLive: statusFreshness(d.status, d.statusUpdatedAt, d.statusUpdatedByRole, now).isLive,
    row: d,
  }));

  const top = rankCandidates(candidates, q, SUGGEST_LIMIT);

  return NextResponse.json({
    query: q,
    suggestions: top.map(({ row }) => ({
      id: row.id,
      // The link target, built by the same helper the directory uses so a
      // suggestion can never point somewhere the cards don't.
      slug: doctorSlug({ id: row.id, name: row.name }),
      name: row.name,
      specialty: row.specialty,
      area: areaOf(row.chamberAddress),
      hospital: row.hospital,
      // Enough for the client to render the badge through the shared
      // component — the client applies the freshness rule, it never invents one.
      status: row.status,
      status_updated_at: row.statusUpdatedAt?.toISOString() ?? null,
      status_updated_by_role: row.statusUpdatedByRole ?? null,
      consultation_timing: row.consultationTiming,
      timetable: (row.weeklyTimetable as Record<string, string> | null) ?? null,
    })),
  });
});
