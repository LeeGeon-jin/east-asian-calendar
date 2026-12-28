import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CHAOSHAN_FESTIVALS,
  CHINESE_FESTIVALS,
  HAKKA_FESTIVALS,
  GUANGFU_FESTIVALS,
  MINDONG_FESTIVALS,
  MINNAN_TAIWAN_FESTIVALS,
  PACK_COLORS,
  getActiveFestivals,
  localizeFestival,
} from "@/data/festivals";
import {
  getSolarTerms,
  toGregorian,
  toTraditional,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";
import {
  gregorianYmdForFestivalEntry,
  searchDetailOpenForFestival,
} from "@/lib/festival-date";

const PUBLIC = path.resolve(__dirname, "../public");
const LOCALES = ["zh-CN", "zh-TW", "en", "ja", "ko", "vi"] as const;

const FIXED_DATE_ROWS = [
  { id: "gf-kainian", month: 1, day: 2 },
  { id: "gf-chikou", month: 1, day: 3 },
  { id: "gf-xingtongji", month: 1, day: 16 },
  { id: "gf-kangong", month: 1, day: 18 },
  { id: "gf-guanyinkaiku", month: 1, day: 26 },
  { id: "gf-maishen", month: 2, day: 2 },
  { id: "gf-boluodan", month: 2, day: 13 },
  { id: "gf-beididan", month: 3, day: 3 },
  { id: "gf-hexiangu", month: 3, day: 7 },
  { id: "gf-qilong", month: 4, day: 8 },
  { id: "gf-tangong-zuilong", month: 4, day: 8 },
  { id: "gf-taipingqingjiao", month: 4, day: 8 },
  { id: "gf-jinhuadan", month: 4, day: 17 },
  { id: "gf-longmudan", month: 5, day: 8 },
  { id: "gf-houwangdan", month: 6, day: 6 },
  { id: "gf-baiqiniang", month: 7, day: 7 },
  { id: "gf-yulanjie", month: 7, day: 14 },
  { id: "gf-shuzhongqiu", month: 8, day: 15 },
  { id: "gf-huaguangdan", month: 9, day: 28 },
  { id: "gf-xianfuren", month: 11, day: 10 },
] as const;

describe("Guangfu regional folk pack", () => {
  it("contains exactly 23 festivals", () => {
    expect(GUANGFU_FESTIVALS).toHaveLength(23);
  });

  it("stamps independent pack identity and kapok crimson accent", () => {
    expect(PACK_COLORS.guangfu).toBe("#B8336A");
    expect(PACK_COLORS.guangfu).not.toBe(PACK_COLORS.chaoshan);
    expect(PACK_COLORS.guangfu).not.toBe(PACK_COLORS["minnan-taiwan"]);
    expect(PACK_COLORS.guangfu).not.toBe(PACK_COLORS.buddhist);
    expect(PACK_COLORS.guangfu).not.toBe(PACK_COLORS.daoist);
    for (const f of GUANGFU_FESTIVALS) {
      expect(f.pack).toBe("guangfu");
      expect(f.color).toBe("#B8336A");
      expect(f.system).toBe("cn");
      expect(f.type).toBe("festival");
    }
  });

  it("every entry has non-empty 6-locale titles, intros, hanzi, unique webp + credit", () => {
    const images = new Set<string>();
    for (const f of GUANGFU_FESTIVALS) {
      expect(f.image).toBe(`/festivals/${f.id}.webp`);
      expect(f.imageCredit?.length ?? 0).toBeGreaterThan(0);
      if (f.imageCredit?.includes("Wikimedia Commons")) {
        expect(f.imageCredit, f.id).toMatch(
          /^.+ · (?:CC BY(?:-SA)? \d\.\d|CC0|Public domain) · Wikimedia Commons$/,
        );
      }
      const file = path.join(PUBLIC, "festivals", `${f.id}.webp`);
      expect(existsSync(file), f.id).toBe(true);
      expect(statSync(file).size, f.id).toBeGreaterThan(1000);
      const content = readFileSync(file);
      expect(content.subarray(0, 4).toString()).toBe("RIFF");
      expect(content.subarray(8, 12).toString()).toBe("WEBP");
      for (const other of readdirSync(path.join(PUBLIC, "festivals"))) {
        if (!other.endsWith(".webp") || other === `${f.id}.webp`) continue;
        expect(
          content.equals(readFileSync(path.join(PUBLIC, "festivals", other))),
          `${f.id} duplicates ${other}`,
        ).toBe(false);
      }
      expect(images.has(f.image), `duplicate image ${f.image}`).toBe(false);
      images.add(f.image);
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
    expect(images.size).toBe(23);
    // No stray gf-*.webp outside the pack.
    const onDisk = readdirSync(path.join(PUBLIC, "festivals")).filter((n) =>
      n.startsWith("gf-"),
    );
    expect(onDisk.sort()).toEqual(
      GUANGFU_FESTIVALS.map((f) => `${f.id}.webp`).sort(),
    );
  });

  it("pins fixed traditional dates and solar-term / eve anchors", () => {
    for (const row of FIXED_DATE_ROWS) {
      const f = GUANGFU_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
      expect(f!.solarTermIndex).toBeUndefined();
      expect(f!.flags?.lastDayOfMonth12).toBeUndefined();
    }

    const daxiaoren = GUANGFU_FESTIVALS.find((f) => f.id === "gf-daxiaoren");
    expect(daxiaoren?.solarTermIndex).toBe(23);
    expect(daxiaoren?.traditionalMonth).toBe(0);
    expect(daxiaoren?.traditionalDay).toBe(0);

    const qiuse = GUANGFU_FESTIVALS.find((f) => f.id === "gf-foshanqiuse");
    expect(qiuse?.solarTermIndex).toBe(14);
    expect(qiuse?.traditionalMonth).toBe(0);
    expect(qiuse?.traditionalDay).toBe(0);

    const huajie = GUANGFU_FESTIVALS.find((f) => f.id === "gf-xinghuajie");
    expect(huajie?.flags?.lastDayOfMonth12).toBe(true);
    expect(huajie?.traditionalMonth).toBe(12);
  });

  it("hides Guangfu festivals when packGuangfu is off (default)", () => {
    expect(DEFAULT_SETTINGS.packGuangfu).toBe(false);
    const g = toGregorian(
      { year: 2026, month: 1, day: 16, isLeapMonth: false },
      "cn",
    );
    const off = itemsForGregorianDate(
      g.date,
      "cn",
      "zh-CN",
      { ...DEFAULT_SETTINGS, calendarSystem: "cn", packGuangfu: false },
      [],
    );
    expect(off.some((i) => i.id.startsWith("gf-"))).toBe(false);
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

  it("shows Guangfu festivals when packGuangfu is on", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packGuangfu: true,
    };
    expect(getActiveFestivals("cn", settings)).toHaveLength(
      CHINESE_FESTIVALS.length + 23,
    );

    const tongji = toGregorian(
      { year: 2026, month: 1, day: 16, isLeapMonth: false },
      "cn",
    );
    const items = itemsForGregorianDate(
      tongji.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    const hit = items.find((i) => i.id === "gf-xingtongji");
    expect(hit).toBeTruthy();
    expect(hit!.introduction?.length).toBeGreaterThan(40);
    expect(hit!.image).toBe("/festivals/gf-xingtongji.webp");
    expect(hit!.color).toBe("#B8336A");
  });

  it("does not deduplicate against base Chinese or other expansion packs", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packChaoshan: true,
      packMinnanTaiwan: true,
      packHakka: true,
      packGuangfu: true,
      packMindong: true,
      showSolarTerms: true,
    };

    // 七月初七: base 七夕 + Chaoshan 出花园 + Minnan 七娘妈 + Guangfu 摆七娘
    const d77 = toGregorian(
      { year: 2026, month: 7, day: 7, isLeapMonth: false },
      "cn",
    );
    const d77Items = itemsForGregorianDate(d77.date, "cn", "zh-CN", settings, []);
    expect(d77Items.some((i) => i.id === "cn-qixi")).toBe(true);
    expect(d77Items.some((i) => i.id === "cs-chuhuayuan")).toBe(true);
    expect(d77Items.some((i) => i.id === "mt-qiniang")).toBe(true);
    expect(d77Items.some((i) => i.id === "gf-baiqiniang")).toBe(true);

    // 八月十五: base 中秋 + Chaoshan 拜月娘 + Minnan 博饼 + Guangfu 竖中秋
    const d815 = toGregorian(
      { year: 2026, month: 8, day: 15, isLeapMonth: false },
      "cn",
    );
    const d815Items = itemsForGregorianDate(
      d815.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(d815Items.some((i) => i.id === "cn-zhongqiu")).toBe(true);
    expect(d815Items.some((i) => i.id === "cs-baiyueniang")).toBe(true);
    expect(d815Items.some((i) => i.id === "mt-bobing")).toBe(true);
    expect(d815Items.some((i) => i.id === "gf-shuzhongqiu")).toBe(true);

    // 四月初八: three Guangfu entries share the date without collapsing
    const d48 = toGregorian(
      { year: 2026, month: 4, day: 8, isLeapMonth: false },
      "cn",
    );
    const d48Items = itemsForGregorianDate(d48.date, "cn", "zh-CN", settings, []);
    expect(d48Items.some((i) => i.id === "gf-qilong")).toBe(true);
    expect(d48Items.some((i) => i.id === "gf-tangong-zuilong")).toBe(true);
    expect(d48Items.some((i) => i.id === "gf-taipingqingjiao")).toBe(true);

    expect(getActiveFestivals("cn", settings)).toHaveLength(
      CHINESE_FESTIVALS.length +
        CHAOSHAN_FESTIVALS.length +
        MINNAN_TAIWAN_FESTIVALS.length +
        HAKKA_FESTIVALS.length +
        GUANGFU_FESTIVALS.length +
        MINDONG_FESTIVALS.length,
    );
  });

  it("aligns 打小人 with 惊蛰 and 佛山秋色 with 霜降", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packGuangfu: true,
      showSolarTerms: true,
    };
    const terms = getSolarTerms(2026, "cn");
    const jingzhe = terms.find((t) => t.index === 23)!;
    const shuangjiang = terms.find((t) => t.index === 14)!;

    const jzItems = itemsForGregorianDate(
      jingzhe.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(jzItems.some((i) => i.id === "gf-daxiaoren")).toBe(true);
    expect(jzItems.some((i) => i.id === "st-jingzhe")).toBe(true);

    const sjItems = itemsForGregorianDate(
      shuangjiang.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(sjItems.some((i) => i.id === "gf-foshanqiuse")).toBe(true);
    expect(sjItems.some((i) => i.id === "st-shuangjiang")).toBe(true);

    // Still appear when solar-term rows are hidden.
    const offTerms = {
      ...settings,
      showSolarTerms: false,
    };
    expect(
      itemsForGregorianDate(jingzhe.date, "cn", "zh-CN", offTerms, []).some(
        (i) => i.id === "gf-daxiaoren",
      ),
    ).toBe(true);
    expect(
      itemsForGregorianDate(shuangjiang.date, "cn", "zh-CN", offTerms, []).some(
        (i) => i.id === "gf-foshanqiuse",
      ),
    ).toBe(true);
  });

  it("matches 行花街 on Chinese New Year's Eve (last day of month 12)", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packGuangfu: true,
    };
    for (const year of [2024, 2025, 2026, 2027, 2028]) {
      const eve = GUANGFU_FESTIVALS.find((f) => f.id === "gf-xinghuajie")!;
      // Resolve via the same path Search uses, then confirm day items.
      const anchor = toGregorian(
        { year, month: 12, day: 1, isLeapMonth: false },
        "cn",
      ).date;
      const ymd = gregorianYmdForFestivalEntry(eve, anchor, "cn");
      expect(ymd, String(year)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const trad = toTraditional(ymd!, "cn");
      expect(trad.month).toBe(12);
      expect(trad.isLeapMonth).toBe(false);
      expect(
        itemsForGregorianDate(ymd!, "cn", "zh-CN", settings, []).some(
          (i) => i.id === "gf-xinghuajie",
        ),
        `${year} ${ymd}`,
      ).toBe(true);
      // Same calendar night as base 除夕.
      expect(
        itemsForGregorianDate(ymd!, "cn", "zh-CN", settings, []).some(
          (i) => i.id === "cn-chuxi",
        ),
      ).toBe(true);
    }
  });

  it("Search detail date resolution covers all 23 Guangfu festivals", () => {
    const TODAY = "2026-12-27";
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packGuangfu: true,
      showSolarTerms: true,
    };
    for (const f of GUANGFU_FESTIVALS) {
      const ymd = gregorianYmdForFestivalEntry(f, TODAY, "cn");
      expect(ymd, f.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(ymd, f.id).not.toBe(TODAY);

      const open = searchDetailOpenForFestival(f, TODAY, "cn");
      expect(open?.ymd, f.id).toBe(ymd);
      expect(open?.id, f.id).toBe(f.id);

      const items = itemsForGregorianDate(ymd!, "cn", "zh-CN", settings, []);
      expect(items.map((i) => i.id), f.id).toContain(f.id);
    }

    // Spot-check solar-term anchors against engine tables.
    const jingzhe = getSolarTerms(2026, "cn").find((t) => t.index === 23)!;
    const shuangjiang = getSolarTerms(2026, "cn").find((t) => t.index === 14)!;
    const dx = GUANGFU_FESTIVALS.find((f) => f.id === "gf-daxiaoren")!;
    const qs = GUANGFU_FESTIVALS.find((f) => f.id === "gf-foshanqiuse")!;
    expect(gregorianYmdForFestivalEntry(dx, TODAY, "cn")).toBe(jingzhe.date);
    expect(gregorianYmdForFestivalEntry(qs, TODAY, "cn")).toBe(
      shuangjiang.date,
    );
  });

  it("localizes sample titles for detail/search chrome", () => {
    const tongji = localizeFestival(
      GUANGFU_FESTIVALS.find((f) => f.id === "gf-xingtongji")!,
      "zh-CN",
    );
    expect(tongji.title.length).toBeGreaterThan(0);
    expect(tongji.image).toBe("/festivals/gf-xingtongji.webp");
    expect(tongji.introduction.length).toBeGreaterThan(40);
    expect(tongji.color).toBe("#B8336A");

    const yu = localizeFestival(
      GUANGFU_FESTIVALS.find((f) => f.id === "gf-yulanjie")!,
      "vi",
    );
    expect(yu.title.length).toBeGreaterThan(0);
    expect(yu.hanzi.length).toBeGreaterThan(0);
  });
});
