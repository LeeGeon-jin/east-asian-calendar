import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CHAOSHAN_FESTIVALS,
  CHINESE_FESTIVALS,
  GUANGFU_FESTIVALS,
  HAKKA_FESTIVALS,
  MINDONG_FESTIVALS,
  MINNAN_TAIWAN_FESTIVALS,
  PACK_COLORS,
  ZHENAN_FESTIVALS,
  festivalCategoryMessageKey,
  getActiveFestivals,
  localizeFestival,
} from "@/data/festivals";
import { getSolarTerms, toGregorian, toTraditional } from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";
import {
  gregorianYmdForFestivalEntry,
  searchDetailOpenForFestival,
} from "@/lib/festival-date";
import { LOCALES, t } from "@/i18n";

const PUBLIC = path.resolve(__dirname, "../public");
const LOCALES6 = ["zh-CN", "zh-TW", "en", "ja", "ko", "vi"] as const;

const FIXED_DATE_ROWS = [
  { id: "zn-zhouao-tiaodeng", month: 1, day: 13 },
  { id: "zn-chenshisi", month: 1, day: 14 },
  { id: "zn-taizhou-zaogeng", month: 1, day: 14 },
  { id: "zn-shitang-taige", month: 1, day: 14 },
  { id: "zn-taishun-baijiayan", month: 1, day: 15 },
  { id: "zn-panan-chunshe", month: 1, day: 15 },
  { id: "zn-bawu-longdeng", month: 1, day: 15 },
  { id: "zn-aojiang-dalong", month: 1, day: 15 },
  { id: "zn-qingtian-yudeng", month: 1, day: 15 },
  { id: "zn-chuzhou-banlong", month: 1, day: 15 },
  { id: "zn-lanjiefu", month: 2, day: 1 },
  { id: "zn-jiecaifan", month: 2, day: 2 },
  { id: "zn-ningxi-denghui", month: 2, day: 2 },
  { id: "zn-zeguo-sanyuesan", month: 3, day: 3 },
  { id: "zn-lanxi-zhuge", month: 4, day: 14 },
  { id: "zn-wenzhou-longchuan", month: 5, day: 5 },
  { id: "zn-tiantai-nanjie", month: 5, day: 13 },
  { id: "zn-lanyangfu", month: 5, day: 18 },
  { id: "zn-qingyuan-gushen", month: 6, day: 16 },
  { id: "zn-shitang-xiaorenjie", month: 7, day: 7 },
  { id: "zn-tanghe-xinsu", month: 7, day: 15 },
  { id: "zn-fangyan-hugong", month: 8, day: 13 },
  { id: "zn-taizhou-zhongqiu", month: 8, day: 16 },
  { id: "zn-huangdaxian", month: 8, day: 23 },
  { id: "zn-xiandu-qiuji", month: 9, day: 9 },
  { id: "zn-fotang-shiyueshi", month: 10, day: 10 },
  { id: "zn-panan-qiushe", month: 10, day: 15 },
] as const;

const ENABLED = {
  ...DEFAULT_SETTINGS,
  calendarSystem: "cn" as const,
  packZhenan: true,
  showSolarTerms: true,
};

