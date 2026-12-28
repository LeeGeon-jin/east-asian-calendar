import { describe, expect, it } from "vitest";
import {
  CN_MONTH_START_OVERRIDES,
  CN_SOLAR_TERM_OVERRIDES,
  KR_MONTH_START_OVERRIDES,
  VI_NEW_YEAR_1968,
  formatUtcOffset,
  getLeapMonth,
  getMonthLength,
  getNewYearGregorian,
  getSolarTerms,
  toGregorian,
  toTraditional,
  traditionalDateExists,
  type CalendarSystem,
} from "@/lib/calendar-engine";
import { SOLAR_TERM_FESTIVALS } from "@/data/festivals";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";

/** Last line of the solar-term item shown for a day, e.g. `23:47 (UTC+8)`. */
function shownSolarTerm(ymd: string, system: CalendarSystem) {
  const item = itemsForGregorianDate(
    ymd,
    system,
    "zh-CN",
    { ...DEFAULT_SETTINGS, calendarSystem: system, showSolarTerms: true },
    [],
  ).find((i) => i.kind === "solarTerm");
  const meta = SOLAR_TERM_FESTIVALS.find((f) => f.id === item?.id);
  const intro = item?.introduction ?? "";
  return {
    title: item?.title,
    clock: intro.match(/\d{2}:\d{2} \(.*\)$/)?.[0] ?? null,
    endsWithIntro: intro === meta?.introductions["zh-CN"],
  };
}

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
    expect(toTraditional("1979-01-20", "cn", "zh-CN").solarTerm).toBe("小寒");
  });

  it.each([
    ["1912-11-22", "立冬"],
    ["1912-11-23", "小雪"],
    ["1913-09-23", "白露"],
    ["1913-09-24", "秋分"],
    ["1917-12-06", "小雪"],
    ["1917-12-07", "大雪"],
    ["1927-09-07", "处暑"],
    ["1927-09-08", "白露"],
    ["1928-06-20", "芒种"],
    ["1928-06-21", "夏至"],
  ])("the term in effect on %s is %s for cn and vi", (ymd, name) => {
    expect(toTraditional(ymd, "cn", "zh-CN").solarTerm).toBe(name);
    expect(toTraditional(ymd, "vi", "zh-CN").solarTerm).toBe(name);
  });
});

describe("Displayed solar-term clock time and zone", () => {
  it("formats whole-hour and local-mean-time offsets", () => {
    expect(formatUtcOffset(8)).toBe("UTC+8");
    expect(formatUtcOffset(7 + 46 / 60)).toBe("UTC+7:46");
  });

  it.each([
    ["1917-12-07", "大雪", "23:47 (UTC+7:46)"],
    ["1927-09-08", "白露", "23:52 (UTC+7:46)"],
    ["1928-06-21", "夏至", "23:53 (UTC+7:46)"],
  ])("%s %s shows Beijing local mean time %s", (ymd, title, clock) => {
    expect(shownSolarTerm(ymd, "cn")).toMatchObject({ title, clock });
    expect(shownSolarTerm(ymd, "vi")).toMatchObject({ title, clock });
  });

  it.each([
    ["1912-11-23", "小雪"],
    ["1913-09-24", "秋分"],
  ])("%s %s shows no clock time", (ymd, title) => {
    for (const system of ["cn", "vi"] as const) {
      expect(shownSolarTerm(ymd, system)).toEqual({
        title,
        clock: null,
        endsWithIntro: true,
      });
    }
  });

  it("keeps 1979 大寒 at 00:00 (UTC+8)", () => {
    expect(shownSolarTerm("1979-01-21", "cn")).toMatchObject({
      title: "大寒",
      clock: "00:00 (UTC+8)",
    });
  });

  it("labels Vietnamese terms UTC+8 through 1967 and UTC+7 from 1968", () => {
    for (const term of getSolarTerms(1967, "vi")) expect(term.timeZone).toBe(8);
    for (const term of getSolarTerms(1968, "vi")) expect(term.timeZone).toBe(7);
    const [vi, cn] = (["vi", "cn"] as const).map(
      (system) => getSolarTerms(1950, system).map((t) => [t.date, t.time]),
    );
    expect(vi).toEqual(cn);
    const last = getSolarTerms(1967, "vi").at(-1)!;
    expect(shownSolarTerm(last.date, "vi").clock).toBe(`${last.time} (UTC+8)`);
  });

  it("keeps Korean terms on UTC+9 before 1912", () => {
    const terms = getSolarTerms(1903, "kr", "zh-CN");
    expect(terms.every((t) => t.timeZone === 9)).toBe(true);
    // 1903 夏至 falls on different days in UTC+8 and UTC+9.
    expect(terms.find((t) => t.index === 6)?.date).toBe("1903-06-23");
    expect(toTraditional("1903-06-22", "kr", "zh-CN").solarTerm).toBe("芒种");
    expect(toTraditional("1903-06-22", "cn", "zh-CN").solarTerm).toBe("夏至");
  });
});

describe("Zodiac and country follow the selected system", () => {
  it.each(["1951-06-01", "1975-06-01"])("%s is a Cat year for vi", (ymd) => {
    expect(toTraditional(ymd, "vi", "vi").zodiac).toBe("Mèo");
    expect(toTraditional(ymd, "vi", "zh-CN").zodiac).toBe("猫");
    expect(toTraditional(ymd, "vi", "en").zodiac).toBe("Cat");
    for (const system of ["cn", "kr", "jp"] as const) {
      expect(toTraditional(ymd, system, "en").zodiac).toBe("Rabbit");
    }
  });

  it("uses Water Buffalo only for vi", () => {
    for (const ymd of ["1901-06-01", "1949-06-01", "2021-06-01"]) {
      expect(toTraditional(ymd, "vi", "en").zodiac).toBe("Water Buffalo");
      expect(toTraditional(ymd, "vi", "zh-CN").zodiac).toBe("水牛");
      for (const system of ["cn", "kr", "jp"] as const) {
        expect(toTraditional(ymd, system, "en").zodiac).toBe("Ox");
        expect(toTraditional(ymd, system, "zh-CN").zodiac).toBe("牛");
      }
    }
  });

  it("returns the system's own country and zone on historical dates", () => {
    expect(toTraditional("1951-06-01", "vi")).toMatchObject({ country: "VN", timeZone: 7 });
    expect(toTraditional("1905-06-01", "kr")).toMatchObject({ country: "KR", timeZone: 9 });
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
