import { describe, expect, it } from "vitest";
import {
  ALL_DAY_REMINDER_DAY_BEFORE_9AM,
  ALL_DAY_REMINDER_ON_DAY_9AM,
  ALL_DAY_REMINDER_TWO_DAYS_BEFORE_9AM,
  ALL_DAY_REMINDER_WEEK_BEFORE_9AM,
  buildAlarmTrigger,
  coerceReminderForMode,
  defaultReminderMinutes,
  exportReminderMinutes,
  isValidReminderForMode,
  reminderLabelKey,
  reminderOptionsForMode,
} from "@/lib/events/reminders";
import en from "@/i18n/messages/en";
import zhCN from "@/i18n/messages/zh-CN";
import zhTW from "@/i18n/messages/zh-TW";
import ja from "@/i18n/messages/ja";
import ko from "@/i18n/messages/ko";
import vi from "@/i18n/messages/vi";

describe("all-day / timed reminder presets", () => {
  it("defaults all-day to on-day 9:00 AM and timed to 15 minutes before", () => {
    expect(defaultReminderMinutes(true)).toBe(ALL_DAY_REMINDER_ON_DAY_9AM);
    expect(defaultReminderMinutes(false)).toBe(15);
  });

  it("exposes iOS-style all-day options and classic timed options", () => {
    expect(reminderOptionsForMode(true)).toEqual([
      ALL_DAY_REMINDER_ON_DAY_9AM,
      ALL_DAY_REMINDER_DAY_BEFORE_9AM,
      ALL_DAY_REMINDER_TWO_DAYS_BEFORE_9AM,
      ALL_DAY_REMINDER_WEEK_BEFORE_9AM,
    ]);
    expect(reminderOptionsForMode(false)).toEqual([0, 5, 15, 60, 1440]);
  });

  it("coerces when toggling all-day on/off unless the value stays valid", () => {
    expect(coerceReminderForMode(15, true)).toBe(ALL_DAY_REMINDER_ON_DAY_9AM);
    expect(coerceReminderForMode(ALL_DAY_REMINDER_ON_DAY_9AM, true)).toBe(
      ALL_DAY_REMINDER_ON_DAY_9AM,
    );
    expect(coerceReminderForMode(ALL_DAY_REMINDER_DAY_BEFORE_9AM, false)).toBe(
      15,
    );
    expect(coerceReminderForMode(15, false)).toBe(15);
    expect(coerceReminderForMode(null, true)).toBeNull();
    expect(coerceReminderForMode(null, false)).toBeNull();
  });

  it("treats null as a valid none choice in both modes", () => {
    expect(isValidReminderForMode(null, true)).toBe(true);
    expect(isValidReminderForMode(15, true)).toBe(false);
    expect(isValidReminderForMode(ALL_DAY_REMINDER_ON_DAY_9AM, false)).toBe(
      false,
    );
  });

  it("maps label keys for all-day and timed presets", () => {
    expect(reminderLabelKey(ALL_DAY_REMINDER_ON_DAY_9AM, true)).toBe(
      "event.reminder.allDay.onDay9",
    );
    expect(reminderLabelKey(0, false)).toBe("event.reminder.0");
    expect(reminderLabelKey(15, true)).toBeNull();
  });

  it("exportReminderMinutes distinguishes omitted vs explicit none", () => {
    expect(exportReminderMinutes(undefined, true)).toBe(
      ALL_DAY_REMINDER_ON_DAY_9AM,
    );
    expect(exportReminderMinutes(undefined, false)).toBe(15);
    expect(exportReminderMinutes(null, true)).toBeNull();
    expect(exportReminderMinutes(60, false)).toBe(60);
  });
});

describe("VALARM TRIGGER for all-day 09:00 local presets", () => {
  it("emits RFC 5545 durations matching iOS Calendar all-day alarms", () => {
    expect(buildAlarmTrigger(ALL_DAY_REMINDER_ON_DAY_9AM, true)).toBe(
      "TRIGGER:PT9H",
    );
    expect(buildAlarmTrigger(ALL_DAY_REMINDER_DAY_BEFORE_9AM, true)).toBe(
      "TRIGGER:-PT15H",
    );
    expect(buildAlarmTrigger(ALL_DAY_REMINDER_TWO_DAYS_BEFORE_9AM, true)).toBe(
      "TRIGGER:-P1DT15H",
    );
    expect(buildAlarmTrigger(ALL_DAY_REMINDER_WEEK_BEFORE_9AM, true)).toBe(
      "TRIGGER:-P6DT15H",
    );
  });

  it("keeps minute-based triggers for timed events", () => {
    expect(buildAlarmTrigger(0, false)).toBe("TRIGGER:-PT0M");
    expect(buildAlarmTrigger(15, false)).toBe("TRIGGER:-PT15M");
    expect(buildAlarmTrigger(1440, false)).toBe("TRIGGER:-PT1440M");
  });

  it("preserves legacy all-day minute offsets as minute triggers", () => {
    expect(buildAlarmTrigger(15, true)).toBe("TRIGGER:-PT15M");
    expect(buildAlarmTrigger(60, true)).toBe("TRIGGER:-PT60M");
  });
});

describe("all-day reminder copy across 6 locales", () => {
  it("uses the exact zh-CN / zh-TW / en / ja / ko / vi day-of labels", () => {
    expect(zhCN["event.reminder.allDay.onDay9"]).toBe("事件当天（上午九点）");
    expect(zhTW["event.reminder.allDay.onDay9"]).toBe("事件當天（上午九點）");
    expect(en["event.reminder.allDay.onDay9"]).toBe(
      "On day of event (9:00 AM)",
    );
    expect(ja["event.reminder.allDay.onDay9"]).toBe("当日（午前9時）");
    expect(ko["event.reminder.allDay.onDay9"]).toBe("당일 (오전 9시)");
    expect(vi["event.reminder.allDay.onDay9"]).toBe(
      "Ngày diễn ra sự kiện (9:00 sáng)",
    );
  });

  it("keeps timed “at time of event” wording separate from all-day day-of", () => {
    expect(zhCN["event.reminder.0"]).toBe("事件发生时");
    expect(zhCN["event.reminder.0"]).not.toBe(
      zhCN["event.reminder.allDay.onDay9"],
    );
    expect(en["event.reminder.0"]).toBe("At time of event");
  });
});
