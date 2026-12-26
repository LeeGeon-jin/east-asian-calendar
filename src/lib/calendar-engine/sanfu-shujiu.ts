import { addGregorianDays, getSolarTerms } from "./adapter";
import { getDayStemBranchHanzi } from "./hanzi-display";
import type { CalendarSystem } from "./types";

/** Heavenly stem 庚 — Sanfu Geng-day rule (every 10 days). */
const GENG = "庚";

const SANFU_IDS = ["ss-chufu", "ss-zhongfu", "ss-mofu"] as const;
const SHUJIU_IDS = [
  "ss-yijiu",
  "ss-erjiu",
  "ss-sanjiu",
  "ss-sijiu",
  "ss-wujiu",
  "ss-liujiu",
  "ss-qijiu",
  "ss-bajiu",
  "ss-jiujiu",
] as const;

export type SanfuId = (typeof SANFU_IDS)[number];
export type ShujiuId = (typeof SHUJIU_IDS)[number];
export type SanfuShujiuId = SanfuId | ShujiuId;

export interface SanfuSeason {
  /** 初伏 first day */
  chufu: string;
  /** 中伏 first day */
  zhongfu: string;
  /** 末伏 first day */
  mofu: string;
  /** 中伏 length: 10 or 20 days (China Astronomical Almanac) */
  zhongfuDays: 10 | 20;
}

export interface SanfuShujiuOccurrence {
  id: SanfuShujiuId;
  date: string;
}

function isGengDay(ymd: string): boolean {
  return getDayStemBranchHanzi(ymd).startsWith(GENG);
}

/**
 * N-th 庚 day on or after `startYmd` (inclusive).
 * If `startYmd` itself is a Geng day, it counts as the 1st.
 */
export function findNthGengDayOnOrAfter(startYmd: string, n: number): string {
  if (n < 1) throw new Error(`n must be >= 1, got ${n}`);
  let ymd = startYmd;
  let count = 0;
  for (let i = 0; i < 80; i++) {
    if (isGengDay(ymd)) {
      count += 1;
      if (count === n) return ymd;
    }
    ymd = addGregorianDays(ymd, 1);
  }
  throw new Error(`No ${n}-th Geng day within 80 days of ${startYmd}`);
}

function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  const ms =
    Date.UTC(by!, bm! - 1, bd!) - Date.UTC(ay!, am! - 1, ad!);
  return Math.round(ms / 86_400_000);
}

/**
 * Sanfu (三伏) for a Gregorian summer year in the active calendar TZ.
 * Uses Summer Solstice (index 6) and Beginning of Autumn (index 9).
 */
export function getSanfuForYear(
  year: number,
  system: CalendarSystem,
): SanfuSeason {
  const terms = getSolarTerms(year, system);
  const xiazhi = terms.find((t) => t.index === 6);
  const liqiu = terms.find((t) => t.index === 9);
  if (!xiazhi || !liqiu) {
    throw new Error(`夏至/立秋 missing for ${year} (${system})`);
  }
  const chufu = findNthGengDayOnOrAfter(xiazhi.date, 3);
  const zhongfu = findNthGengDayOnOrAfter(xiazhi.date, 4);
  const mofu = findNthGengDayOnOrAfter(liqiu.date, 1);
  const gap = daysBetween(zhongfu, mofu);
  const zhongfuDays: 10 | 20 = gap >= 20 ? 20 : 10;
  return { chufu, zhongfu, mofu, zhongfuDays };
}

/**
 * Shujiu (数九) start dates for the winter that begins at Winter Solstice
 * of `solsticeYear` (一九 on 冬至 itself, then +9 … +72 days).
 */
export function getShujiuStartsForSolsticeYear(
  solsticeYear: number,
  system: CalendarSystem,
): string[] {
  const terms = getSolarTerms(solsticeYear, system);
  const dongzhi = terms.find((t) => t.index === 18);
  if (!dongzhi) {
    throw new Error(`冬至 missing for ${solsticeYear} (${system})`);
  }
  return Array.from({ length: 9 }, (_, i) =>
    addGregorianDays(dongzhi.date, i * 9),
  );
}

/**
 * Seasonal markers whose **first day** falls on `ymd`.
 * Jan–Mar look up the previous year's Winter Solstice for 二九–九九.
 */
export function sanfuShujiuOnDate(
  ymd: string,
  system: CalendarSystem,
): SanfuShujiuOccurrence[] {
  const year = Number(ymd.slice(0, 4));
  const month = Number(ymd.slice(5, 7));
  const out: SanfuShujiuOccurrence[] = [];

  if (month >= 6 && month <= 9) {
    const s = cachedSanfu(year, system);
    const pairs: Array<[SanfuId, string]> = [
      ["ss-chufu", s.chufu],
      ["ss-zhongfu", s.zhongfu],
      ["ss-mofu", s.mofu],
    ];
    for (const [id, date] of pairs) {
      if (date === ymd) out.push({ id, date });
    }
  }

  if (month === 12 || month <= 3) {
    const solsticeYear = month === 12 ? year : year - 1;
    const starts = cachedShujiu(solsticeYear, system);
    starts.forEach((date, i) => {
      if (date === ymd) {
        out.push({ id: SHUJIU_IDS[i]!, date });
      }
    });
  }

  return out;
}

export { SANFU_IDS, SHUJIU_IDS };

const sanfuCache = new Map<string, SanfuSeason>();
const shujiuCache = new Map<string, string[]>();

function cached<T>(
  cache: Map<string, T>,
  key: string,
  compute: () => T,
): T {
  const hit = cache.get(key);
  if (hit) return hit;
  const value = compute();
  if (cache.size >= 64) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, value);
  return value;
}

function cachedSanfu(year: number, system: CalendarSystem): SanfuSeason {
  return cached(sanfuCache, `${system}:${year}`, () => getSanfuForYear(year, system));
}

function cachedShujiu(year: number, system: CalendarSystem): string[] {
  return cached(shujiuCache, `${system}:${year}`, () =>
    getShujiuStartsForSolsticeYear(year, system),
  );
}

/** Next occurrence of a seasonal marker on or after the given date. */
export function nextSanfuShujiuDate(
  id: string,
  fromYmd: string,
  system: CalendarSystem,
): string | null {
  const year = Number(fromYmd.slice(0, 4));
  const dates: string[] = [];
  const fu = (SANFU_IDS as readonly string[]).indexOf(id);
  const jiu = (SHUJIU_IDS as readonly string[]).indexOf(id);
  for (const y of [year - 1, year, year + 1]) {
    if (fu >= 0) {
      const s = cachedSanfu(y, system);
      dates.push([s.chufu, s.zhongfu, s.mofu][fu]!);
    } else if (jiu >= 0) {
      dates.push(cachedShujiu(y, system)[jiu]!);
    }
  }
  return dates.filter((d) => d >= fromYmd).sort()[0] ?? null;
}
