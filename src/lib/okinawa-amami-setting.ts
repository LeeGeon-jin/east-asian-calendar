import type { Locale } from "@/i18n";

/** Minimal settings slice used when linking the Okinawa·Amami pack to language. */
export interface OkinawaAmamiSettingSlice {
  locale: Locale;
  packOkinawaAmami: boolean;
  /** True after the user manually toggles the pack in Settings. */
  packOkinawaAmamiManual: boolean;
}

export function defaultPackOkinawaAmami(locale: Locale): boolean {
  return locale === "ja";
}

/** Manual override wins; otherwise follow the UI language. */
export function resolvePackOkinawaAmami(
  settings: OkinawaAmamiSettingSlice,
): boolean {
  if (settings.packOkinawaAmamiManual) return settings.packOkinawaAmami;
  return defaultPackOkinawaAmami(settings.locale);
}

type OkinawaAmamiPatch = Partial<OkinawaAmamiSettingSlice> &
  Record<string, unknown>;

/**
 * Enrich a settings patch so that:
 * - toggling `packOkinawaAmami` marks a manual override
 * - switching `locale` updates the toggle to the target language's default
 *   when there is no manual override
 */
export function withLinkedOkinawaAmami(
  current: OkinawaAmamiSettingSlice,
  patch: OkinawaAmamiPatch,
): OkinawaAmamiPatch {
  const next: OkinawaAmamiPatch = { ...patch };

  if (
    next.packOkinawaAmami !== undefined &&
    next.packOkinawaAmamiManual === undefined
  ) {
    next.packOkinawaAmamiManual = true;
  }

  const manual = Boolean(
    next.packOkinawaAmamiManual ?? current.packOkinawaAmamiManual,
  );
  if (
    next.locale !== undefined &&
    next.locale !== current.locale &&
    !manual &&
    next.packOkinawaAmami === undefined
  ) {
    next.packOkinawaAmami = defaultPackOkinawaAmami(next.locale);
  }

  return next;
}
