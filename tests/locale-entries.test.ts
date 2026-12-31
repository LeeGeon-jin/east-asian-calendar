import { readFileSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { APP_NAMES, LOCALES, type Locale } from "@/i18n";
import {
  APP_SHORT_NAMES,
  ENTRY_DESCRIPTIONS,
  ENTRY_SLUGS,
  ENTRY_SLUG_TO_LOCALE,
  HTML_LANG,
  LOCALE_TO_ENTRY_SLUG,
  OG_LOCALE,
  buildEntryManifest,
  buildRootManifest,
  entryPathForLocale,
  entrySlugFromPathname,
  hreflangLanguages,
  localeFromPathname,
  manifestPathForSlug,
  pwaPrecachePaths,
  replaceUrlForLocale,
  resolveLocaleWithEntry,
  type EntrySlug,
} from "@/lib/locale-entries";

const PUBLIC = path.resolve(__dirname, "../public");

function readManifest(file: string) {
  return JSON.parse(readFileSync(path.join(PUBLIC, file), "utf8")) as Record<
    string,
    unknown
  >;
}

describe("locale entry path mapping", () => {
  it("maps every entry slug to an app locale and back", () => {
    expect(ENTRY_SLUGS).toEqual(["zh", "zh-hant", "vi", "ko", "ja", "en"]);
    expect(ENTRY_SLUG_TO_LOCALE.zh).toBe("zh-CN");
    expect(ENTRY_SLUG_TO_LOCALE["zh-hant"]).toBe("zh-TW");
    for (const locale of LOCALES) {
      const slug = LOCALE_TO_ENTRY_SLUG[locale];
      expect(ENTRY_SLUG_TO_LOCALE[slug]).toBe(locale);
      expect(entryPathForLocale(locale)).toBe(`/${slug}/`);
    }
  });

  it("parses entry locales from pathnames (with or without trailing slash)", () => {
    expect(localeFromPathname("/")).toBeNull();
    expect(localeFromPathname("/zh")).toBe("zh-CN");
    expect(localeFromPathname("/zh/")).toBe("zh-CN");
    expect(localeFromPathname("/zh-hant/")).toBe("zh-TW");
    expect(localeFromPathname("/vi/")).toBe("vi");
    expect(localeFromPathname("/ko")).toBe("ko");
    expect(localeFromPathname("/ja/")).toBe("ja");
    expect(localeFromPathname("/en/")).toBe("en");
    expect(localeFromPathname("/api/calendar-import")).toBeNull();
    expect(entrySlugFromPathname("/zh-hant/foo")).toBe("zh-hant");
  });
});

describe("per-entry metadata fields", () => {
  it("reuses localized app names for titles / applicationName / appleWebApp", () => {
    expect(APP_NAMES["zh-CN"]).toBe("农历宝");
    expect(APP_NAMES["zh-TW"]).toBe("農曆寶");
    expect(APP_NAMES.vi).toBe("Lịch Âm Bảo");
    expect(APP_NAMES.ko).toBe("음력달력");
    expect(APP_NAMES.ja).toBe("旧暦宝典");
    expect(APP_NAMES.en).toBe("East Asian Calendar");
  });

  it("provides html lang, og:locale, and descriptions for every locale", () => {
    for (const locale of LOCALES) {
      expect(HTML_LANG[locale].length).toBeGreaterThan(0);
      expect(OG_LOCALE[locale]).toMatch(/_/);
      expect(ENTRY_DESCRIPTIONS[locale].length).toBeGreaterThan(10);
    }
    expect(ENTRY_DESCRIPTIONS.en).not.toMatch(/\bLunar\b/);
    expect(ENTRY_DESCRIPTIONS.en).toBe(
      "East Asian traditional calendar — Chinese, Korean, Vietnamese, and Japanese old calendar.",
    );
  });

  it("exposes hreflang alternates between entries and root", () => {
    const languages = hreflangLanguages();
    expect(languages["x-default"]).toBe("/");
    expect(languages["zh-CN"]).toBe("/zh/");
    expect(languages["zh-TW"]).toBe("/zh-hant/");
    expect(languages.vi).toBe("/vi/");
    expect(languages.ko).toBe("/ko/");
    expect(languages.ja).toBe("/ja/");
    expect(languages.en).toBe("/en/");
  });
});

describe("web app manifests", () => {
  it("keeps the root manifest English defaults", () => {
    const built = buildRootManifest();
    const file = readManifest("manifest.webmanifest");
    expect(built.name).toBe("East Asian Calendar");
    expect(built.short_name).toBe("Calendar");
    expect(built.start_url).toBe("/");
    expect(built.id).toBe("/");
    expect(built.scope).toBe("/");
    expect(built.lang).toBe("en");
    expect(file).toMatchObject(built);
  });

  it("builds per-entry manifests with localized names and entry start_url/id", () => {
    const expectedNames: Record<EntrySlug, string> = {
      zh: "农历宝",
      "zh-hant": "農曆寶",
      vi: "Lịch Âm Bảo",
      ko: "음력달력",
      ja: "旧暦宝典",
      en: "East Asian Calendar",
    };

    for (const slug of ENTRY_SLUGS) {
      const locale = ENTRY_SLUG_TO_LOCALE[slug];
      const built = buildEntryManifest(slug);
      const file = readManifest(`manifest-${slug}.webmanifest`);
      expect(built.name).toBe(expectedNames[slug]);
      expect(built.short_name).toBe(APP_SHORT_NAMES[locale]);
      expect(built.start_url).toBe(`/${slug}/`);
      expect(built.id).toBe(`/${slug}/`);
      expect(built.scope).toBe("/");
      expect(built.lang).toBe(HTML_LANG[locale]);
      expect(built.description).toBe(ENTRY_DESCRIPTIONS[locale]);
      expect(built.icons).toEqual(buildRootManifest().icons);
      expect(file).toMatchObject(built);
      expect(manifestPathForSlug(slug)).toBe(`/manifest-${slug}.webmanifest`);
    }
  });
});

describe("language precedence", () => {
  const system = "en" as Locale;

  it("lets a saved manual choice win over the entry path", () => {
    expect(
      resolveLocaleWithEntry(
        { localeMode: "manual", locale: "ja" },
        "vi",
        system,
      ),
    ).toBe("ja");
  });

  it("uses the entry path when no manual choice is saved", () => {
    expect(
      resolveLocaleWithEntry(
        { localeMode: "system", locale: "en" },
        "vi",
        system,
      ),
    ).toBe("vi");
    expect(
      resolveLocaleWithEntry(
        { localeMode: "system", locale: "en" },
        "zh-CN",
        "ko",
      ),
    ).toBe("zh-CN");
  });

  it("falls back to system detection on root when mode is system", () => {
    expect(
      resolveLocaleWithEntry(
        { localeMode: "system", locale: "en" },
        null,
        "ko",
      ),
    ).toBe("ko");
  });

  it("does not treat visiting an entry as overwriting a manual choice", () => {
    const manual = { localeMode: "manual" as const, locale: "zh-TW" as Locale };
    expect(resolveLocaleWithEntry(manual, "en", "ja")).toBe("zh-TW");
    expect(resolveLocaleWithEntry(manual, "zh-CN", "en")).toBe("zh-TW");
  });
});

describe("URL sync on language switch", () => {
  it("maps each locale to its entry path for history.replaceState sync", () => {
    // Providers call replaceUrlForLocale(locale) after a manual language
    // change; the destination path must match the entry routes (incl. root → entry).
    expect(entryPathForLocale("zh-CN")).toBe("/zh/");
    expect(entryPathForLocale("zh-TW")).toBe("/zh-hant/");
    expect(entryPathForLocale("vi")).toBe("/vi/");
    expect(entryPathForLocale("ko")).toBe("/ko/");
    expect(entryPathForLocale("ja")).toBe("/ja/");
    expect(entryPathForLocale("en")).toBe("/en/");
  });

  it("replaceUrlForLocale uses history.replaceState without changing the path when already there", () => {
    const calls: Array<{ url: string }> = [];
    let pathname = "/";
    const location = {
      get pathname() {
        return pathname;
      },
      search: "",
      hash: "",
    };
    const history = {
      state: null as unknown,
      replaceState(state: unknown, _title: string, url?: string | URL | null) {
        calls.push({ url: String(url) });
        pathname = String(url);
        this.state = state;
      },
    };
    const doc = {
      title: "",
      documentElement: { lang: "en" },
      querySelector: () => null,
    };

    (globalThis as { window?: unknown }).window = {
      location,
      history,
    };
    (globalThis as { document?: unknown }).document = doc;

    try {
      expect(replaceUrlForLocale("vi")).toBe("/vi/");
      expect(calls).toEqual([{ url: "/vi/" }]);
      expect(pathname).toBe("/vi/");
      expect(doc.title).toBe("Lịch Âm Bảo");
      expect(doc.documentElement.lang).toBe("vi");

      expect(replaceUrlForLocale("zh-CN")).toBe("/zh/");
      expect(calls).toHaveLength(2);
      expect(calls[1]).toEqual({ url: "/zh/" });

      const before = calls.length;
      expect(replaceUrlForLocale("zh-CN")).toBe("/zh/");
      expect(calls).toHaveLength(before);
    } finally {
      delete (globalThis as { window?: unknown }).window;
      delete (globalThis as { document?: unknown }).document;
    }
  });
});

describe("PWA precache coverage", () => {
  it("includes every entry path and manifest", () => {
    const paths = pwaPrecachePaths();
    expect(paths).toContain("/");
    expect(paths).toContain("/manifest.webmanifest");
    for (const slug of ENTRY_SLUGS) {
      expect(paths).toContain(`/${slug}/`);
      expect(paths).toContain(`/manifest-${slug}.webmanifest`);
    }
  });
});
