import { rgbToHex } from "@/lib/native/system-bars";
import { describe, expect, it } from "vitest";
import { exportEventForSystemImport, type IcsEventInput } from "@/lib/ics/export";
import { buildDeviceCalendarEvent } from "@/lib/native/device-calendar";
import { isShareDismissal } from "@/lib/native/files";
import { serializeLatest } from "@/lib/native/serial";
import { buildWidgetTable, WIDGET_TABLE_DAYS } from "@/lib/native/widget";
import { addGregorianDays } from "@/lib/calendar-engine";

describe("buildWidgetTable", () => {
  it("covers more than 400 days without gaps, plus a few past days", () => {
    const { days } = buildWidgetTable("zh-CN", "cn", "2026-12-28");
    expect(WIDGET_TABLE_DAYS).toBeGreaterThanOrEqual(400);
    for (let i = -3; i < WIDGET_TABLE_DAYS; i++) {
      const [month, day] = days[addGregorianDays("2026-12-28", i)];
      expect(month && day).toBeTruthy();
    }
    expect(days["2027-02-06"]).toEqual(["正月", "初一"]);
  });

  it("uses the UTC offset behind the app's own idea of today", () => {
    expect(buildWidgetTable("ja", "jp").offsetHours).toBe(9);
    expect(buildWidgetTable("ko", "kr").offsetHours).toBe(9);
    expect(buildWidgetTable("vi", "vi").offsetHours).toBe(7);
    expect(buildWidgetTable("en", "cn").offsetHours).toBe(8);
  });

  it("puts the day first only in Vietnamese", () => {
    expect(buildWidgetTable("vi", "vi").dayFirst).toBe(true);
    for (const l of ["zh-CN", "zh-TW", "en", "ja", "ko"] as const) {
      expect(buildWidgetTable(l, "cn").dayFirst).toBe(false);
    }
  });
});

describe("buildDeviceCalendarEvent", () => {
  const base: IcsEventInput = {
    id: "ev-1",
    title: "生日",
    allDay: true,
    traditional: { year: 2026, month: 1, day: 30, isLeapMonth: false },
    repeat: "yearlyTraditional",
    gregorianDate: "2026-03-18",
  };
  const icsDates = (ev: IcsEventInput) =>
    [
      ...exportEventForSystemImport(ev, "cn").matchAll(
        /DTSTART[^:]*:(\d{4})(\d{2})(\d{2})/g,
      ),
    ].map((m) => `${m[1]}-${m[2]}-${m[3]}`);

  it.each<[string, Partial<IcsEventInput>]>([
    ["yearly", {}],
    ["yearly, 3 times", { repeatEnd: "count", repeatCount: 3 }],
    ["monthly", { repeat: "monthlyTraditional" }],
    ["monthly, skipping short months", { repeat: "monthlyTraditional", missingDay30: "skip" }],
    ["once", { repeat: "none" }],
  ])("has the same dates as the web import: %s", (_, patch) => {
    const ev = { ...base, ...patch };
    const { dates } = buildDeviceCalendarEvent(ev, "cn");
    expect(dates.length).toBeGreaterThan(0);
    expect(dates).toEqual(icsDates(ev));
  }, 20_000);

  it("keeps the reminder rules of the web import", () => {
    expect(buildDeviceCalendarEvent(base, "cn").reminderMinutes).toBe(-540);
    expect(
      buildDeviceCalendarEvent({ ...base, reminderMinutes: null }, "cn")
        .reminderMinutes,
    ).toBeNull();
  });
});

describe("serializeLatest", () => {
  it("never overlaps and skips straight to the latest call", async () => {
    const log: string[] = [];
    let active = 0;
    const run = serializeLatest(async (n: number) => {
      expect(++active).toBe(1);
      await new Promise((r) => setTimeout(r, 5));
      log.push(`done ${n}`);
      active--;
    });
    await Promise.all([run(1), run(2), run(3)]);
    expect(log).toEqual(["done 1", "done 3"]);
    await run(4);
    expect(log).toEqual(["done 1", "done 3", "done 4"]);
  });

  it("keeps working after a failure", async () => {
    let fail = true;
    const run = serializeLatest(async () => {
      if (fail) throw new Error("no");
    });
    await expect(run()).rejects.toThrow("no");
    fail = false;
    await expect(run()).resolves.toBeUndefined();
  });
});

describe("isShareDismissal", () => {
  it("treats a closed share sheet as normal, not as an error", () => {
    expect(isShareDismissal(new Error("Share canceled"))).toBe(true);
    expect(isShareDismissal(new Error("Unsupported url"))).toBe(false);
  });
});

describe("window background colour", () => {
  it("is always written as #rrggbb", () => {
    expect(rgbToHex("rgb(0, 0, 0)")).toBe("#000000");
    expect(rgbToHex("rgb(242, 242, 247)")).toBe("#f2f2f7");
    expect(rgbToHex("rgba(0, 0, 0, 0)")).toBeNull();
  });
});
