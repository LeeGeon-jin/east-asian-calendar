import { describe, expect, it } from "vitest";
import {
  formatDetailDateLine,
  formatGregorianConversionHint,
  formatGregorianDayNumber,
  formatGregorianDayOptionLabel,
  formatGregorianMonthOptionLabel,
  formatGregorianYearOptionLabel,
  formatTraditionalDayCell,
  formatYearStemBranch,
  monthTitleParts,
  formatGregorianDate,
  formatGregorianDayMonth,
  formatGregorianMonthLabel,
  formatGregorianMonthYear,
  formatMonthSectionTitle,
  formatMonthTitle,
  formatTraditionalDateTitle,
  formatTraditionalDay,
  formatTraditionalDayNomVi,
  formatTraditionalMonth,
  formatTraditionalMonthDay,
  formatTraditionalMonthHanzi,
  formatVietnameseDayMonth,
  formatYearOptionLabel,
  formatYearViewTitle,
  formatYmd,
  weekDayHeadingParts,
  type AppLocale,
} from "@/lib/calendar-engine";
import { exportColoredMarkdown } from "@/lib/export/markdown";

const heading = {
  year: 2026,
  month: 11,
  day: 18,
  isLeapMonth: false,
  weekdayIndex: 5,
  weekdayLabel: "Thứ Bảy",
  locale: "vi" as AppLocale,
  sideBySide: true,
  showYearStem: true,
};

describe("Vietnamese date ordering", () => {
  it("puts every lunar day before the month, including leap months", () => {
    for (let day = 1; day <= 30; day++) {
      const d = day <= 10 ? `mùng ${day}` : String(day);
      expect(formatTraditionalDay(day, "vi")).toBe(d);
      expect(formatTraditionalMonthDay(11, day, false, "vi")).toBe(
        `${d} tháng Một`,
      );
      expect(formatVietnameseDayMonth(6, day, true)).toBe(
        `${d} tháng Sáu nhuận`,
      );
    }
  });

  it("orders week headings as weekday, day and month, then year", () => {
    expect(weekDayHeadingParts(heading)).toEqual({
      primarySegments: ["Thứ Bảy", "18 tháng Một", "Bính Ngọ"],
      hanziSegments: ["次𦉱", "𨒒𠔭 𣎃𠬠", "丙午"],
    });
    expect(
      weekDayHeadingParts({
        ...heading,
        month: 1,
        day: 1,
        weekdayIndex: 1,
        weekdayLabel: "Thứ Ba",
      }),
    ).toEqual({
      primarySegments: ["Thứ Ba", "mùng 1 tháng Giêng", "Bính Ngọ"],
      hanziSegments: ["次𠀧", "曚𠬠 𣎃正", "丙午"],
    });
    expect(weekDayHeadingParts({ ...heading, showYearStem: false })).toEqual({
      primarySegments: ["Thứ Bảy", "18 tháng Một"],
      hanziSegments: ["次𦉱", "𨒒𠔭 𣎃𠬠"],
    });
    expect(weekDayHeadingParts({ ...heading, sideBySide: false })).toEqual({
      primarySegments: ["Thứ Bảy", "18 tháng Một", "Bính Ngọ"],
    });
  });

  it("formats detail dates with and without the lunar year", () => {
    const detail = {
      year: 2026,
      month: 11,
      day: 14,
      isLeapMonth: false,
      locale: "vi" as AppLocale,
      gregorianYmd: "2026-12-22",
    };
    expect(formatDetailDateLine(detail)).toBe(
      "14 tháng Một năm 2026 · 22-12-2026",
    );
    expect(
      formatDetailDateLine({
        ...detail,
        month: 10,
        day: 15,
        gregorianYmd: "2026-11-23",
        includeTraditionalYear: false,
      }),
    ).toBe("15 tháng Mười · 23-11-2026");
    expect(
      formatDetailDateLine({ ...detail, month: 6, day: 1, isLeapMonth: true }),
    ).toBe("mùng 1 tháng Sáu nhuận năm 2026 · 22-12-2026");
  });

  it("keeps combined titles and their Hán-Nôm counterparts aligned", () => {
    const title = {
      year: 2026,
      month: 11,
      day: 18,
      isLeapMonth: false,
      locale: "vi" as AppLocale,
      sideBySide: true,
    };
    expect(formatTraditionalDateTitle(title)).toBe(
      "18 tháng Một · Bính Ngọ · 𨒒𠔭 𣎃𠬠 · 丙午",
    );
    expect(formatTraditionalDateTitle({ ...title, sideBySide: false })).toBe(
      "18 tháng Một · Bính Ngọ",
    );
    expect(
      formatTraditionalDateTitle({ ...title, includeYearStem: false }),
    ).toBe("18 tháng Một · 𨒒𠔭 𣎃𠬠");
    expect(formatMonthSectionTitle(2026, 1, false, "vi", true)).toBe(
      "tháng Giêng · Bính Ngọ · 𣎃正 · 丙午",
    );
    expect(formatMonthSectionTitle(2026, 1, false, "vi", false)).toBe(
      "tháng Giêng · Bính Ngọ",
    );
    expect(formatMonthSectionTitle(2026, 11, false, "vi", true)).toBe(
      "tháng Một · 𣎃𠬠",
    );
    expect(formatMonthTitle(6, true, "vi", true)).toBe(
      "tháng Sáu nhuận · 𣎃𦒹潤",
    );
    expect(formatYearViewTitle(2026, "vi", true)).toBe("Bính Ngọ · 丙午 · 2026");
    expect(formatYearOptionLabel(2026, "vi")).toBe("Bính Ngọ (2026)");
    expect(formatTraditionalMonth(1, false, "vi")).toBe("tháng Giêng");
    expect(formatTraditionalMonthHanzi(1, false, "vi")).toBe("𣎃正");
    expect(formatTraditionalDayNomVi(18)).toBe("𨒒𠔭");
  });

  it("formats Gregorian display dates without changing internal ISO dates", () => {
    expect(formatGregorianDate("2026-12-23", "vi")).toBe("23-12-2026");
    expect(formatGregorianDayMonth("2026-01-05", "vi")).toBe("05-01");
    expect(formatGregorianMonthYear(2026, 1, "vi")).toBe("01-2026");
    expect(formatGregorianMonthLabel(12, "vi")).toBe("Thg 12");
    expect(formatGregorianConversionHint("2026-12-23", "vi", "Thứ Tư")).toBe(
      "Dương lịch 23-12-2026 · Thứ Tư",
    );
    expect(formatYmd({ year: 2026, month: 12, day: 23 })).toBe("2026-12-23");
  });

  it("exports Vietnamese archive dates in day-month order", () => {
    const md = exportColoredMarkdown(
      `${formatGregorianDate("2026-12-22", "vi")} → ${formatGregorianDate("2026-12-23", "vi")}`,
      [
        {
          date: formatGregorianDate("2026-12-22", "vi"),
          title: formatTraditionalMonthDay(11, 14, false, "vi"),
          items: [],
        },
      ],
      "vi",
    );
    expect(md).toContain("> 22-12-2026 → 23-12-2026");
    expect(md).toContain("14 tháng Một");
    expect(md).toContain("22-12-2026</small>");
    expect(md).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });
});

