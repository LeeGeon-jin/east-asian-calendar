import { describe, expect, it } from "vitest";
import { FestivalEntrySchema, type FestivalEntry } from "@/data/festivals/schema";
import {
  addGregorianDays,
  findFirstStemDayInTraditionalMonth,
  findNextStemBranchDay,
  getDayStemBranchHanzi,
  toTraditional,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";
import {
  gregorianYmdForFestivalEntry,
  gregorianYmdInTraditionalYear,
} from "@/lib/festival-date";
import { OKINAWA_AMAMI_FESTIVALS } from "@/data/festivals";

const YEARS = [2004, 2011, 2024, 2025, 2026, 2027, 2028, 2029, 2030];

const LOCALE_STRINGS = {
  "zh-CN": "x",
  "zh-TW": "x",
  en: "x",
  ja: "x",
  ko: "x",
  vi: "x",
};

function fixture(id: string, flags: object): FestivalEntry {
  return FestivalEntrySchema.parse({
    id,
    system: "all",
    type: "festival",
    traditionalMonth: 0,
    traditionalDay: 0,
    pack: "okinawa-amami",
    color: "#E63946",
    image: "",
    titles: LOCALE_STRINGS,
    hanzi: LOCALE_STRINGS,
    introductions: LOCALE_STRINGS,
    flags,
  });
}

const ARASETSU = fixture("oa-arasetsu", {
  firstHeavenlyStemInTraditionalMonth: {
    stem: "丙",
    month: 8,
    skipIfDayOne: true,
  },
});
const SHIBASASHI = fixture("oa-shibasashi", {
  nthStemBranchAfterFestival: {
    afterFestivalId: "oa-arasetsu",
    stemBranchOrStem: "壬",
  },
});
const DUNGA = fixture("oa-dunga", {
  nthStemBranchAfterFestival: {
    afterFestivalId: "oa-shibasashi",
    stemBranchOrStem: "甲子",
  },
});
const HINUKAN = fixture("oa-hinukan", { monthlyTraditionalDays: [1, 15] });
const FIXTURES = [ARASETSU, SHIBASASHI, DUNGA, HINUKAN];

const SETTINGS = {
  ...DEFAULT_SETTINGS,
  calendarSystem: "jp" as const,
  packOkinawaAmami: true,
  showSolarTerms: false,
};

function resolve(entry: FestivalEntry, year: number): string {
  const ymd = gregorianYmdInTraditionalYear(entry, year, "jp", FIXTURES);
  expect(ymd).not.toBeNull();
  return ymd!;
}

/** Ids matched on a date when the pack holds exactly the inline fixtures. */
function idsOn(ymd: string): string[] {
  const original = OKINAWA_AMAMI_FESTIVALS.splice(
    0,
    OKINAWA_AMAMI_FESTIVALS.length,
    ...FIXTURES,
  );
  try {
    return itemsForGregorianDate(ymd, "jp", "ja", SETTINGS, [])
      .filter((i) => i.pack === "okinawa-amami")
      .map((i) => i.id);
  } finally {
    OKINAWA_AMAMI_FESTIVALS.splice(
      0,
      OKINAWA_AMAMI_FESTIVALS.length,
      ...original,
    );
  }
}

describe("アラセツ: first 丙 day of old month 8, never day 1", () => {
  it.each(YEARS)("%i", (year) => {
    const ymd = resolve(ARASETSU, year);
    const t = toTraditional(ymd, "jp");
    expect(t.month).toBe(8);
    expect(t.isLeapMonth).toBe(false);
    expect(t.day).toBeGreaterThan(1);
    expect(t.day).toBeLessThanOrEqual(11);
    expect(getDayStemBranchHanzi(ymd).startsWith("丙")).toBe(true);
    // No earlier eligible 丙 day in the month.
    for (let back = 1; back <= t.day - 2; back++) {
      expect(
        getDayStemBranchHanzi(addGregorianDays(ymd, -back)).startsWith("丙"),
      ).toBe(false);
    }
  });

  it.each([
    [2004, "2004-09-14", "2004-09-24"],
    [2011, "2011-08-29", "2011-09-08"],
  ])("%i skips the 丙 day on 八月初一", (year, dayOne, expected) => {
    expect(toTraditional(dayOne, "jp")).toMatchObject({ month: 8, day: 1 });
    expect(getDayStemBranchHanzi(dayOne).startsWith("丙")).toBe(true);
    expect(findFirstStemDayInTraditionalMonth(year, 8, "丙", "jp")).toBe(dayOne);
    expect(resolve(ARASETSU, year)).toBe(expected);
    expect(toTraditional(expected, "jp").day).toBe(11);
    expect(idsOn(dayOne)).not.toContain("oa-arasetsu");
    expect(idsOn(expected)).toContain("oa-arasetsu");
  });
});

describe("シバサシ and ドゥンガ", () => {
  it.each(YEARS)("%i counts from アラセツ", (year) => {
    const arasetsu = resolve(ARASETSU, year);
    const shibasashi = resolve(SHIBASASHI, year);
    const dunga = resolve(DUNGA, year);

    // 7th day counting アラセツ as the 1st.
    expect(shibasashi).toBe(addGregorianDays(arasetsu, 6));
    expect(getDayStemBranchHanzi(shibasashi).startsWith("壬")).toBe(true);

    expect(getDayStemBranchHanzi(dunga)).toBe("甲子");
    expect(dunga > shibasashi).toBe(true);
    expect(dunga <= addGregorianDays(shibasashi, 60)).toBe(true);

    expect(idsOn(arasetsu)).toContain("oa-arasetsu");
    expect(idsOn(shibasashi)).toContain("oa-shibasashi");
    expect(idsOn(dunga)).toContain("oa-dunga");
    expect(idsOn(addGregorianDays(shibasashi, 10))).not.toContain(
      "oa-shibasashi",
    );
  });

  it("includes the start day only when not exclusive", () => {
    const shibasashi = resolve(SHIBASASHI, 2026);
    expect(findNextStemBranchDay(shibasashi, "壬", false)).toBe(shibasashi);
    expect(findNextStemBranchDay(shibasashi, "壬")).toBe(
      addGregorianDays(shibasashi, 10),
    );
  });

  it("returns null for a missing or circular anchor", () => {
    expect(
      gregorianYmdInTraditionalYear(SHIBASASHI, 2026, "jp", [SHIBASASHI]),
    ).toBeNull();
    const a = fixture("a", {
      nthStemBranchAfterFestival: { afterFestivalId: "b", stemBranchOrStem: "壬" },
    });
    const b = fixture("b", {
      nthStemBranchAfterFestival: { afterFestivalId: "a", stemBranchOrStem: "壬" },
    });
    expect(gregorianYmdInTraditionalYear(a, 2026, "jp", [a, b])).toBeNull();
  });

  it("resolves search / detail dates in the anchor's traditional year", () => {
    expect(
      gregorianYmdForFestivalEntry(ARASETSU, "2011-03-01", "jp", FIXTURES),
    ).toBe("2011-09-08");
    expect(
      gregorianYmdForFestivalEntry(DUNGA, "2011-03-01", "jp", FIXTURES),
    ).toBe(resolve(DUNGA, 2011));
  });
});

describe("monthlyTraditionalDays [1, 15]", () => {
  it("matches exactly the 1st and 15th of every old month, leap included", () => {
    // 2025 has a leap 6th month.
    let ymd = "2025-01-29";
    let leapHits = 0;
    for (let i = 0; i < 384; i++) {
      const t = toTraditional(ymd, "jp");
      const expected = t.day === 1 || t.day === 15;
      expect(idsOn(ymd).includes("oa-hinukan")).toBe(expected);
      if (expected && t.isLeapMonth) leapHits++;
      ymd = addGregorianDays(ymd, 1);
    }
    expect(leapHits).toBe(2);
  });

  it("resolves to the next occurrence on or after the anchor", () => {
    const next = gregorianYmdForFestivalEntry(HINUKAN, "2026-03-05", "jp")!;
    expect(next >= "2026-03-05").toBe(true);
    expect([1, 15]).toContain(toTraditional(next, "jp").day);
    expect(gregorianYmdForFestivalEntry(HINUKAN, next, "jp")).toBe(next);
  });
});

describe("solar-term and fixed-day rows stay on JP UTC+9", () => {
  it("oa-shiimii tracks 清明 (solarTermIndex 1), e.g. 2027-04-05", () => {
    const shiimii = OKINAWA_AMAMI_FESTIVALS.find((e) => e.id === "oa-shiimii")!;
    expect(shiimii.solarTermIndex).toBe(1);
    expect(gregorianYmdForFestivalEntry(shiimii, "2027-01-01", "jp")).toBe(
      "2027-04-05",
    );
    expect(gregorianYmdForFestivalEntry(shiimii, "2027-01-01", "cn")).toBe(
      "2027-04-05",
    );
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packOkinawaAmami: true,
      showSolarTerms: false,
    };
    expect(
      itemsForGregorianDate("2027-04-05", "cn", "zh-CN", settings, []).some(
        (i) => i.id === "oa-shiimii",
      ),
    ).toBe(true);
  });

  it.each(["cn", "vi"] as const)(
    "oa-sougwachi 2027 is 2027-02-07 under %s (not the base calendar's 正月)",
    (sys) => {
      const sougwachi = OKINAWA_AMAMI_FESTIVALS.find(
        (e) => e.id === "oa-sougwachi",
      )!;
      // Anchor after JP 正月 so the traditional year is 2027.
      expect(gregorianYmdForFestivalEntry(sougwachi, "2027-06-01", sys)).toBe(
        "2027-02-07",
      );
      // Base 中华/越南 New Year for 2027 is a day earlier.
      expect(toTraditional("2027-02-06", sys)).toMatchObject({
        month: 1,
        day: 1,
      });
      expect(toTraditional("2027-02-07", "jp")).toMatchObject({
        month: 1,
        day: 1,
      });
      const settings = {
        ...DEFAULT_SETTINGS,
        calendarSystem: sys,
        packOkinawaAmami: true,
        showSolarTerms: false,
      };
      expect(
        itemsForGregorianDate("2027-02-07", sys, "zh-CN", settings, []).some(
          (i) => i.id === "oa-sougwachi",
        ),
      ).toBe(true);
      expect(
        itemsForGregorianDate("2027-02-06", sys, "zh-CN", settings, []).some(
          (i) => i.id === "oa-sougwachi",
        ),
      ).toBe(false);
    },
  );
});
