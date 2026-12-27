import { describe, expect, it } from "vitest";
import {
  defaultShowRokuyo,
  formatRokuyo,
  formatRokuyoCompact,
  formatRokuyoForDate,
  formatSolarDateWithDayStem,
  getRokuyo,
  rokuyoCompactName,
  rokuyoHanzi,
  rokuyoIndex,
  rokuyoName,
  toGregorian,
  toTraditional,
  vietnameseNomGlyphCorpus,
  type CalendarSystem,
} from "@/lib/calendar-engine";
import {
  DEFAULT_SETTINGS,
  SettingsSchema,
  finalizeSettings,
  type AppSettings,
} from "@/lib/db/schema";
import {
  resolveShowRokuyo,
  withLinkedRokuyo,
} from "@/lib/rokuyo-setting";
import en from "@/i18n/messages/en";
import zhCN from "@/i18n/messages/zh-CN";
import ja from "@/i18n/messages/ja";

describe("Rokuyo calculation", () => {
  it("maps (month + day) % 6 to 大安…仏滅", () => {
    expect(rokuyoIndex(1, 1)).toBe(2); // 先勝
    expect(rokuyoName(2, "ja")).toBe("先勝");
    expect(rokuyoName(0, "ja")).toBe("大安");
    expect(rokuyoName(1, "ja")).toBe("赤口");
    expect(rokuyoName(3, "ja")).toBe("友引");
    expect(rokuyoName(4, "ja")).toBe("先負");
    expect(rokuyoName(5, "ja")).toBe("仏滅");
    expect(rokuyoName(5, "en")).toBe("Butsumetsu");
    expect(rokuyoName(1, "en")).toBe("Shakku");
    expect(rokuyoName(0, "ko")).toBe("대안");
    expect(rokuyoName(5, "ko")).toBe("불멸");
    expect(rokuyoName(0, "vi")).toBe("Đại An");
    expect(rokuyoName(5, "vi")).toBe("Phật Diệt");
    expect(rokuyoHanzi(5)).toBe("佛滅");
    expect(rokuyoCompactName(5)).toBe("仏滅");
  });

  it.each([
    // Gregorian → traditional (jp) → Rokuyo
    ["2026-02-17", "先勝"], // 1/1
    ["2026-02-18", "友引"], // 1/2
    ["2026-12-01", "友引"], // 10/23
    ["2026-12-04", "大安"], // 10/26
    ["2026-12-09", "大安"], // 11/1
    ["2026-12-26", "仏滅"], // 11/18
    ["2025-01-29", "先勝"], // 1/1
    ["2024-02-10", "先勝"], // 1/1
  ] as const)("%s → %s", (ymd, name) => {
    expect(getRokuyo(ymd, "jp", "ja").name).toBe(name);
  });

  it("leap month uses the same month number as the regular month", () => {
    // 2023 JP has leap month 2; both 二月1日 and 閏二月1日 → 友引
    const leap = toGregorian(
      { year: 2023, month: 2, day: 1, isLeapMonth: true },
      "jp",
    );
    const regular = toGregorian(
      { year: 2023, month: 2, day: 1, isLeapMonth: false },
      "jp",
    );
    expect(toTraditional(leap.date, "jp").isLeapMonth).toBe(true);
    expect(toTraditional(regular.date, "jp").isLeapMonth).toBe(false);
    expect(getRokuyo(leap.date, "jp", "ja").name).toBe("友引");
    expect(getRokuyo(regular.date, "jp", "ja").name).toBe("友引");
    expect(getRokuyo(leap.date, "jp", "ja").index).toBe(
      rokuyoIndex(2, 1),
    );
  });

  it("works under any calendar system (not gated on jp)", () => {
    for (const system of ["cn", "vi", "kr", "jp"] as const) {
      const r = getRokuyo("2026-12-26", system, "ja");
      expect(ROKUYO_SET.has(r.name)).toBe(true);
      expect(r.index).toBeGreaterThanOrEqual(0);
      expect(r.index).toBeLessThan(6);
    }
  });
});

