import type { CalendarSystem } from "@/lib/calendar-engine";
import { APP_NAMES, t, type Locale } from "@/i18n";
import { exportReminderMinutes } from "@/lib/events/reminders";
import { expandSystemSyncOccurrences } from "@/lib/events/repeat-end";
import type { IcsEventInput } from "@/lib/ics/export";
import { EastAsianCalendar, type DeviceCalendarEvent } from "./plugin";

/** Same window as the web's one-shot system-calendar import. */
const SYNC_YEARS = 10;

/** Same occurrences, times and reminder as `exportEventForSystemImport`. */
export function buildDeviceCalendarEvent(
  event: IcsEventInput,
  system: CalendarSystem,
): DeviceCalendarEvent {
  return {
    title: event.title,
    notes: event.notes || undefined,
    allDay: event.allDay,
    startTime: event.startTime ?? "09:00",
    endTime: event.endTime ?? "10:00",
    reminderMinutes: exportReminderMinutes(event.reminderMinutes, event.allDay),
    dates: expandSystemSyncOccurrences(event, system, SYNC_YEARS).map(
      (o) => o.gregorian,
    ),
  };
}

/** Ask for calendar access; explains in a toast when it is refused. */
export async function requestDeviceCalendarAccess(
  locale: Locale,
): Promise<boolean> {
  const { granted } = await EastAsianCalendar.requestCalendarAccess();
  if (!granted) {
    await EastAsianCalendar.showToast({
      text: t(locale, "native.calendar.denied"),
    });
  }
  return granted;
}

/** Add a saved event to the phone's calendar and report the result in a toast. */
export async function addToDeviceCalendar(
  event: IcsEventInput,
  system: CalendarSystem,
  locale: Locale,
): Promise<void> {
  if (!(await requestDeviceCalendarAccess(locale))) return;
  let text = t(locale, "native.calendar.added");
  try {
    await EastAsianCalendar.insertCalendarEvent({
      calendarName: APP_NAMES[locale],
      event: buildDeviceCalendarEvent(event, system),
    });
  } catch {
    text = t(locale, "native.calendar.failed");
  }
  await EastAsianCalendar.showToast({ text });
}
