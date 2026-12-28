import { describe, expect, it } from "vitest";
import { toGregorian, getMonthLength, toTraditional } from "@/lib/calendar-engine";
import {
  clearUserEventOccurrenceCache,
  defaultRepeatUntilDate,
  expandSystemSyncOccurrences,
  expandRepeatingWithEnd,
  limitOccurrencesByRepeatEnd,
  normalizeRepeatEnd,
  userEventOccursOnDate,
  userEventOccursOnDateUncached,
} from "@/lib/events/repeat-end";
import { exportEventForSystemImport, exportToIcs } from "@/lib/ics/export";
import {
  buildSystemImportUrl,
  decodeSystemImportPayload,
  payloadToIcsEventInput,
} from "@/lib/ics/system-import-link";
import { UserEventSchema } from "@/lib/db/schema";

describe("normalizeRepeatEnd / backup compatibility", () => {
  it("treats missing fields as never", () => {
    expect(normalizeRepeatEnd(undefined)).toBe("never");
    expect(normalizeRepeatEnd({})).toBe("never");
    expect(normalizeRepeatEnd({ repeatEnd: null })).toBe("never");
  });

  it("parses old UserEvent JSON without repeatEnd as never", () => {
    const parsed = UserEventSchema.parse({
      id: "old",
      title: "Legacy",
      traditionalYear: 2026,
      traditionalMonth: 1,
      traditionalDay: 15,
      isLeapMonth: false,
      gregorianDate: "2026-03-03",
      allDay: true,
      repeat: "yearlyTraditional",
      createdAt: 1,
      updatedAt: 1,
    });
    expect(parsed.repeatEnd).toBe("never");
  });

  it("round-trips new end fields through UserEventSchema", () => {
    const parsed = UserEventSchema.parse({
      id: "new",
      title: "Bounded",
      traditionalYear: 2026,
      traditionalMonth: 1,
      traditionalDay: 15,
      isLeapMonth: false,
      gregorianDate: "2026-03-03",
      allDay: true,
      repeat: "yearlyTraditional",
      repeatEnd: "count",
      repeatCount: 3,
      createdAt: 1,
      updatedAt: 1,
    });
    expect(parsed.repeatEnd).toBe("count");
    expect(parsed.repeatCount).toBe(3);
  });
});

describe("yearly count limits", () => {
  const traditional = {
    year: 2026,
    month: 1,
    day: 15,
    isLeapMonth: false,
  };
  const startG = toGregorian(traditional, "cn").date;

  it("count=1 keeps only the start occurrence", () => {
    const occ = expandRepeatingWithEnd(
      {
        traditional,
        repeat: "yearlyTraditional",
        gregorianDate: startG,
        repeatEnd: "count",
        repeatCount: 1,
      },
      "cn",
      { years: 10 },
    );
    expect(occ).toHaveLength(1);
    expect(occ[0]?.traditional.year).toBe(2026);
  });

  it("count=3 yields three yearly occurrences including the start", () => {
    const occ = expandRepeatingWithEnd(
      {
        traditional,
        repeat: "yearlyTraditional",
        gregorianDate: startG,
        repeatEnd: "count",
        repeatCount: 3,
      },
      "cn",
      { years: 10 },
    );
    expect(occ).toHaveLength(3);
    expect(occ.map((o) => o.traditional.year)).toEqual([2026, 2027, 2028]);
  });

  it("never keeps the ten-year system-import window", () => {
    const occ = expandSystemSyncOccurrences(
      {
        traditional,
        repeat: "yearlyTraditional",
        gregorianDate: startG,
      },
      "cn",
      10,
    );
    expect(occ.length).toBeGreaterThanOrEqual(10);
    expect(occ[0]?.traditional.year).toBe(2026);
  });
});

describe("monthly count limits", () => {
  const traditional = {
    year: 2026,
    month: 11,
    day: 20,
    isLeapMonth: false,
  };
  const startG = toGregorian(traditional, "cn").date;

  it("count=1 keeps only the first month", () => {
    const occ = expandRepeatingWithEnd(
      {
        traditional,
        repeat: "monthlyTraditional",
        gregorianDate: startG,
        repeatEnd: "count",
        repeatCount: 1,
      },
      "cn",
      { years: 10 },
    );
    expect(occ).toHaveLength(1);
    expect(occ[0]?.traditional).toMatchObject({
      year: 2026,
      month: 11,
      day: 20,
    });
  });

  it("count=4 yields four actual monthly occurrences", () => {
    const occ = expandRepeatingWithEnd(
      {
        traditional,
        repeat: "monthlyTraditional",
        gregorianDate: startG,
        repeatEnd: "count",
        repeatCount: 4,
      },
      "cn",
      { years: 10 },
    );
    expect(occ).toHaveLength(4);
  });
});

