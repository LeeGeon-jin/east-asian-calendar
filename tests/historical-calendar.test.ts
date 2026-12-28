import { describe, expect, it } from "vitest";
import {
  CN_MONTH_START_OVERRIDES,
  CN_SOLAR_TERM_OVERRIDES,
  KR_MONTH_START_OVERRIDES,
  VI_NEW_YEAR_1968,
  getLeapMonth,
  getMonthLength,
  getNewYearGregorian,
  getSolarTerms,
  toGregorian,
  toTraditional,
  traditionalDateExists,
} from "@/lib/calendar-engine";

describe("Chinese historical month starts (pre-1929)", () => {
  it.each([
    ["1914-11-17", 1914, 10],
    ["1916-02-03", 1916, 1],
    ["1920-11-10", 1920, 10],
  ] as const)("%s is day 1 of month %i/%i", (ymd, year, month) => {
    const t = toTraditional(ymd, "cn");
    expect(t.year).toBe(year);
    expect(t.month).toBe(month);
    expect(t.day).toBe(1);
    expect(t.isLeapMonth).toBe(false);
    expect(toGregorian({ year, month, day: 1, isLeapMonth: false }, "cn").date).toBe(
      ymd,
    );
  });

  it("1916 Chinese New Year is 1916-02-03 with a 30-day first month", () => {
    expect(getNewYearGregorian(1916, "cn").date).toBe("1916-02-03");
    expect(getMonthLength(1916, 1, false, "cn")).toBe(30);
    expect(
      traditionalDateExists(
        { year: 1915, month: 12, day: 30, isLeapMonth: false },
        "cn",
      ),
    ).toBe(false);
    expect(toTraditional("1916-02-02", "cn").day).toBe(29);
    expect(toTraditional("1916-03-03", "cn")).toMatchObject({
      year: 1916,
      month: 1,
      day: 30,
    });
  });

  it("keeps continuous month joins around each override", () => {
    for (const o of CN_MONTH_START_OVERRIDES) {
      const len = getMonthLength(o.year, o.month, o.leap, "cn");
      expect(len === 29 || len === 30).toBe(true);
      const first = toGregorian(
        { year: o.year, month: o.month, day: 1, isLeapMonth: o.leap },
        "cn",
      ).date;
      const last = toGregorian(
        { year: o.year, month: o.month, day: len, isLeapMonth: o.leap },
        "cn",
      ).date;
      expect(first).toBe(o.start);
      // Next civil day is day 1 of the following traditional month.
      const nextG = new Date(`${last}T00:00:00Z`);
      nextG.setUTCDate(nextG.getUTCDate() + 1);
      const nextYmd = nextG.toISOString().slice(0, 10);
      const nextT = toTraditional(nextYmd, "cn");
      expect(nextT.day).toBe(1);
      expect(nextT.isLeapMonth || nextT.month !== o.month || nextT.year !== o.year).toBe(
        true,
      );
    }
  });
});

describe("Chinese historical solar terms", () => {
  it.each(
    CN_SOLAR_TERM_OVERRIDES.map((o) => [o.year, o.index, o.date, o.time] as const),
  )("%i index %i → %s %s", (year, index, date, time) => {
    const term = getSolarTerms(year, "cn", "zh-CN").find((t) => t.index === index);
    expect(term?.date).toBe(date);
    expect(term?.time).toBe(time);
    expect(getSolarTerms(year, "cn")).toHaveLength(24);
  });

  it("1979 大寒 is 1979-01-21 and surfaces on that civil day", () => {
    const terms = getSolarTerms(1979, "cn", "zh-CN");
    const dahan = terms.find((t) => t.index === 20);
    expect(dahan?.date).toBe("1979-01-21");
    expect(toTraditional("1979-01-21", "cn", "zh-CN").solarTerm).toBe("大寒");
    expect(toTraditional("1979-01-20", "cn", "zh-CN").solarTerm).not.toBe("大寒");
  });
});

