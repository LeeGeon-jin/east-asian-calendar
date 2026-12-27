"use client";

import { useMemo } from "react";
import { useApp } from "@/app/providers";
import {
  formatGregorianDate,
  formatRokuyoForDate,
  formatTraditionalMonthDay,
  formatYmd,
  parseYmd,
  todayInSystem,
  toTraditional,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { cn } from "@/lib/cn";
import { SideBySideTitle } from "@/components/ui/SideBySideTitle";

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
        return (
          <section key={ymd} className="border-b border-[color:var(--separator)]">
            <div className="flex items-baseline justify-between px-4 py-2">
              <div
                className={cn(
                  "text-[15px] font-semibold",
                  isToday && "text-[color:var(--accent)]",
                )}
              >
                {locale === "vi" ? (
                  <>
                    {t(`weekday.${dow}` as "weekday.0")} ·{" "}
                    {formatTraditionalMonthDay(
                      trad.month,
                      trad.day,
                      trad.isLeapMonth,
                      locale,
                    )}
                  </>
                ) : (
                  <>
                    {formatTraditionalMonthDay(
                      trad.month,
                      trad.day,
                      trad.isLeapMonth,
                      locale,
                    )}{" "}
                    · {t(`weekday.${dow}` as "weekday.0")}
                  </>
                )}
              </div>
              <div className="text-[13px] text-[color:var(--foreground-secondary)]">
                {settings.showRokuyo
                  ? `${formatGregorianDate(ymd, locale)} · ${formatRokuyoForDate(ymd, system, locale, sideBySide)}`
                  : formatGregorianDate(ymd, locale)}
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
                  <span className="text-[13px] text-[color:var(--foreground-secondary)]">
                    {item.allDay ? t("allDay") : item.startTime}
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
