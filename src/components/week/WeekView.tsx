"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/app/providers";
import {
  formatEventFormLabel,
  formatGregorianDayNumber,
  formatRokuyoCompact,
  formatRokuyoForDate,
  formatSonEomneunNalCompact,
  formatSonEomneunNalForDate,
  formatSolarDateWithDayStem,
  formatTraditionalDateTitle,
  formatTraditionalDay,
  formatTraditionalDayCell,
  mondayBasedWeekday,
  todayInSystem,
  toTraditional,
  weekDayHeadingParts,
  weekdayShortParts,
  type CalendarSystem,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { dayCircleClass } from "@/lib/day-circle";
import { cn } from "@/lib/cn";
import { SideBySideTitle } from "@/components/ui/SideBySideTitle";
import {
  isWeekendMondayIndex,
  startOfWeek,
  weekdayOrder,
  type WeekStart,
} from "@/lib/week-start";
import { addDaysYmd, stepDateBySwipe } from "@/lib/horizontal-swipe";
import { useHorizontalSwipe } from "./useHorizontalSwipe";
import { ListMode } from "./ListMode";
import type { Locale, MessageKey } from "@/i18n";
import type { AppSettings, UserEvent } from "@/lib/db/schema";

function HeadingSegments({
  segments,
  className,
}: {
  segments: string[];
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-1.5", className)}>
      {segments.map((seg, i) => (
        <span key={`${i}-${seg}`} className="whitespace-nowrap">
          {i > 0 ? "· " : ""}
          {seg}
        </span>
      ))}
    </div>
  );
}

interface WeekViewProps {
  onOpenDetail: (id: string) => void;
}

type Translate = (key: MessageKey, vars?: Record<string, string | number>) => string;

function weekDaysFromStart(weekStartYmd: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDaysYmd(weekStartYmd, i));
}

type StripPaneProps = {
  days: string[];
  selectedYmd: string;
  today: string;
  headerOrder: number[];
  system: CalendarSystem;
  locale: Locale;
  sideBySide: boolean;
  showSonEomneunNal: boolean;
  showRokuyo: boolean;
  t: Translate;
  onSelectDay: (ymd: string) => void;
};

