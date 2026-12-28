import { z } from "zod";
import type { CalendarSystem } from "@/lib/calendar-engine";
import type { IcsEventInput } from "@/lib/ics/export";

/** Vercel request-URL soft limit (~14 KiB). Stay well under it. */
export const SYSTEM_IMPORT_MAX_URL_CHARS = 12_000;
/** Notes are truncated in the link only; the app still stores the full note. */
export const SYSTEM_IMPORT_NOTES_MAX_CHARS = 400;
export const SYSTEM_IMPORT_TITLE_MAX_CHARS = 200;
export const SYSTEM_IMPORT_REMINDER_TEXT_MAX_CHARS = 40;
export const SYSTEM_IMPORT_ID_MAX_CHARS = 80;

export const CALENDAR_IMPORT_PATH = "/api/calendar-import/";

export const SystemImportLinkSchema = z.object({
  id: z.string().min(1).max(SYSTEM_IMPORT_ID_MAX_CHARS),
  title: z.string().min(1).max(SYSTEM_IMPORT_TITLE_MAX_CHARS),
  notes: z.string().max(SYSTEM_IMPORT_NOTES_MAX_CHARS).optional(),
  allDay: z.boolean(),
  startTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .optional(),
  endTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .optional(),
  year: z.number().int().min(1900).max(2100),
  month: z.number().int().min(1).max(12),
  day: z.number().int().min(1).max(30),
  isLeapMonth: z.boolean(),
  repeat: z.enum(["none", "yearlyTraditional", "monthlyTraditional"]),
  /** Missing → never (old links). Compact keys keep the URL small. */
  repeatEnd: z.enum(["never", "count", "untilDate"]).optional(),
  repeatCount: z.number().int().min(1).max(999).optional(),
  untilYear: z.number().int().min(1900).max(2100).optional(),
  untilMonth: z.number().int().min(1).max(12).optional(),
  untilDay: z.number().int().min(1).max(30).optional(),
  untilLeap: z.boolean().optional(),
  reminderMinutes: z.number().int().nullable().optional(),
  missingDay30: z.enum(["advance29", "defer1", "skip"]).optional(),
  leapMonthRegular: z.enum(["regularOnly", "leapOnly", "both"]).optional(),
  leapMonthEvent: z
    .enum(["preferLeap", "leapOnly", "bothInLeapYear"])
    .optional(),
  gregorianDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  system: z.enum(["cn", "kr", "vi", "jp"]),
  reminderText: z
    .string()
    .max(SYSTEM_IMPORT_REMINDER_TEXT_MAX_CHARS)
    .optional(),
});

export type SystemImportLinkPayload = z.infer<typeof SystemImportLinkSchema>;

function truncateForLink(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return text.slice(0, Math.max(0, maxChars - 1)) + "…";
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
  const b64 =
    typeof btoa === "function"
      ? btoa(binary)
      : Buffer.from(bytes).toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  const b64 = padded + pad;
  if (typeof atob === "function") {
    const binary = atob(b64);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
    return out;
  }
  return new Uint8Array(Buffer.from(b64, "base64"));
}

/** Compact JSON → base64url for a single `p` query param. */
export function encodeSystemImportPayload(
  payload: SystemImportLinkPayload,
): string {
  const parsed = SystemImportLinkSchema.parse(payload);
  const json = JSON.stringify(parsed);
  return bytesToBase64Url(new TextEncoder().encode(json));
}

export function decodeSystemImportPayload(
  encoded: string,
): SystemImportLinkPayload {
  if (!encoded || encoded.length > SYSTEM_IMPORT_MAX_URL_CHARS) {
    throw new Error("Invalid calendar import payload");
  }
  const json = new TextDecoder().decode(base64UrlToBytes(encoded));
  return SystemImportLinkSchema.parse(JSON.parse(json));
}

