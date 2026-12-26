import {
  SOLAR_TERM_FESTIVALS,
  localizeFestival,
  type DayItem,
  type FestivalEntry,
} from "@/data/festivals";
import {
  addGregorianDays,
  getMonthLength,
  getSolarTerms,
  toTraditional,
  type CalendarSystem,
  type SolarTermMoment,
} from "@/lib/calendar-engine";
import type { Locale } from "@/i18n";
import type { AppSettings, UserEvent } from "@/lib/db/schema";
import { expandYearlyRange } from "@/lib/events/repeat-rules";
import { getFestivalsForSettings } from "@/lib/festivals";

function matchesTraditionalDay(
  entry: FestivalEntry,
  t: ReturnType<typeof toTraditional>,
  system: CalendarSystem,
): boolean {
  if (entry.type === "solarTerm") return false;
  // Festivals pinned to a solar-term instant (e.g. Korean 동지) are matched
  // by Gregorian solar-term date, not traditional month/day.
  if (entry.solarTermIndex != null) return false;
  if (entry.flags?.daysAfterPrevWinterSolstice != null) return false;
  // Northern (腊月廿三) and Southern (腊月廿四) Xiaonian both always display.
  if (entry.flags?.lastDayOfMonth12) {
    if (t.month !== 12 || t.isLeapMonth) return false;
    const len = getMonthLength(t.year, 12, false, system);
    return t.day === len;
  }
  // Ksitigarbha birthday (7/30): when month 7 has 29 days, observe on day 29.
  if (
    entry.flags?.advance29IfMissing &&
    entry.traditionalDay === 30 &&
    entry.traditionalMonth === t.month &&
    Boolean(entry.isLeapMonth) === t.isLeapMonth
  ) {
    const len = getMonthLength(t.year, t.month, t.isLeapMonth, system);
    return t.day === (len >= 30 ? 30 : len);
  }
  return (
    entry.traditionalMonth === t.month &&
    entry.traditionalDay === t.day &&
    Boolean(entry.isLeapMonth) === t.isLeapMonth
  );
}

function solarTermsAroundYear(
  year: number,
  system: CalendarSystem,
  locale: Locale,
): SolarTermMoment[] {
  // Strictly the active calendar system's timezone (cn UTC+8 / vi UTC+7 /
  // kr·jp UTC+9) — never mixes other systems' solar-term civil dates.
  return [
    ...getSolarTerms(year - 1, system, locale),
    ...getSolarTerms(year, system, locale),
  ];
}

/** Festival entries that track a solar-term index (e.g. kr-dongji → 冬至). */
function matchesSolarTermLinkedFestival(
  entry: FestivalEntry,
  ymd: string,
  terms: SolarTermMoment[],
): boolean {
  if (entry.type === "solarTerm" || entry.solarTermIndex == null) return false;
  return terms.some(
    (term) => term.index === entry.solarTermIndex && term.date === ymd,
  );
}

/** Korean Hansik: previous Winter Solstice (active system TZ) + N days. */
function matchesDaysAfterPrevWinterSolstice(
  entry: FestivalEntry,
  ymd: string,
  year: number,
  terms: SolarTermMoment[],
): boolean {
  const days = entry.flags?.daysAfterPrevWinterSolstice;
  if (days == null) return false;
  const prevYear = String(year - 1);
  const prevSolstice = terms.find(
    (term) => term.index === 18 && term.date.startsWith(prevYear),
  );
  if (!prevSolstice) return false;
  return addGregorianDays(prevSolstice.date, days) === ymd;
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
  const year = Number(ymd.slice(0, 4));
  const termsAround = solarTermsAroundYear(year, system, locale);

  for (const f of getFestivalsForSettings(system, settings)) {
    const hit =
      f.flags?.daysAfterPrevWinterSolstice != null
        ? matchesDaysAfterPrevWinterSolstice(f, ymd, year, termsAround)
        : f.solarTermIndex != null
          ? matchesSolarTermLinkedFestival(f, ymd, termsAround)
          : matchesTraditionalDay(f, t, system);
    if (!hit) continue;
    const loc = localizeFestival(f, locale);
    items.push({
      id: f.id,
      title: loc.title,
      hanzi: settings.hanziSideBySide ? loc.hanzi : undefined,
      color: f.color,
      image: f.image || undefined,
      kind: "festival",
      pack: f.pack,
      allDay: true,
      introduction: loc.introduction,
      source: f,
    });
  }

  if (settings.showSolarTerms) {
    for (const term of termsAround) {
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
