"use client";

import { useRef } from "react";
import { useApp } from "@/app/providers";
import { BottomSheet } from "@/components/sheets/BottomSheet";
import { LOCALES, type Locale } from "@/i18n";
import {
  exportBackupJson,
  importBackupJson,
  type AppSettings,
} from "@/lib/db/schema";
import { exportToIcs } from "@/lib/ics/export";
import type { CalendarSystem } from "@/lib/calendar-engine";

export function SettingsSheet() {
  const { sheet, closeSheet, t, settings, updateSettings, events, locale } =
    useApp();
  const open = sheet === "settings";
  const fileRef = useRef<HTMLInputElement>(null);

  async function setLocaleManual(loc: Locale) {
    await updateSettings({ localeMode: "manual", locale: loc });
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
    <BottomSheet open={open} onClose={closeSheet}>
      <h2 className="mb-4 text-[22px] font-bold">{t("settings")}</h2>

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

      <Section title={t("settings.theme")}>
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
    </BottomSheet>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-5 overflow-hidden rounded-2xl bg-[color:var(--surface-elevated)] px-4 py-2">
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
