"use client";

import type { ElementType, ReactNode } from "react";
import {
  localeShowsHanziSideBySide,
  sideBySideParts,
  type AppLocale,
} from "@/lib/calendar-engine";

type Props = {
  title: string;
  hanzi?: string | null;
  enabled: boolean;
  locale: AppLocale;
  /** Outer element; default span. */
  as?: ElementType;
  className?: string;
  /** When false, keep a single truncated line (month-grid pills). Default true. */
  allowWrap?: boolean;
};

/**
 * Built-in festival / solar-term title with optional traditional side-by-side.
 * Wraps to the next line at full size when space is tight — never shrinks or
 * ellipsizes the Hanzi / Hán-Nôm half when `allowWrap` is on.
 */
export function SideBySideTitle({
  title,
  hanzi,
  enabled,
  locale,
  as: Tag = "span",
  className = "",
  allowWrap = true,
}: Props): ReactNode {
  const parts = sideBySideParts(title, hanzi, enabled, locale);
  if (!parts.hanzi || !localeShowsHanziSideBySide(locale)) {
    return <Tag className={className}>{parts.primary}</Tag>;
  }

  if (!allowWrap) {
    return (
      <Tag className={className}>
        {parts.primary} · {parts.hanzi}
      </Tag>
    );
  }

  const nomClass = locale === "vi" ? " font-nom" : "";
  return (
    <Tag
      className={`inline-flex max-w-full flex-wrap items-baseline gap-x-2 ${className}`.trim()}
    >
      <span className="whitespace-nowrap">{parts.primary}</span>
      <span className="whitespace-nowrap" aria-hidden="true">
        ·
      </span>
      <span className={`whitespace-nowrap${nomClass}`}>{parts.hanzi}</span>
    </Tag>
  );
}
