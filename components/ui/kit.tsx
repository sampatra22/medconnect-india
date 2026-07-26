import Link from "next/link";
import type { ReactNode } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// The MedConnect India visual kit.
//
// The landing page established a language; this file is that language as code,
// so the directory and the dashboards stop each inventing their own. The rule
// that matters: if a page needs a heading, a card, a stat or an empty state, it
// imports one from here. A page that hand-rolls its own has already started the
// drift that made three screens look like three products.
//
// The three constants everything else follows:
//
//   1. BLUE IS THE PRODUCT. EMERALD IS LIVENESS — a confirmed status, a done
//      visit, a doctor sharing their plan. Green never decorates. That is the
//      whole reason a green dot on a doctor's card carries meaning.
//   2. ONE TYPEFACE. Atkinson Hyperlegible is a reading face chosen for
//      low-vision users; hierarchy comes from size, weight and tracking, plus
//      mono eyebrows. Never a second display font.
//   3. SURFACES, NOT BOXES. One card recipe, one radius scale, one shadow.
//      Depth is used to say "this is a thing you can act on", never for
//      decoration.
//
// Full rationale and the do/don't list: docs/design-system.md
// ─────────────────────────────────────────────────────────────────────────────

/** The standard card surface. Everything that holds content sits on one. */
export const SURFACE =
  "rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";

/** A page's outermost background. */
export const PAGE_BG = "min-h-screen bg-slate-50 dark:bg-slate-950";

/** Small mono label above a heading. Sets the section's colour tone. */
export function Eyebrow({
  children,
  tone = "blue",
  className = "",
}: {
  children: ReactNode;
  tone?: "blue" | "emerald" | "slate";
  className?: string;
}) {
  const tones = {
    blue: "text-blue-600 dark:text-blue-400",
    emerald: "text-emerald-700 dark:text-emerald-400",
    slate: "text-slate-400",
  };
  return (
    <p
      className={`font-mono text-[11px] font-bold uppercase tracking-[0.18em] ${tones[tone]} ${className}`}
    >
      {children}
    </p>
  );
}

/**
 * The top of every page below the header: eyebrow, title, one line of purpose,
 * and the page's own actions on the right.
 *
 * `purpose` is not decoration — a page whose one-line purpose is hard to write
 * is a page doing too many things, and this component is where that shows up.
 */
export function PageHeader({
  eyebrow,
  title,
  purpose,
  actions,
  className = "",
}: {
  eyebrow?: string;
  title: string;
  purpose?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div className="min-w-0">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-balance text-slate-900 sm:text-3xl dark:text-white">
          {title}
        </h1>
        {purpose ? (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {purpose}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/** A section heading inside a page. Same rhythm as PageHeader, one step down. */
export function SectionHeading({
  eyebrow,
  title,
  purpose,
  actions,
  tone = "blue",
}: {
  eyebrow?: string;
  title: string;
  purpose?: string;
  actions?: ReactNode;
  tone?: "blue" | "emerald" | "slate";
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow ? <Eyebrow tone={tone}>{eyebrow}</Eyebrow> : null}
        <h2 className="mt-2 text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
          {title}
        </h2>
        {purpose ? (
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{purpose}</p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/**
 * A number worth showing. `href` makes the whole tile a link — prefer it:
 * a figure a user can't act on is decoration, and this dashboard has none.
 *
 * `tone="live"` is emerald and reserved for figures that change hour to hour
 * (confirmed today, visits done). Everything else is neutral.
 */
export function StatTile({
  value,
  label,
  sub,
  href,
  tone = "neutral",
  icon,
}: {
  value: ReactNode;
  label: string;
  sub?: string;
  href?: string;
  tone?: "neutral" | "live" | "warn";
  icon?: ReactNode;
}) {
  const valueTone = {
    neutral: "text-slate-900 dark:text-white",
    live: "text-emerald-600 dark:text-emerald-400",
    warn: "text-amber-600 dark:text-amber-400",
  }[tone];

  const body = (
    <>
      {icon ? (
        <div className="mb-2 inline-grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          {icon}
        </div>
      ) : null}
      <div className={`text-2xl font-bold tracking-tight sm:text-3xl ${valueTone}`}>
        {value}
      </div>
      <div className="mt-0.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
        {label}
      </div>
      {sub ? (
        <div className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{sub}</div>
      ) : null}
    </>
  );

  const cls = `${SURFACE} p-4`;
  return href ? (
    <Link href={href} className={`mc-card-hover ${cls} block hover:border-blue-400 hover:shadow-md`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/** A pill tab bar. One selected tab, always — never a state with none. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className = "",
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode }[];
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={`flex w-max max-w-full gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.value)}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition ${
              on
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * The honest zero state. It always says what to do next — an empty screen with
 * only "No results" is a dead end, and a dead end on a directory is an exit.
 */
export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon?: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className={`${SURFACE} px-6 py-14 text-center`}>
      {icon ? (
        <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
          {icon}
        </div>
      ) : null}
      <p className="font-bold text-slate-900 dark:text-white">{title}</p>
      {body ? (
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          {body}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

/** Loading placeholder shaped like the thing that will replace it. */
export function CardSkeleton({ className = "h-64" }: { className?: string }) {
  return (
    <div className={`${SURFACE} animate-pulse ${className}`} aria-hidden />
  );
}

/** A filter <select> that matches the rest of the kit. */
export const SELECT_CLS =
  "h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200";

/** Buttons. Three weights, no more — anything else is a special case that
 *  should justify itself in review rather than in a class string. */
export const BTN_PRIMARY =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-50";

export const BTN_SECONDARY =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200";

export const BTN_GHOST =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-white";

/** A removable filter chip — shows the user what is narrowing their view.
 *  Filters the user can't see are filters they think are a bug. */
export function FilterChip({
  label,
  value,
  onClear,
}: {
  label: string;
  value: string;
  onClear: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 py-1 pl-3 pr-1 text-xs font-semibold text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300">
      <span className="text-blue-500/70 dark:text-blue-400/70">{label}:</span>
      {value}
      <button
        type="button"
        onClick={onClear}
        aria-label={`Clear ${label} filter`}
        className="grid h-5 w-5 place-items-center rounded-full text-blue-500 transition hover:bg-blue-200 hover:text-blue-900 dark:hover:bg-blue-900"
      >
        ×
      </button>
    </span>
  );
}
