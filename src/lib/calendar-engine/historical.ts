/**
 * Historical civil-calendar corrections for years when the engine's fixed
 * modern time zones differ from the calendar actually issued at the time.
 *
 * Sources (embedded override table — no extra runtime dependency):
 * - Chinese official almanacs / ytliu0 ChineseCalendar notes (HKO; 1914–1928
 *   Beijing local mean time ≈ UT+7:46; 1979 大寒)
 * - Vietnamese practice (Hồ Ngọc Đức): Chinese calendar through 1967, UTC+7
 *   from 1968 (Northern Vietnam); South kept UTC+8 until 1975
 * - KASI Korean month starts through 1911 (match the Chinese calendar)
 *
 * Japanese system: unchanged (UTC+9 throughout).
 *
 * Boundaries (no gaps / duplicates / impossible month lengths):
 * - Chinese month-start shifts move 初一 one day earlier; the previous month
 *   loses day 30 (29 days) and the corrected month gains one day (30 days),
 *   ending on the same Gregorian day as before.
 * - Vietnamese: Gregorian dates before 1968-01-01 use the corrected Chinese
 *   calendar; from 1968-01-01 use UTC+7. Traditional 1967/12/30 is rejected so
 *   1967/12 ends on 1968-01-28 and 1968/1/1 is 1968-01-29.
 * - Korean: while the Chinese traditional year of a date is ≤ 1911, use the
 *   Chinese month numbering (KASI-aligned); from traditional year 1912 keep
 *   UTC+9. At the 1911/12 → 1912/1 join both already agree.
 */

import type { CalendarSystem, GregorianDate, TraditionalDate } from "./types";

/** Official month-start Gregorian dates that differ from the UTC+8 engine. */
export interface MonthStartOverride {
  /** Traditional year of the month that starts on `start`. */
  year: number;
  month: number;
  leap: boolean;
  /** Official first day (YYYY-MM-DD). Engine places this month one day later. */
  start: string;
}

/**
 * Chinese month starts corrected to the almanac issued at the time
 * (1914–1928 Beijing local mean time ≈ UT+7:46).
 */
export const CN_MONTH_START_OVERRIDES: readonly MonthStartOverride[] = [
  { year: 1914, month: 10, leap: false, start: "1914-11-17" },
  { year: 1916, month: 1, leap: false, start: "1916-02-03" },
  { year: 1920, month: 10, leap: false, start: "1920-11-10" },
] as const;

/**
 * Korean KASI month starts through 1911 that differ from engine UTC+9.
 * Used for tests / documentation; runtime Korean historical path uses the
 * Chinese engine directly (same dates).
 */
export const KR_MONTH_START_OVERRIDES: readonly MonthStartOverride[] = [
  { year: 1903, month: 9, leap: false, start: "1903-10-20" },
  { year: 1903, month: 12, leap: false, start: "1904-01-17" },
  { year: 1904, month: 10, leap: false, start: "1904-11-07" },
  { year: 1905, month: 4, leap: false, start: "1905-05-04" },
  { year: 1907, month: 6, leap: false, start: "1907-07-10" },
  { year: 1908, month: 4, leap: false, start: "1908-04-30" },
  { year: 1909, month: 8, leap: false, start: "1909-09-14" },
  { year: 1911, month: 11, leap: false, start: "1911-12-20" },
] as const;

/**
 * Beijing local mean time (116°23′–116°28′E ≈ UTC+7:46), the civil basis of
 * the Chinese calendar in 1914–1928.
 */
export const BEIJING_MEAN_TIME_HOURS = 7 + 46 / 60;

/** Official solar-term civil date/time overrides (Chinese almanac). */
export interface SolarTermOverride {
  year: number;
  /** am-lich `allTietKhi` / getSolarTerms index. */
  index: number;
  date: string;
  /** HH:MM in `timeZone`; null when no reliable clock time can be given. */
  time: string | null;
  /** Offset in hours that `time` is expressed in. */
  timeZone: number;
}

