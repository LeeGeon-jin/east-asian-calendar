import {
  clampDayForMonth,
  resolveLeapForYear,
  toGregorian,
  traditionalDateExists,
  type CalendarSystem,
  type LeapMonthEventRule,
  type LeapMonthRegularRule,
  type MissingDay30Rule,
  type TraditionalDate,
} from "@/lib/calendar-engine";
import {
  expandMonthlyFromStart,
  expandSystemSyncOccurrencesUnbounded,
  expandYearlyRange,
  resolveDayInMonthSlot,
  resolveYearlyOccurrences,
  type ResolvedOccurrence,
} from "@/lib/events/repeat-rules";

export type RepeatEndKind = "never" | "count" | "untilDate";

export interface RepeatEndFields {
  repeatEnd?: RepeatEndKind | null;
  repeatCount?: number | null;
  repeatUntilYear?: number | null;
  repeatUntilMonth?: number | null;
  repeatUntilDay?: number | null;
  repeatUntilIsLeapMonth?: boolean | null;
}

export function normalizeRepeatEnd(
  fields?: RepeatEndFields | null,
): RepeatEndKind {
  const kind = fields?.repeatEnd;
  if (kind === "count" || kind === "untilDate") return kind;
  return "never";
}

export function isBoundedRepeatEnd(
  fields?: RepeatEndFields | null,
): boolean {
  const kind = normalizeRepeatEnd(fields);
  return kind === "count" || kind === "untilDate";
}

/** Same traditional month/day one traditional year later, clamped to a valid date. */
export function defaultRepeatUntilDate(
  start: TraditionalDate,
  system: CalendarSystem,
): TraditionalDate {
  const year = start.year + 1;
  const isLeapMonth = resolveLeapForYear(
    year,
    start.month,
    start.isLeapMonth,
    system,
  );
  const day = clampDayForMonth(
    year,
    start.month,
    isLeapMonth,
    start.day,
    system,
  );
  return {
    year,
    month: start.month,
    day,
    isLeapMonth,
  };
}

export function repeatUntilFromFields(
  fields: RepeatEndFields,
): TraditionalDate | null {
  if (
    fields.repeatUntilYear == null ||
    fields.repeatUntilMonth == null ||
    fields.repeatUntilDay == null
  ) {
    return null;
  }
  return {
    year: fields.repeatUntilYear,
    month: fields.repeatUntilMonth,
    day: fields.repeatUntilDay,
    isLeapMonth: Boolean(fields.repeatUntilIsLeapMonth),
  };
}

function untilGregorianYmd(
  fields: RepeatEndFields,
  system: CalendarSystem,
): string | null {
  const until = repeatUntilFromFields(fields);
  if (!until) return null;
  const leapOk = resolveLeapForYear(
    until.year,
    until.month,
    until.isLeapMonth,
    system,
  );
  const day = clampDayForMonth(
    until.year,
    until.month,
    leapOk,
    until.day,
    system,
  );
  const clamped: TraditionalDate = {
    year: until.year,
    month: until.month,
    day,
    isLeapMonth: leapOk,
  };
  if (!traditionalDateExists(clamped, system)) return null;
  return toGregorian(clamped, system).date;
}

/**
 * Apply count / untilDate limits.
 * For bounded ends, optionally drop occurrences before `boundStartGregorian`.
 * `untilDate` is inclusive on the end Gregorian day.
 * Skipped dates must already be absent from `occurrences`.
 */
export function limitOccurrencesByRepeatEnd(
  occurrences: ResolvedOccurrence[],
  fields: RepeatEndFields | null | undefined,
  system: CalendarSystem,
  options?: { boundStartGregorian?: string },
): ResolvedOccurrence[] {
  const kind = normalizeRepeatEnd(fields);
  let list = [...occurrences].sort((a, b) =>
    a.gregorian.localeCompare(b.gregorian),
  );

  if (kind !== "never" && options?.boundStartGregorian) {
    const start = options.boundStartGregorian;
    list = list.filter((o) => o.gregorian >= start);
  }

  if (kind === "never") return list;

  if (kind === "count") {
    const n = Math.max(1, fields?.repeatCount ?? 1);
    return list.slice(0, n);
  }

  const untilG = untilGregorianYmd(fields ?? {}, system);
  if (!untilG) return list;
  return list.filter((o) => o.gregorian <= untilG);
}

