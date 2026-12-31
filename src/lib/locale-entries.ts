import { APP_NAMES, type Locale } from "@/i18n/locales";

/** URL slug for a language entry (no leading/trailing slash). */
export const ENTRY_SLUGS = [
  "zh",
  "zh-hant",
  "vi",
  "ko",
  "ja",
  "en",
] as const;

export type EntrySlug = (typeof ENTRY_SLUGS)[number];

export const ENTRY_SLUG_TO_LOCALE: Record<EntrySlug, Locale> = {
  zh: "zh-CN",
  "zh-hant": "zh-TW",
  vi: "vi",
  ko: "ko",
  ja: "ja",
  en: "en",
};

export const LOCALE_TO_ENTRY_SLUG: Record<Locale, EntrySlug> = {
  "zh-CN": "zh",
  "zh-TW": "zh-hant",
  vi: "vi",
  ko: "ko",
  ja: "ja",
  en: "en",
};

/** <html lang> values for each app locale. */
export const HTML_LANG: Record<Locale, string> = {
  "zh-CN": "zh-CN",
  "zh-TW": "zh-TW",
  vi: "vi",
  ko: "ko",
  ja: "ja",
  en: "en",
};

/** Open Graph locale tags. */
export const OG_LOCALE: Record<Locale, string> = {
  "zh-CN": "zh_CN",
  "zh-TW": "zh_TW",
  vi: "vi_VN",
  ko: "ko_KR",
  ja: "ja_JP",
  en: "en_US",
};

/**
 * Share / store listing style descriptions for metadata.
 * English must not use the word "Lunar".
 */
export const ENTRY_DESCRIPTIONS: Record<Locale, string> = {
  "zh-CN":
    "东亚传统历法日历——中华、韩国、越南与日本旧历。",
  "zh-TW":
    "東亞傳統曆法日曆——中華、韓國、越南與日本舊曆。",
  vi: "Lịch truyền thống Đông Á — lịch Trung Hoa, Hàn Quốc, Việt Nam và lịch Nhật cổ.",
  ko: "동아시아 전통 달력 — 중국·한국·베트남·일본 구력.",
  ja: "東アジアの伝統的な暦 — 中華・韓国・ベトナム・日本の旧暦。",
  en: "East Asian traditional calendar — Chinese, Korean, Vietnamese, and Japanese old calendar.",
};

/** Manifest short_name; English keeps the existing "Calendar" convention. */
export const APP_SHORT_NAMES: Record<Locale, string> = {
  "zh-CN": "农历宝",
  "zh-TW": "農曆寶",
  vi: "Lịch Âm Bảo",
  ko: "음력달력",
  ja: "旧暦宝典",
  en: "Calendar",
};

const ENTRY_SLUG_SET = new Set<string>(ENTRY_SLUGS);

export function isEntrySlug(value: string): value is EntrySlug {
  return ENTRY_SLUG_SET.has(value);
}

