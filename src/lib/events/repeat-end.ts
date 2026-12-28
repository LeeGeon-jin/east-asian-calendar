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
 * Whether a user event should appear on Gregorian `ymd` in calendar views.
 *
 * Unbounded (`never`) keeps today's behavior, including occurrences before the
 * stored start date. Bounded ends (count / untilDate) start at the chosen
 * start date and stop according to the end rule.
 */
export function userEventOccursOnDate(
  ev: UserEventLike,
  ymd: string,
  system: CalendarSystem,
  getMonthLength: (
    year: number,
    month: number,
    isLeapMonth: boolean,
    system: CalendarSystem,
  ) => number,
  toTraditionalFn: (ymd: string, system: CalendarSystem) => TraditionalDate,
): boolean {
  if (ev.repeat === "none") return ev.gregorianDate === ymd;

  const kind = normalizeRepeatEnd(ev);
  const bounded = kind !== "never";
  if (bounded && ymd < ev.gregorianDate) return false;

  const template: TraditionalDate = {
    year: ev.traditionalYear,
    month: ev.traditionalMonth,
    day: ev.traditionalDay,
    isLeapMonth: ev.isLeapMonth,
  };

  if (ev.repeat === "yearlyTraditional") {
    const y = Number(ymd.slice(0, 4));
    const occ = expandYearlyRange(template, system, y, y, {
      missingDay30: ev.missingDay30,
      leapMonthRegular: ev.leapMonthRegular,
      leapMonthEvent: ev.leapMonthEvent,
    });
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
