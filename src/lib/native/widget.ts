import { registerPlugin } from "@capacitor/core";
import type { CalendarSystem } from "@/lib/calendar-engine";
import type { Locale } from "@/i18n";
import { isAndroidNative } from "./platform";
import { formatWidgetTraditionalDate } from "./widget-label";

interface EastAsianCalendarPlugin {
  updateWidget(options: {
    monthLine: string;
    dayLine: string;
    combined: string;
    locale: string;
    calendarSystem: string;
  }): Promise<void>;
}

const EastAsianCalendar = registerPlugin<EastAsianCalendarPlugin>(
  "EastAsianCalendar",
);

/** Push today's traditional date into the Android home-screen widget store. */
export async function refreshAndroidWidget(
  locale: Locale,
  system: CalendarSystem,
): Promise<void> {
  if (!isAndroidNative()) return;
  const label = formatWidgetTraditionalDate(locale, system);
  await EastAsianCalendar.updateWidget({
    monthLine: label.monthLine,
    dayLine: label.dayLine,
    combined: label.combined,
    locale,
    calendarSystem: system,
  });
}
