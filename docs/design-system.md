# MedConnect India — design system

_Owner: Sam. Established 2026-07-26 with the landing-page rebuild, extended to the directory and dashboards._

The code for all of this is `components/ui/kit.tsx`. **Import from there. Do not hand-roll a card, heading, stat, tab bar or empty state** — three screens each inventing their own is how this product came to look like three products.

---

## The three constants

### 1. Blue is the product. Emerald is liveness.

| Colour | Means | Used for |
|---|---|---|
| **Blue** (600/700) | The product, and any action | Buttons, links, active tabs, focus rings, section eyebrows |
| **Emerald** (500/600) | **Something is live or done, right now** | Confirmed status, the pulse dot, "confirmed today", completed visits, the MR door, save confirmations |
| **Slate** | Everything else | Text, borders, surfaces, neutral figures |
| Amber | Needs a human | Pending approval, missing consent |
| Rose/red | Destructive only | Never for emphasis |

**Emerald never decorates.** This is the rule that pays for itself: because green appears only when something is genuinely confirmed-now, a green dot on a doctor's card carries information rather than styling. The moment green is used to make a section look nice, every green dot in the product becomes noise.

### 2. One typeface.

Atkinson Hyperlegible (set in `app/layout.tsx`) is a **reading face**, chosen by the Braille Institute's design for low-vision readers — exaggerated letterform differences and a tall x-height that survives a cheap phone screen in daylight. That is the audience.

Hierarchy therefore comes from **size, weight and tracking**, not a second font:

- Page title — `text-2xl sm:text-3xl font-bold tracking-tight`
- Section title — `text-lg sm:text-xl font-bold tracking-tight`
- Hero (landing only) — `text-4xl sm:text-6xl font-bold tracking-tight leading-[1.08]`
- Body — default weight, `text-slate-600`, `leading-relaxed` on anything over two lines
- Meta / captions — `text-xs text-slate-400`
- **Eyebrow** — `font-mono text-[11px] font-bold uppercase tracking-[0.18em]`, using the already-loaded Geist Mono. This is the only "display" move in the system.

Never add a display font. It would undo the accessibility reason the face was chosen.

### 3. Surfaces, not boxes.

One card recipe (`SURFACE`): `rounded-2xl border border-slate-200 bg-white shadow-sm` + dark variants.

Radius scale — full for chips, `rounded-xl` for controls, `rounded-2xl` for cards, `rounded-3xl` for feature bands. Depth means "you can act on this", never decoration. Hover lift (`mc-card-hover`) belongs only on things that are actually tappable, and it already honours `prefers-reduced-motion`.

---

## Page anatomy

Every page below the shared `SiteHeader`:

```
PAGE_BG
  └─ max-w-6xl (directory/dashboards) or max-w-3xl (focused pages)
      ├─ <PageHeader eyebrow title purpose actions />
      ├─ filter / control surface
      ├─ result count + active FilterChips
      └─ content grid  ·  CardSkeleton while loading  ·  EmptyState when nothing
```

`purpose` is a real constraint, not decoration: **a page whose one-line purpose is hard to write is a page doing too many things**, and PageHeader is where that shows up.

---

## Rules with teeth

1. **Counted numbers or no numbers.** Every figure on a public page is a live count (`lib/home-stats.ts`) or it is absent. No "12,000+ doctors". A directory that inflates its own size has told the visitor what its doctor data is worth.
2. **Every card-shaped thing is a link.** If it looks tappable it goes somewhere. A figure a user cannot act on is decoration — `StatTile` takes an `href` for exactly this reason.
3. **No empty dead ends.** `EmptyState` always carries the next action ("Clear filters"). A dead end on a directory is an exit.
4. **Filters are visible.** Anything narrowing the view appears as a removable `FilterChip`. This matters more now that landing-page links arrive with a filter pre-applied — an invisible filter reads as a bug.
5. **Status rendering goes through `components/doctor-status.tsx`.** Never re-derive freshness in a page. See AGENTS.md — three screens once each grew a different definition of "fresh" and one shipped day-old statuses to WhatsApp.
6. **Dark mode is not optional.** Every kit component ships both. Add `dark:` when you add a colour, not later.
7. **Focus rings on everything interactive.** `focus-visible:ring-2 ring-blue-600 ring-offset-2`. A receptionist doing this fifty times a day never touches the mouse.

---

## The doctor card

The one component patients actually look at, so it gets its own treatment: a **collectible-card format, played straight**. The reference is a trump card because that format solved this exact problem decades ago — one subject, a handful of comparable numbers, readable at arm's length, satisfying to flick through. A grid of 200 doctors is the same problem.

Four parts (CSS in `globals.css`, markup in `app/doctors/page.tsx`):

1. **`.mc-trump`** — a printed lip along the top edge (light falloff, so it reads as a surface catching light rather than a white rectangle) plus a soft two-layer shadow. On hover: 6px lift, **3° tilt**, 1.2% scale.
2. **`.mc-rank`** — the specialty's short mark (`specialtyCode()` in `lib/specialty-codes.ts`), set large and faint in the top-right corner, behind the content. Findable in peripheral vision when scanning a grid; invisible when reading one card. The map is hand-written, not truncated — "Neurology" and "Nephrology" must never share a mark.
3. **The stat block** — mono figures in a bordered strip, so numbers line up down a column of cards and the eye compares without reading. **Built from what is actually known**, not fixed slots: a card printed with "0.0 RATING" teaches the reader to ignore the numbers. Fewer than two real figures → no block. A live queue count leads and is the only emerald figure.
4. **`.mc-trump-live`** — the foil sheen, and it is **earned**: only cards confirmed today get it, same rule as the emerald dot. It sweeps **once** on hover and never loops — 200 permanently shimmering cards is a migraine, not a feature.

Constraints that keep it professional rather than a toy, and fast on a cheap Android:

- Depth is one soft shadow, never a bevel or an inner glow.
- Tilt only under `@media (hover: hover) and (pointer: fine)` — on touch, `:hover` sticks after a tap and would freeze cards mid-lift.
- **Transform and gradient only.** No blur, no `filter`, no JS, no pointer tracking.
- Everything off under `prefers-reduced-motion`: the card keeps its depth, it just stops moving.

## Motion

Three moves only, all in `globals.css`, all reduced-motion safe:

- `.mc-live` — the breathing ring on a fresh, verified status. **Only** ever that.
- `.mc-card-hover` — 2px lift on tappable cards.
- `.mc-dots` — masked dot grid for landing surfaces, so a search bar sits on something instead of floating in flat white.

No page transitions, no scroll animation, no parallax. The audience is on 4G between chambers.

---

## Applied so far

| Page | State |
|---|---|
| `/` landing | ✅ Full system — the reference implementation |
| `/doctors` | ✅ Chrome, filters, chips, skeletons, empty state, card surface. Live cards carry an emerald left edge |
| `/dashboard` (generic roles) | ✅ Rebuilt — was a "Login Successful!" tick with nothing to do |
| `/dashboard/mr` | ✅ Stat tiles (with route-completion bar), tab bar. Internals still original |
| `/dashboard/doctor` | ✅ Header, save confirmation, skeleton. Internals still original |
| `/status-board`, `/admin/*`, `/login`, `/account` | ⬜ Not yet |
