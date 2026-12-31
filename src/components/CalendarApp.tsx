"use client";

import { useState } from "react";
import { useApp } from "@/app/providers";
import { PhoneShell } from "@/components/chrome/PhoneShell";
import { TopBar } from "@/components/chrome/TopBar";
import { BottomBar } from "@/components/chrome/BottomBar";
import { MonthView } from "@/components/month/MonthView";
import { YearView } from "@/components/year/YearView";
import { WeekView } from "@/components/week/WeekView";
import { EventDetailSheet } from "@/components/sheets/EventDetailSheet";
import { EventFormSheet } from "@/components/sheets/EventFormSheet";
import { SearchSheet } from "@/components/search/SearchSheet";
import { ArchiveSheet } from "@/components/archive/ArchiveSheet";
import { SettingsSheet } from "@/components/settings/SettingsSheet";
import {
  formatMonthTitle,
  formatYearStemBranch,
  todayInSystem,
  toTraditional,
} from "@/lib/calendar-engine";
import {
  resolveYearViewFocusYear,
  type TraditionalMonthKey,
} from "@/lib/month-scroll";

/** Shared calendar UI for `/` and every language entry path. */
export function CalendarApp() {
  const {
    view,
    setView,
    weekMode,
    setWeekMode,
    settings,
    locale,
    openSheet,
    setSelectedYmd,
    setDetailId,
    setFocusTraditional,
    focusTraditional,
    selectedYmd,
    hydrated,
  } = useApp();
  const [scrollToken, setScrollToken] = useState(0);
  /** Month currently at the top of the month scroller (header / year back chrome). */
  const [visibleMonth, setVisibleMonth] = useState<TraditionalMonthKey | null>(
    null,
  );
  const system = settings.calendarSystem;

  if (!hydrated) {
    return (
      <PhoneShell>
        <div className="flex flex-1 items-center justify-center text-[color:var(--foreground-secondary)]">
          …
        </div>
      </PhoneShell>
    );
  }

  const today = todayInSystem(system);
  const todayTrad = toTraditional(today, system, locale);
  const selectedTrad = toTraditional(selectedYmd, system, locale);

  function goToday() {
    setSelectedYmd(today);
    setFocusTraditional({
      year: todayTrad.year,
      month: todayTrad.month,
      isLeapMonth: todayTrad.isLeapMonth,
    });
    setScrollToken((n) => n + 1);
    if (view === "week") {
      // stay
    } else {
      setView("month");
    }
  }

  function openDay(ymd: string) {
    const tr = toTraditional(ymd, system, locale);
    setSelectedYmd(ymd);
    setFocusTraditional({
      year: tr.year,
      month: tr.month,
      isLeapMonth: tr.isLeapMonth,
    });
    setView("week");
  }

  function openDetail(id: string) {
    setDetailId(id);
    openSheet("event-detail");
  }

  /** Open festival/event detail without leaving month or shifting the month scroll focus */
  function openDetailOnDay(ymd: string, id: string) {
    setSelectedYmd(ymd);
    setDetailId(id);
    openSheet("event-detail");
  }

  const sideBySide = settings.hanziSideBySide;
  const monthChromeYear = resolveYearViewFocusYear(
    visibleMonth?.year,
    focusTraditional?.year,
    todayTrad.year,
  );
  const backLabel =
    view === "week"
      ? formatMonthTitle(
          focusTraditional?.month ?? selectedTrad.month,
          focusTraditional?.isLeapMonth ?? selectedTrad.isLeapMonth,
          locale,
          sideBySide,
        )
      : view === "month"
        ? formatYearStemBranch(monthChromeYear, locale, sideBySide)
        : undefined;

  return (
    <PhoneShell>
      <TopBar
        backLabel={backLabel}
        onBack={
          view === "year"
            ? undefined
            : () => {
                if (view === "week") setView("month");
                else if (view === "month") setView("year");
              }
        }
        title={view === "year" ? undefined : undefined}
        showViewToggle={view === "week"}
        weekMode={weekMode}
        onToggleWeekMode={() =>
          setWeekMode(weekMode === "timeline" ? "list" : "timeline")
        }
        onSearch={() => openSheet("search")}
        onAdd={() => {
          openSheet("event-form");
        }}
      />

      {view === "month" && (
        <MonthView
          onOpenDay={openDay}
          onOpenDetail={openDetailOnDay}
          onVisibleMonthChange={setVisibleMonth}
          scrollToken={scrollToken}
        />
      )}
      {view === "year" && (
        <YearView
          focusYear={monthChromeYear}
          scrollToken={scrollToken}
          onOpenMonth={(year, month, isLeapMonth) => {
            setFocusTraditional({ year, month, isLeapMonth });
            setView("month");
            setScrollToken((n) => n + 1);
          }}
        />
      )}
      {view === "week" && <WeekView onOpenDetail={openDetail} />}

      <BottomBar onToday={goToday} />

      <EventDetailSheet />
      <EventFormSheet />
      <SearchSheet />
      <ArchiveSheet />
      <SettingsSheet />
    </PhoneShell>
  );
}
