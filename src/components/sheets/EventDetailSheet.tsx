"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/app/providers";
import { BottomSheet } from "./BottomSheet";
import {
  festivalCategoryMessageKey,
  getActiveFestivals,
  SANFU_SHUJIU_MARKERS,
  SOLAR_TERM_FESTIVALS,
  localizeFestival,
} from "@/data/festivals";
import {
  formatDetailDateLine,
  formatEventFormLabel,
  formatRokuyoForDate,
  formatSonEomneunNalForDate,
  toTraditional,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { SideBySideTitle } from "@/components/ui/SideBySideTitle";

export function EventDetailSheet() {
  const {
    sheet,
    closeSheet,
    detailId,
    settings,
    locale,
    t,
    events,
    selectedYmd,
    setEditingEvent,
    openSheet,
    removeEvent,
  } = useApp();
  const open = sheet === "event-detail" && Boolean(detailId);

  const system = settings.calendarSystem;
  const sideBySide = settings.hanziSideBySide;
  const items = itemsForGregorianDate(
    selectedYmd,
    system,
    locale,
    settings,
    events,
  );
  const item = items.find((i) => i.id === detailId);
  const user = events.find((e) => e.id === detailId);
  const festival =
    getActiveFestivals(system, settings).find((f) => f.id === detailId) ||
    SOLAR_TERM_FESTIVALS.find((f) => f.id === detailId) ||
    SANFU_SHUJIU_MARKERS.find((f) => f.id === detailId);

  const localized = festival ? localizeFestival(festival, locale) : null;
  const rawTitle =
    item?.title || user?.title || localized?.title || "";
  // User events never carry hanzi — only built-in festival / solar-term rows do.
  const rawHanzi =
    item?.kind === "user"
      ? undefined
      : (item?.hanzi ?? (sideBySide ? localized?.hanzi : undefined));
  const color = item?.color || user?.color || festival?.color || "#007AFF";
  const intro =
    item?.introduction ||
    user?.notes ||
    localized?.introduction ||
    "";
  const image = item?.image || festival?.image;
  const trad = toTraditional(selectedYmd, system, locale);
  const [imageFailed, setImageFailed] = useState(false);

  // Reset load-failure state whenever the displayed image URL changes.
  useEffect(() => {
    setImageFailed(false);
  }, [image]);

  const showImage =
    Boolean(image) &&
    !imageFailed &&
    (item?.kind === "festival" ||
      item?.kind === "solarTerm" ||
      item?.kind === "seasonalMarker" ||
      Boolean(festival));

  return (
    <BottomSheet open={open} onClose={closeSheet}>
      <div className="flex gap-3">
        <div className="w-1.5 shrink-0 rounded-full" style={{ background: color }} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <SideBySideTitle
              as="h2"
              wrapLongText
              className="min-w-0 flex-1 text-[28px] font-bold leading-tight"
              title={rawTitle}
              hanzi={rawHanzi}
              enabled={sideBySide}
              locale={locale}
            />
            {user && (
              <div className="flex gap-2">
                <button
                  type="button"
                  className="text-[15px] text-[color:var(--accent)]"
                  onClick={() => {
                    setEditingEvent(user);
                    openSheet("event-form");
                  }}
                >
                  {t("edit")}
                </button>
                <button
                  type="button"
                  className="text-[15px] text-[color:var(--accent)]"
                  onClick={async () => {
                    await removeEvent(user.id);
                    closeSheet();
                  }}
                >
                  {t("delete")}
                </button>
              </div>
            )}
          </div>
          <div
            className={`mt-1 text-[15px]${locale === "vi" && sideBySide ? " font-nom" : ""}`}
          >
            {(() => {
              const line = formatDetailDateLine({
                year: trad.year,
                month: trad.month,
                day: trad.day,
                isLeapMonth: trad.isLeapMonth,
                locale,
                gregorianYmd: selectedYmd,
                // Built-in traditional festivals omit the leading traditional year;
                // solar terms and custom user events keep it.
                includeTraditionalYear: item?.kind !== "festival",
                sideBySide,
              });
              const parts = [line];
              if (settings.showSonEomneunNal) {
                const son = formatSonEomneunNalForDate(
                  selectedYmd,
                  locale,
                  sideBySide,
                );
                if (son) parts.push(son);
              }
              if (settings.showRokuyo) {
                parts.push(
                  formatRokuyoForDate(
                    selectedYmd,
                    system,
                    locale,
                    sideBySide,
                  ),
                );
              }
              return parts.join(" · ");
            })()}
          </div>
          <div
            className={`text-[14px] text-[color:var(--foreground-secondary)]${locale === "vi" && sideBySide ? " font-nom" : ""}`}
          >
            {user && !user.allDay
              ? `${user.startTime ?? ""} – ${user.endTime ?? ""}`
              : formatEventFormLabel("allDay", t("allDay"), locale, sideBySide)}
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-[color:var(--surface-elevated)] p-4">
        <div
          className={`mb-1 text-[13px] text-[color:var(--foreground-secondary)]${locale === "vi" && sideBySide ? " font-nom" : ""}`}
        >
          {formatEventFormLabel(
            "event.category",
            t("event.category"),
            locale,
            sideBySide,
          )}
        </div>
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: color }}
          />
          <span
            className={
              locale === "vi" && sideBySide ? "font-nom" : undefined
            }
          >
            {item?.kind === "user"
              ? formatEventFormLabel(
                  "category.user",
                  t("category.user"),
                  locale,
                  sideBySide,
                )
              : (() => {
                  const categoryKey = festival
                    ? festivalCategoryMessageKey(festival, system)
                    : item?.pack
                      ? festivalCategoryMessageKey(
                          { pack: item.pack, type: "festival" },
                          system,
                        )
                      : item?.kind === "solarTerm"
                        ? ("category.solarTerm" as const)
                        : item?.kind === "seasonalMarker"
                          ? ("category.sanfuShujiu" as const)
                          : (`category.${system}` as const);
                  return formatEventFormLabel(
                    categoryKey,
                    t(categoryKey),
                    locale,
                    sideBySide,
                  );
                })()}
          </span>
        </div>
      </div>

      {showImage && image ? (
          <div className="mt-5 overflow-hidden rounded-2xl bg-[color:var(--surface-elevated)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-auto w-full"
              onError={() => setImageFailed(true)}
            />
            {festival?.imageCredit && (
              <div className="px-3 py-2 text-[11px] leading-snug text-[color:var(--foreground-secondary)]">
                {t("event.imageCredit")}: {festival.imageCredit}
              </div>
            )}
          </div>
        ) : null}

      <div className="mt-4 rounded-2xl bg-[color:var(--surface-elevated)] p-4">
        <div
          className={`mb-2 text-[13px] text-[color:var(--foreground-secondary)]${locale === "vi" && sideBySide ? " font-nom" : ""}`}
        >
          {formatEventFormLabel(
            "event.details",
            t("event.details"),
            locale,
            sideBySide,
          )}
        </div>
        <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{intro}</p>
      </div>
    </BottomSheet>
  );
}
