"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/app/providers";
import { BottomSheet } from "./BottomSheet";
import { localizeFestival } from "@/data/festivals";
import {
  formatDetailDateLine,
  formatEventFormLabel,
  toTraditional,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import {
  findBuiltInFestival,
  packCategoryMessageKey,
} from "@/lib/festivals";
import type { FestivalPackId } from "@/data/festivals/schema";
import { SideBySideTitle } from "@/components/ui/SideBySideTitle";

const PACK_VISUAL: Record<
  FestivalPackId,
  { gradient: string; pattern: string }
> = {
  ethnic: {
    gradient: "linear-gradient(135deg, #C45C26 0%, #8B3A12 55%, #5C2A0E 100%)",
    pattern:
      "radial-gradient(circle at 20% 30%, rgba(255,255,255,0.18) 0 2px, transparent 3px), radial-gradient(circle at 70% 60%, rgba(255,255,255,0.12) 0 3px, transparent 4px)",
  },
  regional: {
    gradient: "linear-gradient(135deg, #2F6FED 0%, #1B4FBF 55%, #123A8C 100%)",
    pattern:
      "repeating-linear-gradient(45deg, rgba(255,255,255,0.08) 0 8px, transparent 8px 16px)",
  },
  daoist: {
    gradient: "linear-gradient(135deg, #0F8A6B 0%, #0A6B53 55%, #064F3D 100%)",
    pattern:
      "radial-gradient(circle at 50% 40%, rgba(255,255,255,0.16) 0 18%, transparent 19%), radial-gradient(circle at 50% 40%, rgba(255,255,255,0.08) 0 34%, transparent 35%)",
  },
  buddhist: {
    gradient: "linear-gradient(135deg, #8B5CF6 0%, #6D3CCE 55%, #4C1D95 100%)",
    pattern:
      "radial-gradient(circle at 30% 35%, rgba(255,255,255,0.2) 0 10%, transparent 11%), radial-gradient(circle at 70% 65%, rgba(255,255,255,0.12) 0 8%, transparent 9%)",
  },
};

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
  const festival = detailId
    ? findBuiltInFestival(detailId, system, settings)
    : undefined;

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
  const image = item?.image || festival?.image || "";
  const pack = item?.pack ?? festival?.pack;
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
      Boolean(festival));
  const showPackVisual =
    Boolean(pack) &&
    !showImage &&
    (item?.kind === "festival" || Boolean(festival));
  const packVisual = pack ? PACK_VISUAL[pack] : null;

  return (
    <BottomSheet open={open} onClose={closeSheet}>
      <div className="flex gap-3">
        <div className="w-1.5 shrink-0 rounded-full" style={{ background: color }} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <SideBySideTitle
              as="h2"
              wrapLongText
              className="text-[28px] font-bold leading-tight"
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
          <div className="mt-1 text-[15px]">
            {formatDetailDateLine({
              year: trad.year,
              month: trad.month,
              day: trad.day,
              isLeapMonth: trad.isLeapMonth,
              locale,
              gregorianYmd: selectedYmd,
              // Built-in traditional festivals omit the leading traditional year;
              // solar terms and custom user events keep it.
              includeTraditionalYear: item?.kind !== "festival",
            })}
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
            {item?.kind === "solarTerm"
              ? formatEventFormLabel(
                  "category.solarTerm",
                  t("category.solarTerm"),
                  locale,
                  sideBySide,
                )
              : item?.kind === "user"
                ? formatEventFormLabel(
                    "category.user",
                    t("category.user"),
                    locale,
                    sideBySide,
                  )
                : pack
                  ? formatEventFormLabel(
                      packCategoryMessageKey(pack),
                      t(packCategoryMessageKey(pack)),
                      locale,
                      sideBySide,
                    )
                  : formatEventFormLabel(
                      `category.${system}`,
                      t(`category.${system}` as "category.cn"),
                      locale,
                      sideBySide,
                    )}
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
              className="h-auto w-full object-cover"
              style={{ maxHeight: 220 }}
              onError={() => setImageFailed(true)}
            />
            {festival?.imageCredit && (
              <div className="px-3 py-2 text-[11px] leading-snug text-[color:var(--foreground-secondary)]">
                {t("event.imageCredit")}: {festival.imageCredit}
              </div>
            )}
          </div>
        ) : showPackVisual && packVisual ? (
          <div className="mt-5 overflow-hidden rounded-2xl">
            <div
              className="relative flex h-[140px] items-end px-4 py-3"
              style={{ backgroundImage: packVisual.gradient }}
              aria-hidden
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-90"
                style={{ backgroundImage: packVisual.pattern }}
              />
              <div className="relative text-[15px] font-semibold text-white/95">
                {formatEventFormLabel(
                  packCategoryMessageKey(pack!),
                  t(packCategoryMessageKey(pack!)),
                  locale,
                  sideBySide,
                )}
              </div>
            </div>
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
