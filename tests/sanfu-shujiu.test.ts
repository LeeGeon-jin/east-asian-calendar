import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SANFU_SHUJIU_MARKERS } from "@/data/festivals";
import {
  findNthGengDayOnOrAfter,
  getSanfuForYear,
  getShujiuStartsForSolsticeYear,
  nextSanfuShujiuDate,
  getSolarTerms,
  sanfuShujiuOnDate,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS, SettingsSchema } from "@/lib/db/schema";
import en from "@/i18n/messages/en";
import zhCN from "@/i18n/messages/zh-CN";
import zhTW from "@/i18n/messages/zh-TW";
import ja from "@/i18n/messages/ja";
import ko from "@/i18n/messages/ko";
import vi from "@/i18n/messages/vi";

describe("Sanfu (三伏) Almanac dates", () => {
  it.each([
    // 30-day Sanfu (10-day 中伏)
    [2025, "2025-07-20", "2025-07-30", "2025-08-09", 10],
    [2027, "2027-07-20", "2027-07-30", "2027-08-09", 10],
    // 40-day Sanfu (20-day 中伏)
    [2026, "2026-07-15", "2026-07-25", "2026-08-14", 20],
  ] as const)(
    "%s → 初伏 %s / 中伏 %s / 末伏 %s (%i-day 中伏)",
    (year, chufu, zhongfu, mofu, zhongDays) => {
      const s = getSanfuForYear(year, "cn");
      expect(s.chufu).toBe(chufu);
      expect(s.zhongfu).toBe(zhongfu);
      expect(s.mofu).toBe(mofu);
      expect(s.zhongfuDays).toBe(zhongDays);
    },
  );

  it("counts Summer Solstice itself when it is a Geng day", () => {
    // Algorithm: if 夏至 is 庚, it is the 1st Geng day.
    const xiazhi = getSolarTerms(2026, "cn").find((t) => t.index === 6)!;
    expect(xiazhi.date).toBe("2026-06-21");
    // 2026 夏至 is 丙, not 庚 — 1st Geng after is June 25.
    expect(findNthGengDayOnOrAfter(xiazhi.date, 1)).toBe("2026-06-25");
    expect(findNthGengDayOnOrAfter(xiazhi.date, 3)).toBe("2026-07-15");
  });
});

describe("Shujiu (数九) cross-year Winter Solstice", () => {
  it("一九 starts on 冬至 itself; later 九 cross into next year", () => {
    const starts2025 = getShujiuStartsForSolsticeYear(2025, "cn");
    expect(starts2025).toEqual([
      "2025-12-21",
      "2025-12-30",
      "2026-01-08",
      "2026-01-17",
      "2026-01-26",
      "2026-02-04",
      "2026-02-13",
      "2026-02-22",
      "2026-03-03",
    ]);

    const starts2026 = getShujiuStartsForSolsticeYear(2026, "cn");
    expect(starts2026[0]).toBe("2026-12-22");
    expect(starts2026[8]).toBe("2027-03-04");
  });

  it("Jan–Mar lookup uses previous year's Winter Solstice", () => {
    expect(sanfuShujiuOnDate("2026-01-08", "cn").map((o) => o.id)).toEqual([
      "ss-sanjiu",
    ]);
    expect(sanfuShujiuOnDate("2026-03-03", "cn").map((o) => o.id)).toEqual([
      "ss-jiujiu",
    ]);
    // Dec still uses same-year solstice
    expect(sanfuShujiuOnDate("2025-12-21", "cn").map((o) => o.id)).toEqual([
      "ss-yijiu",
    ]);
  });

  it("冬至 + 一九 coexist on the same day in day items", () => {
    const items = itemsForGregorianDate(
      "2025-12-21",
      "cn",
      "zh-CN",
      {
        ...DEFAULT_SETTINGS,
        showSolarTerms: true,
        showSanfuShujiu: true,
      },
      [],
    );
    expect(items.map((i) => i.id)).toEqual(
      expect.arrayContaining(["st-dongzhi", "ss-yijiu"]),
    );
  });
});