export interface ExpandRepeatingEventInput extends RepeatEndFields {
  traditional: TraditionalDate;
  repeat: "yearlyTraditional" | "monthlyTraditional";
  gregorianDate?: string;
  missingDay30?: MissingDay30Rule;
  leapMonthRegular?: LeapMonthRegularRule;
  leapMonthEvent?: LeapMonthEventRule;
}

function dedupeByGregorian(list: ResolvedOccurrence[]): ResolvedOccurrence[] {
  const seen = new Set<string>();
  return list.filter((o) => {
    if (seen.has(o.gregorian)) return false;
    seen.add(o.gregorian);
    return true;
  });
}

function startGregorian(
  input: ExpandRepeatingEventInput,
  system: CalendarSystem,
): string | undefined {
  if (input.gregorianDate) return input.gregorianDate;
  if (!traditionalDateExists(input.traditional, system)) return undefined;
  return toGregorian(input.traditional, system).date;
}

/**
 * Expand a repeating event for export / system import.
 * - never: existing windows (Gregorian year range or N traditional years from start)
 * - count / untilDate: start at the chosen date, stop at end, still capped by `years`
 */
export function expandRepeatingWithEnd(
  input: ExpandRepeatingEventInput,
  system: CalendarSystem,
  options?: {
    years?: number;
    fromGregorianYear?: number;
    toGregorianYear?: number;
  },
): ResolvedOccurrence[] {
  const years = options?.years ?? 10;
  const kind = normalizeRepeatEnd(input);
  const startG = startGregorian(input, system);

  if (input.repeat === "yearlyTraditional") {
    if (kind === "never") {
      if (
        options?.fromGregorianYear != null &&
        options?.toGregorianYear != null
      ) {
        return expandYearlyRange(
          input.traditional,
          system,
          options.fromGregorianYear,
          options.toGregorianYear,
          {
            missingDay30: input.missingDay30,
            leapMonthRegular: input.leapMonthRegular,
            leapMonthEvent: input.leapMonthEvent,
          },
        );
      }
      const out: ResolvedOccurrence[] = [];
      const startYear = input.traditional.year;
      const endYear = startYear + years - 1;
      for (let ty = startYear; ty <= endYear; ty++) {
        out.push(
          ...resolveYearlyOccurrences({
            template: input.traditional,
            targetYear: ty,
            system,
            missingDay30: input.missingDay30,
            leapMonthRegular: input.leapMonthRegular,
            leapMonthEvent: input.leapMonthEvent,
          }),
        );
      }
      return dedupeByGregorian(out);
    }

    const out: ResolvedOccurrence[] = [];
    const startYear = input.traditional.year;
    const scanYears = Math.max(years, (input.repeatCount ?? 1) + 2);
    for (let ty = startYear; ty <= startYear + scanYears + 2; ty++) {
      out.push(
        ...resolveYearlyOccurrences({
          template: input.traditional,
          targetYear: ty,
          system,
          missingDay30: input.missingDay30,
          leapMonthRegular: input.leapMonthRegular,
          leapMonthEvent: input.leapMonthEvent,
        }),
      );
    }
    let limited = limitOccurrencesByRepeatEnd(out, input, system, {
      boundStartGregorian: startG,
    });
    if (startG) {
      const capYear = Number(startG.slice(0, 4)) + years - 1;
      limited = limited.filter(
        (o) => Number(o.gregorian.slice(0, 4)) <= capYear,
      );
    }
    return limited;
  }

  // monthlyTraditional
  if (kind === "never") {
    if (
      options?.fromGregorianYear != null &&
      options?.toGregorianYear != null
    ) {
      const fromY = options.fromGregorianYear;
      const toY = options.toGregorianYear;
      const spanYears = toY - fromY + 3;
      const seed = { year: fromY - 1, month: 1, isLeapMonth: false };
      const raw = expandMonthlyFromStart(
        input.traditional.day,
        seed,
        system,
        spanYears,
        input.missingDay30 ?? "advance29",
      );
      return raw.filter((o) => {
        const y = Number(o.gregorian.slice(0, 4));
        return y >= fromY && y <= toY;
      });
    }
    return expandMonthlyFromStart(
      input.traditional.day,
      input.traditional,
      system,
      years,
      input.missingDay30 ?? "advance29",
    );
  }

  const scanYears = Math.max(
    years,
    Math.ceil((input.repeatCount ?? 1) / 12) + 2,
  );
  const raw = expandMonthlyFromStart(
    input.traditional.day,
    input.traditional,
    system,
    scanYears,
    input.missingDay30 ?? "advance29",
  );
  let limited = limitOccurrencesByRepeatEnd(raw, input, system, {
    boundStartGregorian: startG,
  });
  if (startG) {
    const capYear = Number(startG.slice(0, 4)) + years - 1;
    limited = limited.filter(
      (o) => Number(o.gregorian.slice(0, 4)) <= capYear,
    );
  }
  return limited;
}

