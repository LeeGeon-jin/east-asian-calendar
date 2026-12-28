import { registerPlugin } from "@capacitor/core";

/** Upcoming days the home-screen widget reads without opening the app. */
export interface WidgetTable {
  /** UTC offset the app uses for "today" in the chosen calendar system. */
  offsetHours: number;
  /** Vietnamese order: day above month. */
  dayFirst: boolean;
  /** Gregorian YYYY-MM-DD → [month label, day label]. */
  days: Record<string, [string, string]>;
}

export interface DeviceCalendarEvent {
  title: string;
  notes?: string;
  allDay: boolean;
  startTime: string;
  endTime: string;
  /** Minutes before the start; negative means after midnight for all-day events. */
  reminderMinutes: number | null;
  /** Gregorian YYYY-MM-DD, one per occurrence. */
  dates: string[];
}

interface EastAsianCalendarPlugin {
  updateWidget(options: { table: WidgetTable }): Promise<void>;
  requestCalendarAccess(): Promise<{ granted: boolean }>;
  insertCalendarEvent(options: {
    calendarName: string;
    event: DeviceCalendarEvent;
  }): Promise<{ count: number }>;
  printHtml(options: { html: string; jobName: string }): Promise<void>;
  showToast(options: { text: string }): Promise<void>;
  setWindowBackground(options: { color: string }): Promise<void>;
}

/** This app's own Android code (`EastAsianCalendarPlugin.java`). */
export const EastAsianCalendar = registerPlugin<EastAsianCalendarPlugin>(
  "EastAsianCalendar",
);
