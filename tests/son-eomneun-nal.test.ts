import { describe, expect, it } from "vitest";
import {
  defaultShowSonEomneunNal,
  formatSettingsLabel,
  formatSolarDateWithDayStem,
  formatSonEomneunNal,
  formatSonEomneunNalCompact,
  formatSonEomneunNalForDate,
  getMonthLength,
  isSonEomneunNal,
  isSonEomneunNalDay,
  SON_EOMNEUN_NAL_HAN_NOM,
  sonEomneunNalName,
  toGregorian,
  toTraditional,
  type CalendarSystem,
} from "@/lib/calendar-engine";
import {
  DEFAULT_SETTINGS,
  SettingsSchema,
  finalizeSettings,
  type AppSettings,
} from "@/lib/db/schema";
import {
  resolveShowSonEomneunNal,
  withLinkedSonEomneunNal,
} from "@/lib/son-eomneun-nal-setting";
import en from "@/i18n/messages/en";
import zhCN from "@/i18n/messages/zh-CN";
import zhTW from "@/i18n/messages/zh-TW";
import ko from "@/i18n/messages/ko";
import ja from "@/i18n/messages/ja";
import vi from "@/i18n/messages/vi";

describe("손 없는 날 day rule", () => {
  it("matches traditional days 9, 10, 19, 20, 29, 30 only", () => {
    for (let d = 1; d <= 30; d++) {
      const expected = [9, 10, 19, 20, 29, 30].includes(d);
      expect(isSonEomneunNalDay(d)).toBe(expected);
    }
  });

  it.each([
    // Gregorian → Korean traditional → marker
    ["2026-03-18", true], // 1/30 (30-day month)
    ["2026-04-16", true], // 2/29 (29-day month)
    ["2026-02-25", true], // 1/9
    ["2026-02-26", true], // 1/10
    ["2026-03-07", true], // 1/19
    ["2026-03-08", true], // 1/20
    ["2026-02-24", false], // 1/8
    ["2026-02-27", false], // 1/11
  ] as const)("%s → %s", (ymd, expected) => {
    expect(isSonEomneunNal(ymd)).toBe(expected);
  });

  it("includes leap-month days with the same day numbers", () => {
    // 2023 KR leap month 2 is 29 days; days 9 and 29 are markers, day 30 absent.
    expect(getMonthLength(2023, 2, true, "kr")).toBe(29);
    const day9 = toGregorian(
      { year: 2023, month: 2, day: 9, isLeapMonth: true },
      "kr",
    );
    const day29 = toGregorian(
      { year: 2023, month: 2, day: 29, isLeapMonth: true },
      "kr",
    );
    expect(toTraditional(day9.date, "kr").isLeapMonth).toBe(true);
    expect(toTraditional(day9.date, "kr").day).toBe(9);
    expect(isSonEomneunNal(day9.date)).toBe(true);
    expect(isSonEomneunNal(day29.date)).toBe(true);
  });

  it("day 30 does not exist in a 29-day month", () => {
    expect(getMonthLength(2026, 2, false, "kr")).toBe(29);
    expect(() =>
      toGregorian({ year: 2026, month: 2, day: 30, isLeapMonth: false }, "kr"),
    ).toThrow(/no such lunar date|only 29 days/i);
  });

  it("always uses Korean traditional dates (independent of active UI system)", () => {
    expect(formatSonEomneunNalForDate("2026-02-25", "ko")).toBe("손 없는 날");
    expect(formatSonEomneunNalCompact("2026-02-24")).toBeNull();
    // Same Gregorian day is classified via kr even when UI system would differ.
    expect(isSonEomneunNal("2026-02-25")).toBe(true);
  });
});

