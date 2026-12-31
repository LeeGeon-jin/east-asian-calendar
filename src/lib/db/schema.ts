import Dexie, { type Table } from "dexie";
import { z } from "zod";
import type { CalendarSystem } from "@/lib/calendar-engine";
import type { Locale } from "@/i18n";
import { resolveShowSanfuShujiu } from "@/lib/sanfu-shujiu-setting";
import { resolveShowRokuyo } from "@/lib/rokuyo-setting";
import { resolveShowSonEomneunNal } from "@/lib/son-eomneun-nal-setting";
import { resolvePackOkinawaAmami } from "@/lib/okinawa-amami-setting";
import { defaultWeekStartForLocale } from "@/lib/week-start";

export const UserEventSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  notes: z.string().optional(),
  traditionalYear: z.number().int(),
  traditionalMonth: z.number().int().min(1).max(12),
  traditionalDay: z.number().int().min(1).max(30),
  isLeapMonth: z.boolean().default(false),
  gregorianDate: z.string(), // YYYY-MM-DD anchor
  allDay: z.boolean().default(true),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  repeat: z.enum(["none", "yearlyTraditional", "monthlyTraditional"]).default("none"),
  /**
   * When the event repeats: never (default) / after N occurrences / on a
   * traditional end date. Missing on old rows / backups → never.
   */
  repeatEnd: z.enum(["never", "count", "untilDate"]).default("never"),
  /** Total occurrences including the start date; used when repeatEnd === "count". */
  repeatCount: z.number().int().min(1).default(1).optional(),
  /** Inclusive traditional end date; used when repeatEnd === "untilDate". */
  repeatUntilYear: z.number().int().optional(),
  repeatUntilMonth: z.number().int().min(1).max(12).optional(),
  repeatUntilDay: z.number().int().min(1).max(30).optional(),
  repeatUntilIsLeapMonth: z.boolean().default(false).optional(),
  /** Minutes before start; null = none. All-day 09:00 presets use offsets vs local midnight (see reminders.ts). */
  reminderMinutes: z.number().int().nullable().optional(),
  missingDay30: z.enum(["advance29", "defer1", "skip"]).default("advance29"),
  leapMonthRegular: z.enum(["regularOnly", "leapOnly", "both"]).default("regularOnly"),
  leapMonthEvent: z
    .enum(["preferLeap", "leapOnly", "bothInLeapYear"])
    .default("preferLeap"),
  color: z.string().default("#AF52DE"),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export type UserEvent = z.infer<typeof UserEventSchema>;

export const SettingsSchema = z.object({
  id: z.literal("app"),
  localeMode: z.enum(["system", "manual"]).default("system"),
  locale: z
    .enum(["zh-CN", "zh-TW", "en", "ja", "ko", "vi"])
    .default("en"),
  theme: z.enum(["system", "light", "dark"]).default("system"),
  calendarSystem: z.enum(["cn", "kr", "vi", "jp"]).default("cn"),
  /** First day of the week in calendar grids; locale-linked on language switch. */
  weekStart: z.enum(["monday", "sunday"]).default("monday"),
  showSolarTerms: z.boolean().default(true),
  showGanZhi: z.boolean().default(false),
  hanziSideBySide: z.boolean().default(true),
  /** Sanfu (三伏) & Shujiu (数九) seasonal first-day markers. */
  showSanfuShujiu: z.boolean().default(true),
  /**
   * When false, `showSanfuShujiu` follows the calendar-system default
   * (on for cn/vi/kr, off for jp). Set true when the user toggles it.
   */
  showSanfuShujiuManual: z.boolean().default(false),
  /** Korean 손 없는 날 day-selection marker. */
  showSonEomneunNal: z.boolean().default(false),
  /**
   * When false, `showSonEomneunNal` follows the calendar-system default
   * (on for kr, off for cn/vi/jp). Set true when the user toggles it.
   */
  showSonEomneunNalManual: z.boolean().default(false),
  /** Japanese Rokuyo (六曜) day labels. */
  showRokuyo: z.boolean().default(false),
  /**
   * When false, `showRokuyo` follows the calendar-system default
   * (on for jp, off for cn/vi/kr). Set true when the user toggles it.
   */
  showRokuyoManual: z.boolean().default(false),
  /** Kept for old backup JSON compatibility; both Xiaonian days always display. */
  xiaonianDay: z.union([z.literal(23), z.literal(24)]).default(23),
  /** Legacy placeholder; kept so old IndexedDB / backup JSON still parse. */
  packEthnic: z.boolean().default(false),
  packRegional: z.boolean().default(false),
  packChaoshan: z.boolean().default(false),
  packMinnanTaiwan: z.boolean().default(false),
  packHakka: z.boolean().default(false),
  packGuangfu: z.boolean().default(false),
  packMindong: z.boolean().default(false),
  packWuyue: z.boolean().default(false),
  packDaoist: z.boolean().default(false),
  packBuddhist: z.boolean().default(false),
  packZhongnan: z.boolean().default(false),
  packXinan: z.boolean().default(false),
  packBeifang: z.boolean().default(false),
  packOkinawaAmami: z.boolean().default(false),
  /**
   * When false, `packOkinawaAmami` follows the UI language (on for ja).
   * Set true when the user toggles it.
   */
  packOkinawaAmamiManual: z.boolean().default(false),
  backgroundMode: z.enum(["none", "preset", "upload"]).default("none"),
  backgroundPresetId: z.string().nullable().optional(),
  backgroundOverlay: z.number().min(0.3).max(0.9).default(0.68),
  backgroundBlur: z.number().min(0).max(16).default(4),
});

