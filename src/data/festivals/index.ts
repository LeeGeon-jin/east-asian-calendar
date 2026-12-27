import type { CalendarSystem } from "@/lib/calendar-engine";
import type { Locale } from "@/i18n";
import { FestivalEntrySchema, type FestivalEntry } from "./schema";
import { FESTIVAL_PACKS } from "./packs";
import chinese from "./chinese.json";
import korean from "./korean.json";
import vietnamese from "./vietnamese.json";
import japanese from "./japanese.json";
import chaoshan from "./chaoshan.json";
import minnanTaiwan from "./minnan-taiwan.json";
import buddhist from "./buddhist.json";
import solarTerms from "./solar-terms.json";
import sanfuShujiu from "./sanfu-shujiu.json";
import type { AppSettings } from "@/lib/db/schema";

function parseAll(raw: unknown[]): FestivalEntry[] {
  return raw.map((r) => {
    const entry = FestivalEntrySchema.parse(r);
    return entry.pack
      ? { ...entry, color: FESTIVAL_PACKS[entry.pack].color }
      : entry;
  });
}

export const CHINESE_FESTIVALS = parseAll(chinese as unknown[]);
export const KOREAN_FESTIVALS = parseAll(korean as unknown[]);
export const VIETNAMESE_FESTIVALS = parseAll(vietnamese as unknown[]);
export const JAPANESE_FESTIVALS = parseAll(japanese as unknown[]);
export const CHAOSHAN_FESTIVALS = parseAll(chaoshan as unknown[]);
export const MINNAN_TAIWAN_FESTIVALS = parseAll(minnanTaiwan as unknown[]);
export const BUDDHIST_FESTIVALS = parseAll(buddhist as unknown[]);
export const SOLAR_TERM_FESTIVALS = parseAll(solarTerms as unknown[]);
export const SANFU_SHUJIU_MARKERS = parseAll(sanfuShujiu as unknown[]);

export function getBaseFestivals(system: CalendarSystem): FestivalEntry[] {
  switch (system) {
    case "cn":
      return CHINESE_FESTIVALS;
    case "kr":
      return KOREAN_FESTIVALS;
    case "vi":
      return VIETNAMESE_FESTIVALS;
    case "jp":
      return JAPANESE_FESTIVALS;
  }
}

/** Base pack plus optional regional folk / religion packs enabled in settings. */
export function getActiveFestivals(
  system: CalendarSystem,
  settings: Pick<
    AppSettings,
    "packChaoshan" | "packMinnanTaiwan" | "packBuddhist"
  >,
): FestivalEntry[] {
  const out = [...getBaseFestivals(system)];
  if (settings.packChaoshan) out.push(...CHAOSHAN_FESTIVALS);
  if (settings.packMinnanTaiwan) out.push(...MINNAN_TAIWAN_FESTIVALS);
  if (settings.packBuddhist) out.push(...BUDDHIST_FESTIVALS);
  return out;
}

export function localizeFestival(entry: FestivalEntry, locale: Locale) {
  return {
    title: entry.titles[locale],
    hanzi: entry.hanzi[locale],
    introduction: entry.introductions[locale],
    color: entry.pack ? FESTIVAL_PACKS[entry.pack].color : entry.color,
    image: entry.image,
    imageCredit: entry.imageCredit,
    id: entry.id,
    type: entry.type,
  };
}

export type DayItem = {
  id: string;
  title: string;
  hanzi?: string;
  color: string;
  image?: string;
  kind: "festival" | "solarTerm" | "seasonalMarker" | "user";
  allDay: boolean;
  startTime?: string;
  introduction?: string;
  source: FestivalEntry | { type: "user"; id: string };
};

export type { FestivalEntry };
