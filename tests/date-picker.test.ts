import { describe, expect, it } from "vitest";
import { t } from "@/i18n";
import {
  clampDayForMonth,
  formatGregorianConversionHint,
  formatGregorianConversionHintHanzi,
  formatTraditionalDay,
  formatTraditionalMonth,
  formatYearOptionLabel,
  getLeapMonth,
  getMonthLength,
  listDayOptions,
  listMonthOptions,
  mondayBasedWeekday,
  resolveLeapForYear,
  toGregorian,
  toTraditional,
  traditionalToGregorianYmd,
  TRADITIONAL_YEAR_MAX,
  TRADITIONAL_YEAR_MIN,
} from "@/lib/calendar-engine";

describe("formatYearOptionLabel", () => {
  it("shows Gan-Zhi first with Gregorian year for all locales", () => {
    expect(formatYearOptionLabel(2026, "zh-CN")).toBe("丙午年（2026）");
    expect(formatYearOptionLabel(2026, "zh-TW")).toBe("丙午年（2026）");
    expect(formatYearOptionLabel(2026, "ja")).toBe("丙午年（2026）");
    expect(formatYearOptionLabel(2026, "vi")).toBe("Bính Ngọ (2026)");
    expect(formatYearOptionLabel(2026, "ko")).toBe("병오년 (2026)");
    expect(formatYearOptionLabel(2026, "en")).toBe("Bing-Wu (2026)");
  });

  it("labels 2025 as 乙巳 / Ất Tỵ / 을사", () => {
    expect(formatYearOptionLabel(2025, "zh-CN")).toBe("乙巳年（2025）");
    expect(formatYearOptionLabel(2025, "vi")).toBe("Ất Tỵ (2025)");
    expect(formatYearOptionLabel(2025, "ko")).toBe("을사년 (2025)");
    expect(formatYearOptionLabel(2025, "en")).toBe("Yi-Si (2025)");
  });

  it("covers the full engine year range", () => {
    expect(TRADITIONAL_YEAR_MIN).toBe(1900);
    expect(TRADITIONAL_YEAR_MAX).toBe(2100);
    expect(formatYearOptionLabel(1900, "zh-CN")).toContain("（1900）");
    expect(formatYearOptionLabel(2100, "en")).toContain("(2100)");
  });
});

describe("traditional month options with dynamic leap month", () => {
  it("embeds 闰六月 after 六月 in Chinese 2025", () => {
    const months = listMonthOptions(2025, "cn", "zh-CN");
    expect(getLeapMonth(2025, "cn")).toBe(6);
    expect(months.map((m) => m.label)).toEqual([
      "正月",
      "二月",
      "三月",
      "四月",
      "五月",
      "六月",
      "闰六月",
      "七月",
      "八月",
      "九月",
      "十月",
      "冬月",
      "腊月",
    ]);
    const leap = months.find((m) => m.isLeapMonth);
    expect(leap).toEqual({
      month: 6,
      isLeapMonth: true,
      label: "闰六月",
      value: "6:1",
    });
  });

  it("omits leap month options in Chinese 2026", () => {
    expect(getLeapMonth(2026, "cn")).toBeNull();
    const months = listMonthOptions(2026, "cn", "zh-CN");
    expect(months).toHaveLength(12);
    expect(months.every((m) => !m.isLeapMonth)).toBe(true);
    expect(months.map((m) => m.label)).not.toContain("闰六月");
  });

  it("formats leap months for every locale", () => {
    expect(formatTraditionalMonth(6, true, "zh-TW")).toBe("閏六月");
    expect(formatTraditionalMonth(6, true, "vi")).toBe("tháng Sáu nhuận");
    expect(formatTraditionalMonth(6, true, "ko")).toBe("윤6월");
    expect(formatTraditionalMonth(6, true, "ja")).toBe("閏水無月");
    expect(formatTraditionalMonth(6, true, "en")).toBe("Leap Month 6");
    expect(formatTraditionalMonth(6, false, "ja")).toBe("水無月");
    expect(formatTraditionalMonth(1, false, "ko")).toBe("1월");
    expect(formatTraditionalMonth(11, false, "ko")).toBe("11월");
    expect(formatTraditionalMonth(12, false, "ko")).toBe("12월");
    expect(formatTraditionalMonth(1, true, "ko")).toBe("윤1월");
    expect(formatTraditionalMonth(12, true, "ko")).toBe("윤12월");
    expect(formatTraditionalMonth(11, false, "zh-CN")).toBe("冬月");
    expect(formatTraditionalMonth(12, false, "zh-CN")).toBe("腊月");
    expect(formatTraditionalMonth(1, false, "en")).toBe("Month 1");
  });

  it("falls back from leap to regular when year has no matching leap month", () => {
    expect(resolveLeapForYear(2025, 6, true, "cn")).toBe(true);
    expect(resolveLeapForYear(2026, 6, true, "cn")).toBe(false);
    expect(resolveLeapForYear(2026, 6, false, "cn")).toBe(false);
  });
});