const ROKUYO_SET = new Set([
  "大安",
  "赤口",
  "先勝",
  "友引",
  "先負",
  "仏滅",
]);

describe("Rokuyo display visibility", () => {
  const ymd = "2026-12-26";

  it("appends Rokuyo on the Gregorian line when showRokuyo is on", () => {
    const name = getRokuyo(ymd, "jp", "ja").name;
    expect(name).toBe("仏滅");
    expect(
      formatSolarDateWithDayStem(ymd, "ja", {
        showGanZhi: false,
        sideBySide: true,
        rokuyo: name,
      }),
    ).toBe("2026-12-26 · 仏滅");
    expect(
      formatSolarDateWithDayStem(ymd, "ja", {
        showGanZhi: true,
        sideBySide: true,
        rokuyo: name,
      }),
    ).toBe("2026-12-26 · 甲戌 · 仏滅");
  });

  it("omits Rokuyo when showRokuyo is off (no rokuyo passed)", () => {
    expect(
      formatSolarDateWithDayStem(ymd, "ja", {
        showGanZhi: false,
        sideBySide: true,
      }),
    ).toBe("2026-12-26");
    expect(
      formatSolarDateWithDayStem(ymd, "ja", {
        showGanZhi: true,
        sideBySide: true,
        rokuyo: null,
      }),
    ).toBe("2026-12-26 · 甲戌");
  });

  it("settings labels avoid the English word Lunar", () => {
    expect(en["settings.festivals.rokuyo"]).toBe("Japanese Rokuyo");
    expect(en["settings.festivals.rokuyo"]).not.toMatch(/\bLunar\b/);
    expect(zhCN["settings.festivals.rokuyo"]).toBe("日本六曜");
    expect(ja["settings.festivals.rokuyo"]).toBe("六曜");
  });

  it("keeps compact month/week cells as 2-char Japanese glyphs", () => {
    expect(formatRokuyoCompact(ymd, "jp")).toBe("仏滅");
    expect(formatRokuyoCompact("2026-02-17", "jp")).toBe("先勝");
  });
});