type UserEventLike = {
  repeat: "none" | "yearlyTraditional" | "monthlyTraditional";
  gregorianDate: string;
  traditionalYear: number;
  traditionalMonth: number;
  traditionalDay: number;
  isLeapMonth: boolean;
  missingDay30?: MissingDay30Rule;
  leapMonthRegular?: LeapMonthRegularRule;
  leapMonthEvent?: LeapMonthEventRule;
} & RepeatEndFields;

type MonthLengthFn = (
  year: number,
  month: number,
  isLeapMonth: boolean,
  system: CalendarSystem,
) => number;
type ToTraditionalFn = (
  ymd: string,
  system: CalendarSystem,
) => TraditionalDate;

function eventTemplate(ev: UserEventLike): TraditionalDate {
  return {
    year: ev.traditionalYear,
    month: ev.traditionalMonth,
    day: ev.traditionalDay,
    isLeapMonth: ev.isLeapMonth,
  };
}

function yearlyRules(ev: UserEventLike) {
  return {
    missingDay30: ev.missingDay30,
    leapMonthRegular: ev.leapMonthRegular,
    leapMonthEvent: ev.leapMonthEvent,
  };
}

function occurrenceIndexThrough(
  ev: UserEventLike,
  ymd: string,
  system: CalendarSystem,
  template: TraditionalDate,
): number {
  if (ymd < ev.gregorianDate) return -1;

  if (ev.repeat === "yearlyTraditional") {
    const startY = Number(ev.gregorianDate.slice(0, 4));
    const endY = Number(ymd.slice(0, 4));
    const occ = expandYearlyRange(template, system, startY, endY, {
      missingDay30: ev.missingDay30,
      leapMonthRegular: ev.leapMonthRegular,
      leapMonthEvent: ev.leapMonthEvent,
    }).filter(
      (o) => o.gregorian >= ev.gregorianDate && o.gregorian <= ymd,
    );
    return occ.findIndex((o) => o.gregorian === ymd);
  }

  if (ev.repeat !== "monthlyTraditional") return -1;

  const yearsNeeded = Math.max(
    1,
    Number(ymd.slice(0, 4)) - template.year + 2,
  );
  const occ = expandMonthlyFromStart(
    template.day,
    template,
    system,
    yearsNeeded,
    ev.missingDay30 ?? "advance29",
  ).filter((o) => o.gregorian >= ev.gregorianDate && o.gregorian <= ymd);
  return occ.findIndex((o) => o.gregorian === ymd);
}

