import { describe, expect, it } from "vitest";
import type { UserEvent } from "@/lib/db/schema";
import {
  buildReminderTriggers,
  REMINDER_SCHEDULE_MAX,
  localMidnight,
  reminderFireAt,
  reminderNotificationId,
} from "@/lib/native/reminder-triggers";

function baseEvent(overrides: Partial<UserEvent> = {}): UserEvent {
  return {
    id: "ev-1",
    title: "Birthday",
    traditionalYear: 2026,
    traditionalMonth: 1,
    traditionalDay: 1,
    isLeapMonth: false,
    gregorianDate: "2026-02-17",
    allDay: true,
    repeat: "none",
    repeatEnd: "never",
    reminderMinutes: -540,
    missingDay30: "advance29",
    leapMonthRegular: "regularOnly",
    leapMonthEvent: "preferLeap",
    color: "#AF52DE",
    createdAt: 1,
    updatedAt: 1,
    ...overrides,
  };
}

describe("reminderFireAt", () => {
  it("fires all-day default at 09:00 on the event day", () => {
    const at = reminderFireAt("2026-02-17", baseEvent());
    expect(at?.getFullYear()).toBe(2026);
    expect(at?.getMonth()).toBe(1);
    expect(at?.getDate()).toBe(17);
    expect(at?.getHours()).toBe(9);
    expect(at?.getMinutes()).toBe(0);
  });

  it("fires day-before preset at 09:00 the previous day", () => {
    const at = reminderFireAt(
      "2026-02-17",
      baseEvent({ reminderMinutes: 900 }),
    );
    expect(at?.getFullYear()).toBe(2026);
    expect(at?.getMonth()).toBe(1);
    expect(at?.getDate()).toBe(16);
    expect(at?.getHours()).toBe(9);
  });

  it("fires timed reminders before start", () => {
    const at = reminderFireAt(
      "2026-02-17",
      baseEvent({
        allDay: false,
        startTime: "14:30",
        reminderMinutes: 15,
      }),
    );
    expect(at?.getHours()).toBe(14);
    expect(at?.getMinutes()).toBe(15);
  });

  it("returns null when reminder is explicitly none", () => {
    expect(
      reminderFireAt("2026-02-17", baseEvent({ reminderMinutes: null })),
    ).toBeNull();
  });
});

describe("buildReminderTriggers", () => {
  it("skips past fire times and respects end-repeat count", () => {
    const now = localMidnight("2026-02-10");
    now.setHours(12, 0, 0, 0);
    const event = baseEvent({
      id: "ev-year",
      repeat: "yearlyTraditional",
      repeatEnd: "count",
      repeatCount: 2,
      gregorianDate: "2025-01-29",
      traditionalYear: 2025,
      traditionalMonth: 1,
      traditionalDay: 1,
    });
    const triggers = buildReminderTriggers([event], "cn", {
      now,
      horizonDays: 800,
      max: 10,
    });
    expect(triggers.length).toBeGreaterThan(0);
    expect(triggers.every((t) => t.at.getTime() > now.getTime())).toBe(true);
    expect(triggers.length).toBeLessThanOrEqual(2);
  });

  it("covers a yearly event for longer than a leap traditional year", () => {
    // The reminder of 2025-01-29 (正月初一) has just passed; 2025 has a leap month,
    // so the next one is 384 days later.
    const now = new Date(2025, 0, 29, 9, 1);
    const triggers = buildReminderTriggers(
      [
        baseEvent({
          repeat: "yearlyTraditional",
          gregorianDate: "2025-01-29",
          traditionalYear: 2025,
        }),
      ],
      "cn",
      { now },
    );
    expect(triggers.map((t) => t.gregorianDate)).toEqual(["2026-02-17"]);
  });

  it("still covers a bounded repeat that started decades ago", () => {
    const triggers = buildReminderTriggers(
      [
        baseEvent({
          repeat: "yearlyTraditional",
          repeatEnd: "count",
          repeatCount: 60,
          gregorianDate: "1990-01-27",
          traditionalYear: 1990,
        }),
      ],
      "cn",
      { now: new Date(2026, 0, 1) },
    );
    expect(triggers.map((t) => t.gregorianDate)).toContain("2026-02-17");
  });

  it("caps the queue without dropping any event's next reminder", () => {
    const monthly = Array.from({ length: 40 }, (_, i) =>
      baseEvent({
        id: `monthly-${i}`,
        repeat: "monthlyTraditional",
        traditionalDay: (i % 28) + 1,
      }),
    );
    const birthday = baseEvent({
      id: "birthday",
      repeat: "yearlyTraditional",
      traditionalYear: 2025,
      traditionalMonth: 12,
      traditionalDay: 20,
      gregorianDate: "2026-02-07",
    });
    const triggers = buildReminderTriggers([...monthly, birthday], "cn", {
      now: new Date(2026, 1, 8),
    });
    expect(triggers).toHaveLength(REMINDER_SCHEDULE_MAX);
    expect(triggers.some((t) => t.eventId === "birthday")).toBe(true);
    const times = triggers.map((t) => t.at.getTime());
    expect(times).toEqual([...times].sort((a, b) => a - b));
  });

  it("schedules nothing for events without a reminder", () => {
    expect(
      buildReminderTriggers([baseEvent({ reminderMinutes: null })], "cn", {
        now: new Date(2026, 0, 1),
      }),
    ).toEqual([]);
  });

  it("keeps stable notification ids", () => {
    expect(reminderNotificationId("ev-1", "2026-02-17")).toBe(
      reminderNotificationId("ev-1", "2026-02-17"),
    );
    expect(reminderNotificationId("ev-1", "2026-02-17")).not.toBe(
      reminderNotificationId("ev-1", "2026-02-18"),
    );
  });
});
