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
