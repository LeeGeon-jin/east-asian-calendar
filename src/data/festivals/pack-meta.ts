import type { CalendarSystem } from "@/lib/calendar-engine";
import type { FestivalEntry, FestivalPack } from "./schema";

/**
 * Accent colors for expansion packs — used for Detail modal bars/dots
 * and month/week pills. Kept distinct from the four base regional
 * calendar palettes.
 */
export const FESTIVAL_PACK_COLORS: Record<FestivalPack, string> = {
  chaoshan: "#FF453A",
  minnanTaiwan: "#FF9F0A",
  /** Jade teal — Daoist pack identity */
  daoist: "#0F8A6B",
  buddhist: "#5E5CE6",
};

/** i18n key for the Detail / Search "Calendar" category row. */
export function festivalCategoryKey(
  entry: Pick<FestivalEntry, "pack" | "type" | "system">,
  activeSystem: CalendarSystem,
): string {
  if (entry.type === "solarTerm") return "category.solarTerm";
  if (entry.type === "seasonalMarker") return "category.sanfuShujiu";
  if (entry.pack) return `category.${entry.pack}`;
  // Base packs: label follows the festival's own system when it is a
  // regional calendar; otherwise fall back to the active system.
  if (entry.system === "cn" || entry.system === "kr" || entry.system === "vi" || entry.system === "jp") {
    return `category.${entry.system}`;
  }
  return `category.${activeSystem}`;
}

/** Accent color for a festival, preferring pack identity color. */
export function festivalAccentColor(
  entry: Pick<FestivalEntry, "pack" | "color">,
): string {
  if (entry.pack && FESTIVAL_PACK_COLORS[entry.pack]) {
    return FESTIVAL_PACK_COLORS[entry.pack];
  }
  return entry.color;
}