describe("day options and clamping", () => {
  it("lists 初一…三十 or 廿九 for Chinese months", () => {
    const long = listDayOptions(2025, 6, true, "cn", "zh-CN");
    expect(long[0]?.label).toBe("初一");
    expect(long.at(-1)?.label).toMatch(/^(廿九|三十)$/);

    const shortLen = getMonthLength(2026, 12, false, "cn");
    expect(shortLen).toBe(29);
    const short = listDayOptions(2026, 12, false, "cn", "zh-CN");
    expect(short).toHaveLength(29);
    expect(short.at(-1)?.label).toBe("廿九");
  });

  it("formats day labels per locale", () => {
    expect(formatTraditionalDay(1, "vi")).toBe("mùng 1");
    expect(formatTraditionalDay(11, "vi")).toBe("11");
    expect(formatTraditionalDay(1, "ko")).toBe("1일");
    expect(formatTraditionalDay(30, "ja")).toBe("30日");
    expect(formatTraditionalDay(15, "en")).toBe("Day 15");
    expect(formatTraditionalDay(21, "zh-CN")).toBe("廿一");
  });

  it("clamps day 30 down to 29 when switching to a short month", () => {
    expect(clampDayForMonth(2026, 12, false, 30, "cn")).toBe(29);
    expect(clampDayForMonth(2025, 1, false, 15, "cn")).toBe(15);
  });
});

describe("live Gregorian conversion subtitle", () => {
  it("converts 2026-12-26 (冬月十八 / Saturday) accurately", () => {
    const trad = toTraditional("2026-12-26", "cn");
    expect(trad.year).toBe(2026);
    expect(trad.month).toBe(11);
    expect(trad.day).toBe(18);
    expect(trad.isLeapMonth).toBe(false);

    const ymd = traditionalToGregorianYmd(
      trad.year,
      trad.month,
      trad.day,
      trad.isLeapMonth,
      "cn",
    );
    expect(ymd).toBe("2026-12-26");
    const dow = mondayBasedWeekday(ymd!);
    expect(dow).toBe(5); // Saturday → weekday.5
    expect(
      formatGregorianConversionHint(ymd!, "zh-CN", t("zh-CN", "weekday.5")),
    ).toBe("对应公历 2026 年 12 月 26 日 · 周六");
  });

  it("converts 2025 leap sixth month day 1 to 2025-07-25", () => {
    const g = toGregorian(
      { year: 2025, month: 6, day: 1, isLeapMonth: true },
      "cn",
    );
    expect(g.date).toBe("2025-07-25");
    const weekday = t(
      "zh-CN",
      `weekday.${mondayBasedWeekday(g.date)}` as "weekday.0",
    );
    expect(formatGregorianConversionHint(g.date, "zh-CN", weekday)).toMatch(
      /^对应公历 2025 年 7 月 25 日 · /,
    );
  });

  it("English gregorian hint never says Lunar", () => {
    const hint = formatGregorianConversionHint("2026-12-26", "en", "Sat");
    expect(hint).not.toMatch(/Lunar/i);
    expect(hint).toBe("Gregorian 2026-12-26 · Sat");
  });

  it("Korean / English / Vietnamese Gregorian hint Hanzi line when side-by-side is on", () => {
    // 2026-12-28 is Monday (weekday.0).
    expect(mondayBasedWeekday("2026-12-28")).toBe(0);
    expect(
      formatGregorianConversionHintHanzi("2026-12-28", "ko", true),
    ).toBe("陽曆 2026年 12月 28日 · 月曜日");
    expect(
      formatGregorianConversionHintHanzi("2026-12-28", "en", true),
    ).toBe("新曆 2026年12月28日 · 周一");
    expect(
      formatGregorianConversionHintHanzi("2026-12-26", "en", true),
    ).toBe("新曆 2026年12月26日 · 周六");
    // Mirrors `Dương lịch 28-12-2026 · Thứ Hai` with 陽曆 + WEEKDAY_NOM_VI.
    expect(
      formatGregorianConversionHintHanzi("2026-12-28", "vi", true),
    ).toBe("陽曆 28-12-2026 · 次𠄩");
    expect(
      formatGregorianConversionHintHanzi("2026-12-26", "vi", true),
    ).toBe("陽曆 26-12-2026 · 次𦉱");
    expect(
      formatGregorianConversionHintHanzi("2026-12-28", "ko", false),
    ).toBeNull();
    expect(
      formatGregorianConversionHintHanzi("2026-12-28", "vi", false),
    ).toBeNull();
    expect(
      formatGregorianConversionHintHanzi("2026-12-28", "zh-TW", true),
    ).toBeNull();
  });
});
