"use client";

import { useMemo, useRef, useEffect } from "react";
import { useApp } from "@/app/providers";
import {
  daysInTraditionalMonth,
  formatMonthTitle,
  formatTraditionalDay,
  formatYearViewTitle,
  monthsInTraditionalYear,
  todayInSystem,
  toTraditional,
} from "@/lib/calendar-engine";
import { cn } from "@/lib/cn";

interface YearViewProps {
  onOpenMonth: (year: number, month: number, isLeapMonth: boolean) => void;
  scrollToken?: number;
}

export function YearView({ onOpenMonth, scrollToken }: YearViewProps) {
  const { settings, locale } = useApp();
  const system = settings.calendarSystem;
  const sideBySide = settings.hanziSideBySide;
  const today = todayInSystem(system);
  const todayTrad = toTraditional(today, system, locale);
  const todayRef = useRef<HTMLButtonElement>(null);

  const years = useMemo(() => {
    const y = todayTrad.year;
    return [y - 1, y, y + 1];
  }, [todayTrad.year]);

  useEffect(() => {
    todayRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [scrollToken]);

  return (
    <div className="calendar-scroll scroll-touch min-h-0 flex-1 overflow-y-auto px-3 pb-6">
      {years.map((year) => {
        const months = monthsInTraditionalYear(year, system);
        return (
          <section key={year} className="mb-8">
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
                  return (dt.getUTCDay() + 6) % 7;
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
                    <div className="grid grid-cols-7 gap-px text-center text-[9px] text-[color:var(--foreground-secondary)]">
                      {Array.from({ length: firstDow }).map((_, i) => (
                        <div key={`p-${i}`} />
                      ))}
                      {days.map(({ gregorian, traditional }) => {
                        const isToday = gregorian.date === today;
                        const isG1 = gregorian.day === 1;
                        return (
                          <div
                            key={gregorian.date}
                            className={cn(
                              "leading-tight",
                              isToday &&
                                "rounded-full bg-[color:var(--accent)] font-semibold text-white",
                              isG1 && !isToday && "underline-month text-[color:var(--accent)]",
                            )}
                          >
                            {formatTraditionalDay(traditional.day, locale).slice(0, 2)}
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
