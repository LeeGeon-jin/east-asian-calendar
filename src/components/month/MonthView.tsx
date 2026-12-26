"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useApp } from "@/app/providers";
import {
  daysInTraditionalMonth,
  formatGregorianMonthLabel,
  formatMonthSectionTitle,
  formatTraditionalDayCell,
  formatYearStemBranch,
  isWeekendUtcDay,
  leadingEmptyCount,
  monthTitleParts,
  todayInSystem,
  toTraditional,
  weekdayColumnOrder,
  weekdayShortParts,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { cn } from "@/lib/cn";
import {
  appendTraditionalMonths,
  buildTraditionalMonthWindow,
  parseTraditionalMonthKey,
  pickVisibleMonthKey,
  prependTraditionalMonths,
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

const EXPAND_CHUNK = 4;
const EDGE_PX = 320;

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
  const expandingRef = useRef(false);
  const visibleRef = useRef<TraditionalMonthKey | null>(null);
  const onVisibleMonthChangeRef = useRef(onVisibleMonthChange);
  onVisibleMonthChangeRef.current = onVisibleMonthChange;

  const center: TraditionalMonthKey = focusTraditional ?? {
    year: todayTrad.year,
    month: todayTrad.month,
    isLeapMonth: todayTrad.isLeapMonth,
  };

  const [visibleMonth, setVisibleMonth] = useState<TraditionalMonthKey>(center);
  const [blocks, setBlocks] = useState<TraditionalMonthKey[]>(() =>
    buildTraditionalMonthWindow(center, system, 2, 3),
  );

  // Rebuild the window when intentional navigation changes the focus month.
  useEffect(() => {
    setBlocks(
      buildTraditionalMonthWindow(
        {
          year: center.year,
          month: center.month,
          isLeapMonth: center.isLeapMonth,
        },
        system,
        2,
        3,
      ),
    );
  }, [scrollToken, center.year, center.month, center.isLeapMonth, system]);

  function publishVisible(next: TraditionalMonthKey) {
    if (visibleRef.current && sameTraditionalMonth(visibleRef.current, next)) {
      return;
    }
    visibleRef.current = next;
    setVisibleMonth(next);
    onVisibleMonthChangeRef.current?.(next);
  }

  const syncVisibleFromScroll = useCallback(() => {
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
  }, []);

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
      setBlocks((prev) => {
        const next = prependTraditionalMonths(prev, system, EXPAND_CHUNK);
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
      setBlocks((prev) => {
        const next = appendTraditionalMonths(prev, system, EXPAND_CHUNK);
        requestAnimationFrame(() => {
          expandingRef.current = false;
        });
        return next;
      });
    }
  }, [system]);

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
  }, [scrollToken, center.year, center.month, center.isLeapMonth, blocks]);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        syncVisibleFromScroll();
        expandIfNeeded();
      });
    };

    root.addEventListener("scroll", onScroll, { passive: true });
    const boot = requestAnimationFrame(() => {
      syncVisibleFromScroll();
      expandIfNeeded();
    });

    const sectionEls = root.querySelectorAll<HTMLElement>("[data-month-key]");
    const observer = new IntersectionObserver(
      () => {
        syncVisibleFromScroll();
      },
      {
        root,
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
  }, [blocks, syncVisibleFromScroll, expandIfNeeded]);

  const sideBySide = settings.hanziSideBySide;
  const weekStart = settings.weekStart;
  const weekdays = weekdayColumnOrder(weekStart).map((i) => {
    const parts = weekdayShortParts(
      i,
      t(`weekdayShort.${i}` as "weekdayShort.0"),
      locale,
      sideBySide,
    );
    // Monday-based i: 5=Sat, 6=Sun → JS utcDay 6 / 0
    const utcDay = i === 6 ? 0 : i + 1;
    return { ...parts, utcDay };
  });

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
            <div
              key={i}
              className={cn(
                "flex flex-col items-center leading-tight",
                w.utcDay === 6 && "text-[color:var(--weekend-saturday)]",
                w.utcDay === 0 && "text-[color:var(--weekend-sunday)]",
              )}
            >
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
            return leadingEmptyCount(dt.getUTCDay(), weekStart);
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
                  const utcDay = new Date(
                    Date.UTC(gregorian.year, gregorian.month - 1, gregorian.day),
                  ).getUTCDay();
                  const weekend = isWeekendUtcDay(utcDay);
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
                        <span
                          className={cn(
                            "text-[15px] font-semibold leading-none",
                            !isToday &&
                              utcDay === 6 &&
                              "text-[color:var(--weekend-saturday)]",
                            !isToday &&
                              utcDay === 0 &&
                              "text-[color:var(--weekend-sunday)]",
                          )}
                        >
                          {formatTraditionalDayCell(traditional.day, locale)}
                        </span>
                        <span
                          className={cn(
                            "mt-0.5 text-[10px] leading-none",
                            isToday
                              ? "text-white/90"
                              : weekend
                                ? utcDay === 6
                                  ? "text-[color:var(--weekend-saturday)]"
                                  : "text-[color:var(--weekend-sunday)]"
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
      <span className="hidden">{selectedYmd}</span>
    </div>
  );
}
