import {
  defaultShowSanfuShujiu,
  type CalendarSystem,
} from "@/lib/calendar-engine";

/** Minimal settings slice used when linking 数伏/数九 to calendar system. */
export interface SanfuShujiuSettingSlice {
  calendarSystem: CalendarSystem;
  showSanfuShujiu: boolean;
  /** True after the user manually toggles 数伏/数九 in Settings. */
  showSanfuShujiuManual: boolean;
}

/**
 * Effective 数伏/数九 state: manual override wins; otherwise follow the
 * active calendar system's default.
 */
export function resolveShowSanfuShujiu(
  settings: SanfuShujiuSettingSlice,
): boolean {
  if (settings.showSanfuShujiuManual) return settings.showSanfuShujiu;
  return defaultShowSanfuShujiu(settings.calendarSystem);
}

type SanfuShujiuPatch = Partial<SanfuShujiuSettingSlice> &
  Record<string, unknown>;

/**
 * Enrich a settings patch so that:
 * - toggling `showSanfuShujiu` marks a manual override
 * - switching `calendarSystem` (directly or via language link) updates the
 *   toggle to the target system's default when there is no manual override
 */
export function withLinkedSanfuShujiu(
  current: SanfuShujiuSettingSlice,
  patch: SanfuShujiuPatch,
): SanfuShujiuPatch {
  const next: SanfuShujiuPatch = { ...patch };

  if (
    next.showSanfuShujiu !== undefined &&
    next.showSanfuShujiuManual === undefined
  ) {
    next.showSanfuShujiuManual = true;
  }

  const targetSystem = next.calendarSystem ?? current.calendarSystem;
  const systemChanging =
    next.calendarSystem !== undefined &&
    next.calendarSystem !== current.calendarSystem;
  const manual = Boolean(
    next.showSanfuShujiuManual ?? current.showSanfuShujiuManual,
  );

  if (systemChanging && !manual && next.showSanfuShujiu === undefined) {
    next.showSanfuShujiu = defaultShowSanfuShujiu(targetSystem);
  }

  return next;
}
