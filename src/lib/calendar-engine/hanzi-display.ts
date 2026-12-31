import { dayPillar, yearPillar } from "@nhatnguyet/am-lich";
import type { AppLocale, CalendarSystem, GregorianDate } from "./types";
import {
  formatGregorianDate,
  formatTraditionalDay,
  formatTraditionalMonth,
  formatYmd,
  getRokuyo,
  rokuyoCompactName,
  rokuyoHanzi,
  rokuyoName,
} from "./adapter";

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

function solarYmd(date: string | GregorianDate): string {
  return typeof date === "string" ? date : formatYmd(date);
}

/**
 * Localized day stem-branch for the active UI language.
 * - vi → quốc ngữ (`Giáp Tuất`)
 * - ko → Hangul (`갑술`)
 * - zh-CN / zh-TW / ja / en → traditional Hanzi (`甲戌`)
 *   (English day pillars stay Hanzi so side-by-side never duplicates.)
 */
export function getDayStemBranchLocalized(
  date: string | GregorianDate,
  locale: AppLocale,
): string {
  const solarDate = solarYmd(date);
  if (locale === "ko") {
    const p = dayPillar(solarDate, { lang: "zh", terms: "han" });
    return `${STEM_KO[p.stemIndex]}${BRANCH_KO[p.branchIndex]}`;
  }
  if (locale === "vi") {
    return dayPillar(solarDate, { lang: "vi" }).label;
  }
  return dayPillar(solarDate, { lang: "zh", terms: "han" }).label;
}

/** Always traditional Chinese characters for a day pillar. */
export function getDayStemBranchHanzi(date: string | GregorianDate): string {
  return dayPillar(solarYmd(date), { lang: "zh", terms: "han" }).label;
}

/**
 * Join localized stem-branch with traditional Hanzi using a single space
 * (no middle dot). Used for day pillars on the Gregorian line.
 */
export function joinStemBranchWithHanzi(
  primary: string,
  hanzi?: string,
): string {
  if (!hanzi) return primary;
  return `${primary} ${hanzi}`;
}

/**
 * Day stem-branch, optionally with Hanzi side-by-side via a single space.
 * Examples (ON): `Giáp Tuất 甲戌` / `갑술 甲戌`
 * CJK / English already-Hanzi locales never duplicate.
 */
export function formatDayStemBranch(
  date: string | GregorianDate,
  locale: AppLocale,
  sideBySide: boolean,
): string {
  const primary = getDayStemBranchLocalized(date, locale);
  if (!sideBySide || !localeShowsHanziSideBySide(locale)) return primary;
  const hanzi = getDayStemBranchHanzi(date);
  if (hanzi === primary) return primary;
  return joinStemBranchWithHanzi(primary, hanzi);
}

/**
 * Locale-aware Rokuyo label. When `hanziSideBySide` is on for ko / vi / en,
 * pairs the primary with traditional Hanzi via ` · ` (no parentheses):
 * `대안 · 大安` / `Đại An · 大安` / `Taian · 大安`.
 */
export function formatRokuyo(
  index: number,
  locale: AppLocale,
  sideBySide: boolean,
): string {
  const primary = rokuyoName(index, locale);
  if (!sideBySide || !localeShowsHanziSideBySide(locale)) return primary;
  const hanzi = rokuyoHanzi(index);
  if (hanzi === primary) return primary;
  return joinWithHanzi(primary, hanzi);
}

/** Rokuyo label for a Gregorian date (locale + optional Hanzi side-by-side). */
export function formatRokuyoForDate(
  date: string | GregorianDate,
  system: CalendarSystem,
  locale: AppLocale,
  sideBySide: boolean,
): string {
  const { index } = getRokuyo(date, system, locale);
  return formatRokuyo(index, locale, sideBySide);
}

/** Compact 2-char Japanese Rokuyo glyph for crowded month / week cells. */
export function formatRokuyoCompact(
  date: string | GregorianDate,
  system: CalendarSystem,
): string {
  const { index } = getRokuyo(date, system, "ja");
  return rokuyoCompactName(index);
}

/**
 * Gregorian date line with optional day stem-branch, 손 없는 날, and/or Rokuyo:
 * `26-12-2026 · Giáp Tuất 甲戌 · Phật Diệt · 佛滅` / `2026-12-26 · 大安`.
 * Regional annotation order: Korean marker before Japanese Rokuyo.
 */
