"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/app/providers";
import { AboutPanel } from "@/components/settings/AboutPanel";
import { HistoricalCalendarPanel } from "@/components/settings/HistoricalCalendarPanel";
import { BottomSheet } from "@/components/sheets/BottomSheet";
import {
  BACKGROUND_PRESETS,
  getBackgroundPreset,
} from "@/data/backgrounds";
import { LOCALES, type Locale } from "@/i18n";
import { compressImageFile } from "@/lib/background/compress";
import {
  clearUploadedBackground,
  exportBackupJson,
  getUploadedBackground,
  importBackupJson,
  saveUploadedBackground,
  type AppSettings,
} from "@/lib/db/schema";
import { exportToIcs } from "@/lib/ics/export";
import { appendHakkaFestivalsToIcs } from "@/lib/ics/hakka";
import { isAndroidNative } from "@/lib/native/platform";
import {
  clearSettingsSubpageNav,
  registerSettingsSubpageNav,
} from "@/lib/native/settings-nav";
import {
  formatSettingsLabel,
  type CalendarSystem,
} from "@/lib/calendar-engine";
import type { MessageKey } from "@/i18n/messages/en";

type SettingsTab = "general" | "festivals" | "appearance";
type SettingsView = "tabs" | "about" | "historical";

const SETTINGS_TABS: readonly SettingsTab[] = [
  "general",
  "festivals",
  "appearance",
];

