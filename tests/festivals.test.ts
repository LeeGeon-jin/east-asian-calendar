import { describe, expect, it } from "vitest";
import {
  CHINESE_FESTIVALS,
  KOREAN_FESTIVALS,
  VIETNAMESE_FESTIVALS,
  JAPANESE_FESTIVALS,
  SOLAR_TERM_FESTIVALS,
} from "@/data/festivals";

describe("festival packs", () => {
  it("has complete base packs", () => {
    expect(CHINESE_FESTIVALS.length).toBeGreaterThanOrEqual(20);
    expect(KOREAN_FESTIVALS.length).toBeGreaterThanOrEqual(12);
    expect(VIETNAMESE_FESTIVALS.length).toBeGreaterThanOrEqual(12);
    expect(JAPANESE_FESTIVALS.length).toBeGreaterThanOrEqual(12);
    expect(SOLAR_TERM_FESTIVALS).toHaveLength(24);
  });

  it("English titles and introductions never use Lunar terminology", () => {
    const all = [
      ...CHINESE_FESTIVALS,
      ...KOREAN_FESTIVALS,
      ...VIETNAMESE_FESTIVALS,
      ...JAPANESE_FESTIVALS,
      ...SOLAR_TERM_FESTIVALS,
    ];
    for (const f of all) {
      const blob = `${f.titles.en}\n${f.introductions.en}`;
      expect(blob).not.toMatch(/\bLunar\b/);
    }
  });
});