const unchanged = [
  {
    locale: "zh-CN",
    monthDay: "冬月十四",
    leap: "闰六月初一",
    detail: "2026 冬月十四 · 2026-12-22",
    festival: "冬月十四 · 2026-12-22",
    section: "丙午 · 正月",
    title: "丙午 · 冬月十四",
    heading: ["丙午 · 冬月十四 · weekday"],
    hanzi: undefined,
    hint: "对应公历 2026 年 12 月 22 日 · weekday",
  },
  {
    locale: "zh-TW",
    monthDay: "冬月十四",
    leap: "閏六月初一",
    detail: "2026 冬月十四 · 2026-12-22",
    festival: "冬月十四 · 2026-12-22",
    section: "丙午 · 正月",
    title: "丙午 · 冬月十四",
    heading: ["丙午 · 冬月十四 · weekday"],
    hanzi: undefined,
    hint: "對應公曆 2026 年 12 月 22 日 · weekday",
  },
  {
    locale: "ko",
    monthDay: "11월 14일",
    leap: "윤6월 1일",
    detail: "2026 11월 14일 · 2026-12-22",
    festival: "11월 14일 · 2026-12-22",
    section: "병오 · 1월 · 丙午 · 一月",
    title: "병오 · 11월 14일 · 丙午 · 十一月",
    heading: ["병오", "11월 14일", "weekday"],
    hanzi: ["丙午", "十一月 十四日", "土曜日"],
    hint: "양력 2026년 12월 22일 · weekday",
  },
  {
    locale: "ja",
    monthDay: "霜月14日",
    leap: "閏水無月1日",
    detail: "2026 霜月14日 · 2026-12-22",
    festival: "霜月14日 · 2026-12-22",
    section: "丙午 · 睦月",
    title: "丙午 · 霜月14日",
    heading: ["丙午 · 霜月14日 · weekday"],
    hanzi: undefined,
    hint: "西暦 2026年12月22日 · weekday",
  },
  {
    locale: "en",
    monthDay: "Month 11, Day 14",
    leap: "Leap Month 6, Day 1",
    detail: "2026 Month 11, Day 14 · 2026-12-22",
    festival: "Month 11, Day 14 · 2026-12-22",
    section: "Bing-Wu · Month 1 · 丙午 · 正月",
    title: "Bing-Wu · Month 11, Day 14 · 丙午 · 冬月",
    heading: ["Bing-Wu", "Month 11, Day 14", "weekday"],
    hanzi: ["丙午", "冬月十四"],
    hint: "Gregorian 2026-12-22 · weekday",
  },
] as const;