/**
 * Reference hit-test (no cache). Kept for equivalence tests; calendar views
 * use {@link userEventOccursOnDate}, which must match this exactly.
 */
export function userEventOccursOnDateUncached(
  ev: UserEventLike,
  ymd: string,
  system: CalendarSystem,
  getMonthLength: MonthLengthFn,
  toTraditionalFn: ToTraditionalFn,
): boolean {
  if (ev.repeat === "none") return ev.gregorianDate === ymd;

  const kind = normalizeRepeatEnd(ev);
  const bounded = kind !== "never";
  if (bounded && ymd < ev.gregorianDate) return false;

  const template = eventTemplate(ev);

  if (ev.repeat === "yearlyTraditional") {
    const y = Number(ymd.slice(0, 4));
    const occ = expandYearlyRange(template, system, y, y, yearlyRules(ev));
    if (!occ.some((o) => o.gregorian === ymd)) return false;
  } else if (ev.repeat === "monthlyTraditional") {
    if (kind === "never") {
      const trad = toTraditionalFn(ymd, system);
      const dayMatch =
        trad.day === ev.traditionalDay ||
        (ev.traditionalDay === 30 &&
          trad.day ===
            getMonthLength(trad.year, trad.month, trad.isLeapMonth, system) &&
          (ev.missingDay30 ?? "advance29") === "advance29");
      return dayMatch;
    }
    const trad = toTraditionalFn(ymd, system);
    const resolved = resolveDayInMonthSlot(
      trad.year,
      trad.month,
      trad.isLeapMonth,
      ev.traditionalDay,
      system,
      ev.missingDay30 ?? "advance29",
    );
    if (!resolved || resolved.gregorian !== ymd) return false;
  } else {
    return false;
  }

  if (kind === "never") return true;

  if (kind === "untilDate") {
    const untilG = untilGregorianYmd(ev, system);
    if (!untilG) return true;
    return ymd <= untilG;
  }

  const index = occurrenceIndexThrough(ev, ymd, system, template);
  if (index < 0) return false;
  const n = Math.max(1, ev.repeatCount ?? 1);
  return index < n;
}

/** Insertion-order LRU map with a fixed capacity. */
class BoundedMap<K, V> {
  private readonly map = new Map<K, V>();
  constructor(private readonly max: number) {}

  get(key: K): V | undefined {
    if (!this.map.has(key)) return undefined;
    const value = this.map.get(key) as V;
    this.map.delete(key);
    this.map.set(key, value);
    return value;
  }

  set(key: K, value: V): void {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, value);
    while (this.map.size > this.max) {
      const oldest = this.map.keys().next().value as K;
      this.map.delete(oldest);
    }
  }

  clear(): void {
    this.map.clear();
  }

  get size(): number {
    return this.map.size;
  }
}

const MAX_CACHED_EVENTS = 128;
const MAX_YEARLY_YEAR_SLICES = 64;

type OccurrenceCacheEntry = {
  /** Lazy expandYearlyRange(y,y) results, keyed by Gregorian year. */
  yearlyByYear: BoundedMap<number, Set<string>>;
  /** First N occurrence dates for count-bounded repeats. */
  countDates?: Set<string>;
  /** Inclusive until Gregorian day for untilDate (null = unresolved/missing). */
  untilYmd?: string | null;
  untilResolved?: boolean;
};

const occurrenceCache = new BoundedMap<string, OccurrenceCacheEntry>(
  MAX_CACHED_EVENTS,
);

/** Test helper: drop all cached occurrence data. */
export function clearUserEventOccurrenceCache(): void {
  occurrenceCache.clear();
}

