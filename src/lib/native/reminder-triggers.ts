import {
  getMonthLength,
  toTraditional,
  type CalendarSystem,
  type TraditionalDateInfo,
} from "@/lib/calendar-engine";
import type { UserEvent } from "@/lib/db/schema";
import { userEventOccursOnDate } from "@/lib/events/repeat-end";
import { exportReminderMinutes } from "@/lib/events/reminders";

/**
 * How far ahead to schedule (days). Longer than a leap traditional year (up to
 * 385 days), so a yearly event is always covered even if the app stays closed.
 */
export const REMINDER_SCHEDULE_HORIZON_DAYS = 400;

/** Android refuses more than 500 pending alarms per app; leaves room for the widget. */
export const REMINDER_SCHEDULE_MAX = 400;

/** Longest reminder lead time offered (one week before), rounded up. */
const MAX_LEAD_DAYS = 8;

export interface ReminderTrigger {
  /** Stable notification id (positive 32-bit). */
  id: number;
  eventId: string;
  title: string;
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
    const { y, m, d } = parseYmdLocal(occurrenceYmd);
    // Wall-clock arithmetic keeps 09:00 at 09:00 on daylight-saving days.
    return new Date(y, m - 1, d, 0, -minutes);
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

/**
 * Keep at most `max` triggers: first the next one of every event, so a yearly
 * birthday is not crowded out by monthly events, then the soonest of the rest.
 */
function capTriggers(sorted: ReminderTrigger[], max: number): ReminderTrigger[] {
  if (sorted.length <= max) return sorted;
  const seen = new Set<string>();
  const next: ReminderTrigger[] = [];
  const later: ReminderTrigger[] = [];
  for (const trigger of sorted) {
    (seen.has(trigger.eventId) ? later : next).push(trigger);
    seen.add(trigger.eventId);
  }
  return [...next, ...later]
    .slice(0, max)
    .sort((a, b) => a.at.getTime() - b.at.getTime());
}

/**
 * Upcoming reminders of all events, soonest first. Respects repeat rules and
 * 结束重复, and skips reminders that are already past.
 */
export function buildReminderTriggers(
  events: UserEvent[],
  system: CalendarSystem,
  options?: { now?: Date; horizonDays?: number; max?: number },
): ReminderTrigger[] {
  const now = options?.now ?? new Date();
  const horizon = options?.horizonDays ?? REMINDER_SCHEDULE_HORIZON_DAYS;
  const max = options?.max ?? REMINDER_SCHEDULE_MAX;
  const withReminder = events.filter(
    (e) => exportReminderMinutes(e.reminderMinutes, e.allDay) != null,
  );
  const today = todayYmdLocal(now);
  const out: ReminderTrigger[] = [];

  // Walk the days with the rule the calendar views use, converting each day once.
  for (let i = -1; i <= horizon + MAX_LEAD_DAYS && withReminder.length > 0; i++) {
    const ymd = addDaysYmd(today, i);
    let traditional: TraditionalDateInfo | undefined;
    const toTraditionalOnce = () => (traditional ??= toTraditional(ymd, system));
    for (const event of withReminder) {
      if (
        !userEventOccursOnDate(event, ymd, system, getMonthLength, toTraditionalOnce)
      ) {
        continue;
      }
      const at = reminderFireAt(ymd, event);
      if (!at || at.getTime() <= now.getTime()) continue;
      out.push({
        id: reminderNotificationId(event.id, ymd),
        eventId: event.id,
        title: event.title,
        at,
        gregorianDate: ymd,
      });
    }
  }

  out.sort((a, b) => a.at.getTime() - b.at.getTime());
  return capTriggers(out, max);
}
