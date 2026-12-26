import { describe, expect, it } from "vitest";
import {
  formatDetailDateLine,
  formatFestivalTitle,
  formatMonthSectionTitle,
  formatMonthTitle,
  formatTraditionalMonthDay,
  formatYearStemBranch,
  getYearStemBranchLocalized,
  localeShowsHanziSideBySide,
} from "@/lib/calendar-engine";
import {
  localizeFestival,
  SOLAR_TERM_FESTIVALS,
  VIETNAMESE_FESTIVALS,
  KOREAN_FESTIVALS,
} from "@/data/festivals";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";
import { itemsForGregorianDate } from "@/lib/day-items";

describe("localeShowsHanziSideBySide", () => {
  it("is on for vi/ko/en and off for Chinese locales", () => {
    expect(localeShowsHanziSideBySide("vi")).toBe(true);
    expect(localeShowsHanziSideBySide("ko")).toBe(true);
    expect(localeShowsHanziSideBySide("en")).toBe(true);
    expect(localeShowsHanziSideBySide("zh-CN")).toBe(false);
    expect(localeShowsHanziSideBySide("zh-TW")).toBe(false);
    expect(localeShowsHanziSideBySide("ja")).toBe(false);
  });
});

describe("year / month titles with hanziSideBySide", () => {
  it("Vietnamese year and month titles", () => {
    expect(getYearStemBranchLocalized(2026, "vi")).toBe("Bính Ngọ");
    expect(formatYearStemBranch(2026, "vi", true)).toBe("Bính Ngọ · 丙午");
    expect(formatYearStemBranch(2026, "vi", false)).toBe("Bính Ngọ");

    expect(formatMonthTitle(10, false, "vi", true)).toBe("tháng Mười · 十月");
    expect(formatMonthTitle(10, false, "vi", false)).toBe("tháng Mười");
    expect(formatMonthTitle(11, false, "vi", true)).toBe("tháng Một · 冬月");

    expect(formatMonthSectionTitle(2026, 10, false, "vi", true)).toBe(
      "Bính Ngọ · tháng Mười（丙午 · 十月）",
    );
    expect(formatMonthSectionTitle(2026, 10, false, "vi", false)).toBe(
      "Bính Ngọ · tháng Mười",
    );
  });

  it("Korean year and month titles", () => {
    expect(getYearStemBranchLocalized(2026, "ko")).toBe("병오");
    expect(formatYearStemBranch(2026, "ko", true)).toBe("병오 · 丙午");
    expect(formatYearStemBranch(2026, "ko", false)).toBe("병오");

    expect(formatMonthTitle(10, false, "ko", true)).toBe("10월 · 十月");
    expect(formatMonthTitle(10, false, "ko", false)).toBe("10월");
    expect(formatMonthTitle(11, false, "ko", true)).toBe("11월 · 冬月");

    expect(formatMonthSectionTitle(2026, 10, false, "ko", true)).toBe(
      "병오 · 10월（丙午 · 十月）",
    );
  });

  it("English year and month titles", () => {
    expect(getYearStemBranchLocalized(2026, "en")).toBe("Bingwu");
    expect(formatYearStemBranch(2026, "en", true)).toBe("Bingwu · 丙午");
    expect(formatYearStemBranch(2026, "en", false)).toBe("Bingwu");

    expect(formatMonthTitle(10, false, "en", true)).toBe("Month 10 · 十月");
    expect(formatMonthSectionTitle(2026, 10, false, "en", true)).toBe(
      "Bingwu · Month 10 (丙午 · 十月)",
    );
  });

  it("Chinese locales do not duplicate Hanzi", () => {
    expect(formatYearStemBranch(2026, "zh-CN", true)).toBe("丙午");
    expect(formatMonthTitle(10, false, "zh-CN", true)).toBe("十月");
    expect(formatMonthSectionTitle(2026, 10, false, "zh-TW", true)).toBe(
      "丙午 · 十月",
    );
  });
});

