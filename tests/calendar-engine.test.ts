import { describe, expect, it } from "vitest";
import {
  getLeapMonth,
  getMonthLength,
  getNewYearGregorian,
  getSolarTerms,
  hasDay30,
  toGregorian,
  toTraditional,
  traditionalDateExists,
} from "@/lib/calendar-engine";

describe("East Asian New Year critical years", () => {
  it("2027: CN/VN on 2027-02-06; KR on 2027-02-07; KR has 12/30 on 2027-02-06", () => {
    expect(getNewYearGregorian(2027, "cn").date).toBe("2027-02-06");
    expect(getNewYearGregorian(2027, "vi").date).toBe("2027-02-06");
    expect(getNewYearGregorian(2027, "kr").date).toBe("2027-02-07");

    expect(traditionalDateExists({ year: 2026, month: 12, day: 30, isLeapMonth: false }, "cn")).toBe(false);
    expect(traditionalDateExists({ year: 2026, month: 12, day: 30, isLeapMonth: false }, "vi")).toBe(false);
    expect(traditionalDateExists({ year: 2026, month: 12, day: 30, isLeapMonth: false }, "kr")).toBe(true);
    expect(toGregorian({ year: 2026, month: 12, day: 30, isLeapMonth: false }, "kr").date).toBe("2027-02-06");

    const cn = toTraditional("2027-02-06", "cn");
    expect(cn.month).toBe(1);
    expect(cn.day).toBe(1);
    const krEve = toTraditional("2027-02-06", "kr");
    expect(krEve.month).toBe(12);
    expect(krEve.day).toBe(30);
  });

  it("2028: CN/VN on 2028-01-26; KR on 2028-01-27; KR has 12/30 on 2028-01-26", () => {
    expect(getNewYearGregorian(2028, "cn").date).toBe("2028-01-26");
    expect(getNewYearGregorian(2028, "vi").date).toBe("2028-01-26");
    expect(getNewYearGregorian(2028, "kr").date).toBe("2028-01-27");
    expect(traditionalDateExists({ year: 2027, month: 12, day: 30, isLeapMonth: false }, "cn")).toBe(false);
    expect(traditionalDateExists({ year: 2027, month: 12, day: 30, isLeapMonth: false }, "kr")).toBe(true);
    expect(toGregorian({ year: 2027, month: 12, day: 30, isLeapMonth: false }, "kr").date).toBe("2028-01-26");
  });

  it("2030: VN Tết on 2030-02-02; CN/KR on 2030-02-03; CN has day 30 on 2030-02-02", () => {
    expect(getNewYearGregorian(2030, "vi").date).toBe("2030-02-02");
    expect(getNewYearGregorian(2030, "cn").date).toBe("2030-02-03");
    expect(getNewYearGregorian(2030, "kr").date).toBe("2030-02-03");
    expect(traditionalDateExists({ year: 2029, month: 12, day: 30, isLeapMonth: false }, "vi")).toBe(false);
    expect(traditionalDateExists({ year: 2029, month: 12, day: 30, isLeapMonth: false }, "cn")).toBe(true);
    expect(toGregorian({ year: 2029, month: 12, day: 30, isLeapMonth: false }, "cn").date).toBe("2030-02-02");
  });
});

describe("Leap months and month length", () => {
  it("2025 Chinese system has leap 6th month", () => {
    expect(getLeapMonth(2025, "cn")).toBe(6);
    const leapStart = toGregorian(
      { year: 2025, month: 6, day: 1, isLeapMonth: true },
      "cn",
    );
    expect(leapStart.date).toBe("2025-07-25");
    const info = toTraditional("2025-08-01", "cn");
    expect(info.isLeapMonth).toBe(true);
    expect(info.month).toBe(6);
  });

  it("hasDay30 / getMonthLength agree", () => {
    const len = getMonthLength(2026, 12, false, "cn");
    expect(len).toBe(29);
    expect(hasDay30(2026, 12, false, "cn")).toBe(false);
    expect(hasDay30(2026, 12, false, "kr")).toBe(true);
  });
});

describe("Zodiac differences", () => {
  it("Vietnam uses Cat instead of Rabbit", () => {
    // 2023 Chinese New Year year of Rabbit / Cat
    const vn = toTraditional("2023-02-01", "vi", "en");
    const cn = toTraditional("2023-02-01", "cn", "en");
    expect(vn.zodiac).toMatch(/Cat/i);
    expect(cn.zodiac).toMatch(/Rabbit/i);
  });

  it("Vietnam Water Buffalo wording for Ox years in English", () => {
    const vn = toTraditional("2021-02-20", "vi", "en");
    expect(vn.zodiac).toMatch(/Water Buffalo|Ox/i);
  });
});

describe("24 solar terms", () => {
  it("returns 24 terms with timezone-local times for CN", () => {
    const terms = getSolarTerms(2026, "cn", "zh-CN");
    expect(terms).toHaveLength(24);
    for (const t of terms) {
      expect(t.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(t.time).toMatch(/^\d{2}:\d{2}/);
      expect(t.timeZone).toBe(8);
    }
  });

  it("KR solar terms use UTC+9", () => {
    const terms = getSolarTerms(2026, "kr", "en");
    expect(terms[0].timeZone).toBe(9);
  });

  it("VN solar terms use UTC+7", () => {
    const terms = getSolarTerms(2026, "vi", "vi");
    expect(terms[0].timeZone).toBe(7);
  });

  it("maps 冬至 2026-12-22 for CN", () => {
    const terms = getSolarTerms(2026, "cn", "zh-CN");
    const dongzhi = terms.find((t) => t.index === 18);
    expect(dongzhi?.date).toBe("2026-12-22");
  });
});
