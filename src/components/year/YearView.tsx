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
import {
  appendYears,
  buildYearWindow,
  prependYears,
  scrollDeltaToChild,
  yearViewScrollTarget,
} from "@/lib/month-scroll";
import {
  isWeekendMondayIndex,
  leadingBlankCount,
  weekdayOrder,
} from "@/lib/week-start";

interface YearViewProps {
  onOpenMonth: (year: number, month: number, isLeapMonth: boolean) => void;
  /** Traditional year shown on month-view back chrome; centers YearView. */
  focusYear: number;
  scrollToken?: number;
}

const EXPAND_CHUNK = 2;
const EDGE_PX = 280;
/** Hold expand/scroll guards after focus positioning (always instant, never smooth). */
const FOCUS_HOLD_MS = 180;

export function YearView({ onOpenMonth, focusYear, scrollToken }: YearViewProps) {
  const { settings, locale, t } = useApp();
  const system = settings.calendarSystem;
  const sideBySide = settings.hanziSideBySide;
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
  const focusYearRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const expandingRef = useRef(false);
  const programmaticScrollRef = useRef(false);
  // True after mount / intentional nav; cleared after focus scrollTop is applied
  // (survives Strict Mode effect re-mount).
  const pendingFocusScrollRef = useRef(true);
  const pendingPrependRef = useRef<{ prevHeight: number; prevTop: number } | null>(
    null,
  );
  const focusYearScrollRef = useRef(focusYear);
  focusYearScrollRef.current = focusYear;

  const [years, setYears] = useState<number[]>(() =>
    buildYearWindow(focusYear, 1, 1),
  );

  useEffect(() => {
    // Always a new array, so the layout effect re-applies the focus position.
    pendingFocusScrollRef.current = true;
    setYears(buildYearWindow(focusYear, 1, 1));
  }, [scrollToken, focusYear]);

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

  const applyFocusScrollTop = useCallback(() => {
    const root = scrollRef.current;
    if (!root) return false;
    const targetYear = focusYearScrollRef.current;
    const preferToday =
      yearViewScrollTarget(targetYear, todayTrad.year) === "today";
    const target = preferToday ? todayRef.current : focusYearRef.current;
    if (!target) return false;
    const rootRect = root.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const delta = scrollDeltaToChild(
      rootRect.top,
      root.clientHeight,
      targetRect.top,
      targetRect.height,
      preferToday ? "center" : "start",
    );
    if (delta !== 0) root.scrollTop += delta;
    return true;
  }, [todayTrad.year]);

  // Prepend restore + focus scrollTop in one layout pass (before paint).
  // Direct scrollTop, never scrollIntoView or smooth: if the scroll has not
  // landed when the guard clears, expandIfNeeded prepends and pins the earlier year.
  useLayoutEffect(() => {
    const pending = pendingPrependRef.current;
    if (pending) {
      const el = scrollRef.current;
      if (el) {
        el.scrollTop = pending.prevTop + (el.scrollHeight - pending.prevHeight);
      }
      pendingPrependRef.current = null;
      if (expandingRef.current) expandingRef.current = false;
      return;
    }
    if (expandingRef.current) {
      expandingRef.current = false;
    }

    if (!pendingFocusScrollRef.current) return;

    programmaticScrollRef.current = true;
    const applied = applyFocusScrollTop();
    if (applied) {
      pendingFocusScrollRef.current = false;
    }
    // Re-apply once after paint in case a late layout shifted geometry; still
    // instant (no smooth) so month→year back stays pinned on the focus year.
    const raf = requestAnimationFrame(() => {
      applyFocusScrollTop();
    });
    const timeoutId = setTimeout(() => {
      programmaticScrollRef.current = false;
      // A fast flick can hit the window edge while the guard ignores scroll
      // events; no further event would fire there, so check once on release.
      expandIfNeeded();
    }, FOCUS_HOLD_MS);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timeoutId);
      programmaticScrollRef.current = false;
    };
  }, [years, applyFocusScrollTop, expandIfNeeded]);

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
        const isFocusYear = year === focusYear;
        return (
          <section
            key={year}
            ref={isFocusYear ? focusYearRef : undefined}
            data-year={year}
            className="mb-8"
          >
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
                            "flex flex-col items-center leading-tight",
                            isWeekendMondayIndex(w.dow) &&
                              "text-[color:var(--accent)]",
                          )}
                        >
                          <span>{w.primary}</span>
                          {w.hanzi ? (
                            <span className="text-[7px] opacity-80">
                              {w.hanzi}
                            </span>
                          ) : null}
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
                        return (
                          <div
                            key={gregorian.date}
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