/**
 * Chinese solar-term dates that differ from a pure UTC+8 rounding of the
 * modern ephemeris.
 *
 * - 1912 / 1913: the Shixian almanac used Beijing apparent solar time and its
 *   own solar theory, so no fixed UTC offset describes its clock time; only
 *   the date is given.
 * - 1917 / 1927 / 1928: ephemeris moment in Beijing local mean time.
 * - 1979: the almanac date; the moment falls within seconds of midnight UTC+8.
 */
export const CN_SOLAR_TERM_OVERRIDES: readonly SolarTermOverride[] = [
  { year: 1912, index: 16, date: "1912-11-23", time: null, timeZone: 8 }, // 小雪
  { year: 1913, index: 12, date: "1913-09-24", time: null, timeZone: 8 }, // 秋分
  { year: 1917, index: 17, date: "1917-12-07", time: "23:47", timeZone: BEIJING_MEAN_TIME_HOURS }, // 大雪
  { year: 1927, index: 11, date: "1927-09-08", time: "23:52", timeZone: BEIJING_MEAN_TIME_HOURS }, // 白露
  { year: 1928, index: 6, date: "1928-06-21", time: "23:53", timeZone: BEIJING_MEAN_TIME_HOURS }, // 夏至
  { year: 1979, index: 20, date: "1979-01-21", time: "00:00", timeZone: 8 }, // 大寒
] as const;

/** Vietnamese New Year 1968 under UTC+7. */
export const VI_NEW_YEAR_1968 = "1968-01-29";

/** First Gregorian day on which Vietnamese uses its own UTC+7 calendar. */
export const VI_UTC7_FROM = "1968-01-01";

/**
 * Korean historical KASI/Chinese month alignment applies while the Chinese
 * traditional year of the date is ≤ 1911. From traditional year 1912, UTC+9.
 */
export const KR_HISTORICAL_THROUGH_TRAD_YEAR = 1911;

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function ymdString(d: GregorianDate): string {
  return `${d.year}-${pad(d.month)}-${pad(d.day)}`;
}

export function parseYmdString(s: string): GregorianDate {
  const [y, m, d] = s.split("-").map(Number);
  return { year: y, month: m, day: d };
}

export function addDaysYmd(ymd: string, days: number): string {
  const g = parseYmdString(ymd);
  const dt = new Date(Date.UTC(g.year, g.month - 1, g.day + days));
  return ymdString({
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  });
}

