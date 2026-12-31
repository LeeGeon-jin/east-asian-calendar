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
  formatGregorianDayNumber,
  formatGregorianMonthLabel,
  formatMonthSectionTitle,
  formatTraditionalDayCell,
  formatYearStemBranch,
  formatRokuyoCompact,
  formatSonEomneunNalCompact,
  mondayBasedWeekday,
  monthTitleParts,
  todayInSystem,
  toTraditional,
  weekdayShortParts,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { dayCircleClass } from "@/lib/day-circle";
import { cn } from "@/lib/cn";
import {
  appendTraditionalMonths,
  buildTraditionalMonthWindow,
  parseTraditionalMonthKey,
  pickVisibleMonthKey,
  prependTraditionalMonths,
  reconcileTraditionalMonthWindow,
  sameTraditionalMonth,
  sameTraditionalMonthWindow,
  traditionalMonthKey,
  type TraditionalMonthKey,
} from "@/lib/month-scroll";
import {
  isWeekendMondayIndex,
  leadingBlankCount,
  weekdayOrder,
} from "@/lib/week-start";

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
  // True after mount / Today / center / system navigation; cleared only after
  // scrollIntoView actually runs (survives Strict Mode effect re-mount).
  const pendingFocusScrollRef = useRef(true);
  const pendingPrependRef = useRef<{
    anchorKey: string;
    /** Viewport Y of the anchor section before DOM prepend. */
    prevAnchorTop: number;
  } | null>(null);
  // After collapsing an expanded infinite-scroll window back to the nav
  // window, zero scrollTop before paint so a stale large offset does not land
  // on the last month (e.g. 二月) or trigger a bottom append.
  const pendingNavResetRef = useRef(false);
  // First nav reconcile keeps array identity (PR #40); later ones may remount.
  const didMountNavRef = useRef(false);
  const focusBehaviorRef = useRef<"auto" | "smooth">("auto");
  const scrollTokenRef = useRef(scrollToken);
  scrollTokenRef.current = scrollToken;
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
    const forceRemount = didMountNavRef.current;
    didMountNavRef.current = true;
    setBlocks((prev) => {
      const next = buildTraditionalMonthWindow(
        {
          year: center.year,
          month: center.month,
          isLeapMonth: center.isLeapMonth,
        },
        system,
        2,
        3,
      );
      const reconciled = reconcileTraditionalMonthWindow(prev, next, {
        forceRemount,
      });
      // Only re-arm focus when the blocks array identity actually changes.
      // Re-arming after a same-identity mount reconcile left pending=true, so
      // the next infinite-scroll prepend ran focus-scroll and jumped from the
      // top month (九月) back to the focus month (冬月) — or, with a stale
      // scrollTop after a later reset, to the window bottom (二月).
      if (reconciled !== prev) {
        pendingFocusScrollRef.current = true;
        if (!sameTraditionalMonthWindow(prev, next)) {
          // Collapsing/replacing the live list — jump, don't animate from a
          // stale scrollTop that still points near the old bottom (二月).
          pendingNavResetRef.current = true;
          focusBehaviorRef.current = "auto";
        } else {
          // Same months, new identity (Today while already on that window).
          focusBehaviorRef.current = scrollTokenRef.current ? "smooth" : "auto";
        }
      }
      return reconciled;
    });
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
      const anchor = root.querySelector<HTMLElement>("[data-month-key]");
      const anchorKey = anchor?.dataset.monthKey ?? "";
      pendingPrependRef.current = {
        anchorKey,
        // Compare viewport positions before/after prepend — more reliable than
        // scrollHeight or offsetTop when sticky month labels reflow.
        prevAnchorTop: anchor?.getBoundingClientRect().top ?? 0,
      };
      setBlocks((prev) => {
        const next = prependTraditionalMonths(prev, system, EXPAND_CHUNK);
        if (next === prev || next.length === prev.length) {
          pendingPrependRef.current = null;
          expandingRef.current = false;
          return prev;
        }
        return next;
      });
    } else {
      setBlocks((prev) => {
        const next = appendTraditionalMonths(prev, system, EXPAND_CHUNK);
        if (next === prev || next.length === prev.length) {
          expandingRef.current = false;
          return prev;
        }
        return next;
      });
    }
  }, [system]);

  // Prepend restore, nav scrollTop reset, and focus positioning all run in
  // one layout pass so infinite-scroll expand cannot observe a near-top
  // scrollTop between reset and focus (that race left Today on 九月 and
  // made a stale offset look like a jump to 二月).
  useLayoutEffect(() => {
    const el = scrollRef.current;
    const pending = pendingPrependRef.current;
    if (pending) {
      if (el && pending.anchorKey) {
        const anchor = el.querySelector<HTMLElement>(
          `[data-month-key="${pending.anchorKey}"]`,
        );
        if (anchor) {
          const delta =
            anchor.getBoundingClientRect().top - pending.prevAnchorTop;
          if (delta !== 0) el.scrollTop += delta;
        }
      }
      pendingPrependRef.current = null;
    } else if (pendingNavResetRef.current) {
      if (el) el.scrollTop = 0;
      pendingNavResetRef.current = false;
    }

    if (pendingFocusScrollRef.current && el) {
      programmaticScrollRef.current = true;
      // Consume only once positioning runs so Strict Mode remount can retry.
      pendingFocusScrollRef.current = false;
      publishVisible(center);

      const focusKey = traditionalMonthKey(center);
      const section = el.querySelector<HTMLElement>(
        `[data-month-key="${focusKey}"]`,
      );
      const preferToday = sameTraditionalMonth(center, {
        year: todayTrad.year,
        month: todayTrad.month,
        isLeapMonth: todayTrad.isLeapMonth,
      });
      const todayBtn = preferToday
        ? el.querySelector<HTMLElement>("[data-today-cell]")
        : null;

      if (todayBtn) {
        const rootRect = el.getBoundingClientRect();
        const btnRect = todayBtn.getBoundingClientRect();
        el.scrollTop +=
          btnRect.top -
          rootRect.top -
          el.clientHeight / 2 +
          btnRect.height / 2;
      } else if (section) {
        el.scrollTop +=
          section.getBoundingClientRect().top - el.getBoundingClientRect().top;
      }
      focusSectionRef.current = section;
    }

    if (expandingRef.current) {
      expandingRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocks]);

  // Release the programmatic guard after focus positioning (layout above).
  // Not keyed on scrollToken — nav forces a blocks identity change when needed.
  useEffect(() => {
    if (!programmaticScrollRef.current) return;

    let cancelled = false;
    let releaseId: ReturnType<typeof setTimeout> | undefined;
    const behavior = focusBehaviorRef.current;
    const holdMs = behavior === "smooth" ? 650 : 120;
    const timeoutId = setTimeout(() => {
      if (cancelled) return;
      publishVisible(center);
      programmaticScrollRef.current = false;
      releaseId = setTimeout(() => {
        if (!cancelled) syncVisibleFromScroll();
      }, 50);
    }, holdMs);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      if (releaseId) clearTimeout(releaseId);
      programmaticScrollRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocks]);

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
  const weekdays = weekdayOrder(weekStart).map((dow) => ({
    dow,
    ...weekdayShortParts(
      dow,
      t(`weekdayShort.${dow}` as "weekdayShort.0"),
      locale,
      sideBySide,
    ),
  }));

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
          {weekdays.map((w) => (
            <div
              key={w.dow}
              className={cn(
                "flex flex-col items-center leading-tight",
                isWeekendMondayIndex(w.dow) && "text-[color:var(--accent)]",
              )}
            >
              <span>{w.primary}</span>
              {w.hanzi ? (
                <span className="text-[11px] opacity-80">{w.hanzi}</span>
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
          const firstDow = leadingBlankCount(days[0].gregorian.date, weekStart);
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
                  const isSel = ymd === selectedYmd;
                  const weekend = isWeekendMondayIndex(mondayBasedWeekday(ymd));
                  const circle = dayCircleClass(isSel, isToday);
                  const contrastOnCircle = isSel;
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
                      : locale === "vi"
                        ? formatGregorianDayNumber(gregorian.day)
                        : String(gregorian.day);
                  // Compact cells: Hangul 손없는날; Rokuyo keeps 2-char Japanese
                  // so English romanizations (e.g. Butsumetsu) do not truncate.
                  const sonEomneunNal = settings.showSonEomneunNal
                    ? formatSonEomneunNalCompact(ymd)
                    : null;
                  const rokuyo = settings.showRokuyo
                    ? formatRokuyoCompact(ymd, system)
                    : null;
                  return (
                    <button
                      key={ymd}
                      ref={isToday ? todayEl : undefined}
                      type="button"
                      data-today-cell={isToday ? "1" : undefined}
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
                          "flex h-[42px] w-[42px] flex-col items-center justify-center rounded-full",
                          circle,
                        )}
                      >
                        <span
                          className={cn(
                            "text-[15px] font-semibold leading-none",
                            contrastOnCircle
                              ? "text-inherit"
                              : !isToday &&
                                  weekend &&
                                  "text-[color:var(--accent)]",
                          )}
                        >
                          {formatTraditionalDayCell(traditional.day, locale)}
                        </span>
                        <span
                          className={cn(
                            "mt-0.5 text-[10px] leading-none",
                            contrastOnCircle
                              ? "text-inherit opacity-90"
                              : isToday
                                ? "text-[color:var(--accent)]"
                                : weekend
                                  ? "text-[color:var(--accent)]/80"
                                  : "text-[color:var(--foreground-secondary)]",
                            gregorian.day === 1 && "underline-month",
                          )}
                        >
                          {gLabel}
                        </span>
                      </div>
                      {sonEomneunNal ? (
                        <span className="mt-0.5 max-w-full truncate text-[9px] leading-none text-[color:var(--foreground-secondary)]">
                          {sonEomneunNal}
                        </span>
                      ) : null}
                      {rokuyo ? (
                        <span className="mt-0.5 max-w-full truncate text-[9px] leading-none text-[color:var(--foreground-secondary)]">
                          {rokuyo}
                        </span>
                      ) : null}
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
