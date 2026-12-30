import { addGregorianDays, getMonthLength, toGregorian } from "./adapter";
import { getDayStemBranchHanzi } from "./hanzi-display";
import type { CalendarSystem } from "./types";

/** A full day pillar (甲子) matches exactly; a single character matches the heavenly stem. */
export function dayPillarMatches(ymd: string, stemBranchOrStem: string): boolean {
  const pillar = getDayStemBranchHanzi(ymd);
  return stemBranchOrStem.length === 1
    ? pillar.startsWith(stemBranchOrStem)
    : pillar === stemBranchOrStem;
}

/** First day matching `stemBranchOrStem` after `startYmd`, or on it when not `exclusive`. */
export function findNextStemBranchDay(
  startYmd: string,
  stemBranchOrStem: string,
  exclusive = true,
): string {
  let ymd = exclusive ? addGregorianDays(startYmd, 1) : startYmd;
  // One full sexagenary cycle covers every reachable pillar.
  for (let i = 0; i < 60; i++) {
    if (dayPillarMatches(ymd, stemBranchOrStem)) return ymd;
    ymd = addGregorianDays(ymd, 1);
  }
  throw new Error(`No ${stemBranchOrStem} day after ${startYmd}`);
}

/**
 * First day of the regular (non-leap) traditional month with heavenly stem
 * `stem`. `skipDayOne` passes over a match on day 1 (Amami アラセツ).
 */
export function findFirstStemDayInTraditionalMonth(
  year: number,
  month: number,
  stem: string,
  system: CalendarSystem,
  skipDayOne = false,
): string {
  const first = toGregorian(
    { year, month, day: 1, isLeapMonth: false },
    system,
  ).date;
  const length = getMonthLength(year, month, false, system);
  for (let day = skipDayOne ? 2 : 1; day <= length; day++) {
    const ymd = addGregorianDays(first, day - 1);
    if (dayPillarMatches(ymd, stem)) return ymd;
  }
  throw new Error(`No ${stem} day in ${year}/${month}`);
}