export function compareYmd(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function utcDayNumber(ymd: string): number {
  const g = parseYmdString(ymd);
  return Date.UTC(g.year, g.month - 1, g.day) / 86400000;
}

type RawTraditional = {
  year: number;
  month: number;
  day: number;
  leap?: boolean;
};

type RawSolar = { year: number; month: number; day: number; date: string };

export type EngineTraditionalFn = (
  solarDate: string,
  opts: { country: "CN" | "KR" | "VN" | "JP"; lang: string; terms: string },
) => RawTraditional;

export type EngineGregorianFn = (
  traditional: { year: number; month: number; day: number; leap: boolean },
  opts: { country: "CN" | "KR" | "VN" | "JP" },
) => RawSolar;

/** Engine (uncorrected) month start = official start + 1 day. */
function engineStartForOverride(o: MonthStartOverride): string {
  return addDaysYmd(o.start, 1);
}

/**
 * Last Gregorian day of an overridden month: same end as the engine month,
 * while official length is engine length + 1.
 */
function overriddenMonthLastDay(
  o: MonthStartOverride,
  engineToGregorian: EngineGregorianFn,
  country: "CN" | "KR",
): string {
  const engStart = engineStartForOverride(o);
  let len = 29;
  try {
    engineToGregorian(
      { year: o.year, month: o.month, day: 30, leap: o.leap },
      { country },
    );
    len = 30;
  } catch {
    len = 29;
  }
  return addDaysYmd(engStart, len - 1);
}

function applyMonthStartsToTraditional(
  solarDate: string,
  raw: RawTraditional,
  overrides: readonly MonthStartOverride[],
  engineToGregorian: EngineGregorianFn,
  country: "CN" | "KR",
): RawTraditional {
  for (const o of overrides) {
    const last = overriddenMonthLastDay(o, engineToGregorian, country);
    if (compareYmd(solarDate, o.start) < 0 || compareYmd(solarDate, last) > 0) {
      continue;
    }
    const day = utcDayNumber(solarDate) - utcDayNumber(o.start) + 1;
    return { year: o.year, month: o.month, day, leap: o.leap };
  }
  return raw;
}

function applyMonthStartToGregorian(
  traditional: TraditionalDate,
  overrides: readonly MonthStartOverride[],
  engineToGregorian: EngineGregorianFn,
  country: "CN" | "KR",
): RawSolar | null {
  const hit = overrides.find(
    (o) =>
      o.year === traditional.year &&
      o.month === traditional.month &&
      o.leap === traditional.isLeapMonth,
  );
  if (!hit) return null;

  const last = overriddenMonthLastDay(hit, engineToGregorian, country);
  const officialLen = utcDayNumber(last) - utcDayNumber(hit.start) + 1;
  if (traditional.day < 1 || traditional.day > officialLen) {
    throw new Error("Invalid traditional date");
  }
  const date = addDaysYmd(hit.start, traditional.day - 1);
  const g = parseYmdString(date);
  return { year: g.year, month: g.month, day: g.day, date };
}

/**
 * Previous-month day 30 becomes invalid when the next month starts one day
 * early: the engine mapped that 三十 onto the official 初一 Gregorian date.
 */
function previousMonthLosesDay30(
  traditional: TraditionalDate,
  overrides: readonly MonthStartOverride[],
  engineToGregorian: EngineGregorianFn,
  country: "CN" | "KR",
): boolean {
  if (traditional.day !== 30) return false;
  for (const o of overrides) {
    let prevYear = o.year;
    let prevMonth = o.month - 1;
    let prevLeap = false;
    if (o.leap) {
      prevMonth = o.month;
      prevLeap = false;
    } else if (prevMonth < 1) {
      prevYear = o.year - 1;
      prevMonth = 12;
    }
    if (
      traditional.year !== prevYear ||
      traditional.month !== prevMonth ||
      traditional.isLeapMonth !== prevLeap
    ) {
      continue;
    }
    try {
      const eng = engineToGregorian(
        {
          year: traditional.year,
          month: traditional.month,
          day: 30,
          leap: traditional.isLeapMonth,
        },
        { country },
      );
      // Engine's 三十 lands on the official next-month 初一.
      return eng.date === o.start;
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * First Gregorian day of traditional year 1912 in the Chinese/Korean calendars
 * (both agree). From this day Korean stays on UTC+9.
 */
export const KR_UTC9_FROM = "1912-02-18";

/**
 * Which am-lich country to query before applying embedded Chinese overrides.
 */
export function baseCountryForGregorian(
  system: CalendarSystem,
  solarDate: string,
): "CN" | "KR" | "VN" | "JP" {
  if (system === "jp") return "JP";
  if (system === "cn") return "CN";
  if (system === "vi") {
    return compareYmd(solarDate, VI_UTC7_FROM) < 0 ? "CN" : "VN";
  }
  // Korean: traditional year ≤ 1911 follows Chinese/KASI month numbering.
  // 1912-02-18 is 正月初一 in both engines — safe UTC+9 switchover.
  return compareYmd(solarDate, KR_UTC9_FROM) < 0 ? "CN" : "KR";
}

export function baseCountryForTraditional(
  system: CalendarSystem,
  traditional: TraditionalDate,
): "CN" | "KR" | "VN" | "JP" {
  if (system === "jp") return "JP";
  if (system === "cn") return "CN";
  if (system === "vi") {
    return traditional.year >= 1968 ? "VN" : "CN";
  }
  return traditional.year <= KR_HISTORICAL_THROUGH_TRAD_YEAR ? "CN" : "KR";
}

export function monthStartOverridesFor(
  system: CalendarSystem,
  country: "CN" | "KR" | "VN" | "JP",
): readonly MonthStartOverride[] {
  if (system === "cn" || (system === "vi" && country === "CN")) {
    return CN_MONTH_START_OVERRIDES;
  }
  return [];
}

export function systemTimeZoneHours(system: CalendarSystem): number {
  if (system === "cn") return 8;
  if (system === "vi") return 7;
  return 9;
}

/**
 * Civil timezone hours used when solving solar-term moments.
 * Vietnamese years through 1967 follow the Chinese (UTC+8) issued calendar.
 */
export function solarTermTimeZoneHours(
  system: CalendarSystem,
  year: number,
): number {
  if (system === "vi" && year <= 1967) return 8;
  return systemTimeZoneHours(system);
}

export function correctTraditionalFromSolar(
  system: CalendarSystem,
  solarDate: string,
  engineToTraditional: EngineTraditionalFn,
  engineToGregorian: EngineGregorianFn,
): RawTraditional {
  const country = baseCountryForGregorian(system, solarDate);
  const raw = engineToTraditional(solarDate, {
    country,
    lang: "en",
    terms: "han",
  });
  const overrides = monthStartOverridesFor(system, country);
  const adjusted =
    overrides.length === 0
      ? raw
      : applyMonthStartsToTraditional(
          solarDate,
          raw,
          overrides,
          engineToGregorian,
          "CN",
        );

  return {
    year: adjusted.year,
    month: adjusted.month,
    day: adjusted.day,
    leap: Boolean(adjusted.leap),
  };
}

export function correctSolarFromTraditional(
  system: CalendarSystem,
  traditional: TraditionalDate,
  engineToGregorian: EngineGregorianFn,
): RawSolar {
  // Vietnamese 1967/12/30 would be 1968-01-29 under Chinese rules, but that
  // Gregorian day is already 1968 New Year under UTC+7. Reject it so the
  // 1967→1968 join stays continuous.
  if (
    system === "vi" &&
    traditional.year === 1967 &&
    traditional.month === 12 &&
    !traditional.isLeapMonth &&
    traditional.day === 30
  ) {
    throw new Error("Invalid traditional date");
  }

  const country = baseCountryForTraditional(system, traditional);
  const overrides = monthStartOverridesFor(system, country);

  if (overrides.length > 0) {
    if (previousMonthLosesDay30(traditional, overrides, engineToGregorian, "CN")) {
      throw new Error("Invalid traditional date");
    }
    const hit = applyMonthStartToGregorian(
      traditional,
      overrides,
      engineToGregorian,
      "CN",
    );
    if (hit) return hit;
  }

  return engineToGregorian(
    {
      year: traditional.year,
      month: traditional.month,
      day: traditional.day,
      leap: traditional.isLeapMonth || false,
    },
    { country },
  );
}

export function solarTermOverridesFor(
  system: CalendarSystem,
  year: number,
): SolarTermOverride[] {
  if (system === "cn" || (system === "vi" && year <= 1967)) {
    return CN_SOLAR_TERM_OVERRIDES.filter((o) => o.year === year);
  }
  return [];
}

/** `UTC+8`, or `UTC+7:46` when the offset is not a whole hour. */
export function formatUtcOffset(hours: number): string {
  const total = Math.round(Math.abs(hours) * 60);
  const minutes = total % 60;
  const sign = hours < 0 ? "-" : "+";
  return `UTC${sign}${Math.floor(total / 60)}${minutes ? `:${pad(minutes)}` : ""}`;
}

/** Apply date/time overrides to a computed solar-term list (same year). */
export function applySolarTermOverrides<
  T extends { index: number; date: string; time: string | null; timeZone: number },
>(system: CalendarSystem, year: number, terms: T[]): T[] {
  const overrides = solarTermOverridesFor(system, year);
  if (overrides.length === 0) return terms;
  const byIndex = new Map(overrides.map((o) => [o.index, o]));
  return terms.map((t) => {
    const o = byIndex.get(t.index);
    if (!o) return t;
    return { ...t, date: o.date, time: o.time, timeZone: o.timeZone };
  });
}
