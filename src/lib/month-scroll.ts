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
