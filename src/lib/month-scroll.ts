import {
  monthsInTraditionalYear,
  TRADITIONAL_YEAR_MAX,
  TRADITIONAL_YEAR_MIN,
  type CalendarSystem,
} from "@/lib/calendar-engine";

/** Traditional month identity used by month-view scroll chrome. */
export type TraditionalMonthKey = {
  year: number;
  month: number;
  isLeapMonth: boolean;
};

export function sameTraditionalMonth(
  a: TraditionalMonthKey,
  b: TraditionalMonthKey,
): boolean {
  return (
    a.year === b.year && a.month === b.month && a.isLeapMonth === b.isLeapMonth
  );
}

/** True when two month windows list the same traditional months in order. */
export function sameTraditionalMonthWindow(
  a: TraditionalMonthKey[],
  b: TraditionalMonthKey[],
): boolean {
  return (
    a.length === b.length &&
    a.every((month, i) => sameTraditionalMonth(month, b[i]!))
  );
}

/**
 * Reconcile the live month-view window with a freshly built navigation window.
 *
 * - Different content (including an infinite-scroll-expanded list) → `next`.
 * - Same content on the initial mount reconcile → keep `prev` identity so an
 *   in-flight focus scroll is not cleaned up mid-flight (year→month, PR #40).
 * - Same content on a later intentional navigation (Today / re-tap) → return
 *   `next` (new identity) so focus-scroll runs after this commit. Do not also
 *   key focus-scroll on `scrollToken`, or it races the blocks reset and
 *   consumes the pending flag against the old DOM.
 */
export function reconcileTraditionalMonthWindow(
  prev: TraditionalMonthKey[],
  next: TraditionalMonthKey[],
  options: { forceRemount: boolean },
): TraditionalMonthKey[] {
  if (!sameTraditionalMonthWindow(prev, next)) return next;
  return options.forceRemount ? next : prev;
}

export function traditionalMonthKey(m: TraditionalMonthKey): string {
  return `${m.year}-${m.month}-${m.isLeapMonth ? 1 : 0}`;
}

export function parseTraditionalMonthKey(
  key: string | undefined | null,
): TraditionalMonthKey | null {
  if (!key) return null;
  const [ys, ms, ls] = key.split("-");
  const year = Number(ys);
  const month = Number(ms);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return null;
  return { year, month, isLeapMonth: ls === "1" };
}

type SectionGeom = { key: string; top: number; bottom: number };
type StickyGeom = { key: string; top: number };

/**
 * Prefer the month whose sticky label is pinned at the scroller top (iOS-like).
 * Falls back to largest visible area in the top band when no label is stuck
 * (e.g. Today scrollIntoView({ block: "center" }) leaves the sticky mid-viewport).
 */
export function pickVisibleMonthKey(
  sections: SectionGeom[],
  viewportTop: number,
  viewportBottom: number,
  stickies: StickyGeom[] = [],
  topBandRatio = 0.55,
): string | null {
  if (sections.length === 0) return null;

  // Sticky label stuck at the top of the scrollport.
  let stuckKey: string | null = null;
  for (const sticky of stickies) {
    if (Math.abs(sticky.top - viewportTop) <= 4) {
      const section = sections.find((s) => s.key === sticky.key);
      if (section && section.bottom > viewportTop + 24) {
        stuckKey = sticky.key;
      }
    }
  }
  if (stuckKey) return stuckKey;

  const bandBottom =
    viewportTop + Math.max(1, (viewportBottom - viewportTop) * topBandRatio);

  let bestKey: string | null = null;
  let bestArea = -1;
  for (const section of sections) {
    const visibleTop = Math.max(section.top, viewportTop);
    const visibleBottom = Math.min(section.bottom, bandBottom);
    const area = Math.max(0, visibleBottom - visibleTop);
    if (area > bestArea) {
      bestArea = area;
      bestKey = section.key;
    }
  }
  if (bestKey && bestArea > 0) return bestKey;

  bestKey = null;
  bestArea = -1;
  for (const section of sections) {
    const visibleTop = Math.max(section.top, viewportTop);
    const visibleBottom = Math.min(section.bottom, viewportBottom);
    const area = Math.max(0, visibleBottom - visibleTop);
    if (area > bestArea) {
      bestArea = area;
      bestKey = section.key;
    }
  }
  if (bestKey && bestArea > 0) return bestKey;
  return sections[sections.length - 1]?.key ?? null;
}

/** Previous traditional month within 1900–2100, or null at the floor. */
export function previousTraditionalMonth(
  key: TraditionalMonthKey,
  system: CalendarSystem,
): TraditionalMonthKey | null {
  const months = monthsInTraditionalYear(key.year, system);
  const idx = months.findIndex(
    (m) => m.month === key.month && m.isLeapMonth === key.isLeapMonth,
  );
  if (idx > 0) {
    return { year: key.year, ...months[idx - 1] };
  }
  if (key.year <= TRADITIONAL_YEAR_MIN) return null;
  const prev = monthsInTraditionalYear(key.year - 1, system);
  const last = prev[prev.length - 1];
  if (!last) return null;
  return { year: key.year - 1, ...last };
}

