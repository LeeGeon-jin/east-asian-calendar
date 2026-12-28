import type { CalendarSystem } from "@/lib/calendar-engine";
import type { UserEvent } from "@/lib/db/schema";
import {
  expandRepeatingWithEnd,
  expandSystemSyncOccurrences,
} from "@/lib/events/repeat-end";
import { exportReminderMinutes } from "@/lib/events/reminders";
import type { ResolvedOccurrence } from "@/lib/events/repeat-rules";

/** How far ahead to schedule local notification alarms (days). */
export const REMINDER_SCHEDULE_HORIZON_DAYS = 90;

/** Soft cap so AlarmManager stays within practical Android limits. */
export const REMINDER_SCHEDULE_MAX = 64;

export interface ReminderTrigger {
  /** Stable notification id (positive 32-bit). */
  id: number;
  eventId: string;
  title: string;
  body: string;
  /** Instant the notification should fire (local device clock). */
  at: Date;
  gregorianDate: string;
}

function parseYmdLocal(ymd: string): { y: number; m: number; d: number } {
  const [y, m, d] = ymd.split("-").map(Number);
  return { y, m, d };
}

/** Local midnight for a Gregorian YYYY-MM-DD on the device. */
export function localMidnight(ymd: string): Date {
  const { y, m, d } = parseYmdLocal(ymd);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

/**
 * Fire time for one occurrence.
 * All-day: `eventMidnight - reminderMinutes` minutes (negative offsets → after midnight).
 * Timed: start wall-clock minus reminder minutes.
 */
export function reminderFireAt(
  occurrenceYmd: string,
  event: Pick<UserEvent, "allDay" | "startTime" | "reminderMinutes">,
): Date | null {
  const minutes = exportReminderMinutes(event.reminderMinutes, event.allDay);
  if (minutes == null) return null;

  if (event.allDay) {
    const midnight = localMidnight(occurrenceYmd);
    return new Date(midnight.getTime() - minutes * 60_000);
  }

  const start = event.startTime ?? "09:00";
  const [hh, mm] = start.split(":").map(Number);
  const { y, m, d } = parseYmdLocal(occurrenceYmd);
  const startAt = new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0);
  return new Date(startAt.getTime() - minutes * 60_000);
}

/** Deterministic positive int32 from event id + occurrence date. */
export function reminderNotificationId(eventId: string, ymd: string): number {
  const key = `${eventId}:${ymd}`;
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  // Keep in a safe positive range away from 0; Capacitor uses int ids.
  return (hash >>> 0) % 2_000_000_000 || 1;
}

function addDaysYmd(ymd: string, days: number): string {
  const { y, m, d } = parseYmdLocal(ymd);
  const dt = new Date(y, m - 1, d + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function todayYmdLocal(now = new Date()): string {
  const yy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function expandEventOccurrences(
  event: UserEvent,
  system: CalendarSystem,
  fromYmd: string,
  toYmd: string,
): ResolvedOccurrence[] {
  const traditional = {
    year: event.traditionalYear,
    month: event.traditionalMonth,
    day: event.traditionalDay,
    isLeapMonth: event.isLeapMonth,
  };
  const fromYear = Number(fromYmd.slice(0, 4)) - 1;
  const toYear = Number(toYmd.slice(0, 4)) + 1;

  if (event.repeat === "none") {
    return expandSystemSyncOccurrences(
      {
        traditional,
        repeat: "none",
        gregorianDate: event.gregorianDate,
        missingDay30: event.missingDay30,
        leapMonthRegular: event.leapMonthRegular,
        leapMonthEvent: event.leapMonthEvent,
        repeatEnd: event.repeatEnd,
        repeatCount: event.repeatCount,
        repeatUntilYear: event.repeatUntilYear,
        repeatUntilMonth: event.repeatUntilMonth,
        repeatUntilDay: event.repeatUntilDay,
        repeatUntilIsLeapMonth: event.repeatUntilIsLeapMonth,
      },
      system,
      1,
    ).filter((o) => o.gregorian >= fromYmd && o.gregorian <= toYmd);
  }

  return expandRepeatingWithEnd(
    {
      traditional,
      repeat: event.repeat,
      gregorianDate: event.gregorianDate,
      missingDay30: event.missingDay30,
      leapMonthRegular: event.leapMonthRegular,
      leapMonthEvent: event.leapMonthEvent,
      repeatEnd: event.repeatEnd,
      repeatCount: event.repeatCount,
      repeatUntilYear: event.repeatUntilYear,
      repeatUntilMonth: event.repeatUntilMonth,
      repeatUntilDay: event.repeatUntilDay,
      repeatUntilIsLeapMonth: event.repeatUntilIsLeapMonth,
    },
    system,
    { fromGregorianYear: fromYear, toGregorianYear: toYear, years: 12 },
  ).filter((o) => o.gregorian >= fromYmd && o.gregorian <= toYmd);
}

/**
 * Build upcoming local-notification triggers for user events.
 * Respects repeat rules and 结束重复; skips past fire times; caps the queue.
 */
export function buildReminderTriggers(
  events: UserEvent[],
  system: CalendarSystem,
  options?: {
    now?: Date;
    horizonDays?: number;
    max?: number;
    /** Localized body under the title (app language). */
    bodyForEvent?: (event: UserEvent, ymd: string) => string;
  },
): ReminderTrigger[] {
  const now = options?.now ?? new Date();
  const horizon = options?.horizonDays ?? REMINDER_SCHEDULE_HORIZON_DAYS;
  const max = options?.max ?? REMINDER_SCHEDULE_MAX;
  const fromYmd = todayYmdLocal(now);
  // Include a week before "today" so day-before / week-before presets still fire.
  const expandFrom = addDaysYmd(fromYmd, -8);
  const toYmd = addDaysYmd(fromYmd, horizon);
  const out: ReminderTrigger[] = [];

  for (const event of events) {
    if (exportReminderMinutes(event.reminderMinutes, event.allDay) == null) {
      continue;
    }
    const occurrences = expandEventOccurrences(
      event,
      system,
      expandFrom,
      toYmd,
    );
    for (const occ of occurrences) {
      const at = reminderFireAt(occ.gregorian, event);
      if (!at || at.getTime() <= now.getTime()) continue;
      out.push({
        id: reminderNotificationId(event.id, occ.gregorian),
        eventId: event.id,
        title: event.title,
        body: options?.bodyForEvent?.(event, occ.gregorian) ?? "",
        at,
        gregorianDate: occ.gregorian,
      });
    }
  }

  out.sort((a, b) => a.at.getTime() - b.at.getTime());
  return out.slice(0, max);
}
