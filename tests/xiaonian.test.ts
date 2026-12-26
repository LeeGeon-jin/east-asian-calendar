import { describe, expect, it } from "vitest";
import { CHINESE_FESTIVALS } from "@/data/festivals";
import { itemsForGregorianDate } from "@/lib/day-items";
import { toGregorian } from "@/lib/calendar-engine";
import { DEFAULT_SETTINGS, SettingsSchema } from "@/lib/db/schema";
import en from "@/i18n/messages/en";

const LOCALES_FULL = ["zh-CN", "zh-TW", "en", "ja", "ko", "vi"] as const;

describe("Xiaonian dual display (腊月廿三 + 腊月廿四)", () => {
  const north = CHINESE_FESTIVALS.find((f) => f.id === "cn-xiaonian-23");
  const south = CHINESE_FESTIVALS.find((f) => f.id === "cn-xiaonian-24");

  it("Chinese pack includes both Northern and Southern Xiaonian entries", () => {
    expect(north).toBeDefined();
    expect(south).toBeDefined();
    expect(north!.traditionalMonth).toBe(12);
    expect(north!.traditionalDay).toBe(23);
    expect(south!.traditionalMonth).toBe(12);
    expect(south!.traditionalDay).toBe(24);
  });

  it("both entries have rich native intros in all 6 locales (no English fallback)", () => {
    for (const entry of [north!, south!]) {
      for (const loc of LOCALES_FULL) {
        expect(entry.titles[loc].trim().length).toBeGreaterThan(0);
        expect(entry.introductions[loc].trim().length).toBeGreaterThan(20);
      }
      for (const loc of ["ja", "ko", "vi"] as const) {
        expect(entry.titles[loc]).not.toBe(entry.titles.en);
        expect(entry.introductions[loc]).not.toBe(entry.introductions.en);
      }
      expect(entry.titles.en).not.toMatch(/\bLunar\b/);
      expect(entry.introductions.en).not.toMatch(/\bLunar\b/);
      if (entry.image) {
        expect(entry.image).toMatch(/^https:\/\/upload\.wikimedia\.org\//);
        expect(entry.image).not.toMatch(/\.svg(\?|$)/i);
        expect(entry.imageCredit?.length ?? 0).toBeGreaterThan(0);
      } else {
        expect(entry.image).toBe("");
        expect(entry.imageCredit ?? "").toBe("");
      }
    }
  });

  it("calendar always shows both days regardless of leftover xiaonianDay setting", () => {
    const year = 2025;
    const g23 = toGregorian(
      { year, month: 12, day: 23, isLeapMonth: false },
      "cn",
    ).date;
    const g24 = toGregorian(
      { year, month: 12, day: 24, isLeapMonth: false },
      "cn",
    ).date;

    for (const xiaonianDay of [23, 24] as const) {
      const settings = { ...DEFAULT_SETTINGS, xiaonianDay };
      const items23 = itemsForGregorianDate(g23, "cn", "zh-CN", settings, []);
      const items24 = itemsForGregorianDate(g24, "cn", "zh-CN", settings, []);
      expect(items23.some((i) => i.id === "cn-xiaonian-23")).toBe(true);
      expect(items24.some((i) => i.id === "cn-xiaonian-24")).toBe(true);
    }
  });

  it("settings i18n no longer exposes Xiaonian radio keys", () => {
    expect(Object.prototype.hasOwnProperty.call(en, "settings.festivals.xiaonian23")).toBe(
      false,
    );
    expect(Object.prototype.hasOwnProperty.call(en, "settings.festivals.xiaonian24")).toBe(
      false,
    );
  });

  it("old backups with xiaonianDay still parse without crashing", () => {
    const parsed = SettingsSchema.parse({
      id: "app",
      xiaonianDay: 24,
    });
    expect(parsed.xiaonianDay).toBe(24);
  });
});