describe("calendar display & toggle", () => {
  it("marks 初伏 / 中伏 / 末伏 first days as seasonal markers", () => {
    for (const [ymd, id] of [
      ["2025-07-20", "ss-chufu"],
      ["2025-07-30", "ss-zhongfu"],
      ["2025-08-09", "ss-mofu"],
      ["2026-07-15", "ss-chufu"],
      ["2026-07-25", "ss-zhongfu"],
      ["2026-08-14", "ss-mofu"],
    ] as const) {
      const items = itemsForGregorianDate(
        ymd,
        "cn",
        "zh-CN",
        { ...DEFAULT_SETTINGS, showSanfuShujiu: true },
        [],
      );
      expect(items.map((i) => i.id)).toContain(id);
      expect(items.find((i) => i.id === id)?.kind).toBe("seasonalMarker");
    }
  });

  it("hides markers when showSanfuShujiu is false", () => {
    const items = itemsForGregorianDate(
      "2025-07-20",
      "cn",
      "zh-CN",
      { ...DEFAULT_SETTINGS, showSanfuShujiu: false },
      [],
    );
    expect(items.map((i) => i.id)).not.toContain("ss-chufu");
  });

  it("defaults showSanfuShujiu to true", () => {
    expect(DEFAULT_SETTINGS.showSanfuShujiu).toBe(true);
    expect(SettingsSchema.parse({ id: "app" }).showSanfuShujiu).toBe(true);
  });

  it("settings labels and order keys match product copy", () => {
    expect(zhCN["settings.festivals.sanfuShujiu"]).toBe("数伏、数九");
    expect(zhTW["settings.festivals.sanfuShujiu"]).toBe("數伏、數九");
    expect(en["settings.festivals.sanfuShujiu"]).toBe("Sanfu & Shujiu");
    expect(ja["settings.festivals.sanfuShujiu"]).toBe("三伏・数九");
    expect(ko["settings.festivals.sanfuShujiu"]).toBe("삼복·수구");
    expect(vi["settings.festivals.sanfuShujiu"]).toBe("Tam phục · Sổ cửu");

    expect(zhCN["settings.festivals.ganZhi"]).toBe("日干支");
    expect(zhTW["settings.festivals.ganZhi"]).toBe("日干支");
    expect(ja["settings.festivals.ganZhi"]).toBe("日干支");
    expect(ko["settings.festivals.ganZhi"]).toBe("일간지");
    expect(vi["settings.festivals.ganZhi"]).toBe("Can Chi ngày");
    expect(en["settings.festivals.ganZhi"]).toBe("Day Stem-Branch");
  });

  it("English Sanfu/Shujiu copy follows the traditional calendar terminology", () => {
    for (const m of SANFU_SHUJIU_MARKERS) {
      const blob = `${m.titles.en}\n${m.introductions.en}`;
      expect(blob).not.toMatch(/\bLunar\b/);
    }
    expect(en["settings.festivals.sanfuShujiu"]).not.toMatch(/\bLunar\b/);
  });

  it("Korean 초복 title pairs with 初伏 hanzi", () => {
    const chufu = SANFU_SHUJIU_MARKERS.find((m) => m.id === "ss-chufu")!;
    expect(chufu.titles.ko).toBe("초복");
    expect(chufu.hanzi.ko).toBe("初伏");
    expect(chufu.titles.vi).toBe("Sơ phục");
    expect(chufu.hanzi.vi).toBe("初伏");
  });
});

describe("Settings order and search occurrence dates", () => {
  it("renders the festival culture toggles in the requested order", () => {
    const source = readFileSync(
      path.resolve(__dirname, "../src/components/settings/SettingsSheet.tsx"),
      "utf8",
    );
    const start = source.indexOf('<Section title={label("settings.festivals")}>');
    const end = source.indexOf("</Section>", start);
    const section = source.slice(start, end);
    const keys = Array.from(
      section.matchAll(/onChange=\{\(v\) => toggle\("([^"]+)", v\)\}/g),
      (m) => m[1],
    );
    expect(keys).toEqual([
      "hanziSideBySide",
      "showGanZhi",
      "showSolarTerms",
      "showSanfuShujiu",
      "packEthnic",
      "packRegional",
      "packDaoist",
      "packBuddhist",
      "showRokuyo",
    ]);
  });

  it("finds the next seasonal occurrence for details opened from search", () => {
    expect(nextSanfuShujiuDate("ss-zhongfu", "2026-12-26", "cn")).toBe("2027-07-30");
    expect(nextSanfuShujiuDate("ss-sanjiu", "2026-12-26", "cn")).toBe("2027-01-09");
    expect(nextSanfuShujiuDate("ss-yijiu", "2026-12-22", "cn")).toBe("2026-12-22");
    expect(nextSanfuShujiuDate("ss-jiujiu", "2026-03-04", "cn")).toBe("2027-03-04");
  });
});
