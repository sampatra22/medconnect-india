"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, CornerDownLeft } from "lucide-react";
import { CompactStatus } from "@/components/doctor-status";
import { MIN_QUERY } from "@/lib/doctor-suggest";
import { track } from "@/lib/track";

// ─────────────────────────────────────────────────────────────────────────────
// The doctor search bar — one component, every entry point.
//
// A directory's search box is the product. Someone arrives knowing a name and
// nothing else; every extra step between typing it and seeing whether that
// doctor is sitting right now is a step where they leave. So: five rows, each
// answering "is this the person, and are they in?", and one tap to the profile.
//
// Three deliberate choices:
//
// 1. It is a REAL <form action="/doctors" method="GET">. With JavaScript off,
//    slow, or still loading — the case on a 4G phone between chambers — typing
//    and pressing Enter still lands on the directory. The dropdown is an
//    enhancement layered on a thing that already works.
// 2. Suggestions carry LIVE STATUS, rendered through the shared badge. This is
//    the one thing a generic listings site structurally cannot copy: it needs
//    people in chambers reporting, which is exactly what the MR network is.
// 3. Keyboard and screen readers are first-class (combobox/listbox ARIA, ↑ ↓
//    Enter Esc), because a receptionist doing this fifty times a day will
//    never touch the mouse.
// ─────────────────────────────────────────────────────────────────────────────

export type Suggestion = {
  id: string;
  slug: string;
  name: string;
  specialty: string;
  area: string;
  hospital: string;
  status: string;
  status_updated_at: string | null;
  status_updated_by_role: string | null;
  consultation_timing: string | null;
  timetable: Record<string, string> | null;
};

export type DoctorSearchProps = {
  /** Controlled value. Omit to let the component own its own state. */
  value?: string;
  onValueChange?: (v: string) => void;
  defaultValue?: string;
  /** "hero" = big landing-page bar with a Search button. "inline" = compact
   *  field that sits in the directory's filter row. */
  variant?: "hero" | "inline";
  placeholder?: string;
  /** Directory page filters in place, so it suppresses the form navigation. */
  submitNavigates?: boolean;
  className?: string;
  autoFocus?: boolean;
};

/** Bold the part of the name the person actually typed — the same cue every
 *  search engine uses to say "yes, this is the one you meant".
 *  The query is regex-escaped: names are ours, but the pattern is the user's. */