function occurrenceCacheKey(
  ev: UserEventLike,
  system: CalendarSystem,
): string {
  const kind = normalizeRepeatEnd(ev);
  return [
    system,
    ev.repeat,
    ev.traditionalYear,
    ev.traditionalMonth,
    ev.traditionalDay,
    ev.isLeapMonth ? 1 : 0,
    ev.gregorianDate,
    ev.missingDay30 ?? "advance29",
    ev.leapMonthRegular ?? "regularOnly",
    ev.leapMonthEvent ?? "preferLeap",
    kind,
    kind === "count" ? String(Math.max(1, ev.repeatCount ?? 1)) : "",
    kind === "untilDate"
      ? [
          ev.repeatUntilYear ?? "",
          ev.repeatUntilMonth ?? "",
          ev.repeatUntilDay ?? "",
          ev.repeatUntilIsLeapMonth ? 1 : 0,
        ].join(",")
      : "",
  ].join("|");
}

function getOccurrenceCacheEntry(
  ev: UserEventLike,
  system: CalendarSystem,
): OccurrenceCacheEntry {
  const key = occurrenceCacheKey(ev, system);
  let entry = occurrenceCache.get(key);
  if (!entry) {
    entry = {
      yearlyByYear: new BoundedMap(MAX_YEARLY_YEAR_SLICES),
    };
    occurrenceCache.set(key, entry);
  }
  return entry;
}

function yearlyDatesInGregorianYear(
  ev: UserEventLike,
  system: CalendarSystem,
  year: number,
  entry: OccurrenceCacheEntry,
): Set<string> {
  const cached = entry.yearlyByYear.get(year);
  if (cached) return cached;
  const occ = expandYearlyRange(
    eventTemplate(ev),
    system,
    year,
    year,
    yearlyRules(ev),
  );
  const set = new Set(occ.map((o) => o.gregorian));
  entry.yearlyByYear.set(year, set);
  return set;
}

function countOccurrenceDates(
  ev: UserEventLike,
  system: CalendarSystem,
  entry: OccurrenceCacheEntry,
): Set<string> {
  if (entry.countDates) return entry.countDates;
  const n = Math.max(1, ev.repeatCount ?? 1);
  const template = eventTemplate(ev);

  if (ev.repeat === "yearlyTraditional") {
    const startY = Number(ev.gregorianDate.slice(0, 4));
    // Grow until N hits (leap / day-30 skip can omit years).
    let span = n + 40;
    let occ: ResolvedOccurrence[] = [];
    while (span <= 240) {
      occ = expandYearlyRange(
        template,
        system,
        startY,
        startY + span,
        yearlyRules(ev),
      ).filter((o) => o.gregorian >= ev.gregorianDate);
      if (occ.length >= n) break;
      span = Math.min(240, span * 2);
    }
    entry.countDates = new Set(occ.slice(0, n).map((o) => o.gregorian));
    return entry.countDates;
  }

  // Grow the scan window until we collect N hits (day-30 skip can omit months).
  let yearsNeeded = Math.max(2, Math.ceil(n / 12) + 3);
  let occ: ResolvedOccurrence[] = [];
  while (yearsNeeded <= 240) {
    occ = expandMonthlyFromStart(
      template.day,
      template,
      system,
      yearsNeeded,
      ev.missingDay30 ?? "advance29",
    ).filter((o) => o.gregorian >= ev.gregorianDate);
    if (occ.length >= n) break;
    yearsNeeded = Math.min(240, yearsNeeded * 2);
  }
  entry.countDates = new Set(occ.slice(0, n).map((o) => o.gregorian));
  return entry.countDates;
}

function cachedUntilYmd(
  ev: UserEventLike,
  system: CalendarSystem,
  entry: OccurrenceCacheEntry,
): string | null {
  if (!entry.untilResolved) {
    entry.untilYmd = untilGregorianYmd(ev, system);
    entry.untilResolved = true;
  }
  return entry.untilYmd ?? null;
}

/**
 * Whether a user event should appear on Gregorian `ymd` in calendar views.
 *
 * Unbounded (`never`) keeps today's behavior, including occurrences before the
 * stored start date. Bounded ends (count / untilDate) start at the chosen
 * start date and stop according to the end rule.
 *
 * Yearly expansions and count membership are cached per event (bounded LRU)
 * so month grids do not re-run expandYearlyRange / occurrenceIndexThrough
 * for every day cell.
 */