export function SettingsSheet() {
  const { sheet, closeSheet, t, settings, updateSettings, events, locale } =
    useApp();
  const open = sheet === "settings";
  const sideBySide = settings.hanziSideBySide;
  const nomClass = locale === "vi" && sideBySide ? " font-nom" : "";
  const label = (key: MessageKey) =>
    formatSettingsLabel(key, t(key), locale, sideBySide);
  const fileRef = useRef<HTMLInputElement>(null);
  const bgFileRef = useRef<HTMLInputElement>(null);
  const [hasUpload, setHasUpload] = useState(false);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [uploadTick, setUploadTick] = useState(0);
  const [tab, setTab] = useState<SettingsTab>("general");
  const [view, setView] = useState<SettingsView>("tabs");
  const [wasOpen, setWasOpen] = useState(open);

  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setTab("general");
      setView("tabs");
    }
  }

  useEffect(() => {
    if (!open) return;
    registerSettingsSubpageNav({
      subpageOpen: view !== "tabs",
      closeSubpage: () => setView("tabs"),
    });
    return clearSettingsSubpageNav;
  }, [open, view]);

  useEffect(() => {
    if (!open) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    (async () => {
      const row = await getUploadedBackground();
      if (cancelled) return;
      setHasUpload(Boolean(row));
      if (row) {
        objectUrl = URL.createObjectURL(row.data);
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        setUploadPreview(objectUrl);
      } else {
        setUploadPreview(null);
      }
    })();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, settings.backgroundMode, uploadTick]);

  useEffect(() => {
    if (!open || (view !== "about" && view !== "historical")) return;
    const panelId =
      view === "about"
        ? "settings-about-panel"
        : "settings-historical-calendar-panel";
    const panel = document.getElementById(panelId);
    const scroller = panel?.closest(".scroll-touch");
    if (scroller) scroller.scrollTop = 0;
  }, [open, view]);

  async function setLocaleManual(loc: Locale) {
    await updateSettings({ localeMode: "manual", locale: loc });
  }

  async function pickBackgroundFile(file: File) {
    const blob = await compressImageFile(file);
    await saveUploadedBackground(blob, blob.type || "image/jpeg");
    setHasUpload(true);
    setUploadTick((n) => n + 1);
    await updateSettings({ backgroundMode: "upload" });
  }

  async function removeUploadedBackground() {
    await clearUploadedBackground();
    setHasUpload(false);
    setUploadPreview(null);
    setUploadTick((n) => n + 1);
    if (settings.backgroundMode === "upload") {
      await updateSettings({ backgroundMode: "none" });
    }
  }

  async function toggle<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    await updateSettings({ [key]: value } as Partial<AppSettings>);
  }

  async function backup() {
    const json = await exportBackupJson();
    const { saveAndShareText } = await import("@/lib/native/files");
    await saveAndShareText({
      filename: "east-asian-calendar-backup.json",
      text: json,
      mimeType: "application/json",
      dialogTitle: t("settings.backup"),
    });
  }

  async function notify(text: string) {
    if (!isAndroidNative()) return alert(text);
    // Capacitor's alert() dialog has an English "OK" button in every language.
    const { EastAsianCalendar } = await import("@/lib/native/plugin");
    await EastAsianCalendar.showToast({ text });
  }

  async function restoreFile(file: File) {
    try {
      const text = await file.text();
      await importBackupJson(text);
      await notify(t("settings.restoreSuccess"));
      location.reload();
    } catch {
      await notify(t("settings.restoreFail"));
    }
  }

  function icsExport() {
    const userIcs = exportToIcs(
      events.map((e) => ({
        id: e.id,
        title: e.title,
        notes: e.notes,
        allDay: e.allDay,
        startTime: e.startTime,
        endTime: e.endTime,
        traditional: {
          year: e.traditionalYear,
          month: e.traditionalMonth,
          day: e.traditionalDay,
          isLeapMonth: e.isLeapMonth,
        },
        repeat: e.repeat,
        repeatEnd: e.repeatEnd,
        repeatCount: e.repeatCount,
        repeatUntilYear: e.repeatUntilYear,
        repeatUntilMonth: e.repeatUntilMonth,
        repeatUntilDay: e.repeatUntilDay,
        repeatUntilIsLeapMonth: e.repeatUntilIsLeapMonth,
        reminderMinutes: e.reminderMinutes,
        missingDay30: e.missingDay30,
        leapMonthRegular: e.leapMonthRegular,
        leapMonthEvent: e.leapMonthEvent,
        gregorianDate: e.gregorianDate,
      })),
      settings.calendarSystem,
      { years: 10, reminderText: locale === "ja" || locale === "ko" || locale === "vi" ? t("event.reminder") : undefined },
    );
    const ics = appendHakkaFestivalsToIcs(
      userIcs,
      settings.calendarSystem,
      locale,
      settings,
      { years: 10 },
    );
    void (async () => {
      const { saveAndShareText } = await import("@/lib/native/files");
      await saveAndShareText({
        filename: "east-asian-calendar.ics",
        text: ics,
        mimeType: "text/calendar;charset=utf-8",
        dialogTitle: t("settings.icsExport"),
      });
    })();
  }

  function selectTab(element: HTMLElement, next: SettingsTab) {
    if (next === tab) return;
    setTab(next);
    const sheet = element.closest('[role="tablist"]')?.parentElement?.parentElement;
    const scroller = sheet?.querySelector(":scope > .scroll-touch");
    if (scroller) scroller.scrollTop = 0;
  }

  function openSubpage(element: HTMLElement, next: Exclude<SettingsView, "tabs">) {
    setView(next);
    const sheet = element.closest(".scroll-touch")?.parentElement;
    const scroller =
      sheet?.querySelector(":scope > .scroll-touch") ??
      element.closest(".scroll-touch");
    if (scroller) scroller.scrollTop = 0;
  }

  function openAbout(element: HTMLElement) {
    openSubpage(element, "about");
  }

  function openHistorical(element: HTMLElement) {
    openSubpage(element, "historical");
  }

  const showAbout = view === "about";
  const showHistorical = view === "historical";
  const showSubpage = showAbout || showHistorical;

  return (
    <BottomSheet
      open={open}
      onClose={closeSheet}
      translucent={
        !showSubpage &&
        tab === "appearance" &&
        (settings.backgroundMode ?? "none") !== "none"
      }
      header={
        showSubpage ? undefined : (
          <>
            <h2
              className={`mb-3 text-[22px] font-bold${locale === "vi" && sideBySide ? " font-nom" : ""}`}
            >
              {label("settings")}
            </h2>
            <div
              role="tablist"
              aria-label={label("settings")}
              className="settings-segmented"
              onKeyDown={(e) => {
                const index = SETTINGS_TABS.indexOf(tab);
                let next: SettingsTab;
                if (e.key === "ArrowLeft") {
                  next =
                    SETTINGS_TABS[
                      (index - 1 + SETTINGS_TABS.length) % SETTINGS_TABS.length
                    ]!;
                } else if (e.key === "ArrowRight") {
                  next = SETTINGS_TABS[(index + 1) % SETTINGS_TABS.length]!;
                } else if (e.key === "Home") {
                  next = "general";
                } else if (e.key === "End") {
                  next = "appearance";
                } else {
                  return;
                }
                e.preventDefault();
                selectTab(e.currentTarget, next);
                document.getElementById(`settings-tab-${next}`)?.focus();
              }}
            >
              <span
                aria-hidden="true"
                className="settings-segmented-thumb"
                style={{
                  transform: `translateX(${SETTINGS_TABS.indexOf(tab) * 100}%)`,
                }}
              />
              {(
                [
                  ["general", "settings.tab.general"],
                  ["festivals", "settings.tab.festivals"],
                  ["appearance", "settings.tab.appearance"],
                ] as const
              ).map(([id, labelKey]) => {
                const selected = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    id={`settings-tab-${id}`}
                    aria-selected={selected}
                    aria-controls={`settings-panel-${id}`}
                    tabIndex={selected ? 0 : -1}
                    className={`settings-segmented-tab${nomClass}`}
                    onClick={(e) => selectTab(e.currentTarget, id)}
                  >
                    {label(labelKey)}
                  </button>
                );
              })}
            </div>
          </>
        )
      }
    >
      {showAbout ? (
        <AboutPanel onBack={() => setView("tabs")} />
      ) : showHistorical ? (
        <HistoricalCalendarPanel onBack={() => setView("tabs")} />
      ) : tab === "general" ? (
        <div
          role="tabpanel"
          id="settings-panel-general"
          aria-labelledby="settings-tab-general"
        >
          <Section title={label("settings.language")} titleClassName={nomClass}>
            <Radio
              checked={settings.localeMode === "system"}
              label={label("settings.language.system")}
              onChange={() => updateSettings({ localeMode: "system" })}
            />
            {LOCALES.map((loc) => (
              <Radio
                key={loc}
                checked={settings.localeMode === "manual" && settings.locale === loc}
                label={
                  (
                    {
                      "zh-CN": "简体中文",
                      "zh-TW": "繁體中文",
                      en: "English",
                      ja: "日本語",
                      ko: "한국어",
                      vi: "Tiếng Việt",
                    } as const
                  )[loc]
                }
                onChange={() => setLocaleManual(loc)}
              />
            ))}
            <div className="mt-1 text-[12px] text-[color:var(--foreground-secondary)]">
              {locale}
            </div>
          </Section>

          <Section
            title={label("settings.calendarSystem")}
            titleClassName={nomClass}
          >
            {(["cn", "vi", "kr", "jp"] as CalendarSystem[]).map((sys) => (
              <Radio
                key={sys}
                checked={settings.calendarSystem === sys}
                label={label(`settings.system.${sys}`)}
                onChange={() => toggle("calendarSystem", sys)}
              />
            ))}
          </Section>

          <section
            id="settings-historical-calendar-entry"
            className="mb-5 overflow-hidden rounded-2xl bg-[color:var(--surface-elevated)] px-4"
          >
            <button
              type="button"
              className={`flex w-full items-center justify-between gap-3 py-3 text-left text-[15px]${nomClass}`}
              aria-label={label("settings.historicalCalendar")}
              onClick={(e) => openHistorical(e.currentTarget)}
            >
              <span className="min-w-0 flex-1 leading-snug break-words">
                {label("settings.historicalCalendar")}
              </span>
              <span
                aria-hidden="true"
                className="shrink-0 text-[color:var(--foreground-secondary)]"
              >
                ›
              </span>
            </button>
          </section>

          <Section title={label("settings.festivals")} titleClassName={nomClass}>
            <Toggle
              label={label("settings.festivals.hanziSideBySide")}
              checked={settings.hanziSideBySide}
              onChange={(v) => toggle("hanziSideBySide", v)}
            />
            <Toggle
              label={label("settings.festivals.ganZhi")}
              checked={settings.showGanZhi}
              onChange={(v) => toggle("showGanZhi", v)}
            />
            <Toggle
              label={label("settings.festivals.solarTerms")}
              checked={settings.showSolarTerms}
              onChange={(v) => toggle("showSolarTerms", v)}
            />
            <Toggle
              label={label("settings.festivals.sanfuShujiu")}
              checked={settings.showSanfuShujiu}
              onChange={(v) => toggle("showSanfuShujiu", v)}
            />
            <Toggle
              label={label("settings.festivals.sonEomneunNal")}
              description={t("settings.festivals.sonEomneunNal.desc")}
              checked={settings.showSonEomneunNal}
              onChange={(v) => toggle("showSonEomneunNal", v)}
            />
            <Toggle
              label={label("settings.festivals.rokuyo")}
              checked={settings.showRokuyo}
              onChange={(v) => toggle("showRokuyo", v)}
            />
          </Section>

          <Section title={label("settings.weekStart")} titleClassName={nomClass}>
            {(["monday", "sunday"] as const).map((day) => (
              <Radio
                key={day}
                checked={settings.weekStart === day}
                label={label(`settings.weekStart.${day}`)}
                onChange={() => toggle("weekStart", day)}
              />
            ))}
          </Section>

          <Section title={label("settings.data")} titleClassName={nomClass}>
            <button
              type="button"
              className={`block w-full border-b border-[color:var(--separator)] py-3 text-left text-[15px] leading-snug break-words${nomClass}`}
              onClick={backup}
            >
              {label("settings.backup")}
            </button>
            <button
              type="button"
              className={`block w-full border-b border-[color:var(--separator)] py-3 text-left text-[15px] leading-snug break-words${nomClass}`}
              onClick={() => fileRef.current?.click()}
            >
              {label("settings.restore")}
            </button>
            <input
              ref={fileRef}
              type="file"
              // Android file pickers often report .json with another type and grey it out.
              accept={isAndroidNative() ? undefined : "application/json,.json"}
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void restoreFile(f);
              }}
            />
            <button
              type="button"
              className={`block w-full py-3 text-left text-[15px] leading-snug break-words${nomClass}`}
              onClick={icsExport}
            >
              {label("settings.icsExport")}
            </button>
          </Section>

          <section
            id="settings-about-entry"
            className="mb-5 overflow-hidden rounded-2xl bg-[color:var(--surface-elevated)] px-4"
          >
            <button
              type="button"
              className={`flex w-full items-center justify-between gap-3 py-3 text-left text-[15px]${nomClass}`}
              aria-label={label("settings.about")}
              onClick={(e) => openAbout(e.currentTarget)}
            >
              <span className="min-w-0 flex-1 leading-snug break-words">
                {label("settings.about")}
              </span>
              <span
                aria-hidden="true"
                className="shrink-0 text-[color:var(--foreground-secondary)]"
              >
                ›
              </span>
            </button>
          </section>
        </div>
      ) : tab === "festivals" ? (
        <div
          role="tabpanel"
          id="settings-panel-festivals"
          aria-labelledby="settings-tab-festivals"
        >
          <Section
            title={label("settings.packs.religions")}
            titleClassName={nomClass}
          >
            <Toggle
              label={label("settings.packs.buddhist")}
              checked={settings.packBuddhist}
              onChange={(v) => toggle("packBuddhist", v)}
            />
            <Toggle
              label={label("settings.packs.daoist")}
              checked={settings.packDaoist}
              onChange={(v) => toggle("packDaoist", v)}
            />
          </Section>

          <Section
            title={label("settings.packs.regional")}
            titleClassName={nomClass}
          >
            <Toggle
              label={label("settings.packs.chaoshan")}
              checked={settings.packChaoshan}
              onChange={(v) => toggle("packChaoshan", v)}
            />
            <Toggle
              label={label("settings.packs.minnanTaiwan")}
              checked={settings.packMinnanTaiwan}
              onChange={(v) => toggle("packMinnanTaiwan", v)}
            />
            <Toggle
              label={label("settings.packs.hakka")}
              checked={settings.packHakka}
              onChange={(v) => toggle("packHakka", v)}
            />
            <Toggle
              label={label("settings.packs.guangfu")}
              checked={settings.packGuangfu}
              onChange={(v) => toggle("packGuangfu", v)}
            />
            <Toggle
              label={label("settings.packs.mindong")}
              checked={settings.packMindong}
              onChange={(v) => toggle("packMindong", v)}
            />
            <Toggle
              label={label("settings.packs.wuyue")}
              checked={settings.packWuyue}
              onChange={(v) => toggle("packWuyue", v)}
            />
          </Section>

          <Section
            title={label("settings.packs.ethnic")}
            titleClassName={nomClass}
          >
            <Toggle
              label={label("settings.packs.zhongnan")}
              checked={settings.packZhongnan}
              onChange={(v) => toggle("packZhongnan", v)}
            />
            <Toggle
              label={label("settings.packs.xinan")}
              checked={settings.packXinan}
              onChange={(v) => toggle("packXinan", v)}
            />
            <Toggle
              label={label("settings.packs.beifang")}
              checked={settings.packBeifang}
              onChange={(v) => toggle("packBeifang", v)}
            />
          </Section>

          <Section
            title={label("settings.packs.other")}
            titleClassName={nomClass}
          >
            <Toggle
              label={label("settings.packs.okinawaAmami")}
              checked={settings.packOkinawaAmami}
              onChange={(v) => toggle("packOkinawaAmami", v)}
            />
          </Section>
        </div>
      ) : (
        <div
          role="tabpanel"
          id="settings-panel-appearance"
          aria-labelledby="settings-tab-appearance"
        >
          <Section
            title={label("settings.theme")}
            translucent
            titleClassName={nomClass}
          >
            <div
              role="radiogroup"
              aria-label={label("settings.theme")}
              className="grid grid-cols-3 gap-2 pb-1"
            >
              {(["system", "light", "dark"] as const).map((th) => (
                <label
                  key={th}
                  className={`flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-1.5 py-2 text-center text-[13px] leading-tight has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[color:var(--accent)] ${
                    settings.theme === th
                      ? "border-[color:var(--accent)] bg-[color:var(--event-pill-bg)] font-semibold"
                      : "border-[color:var(--separator)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="settings-theme"
                    checked={settings.theme === th}
                    onChange={() => {
                      localStorage.setItem(
                        "eac-theme-pref",
                        th === "system" ? "" : th,
                      );
                      if (th === "system")
                        localStorage.removeItem("eac-theme-pref");
                      toggle("theme", th);
                    }}
                    className="sr-only"
                  />
                  <span>{t(`settings.theme.${th}`)}</span>
                </label>
              ))}
            </div>
          </Section>

          <Section
            title={label("settings.background")}
            translucent
            titleClassName={nomClass}
          >
            <div className="grid grid-cols-4 gap-2 py-1">
              <BackgroundChip
                checked={(settings.backgroundMode ?? "none") === "none"}
                label={t("settings.background.none")}
                placeholder="—"
                onChange={() => updateSettings({ backgroundMode: "none" })}
              />
              {BACKGROUND_PRESETS.map((preset) => (
                <BackgroundChip
                  key={preset.id}
                  checked={
                    settings.backgroundMode === "preset" &&
                    settings.backgroundPresetId === preset.id
                  }
                  label={t(preset.labelKey)}
                  thumb={preset.image}
                  onChange={() =>
                    updateSettings({
                      backgroundMode: "preset",
                      backgroundPresetId: preset.id,
                    })
                  }
                />
              ))}
              <BackgroundChip
                checked={settings.backgroundMode === "upload"}
                label={t("settings.background.upload")}
                thumb={uploadPreview ?? undefined}
                placeholder="+"
                onChange={() => {
                  if (hasUpload) {
                    void updateSettings({ backgroundMode: "upload" });
                  } else {
                    bgFileRef.current?.click();
                  }
                }}
              />
            </div>
            <input
              ref={bgFileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void pickBackgroundFile(f);
              }}
            />
            {(settings.backgroundMode === "upload" || hasUpload) && (
              <div className="mb-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="rounded-full bg-[color:var(--event-pill-bg)] px-3 py-1.5 text-[13px]"
                  onClick={() => bgFileRef.current?.click()}
                >
                  {t("settings.background.upload")}
                </button>
                <button
                  type="button"
                  className="rounded-full bg-[color:var(--event-pill-bg)] px-3 py-1.5 text-[13px] text-[color:var(--accent)]"
                  onClick={() => void removeUploadedBackground()}
                >
                  {t("settings.background.removeUpload")}
                </button>
              </div>
            )}
            {(settings.backgroundMode ?? "none") !== "none" && (
              <>
                <BackgroundPreview
                  mode={settings.backgroundMode ?? "none"}
                  presetId={settings.backgroundPresetId}
                  uploadPreview={uploadPreview}
                  previewHeading={label("settings.background.preview")}
                  caption={
                    settings.backgroundMode === "upload"
                      ? t("settings.background.upload")
                      : settings.backgroundPresetId
                        ? t(
                            getBackgroundPreset(settings.backgroundPresetId)
                              ?.labelKey ?? "settings.background.presets",
                          )
                        : ""
                  }
                  locale={locale}
                  sideBySide={sideBySide}
                />
                <div className="mt-2 grid grid-cols-2 gap-4 border-t border-[color:var(--separator)] py-2">
                  <SliderRow
                    label={label("settings.background.overlay")}
                    min={30}
                    max={90}
                    value={Math.round(
                      (settings.backgroundOverlay ?? 0.68) * 100,
                    )}
                    suffix="%"
                    onChange={(v) =>
                      updateSettings({ backgroundOverlay: v / 100 })
                    }
                  />
                  <SliderRow
                    label={label("settings.background.blur")}
                    min={0}
                    max={16}
                    value={settings.backgroundBlur ?? 4}
                    suffix={
                      locale === "ja"
                        ? " 画素"
                        : locale === "ko"
                          ? " 화소"
                          : locale === "vi"
                            ? " điểm ảnh"
                            : "px"
                    }
                    onChange={(v) => updateSettings({ backgroundBlur: v })}
                  />
                </div>
              </>
            )}
          </Section>
        </div>
      )}
    </BottomSheet>
  );
}

function Section({
  title,
  children,
  translucent = false,
  titleClassName = "",
}: {
  title: string;
  children: React.ReactNode;
  translucent?: boolean;
  titleClassName?: string;
}) {
  return (
    <section
      className={`overflow-hidden rounded-2xl py-2 ${
        translucent
          ? "settings-section-glass mb-3 px-3 backdrop-blur-md"
          : "mb-5 bg-[color:var(--surface-elevated)] px-4"
      }`}
    >
      <div
        className={`py-2 text-[13px] font-semibold leading-snug break-words text-[color:var(--foreground-secondary)]${titleClassName}`}
      >
        {title}
      </div>
      {children}
    </section>
  );
}

function Radio({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-[color:var(--separator)] py-3 text-[15px]">
      <span className="min-w-0 flex-1 leading-snug break-words">{label}</span>
      <input type="radio" checked={checked} onChange={onChange} className="shrink-0" />
    </label>
  );
}

function BackgroundChip({
  checked,
  label,
  thumb,
  placeholder = "—",
  onChange,
}: {
  checked: boolean;
  label: string;
  thumb?: string;
  /** Shown in the icon box when there is no thumbnail. */
  placeholder?: string;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={checked}
      className={`flex min-w-0 flex-col items-center gap-1 rounded-xl border p-1 text-center text-[11px] ${
        checked
          ? "border-[color:var(--accent)] bg-[color:var(--event-pill-bg)] ring-1 ring-[color:var(--accent)]"
          : "border-[color:var(--separator)]"
      }`}
    >
      {thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={thumb}
          alt=""
          width={48}
          height={48}
          referrerPolicy="no-referrer"
          className="h-11 w-full rounded-lg object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className={`flex h-11 w-full items-center justify-center rounded-lg bg-[color:var(--event-pill-bg)] text-[color:var(--foreground-secondary)] ${
            placeholder === "+"
              ? "text-[22px] font-light leading-none"
              : "text-[11px]"
          }`}
        >
          {placeholder}
        </span>
      )}
      <span className="w-full break-words leading-tight">{label}</span>
    </button>
  );
}

function SliderRow({
  label,
  min,
  max,
  value,
  suffix,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  suffix: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block text-[13px]">
      <div className="mb-1 flex items-center justify-between text-[color:var(--foreground-secondary)]">
        <span>{label}</span>
        <span>
          {value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
    </label>
  );
}

function BackgroundPreview({
  mode,
  presetId,
  uploadPreview,
  previewHeading,
  caption,
  locale,
  sideBySide,
}: {
  mode: string;
  presetId: string | null | undefined;
  uploadPreview: string | null;
  previewHeading: string;
  caption: string;
  locale: Locale;
  sideBySide: boolean;
}) {
  const src =
    mode === "upload"
      ? uploadPreview
      : mode === "preset"
        ? getBackgroundPreset(presetId)?.image
        : undefined;
  if (!src) return null;

  return (
    <div className="mt-3 border-t border-[color:var(--separator)] pt-3">
      <div
        className={`mb-2 text-[13px] font-semibold text-[color:var(--foreground-secondary)]${locale === "vi" && sideBySide ? " font-nom" : ""}`}
      >
        {previewHeading}
      </div>
      <div className="mx-auto w-full max-w-[220px]">
        <div className="overflow-hidden rounded-2xl border border-[color:var(--separator)] bg-[color:var(--event-pill-bg)] aspect-[9/16]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
        {caption ? (
          <div className="mt-2 text-center text-[13px] text-[color:var(--foreground-secondary)]">
            {caption}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Toggle({
  checked,
  label,
  description,
  onChange,
}: {
  checked: boolean;
  label: string;
  /** Optional short intro under the title (pack-style, no image). */
  description?: string;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-3 border-t border-[color:var(--separator)] py-3 text-[15px]">
      <span className="min-w-0 flex-1">
        <span className="block leading-snug break-words">{label}</span>
        {description ? (
          <span className="mt-1 block text-[13px] leading-snug text-[color:var(--foreground-secondary)] break-words">
            {description}
          </span>
        ) : null}
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 shrink-0"
      />
    </label>
  );
}
