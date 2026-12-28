import { describe, expect, it } from "vitest";
import {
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
  SOLAR_TERM_FESTIVALS,
  SANFU_SHUJIU_MARKERS,
} from "@/data/festivals";

const ALL = [
  ...CHINESE_FESTIVALS,
  ...KOREAN_FESTIVALS,
  ...VIETNAMESE_FESTIVALS,
  ...JAPANESE_FESTIVALS,
  ...CHAOSHAN_FESTIVALS,
  ...MINNAN_TAIWAN_FESTIVALS,
  ...HAKKA_FESTIVALS,
  ...GUANGFU_FESTIVALS,
  ...MINDONG_FESTIVALS,
  ...WUYUE_FESTIVALS,
  ...BUDDHIST_FESTIVALS,
  ...DAOIST_FESTIVALS,
  ...SOLAR_TERM_FESTIVALS,
  ...SANFU_SHUJIU_MARKERS,
];

const LOCALES = ["zh-CN", "zh-TW", "en", "ja", "ko", "vi"] as const;

describe("festival packs", () => {
  it("has complete base packs", () => {
    expect(CHINESE_FESTIVALS.length).toBeGreaterThanOrEqual(20);
    expect(KOREAN_FESTIVALS.length).toBeGreaterThanOrEqual(14);
    expect(VIETNAMESE_FESTIVALS.length).toBeGreaterThanOrEqual(15);
    expect(JAPANESE_FESTIVALS.length).toBeGreaterThanOrEqual(17);
    expect(SOLAR_TERM_FESTIVALS).toHaveLength(24);
  });

  it("English titles and introductions never use Lunar terminology", () => {
    for (const f of ALL) {
      const blob = `${f.titles.en}\n${f.introductions.en}`;
      expect(blob).not.toMatch(/\bLunar\b/);
    }
  });

  it("every festival has non-empty intros in all 6 locales", () => {
    for (const f of ALL) {
      for (const loc of LOCALES) {
        expect(f.titles[loc].trim().length).toBeGreaterThan(0);
        expect(f.introductions[loc].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("ja/ko/vi intros are not English fallbacks", () => {
    for (const f of ALL) {
      for (const loc of ["ja", "ko", "vi"] as const) {
        expect(f.titles[loc]).not.toBe(f.titles.en);
        expect(f.introductions[loc]).not.toBe(f.introductions.en);
      }
    }
  });

  it("uses local /festivals/<id>.webp images or intentionally empty (cn-hanyi, text-only, sanfu/shujiu)", () => {
    const textOnlyIds = new Set([
      "cn-hanyi",
      "hk-guazhi",
      "hk-qiyueban",
      "dj-juqian",
      "dj-qingsheng",
    ]);
    for (const f of ALL) {
      if (!f.image) {
        expect(
          textOnlyIds.has(f.id) || f.type === "seasonalMarker",
        ).toBe(true);
        expect(f.image).toBe("");
        expect(f.imageCredit ?? "").toBe("");
        continue;
      }
      expect(f.image).toBe(`/festivals/${f.id}.webp`);
      expect(f.image).not.toMatch(/upload\.wikimedia\.org/);
      expect(f.imageCredit?.length ?? 0).toBeGreaterThan(0);
    }
  });

  it("has 12 Sanfu/Shujiu seasonal markers with 6-locale intros", () => {
    expect(SANFU_SHUJIU_MARKERS).toHaveLength(12);
    for (const m of SANFU_SHUJIU_MARKERS) {
      expect(m.type).toBe("seasonalMarker");
      expect(m.system).toBe("all");
    }
  });
});