/** Normalize pathname and return the entry slug, or null for root / unknown. */
export function entrySlugFromPathname(pathname: string): EntrySlug | null {
  const trimmed = pathname.replace(/\/+$/, "") || "/";
  if (trimmed === "/") return null;
  const first = trimmed.replace(/^\//, "").split("/")[0] ?? "";
  return isEntrySlug(first) ? first : null;
}

export function localeFromPathname(pathname: string): Locale | null {
  const slug = entrySlugFromPathname(pathname);
  return slug ? ENTRY_SLUG_TO_LOCALE[slug] : null;
}

/** Path for a locale entry, with trailing slash (matches next.config trailingSlash). */
export function entryPathForLocale(locale: Locale): string {
  return `/${LOCALE_TO_ENTRY_SLUG[locale]}/`;
}

export function entryPathForSlug(slug: EntrySlug): string {
  return `/${slug}/`;
}

export function manifestPathForSlug(slug: EntrySlug | null): string {
  return slug ? `/manifest-${slug}.webmanifest` : "/manifest.webmanifest";
}

export function manifestPathForPathname(pathname: string): string {
  return manifestPathForSlug(entrySlugFromPathname(pathname));
}

export function htmlLangForLocale(locale: Locale): string {
  return HTML_LANG[locale];
}

export type AppLocaleMode = "system" | "manual";

/**
 * Language precedence:
 * 1) Saved manual choice wins over the entry path.
 * 2) Entry path sets the language when no manual choice is saved.
 * 3) Otherwise fall back to the provided system locale (typically navigator).
 */
export function resolveLocaleWithEntry(
  settings: { localeMode: AppLocaleMode; locale: Locale },
  entryLocale: Locale | null,
  systemLocale: Locale,
): Locale {
  if (settings.localeMode === "manual") return settings.locale;
  if (entryLocale) return entryLocale;
  return systemLocale;
}

export type WebAppManifest = {
  name: string;
  short_name: string;
  description: string;
  start_url: string;
  id: string;
  scope: string;
  display: "standalone";
  background_color: string;
  theme_color: string;
  lang: string;
  icons: Array<{
    src: string;
    sizes: string;
    type: string;
    purpose: string;
  }>;
};

const MANIFEST_ICONS: WebAppManifest["icons"] = [
  {
    src: "/icon-192.png",
    sizes: "192x192",
    type: "image/png",
    purpose: "any",
  },
  {
    src: "/icon-512.png",
    sizes: "512x512",
    type: "image/png",
    purpose: "any",
  },
];

/** Root `/` manifest — unchanged from the historical English default. */
export function buildRootManifest(): WebAppManifest {
  return {
    name: APP_NAMES.en,
    short_name: APP_SHORT_NAMES.en,
    description: "East Asian traditional calendar Web App",
    start_url: "/",
    id: "/",
    scope: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#000000",
    lang: "en",
    icons: MANIFEST_ICONS,
  };
}

/**
 * Per-entry manifest. `scope` stays `/` so in-app language URL sync via
 * history.replaceState does not leave the installed PWA scope; `id` +
 * `start_url` still point at the language entry for install identity.
 */
export function buildEntryManifest(slug: EntrySlug): WebAppManifest {
  const locale = ENTRY_SLUG_TO_LOCALE[slug];
  const start = entryPathForSlug(slug);
  return {
    name: APP_NAMES[locale],
    short_name: APP_SHORT_NAMES[locale],
    description: ENTRY_DESCRIPTIONS[locale],
    start_url: start,
    id: start,
    scope: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#000000",
    lang: HTML_LANG[locale],
    icons: MANIFEST_ICONS,
  };
}

/** hreflang map for Metadata.alternates.languages (values are site paths). */
export function hreflangLanguages(): Record<string, string> {
  return {
    "zh-CN": entryPathForSlug("zh"),
    "zh-TW": entryPathForSlug("zh-hant"),
    vi: entryPathForSlug("vi"),
    ko: entryPathForSlug("ko"),
    ja: entryPathForSlug("ja"),
    en: entryPathForSlug("en"),
    "x-default": "/",
  };
}

/** Paths the service worker should precache for offline language entries. */
export function pwaPrecachePaths(): string[] {
  const entries = ENTRY_SLUGS.flatMap((slug) => [
    entryPathForSlug(slug),
    manifestPathForSlug(slug),
  ]);
  return ["/", "/manifest.webmanifest", ...entries];
}

/**
 * Keep document title / <html lang> / manifest link aligned with the active
 * locale and current URL without triggering a Next.js navigation.
 */
export function syncDocumentLocaleChrome(
  locale: Locale,
  pathname = typeof window !== "undefined" ? window.location.pathname : "/",
): void {
  if (typeof document === "undefined") return;
  document.title = APP_NAMES[locale];
  document.documentElement.lang = htmlLangForLocale(locale);
  const href = manifestPathForPathname(pathname);
  const link = document.querySelector(
    'link[rel="manifest"]',
  ) as HTMLLinkElement | null;
  if (link && link.getAttribute("href") !== href) {
    link.setAttribute("href", href);
  }
}

/**
 * Replace the path with the locale entry using history.replaceState so React
 * state (open month, settings sheet, etc.) is preserved.
 */
export function replaceUrlForLocale(locale: Locale): string {
  const nextPath = entryPathForLocale(locale);
  if (typeof window === "undefined") return nextPath;
  const { pathname, search, hash } = window.location;
  if (pathname !== nextPath) {
    window.history.replaceState(
      window.history.state,
      "",
      `${nextPath}${search}${hash}`,
    );
  }
  syncDocumentLocaleChrome(locale, nextPath);
  return nextPath;
}
