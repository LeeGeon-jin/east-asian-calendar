"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/app/providers";
import { BottomSheet } from "@/components/sheets/BottomSheet";
import { BACKGROUND_PRESETS } from "@/data/backgrounds";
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
import type { CalendarSystem } from "@/lib/calendar-engine";

type SettingsTab = "general" | "appearance";

export function SettingsSheet() {
  const { sheet, closeSheet, t, settings, updateSettings, events, locale } =
    useApp();
  const open = sheet === "settings";
  const fileRef = useRef<HTMLInputElement>(null);
  const bgFileRef = useRef<HTMLInputElement>(null);
  const [hasUpload, setHasUpload] = useState(false);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [uploadTick, setUploadTick] = useState(0);
  const [tab, setTab] = useState<SettingsTab>("general");

  useEffect(() => {
    if (open) setTab("general");
  }, [open]);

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
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `east-asian-calendar-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function restoreFile(file: File) {
    try {
      const text = await file.text();
      await importBackupJson(text);
      alert(t("settings.restoreSuccess"));
      location.reload();
    } catch {
      alert(t("settings.restoreFail"));
    }
  }

  function icsExport() {
    const ics = exportToIcs(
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
        reminderMinutes: e.reminderMinutes ?? 15,
        missingDay30: e.missingDay30,
        leapMonthRegular: e.leapMonthRegular,
        leapMonthEvent: e.leapMonthEvent,
        gregorianDate: e.gregorianDate,
      })),
      settings.calendarSystem,
      { years: 10 },
    );
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "east-asian-calendar.ics";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <BottomSheet
      open={open}
      onClose={closeSheet}
      translucent
      header={
        <>
          <h2 className="mb-3 text-[22px] font-bold">{t("settings")}</h2>
          <div
            role="tablist"
            aria-label={t("settings")}
            className="grid grid-cols-2 gap-0.5 rounded-[9px] bg-[color:var(--segment-track)] p-0.5"
          >
            {(
              [
                ["general", "settings.tab.general"],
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
                  className={`rounded-[7px] px-3 py-1.5 text-[13px] font-semibold transition-[background-color,box-shadow,color] duration-150 ${
                    selected
                      ? "bg-[color:var(--segment-thumb)] text-[color:var(--foreground)] shadow-[var(--segment-thumb-shadow)]"
                      : "bg-transparent text-[color:var(--foreground-secondary)]"
                  }`}
                  onClick={() => setTab(id)}
                >
                  {t(labelKey)}
                </button>
              );
            })}
          </div>
        </>
      }
    >
      {tab === "general" ? (
        <div
          role="tabpanel"
          id="settings-panel-general"
          aria-labelledby="settings-tab-general"
        >
          <Section title={t("settings.language")}>
            <Radio
              checked={settings.localeMode === "system"}
              label={t("settings.language.system")}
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

          <Section title={t("settings.calendarSystem")}>
            {(["cn", "kr", "vi", "jp"] as CalendarSystem[]).map((sys) => (
              <Radio
                key={sys}
                checked={settings.calendarSystem === sys}
                label={t(`settings.system.${sys}`)}
                onChange={() => toggle("calendarSystem", sys)}
              />
            ))}
          </Section>

          <Section title={t("settings.festivals")}>
            <Toggle
              label={t("settings.festivals.solarTerms")}
              checked={settings.showSolarTerms}
              onChange={(v) => toggle("showSolarTerms", v)}
            />
            <Toggle
              label={t("settings.festivals.ganZhi")}
              checked={settings.showGanZhi}
              onChange={(v) => toggle("showGanZhi", v)}
            />
            <Toggle
              label={t("settings.festivals.hanziSideBySide")}
              checked={settings.hanziSideBySide}
              onChange={(v) => toggle("hanziSideBySide", v)}
            />
            <Toggle
              label={t("settings.festivals.rokuyo")}
              checked={settings.showRokuyo}
              onChange={(v) => toggle("showRokuyo", v)}
            />
            <Radio
              checked={settings.xiaonianDay === 23}
              label={t("settings.festivals.xiaonian23")}
              onChange={() => toggle("xiaonianDay", 23)}
            />
            <Radio
              checked={settings.xiaonianDay === 24}
              label={t("settings.festivals.xiaonian24")}
              onChange={() => toggle("xiaonianDay", 24)}
            />
            <Toggle
              label={t("settings.festivals.pack.ethnic")}
              checked={settings.packEthnic}
              onChange={(v) => toggle("packEthnic", v)}
            />
            <Toggle
              label={t("settings.festivals.pack.regional")}
              checked={settings.packRegional}
              onChange={(v) => toggle("packRegional", v)}
            />
            <Toggle
              label={t("settings.festivals.pack.daoist")}
              checked={settings.packDaoist}
              onChange={(v) => toggle("packDaoist", v)}
            />
            <Toggle
              label={t("settings.festivals.pack.buddhist")}
              checked={settings.packBuddhist}
              onChange={(v) => toggle("packBuddhist", v)}
            />
          </Section>

          <Section title={t("settings.data")}>
            <button
              type="button"
              className="block w-full border-b border-[color:var(--separator)] py-3 text-left text-[15px]"
              onClick={backup}
            >
              {t("settings.backup")}
            </button>
            <button
              type="button"
              className="block w-full border-b border-[color:var(--separator)] py-3 text-left text-[15px]"
              onClick={() => fileRef.current?.click()}
            >
              {t("settings.restore")}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void restoreFile(f);
              }}
            />
            <button
              type="button"
              className="block w-full py-3 text-left text-[15px]"
              onClick={icsExport}
            >
              {t("settings.icsExport")}
            </button>
          </Section>
        </div>
      ) : (
        <div
          role="tabpanel"
          id="settings-panel-appearance"
          aria-labelledby="settings-tab-appearance"
        >
          <Section title={t("settings.theme")} translucent>
            {(["system", "light", "dark"] as const).map((th) => (
              <Radio
                key={th}
                checked={settings.theme === th}
                label={t(`settings.theme.${th}`)}
                onChange={() => {
                  localStorage.setItem(
                    "eac-theme-pref",
                    th === "system" ? "" : th,
                  );
                  if (th === "system") localStorage.removeItem("eac-theme-pref");
                  toggle("theme", th);
                }}
              />
            ))}
          </Section>

          <Section title={t("settings.background")} translucent>
            <div className="flex flex-wrap gap-2 py-2">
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
              <div className="space-y-3 border-t border-[color:var(--separator)] py-3">
                <SliderRow
                  label={t("settings.background.overlay")}
                  min={30}
                  max={90}
                  value={Math.round((settings.backgroundOverlay ?? 0.68) * 100)}
                  suffix="%"
                  onChange={(v) =>
                    updateSettings({ backgroundOverlay: v / 100 })
                  }
                />
                <SliderRow
                  label={t("settings.background.blur")}
                  min={0}
                  max={16}
                  value={settings.backgroundBlur ?? 4}
                  suffix="px"
                  onChange={(v) => updateSettings({ backgroundBlur: v })}
                />
              </div>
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
}: {
  title: string;
  children: React.ReactNode;
  translucent?: boolean;
}) {
  return (
    <section
      className={`mb-5 overflow-hidden rounded-2xl px-4 py-2 ${
        translucent
          ? "settings-section-glass"
          : "bg-[color:var(--surface-elevated)]"
      }`}
    >
      <div className="py-2 text-[13px] font-semibold text-[color:var(--foreground-secondary)]">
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
      <span>{label}</span>
      <input type="radio" checked={checked} onChange={onChange} />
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
      className={`flex items-center gap-2 rounded-2xl border px-2 py-1.5 text-left text-[13px] ${
        checked
          ? "border-[color:var(--accent)] bg-[color:var(--event-pill-bg)]"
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
          className="h-12 w-12 rounded-lg object-cover"
        />
      ) : (
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-lg bg-[color:var(--event-pill-bg)] text-[color:var(--foreground-secondary)] ${
            placeholder === "+"
              ? "text-[22px] font-light leading-none"
              : "text-[11px]"
          }`}
        >
          {placeholder}
        </span>
      )}
      <span className="max-w-[5.5rem] leading-tight">{label}</span>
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

function Toggle({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-[color:var(--separator)] py-3 text-[15px]">
      <span>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  );
}
