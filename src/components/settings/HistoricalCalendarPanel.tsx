"use client";

import { useApp } from "@/app/providers";
import {
  formatSettingsLabel,
  settingsLabelParts,
} from "@/lib/calendar-engine";
import type { MessageKey } from "@/i18n/messages/en";

const SECTIONS = [
  {
    titleKey: "historical.cn.title",
    bodyKey: "historical.cn.body",
  },
  {
    titleKey: "historical.vi.title",
    bodyKey: "historical.vi.body",
  },
  {
    titleKey: "historical.kr.title",
    bodyKey: "historical.kr.body",
  },
  {
    titleKey: "historical.jp.title",
    bodyKey: "historical.jp.body",
  },
] as const;

export function HistoricalCalendarPanel({ onBack }: { onBack: () => void }) {
  const { t, locale, settings } = useApp();
  const sideBySide = settings.hanziSideBySide;
  const nomClass = locale === "vi" && sideBySide ? " font-nom" : "";
  const label = (key: MessageKey) =>
    formatSettingsLabel(key, t(key), locale, sideBySide);
  // Vietnamese page title stacks Hán-Nôm under quốc ngữ (like archive.hint);
  // the Settings entry row and other locales keep `primary · hanzi`.
  const pageTitle =
    locale === "vi"
      ? settingsLabelParts(
          "settings.historicalCalendar",
          t("settings.historicalCalendar"),
          locale,
          sideBySide,
        )
      : null;

  return (
    <div id="settings-historical-calendar-panel">
      <div className="mb-4 flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          className={`-ml-1 flex min-h-9 items-center gap-0.5 rounded-full px-2 py-1 text-[15px] text-[color:var(--accent)]${nomClass}`}
          aria-label={t("back")}
        >
          <span aria-hidden="true" className="text-[22px] leading-none">
            ‹
          </span>
          <span>{label("settings")}</span>
        </button>
      </div>

      <h2 className="mb-4 px-1 text-[22px] font-bold leading-snug">
        {pageTitle ? (
          <>
            <span className="block">{pageTitle.primary}</span>
            {pageTitle.hanzi ? (
              <span className="block font-nom">{pageTitle.hanzi}</span>
            ) : null}
          </>
        ) : (
          <span className={nomClass || undefined}>
            {label("settings.historicalCalendar")}
          </span>
        )}
      </h2>

      <section className="mb-5 overflow-hidden rounded-2xl bg-[color:var(--surface-elevated)] px-4 py-3">
        <p className="text-[15px] leading-relaxed text-[color:var(--foreground)]">
          {t("historical.intro")}
        </p>
      </section>

      {SECTIONS.map(({ titleKey, bodyKey }) => (
        <section
          key={titleKey}
          className="mb-5 overflow-hidden rounded-2xl bg-[color:var(--surface-elevated)] px-4 py-2"
        >
          <div
            className={`py-2 text-[13px] font-semibold leading-snug text-[color:var(--foreground-secondary)]${nomClass}`}
          >
            {label(titleKey)}
          </div>
          <p className="border-t border-[color:var(--separator)] py-3 text-[15px] leading-relaxed">
            {t(bodyKey)}
          </p>
        </section>
      ))}
    </div>
  );
}
