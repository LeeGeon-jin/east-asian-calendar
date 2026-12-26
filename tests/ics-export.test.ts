import { describe, expect, it } from "vitest";
import { exportToIcs } from "@/lib/ics/export";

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
          reminderMinutes: 60,
          notes: "Family gathering",
        },
      ],
      "cn",
      { years: 10, fromYear: 2026 },
    );

    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("BEGIN:VALARM");
    expect(ics).toContain("TRIGGER:-PT60M");
    expect(ics).toContain("SUMMARY:Grandma Birthday");
    expect(ics).toContain("END:VCALENDAR");
    // 10 years of yearly occurrences
    const count = (ics.match(/BEGIN:VEVENT/g) ?? []).length;
    expect(count).toBeGreaterThanOrEqual(10);
  });

  it("exports one-off all-day event with DATE value", () => {
    const ics = exportToIcs(
      [
        {
          id: "once",
          title: "Meetup",
          allDay: true,
          traditional: { year: 2026, month: 12, day: 18, isLeapMonth: false },
          repeat: "none",
          gregorianDate: "2026-12-26",
          reminderMinutes: 15,
        },
      ],
      "cn",
    );
    expect(ics).toContain("DTSTART;VALUE=DATE:20261226");
    expect(ics).toContain("BEGIN:VALARM");
  });
});
