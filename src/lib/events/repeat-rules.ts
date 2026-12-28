import {
  getLeapMonth,
  hasDay30,
  toGregorian,
  traditionalDateExists,
} from "@/lib/calendar-engine";
import type {
  CalendarSystem,
  LeapMonthEventRule,
  LeapMonthRegularRule,
  MissingDay30Rule,
  TraditionalDate,
} from "@/lib/calendar-engine";

export interface RepeatResolutionInput {
  /** Template traditional date of the event */
  template: TraditionalDate;
  /** Target traditional year to resolve into */
  targetYear: number;
  system: CalendarSystem;
  missingDay30?: MissingDay30Rule;
  leapMonthRegular?: LeapMonthRegularRule;
  leapMonthEvent?: LeapMonthEventRule;
}

export interface ResolvedOccurrence {
  traditional: TraditionalDate;
  gregorian: string;
}

/**
 * Resolve a yearly traditional repeat into concrete Gregorian date(s)
 * for a target traditional year, applying special date rules.
 */
export function resolveYearlyOccurrences(
  input: RepeatResolutionInput,
): ResolvedOccurrence[] {
  const {
    template,
    targetYear,
    system,
    missingDay30 = "advance29",
    leapMonthRegular = "regularOnly",
    leapMonthEvent = "preferLeap",
  } = input;

  const leap = getLeapMonth(targetYear, system);
  const results: ResolvedOccurrence[] = [];

  const pushIfExists = (t: TraditionalDate) => {
    let candidate = { ...t };
    if (candidate.day === 30 && !hasDay30(candidate.year, candidate.month, candidate.isLeapMonth, system)) {
      if (missingDay30 === "skip") return;
      if (missingDay30 === "advance29") {
        candidate = { ...candidate, day: 29 };
      } else if (missingDay30 === "defer1") {
        // Defer to next month day 1
        const next = nextTraditionalMonth(candidate.year, candidate.month, candidate.isLeapMonth, leap);
        candidate = {
          year: next.year,
          month: next.month,
          day: 1,
          isLeapMonth: next.isLeapMonth,
        };
      }
    }
    if (!traditionalDateExists(candidate, system)) return;
    const g = toGregorian(candidate, system);
    results.push({ traditional: candidate, gregorian: g.date });
  };

  if (template.isLeapMonth) {
    // Event originally set on a leap month
    if (leap === template.month) {
      if (leapMonthEvent === "leapOnly" || leapMonthEvent === "preferLeap") {
        pushIfExists({
          year: targetYear,
          month: template.month,
          day: template.day,
          isLeapMonth: true,
        });
      }
      if (leapMonthEvent === "bothInLeapYear") {
        pushIfExists({
          year: targetYear,
          month: template.month,
          day: template.day,
          isLeapMonth: false,
        });
        pushIfExists({
          year: targetYear,
          month: template.month,
          day: template.day,
          isLeapMonth: true,
        });
      }
    } else {
      // Non-leap year
      if (leapMonthEvent === "preferLeap" || leapMonthEvent === "bothInLeapYear") {
        pushIfExists({
          year: targetYear,
          month: template.month,
          day: template.day,
          isLeapMonth: false,
        });
      }
      // leapOnly → skip in non-leap years
    }
    return dedupe(results);
  }

  // Regular (non-leap) template date
  if (leap === template.month) {
    if (leapMonthRegular === "regularOnly" || leapMonthRegular === "both") {
      pushIfExists({
        year: targetYear,
        month: template.month,
        day: template.day,
        isLeapMonth: false,
      });
    }
    if (leapMonthRegular === "leapOnly" || leapMonthRegular === "both") {
      pushIfExists({
        year: targetYear,
        month: template.month,
        day: template.day,
        isLeapMonth: true,
      });
    }
  } else {
    pushIfExists({
      year: targetYear,
      month: template.month,
      day: template.day,
      isLeapMonth: false,
    });
  }

  return dedupe(results);
}

function nextTraditionalMonth(
  year: number,
  month: number,
  isLeapMonth: boolean,
  leapMonth: number | null,
): { year: number; month: number; isLeapMonth: boolean } {
  if (!isLeapMonth && leapMonth === month) {
    return { year, month, isLeapMonth: true };
  }
  if (month === 12) return { year: year + 1, month: 1, isLeapMonth: false };
  return { year, month: month + 1, isLeapMonth: false };
}

function dedupe(list: ResolvedOccurrence[]): ResolvedOccurrence[] {
  const seen = new Set<string>();
  return list.filter((o) => {
    if (seen.has(o.gregorian)) return false;
    seen.add(o.gregorian);
    return true;
  });
}

/** Expand yearly traditional repeats across Gregorian years [startYear, endYear] */
export function expandYearlyRange(
  template: TraditionalDate,
  system: CalendarSystem,
  startGregorianYear: number,
  endGregorianYear: number,
  rules?: Pick<
    RepeatResolutionInput,
    "missingDay30" | "leapMonthRegular" | "leapMonthEvent"
  >,
): ResolvedOccurrence[] {
  const out: ResolvedOccurrence[] = [];
  // Traditional years roughly cover gregorian ±1
  for (let ty = startGregorianYear - 1; ty <= endGregorianYear + 1; ty++) {
    const occ = resolveYearlyOccurrences({
      template,
      targetYear: ty,
      system,
      ...rules,
    });
    for (const o of occ) {
      const y = Number(o.gregorian.slice(0, 4));
      if (y >= startGregorianYear && y <= endGregorianYear) out.push(o);
    }
  }
  return dedupe(out);
}

