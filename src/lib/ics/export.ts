import type { CalendarSystem, TraditionalDate } from "@/lib/calendar-engine";
import {
  expandSystemSyncOccurrences,
  expandYearlyRange,
} from "@/lib/events/repeat-rules";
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
    if (ev.repeat === "yearlyTraditional") {
      const occ = expandYearlyRange(
        ev.traditional,
        system,
        fromYear,
        endYear,
        {
          missingDay30: ev.missingDay30,
          leapMonthRegular: ev.leapMonthRegular,
          leapMonthEvent: ev.leapMonthEvent,
        },
      );
      occ.forEach((o, i) => {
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
    } else if (ev.repeat === "monthlyTraditional") {
      // Expand month-by-month across traditional years covering the range
      for (let y = fromYear - 1; y <= endYear + 1; y++) {
        for (let m = 1; m <= 12; m++) {
          for (const leap of [false, true]) {
            if (leap && m !== ev.traditional.month) continue;
            const occ = expandYearlyRange(
              {
                year: y,
                month: m,
                day: ev.traditional.day,
                isLeapMonth: leap,
              },
              system,
              fromYear,
              endYear,
              {
                missingDay30: ev.missingDay30,
                leapMonthRegular: "regularOnly",
                leapMonthEvent: "preferLeap",
              },
            );
            // Only keep same day-of-month occurrences in this rough monthly expand
            for (const o of occ) {
              if (o.traditional.day !== ev.traditional.day && o.traditional.day !== 29)
                continue;
              if (o.traditional.month !== m) continue;
              parts.push(
                vevent({
                  uid: `${ev.id}-${o.gregorian}@east-asian-calendar`,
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
            }
          }
        }
      }
    } else {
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
    }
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