describe("손 없는 날 labels", () => {
  it("uses meaning translations (no invented Hanja / Hán Nôm side)", () => {
    expect(sonEomneunNalName("ko")).toBe("손 없는 날");
    expect(sonEomneunNalName("zh-CN")).toBe("无鬼之日");
    expect(sonEomneunNalName("zh-TW")).toBe("無鬼之日");
    expect(sonEomneunNalName("en")).toBe("Day Without Evil Spirits");
    expect(sonEomneunNalName("ja")).toBe("悪鬼のいない日");
    expect(sonEomneunNalName("vi")).toBe("Ngày vắng quỷ");
  });

  it("pairs Vietnamese with Hán Nôm 𣈜咏鬼 when side-by-side is on", () => {
    expect(SON_EOMNEUN_NAL_HAN_NOM).toBe("𣈜咏鬼");
    expect(formatSonEomneunNal("vi", true)).toBe("Ngày vắng quỷ · 𣈜咏鬼");
    expect(formatSonEomneunNal("vi", false)).toBe("Ngày vắng quỷ");
    // ko: all native morphemes — no Hanja pair (stdict 손3 has none).
    expect(formatSonEomneunNal("ko", true)).toBe("손 없는 날");
    expect(formatSonEomneunNal("en", true)).toBe("Day Without Evil Spirits");
    expect(formatSonEomneunNal("ja", true)).toBe("悪鬼のいない日");
    expect(formatSonEomneunNalForDate("2026-02-25", "vi", true)).toBe(
      "Ngày vắng quỷ · 𣈜咏鬼",
    );
    expect(formatSonEomneunNalForDate("2026-02-25", "ko", true)).toBe(
      "손 없는 날",
    );
    expect(
      formatSettingsLabel(
        "settings.festivals.sonEomneunNal",
        "Ngày vắng quỷ",
        "vi",
        true,
      ),
    ).toBe("Ngày vắng quỷ · 𣈜咏鬼");
    expect(
      formatSettingsLabel(
        "settings.festivals.sonEomneunNal",
        "Day Without Evil Spirits",
        "en",
        true,
      ),
    ).toBe("Day Without Evil Spirits · 無鬼之日");
    // Settings ko stays Hangul-only (no UI_LABEL_SIDE.ko entry).
    expect(
      formatSettingsLabel(
        "settings.festivals.sonEomneunNal",
        "손 없는 날",
        "ko",
        true,
      ),
    ).toBe("손 없는 날");
  });

  it("settings titles and descriptions exist in all 6 locales", () => {
    const tables = { en, "zh-CN": zhCN, "zh-TW": zhTW, ko, ja, vi } as const;
    for (const table of Object.values(tables)) {
      expect(table["settings.festivals.sonEomneunNal"].length).toBeGreaterThan(
        0,
      );
      expect(
        table["settings.festivals.sonEomneunNal.desc"].length,
      ).toBeGreaterThan(0);
    }
    expect(en["settings.festivals.sonEomneunNal"]).toBe(
      "Day Without Evil Spirits",
    );
    expect(en["settings.festivals.sonEomneunNal"]).not.toMatch(/\bLunar\b/);
    expect(en["settings.festivals.sonEomneunNal.desc"]).not.toMatch(/\bLunar\b/);
    // Meaning titles: no Hangul day-name and no romanization as the name.
    expect(en["settings.festivals.sonEomneunNal"]).not.toMatch(/손|Son eomneun/i);
    expect(ja["settings.festivals.sonEomneunNal"]).not.toMatch(/손|Son eomneun/i);
    expect(vi["settings.festivals.sonEomneunNal"]).not.toMatch(/손|Son eomneun/i);
    expect(en["settings.festivals.sonEomneunNal.desc"]).not.toMatch(
      /Son eomneun|손 없는 날/i,
    );
    expect(ja["settings.festivals.sonEomneunNal.desc"]).not.toMatch(
      /Son eomneun|손 없는 날/i,
    );
    expect(vi["settings.festivals.sonEomneunNal.desc"]).not.toMatch(
      /Son eomneun|손 없는 날/i,
    );
    expect(zhCN["settings.festivals.sonEomneunNal"]).toBe("无鬼之日");
    expect(zhTW["settings.festivals.sonEomneunNal"]).toBe("無鬼之日");
    expect(ko["settings.festivals.sonEomneunNal"]).toBe("손 없는 날");
    expect(ja["settings.festivals.sonEomneunNal"]).toBe("悪鬼のいない日");
    expect(vi["settings.festivals.sonEomneunNal"]).toBe("Ngày vắng quỷ");
  });

  it("places the marker before Rokuyo on the Gregorian date line", () => {
    const ymd = "2026-02-25"; // 손 없는 날 (KR 1/9)
    expect(
      formatSolarDateWithDayStem(ymd, "ko", {
        showGanZhi: false,
        sideBySide: false,
        sonEomneunNal: formatSonEomneunNalForDate(ymd, "ko"),
        rokuyo: "대안",
      }),
    ).toBe("2026-02-25 · 손 없는 날 · 대안");
  });
});