function Highlight({ text, query }: { text: string; query: string }) {
  const tokens = query
    .split(/[^a-zA-Z0-9]+/)
    .filter((t) => t.length >= 2)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (tokens.length === 0) return <>{text}</>;

  // One capture group ⇒ split() alternates [text, match, text, match, …], so
  // odd indices are exactly the matched runs. No second comparison to get wrong.
  const parts = text.split(new RegExp(`(${tokens.join("|")})`, "ig"));
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <b key={i} className="font-bold text-blue-700 dark:text-blue-300">
            {p}
          </b>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

export function DoctorSearch({
  value,
  onValueChange,
  defaultValue = "",
  variant = "hero",
  placeholder = "Search doctor by name, specialty or hospital…",
  submitNavigates = true,
  className = "",
  autoFocus = false,
}: DoctorSearchProps) {
  const router = useRouter();
  const [inner, setInner] = useState(defaultValue);
  const q = value ?? inner;
  const setQ = (v: string) => {
    if (value === undefined) setInner(v);
    onValueChange?.(v);
  };

  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  // -1 = nothing highlighted; Enter then means "search", not "open row 1".
  // Never auto-highlight the first row: a stray Enter must not send someone to
  // a doctor they never chose.
  const [active, setActive] = useState(-1);
  // The query the current `items` belong to — used to hide the "no matches"
  // line while results for what is on screen are still in flight.
  const [resultsFor, setResultsFor] = useState("");

  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  // Guards against a slow early keystroke's response overwriting a newer one.
  const reqId = useRef(0);
  const listId = useId();

  // Close when focus or a tap leaves the whole control — not merely the input,
  // or tapping a row would dismiss the list before the tap landed.
  useEffect(() => {
    function onDown(e: MouseEvent | TouchEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
        setActive(-1);
      }
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, []);

  // Debounced lookup. 180ms is under the ~200ms that reads as "instant" while
  // still collapsing a burst of typing into one request.
  useEffect(() => {
    const term = q.trim();
    if (term.length < MIN_QUERY) {
      setItems([]);
      setLoading(false);
      setResultsFor("");
      return;
    }
    const id = ++reqId.current;
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/doctors/suggest?q=${encodeURIComponent(term)}`);
        const data = res.ok ? await res.json() : { suggestions: [] };
        if (id !== reqId.current) return; // a newer keystroke already won
        setItems(data.suggestions ?? []);
        setResultsFor(term);
        setActive(-1);
      } catch {
        if (id === reqId.current) setItems([]);
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    }, 180);
    return () => clearTimeout(t);
  }, [q]);

  // Keep the highlighted row in view when arrowing past the fold on a phone.
  useEffect(() => {
    if (active < 0 || !listRef.current) return;
    listRef.current.querySelectorAll("li")[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function goToDoctor(s: Suggestion) {
    track("suggest_pick");
    setOpen(false);
    setActive(-1);
    router.push(`/doctors/${s.slug}`);
  }

  function submitSearch() {
    setOpen(false);
    setActive(-1);
    if (submitNavigates) router.push(`/doctors?q=${encodeURIComponent(q.trim())}`);
  }

  const term = q.trim();
  const showList = open && term.length >= MIN_QUERY;
  const showEmpty =
    showList && !loading && items.length === 0 && resultsFor === term;

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (items.length === 0) return;
      e.preventDefault();
      setOpen(true);
      setActive((i) => {
        const next = e.key === "ArrowDown" ? i + 1 : i - 1;
        // Wraps through -1, so arrowing back up returns you to your own text.
        if (next >= items.length) return -1;
        if (next < -1) return items.length - 1;
        return next;
      });
      return;
    }
    if (e.key === "Enter") {
      // A highlighted row wins; otherwise fall through to the form's own
      // submit, which works with or without JavaScript.
      if (active >= 0 && items[active]) {
        e.preventDefault();
        goToDoctor(items[active]);
      }
    }
  }

  const hero = variant === "hero";

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <form
        action="/doctors"
        method="GET"
        role="search"
        // Only runs when JavaScript is live. Without it, React never attaches
        // this and the browser performs the plain GET to /doctors?q=… — which
        // is the whole reason this is a real form and not a bare <input>.
        onSubmit={(e) => {
          e.preventDefault();
          submitSearch();
        }}
        className={
          hero
            ? "flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-md dark:border-slate-700 dark:bg-slate-900"
            : "flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-blue-400"
        }
      >
        <Search
          className={`shrink-0 text-slate-400 ${hero ? "ml-2 h-5 w-5" : "h-4 w-4"}`}
          aria-hidden
        />
        <input
          type="text"
          name="q"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          autoFocus={autoFocus}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-opt-${active}` : undefined}
          aria-label="Search doctors"
          className={
            hero
              ? "min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base dark:text-white"
              : "min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          }
        />
        {hero ? (
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Search
          </button>
        ) : null}
      </form>

      {showList ? (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
          <ul ref={listRef} id={listId} role="listbox" aria-label="Doctor suggestions">
            {items.map((s, i) => (
              <li
                key={s.id}
                id={`${listId}-opt-${i}`}
                role="option"
                aria-selected={i === active}
                // onMouseDown fires before the input blurs — without it the
                // list would close before the click registered.
                onMouseDown={(e) => {
                  e.preventDefault();
                  goToDoctor(s);
                }}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center gap-3 border-b border-slate-100 px-4 py-2.5 last:border-0 dark:border-slate-800 ${
                  i === active ? "bg-blue-50 dark:bg-slate-800" : ""
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    <Highlight text={s.name} query={term} />
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {[s.specialty, s.area || s.hospital].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <CompactStatus doctor={s} />
              </li>
            ))}

            {loading && items.length === 0 ? (
              <li className="px-4 py-3 text-sm text-slate-400">Searching…</li>
            ) : null}

            {showEmpty ? (
              <li className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                No doctor matches “{term}”.{" "}
                <span className="text-slate-400">
                  Try a surname, specialty or hospital.
                </span>
              </li>
            ) : null}
          </ul>

          {/* The escape hatch: whatever the five rows are, the full directory
              is always one tap away — the dropdown never becomes a dead end. */}
          {items.length > 0 || showEmpty ? (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                submitSearch();
              }}
              className="flex w-full items-center justify-between gap-2 bg-slate-50 px-4 py-2.5 text-left text-xs font-semibold text-blue-700 hover:bg-slate-100 dark:bg-slate-800/60 dark:text-blue-300 dark:hover:bg-slate-800"
            >
              <span className="inline-flex items-center gap-1.5">
                <ArrowRight className="h-3.5 w-3.5" />
                See all results for “{term}”
              </span>
              <span className="hidden items-center gap-1 text-[10px] font-medium text-slate-400 sm:inline-flex">
                <CornerDownLeft className="h-3 w-3" /> Enter
              </span>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