export type AppSettings = z.infer<typeof SettingsSchema>;

export const DEFAULT_SETTINGS: AppSettings = {
  id: "app",
  localeMode: "system",
  locale: "en",
  theme: "system",
  calendarSystem: "cn",
  weekStart: "monday",
  showSolarTerms: true,
  showGanZhi: false,
  hanziSideBySide: true,
  showSanfuShujiu: true,
  showSanfuShujiuManual: false,
  showSonEomneunNal: false,
  showSonEomneunNalManual: false,
  showRokuyo: false,
  showRokuyoManual: false,
  xiaonianDay: 23,
  packEthnic: false,
  packRegional: false,
  packChaoshan: false,
  packMinnanTaiwan: false,
  packHakka: false,
  packGuangfu: false,
  packMindong: false,
  packWuyue: false,
  packDaoist: false,
  packBuddhist: false,
  packZhongnan: false,
  packXinan: false,
  packBeifang: false,
  packOkinawaAmami: false,
  packOkinawaAmamiManual: false,
  backgroundMode: "none",
  backgroundPresetId: null,
  backgroundOverlay: 0.68,
  backgroundBlur: 4,
};

export const UPLOADED_BACKGROUND_ID = "upload";

export interface UploadedBackgroundRecord {
  id: string;
  mime: string;
  data: Blob;
  updatedAt: number;
}

export interface BackupUploadedBackground {
  mime: string;
  data: string;
}

export interface BackupPayload {
  version: number;
  settings: AppSettings;
  events: UserEvent[];
  /** Custom photo stays on-device; omitted from normal backups. */
  uploadedBackgroundOmitted?: boolean;
  uploadedBackgroundNote?: string;
  uploadedBackground?: BackupUploadedBackground;
}

export const BACKUP_UPLOAD_OMITTED_NOTE =
  "Custom uploaded background photo stays on this device and is not included in the backup.";

export class CalendarDB extends Dexie {
  events!: Table<UserEvent, string>;
  settings!: Table<AppSettings, string>;
  backgrounds!: Table<UploadedBackgroundRecord, string>;

  constructor() {
    super("east-asian-calendar");
    this.version(1).stores({
      events: "id, gregorianDate, traditionalMonth, traditionalDay, updatedAt",
      settings: "id",
    });
    this.version(2).stores({
      events: "id, gregorianDate, traditionalMonth, traditionalDay, updatedAt",
      settings: "id",
      backgrounds: "id",
    });
  }
}

export const db = typeof indexedDB !== "undefined" ? new CalendarDB() : null;

/**
 * Map retired Zhenan / Jiangnan toggles onto Wu-Yue before schema parse.
 * Old IndexedDB rows and backup JSON may still carry packZhenan / packJiangnan;
 * if either was on, turn packWuyue on. Unknown keys are then stripped by Zod.
 */
export function migrateLegacyRegionalPacks(
  raw: Record<string, unknown>,
): Record<string, unknown> {
  const next = { ...raw };
  const oldOn = next.packZhenan === true || next.packJiangnan === true;
  if (oldOn && next.packWuyue !== true) {
    next.packWuyue = true;
  }
  delete next.packZhenan;
  delete next.packJiangnan;
  return next;
}

/** Align linked festival toggles after parse / merge (also used by tests). */
export function finalizeSettings(parsed: AppSettings): AppSettings {
  let next = parsed;

  // No manual override → keep the effective toggle aligned with calendar system.
  if (!next.showSanfuShujiuManual) {
    const linked = resolveShowSanfuShujiu(next);
    if (linked !== next.showSanfuShujiu) {
      next = { ...next, showSanfuShujiu: linked };
    }
  }

  if (!next.showSonEomneunNalManual) {
    // Old rows without showSonEomneunNalManual: preserve an existing opt-in
    // on systems whose default is off (cn/vi/jp) by treating it as manual.
    if (next.showSonEomneunNal && next.calendarSystem !== "kr") {
      next = { ...next, showSonEomneunNalManual: true };
    } else {
      const linked = resolveShowSonEomneunNal(next);
      if (linked !== next.showSonEomneunNal) {
        next = { ...next, showSonEomneunNal: linked };
      }
    }
  }

  if (!next.showRokuyoManual) {
    // Old rows without showRokuyoManual: preserve an existing opt-in on
    // systems whose default is off (cn/vi/kr) by treating it as manual.
    if (next.showRokuyo && next.calendarSystem !== "jp") {
      next = { ...next, showRokuyoManual: true };
    } else {
      const linked = resolveShowRokuyo(next);
      if (linked !== next.showRokuyo) {
        next = { ...next, showRokuyo: linked };
      }
    }
  }

  const okinawaAmami = resolvePackOkinawaAmami(next);
  if (okinawaAmami !== next.packOkinawaAmami) {
    next = { ...next, packOkinawaAmami: okinawaAmami };
  }

  return next;
}