describe.each(unchanged)("$locale date ordering remains unchanged", (e) => {
  const locale = e.locale;
  it("preserves lunar and Gregorian formats", () => {
    const base = {
      year: 2026,
      month: 11,
      day: 14,
      isLeapMonth: false,
      locale,
    };
    expect(formatTraditionalMonthDay(11, 14, false, locale)).toBe(e.monthDay);
    expect(formatTraditionalMonthDay(6, 1, true, locale)).toBe(e.leap);
    expect(
      formatDetailDateLine({ ...base, gregorianYmd: "2026-12-22" }),
    ).toBe(e.detail);
    expect(
      formatDetailDateLine({
        ...base,
        gregorianYmd: "2026-12-22",
        includeTraditionalYear: false,
      }),
    ).toBe(e.festival);
    expect(formatMonthSectionTitle(2026, 1, false, locale, true)).toBe(
      e.section,
    );
    expect(
      formatTraditionalDateTitle({ ...base, sideBySide: true }),
    ).toBe(e.title);
    const week = weekDayHeadingParts({
      ...base,
      weekdayIndex: 5,
      weekdayLabel: "weekday",
      sideBySide: true,
      showYearStem: true,
    });
    expect(week.primarySegments).toEqual(e.heading);
    expect(week.hanziSegments).toEqual(e.hanzi);
    expect(formatGregorianDate("2026-12-22", locale)).toBe("2026-12-22");
    expect(formatGregorianDayMonth("2026-12-22", locale)).toBe("12-22");
    expect(formatGregorianMonthYear(2026, 12, locale)).toBe("2026-12");
    expect(
      formatGregorianConversionHint("2026-12-22", locale, "weekday"),
    ).toBe(e.hint);
  });
});

describe("date picker option labels and calendar cells", () => {
  it("formats Vietnamese picker options and compact day cells", () => {
    expect(formatTraditionalDayCell(5, "vi")).toBe("5");
    expect(formatGregorianDayNumber("2026-01-05")).toBe("05");
    expect(formatYearOptionLabel(2040, "vi")).toBe("Canh Thân (2040)");
    expect(formatGregorianYearOptionLabel(2026, "vi")).toBe("năm 2026");
    expect(formatGregorianMonthOptionLabel(12, "vi")).toBe("tháng 12");
    expect(formatGregorianDayOptionLabel(23, "vi")).toBe("ngày 23");
    expect(monthTitleParts(6, true, "vi", true)).toEqual({
      primary: "tháng Sáu nhuận",
      hanzi: "𣎃𦒹潤",
    });
    expect(formatYearStemBranch(2026, "vi", true)).toBe("Bính Ngọ · 丙午");
    expect(weekDayHeadingParts({ ...heading, month: 6, day: 10, isLeapMonth: true })).toEqual({
      primarySegments: ["Thứ Bảy", "mùng 10 tháng Sáu nhuận", "Bính Ngọ"],
      hanziSegments: ["次𦉱", "曚𨒒 𣎃𦒹潤", "丙午"],
    });
  });

  it.each([
    ["zh-CN", "丙午年（2026）", "2026 年", "12 月", "23 日", "初五", "12月"],
    ["zh-TW", "丙午年（2026）", "2026 年", "12 月", "23 日", "初五", "12月"],
    ["ko", "병오년 (2026)", "2026년", "12월", "23일", "5", "12월"],
    ["ja", "丙午年（2026）", "2026年", "12月", "23日", "5", "12月"],
    ["en", "Bing-Wu (2026)", "2026", "December", "23", "5", "Dec"],
  ] as const)(
    "preserves picker and cell labels for %s",
    (locale, year, gy, gm, gd, cell, monthLabel) => {
      expect(formatYearOptionLabel(2026, locale)).toBe(year);
      expect(formatGregorianYearOptionLabel(2026, locale)).toBe(gy);
      expect(formatGregorianMonthOptionLabel(12, locale)).toBe(gm);
      expect(formatGregorianDayOptionLabel(23, locale)).toBe(gd);
      expect(formatTraditionalDayCell(5, locale)).toBe(cell);
      expect(formatGregorianMonthLabel(12, locale)).toBe(monthLabel);
    },
  );
});
