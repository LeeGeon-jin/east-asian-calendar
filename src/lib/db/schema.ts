import Dexie, { type Table } from "dexie";
import { z } from "zod";
import type { CalendarSystem } from "@/lib/calendar-engine";
import type { Locale } from "@/i18n";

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
  showSolarTerms: z.boolean().default(true),
  showGanZhi: z.boolean().default(false),
  hanziSideBySide: z.boolean().default(true),
  showRokuyo: z.boolean().default(false),
  xiaonianDay: z.union([z.literal(23), z.literal(24)]).default(23),
  packEthnic: z.boolean().default(false),
  packRegional: z.boolean().default(false),
  packDaoist: z.boolean().default(false),
  packBuddhist: z.boolean().default(false),
});

export type AppSettings = z.infer<typeof SettingsSchema>;

export const DEFAULT_SETTINGS: AppSettings = {
  id: "app",
  localeMode: "system",
  locale: "en",
  theme: "system",
  calendarSystem: "cn",
  showSolarTerms: true,
  showGanZhi: false,
  hanziSideBySide: true,
  showRokuyo: false,
  xiaonianDay: 23,
  packEthnic: false,
  packRegional: false,
  packDaoist: false,
  packBuddhist: false,
};

export class CalendarDB extends Dexie {
  events!: Table<UserEvent, string>;
  settings!: Table<AppSettings, string>;

  constructor() {
    super("east-asian-calendar");
    this.version(1).stores({
      events: "id, gregorianDate, traditionalMonth, traditionalDay, updatedAt",
      settings: "id",
    });
  }
}

export const db = typeof indexedDB !== "undefined" ? new CalendarDB() : null;

export async function getSettings(): Promise<AppSettings> {
  if (!db) return DEFAULT_SETTINGS;
  const row = await db.settings.get("app");
  return row ? SettingsSchema.parse(row) : DEFAULT_SETTINGS;
}

export async function saveSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  const current = await getSettings();
  const next = SettingsSchema.parse({ ...current, ...patch, id: "app" });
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

export async function exportBackupJson(): Promise<string> {
  const settings = await getSettings();
  const events = await listEvents();
  return JSON.stringify({ version: 1, settings, events }, null, 2);
}

export async function importBackupJson(raw: string): Promise<void> {
  const data = JSON.parse(raw) as {
    settings?: AppSettings;
    events?: UserEvent[];
  };
  if (data.settings) await saveSettings(data.settings);
  if (data.events && db) {
    await db.transaction("rw", db.events, async () => {
      await db!.events.clear();
      for (const e of data.events!) {
        await db!.events.put(UserEventSchema.parse(e));
      }
    });
  }
}

export type { CalendarSystem, Locale };
