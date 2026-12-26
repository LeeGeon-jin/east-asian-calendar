import { describe, expect, it } from "vitest";
import {
  formatTraditionalDay,
  formatTraditionalDayCell,
} from "@/lib/calendar-engine";
import type { AppLocale } from "@/lib/calendar-engine";

const DAY_ZH = [
  "",
  "初一",
  "初二",
  "初三",
  "初四",
  "初五",
  "初六",
  "初七",
  "初八",
  "初九",
  "初十",
  "十一",
  "十二",
  "十三",
  "十四",
  "十五",
  "十六",
  "十七",
  "十八",
  "十九",
  "二十",
  "廿一",
  "廿二",
  "廿三",
  "廿四",
  "廿五",
  "廿六",
  "廿七",
  "廿八",
  "廿九",
  "三十",
];

const ZH_LOCALES: AppLocale[] = ["zh-CN", "zh-TW"];
const ARABIC_LOCALES: AppLocale[] = ["vi", "ko", "ja", "en"];

describe("formatTraditionalDayCell — month / year grid labels", () => {
  it("zh-CN / zh-TW keep classic 初一～三十 (no truncation)", () => {
    for (const locale of ZH_LOCALES) {
      for (let day = 1; day <= 30; day++) {
        expect(formatTraditionalDayCell(day, locale)).toBe(DAY_ZH[day]);
      }
    }
  });

  it("vi / ko / ja / en use plain Arabic numerals 1～30", () => {
    for (const locale of ARABIC_LOCALES) {
      for (let day = 1; day <= 30; day++) {
        const label = formatTraditionalDayCell(day, locale);
        expect(label).toBe(String(day));
        expect(label).not.toMatch(/mù/);
        expect(label).not.toMatch(/일/);
        expect(label).not.toMatch(/日/);
        expect(label).not.toMatch(/初|廿/);
      }
    }
  });

  it("never truncates Vietnamese mùng into mù (year-view slice bug)", () => {
    for (let day = 1; day <= 10; day++) {
      const full = formatTraditionalDay(day, "vi");
      expect(full.startsWith("mùng")).toBe(true);
      const cell = formatTraditionalDayCell(day, "vi");
      expect(cell).toBe(String(day));
      expect(cell).not.toBe(full.slice(0, 2));
      expect(cell).not.toBe("mù");
    }
  });

  it("never shows Korean 일 suffix in cells (including days 1–9)", () => {
    for (let day = 1; day <= 30; day++) {
      expect(formatTraditionalDay(day, "ko")).toBe(`${day}일`);
      expect(formatTraditionalDayCell(day, "ko")).toBe(String(day));
    }
  });

  it("English week strip uses Arabic numerals while headings keep Day N", () => {
    for (let day = 1; day <= 30; day++) {
      expect(formatTraditionalDay(day, "en")).toBe(`Day ${day}`);
      expect(formatTraditionalDayCell(day, "en")).toBe(String(day));
    }
  });
});
