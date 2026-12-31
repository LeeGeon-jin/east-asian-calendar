export const LOCALES = ["zh-CN", "zh-TW", "vi", "ko", "ja", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const APP_NAMES: Record<Locale, string> = {
  "zh-CN": "农历宝",
  "zh-TW": "農曆寶",
  en: "East Asian Calendar",
  ja: "旧暦宝典",
  ko: "음력달력",
  vi: "Lịch Âm Bảo",
};

export function detectSystemLocale(
  lang = typeof navigator !== "undefined" ? navigator.language : "en",
): Locale {
  const lower = lang.toLowerCase();
  if (lower.startsWith("zh")) {
    if (
      lower.includes("tw") ||
      lower.includes("hk") ||
      lower.includes("mo") ||
      lower.includes("hant")
    ) {
      return "zh-TW";
    }
    return "zh-CN";
  }
  if (lower.startsWith("ja")) return "ja";
  if (lower.startsWith("ko")) return "ko";
  if (lower.startsWith("vi")) return "vi";
  if (lower.startsWith("en")) return "en";
  return "en";
}
