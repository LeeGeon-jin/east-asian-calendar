import { formatYmd, parseYmd } from "./adapter";

/** Persisted first-day-of-week preference. */
export type WeekStart = "monday" | "sunday";

/**
 * Locale → default week start.
 * Japan / Korea traditionally open the week on Sunday;
 * Chinese, Vietnamese, and English UIs default to Monday.
 */
export function defaultWeekStartForLocale(locale: string): WeekStart {
  if (locale === "ja" || locale === "ko") return "sunday";
  return "monday";
}

/**
 * Monday-based weekday indices (`0` = Mon … `6` = Sun, matching i18n
 * `weekdayShort.*` / `weekday.*`) in left-to-right column order.
 */
export function weekdayColumnOrder(weekStart: WeekStart): readonly number[] {
  return weekStart === "sunday"
    ? [6, 0, 1, 2, 3, 4, 5]
    : [0, 1, 2, 3, 4, 5, 6];
}

/**
 * Leading empty cells before the 1st of a month in a 7-column grid.
 * `utcDay` is `Date#getUTCDay()` (`0` = Sunday … `6` = Saturday).
 */
export function leadingEmptyCount(
  utcDay: number,
  weekStart: WeekStart,
): number {
  const day = ((utcDay % 7) + 7) % 7;
  if (weekStart === "sunday") return day;
  return (day + 6) % 7;
}

/** JS `getUTCDay()` (0=Sun…6=Sat) for a Gregorian YMD string. */
export function utcWeekday(ymd: string): number {
  const g = parseYmd(ymd);
  return new Date(Date.UTC(g.year, g.month - 1, g.day)).getUTCDay();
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

/** First day of the week containing `ymd`, honoring `weekStart`. */
export function startOfWeekYmd(ymd: string, weekStart: WeekStart): string {
  const utcDay = utcWeekday(ymd);
  const offset =
    weekStart === "sunday" ? utcDay : (utcDay + 6) % 7;
  return addDays(ymd, -offset);
}

/** True for Saturday (`6`) or Sunday (`0`) from `Date#getUTCDay()`. */
export function isWeekendUtcDay(utcDay: number): boolean {
  return utcDay === 0 || utcDay === 6;
}