describe("Rokuyo hanziSideBySide (ko / vi)", () => {
  const expected = [
    ["대안", "Đại An", "大安"],
    ["적구", "Xích Khẩu", "赤口"],
    ["선승", "Tiên Thắng", "先勝"],
    ["우인", "Hữu Dẫn", "友引"],
    ["선부", "Tiên Phụ", "先負"],
    ["불멸", "Phật Diệt", "佛滅"],
  ] as const;

  it("pairs Hangul with Hanja via · when hanziSideBySide is on", () => {
    for (let i = 0; i < 6; i++) {
      const [ko, , hanzi] = expected[i];
      expect(formatRokuyo(i, "ko", true)).toBe(`${ko} · ${hanzi}`);
      expect(formatRokuyo(i, "ko", true)).not.toMatch(/[()（）]/);
    }
  });

  it("uses pure Hangul when hanziSideBySide is off", () => {
    for (let i = 0; i < 6; i++) {
      expect(formatRokuyo(i, "ko", false)).toBe(expected[i][0]);
    }
  });

  it("pairs quốc ngữ with Hán via · when hanziSideBySide is on", () => {
    for (let i = 0; i < 6; i++) {
      const [, vi, hanzi] = expected[i];
      expect(formatRokuyo(i, "vi", true)).toBe(`${vi} · ${hanzi}`);
      expect(formatRokuyo(i, "vi", true)).not.toMatch(/[()（）]/);
    }
  });

  it("uses pure quốc ngữ when hanziSideBySide is off", () => {
    for (let i = 0; i < 6; i++) {
      expect(formatRokuyo(i, "vi", false)).toBe(expected[i][1]);
    }
  });

  it("keeps ja / zh as Japanese glyphs regardless of sideBySide", () => {
    expect(formatRokuyo(5, "ja", true)).toBe("仏滅");
    expect(formatRokuyo(5, "zh-CN", true)).toBe("仏滅");
    expect(formatRokuyo(5, "zh-TW", false)).toBe("仏滅");
  });

  it("pairs English romanization with Hanzi when sideBySide is on", () => {
    expect(formatRokuyo(0, "en", true)).toBe("Taian · 大安");
    expect(formatRokuyo(5, "en", true)).toBe("Butsumetsu · 佛滅");
    expect(formatRokuyo(5, "en", false)).toBe("Butsumetsu");
  });

  it("formatRokuyoForDate respects locale + sideBySide on a real date", () => {
    // 2026-12-26 → 仏滅 / 불멸 / Phật Diệt
    expect(formatRokuyoForDate("2026-12-26", "jp", "ko", true)).toBe(
      "불멸 · 佛滅",
    );
    expect(formatRokuyoForDate("2026-12-26", "jp", "ko", false)).toBe("불멸");
    expect(formatRokuyoForDate("2026-12-26", "jp", "vi", true)).toBe(
      "Phật Diệt · 佛滅",
    );
    expect(formatRokuyoForDate("2026-12-26", "jp", "vi", false)).toBe(
      "Phật Diệt",
    );
    expect(
      formatSolarDateWithDayStem("2026-12-26", "vi", {
        showGanZhi: false,
        sideBySide: true,
        rokuyo: formatRokuyoForDate("2026-12-26", "jp", "vi", true),
      }),
    ).toBe("26-12-2026 · Phật Diệt · 佛滅");
  });

  it("includes Rokuyo Hanzi in the Vietnamese glyph corpus", () => {
    const corpus = vietnameseNomGlyphCorpus();
    for (const ch of "大安赤口先勝友引先負佛滅") {
      expect(corpus).toContain(ch);
    }
  });
});

