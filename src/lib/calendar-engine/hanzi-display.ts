import { yearPillar } from "@nhatnguyet/am-lich";
import type { AppLocale } from "./types";
import { formatTraditionalDay, formatTraditionalMonth } from "./adapter";

/** Locales that benefit from traditional Hanzi / Han-Nom side-by-side (CJK UIs already are Hanzi). */
export function localeShowsHanziSideBySide(locale: AppLocale): boolean {
  return locale === "vi" || locale === "ko" || locale === "en";
}

const STEM_KO = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"] as const;
const BRANCH_KO = [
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

/** Traditional Chinese month names (en side-by-side; 正月/冬月/臘月). */
const MONTH_HANZI = [
  "",
  "正月",
  "二月",
  "三月",
  "四月",
  "五月",
  "六月",
  "七月",
  "八月",
  "九月",
  "十月",
  "冬月",
  "臘月",
] as const;

/**
 * Strict 1:1 Korean Hanja for `N월` — always 一月…十二月
 * (never Chinese-style 正月 / 冬月 / 臘月).
 */
export const MONTH_HANJA_KO = [
  "",
  "一月",
  "二月",
  "三月",
  "四月",
  "五月",
  "六月",
  "七月",
  "八月",
  "九月",
  "十月",
  "十一月",
  "十二月",
] as const;

/**
 * Strict word-for-word Vietnamese Hán-Nôm for `tháng …`.
 * `tháng` = 𣎃 (U+23383); leap suffix `nhuận` = 潤.
 * Never substitute Chinese month synonyms like 冬月 / 十月 / 臘月.
 */
export const MONTH_NOM_VI = [
  "",
  "𣎃正", // tháng Giêng
  "𣎃𠄩", // tháng Hai
  "𣎃𠀧", // tháng Ba
  "𣎃四", // tháng Tư
  "𣎃𠄼", // tháng Năm
  "𣎃𦒹", // tháng Sáu
  "𣎃𦉱", // tháng Bảy
  "𣎃𠔭", // tháng Tám
  "𣎃𠃩", // tháng Chín
  "𣎃𨒒", // tháng Mười
  "𣎃𠬠", // tháng Một
  "𣎃臘", // tháng Chạp
] as const;

/** Localized year stem-branch for the active UI language (no forced Hanzi). */
export function getYearStemBranchLocalized(
  traditionalYear: number,
  locale: AppLocale,
): string {
  if (locale === "ko") {
    const p = yearPillar(traditionalYear, { lang: "zh", terms: "han" });
    return `${STEM_KO[p.stemIndex]}${BRANCH_KO[p.branchIndex]}`;
  }
  if (locale === "en") {
    // "Ding Wei" → "Ding-Wei"
    return yearPillar(traditionalYear, { lang: "en" }).label.replace(/\s+/g, "-");
  }
  if (locale === "vi") {
    return yearPillar(traditionalYear, { lang: "vi" }).label;
  }
  return yearPillar(traditionalYear, { lang: "zh", terms: "han" }).label;
}

/** Always traditional Chinese characters for a year pillar. */
export function getYearStemBranchHanzi(traditionalYear: number): string {
  return yearPillar(traditionalYear, { lang: "zh", terms: "han" }).label;
}

/**
 * Side-by-side month characters for the active locale.
 * Vietnamese → word-for-word Chữ Hán-Nôm;
 * Korean → strict 一月…十二月 Hanja;
 * English / CJK → traditional Chinese month names.
 */
export function formatTraditionalMonthHanzi(
  month: number,
  isLeapMonth: boolean,
  locale: AppLocale = "zh-TW",
): string {
  if (locale === "vi") {
    const base = MONTH_NOM_VI[month] ?? `𣎃${month}`;
    return isLeapMonth ? `${base}潤` : base;
  }
  if (locale === "ko") {
    const base = MONTH_HANJA_KO[month] ?? `${month}月`;
    return isLeapMonth ? `閏${base}` : base;
  }
  const base = MONTH_HANZI[month] ?? `${month}月`;
  return isLeapMonth ? `閏${base}` : base;
}

/**
 * Month label used as the primary (UI-language) part of a title.
 * English uses "Month N" when side-by-side so Hanzi is not duplicated.
 */
export function formatMonthPrimary(
  month: number,
  isLeapMonth: boolean,
  locale: AppLocale,
  sideBySide: boolean,
): string {
  if (locale === "en" && sideBySide) {
    return `${isLeapMonth ? "Leap " : ""}Month ${month}`;
  }
  return formatTraditionalMonth(month, isLeapMonth, locale);
}

export function sideBySideParts(
  primary: string,
  hanzi: string | undefined | null,
  enabled: boolean,
  locale: AppLocale,
): { primary: string; hanzi?: string } {
  if (!enabled || !localeShowsHanziSideBySide(locale)) return { primary };
  if (!hanzi || hanzi === primary) return { primary };
  return { primary, hanzi };
}

/** `primary · hanzi` when both present. */
export function joinWithHanzi(primary: string, hanzi?: string): string {
  if (!hanzi) return primary;
  return `${primary} · ${hanzi}`;
}

/** Festival / solar-term title with optional traditional characters. */
export function formatFestivalTitle(
  title: string,
  hanzi: string | undefined | null,
  enabled: boolean,
  locale: AppLocale,
): string {
  const parts = sideBySideParts(title, hanzi, enabled, locale);
  return joinWithHanzi(parts.primary, parts.hanzi);
}

/** Year stem-branch, optionally with Hanzi side-by-side. */
export function formatYearStemBranch(
  traditionalYear: number,
  locale: AppLocale,
  sideBySide: boolean,
): string {
  const primary = getYearStemBranchLocalized(traditionalYear, locale);
  if (!sideBySide || !localeShowsHanziSideBySide(locale)) return primary;
  const hanzi = getYearStemBranchHanzi(traditionalYear);
  if (hanzi === primary) return primary;
  return joinWithHanzi(primary, hanzi);
}

/**
 * Year-view big title: `Đinh Mùi · 丁未 · 2027` / `정미 · 丁未 · 2027` / `Ding-Wei · 丁未 · 2027`.
 */
export function formatYearViewTitle(
  traditionalYear: number,
  locale: AppLocale,
  sideBySide: boolean,
): string {
  const primary = getYearStemBranchLocalized(traditionalYear, locale);
  if (!sideBySide || !localeShowsHanziSideBySide(locale)) {
    return `${primary} · ${traditionalYear}`;
  }
  const hanzi = getYearStemBranchHanzi(traditionalYear);
  if (hanzi === primary) return `${primary} · ${traditionalYear}`;
  return `${primary} · ${hanzi} · ${traditionalYear}`;
}

/** Big / mini month title parts (primary + optional Hanzi / Hán-Nôm). */
export function monthTitleParts(
  month: number,
  isLeapMonth: boolean,
  locale: AppLocale,
  sideBySide: boolean,
): { primary: string; hanzi?: string } {
  const primary = formatMonthPrimary(month, isLeapMonth, locale, sideBySide);
  return sideBySideParts(
    primary,
    formatTraditionalMonthHanzi(month, isLeapMonth, locale),
    sideBySide,
    locale,
  );
}

/** Big / mini month title, optionally with Hanzi / Hán-Nôm. */
export function formatMonthTitle(
  month: number,
  isLeapMonth: boolean,
  locale: AppLocale,
  sideBySide: boolean,
): string {
  const parts = monthTitleParts(month, isLeapMonth, locale, sideBySide);
  return joinWithHanzi(parts.primary, parts.hanzi);
}

/**
 * Sticky / section month heading — side-by-side with · only (no parentheses):
 * vi `Bính Ngọ · tháng Mười · 丙午 · 𣎃𨒒`
 * ko `병오 · 10월 · 丙午 · 十月`
 * en `Bing-Wu · Month 10 · 丙午 · 十月`
 */
export function formatMonthSectionTitle(
  year: number,
  month: number,
  isLeapMonth: boolean,
  locale: AppLocale,
  sideBySide: boolean,
): string {
  const yearPrimary = getYearStemBranchLocalized(year, locale);
  const monthPrimary = formatMonthPrimary(month, isLeapMonth, locale, sideBySide);
  const primary = `${yearPrimary} · ${monthPrimary}`;
  if (!sideBySide || !localeShowsHanziSideBySide(locale)) return primary;
  const yearHanzi = getYearStemBranchHanzi(year);
  const monthHanzi = formatTraditionalMonthHanzi(month, isLeapMonth, locale);
  return `${primary} · ${yearHanzi} · ${monthHanzi}`;
}

/**
 * Join traditional month + day with locale-aware spacing
 * (fixes Vietnamese `tháng Mười14` glue).
 */
export function formatTraditionalMonthDay(
  month: number,
  day: number,
  isLeapMonth: boolean,
  locale: AppLocale,
): string {
  const m = formatTraditionalMonth(month, isLeapMonth, locale);
  const d = formatTraditionalDay(day, locale);
  if (locale === "vi" || locale === "ko") return `${m} ${d}`;
  return `${m}${d}`;
}

/**
 * Detail / week header date line with optional year stem and side-by-side Hanzi.
 * Examples (vi, on): `Bính Ngọ · tháng Mười 14 · 丙午 · 𣎃𨒒` (no parentheses).
 */
export function formatTraditionalDateTitle(options: {
  year: number;
  month: number;
  day: number;
  isLeapMonth: boolean;
  locale: AppLocale;
  sideBySide: boolean;
  includeYearStem?: boolean;
}): string {
  const {
    year,
    month,
    day,
    isLeapMonth,
    locale,
    sideBySide,
    includeYearStem = true,
  } = options;
  const monthDay = formatTraditionalMonthDay(month, day, isLeapMonth, locale);
  const yearPrimary = getYearStemBranchLocalized(year, locale);
  const primary = includeYearStem ? `${yearPrimary} · ${monthDay}` : monthDay;

  if (!sideBySide || !localeShowsHanziSideBySide(locale)) return primary;

  const yearHanzi = getYearStemBranchHanzi(year);
  const monthHanzi = formatTraditionalMonthHanzi(month, isLeapMonth, locale);
  if (includeYearStem) {
    return `${primary} · ${yearHanzi} · ${monthHanzi}`;
  }
  return `${primary} · ${monthHanzi}`;
}

/** Detail sheet date: `2026 tháng Mười 14 · 2026-11-22` */
export function formatDetailDateLine(options: {
  year: number;
  month: number;
  day: number;
  isLeapMonth: boolean;
  locale: AppLocale;
  gregorianYmd: string;
}): string {
  const { year, month, day, isLeapMonth, locale, gregorianYmd } = options;
  const monthDay = formatTraditionalMonthDay(month, day, isLeapMonth, locale);
  return `${year} ${monthDay} · ${gregorianYmd}`;
}
