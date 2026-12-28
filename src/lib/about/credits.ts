import packageJson from "../../../package.json";
import type { Locale } from "@/i18n";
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

/** Display name for the About author row (all locales). */
export const APP_AUTHOR = "LeeGeon-jin";

/** Author contact links shown under the name on About. */
export const APP_AUTHOR_EMAIL = "liqianchen1211@hotmail.com";
export const APP_AUTHOR_GITHUB_URL = "https://github.com/LeeGeon-jin";
export const APP_AUTHOR_LINKEDIN_URL =
  "https://www.linkedin.com/in/qianchen-li-bb2612169";

/** Copyright line shown at the bottom of About (no “all rights reserved”). */
export const APP_COPYRIGHT = `© 2026 ${APP_AUTHOR}`;

/**
 * Known SPDX license ids for runtime dependencies listed in package.json.
 * Kept in sync with installed package.json `license` fields; tests assert coverage.
 */
export const DEPENDENCY_LICENSE_BY_NAME: Record<string, string> = {
  "@capacitor/app": "MIT",
  "@capacitor/browser": "MIT",
  "@capacitor/core": "MIT",
  "@capacitor/filesystem": "MIT",
  "@capacitor/local-notifications": "MIT",
  "@capacitor/share": "MIT",
  "@capacitor/status-bar": "MIT",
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

/**
 * Pack order for About image credits:
 * base calendars 中华 → 越南 → 韩国 → 日本, then solar terms,
 * then expansion packs in Settings 节日 tab order
 * (religions → regional → ethnic).
 * sanfu/shujiu currently have no images; included for completeness.
 */
const FESTIVAL_CREDIT_PACKS: FestivalEntry[][] = [
  CHINESE_FESTIVALS,
  VIETNAMESE_FESTIVALS,
  KOREAN_FESTIVALS,
  JAPANESE_FESTIVALS,
  SOLAR_TERM_FESTIVALS,
  BUDDHIST_FESTIVALS,
  DAOIST_FESTIVALS,
  CHAOSHAN_FESTIVALS,
  MINNAN_TAIWAN_FESTIVALS,
  HAKKA_FESTIVALS,
  GUANGFU_FESTIVALS,
  MINDONG_FESTIVALS,
  WUYUE_FESTIVALS,
  ZHONGNAN_FESTIVALS,
  XINAN_FESTIVALS,
  BEIFANG_FESTIVALS,
  SANFU_SHUJIU_MARKERS,
];

export type FestivalImageCredit = {
  /** Festival / solar-term id (stable React key). */
  id: string;
  /** Localized festival or solar-term title. */
  name: string;
  /** Original imageCredit string from festival data. */
  credit: string;
};

/**
 * Festival / solar-term image credits with localized names, in app pack order.
 * One row per credited entry (not unique-by-credit). Background presets have
 * no credit field and are omitted.
 */
export function collectFestivalImageCredits(
  locale: Locale,
): FestivalImageCredit[] {
  const out: FestivalImageCredit[] = [];
  for (const pack of FESTIVAL_CREDIT_PACKS) {
    for (const entry of pack) {
      const credit = entry.imageCredit?.trim();
      if (!credit) continue;
      const name = entry.titles[locale]?.trim();
      if (!name) continue;
      out.push({ id: entry.id, name, credit });
    }
  }
  return out;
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