function WeekStripPane({
  days,
  selectedYmd,
  today,
  headerOrder,
  system,
  locale,
  sideBySide,
  showSonEomneunNal,
  showRokuyo,
  t,
  onSelectDay,
}: StripPaneProps) {
  return (
    <div
      className="grid grid-cols-7 gap-1 px-2 pb-2"
      style={{ flex: "0 0 100%", width: "100%", minWidth: 0 }}
    >
      {days.map((ymd, i) => {
        const tr = toTraditional(ymd, system, locale);
        const isSel = ymd === selectedYmd;
        const isToday = ymd === today;
        const dow = headerOrder[i];
        const circle = dayCircleClass(isSel, isToday);
        const contrastOnCircle = isSel;
        const sonEomneunNal = showSonEomneunNal
          ? formatSonEomneunNalCompact(ymd)
          : null;
        // Compact strip cells use the 2-char Japanese form (no truncation).
        const rokuyo = showRokuyo ? formatRokuyoCompact(ymd, system) : null;
        return (
          <button
            key={ymd}
            type="button"
            onClick={() => onSelectDay(ymd)}
            className="flex flex-col items-center gap-1 py-1"
          >
            {(() => {
              const wd = weekdayShortParts(
                dow,
                t(`weekdayShort.${dow}` as MessageKey),
                locale,
                sideBySide,
              );
              return (
                <span
                  className={cn(
                    "flex flex-col items-center text-[11px] leading-tight text-[color:var(--foreground-secondary)]",
                    isWeekendMondayIndex(dow) && "text-[color:var(--accent)]",
                  )}
                >
                  <span>{wd.primary}</span>
                  {wd.hanzi ? (
                    <span className="text-[11px] opacity-80">{wd.hanzi}</span>
                  ) : null}
                </span>
              );
            })()}
            <span
              className={cn(
                "flex h-11 w-11 flex-col items-center justify-center rounded-full",
                circle,
                !isSel &&
                  !isToday &&
                  isWeekendMondayIndex(dow) &&
                  "text-[color:var(--accent)]",
              )}
            >
              <span
                className={cn(
                  "text-[15px] font-semibold leading-none",
                  contrastOnCircle && "text-inherit",
                )}
              >
                {locale === "ko" || locale === "en"
                  ? formatTraditionalDayCell(tr.day, locale)
                  : formatTraditionalDay(tr.day, locale)}
              </span>
              <span
                className={cn(
                  "text-[10px] leading-none",
                  contrastOnCircle ? "text-inherit opacity-90" : "opacity-80",
                )}
              >
                {formatGregorianDayNumber(tr.solarDate)}
              </span>
            </span>
            {sonEomneunNal ? (
              <span className="max-w-full truncate text-[9px] leading-none text-[color:var(--foreground-secondary)]">
                {sonEomneunNal}
              </span>
            ) : null}
            {rokuyo ? (
              <span className="max-w-full truncate text-[9px] leading-none text-[color:var(--foreground-secondary)]">
                {rokuyo}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

type DayPaneProps = {
  ymd: string;
  today: string;
  now: Date;
  system: CalendarSystem;
  locale: Locale;
  settings: AppSettings;
  sideBySide: boolean;
  t: Translate;
  events: UserEvent[];
  onOpenDetail: (id: string) => void;
  scrollTopRef: React.MutableRefObject<number>;
};

function DayPane({
  ymd,
  today,
  now,
  system,
  locale,
  settings,
  sideBySide,
  t,
  events,
  onOpenDetail,
  scrollTopRef,
}: DayPaneProps) {
  const trad = toTraditional(ymd, system, locale);
  const weekdayIdx = mondayBasedWeekday(ymd);
  const dayItems = itemsForGregorianDate(
    ymd,
    system,
    locale,
    settings,
    events,
  );
  const allDay = dayItems.filter((i) => i.allDay);
  const timed = dayItems.filter((i) => !i.allDay);
  const localMinutes = now.getHours() * 60 + now.getMinutes();
  const showNow = ymd === today;
  const sonEomneunNalLabel = settings.showSonEomneunNal
    ? formatSonEomneunNalForDate(ymd, locale, sideBySide)
    : null;
  const rokuyoLabel = settings.showRokuyo
    ? formatRokuyoForDate(ymd, system, locale, sideBySide)
    : null;
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = scrollTopRef.current;
  }, [ymd, scrollTopRef]);

  return (
    <div
      className="flex min-h-0 flex-col"
      style={{ flex: "0 0 100%", width: "100%", minWidth: 0 }}
    >
      <div className="border-b border-[color:var(--separator)] px-4 pb-2">
        {locale === "ko" || locale === "vi" || locale === "en" ? (
          (() => {
            const heading = weekDayHeadingParts({
              year: trad.year,
              month: trad.month,
              day: trad.day,
              isLeapMonth: trad.isLeapMonth,
              weekdayIndex: weekdayIdx,
              weekdayLabel: t(`weekday.${weekdayIdx}` as MessageKey),
              locale,
              sideBySide,
              showYearStem: settings.showGanZhi,
            });
            return (
              <>
                <div className="text-[18px] font-semibold">
                  <HeadingSegments segments={heading.primarySegments} />
                </div>
                {heading.hanziSegments ? (
                  <HeadingSegments
                    segments={heading.hanziSegments}
                    className={`mt-0.5 text-[16px] leading-snug font-medium text-[color:var(--foreground-secondary)]${
                      locale === "vi" ? " font-nom" : ""
                    }`}
                  />
                ) : null}
              </>
            );
          })()
        ) : (
          <div className="text-[18px] font-semibold">
            {formatTraditionalDateTitle({
              year: trad.year,
              month: trad.month,
              day: trad.day,
              isLeapMonth: trad.isLeapMonth,
              locale,
              sideBySide,
            })}{" "}
            · {t(`weekday.${weekdayIdx}` as MessageKey)}
          </div>
        )}
        <div
          className={`text-[16px] text-[color:var(--foreground-secondary)]${
            locale === "vi" && sideBySide ? " font-nom" : ""
          }`}
        >
          {formatSolarDateWithDayStem(trad.solarDate, locale, {
            showGanZhi: settings.showGanZhi,
            sideBySide,
            sonEomneunNal: sonEomneunNalLabel,
            rokuyo: rokuyoLabel,
          })}
        </div>
      </div>

      <div className="flex items-start gap-2 border-b border-[color:var(--separator)] px-3 py-2">
        <div
          className={`w-14 shrink-0 pt-1 text-[11px] leading-tight text-[color:var(--foreground-secondary)]${
            locale === "vi" && sideBySide ? " font-nom" : ""
          }`}
        >
          {formatEventFormLabel("allDay", t("allDay"), locale, sideBySide)}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {allDay.length === 0 && (
            <div className="text-[12px] text-[color:var(--foreground-secondary)]">
              {t("noEvents")}
            </div>
          )}
          {allDay.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenDetail(item.id)}
              className="event-pill max-w-full py-1.5 text-left text-[13px] !whitespace-normal !overflow-visible"
              style={{ borderLeft: `4px solid ${item.color}` }}
            >
              <span style={{ color: item.color }}>●</span>
              <SideBySideTitle
                className="font-medium"
                title={item.title}
                hanzi={item.kind === "user" ? undefined : item.hanzi}
                enabled={sideBySide}
                locale={locale}
              />
            </button>
          ))}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="calendar-scroll scroll-touch relative min-h-0 flex-1 overflow-y-auto"
        onScroll={(e) => {
          scrollTopRef.current = e.currentTarget.scrollTop;
        }}
      >
        <div className="relative" style={{ height: 24 * 48 }}>
          {Array.from({ length: 24 }).map((_, h) => (
            <div
              key={h}
              className="absolute left-0 right-0 border-t border-[color:var(--separator)]"
              style={{ top: h * 48 }}
            >
              <span className="absolute left-2 -top-2 text-[10px] text-[color:var(--foreground-secondary)]">
                {String(h).padStart(2, "0")}:00
              </span>
            </div>
          ))}
          {timed.map((item, idx) => {
            const [hh, mm] = (item.startTime ?? "09:00").split(":").map(Number);
            const top = hh * 48 + (mm / 60) * 48;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenDetail(item.id)}
                className="absolute left-14 right-2 rounded-lg p-2 text-left text-[13px]"
                style={{
                  top,
                  background: `${item.color}33`,
                  borderLeft: `3px solid ${item.color}`,
                  zIndex: 2 + idx,
                }}
              >
                <SideBySideTitle
                  title={item.title}
                  hanzi={item.kind === "user" ? undefined : item.hanzi}
                  enabled={sideBySide}
                  locale={locale}
                />
              </button>
            );
          })}
          {showNow && (
            <div
              className="pointer-events-none absolute left-0 right-0 z-10 flex items-center"
              style={{ top: (localMinutes / 60) * 48 }}
            >
              <span className="ml-1 rounded-full bg-[color:var(--accent)] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {String(now.getHours()).padStart(2, "0")}:
                {String(now.getMinutes()).padStart(2, "0")}
              </span>
              <div className="h-[2px] flex-1 bg-[color:var(--accent)]" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function WeekView({ onOpenDetail }: WeekViewProps) {
  const {
    settings,
    locale,
    t,
    events,
    selectedYmd,
    setSelectedYmd,
    weekMode,
  } = useApp();
  const system = settings.calendarSystem;
  const sideBySide = settings.hanziSideBySide;
  const weekStartSetting: WeekStart = settings.weekStart;
  const today = todayInSystem(system);
  const [now, setNow] = useState(() => new Date());
  const timelineScrollTopRef = useRef(0);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const weekStartYmd = startOfWeek(selectedYmd, weekStartSetting);
  const headerOrder = weekdayOrder(weekStartSetting);

  const weekPanes = useMemo(() => {
    const prevStart = addDaysYmd(weekStartYmd, -7);
    const nextStart = addDaysYmd(weekStartYmd, 7);
    return [
      {
        start: prevStart,
        days: weekDaysFromStart(prevStart),
        selected: addDaysYmd(selectedYmd, -7),
      },
      {
        start: weekStartYmd,
        days: weekDaysFromStart(weekStartYmd),
        selected: selectedYmd,
      },
      {
        start: nextStart,
        days: weekDaysFromStart(nextStart),
        selected: addDaysYmd(selectedYmd, 7),
      },
    ];
  }, [weekStartYmd, selectedYmd]);

  const dayPanes = useMemo(
    () => [
      addDaysYmd(selectedYmd, -1),
      selectedYmd,
      addDaysYmd(selectedYmd, 1),
    ],
    [selectedYmd],
  );

  const onWeekCommit = useCallback(
    (direction: -1 | 1) => {
      setSelectedYmd(stepDateBySwipe(selectedYmd, direction, 7));
    },
    [selectedYmd, setSelectedYmd],
  );

  const onDayCommit = useCallback(
    (direction: -1 | 1) => {
      setSelectedYmd(stepDateBySwipe(selectedYmd, direction, 1));
    },
    [selectedYmd, setSelectedYmd],
  );

  const weekSwipe = useHorizontalSwipe({
    onCommit: onWeekCommit,
    contentKey: `${weekStartYmd}:${selectedYmd}`,
    allowVerticalScroll: false,
  });

  const daySwipe = useHorizontalSwipe({
    onCommit: onDayCommit,
    contentKey: selectedYmd,
    allowVerticalScroll: true,
  });

  if (weekMode === "list") {
    return <ListMode onOpenDetail={onOpenDetail} />;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Zone 1: week strip — swipe ±7 days */}
      <div
        ref={weekSwipe.containerRef}
        style={weekSwipe.containerStyle}
        className="shrink-0"
        {...weekSwipe.handlers}
      >
        <div ref={weekSwipe.trackRef} style={weekSwipe.trackStyle}>
          {weekPanes.map((pane) => (
            <WeekStripPane
              key={pane.start}
              days={pane.days}
              selectedYmd={pane.selected}
              today={today}
              headerOrder={headerOrder}
              system={system}
              locale={locale}
              sideBySide={sideBySide}
              showSonEomneunNal={settings.showSonEomneunNal}
              showRokuyo={settings.showRokuyo}
              t={t}
              onSelectDay={setSelectedYmd}
            />
          ))}
        </div>
      </div>

      {/* Zone 2: day body — swipe ±1 day */}
      <div
        ref={daySwipe.containerRef}
        style={{
          ...daySwipe.containerStyle,
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
        }}
        className="min-h-0 flex-1"
        {...daySwipe.handlers}
      >
        <div
          ref={daySwipe.trackRef}
          style={{
            ...daySwipe.trackStyle,
            height: "100%",
            minHeight: 0,
          }}
        >
          {dayPanes.map((ymd) => (
            <DayPane
              key={ymd}
              ymd={ymd}
              today={today}
              now={now}
              system={system}
              locale={locale}
              settings={settings}
              sideBySide={sideBySide}
              t={t}
              events={events}
              onOpenDetail={onOpenDetail}
              scrollTopRef={timelineScrollTopRef}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