describe("inclusive untilDate", () => {
  it("keeps an occurrence falling on the end date", () => {
    const traditional = {
      year: 2026,
      month: 1,
      day: 15,
      isLeapMonth: false,
    };
    const startG = toGregorian(traditional, "cn").date;
    const until = { year: 2028, month: 1, day: 15, isLeapMonth: false };
    const untilG = toGregorian(until, "cn").date;
    const occ = expandRepeatingWithEnd(
      {
        traditional,
        repeat: "yearlyTraditional",
        gregorianDate: startG,
        repeatEnd: "untilDate",
        repeatUntilYear: until.year,
        repeatUntilMonth: until.month,
        repeatUntilDay: until.day,
        repeatUntilIsLeapMonth: false,
      },
      "cn",
      { years: 10 },
    );
    expect(occ.some((o) => o.gregorian === untilG)).toBe(true);
    expect(occ.every((o) => o.gregorian <= untilG)).toBe(true);
    expect(occ.map((o) => o.traditional.year)).toEqual([2026, 2027, 2028]);
  });

  it("default until date is one traditional year later", () => {
    const start = {
      year: 2026,
      month: 11,
      day: 20,
      isLeapMonth: false,
    };
    const until = defaultRepeatUntilDate(start, "cn");
    expect(until).toEqual({
      year: 2027,
      month: 11,
      day: 20,
      isLeapMonth: false,
    });
  });
});

