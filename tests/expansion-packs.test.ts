import { describe, expect, it } from "vitest";
import {
  CHINESE_FESTIVALS,
  JAPANESE_FESTIVALS,
  KOREAN_FESTIVALS,
  SOLAR_TERM_FESTIVALS,
  VIETNAMESE_FESTIVALS,
} from "@/data/festivals";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";
import { itemsForGregorianDate } from "@/lib/day-items";
import {
  ALL_EXPANSION_FESTIVALS,
  festivalsForPack,
  findBuiltInFestival,
  packFestivalDate,
  PACK_SETTING_KEY,
  getEnabledPackFestivals,
  getFestivalsForSettings,
} from "@/lib/festivals";
import { getMonthLength, toGregorian, toTraditional } from "@/lib/calendar-engine";

const LOCALES = ["zh-CN", "zh-TW", "en", "ja", "ko", "vi"] as const;
const PACKS = ["ethnic", "regional", "daoist", "buddhist"] as const;

const ALL_WITH_EXPANSION = [
  ...CHINESE_FESTIVALS,
  ...KOREAN_FESTIVALS,
  ...VIETNAMESE_FESTIVALS,
  ...JAPANESE_FESTIVALS,
  ...SOLAR_TERM_FESTIVALS,
  ...ALL_EXPANSION_FESTIVALS,
];

describe("Phase 2 expansion festival packs", () => {
  it("ships 8–11 dated entries in each optional pack", () => {
    expect(festivalsForPack("ethnic").length).toBeGreaterThanOrEqual(8);
    expect(festivalsForPack("ethnic").length).toBeLessThanOrEqual(12);
    expect(festivalsForPack("regional").length).toBeGreaterThanOrEqual(8);
    expect(festivalsForPack("regional").length).toBeLessThanOrEqual(12);
    expect(festivalsForPack("daoist").length).toBeGreaterThanOrEqual(8);
    expect(festivalsForPack("daoist").length).toBeLessThanOrEqual(12);
    expect(festivalsForPack("buddhist").length).toBeGreaterThanOrEqual(8);
    expect(festivalsForPack("buddhist").length).toBeLessThanOrEqual(12);
  });

  it("defaults all four pack toggles OFF", () => {
    expect(DEFAULT_SETTINGS.packEthnic).toBe(false);
    expect(DEFAULT_SETTINGS.packRegional).toBe(false);
    expect(DEFAULT_SETTINGS.packDaoist).toBe(false);
    expect(DEFAULT_SETTINGS.packBuddhist).toBe(false);
    expect(getEnabledPackFestivals(DEFAULT_SETTINGS)).toHaveLength(0);
  });

  it("filters packs independently by Settings toggles", () => {
    const ethnicOnly = getEnabledPackFestivals({
      ...DEFAULT_SETTINGS,
      packEthnic: true,
    });
    expect(ethnicOnly.every((f) => f.pack === "ethnic")).toBe(true);
    expect(ethnicOnly).toHaveLength(festivalsForPack("ethnic").length);

    const duo = getEnabledPackFestivals({
      ...DEFAULT_SETTINGS,
      packDaoist: true,
      packBuddhist: true,
    });
    expect(duo.map((f) => f.pack).sort()).toEqual(
      [...festivalsForPack("daoist"), ...festivalsForPack("buddhist")]
        .map((f) => f.pack)
        .sort(),
    );
  });

  it("every expansion festival has native non-empty names & descriptions in all 6 locales", () => {
    for (const f of ALL_EXPANSION_FESTIVALS) {
      expect(PACKS).toContain(f.pack);
      for (const loc of LOCALES) {
        expect(f.titles[loc].trim().length, `${f.id} title ${loc}`).toBeGreaterThan(0);
        expect(f.hanzi[loc].trim().length, `${f.id} hanzi ${loc}`).toBeGreaterThan(0);
        expect(
          f.introductions[loc].trim().length,
          `${f.id} intro ${loc}`,
        ).toBeGreaterThan(40);
      }
      for (const loc of ["ja", "ko", "vi"] as const) {
        expect(f.titles[loc]).not.toBe(f.titles.en);
        expect(f.introductions[loc]).not.toBe(f.introductions.en);
      }
    }
  });

  it('English expansion copy never uses "Lunar"', () => {
    for (const f of ALL_EXPANSION_FESTIVALS) {
      const blob = `${f.titles.en}\n${f.hanzi.en}\n${f.introductions.en}`;
      expect(blob).not.toMatch(/\bLunar\b/);
    }
  });

  it("images are local empty/category fallbacks or reused verified /festivals/*.webp assets", () => {
    for (const f of ALL_EXPANSION_FESTIVALS) {
      if (!f.image) {
        expect(f.imageCredit ?? "").toBe("");
        continue;
      }
      expect(f.image).toMatch(/^\/festivals\/[a-z0-9-]+\.webp$/);
      expect(f.image).not.toMatch(/upload\.wikimedia\.org/);
      expect(f.imageCredit?.length ?? 0).toBeGreaterThan(0);
    }
  });

  it("coexists on shared dates 4/8 and 7/15 when packs are enabled", () => {
    // 2025-05-05 ≈ traditional 4/8 CN (Buddha bathing / Miao April 8)
    const ymd48 = toGregorian(
      { year: 2025, month: 4, day: 8, isLeapMonth: false },
      "cn",
    ).date;
    const settings48 = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packEthnic: true,
      packBuddhist: true,
    };
    const items48 = itemsForGregorianDate(
      ymd48,
      "cn",
      "zh-CN",
      settings48,
      [],
    );
    const ids48 = items48.map((i) => i.id);
    expect(ids48).toContain("cn-yuefo");
    expect(ids48).toContain("ethnic-siyueba");
    expect(ids48).toContain("buddhist-shijia-sheng");

    const ymd715 = toGregorian(
      { year: 2025, month: 7, day: 15, isLeapMonth: false },
      "cn",
    ).date;
    const settings715 = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packDaoist: true,
      packBuddhist: true,
    };
    const items715 = itemsForGregorianDate(
      ymd715,
      "cn",
      "zh-CN",
      settings715,
      [],
    );
    const ids715 = items715.map((i) => i.id);
    expect(ids715).toContain("cn-zhongyuan");
    expect(ids715).toContain("daoist-zhongyuan");
    expect(ids715).toContain("buddhist-yulanpen");
  });

  it("advances Ksitigarbha 7/30 to 7/29 in a 29-day seventh month", () => {
    const shortYear = 2026;
    expect(getMonthLength(shortYear, 7, false, "cn")).toBe(29);
    const ymd29 = toGregorian(
      { year: shortYear, month: 7, day: 29, isLeapMonth: false },
      "cn",
    ).date;
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packBuddhist: true,
    };
    const on29 = itemsForGregorianDate(ymd29, "cn", "zh-CN", settings, []);
    expect(on29.map((i) => i.id)).toContain("buddhist-dizang");

    const longYear = 2005;
    expect(getMonthLength(longYear, 7, false, "cn")).toBe(30);
    const ymd30 = toGregorian(
      { year: longYear, month: 7, day: 30, isLeapMonth: false },
      "cn",
    ).date;
    const ymd29long = toGregorian(
      { year: longYear, month: 7, day: 29, isLeapMonth: false },
      "cn",
    ).date;
    const on30 = itemsForGregorianDate(ymd30, "cn", "zh-CN", settings, []);
    const on29long = itemsForGregorianDate(
      ymd29long,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(on30.map((i) => i.id)).toContain("buddhist-dizang");
    expect(on29long.map((i) => i.id)).not.toContain("buddhist-dizang");
  });

  it("does not surface expansion festivals when toggles are off", () => {
    const ymd = toGregorian(
      { year: 2025, month: 1, day: 5, isLeapMonth: false },
      "cn",
    ).date;
    const off = itemsForGregorianDate(ymd, "cn", "zh-CN", DEFAULT_SETTINGS, []);
    expect(off.map((i) => i.id)).not.toContain("regional-powu");
    const on = itemsForGregorianDate(
      ymd,
      "cn",
      "zh-CN",
      { ...DEFAULT_SETTINGS, packRegional: true },
      [],
    );
    expect(on.map((i) => i.id)).toContain("regional-powu");
  });

  it("getFestivalsForSettings appends enabled packs beside the base system pack", () => {
    const baseOnly = getFestivalsForSettings("cn", DEFAULT_SETTINGS);
    expect(baseOnly.some((f) => f.pack)).toBe(false);
    const withEthnic = getFestivalsForSettings("cn", {
      ...DEFAULT_SETTINGS,
      packEthnic: true,
    });
    expect(withEthnic.length).toBe(
      baseOnly.length + festivalsForPack("ethnic").length,
    );
  });
});

