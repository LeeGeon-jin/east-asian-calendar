import { describe, expect, it } from "vitest";
import {
  ALL_DAY_REMINDER_ON_DAY_9AM,
} from "@/lib/events/reminders";
import { exportEventForSystemImport } from "@/lib/ics/export";
import {
  buildSystemImportUrl,
  CALENDAR_IMPORT_PATH,
  decodeSystemImportPayload,
  encodeSystemImportPayload,
  payloadToIcsEventInput,
  SYSTEM_IMPORT_NOTES_MAX_CHARS,
  SystemImportLinkSchema,
} from "@/lib/ics/system-import-link";

describe("system import link encoding", () => {
  const base = {
    id: "ev-1",
    title: "Ancestor day",
    notes: "Family",
    allDay: true as const,
    year: 2026,
    month: 11,
    day: 20,
    isLeapMonth: false,
    repeat: "yearlyTraditional" as const,
    reminderMinutes: ALL_DAY_REMINDER_ON_DAY_9AM,
    missingDay30: "advance29" as const,
    leapMonthRegular: "regularOnly" as const,
    leapMonthEvent: "preferLeap" as const,
    system: "cn" as const,
    reminderText: "提醒",
  };

  it("round-trips encode → decode with Zod bounds", () => {
    const encoded = encodeSystemImportPayload(base);
    const decoded = decodeSystemImportPayload(encoded);
    expect(decoded).toEqual(SystemImportLinkSchema.parse(base));
  });

  it("buildSystemImportUrl stays compact and under the size cap", () => {
    const url = buildSystemImportUrl({
      id: base.id,
      title: base.title,
      notes: base.notes,
      allDay: base.allDay,
      traditionalYear: base.year,
      traditionalMonth: base.month,
      traditionalDay: base.day,
      isLeapMonth: base.isLeapMonth,
      repeat: base.repeat,
      reminderMinutes: base.reminderMinutes,
      missingDay30: base.missingDay30,
      leapMonthRegular: base.leapMonthRegular,
      leapMonthEvent: base.leapMonthEvent,
      system: base.system,
      reminderText: base.reminderText,
    });
    expect(url.startsWith(`${CALENDAR_IMPORT_PATH}?p=`)).toBe(true);
    expect(url.length).toBeLessThan(2000);
    const p = url.slice(`${CALENDAR_IMPORT_PATH}?p=`.length);
    expect(decodeSystemImportPayload(p).title).toBe("Ancestor day");
  });

  it("truncates long notes in the link only", () => {
    const longNotes = "記".repeat(SYSTEM_IMPORT_NOTES_MAX_CHARS + 80);
    const url = buildSystemImportUrl({
      id: base.id,
      title: base.title,
      notes: longNotes,
      allDay: true,
      traditionalYear: 2020,
      traditionalMonth: 5,
      traditionalDay: 5,
      isLeapMonth: false,
      repeat: "none",
      gregorianDate: "2020-06-25",
      system: "cn",
    });
    const p = url.slice(`${CALENDAR_IMPORT_PATH}?p=`.length);
    const decoded = decodeSystemImportPayload(p);
    expect(decoded.notes!.length).toBeLessThanOrEqual(
      SYSTEM_IMPORT_NOTES_MAX_CHARS,
    );
    expect(decoded.notes!.endsWith("…")).toBe(true);
  });

  it("rejects invalid payloads", () => {
    expect(() => decodeSystemImportPayload("not-valid!!!")).toThrow();
    expect(() =>
      SystemImportLinkSchema.parse({ ...base, month: 13 }),
    ).toThrow();
  });

  it("server regenerate matches local exportEventForSystemImport", () => {
    const encoded = encodeSystemImportPayload({
      ...base,
      gregorianDate: undefined,
    });
    const payload = decodeSystemImportPayload(encoded);
    const { event, system, reminderText } = payloadToIcsEventInput(payload);
    const fromLink = exportEventForSystemImport(event, system, {
      years: 10,
      reminderText,
    });
    const local = exportEventForSystemImport(
      {
        id: base.id,
        title: base.title,
        notes: base.notes,
        allDay: true,
        traditional: {
          year: base.year,
          month: base.month,
          day: base.day,
          isLeapMonth: false,
        },
        repeat: "yearlyTraditional",
        reminderMinutes: ALL_DAY_REMINDER_ON_DAY_9AM,
        missingDay30: "advance29",
        leapMonthRegular: "regularOnly",
        leapMonthEvent: "preferLeap",
      },
      "cn",
      { years: 10, reminderText: "提醒" },
    );
    // Ignore DTSTAMP which is time-dependent
    const stripStamp = (ics: string) =>
      ics.replace(/DTSTAMP:[^\r\n]+/g, "DTSTAMP:FIXED");
    expect(stripStamp(fromLink)).toBe(stripStamp(local));
    expect((fromLink.match(/BEGIN:VEVENT/g) ?? []).length).toBeGreaterThanOrEqual(
      10,
    );
    expect(fromLink).toContain("TRIGGER:PT9H");
  });
});

describe("GET calendar-import route", () => {
  it("returns text/calendar for a valid p= payload", async () => {
    const { GET } = await import("@/app/api/calendar-import/route");
    const encoded = encodeSystemImportPayload({
      id: "ev-route",
      title: "Once",
      allDay: true,
      year: 2026,
      month: 11,
      day: 20,
      isLeapMonth: false,
      repeat: "none",
      gregorianDate: "2026-12-28",
      reminderMinutes: ALL_DAY_REMINDER_ON_DAY_9AM,
      system: "cn",
    });
    const req = new Request(
      `http://localhost${CALENDAR_IMPORT_PATH}?p=${encoded}`,
    );
    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/calendar");
    expect(res.headers.get("Content-Disposition")).toContain("inline");
    expect(res.headers.get("Content-Disposition")).toContain(".ics");
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    const body = await res.text();
    expect(body).toContain("BEGIN:VCALENDAR");
    expect(body).toContain("DTSTART;VALUE=DATE:20261228");
    expect(body).toContain("TRIGGER:PT9H");
  });

  it("returns 400 for missing or invalid p", async () => {
    const { GET } = await import("@/app/api/calendar-import/route");
    const missing = await GET(
      new Request(`http://localhost${CALENDAR_IMPORT_PATH}`),
    );
    expect(missing.status).toBe(400);
    const bad = await GET(
      new Request(`http://localhost${CALENDAR_IMPORT_PATH}?p=%%%`),
    );
    expect(bad.status).toBe(400);
  });
});
