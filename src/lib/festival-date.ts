import type { FestivalEntry } from "@/data/festivals";
import {
  findNthStemDayOnOrAfter,
  getHansikGregorianDate,
  getMonthLength,
  getSanfuForYear,
  getShujiuStartsForSolsticeYear,
  getSolarTerms,
  toGregorian,
  toTraditional,
  type CalendarSystem,
} from "@/lib/calendar-engine";
import { SHUJIU_IDS, type SanfuId } from "@/lib/calendar-engine/sanfu-shujiu";

const SANFU_BY_ID: Record<SanfuId, "chufu" | "zhongfu" | "mofu"> = {
  "ss-chufu": "chufu",
  "ss-zhongfu": "zhongfu",
  "ss-mofu": "mofu",
};

/**
 * Resolve the Gregorian YYYY-MM-DD for a festival / solar term / seasonal
 * marker relative to an anchor date (usually the currently selected day).
 *
 * - Traditional festivals use the traditional year of the anchor.
 * - Solar-term-linked rows and the 24 节气 use the Gregorian year of the anchor.
 * - 三伏 use that Gregorian summer; 数九 use the winter season containing the
 *   anchor (Jan–Mar → previous solstice year; otherwise this calendar year).
 */
export function gregorianYmdForFestivalEntry(
  entry: FestivalEntry,
  anchorYmd: string,
  system: CalendarSystem,
): string | null {
  const gregorianYear = Number(anchorYmd.slice(0, 4));
  if (!Number.isFinite(gregorianYear)) return null;

  if (entry.type === "seasonalMarker") {
    return seasonalMarkerYmd(entry.id, anchorYmd, system);
  }

  const daysAfter = entry.flags?.daysAfterPrevWinterSolstice;
  if (daysAfter != null) {
    try {
      return getHansikGregorianDate(gregorianYear, system, daysAfter);
    } catch {
      return null;
    }
  }

  if (entry.solarTermIndex != null) {
    try {
      const terms = getSolarTerms(gregorianYear, system);
      return terms.find((t) => t.index === entry.solarTermIndex)?.date ?? null;
    } catch {
      return null;
    }
  }

  const nthStem = entry.flags?.nthHeavenlyStemOnOrAfterTerm;
  if (nthStem) {
    try {
      const terms = getSolarTerms(gregorianYear, system);
      const start = terms.find((t) => t.index === nthStem.solarTermIndex);
      if (!start) return null;
      return findNthStemDayOnOrAfter(start.date, nthStem.stem, nthStem.n);
    } catch {
      return null;
    }
  }

  if (entry.type === "solarTerm") return null;

  try {
    const tradYear = toTraditional(anchorYmd, system).year;
    // lastDayOfMonth12 (除夕) or lastDayOfMonth (e.g. Chaoshan 关孤门 month 7)
    const lastDayMonth = entry.flags?.lastDayOfMonth12
      ? 12
      : entry.flags?.lastDayOfMonth;
    if (lastDayMonth != null) {
      const day = getMonthLength(tradYear, lastDayMonth, false, system);
      return toGregorian(
        {
          year: tradYear,
          month: lastDayMonth,
          day,
          isLeapMonth: false,
        },
        system,
      ).date;
    }
    // dayBeforeLastDayOfMonth12 (土家族过赶年): 除夕前一天
    if (entry.flags?.dayBeforeLastDayOfMonth12) {
      const day = getMonthLength(tradYear, 12, false, system) - 1;
      return toGregorian(
        {
          year: tradYear,
          month: 12,
          day,
          isLeapMonth: false,
        },
        system,
      ).date;
    }
    if (entry.traditionalMonth < 1 || entry.traditionalDay < 1) return null;
    return toGregorian(
      {
        year: tradYear,
        month: entry.traditionalMonth,
        day: entry.traditionalDay,
        isLeapMonth: Boolean(entry.isLeapMonth),
      },
      system,
    ).date;
  } catch {
    return null;
  }
}

function seasonalMarkerYmd(
  id: string,
  anchorYmd: string,
  system: CalendarSystem,
): string | null {
  const year = Number(anchorYmd.slice(0, 4));
  const month = Number(anchorYmd.slice(5, 7));
  try {
    const sanfuKey = SANFU_BY_ID[id as SanfuId];
    if (sanfuKey) {
      const season = getSanfuForYear(year, system);
      return season[sanfuKey];
    }
    const shujiuIndex = (SHUJIU_IDS as readonly string[]).indexOf(id);
    if (shujiuIndex >= 0) {
      // Same season window as sanfuShujiuOnDate: Jan–Mar belong to the
      // previous Winter Solstice; Dec and Apr–Nov use this Gregorian year.
      const solsticeYear = month <= 3 ? year - 1 : year;
      const starts = getShujiuStartsForSolsticeYear(solsticeYear, system);
      return starts[shujiuIndex] ?? null;
    }
  } catch {
    return null;
  }
  return null;
}

/** Search result kinds that open EventDetailSheet (vs date jump → week). */
export type SearchDetailKind =
  | "festival"
  | "solarTerm"
  | "seasonalMarker"
  | "user";

export interface SearchDetailOpen {
  kind: SearchDetailKind;
  id: string;
  /** Gregorian date the detail sheet must show */
  ymd: string;
}

/**
 * Build the open-detail payload for a Search hit so EventDetailSheet uses
 * the matched item's date instead of whatever `selectedYmd` currently is.
 */
export function searchDetailOpenForFestival(
  entry: FestivalEntry,
  anchorYmd: string,
  system: CalendarSystem,
): SearchDetailOpen | null {
  const ymd = gregorianYmdForFestivalEntry(entry, anchorYmd, system);
  if (!ymd) return null;
  const kind: SearchDetailKind =
    entry.type === "solarTerm"
      ? "solarTerm"
      : entry.type === "seasonalMarker"
        ? "seasonalMarker"
        : "festival";
  return { kind, id: entry.id, ymd };
}

export function searchDetailOpenForUserEvent(
  id: string,
  gregorianDate: string,
): SearchDetailOpen {
  return { kind: "user", id, ymd: gregorianDate };
}
