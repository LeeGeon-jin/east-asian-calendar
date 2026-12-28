import packageJson from "../../../package.json";
import {
  BEIFANG_FESTIVALS,
  BUDDHIST_FESTIVALS,
  CHAOSHAN_FESTIVALS,
  CHINESE_FESTIVALS,
  DAOIST_FESTIVALS,
  GUANGFU_FESTIVALS,
  HAKKA_FESTIVALS,
  JAPANESE_FESTIVALS,
  KOREAN_FESTIVALS,
  MINDONG_FESTIVALS,
  MINNAN_TAIWAN_FESTIVALS,
  SANFU_SHUJIU_MARKERS,
  SOLAR_TERM_FESTIVALS,
  VIETNAMESE_FESTIVALS,
  WUYUE_FESTIVALS,
  XINAN_FESTIVALS,
  ZHONGNAN_FESTIVALS,
  type FestivalEntry,
} from "@/data/festivals";

/** App version from package.json (single source of truth). */
export const APP_VERSION: string = packageJson.version;

/** App license identifier from package.json. */
export const APP_LICENSE_ID: string = packageJson.license;

/**
 * Known SPDX license ids for runtime dependencies listed in package.json.
 * Kept in sync with installed package.json `license` fields; tests assert coverage.
 */
export const DEPENDENCY_LICENSE_BY_NAME: Record<string, string> = {
  "@nhatnguyet/am-lich": "MIT",
  dexie: "Apache-2.0",
  "dexie-react-hooks": "Apache-2.0",
  next: "MIT",
  react: "MIT",
  "react-dom": "MIT",
  zod: "MIT",
};

/** Bundled NomNaTong subset — original names stay as-is (MIT). */
export const NOM_FONT_CREDIT =
  "NomNaTong subset · Vietnamese Nôm Preservation Foundation · MIT";

/** Every festival / solar-term / marker pack that may carry imageCredit. */
const ALL_FESTIVAL_PACKS: FestivalEntry[][] = [
  CHINESE_FESTIVALS,
  KOREAN_FESTIVALS,
  VIETNAMESE_FESTIVALS,
  JAPANESE_FESTIVALS,
  CHAOSHAN_FESTIVALS,
  MINNAN_TAIWAN_FESTIVALS,
  HAKKA_FESTIVALS,
  GUANGFU_FESTIVALS,
  MINDONG_FESTIVALS,
  WUYUE_FESTIVALS,
  BUDDHIST_FESTIVALS,
  DAOIST_FESTIVALS,
  ZHONGNAN_FESTIVALS,
  XINAN_FESTIVALS,
  BEIFANG_FESTIVALS,
  SOLAR_TERM_FESTIVALS,
  SANFU_SHUJIU_MARKERS,
];

/**
 * Unique non-empty `imageCredit` strings across all base calendars,
 * expansion packs, and solar-term entries. Sorted for stable UI order.
 * Background presets currently have no credit field and are omitted.
 */
export function collectFestivalImageCredits(): string[] {
  const credits = new Set<string>();
  for (const pack of ALL_FESTIVAL_PACKS) {
    for (const entry of pack) {
      const credit = entry.imageCredit?.trim();
      if (credit) credits.add(credit);
    }
  }
  return [...credits].sort((a, b) => a.localeCompare(b, "en"));
}

export type DependencyCredit = {
  name: string;
  license: string;
};

/** Runtime dependencies from package.json, with license identifiers. */
export function collectDependencyCredits(): DependencyCredit[] {
  const deps = packageJson.dependencies ?? {};
  return Object.keys(deps)
    .sort((a, b) => a.localeCompare(b, "en"))
    .map((name) => ({
      name,
      license: DEPENDENCY_LICENSE_BY_NAME[name] ?? "UNKNOWN",
    }));
}