export function formatSolarDateWithDayStem(
  date: string | GregorianDate,
  locale: AppLocale,
  options: {
    showGanZhi: boolean;
    sideBySide: boolean;
    /** 손 없는 날 label when the toggle is on and the day matches. */
    sonEomneunNal?: string | null;
    /** Rokuyo label to append when the toggle is on (already localized). */
    rokuyo?: string | null;
  },
): string {
  const solarDate = solarYmd(date);
  const parts: string[] = [formatGregorianDate(solarDate, locale)];
  if (options.showGanZhi) {
    parts.push(formatDayStemBranch(solarDate, locale, options.sideBySide));
  }
  if (options.sonEomneunNal) parts.push(options.sonEomneunNal);
  if (options.rokuyo) parts.push(options.rokuyo);
  return parts.join(" · ");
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
 * Sticky / section month heading — side-by-side with · only (no parentheses).
 * Year stem is shown only on the first traditional month of a year
 * (`正月` / month 1, non-leap); other months show the month name alone.
 * vi (month 1): `tháng Giêng · Bính Ngọ · 𣎃正 · 丙午`
 * vi (month 10): `tháng Mười · 𣎃𨒒`
 * ko (month 10): `10월 · 十月`
 */
export function formatMonthSectionTitle(
  year: number,
  month: number,
  isLeapMonth: boolean,
  locale: AppLocale,
  sideBySide: boolean,
): string {
  const monthPrimary = formatMonthPrimary(month, isLeapMonth, locale, sideBySide);
  const showYear = month === 1 && !isLeapMonth;
  if (!showYear) {
    if (!sideBySide || !localeShowsHanziSideBySide(locale)) return monthPrimary;
    const monthHanzi = formatTraditionalMonthHanzi(month, isLeapMonth, locale);
    return joinWithHanzi(monthPrimary, monthHanzi);
  }
  const yearPrimary = getYearStemBranchLocalized(year, locale);
  const primary =
    locale === "vi"
      ? `${monthPrimary} · ${yearPrimary}`
      : `${yearPrimary} · ${monthPrimary}`;
  if (!sideBySide || !localeShowsHanziSideBySide(locale)) return primary;
  const yearHanzi = getYearStemBranchHanzi(year);
  if (locale === "vi") {
    return `${primary} · ${formatTraditionalMonthHanzi(month, isLeapMonth, locale)} · ${yearHanzi}`;
  }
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
  if (locale === "vi") return formatVietnameseDayMonth(month, day, isLeapMonth);
  // Always separate month and day for ko (fixes `tháng Một14` / `tháng Chạp23`).
  if (locale === "ko") return `${m} ${d}`.replace(/\s+/g, " ").trim();
  // English: "Month 10, Day 1" (space+comma required; bare concat yields Month 10Day 1).
  if (locale === "en") return `${m}, ${d}`;
  return `${m}${d}`;
}

/**
 * Detail / week header date line with optional year stem and side-by-side Hanzi.
 * Examples (vi, on): `14 tháng Mười · Bính Ngọ · 𨒒𦊚 𣎃𨒒 · 丙午` (no parentheses).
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
  const primary = includeYearStem
    ? locale === "vi"
      ? `${monthDay} · ${yearPrimary}`
      : `${yearPrimary} · ${monthDay}`
    : monthDay;

  if (!sideBySide || !localeShowsHanziSideBySide(locale)) return primary;

  const yearHanzi = getYearStemBranchHanzi(year);
  const monthHanzi = formatTraditionalMonthHanzi(month, isLeapMonth, locale);
  if (locale === "vi") {
    const monthDayNom = `${formatTraditionalDayNomVi(day)} ${monthHanzi}`;
    return includeYearStem
      ? `${primary} · ${monthDayNom} · ${yearHanzi}`
      : `${primary} · ${monthDayNom}`;
  }
  if (includeYearStem) {
    return `${primary} · ${yearHanzi} · ${monthHanzi}`;
  }
  return `${primary} · ${monthHanzi}`;
}

/**
 * Detail sheet date: `14 tháng Mười năm 2026 · 22-11-2026` (vi)
 * / `2026 十月 14 · 2026-11-22` (other locales keep ISO).
 * With `sideBySide`, appends traditional month-day Hanzi / Hán-Nôm
 * (`… · 𨒒𦊚 𣎃𨒒 · …`) — never parentheses.
 * Built-in traditional festivals omit the leading traditional year;
 * solar terms and user events keep it.
 */
export function formatDetailDateLine(options: {
  year: number;
  month: number;
  day: number;
  isLeapMonth: boolean;
  locale: AppLocale;
  gregorianYmd: string;
  includeTraditionalYear?: boolean;
  sideBySide?: boolean;
}): string {
  const {
    year,
    month,
    day,
    isLeapMonth,
    locale,
    gregorianYmd,
    includeTraditionalYear = true,
    sideBySide = false,
  } = options;
  const monthDay = formatTraditionalMonthDay(month, day, isLeapMonth, locale);
  const gregorian = formatGregorianDate(gregorianYmd, locale);
  const traditional = !includeTraditionalYear
    ? monthDay
    : locale === "vi"
      ? `${monthDay} năm ${year}`
      : `${year} ${monthDay}`;

  if (!sideBySide || !localeShowsHanziSideBySide(locale)) {
    return `${traditional} · ${gregorian}`;
  }

  if (locale === "vi") {
    const monthNom = formatTraditionalMonthHanzi(month, isLeapMonth, locale);
    const monthDayNom = `${formatTraditionalDayNomVi(day)} ${monthNom}`;
    return `${traditional} · ${monthDayNom} · ${gregorian}`;
  }
  if (locale === "ko") {
    const monthHanzi = formatTraditionalMonthHanzi(month, isLeapMonth, locale);
    const dayHanzi = formatTraditionalDayHanziKo(day);
    return `${traditional} · ${monthHanzi} ${dayHanzi} · ${gregorian}`;
  }
  // en: concise traditional Chinese month+day (`冬月十五`)
  const monthDayHanzi = `${formatTraditionalMonthHanzi(month, isLeapMonth, "en")}${formatTraditionalDay(day, "zh-TW")}`;
  return `${traditional} · ${monthDayHanzi} · ${gregorian}`;
}

/**
 * Side-by-side traditional characters for chrome labels (Event form + Settings).
 * Pure native words (알림, 새, 날짜, …) stay as Hangul / quốc ngữ; only
 * verified Sino-Korean / Hán-Việt / Chữ Nôm / Hanzi counterparts are paired.
 * Never wraps in parentheses.
 */
const UI_LABEL_SIDE: Partial<
  Record<AppLocale, Partial<Record<string, string>>>
> = {
  vi: {
    "event.new": "事件𡤓", // Sự=事, kiện=件, mới=𡤓 (U+21913)
    "event.edit": "所事件", // Sửa=所, sự=事, kiện=件 (Wiktionary)
    "event.title": "標題", // Tiêu đề
    "event.date": "𣈜陰曆", // Ngày âm lịch
    allDay: "哿𣈜", // Cả ngày
    "event.repeat": "立吏", // Lặp lại
    // kết thúc = 結束 (Wiktionary Sino-Vietnamese from 結束); lặp lại = 立吏
    "event.repeatEnd": "結束立吏",
    // tại = 在 (SV); ngày = 𣈜 (existing)
    "event.repeatEnd.endsAt": "結束在",
    "event.repeatEnd.endDate": "𣈜結束",
    "event.reminder": "𢩮𠲤", // Nhắc nhở
    "event.notes": "記註", // Ghi chú
    // Wiktionary Nôm: đưa=迻, vào=𠓨, lịch=曆, máy=𣛠, mười=𨒒, năm=𢆥, tới=細
    "event.syncToSystemCalendar": "迻𠓨曆𣛠",
    "event.syncToSystemCalendar.decade": "迻𠓨曆𣛠 (𨒒𢆥細)",
    save: "留", // Lưu
    "event.category": "曆", // Lịch
    "event.details": "細節", // Chi tiết
    "category.solarTerm": "𠄩𨒒四節氣", // Hai mươi tư tiết khí
    "category.festival": "禮會傳統",
    "category.user": "事件𣎏碎",
    "category.cn": "傳統中華",
    "category.kr": "傳統韓國",
    "category.vi": "傳統越南",
    "category.jp": "曆舊日本",
    "category.chaoshan": "潮汕", // Triều Sán
    "category.minnanTaiwan": "閩南·臺灣", // Mân Nam · Đài Loan
    "category.hakka": "客家", // Khách Gia
    "category.guangfu": "廣府", // Quảng Phủ
    "category.mindong": "閩東", // Mân Đông
    "category.wuyue": "吳越", // Ngô Việt
    "category.buddhist": "佛教大乘", // Phật giáo Đại thừa
    "category.daoist": "道教", // Đạo giáo
    "category.zhongnan": "中南", // Trung Nam
    "category.xinan": "西南", // Tây Nam
    "category.beifang": "北方", // Bắc Phương
    "category.okinawaAmami": "沖繩·奄美",
    settings: "掑達", // Cài đặt — cài=掑, đặt=達 (Wiktionary)
    "settings.tab.general": "終", // Chung
    "settings.tab.festivals": "禮會", // Lễ hội
    "settings.tab.appearance": "色態", // Sắc thái
    "settings.language": "言語顯示", // Ngôn ngữ hiển thị
    "settings.language.system": "默定設備", // Mặc định thiết bị
    "settings.theme": "色態交面", // Sắc thái giao diện
    "settings.calendarSystem": "系曆", // Hệ lịch
    "settings.system.cn": "中華", // Trung Hoa — no UTC in side text
    "settings.system.vi": "越南", // Việt Nam
    "settings.system.kr": "韓國", // Hàn Quốc
    "settings.system.jp": "日本曆舊", // Nhật Bản lịch cũ
    "settings.weekStart": "𣈜頭旬", // Ngày đầu tuần
    "settings.weekStart.monday": "次𠄩", // Thứ Hai
    "settings.weekStart.sunday": "主日", // Chủ Nhật
    "event.repeat.yearly": "行𢆥蹺陰曆", // Hàng năm theo âm lịch
    "event.repeat.monthly": "行𣎃蹺陰曆", // Hàng tháng theo âm lịch
    "event.specialRules": "規則𣈜陰特別", // Quy tắc ngày âm đặc biệt
    "event.leapRegular": "𣈜常及𢆥潤", // Ngày thường gặp năm nhuận
    "event.leapEvent": "事件𣎃潤", // Sự kiện tháng nhuận
    search: "尋劍", // Tìm kiếm — tìm=尋, kiếm=劍 (Nôm phonetic “seek”)
    "settings.festivals": "曆注傳統", // Lịch chú truyền thống
    "settings.festivals.solarTerms": "𠄩𨒒四節氣",
    "settings.festivals.ganZhi": "干支𣈜", // Can Chi ngày — ngày=𣈜
    "settings.festivals.hanziSideBySide": "顯示𡨸漢 / 喃雙雙",
    "settings.festivals.sanfuShujiu": "數伏與數九",
    // Ngày=𣈜, vắng=咏 (Wiktionary / hvdic first form), quỷ=鬼
    "settings.festivals.sonEomneunNal": "𣈜咏鬼",
    "settings.festivals.rokuyo": "六曜日本",
    "settings.packs.religions": "宗教傳統", // Tôn giáo truyền thống
    "settings.packs.buddhist": "佛教大乘", // Phật giáo Đại thừa
    "settings.packs.daoist": "道教", // Đạo giáo
    "settings.packs.regional": "民間地方華夏", // Dân gian địa phương Hoa Hạ
    "settings.packs.chaoshan": "潮汕", // Triều Sán
    "settings.packs.minnanTaiwan": "閩南·臺灣", // Mân Nam · Đài Loan
    "settings.packs.hakka": "客家", // Khách Gia
    "settings.packs.guangfu": "廣府", // Quảng Phủ
    "settings.packs.mindong": "閩東", // Mân Đông
    "settings.packs.wuyue": "吳越", // Ngô Việt
    "settings.packs.ethnic": "民族少數中國", // Dân tộc thiểu số Trung Quốc
    "settings.packs.zhongnan": "中南", // Trung Nam
    "settings.packs.xinan": "西南", // Tây Nam
    "settings.packs.beifang": "北方", // Bắc Phương
    "settings.packs.other": "其他",
    "settings.packs.okinawaAmami": "沖繩·奄美",
    "category.sanfuShujiu": "數伏與數九",
    "settings.data": "抄留與料",
    "settings.backup": "抄留與料 (.json)",
    "settings.restore": "恢復與料 (.json)",
    "settings.icsExport": "出 .ics (𨒒𢆥)",
    "settings.background": "形𡋂", // Hình nền — nền=𡋂
    // Preview is a section heading (not a background image name).
    "settings.background.preview": "䀡𠓀", // Xem trước
    "settings.background.presets": "形𡋂吤意",
    "settings.background.overlay": "度鋪",
    "settings.background.blur": "朦𡋂",
    // Background image preset names intentionally have NO side-by-side mapping.
    // About — giới thiệu=介紹 (Wiktionary); giấy=紙, phép=法; cảm ơn=感恩
    "settings.about": "介紹",
    // giải thích=解釋, lịch pháp=曆法, lịch sử=歷史 — Vietnamese word order
    "settings.historicalCalendar": "解釋曆法歷史",
    "historical.cn.title": "中華",
    "historical.vi.title": "越南",
    "historical.kr.title": "韓國",
    "historical.jp.title": "日本",
    // tác giả=作者 (Wiktionary Sino-Vietnamese)
    "about.author": "作者",
    // thư=書, điện tử=電子
    "about.author.email": "書電子",
    "about.license": "紙法",
    // mã=碼, nguồn=源 (Wiktionary)
    "about.source": "碼源",
    "about.credits": "感恩",
    "archive.title": "出貯藏",
    "archive.hint": "出名冊諸事件𥪝範圍",
    "archive.from": "自",
    "archive.to": "至",
    "archive.range.traditional": "陰曆",
    "archive.range.gregorian": "陽曆",
    // Stacked under the button label (no ·); keep PDF, omit (.md).
    "archive.exportMd": "出文本𣎏牟",
    "archive.printPdf": "印 / 留 PDF",
  },
  en: {
    "event.new": "新建事件",
    "event.edit": "編輯事件",
    "event.title": "標題",
    "event.date": "農曆日期",
    allDay: "全天",
    "event.repeat": "重複",
    "event.repeat.yearly": "每年按農曆重複",
    "event.repeat.monthly": "每月按農曆重複",
    "event.reminder": "提醒",
    "event.notes": "備註",
    "event.specialRules": "農曆特殊日期規則",
    "event.leapRegular": "普通日期遇閏月年",
    "event.leapEvent": "閏月事件",
    "event.leapMonth": "閏月",
    "event.category": "日曆",
    "event.details": "詳細",
    save: "儲存",
    "category.solarTerm": "二十四節氣",
    "category.festival": "傳統節日",
    "category.user": "我的事件",
    "category.cn": "中華傳統",
    "category.kr": "韓國傳統",
    "category.vi": "越南傳統",
    "category.jp": "日本舊曆",
    settings: "設定",
    "settings.tab.general": "一般",
    "settings.tab.festivals": "節慶",
    "settings.tab.appearance": "外觀",
    "settings.language": "顯示語言",
    "settings.language.system": "跟隨系統",
    "settings.theme": "主題",
    "settings.calendarSystem": "曆法體系",
    // UTC offset stays after the Hanzi side (same join as ko/vi in PR #48).
    "settings.system.cn": "中華",
    "settings.system.vi": "越南",
    "settings.system.kr": "韓國",
    "settings.system.jp": "日本舊曆",
    "settings.weekStart": "一週起始日",
    "settings.weekStart.monday": "周一",
    "settings.weekStart.sunday": "周日",
    search: "搜索",
    "settings.festivals": "傳統曆注",
    "settings.festivals.solarTerms": "二十四節氣",
    "settings.festivals.ganZhi": "日干支",
    "settings.festivals.hanziSideBySide": "並列顯示傳統漢字 / 漢喃字",
    "settings.festivals.sanfuShujiu": "數伏與數九",
    // Encyclopedia Chinese title (en chrome); vi uses Hán Nôm 𣈜咏鬼.
    "settings.festivals.sonEomneunNal": "無鬼之日",
    "settings.festivals.rokuyo": "日本六曜",
    "settings.packs.religions": "傳統宗教",
    "settings.packs.buddhist": "大乘佛教",
    "settings.packs.daoist": "道教",
    "settings.packs.regional": "華夏地方民俗",
    "settings.packs.chaoshan": "潮汕",
    "settings.packs.minnanTaiwan": "閩南·臺灣",
    "settings.packs.hakka": "客家",
    "settings.packs.guangfu": "廣府",
    "settings.packs.mindong": "閩東",
    "settings.packs.wuyue": "吳越",
    "settings.packs.ethnic": "中國少數民族",
    "settings.packs.zhongnan": "中南",
    "settings.packs.xinan": "西南",
    "settings.packs.beifang": "北方",
    "settings.packs.other": "其他",
    "settings.packs.okinawaAmami": "沖繩·奄美",
    "category.chaoshan": "潮汕",
    "category.minnanTaiwan": "閩南·臺灣",
    "category.hakka": "客家",
    "category.guangfu": "廣府",
    "category.mindong": "閩東",
    "category.wuyue": "吳越",
    "category.buddhist": "大乘佛教",
    "category.daoist": "道教",
    "category.zhongnan": "中南",
    "category.xinan": "西南",
    "category.beifang": "北方",
    "category.okinawaAmami": "沖繩·奄美",
    "category.sanfuShujiu": "數伏與數九",
    "settings.data": "資料",
    // Do not repeat "JSON" in the Hanzi side (`Backup JSON · 備份`).
    "settings.backup": "備份",
    "settings.restore": "還原",
    // Nested inside the primary parentheses: `Export .ics (10 years · 十年)`.
    "settings.icsExport": "十年",
    "settings.background": "背景",
    "settings.background.preview": "預覽",
    "settings.background.presets": "預設",
    "settings.background.overlay": "遮罩",
    "settings.background.blur": "模糊",
    // Background image preset names intentionally have NO side-by-side mapping.
    "settings.about": "關於",
    "settings.historicalCalendar": "歷史曆法說明",
    "historical.cn.title": "中華",
    "historical.vi.title": "越南",
    "historical.kr.title": "韓國",
    "historical.jp.title": "日本",
    "about.author": "作者",
    "about.author.email": "電子郵件",
    "about.license": "授權",
    "about.source": "原始碼",
    "about.credits": "鳴謝",
    // Nôm font credit — matches ko about.credits.font coverage (zh-TW 字型).
    "about.credits.font": "喃字字型",
    "archive.title": "檔案匯出",
    "archive.hint": "匯出範圍內所有事件的列表",
    "archive.from": "起始",
    "archive.to": "結束",
    "archive.range.traditional": "農曆",
    "archive.range.gregorian": "新曆",
    // zh-TW wording; no (.md); keep Markdown / PDF.
    "archive.exportMd": "匯出彩色 Markdown",
    "archive.printPdf": "列印 / 存為 PDF",
    "event.syncToSystemCalendar": "加入系統日曆",
    "event.syncToSystemCalendar.decade": "加入系統日曆（未來十年）",
    "event.repeatEnd": "結束重複",
    "event.repeatEnd.endsAt": "結束於",
    "event.repeatEnd.endDate": "結束日期",
  },
  ko: {
    "event.new": "새 日程",
    "event.edit": "日程 編輯",
    "event.title": "題目",
    "event.date": "陰曆 날짜",
    allDay: "終日",
    "event.repeat": "反復",
    "event.repeat.yearly": "陰曆 每年",
    "event.repeat.monthly": "陰曆 每月",
    "event.repeatEnd": "反復 終了",
    "event.repeatEnd.endsAt": "終了",
    "event.repeatEnd.endDate": "終了 날짜",
    "event.notes": "記錄",
    "event.syncToSystemCalendar": "機器 달曆에 넣기",
    "event.syncToSystemCalendar.decade": "機器 달曆에 넣기 (앞으로 十年)",
    save: "貯藏",
    "event.specialRules": "陰曆 特殊 날짜 規則",
    "event.leapMonth": "閏月",
    "event.leapEvent": "閏月 日程",
    "event.leapRegular": "閏月이 있는 해의 一般日",
    "event.details": "詳細 情報",
    // Hybrid 달력 (달 native + 력 ← 曆): authentic mixed script
    "event.category": "달曆",
    "category.solarTerm": "二十四節氣",
    "category.festival": "傳統 名節",
    "category.user": "내 日程",
    "category.cn": "中國 傳統",
    "category.kr": "韓國 傳統",
    "category.vi": "越南 傳統",
    "category.jp": "日本 舊曆",
    "category.chaoshan": "潮汕",
    "category.minnanTaiwan": "閩南·臺灣",
    "category.hakka": "客家",
    "category.guangfu": "廣府",
    "category.mindong": "閩東",
    "category.wuyue": "吳越 地方",
    "category.buddhist": "大乘佛教",
    "category.daoist": "道教",
    "category.zhongnan": "中南",
    "category.xinan": "西南",
    "category.beifang": "北方",
    "category.okinawaAmami": "沖繩·奄美",
    settings: "設定",
    "settings.tab.general": "一般",
    "settings.tab.festivals": "名節",
    "settings.tab.appearance": "畫面",
    "settings.language": "表示 言語",
    "settings.language.system": "機器 基本값",
    "settings.theme": "畫面 色調",
    "settings.calendarSystem": "曆法 體系",
    "settings.system.cn": "中國",
    "settings.system.vi": "越南",
    "settings.system.kr": "韓國",
    "settings.system.jp": "日本 舊曆",
    "settings.weekStart": "週 始作 曜日",
    "settings.weekStart.monday": "月曜日",
    "settings.weekStart.sunday": "日曜日",
    search: "檢索",
    "archive.hint": "範圍 안 모든 日程의 目錄을 내보냅니다",
    "settings.festivals": "傳統曆註",
    "settings.festivals.solarTerms": "二十四節氣",
    "settings.festivals.ganZhi": "日干支",
    "settings.festivals.hanziSideBySide": "傳統 漢字 倂記",
    "settings.festivals.sanfuShujiu": "三伏·數九",
    "settings.festivals.rokuyo": "日本 六曜",
    "settings.packs.religions": "傳統 宗教",
    "settings.packs.buddhist": "大乘佛教",
    "settings.packs.daoist": "道教",
    "settings.packs.regional": "華夏 地域 民俗",
    "settings.packs.chaoshan": "潮汕",
    "settings.packs.minnanTaiwan": "閩南·臺灣",
    "settings.packs.hakka": "客家",
    "settings.packs.guangfu": "廣府",
    "settings.packs.mindong": "閩東",
    "settings.packs.wuyue": "吳越 地方",
    "settings.packs.ethnic": "中國 少數民族",
    "settings.packs.zhongnan": "中南",
    "settings.packs.xinan": "西南",
    "settings.packs.beifang": "北方",
    "settings.packs.other": "其他",
    "settings.packs.okinawaAmami": "沖繩·奄美",
    "category.sanfuShujiu": "三伏·數九",
    "settings.data": "資料 保管",
    "settings.backup": "資料 保管 (.json)",
    "settings.restore": "資料 되돌리기 (.json)",
    // Nested inside the primary parentheses: `.ics 내보내기 (십 년 · 十年)`.
    "settings.icsExport": "十年",
    "settings.background": "背景",
    // 미리보기 is pure native Korean — no Hanja mapping (heading stays Hangul-only).
    "settings.background.presets": "基本 그림",
    "settings.background.overlay": "가림막 濃度",
    "settings.background.blur": "흐림",
    // Background image preset names intentionally have NO side-by-side mapping.
    "settings.about": "情報",
    // 역사 역법 설명 — spaced like 曆法 體系
    "settings.historicalCalendar": "歷史 曆法 說明",
    "historical.cn.title": "中國",
    // 월남 = 越南 (not 越南南); matches settings.system.vi
    "historical.vi.title": "越南",
    "historical.kr.title": "韓國",
    "historical.jp.title": "日本",
    // 저자=著者 (Wiktionary Sino-Korean)
    "about.author": "著者",
    // 전자 우편=電子郵便
    "about.author.email": "電子郵便",
    "about.license": "利用 許諾",
    "about.source": "原本",
    // 감사 is Sino-Korean 感謝; keep native 의 글.
    "about.credits": "感謝의 글",
    // 남자 alone is ambiguous; pair with 喃字 so the Nôm font label is clear.
    "about.credits.font": "喃字 글꼴",
    "archive.title": "記錄 保管 내보내기",
    "archive.from": "始作",
    "archive.to": "終了",
    "archive.range.traditional": "陰曆",
    "archive.range.gregorian": "陽曆",
    // Stacked under the button label (no ·); omit (.md); keep PDF.
    "archive.exportMd": "色彩 文書 내보내기",
    "archive.printPdf": "印刷 / PDF 貯藏",
  },
};

/** Monday-first traditional Hanja weekday headers for Korean UI. */
export const WEEKDAY_HANJA_KO = [
  "月",
  "火",
  "水",
  "木",
  "金",
  "土",
  "日",
] as const;

/** Full Korean weekday Hanja for Day/Week view parallel line. */
export const WEEKDAY_HANJA_KO_FULL = [
  "月曜日",
  "火曜日",
  "水曜日",
  "木曜日",
  "金曜日",
  "土曜日",
  "日曜日",
] as const;

/**
 * Vietnamese weekday Hán-Nôm (Thứ=次; Chủ Nhật=主日).
 * Digit words reuse MONTH_NOM_VI mappings (𠄩/𠀧/四/𠄼/𦒹/𦉱).
 * All glyphs are covered by `public/fonts/nom-subset.woff2`.
 */
export const WEEKDAY_NOM_VI = [
  "次𠄩", // Thứ Hai
  "次𠀧", // Thứ Ba
  "次四", // Thứ Tư
  "次𠄼", // Thứ Năm
  "次𦒹", // Thứ Sáu
  "次𦉱", // Thứ Bảy
  "主日", // Chủ Nhật
] as const;

/**
 * Strict word-for-word Vietnamese Hán-Nôm for lunar day numbers (1–30).
 * `mùng` = 曚; teens use 𨒒…; twenties use 𠄩𨒒…; 30 = 𠀧𨒒.
 * Note: day 4/14 use 𦊚 (not month Tư's 四); day 15/25 use 𠄻 (not 𠄼).
 * All glyphs are covered by `public/fonts/nom-subset.woff2`.
 */
export const DAY_NOM_VI = [
  "",
  "曚𠬠", // mùng 1
  "曚𠄩", // mùng 2
  "曚𠀧", // mùng 3
  "曚𦊚", // mùng 4
  "曚𠄼", // mùng 5
  "曚𦒹", // mùng 6
  "曚𦉱", // mùng 7
  "曚𠔭", // mùng 8
  "曚𠃩", // mùng 9
  "曚𨒒", // mùng 10
  "𨒒𠬠", // 11
  "𨒒𠄩", // 12
  "𨒒𠀧", // 13
  "𨒒𦊚", // 14
  "𨒒𠄻", // 15
  "𨒒𦒹", // 16
  "𨒒𦉱", // 17
  "𨒒𠔭", // 18
  "𨒒𠃩", // 19
  "𠄩𨒒", // 20
  "𠄩𨒒𠬠", // 21
  "𠄩𨒒𠄩", // 22
  "𠄩𨒒𠀧", // 23
  "𠄩𨒒𦊚", // 24
  "𠄩𨒒𠄻", // 25
  "𠄩𨒒𦒹", // 26
  "𠄩𨒒𦉱", // 27
  "𠄩𨒒𠔭", // 28
  "𠄩𨒒𠃩", // 29
  "𠀧𨒒", // 30
] as const;

/** Vietnamese classical day Nôm (`𨒒𠔭`), matching quốc ngữ `18` / `mùng 1`. */
export function formatTraditionalDayNomVi(day: number): string {
  return DAY_NOM_VI[day] ?? String(day);
}

const DAY_HANJA_KO = [
  "",
  "一日",
  "二日",
  "三日",
  "四日",
  "五日",
  "六日",
  "七日",
  "八日",
  "九日",
  "十日",
  "十一日",
  "十二日",
  "十三日",
  "十四日",
  "十五日",
  "十六日",
  "十七日",
  "十八日",
  "十九日",
  "二十日",
  "二十一日",
  "二十二日",
  "二十三日",
  "二十四日",
  "二十五日",
  "二十六日",
  "二十七日",
  "二十八日",
  "二十九日",
  "三十日",
] as const;

/** Korean classical day Hanja (`十五日`), matching Hangul `N일`. */
export function formatTraditionalDayHanziKo(day: number): string {
  return DAY_HANJA_KO[day] ?? `${day}日`;
}

/** Vietnamese native month+day with day-before-month order (`18 tháng Một`). */
export function formatVietnameseDayMonth(
  month: number,
  day: number,
  isLeapMonth: boolean,
): string {
  const d = formatTraditionalDay(day, "vi");
  const m = formatTraditionalMonth(month, isLeapMonth, "vi");
  return `${d} ${m}`.replace(/\s+/g, " ").trim();
}

/**
 * Structured Day/Week heading for Korean / Vietnamese / English:
 * Line 1 = native segments; Line 2 = parallel Hanja / Hán-Nôm / Hanzi when side-by-side.
 * Segments are meant to render with `whitespace-nowrap` so words never mid-break.
 */
export function weekDayHeadingParts(options: {
  year: number;
  month: number;
  day: number;
  isLeapMonth: boolean;
  weekdayIndex: number;
  weekdayLabel: string;
  locale: AppLocale;
  sideBySide: boolean;
  /** When false, omit the year stem-branch from both lines. */
  showYearStem: boolean;
}): { primarySegments: string[]; hanziSegments?: string[] } {
  const {
    year,
    month,
    day,
    isLeapMonth,
    weekdayIndex,
    weekdayLabel,
    locale,
    sideBySide,
    showYearStem,
  } = options;

  if (locale === "ko") {
    const monthDay = `${formatTraditionalMonth(month, isLeapMonth, "ko")} ${formatTraditionalDay(day, "ko")}`
      .replace(/\s+/g, " ")
      .trim();
    const primarySegments = showYearStem
      ? [getYearStemBranchLocalized(year, "ko"), monthDay, weekdayLabel]
      : [monthDay, weekdayLabel];
    if (!sideBySide) return { primarySegments };
    const monthHanzi = formatTraditionalMonthHanzi(month, isLeapMonth, "ko");
    const dayHanzi = formatTraditionalDayHanziKo(day);
    const monthDayHanzi = `${monthHanzi} ${dayHanzi}`;
    const weekdayHanzi =
      WEEKDAY_HANJA_KO_FULL[weekdayIndex] ?? WEEKDAY_HANJA_KO[weekdayIndex] ?? "";
    const hanziSegments = showYearStem
      ? [getYearStemBranchHanzi(year), monthDayHanzi, weekdayHanzi]
      : [monthDayHanzi, weekdayHanzi];
    return { primarySegments, hanziSegments };
  }

  if (locale === "vi") {
    const monthDay = formatVietnameseDayMonth(month, day, isLeapMonth);
    const primarySegments = showYearStem
      ? [weekdayLabel, monthDay, getYearStemBranchLocalized(year, "vi")]
      : [weekdayLabel, monthDay];
    if (!sideBySide) return { primarySegments };
    const monthNom = formatTraditionalMonthHanzi(month, isLeapMonth, "vi");
    const monthDayNom = `${formatTraditionalDayNomVi(day)} ${monthNom}`;
    const weekdayNom = WEEKDAY_NOM_VI[weekdayIndex] ?? "";
    const hanziSegments = showYearStem
      ? [weekdayNom, monthDayNom, getYearStemBranchHanzi(year)]
      : [weekdayNom, monthDayNom];
    return { primarySegments, hanziSegments };
  }

  if (locale === "en") {
    const monthDay = formatTraditionalMonthDay(month, day, isLeapMonth, "en");
    const primarySegments = showYearStem
      ? [getYearStemBranchLocalized(year, "en"), monthDay, weekdayLabel]
      : [monthDay, weekdayLabel];
    if (!sideBySide) return { primarySegments };
    // Concise traditional Chinese: `冬月十五` (no trailing 日 / weekday).
    const monthDayHanzi = `${formatTraditionalMonthHanzi(month, isLeapMonth, "en")}${formatTraditionalDay(day, "zh-TW")}`;
    const hanziSegments = showYearStem
      ? [getYearStemBranchHanzi(year), monthDayHanzi]
      : [monthDayHanzi];
    return { primarySegments, hanziSegments };
  }

  // Other locales keep a single flat primary line (caller may ignore hanzi).
  const monthDay = formatTraditionalMonthDay(month, day, isLeapMonth, locale);
  const yearPrimary = getYearStemBranchLocalized(year, locale);
  const primary = showYearStem
    ? `${yearPrimary} · ${monthDay} · ${weekdayLabel}`
    : `${monthDay} · ${weekdayLabel}`;
  return { primarySegments: [primary] };
}

/** Hangul weekday short + optional stacked Hanja (Month / Week headers). */
export function weekdayShortParts(
  index: number,
  primary: string,
  locale: AppLocale,
  sideBySide: boolean,
): { primary: string; hanzi?: string } {
  if (
    !sideBySide ||
    locale !== "ko" ||
    index < 0 ||
    index >= WEEKDAY_HANJA_KO.length
  ) {
    return { primary };
  }
  return { primary, hanzi: WEEKDAY_HANJA_KO[index] };
}

/** Calendar-system radios keep `(UTC±N)` after the Hanzi side text. */
const CALENDAR_SYSTEM_UTC_SUFFIX = /^(.*?)\s*(\(UTC[+-]\d+\))$/;

function joinCalendarSystemWithHanzi(primary: string, hanzi: string): string {
  const match = CALENDAR_SYSTEM_UTC_SUFFIX.exec(primary);
  if (!match) return joinWithHanzi(primary, hanzi);
  const [, base, utc] = match;
  return `${base} · ${hanzi} ${utc}`;
}

/**
 * Backup/restore with a `(.json)` primary suffix keep a single `(.json)` after
 * the Hanzi side. English primaries use a bare trailing `JSON` word instead
 * (`Backup JSON · 備份`) so the Hanzi map omits the extension.
 */
const JSON_SUFFIX = /^(.*?)\s*(\(\.json\))$/i;

function joinJsonSuffixWithHanzi(primary: string, hanzi: string): string {
  const primaryMatch = JSON_SUFFIX.exec(primary);
  if (!primaryMatch) return joinWithHanzi(primary, hanzi);
  const [, base] = primaryMatch;
  // Prefer the Hanzi side's own `(.json)` when present; otherwise reuse primary's.
  const hanziMatch = JSON_SUFFIX.exec(hanzi);
  if (hanziMatch) {
    return `${base} · ${hanzi}`;
  }
  return `${base} · ${hanzi} ${primaryMatch[2]}`;
}

/**
 * Nest Hanzi inside trailing parentheses for decade-style ICS export labels:
 * `Export .ics (10 years)` + `十年` → `Export .ics (10 years · 十年)`;
 * `.ics 내보내기 (십 년)` + `十年` → `.ics 내보내기 (십 년 · 十年)`.
 */
const PAREN_SUFFIX = /^(.*?)\((.+)\)\s*$/;

function joinNestedParenWithHanzi(primary: string, hanzi: string): string {
  const match = PAREN_SUFFIX.exec(primary);
  if (!match) return joinWithHanzi(primary, hanzi);
  const [, prefix, inner] = match;
  const hanziInner = PAREN_SUFFIX.exec(hanzi)?.[2] ?? hanzi;
  return `${prefix}(${inner} · ${hanziInner})`;
}

function formatUiSideBySideLabel(
  key: string,
  primary: string,
  locale: AppLocale,
  sideBySide: boolean,
): string {
  if (!sideBySide || !localeShowsHanziSideBySide(locale)) return primary;
  const hanzi = UI_LABEL_SIDE[locale]?.[key];
  if (!hanzi || hanzi === primary) return primary;
  if (key.startsWith("settings.system.")) {
    return joinCalendarSystemWithHanzi(primary, hanzi);
  }
  if (key === "settings.backup" || key === "settings.restore") {
    return joinJsonSuffixWithHanzi(primary, hanzi);
  }
  if (key === "settings.icsExport" && (locale === "en" || locale === "ko")) {
    return joinNestedParenWithHanzi(primary, hanzi);
  }
  return joinWithHanzi(primary, hanzi);
}

/** Keys with chrome side-by-side mappings for a locale (tests / audits). */
export function uiLabelSideKeys(locale: AppLocale): string[] {
  return Object.keys(UI_LABEL_SIDE[locale] ?? {});
}

/** New/Edit Event sheet label with optional traditional side-by-side. */
export function formatEventFormLabel(
  key: string,
  primary: string,
  locale: AppLocale,
  sideBySide: boolean,
): string {
  return formatUiSideBySideLabel(key, primary, locale, sideBySide);
}

/** Settings sheet title / tab / section label with optional side-by-side. */
export function formatSettingsLabel(
  key: string,
  primary: string,
  locale: AppLocale,
  sideBySide: boolean,
): string {
  return formatUiSideBySideLabel(key, primary, locale, sideBySide);
}

/**
 * Chrome label parts without joining — used when primary and Hanzi must stack
 * on separate lines (e.g. archive.hint) instead of `primary · hanzi`.
 */
export function settingsLabelParts(
  key: string,
  primary: string,
  locale: AppLocale,
  sideBySide: boolean,
): { primary: string; hanzi?: string } {
  if (!sideBySide || !localeShowsHanziSideBySide(locale)) return { primary };
  const hanzi = UI_LABEL_SIDE[locale]?.[key];
  if (!hanzi || hanzi === primary) return { primary };
  return { primary, hanzi };
}

/**
 * Concatenate every Vietnamese Hán-Nôm string that `nom-subset.woff2`
 * must cover (days, months, weekdays, and UI chrome labels).
 */
export function vietnameseNomGlyphCorpus(): string {
  const ui = Object.values(UI_LABEL_SIDE.vi ?? {}).join("");
  const stemsAndBranches = "甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥";
  // Rokuyo Hanzi paired in vi `hanziSideBySide` (佛滅, not Japanese 仏滅).
  const rokuyoHanzi = "大安赤口先勝友引先負佛滅";
  // 손 없는 날 Vietnamese Hán Nôm (also in UI_LABEL_SIDE.vi; keep explicit).
  const sonEomneunNalHanNom = "𣈜咏鬼";
  return [
    ...DAY_NOM_VI,
    ...MONTH_NOM_VI,
    ...WEEKDAY_NOM_VI,
    ui,
    stemsAndBranches,
    rokuyoHanzi,
    sonEomneunNalHanNom,
    "潤",
  ].join("");
}
