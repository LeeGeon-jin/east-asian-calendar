import type { CalendarSystem } from "@/lib/calendar-engine";
import type { Locale } from "@/i18n";
import {
  FestivalEntrySchema,
  type FestivalEntry,
  type FestivalPackId,
} from "./schema";
import { festivalAccentColor, stampFestivalPack } from "./packs";
import chinese from "./chinese.json";
import korean from "./korean.json";
import vietnamese from "./vietnamese.json";
import japanese from "./japanese.json";
import chaoshan from "./chaoshan.json";
import minnanTaiwan from "./minnan-taiwan.json";
import hakka from "./hakka.json";
import guangfu from "./guangfu.json";
import mindong from "./mindong.json";
import wuyue from "./wuyue.json";
import buddhist from "./buddhist.json";
import daoist from "./daoist.json";
import zhongnan from "./zhongnan.json";
import xinan from "./xinan.json";
import beifang from "./beifang.json";
import okinawaAmami from "./okinawa-amami.json";
import solarTerms from "./solar-terms.json";
import sanfuShujiu from "./sanfu-shujiu.json";
import type { AppSettings } from "@/lib/db/schema";

function parseAll(raw: unknown[]): FestivalEntry[] {
  return raw.map((r) => FestivalEntrySchema.parse(r));
}

export const CHINESE_FESTIVALS = parseAll(chinese as unknown[]);
export const KOREAN_FESTIVALS = parseAll(korean as unknown[]);
export const VIETNAMESE_FESTIVALS = parseAll(vietnamese as unknown[]);
export const JAPANESE_FESTIVALS = parseAll(japanese as unknown[]);
/** Chaoshan folk pack — independent pack identity + accent, not 中华传统. */
export const CHAOSHAN_FESTIVALS = stampFestivalPack(
  parseAll(chaoshan as unknown[]),
  "chaoshan",
);
/** Minnan·Taiwan folk pack — independent pack identity + accent. */
export const MINNAN_TAIWAN_FESTIVALS = stampFestivalPack(
  parseAll(minnanTaiwan as unknown[]),
  "minnan-taiwan",
);
/** Hakka folk pack — independent pack identity + indigo-violet accent. */
export const HAKKA_FESTIVALS = stampFestivalPack(
  parseAll(hakka as unknown[]),
  "hakka",
);
/** Guangfu folk pack — independent pack identity + kapok crimson accent. */
export const GUANGFU_FESTIVALS = stampFestivalPack(
  parseAll(guangfu as unknown[]),
  "guangfu",
);
/** Mindong (闽东) folk pack — independent pack identity + Minjiang sea-cyan. */
export const MINDONG_FESTIVALS = stampFestivalPack(
  parseAll(mindong as unknown[]),
  "mindong",
);
/** Wu-Yue (吴越) folk pack — independent pack identity + moss green accent. */
export const WUYUE_FESTIVALS = stampFestivalPack(
  parseAll(wuyue as unknown[]),
  "wuyue",
);
/** Mahayana Buddhist pack — independent pack identity + saffron accent. */
export const BUDDHIST_FESTIVALS = stampFestivalPack(
  parseAll(buddhist as unknown[]),
  "buddhist",
);
/** Daoist pack — independent pack identity + jade teal accent. */
export const DAOIST_FESTIVALS = stampFestivalPack(
  parseAll(daoist as unknown[]),
  "daoist",
);
/** 中南 ethnic-minority pack — sienna accent. */
export const ZHONGNAN_FESTIVALS = stampFestivalPack(
  parseAll(zhongnan as unknown[]),
  "zhongnan",
);
/** 西南 ethnic-minority pack — steel-blue accent. */
export const XINAN_FESTIVALS = stampFestivalPack(
  parseAll(xinan as unknown[]),
  "xinan",
);
/** 北方 ethnic-minority pack — brick accent. */
export const BEIFANG_FESTIVALS = stampFestivalPack(
  parseAll(beifang as unknown[]),
  "beifang",
);
/** Okinawa·Amami pack — hibiscus red accent. */
export const OKINAWA_AMAMI_FESTIVALS = stampFestivalPack(
  parseAll(okinawaAmami as unknown[]),
  "okinawa-amami",
);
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
    | "packChaoshan"
    | "packMinnanTaiwan"
    | "packHakka"
    | "packGuangfu"
    | "packMindong"
    | "packWuyue"
    | "packBuddhist"
    | "packDaoist"
  > &
    Partial<
      Pick<
        AppSettings,
        "packZhongnan" | "packXinan" | "packBeifang" | "packOkinawaAmami"
      >
    >,
): FestivalEntry[] {
  const out = [...getBaseFestivals(system)];
  if (settings.packChaoshan) out.push(...CHAOSHAN_FESTIVALS);
  if (settings.packMinnanTaiwan) out.push(...MINNAN_TAIWAN_FESTIVALS);
  if (settings.packHakka) out.push(...HAKKA_FESTIVALS);
  if (settings.packGuangfu) out.push(...GUANGFU_FESTIVALS);
  if (settings.packMindong) out.push(...MINDONG_FESTIVALS);
  if (settings.packWuyue) out.push(...WUYUE_FESTIVALS);
  if (settings.packBuddhist) out.push(...BUDDHIST_FESTIVALS);
  if (settings.packDaoist) out.push(...DAOIST_FESTIVALS);
  if (settings.packZhongnan) out.push(...ZHONGNAN_FESTIVALS);
  if (settings.packXinan) out.push(...XINAN_FESTIVALS);
  if (settings.packBeifang) out.push(...BEIFANG_FESTIVALS);
  if (settings.packOkinawaAmami) out.push(...OKINAWA_AMAMI_FESTIVALS);
  return out;
}

export function localizeFestival(entry: FestivalEntry, locale: Locale) {
  return {
    title: entry.titles[locale],
    hanzi: entry.hanzi[locale],
    introduction: entry.introductions[locale],
    color: festivalAccentColor(entry),
    image: entry.image,
    imageCredit: entry.imageCredit,
    id: entry.id,
    type: entry.type,
    pack: entry.pack,
  };
}

export type DayItem = {
  id: string;
  title: string;
  hanzi?: string;
  color: string;
  image?: string;
  kind: "festival" | "solarTerm" | "seasonalMarker" | "user";
  /** Expansion pack identity when the item comes from an optional pack. */
  pack?: FestivalPackId;
  allDay: boolean;
  startTime?: string;
  introduction?: string;
  source: FestivalEntry | { type: "user"; id: string };
};

export type { FestivalEntry, FestivalPackId };
export {
  PACK_COLORS,
  festivalAccentColor,
  festivalCategoryMessageKey,
  packCategoryMessageKey,
  stampFestivalPack,
} from "./packs";
