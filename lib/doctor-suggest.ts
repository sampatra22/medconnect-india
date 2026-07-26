// ─────────────────────────────────────────────────────────────────────────────
// Type-ahead ranking for the doctor search bar.
//
// Pure functions — no DB, no React. The SQL layer pulls a small candidate pool
// (rows where every typed token matches SOME field) and this module decides
// which five rows a person actually sees, and in what order.
//
// It lives here, tested, because "why is this doctor fourth?" must be answerable
// by re-reading a rule rather than re-running a query. The ordering is not
// cosmetic: the first row is what someone will tap without reading the rest.
// ─────────────────────────────────────────────────────────────────────────────

/** Five rows. Also the hard ceiling on the API — this is a suggest box, never
 *  a bulk-export door (see the anti-scraping rules for the directory). */
export const SUGGEST_LIMIT = 5;

/** Below two characters every doctor "matches" and the list is noise. */
export const MIN_QUERY = 2;

/** How many rows the DB hands us to rank. Enough that a good match on the
 *  fourth field still beats a weak match on the first; small enough to stay
 *  one cheap query. */
export const CANDIDATE_POOL = 40;

export type SuggestCandidate = {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  chamberAddress: string;
  /** Whether this doctor's status is live RIGHT NOW (decided by
   *  lib/status-freshness, never re-derived here). Used only to break ties
   *  between equally good matches — it never promotes a worse match. */
  isLive?: boolean;
};

/** "Dr. Anjali Mehta" → "anjali mehta". The honorific is noise when matching:
 *  nobody types "dr" to narrow anything down, and every name starts with it. */
export function coreName(name: string): string {
  return name
    .toLowerCase()
    .replace(/^(dr|prof|col|maj)\.?\s+/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Split a query into tokens. "anjali  cardio" → ["anjali", "cardio"].
 *  Capped at four: a fifth token adds nothing but AND-clauses to the query. */
export function tokenize(q: string): string[] {
  return q
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .slice(0, 4);
}

/**
 * The locality to show under a doctor's name.
 *
 * Chamber addresses are free text, comma-separated, and the last segment is
 * almost always the city — which is useless in a directory where everyone is
 * in the same city. So when the address is detailed enough (3+ segments) we
 * show the segment BEFORE the city ("Salt Lake"), which is what someone
 * actually navigates by; otherwise we fall back to whatever the last segment
 * is rather than showing nothing.
 *
 * A leading door/plot number is stripped — "12 Salt Lake" reads as an address
 * fragment, "Salt Lake" reads as a place.
 */
export function areaOf(chamberAddress: string | null | undefined): string {
  const parts = (chamberAddress ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) return "";
  const pick = parts.length >= 3 ? parts[parts.length - 2] : parts[parts.length - 1];
  return pick.replace(/^[\d\s/-]+/, "").trim() || pick;
}

/** The city — the LAST segment. Matches how the directory's city filter reads
 *  an address, so the two never disagree about what "Kolkata" means. */
export function cityOf(chamberAddress: string | null | undefined): string {
  const parts = (chamberAddress ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return parts.length ? parts[parts.length - 1] : "";
}

// Score for ONE token against ONE candidate. Lower is better; null means this
// token matches nothing on this candidate, which disqualifies the row entirely
// (every token must earn its place — that is what makes "anjali cardio" narrow
// rather than widen the list).
//
// The ladder encodes one belief: someone typing into a doctor search box is
// most often typing a doctor's name, and a name they got right should never
// sit below a hospital that happens to contain the same letters.
function tokenScore(c: SuggestCandidate, t: string): number | null {
  const name = coreName(c.name);
  const specialty = (c.specialty ?? "").toLowerCase();
  const hospital = (c.hospital ?? "").toLowerCase();
  const address = (c.chamberAddress ?? "").toLowerCase();

  const wordStarts = (s: string) =>
    s.split(/[^a-z0-9]+/).filter(Boolean).some((w) => w.startsWith(t));

  if (name.startsWith(t)) return 0; // "anj" → Anjali Mehta
  if (wordStarts(name)) return 1; // "meh" → Anjali Mehta
  if (specialty.startsWith(t) || wordStarts(specialty)) return 2; // "cardio"
  if (wordStarts(hospital)) return 3; // "fortis"
  if (wordStarts(address)) return 3; // "salt"
  if (name.includes(t)) return 4;
  if (specialty.includes(t) || hospital.includes(t) || address.includes(t)) return 5;
  return null;
}

/** Total score across all tokens, or null when any token matches nothing. */
export function scoreCandidate(c: SuggestCandidate, tokens: string[]): number | null {
  let total = 0;
  for (const t of tokens) {
    const s = tokenScore(c, t);
    if (s === null) return null;
    total += s;
  }
  return total;
}

/**
 * Rank candidates and take the top `limit`.
 *
 * Ties break on live status first, then on name length (a shorter name
 * containing the query is usually the closer match), then alphabetically so
 * the same query always returns the same order — an unstable suggest list is
 * one a user stops trusting to hold still under their thumb.
 */
export function rankCandidates<T extends SuggestCandidate>(
  candidates: readonly T[],
  query: string,
  limit: number = SUGGEST_LIMIT
): T[] {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];

  const scored: { c: T; score: number }[] = [];
  for (const c of candidates) {
    const score = scoreCandidate(c, tokens);
    if (score !== null) scored.push({ c, score });
  }

  return scored
    .sort(
      (a, b) =>
        a.score - b.score ||
        Number(b.c.isLive ?? false) - Number(a.c.isLive ?? false) ||
        a.c.name.length - b.c.name.length ||
        a.c.name.localeCompare(b.c.name)
    )
    .slice(0, limit)
    .map((s) => s.c);
}