describe("Vietnamese historical alignment", () => {
  it("follows Chinese calendar through 1967, including 1916 New Year", () => {
    expect(getNewYearGregorian(1916, "vi").date).toBe("1916-02-03");
    expect(toTraditional("1914-11-17", "vi").day).toBe(1);
    expect(toTraditional("1967-12-02", "vi")).toMatchObject({
      year: 1967,
      month: 11,
      day: 1,
    });
    // Leap-month placement matches Chinese for years that UTC+7 would diverge.
    expect(getLeapMonth(1917, "vi")).toBe(getLeapMonth(1917, "cn"));
    expect(getLeapMonth(1938, "vi")).toBe(getLeapMonth(1938, "cn"));
  });

  it("1968 New Year is 1968-01-29 under UTC+7 with a continuous 1967/12 join", () => {
    expect(getNewYearGregorian(1968, "vi").date).toBe(VI_NEW_YEAR_1968);
    expect(toTraditional("1968-01-29", "vi")).toMatchObject({
      year: 1968,
      month: 1,
      day: 1,
    });
    expect(
      traditionalDateExists(
        { year: 1967, month: 12, day: 30, isLeapMonth: false },
        "vi",
      ),
    ).toBe(false);
    expect(getMonthLength(1967, 12, false, "vi")).toBe(29);
    expect(
      toGregorian({ year: 1967, month: 12, day: 29, isLeapMonth: false }, "vi").date,
    ).toBe("1968-01-28");
    // Chinese still has 1967/12/30 on 1968-01-29.
    expect(
      toGregorian({ year: 1967, month: 12, day: 30, isLeapMonth: false }, "cn").date,
    ).toBe("1968-01-29");
  });

  it("uses Chinese solar-term corrections through 1967, then UTC+7", () => {
    expect(
      getSolarTerms(1912, "vi", "zh-CN").find((t) => t.index === 16)?.date,
    ).toBe("1912-11-23");
    expect(getSolarTerms(1967, "vi")).toHaveLength(24);
    // 1968+ keep Vietnamese zone (nominal timeZoneHours 7).
    expect(getSolarTerms(1968, "vi")[0]?.timeZone).toBe(7);
  });
});

describe("Korean historical month starts (through 1911)", () => {
  it.each(KR_MONTH_START_OVERRIDES.map((o) => [o.start, o.year, o.month] as const))(
    "%s is KASI/Chinese day 1 of %i/%i",
    (ymd, year, month) => {
      const t = toTraditional(ymd, "kr");
      expect(t.year).toBe(year);
      expect(t.month).toBe(month);
      expect(t.day).toBe(1);
      expect(toTraditional(ymd, "cn")).toMatchObject({
        year,
        month,
        day: 1,
      });
    },
  );

  it("from 1912 keeps UTC+9 (same New Year as Chinese that year)", () => {
    expect(getNewYearGregorian(1912, "kr").date).toBe("1912-02-18");
    expect(getNewYearGregorian(1912, "cn").date).toBe("1912-02-18");
    // A post-1911 date that can diverge by zone stays on the Korean engine path.
    expect(toTraditional("1912-02-18", "kr")).toMatchObject({
      year: 1912,
      month: 1,
      day: 1,
    });
  });

  it("1911/11 → 1911/12 join is continuous under KASI alignment", () => {
    const last = toGregorian(
      { year: 1911, month: 11, day: getMonthLength(1911, 11, false, "kr"), isLeapMonth: false },
      "kr",
    ).date;
    const next = new Date(`${last}T00:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    const nextYmd = next.toISOString().slice(0, 10);
    expect(toTraditional(nextYmd, "kr")).toMatchObject({
      year: 1911,
      month: 12,
      day: 1,
    });
  });
});

describe("Japanese system unchanged", () => {
  it("does not apply Chinese/Korean historical month-start shifts", () => {
    // Engine UTC+9: 1903-10-20 is still 8/30, not 9/1.
    expect(toTraditional("1903-10-20", "jp")).toMatchObject({
      month: 8,
      day: 30,
    });
    expect(getNewYearGregorian(1916, "jp").date).not.toBe("1916-02-03");
  });
});

describe("Bidirectional round-trips near switchovers", () => {
  it("round-trips every civil day across the Chinese 1916 New Year shift", () => {
    for (let day = 28; day <= 31; day++) {
      const ymd = `1916-01-${String(day).padStart(2, "0")}`;
      // January only has 31 days — fine.
      const t = toTraditional(ymd, "cn");
      expect(
        toGregorian(
          {
            year: t.year,
            month: t.month,
            day: t.day,
            isLeapMonth: t.isLeapMonth,
          },
          "cn",
        ).date,
      ).toBe(ymd);
    }
    for (let day = 1; day <= 10; day++) {
      const ymd = `1916-02-${String(day).padStart(2, "0")}`;
      const t = toTraditional(ymd, "cn");
      expect(
        toGregorian(
          {
            year: t.year,
            month: t.month,
            day: t.day,
            isLeapMonth: t.isLeapMonth,
          },
          "cn",
        ).date,
      ).toBe(ymd);
    }
  });

  it("round-trips the Vietnamese 1967→1968 boundary", () => {
    for (const ymd of [
      "1967-12-30",
      "1967-12-31",
      "1968-01-28",
      "1968-01-29",
      "1968-01-30",
    ]) {
      const t = toTraditional(ymd, "vi");
      expect(
        toGregorian(
          {
            year: t.year,
            month: t.month,
            day: t.day,
            isLeapMonth: t.isLeapMonth,
          },
          "vi",
        ).date,
      ).toBe(ymd);
    }
  });
});