describe("Zhenan (浙南山海) regional folk pack", () => {
  it("contains exactly 34 festivals with independent pack identity", () => {
    expect(ZHENAN_FESTIVALS).toHaveLength(34);
    expect(PACK_COLORS.zhenan).toBe("#2B4C7E");
    const reserved = new Set([
      PACK_COLORS.chaoshan,
      PACK_COLORS["minnan-taiwan"],
      PACK_COLORS.hakka,
      PACK_COLORS.guangfu,
      PACK_COLORS.mindong,
      PACK_COLORS.buddhist,
      PACK_COLORS.daoist,
      "#FF375F",
      "#30D158",
      "#FF9F0A",
    ]);
    expect(reserved.has(PACK_COLORS.zhenan)).toBe(false);
    for (const f of ZHENAN_FESTIVALS) {
      expect(f.pack).toBe("zhenan");
      expect(f.color).toBe(PACK_COLORS.zhenan);
      expect(f.system).toBe("cn");
      expect(f.type).toBe("festival");
      expect(festivalCategoryMessageKey(f, "cn")).toBe("category.zhenan");
      expect(festivalCategoryMessageKey(f, "jp")).not.toBe("category.jp");
    }
  });

  it("every entry has non-empty 6-locale titles, intros, hanzi, unique webp + credit", () => {
    const images = new Set<string>();
    for (const f of ZHENAN_FESTIVALS) {
      expect(f.image).toBe(`/festivals/${f.id}.webp`);
      expect(f.imageCredit?.length ?? 0).toBeGreaterThan(0);
      expect(f.imageCredit, f.id).toMatch(
        /^.+ · (?:CC BY(?:-SA)? \d\.\d|CC0|Public domain) · Wikimedia Commons$/,
      );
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
      for (const loc of LOCALES6) {
        expect(f.titles[loc].trim().length, `${f.id} title ${loc}`).toBeGreaterThan(
          0,
        );
        expect(
          f.introductions[loc].trim().length,
          `${f.id} intro ${loc}`,
        ).toBeGreaterThan(40);
        expect(f.hanzi[loc].trim().length, `${f.id} hanzi ${loc}`).toBeGreaterThan(
          0,
        );
      }
      expect(f.titles.en).not.toMatch(/\bLunar\b/);
      expect(f.introductions.en).not.toMatch(/\bLunar\b/);
      expect(f.titles.en).not.toMatch(/Lunar Calendar/i);
      for (const loc of ["ja", "ko", "vi"] as const) {
        expect(f.titles[loc]).not.toBe(f.titles.en);
        expect(f.introductions[loc]).not.toBe(f.introductions.en);
      }
    }
    expect(images.size).toBe(34);
    const onDisk = readdirSync(path.join(PUBLIC, "festivals")).filter((n) =>
      n.startsWith("zn-"),
    );
    expect(onDisk.sort()).toEqual(
      ZHENAN_FESTIVALS.map((f) => `${f.id}.webp`).sort(),
    );
  });

  it("pins fixed traditional dates and solar-term / eve anchors", () => {
    for (const row of FIXED_DATE_ROWS) {
      const f = ZHENAN_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
      expect(f!.solarTermIndex).toBeUndefined();
      expect(f!.flags?.lastDayOfMonth12).toBeUndefined();
    }

    const banchun = ZHENAN_FESTIVALS.find((f) => f.id === "zn-suichang-banchun");
    expect(banchun?.solarTermIndex).toBe(21);
    expect(banchun?.traditionalMonth).toBe(0);

    const chunji = ZHENAN_FESTIVALS.find((f) => f.id === "zn-xiandu-chunji");
    expect(chunji?.solarTermIndex).toBe(1);

    const kaili = ZHENAN_FESTIVALS.find((f) => f.id === "zn-meiyuan-kaili");
    expect(kaili?.solarTermIndex).toBe(5);

    const dashu = ZHENAN_FESTIVALS.find((f) => f.id === "zn-dashuchuan");
    expect(dashu?.solarTermIndex).toBe(8);

    const jidong = ZHENAN_FESTIVALS.find((f) => f.id === "zn-sanmen-jidong");
    expect(jidong?.solarTermIndex).toBe(18);

    const dongzhi = ZHENAN_FESTIVALS.find((f) => f.id === "zn-wenzhou-dongzhi");
    expect(dongzhi?.solarTermIndex).toBe(18);

    const fensui = ZHENAN_FESTIVALS.find((f) => f.id === "zn-wenzhou-fensuijiu");
    expect(fensui?.flags?.lastDayOfMonth12).toBe(true);
    expect(fensui?.traditionalMonth).toBe(12);
  });

  it("hides Zhenan festivals when packZhenan is off (default)", () => {
    expect(DEFAULT_SETTINGS.packZhenan).toBe(false);
    const g = toGregorian(
      { year: 2026, month: 2, day: 2, isLeapMonth: false },
      "cn",
    );
    const off = itemsForGregorianDate(
      g.date,
      "cn",
      "zh-CN",
      { ...DEFAULT_SETTINGS, calendarSystem: "cn", packZhenan: false },
      [],
    );
    expect(off.some((i) => i.id.startsWith("zn-"))).toBe(false);
    expect(
      getActiveFestivals("cn", {
        packChaoshan: false,
        packMinnanTaiwan: false,
        packHakka: false,
        packGuangfu: false,
        packMindong: false,
        packZhenan: false,
        packJiangnan: false,
        packBuddhist: false,
        packDaoist: false,
      }),
    ).toHaveLength(CHINESE_FESTIVALS.length);
  });

  it("shows Zhenan festivals when packZhenan is on", () => {
    expect(getActiveFestivals("cn", ENABLED)).toHaveLength(
      CHINESE_FESTIVALS.length + 34,
    );
    const jiecaifan = toGregorian(
      { year: 2026, month: 2, day: 2, isLeapMonth: false },
      "cn",
    );
    const items = itemsForGregorianDate(
      jiecaifan.date,
      "cn",
      "zh-CN",
      ENABLED,
      [],
    );
    const hit = items.find((i) => i.id === "zn-jiecaifan");
    expect(hit).toBeTruthy();
    expect(hit!.introduction?.length).toBeGreaterThan(40);
    expect(hit!.image).toBe("/festivals/zn-jiecaifan.webp");
    expect(hit!.color).toBe("#2B4C7E");
    expect(hit!.pack).toBe("zhenan");
  });

  it("does not deduplicate against base Chinese, solar terms, or other packs", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packChaoshan: true,
      packMinnanTaiwan: true,
      packHakka: true,
      packGuangfu: true,
      packMindong: true,
      packZhenan: true,
      showSolarTerms: true,
    };

    // 正月十五: base 元宵 + Zhenan lanterns coexist
    const d115 = toGregorian(
      { year: 2026, month: 1, day: 15, isLeapMonth: false },
      "cn",
    );
    const d115Items = itemsForGregorianDate(
      d115.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(d115Items.some((i) => i.id === "cn-yuanxiao")).toBe(true);
    expect(d115Items.some((i) => i.id === "zn-qingtian-yudeng")).toBe(true);
    expect(d115Items.some((i) => i.id === "zn-bawu-longdeng")).toBe(true);

    // 七月初七: base 七夕 + Zhenan 石塘小人节
    const d77 = toGregorian(
      { year: 2026, month: 7, day: 7, isLeapMonth: false },
      "cn",
    );
    const d77Items = itemsForGregorianDate(d77.date, "cn", "zh-CN", settings, []);
    expect(d77Items.some((i) => i.id === "cn-qixi")).toBe(true);
    expect(d77Items.some((i) => i.id === "zn-shitang-xiaorenjie")).toBe(true);

    // 九月初九: base 重阳 + Zhenan 仙都秋祭
    const d99 = toGregorian(
      { year: 2026, month: 9, day: 9, isLeapMonth: false },
      "cn",
    );
    const d99Items = itemsForGregorianDate(d99.date, "cn", "zh-CN", settings, []);
    expect(d99Items.some((i) => i.id === "cn-chongyang")).toBe(true);
    expect(d99Items.some((i) => i.id === "zn-xiandu-qiuji")).toBe(true);

    expect(getActiveFestivals("cn", settings)).toHaveLength(
      CHINESE_FESTIVALS.length +
        CHAOSHAN_FESTIVALS.length +
        MINNAN_TAIWAN_FESTIVALS.length +
        HAKKA_FESTIVALS.length +
        GUANGFU_FESTIVALS.length +
        MINDONG_FESTIVALS.length +
        ZHENAN_FESTIVALS.length,
    );
  });

  it("aligns solar-term festivals with engine tables and survives showSolarTerms:false", () => {
    const terms = getSolarTerms(2026, "cn");
    const lichun = terms.find((t) => t.index === 21)!;
    const qingming = terms.find((t) => t.index === 1)!;
    const mangzhong = terms.find((t) => t.index === 5)!;
    const dashu = terms.find((t) => t.index === 8)!;
    const dongzhi = terms.find((t) => t.index === 18)!;

    const checks: Array<{ ymd: string; id: string; stId: string }> = [
      { ymd: lichun.date, id: "zn-suichang-banchun", stId: "st-lichun" },
      { ymd: qingming.date, id: "zn-xiandu-chunji", stId: "st-qingming" },
      { ymd: mangzhong.date, id: "zn-meiyuan-kaili", stId: "st-mangzhong" },
      { ymd: dashu.date, id: "zn-dashuchuan", stId: "st-dashu" },
      { ymd: dongzhi.date, id: "zn-sanmen-jidong", stId: "st-dongzhi" },
      { ymd: dongzhi.date, id: "zn-wenzhou-dongzhi", stId: "st-dongzhi" },
    ];

    for (const row of checks) {
      const items = itemsForGregorianDate(
        row.ymd,
        "cn",
        "zh-CN",
        ENABLED,
        [],
      );
      expect(items.some((i) => i.id === row.id), row.id).toBe(true);
      expect(items.some((i) => i.id === row.stId), row.stId).toBe(true);
      const off = {
        ...ENABLED,
        showSolarTerms: false,
      };
      expect(
        itemsForGregorianDate(row.ymd, "cn", "zh-CN", off, []).some(
          (i) => i.id === row.id,
        ),
        `${row.id} without solar-term rows`,
      ).toBe(true);
    }
  });

  it("matches 分岁酒 on Chinese New Year's Eve with base 除夕", () => {
    for (const year of [2024, 2025, 2026, 2027, 2028]) {
      const eve = ZHENAN_FESTIVALS.find((f) => f.id === "zn-wenzhou-fensuijiu")!;
      const anchor = toGregorian(
        { year, month: 12, day: 1, isLeapMonth: false },
        "cn",
      ).date;
      const ymd = gregorianYmdForFestivalEntry(eve, anchor, "cn");
      expect(ymd, String(year)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const trad = toTraditional(ymd!, "cn");
      expect(trad.month).toBe(12);
      expect(trad.isLeapMonth).toBe(false);
      const items = itemsForGregorianDate(ymd!, "cn", "zh-CN", ENABLED, []);
      expect(items.some((i) => i.id === "zn-wenzhou-fensuijiu"), `${year}`).toBe(
        true,
      );
      expect(items.some((i) => i.id === "cn-chuxi"), `${year} chuxi`).toBe(true);
    }
  });

  it("Search detail date resolution covers all 34 Zhenan festivals", () => {
    const TODAY = "2026-12-27";
    for (const f of ZHENAN_FESTIVALS) {
      const ymd = gregorianYmdForFestivalEntry(f, TODAY, "cn");
      expect(ymd, f.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(ymd, f.id).not.toBe(TODAY);

      const open = searchDetailOpenForFestival(f, TODAY, "cn");
      expect(open?.ymd, f.id).toBe(ymd);
      expect(open?.id, f.id).toBe(f.id);

      const items = itemsForGregorianDate(ymd!, "cn", "zh-CN", ENABLED, []);
      expect(items.map((i) => i.id), f.id).toContain(f.id);
    }

    const lichun = getSolarTerms(2026, "cn").find((t) => t.index === 21)!;
    const dongzhi = getSolarTerms(2026, "cn").find((t) => t.index === 18)!;
    const banchun = ZHENAN_FESTIVALS.find((f) => f.id === "zn-suichang-banchun")!;
    const jidong = ZHENAN_FESTIVALS.find((f) => f.id === "zn-sanmen-jidong")!;
    expect(gregorianYmdForFestivalEntry(banchun, TODAY, "cn")).toBe(lichun.date);
    expect(gregorianYmdForFestivalEntry(jidong, TODAY, "cn")).toBe(dongzhi.date);
  });

  it("pack labels match Settings names in all locales", () => {
    for (const locale of LOCALES) {
      expect(t(locale, "category.zhenan")).toBe(
        t(locale, "settings.packs.zhenan"),
      );
    }
    expect(t("zh-CN", "settings.packs.zhenan")).toBe("浙南山海");
    expect(t("zh-TW", "settings.packs.zhenan")).toBe("浙南山海");
    expect(t("en", "settings.packs.zhenan")).toBe("Southern Zhejiang");
    expect(t("ja", "settings.packs.zhenan")).toBe("浙南山海");
    expect(t("ko", "settings.packs.zhenan")).toBe("절남 산해");
    expect(t("vi", "settings.packs.zhenan")).toBe("Chiết Nam Sơn Hải");
  });

  it("localizes sample titles for detail/search chrome", () => {
    const sample = localizeFestival(
      ZHENAN_FESTIVALS.find((f) => f.id === "zn-qingtian-yudeng")!,
      "zh-CN",
    );
    expect(sample.title.length).toBeGreaterThan(0);
    expect(sample.image).toBe("/festivals/zn-qingtian-yudeng.webp");
    expect(sample.introduction.length).toBeGreaterThan(40);
    expect(sample.color).toBe("#2B4C7E");

    const vi = localizeFestival(
      ZHENAN_FESTIVALS.find((f) => f.id === "zn-wenzhou-longchuan")!,
      "vi",
    );
    expect(vi.title.length).toBeGreaterThan(0);
    expect(vi.hanzi.length).toBeGreaterThan(0);
  });
});