describe("festival / solar-term titles", () => {
  it("Vietnamese Minor Snow side-by-side", () => {
    const term = SOLAR_TERM_FESTIVALS.find((s) => s.id === "st-xiaoxue")!;
    const loc = localizeFestival(term, "vi");
    expect(loc.title).toBe("Tiểu tuyết");
    expect(loc.hanzi).toBe("小雪");
    expect(formatFestivalTitle(loc.title, loc.hanzi, true, "vi")).toBe(
      "Tiểu tuyết · 小雪",
    );
    expect(formatFestivalTitle(loc.title, loc.hanzi, false, "vi")).toBe(
      "Tiểu tuyết",
    );
  });

  it("Korean Seollal / Chuseok / Major Snow", () => {
    const seollal = localizeFestival(
      KOREAN_FESTIVALS.find((f) => f.id === "kr-seollal")!,
      "ko",
    );
    expect(formatFestivalTitle(seollal.title, seollal.hanzi, true, "ko")).toBe(
      "설날 · 元旦",
    );

    const chuseok = localizeFestival(
      KOREAN_FESTIVALS.find((f) => f.id === "kr-chuseok")!,
      "ko",
    );
    expect(formatFestivalTitle(chuseok.title, chuseok.hanzi, true, "ko")).toBe(
      "추석 · 秋夕",
    );

    const daxue = localizeFestival(
      SOLAR_TERM_FESTIVALS.find((s) => s.id === "st-daxue")!,
      "ko",
    );
    expect(formatFestivalTitle(daxue.title, daxue.hanzi, true, "ko")).toBe(
      "대설 · 大雪",
    );
  });

  it("English Minor Snow side-by-side", () => {
    const term = localizeFestival(
      SOLAR_TERM_FESTIVALS.find((s) => s.id === "st-xiaoxue")!,
      "en",
    );
    expect(formatFestivalTitle(term.title, term.hanzi, true, "en")).toBe(
      "Minor Snow · 小雪",
    );
  });

  it("Vietnamese Tết keeps Han-Nom field", () => {
    const tet = localizeFestival(
      VIETNAMESE_FESTIVALS.find((f) => f.id === "vn-tet")!,
      "vi",
    );
    expect(tet.title).toMatch(/Tết/);
    expect(tet.hanzi.length).toBeGreaterThan(0);
    expect(formatFestivalTitle(tet.title, tet.hanzi, true, "vi")).toContain(
      " · ",
    );
  });

  it("itemsForGregorianDate attaches/omits hanzi from setting", () => {
    // 小雪 2026-11-22
    const on = itemsForGregorianDate(
      "2026-11-22",
      "vi",
      "vi",
      { ...DEFAULT_SETTINGS, calendarSystem: "vi", hanziSideBySide: true },
      [],
    );
    const snow = on.find((i) => i.id === "st-xiaoxue");
    expect(snow?.title).toBe("Tiểu tuyết");
    expect(snow?.hanzi).toBe("小雪");

    const off = itemsForGregorianDate(
      "2026-11-22",
      "vi",
      "vi",
      { ...DEFAULT_SETTINGS, calendarSystem: "vi", hanziSideBySide: false },
      [],
    );
    expect(off.find((i) => i.id === "st-xiaoxue")?.hanzi).toBeUndefined();
  });
});

describe("Vietnamese date spacing", () => {
  it("puts a space between month name and day number", () => {
    expect(formatTraditionalMonthDay(10, 14, false, "vi")).toBe(
      "tháng Mười 14",
    );
    expect(
      formatDetailDateLine({
        year: 2026,
        month: 10,
        day: 14,
        isLeapMonth: false,
        locale: "vi",
        gregorianYmd: "2026-11-22",
      }),
    ).toBe("2026 tháng Mười 14 · 2026-11-22");
  });

  it("spaces Korean month and day", () => {
    expect(formatTraditionalMonthDay(10, 14, false, "ko")).toBe("10월 14일");
  });
});