export function payloadToIcsEventInput(
  payload: SystemImportLinkPayload,
): { event: IcsEventInput; system: CalendarSystem; reminderText?: string } {
  return {
    system: payload.system,
    reminderText: payload.reminderText,
    event: {
      id: payload.id,
      title: payload.title,
      notes: payload.notes,
      allDay: payload.allDay,
      startTime: payload.startTime,
      endTime: payload.endTime,
      traditional: {
        year: payload.year,
        month: payload.month,
        day: payload.day,
        isLeapMonth: payload.isLeapMonth,
      },
      repeat: payload.repeat,
      repeatEnd: payload.repeatEnd ?? "never",
      repeatCount: payload.repeatCount,
      repeatUntilYear: payload.untilYear,
      repeatUntilMonth: payload.untilMonth,
      repeatUntilDay: payload.untilDay,
      repeatUntilIsLeapMonth: payload.untilLeap,
      reminderMinutes: payload.reminderMinutes,
      missingDay30: payload.missingDay30,
      leapMonthRegular: payload.leapMonthRegular,
      leapMonthEvent: payload.leapMonthEvent,
      gregorianDate: payload.gregorianDate,
    },
  };
}

export interface BuildSystemImportUrlInput {
  id: string;
  title: string;
  notes?: string;
  allDay: boolean;
  startTime?: string;
  endTime?: string;
  traditionalYear: number;
  traditionalMonth: number;
  traditionalDay: number;
  isLeapMonth: boolean;
  repeat: "none" | "yearlyTraditional" | "monthlyTraditional";
  repeatEnd?: "never" | "count" | "untilDate";
  repeatCount?: number;
  repeatUntilYear?: number;
  repeatUntilMonth?: number;
  repeatUntilDay?: number;
  repeatUntilIsLeapMonth?: boolean;
  reminderMinutes?: number | null;
  missingDay30?: "advance29" | "defer1" | "skip";
  leapMonthRegular?: "regularOnly" | "leapOnly" | "both";
  leapMonthEvent?: "preferLeap" | "leapOnly" | "bothInLeapYear";
  gregorianDate?: string;
  system: CalendarSystem;
  reminderText?: string;
}

/**
 * Build a same-origin GET URL that carries only the current event’s fields
 * (not the expanded ICS). Notes are truncated for the link only.
 */
export function buildSystemImportUrl(input: BuildSystemImportUrlInput): string {
  const payload = SystemImportLinkSchema.parse({
    id: truncateForLink(input.id, SYSTEM_IMPORT_ID_MAX_CHARS),
    title: truncateForLink(input.title.trim(), SYSTEM_IMPORT_TITLE_MAX_CHARS),
    notes: input.notes
      ? truncateForLink(input.notes, SYSTEM_IMPORT_NOTES_MAX_CHARS)
      : undefined,
    allDay: input.allDay,
    startTime: input.allDay ? undefined : input.startTime,
    endTime: input.allDay ? undefined : input.endTime,
    year: input.traditionalYear,
    month: input.traditionalMonth,
    day: input.traditionalDay,
    isLeapMonth: input.isLeapMonth,
    repeat: input.repeat,
    repeatEnd:
      input.repeatEnd && input.repeatEnd !== "never"
        ? input.repeatEnd
        : undefined,
    repeatCount:
      input.repeatEnd === "count" ? input.repeatCount : undefined,
    untilYear:
      input.repeatEnd === "untilDate" ? input.repeatUntilYear : undefined,
    untilMonth:
      input.repeatEnd === "untilDate" ? input.repeatUntilMonth : undefined,
    untilDay:
      input.repeatEnd === "untilDate" ? input.repeatUntilDay : undefined,
    untilLeap:
      input.repeatEnd === "untilDate"
        ? Boolean(input.repeatUntilIsLeapMonth)
        : undefined,
    reminderMinutes: input.reminderMinutes,
    missingDay30: input.missingDay30,
    leapMonthRegular: input.leapMonthRegular,
    leapMonthEvent: input.leapMonthEvent,
    gregorianDate: input.gregorianDate,
    system: input.system,
    reminderText: input.reminderText
      ? truncateForLink(
          input.reminderText,
          SYSTEM_IMPORT_REMINDER_TEXT_MAX_CHARS,
        )
      : undefined,
  });

  const encoded = encodeSystemImportPayload(payload);
  const url = `${CALENDAR_IMPORT_PATH}?p=${encoded}`;
  if (url.length > SYSTEM_IMPORT_MAX_URL_CHARS) {
    // Drop notes first if somehow still too long.
    const withoutNotes = encodeSystemImportPayload({ ...payload, notes: undefined });
    const shorter = `${CALENDAR_IMPORT_PATH}?p=${withoutNotes}`;
    if (shorter.length > SYSTEM_IMPORT_MAX_URL_CHARS) {
      throw new Error("Calendar import URL exceeds size limit");
    }
    return shorter;
  }
  return url;
}
