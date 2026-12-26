import type { MessageKey } from "@/i18n/messages/en";

/**
 * Reminder offsets stored in `UserEvent.reminderMinutes`.
 *
 * Timed events: minutes before start (0 / 5 / 15 / 60 / 1440), or null for none.
 *
 * All-day events: minutes relative to local midnight of the event's Gregorian date
 * (VALUE=DATE DTSTART). Negative means after midnight — matching iOS Calendar’s
 * 09:00 local presets (e.g. −540 → 09:00 on the day → ICS `TRIGGER:PT9H`).
 */

/** 09:00 on the event day (default for all-day). */
export const ALL_DAY_REMINDER_ON_DAY_9AM = -540;
/** 09:00 the day before. */
export const ALL_DAY_REMINDER_DAY_BEFORE_9AM = 900;
/** 09:00 two days before. */
export const ALL_DAY_REMINDER_TWO_DAYS_BEFORE_9AM = 2340;
/** 09:00 one week before. */
export const ALL_DAY_REMINDER_WEEK_BEFORE_9AM = 9540;

export const DEFAULT_TIMED_REMINDER_MINUTES = 15;
export const DEFAULT_ALL_DAY_REMINDER_MINUTES = ALL_DAY_REMINDER_ON_DAY_9AM;

export const TIMED_REMINDER_OPTIONS: readonly number[] = [0, 5, 15, 60, 1440];

export const ALL_DAY_REMINDER_OPTIONS: readonly number[] = [
  ALL_DAY_REMINDER_ON_DAY_9AM,
  ALL_DAY_REMINDER_DAY_BEFORE_9AM,
  ALL_DAY_REMINDER_TWO_DAYS_BEFORE_9AM,
  ALL_DAY_REMINDER_WEEK_BEFORE_9AM,
];

const ALL_DAY_LABEL_KEYS: Record<number, MessageKey> = {
  [ALL_DAY_REMINDER_ON_DAY_9AM]: "event.reminder.allDay.onDay9",
  [ALL_DAY_REMINDER_DAY_BEFORE_9AM]: "event.reminder.allDay.dayBefore9",
  [ALL_DAY_REMINDER_TWO_DAYS_BEFORE_9AM]: "event.reminder.allDay.twoDaysBefore9",
  [ALL_DAY_REMINDER_WEEK_BEFORE_9AM]: "event.reminder.allDay.weekBefore9",
};

const TIMED_LABEL_KEYS: Record<number, MessageKey> = {
  0: "event.reminder.0",
  5: "event.reminder.5",
  15: "event.reminder.15",
  60: "event.reminder.60",
  1440: "event.reminder.1440",
};

export function defaultReminderMinutes(allDay: boolean): number {
  return allDay ? DEFAULT_ALL_DAY_REMINDER_MINUTES : DEFAULT_TIMED_REMINDER_MINUTES;
}

export function reminderOptionsForMode(allDay: boolean): readonly number[] {
  return allDay ? ALL_DAY_REMINDER_OPTIONS : TIMED_REMINDER_OPTIONS;
}

export function isValidReminderForMode(
  minutes: number | null | undefined,
  allDay: boolean,
): boolean {
  if (minutes == null) return true; // none
  return reminderOptionsForMode(allDay).includes(minutes);
}

/**
 * When switching all-day ↔ timed (or opening a form), keep the value if it is
 * still a valid choice for the new mode; otherwise fall back to that mode’s default.
 */
export function coerceReminderForMode(
  minutes: number | null | undefined,
  allDay: boolean,
): number | null {
  if (minutes == null) return null;
  if (isValidReminderForMode(minutes, allDay)) return minutes;
  return defaultReminderMinutes(allDay);
}

export function reminderLabelKey(
  minutes: number,
  allDay: boolean,
): MessageKey | null {
  if (allDay) return ALL_DAY_LABEL_KEYS[minutes] ?? null;
  return TIMED_LABEL_KEYS[minutes] ?? null;
}

/**
 * RFC 5545 TRIGGER for VALARM relative to DTSTART.
 * All-day VALUE=DATE starts at local midnight; iOS Calendar uses PT9H / −PT15H / …
 */
export function buildAlarmTrigger(
  minutes: number,
  allDay: boolean,
): string {
  if (allDay) {
    switch (minutes) {
      case ALL_DAY_REMINDER_ON_DAY_9AM:
        return "TRIGGER:PT9H";
      case ALL_DAY_REMINDER_DAY_BEFORE_9AM:
        return "TRIGGER:-PT15H";
      case ALL_DAY_REMINDER_TWO_DAYS_BEFORE_9AM:
        return "TRIGGER:-P1DT15H";
      case ALL_DAY_REMINDER_WEEK_BEFORE_9AM:
        return "TRIGGER:-P6DT15H";
      default:
        break;
    }
  }
  // Timed events, or legacy all-day offsets stored as minutes-before-midnight.
  if (minutes < 0) {
    return `TRIGGER:PT${Math.abs(minutes)}M`;
  }
  return `TRIGGER:-PT${minutes}M`;
}

/** Export default when `reminderMinutes` was omitted (not explicitly none). */
export function exportReminderMinutes(
  reminderMinutes: number | null | undefined,
  allDay: boolean,
): number | null {
  if (reminderMinutes === null) return null;
  if (reminderMinutes === undefined) return defaultReminderMinutes(allDay);
  return reminderMinutes;
}
