import { describe, expect, it } from "vitest";
import { exportToIcs } from "@/lib/ics/export";
import {
  ALL_DAY_REMINDER_DAY_BEFORE_9AM,
  ALL_DAY_REMINDER_ON_DAY_9AM,
  ALL_DAY_REMINDER_TWO_DAYS_BEFORE_9AM,
  ALL_DAY_REMINDER_WEEK_BEFORE_9AM,
} from "@/lib/events/reminders";

describe("ICS export", () => {
  it("includes VCALENDAR, VEVENT and VALARM for yearly traditional repeat", () => {
    const ics = exportToIcs(
      [
        {
          id: "bday-1",
          title: "Grandma Birthday",
          allDay: true,
          traditional: { year: 2026, month: 1, day: 15, isLeapMonth: false },
          repeat: "yearlyTraditional",
          reminderMinutes: ALL_DAY_REMINDER_DAY_BEFORE_9AM,
          notes: "Family gathering",
        },
      ],
      "cn",
      { years: 10, fromYear: 2026 },
    );

    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("BEGIN:VALARM");
    expect(ics).toContain("TRIGGER:-PT15H");
    expect(ics).toContain("SUMMARY:Grandma Birthday");
    expect(ics).toContain("END:VCALENDAR");
    // 10 years of yearly occurrences
    const count = (ics.match(/BEGIN:VEVENT/g) ?? []).length;
    expect(count).toBeGreaterThanOrEqual(10);
  });

  it("exports one-off all-day event with DATE value and on-day 9:00 VALARM", () => {
    const ics = exportToIcs(
      [
        {
          id: "once",
          title: "Meetup",
          allDay: true,
          traditional: { year: 2026, month: 12, day: 18, isLeapMonth: false },
          repeat: "none",
          gregorianDate: "2026-12-26",
          reminderMinutes: ALL_DAY_REMINDER_ON_DAY_9AM,
        },
      ],
      "cn",
    );
    expect(ics).toContain("DTSTART;VALUE=DATE:20261226");
    expect(ics).toContain("BEGIN:VALARM");
    expect(ics).toContain("TRIGGER:PT9H");
  });

  it("defaults omitted all-day reminder to on-day 9:00 AM (PT9H)", () => {
    const ics = exportToIcs(
      [
        {
          id: "default-all-day",
          title: "Default all-day",
          allDay: true,
          traditional: { year: 2026, month: 1, day: 1, isLeapMonth: false },
          repeat: "none",
          gregorianDate: "2026-02-17",
        },
      ],
      "cn",
    );
    expect(ics).toContain("TRIGGER:PT9H");
  });

  it("emits iOS-style all-day VALARM triggers for 2 days / 1 week before", () => {
    const twoDays = exportToIcs(
      [
        {
          id: "two",
          title: "Two days",
          allDay: true,
          traditional: { year: 2026, month: 1, day: 1, isLeapMonth: false },
          repeat: "none",
          gregorianDate: "2026-03-01",
          reminderMinutes: ALL_DAY_REMINDER_TWO_DAYS_BEFORE_9AM,
        },
      ],
      "cn",
    );
    expect(twoDays).toContain("TRIGGER:-P1DT15H");

    const week = exportToIcs(
      [
        {
          id: "week",
          title: "Week before",
          allDay: true,
          traditional: { year: 2026, month: 1, day: 1, isLeapMonth: false },
          repeat: "none",
          gregorianDate: "2026-03-08",
          reminderMinutes: ALL_DAY_REMINDER_WEEK_BEFORE_9AM,
        },
      ],
      "cn",
    );
    expect(week).toContain("TRIGGER:-P6DT15H");
  });

  it("keeps timed-event VALARM as minutes before start", () => {
    const ics = exportToIcs(
      [
        {
          id: "timed",
          title: "Meeting",
          allDay: false,
          startTime: "14:00",
          endTime: "15:00",
          traditional: { year: 2026, month: 1, day: 1, isLeapMonth: false },
          repeat: "none",
          gregorianDate: "2026-04-01",
          reminderMinutes: 15,
        },
      ],
      "cn",
    );
    expect(ics).toContain("DTSTART:20260401T140000");
    expect(ics).toContain("TRIGGER:-PT15M");
  });

  it("omits VALARM when reminderMinutes is explicitly null", () => {
    const ics = exportToIcs(
      [
        {
          id: "silent",
          title: "No alarm",
          allDay: true,
          traditional: { year: 2026, month: 1, day: 1, isLeapMonth: false },
          repeat: "none",
          gregorianDate: "2026-05-01",
          reminderMinutes: null,
        },
      ],
      "cn",
    );
    expect(ics).not.toContain("BEGIN:VALARM");
  });
});
