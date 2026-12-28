import type { CalendarSystem, TraditionalDate } from "@/lib/calendar-engine";
import {
  expandRepeatingWithEnd,
  expandSystemSyncOccurrences,
  type RepeatEndKind,
} from "@/lib/events/repeat-end";
import {
  buildAlarmTrigger,
  exportReminderMinutes,
} from "@/lib/events/reminders";
import type {
  LeapMonthEventRule,
  LeapMonthRegularRule,
  MissingDay30Rule,
} from "@/lib/calendar-engine";

export interface IcsEventInput {
  id: string;
  title: string;
  notes?: string;
  allDay: boolean;
  /** HH:mm */
  startTime?: string;
  endTime?: string;
  /** Base traditional date */
  traditional: TraditionalDate;
  repeat: "none" | "yearlyTraditional" | "monthlyTraditional";
  repeatEnd?: RepeatEndKind;
  repeatCount?: number;
  repeatUntilYear?: number;
  repeatUntilMonth?: number;
  repeatUntilDay?: number;
  repeatUntilIsLeapMonth?: boolean;
  reminderMinutes?: number | null;
  missingDay30?: MissingDay30Rule;
  leapMonthRegular?: LeapMonthRegularRule;
  leapMonthEvent?: LeapMonthEventRule;
  /** For non-repeating: explicit Gregorian date */
  gregorianDate?: string;
  color?: string;
  category?: string;
  pack?: string;
}

function fold(line: string): string {
  // Simple ICS line folding at 75 octets
  if (line.length <= 75) return line;
  const parts: string[] = [];
  let rest = line;
  parts.push(rest.slice(0, 75));
  rest = rest.slice(75);
  while (rest.length > 0) {
    parts.push(" " + rest.slice(0, 74));
    rest = rest.slice(74);
  }
  return parts.join("\r\n");
}

