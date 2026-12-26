import type { Locale } from "@/i18n";
import {
  formatYmd,
  mondayBasedWeekday,
  parseYmd,
} from "@/lib/calendar-engine";

export type WeekStart = "monday" | "sunday";

/** Monday-based weekday index (0=Mon … 6=Sun) for the first column. */
export function weekStartMondayIndex(weekStart: WeekStart): number {
  return weekStart === "sunday" ? 6 : 0;
}

/**
 * Default first day of week by UI locale.
 * ja / ko → Sunday; zh-CN, zh-TW, vi, en → Monday.
 */
export function defaultWeekStartForLocale(locale: Locale | string): WeekStart {
  if (locale === "ja" || locale === "ko") return "sunday";
  return "monday";
}

/** Column order as Monday-based weekday indices (`weekdayShort.0` … `.6`). */
export function weekdayOrder(weekStart: WeekStart): number[] {
  const start = weekStartMondayIndex(weekStart);
  return Array.from({ length: 7 }, (_, i) => (start + i) % 7);
}

/** Leading empty cells before the first day in a month/year grid. */
export function leadingBlankCount(ymd: string, weekStart: WeekStart): number {
  const dow = mondayBasedWeekday(ymd);
  const start = weekStartMondayIndex(weekStart);
  return (dow - start + 7) % 7;
}

function addDays(ymd: string, delta: number): string {
  const g = parseYmd(ymd);
  const dt = new Date(Date.UTC(g.year, g.month - 1, g.day + delta));
  return formatYmd({
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  });
}

/** Start of the week containing `ymd`, honoring `weekStart`. */
export function startOfWeek(ymd: string, weekStart: WeekStart): string {
  return addDays(ymd, -leadingBlankCount(ymd, weekStart));
}

/** Saturday / Sunday in Monday-based weekday indices. */
export function isWeekendMondayIndex(mondayIndex: number): boolean {
  return mondayIndex === 5 || mondayIndex === 6;
}
