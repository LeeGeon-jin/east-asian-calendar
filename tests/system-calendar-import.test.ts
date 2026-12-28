import { describe, expect, it } from "vitest";
import {
  expandSystemSyncOccurrences,
} from "@/lib/events/repeat-rules";
import { exportEventForSystemImport } from "@/lib/ics/export";
import {
  ALL_DAY_REMINDER_ON_DAY_9AM,
} from "@/lib/events/reminders";
import { toGregorian } from "@/lib/calendar-engine";

describe("system calendar sync occurrences", () => {
  it("exports a single Gregorian date for non-repeating events", () => {
    const traditional = {
      year: 2026,
      month: 11,
      day: 20,
      isLeapMonth: false,
    };
    const gregorian = toGregorian(traditional, "cn").date;
    const occ = expandSystemSyncOccurrences(
      {
        traditional,
        repeat: "none",
        gregorianDate: gregorian,
      },
      "cn",
    );
    expect(occ).toHaveLength(1);
    expect(occ[0]?.gregorian).toBe(gregorian);
  });

  it("yearly traditional: 10 occurrences including the chosen start year", () => {
    const traditional = {
      year: 2026,
      month: 1,
      day: 15,
      isLeapMonth: false,
    };
    const occ = expandSystemSyncOccurrences(
      {
        traditional,
        repeat: "yearlyTraditional",
      },
      "cn",
      10,
    );
    expect(occ.length).toBeGreaterThanOrEqual(10);
    // First occurrence is in traditional year 2026 (not drifted to "today")
    expect(occ[0]?.traditional.year).toBe(2026);
    expect(occ[0]?.traditional.month).toBe(1);
    expect(occ[0]?.traditional.day).toBe(15);
    // Covers through traditional year 2035
    const years = new Set(occ.map((o) => o.traditional.year));
    expect(years.has(2026)).toBe(true);
    expect(years.has(2035)).toBe(true);
    expect(years.has(2036)).toBe(false);
  });

  it("yearly starts from the chosen event year even when it is not the current year", () => {
    const traditional = {
      year: 2020,
      month: 5,
      day: 5,
      isLeapMonth: false,
    };
    const occ = expandSystemSyncOccurrences(
      {
        traditional,
        repeat: "yearlyTraditional",
      },
      "cn",
      10,
    );
    expect(occ[0]?.traditional.year).toBe(2020);
    const years = [...new Set(occ.map((o) => o.traditional.year))].sort(
      (a, b) => a - b,
    );
    expect(years[0]).toBe(2020);
    expect(years[years.length - 1]).toBe(2029);
  });

  it("monthly traditional: all month slots within 10 years from the chosen date", () => {
    const traditional = {
      year: 2026,
      month: 11,
      day: 20,
      isLeapMonth: false,
    };
    const occ = expandSystemSyncOccurrences(
      {
        traditional,
        repeat: "monthlyTraditional",
      },
      "cn",
      10,
    );
    // ~12 months/year × 10 years, plus leap months
    expect(occ.length).toBeGreaterThanOrEqual(120);
    expect(occ.length).toBeLessThanOrEqual(140);
    expect(occ[0]?.traditional.year).toBe(2026);
    expect(occ[0]?.traditional.month).toBe(11);
    expect(occ[0]?.traditional.day).toBe(20);
    // Window is [start, start+10y): last slot is before 2036冬月
    const last = occ[occ.length - 1]!;
    expect(
      last.traditional.year < 2036 ||
        (last.traditional.year === 2036 && last.traditional.month < 11),
    ).toBe(true);
    expect(occ.some((o) => o.traditional.year === 2035)).toBe(true);
  });

  it("monthly starts from a past chosen date, not the current year", () => {
    const traditional = {
      year: 2018,
      month: 3,
      day: 8,
      isLeapMonth: false,
    };
    const occ = expandSystemSyncOccurrences(
      {
        traditional,
        repeat: "monthlyTraditional",
      },
      "cn",
      10,
    );
    expect(occ[0]?.traditional.year).toBe(2018);
    expect(occ[0]?.traditional.month).toBe(3);
    expect(occ.every((o) => o.traditional.year < 2028 || (o.traditional.year === 2028 && o.traditional.month < 3))).toBe(
      true,
    );
  });

  it("includes VALARM reminders on each imported occurrence", () => {
    const ics = exportEventForSystemImport(
      {
        id: "sync-1",
        title: "Ancestor day",
        allDay: true,
        traditional: { year: 2026, month: 1, day: 15, isLeapMonth: false },
        repeat: "yearlyTraditional",
        reminderMinutes: ALL_DAY_REMINDER_ON_DAY_9AM,
      },
      "cn",
      { years: 10 },
    );
    const events = (ics.match(/BEGIN:VEVENT/g) ?? []).length;
    const alarms = (ics.match(/BEGIN:VALARM/g) ?? []).length;
    expect(events).toBeGreaterThanOrEqual(10);
    expect(alarms).toBe(events);
    expect(ics).toContain("TRIGGER:PT9H");
  });

  it("preserves all-day DATE values vs timed DTSTART", () => {
    const allDay = exportEventForSystemImport(
      {
        id: "all-day",
        title: "All day",
        allDay: true,
        traditional: { year: 2026, month: 11, day: 20, isLeapMonth: false },
        repeat: "none",
        gregorianDate: "2026-12-28",
        reminderMinutes: ALL_DAY_REMINDER_ON_DAY_9AM,
      },
      "cn",
    );
    expect(allDay).toContain("DTSTART;VALUE=DATE:20261228");
    expect(allDay).toContain("TRIGGER:PT9H");

    const timed = exportEventForSystemImport(
      {
        id: "timed",
        title: "Timed",
        allDay: false,
        startTime: "14:00",
        endTime: "15:00",
        traditional: { year: 2026, month: 11, day: 20, isLeapMonth: false },
        repeat: "none",
        gregorianDate: "2026-12-28",
        reminderMinutes: 15,
      },
      "cn",
    );
    expect(timed).toContain("DTSTART:20261228T140000");
    expect(timed).toContain("TRIGGER:-PT15M");
  });

  it("single-event ICS contains exactly one VEVENT", () => {
    const ics = exportEventForSystemImport(
      {
        id: "once",
        title: "Once",
        allDay: true,
        traditional: { year: 2026, month: 11, day: 20, isLeapMonth: false },
        repeat: "none",
        gregorianDate: "2026-12-28",
      },
      "cn",
    );
    expect((ics.match(/BEGIN:VEVENT/g) ?? []).length).toBe(1);
  });
});