function escapeText(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

function ymdToIcsDate(ymd: string): string {
  return ymd.replace(/-/g, "");
}

function addDays(ymd: string, days: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function stampUtc(d = new Date()): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function buildAlarm(
  minutes: number,
  allDay: boolean,
  reminderText = "Reminder",
): string {
  return [
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    buildAlarmTrigger(minutes, allDay),
    fold(`DESCRIPTION:${escapeText(reminderText)}`),
    "END:VALARM",
  ].join("\r\n");
}

function vevent(opts: {
  uid: string;
  title: string;
  notes?: string;
  ymd: string;
  allDay: boolean;
  startTime?: string;
  endTime?: string;
  reminderMinutes?: number | null;
  reminderText?: string;
  category?: string;
  color?: string;
  pack?: string;
}): string {
  const lines: string[] = ["BEGIN:VEVENT", `UID:${opts.uid}`, `DTSTAMP:${stampUtc()}`];
  if (opts.allDay) {
    lines.push(`DTSTART;VALUE=DATE:${ymdToIcsDate(opts.ymd)}`);
    lines.push(`DTEND;VALUE=DATE:${ymdToIcsDate(addDays(opts.ymd, 1))}`);
  } else {
    const st = (opts.startTime ?? "09:00").replace(":", "");
    const et = (opts.endTime ?? "10:00").replace(":", "");
    lines.push(`DTSTART:${ymdToIcsDate(opts.ymd)}T${st}00`);
    lines.push(`DTEND:${ymdToIcsDate(opts.ymd)}T${et}00`);
  }
  lines.push(fold(`SUMMARY:${escapeText(opts.title)}`));
  if (opts.notes) lines.push(fold(`DESCRIPTION:${escapeText(opts.notes)}`));
  if (opts.category) lines.push(fold(`CATEGORIES:${escapeText(opts.category)}`));
  if (opts.pack) {
    lines.push(fold(`X-FESTIVAL-PACK:${escapeText(opts.pack)}`));
    if (opts.color) lines.push(fold(`X-APPLE-CALENDAR-COLOR:${opts.color}`));
  }
  const reminder = exportReminderMinutes(opts.reminderMinutes, opts.allDay);
  if (reminder != null) {
    lines.push(buildAlarm(reminder, opts.allDay, opts.reminderText));
  }
  lines.push("END:VEVENT");
  return lines.join("\r\n");
}

/**
 * Export events to iCalendar (.ics) with 10-year Gregorian expansion
 * for traditional yearly repeats, including VALARM reminders.
 * Bounded ends stop earlier within that window.
 */
export function exportToIcs(
  events: IcsEventInput[],
  system: CalendarSystem,
  options?: { years?: number; fromYear?: number; reminderText?: string },
): string {
  const years = options?.years ?? 10;
  const fromYear = options?.fromYear ?? new Date().getFullYear();
  const endYear = fromYear + years - 1;

  const parts: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//East Asian Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  for (const ev of events) {
    if (ev.repeat === "none") {
      const ymd = ev.gregorianDate;
      if (!ymd) continue;
      parts.push(
        vevent({
          uid: `${ev.id}@east-asian-calendar`,
          title: ev.title,
          notes: ev.notes,
          ymd,
          allDay: ev.allDay,
          startTime: ev.startTime,
          endTime: ev.endTime,
          reminderMinutes: ev.reminderMinutes,
          reminderText: options?.reminderText,
          category: ev.category,
          color: ev.color,
          pack: ev.pack,
        }),
      );
      continue;
    }

    const occ = expandRepeatingWithEnd(
      {
        traditional: ev.traditional,
        repeat: ev.repeat,
        gregorianDate: ev.gregorianDate,
        missingDay30: ev.missingDay30,
        leapMonthRegular: ev.leapMonthRegular,
        leapMonthEvent: ev.leapMonthEvent,
        repeatEnd: ev.repeatEnd,
        repeatCount: ev.repeatCount,
        repeatUntilYear: ev.repeatUntilYear,
        repeatUntilMonth: ev.repeatUntilMonth,
        repeatUntilDay: ev.repeatUntilDay,
        repeatUntilIsLeapMonth: ev.repeatUntilIsLeapMonth,
      },
      system,
      {
        years,
        fromGregorianYear: fromYear,
        toGregorianYear: endYear,
      },
    );

    // For never ends, expandRepeatingWithEnd already clipped to the Gregorian
    // window. For bounded ends it starts at the event date — still intersect
    // with the export window so bulk export stays within fromYear..endYear.
    const windowed = occ.filter((o) => {
      const y = Number(o.gregorian.slice(0, 4));
      return y >= fromYear && y <= endYear;
    });

    windowed.forEach((o, i) => {
      parts.push(
        vevent({
          uid: `${ev.id}-${o.gregorian}-${i}@east-asian-calendar`,
          title: ev.title,
          notes: ev.notes,
          ymd: o.gregorian,
          allDay: ev.allDay,
          startTime: ev.startTime,
          endTime: ev.endTime,
          reminderMinutes: ev.reminderMinutes,
          reminderText: options?.reminderText,
        }),
      );
    });
  }

  parts.push("END:VCALENDAR");
  return parts.join("\r\n") + "\r\n";
}

/**
 * Build a one-event .ics for importing into the device calendar.
 * Expands repeats from the event's chosen traditional date for `years`
 * (default 10), reusing the same VEVENT / VALARM encoding as bulk export.
 */
export function exportEventForSystemImport(
  event: IcsEventInput,
  system: CalendarSystem,
  options?: { years?: number; reminderText?: string },
): string {
  const years = options?.years ?? 10;
  const occurrences = expandSystemSyncOccurrences(
    {
      traditional: event.traditional,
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
    years,
  );

  const parts: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//East Asian Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  occurrences.forEach((o, i) => {
    parts.push(
      vevent({
        uid: `${event.id}-${o.gregorian}-${i}@east-asian-calendar`,
        title: event.title,
        notes: event.notes,
        ymd: o.gregorian,
        allDay: event.allDay,
        startTime: event.startTime,
        endTime: event.endTime,
        reminderMinutes: event.reminderMinutes,
        reminderText: options?.reminderText,
      }),
    );
  });

  parts.push("END:VCALENDAR");
  return parts.join("\r\n") + "\r\n";
}
