import type { CalendarSystem } from "./types";

export interface SystemMeta {
  id: CalendarSystem;
  /** ISO country code for @nhatnguyet/am-lich */
  country: "CN" | "KR" | "VN" | "JP";
  timeZoneHours: number;
  iana: string;
}

export const SYSTEMS: Record<CalendarSystem, SystemMeta> = {
  cn: { id: "cn", country: "CN", timeZoneHours: 8, iana: "Asia/Shanghai" },
  kr: { id: "kr", country: "KR", timeZoneHours: 9, iana: "Asia/Seoul" },
  vi: { id: "vi", country: "VN", timeZoneHours: 7, iana: "Asia/Ho_Chi_Minh" },
  jp: { id: "jp", country: "JP", timeZoneHours: 9, iana: "Asia/Tokyo" },
};

export function systemCountry(system: CalendarSystem): SystemMeta["country"] {
  return SYSTEMS[system].country;
}

/** Map UI language to default calendar system */
export function defaultSystemForLocale(
  locale: string,
): CalendarSystem {
  if (locale === "ko") return "kr";
  if (locale === "vi") return "vi";
  if (locale === "ja") return "jp";
  // zh-CN, zh-TW, en → Chinese system
  return "cn";
}

/**
 * Default for the 数伏/数九 (`showSanfuShujiu`) toggle by calendar system.
 * On for Chinese / Vietnamese / Korean; off for Japanese.
 */
export function defaultShowSanfuShujiu(system: CalendarSystem): boolean {
  return system !== "jp";
}

/**
 * Default for the Japanese Rokuyo (`showRokuyo`) toggle by calendar system.
 * On for Japanese; off for Chinese / Vietnamese / Korean.
 */
export function defaultShowRokuyo(system: CalendarSystem): boolean {
  return system === "jp";
}

/**
 * Default for the Korean 손 없는 날 (`showSonEomneunNal`) toggle by calendar
 * system. On for Korean; off for Chinese / Vietnamese / Japanese.
 */
export function defaultShowSonEomneunNal(system: CalendarSystem): boolean {
  return system === "kr";
}
