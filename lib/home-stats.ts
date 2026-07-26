import { prisma } from "@/lib/prisma";
import { liveSince } from "@/lib/status-freshness";

// ─────────────────────────────────────────────────────────────────────────────
// The homepage's real numbers.
//
// The rule this exists to keep: the landing page shows COUNTED things or it
// shows nothing. No "12,000+ doctors", no "8,500+ MRs", no rounded-up
// aspiration — a directory that inflates its own size has already told a
// visitor how much its doctor data is worth.
//
// So every figure here is a live count, and "confirmed today" uses the same
// day-boundary bound as the directory's own filter (lib/status-freshness), not
// a second definition of live. A small honest number is a better asset than a
// big invented one: it is the number that grows, on a page people re-visit.
//
// Returns null on any failure. The page then renders without these bands
// rather than breaking, and a build with no database still succeeds.
// ─────────────────────────────────────────────────────────────────────────────

export type SpecialtyCount = { name: string; count: number };

export type HomeStats = {
  /** Publicly listed (verified) doctors. */
  totalDoctors: number;
  /** Of those, how many have a status confirmed today (IST). */
  confirmedToday: number;
  /** Most-listed specialties — the browse-by-specialty tiles. */
  topSpecialties: SpecialtyCount[];
};

export async function getHomeStats(): Promise<HomeStats | null> {
  try {
    const [totalDoctors, confirmedToday, bySpecialty] = await Promise.all([
      prisma.doctor.count({ where: { verified: true } }),
      prisma.doctor.count({
        where: { verified: true, statusUpdatedAt: { gte: liveSince() } },
      }),
      prisma.doctor.groupBy({
        by: ["specialty"],
        where: { verified: true },
        _count: { specialty: true },
        orderBy: { _count: { specialty: "desc" } },
        take: 8,
      }),
    ]);

    return {
      totalDoctors,
      confirmedToday,
      topSpecialties: bySpecialty
        .filter((g) => g.specialty?.trim())
        .map((g) => ({ name: g.specialty, count: g._count.specialty })),
    };
  } catch {
    return null;
  }
}
