"use client";

import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/app/providers";
import {
  formatGregorianDayNumber,
  formatSolarDateWithDayStem,
  formatTraditionalDateTitle,
  formatTraditionalDay,
  formatTraditionalDayCell,
  todayInSystem,
  toTraditional,
  formatYmd,
  parseYmd,
  weekDayHeadingParts,
  weekdayShortParts,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { cn } from "@/lib/cn";
import { SideBySideTitle } from "@/components/ui/SideBySideTitle";
import {
  isWeekendMondayIndex,
  startOfWeek,
  weekdayOrder,
} from "@/lib/week-start";
import { ListMode } from "./ListMode";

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

function addDays(ymd: string, delta: number): string {
  const g = parseYmd(ymd);
  const dt = new Date(Date.UTC(g.year, g.month - 1, g.day + delta));
  return formatYmd({
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  });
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
  const weekStartSetting = settings.weekStart;
  const today = todayInSystem(system);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const weekStartYmd = startOfWeek(selectedYmd, weekStartSetting);
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStartYmd, i)),
    [weekStartYmd],
  );
  const headerOrder = weekdayOrder(weekStartSetting);

  const trad = toTraditional(selectedYmd, system, locale);
  const weekdayIdx = (() => {
    const g = parseYmd(selectedYmd);
    return (new Date(Date.UTC(g.year, g.month - 1, g.day)).getUTCDay() + 6) % 7;
  })();

  const dayItems = itemsForGregorianDate(
    selectedYmd,
    system,
    locale,
    settings,
    events,
  );
  const allDay = dayItems.filter((i) => i.allDay);
  const timed = dayItems.filter((i) => !i.allDay);

  if (weekMode === "list") {
    return <ListMode onOpenDetail={onOpenDetail} />;
  }

  // Use local browser clock for red line when viewing today
  const localMinutes = now.getHours() * 60 + now.getMinutes();
  const showNow = selectedYmd === today;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid grid-cols-7 gap-1 px-2 pb-2">
        {weekDays.map((ymd, i) => {
          const tr = toTraditional(ymd, system, locale);
          const isSel = ymd === selectedYmd;
          const isToday = ymd === today;
          const dow = headerOrder[i];
          return (
            <button
              key={ymd}
              type="button"
              onClick={() => setSelectedYmd(ymd)}
              className="flex flex-col items-center gap-1 py-1"
            >
              {(() => {
                const wd = weekdayShortParts(
                  dow,
                  t(`weekdayShort.${dow}` as "weekdayShort.0"),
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
                  (isSel || isToday) && "today-circle",
                  !isSel &&
                    !isToday &&
                    isWeekendMondayIndex(dow) &&
                    "text-[color:var(--accent)]",
                )}
              >
                <span className="text-[15px] font-semibold leading-none">
                  {locale === "ko" || locale === "en"
                    ? formatTraditionalDayCell(tr.day, locale)
                    : formatTraditionalDay(tr.day, locale)}
                </span>
                <span className="text-[10px] leading-none opacity-80">
                  {formatGregorianDayNumber(tr.solarDate)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="border-b border-[color:var(--separator)] px-4 pb-2">
        {locale === "ko" || locale === "vi" || locale === "en" ? (
          (() => {
            const heading = weekDayHeadingParts({
              year: trad.year,
              month: trad.month,
              day: trad.day,
              isLeapMonth: trad.isLeapMonth,
              weekdayIndex: weekdayIdx,
              weekdayLabel: t(`weekday.${weekdayIdx}` as "weekday.0"),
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
            · {t(`weekday.${weekdayIdx}` as "weekday.0")}
          </div>
        )}
        <div className="text-[16px] text-[color:var(--foreground-secondary)]">
          {formatSolarDateWithDayStem(trad.solarDate, locale, {
            showGanZhi: settings.showGanZhi,
            sideBySide,
          })}
        </div>
      </div>

      <div className="flex items-start gap-2 border-b border-[color:var(--separator)] px-3 py-2">
        <div className="w-10 shrink-0 pt-1 text-[11px] text-[color:var(--foreground-secondary)]">
          {t("allDay")}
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

      <div className="calendar-scroll scroll-touch relative min-h-0 flex-1 overflow-y-auto">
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
