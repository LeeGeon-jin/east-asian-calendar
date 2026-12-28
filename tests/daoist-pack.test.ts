import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CHAOSHAN_FESTIVALS,
  CHINESE_FESTIVALS,
  DAOIST_FESTIVALS,
  MINNAN_TAIWAN_FESTIVALS,
  PACK_COLORS,
  festivalAccentColor,
  festivalCategoryMessageKey,
  getActiveFestivals,
  localizeFestival,
} from "@/data/festivals";
import {
  addGregorianDays,
  formatEventFormLabel,
  getDayStemBranchHanzi,
  getSolarTerms,
  toGregorian,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";
import { t } from "@/i18n";
import type { CalendarSystem } from "@/lib/calendar-engine";

const PUBLIC = path.resolve(__dirname, "../public");
const LOCALES = ["zh-CN", "zh-TW", "en", "ja", "ko", "vi"] as const;

const FIXED_DATE_ROWS = [
  { id: "dj-tianla", month: 1, day: 1 },
  { id: "dj-juqian", month: 1, day: 7 },
  { id: "dj-yuhuang", month: 1, day: 9 },
  { id: "dj-shangyuan", month: 1, day: 15 },
  { id: "dj-yanjiu", month: 1, day: 19 },
  { id: "dj-wenchang", month: 2, day: 3 },
  { id: "dj-daode", month: 2, day: 15 },
  { id: "dj-zhenwu", month: 3, day: 3 },
  { id: "dj-zhaogongming", month: 3, day: 15 },
  { id: "dj-dongyue", month: 3, day: 28 },
  { id: "dj-lvzu", month: 4, day: 14 },
  { id: "dj-bixia", month: 4, day: 18 },
  { id: "dj-dila", month: 5, day: 5 },
  { id: "dj-leizhai-start", month: 6, day: 1 },
  { id: "dj-tiankuang", month: 6, day: 6 },
  { id: "dj-leizu", month: 6, day: 24 },
  { id: "dj-guandi", month: 6, day: 24 },
  { id: "dj-daodela", month: 7, day: 7 },
  { id: "dj-qingsheng", month: 7, day: 7 },
  { id: "dj-zhongyuan", month: 7, day: 15 },
  { id: "dj-xiwangmu", month: 7, day: 18 },
  { id: "dj-jiuhuang-start", month: 9, day: 1 },
  { id: "dj-jiuhuang-end", month: 9, day: 9 },
  { id: "dj-minsuila", month: 10, day: 1 },
  { id: "dj-jiansheng", month: 10, day: 5 },
  { id: "dj-xiayuan", month: 10, day: 15 },
  { id: "dj-taiyi", month: 11, day: 11 },
  { id: "dj-wanghoula", month: 12, day: 8 },
  { id: "dj-wangchongyang", month: 12, day: 22 },
  { id: "dj-yuhuang-xuntian", month: 12, day: 25 },
] as const;

describe("Daoist festival & fasting-period pack", () => {
  it("contains exactly 34 festivals", () => {
    expect(DAOIST_FESTIVALS).toHaveLength(34);
  });

  it("every entry has non-empty 6-locale titles, intros, hanzi, and local webp + credit", () => {
    const textOnlyIds = new Set(["dj-juqian", "dj-qingsheng"]);
    for (const f of DAOIST_FESTIVALS) {
      expect(f.system).toBe("cn");
      expect(f.type).toBe("festival");
      expect(f.pack).toBe("daoist");
      expect(f.color).toBe(PACK_COLORS.daoist);
      expect(festivalAccentColor(f)).toBe("#0F8A6B");
      if (textOnlyIds.has(f.id)) {
        expect(f.image).toBe("");
        expect(f.imageCredit ?? "").toBe("");
        expect(existsSync(path.join(PUBLIC, "festivals", `${f.id}.webp`))).toBe(
          false,
        );
      } else {
        expect(f.image).toBe(`/festivals/${f.id}.webp`);
        expect(f.imageCredit?.length ?? 0).toBeGreaterThan(0);
        if (f.imageCredit?.includes("Wikimedia Commons")) {
          expect(f.imageCredit).toMatch(/Wikimedia Commons/);
        }
        const imgPath = path.join(PUBLIC, "festivals", `${f.id}.webp`);
        expect(existsSync(imgPath), f.id).toBe(true);
        expect(statSync(imgPath).size, f.id).toBeGreaterThan(3000);
      }
      for (const loc of LOCALES) {
        expect(f.titles[loc].trim().length, `${f.id} title ${loc}`).toBeGreaterThan(
          0,
        );
        expect(
          f.introductions[loc].trim().length,
          `${f.id} intro ${loc}`,
        ).toBeGreaterThan(40);
        expect(f.hanzi[loc].trim().length, `${f.id} hanzi ${loc}`).toBeGreaterThan(0);
      }
      expect(f.titles.en).not.toMatch(/\bLunar\b/);
      expect(f.introductions.en).not.toMatch(/\bLunar\b/);
      for (const loc of ["ja", "ko", "vi"] as const) {
        expect(f.titles[loc]).not.toBe(f.titles.en);
        expect(f.introductions[loc]).not.toBe(f.introductions.en);
      }
    }
  });

  it("uses distinct local webp images (except two intentional text-only entries)", () => {
    const textOnlyIds = new Set(["dj-juqian", "dj-qingsheng"]);
    const withImage = DAOIST_FESTIVALS.filter((f) => !textOnlyIds.has(f.id));
    expect(withImage).toHaveLength(32);
    expect(new Set(withImage.map((f) => f.image)).size).toBe(32);
    for (const id of textOnlyIds) {
      const f = DAOIST_FESTIVALS.find((x) => x.id === id)!;
      expect(f.image).toBe("");
      expect(f.imageCredit ?? "").toBe("");
    }
  });

  it("pins fixed traditional dates and solar-term / stem-branch rules", () => {
    for (const row of FIXED_DATE_ROWS) {
      const f = DAOIST_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
      expect(f!.solarTermIndex).toBeUndefined();
      expect(f!.flags?.dayStemBranch).toBeUndefined();
      expect(f!.flags?.seasonalStemBranches).toBeUndefined();
    }

    const lingbao = DAOIST_FESTIVALS.find((f) => f.id === "dj-lingbao");
    expect(lingbao?.solarTermIndex).toBe(6);
    expect(lingbao?.traditionalMonth).toBe(0);
    expect(lingbao?.traditionalDay).toBe(0);

    const yuanshi = DAOIST_FESTIVALS.find((f) => f.id === "dj-yuanshi");
    expect(yuanshi?.solarTermIndex).toBe(18);
    expect(yuanshi?.traditionalMonth).toBe(0);
    expect(yuanshi?.traditionalDay).toBe(0);

    const gengshen = DAOIST_FESTIVALS.find((f) => f.id === "dj-gengshen");
    expect(gengshen?.flags?.dayStemBranch).toBe("庚申");
    expect(gengshen?.traditionalMonth).toBe(0);

    const tianshe = DAOIST_FESTIVALS.find((f) => f.id === "dj-tianshe");
    expect(tianshe?.flags?.seasonalStemBranches).toEqual([
      { startTerm: 21, endTerm: 3, stemBranch: "戊寅" },
      { startTerm: 3, endTerm: 9, stemBranch: "甲午" },
      { startTerm: 9, endTerm: 15, stemBranch: "戊申" },
      { startTerm: 15, endTerm: 21, stemBranch: "甲子" },
    ]);
    expect(tianshe?.traditionalMonth).toBe(0);
  });

  it("hides Daoist festivals when packDaoist is off (default)", () => {
    const g = toGregorian(
      { year: 2026, month: 1, day: 9, isLeapMonth: false },
      "cn",
    );
    const off = itemsForGregorianDate(
      g.date,
      "cn",
      "zh-CN",
      { ...DEFAULT_SETTINGS, calendarSystem: "cn", packDaoist: false },
      [],
    );
    expect(off.some((i) => i.id.startsWith("dj-"))).toBe(false);
    expect(
      getActiveFestivals("cn", {
        packChaoshan: false,
        packMinnanTaiwan: false,
        packHakka: false,
        packGuangfu: false,
        packMindong: false,
        packWuyue: false,
        packBuddhist: false,
        packDaoist: false,
      }),
    ).toHaveLength(CHINESE_FESTIVALS.length);
  });

  it("shows Daoist festivals when packDaoist is on", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packDaoist: true,
    };
    expect(getActiveFestivals("cn", settings)).toHaveLength(
      CHINESE_FESTIVALS.length + 34,
    );

    const yuhuang = toGregorian(
      { year: 2026, month: 1, day: 9, isLeapMonth: false },
      "cn",
    );
    const items = itemsForGregorianDate(
      yuhuang.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(items.some((i) => i.id === "dj-yuhuang")).toBe(true);
    expect(items.find((i) => i.id === "dj-yuhuang")?.introduction?.length).toBeGreaterThan(
      40,
    );
    expect(items.find((i) => i.id === "dj-yuhuang")?.image).toBe(
      "/festivals/dj-yuhuang.webp",
    );
  });

  it("does not deduplicate overlapping dates with base Chinese festivals", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packDaoist: true,
      showSolarTerms: true,
    };

    // 正月初一: 春节 + 天腊
    const chunjie = toGregorian(
      { year: 2026, month: 1, day: 1, isLeapMonth: false },
      "cn",
    );
    const newYearItems = itemsForGregorianDate(
      chunjie.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(newYearItems.some((i) => i.id === "cn-chunjie")).toBe(true);
    expect(newYearItems.some((i) => i.id === "dj-tianla")).toBe(true);

    // 五月初五: 端午 + 地腊
    const duanwu = toGregorian(
      { year: 2026, month: 5, day: 5, isLeapMonth: false },
      "cn",
    );
    const duanwuItems = itemsForGregorianDate(
      duanwu.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(duanwuItems.some((i) => i.id === "cn-duanwu")).toBe(true);
    expect(duanwuItems.some((i) => i.id === "dj-dila")).toBe(true);

    // 七月初七: 七夕 + 道德腊 + 庆生中会
    const qixi = toGregorian(
      { year: 2026, month: 7, day: 7, isLeapMonth: false },
      "cn",
    );
    const qixiItems = itemsForGregorianDate(qixi.date, "cn", "zh-CN", settings, []);
    expect(qixiItems.some((i) => i.id === "cn-qixi")).toBe(true);
    expect(qixiItems.some((i) => i.id === "dj-daodela")).toBe(true);
    expect(qixiItems.some((i) => i.id === "dj-qingsheng")).toBe(true);

    // 六月廿四: 雷祖 + 关圣
    const jun24 = toGregorian(
      { year: 2026, month: 6, day: 24, isLeapMonth: false },
      "cn",
    );
    const jun24Items = itemsForGregorianDate(
      jun24.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(jun24Items.some((i) => i.id === "dj-leizu")).toBe(true);
    expect(jun24Items.some((i) => i.id === "dj-guandi")).toBe(true);

    // 七月十五: 中元 (base) + 中元地官
    const zhongyuan = toGregorian(
      { year: 2026, month: 7, day: 15, isLeapMonth: false },
      "cn",
    );
    const zyItems = itemsForGregorianDate(
      zhongyuan.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(zyItems.some((i) => i.id === "cn-zhongyuan")).toBe(true);
    expect(zyItems.some((i) => i.id === "dj-zhongyuan")).toBe(true);

    // 九月初九: 重阳 + 九皇圆满
    const chongyang = toGregorian(
      { year: 2026, month: 9, day: 9, isLeapMonth: false },
      "cn",
    );
    const cyItems = itemsForGregorianDate(
      chongyang.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(cyItems.some((i) => i.id === "cn-chongyang")).toBe(true);
    expect(cyItems.some((i) => i.id === "dj-jiuhuang-end")).toBe(true);
  });

  it("shows 灵宝 / 元始 on Summer and Winter Solstice alongside solar terms", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packDaoist: true,
      showSolarTerms: true,
    };
    const terms = getSolarTerms(2026, "cn");
    const xiazhi = terms.find((t) => t.index === 6)!;
    const dongzhi = terms.find((t) => t.index === 18)!;

    const summer = itemsForGregorianDate(
      xiazhi.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(summer.some((i) => i.id === "st-xiazhi" || i.id.startsWith("st-"))).toBe(
      true,
    );
    expect(summer.some((i) => i.id === "dj-lingbao")).toBe(true);

    const winter = itemsForGregorianDate(
      dongzhi.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(winter.some((i) => i.id === "dj-yuanshi")).toBe(true);
  });

  it("matches 守庚申 on every 庚申 day (~6 per year)", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packDaoist: true,
    };
    const hits: string[] = [];
    let ymd = "2026-01-01";
    for (let i = 0; i < 365; i++) {
      if (getDayStemBranchHanzi(ymd) === "庚申") {
        const items = itemsForGregorianDate(ymd, "cn", "zh-CN", settings, []);
        expect(items.some((it) => it.id === "dj-gengshen"), ymd).toBe(true);
        hits.push(ymd);
      }
      ymd = addGregorianDays(ymd, 1);
    }
    expect(hits.length).toBeGreaterThanOrEqual(5);
    expect(hits.length).toBeLessThanOrEqual(7);
  });

  it("matches 天赦日 across all four seasons in 2026", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packDaoist: true,
    };
    const terms = [
      ...getSolarTerms(2025, "cn"),
      ...getSolarTerms(2026, "cn"),
      ...getSolarTerms(2027, "cn"),
    ].sort((a, b) => a.date.localeCompare(b.date));

    const seasons = [
      { start: 21, end: 3, sb: "戊寅", name: "spring" },
      { start: 3, end: 9, sb: "甲午", name: "summer" },
      { start: 9, end: 15, sb: "戊申", name: "autumn" },
      { start: 15, end: 21, sb: "甲子", name: "winter" },
    ] as const;

    const seasonHits: Record<string, string[]> = {
      spring: [],
      summer: [],
      autumn: [],
      winter: [],
    };

    for (const season of seasons) {
      const starts = terms.filter(
        (t) =>
          t.index === season.start &&
          t.date >= "2026-01-01" &&
          t.date < "2027-01-01",
      );
      // Winter window may start in late 2025 and continue into 2026;
      // also include the 2026→2027 winter start.
      const extraStarts =
        season.name === "winter"
          ? terms.filter(
              (t) =>
                t.index === season.start &&
                ((t.date >= "2025-11-01" && t.date < "2026-01-01") ||
                  (t.date >= "2026-11-01" && t.date < "2027-01-01")),
            )
          : starts;
      const useStarts = season.name === "winter" ? extraStarts : starts;

      for (const start of useStarts) {
        const end = terms.find(
          (t) => t.index === season.end && t.date > start.date,
        );
        if (!end) continue;
        let d = start.date;
        while (d < end.date) {
          if (getDayStemBranchHanzi(d) === season.sb && d.startsWith("2026")) {
            const items = itemsForGregorianDate(d, "cn", "zh-CN", settings, []);
            expect(items.some((it) => it.id === "dj-tianshe"), d).toBe(true);
            seasonHits[season.name]!.push(d);
          }
          d = addGregorianDays(d, 1);
        }
      }
    }

    expect(seasonHits.spring!.length).toBeGreaterThanOrEqual(1);
    expect(seasonHits.summer!.length).toBeGreaterThanOrEqual(1);
    expect(seasonHits.autumn!.length).toBeGreaterThanOrEqual(1);
    expect(seasonHits.winter!.length).toBeGreaterThanOrEqual(1);

    const total = Object.values(seasonHits).flat().length;
    expect(total).toBeGreaterThanOrEqual(5);
    expect(total).toBeLessThanOrEqual(8);
  });

  it("coexists with Chaoshan / Minnan packs without dedupe", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packDaoist: true,
      packChaoshan: true,
      packMinnanTaiwan: true,
      packWuyue: false,
    };
    expect(getActiveFestivals("cn", settings).length).toBe(
      CHINESE_FESTIVALS.length +
        CHAOSHAN_FESTIVALS.length +
        MINNAN_TAIWAN_FESTIVALS.length +
        34,
    );

    const shangyuan = toGregorian(
      { year: 2026, month: 1, day: 15, isLeapMonth: false },
      "cn",
    );
    const items = itemsForGregorianDate(
      shangyuan.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(items.some((i) => i.id === "cn-yuanxiao")).toBe(true);
    expect(items.some((i) => i.id === "dj-shangyuan")).toBe(true);
  });

  it("localizes Daoist titles for all 6 locales", () => {
    const sample = DAOIST_FESTIVALS.find((f) => f.id === "dj-daode")!;
    for (const loc of LOCALES) {
      const locd = localizeFestival(sample, loc);
      expect(locd.title.length).toBeGreaterThan(0);
      expect(locd.introduction.length).toBeGreaterThan(40);
    }
  });

  it("resolves an independent 道教 Calendar label/color for every base calendar system", () => {
    const sample = DAOIST_FESTIVALS.find((f) => f.id === "dj-yuhuang")!;
    const systems: CalendarSystem[] = ["cn", "vi", "kr", "jp"];
    const expectedLabels = {
      "zh-CN": "道教",
      "zh-TW": "道教",
      en: "Taoist",
      ja: "道教",
      ko: "도교",
      vi: "Đạo giáo",
    } as const;

    for (const system of systems) {
      expect(festivalCategoryMessageKey(sample, system)).toBe("category.daoist");
      expect(festivalCategoryMessageKey(sample, system)).not.toBe(
        `category.${system}`,
      );
      expect(festivalAccentColor(sample)).toBe(PACK_COLORS.daoist);

      const active = getActiveFestivals(system, {
        packChaoshan: false,
        packMinnanTaiwan: false,
        packHakka: false,
        packGuangfu: false,
        packMindong: false,
        packWuyue: false,
        packBuddhist: false,
        packDaoist: true,
      });
      expect(active.some((f) => f.id === "dj-yuhuang")).toBe(true);
      const fromActive = active.find((f) => f.id === "dj-yuhuang")!;
      expect(festivalCategoryMessageKey(fromActive, system)).toBe(
        "category.daoist",
      );
      expect(festivalAccentColor(fromActive)).toBe(PACK_COLORS.daoist);
    }

    // Day-item color/pack identity when shown under the Chinese system date.
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packDaoist: true,
    };
    const yuhuang = toGregorian(
      { year: 2026, month: 1, day: 9, isLeapMonth: false },
      "cn",
    );
    const items = itemsForGregorianDate(
      yuhuang.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    const hit = items.find((i) => i.id === "dj-yuhuang");
    expect(hit).toBeTruthy();
    expect(hit!.color).toBe(PACK_COLORS.daoist);
    expect(hit!.pack).toBe("daoist");

    for (const loc of LOCALES) {
      expect(t(loc, "category.daoist")).toBe(expectedLabels[loc]);
      expect(t(loc, "category.daoist")).not.toMatch(
        /中华传统|中華傳統|Chinese traditional|한국 전통|Truyền thống Việt|日本旧暦|日本舊曆/,
      );
      expect(
        formatEventFormLabel(
          "category.daoist",
          t(loc, "category.daoist"),
          loc,
          false,
        ),
      ).toBe(expectedLabels[loc]);
    }

    expect(
      formatEventFormLabel(
        "category.daoist",
        t("ko", "category.daoist"),
        "ko",
        true,
      ),
    ).toBe("도교 · 道教");
    expect(
      formatEventFormLabel(
        "category.daoist",
        t("vi", "category.daoist"),
        "vi",
        true,
      ),
    ).toBe("Đạo giáo · 道教");
  });
});