/** Advance one traditional month, including leap-month slots. */
export function nextTraditionalMonthSlot(
  year: number,
  month: number,
  isLeapMonth: boolean,
  system: CalendarSystem,
): { year: number; month: number; isLeapMonth: boolean } {
  const leap = getLeapMonth(year, system);
  if (!isLeapMonth && leap === month) {
    return { year, month, isLeapMonth: true };
  }
  if (month === 12) return { year: year + 1, month: 1, isLeapMonth: false };
  return { year, month: month + 1, isLeapMonth: false };
}

function monthSlotKey(
  year: number,
  month: number,
  isLeapMonth: boolean,
): number {
  return year * 30 + month * 2 + (isLeapMonth ? 1 : 0);
}

/**
 * Resolve one concrete traditional day inside a month slot, applying
 * missing-day-30 rules. Returns null when the day is skipped or absent.
 */
export function resolveDayInMonthSlot(
  year: number,
  month: number,
  isLeapMonth: boolean,
  day: number,
  system: CalendarSystem,
  missingDay30: MissingDay30Rule = "advance29",
): ResolvedOccurrence | null {
  let candidate: TraditionalDate = { year, month, day, isLeapMonth };
  if (
    candidate.day === 30 &&
    !hasDay30(candidate.year, candidate.month, candidate.isLeapMonth, system)
  ) {
    if (missingDay30 === "skip") return null;
    if (missingDay30 === "advance29") {
      candidate = { ...candidate, day: 29 };
    } else if (missingDay30 === "defer1") {
      const leap = getLeapMonth(candidate.year, system);
      const next = nextTraditionalMonth(
        candidate.year,
        candidate.month,
        candidate.isLeapMonth,
        leap,
      );
      candidate = {
        year: next.year,
        month: next.month,
        day: 1,
        isLeapMonth: next.isLeapMonth,
      };
    }
  }
  if (!traditionalDateExists(candidate, system)) return null;
  const g = toGregorian(candidate, system);
  return { traditional: candidate, gregorian: g.date };
}

/**
 * Expand monthly traditional repeats for `years` traditional years starting
 * from the chosen traditional year/month (inclusive), ending before the same
 * month slot `years` later. Includes leap-month slots so dates match the app.
 */
export function expandMonthlyFromStart(
  templateDay: number,
  start: Pick<TraditionalDate, "year" | "month" | "isLeapMonth">,
  system: CalendarSystem,
  years = 10,
  missingDay30: MissingDay30Rule = "advance29",
): ResolvedOccurrence[] {
  const out: ResolvedOccurrence[] = [];
  const endKey = monthSlotKey(start.year + years, start.month, start.isLeapMonth);
  let cur = {
    year: start.year,
    month: start.month,
    isLeapMonth: start.isLeapMonth,
  };
  // Safety cap: ~13 months/year * years + buffer
  const maxSteps = years * 14 + 4;
  for (let i = 0; i < maxSteps; i++) {
    if (monthSlotKey(cur.year, cur.month, cur.isLeapMonth) >= endKey) break;
    const occ = resolveDayInMonthSlot(
      cur.year,
      cur.month,
      cur.isLeapMonth,
      templateDay,
      system,
      missingDay30,
    );
    if (occ) out.push(occ);
    cur = nextTraditionalMonthSlot(cur.year, cur.month, cur.isLeapMonth, system);
  }
  return dedupe(out);
}

/**
 * Occurrences for a one-shot system-calendar import, always starting from the
 * event's chosen traditional date (not from "today").
 *
 * - none → that single Gregorian date
 * - yearlyTraditional → traditional years [Y, Y+years-1]
 * - monthlyTraditional → every traditional month slot in [start, start+years)
 *
 * Prefer `expandSystemSyncOccurrences` from `repeat-end.ts` when end-repeat
 * fields may be set; this unbound helper remains for the never path and tests.
 */
export function expandSystemSyncOccurrencesUnbounded(
  input: {
    traditional: TraditionalDate;
    repeat: "none" | "yearlyTraditional" | "monthlyTraditional";
    gregorianDate?: string;
    missingDay30?: MissingDay30Rule;
    leapMonthRegular?: LeapMonthRegularRule;
    leapMonthEvent?: LeapMonthEventRule;
  },
  system: CalendarSystem,
  years = 10,
): ResolvedOccurrence[] {
  const { traditional, repeat } = input;
  if (repeat === "none") {
    if (input.gregorianDate) {
      return [{ traditional, gregorian: input.gregorianDate }];
    }
    if (!traditionalDateExists(traditional, system)) return [];
    return [
      {
        traditional,
        gregorian: toGregorian(traditional, system).date,
      },
    ];
  }

  if (repeat === "yearlyTraditional") {
    const out: ResolvedOccurrence[] = [];
    const startYear = traditional.year;
    const endYear = startYear + years - 1;
    for (let ty = startYear; ty <= endYear; ty++) {
      out.push(
        ...resolveYearlyOccurrences({
          template: traditional,
          targetYear: ty,
          system,
          missingDay30: input.missingDay30,
          leapMonthRegular: input.leapMonthRegular,
          leapMonthEvent: input.leapMonthEvent,
        }),
      );
    }
    return dedupe(out);
  }

  return expandMonthlyFromStart(
    traditional.day,
    traditional,
    system,
    years,
    input.missingDay30 ?? "advance29",
  );
}

/** @deprecated Use the end-aware export from repeat-end.ts */
export const expandSystemSyncOccurrences =
  expandSystemSyncOccurrencesUnbounded;
