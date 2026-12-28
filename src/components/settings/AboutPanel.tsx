"use client";

import { useApp } from "@/app/providers";
import {
  APP_AUTHOR,
  APP_AUTHOR_EMAIL,
  APP_AUTHOR_GITHUB_URL,
  APP_AUTHOR_LINKEDIN_URL,
  APP_COPYRIGHT,
  APP_LICENSE_ID,
  APP_VERSION,
  NOM_FONT_CREDIT,
  collectDependencyCredits,
  collectFestivalImageCredits,
} from "@/lib/about/credits";
import { formatSettingsLabel } from "@/lib/calendar-engine";
import type { MessageKey } from "@/i18n/messages/en";

const DEPENDENCY_CREDITS = collectDependencyCredits();
const SOURCE_REPO_URL = "https://github.com/LeeGeon-jin/east-asian-calendar";

const authorLinkClass =
  "flex w-full items-center justify-between gap-3 border-t border-[color:var(--separator)] py-3 text-left text-[15px] text-[color:var(--accent)]";

export function AboutPanel({ onBack }: { onBack: () => void }) {
  const { t, locale, settings, appName } = useApp();
  const sideBySide = settings.hanziSideBySide;
  const nomClass = locale === "vi" && sideBySide ? " font-nom" : "";
  const label = (key: MessageKey) =>
    formatSettingsLabel(key, t(key), locale, sideBySide);
  const imageCredits = collectFestivalImageCredits(locale);

  return (
    <div id="settings-about-panel">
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

      <div className="mb-6 flex flex-col items-center px-2 pt-2 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icon-192.png"
          alt=""
          width={72}
          height={72}
          className="mb-3 h-[72px] w-[72px] rounded-[16px]"
        />
        <div className="text-[20px] font-bold leading-snug">{appName}</div>
        <div className="mt-1 text-[13px] text-[color:var(--foreground-secondary)]">
          {t("about.version", { n: APP_VERSION })}
        </div>
      </div>

      <section className="mb-5 overflow-hidden rounded-2xl bg-[color:var(--surface-elevated)] px-4 py-3">
        <p className="text-[15px] leading-relaxed text-[color:var(--foreground)]">
          {t("about.statement")}
        </p>
      </section>

      <section className="mb-5 overflow-hidden rounded-2xl bg-[color:var(--surface-elevated)] px-4 py-2">
        <div
          className={`py-2 text-[13px] font-semibold leading-snug text-[color:var(--foreground-secondary)]${nomClass}`}
        >
          {label("about.author")}
        </div>
        <div className="border-t border-[color:var(--separator)] py-3 text-[15px]">
          {APP_AUTHOR}
        </div>
        <a
          href={`mailto:${APP_AUTHOR_EMAIL}`}
          className={authorLinkClass}
          aria-label={APP_AUTHOR_EMAIL}
        >
          <span className="min-w-0 flex-1 leading-snug break-all">
            {APP_AUTHOR_EMAIL}
          </span>
          <span
            aria-hidden="true"
            className="shrink-0 text-[color:var(--foreground-secondary)]"
          >
            ›
          </span>
        </a>
        <a
          href={APP_AUTHOR_GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={authorLinkClass}
          aria-label="GitHub"
        >
          <span className="min-w-0 flex-1 leading-snug break-words">
            GitHub
          </span>
          <span
            aria-hidden="true"
            className="shrink-0 text-[color:var(--foreground-secondary)]"
          >
            ›
          </span>
        </a>
        <a
          href={APP_AUTHOR_LINKEDIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={authorLinkClass}
          aria-label="LinkedIn"
        >
          <span className="min-w-0 flex-1 leading-snug break-words">
            LinkedIn
          </span>
          <span
            aria-hidden="true"
            className="shrink-0 text-[color:var(--foreground-secondary)]"
          >
            ›
          </span>
        </a>
      </section>

      <section className="mb-5 overflow-hidden rounded-2xl bg-[color:var(--surface-elevated)] px-4 py-2">
        <div
          className={`py-2 text-[13px] font-semibold leading-snug text-[color:var(--foreground-secondary)]${nomClass}`}
        >
          {label("about.license")}
        </div>
        <div className="border-t border-[color:var(--separator)] py-3 text-[15px]">
          {APP_LICENSE_ID}
        </div>
        <a
          href={SOURCE_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex w-full items-center justify-between gap-3 border-t border-[color:var(--separator)] py-3 text-left text-[15px] text-[color:var(--accent)]${nomClass}`}
          aria-label={label("about.source")}
        >
          <span className="min-w-0 flex-1 leading-snug break-words">
            {label("about.source")}
          </span>
          <span
            aria-hidden="true"
            className="shrink-0 text-[color:var(--foreground-secondary)]"
          >
            ›
          </span>
        </a>
      </section>

      <section className="mb-5 overflow-hidden rounded-2xl bg-[color:var(--surface-elevated)] px-4 py-2">
        <div
          className={`py-2 text-[13px] font-semibold leading-snug text-[color:var(--foreground-secondary)]${nomClass}`}
        >
          {label("about.credits")}
        </div>

        <details
          id="about-credits-images"
          className="border-t border-[color:var(--separator)]"
        >
          <summary className="cursor-pointer list-none py-3 text-[15px] marker:content-none [&::-webkit-details-marker]:hidden">
            <span className="flex items-center justify-between gap-3">
              <span>{t("about.credits.images")}</span>
              <span
                aria-hidden="true"
                className="text-[color:var(--foreground-secondary)]"
              >
                ›
              </span>
            </span>
          </summary>
          <ul className="space-y-2 pb-3 text-[12px] leading-snug text-[color:var(--foreground-secondary)]">
            {imageCredits.map((row) => (
              <li key={row.id}>
                <span className="text-[color:var(--foreground)]">{row.name}</span>
                {" · "}
                {row.credit}
              </li>
            ))}
          </ul>
        </details>

        <div className="border-t border-[color:var(--separator)] py-3 text-[15px]">
          <div className={nomClass}>{label("about.credits.font")}</div>
          <div className="mt-1 text-[12px] leading-snug text-[color:var(--foreground-secondary)]">
            {NOM_FONT_CREDIT}
          </div>
        </div>

        <details
          id="about-credits-libraries"
          className="border-t border-[color:var(--separator)]"
        >
          <summary className="cursor-pointer list-none py-3 text-[15px] marker:content-none [&::-webkit-details-marker]:hidden">
            <span className="flex items-center justify-between gap-3">
              <span>{t("about.credits.libraries")}</span>
              <span
                aria-hidden="true"
                className="text-[color:var(--foreground-secondary)]"
              >
                ›
              </span>
            </span>
          </summary>
          <ul className="space-y-2 pb-3 text-[12px] leading-snug text-[color:var(--foreground-secondary)]">
            {DEPENDENCY_CREDITS.map((dep) => (
              <li key={dep.name}>
                {dep.name} · {dep.license}
              </li>
            ))}
          </ul>
        </details>
      </section>

      <p className="mb-2 px-2 pb-1 text-center text-[12px] leading-snug text-[color:var(--foreground-secondary)]">
        {APP_COPYRIGHT}
      </p>
    </div>
  );
}
