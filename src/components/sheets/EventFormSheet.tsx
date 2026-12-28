"use client";

import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/app/providers";
import { BottomSheet } from "./BottomSheet";
import {
  clampDayForMonth,
  decodeMonthValue,
  encodeMonthValue,
  formatEventFormLabel,
  formatGregorianConversionHint,
  formatGregorianConversionHintHanzi,
  listDayOptions,
  listMonthOptions,
  listYearOptions,
  mondayBasedWeekday,
  resolveLeapForYear,
  toGregorian,
  toTraditional,
  todayInSystem,
  traditionalToGregorianYmd,
  TRADITIONAL_YEAR_MAX,
  TRADITIONAL_YEAR_MIN,
} from "@/lib/calendar-engine";
import type { UserEvent } from "@/lib/db/schema";
import type { MessageKey } from "@/i18n/messages/en";
import {
  defaultRepeatUntilDate,
  type RepeatEndKind,
} from "@/lib/events/repeat-end";
import {
  coerceReminderForMode,
  defaultReminderMinutes,
  reminderLabelKey,
  reminderOptionsForMode,
} from "@/lib/events/reminders";
import { exportEventForSystemImport } from "@/lib/ics/export";
import { handOffIcsToSystemCalendar } from "@/lib/ics/handoff";
import { isAndroidNative } from "@/lib/native/platform";