describe("expansion packs join global festival quality gates", () => {
  it("English titles/intros across all packs avoid Lunar terminology", () => {
    for (const f of ALL_WITH_EXPANSION) {
      const blob = `${f.titles.en}\n${f.introductions.en}`;
      expect(blob).not.toMatch(/\bLunar\b/);
    }
  });
});

describe("each expansion pack across calendar systems", () => {
  it.each(PACKS)("%s appears only when its own toggle is enabled", (pack) => {
    for (const system of ["cn", "kr", "vi", "jp"] as const) {
      const enabled = {
        ...DEFAULT_SETTINGS,
        calendarSystem: system,
        [PACK_SETTING_KEY[pack]]: true,
      };
      const disabled = { ...enabled, [PACK_SETTING_KEY[pack]]: false };
      for (const f of festivalsForPack(pack)) {
        const date = packFestivalDate(f, 2026, system);
        const on = itemsForGregorianDate(date, system, "zh-CN", enabled, []);
        const off = itemsForGregorianDate(date, system, "zh-CN", disabled, []);
        expect(on.filter((i) => i.id === f.id), `${system} ${f.id}`).toHaveLength(1);
        expect(off.some((i) => i.id === f.id), `${system} ${f.id}`).toBe(false);
        expect(on.filter((i) => i.pack).every((i) => i.pack === pack)).toBe(true);
        expect(findBuiltInFestival(f.id, system, enabled)?.id).toBe(f.id);
        expect(findBuiltInFestival(f.id, system, disabled)).toBeUndefined();
        const traditional = toTraditional(date, system);
        expect(traditional.month).toBe(f.traditionalMonth);
        expect(traditional.isLeapMonth).toBe(false);
      }
    }
  });

  it("keeps solar terms alongside expansion festivals on the same day", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      showSolarTerms: true,
      packEthnic: true,
      packRegional: true,
      packDaoist: true,
      packBuddhist: true,
    };
    let shared = 0;
    for (let year = 2020; year <= 2030; year++) {
      for (const f of ALL_EXPANSION_FESTIVALS) {
        const date = packFestivalDate(f, year, "cn");
        const on = itemsForGregorianDate(date, "cn", "en", settings, []);
        const terms = on.filter((i) => i.kind === "solarTerm");
        if (!terms.length) continue;
        shared++;
        expect(on.some((i) => i.id === f.id)).toBe(true);
        const off = itemsForGregorianDate(
          date, "cn", "en", { ...DEFAULT_SETTINGS, showSolarTerms: true }, [],
        );
        expect(off.filter((i) => i.kind === "solarTerm").map((i) => i.id))
          .toEqual(terms.map((i) => i.id));
      }
    }
    expect(shared).toBeGreaterThan(0);
  });
});
