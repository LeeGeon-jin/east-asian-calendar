import {
  formatTraditionalDay,
  formatTraditionalDayCell,
  formatTraditionalMonth,
  formatVietnameseDayMonth,
  type AppLocale,
  type CalendarSystem,
} from "@/lib/calendar-engine";
import { toTraditional, todayInSystem } from "@/lib/calendar-engine";

/**
 * Compact traditional month+day for the 1×1 home-screen widget.
 * zh-CN / zh-TW keep 初一-style day names (month grid); other locales use
 * plain day numerals like the month grid cells.
 */
export function formatWidgetTraditionalDate(
  locale: AppLocale,
  system: CalendarSystem,
  ymd = todayInSystem(system),
): { monthLine: string; dayLine: string; combined: string } {
  const trad = toTraditional(ymd, system, locale);
  const month = formatTraditionalMonth(
    trad.month,
    trad.isLeapMonth,
    locale,
  );

  if (locale === "zh-CN" || locale === "zh-TW") {
    const day = formatTraditionalDay(trad.day, locale);
    return {
      monthLine: month,
      dayLine: day,
      combined: `${month}${day}`,
    };
  }

  if (locale === "vi") {
    // Keep Vietnamese day-month order; use Arabic day like the month grid.
    const combined = formatVietnameseDayMonth(
      trad.month,
      trad.day,
      trad.isLeapMonth,
    ).replace(/\bmùng\s+/u, "");
    return {
      monthLine: month,
      dayLine: formatTraditionalDayCell(trad.day, locale),
      combined,
    };
  }

  const day = formatTraditionalDayCell(trad.day, locale);
  return {
    monthLine: month,
    dayLine: day,
    combined: `${month} ${day}`.replace(/\s+/g, " ").trim(),
  };
}
