import {
  getBaseFestivals,
  SOLAR_TERM_FESTIVALS,
  localizeFestival,
  type DayItem,
  type FestivalEntry,
} from "@/data/festivals";
import {
  getMonthLength,
  getSolarTerms,
  toTraditional,
  type CalendarSystem,
} from "@/lib/calendar-engine";
import type { Locale } from "@/i18n";
import type { AppSettings, UserEvent } from "@/lib/db/schema";
import { expandYearlyRange } from "@/lib/events/repeat-rules";

function matchesTraditionalDay(
  entry: FestivalEntry,
  t: ReturnType<typeof toTraditional>,
  system: CalendarSystem,
  xiaonianDay: 23 | 24,
): boolean {
  if (entry.type === "solarTerm") return false;
  if (entry.id === "cn-xiaonian-23" && xiaonianDay !== 23) return false;
  if (entry.id === "cn-xiaonian-24" && xiaonianDay !== 24) return false;
  if (entry.flags?.lastDayOfMonth12) {
    if (t.month !== 12 || t.isLeapMonth) return false;
    const len = getMonthLength(t.year, 12, false, system);
    return t.day === len;
  }
  return (
    entry.traditionalMonth === t.month &&
    entry.traditionalDay === t.day &&
    Boolean(entry.isLeapMonth) === t.isLeapMonth
  );
}

export function itemsForGregorianDate(
  ymd: string,
  system: CalendarSystem,
  locale: Locale,
  settings: AppSettings,
  userEvents: UserEvent[],
): DayItem[] {
  const t = toTraditional(ymd, system, locale);
  const items: DayItem[] = [];

  for (const f of getBaseFestivals(system)) {
    if (!matchesTraditionalDay(f, t, system, settings.xiaonianDay)) continue;
    const loc = localizeFestival(f, locale);
    items.push({
      id: f.id,
      title: loc.title,
      hanzi: settings.hanziSideBySide ? loc.hanzi : undefined,
      color: f.color,
      image: f.image,
      kind: "festival",
      allDay: true,
      introduction: loc.introduction,
      source: f,
    });
  }

  if (settings.showSolarTerms) {
    const year = Number(ymd.slice(0, 4));
    const terms = getSolarTerms(year, system, locale);
    // also check previous year for early January terms (小寒/大寒 may fall in prior Gregorian year listing)
    const prev = getSolarTerms(year - 1, system, locale);
    for (const term of [...prev, ...terms]) {
      if (term.date !== ymd) continue;
      const meta = SOLAR_TERM_FESTIVALS.find(
        (s) => s.solarTermIndex === term.index,
      );
      if (!meta) continue;
      const loc = localizeFestival(meta, locale);
      items.push({
        id: meta.id,
        title: loc.title,
        hanzi: settings.hanziSideBySide ? loc.hanzi : undefined,
        color: meta.color,
        image: meta.image,
        kind: "solarTerm",
        allDay: true,
        introduction: `${loc.introduction}\n${term.time} (UTC+${term.timeZone})`,
        source: meta,
      });
    }
  }

  for (const ev of userEvents) {
    let hit = false;
    if (ev.repeat === "none") {
      hit = ev.gregorianDate === ymd;
    } else if (ev.repeat === "yearlyTraditional") {
      const y = Number(ymd.slice(0, 4));
      const occ = expandYearlyRange(
        {
          year: ev.traditionalYear,
          month: ev.traditionalMonth,
          day: ev.traditionalDay,
          isLeapMonth: ev.isLeapMonth,
        },
        system,
        y,
        y,
        {
          missingDay30: ev.missingDay30,
          leapMonthRegular: ev.leapMonthRegular,
          leapMonthEvent: ev.leapMonthEvent,
        },
      );
      hit = occ.some((o) => o.gregorian === ymd);
    } else if (ev.repeat === "monthlyTraditional") {
      const trad = toTraditional(ymd, system);
      const dayMatch =
        trad.day === ev.traditionalDay ||
        (ev.traditionalDay === 30 &&
          trad.day === getMonthLength(trad.year, trad.month, trad.isLeapMonth, system) &&
          ev.missingDay30 === "advance29");
      hit = dayMatch;
    }
    if (!hit) continue;
    items.push({
      id: ev.id,
      title: ev.title,
      color: ev.color,
      kind: "user",
      allDay: ev.allDay,
      startTime: ev.startTime,
      introduction: ev.notes,
      source: { type: "user", id: ev.id },
    });
  }

  return items;
}