/** Next traditional month within 1900–2100, or null at the ceiling. */
export function nextTraditionalMonth(
  key: TraditionalMonthKey,
  system: CalendarSystem,
): TraditionalMonthKey | null {
  const months = monthsInTraditionalYear(key.year, system);
  const idx = months.findIndex(
    (m) => m.month === key.month && m.isLeapMonth === key.isLeapMonth,
  );
  if (idx >= 0 && idx < months.length - 1) {
    return { year: key.year, ...months[idx + 1] };
  }
  if (key.year >= TRADITIONAL_YEAR_MAX) return null;
  const next = monthsInTraditionalYear(key.year + 1, system);
  const first = next[0];
  if (!first) return null;
  return { year: key.year + 1, ...first };
}

/**
 * Build a contiguous traditional-month window around `center`
 * (`before` months earlier + center + `after` months later), clamped to 1900–2100.
 */
export function buildTraditionalMonthWindow(
  center: TraditionalMonthKey,
  system: CalendarSystem,
  before = 2,
  after = 3,
): TraditionalMonthKey[] {
  const out: TraditionalMonthKey[] = [center];
  let cursor = center;
  for (let i = 0; i < before; i++) {
    const prev = previousTraditionalMonth(cursor, system);
    if (!prev) break;
    out.unshift(prev);
    cursor = prev;
  }
  cursor = center;
  for (let i = 0; i < after; i++) {
    const next = nextTraditionalMonth(cursor, system);
    if (!next) break;
    out.push(next);
    cursor = next;
  }
  return out;
}

/** Prepend up to `count` earlier months (no duplicates). */
export function prependTraditionalMonths(
  blocks: TraditionalMonthKey[],
  system: CalendarSystem,
  count: number,
): TraditionalMonthKey[] {
  if (blocks.length === 0 || count <= 0) return blocks;
  const added: TraditionalMonthKey[] = [];
  let cursor = blocks[0];
  for (let i = 0; i < count; i++) {
    const prev = previousTraditionalMonth(cursor, system);
    if (!prev) break;
    added.unshift(prev);
    cursor = prev;
  }
  return added.length ? [...added, ...blocks] : blocks;
}

/** Append up to `count` later months (no duplicates). */
export function appendTraditionalMonths(
  blocks: TraditionalMonthKey[],
  system: CalendarSystem,
  count: number,
): TraditionalMonthKey[] {
  if (blocks.length === 0 || count <= 0) return blocks;
  const added: TraditionalMonthKey[] = [];
  let cursor = blocks[blocks.length - 1];
  for (let i = 0; i < count; i++) {
    const next = nextTraditionalMonth(cursor, system);
    if (!next) break;
    added.push(next);
    cursor = next;
  }
  return added.length ? [...blocks, ...added] : blocks;
}

/**
 * Year YearView should open on when leaving month view via the back chrome.
 * Matches the stem-branch year shown on that button (visible month first).
 */
export function resolveYearViewFocusYear(
  visibleMonthYear: number | undefined,
  focusYear: number | undefined,
  todayYear: number,
): number {
  return visibleMonthYear ?? focusYear ?? todayYear;
}

/**
 * Initial scroll target inside YearView for a focus year.
 * Same traditional year as today → today's month chip; otherwise the year block.
 */
export function yearViewScrollTarget(
  focusYear: number,
  todayYear: number,
): "today" | "year" {
  return focusYear === todayYear ? "today" : "year";
}

/**
 * Delta to add to a scroller's scrollTop so `target` lands at block start/center.
 * Used instead of scrollIntoView so landing does not depend on browser support:
 * if that scroll never lands, scrollTop stays 0 and the earlier year is shown.
 */
export function scrollDeltaToChild(
  scrollerTop: number,
  scrollerClientHeight: number,
  targetTop: number,
  targetHeight: number,
  block: "start" | "center",
): number {
  if (block === "center") {
    return (
      targetTop -
      scrollerTop -
      scrollerClientHeight / 2 +
      targetHeight / 2
    );
  }
  return targetTop - scrollerTop;
}

/**
 * Last year YearView can render. Traditional year 2100 runs into Gregorian 2101,
 * which the engine rejects, so listing it would crash the view.
 */
export const YEAR_VIEW_MAX = TRADITIONAL_YEAR_MAX - 1;

/** Year window around `center` within 1900–2099. */
export function buildYearWindow(
  centerYear: number,
  before = 1,
  after = 1,
): number[] {
  const y = Math.min(
    YEAR_VIEW_MAX,
    Math.max(TRADITIONAL_YEAR_MIN, centerYear),
  );
  const start = Math.max(TRADITIONAL_YEAR_MIN, y - before);
  const end = Math.min(YEAR_VIEW_MAX, y + after);
  const out: number[] = [];
  for (let i = start; i <= end; i++) out.push(i);
  return out;
}

export function prependYears(years: number[], count: number): number[] {
  if (years.length === 0 || count <= 0) return years;
  const first = years[0];
  const added: number[] = [];
  for (let i = 1; i <= count; i++) {
    const y = first - i;
    if (y < TRADITIONAL_YEAR_MIN) break;
    added.unshift(y);
  }
  return added.length ? [...added, ...years] : years;
}

export function appendYears(years: number[], count: number): number[] {
  if (years.length === 0 || count <= 0) return years;
  const last = years[years.length - 1];
  const added: number[] = [];
  for (let i = 1; i <= count; i++) {
    const y = last + i;
    if (y > YEAR_VIEW_MAX) break;
    added.push(y);
  }
  return added.length ? [...years, ...added] : years;
}
