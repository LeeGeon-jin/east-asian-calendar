import type { AppSettings } from "@/lib/db/schema";
import type { FestivalEntry, FestivalPackId } from "@/data/festivals/schema";
import { ETHNIC_FESTIVALS } from "@/data/festivals/packs/ethnic";
import { REGIONAL_FESTIVALS } from "@/data/festivals/packs/regional";
import { DAOIST_FESTIVALS } from "@/data/festivals/packs/daoist";
import { BUDDHIST_FESTIVALS } from "@/data/festivals/packs/buddhist";

export const PACK_SETTING_KEY: Record<
  FestivalPackId,
  keyof Pick<
    AppSettings,
    "packEthnic" | "packRegional" | "packDaoist" | "packBuddhist"
  >
> = {
  ethnic: "packEthnic",
  regional: "packRegional",
  daoist: "packDaoist",
  buddhist: "packBuddhist",
};

export const ALL_EXPANSION_FESTIVALS: FestivalEntry[] = [
  ...ETHNIC_FESTIVALS,
  ...REGIONAL_FESTIVALS,
  ...DAOIST_FESTIVALS,
  ...BUDDHIST_FESTIVALS,
];

export function festivalsForPack(pack: FestivalPackId): FestivalEntry[] {
  switch (pack) {
    case "ethnic":
      return ETHNIC_FESTIVALS;
    case "regional":
      return REGIONAL_FESTIVALS;
    case "daoist":
      return DAOIST_FESTIVALS;
    case "buddhist":
      return BUDDHIST_FESTIVALS;
  }
}

/** Expansion-pack festivals enabled by the four independent Settings toggles. */
export function getEnabledPackFestivals(settings: AppSettings): FestivalEntry[] {
  const out: FestivalEntry[] = [];
  if (settings.packEthnic) out.push(...ETHNIC_FESTIVALS);
  if (settings.packRegional) out.push(...REGIONAL_FESTIVALS);
  if (settings.packDaoist) out.push(...DAOIST_FESTIVALS);
  if (settings.packBuddhist) out.push(...BUDDHIST_FESTIVALS);
  return out;
}

export function packCategoryMessageKey(
  pack: FestivalPackId,
): `category.${FestivalPackId}` {
  return `category.${pack}`;
}