export function userEventOccursOnDate(
  ev: UserEventLike,
  ymd: string,
  system: CalendarSystem,
  getMonthLength: MonthLengthFn,
  toTraditionalFn: ToTraditionalFn,
): boolean {
  if (ev.repeat === "none") return ev.gregorianDate === ymd;

  const kind = normalizeRepeatEnd(ev);
  const bounded = kind !== "never";
  if (bounded && ymd < ev.gregorianDate) return false;

  // Monthly never: already O(traditional day match); no yearly expand.
  if (ev.repeat === "monthlyTraditional" && kind === "never") {
    const trad = toTraditionalFn(ymd, system);
    return (
      trad.day === ev.traditionalDay ||
      (ev.traditionalDay === 30 &&
        trad.day ===
          getMonthLength(trad.year, trad.month, trad.isLeapMonth, system) &&
        (ev.missingDay30 ?? "advance29") === "advance29")
    );
  }

  const entry = getOccurrenceCacheEntry(ev, system);

  if (kind === "count") {
    return countOccurrenceDates(ev, system, entry).has(ymd);
  }

  if (ev.repeat === "yearlyTraditional") {
    const y = Number(ymd.slice(0, 4));
    if (!yearlyDatesInGregorianYear(ev, system, y, entry).has(ymd)) {
      return false;
    }
    if (kind === "never") return true;
    const untilG = cachedUntilYmd(ev, system, entry);
    if (!untilG) return true;
    return ymd <= untilG;
  }

  if (ev.repeat === "monthlyTraditional") {
    // untilDate: same resolveDayInMonthSlot path as uncached (already cheap).
    const trad = toTraditionalFn(ymd, system);
    const resolved = resolveDayInMonthSlot(
      trad.year,
      trad.month,
      trad.isLeapMonth,
      ev.traditionalDay,
      system,
      ev.missingDay30 ?? "advance29",
    );
    if (!resolved || resolved.gregorian !== ymd) return false;
    const untilG = cachedUntilYmd(ev, system, entry);
    if (!untilG) return true;
    return ymd <= untilG;
  }

  return false;
}

/**
 * Occurrences for a one-shot system-calendar import (and matching ICS).
 * Always starts from the event's chosen traditional date. Bounded ends stop
 * earlier; the `years` window remains the upper bound. Missing end fields
 * behave as never.
 */
export function expandSystemSyncOccurrences(
  input: {
    traditional: TraditionalDate;
    repeat: "none" | "yearlyTraditional" | "monthlyTraditional";
    gregorianDate?: string;
    missingDay30?: MissingDay30Rule;
    leapMonthRegular?: LeapMonthRegularRule;
    leapMonthEvent?: LeapMonthEventRule;
  } & RepeatEndFields,
  system: CalendarSystem,
  years = 10,
): ResolvedOccurrence[] {
  if (input.repeat === "none") {
    return expandSystemSyncOccurrencesUnbounded(input, system, years);
  }
  if (!isBoundedRepeatEnd(input)) {
    return expandSystemSyncOccurrencesUnbounded(input, system, years);
  }
  return expandRepeatingWithEnd(
    {
      traditional: input.traditional,
      repeat: input.repeat,
      gregorianDate: input.gregorianDate,
      missingDay30: input.missingDay30,
      leapMonthRegular: input.leapMonthRegular,
      leapMonthEvent: input.leapMonthEvent,
      repeatEnd: input.repeatEnd,
      repeatCount: input.repeatCount,
      repeatUntilYear: input.repeatUntilYear,
      repeatUntilMonth: input.repeatUntilMonth,
      repeatUntilDay: input.repeatUntilDay,
      repeatUntilIsLeapMonth: input.repeatUntilIsLeapMonth,
    },
    system,
    { years },
  );
}
