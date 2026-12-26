import {
  getBaseFestivals,
  SOLAR_TERM_FESTIVALS,
  type FestivalEntry,
} from "@/data/festivals";
import { getMonthLength, toGregorian, type CalendarSystem } from "@/lib/calendar-engine";
import type { AppSettings } from "@/lib/db/schema";
import { ALL_EXPANSION_FESTIVALS, getEnabledPackFestivals } from "./packs";

export {
  ALL_EXPANSION_FESTIVALS,
  PACK_SETTING_KEY,
  festivalsForPack,
  getEnabledPackFestivals,
  packCategoryMessageKey,
} from "./packs";

/** Base pack for the active calendar system plus enabled expansion packs. */
export function getFestivalsForSettings(
  system: CalendarSystem,
  settings: AppSettings,
): FestivalEntry[] {
  return [...getBaseFestivals(system), ...getEnabledPackFestivals(settings)];
}

/** Resolve a built-in festival/solar-term row by id (any pack, any system). */
export function findBuiltInFestival(
  id: string,
  system: CalendarSystem,
  settings?: AppSettings,
): FestivalEntry | undefined {
  const fromBase = getBaseFestivals(system).find((f) => f.id === id);
  if (fromBase) return fromBase;
  const fromSolar = SOLAR_TERM_FESTIVALS.find((f) => f.id === id);
  if (fromSolar) return fromSolar;
  if (settings) {
    return getEnabledPackFestivals(settings).find((f) => f.id === id);
  }
  return ALL_EXPANSION_FESTIVALS.find((f) => f.id === id);
}

/** Match an expansion festival against an already converted traditional date. */
export function matchesPackFestival(
  entry: FestivalEntry,
  date: { month: number; day: number; isLeapMonth: boolean },
  monthLength: number,
): boolean {
  if (
    entry.traditionalMonth !== date.month ||
    Boolean(entry.isLeapMonth) !== date.isLeapMonth
  ) {
    return false;
  }
  const day =
    entry.flags?.advance29IfMissing && entry.traditionalDay === 30
      ? Math.min(30, monthLength)
      : entry.traditionalDay;
  return date.day === day;
}

/** Find the occurrence in the selected traditional year for search results. */
export function packFestivalDate(
  entry: FestivalEntry,
  year: number,
  system: CalendarSystem,
): string {
  const length = getMonthLength(year, entry.traditionalMonth, entry.isLeapMonth, system);
  const day =
    entry.flags?.advance29IfMissing && entry.traditionalDay === 30
      ? Math.min(30, length)
      : entry.traditionalDay;
  return toGregorian(
    {
      year,
      month: entry.traditionalMonth,
      day,
      isLeapMonth: entry.isLeapMonth,
    },
    system,
  ).date;
}
