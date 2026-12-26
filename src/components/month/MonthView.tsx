"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/app/providers";
import {
  daysInTraditionalMonth,
  formatGregorianMonthLabel,
  formatMonthSectionTitle,
  formatTraditionalDayCell,
  formatYearStemBranch,
  monthTitleParts,
  monthsInTraditionalYear,
  todayInSystem,
  toTraditional,
  weekdayShortParts,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { cn } from "@/lib/cn";
import {
  parseTraditionalMonthKey,
  pickVisibleMonthKey,
  sameTraditionalMonth,
  traditionalMonthKey,
  type TraditionalMonthKey,
} from "@/lib/month-scroll";

interface MonthViewProps {
  onOpenDay: (ymd: string) => void;
  onOpenDetail: (ymd: string, id: string) => void;
  onVisibleMonthChange?: (month: TraditionalMonthKey) => void;
  scrollToken?: number;
}

export function MonthView({
  onOpenDay,
  onOpenDetail,
  onVisibleMonthChange,
  scrollToken,
}: MonthViewProps) {
  const { settings, locale, t, events, selectedYmd, focusTraditional, setFocusTraditional } =
    useApp();
  const system = settings.calendarSystem;
  const today = todayInSystem(system);
  const todayTrad = toTraditional(today, system, locale);
  const scrollRef = useRef<HTMLDivElement>(null);
  const todayEl = useRef<HTMLButtonElement>(null);
  const focusSectionRef = useRef<HTMLElement | null>(null);
  const programmaticScrollRef = useRef(false);
  const visibleRef = useRef<TraditionalMonthKey | null>(null);
  const onVisibleMonthChangeRef = useRef(onVisibleMonthChange);
  onVisibleMonthChangeRef.current = onVisibleMonthChange;

  const center: TraditionalMonthKey = focusTraditional ?? {
    year: todayTrad.year,
    month: todayTrad.month,
    isLeapMonth: todayTrad.isLeapMonth,
  };

  const [visibleMonth, setVisibleMonth] = useState<TraditionalMonthKey>(center);

  const blocks = useMemo(() => {
    // previous 2, current, next 3 traditional months
    const allYears = [center.year - 1, center.year, center.year + 1];
    const flat: TraditionalMonthKey[] = [];
    for (const y of allYears) {
      for (const m of monthsInTraditionalYear(y, system)) {
        flat.push({ year: y, ...m });
      }
    }
    const idx = flat.findIndex(
      (m) =>
        m.year === center.year &&
        m.month === center.month &&
        m.isLeapMonth === center.isLeapMonth,
    );
    const start = Math.max(0, idx - 2);
    return flat.slice(start, start + 6);
  }, [center.year, center.month, center.isLeapMonth, system]);

  function publishVisible(next: TraditionalMonthKey) {
    if (visibleRef.current && sameTraditionalMonth(visibleRef.current, next)) {
      return;
    }
    visibleRef.current = next;
    setVisibleMonth(next);
    onVisibleMonthChangeRef.current?.(next);
  }

  function syncVisibleFromScroll() {
    if (programmaticScrollRef.current) return;
    const root = scrollRef.current;
    if (!root) return;
    const rootRect = root.getBoundingClientRect();
    const sectionEls = Array.from(
      root.querySelectorAll<HTMLElement>("[data-month-key]"),
    );
    const sections = sectionEls.map((el) => {
      const rect = el.getBoundingClientRect();
      return {
        key: el.dataset.monthKey ?? "",
        top: rect.top,
        bottom: rect.bottom,
      };
    });
    const stickies = sectionEls.map((el) => {
      const label = el.querySelector<HTMLElement>(".month-sticky-label");
      const rect = (label ?? el).getBoundingClientRect();
      return { key: el.dataset.monthKey ?? "", top: rect.top };
    });
    const key = pickVisibleMonthKey(
      sections,
      rootRect.top,
      rootRect.bottom,
      stickies,
    );
    const parsed = parseTraditionalMonthKey(key);
    if (parsed) publishVisible(parsed);
  }

  // Keep header aligned with navigation target (Today / Year → month).
  useEffect(() => {
    publishVisible(center);
    programmaticScrollRef.current = true;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let releaseId: ReturnType<typeof setTimeout> | undefined;

    const frame = requestAnimationFrame(() => {
      const preferToday =
        sameTraditionalMonth(center, {
          year: todayTrad.year,
          month: todayTrad.month,
          isLeapMonth: todayTrad.isLeapMonth,
        }) && todayEl.current;
      if (preferToday) {
        // Prefer start so the focused month owns the top band (header sync).
        todayEl.current?.scrollIntoView({
          block: "center",
          behavior: scrollToken ? "smooth" : "auto",
        });
      } else {
        focusSectionRef.current?.scrollIntoView({
          block: "start",
          behavior: scrollToken ? "smooth" : "auto",
        });
      }
      // Hold chrome on the navigation target until smooth scroll settles, then
      // re-sync from geometry (should still match after area-based picking).
      const holdMs = scrollToken ? 650 : 120;
      timeoutId = setTimeout(() => {
        publishVisible(center);
        programmaticScrollRef.current = false;
        releaseId = setTimeout(() => syncVisibleFromScroll(), 50);
      }, holdMs);
    });

    return () => {
      cancelAnimationFrame(frame);
      if (timeoutId) clearTimeout(timeoutId);
      if (releaseId) clearTimeout(releaseId);
    };
    // Intentionally keyed to navigation token + focus month, not every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollToken, center.year, center.month, center.isLeapMonth]);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        syncVisibleFromScroll();
      });
    };

    root.addEventListener("scroll", onScroll, { passive: true });
    // Initial sync after layout (covers first paint without scrollToken).
    const boot = requestAnimationFrame(() => syncVisibleFromScroll());

    const sectionEls = root.querySelectorAll<HTMLElement>("[data-month-key]");
    const observer = new IntersectionObserver(
      () => {
        syncVisibleFromScroll();
      },
      {
        root,
        // Top band under sticky month label (~36–44px); ignore lower 55%.
        rootMargin: "-4px 0px -55% 0px",
        threshold: [0, 0.15, 0.35, 0.55, 0.75, 1],
      },
    );
    sectionEls.forEach((el) => observer.observe(el));

    return () => {
      root.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(boot);
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
    };
    // Re-bind when the rendered month window changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocks]);

  const sideBySide = settings.hanziSideBySide;
  const weekdays = [0, 1, 2, 3, 4, 5, 6].map((i) =>
    weekdayShortParts(
      i,
      t(`weekdayShort.${i}` as "weekdayShort.0"),
      locale,
      sideBySide,
    ),
  );

  const headerMonth = monthTitleParts(
    visibleMonth.month,
    visibleMonth.isLeapMonth,
    locale,
    sideBySide,
  );
  const yearLabel = formatYearStemBranch(visibleMonth.year, locale, sideBySide);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-4 pb-1">
        <div className="text-[28px] font-bold tracking-tight">
          {headerMonth.primary}
          {headerMonth.hanzi ? (
            <span className="font-semibold text-[color:var(--foreground-secondary)]">
              {" "}
              · {headerMonth.hanzi}
            </span>
          ) : null}
        </div>
        <div className="mt-1 grid grid-cols-7 text-center text-[12px] text-[color:var(--foreground-secondary)]">
          {weekdays.map((w, i) => (
            <div key={i} className="flex flex-col items-center leading-tight">
              <span>{w.primary}</span>
              {w.hanzi ? (
                <span className="text-[10px] opacity-80">{w.hanzi}</span>
              ) : null}
            </div>
          ))}
        </div>
      </div>
      <div
        ref={scrollRef}
        className="calendar-scroll scroll-touch min-h-0 flex-1 overflow-y-auto px-2 pb-4"
      >
        {blocks.map((block) => {
          const days = daysInTraditionalMonth(
            block.year,
            block.month,
            block.isLeapMonth,
            system,
          );
          if (days.length === 0) return null;
          const firstDow = (() => {
            const g = days[0].gregorian;
            const dt = new Date(Date.UTC(g.year, g.month - 1, g.day));
            // Monday=0
            return (dt.getUTCDay() + 6) % 7;
          })();
          const monthKey = traditionalMonthKey(block);
          const isFocusBlock = sameTraditionalMonth(block, center);
          return (
            <section
              key={monthKey}
              ref={isFocusBlock ? focusSectionRef : undefined}
              data-month-key={monthKey}
              className="mb-3"
            >
              <div className="month-sticky-label sticky top-0 z-10 mb-1 px-2 py-1.5">
                <div className="text-[15px] font-bold text-[color:var(--accent)]">
                  {formatMonthSectionTitle(
                    block.year,
                    block.month,
                    block.isLeapMonth,
                    locale,
                    sideBySide,
                  )}
                </div>
              </div>
              <div className="grid grid-cols-7 gap-y-1">
                {Array.from({ length: firstDow }).map((_, i) => (
                  <div key={`pad-${i}`} />
                ))}
                {days.map(({ gregorian, traditional }) => {
                  const ymd = gregorian.date;
                  const isToday = ymd === today;
                  const allDayItems = itemsForGregorianDate(
                    ymd,
                    system,
                    locale,
                    settings,
                    events,
                  );
                  const dayItems = allDayItems.slice(0, 3);
                  const overflow = allDayItems.length - 3;
                  const gLabel =
                    gregorian.day === 1
                      ? formatGregorianMonthLabel(gregorian.month, locale)
                      : String(gregorian.day);
                  return (
                    <button
                      key={ymd}
                      ref={isToday ? todayEl : undefined}
                      type="button"
                      onClick={() => {
                        setFocusTraditional({
                          year: traditional.year,
                          month: traditional.month,
                          isLeapMonth: traditional.isLeapMonth,
                        });
                        onOpenDay(ymd);
                      }}
                      className="flex min-h-[88px] flex-col items-center px-0.5 py-1 text-center"
                    >
                      <div
                        className={cn(
                          "flex h-[42px] w-[42px] flex-col items-center justify-center",
                          isToday && "today-circle",
                        )}
                      >
                        <span className="text-[15px] font-semibold leading-none">
                          {formatTraditionalDayCell(traditional.day, locale)}
                        </span>
                        <span
                          className={cn(
                            "mt-0.5 text-[10px] leading-none",
                            isToday
                              ? "text-white/90"
                              : "text-[color:var(--foreground-secondary)]",
                            gregorian.day === 1 && "underline-month",
                          )}
                        >
                          {gLabel}
                        </span>
                      </div>
                      <div className="mt-0.5 flex w-full min-w-0 flex-col gap-0.5">
                        {dayItems.map((item) => (
                          <div
                            key={item.id}
                            className="event-pill month-event-pill"
                            style={{ borderLeftColor: item.color }}
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenDetail(ymd, item.id);
                            }}
                          >
                            <span className="min-w-0 truncate">{item.title}</span>
                          </div>
                        ))}
                        {overflow > 0 && (
                          <div className="text-[10px] text-[color:var(--foreground-secondary)]">
                            +{overflow}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
        <div className="px-2 py-4 text-center text-[12px] text-[color:var(--foreground-secondary)]">
          {yearLabel}
        </div>
      </div>
      {/* keep selectedYmd referenced for future highlight */}
      <span className="hidden">{selectedYmd}</span>
    </div>
  );
}