describe("leap-month and day-30 interactions with count", () => {
  it("day-30 skip does not count skipped years toward the limit", () => {
    // Pick a day-30 template; years without day 30 are skipped under "skip"
    const traditional = {
      year: 2023,
      month: 6,
      day: 30,
      isLeapMonth: false,
    };
    const startG = toGregorian(
      { ...traditional, day: 29 }, // may need valid start; resolve via engine
      "cn",
    ).date;
    void startG;

    // Use a known-valid 三十 date: 2023 六月有三十 in cn system?
    // Safer: expand with skip and verify count equals actual produced occs.
    const start = {
      year: 2020,
      month: 4,
      day: 30,
      isLeapMonth: false,
    };
    // Find a gregorian for start if it exists; otherwise advance29 on first year
    let gStart: string;
    try {
      gStart = toGregorian(start, "cn").date;
    } catch {
      gStart = toGregorian({ ...start, day: 29 }, "cn").date;
    }

    const occ = expandRepeatingWithEnd(
      {
        traditional: start,
        repeat: "yearlyTraditional",
        gregorianDate: gStart,
        missingDay30: "skip",
        repeatEnd: "count",
        repeatCount: 3,
      },
      "cn",
      { years: 20 },
    );
    expect(occ).toHaveLength(3);
    // Every kept occurrence is a real produced date (no holes in the list)
    for (const o of occ) {
      expect(o.gregorian).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("leap-month template with preferLeap counts only produced years", () => {
    // Event set on a leap month: non-leap years may still produce a
    // regular-month stand-in under preferLeap; count tracks actual hits.
    const traditional = {
      year: 2020,
      month: 4,
      day: 8,
      isLeapMonth: true,
    };
    const gStart = toGregorian(traditional, "cn").date;
    const occ = expandRepeatingWithEnd(
      {
        traditional,
        repeat: "yearlyTraditional",
        gregorianDate: gStart,
        leapMonthEvent: "preferLeap",
        repeatEnd: "count",
        repeatCount: 3,
      },
      "cn",
      { years: 20 },
    );
    expect(occ).toHaveLength(3);
    expect(occ[0]?.traditional.isLeapMonth).toBe(true);
  });
});

describe("in-app expansion start-date behavior", () => {
  const evBase = {
    id: "e1",
    title: "t",
    traditionalYear: 2026,
    traditionalMonth: 1,
    traditionalDay: 15,
    isLeapMonth: false,
    gregorianDate: toGregorian(
      { year: 2026, month: 1, day: 15, isLeapMonth: false },
      "cn",
    ).date,
    allDay: true as const,
    repeat: "yearlyTraditional" as const,
    missingDay30: "advance29" as const,
    leapMonthRegular: "regularOnly" as const,
    leapMonthEvent: "preferLeap" as const,
    color: "#AF52DE",
    createdAt: 1,
    updatedAt: 1,
  };

  it("never still shows occurrences before the start date", () => {
    const before = toGregorian(
      { year: 2025, month: 1, day: 15, isLeapMonth: false },
      "cn",
    ).date;
    expect(
      userEventOccursOnDate(
        { ...evBase, repeatEnd: "never" },
        before,
        "cn",
        getMonthLength,
        toTraditional,
      ),
    ).toBe(true);
  });

  it("count does not show occurrences before the start date", () => {
    const before = toGregorian(
      { year: 2025, month: 1, day: 15, isLeapMonth: false },
      "cn",
    ).date;
    expect(
      userEventOccursOnDate(
        { ...evBase, repeatEnd: "count", repeatCount: 5 },
        before,
        "cn",
        getMonthLength,
        toTraditional,
      ),
    ).toBe(false);
  });

  it("untilDate does not show occurrences before the start date", () => {
    const before = toGregorian(
      { year: 2025, month: 1, day: 15, isLeapMonth: false },
      "cn",
    ).date;
    expect(
      userEventOccursOnDate(
        {
          ...evBase,
          repeatEnd: "untilDate",
          repeatUntilYear: 2030,
          repeatUntilMonth: 1,
          repeatUntilDay: 15,
          repeatUntilIsLeapMonth: false,
        },
        before,
        "cn",
        getMonthLength,
        toTraditional,
      ),
    ).toBe(false);
  });
});

describe("system-import link round trip with end fields", () => {
  it("encodes count end and regenerates matching ICS", () => {
    const url = buildSystemImportUrl({
      id: "ev-end",
      title: "Ancestor",
      allDay: true,
      traditionalYear: 2026,
      traditionalMonth: 1,
      traditionalDay: 15,
      isLeapMonth: false,
      repeat: "yearlyTraditional",
      repeatEnd: "count",
      repeatCount: 2,
      system: "cn",
    });
    const p = url.slice(url.indexOf("p=") + 2);
    const payload = decodeSystemImportPayload(p);
    expect(payload.repeatEnd).toBe("count");
    expect(payload.repeatCount).toBe(2);
    const { event, system } = payloadToIcsEventInput(payload);
    const ics = exportEventForSystemImport(event, system, { years: 10 });
    const count = (ics.match(/BEGIN:VEVENT/g) ?? []).length;
    expect(count).toBe(2);
  });

  it("omits never end fields from the compact payload", () => {
    const url = buildSystemImportUrl({
      id: "ev-never",
      title: "Open",
      allDay: true,
      traditionalYear: 2026,
      traditionalMonth: 1,
      traditionalDay: 15,
      isLeapMonth: false,
      repeat: "yearlyTraditional",
      repeatEnd: "never",
      system: "cn",
    });
    const p = url.slice(url.indexOf("p=") + 2);
    const payload = decodeSystemImportPayload(p);
    expect(payload.repeatEnd).toBeUndefined();
  });
});

describe("ICS export stops at the end", () => {
  it("yearly count stops before the ten-year window", () => {
    const ics = exportToIcs(
      [
        {
          id: "c3",
          title: "Three",
          allDay: true,
          traditional: { year: 2026, month: 1, day: 15, isLeapMonth: false },
          gregorianDate: toGregorian(
            { year: 2026, month: 1, day: 15, isLeapMonth: false },
            "cn",
          ).date,
          repeat: "yearlyTraditional",
          repeatEnd: "count",
          repeatCount: 3,
        },
      ],
      "cn",
      { years: 10, fromYear: 2026 },
    );
    const count = (ics.match(/BEGIN:VEVENT/g) ?? []).length;
    expect(count).toBe(3);
  });

  it("untilDate stops on the inclusive end year", () => {
    const ics = exportToIcs(
      [
        {
          id: "u",
          title: "Until",
          allDay: true,
          traditional: { year: 2026, month: 1, day: 15, isLeapMonth: false },
          gregorianDate: toGregorian(
            { year: 2026, month: 1, day: 15, isLeapMonth: false },
            "cn",
          ).date,
          repeat: "yearlyTraditional",
          repeatEnd: "untilDate",
          repeatUntilYear: 2027,
          repeatUntilMonth: 1,
          repeatUntilDay: 15,
          repeatUntilIsLeapMonth: false,
        },
      ],
      "cn",
      { years: 10, fromYear: 2026 },
    );
    const count = (ics.match(/BEGIN:VEVENT/g) ?? []).length;
    expect(count).toBe(2);
  });
});

describe("limitOccurrencesByRepeatEnd", () => {
  it("slices by count after sorting", () => {
    const limited = limitOccurrencesByRepeatEnd(
      [
        {
          traditional: { year: 2027, month: 1, day: 1, isLeapMonth: false },
          gregorian: "2027-02-01",
        },
        {
          traditional: { year: 2026, month: 1, day: 1, isLeapMonth: false },
          gregorian: "2026-02-01",
        },
      ],
      { repeatEnd: "count", repeatCount: 1 },
      "cn",
      { boundStartGregorian: "2026-02-01" },
    );
    expect(limited).toHaveLength(1);
    expect(limited[0]?.gregorian).toBe("2026-02-01");
  });
});

describe("userEventOccursOnDate cache matches uncached logic", () => {
  function daysAround(centerYmd: string, before: number, after: number): string[] {
    const [y, m, d] = centerYmd.split("-").map(Number);
    const out: string[] = [];
    for (let i = -before; i <= after; i++) {
      const dt = new Date(Date.UTC(y, m - 1, d + i));
      const yy = dt.getUTCFullYear();
      const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
      const dd = String(dt.getUTCDate()).padStart(2, "0");
      out.push(`${yy}-${mm}-${dd}`);
    }
    return out;
  }

  function assertMatches(
    ev: Parameters<typeof userEventOccursOnDate>[0],
    dates: string[],
  ) {
    clearUserEventOccurrenceCache();
    for (const ymd of dates) {
      const cached = userEventOccursOnDate(
        ev,
        ymd,
        "cn",
        getMonthLength,
        toTraditional,
      );
      const direct = userEventOccursOnDateUncached(
        ev,
        ymd,
        "cn",
        getMonthLength,
        toTraditional,
      );
      expect(cached, ymd).toBe(direct);
    }
    // Second pass hits cache; still identical.
    for (const ymd of dates) {
      expect(
        userEventOccursOnDate(ev, ymd, "cn", getMonthLength, toTraditional),
      ).toBe(
        userEventOccursOnDateUncached(
          ev,
          ymd,
          "cn",
          getMonthLength,
          toTraditional,
        ),
      );
    }
  }

  const yearlyStart = {
    year: 2026,
    month: 1,
    day: 15,
    isLeapMonth: false,
  };
  const yearlyG = toGregorian(yearlyStart, "cn").date;

  const monthlyStart = {
    year: 2026,
    month: 3,
    day: 15,
    isLeapMonth: false,
  };
  const monthlyG = toGregorian(monthlyStart, "cn").date;

  it("never yearly includes dates before the stored start", () => {
    const ev = {
      repeat: "yearlyTraditional" as const,
      gregorianDate: yearlyG,
      traditionalYear: yearlyStart.year,
      traditionalMonth: yearlyStart.month,
      traditionalDay: yearlyStart.day,
      isLeapMonth: false,
      repeatEnd: "never" as const,
      missingDay30: "advance29" as const,
      leapMonthRegular: "regularOnly" as const,
      leapMonthEvent: "preferLeap" as const,
    };
    // 2025 正月十五 is before start but never still shows it.
    const before = toGregorian(
      { year: 2025, month: 1, day: 15, isLeapMonth: false },
      "cn",
    ).date;
    assertMatches(ev, [
      ...daysAround(before, 2, 2),
      ...daysAround(yearlyG, 3, 3),
      ...daysAround(
        toGregorian({ year: 2028, month: 1, day: 15, isLeapMonth: false }, "cn")
          .date,
        2,
        2,
      ),
    ]);
    expect(
      userEventOccursOnDate(ev, before, "cn", getMonthLength, toTraditional),
    ).toBe(true);
  });

  it("never monthly matches day-of-month including before start", () => {
    const ev = {
      repeat: "monthlyTraditional" as const,
      gregorianDate: monthlyG,
      traditionalYear: monthlyStart.year,
      traditionalMonth: monthlyStart.month,
      traditionalDay: monthlyStart.day,
      isLeapMonth: false,
      repeatEnd: "never" as const,
      missingDay30: "advance29" as const,
    };
    assertMatches(ev, [
      ...daysAround("2025-06-01", 0, 40),
      ...daysAround(monthlyG, 5, 40),
    ]);
  });

  it("yearly and monthly count membership matches uncached", () => {
    assertMatches(
      {
        repeat: "yearlyTraditional",
        gregorianDate: yearlyG,
        traditionalYear: yearlyStart.year,
        traditionalMonth: yearlyStart.month,
        traditionalDay: yearlyStart.day,
        isLeapMonth: false,
        repeatEnd: "count",
        repeatCount: 3,
      },
      [
        ...daysAround(yearlyG, 2, 2),
        ...daysAround(
          toGregorian(
            { year: 2027, month: 1, day: 15, isLeapMonth: false },
            "cn",
          ).date,
          2,
          2,
        ),
        ...daysAround(
          toGregorian(
            { year: 2028, month: 1, day: 15, isLeapMonth: false },
            "cn",
          ).date,
          2,
          2,
        ),
        ...daysAround(
          toGregorian(
            { year: 2029, month: 1, day: 15, isLeapMonth: false },
            "cn",
          ).date,
          2,
          2,
        ),
        "2025-02-01",
      ],
    );

    assertMatches(
      {
        repeat: "monthlyTraditional",
        gregorianDate: monthlyG,
        traditionalYear: monthlyStart.year,
        traditionalMonth: monthlyStart.month,
        traditionalDay: monthlyStart.day,
        isLeapMonth: false,
        repeatEnd: "count",
        repeatCount: 4,
        missingDay30: "advance29",
      },
      daysAround(monthlyG, 5, 120),
    );
  });

  it("untilDate yearly/monthly matches uncached inclusive end", () => {
    assertMatches(
      {
        repeat: "yearlyTraditional",
        gregorianDate: yearlyG,
        traditionalYear: yearlyStart.year,
        traditionalMonth: yearlyStart.month,
        traditionalDay: yearlyStart.day,
        isLeapMonth: false,
        repeatEnd: "untilDate",
        repeatUntilYear: 2028,
        repeatUntilMonth: 1,
        repeatUntilDay: 15,
        repeatUntilIsLeapMonth: false,
      },
      [
        ...daysAround(yearlyG, 2, 2),
        ...daysAround(
          toGregorian(
            { year: 2028, month: 1, day: 15, isLeapMonth: false },
            "cn",
          ).date,
          2,
          2,
        ),
        ...daysAround(
          toGregorian(
            { year: 2029, month: 1, day: 15, isLeapMonth: false },
            "cn",
          ).date,
          2,
          2,
        ),
      ],
    );

    assertMatches(
      {
        repeat: "monthlyTraditional",
        gregorianDate: monthlyG,
        traditionalYear: monthlyStart.year,
        traditionalMonth: monthlyStart.month,
        traditionalDay: monthlyStart.day,
        isLeapMonth: false,
        repeatEnd: "untilDate",
        repeatUntilYear: 2026,
        repeatUntilMonth: 6,
        repeatUntilDay: 15,
        repeatUntilIsLeapMonth: false,
        missingDay30: "advance29",
      },
      daysAround(monthlyG, 5, 150),
    );
  });

  it(
    "day-30 skip count matches uncached",
    () => {
      const start = {
        year: 2027,
        month: 7,
        day: 30,
        isLeapMonth: false,
      };
      let gStart: string;
      try {
        gStart = toGregorian(start, "cn").date;
      } catch {
        gStart = toGregorian({ ...start, day: 29 }, "cn").date;
      }
      // Sparse samples: uncached occurrenceIndexThrough is intentionally slow.
      assertMatches(
        {
          repeat: "yearlyTraditional",
          gregorianDate: gStart,
          traditionalYear: start.year,
          traditionalMonth: start.month,
          traditionalDay: start.day,
          isLeapMonth: false,
          repeatEnd: "count",
          repeatCount: 3,
          missingDay30: "skip",
          leapMonthRegular: "regularOnly",
          leapMonthEvent: "preferLeap",
        },
        [
          ...daysAround(gStart, 1, 1),
          "2028-08-18",
          "2028-08-19",
          "2029-08-07",
          "2029-08-08",
          "2030-08-28",
          "2030-08-29",
          "2031-08-20",
        ],
      );
    },
    20_000,
  );
});
