import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { SettingsSchema, DEFAULT_SETTINGS } from "@/lib/db/schema";
import {
  defaultWeekStartForLocale,
  isWeekendMondayIndex,
  leadingBlankCount,
  startOfWeek,
  weekdayOrder,
  weekStartMondayIndex,
} from "@/lib/week-start";

describe("defaultWeekStartForLocale", () => {
  it("defaults Sunday for Japanese and Korean", () => {
    expect(defaultWeekStartForLocale("ja")).toBe("sunday");
    expect(defaultWeekStartForLocale("ko")).toBe("sunday");
  });

  it("defaults Monday for Chinese, Vietnamese, and English", () => {
    expect(defaultWeekStartForLocale("zh-CN")).toBe("monday");
    expect(defaultWeekStartForLocale("zh-TW")).toBe("monday");
    expect(defaultWeekStartForLocale("vi")).toBe("monday");
    expect(defaultWeekStartForLocale("en")).toBe("monday");
  });
});

describe("weekdayOrder and grid offsets", () => {
  it("orders Monday-first columns as Mon…Sun", () => {
    expect(weekdayOrder("monday")).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(weekStartMondayIndex("monday")).toBe(0);
  });

  it("orders Sunday-first columns as Sun…Sat", () => {
    expect(weekdayOrder("sunday")).toEqual([6, 0, 1, 2, 3, 4, 5]);
    expect(weekStartMondayIndex("sunday")).toBe(6);
  });

  it("computes leading blanks for a month starting on Sunday", () => {
    // 2023-01-01 was Sunday
    expect(leadingBlankCount("2023-01-01", "monday")).toBe(6);
    expect(leadingBlankCount("2023-01-01", "sunday")).toBe(0);
  });

  it("computes leading blanks for a month starting on Monday", () => {
    // 2024-01-01 was Monday
    expect(leadingBlankCount("2024-01-01", "monday")).toBe(0);
    expect(leadingBlankCount("2024-01-01", "sunday")).toBe(1);
  });

  it("computes leading blanks for a month starting on Wednesday", () => {
    // 2025-01-01 was Wednesday → monday-index 2
    expect(leadingBlankCount("2025-01-01", "monday")).toBe(2);
    expect(leadingBlankCount("2025-01-01", "sunday")).toBe(3);
  });

  it("finds the start of week for Monday-start and Sunday-start", () => {
    // Wednesday 2025-01-01
    expect(startOfWeek("2025-01-01", "monday")).toBe("2024-12-30");
    expect(startOfWeek("2025-01-01", "sunday")).toBe("2024-12-29");
    // Sunday 2023-01-01
    expect(startOfWeek("2023-01-01", "monday")).toBe("2022-12-26");
    expect(startOfWeek("2023-01-01", "sunday")).toBe("2023-01-01");
  });

  it("marks Saturday and Sunday as weekend by Monday-based index", () => {
    expect(isWeekendMondayIndex(5)).toBe(true);
    expect(isWeekendMondayIndex(6)).toBe(true);
    expect(isWeekendMondayIndex(0)).toBe(false);
    expect(isWeekendMondayIndex(4)).toBe(false);
  });
});

describe("weekStart settings schema", () => {
  it("defaults weekStart to monday on the schema and DEFAULT_SETTINGS", () => {
    const parsed = SettingsSchema.parse({ id: "app" });
    expect(parsed.weekStart).toBe("monday");
    expect(DEFAULT_SETTINGS.weekStart).toBe("monday");
  });

  it("accepts monday and sunday values", () => {
    expect(
      SettingsSchema.parse({ ...DEFAULT_SETTINGS, weekStart: "sunday" })
        .weekStart,
    ).toBe("sunday");
    expect(
      SettingsSchema.parse({ ...DEFAULT_SETTINGS, weekStart: "monday" })
        .weekStart,
    ).toBe("monday");
  });

  it("rejects invalid weekStart values", () => {
    expect(() =>
      SettingsSchema.parse({ ...DEFAULT_SETTINGS, weekStart: "saturday" }),
    ).toThrow();
  });
});

describe("Settings general tab section order", () => {
  it("places weekStart directly below festivals", () => {
    const source = readFileSync(
      resolve(__dirname, "../src/components/settings/SettingsSheet.tsx"),
      "utf8",
    );
    const generalPanel = source.slice(
      source.indexOf('id="settings-panel-general"'),
      source.indexOf('id="settings-panel-festivals"'),
    );
    const sectionKeys = [
      ...generalPanel.matchAll(
        /<Section\b[\s\S]*?\btitle=\{label\("(settings\.[^"]+)"\)\}/g,
      ),
    ].map((match) => match[1]);

    expect(sectionKeys).toEqual([
      "settings.language",
      "settings.calendarSystem",
      "settings.festivals",
      "settings.weekStart",
      "settings.data",
    ]);
  });
});
