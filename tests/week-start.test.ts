import { describe, expect, it } from "vitest";
import { parseBackupJson } from "@/lib/db/schema";
import {
  defaultWeekStartForLocale,
  formatSettingsLabel,
  leadingEmptyCount,
  startOfWeekYmd,
  weekdayColumnOrder,
  isWeekendUtcDay,
  utcWeekday,
} from "@/lib/calendar-engine";
import { LOCALES } from "@/i18n";
import en from "@/i18n/messages/en";
import zhCN from "@/i18n/messages/zh-CN";
import zhTW from "@/i18n/messages/zh-TW";
import ja from "@/i18n/messages/ja";
import ko from "@/i18n/messages/ko";
import vi from "@/i18n/messages/vi";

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

  it("covers every app locale", () => {
    for (const locale of LOCALES) {
      expect(["monday", "sunday"]).toContain(defaultWeekStartForLocale(locale));
    }
  });
});

describe("weekdayColumnOrder", () => {
  it("lists Mon→Sun for monday start", () => {
    expect(weekdayColumnOrder("monday")).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it("lists Sun→Sat for sunday start", () => {
    expect(weekdayColumnOrder("sunday")).toEqual([6, 0, 1, 2, 3, 4, 5]);
  });
});

describe("leadingEmptyCount", () => {
  // 2026-01-01 is Thursday → getUTCDay() === 4
  const thu = 4;
  // 2026-02-01 is Sunday → getUTCDay() === 0
  const sun = 0;
  // 2026-03-01 is Sunday → getUTCDay() === 0
  // 2026-06-01 is Monday → getUTCDay() === 1
  const mon = 1;
  // 2026-08-01 is Saturday → getUTCDay() === 6
  const sat = 6;

  it("pads Monday-start grids from Monday=0", () => {
    expect(leadingEmptyCount(mon, "monday")).toBe(0);
    expect(leadingEmptyCount(thu, "monday")).toBe(3);
    expect(leadingEmptyCount(sat, "monday")).toBe(5);
    expect(leadingEmptyCount(sun, "monday")).toBe(6);
  });

  it("pads Sunday-start grids from Sunday=0", () => {
    expect(leadingEmptyCount(sun, "sunday")).toBe(0);
    expect(leadingEmptyCount(mon, "sunday")).toBe(1);
    expect(leadingEmptyCount(thu, "sunday")).toBe(4);
    expect(leadingEmptyCount(sat, "sunday")).toBe(6);
  });

  it("differs between monday and sunday for the same first-of-month", () => {
    // Thursday 1st: Mon-start → 3 pads; Sun-start → 4 pads
    expect(leadingEmptyCount(thu, "monday")).toBe(3);
    expect(leadingEmptyCount(thu, "sunday")).toBe(4);
  });
});

describe("startOfWeekYmd", () => {
  // 2026-12-26 is Saturday
  it("returns Monday for monday weekStart", () => {
    expect(startOfWeekYmd("2026-12-26", "monday")).toBe("2026-12-21");
  });

  it("returns Sunday for sunday weekStart", () => {
    expect(startOfWeekYmd("2026-12-26", "sunday")).toBe("2026-12-20");
  });

  it("keeps a Monday when week already starts Monday", () => {
    expect(startOfWeekYmd("2026-12-21", "monday")).toBe("2026-12-21");
  });

  it("keeps a Sunday when week already starts Sunday", () => {
    expect(startOfWeekYmd("2026-12-20", "sunday")).toBe("2026-12-20");
  });
});

describe("weekend helpers", () => {
  it("flags Saturday and Sunday only", () => {
    expect(isWeekendUtcDay(0)).toBe(true);
    expect(isWeekendUtcDay(6)).toBe(true);
    expect(isWeekendUtcDay(1)).toBe(false);
    expect(isWeekendUtcDay(5)).toBe(false);
  });

  it("utcWeekday matches Date UTC day", () => {
    // 2026-12-26 Saturday
    expect(utcWeekday("2026-12-26")).toBe(6);
    // 2026-12-27 Sunday
    expect(utcWeekday("2026-12-27")).toBe(0);
    // 2026-12-21 Monday
    expect(utcWeekday("2026-12-21")).toBe(1);
  });
});

describe("Vietnamese weekdayShort CLDR headers", () => {
  it("uses T2–T7 / CN", () => {
    expect(vi["weekdayShort.0"]).toBe("T2");
    expect(vi["weekdayShort.1"]).toBe("T3");
    expect(vi["weekdayShort.2"]).toBe("T4");
    expect(vi["weekdayShort.3"]).toBe("T5");
    expect(vi["weekdayShort.4"]).toBe("T6");
    expect(vi["weekdayShort.5"]).toBe("T7");
    expect(vi["weekdayShort.6"]).toBe("CN");
  });

  it("leaves other locales' weekdayShort unchanged", () => {
    expect(en["weekdayShort.0"]).toBe("M");
    expect(zhCN["weekdayShort.0"]).toBe("一");
    expect(zhTW["weekdayShort.0"]).toBe("一");
    expect(ja["weekdayShort.0"]).toBe("月");
    expect(ko["weekdayShort.0"]).toBe("월");
  });
});

describe("weekStart settings copy", () => {
  it("localizes the radio group across all 6 languages", () => {
    expect(en["settings.weekStart"]).toBe("First Day of Week");
    expect(en["settings.weekStart.monday"]).toBe("Monday");
    expect(en["settings.weekStart.sunday"]).toBe("Sunday");

    expect(zhCN["settings.weekStart"]).toBe("一周起始日");
    expect(zhCN["settings.weekStart.monday"]).toBe("周一");
    expect(zhCN["settings.weekStart.sunday"]).toBe("周日");

    expect(zhTW["settings.weekStart"]).toBe("一週起始日");
    expect(zhTW["settings.weekStart.monday"]).toBe("週一");
    expect(zhTW["settings.weekStart.sunday"]).toBe("週日");

    expect(ja["settings.weekStart"]).toBe("週の始まり");
    expect(ja["settings.weekStart.monday"]).toBe("月曜日");
    expect(ja["settings.weekStart.sunday"]).toBe("日曜日");

    expect(ko["settings.weekStart"]).toBe("주 시작 요일");
    expect(ko["settings.weekStart.monday"]).toBe("월요일");
    expect(ko["settings.weekStart.sunday"]).toBe("일요일");

    expect(vi["settings.weekStart"]).toBe("Ngày đầu tuần");
    expect(vi["settings.weekStart.monday"]).toBe("Thứ Hai");
    expect(vi["settings.weekStart.sunday"]).toBe("Chủ Nhật");
  });

  it("pairs Hanja / Hán-Nôm with · when hanziSideBySide is on", () => {
    expect(
      formatSettingsLabel("settings.weekStart", "주 시작 요일", "ko", true),
    ).toBe("주 시작 요일 · 週 始作 曜日");
    expect(
      formatSettingsLabel("settings.weekStart.monday", "월요일", "ko", true),
    ).toBe("월요일 · 月曜日");
    expect(
      formatSettingsLabel("settings.weekStart.sunday", "일요일", "ko", true),
    ).toBe("일요일 · 日曜日");

    expect(
      formatSettingsLabel("settings.weekStart", "Ngày đầu tuần", "vi", true),
    ).toBe("Ngày đầu tuần · 𣈜頭旬");
    expect(
      formatSettingsLabel("settings.weekStart.monday", "Thứ Hai", "vi", true),
    ).toBe("Thứ Hai · 次𠄩");
    expect(
      formatSettingsLabel("settings.weekStart.sunday", "Chủ Nhật", "vi", true),
    ).toBe("Chủ Nhật · 主日");

    expect(
      formatSettingsLabel(
        "settings.weekStart",
        "First Day of Week",
        "en",
        true,
      ),
    ).toBe("First Day of Week · 一週起始日");

    // Gated off: no side-by-side
    expect(
      formatSettingsLabel("settings.weekStart", "주 시작 요일", "ko", false),
    ).toBe("주 시작 요일");
  });
});

describe("weekStart backup compatibility", () => {
  it("derives legacy backups' week start from their saved locale", () => {
    for (const locale of LOCALES) {
      const parsed = parseBackupJson(
        JSON.stringify({
          settings: { id: "app", localeMode: "manual", locale },
          events: [],
        }),
      );
      expect(parsed.settings.weekStart).toBe(defaultWeekStartForLocale(locale));
    }
  });

  it("preserves an explicit saved week start", () => {
    const parsed = parseBackupJson(
      JSON.stringify({
        settings: {
          id: "app",
          localeMode: "manual",
          locale: "ja",
          weekStart: "monday",
        },
        events: [],
      }),
    );
    expect(parsed.settings.weekStart).toBe("monday");
  });
});
