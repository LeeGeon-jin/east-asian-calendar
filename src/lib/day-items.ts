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
  dayPillarMatches,
  findNthStemDayOnOrAfter,
  formatUtcOffset,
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
import { userEventOccursOnDate } from "@/lib/events/repeat-end";
import { gregorianYmdInTraditionalYear } from "@/lib/festival-date";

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
  if (entry.flags?.firstHeavenlyStemInTraditionalMonth != null) return false;
  if (entry.flags?.nthStemBranchAfterFestival != null) return false;
  if (entry.flags?.monthlyTraditionalDays != null) {
    return entry.flags.monthlyTraditionalDays.includes(t.day);
  }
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

/** Amami アラセツ / シバサシ / ドゥンガ: stem-day rules tied to a traditional year. */
function matchesTraditionalYearStemRule(
  entry: FestivalEntry,
  ymd: string,
  tradYear: number,
  system: CalendarSystem,
  festivals: readonly FestivalEntry[],
): boolean {
  const want =
    entry.flags?.firstHeavenlyStemInTraditionalMonth?.stem ??
    entry.flags?.nthStemBranchAfterFestival?.stemBranchOrStem;
  // Cheap day-pillar check before resolving the whole anchor chain.
  if (!want || !dayPillarMatches(ymd, want)) return false;
  // A date counted from a late-year anchor can land in the next traditional year.
  return [tradYear, tradYear - 1].some(
    (year) =>
      gregorianYmdInTraditionalYear(entry, year, system, festivals) === ymd,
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
  // Strictly the active calendar system's own solar terms (cn UTC+8 / vi UTC+7
  // from 1968, UTC+8 before / kr·jp UTC+9, plus historical almanac dates).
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

/** Okinawa·Amami always uses Japanese old-calendar UTC+9, even when the
 *  active base calendar is 中华 / 越南 / 韩国. */
function matchSystemForFestival(
  entry: FestivalEntry,
  activeSystem: CalendarSystem,
): CalendarSystem {
  return entry.pack === "okinawa-amami" ? "jp" : activeSystem;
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
  // Lazily compute JP terms / traditional date when an OA entry needs them.
  let jpTermsAround: SolarTermMoment[] | undefined;
  let jpTraditional: ReturnType<typeof toTraditional> | undefined;
  const termsFor = (matchSystem: CalendarSystem): SolarTermMoment[] => {
    if (matchSystem === system) return termsAround;
    if (!jpTermsAround) jpTermsAround = solarTermsAroundYear(year, "jp", locale);
    return jpTermsAround;
  };
  const traditionalFor = (
    matchSystem: CalendarSystem,
  ): ReturnType<typeof toTraditional> => {
    if (matchSystem === system) return t;
    if (!jpTraditional) jpTraditional = toTraditional(ymd, "jp", locale);
    return jpTraditional;
  };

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

  const festivals = getActiveFestivals(system, settings);
  for (const f of festivals) {
    const matchSystem = matchSystemForFestival(f, system);
    const tMatch = traditionalFor(matchSystem);
    const termsMatch = termsFor(matchSystem);
    const hit =
      f.flags?.daysAfterPrevWinterSolstice != null
        ? matchesDaysAfterPrevWinterSolstice(f, ymd, year, termsMatch)
        : f.flags?.nthHeavenlyStemOnOrAfterTerm != null
          ? matchesNthHeavenlyStemOnOrAfterTerm(f, ymd, year, termsMatch)
          : f.flags?.firstHeavenlyStemInTraditionalMonth != null ||
              f.flags?.nthStemBranchAfterFestival != null
            ? matchesTraditionalYearStemRule(
                f,
                ymd,
                tMatch.year,
                matchSystem,
                festivals,
              )
            : f.flags?.dayStemBranch != null
              ? matchesDayStemBranch(f, ymd)
              : f.flags?.seasonalStemBranches != null
                ? matchesSeasonalStemBranch(f, ymd, stemBranchTerms())
                : f.solarTermIndex != null
                  ? matchesSolarTermLinkedFestival(f, ymd, termsMatch)
                  : matchesTraditionalDay(f, tMatch, matchSystem);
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
        introduction: term.time
          ? `${loc.introduction}\n${term.time} (${formatUtcOffset(term.timeZone)})`
          : loc.introduction,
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
    const hit = userEventOccursOnDate(
      ev,
      ymd,
      system,
      getMonthLength,
      toTraditional,
    );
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
