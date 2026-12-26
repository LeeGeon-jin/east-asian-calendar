import {
  getBaseFestivals,
  SOLAR_TERM_FESTIVALS,
  type FestivalEntry,
} from "@/data/festivals";
import type { CalendarSystem } from "@/lib/calendar-engine";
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
    const enabled = getEnabledPackFestivals(settings).find((f) => f.id === id);
    if (enabled) return enabled;
  }
  return ALL_EXPANSION_FESTIVALS.find((f) => f.id === id);
}
