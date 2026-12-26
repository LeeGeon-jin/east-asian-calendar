import { yearPillar } from "@nhatnguyet/am-lich";
import type { AppLocale, CalendarSystem } from "./types";
import {
  formatTraditionalDay,
  formatTraditionalMonth,
  getLeapMonth,
  getMonthLength,
  monthsInTraditionalYear,
  parseYmd,
  toGregorian,
} from "./adapter";

/** Engine-supported traditional year span (@nhatnguyet/am-lich YEAR_RANGE). */
export const TRADITIONAL_YEAR_MIN = 1900;
export const TRADITIONAL_YEAR_MAX = 2100;

/** Gregorian year span matching the traditional engine window. */
export const GREGORIAN_YEAR_MIN = 1900;
export const GREGORIAN_YEAR_MAX = 2100;

const KO_STEMS = [
  "갑",
  "을",
  "병",
  "정",
  "무",
  "기",
  "경",
  "신",
  "임",
  "계",
] as const;

const KO_BRANCHES = [
  "자",
  "축",
  "인",
  "묘",
  "진",
  "사",
  "오",
  "미",
  "신",
  "유",
  "술",
  "해",
] as const;

/** Gan-Zhi first, Gregorian year in parentheses — for year `<select>` options. */
export function formatYearOptionLabel(
  year: number,
  locale: AppLocale,
): string {
  if (locale === "zh-CN" || locale === "zh-TW" || locale === "ja") {
    const label = yearPillar(year, { lang: "zh", terms: "han" }).label;
    return `${label}年（${year}）`;
  }
  if (locale === "vi") {
    const label = yearPillar(year, { lang: "vi" }).label;
    return `${label} (${year})`;
  }
  if (locale === "ko") {
    const p = yearPillar(year, { lang: "zh", terms: "han" });
    const stem = KO_STEMS[p.stemIndex] ?? "";
    const branch = KO_BRANCHES[p.branchIndex] ?? "";
    return `${stem}${branch}년 (${year})`;
  }
  const label = yearPillar(year, { lang: "en", terms: "pinyin" }).label.replace(
    " ",
    "-",
  );
  return `${label} (${year})`;
}

export function listYearOptions(locale: AppLocale): Array<{
  year: number;
  label: string;
}> {
  const out: Array<{ year: number; label: string }> = [];
  for (let y = TRADITIONAL_YEAR_MIN; y <= TRADITIONAL_YEAR_MAX; y++) {
    out.push({ year: y, label: formatYearOptionLabel(y, locale) });
  }
  return out;
}

export function listMonthOptions(
  year: number,
  system: CalendarSystem,
  locale: AppLocale,
): Array<{ month: number; isLeapMonth: boolean; label: string; value: string }> {
  return monthsInTraditionalYear(year, system).map((m) => ({
    month: m.month,
    isLeapMonth: m.isLeapMonth,
    label: formatTraditionalMonth(m.month, m.isLeapMonth, locale),
    value: encodeMonthValue(m.month, m.isLeapMonth),
  }));
}

export function listDayOptions(
  year: number,
  month: number,
  isLeapMonth: boolean,
  system: CalendarSystem,
  locale: AppLocale,
): Array<{ day: number; label: string }> {
  const length = getMonthLength(year, month, isLeapMonth, system);
  const out: Array<{ day: number; label: string }> = [];
  for (let d = 1; d <= length; d++) {
    out.push({ day: d, label: formatTraditionalDay(d, locale) });
  }
  return out;
}

export function encodeMonthValue(month: number, isLeapMonth: boolean): string {
  return `${month}:${isLeapMonth ? 1 : 0}`;
}

export function decodeMonthValue(value: string): {
  month: number;
  isLeapMonth: boolean;
} {
  const [m, leap] = value.split(":");
  return { month: Number(m), isLeapMonth: leap === "1" };
}

/**
 * When the selected year no longer has the current leap month, fall back to
 * the regular month of the same number.
 */
export function resolveLeapForYear(
  year: number,
  month: number,
  isLeapMonth: boolean,
  system: CalendarSystem,
): boolean {
  if (!isLeapMonth) return false;
  return getLeapMonth(year, system) === month;
}

/** Clamp day into the valid 29/30 range for the selected traditional month. */
export function clampDayForMonth(
  year: number,
  month: number,
  isLeapMonth: boolean,
  day: number,
  system: CalendarSystem,
): number {
  const length = getMonthLength(year, month, isLeapMonth, system);
  if (day < 1) return 1;
  return day > length ? length : day;
}

