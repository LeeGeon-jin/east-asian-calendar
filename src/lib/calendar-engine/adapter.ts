import {
  toLunar,
  toSolar,
  solarTerms as amSolarTerms,
  yearPillar,
  dayPillar,
  allTietKhi,
  kinhDoMatTroiUT,
  jdFromDate,
  jdToDate,
} from "@nhatnguyet/am-lich";
import type {
  AppLocale,
  CalendarSystem,
  GregorianDate,
  SolarTermMoment,
  TraditionalDate,
  TraditionalDateInfo,
} from "./types";
import { SYSTEMS } from "./systems";
import {
  applySolarTermOverrides,
  baseCountryForGregorian,
  correctSolarFromTraditional,
  correctTraditionalFromSolar,
  monthStartOverridesFor,
  solarTermOverridesFor,
  solarTermTimeZoneHours,
} from "./historical";
import type { LunarFn, SolarFn } from "./historical";

/** Vietnam civil zone used by @nhatnguyet/am-lich solar-term solver. */
const TIME_ZONE_VN = 7;
const MEAN_SUN_DEG_PER_DAY = 360 / 365.2422;
/** Same convergence threshold as am-lich `tinhMocTietKhi` (minutes). */
const SOLAR_TERM_NEWTON_MINUTES = 0.001;

function roundHalfAwayFromZero(x: number): number {
  const t = Math.trunc(x);
  return Math.abs(x - t) >= 0.5 ? t + Math.sign(x) : t;
}

/**
 * Exact (unrounded) Vietnam-local Julian day when the Sun reaches `longitude`.
 * Mirrors am-lich Newton solve before its minute rounding step.
 */
function exactSolarTermJdVn(longitude: number, index: number, year: number): number {
  const residual = (jd: number): number => {
    let d = kinhDoMatTroiUT(jd - TIME_ZONE_VN / 24) - longitude;
    while (d >= 180) d -= 360;
    while (d < -180) d += 360;
    return d;
  };

  let jd = jdFromDate(20, 3, year) + (index * 365.2422) / 24;
  if (index >= 19) jd -= 365.2422;
  for (let i = 0; i < 30; i++) {
    const step = residual(jd) / MEAN_SUN_DEG_PER_DAY;
    jd -= step;
    if (Math.abs(step) * 1440 < SOLAR_TERM_NEWTON_MINUTES) break;
  }
  return jd;
}

/**
 * Format an exact VN-local JD into a civil date/time in `timeZoneHours`.
 * Applies am-lich's minute rounding and clamps the last half-minute of a day
 * to 23:59 of that same day — fixing UTC+9 midnight rollover (e.g. 2030 雨水
 * at 23:59:45 JST must stay on 2030-02-18, not become 00:00 on the 19th).
 */
