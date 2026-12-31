"use client";

import { useMemo } from "react";
import { useApp } from "@/app/providers";
import {
  formatEventFormLabel,
  formatGregorianDate,
  formatRokuyoForDate,
  formatSonEomneunNalForDate,
  formatTraditionalDateTitle,
  formatYmd,
  parseYmd,
  todayInSystem,
  toTraditional,
  weekDayHeadingParts,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { cn } from "@/lib/cn";
import { SideBySideTitle } from "@/components/ui/SideBySideTitle";
import type { MessageKey } from "@/i18n";

interface ListModeProps {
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

export function ListMode({ onOpenDetail }: ListModeProps) {
  const { settings, locale, t, events, selectedYmd } = useApp();
  const system = settings.calendarSystem;
  const sideBySide = settings.hanziSideBySide;
  const today = todayInSystem(system);

  const days = useMemo(() => {
    const start = addDays(selectedYmd, -3);
    return Array.from({ length: 21 }, (_, i) => addDays(start, i));
  }, [selectedYmd]);

  return (
    <div className="calendar-scroll scroll-touch min-h-0 flex-1 overflow-y-auto">
      {days.map((ymd) => {
        const trad = toTraditional(ymd, system, locale);
        const g = parseYmd(ymd);
        const dow =
          (new Date(Date.UTC(g.year, g.month - 1, g.day)).getUTCDay() + 6) % 7;
        const isToday = ymd === today;
        const items = itemsForGregorianDate(
          ymd,
          system,
          locale,
          settings,
          events,
        );
        const weekdayLabel = t(`weekday.${dow}` as MessageKey);
        return (
          <section key={ymd} className="border-b border-[color:var(--separator)]">
            <div className="flex items-baseline justify-between gap-3 px-4 py-2">
              <div
                className={cn(
                  "min-w-0 text-[15px] font-semibold",
                  isToday && "text-[color:var(--accent)]",
                )}
              >
                {locale === "ko" || locale === "vi" || locale === "en" ? (
                  (() => {
                    const heading = weekDayHeadingParts({
                      year: trad.year,
                      month: trad.month,
                      day: trad.day,
                      isLeapMonth: trad.isLeapMonth,
                      weekdayIndex: dow,
                      weekdayLabel,
                      locale,
                      sideBySide,
                      showYearStem: settings.showGanZhi,
                    });
                    return (
                      <>
                        <HeadingSegments segments={heading.primarySegments} />
                        {heading.hanziSegments ? (
                          <HeadingSegments
                            segments={heading.hanziSegments}
                            className={`mt-0.5 text-[13px] leading-snug font-medium text-[color:var(--foreground-secondary)]${
                              locale === "vi" ? " font-nom" : ""
                            }`}
                          />
                        ) : null}
                      </>
                    );
                  })()
                ) : (
                  <div>
                    {formatTraditionalDateTitle({
                      year: trad.year,
                      month: trad.month,
                      day: trad.day,
                      isLeapMonth: trad.isLeapMonth,
                      locale,
                      sideBySide,
                      includeYearStem: settings.showGanZhi,
                    })}{" "}
                    · {weekdayLabel}
                  </div>
                )}
              </div>
              <div
                className={`shrink-0 text-[13px] text-[color:var(--foreground-secondary)]${
                  locale === "vi" && sideBySide ? " font-nom" : ""
                }`}
              >
                {(() => {
                  const parts = [formatGregorianDate(ymd, locale)];
                  if (settings.showSonEomneunNal) {
                    const son = formatSonEomneunNalForDate(
                      ymd,
                      locale,
                      sideBySide,
                    );
                    if (son) parts.push(son);
                  }
                  if (settings.showRokuyo) {
                    parts.push(
                      formatRokuyoForDate(ymd, system, locale, sideBySide),
                    );
                  }
                  return parts.join(" · ");
                })()}
              </div>
            </div>
            {items.length === 0 ? (
              <div className="px-4 pb-3 text-[13px] text-[color:var(--foreground-secondary)]">
                {t("noEvents")}
              </div>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenDetail(item.id)}
                  className="flex w-full items-center gap-3 border-t border-[color:var(--separator)] px-4 py-3 text-left"
                >
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[12px] text-white"
                    style={{ background: item.color }}
                  >
                    {item.kind === "solarTerm"
                      ? "节"
                      : item.kind === "seasonalMarker"
                        ? "候"
                        : item.kind === "user"
                          ? "◦"
                          : "★"}
                  </span>
                  <SideBySideTitle
                    className="min-w-0 flex-1 font-medium"
                    title={item.title}
                    hanzi={item.kind === "user" ? undefined : item.hanzi}
                    enabled={sideBySide}
                    locale={locale}
                  />
                  <span
                    className={`text-[13px] text-[color:var(--foreground-secondary)]${
                      locale === "vi" && sideBySide && item.allDay
                        ? " font-nom"
                        : ""
                    }`}
                  >
                    {item.allDay
                      ? formatEventFormLabel(
                          "allDay",
                          t("allDay"),
                          locale,
                          sideBySide,
                        )
                      : item.startTime}
                  </span>
                </button>
              ))
            )}
          </section>
        );
      })}
    </div>
  );
}
