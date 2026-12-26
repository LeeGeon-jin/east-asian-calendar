"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useApp } from "@/app/providers";
import {
  daysInTraditionalMonth,
  formatMonthTitle,
  formatTraditionalDayCell,
  formatYearViewTitle,
  mondayBasedWeekday,
  monthsInTraditionalYear,
  todayInSystem,
  toTraditional,
  weekdayShortParts,
} from "@/lib/calendar-engine";
import { cn } from "@/lib/cn";
import { getEnabledPackFestivals, matchesPackFestival } from "@/lib/festivals";
import {
  appendYears,
  buildYearWindow,
  prependYears,
} from "@/lib/month-scroll";
import {
  isWeekendMondayIndex,
  leadingBlankCount,
  weekdayOrder,
} from "@/lib/week-start";

interface YearViewProps {
  onOpenMonth: (year: number, month: number, isLeapMonth: boolean) => void;
  scrollToken?: number;
}

const EXPAND_CHUNK = 2;
const EDGE_PX = 280;

export function YearView({ onOpenMonth, scrollToken }: YearViewProps) {
  const { settings, locale, t } = useApp();
  const system = settings.calendarSystem;
  const sideBySide = settings.hanziSideBySide;
  const packFestivals = getEnabledPackFestivals(settings);
  const weekStart = settings.weekStart;
  const weekHeader = weekdayOrder(weekStart).map((dow) => ({
    dow,
    ...weekdayShortParts(
      dow,
      t(`weekdayShort.${dow}` as "weekdayShort.0"),
      locale,
      sideBySide,
    ),
  }));
  const today = todayInSystem(system);
  const todayTrad = toTraditional(today, system, locale);
  const todayRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const expandingRef = useRef(false);
  const programmaticScrollRef = useRef(false);
  // True after mount / Today navigation; cleared only after scrollIntoView runs
  // (survives Strict Mode effect re-mount).
  const pendingFocusScrollRef = useRef(true);
  const pendingPrependRef = useRef<{ prevHeight: number; prevTop: number } | null>(
    null,
  );
  const scrollTokenRef = useRef(scrollToken);
  scrollTokenRef.current = scrollToken;

  const [years, setYears] = useState<number[]>(() =>
    buildYearWindow(todayTrad.year, 1, 1),
  );

  useEffect(() => {
    pendingFocusScrollRef.current = true;
    setYears(buildYearWindow(todayTrad.year, 1, 1));
  }, [scrollToken, todayTrad.year]);

  const expandIfNeeded = useCallback(() => {
    if (programmaticScrollRef.current || expandingRef.current) return;
    const root = scrollRef.current;
    if (!root) return;
    const { scrollTop, scrollHeight, clientHeight } = root;
    const nearTop = scrollTop < EDGE_PX;
    const nearBottom = scrollTop + clientHeight > scrollHeight - EDGE_PX;
    if (!nearTop && !nearBottom) return;

    expandingRef.current = true;
    if (nearTop) {
      pendingPrependRef.current = {
        prevHeight: root.scrollHeight,
        prevTop: root.scrollTop,
      };
      setYears((prev) => {
        const next = prependYears(prev, EXPAND_CHUNK);
        if (next === prev || next.length === prev.length) {
          pendingPrependRef.current = null;
          expandingRef.current = false;
          return prev;
        }
        return next;
      });
    } else {
      setYears((prev) => {
        const next = appendYears(prev, EXPAND_CHUNK);
        if (next === prev || next.length === prev.length) {
          expandingRef.current = false;
          return prev;
        }
        return next;
      });
    }
  }, []);

  // Preserve scroll position after prepending years (before paint).
  useLayoutEffect(() => {
    const pending = pendingPrependRef.current;
    if (pending) {
      const el = scrollRef.current;
      if (el) {
        el.scrollTop = pending.prevTop + (el.scrollHeight - pending.prevHeight);
      }
      pendingPrependRef.current = null;
    }
    if (expandingRef.current) {
      expandingRef.current = false;
    }
  }, [years]);

  // Scroll to today only on intentional navigation — never on infinite-scroll expand.
  useEffect(() => {
    if (!pendingFocusScrollRef.current) return;

    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    programmaticScrollRef.current = true;
    const token = scrollTokenRef.current;
    const frame = requestAnimationFrame(() => {
      if (cancelled) return;
      pendingFocusScrollRef.current = false;
      todayRef.current?.scrollIntoView({
        block: "center",
        behavior: token ? "smooth" : "auto",
      });
      const holdMs = token ? 650 : 120;
      timeoutId = setTimeout(() => {
        if (!cancelled) programmaticScrollRef.current = false;
      }, holdMs);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      if (timeoutId) clearTimeout(timeoutId);
      programmaticScrollRef.current = false;
    };
  }, [years]);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        expandIfNeeded();
      });
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    const boot = requestAnimationFrame(() => expandIfNeeded());
    return () => {
      root.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(boot);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [years, expandIfNeeded]);

  return (
    <div
      ref={scrollRef}
      className="calendar-scroll scroll-touch min-h-0 flex-1 overflow-y-auto px-3 pb-6"
    >
      {years.map((year) => {
        const months = monthsInTraditionalYear(year, system);
        return (
          <section key={year} data-year={year} className="mb-8">
            <div className="mb-1 text-center">
              <h2 className="text-[28px] font-bold leading-tight tracking-tight text-[color:var(--accent)] sm:text-[32px]">
                {formatYearViewTitle(year, locale, sideBySide)}
              </h2>
              <div className="mt-1 text-[12px] text-[color:var(--foreground-secondary)]">
                — {formatMonthTitle(1, false, locale, sideBySide)} ·{" "}
                {months.length === 13 ? "13" : "12"} —
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {months.map((m) => {
                const days = daysInTraditionalMonth(
                  year,
                  m.month,
                  m.isLeapMonth,
                  system,
                );
                const firstDow = days[0]
                  ? leadingBlankCount(days[0].gregorian.date, weekStart)
                  : 0;
                const isCurrent =
                  year === todayTrad.year &&
                  m.month === todayTrad.month &&
                  m.isLeapMonth === todayTrad.isLeapMonth;
                return (
                  <button
                    key={`${year}-${m.month}-${m.isLeapMonth}`}
                    ref={isCurrent ? todayRef : undefined}
                    type="button"
                    onClick={() => onOpenMonth(year, m.month, m.isLeapMonth)}
                    className="rounded-xl p-2 text-left hover:bg-[color:var(--event-pill-bg)]"
                  >
                    <div className="mb-1 truncate whitespace-nowrap text-[12px] font-semibold leading-tight sm:text-[13px]">
                      {formatMonthTitle(m.month, m.isLeapMonth, locale, sideBySide)}
                    </div>
                    <div className="mb-0.5 grid grid-cols-7 gap-px text-center text-[8px] text-[color:var(--foreground-secondary)]">
                      {weekHeader.map((w) => (
                        <div
                          key={w.dow}
                          className={cn(
                            "leading-tight",
                            isWeekendMondayIndex(w.dow) &&
                              "text-[color:var(--accent)]",
                          )}
                        >
                          {w.primary}
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-px text-center text-[9px] text-[color:var(--foreground-secondary)]">
                      {Array.from({ length: firstDow }).map((_, i) => (
                        <div key={`p-${i}`} />
                      ))}
                      {days.map(({ gregorian, traditional }) => {
                        const isToday = gregorian.date === today;
                        const isG1 = gregorian.day === 1;
                        const weekend = isWeekendMondayIndex(
                          mondayBasedWeekday(gregorian.date),
                        );
                        const dayPacks = packFestivals.filter((f) =>
                          matchesPackFestival(f, traditional, days.length),
                        );
                        return (
                          <div
                            key={gregorian.date}
                            title={
                              dayPacks.length
                                ? dayPacks.map((f) => f.titles[locale]).join(" · ")
                                : undefined
                            }
                            data-pack-festivals={
                              dayPacks.length
                                ? dayPacks.map((f) => f.id).join(" ")
                                : undefined
                            }
                            className={cn(
                              "leading-tight",
                              isToday &&
                                "rounded-full bg-[color:var(--accent)] font-semibold text-white",
                              isG1 && !isToday && "underline-month text-[color:var(--accent)]",
                              !isToday &&
                                !isG1 &&
                                weekend &&
                                "text-[color:var(--accent)]",
                            )}
                          >
                            {formatTraditionalDayCell(traditional.day, locale)}
                            {packFestivals.length > 0 && (
                              <span
                                className="flex h-[4px] items-center justify-center gap-px"
                                aria-hidden="true"
                              >
                                {dayPacks.map((f) => (
                                  <span
                                    key={f.id}
                                    className="h-[3px] w-[3px] shrink-0 rounded-full"
                                    style={{ backgroundColor: f.color }}
                                  />
                                ))}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