function formatSolarTermLocal(
  jdVn: number,
  timeZoneHours: number,
): { date: string; time: string } {
  const jdLocal = jdVn - TIME_ZONE_VN / 24 + timeZoneHours / 24;
  const dayJd = Math.floor(jdLocal + 0.5);
  let minutes = Math.trunc(roundHalfAwayFromZero((jdLocal + 0.5 - dayJd) * 1440));
  if (minutes > 1439) minutes = 1439;
  const sd = jdToDate(dayJd);
  return {
    date: formatYmd({ year: sd.year, month: sd.month, day: sd.day }),
    time: `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`,
  };
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatYmd(d: GregorianDate): string {
  return `${d.year}-${pad(d.month)}-${pad(d.day)}`;
}

export function parseYmd(s: string): GregorianDate {
  const [y, m, d] = s.split("-").map(Number);
  return { year: y, month: m, day: d };
}

/**
 * User-visible Gregorian date string.
 * Vietnamese uses day-month-year (`DD-MM-YYYY`); all other locales keep
 * the existing ISO-style `YYYY-MM-DD` display.
 * Does not replace internal ISO keys used for storage / state.
 */
export function formatGregorianDate(
  isoOrDate: string | GregorianDate,
  locale: AppLocale,
): string {
  if (locale !== "vi" && typeof isoOrDate === "string") return isoOrDate;
  const g = typeof isoOrDate === "string" ? parseYmd(isoOrDate) : isoOrDate;
  if (locale === "vi") {
    return `${pad(g.day)}-${pad(g.month)}-${g.year}`;
  }
  return formatYmd(g);
}

/** Partial day-month: `DD-MM` (vi) or `MM-DD` (other locales). */
export function formatGregorianDayMonth(
  isoOrDate: string | GregorianDate,
  locale: AppLocale,
): string {
  const g = typeof isoOrDate === "string" ? parseYmd(isoOrDate) : isoOrDate;
  if (locale === "vi") {
    return `${pad(g.day)}-${pad(g.month)}`;
  }
  return `${pad(g.month)}-${pad(g.day)}`;
}

/** Partial month-year: `MM-YYYY` (vi) or `YYYY-MM` (other locales). */
export function formatGregorianMonthYear(
  year: number,
  month: number,
  locale: AppLocale,
): string {
  if (locale === "vi") {
    return `${pad(month)}-${year}`;
  }
  return `${year}-${pad(month)}`;
}

/** Day-of-month digits only (`26`), zero-padded. */
export function formatGregorianDayNumber(
  isoOrDate: string | GregorianDate | number,
): string {
  if (typeof isoOrDate === "number") return pad(isoOrDate);
  const g = typeof isoOrDate === "string" ? parseYmd(isoOrDate) : isoOrDate;
  return pad(g.day);
}

function amLang(locale: AppLocale): "zh" | "en" | "vi" {
  if (locale.startsWith("zh")) return "zh";
  if (locale === "vi") return "vi";
  return "en";
}

function vietnamZodiac(zodiac: string, locale: AppLocale): string {
  if (locale === "en" && zodiac === "Ox") return "Water Buffalo";
  if (
    (locale === "zh-CN" || locale === "zh-TW") &&
    (zodiac === "牛" || zodiac === "Ox")
  ) {
    return "水牛";
  }
  return zodiac;
}

/** Patch library solar-term label when an official override moves the civil day. */
function patchSolarTermLabel(
  solarDate: string,
  system: CalendarSystem,
  locale: AppLocale,
  libraryTerm: string | null,
): string | null {
  const y = Number(solarDate.slice(0, 4));
  const overrides = [y - 1, y, y + 1].flatMap((oy) =>
    solarTermOverridesFor(system, oy),
  );
  if (overrides.length === 0) return libraryTerm;

  let solarTerm = libraryTerm;
  const hit = overrides.find((o) => o.date === solarDate);
  const movedAway = overrides.some((o) => {
    if (o.date === solarDate) return false;
    const tk = allTietKhi().find((t) => t.index === o.index);
    if (!tk) return false;
    const uncorrected = formatSolarTermLocal(
      exactSolarTermJdVn(tk.kinhDo, tk.index, o.year),
      solarTermTimeZoneHours(system, o.year),
    );
    return uncorrected.date === solarDate;
  });
  if (movedAway) solarTerm = null;
  if (hit) {
    const named = getSolarTerms(hit.year, system, locale).find(
      (t) => t.index === hit.index,
    );
    solarTerm = named?.name ?? solarTerm;
  }
  return solarTerm;
}

/** Convert Gregorian → traditional date for a calendar system */
export function toTraditional(
  date: string | GregorianDate,
  system: CalendarSystem,
  locale: AppLocale = "en",
): TraditionalDateInfo {
  const solarDate = typeof date === "string" ? date : formatYmd(date);
  const lang = amLang(locale);
  const country = baseCountryForGregorian(system, solarDate);
  const raw = toLunar(solarDate, { country, lang, terms: "han" });

  // Month-start overrides only exist for a handful of pre-1929 Chinese months.
  // Skip the correction path entirely outside those Gregorian years.
  const allOverrides = monthStartOverridesFor(system, country);
  const gy = Number(solarDate.slice(0, 4));
  const overrides = allOverrides.filter((o) => {
    const sy = Number(o.start.slice(0, 4));
    return sy === gy || sy === gy - 1 || sy === gy + 1;
  });

  let year = raw.year;
  let month = raw.month;
  let day = raw.day;
  let isLeapMonth = Boolean(raw.leap);
  let yearStemBranch = raw.yearName as string;
  let monthStemBranch = raw.monthName as string;
  let zodiac = vietnamZodiac(raw.zodiac as string, locale);

  if (overrides.length > 0) {
    const corrected = correctTraditionalFromSolar(
      system,
      solarDate,
      toLunar as unknown as LunarFn,
      toSolar as unknown as SolarFn,
    );
    year = corrected.year;
    month = corrected.month;
    day = corrected.day;
    isLeapMonth = Boolean(corrected.leap);

    if (
      year !== raw.year ||
      month !== raw.month ||
      isLeapMonth !== Boolean(raw.leap)
    ) {
      // Year/month stems must follow the corrected traditional month.
      try {
        const engDate = toSolar(
          {
            year,
            month,
            day: Math.min(day, 29),
            leap: isLeapMonth,
          },
          { country },
        ).date;
        const labeled = toLunar(engDate, { country, lang, terms: "han" });
        yearStemBranch = labeled.yearName as string;
        monthStemBranch = labeled.monthName as string;
        zodiac = vietnamZodiac(labeled.zodiac as string, locale);
      } catch {
        try {
          yearStemBranch = yearPillar(year, { lang, terms: "han" }).label;
        } catch {
          // keep raw stems
        }
      }
    }
  }

  return {
    year,
    month,
    day,
    isLeapMonth,
    solarDate,
    yearStemBranch,
    monthStemBranch,
    dayStemBranch: raw.dayName as string,
    zodiac,
    solarTerm: patchSolarTermLabel(
      solarDate,
      system,
      locale,
      (raw.solarTerm as string) || null,
    ),
    country,
    timeZone: SYSTEMS[system].timeZoneHours,
  };
}

/** Convert traditional → Gregorian; throws if date does not exist */
export function toGregorian(
  traditional: TraditionalDate,
  system: CalendarSystem,
): GregorianDate & { date: string } {
  const r = correctSolarFromTraditional(
    system,
    traditional,
    toSolar as unknown as SolarFn,
  );
  return { year: r.year, month: r.month, day: r.day, date: r.date };
}

/** Whether a traditional date exists in the given system */
export function traditionalDateExists(
  traditional: TraditionalDate,
  system: CalendarSystem,
): boolean {
  try {
    toGregorian(traditional, system);
    return true;
  } catch {
    return false;
  }
}

export function hasDay30(
  year: number,
  month: number,
  isLeapMonth: boolean,
  system: CalendarSystem,
): boolean {
  return traditionalDateExists(
    { year, month, day: 30, isLeapMonth },
    system,
  );
}

export function getMonthLength(
  year: number,
  month: number,
  isLeapMonth: boolean,
  system: CalendarSystem,
): 29 | 30 {
  return hasDay30(year, month, isLeapMonth, system) ? 30 : 29;
}

/** Leap month number (1-12) for a traditional year, or null */
export function getLeapMonth(
  year: number,
  system: CalendarSystem,
): number | null {
  // Probe months 1-12 for a leap occurrence by scanning ~13 months of Gregorian
  const start = toGregorian(
    { year, month: 1, day: 1, isLeapMonth: false },
    system,
  );
  const cursor = new Date(Date.UTC(start.year, start.month - 1, start.day));
  for (let i = 0; i < 400; i++) {
    const ymd = formatYmd({
      year: cursor.getUTCFullYear(),
      month: cursor.getUTCMonth() + 1,
      day: cursor.getUTCDate(),
    });
    let t;
    try {
      t = toTraditional(ymd, system);
    } catch {
      // Gregorian probe can step past the engine ceiling near year 2100.
      break;
    }
    if (t.year > year) break;
    if (t.year === year && t.isLeapMonth) return t.month;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return null;
}

/**
 * 24 solar-term moments that fall in a Gregorian year, in the calendar
 * system's civil timezone.
 *
 * Uses am-lich's astronomical solve, then rounds in the *target* timezone
 * (with same-day 23:59 clamp) so near-midnight instants like 2030 Rain Water
 * at 23:59:45 UTC+9 stay on 02-18 instead of rolling to 00:00 on 02-19.
 */
const solarTermsCache = new Map<string, SolarTermMoment[]>();

export function getSolarTerms(
  year: number,
  system: CalendarSystem,
  locale: AppLocale = "en",
): SolarTermMoment[] {
  // Historical Vietnamese years through 1967 follow Chinese civil moments.
  const timeZone = solarTermTimeZoneHours(system, year);
  const lang = amLang(locale);
  const cacheKey = `${year}|${system}|${lang}`;
  const cached = solarTermsCache.get(cacheKey);
  if (cached) return cached;

  // Labels from am-lich (timezone-independent); civil date/time recomputed below.
  const metaByLon = new Map<
    number,
    { name: string; nameVi: string; kind: "jie" | "qi" }
  >();
  for (const y of [year - 1, year, year + 1]) {
    for (const t of amSolarTerms(y, { country: "VN", lang })) {
      metaByLon.set(t.longitude, {
        name: t.name,
        nameVi: t.nameVi,
        kind: t.kind,
      });
    }
  }

  let out: SolarTermMoment[] = [];
  // Terms near year boundaries may be solved in year-1 / year / year+1.
  for (const solveYear of [year - 1, year, year + 1]) {
    for (const tk of allTietKhi()) {
      const jdVn = exactSolarTermJdVn(tk.kinhDo, tk.index, solveYear);
      const local = formatSolarTermLocal(jdVn, timeZone);
      if (Number(local.date.slice(0, 4)) !== year) continue;
      const meta = metaByLon.get(tk.kinhDo);
      out.push({
        index: tk.index,
        name: meta?.name ?? (lang === "vi" ? tk.ten : tk.tenEn),
        nameVi: meta?.nameVi ?? tk.ten,
        kind: meta?.kind ?? (tk.laTiet ? "jie" : "qi"),
        date: local.date,
        time: local.time,
        // Report the calendar system's nominal zone (vi stays 7) even when the
        // historical solve used Chinese UT+8 for years ≤ 1967.
        timeZone: SYSTEMS[system].timeZoneHours,
        longitude: tk.kinhDo,
      });
    }
  }

  out = applySolarTermOverrides(system, year, out);
  // After date overrides, a term may have moved across the Gregorian year line.
  out = out.filter((t) => Number(t.date.slice(0, 4)) === year);

  const have = new Set(out.map((t) => t.index));
  for (const o of solarTermOverridesFor(system, year)) {
    if (have.has(o.index)) continue;
    // Uncorrected solve landed in year±1; insert the official moment.
    const tk = allTietKhi().find((t) => t.index === o.index);
    if (!tk) continue;
    const meta = metaByLon.get(tk.kinhDo);
    out.push({
      index: tk.index,
      name: meta?.name ?? (lang === "vi" ? tk.ten : tk.tenEn),
      nameVi: meta?.nameVi ?? tk.ten,
      kind: meta?.kind ?? (tk.laTiet ? "jie" : "qi"),
      date: o.date,
      time: o.time,
      timeZone: SYSTEMS[system].timeZoneHours,
      longitude: tk.kinhDo,
    });
    have.add(o.index);
  }

  out.sort((a, b) =>
    a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date),
  );
  solarTermsCache.set(cacheKey, out);
  return out;
}

export function getSolarTermOn(
  date: string | GregorianDate,
  system: CalendarSystem,
  locale: AppLocale = "en",
): { current: SolarTermMoment; next: SolarTermMoment } {
  const solarDate = typeof date === "string" ? date : formatYmd(date);
  const y = Number(solarDate.slice(0, 4));
  const ds = [
    ...getSolarTerms(y - 1, system, locale),
    ...getSolarTerms(y, system, locale),
    ...getSolarTerms(y + 1, system, locale),
  ];
  let i = -1;
  for (let k = 0; k < ds.length; k++) {
    if (ds[k].date <= solarDate) i = k;
  }
  return { current: ds[i]!, next: ds[i + 1]! };
}

/** Gregorian YYYY-MM-DD plus an integer day offset (UTC calendar arithmetic). */
export function addGregorianDays(ymd: string, days: number): string {
  const g = parseYmd(ymd);
  const dt = new Date(Date.UTC(g.year, g.month - 1, g.day + days));
  return formatYmd({
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  });
}

/**
 * Korean Hansik: previous Winter Solstice (index 18) in this system's
 * timezone + `days` (normally 105).
 */
export function getHansikGregorianDate(
  year: number,
  system: CalendarSystem,
  daysAfterPrevWinterSolstice = 105,
): string {
  const prevSolstice = getSolarTerms(year - 1, system).find((t) => t.index === 18);
  if (!prevSolstice) {
    throw new Error(`Winter Solstice missing for ${year - 1} (${system})`);
  }
  return addGregorianDays(prevSolstice.date, daysAfterPrevWinterSolstice);
}

export function getNewYearGregorian(
  traditionalYear: number,
  system: CalendarSystem,
): GregorianDate & { date: string } {
  return toGregorian(
    { year: traditionalYear, month: 1, day: 1, isLeapMonth: false },
    system,
  );
}

const DAY_ZH = [
  "",
  "初一",
  "初二",
  "初三",
  "初四",
  "初五",
  "初六",
  "初七",
  "初八",
  "初九",
  "初十",
  "十一",
  "十二",
  "十三",
  "十四",
  "十五",
  "十六",
  "十七",
  "十八",
  "十九",
  "二十",
  "廿一",
  "廿二",
  "廿三",
  "廿四",
  "廿五",
  "廿六",
  "廿七",
  "廿八",
  "廿九",
  "三十",
];

const MONTH_ZH = [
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
  "腊月",
];

const MONTH_ZH_TW = [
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
];

/** Format traditional day number for display (detail / week / archive / picker) */
export function formatTraditionalDay(day: number, locale: AppLocale): string {
  if (locale === "zh-CN" || locale === "zh-TW") {
    return DAY_ZH[day] ?? String(day);
  }
  if (locale === "ja") {
    return `${day}日`;
  }
  if (locale === "ko") {
    return `${day}일`;
  }
  if (locale === "vi") {
    if (day === 1) return "mùng 1";
    if (day <= 10) return `mùng ${day}`;
    return String(day);
  }
  return `Day ${day}`;
}

/**
 * Compact traditional day label for month / year calendar cells.
 * zh-CN / zh-TW keep classic two-character names; vi / ko / ja / en use
 * plain Arabic numerals so narrow grids stay aligned (no wrap / truncation).
 */
export function formatTraditionalDayCell(
  day: number,
  locale: AppLocale,
): string {
  if (locale === "zh-CN" || locale === "zh-TW") {
    return DAY_ZH[day] ?? String(day);
  }
  return String(day);
}

const MONTH_JA = [
  "",
  "睦月",
  "如月",
  "弥生",
  "卯月",
  "皐月",
  "水無月",
  "文月",
  "葉月",
  "長月",
  "神無月",
  "霜月",
  "師走",
];

const MONTH_VI = [
  "",
  "Giêng",
  "Hai",
  "Ba",
  "Tư",
  "Năm",
  "Sáu",
  "Bảy",
  "Tám",
  "Chín",
  "Mười",
  "Một",
  "Chạp",
];

/** Format traditional month name */
export function formatTraditionalMonth(
  month: number,
  isLeapMonth: boolean,
  locale: AppLocale,
): string {
  if (locale === "zh-CN") {
    const base = MONTH_ZH[month] ?? `${month}月`;
    return isLeapMonth ? `闰${base}` : base;
  }
  if (locale === "zh-TW") {
    const base = MONTH_ZH_TW[month] ?? `${month}月`;
    return isLeapMonth ? `閏${base}` : base;
  }
  if (locale === "ja") {
    const base = MONTH_JA[month] ?? `${month}月`;
    return isLeapMonth ? `閏${base}` : base;
  }
  if (locale === "ko") {
    return isLeapMonth ? `윤${month}월` : `${month}월`;
  }
  if (locale === "vi") {
    // Word order matches Hán-Nôm: `tháng Sáu nhuận` ↔ `𣎃𦒹潤`
    const base = `tháng ${MONTH_VI[month] ?? month}`;
    return isLeapMonth ? `${base} nhuận` : base;
  }
  // en — never use the word "Lunar"
  return isLeapMonth ? `Leap Month ${month}` : `Month ${month}`;
}

/** Gregorian month label for the 1st-of-month small text (with underline in UI) */
export function formatGregorianMonthLabel(
  month: number,
  locale: AppLocale,
): string {
  if (locale === "en") {
    const names = [
      "",
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return names[month] ?? String(month);
  }
  if (locale === "ko") return `${month}월`;
  if (locale === "vi") return `Thg ${month}`;
  if (locale === "ja") return `${month}月`;
  return `${month}月`;
}

/** Rokuyo names in Japanese (ja / zh UI + compact month/week cells). */
export const ROKUYO_JA = [
  "大安",
  "赤口",
  "先勝",
  "友引",
  "先負",
  "仏滅",
] as const;
/**
 * Traditional Hanzi paired with ko / vi / en when `hanziSideBySide` is on.
 * Uses 佛滅 (not Japanese 仏滅) for the sixth day.
 */
export const ROKUYO_HANZI = [
  "大安",
  "赤口",
  "先勝",
  "友引",
  "先負",
  "佛滅",
] as const;
/** Korean Hangul primary labels for Rokuyo. */
export const ROKUYO_KO = [
  "대안",
  "적구",
  "선승",
  "우인",
  "선부",
  "불멸",
] as const;
/** Vietnamese quốc ngữ primary labels for Rokuyo. */
export const ROKUYO_VI = [
  "Đại An",
  "Xích Khẩu",
  "Tiên Thắng",
  "Hữu Dẫn",
  "Tiên Phụ",
  "Phật Diệt",
] as const;
/** English romanizations for Rokuyo (index matches ROKUYO_JA). */
export const ROKUYO_EN = [
  "Taian",
  "Shakku",
  "Sensho",
  "Tomobiki",
  "Sembu",
  "Butsumetsu",
] as const;

/**
 * Rokuyo index from traditional month + day.
 * Formula: `(month + day) % 6` with 0=大安 … 5=仏滅.
 * Leap months use the same month number as the regular month.
 */
export function rokuyoIndex(traditionalMonth: number, traditionalDay: number): number {
  return (((traditionalMonth + traditionalDay) % 6) + 6) % 6;
}

function rokuyoSlot(index: number): number {
  return ((index % 6) + 6) % 6;
}

/** Primary Rokuyo label for a locale (no Hanzi pairing). */
export function rokuyoName(index: number, locale: AppLocale = "ja"): string {
  const i = rokuyoSlot(index);
  if (locale === "en") return ROKUYO_EN[i];
  if (locale === "ko") return ROKUYO_KO[i];
  if (locale === "vi") return ROKUYO_VI[i];
  return ROKUYO_JA[i];
}

/** Hanzi form used for ko / vi / en `hanziSideBySide` pairing. */
export function rokuyoHanzi(index: number): string {
  return ROKUYO_HANZI[rokuyoSlot(index)];
}

/** Compact 2-char Japanese glyph for month / week strip cells. */
export function rokuyoCompactName(index: number): string {
  return ROKUYO_JA[rokuyoSlot(index)];
}

/**
 * Japanese Rokuyo (六曜) for a Gregorian date under the active calendar system.
 * Uses traditional month/day: `(month + day) % 6` (leap month keeps the same month number).
 * `name` is the locale primary label only — use `formatRokuyo` for side-by-side.
 */
export function getRokuyo(
  date: string | GregorianDate,
  system: CalendarSystem = "jp",
  locale: AppLocale = "ja",
): { index: number; name: string } {
  const trad = toTraditional(date, system, locale);
  const index = rokuyoIndex(trad.month, trad.day);
  return { index, name: rokuyoName(index, locale) };
}

export function getYearStemBranch(
  traditionalYear: number,
  locale: AppLocale = "zh-CN",
): string {
  const p = yearPillar(traditionalYear, {
    lang: amLang(locale),
    terms: "han",
  });
  return p.label;
}

export function getDayStemBranch(
  date: string | GregorianDate,
  locale: AppLocale = "zh-CN",
): string {
  const solarDate = typeof date === "string" ? date : formatYmd(date);
  const p = dayPillar(solarDate, { lang: amLang(locale), terms: "han" });
  return p.label;
}

export function todayYmd(timeZoneHours = 8): string {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const local = new Date(utc + timeZoneHours * 3600000);
  return formatYmd({
    year: local.getFullYear(),
    month: local.getMonth() + 1,
    day: local.getDate(),
  });
}

export function todayInSystem(system: CalendarSystem): string {
  return todayYmd(SYSTEMS[system].timeZoneHours);
}

/** Iterate all Gregorian days in a traditional month */
export function daysInTraditionalMonth(
  year: number,
  month: number,
  isLeapMonth: boolean,
  system: CalendarSystem,
): Array<{ gregorian: GregorianDate & { date: string }; traditional: TraditionalDateInfo }> {
  const length = getMonthLength(year, month, isLeapMonth, system);
  const result = [];
  for (let day = 1; day <= length; day++) {
    const g = toGregorian({ year, month, day, isLeapMonth }, system);
    const t = toTraditional(g.date, system);
    result.push({ gregorian: g, traditional: t });
  }
  return result;
}

/** List traditional months in a traditional year (12 or 13 with leap) */
export function monthsInTraditionalYear(
  year: number,
  system: CalendarSystem,
): Array<{ month: number; isLeapMonth: boolean }> {
  const leap = getLeapMonth(year, system);
  const months: Array<{ month: number; isLeapMonth: boolean }> = [];
  for (let m = 1; m <= 12; m++) {
    months.push({ month: m, isLeapMonth: false });
    if (leap === m) months.push({ month: m, isLeapMonth: true });
  }
  return months;
}
