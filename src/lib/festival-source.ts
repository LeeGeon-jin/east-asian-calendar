import type { DayItem, FestivalEntry } from "@/data/festivals";
import { FESTIVAL_PACKS, type FestivalPack } from "@/data/festivals/packs";
import { t, type Locale, type MessageKey } from "@/i18n";
import { formatEventFormLabel, type CalendarSystem } from "@/lib/calendar-engine";

export { FESTIVAL_PACKS, type FestivalPack } from "@/data/festivals/packs";

export function getItemPack(item?: DayItem): FestivalPack | undefined {
  if (!item || item.kind === "user" || !("pack" in item.source)) return undefined;
  return item.source.pack;
}

export function formatPackLabel(
  pack: FestivalPack,
  locale: Locale,
  sideBySide: boolean,
): string {
  const key = FESTIVAL_PACKS[pack].labelKey;
  return formatEventFormLabel(key, t(locale, key), locale, sideBySide);
}

export function resolveFestivalSource(options: {
  item?: DayItem;
  festival?: FestivalEntry;
  isUser?: boolean;
  system: CalendarSystem;
  locale: Locale;
  sideBySide: boolean;
}): { label: string; color: string; pack?: FestivalPack } {
  const { item, festival, isUser, system, locale, sideBySide } = options;
  const user = isUser || item?.kind === "user";
  const source =
    !user && item && item.kind !== "user" && "titles" in item.source
      ? item.source
      : !user
        ? festival
        : undefined;
  const pack = user ? undefined : (getItemPack(item) ?? source?.pack);

  if (pack) {
    return {
      label: formatPackLabel(pack, locale, sideBySide),
      color: FESTIVAL_PACKS[pack].color,
      pack,
    };
  }

  let key: MessageKey = `category.${system}`;
  if (item?.kind === "solarTerm" || source?.type === "solarTerm") {
    key = "category.solarTerm";
  } else if (item?.kind === "seasonalMarker" || source?.type === "seasonalMarker") {
    key = "category.sanfuShujiu";
  } else if (user) {
    key = "category.user";
  }
  return {
    label: formatEventFormLabel(key, t(locale, key), locale, sideBySide),
    color: item?.color || source?.color || "#007AFF",
  };
}