describe("showSonEomneunNal system defaults & linking", () => {
  it.each([
    ["cn", false],
    ["vi", false],
    ["kr", true],
    ["jp", false],
  ] as const)(
    "defaultShowSonEomneunNal(%s) → %s",
    (system: CalendarSystem, expected: boolean) => {
      expect(defaultShowSonEomneunNal(system)).toBe(expected);
    },
  );

  it("schema / DEFAULT_SETTINGS start off for cn with Manual false", () => {
    expect(DEFAULT_SETTINGS.calendarSystem).toBe("cn");
    expect(DEFAULT_SETTINGS.showSonEomneunNal).toBe(false);
    expect(DEFAULT_SETTINGS.showSonEomneunNalManual).toBe(false);
    expect(SettingsSchema.parse({ id: "app" }).showSonEomneunNal).toBe(false);
    expect(SettingsSchema.parse({ id: "app" }).showSonEomneunNalManual).toBe(
      false,
    );
  });

  it("resolveShowSonEomneunNal follows system when not manually overridden", () => {
    for (const system of ["cn", "vi", "kr", "jp"] as const) {
      expect(
        resolveShowSonEomneunNal({
          calendarSystem: system,
          showSonEomneunNal: !defaultShowSonEomneunNal(system),
          showSonEomneunNalManual: false,
        }),
      ).toBe(defaultShowSonEomneunNal(system));
    }
  });

  it("resolveShowSonEomneunNal keeps the manual value under any system", () => {
    expect(
      resolveShowSonEomneunNal({
        calendarSystem: "cn",
        showSonEomneunNal: true,
        showSonEomneunNalManual: true,
      }),
    ).toBe(true);
    expect(
      resolveShowSonEomneunNal({
        calendarSystem: "kr",
        showSonEomneunNal: false,
        showSonEomneunNalManual: true,
      }),
    ).toBe(false);
  });

  it("switching calendar system without override adopts the target default", () => {
    const base: AppSettings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn",
      showSonEomneunNal: false,
      showSonEomneunNalManual: false,
    };
    expect(withLinkedSonEomneunNal(base, { calendarSystem: "kr" })).toEqual({
      calendarSystem: "kr",
      showSonEomneunNal: true,
    });
    expect(
      withLinkedSonEomneunNal(
        { ...base, calendarSystem: "kr", showSonEomneunNal: true },
        { calendarSystem: "jp" },
      ),
    ).toEqual({
      calendarSystem: "jp",
      showSonEomneunNal: false,
    });
  });

  it("switching calendar system with a manual override leaves the toggle alone", () => {
    const manualOnCn: AppSettings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn",
      showSonEomneunNal: true,
      showSonEomneunNalManual: true,
    };
    expect(
      withLinkedSonEomneunNal(manualOnCn, { calendarSystem: "kr" }),
    ).toEqual({ calendarSystem: "kr" });

    const manualOffKr: AppSettings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "kr",
      showSonEomneunNal: false,
      showSonEomneunNalManual: true,
    };
    expect(
      withLinkedSonEomneunNal(manualOffKr, { calendarSystem: "cn" }),
    ).toEqual({ calendarSystem: "cn" });
  });

  it("manual toggle marks showSonEomneunNalManual and persists the choice", () => {
    const base: AppSettings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn",
      showSonEomneunNal: false,
      showSonEomneunNalManual: false,
    };
    const toggled = withLinkedSonEomneunNal(base, { showSonEomneunNal: true });
    expect(toggled).toEqual({
      showSonEomneunNal: true,
      showSonEomneunNalManual: true,
    });
  });

  it("finalizeSettings turns the marker on for kr when not manually overridden", () => {
    const parsed = SettingsSchema.parse({
      id: "app",
      calendarSystem: "kr",
      showSonEomneunNal: false,
    });
    expect(parsed.showSonEomneunNalManual).toBe(false);
    expect(finalizeSettings(parsed).showSonEomneunNal).toBe(true);
  });

  it("finalizeSettings preserves an old cn/vi/jp opt-in as manual", () => {
    for (const system of ["cn", "vi", "jp"] as const) {
      const parsed = SettingsSchema.parse({
        id: "app",
        calendarSystem: system,
        showSonEomneunNal: true,
      });
      expect(parsed.showSonEomneunNalManual).toBe(false);
      const finalized = finalizeSettings(parsed);
      expect(finalized.showSonEomneunNal).toBe(true);
      expect(finalized.showSonEomneunNalManual).toBe(true);
    }
  });

  it("settings toggle ordering places 손 없는 날 before 六曜 in the festivals section keys", () => {
    // Regional priority Chinese > Vietnamese > Korean > Japanese:
    // the Korean marker key must appear before Rokuyo in the en message table
    // insertion order used by SettingsSheet.
    const keys = Object.keys(en);
    const sonIdx = keys.indexOf("settings.festivals.sonEomneunNal");
    const rokuyoIdx = keys.indexOf("settings.festivals.rokuyo");
    expect(sonIdx).toBeGreaterThan(-1);
    expect(rokuyoIdx).toBeGreaterThan(-1);
    expect(sonIdx).toBeLessThan(rokuyoIdx);
  });
});
