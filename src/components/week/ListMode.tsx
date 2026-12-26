"use client";

import { useMemo } from "react";
import { useApp } from "@/app/providers";
import {
  formatTraditionalDay,
  formatTraditionalMonth,
  formatYmd,
  parseYmd,
  todayInSystem,
  toTraditional,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { cn } from "@/lib/cn";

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
                {formatTraditionalMonth(trad.month, trad.isLeapMonth, locale)}
                {formatTraditionalDay(trad.day, locale)} ·{" "}
                {t(`weekday.${dow}` as "weekday.0")}
              </div>
              <div className="text-[13px] text-[color:var(--foreground-secondary)]">
                {ymd}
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
                    {item.kind === "solarTerm" ? "节" : item.kind === "user" ? "◦" : "★"}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {item.title}
                    {item.hanzi && item.hanzi !== item.title ? (
                      <span className="text-[color:var(--foreground-secondary)]">
                        {" "}
                        · {item.hanzi}
                      </span>
                    ) : null}
                  </span>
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
