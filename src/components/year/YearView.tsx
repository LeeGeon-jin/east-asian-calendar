"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useApp } from "@/app/providers";
import {
  daysInTraditionalMonth,
  formatMonthTitle,
  formatTraditionalDayCell,
  formatYearViewTitle,
  isWeekendUtcDay,
  leadingEmptyCount,
  monthsInTraditionalYear,
  todayInSystem,
  toTraditional,
  weekdayColumnOrder,
  weekdayShortParts,
} from "@/lib/calendar-engine";
import { cn } from "@/lib/cn";
import {
  appendYears,
  buildYearWindow,
  prependYears,
} from "@/lib/month-scroll";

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
  const weekStart = settings.weekStart;
  const today = todayInSystem(system);
  const todayTrad = toTraditional(today, system, locale);
  const todayRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const expandingRef = useRef(false);
  const programmaticScrollRef = useRef(false);

  const weekdays = weekdayColumnOrder(weekStart).map((i) => {
    const parts = weekdayShortParts(
      i,
      t(`weekdayShort.${i}` as "weekdayShort.0"),
      locale,
      sideBySide,
    );
    const utcDay = i === 6 ? 0 : i + 1;
    return { ...parts, utcDay };
  });

  const [years, setYears] = useState<number[]>(() =>
    buildYearWindow(todayTrad.year, 1, 1),
  );

  useEffect(() => {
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
      const prevHeight = root.scrollHeight;
      const prevTop = root.scrollTop;
      setYears((prev) => {
        const next = prependYears(prev, EXPAND_CHUNK);
        if (next === prev || next.length === prev.length) {
          expandingRef.current = false;
          return prev;
        }
        requestAnimationFrame(() => {
          const el = scrollRef.current;
          if (el) {
            el.scrollTop = prevTop + (el.scrollHeight - prevHeight);
          }
          expandingRef.current = false;
        });
        return next;
      });
    } else {
      setYears((prev) => {
        const next = appendYears(prev, EXPAND_CHUNK);
        requestAnimationFrame(() => {
          expandingRef.current = false;
        });
        return next;
      });
    }
  }, []);

  useEffect(() => {
    programmaticScrollRef.current = true;
    const frame = requestAnimationFrame(() => {
      todayRef.current?.scrollIntoView({
        block: "center",
        behavior: scrollToken ? "smooth" : "auto",
      });
      const holdMs = scrollToken ? 650 : 120;
      setTimeout(() => {
        programmaticScrollRef.current = false;
      }, holdMs);
    });
    return () => cancelAnimationFrame(frame);
  }, [scrollToken, years]);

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
                const firstDow = (() => {
                  if (!days[0]) return 0;
                  const g = days[0].gregorian;
                  const dt = new Date(Date.UTC(g.year, g.month - 1, g.day));
                  return leadingEmptyCount(dt.getUTCDay(), weekStart);
                })();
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
                      {weekdays.map((w, i) => (
                        <div
                          key={i}
                          className={cn(
                            "leading-tight",
                            w.utcDay === 6 &&
                              "text-[color:var(--weekend-saturday)]",
                            w.utcDay === 0 &&
                              "text-[color:var(--weekend-sunday)]",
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
                        const utcDay = new Date(
                          Date.UTC(
                            gregorian.year,
                            gregorian.month - 1,
                            gregorian.day,
                          ),
                        ).getUTCDay();
                        const weekend = isWeekendUtcDay(utcDay);
                        return (
                          <div
                            key={gregorian.date}
                            className={cn(
                              "leading-tight",
                              isToday &&
                                "rounded-full bg-[color:var(--accent)] font-semibold text-white",
                              isG1 &&
                                !isToday &&
                                "underline-month text-[color:var(--accent)]",
                              !isToday &&
                                !isG1 &&
                                weekend &&
                                utcDay === 6 &&
                                "text-[color:var(--weekend-saturday)]",
                              !isToday &&
                                !isG1 &&
                                weekend &&
                                utcDay === 0 &&
                                "text-[color:var(--weekend-sunday)]",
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