export function EventFormSheet() {
  const {
    sheet,
    closeSheet,
    t,
    settings,
    locale,
    selectedYmd,
    upsertEvent,
    editingEvent,
    setEditingEvent,
  } = useApp();
  const open = sheet === "event-form";
  const system = settings.calendarSystem;
  const sideBySide = settings.hanziSideBySide;
  const label = (key: MessageKey) =>
    formatEventFormLabel(key, t(key), locale, sideBySide);
  const base = toTraditional(selectedYmd || todayInSystem(system), system, locale);

  const [title, setTitle] = useState("");
  const [year, setYear] = useState(base.year);
  const [month, setMonth] = useState(base.month);
  const [day, setDay] = useState(base.day);
  const [isLeapMonth, setIsLeapMonth] = useState(base.isLeapMonth);
  const [allDay, setAllDay] = useState(true);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [repeat, setRepeat] = useState<UserEvent["repeat"]>("none");
  const [repeatEnd, setRepeatEnd] = useState<RepeatEndKind>("never");
  const [repeatCount, setRepeatCount] = useState(1);
  const [untilYear, setUntilYear] = useState(base.year + 1);
  const [untilMonth, setUntilMonth] = useState(base.month);
  const [untilDay, setUntilDay] = useState(base.day);
  const [untilIsLeapMonth, setUntilIsLeapMonth] = useState(base.isLeapMonth);
  const [reminder, setReminder] = useState<number | null>(
    defaultReminderMinutes(true),
  );
  const [notes, setNotes] = useState("");
  const [missingDay30, setMissingDay30] =
    useState<UserEvent["missingDay30"]>("advance29");
  const [leapMonthRegular, setLeapMonthRegular] =
    useState<UserEvent["leapMonthRegular"]>("regularOnly");
  const [leapMonthEvent, setLeapMonthEvent] =
    useState<UserEvent["leapMonthEvent"]>("preferLeap");
  const [showSpecial, setShowSpecial] = useState(false);
  // Web: checked by default. Android Capacitor: unchecked (local notifications cover reminders).
  const [syncToSystemCalendar, setSyncToSystemCalendar] = useState(
    () => !isAndroidNative(),
  );

  function applyUntilFromStart(
    y: number,
    m: number,
    d: number,
    leap: boolean,
  ) {
    const next = defaultRepeatUntilDate(
      { year: y, month: m, day: d, isLeapMonth: leap },
      system,
    );
    setUntilYear(next.year);
    setUntilMonth(next.month);
    setUntilDay(next.day);
    setUntilIsLeapMonth(next.isLeapMonth);
  }

  useEffect(() => {
    if (!open) return;
    if (editingEvent) {
      setTitle(editingEvent.title);
      setYear(editingEvent.traditionalYear);
      setMonth(editingEvent.traditionalMonth);
      setDay(editingEvent.traditionalDay);
      setIsLeapMonth(editingEvent.isLeapMonth);
      setAllDay(editingEvent.allDay);
      setStartTime(editingEvent.startTime ?? "09:00");
      setEndTime(editingEvent.endTime ?? "10:00");
      setRepeat(editingEvent.repeat);
      setRepeatEnd(editingEvent.repeatEnd ?? "never");
      setRepeatCount(Math.max(1, editingEvent.repeatCount ?? 1));
      if (
        editingEvent.repeatUntilYear != null &&
        editingEvent.repeatUntilMonth != null &&
        editingEvent.repeatUntilDay != null
      ) {
        setUntilYear(editingEvent.repeatUntilYear);
        setUntilMonth(editingEvent.repeatUntilMonth);
        setUntilDay(editingEvent.repeatUntilDay);
        setUntilIsLeapMonth(Boolean(editingEvent.repeatUntilIsLeapMonth));
      } else {
        const next = defaultRepeatUntilDate(
          {
            year: editingEvent.traditionalYear,
            month: editingEvent.traditionalMonth,
            day: editingEvent.traditionalDay,
            isLeapMonth: editingEvent.isLeapMonth,
          },
          system,
        );
        setUntilYear(next.year);
        setUntilMonth(next.month);
        setUntilDay(next.day);
        setUntilIsLeapMonth(next.isLeapMonth);
      }
      setReminder(
        coerceReminderForMode(
          editingEvent.reminderMinutes ?? null,
          editingEvent.allDay,
        ),
      );
      setNotes(editingEvent.notes ?? "");
      setMissingDay30(editingEvent.missingDay30);
      setLeapMonthRegular(editingEvent.leapMonthRegular);
      setLeapMonthEvent(editingEvent.leapMonthEvent);
      setSyncToSystemCalendar(false);
    } else {
      const b = toTraditional(selectedYmd, system, locale);
      setTitle("");
      setYear(b.year);
      setMonth(b.month);
      setDay(b.day);
      setIsLeapMonth(b.isLeapMonth);
      setAllDay(true);
      setStartTime("09:00");
      setEndTime("10:00");
      setRepeat("none");
      setRepeatEnd("never");
      setRepeatCount(1);
      const next = defaultRepeatUntilDate(
        {
          year: b.year,
          month: b.month,
          day: b.day,
          isLeapMonth: b.isLeapMonth,
        },
        system,
      );
      setUntilYear(next.year);
      setUntilMonth(next.month);
      setUntilDay(next.day);
      setUntilIsLeapMonth(next.isLeapMonth);
      setReminder(defaultReminderMinutes(true));
      setNotes("");
      setMissingDay30("advance29");
      setLeapMonthRegular("regularOnly");
      setLeapMonthEvent("preferLeap");
      setSyncToSystemCalendar(!isAndroidNative());
    }
  }, [open, editingEvent, selectedYmd, system, locale]);

  function onAllDayChange(nextAllDay: boolean) {
    setAllDay(nextAllDay);
    setReminder((current) => coerceReminderForMode(current, nextAllDay));
  }

  const yearOptions = useMemo(() => listYearOptions(locale), [locale]);
  /** End-date years cannot precede the event start year; start picker stays full range. */
  const untilYearOptions = useMemo(
    () => yearOptions.filter((opt) => opt.year >= year),
    [yearOptions, year],
  );
  const monthOptions = useMemo(
    () => listMonthOptions(year, system, locale),
    [year, system, locale],
  );
  const dayOptions = useMemo(
    () => listDayOptions(year, month, isLeapMonth, system, locale),
    [year, month, isLeapMonth, system, locale],
  );
  const untilMonthOptions = useMemo(
    () => listMonthOptions(untilYear, system, locale),
    [untilYear, system, locale],
  );
  const untilDayOptions = useMemo(
    () => listDayOptions(untilYear, untilMonth, untilIsLeapMonth, system, locale),
    [untilYear, untilMonth, untilIsLeapMonth, system, locale],
  );

  const leap = useMemo(
    () => monthOptions.find((m) => m.isLeapMonth)?.month ?? null,
    [monthOptions],
  );

  // Keep leap / day valid when year or month options change.
  useEffect(() => {
    const nextLeap = resolveLeapForYear(year, month, isLeapMonth, system);
    if (nextLeap !== isLeapMonth) {
      setIsLeapMonth(nextLeap);
      return;
    }
    const nextDay = clampDayForMonth(year, month, isLeapMonth, day, system);
    if (nextDay !== day) setDay(nextDay);
  }, [year, month, isLeapMonth, day, system]);

  useEffect(() => {
    const nextLeap = resolveLeapForYear(
      untilYear,
      untilMonth,
      untilIsLeapMonth,
      system,
    );
    if (nextLeap !== untilIsLeapMonth) {
      setUntilIsLeapMonth(nextLeap);
      return;
    }
    const nextDay = clampDayForMonth(
      untilYear,
      untilMonth,
      untilIsLeapMonth,
      untilDay,
      system,
    );
    if (nextDay !== untilDay) setUntilDay(nextDay);
  }, [untilYear, untilMonth, untilIsLeapMonth, untilDay, system]);

  // End date cannot be earlier than the event start (by Gregorian).
  useEffect(() => {
    const startG = traditionalToGregorianYmd(
      year,
      month,
      day,
      isLeapMonth,
      system,
    );
    const untilG = traditionalToGregorianYmd(
      untilYear,
      untilMonth,
      untilDay,
      untilIsLeapMonth,
      system,
    );
    if (startG && untilG && untilG < startG) {
      setUntilYear(year);
      setUntilMonth(month);
      setUntilDay(day);
      setUntilIsLeapMonth(isLeapMonth);
    }
  }, [
    year,
    month,
    day,
    isLeapMonth,
    untilYear,
    untilMonth,
    untilDay,
    untilIsLeapMonth,
    system,
  ]);

  const gregorianYmd = useMemo(
    () => traditionalToGregorianYmd(year, month, day, isLeapMonth, system),
    [year, month, day, isLeapMonth, system],
  );

  const gregorianHint = useMemo(() => {
    if (!gregorianYmd) return "";
    const dow = mondayBasedWeekday(gregorianYmd);
    return formatGregorianConversionHint(
      gregorianYmd,
      locale,
      t(`weekday.${dow}` as "weekday.0"),
    );
  }, [gregorianYmd, locale, t]);

  const gregorianHintHanzi = useMemo(() => {
    if (!gregorianYmd) return null;
    return formatGregorianConversionHintHanzi(
      gregorianYmd,
      locale,
      sideBySide,
    );
  }, [gregorianYmd, locale, sideBySide]);

  const untilGregorianYmd = useMemo(
    () =>
      traditionalToGregorianYmd(
        untilYear,
        untilMonth,
        untilDay,
        untilIsLeapMonth,
        system,
      ),
    [untilYear, untilMonth, untilDay, untilIsLeapMonth, system],
  );

  const untilGregorianHint = useMemo(() => {
    if (!untilGregorianYmd) return "";
    const dow = mondayBasedWeekday(untilGregorianYmd);
    return formatGregorianConversionHint(
      untilGregorianYmd,
      locale,
      t(`weekday.${dow}` as "weekday.0"),
    );
  }, [untilGregorianYmd, locale, t]);

  const specialVisible =
    repeat === "yearlyTraditional" && (day === 30 || isLeapMonth || leap === month);
  const repeatActive = repeat !== "none";

  useEffect(() => {
    setShowSpecial(specialVisible);
  }, [specialVisible]);

  function onYearChange(nextYear: number) {
    const y = Math.min(
      TRADITIONAL_YEAR_MAX,
      Math.max(TRADITIONAL_YEAR_MIN, nextYear),
    );
    const nextLeap = resolveLeapForYear(y, month, isLeapMonth, system);
    const nextDay = clampDayForMonth(y, month, nextLeap, day, system);
    setYear(y);
    setIsLeapMonth(nextLeap);
    setDay(nextDay);
  }

  function onMonthChange(value: string) {
    const { month: nextMonth, isLeapMonth: nextLeap } = decodeMonthValue(value);
    const nextDay = clampDayForMonth(year, nextMonth, nextLeap, day, system);
    setMonth(nextMonth);
    setIsLeapMonth(nextLeap);
    setDay(nextDay);
  }

  function onUntilYearChange(nextYear: number) {
    const y = Math.min(
      TRADITIONAL_YEAR_MAX,
      Math.max(TRADITIONAL_YEAR_MIN, nextYear),
    );
    const nextLeap = resolveLeapForYear(y, untilMonth, untilIsLeapMonth, system);
    const nextDay = clampDayForMonth(y, untilMonth, nextLeap, untilDay, system);
    setUntilYear(y);
    setUntilIsLeapMonth(nextLeap);
    setUntilDay(nextDay);
  }

  function onUntilMonthChange(value: string) {
    const { month: nextMonth, isLeapMonth: nextLeap } = decodeMonthValue(value);
    const nextDay = clampDayForMonth(
      untilYear,
      nextMonth,
      nextLeap,
      untilDay,
      system,
    );
    setUntilMonth(nextMonth);
    setUntilIsLeapMonth(nextLeap);
    setUntilDay(nextDay);
  }

  function onRepeatChange(next: UserEvent["repeat"]) {
    setRepeat(next);
    if (next === "none") {
      setRepeatEnd("never");
      return;
    }
    // Fresh default end date when turning repeat on
    if (repeat === "none") {
      applyUntilFromStart(year, month, day, isLeapMonth);
      setRepeatCount(1);
      setRepeatEnd("never");
    }
  }

  function onRepeatEndChange(next: RepeatEndKind) {
    setRepeatEnd(next);
    if (next === "count") setRepeatCount((c) => Math.max(1, c));
    if (next === "untilDate") {
      applyUntilFromStart(year, month, day, isLeapMonth);
    }
  }

  function onSyncToSystemCalendarChange(checked: boolean) {
    setSyncToSystemCalendar(checked);
    if (!checked || !isAndroidNative()) return;
    void import("@/lib/native/device-calendar")
      .then((m) => m.requestDeviceCalendarAccess(locale))
      .then((granted) => {
        if (!granted) setSyncToSystemCalendar(false);
      });
  }

  async function save() {
    if (!title.trim()) return;
    let gregorianDate = selectedYmd;
    try {
      gregorianDate = toGregorian(
        { year, month, day, isLeapMonth },
        system,
      ).date;
    } catch {
      // keep selected
    }
    const now = Date.now();
    const effectiveEnd: RepeatEndKind =
      repeat === "none" ? "never" : repeatEnd;
    const event: UserEvent = {
      id: editingEvent?.id ?? `ev-${now}`,
      title: title.trim(),
      notes,
      traditionalYear: year,
      traditionalMonth: month,
      traditionalDay: day,
      isLeapMonth,
      gregorianDate,
      allDay,
      startTime: allDay ? undefined : startTime,
      endTime: allDay ? undefined : endTime,
      repeat,
      repeatEnd: effectiveEnd,
      repeatCount: effectiveEnd === "count" ? Math.max(1, repeatCount) : 1,
      repeatUntilYear:
        effectiveEnd === "untilDate" ? untilYear : undefined,
      repeatUntilMonth:
        effectiveEnd === "untilDate" ? untilMonth : undefined,
      repeatUntilDay: effectiveEnd === "untilDate" ? untilDay : undefined,
      repeatUntilIsLeapMonth:
        effectiveEnd === "untilDate" ? untilIsLeapMonth : false,
      reminderMinutes: reminder,
      missingDay30,
      leapMonthRegular,
      leapMonthEvent,
      color: "#AF52DE",
      createdAt: editingEvent?.createdAt ?? now,
      updatedAt: now,
    };
    // One-shot import of this new event only — never on edit (would duplicate).
    // Save to IndexedDB first; then hand off (iOS: same-tab GET; others: blob).
    const shouldSync = !editingEvent && syncToSystemCalendar;
    const reminderText =
      locale === "ja" || locale === "ko" || locale === "vi"
        ? t("event.reminder")
        : undefined;
    const icsInput = {
      id: event.id,
      title: event.title,
      notes: event.notes,
      allDay: event.allDay,
      startTime: event.startTime,
      endTime: event.endTime,
      traditional: {
        year: event.traditionalYear,
        month: event.traditionalMonth,
        day: event.traditionalDay,
        isLeapMonth: event.isLeapMonth,
      },
      repeat: event.repeat,
      repeatEnd: event.repeatEnd,
      repeatCount: event.repeatCount,
      repeatUntilYear: event.repeatUntilYear,
      repeatUntilMonth: event.repeatUntilMonth,
      repeatUntilDay: event.repeatUntilDay,
      repeatUntilIsLeapMonth: event.repeatUntilIsLeapMonth,
      reminderMinutes: event.reminderMinutes,
      missingDay30: event.missingDay30,
      leapMonthRegular: event.leapMonthRegular,
      leapMonthEvent: event.leapMonthEvent,
      gregorianDate: event.gregorianDate,
    };
    const ics = shouldSync && !isAndroidNative()
      ? exportEventForSystemImport(icsInput, system, {
          years: 10,
          reminderText,
        })
      : "";

    await upsertEvent(event);

    if (shouldSync && isAndroidNative()) {
      void import("@/lib/native/device-calendar").then((m) =>
        m.addToDeviceCalendar(icsInput, system, locale),
      );
    } else if (shouldSync && ics) {
      handOffIcsToSystemCalendar({
        ics,
        link: {
          id: event.id,
          title: event.title,
          notes: event.notes,
          allDay: event.allDay,
          startTime: event.startTime,
          endTime: event.endTime,
          traditionalYear: event.traditionalYear,
          traditionalMonth: event.traditionalMonth,
          traditionalDay: event.traditionalDay,
          isLeapMonth: event.isLeapMonth,
          repeat: event.repeat,
          repeatEnd: event.repeatEnd,
          repeatCount: event.repeatCount,
          repeatUntilYear: event.repeatUntilYear,
          repeatUntilMonth: event.repeatUntilMonth,
          repeatUntilDay: event.repeatUntilDay,
          repeatUntilIsLeapMonth: event.repeatUntilIsLeapMonth,
          reminderMinutes: event.reminderMinutes,
          missingDay30: event.missingDay30,
          leapMonthRegular: event.leapMonthRegular,
          leapMonthEvent: event.leapMonthEvent,
          gregorianDate: event.gregorianDate,
          system,
          reminderText,
        },
      });
    }

    setEditingEvent(null);
    closeSheet();
  }

  const selectClass =
    "min-w-0 appearance-none rounded-lg bg-[color:var(--event-pill-bg)] px-1.5 py-2 text-[13px] leading-tight outline-none";

  const dateSelectClass =
    locale === "vi"
      ? "min-w-0 appearance-none rounded-lg bg-[color:var(--event-pill-bg)] px-1 py-2 text-center text-[13px] leading-tight outline-none"
      : selectClass;

  const yearSelect = (
    <select
      className={dateSelectClass}
      value={year}
      aria-label="year"
      onChange={(e) => onYearChange(Number(e.target.value))}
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
      value={encodeMonthValue(month, isLeapMonth)}
      aria-label="month"
      onChange={(e) => onMonthChange(e.target.value)}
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
      value={day}
      aria-label="day"
      onChange={(e) => setDay(Number(e.target.value))}
    >
      {dayOptions.map((opt) => (
        <option key={opt.day} value={opt.day}>
          {opt.label}
        </option>
      ))}
    </select>
  );

  return (
    <BottomSheet open={open} onClose={() => { setEditingEvent(null); closeSheet(); }}>
      <h2
        className={`mb-4 text-[22px] font-bold${locale === "vi" && sideBySide ? " font-nom" : ""}`}
      >
        {label(editingEvent ? "event.edit" : "event.new")}
      </h2>
      <label className="mb-3 block">
        <div className="mb-1 text-[13px] text-[color:var(--foreground-secondary)]">
          {label("event.title")}
        </div>
        <input
          className="w-full rounded-xl bg-[color:var(--surface-elevated)] px-3 py-3 text-[16px] outline-none"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("event.titlePlaceholder")}
        />
      </label>

      <div className="mb-3 rounded-xl bg-[color:var(--surface-elevated)] p-3">
        <div className="mb-2 text-[13px] text-[color:var(--foreground-secondary)]">
          {label("event.date")}
        </div>
        <div
          className={
            locale === "vi"
              ? "grid grid-cols-[minmax(0,0.92fr)_minmax(0,1.58fr)_minmax(0,1.70fr)] gap-1"
              : "grid grid-cols-[minmax(0,1.45fr)_minmax(0,1.05fr)_minmax(0,0.85fr)] gap-1.5"
          }
          data-testid="traditional-date-picker"
        >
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
        {gregorianHint ? (
          <div
            className="mt-2 text-[12px] leading-snug text-[color:var(--foreground-secondary)]"
            data-testid="gregorian-hint"
          >
            <div>{gregorianHint}</div>
            {gregorianHintHanzi ? (
              <div
                className={locale === "vi" ? "font-nom" : undefined}
                data-testid="gregorian-hint-hanzi"
              >
                {gregorianHintHanzi}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <label className="mb-3 flex items-center justify-between rounded-xl bg-[color:var(--surface-elevated)] px-3 py-3">
        <span>{label("allDay")}</span>
        <input
          type="checkbox"
          checked={allDay}
          onChange={(e) => onAllDayChange(e.target.checked)}
        />
      </label>
      {!allDay && (
        <div className="mb-3 flex gap-2">
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="flex-1 rounded-xl bg-[color:var(--surface-elevated)] px-3 py-3" />
          <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="flex-1 rounded-xl bg-[color:var(--surface-elevated)] px-3 py-3" />
        </div>
      )}

      <label className="mb-3 block">
        <div className="mb-1 text-[13px] text-[color:var(--foreground-secondary)]">{label("event.repeat")}</div>
        <select
          className="w-full rounded-xl bg-[color:var(--surface-elevated)] px-3 py-3"
          value={repeat}
          onChange={(e) => onRepeatChange(e.target.value as UserEvent["repeat"])}
        >
          <option value="none">{t("event.repeat.none")}</option>
          <option value="yearlyTraditional">{label("event.repeat.yearly")}</option>
          <option value="monthlyTraditional">{label("event.repeat.monthly")}</option>
        </select>
      </label>

      {repeatActive ? (
        <>
          <label className="mb-3 block" data-testid="repeat-end">
            <div className="mb-1 text-[13px] text-[color:var(--foreground-secondary)]">
              {label("event.repeatEnd")}
            </div>
            <select
              className="w-full rounded-xl bg-[color:var(--surface-elevated)] px-3 py-3"
              value={repeatEnd}
              onChange={(e) =>
                onRepeatEndChange(e.target.value as RepeatEndKind)
              }
            >
              <option value="never">{t("event.repeatEnd.never")}</option>
              <option value="count">{t("event.repeatEnd.count")}</option>
              <option value="untilDate">{t("event.repeatEnd.onDate")}</option>
            </select>
          </label>

          {repeatEnd === "count" ? (
            <div
              className="mb-3 flex items-center justify-between gap-3 rounded-xl bg-[color:var(--surface-elevated)] px-3 py-3"
              data-testid="repeat-end-count"
            >
              <span className="text-[13px] text-[color:var(--foreground-secondary)]">
                {label("event.repeatEnd.endsAt")}
              </span>
              <div className="flex shrink-0 items-stretch overflow-hidden rounded-lg bg-[color:var(--event-pill-bg)]">
                <button
                  type="button"
                  className="min-w-[40px] px-3 py-2 text-[17px] leading-none disabled:opacity-40"
                  aria-label={t("event.repeatEnd.minus")}
                  disabled={repeatCount <= 1}
                  onClick={() => setRepeatCount((c) => Math.max(1, c - 1))}
                >
                  −
                </button>
                <div className="flex min-w-[4.5rem] items-center justify-center border-x border-[color:var(--separator)] px-2 text-[15px]">
                  {repeatCount === 1
                    ? t("event.repeatEnd.timesOne")
                    : t("event.repeatEnd.times", { n: repeatCount })}
                </div>
                <button
                  type="button"
                  className="min-w-[40px] px-3 py-2 text-[17px] leading-none"
                  aria-label={t("event.repeatEnd.plus")}
                  onClick={() => setRepeatCount((c) => c + 1)}
                >
                  +
                </button>
              </div>
            </div>
          ) : null}

          {repeatEnd === "untilDate" ? (
            <div
              className="mb-3 rounded-xl bg-[color:var(--surface-elevated)] p-3"
              data-testid="repeat-end-date"
            >
              <div className="mb-2 text-[13px] text-[color:var(--foreground-secondary)]">
                {label("event.repeatEnd.endDate")}
              </div>
              <div
                className={
                  locale === "vi"
                    ? "grid grid-cols-[minmax(0,0.92fr)_minmax(0,1.58fr)_minmax(0,1.70fr)] gap-1"
                    : "grid grid-cols-[minmax(0,1.45fr)_minmax(0,1.05fr)_minmax(0,0.85fr)] gap-1.5"
                }
                data-testid="repeat-end-date-picker"
              >
                {locale === "vi" ? (
                  <>
                    <select
                      className={dateSelectClass}
                      value={untilDay}
                      aria-label="until-day"
                      onChange={(e) => setUntilDay(Number(e.target.value))}
                    >
                      {untilDayOptions.map((opt) => (
                        <option key={opt.day} value={opt.day}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <select
                      className={dateSelectClass}
                      value={encodeMonthValue(untilMonth, untilIsLeapMonth)}
                      aria-label="until-month"
                      onChange={(e) => onUntilMonthChange(e.target.value)}
                    >
                      {untilMonthOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <select
                      className={dateSelectClass}
                      value={untilYear}
                      aria-label="until-year"
                      onChange={(e) => onUntilYearChange(Number(e.target.value))}
                    >
                      {untilYearOptions.map((opt) => (
                        <option key={opt.year} value={opt.year}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </>
                ) : (
                  <>
                    <select
                      className={dateSelectClass}
                      value={untilYear}
                      aria-label="until-year"
                      onChange={(e) => onUntilYearChange(Number(e.target.value))}
                    >
                      {untilYearOptions.map((opt) => (
                        <option key={opt.year} value={opt.year}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <select
                      className={dateSelectClass}
                      value={encodeMonthValue(untilMonth, untilIsLeapMonth)}
                      aria-label="until-month"
                      onChange={(e) => onUntilMonthChange(e.target.value)}
                    >
                      {untilMonthOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <select
                      className={dateSelectClass}
                      value={untilDay}
                      aria-label="until-day"
                      onChange={(e) => setUntilDay(Number(e.target.value))}
                    >
                      {untilDayOptions.map((opt) => (
                        <option key={opt.day} value={opt.day}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </div>
              {untilGregorianHint ? (
                <div className="mt-2 text-[12px] leading-snug text-[color:var(--foreground-secondary)]">
                  {untilGregorianHint}
                </div>
              ) : null}
            </div>
          ) : null}
        </>
      ) : null}

      {specialVisible && (
        <div className="mb-3 rounded-xl bg-[color:var(--surface-elevated)] p-3">
          <button type="button" className="mb-2 w-full text-left font-semibold" onClick={() => setShowSpecial((v) => !v)}>
            {label("event.specialRules")} {showSpecial ? "▾" : "▸"}
          </button>
          {showSpecial && (
            <div className="space-y-3 text-[14px]">
              {day === 30 && (
                <label className="block">
                  <div className="mb-1 text-[color:var(--foreground-secondary)]">{t("event.missingDay30")}</div>
                  <select className="w-full rounded-lg bg-[color:var(--event-pill-bg)] px-2 py-2" value={missingDay30} onChange={(e) => setMissingDay30(e.target.value as UserEvent["missingDay30"])}>
                    <option value="advance29">{t("event.missingDay30.advance29")}</option>
                    <option value="defer1">{t("event.missingDay30.defer1")}</option>
                    <option value="skip">{t("event.missingDay30.skip")}</option>
                  </select>
                </label>
              )}
              {!isLeapMonth && (
                <label className="block">
                  <div className="mb-1 text-[color:var(--foreground-secondary)]">{label("event.leapRegular")}</div>
                  <select className="w-full rounded-lg bg-[color:var(--event-pill-bg)] px-2 py-2" value={leapMonthRegular} onChange={(e) => setLeapMonthRegular(e.target.value as UserEvent["leapMonthRegular"])}>
                    <option value="regularOnly">{t("event.leapRegular.regularOnly")}</option>
                    <option value="leapOnly">{t("event.leapRegular.leapOnly")}</option>
                    <option value="both">{t("event.leapRegular.both")}</option>
                  </select>
                </label>
              )}
              {isLeapMonth && (
                <label className="block">
                  <div className="mb-1 text-[color:var(--foreground-secondary)]">{label("event.leapEvent")}</div>
                  <select className="w-full rounded-lg bg-[color:var(--event-pill-bg)] px-2 py-2" value={leapMonthEvent} onChange={(e) => setLeapMonthEvent(e.target.value as UserEvent["leapMonthEvent"])}>
                    <option value="preferLeap">{t("event.leapEvent.preferLeap")}</option>
                    <option value="leapOnly">{t("event.leapEvent.leapOnly")}</option>
                    <option value="bothInLeapYear">{t("event.leapEvent.bothInLeapYear")}</option>
                  </select>
                </label>
              )}
            </div>
          )}
        </div>
      )}

      <label className="mb-3 block">
        <div className="mb-1 text-[13px] text-[color:var(--foreground-secondary)]">{label("event.reminder")}</div>
        <select
          className="w-full rounded-xl bg-[color:var(--surface-elevated)] px-3 py-3"
          value={reminder == null ? "none" : String(reminder)}
          onChange={(e) => {
            const v = e.target.value;
            setReminder(v === "none" ? null : Number(v));
          }}
        >
          <option value="none">{t("event.reminder.none")}</option>
          {reminderOptionsForMode(allDay).map((minutes) => {
            const key = reminderLabelKey(minutes, allDay);
            return (
              <option
                key={`${allDay ? "allDay" : "timed"}-${minutes}`}
                value={String(minutes)}
              >
                {key ? t(key) : String(minutes)}
              </option>
            );
          })}
        </select>
      </label>

      <label className="mb-3 block">
        <div className="mb-1 text-[13px] text-[color:var(--foreground-secondary)]">{label("event.notes")}</div>
        <textarea
          className="min-h-[80px] w-full rounded-xl bg-[color:var(--surface-elevated)] px-3 py-3"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </label>

      {!editingEvent ? (
        <label
          className="mb-4 flex items-center justify-between rounded-xl bg-[color:var(--surface-elevated)] px-3 py-3"
          data-testid="sync-to-system-calendar"
        >
          <span>
            {label(
              repeat === "none"
                ? "event.syncToSystemCalendar"
                : "event.syncToSystemCalendar.decade",
            )}
          </span>
          <input
            type="checkbox"
            checked={syncToSystemCalendar}
            onChange={(e) => onSyncToSystemCalendarChange(e.target.checked)}
          />
        </label>
      ) : null}

      <button
        type="button"
        onClick={save}
        className="mb-2 w-full rounded-xl bg-[color:var(--accent)] py-3 text-center text-[17px] font-semibold text-white"
      >
        {label("save")}
      </button>
    </BottomSheet>
  );
}
