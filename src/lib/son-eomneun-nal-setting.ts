import {
  defaultShowSonEomneunNal,
  type CalendarSystem,
} from "@/lib/calendar-engine";

/** Minimal settings slice used when linking 손 없는 날 to calendar system. */
export interface SonEomneunNalSettingSlice {
  calendarSystem: CalendarSystem;
  showSonEomneunNal: boolean;
  /** True after the user manually toggles 손 없는 날 in Settings. */
  showSonEomneunNalManual: boolean;
}

/**
 * Effective 손 없는 날 state: manual override wins; otherwise follow the
 * active calendar system's default.
 */
export function resolveShowSonEomneunNal(
  settings: SonEomneunNalSettingSlice,
): boolean {
  if (settings.showSonEomneunNalManual) return settings.showSonEomneunNal;
  return defaultShowSonEomneunNal(settings.calendarSystem);
}

type SonEomneunNalPatch = Partial<SonEomneunNalSettingSlice> &
  Record<string, unknown>;

/**
 * Enrich a settings patch so that:
 * - toggling `showSonEomneunNal` marks a manual override
 * - switching `calendarSystem` (directly or via language link) updates the
 *   toggle to the target system's default when there is no manual override
 */
export function withLinkedSonEomneunNal(
  current: SonEomneunNalSettingSlice,
  patch: SonEomneunNalPatch,
): SonEomneunNalPatch {
  const next: SonEomneunNalPatch = { ...patch };

  if (
    next.showSonEomneunNal !== undefined &&
    next.showSonEomneunNalManual === undefined
  ) {
    next.showSonEomneunNalManual = true;
  }

  const targetSystem = next.calendarSystem ?? current.calendarSystem;
  const systemChanging =
    next.calendarSystem !== undefined &&
    next.calendarSystem !== current.calendarSystem;
  const manual = Boolean(
    next.showSonEomneunNalManual ?? current.showSonEomneunNalManual,
  );

  if (systemChanging && !manual && next.showSonEomneunNal === undefined) {
    next.showSonEomneunNal = defaultShowSonEomneunNal(targetSystem);
  }

  return next;
}
