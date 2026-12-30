import type { MessageKey } from "@/i18n";
import type { CalendarSystem } from "@/lib/calendar-engine";
import type { FestivalEntry, FestivalPackId } from "./schema";

/**
 * Distinct accent colors for optional expansion packs.
 * Kept separate from the four base regional calendars
 * (cn mixed / kr #FF375F / vi #30D158 / jp #FF9F0A).
 * Hakka uses traditional indigo-violet `#6D4C9E`.
 * Guangfu uses kapok crimson `#B8336A`.
 * Mindong uses Minjiang sea-cyan `#1B7A8C`.
 * Wu-Yue uses moss green `#5B7B3A` (former Jiangnan accent).
 * Mahayana Buddhist uses warm saffron/amber gold `#C99716`.
 * 中南 uses sienna `#A0522D`; 西南 steel blue `#4B6A88`; 北方 brick `#8B3A3A`.
 * Okinawa·Amami uses hibiscus / deigo red `#E63946`.
 */
export const PACK_COLORS: Record<FestivalPackId, string> = {
  chaoshan: "#C45C26",
  "minnan-taiwan": "#2F6FED",
  hakka: "#6D4C9E",
  guangfu: "#B8336A",
  mindong: "#1B7A8C",
  wuyue: "#5B7B3A",
  buddhist: "#C99716",
  daoist: "#0F8A6B",
  zhongnan: "#A0522D",
  xinan: "#4B6A88",
  beifang: "#8B3A3A",
  "okinawa-amami": "#E63946",
};

/** Settings → 节日 pack toggles map 1:1 onto category.* message keys. */
export function packCategoryMessageKey(
  pack: FestivalPackId,
): Extract<
  MessageKey,
  | "category.chaoshan"
  | "category.minnanTaiwan"
  | "category.hakka"
  | "category.guangfu"
  | "category.mindong"
  | "category.wuyue"
  | "category.buddhist"
  | "category.daoist"
  | "category.zhongnan"
  | "category.xinan"
  | "category.beifang"
  | "category.okinawaAmami"
> {
  switch (pack) {
    case "chaoshan":
      return "category.chaoshan";
    case "minnan-taiwan":
      return "category.minnanTaiwan";
    case "hakka":
      return "category.hakka";
    case "guangfu":
      return "category.guangfu";
    case "mindong":
      return "category.mindong";
    case "wuyue":
      return "category.wuyue";
    case "buddhist":
      return "category.buddhist";
    case "daoist":
      return "category.daoist";
    case "zhongnan":
      return "category.zhongnan";
    case "xinan":
      return "category.xinan";
    case "beifang":
      return "category.beifang";
    case "okinawa-amami":
      return "category.okinawaAmami";
  }
}

/** Stamp pack id + pack accent onto every entry of an expansion pack. */
export function stampFestivalPack(
  entries: FestivalEntry[],
  pack: FestivalPackId,
): FestivalEntry[] {
  const color = PACK_COLORS[pack];
  return entries.map((entry) => ({ ...entry, pack, color }));
}

export function festivalAccentColor(entry: FestivalEntry): string {
  return entry.pack ? PACK_COLORS[entry.pack] : entry.color;
}

/**
 * Resolve the Calendar-row / Search category key for a festival.
 * Expansion packs always use their own pack label — never the active
 * base regional calendar (`category.cn` / `kr` / `vi` / `jp`).
 */
export function festivalCategoryMessageKey(
  entry: Pick<FestivalEntry, "pack" | "type">,
  activeSystem: CalendarSystem,
): MessageKey {
  if (entry.pack) return packCategoryMessageKey(entry.pack);
  if (entry.type === "solarTerm") return "category.solarTerm";
  if (entry.type === "seasonalMarker") return "category.sanfuShujiu";
  return `category.${activeSystem}` as MessageKey;
}