describe("showRokuyo system defaults & linking", () => {
  it.each([
    ["cn", false],
    ["vi", false],
    ["kr", false],
    ["jp", true],
  ] as const)(
    "defaultShowRokuyo(%s) → %s",
    (system: CalendarSystem, expected: boolean) => {
      expect(defaultShowRokuyo(system)).toBe(expected);
    },
  );

  it("schema / DEFAULT_SETTINGS start off for cn with Manual false", () => {
    expect(DEFAULT_SETTINGS.calendarSystem).toBe("cn");
    expect(DEFAULT_SETTINGS.showRokuyo).toBe(false);
    expect(DEFAULT_SETTINGS.showRokuyoManual).toBe(false);
    expect(SettingsSchema.parse({ id: "app" }).showRokuyo).toBe(false);
    expect(SettingsSchema.parse({ id: "app" }).showRokuyoManual).toBe(false);
  });

  it("resolveShowRokuyo follows system when not manually overridden", () => {
    for (const system of ["cn", "vi", "kr", "jp"] as const) {
      expect(
        resolveShowRokuyo({
          calendarSystem: system,
          showRokuyo: !defaultShowRokuyo(system),
          showRokuyoManual: false,
        }),
      ).toBe(defaultShowRokuyo(system));
    }
  });

  it("resolveShowRokuyo keeps the manual value under any system", () => {
    expect(
      resolveShowRokuyo({
        calendarSystem: "cn",
        showRokuyo: true,
        showRokuyoManual: true,
      }),
    ).toBe(true);
    expect(
      resolveShowRokuyo({
        calendarSystem: "jp",
        showRokuyo: false,
        showRokuyoManual: true,
      }),
    ).toBe(false);
  });

  it("switching calendar system without override adopts the target default", () => {
    const base: AppSettings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn",
      showRokuyo: false,
      showRokuyoManual: false,
    };
    expect(withLinkedRokuyo(base, { calendarSystem: "jp" })).toEqual({
      calendarSystem: "jp",
      showRokuyo: true,
    });
    expect(
      withLinkedRokuyo(
        { ...base, calendarSystem: "jp", showRokuyo: true },
        { calendarSystem: "kr" },
      ),
    ).toEqual({
      calendarSystem: "kr",
      showRokuyo: false,
    });
    expect(
      withLinkedRokuyo(
        { ...base, calendarSystem: "jp", showRokuyo: true },
        { calendarSystem: "vi" },
      ),
    ).toEqual({
      calendarSystem: "vi",
      showRokuyo: false,
    });
  });

  it("switching calendar system with a manual override leaves the toggle alone", () => {
    const manualOnCn: AppSettings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn",
      showRokuyo: true,
      showRokuyoManual: true,
    };
    expect(withLinkedRokuyo(manualOnCn, { calendarSystem: "jp" })).toEqual({
      calendarSystem: "jp",
    });

    const manualOffJp: AppSettings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "jp",
      showRokuyo: false,
      showRokuyoManual: true,
    };
    expect(withLinkedRokuyo(manualOffJp, { calendarSystem: "cn" })).toEqual({
      calendarSystem: "cn",
    });
  });

  it("manual toggle marks showRokuyoManual and persists the choice", () => {
    const base: AppSettings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn",
      showRokuyo: false,
      showRokuyoManual: false,
    };
    const toggled = withLinkedRokuyo(base, { showRokuyo: true });
    expect(toggled).toEqual({
      showRokuyo: true,
      showRokuyoManual: true,
    });

    const afterToggle: AppSettings = {
      ...base,
      showRokuyo: true,
      showRokuyoManual: true,
    };
    expect(
      withLinkedRokuyo(afterToggle, { calendarSystem: "jp" }),
    ).toEqual({ calendarSystem: "jp" });
    expect(
      resolveShowRokuyo({
        calendarSystem: "jp",
        showRokuyo: true,
        showRokuyoManual: true,
      }),
    ).toBe(true);
  });

  it("language-linked calendarSystem change still updates when not overridden", () => {
    const current: AppSettings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn",
      showRokuyo: false,
      showRokuyoManual: false,
    };
    const patch = withLinkedRokuyo(current, {
      localeMode: "manual",
      locale: "ja",
      calendarSystem: "jp",
    });
    expect(patch.showRokuyo).toBe(true);
    expect(patch.calendarSystem).toBe("jp");
    expect(patch.showRokuyoManual).toBeUndefined();
  });

  it("finalizeSettings turns Rokuyo on for jp when not manually overridden", () => {
    const parsed = SettingsSchema.parse({
      id: "app",
      calendarSystem: "jp",
      showRokuyo: false,
      // omit showRokuyoManual → defaults false
    });
    expect(parsed.showRokuyoManual).toBe(false);
    expect(finalizeSettings(parsed).showRokuyo).toBe(true);
  });

  it("finalizeSettings preserves an old cn/vi/kr opt-in as manual", () => {
    for (const system of ["cn", "vi", "kr"] as const) {
      const parsed = SettingsSchema.parse({
        id: "app",
        calendarSystem: system,
        showRokuyo: true,
      });
      expect(parsed.showRokuyoManual).toBe(false);
      const finalized = finalizeSettings(parsed);
      expect(finalized.showRokuyo).toBe(true);
      expect(finalized.showRokuyoManual).toBe(true);
    }
  });

  it("finalizeSettings leaves cn off when Rokuyo was never enabled", () => {
    const parsed = SettingsSchema.parse({
      id: "app",
      calendarSystem: "cn",
      showRokuyo: false,
    });
    const finalized = finalizeSettings(parsed);
    expect(finalized.showRokuyo).toBe(false);
    expect(finalized.showRokuyoManual).toBe(false);
  });
});
