import {
  defaultShowRokuyo,
  type CalendarSystem,
} from "@/lib/calendar-engine";

/** Minimal settings slice used when linking Rokuyo to calendar system. */
export interface RokuyoSettingSlice {
  calendarSystem: CalendarSystem;
  showRokuyo: boolean;
  /** True after the user manually toggles Rokuyo in Settings. */
  showRokuyoManual: boolean;
}

/**
 * Effective Rokuyo state: manual override wins; otherwise follow the
 * active calendar system's default.
 */
export function resolveShowRokuyo(settings: RokuyoSettingSlice): boolean {
  if (settings.showRokuyoManual) return settings.showRokuyo;
  return defaultShowRokuyo(settings.calendarSystem);
}

type RokuyoPatch = Partial<RokuyoSettingSlice> & Record<string, unknown>;

/**
 * Enrich a settings patch so that:
 * - toggling `showRokuyo` marks a manual override
 * - switching `calendarSystem` (directly or via language link) updates the
 *   toggle to the target system's default when there is no manual override
 */
export function withLinkedRokuyo(
  current: RokuyoSettingSlice,
  patch: RokuyoPatch,
): RokuyoPatch {
  const next: RokuyoPatch = { ...patch };

  if (next.showRokuyo !== undefined && next.showRokuyoManual === undefined) {
    next.showRokuyoManual = true;
  }

  const targetSystem = next.calendarSystem ?? current.calendarSystem;
  const systemChanging =
    next.calendarSystem !== undefined &&
    next.calendarSystem !== current.calendarSystem;
  const manual = Boolean(next.showRokuyoManual ?? current.showRokuyoManual);

  if (systemChanging && !manual && next.showRokuyo === undefined) {
    next.showRokuyo = defaultShowRokuyo(targetSystem);
  }

  return next;
}