/** Monday-based weekday index matching `weekday.0` … `weekday.6` i18n keys. */
export function mondayBasedWeekday(ymd: string): number {
  const g = parseYmd(ymd);
  return (new Date(Date.UTC(g.year, g.month - 1, g.day)).getUTCDay() + 6) % 7;
}

export function traditionalToGregorianYmd(
  year: number,
  month: number,
  day: number,
  isLeapMonth: boolean,
  system: CalendarSystem,
): string | null {
  try {
    return toGregorian({ year, month, day, isLeapMonth }, system).date;
  } catch {
    return null;
  }
}

/** Localized Gregorian year option label for archive / date selectors. */
export function formatGregorianYearOptionLabel(
  year: number,
  locale: AppLocale,
): string {
  if (locale === "zh-CN" || locale === "zh-TW") return `${year} 年`;
  if (locale === "ja") return `${year}年`;
  if (locale === "ko") return `${year}년`;
  if (locale === "vi") return `năm ${year}`;
  return String(year);
}

/** Localized Gregorian month option label for archive / date selectors. */
export function formatGregorianMonthOptionLabel(
  month: number,
  locale: AppLocale,
): string {
  if (locale === "en") {
    const names = [
      "",
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    return names[month] ?? String(month);
  }
  if (locale === "ko") return `${month}월`;
  if (locale === "vi") return `tháng ${month}`;
  if (locale === "ja") return `${month}月`;
  return `${month} 月`;
}

/** Localized Gregorian day option label for archive / date selectors. */
export function formatGregorianDayOptionLabel(
  day: number,
  locale: AppLocale,
): string {
  if (locale === "zh-CN" || locale === "zh-TW") return `${day} 日`;
  if (locale === "ja") return `${day}日`;
  if (locale === "ko") return `${day}일`;
  if (locale === "vi") return `ngày ${day}`;
  return String(day);
}

export function listGregorianYearOptions(locale: AppLocale): Array<{
  year: number;
  label: string;
}> {
  const out: Array<{ year: number; label: string }> = [];
  for (let y = GREGORIAN_YEAR_MIN; y <= GREGORIAN_YEAR_MAX; y++) {
    out.push({ year: y, label: formatGregorianYearOptionLabel(y, locale) });
  }
  return out;
}

export function listGregorianMonthOptions(locale: AppLocale): Array<{
  month: number;
  label: string;
}> {
  const out: Array<{ month: number; label: string }> = [];
  for (let m = 1; m <= 12; m++) {
    out.push({ month: m, label: formatGregorianMonthOptionLabel(m, locale) });
  }
  return out;
}

export function daysInGregorianMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function listGregorianDayOptions(
  year: number,
  month: number,
  locale: AppLocale,
): Array<{ day: number; label: string }> {
  const length = daysInGregorianMonth(year, month);
  const out: Array<{ day: number; label: string }> = [];
  for (let d = 1; d <= length; d++) {
    out.push({ day: d, label: formatGregorianDayOptionLabel(d, locale) });
  }
  return out;
}

/**
 * Live helper line under the 3-column picker.
 * Kept out of i18n tables so ja/ko/vi loanword scans never see Latin placeholders.
 */
export function formatGregorianConversionHint(
  ymd: string,
  locale: AppLocale,
  weekdayLabel: string,
): string {
  const g = parseYmd(ymd);
  if (locale === "zh-CN") {
    return `对应公历 ${g.year} 年 ${g.month} 月 ${g.day} 日 · ${weekdayLabel}`;
  }
  if (locale === "zh-TW") {
    return `對應公曆 ${g.year} 年 ${g.month} 月 ${g.day} 日 · ${weekdayLabel}`;
  }
  if (locale === "ja") {
    return `西暦 ${g.year}年${g.month}月${g.day}日 · ${weekdayLabel}`;
  }
  if (locale === "ko") {
    return `양력 ${g.year}년 ${g.month}월 ${g.day}일 · ${weekdayLabel}`;
  }
  if (locale === "vi") {
    return `Dương lịch ${g.day} tháng ${g.month} năm ${g.year} · ${weekdayLabel}`;
  }
  // en — never use the word "Lunar"
  const mm = String(g.month).padStart(2, "0");
  const dd = String(g.day).padStart(2, "0");
  return `Gregorian ${g.year}-${mm}-${dd} · ${weekdayLabel}`;
}
