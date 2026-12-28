import {
  addGregorianDays,
  SYSTEMS,
  todayInSystem,
  type CalendarSystem,
} from "@/lib/calendar-engine";
import type { Locale } from "@/i18n";
import { EastAsianCalendar, type WidgetTable } from "./plugin";
import { formatWidgetTraditionalDate } from "./widget-label";

/** About two years, so the widget stays right long after the app was last opened. */
export const WIDGET_TABLE_DAYS = 800;
/** Covers a phone clock that is later moved back. */
const WIDGET_TABLE_PAST_DAYS = 3;

export function buildWidgetTable(
  locale: Locale,
  system: CalendarSystem,
  today = todayInSystem(system),
): WidgetTable {
  const days: WidgetTable["days"] = {};
  for (let i = -WIDGET_TABLE_PAST_DAYS; i < WIDGET_TABLE_DAYS; i++) {
    const ymd = addGregorianDays(today, i);
    const label = formatWidgetTraditionalDate(locale, system, ymd);
    days[ymd] = [label.monthLine, label.dayLine];
  }
  return {
    offsetHours: SYSTEMS[system].timeZoneHours,
    dayFirst: locale === "vi",
    days,
  };
}

let sentKey: string | null = null;

/** Send the table when the language, calendar system or day changed since the last send. */
export async function refreshAndroidWidget(
  locale: Locale,
  system: CalendarSystem,
): Promise<void> {
  const today = todayInSystem(system);
  const key = [locale, system, today].join("|");
  if (key === sentKey) return;
  await EastAsianCalendar.updateWidget({
    table: buildWidgetTable(locale, system, today),
  });
  sentKey = key;
}
