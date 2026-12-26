"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/app/providers";
import { BottomSheet } from "@/components/sheets/BottomSheet";
import {
  SOLAR_TERM_FESTIVALS,
  localizeFestival,
} from "@/data/festivals";
import {
  toGregorian,
  toTraditional,
  traditionalDateExists,
} from "@/lib/calendar-engine";
import {
  getFestivalsForSettings,
  packCategoryMessageKey,
  packFestivalDate,
} from "@/lib/festivals";
import { SideBySideTitle } from "@/components/ui/SideBySideTitle";

export function SearchSheet() {
  const {
    sheet,
    closeSheet,
    t,
    settings,
    locale,
    events,
    selectedYmd,
    setSelectedYmd,
    setView,
    setDetailId,
    openSheet,
    setFocusTraditional,
  } = useApp();
  const open = sheet === "search";
  const [q, setQ] = useState("");

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query)
      return [] as Array<{
        id: string;
        title: string;
        hanzi?: string;
        subtitle: string;
        ymd?: string;
        festivalYmd?: string;
      }>;
    const out: Array<{
      id: string;
      title: string;
      hanzi?: string;
      subtitle: string;
      ymd?: string;
      festivalYmd?: string;
    }> = [];

    // Quick jump: YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(query)) {
      out.push({ id: `jump-g-${query}`, title: t("search.jumpGregorian"), subtitle: query, ymd: query });
    }
    // Traditional jump: M/D or Y/M/D
    const tradMatch = query.match(/^(\d{4}[/-])?(\d{1,2})[/-](\d{1,2})$/);
    if (tradMatch) {
      const year = tradMatch[1] ? Number(tradMatch[1].replace(/[/-]/, "")) : toTraditional(new Date().toISOString().slice(0, 10), settings.calendarSystem).year;
      const month = Number(tradMatch[2]);
      const day = Number(tradMatch[3]);
      const td = { year, month, day, isLeapMonth: false };
      if (traditionalDateExists(td, settings.calendarSystem)) {
        const g = toGregorian(td, settings.calendarSystem);
        out.push({
          id: `jump-t-${g.date}`,
          title: t("search.jumpTraditional"),
          subtitle: `${year}/${month}/${day} → ${g.date}`,
          ymd: g.date,
        });
      }
    }

    for (const f of [
      ...getFestivalsForSettings(settings.calendarSystem, settings),
      ...(settings.showSolarTerms ? SOLAR_TERM_FESTIVALS : []),
    ]) {
      const loc = localizeFestival(f, locale);
      const blob = `${loc.title} ${loc.hanzi} ${loc.introduction}`.toLowerCase();
      if (blob.includes(query)) {
        out.push({
          id: f.id,
          title: loc.title,
          hanzi: settings.hanziSideBySide ? loc.hanzi : undefined,
          subtitle:
            f.type === "solarTerm"
              ? t("category.solarTerm")
              : f.pack
                ? t(packCategoryMessageKey(f.pack))
                : t("category.festival"),
          festivalYmd:
            f.type === "festival" &&
            f.traditionalMonth > 0 &&
            f.traditionalDay > 0 &&
            f.solarTermIndex == null &&
            f.flags.daysAfterPrevWinterSolstice == null &&
            !f.flags.lastDayOfMonth12
            ? packFestivalDate(
                f,
                toTraditional(selectedYmd, settings.calendarSystem).year,
                settings.calendarSystem,
              )
            : undefined,
        });
      }
    }
    for (const e of events) {
      if (`${e.title} ${e.notes ?? ""}`.toLowerCase().includes(query)) {
        out.push({
          id: e.id,
          title: e.title,
          subtitle: e.gregorianDate,
          ymd: e.gregorianDate,
        });
      }
    }
    return out.slice(0, 40);
  }, [q, settings, locale, events, t, selectedYmd]);

  return (
    <BottomSheet open={open} onClose={closeSheet}>
      <h2 className="mb-3 text-[22px] font-bold">{t("search")}</h2>
      <input
        autoFocus
        className="mb-4 w-full rounded-xl bg-[color:var(--surface-elevated)] px-3 py-3 text-[16px] outline-none"
        placeholder={t("search.placeholder")}
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="space-y-1">
        {results.length === 0 && q.trim() && (
          <div className="text-[14px] text-[color:var(--foreground-secondary)]">
            {t("search.noResults")}
          </div>
        )}
        {results.map((r) => (
          <button
            key={r.id + r.subtitle}
            type="button"
            className="flex w-full flex-col rounded-xl bg-[color:var(--surface-elevated)] px-3 py-3 text-left"
            onClick={() => {
              if (r.ymd) {
                setSelectedYmd(r.ymd);
                const tr = toTraditional(r.ymd, settings.calendarSystem, locale);
                setFocusTraditional({
                  year: tr.year,
                  month: tr.month,
                  isLeapMonth: tr.isLeapMonth,
                });
                setView("week");
                closeSheet();
              } else {
                if (r.festivalYmd) {
                  setSelectedYmd(r.festivalYmd);
                  const tr = toTraditional(r.festivalYmd, settings.calendarSystem, locale);
                  setFocusTraditional({
                    year: tr.year,
                    month: tr.month,
                    isLeapMonth: tr.isLeapMonth,
                  });
                }
                setDetailId(r.id);
                openSheet("event-detail");
              }
            }}
          >
            <SideBySideTitle
              className="font-medium"
              title={r.title}
              hanzi={r.hanzi}
              enabled={settings.hanziSideBySide}
              locale={locale}
            />
            <span className="text-[13px] text-[color:var(--foreground-secondary)]">
              {r.subtitle}
            </span>
          </button>
        ))}
      </div>
    </BottomSheet>
  );
}
