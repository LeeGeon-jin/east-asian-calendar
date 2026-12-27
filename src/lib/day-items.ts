import {
  festivalAccentColor,
  getActiveFestivals,
  SANFU_SHUJIU_MARKERS,
  SOLAR_TERM_FESTIVALS,
  localizeFestival,
  type DayItem,
  type FestivalEntry,
} from "@/data/festivals";
import {
  addGregorianDays,
  findNthStemDayOnOrAfter,
  getDayStemBranchHanzi,
  getMonthLength,
  getSolarTerms,
  sanfuShujiuOnDate,
  toTraditional,
  type CalendarSystem,
  type SolarTermMoment,
} from "@/lib/calendar-engine";
import type { Locale } from "@/i18n";
import type { AppSettings, UserEvent } from "@/lib/db/schema";
import { expandYearlyRange } from "@/lib/events/repeat-rules";

function matchesTraditionalDay(
  entry: FestivalEntry,
  t: ReturnType<typeof toTraditional>,
  system: CalendarSystem,
): boolean {
  if (entry.type === "solarTerm" || entry.type === "seasonalMarker") return false;
  // Festivals pinned to a solar-term instant (e.g. Korean 동지) are matched
  // by Gregorian solar-term date, not traditional month/day.
  if (entry.solarTermIndex != null) return false;
  if (entry.flags?.daysAfterPrevWinterSolstice != null) return false;
  if (entry.flags?.dayStemBranch != null) return false;
  if (entry.flags?.seasonalStemBranches != null) return false;
  if (entry.flags?.nthHeavenlyStemOnOrAfterTerm != null) return false;
  // Northern (腊月廿三) and Southern (腊月廿四) Xiaonian both always display.
  // Chaoshan 关孤门 / Minnan·Taiwan 关鬼门 / Buddhist 地藏·药师 use
  // lastDayOfMonth (29 or 30 depending on the year).
  const lastDayMonth = entry.flags?.lastDayOfMonth12
    ? 12
    : entry.flags?.lastDayOfMonth;
  if (lastDayMonth != null) {
    if (t.month !== lastDayMonth || t.isLeapMonth) return false;
    const len = getMonthLength(t.year, lastDayMonth, false, system);
    return t.day === len;
  }
  // Tujia 过赶年: day before 除夕 (腊月 length − 1).
  if (entry.flags?.dayBeforeLastDayOfMonth12) {
    if (t.month !== 12 || t.isLeapMonth) return false;
    const len = getMonthLength(t.year, 12, false, system);
    return t.day === len - 1;
  }
  return (
    entry.traditionalMonth === t.month &&
    entry.traditionalDay === t.day &&
    Boolean(entry.isLeapMonth) === t.isLeapMonth
  );
}

/** Daoist 守庚申 and similar: match day pillar Hanzi (e.g. 庚申). */
function matchesDayStemBranch(entry: FestivalEntry, ymd: string): boolean {
  const want = entry.flags?.dayStemBranch;
  if (!want) return false;
  return getDayStemBranchHanzi(ymd) === want;
}

/**
 * Daoist 天赦日: match a stem-branch only inside a solar-term season
 * [startTerm, endTerm). Seasons may wrap across the New Year (立冬→立春).
 */
function matchesSeasonalStemBranch(
  entry: FestivalEntry,
  ymd: string,
  terms: SolarTermMoment[],
): boolean {
  const rules = entry.flags?.seasonalStemBranches;
  if (!rules?.length) return false;
  const dayPillar = getDayStemBranchHanzi(ymd);
  const sorted = [...terms].sort((a, b) => a.date.localeCompare(b.date));

  for (const rule of rules) {
    if (dayPillar !== rule.stemBranch) continue;
    const starts = sorted.filter((t) => t.index === rule.startTerm);
    for (const start of starts) {
      const end = sorted.find(
        (t) => t.index === rule.endTerm && t.date > start.date,
      );
      if (!end) continue;
      if (ymd >= start.date && ymd < end.date) return true;
    }
  }
  return false;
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

/**
 * Autumn She (秋社) and similar: N-th heavenly-stem day on/after a solar term.
 * Terms list should cover year-1 and year so late-year anchors still resolve.
 */
function matchesNthHeavenlyStemOnOrAfterTerm(
  entry: FestivalEntry,
  ymd: string,
  year: number,
  terms: SolarTermMoment[],
): boolean {
  const rule = entry.flags?.nthHeavenlyStemOnOrAfterTerm;
  if (!rule) return false;
  const yearPrefix = String(year);
  const start = terms.find(
    (term) =>
      term.index === rule.solarTermIndex && term.date.startsWith(yearPrefix),
  );
  if (!start) return false;
  try {
    return findNthStemDayOnOrAfter(start.date, rule.stem, rule.n) === ymd;
  } catch {
    return false;
  }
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

  // Stem-branch seasons (天赦) may wrap across New Year — include year+1
  // terms only when an active entry needs them (Daoist 天赦日).
  let termsForStemBranch: SolarTermMoment[] | undefined;
  const stemBranchTerms = (): SolarTermMoment[] => {
    if (!termsForStemBranch) {
      termsForStemBranch = [
        ...termsAround,
        ...getSolarTerms(year + 1, system, locale),
      ];
    }
    return termsForStemBranch;
  };

  for (const f of getActiveFestivals(system, settings)) {
    const hit =
      f.flags?.daysAfterPrevWinterSolstice != null
        ? matchesDaysAfterPrevWinterSolstice(f, ymd, year, termsAround)
        : f.flags?.nthHeavenlyStemOnOrAfterTerm != null
          ? matchesNthHeavenlyStemOnOrAfterTerm(f, ymd, year, termsAround)
          : f.flags?.dayStemBranch != null
            ? matchesDayStemBranch(f, ymd)
            : f.flags?.seasonalStemBranches != null
              ? matchesSeasonalStemBranch(f, ymd, stemBranchTerms())
              : f.solarTermIndex != null
                ? matchesSolarTermLinkedFestival(f, ymd, termsAround)
                : matchesTraditionalDay(f, t, system);
    if (!hit) continue;
    const loc = localizeFestival(f, locale);
    items.push({
      id: f.id,
      title: loc.title,
      hanzi: settings.hanziSideBySide ? loc.hanzi : undefined,
      color: festivalAccentColor(f),
      image: f.image,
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

  if (settings.showSanfuShujiu) {
    for (const hit of sanfuShujiuOnDate(ymd, system)) {
      const meta = SANFU_SHUJIU_MARKERS.find((m) => m.id === hit.id);
      if (!meta) continue;
      const loc = localizeFestival(meta, locale);
      items.push({
        id: meta.id,
        title: loc.title,
        hanzi: settings.hanziSideBySide ? loc.hanzi : undefined,
        color: meta.color,
        image: meta.image || undefined,
        kind: "seasonalMarker",
        allDay: true,
        introduction: loc.introduction,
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
