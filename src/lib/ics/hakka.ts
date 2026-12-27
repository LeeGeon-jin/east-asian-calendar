import {
  HAKKA_FESTIVALS,
  festivalAccentColor,
  festivalCategoryMessageKey,
  localizeFestival,
} from "@/data/festivals";
import { t, type Locale } from "@/i18n";
import {
  formatFestivalTitle,
  toGregorian,
  type CalendarSystem,
} from "@/lib/calendar-engine";
import { exportToIcs, type IcsEventInput } from "./export";

/** Append enabled Hakka festivals to an existing calendar export. */
export function appendHakkaFestivalsToIcs(
  ics: string,
  system: CalendarSystem,
  locale: Locale,
  settings: { packHakka: boolean; hanziSideBySide?: boolean },
  options?: { years?: number; fromYear?: number },
): string {
  if (!settings.packHakka) return ics;
  const fromYear = options?.fromYear ?? new Date().getFullYear();
  const endYear = fromYear + (options?.years ?? 10) - 1;
  const events: IcsEventInput[] = [];

  for (let year = fromYear - 1; year <= endYear; year++) {
    for (const f of HAKKA_FESTIVALS) {
      const g = toGregorian(
        {
          year,
          month: f.traditionalMonth,
          day: f.traditionalDay,
          isLeapMonth: false,
        },
        system,
      );
      if (g.year < fromYear || g.year > endYear) continue;
      const loc = localizeFestival(f, locale);
      const category = t(locale, festivalCategoryMessageKey(f, system));
      events.push({
        id: `${f.id}-${g.date}`,
        title: formatFestivalTitle(
          loc.title,
          loc.hanzi,
          Boolean(settings.hanziSideBySide),
          locale,
        ),
        notes: `${category}\n${loc.introduction}`,
        allDay: true,
        traditional: {
          year,
          month: f.traditionalMonth,
          day: f.traditionalDay,
          isLeapMonth: false,
        },
        repeat: "none",
        gregorianDate: g.date,
        category,
        color: festivalAccentColor(f),
        pack: f.pack,
      });
    }
  }

  const extra = exportToIcs(events, system);
  const start = extra.indexOf("BEGIN:VEVENT");
  if (start < 0) return ics;
  const body = extra.slice(start, extra.lastIndexOf("END:VCALENDAR"));
  const end = ics.lastIndexOf("END:VCALENDAR");
  return ics.slice(0, end) + body + ics.slice(end);
}
