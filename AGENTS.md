<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# MedConnect India — engineering principles (owner: Sam)

This platform is a trust network for the pharma industry (MRs, doctors, clinic
staff, chemists, stockists, companies). Every line of code must earn trust:
**secure, reliable, efficient — no shortcuts.** Current data is placeholder;
we are building the STRUCTURE first, so get the skeleton right rather than
polishing demo content.

Non-negotiable conventions (all exist — reuse, never reinvent):

- **Roles & permissions** live ONLY in `lib/roles.ts` (`rolesWith(permission)`).
  Never hard-code role lists in routes or UI.
- **Identity comes from the session** (`requireUser` in `lib/authz.ts`), never
  from the request body. Ownership checks (e.g. `doctor.userId === user.id`)
  gate personal resources; admin may override.
- **Every API route is wrapped in `guarded()`** (`lib/api.ts`) so failures
  return clean JSON 500s, and **write endpoints get `rateLimit()`**
  (`lib/rate-limit.ts`) keyed by user id or IP.
- **Every data edit is audited** via `DoctorUpdate` (or an equivalent trail):
  who, what, when — no anonymous changes, ever. Surface freshness + editor in
  the UI ("12m ago by Clinic Staff").
- **Clamp all free-text input** (trim + hard length cap) before storing.
- **Concurrency-sensitive writes must be atomic** (e.g. `updateMany` with a
  guard condition, unique constraints) — never check-then-write.
- **Dates are IST calendar days** ("YYYY-MM-DD") via `lib/ist.ts`.
- **A live status is a claim with an age, never a standing fact.** How much a
  status is still worth is decided ONLY in `lib/status-freshness.ts`; render it
  ONLY through `components/doctor-status.tsx` (or, where a screen has its own
  visual language, by reading `statusFreshness()` — never by re-deriving the
  rule). Three screens had each grown a different definition of "fresh" and one
  of them shipped day-old statuses to WhatsApp; that is why this is a rule.
  Anything not confirmed-now must not be styled like something confirmed-now —
  the same applies to the future statistical-projection layer.
- **API JSON is snake_case** through `lib/serialize.ts` serializers only.
- Passwords: bcrypt. Security headers: `next.config.ts`. Self-signup creates
  MR accounts only; other roles are admin-created. Doctor accounts link to
  profiles through the one-time atomic claim flow.
- **UI comes from `components/ui/kit.tsx`** — page headers, cards, stat tiles,
  tab bars, empty states, buttons and selects all live there. Never hand-roll
  one. The colour discipline is the load-bearing part: **blue is the product,
  EMERALD MEANS LIVE-RIGHT-NOW and nothing else** — the moment green is used to
  decorate, every green dot on a doctor's card becomes noise. Full rules and
  rationale in `docs/design-system.md`; read it before any visual change.
- Prefer boring, proven patterns over clever ones. Small, verifiable steps;
  run `npm run check` (`tsc --noEmit` + unit tests) before declaring anything
  done. Pure trust/date logic in `lib/` gets a `*.test.ts` beside it — those
  rules are too easy to get subtly wrong to leave unasserted.
