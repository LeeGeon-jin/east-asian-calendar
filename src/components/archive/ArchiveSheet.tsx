"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/app/providers";
import { BottomSheet } from "@/components/sheets/BottomSheet";
import { itemsForGregorianDate } from "@/lib/day-items";
import { exportColoredMarkdown } from "@/lib/export/markdown";
import {
  formatFestivalTitle,
  formatTraditionalMonthDay,
  formatYmd,
  parseYmd,
  toTraditional,
  todayInSystem,
} from "@/lib/calendar-engine";

function addDays(ymd: string, delta: number): string {
  const g = parseYmd(ymd);
  const dt = new Date(Date.UTC(g.year, g.month - 1, g.day + delta));
  return formatYmd({
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  });
}

function eachDay(from: string, to: string): string[] {
  const out: string[] = [];
  let cur = from;
  while (cur <= to) {
    out.push(cur);
    cur = addDays(cur, 1);
    if (out.length > 400) break;
  }
  return out;
}

export function ArchiveSheet() {
  const { sheet, closeSheet, t, settings, locale, events } = useApp();
  const open = sheet === "archive";
  const today = todayInSystem(settings.calendarSystem);
  const [from, setFrom] = useState(today.slice(0, 8) + "01");
  const [to, setTo] = useState(today);

  const days = useMemo(() => {
    if (!open) return [];
    return eachDay(from, to).map((ymd) => {
      const trad = toTraditional(ymd, settings.calendarSystem, locale);
      return {
        date: ymd,
        title: formatTraditionalMonthDay(
          trad.month,
          trad.day,
          trad.isLeapMonth,
          locale,
        ),
        items: itemsForGregorianDate(
          ymd,
          settings.calendarSystem,
          locale,
          settings,
          events,
        ),
      };
    });
  }, [open, from, to, settings, locale, events]);

  function downloadMd() {
    const md = exportColoredMarkdown(`${from} → ${to}`, days, {
      locale,
      hanziSideBySide: settings.hanziSideBySide,
    });
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `east-asian-calendar-${from}_${to}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function printPdf() {
    window.print();
  }

  return (
    <>
      <BottomSheet open={open} onClose={closeSheet}>
        <h2 className="mb-2 text-[22px] font-bold">{t("archive.title")}</h2>
        <p className="mb-4 text-[13px] text-[color:var(--foreground-secondary)]">
          {t("archive.hint")}
        </p>
        <div className="mb-3 grid grid-cols-2 gap-2">
          <label className="block">
            <div className="mb-1 text-[13px]">{t("archive.from")}</div>
            <input
              type="date"
              className="w-full rounded-xl bg-[color:var(--surface-elevated)] px-3 py-3"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label className="block">
            <div className="mb-1 text-[13px]">{t("archive.to")}</div>
            <input
              type="date"
              className="w-full rounded-xl bg-[color:var(--surface-elevated)] px-3 py-3"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
        </div>
        <button
          type="button"
          onClick={downloadMd}
          className="mb-2 w-full rounded-xl bg-[color:var(--surface-elevated)] py-3 font-semibold"
        >
          {t("archive.exportMd")}
        </button>
        <button
          type="button"
          onClick={printPdf}
          className="mb-4 w-full rounded-xl bg-[color:var(--accent)] py-3 font-semibold text-white"
        >
          {t("archive.printPdf")}
        </button>
      </BottomSheet>

      <div className="print-only print-archive p-6 text-black">
        <h1>{locale === "ja" || locale === "ko" || locale === "vi" ? t("appName") : "East Asian Calendar"} · {from} → {to}</h1>
        {days.map((d) => (
          <div key={d.date} className="event-row">
            <strong style={{ color: "#FF3B30" }}>{d.title}</strong>{" "}
            <span style={{ color: "#666" }}>{d.date}</span>
            <ul>
              {d.items.map((i) => (
                <li key={i.id}>
                  <span style={{ color: i.color }}>●</span>{" "}
                  {formatFestivalTitle(
                    i.title,
                    i.hanzi,
                    settings.hanziSideBySide,
                    locale,
                  )}
                  {!i.allDay && i.startTime ? ` (${i.startTime})` : ""}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
