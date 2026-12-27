"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/app/providers";
import { BottomSheet } from "@/components/sheets/BottomSheet";
import {
  festivalCategoryMessageKey,
  getActiveFestivals,
  SANFU_SHUJIU_MARKERS,
  SOLAR_TERM_FESTIVALS,
  localizeFestival,
} from "@/data/festivals";
import {
  formatGregorianDate,
  formatSettingsLabel,
  formatVietnameseDayMonth,
  parseYmd,
  toGregorian,
  toTraditional,
  traditionalDateExists,
} from "@/lib/calendar-engine";
import {
  gregorianYmdForFestivalEntry,
  searchDetailOpenForUserEvent,
} from "@/lib/festival-date";
import { SideBySideTitle } from "@/components/ui/SideBySideTitle";
import type { MessageKey } from "@/i18n";

type SearchHit = {
  id: string;
  title: string;
  hanzi?: string;
  subtitle: string;
  ymd?: string;
  /** Open EventDetailSheet with `ymd` instead of jumping to week. */
  openDetail?: boolean;
};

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
  const sideBySide = settings.hanziSideBySide;
  const [q, setQ] = useState("");

  const label = (key: MessageKey) =>
    formatSettingsLabel(key, t(key), locale, sideBySide);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return [] as SearchHit[];
    const out: SearchHit[] = [];
    const system = settings.calendarSystem;

    // Quick jump: ISO YYYY-MM-DD or Vietnamese DD-MM-YYYY
    const isoMatch = query.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const viMatch =
      locale === "vi" ? query.match(/^(\d{2})-(\d{2})-(\d{4})$/) : null;
    let jumpYmd: string | null = null;
    if (isoMatch) {
      jumpYmd = query;
    } else if (viMatch) {
      const [, dd, mm, yyyy] = viMatch;
      const candidate = `${yyyy}-${mm}-${dd}`;
      const g = parseYmd(candidate);
      if (
        g.year === Number(yyyy) &&
        g.month === Number(mm) &&
        g.day === Number(dd) &&
        g.month >= 1 &&
        g.month <= 12 &&
        g.day >= 1 &&
        g.day <= 31
      ) {
        jumpYmd = candidate;
      }
    }
    if (jumpYmd) {
      out.push({
        id: `jump-g-${jumpYmd}`,
        title: t("search.jumpGregorian"),
        subtitle: formatGregorianDate(jumpYmd, locale),
        ymd: jumpYmd,
      });
    }
    // Traditional jump: Vietnamese D/M or D/M/Y; other locales M/D or Y/M/D.
    const viTradMatch =
      locale === "vi"
        ? query.match(/^(\d{1,2})[/-](\d{1,2})(?:[/-](\d{4}))?$/)
        : null;
    const tradMatch = query.match(/^(\d{4}[/-])?(\d{1,2})[/-](\d{1,2})$/);
    if (viTradMatch || tradMatch) {
      let year: number;
      let month: number;
      let day: number;
      if (viTradMatch) {
        year = viTradMatch[3]
          ? Number(viTradMatch[3])
          : toTraditional(new Date().toISOString().slice(0, 10), system).year;
        day = Number(viTradMatch[1]);
        month = Number(viTradMatch[2]);
      } else {
        const match = tradMatch!;
        year = match[1]
          ? Number(match[1].replace(/[/-]/, ""))
          : toTraditional(new Date().toISOString().slice(0, 10), system).year;
        month = Number(match[2]);
        day = Number(match[3]);
      }
      const td = { year, month, day, isLeapMonth: false };
      if (traditionalDateExists(td, system)) {
        const g = toGregorian(td, system);
        const traditionalLabel =
          locale === "vi"
            ? `${formatVietnameseDayMonth(month, day, false)} năm ${year}`
            : `${year}/${month}/${day}`;
        out.push({
          id: `jump-t-${g.date}`,
          title: t("search.jumpTraditional"),
          subtitle: `${traditionalLabel} → ${formatGregorianDate(g.date, locale)}`,
          ymd: g.date,
        });
      }
    }

    for (const f of [
      ...getActiveFestivals(system, settings),
      ...(settings.showSolarTerms ? SOLAR_TERM_FESTIVALS : []),
      ...(settings.showSanfuShujiu ? SANFU_SHUJIU_MARKERS : []),
    ]) {
      const loc = localizeFestival(f, locale);
      const blob = `${loc.title} ${loc.hanzi} ${loc.introduction}`.toLowerCase();
      if (!blob.includes(query)) continue;
      const occurrenceYmd = gregorianYmdForFestivalEntry(
        f,
        selectedYmd,
        system,
      );
      const categoryKey = f.pack
        ? festivalCategoryMessageKey(f, settings.calendarSystem)
        : f.type === "solarTerm"
          ? "category.solarTerm"
          : f.type === "seasonalMarker"
            ? "category.sanfuShujiu"
            : "category.festival";
      out.push({
        id: f.id,
        title: loc.title,
        hanzi: sideBySide ? loc.hanzi : undefined,
        subtitle: formatSettingsLabel(
          categoryKey,
          t(categoryKey),
          locale,
          sideBySide,
        ),
        ymd: occurrenceYmd ?? undefined,
        openDetail: true,
      });
    }
    for (const e of events) {
      if (`${e.title} ${e.notes ?? ""}`.toLowerCase().includes(query)) {
        const open = searchDetailOpenForUserEvent(e.id, e.gregorianDate);
        out.push({
          id: open.id,
          title: e.title,
          subtitle: formatGregorianDate(open.ymd, locale),
          ymd: open.ymd,
          openDetail: true,
        });
      }
    }
    return out.slice(0, 40);
  }, [q, settings, locale, events, t, sideBySide, selectedYmd]);

  function selectDay(ymd: string) {
    setSelectedYmd(ymd);
    const tr = toTraditional(ymd, settings.calendarSystem, locale);
    setFocusTraditional({
      year: tr.year,
      month: tr.month,
      isLeapMonth: tr.isLeapMonth,
    });
  }

  return (
    <BottomSheet open={open} onClose={closeSheet}>
      <h2
        className={`mb-3 text-[22px] font-bold${locale === "vi" && sideBySide ? " font-nom" : ""}`}
      >
        {label("search")}
      </h2>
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
              if (r.openDetail) {
                // Festival / solar term / seasonal marker / user event:
                // pin selectedYmd to the hit's real date so EventDetailSheet
                // (date line, Rokuyo, solar-term timestamp) is not "today".
                if (r.ymd) selectDay(r.ymd);
                setDetailId(r.id);
                openSheet("event-detail");
                return;
              }
              if (r.ymd) {
                selectDay(r.ymd);
                setView("week");
                closeSheet();
              }
            }}
          >
            <SideBySideTitle
              className="font-medium"
              title={r.title}
              hanzi={r.hanzi}
              enabled={sideBySide}
              locale={locale}
            />
            <span
              className={`text-[13px] text-[color:var(--foreground-secondary)]${
                locale === "vi" && sideBySide ? " font-nom" : ""
              }`}
            >
              {r.subtitle}
            </span>
          </button>
        ))}
      </div>
    </BottomSheet>
  );
}
