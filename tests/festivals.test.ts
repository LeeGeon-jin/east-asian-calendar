import { describe, expect, it } from "vitest";
import {
  CHINESE_FESTIVALS,
  KOREAN_FESTIVALS,
  VIETNAMESE_FESTIVALS,
  JAPANESE_FESTIVALS,
  SOLAR_TERM_FESTIVALS,
} from "@/data/festivals";

const ALL = [
  ...CHINESE_FESTIVALS,
  ...KOREAN_FESTIVALS,
  ...VIETNAMESE_FESTIVALS,
  ...JAPANESE_FESTIVALS,
  ...SOLAR_TERM_FESTIVALS,
];

const LOCALES = ["zh-CN", "zh-TW", "en", "ja", "ko", "vi"] as const;

describe("festival packs", () => {
  it("has complete base packs", () => {
    expect(CHINESE_FESTIVALS.length).toBeGreaterThanOrEqual(20);
    expect(KOREAN_FESTIVALS.length).toBeGreaterThanOrEqual(12);
    expect(VIETNAMESE_FESTIVALS.length).toBeGreaterThanOrEqual(12);
    expect(JAPANESE_FESTIVALS.length).toBeGreaterThanOrEqual(12);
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

  it("uses local /festivals/<id>.webp images or intentionally empty (cn-hanyi)", () => {
    for (const f of ALL) {
      if (!f.image) {
        expect(f.id).toBe("cn-hanyi");
        expect(f.image).toBe("");
        expect(f.imageCredit ?? "").toBe("");
        continue;
      }
      expect(f.image).toBe(`/festivals/${f.id}.webp`);
      expect(f.image).not.toMatch(/upload\.wikimedia\.org/);
      expect(f.imageCredit?.length ?? 0).toBeGreaterThan(0);
    }
  });
});