export async function getSettings(): Promise<AppSettings> {
  if (!db) return DEFAULT_SETTINGS;
  const row = await db.settings.get("app");
  if (!row) return DEFAULT_SETTINGS;
  const raw = migrateLegacyRegionalPacks(row as Record<string, unknown>);
  // Old rows omit weekStart — seed from the stored UI locale, not a flat Monday default.
  if (!("weekStart" in raw)) {
    const locale =
      typeof raw.locale === "string" ? raw.locale : DEFAULT_SETTINGS.locale;
    return finalizeSettings(
      SettingsSchema.parse({
        ...raw,
        weekStart: defaultWeekStartForLocale(locale),
      }),
    );
  }
  return finalizeSettings(SettingsSchema.parse(raw));
}

export async function saveSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  const current = await getSettings();
  const next = finalizeSettings(
    SettingsSchema.parse({ ...current, ...patch, id: "app" }),
  );
  if (db) await db.settings.put(next);
  return next;
}

export async function listEvents(): Promise<UserEvent[]> {
  if (!db) return [];
  return db.events.orderBy("gregorianDate").toArray();
}

export async function upsertEvent(event: UserEvent): Promise<void> {
  const parsed = UserEventSchema.parse(event);
  if (db) await db.events.put(parsed);
}

export async function deleteEvent(id: string): Promise<void> {
  if (db) await db.events.delete(id);
}

export async function saveUploadedBackground(
  blob: Blob,
  mime: string,
): Promise<void> {
  if (!db) return;
  await db.backgrounds.put({
    id: UPLOADED_BACKGROUND_ID,
    mime,
    data: blob,
    updatedAt: Date.now(),
  });
}

export async function getUploadedBackground(): Promise<{
  mime: string;
  data: Blob;
} | null> {
  if (!db) return null;
  const row = await db.backgrounds.get(UPLOADED_BACKGROUND_ID);
  if (!row) return null;
  return { mime: row.mime, data: row.data };
}

export async function clearUploadedBackground(): Promise<void> {
  if (!db) return;
  await db.backgrounds.delete(UPLOADED_BACKGROUND_ID);
}

export function buildBackupPayload(
  settings: AppSettings,
  events: UserEvent[],
): BackupPayload {
  return {
    version: 1,
    settings,
    events,
    uploadedBackgroundOmitted: true,
    uploadedBackgroundNote: BACKUP_UPLOAD_OMITTED_NOTE,
  };
}

export function parseBackupJson(raw: string): BackupPayload {
  const data = JSON.parse(raw) as Partial<BackupPayload> & {
    settings?: unknown;
    events?: UserEvent[];
  };
  const settings = data.settings
    ? SettingsSchema.parse(
        migrateLegacyRegionalPacks({
          ...(data.settings as Record<string, unknown>),
          id: "app",
        }),
      )
    : undefined;
  return {
    version: typeof data.version === "number" ? data.version : 1,
    settings: settings as AppSettings,
    events: data.events ?? [],
    uploadedBackgroundOmitted: data.uploadedBackgroundOmitted,
    uploadedBackgroundNote: data.uploadedBackgroundNote,
    uploadedBackground: data.uploadedBackground,
  };
}

function base64ToBlob(data: string, mime: string): Blob {
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export async function exportBackupJson(): Promise<string> {
  const settings = await getSettings();
  const events = await listEvents();
  return JSON.stringify(buildBackupPayload(settings, events), null, 2);
}

export async function importBackupJson(raw: string): Promise<void> {
  const parsed = JSON.parse(raw) as { settings?: Record<string, unknown> };
  const data = parseBackupJson(raw);
  if (data.settings) {
    const incoming = parsed.settings ?? {};
    const patch: Partial<AppSettings> = { ...data.settings };
    // Version 1 backups omit background fields; keep the current local values.
    if (!("backgroundMode" in incoming)) delete patch.backgroundMode;
    if (!("backgroundPresetId" in incoming)) delete patch.backgroundPresetId;
    if (!("backgroundOverlay" in incoming)) delete patch.backgroundOverlay;
    if (!("backgroundBlur" in incoming)) delete patch.backgroundBlur;
    // Old backups omit weekStart; keep the current local preference.
    if (!("weekStart" in incoming)) delete patch.weekStart;
    await saveSettings(patch);
  }
  if (data.events && db) {
    await db.transaction("rw", db.events, async () => {
      await db!.events.clear();
      for (const e of data.events!) {
        await db!.events.put(UserEventSchema.parse(e));
      }
    });
  }
  // Leave the local upload untouched unless the backup explicitly includes it.
  if (data.uploadedBackground?.data && data.uploadedBackground.mime) {
    const blob = base64ToBlob(
      data.uploadedBackground.data,
      data.uploadedBackground.mime,
    );
    await saveUploadedBackground(blob, data.uploadedBackground.mime);
  }
}

export type { CalendarSystem, Locale };
