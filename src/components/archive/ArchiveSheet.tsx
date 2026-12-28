"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/app/providers";
import { BottomSheet } from "@/components/sheets/BottomSheet";
import { itemsForGregorianDate } from "@/lib/day-items";
import { exportColoredMarkdown } from "@/lib/export/markdown";
import { packCategoryMessageKey } from "@/data/festivals";
import {
  clampDayForMonth,
  decodeMonthValue,
  encodeMonthValue,
  formatFestivalTitle,
  formatGregorianDate,
  formatSettingsLabel,
  formatTraditionalDateTitle,
  formatYmd,
  listDayOptions,
  listGregorianDayOptions,
  listGregorianMonthOptions,
  listGregorianYearOptions,
  listMonthOptions,
  listYearOptions,
  parseYmd,
  resolveLeapForYear,
  settingsLabelParts,
  toTraditional,
  todayInSystem,
  traditionalToGregorianYmd,
  weekDayHeadingParts,
  type AppLocale,
} from "@/lib/calendar-engine";
import type { MessageKey } from "@/i18n/messages/en";

/** Archive / print / Markdown day heading matching Week/Day / ListMode. */
function formatArchiveDayTitle(options: {
  year: number;
  month: number;
  day: number;
  isLeapMonth: boolean;
  weekdayIndex: number;
  weekdayLabel: string;
  locale: AppLocale;
  sideBySide: boolean;
  showYearStem: boolean;
}): string {
  const {
    year,
    month,
    day,
    isLeapMonth,
    weekdayIndex,
    weekdayLabel,
    locale,
    sideBySide,
    showYearStem,
  } = options;

  if (locale === "ko" || locale === "vi" || locale === "en") {
    const heading = weekDayHeadingParts({
      year,
      month,
      day,
      isLeapMonth,
      weekdayIndex,
      weekdayLabel,
      locale,
      sideBySide,
      showYearStem,
    });
    const primary = heading.primarySegments.join(" · ");
    if (!heading.hanziSegments?.length) return primary;
    return `${primary} · ${heading.hanziSegments.join(" · ")}`;
  }

  const title = formatTraditionalDateTitle({
    year,
    month,
    day,
    isLeapMonth,
    locale,
    sideBySide,
    includeYearStem: showYearStem,
  });
  return `${title} · ${weekdayLabel}`;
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

type RangeMode = "traditional" | "gregorian";

const selectClass =
  "min-w-0 w-full appearance-none rounded-xl bg-[color:var(--event-pill-bg)] px-3 py-3 text-[15px] leading-tight outline-none";

export function ArchiveSheet() {
  const { sheet, closeSheet, t, settings, locale, events } = useApp();
  const open = sheet === "archive";
  const sideBySide = settings.hanziSideBySide;
  const system = settings.calendarSystem;
  const today = todayInSystem(system);
  const todayTrad = toTraditional(today, system, locale);

  const [rangeMode, setRangeMode] = useState<RangeMode>("traditional");
  const [from, setFrom] = useState(today.slice(0, 8) + "01");
  const [to, setTo] = useState(today);

  const label = (key: MessageKey) =>
    formatSettingsLabel(key, t(key), locale, sideBySide);

  const archiveHint = settingsLabelParts(
    "archive.hint",
    t("archive.hint"),
    locale,
    sideBySide,
  );
  const exportMdLabel = settingsLabelParts(
    "archive.exportMd",
    t("archive.exportMd"),
    locale,
    sideBySide,
  );
  const printPdfLabel = settingsLabelParts(
    "archive.printPdf",
    t("archive.printPdf"),
    locale,
    sideBySide,
  );

  const yearOptions = useMemo(() => listYearOptions(locale), [locale]);
  const gYearOptions = useMemo(
    () => listGregorianYearOptions(locale),
    [locale],
  );
  const gMonthOptions = useMemo(
    () => listGregorianMonthOptions(locale),
    [locale],
  );

  const days = useMemo(() => {
    if (!open) return [];
    const start = from <= to ? from : to;
    const end = from <= to ? to : from;
    return eachDay(start, end).map((ymd) => {
      const trad = toTraditional(ymd, system, locale);
      const g = parseYmd(ymd);
      const weekdayIndex =
        (new Date(Date.UTC(g.year, g.month - 1, g.day)).getUTCDay() + 6) % 7;
      return {
        date: ymd,
        title: formatArchiveDayTitle({
          year: trad.year,
          month: trad.month,
          day: trad.day,
          isLeapMonth: trad.isLeapMonth,
          weekdayIndex,
          weekdayLabel: t(`weekday.${weekdayIndex}` as MessageKey),
          locale,
          sideBySide,
          showYearStem: settings.showGanZhi,
        }),
        items: itemsForGregorianDate(ymd, system, locale, settings, events),
      };
    });
  }, [open, from, to, settings, locale, events, system, sideBySide, t]);

  function downloadMd() {
    const start = from <= to ? from : to;
    const end = from <= to ? to : from;
    const startLabel = formatGregorianDate(start, locale);
    const endLabel = formatGregorianDate(end, locale);
    const md = exportColoredMarkdown(
      `${startLabel} → ${endLabel}`,
      days.map((d) => ({
        ...d,
        date: formatGregorianDate(d.date, locale),
      })),
      {
        locale,
        hanziSideBySide: settings.hanziSideBySide,
      },
    );
    void (async () => {
      const { saveAndShareText } = await import("@/lib/native/files");
      await saveAndShareText({
        filename: `east-asian-calendar-${startLabel}_${endLabel}.md`,
        text: md,
        mimeType: "text/markdown;charset=utf-8",
        dialogTitle: t("archive.exportMd"),
      });
    })();
  }

  function printPdf() {
    void (async () => {
      const { printHtmlDocument } = await import("@/lib/native/files");
      const start = from <= to ? from : to;
      const end = from <= to ? to : from;
      const startLabel = formatGregorianDate(start, locale);
      const endLabel = formatGregorianDate(end, locale);
      const printRoot = document.querySelector(".print-only.print-archive");
      const bodyHtml = printRoot?.innerHTML ?? "";
      const html = `<!doctype html><html><head><meta charset="utf-8"/><title>${startLabel} – ${endLabel}</title>
<style>
body{font-family:serif;padding:16px;color:#111}
h1{font-size:18px} h2{font-size:15px;margin-top:1em}
ul{padding-left:1.2em} li{margin:0.25em 0}
</style></head><body>${bodyHtml}</body></html>`;
      await printHtmlDocument(html, t("archive.printPdf"));
    })();
  }

  function setYmdFromTraditional(
    which: "from" | "to",
    year: number,
    month: number,
    isLeapMonth: boolean,
    day: number,
  ) {
    const leap = resolveLeapForYear(year, month, isLeapMonth, system);
    const clamped = clampDayForMonth(year, month, leap, day, system);
    const ymd = traditionalToGregorianYmd(year, month, clamped, leap, system);
    if (!ymd) return;
    if (which === "from") setFrom(ymd);
    else setTo(ymd);
  }

  function setYmdFromGregorian(
    which: "from" | "to",
    year: number,
    month: number,
    day: number,
  ) {
    const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const d = Math.min(Math.max(1, day), maxDay);
    const ymd = formatYmd({ year, month, day: d });
    if (which === "from") setFrom(ymd);
    else setTo(ymd);
  }

  return (
    <>
      <BottomSheet open={open} onClose={closeSheet}>
        <h2
          className={`mb-2 text-[22px] font-bold${locale === "vi" && sideBySide ? " font-nom" : ""}`}
        >
          {label("archive.title")}
        </h2>
        <p className="mb-4 text-[13px] leading-snug text-[color:var(--foreground-secondary)]">
          <span className="block">{archiveHint.primary}</span>
          {archiveHint.hanzi ? (
            <span
              className={`block${locale === "vi" ? " font-nom" : ""}`}
              data-testid="archive-hint-hanzi"
            >
              {archiveHint.hanzi}
            </span>
          ) : null}
        </p>

        <div
          role="radiogroup"
          aria-label={t("archive.title")}
          className="mb-4 grid grid-cols-2 gap-2"
        >
          {(
            [
              ["traditional", "archive.range.traditional"],
              ["gregorian", "archive.range.gregorian"],
            ] as const
          ).map(([mode, key]) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={rangeMode === mode}
              onClick={() => setRangeMode(mode)}
              className={`rounded-xl px-3 py-3 text-center text-[14px] font-semibold ${
                rangeMode === mode
                  ? "bg-[color:var(--accent)] text-white"
                  : "bg-[color:var(--surface-elevated)]"
              }${locale === "vi" && sideBySide ? " font-nom" : ""}`}
            >
              {label(key)}
            </button>
          ))}
        </div>

        <DateBound
          title={label("archive.from")}
          ymd={from}
          rangeMode={rangeMode}
          locale={locale}
          system={system}
          yearOptions={yearOptions}
          gYearOptions={gYearOptions}
          gMonthOptions={gMonthOptions}
          onTraditional={(y, m, leap, d) =>
            setYmdFromTraditional("from", y, m, leap, d)
          }
          onGregorian={(y, m, d) => setYmdFromGregorian("from", y, m, d)}
          fallbackTrad={todayTrad}
        />
        <DateBound
          title={label("archive.to")}
          ymd={to}
          rangeMode={rangeMode}
          locale={locale}
          system={system}
          yearOptions={yearOptions}
          gYearOptions={gYearOptions}
          gMonthOptions={gMonthOptions}
          onTraditional={(y, m, leap, d) =>
            setYmdFromTraditional("to", y, m, leap, d)
          }
          onGregorian={(y, m, d) => setYmdFromGregorian("to", y, m, d)}
          fallbackTrad={todayTrad}
        />

        <button
          type="button"
          onClick={downloadMd}
          className="mb-2 w-full rounded-xl bg-[color:var(--surface-elevated)] px-3 py-3 text-center text-[15px] font-semibold leading-snug"
        >
          <span className="block">{exportMdLabel.primary}</span>
          {exportMdLabel.hanzi ? (
            <span
              className={`block${locale === "vi" ? " font-nom" : ""}`}
              data-testid="archive-export-md-hanzi"
            >
              {exportMdLabel.hanzi}
            </span>
          ) : null}
        </button>
        <button
          type="button"
          onClick={printPdf}
          className="mb-4 w-full rounded-xl bg-[color:var(--accent)] px-3 py-3 text-center text-[15px] font-semibold leading-snug text-white"
        >
          <span className="block">{printPdfLabel.primary}</span>
          {printPdfLabel.hanzi ? (
            <span
              className={`block${locale === "vi" ? " font-nom" : ""}`}
              data-testid="archive-print-pdf-hanzi"
            >
              {printPdfLabel.hanzi}
            </span>
          ) : null}
        </button>
      </BottomSheet>

      <div className="print-only print-archive p-6 text-black">
        <h1>
          {t("appName")} · {formatGregorianDate(from, locale)} →{" "}
          {formatGregorianDate(to, locale)}
        </h1>
        {days.map((d) => (
          <div key={d.date} className="event-row">
            <strong style={{ color: "#FF3B30" }}>{d.title}</strong>{" "}
            <span style={{ color: "#666" }}>
              {formatGregorianDate(d.date, locale)}
            </span>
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
                  {i.pack ? (
                    <span>
                      {" "}
                      (
                      {formatSettingsLabel(
                        packCategoryMessageKey(i.pack),
                        t(packCategoryMessageKey(i.pack)),
                        locale,
                        settings.hanziSideBySide,
                      )}
                      )
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}

function DateBound({
  title,
  ymd,
  rangeMode,
  locale,
  system,
  yearOptions,
  gYearOptions,
  gMonthOptions,
  onTraditional,
  onGregorian,
  fallbackTrad,
}: {
  title: string;
  ymd: string;
  rangeMode: RangeMode;
  locale: AppLocale;
  system: "cn" | "kr" | "vi" | "jp";
  yearOptions: Array<{ year: number; label: string }>;
  gYearOptions: Array<{ year: number; label: string }>;
  gMonthOptions: Array<{ month: number; label: string }>;
  onTraditional: (
    year: number,
    month: number,
    isLeapMonth: boolean,
    day: number,
  ) => void;
  onGregorian: (year: number, month: number, day: number) => void;
  fallbackTrad: {
    year: number;
    month: number;
    day: number;
    isLeapMonth: boolean;
  };
}) {
  const g = parseYmd(ymd);
  const trad = (() => {
    try {
      return toTraditional(ymd, system, locale);
    } catch {
      return fallbackTrad;
    }
  })();

  const monthOptions = listMonthOptions(trad.year, system, locale);
  const dayOptions = listDayOptions(
    trad.year,
    trad.month,
    trad.isLeapMonth,
    system,
    locale,
  );
  const gDayOptions = listGregorianDayOptions(g.year, g.month, locale);

  const dateSelectClass =
    locale === "vi"
      ? "min-w-0 w-full appearance-none rounded-xl bg-[color:var(--event-pill-bg)] px-3 py-3 text-[15px] leading-tight outline-none sm:px-1 sm:text-center sm:text-[13px]"
      : selectClass;

  const yearSelect = (
    <select
      className={dateSelectClass}
      value={trad.year}
      aria-label="year"
      onChange={(e) =>
        onTraditional(
          Number(e.target.value),
          trad.month,
          trad.isLeapMonth,
          trad.day,
        )
      }
    >
      {yearOptions.map((opt) => (
        <option key={opt.year} value={opt.year}>
          {opt.label}
        </option>
      ))}
    </select>
  );

  const monthSelect = (
    <select
      className={dateSelectClass}
      value={encodeMonthValue(trad.month, trad.isLeapMonth)}
      aria-label="month"
      onChange={(e) => {
        const { month, isLeapMonth } = decodeMonthValue(e.target.value);
        onTraditional(trad.year, month, isLeapMonth, trad.day);
      }}
    >
      {monthOptions.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );

  const daySelect = (
    <select
      className={dateSelectClass}
      value={trad.day}
      aria-label="day"
      onChange={(e) =>
        onTraditional(
          trad.year,
          trad.month,
          trad.isLeapMonth,
          Number(e.target.value),
        )
      }
    >
      {dayOptions.map((opt) => (
        <option key={opt.day} value={opt.day}>
          {opt.label}
        </option>
      ))}
    </select>
  );

  const gregorianYearSelect = (
    <select
      className={selectClass}
      value={g.year}
      aria-label="year"
      onChange={(e) =>
        onGregorian(Number(e.target.value), g.month, g.day)
      }
    >
      {gYearOptions.map((opt) => (
        <option key={opt.year} value={opt.year}>
          {opt.label}
        </option>
      ))}
    </select>
  );

  const gregorianMonthSelect = (
    <select
      className={selectClass}
      value={g.month}
      aria-label="month"
      onChange={(e) => onGregorian(g.year, Number(e.target.value), g.day)}
    >
      {gMonthOptions.map((opt) => (
        <option key={opt.month} value={opt.month}>
          {opt.label}
        </option>
      ))}
    </select>
  );

  const gregorianDaySelect = (
    <select
      className={selectClass}
      value={g.day}
      aria-label="day"
      onChange={(e) =>
        onGregorian(g.year, g.month, Number(e.target.value))
      }
    >
      {gDayOptions.map((opt) => (
        <option key={opt.day} value={opt.day}>
          {opt.label}
        </option>
      ))}
    </select>
  );

  return (
    <div className="mb-4">
      <div
        className={`mb-2 text-[13px] text-[color:var(--foreground-secondary)]${locale === "vi" ? "" : ""}`}
      >
        {title}
      </div>
      {rangeMode === "traditional" ? (
        <div className={
          locale === "vi"
            ? "grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,0.92fr)_minmax(0,1.58fr)_minmax(0,1.70fr)] sm:gap-1"
            : "grid grid-cols-1 gap-2 sm:grid-cols-3"
        }>
          {locale === "vi" ? (
            <>
              {daySelect}
              {monthSelect}
              {yearSelect}
            </>
          ) : (
            <>
              {yearSelect}
              {monthSelect}
              {daySelect}
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {locale === "vi" ? (
            <>
              {gregorianDaySelect}
              {gregorianMonthSelect}
              {gregorianYearSelect}
            </>
          ) : (
            <>
              {gregorianYearSelect}
              {gregorianMonthSelect}
              {gregorianDaySelect}
            </>
          )}
        </div>
      )}
    </div>
  );
}
