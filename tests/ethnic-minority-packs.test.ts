import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  BEIFANG_FESTIVALS,
  CHINESE_FESTIVALS,
  ZHONGNAN_FESTIVALS,
  PACK_COLORS,
  XINAN_FESTIVALS,
  festivalCategoryMessageKey,
  getActiveFestivals,
  localizeFestival,
} from "@/data/festivals";
import {
  getMonthLength,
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
import { LOCALES, t } from "@/i18n";

const PUBLIC = path.resolve(__dirname, "../public");
const LOCALES6 = ["zh-CN", "zh-TW", "en", "ja", "ko", "vi"] as const;

const ALL_ETHNIC = [
  ...ZHONGNAN_FESTIVALS,
  ...XINAN_FESTIVALS,
  ...BEIFANG_FESTIVALS,
];

const ENABLED = {
  ...DEFAULT_SETTINGS,
  calendarSystem: "cn" as const,
  packZhongnan: true,
  packXinan: true,
  packBeifang: true,
  showSolarTerms: true,
};

const ZN2_FIXED = [
  { id: "zn2-zhuang-sanyuesan", month: 3, day: 3 },
  { id: "zn2-li-sanyuesan", month: 3, day: 3 },
  { id: "zn2-she-sanyuesan", month: 3, day: 3 },
  { id: "zn2-yao-zhuzhu", month: 5, day: 29 },
  { id: "zn2-tujia-liuyueliu", month: 6, day: 6 },
  { id: "zn2-jing-hajie", month: 6, day: 10 },
  { id: "zn2-yao-panwang", month: 10, day: 16 },
] as const;

const XN_FIXED = [
  { id: "xn-jingpo-munao", month: 1, day: 15 },
  { id: "xn-naxi-sanduo", month: 2, day: 8 },
  { id: "xn-gelao-jishan", month: 3, day: 3 },
  { id: "xn-buyi-sanyuesan", month: 3, day: 3 },
  { id: "xn-bai-sanyuejie", month: 3, day: 15 },
  { id: "xn-nu-xiannu", month: 3, day: 15 },
  { id: "xn-miao-zimei", month: 3, day: 15 },
  { id: "xn-miao-siyueba", month: 4, day: 8 },
  { id: "xn-bai-raosanling", month: 4, day: 23 },
  { id: "xn-buyi-liuyueliu", month: 6, day: 6 },
  { id: "xn-yi-huoba", month: 6, day: 24 },
  { id: "xn-bai-huoba", month: 6, day: 25 },
  { id: "xn-gelao-niuwang", month: 10, day: 1 },
  { id: "xn-qiang-qiangnian", month: 10, day: 1 },
  { id: "xn-dong-dongnian", month: 11, day: 1 },
  { id: "xn-pumi-wuxi", month: 12, day: 8 },
] as const;

const BF_FIXED = [
  { id: "bf-dawoer-mohei", month: 1, day: 16 },
  { id: "bf-xibo-xiqian", month: 4, day: 18 },
  { id: "bf-ewenke-mikolu", month: 5, day: 22 },
  { id: "bf-tu-nadun", month: 7, day: 12 },
  { id: "bf-man-banjin", month: 10, day: 13 },
] as const;

describe("Chinese ethnic-minority expansion packs", () => {
  it("has exact counts with independent pack identity and distinct accents", () => {
    expect(ZHONGNAN_FESTIVALS).toHaveLength(8);
    expect(XINAN_FESTIVALS).toHaveLength(17);
    expect(BEIFANG_FESTIVALS).toHaveLength(5);
    expect(ALL_ETHNIC).toHaveLength(30);

    expect(PACK_COLORS.zhongnan).toBe("#A0522D");
    expect(PACK_COLORS.xinan).toBe("#4B6A88");
    expect(PACK_COLORS.beifang).toBe("#8B3A3A");

    const reserved = new Set([
      PACK_COLORS.chaoshan,
      PACK_COLORS["minnan-taiwan"],
      PACK_COLORS.hakka,
      PACK_COLORS.guangfu,
      PACK_COLORS.mindong,
      PACK_COLORS.wuyue,
      PACK_COLORS.buddhist,
      PACK_COLORS.daoist,
      "#FF375F",
      "#30D158",
      "#FF9F0A",
      "#007AFF",
    ]);
    expect(reserved.has(PACK_COLORS.zhongnan)).toBe(false);
    expect(reserved.has(PACK_COLORS.xinan)).toBe(false);
    expect(reserved.has(PACK_COLORS.beifang)).toBe(false);
    expect(PACK_COLORS.zhongnan).not.toEqual(PACK_COLORS.xinan);
    expect(PACK_COLORS.zhongnan).not.toEqual(PACK_COLORS.beifang);
    expect(PACK_COLORS.xinan).not.toEqual(PACK_COLORS.beifang);

    for (const f of ZHONGNAN_FESTIVALS) {
      expect(f.pack).toBe("zhongnan");
      expect(f.color).toBe(PACK_COLORS.zhongnan);
      expect(festivalCategoryMessageKey(f, "cn")).toBe("category.zhongnan");
      expect(festivalCategoryMessageKey(f, "jp")).not.toBe("category.jp");
    }
    for (const f of XINAN_FESTIVALS) {
      expect(f.pack).toBe("xinan");
      expect(f.color).toBe(PACK_COLORS.xinan);
      expect(festivalCategoryMessageKey(f, "kr")).toBe("category.xinan");
    }
    for (const f of BEIFANG_FESTIVALS) {
      expect(f.pack).toBe("beifang");
      expect(f.color).toBe(PACK_COLORS.beifang);
      expect(festivalCategoryMessageKey(f, "vi")).toBe("category.beifang");
    }
  });

  it("category labels match Settings pack names in all locales", () => {
    for (const locale of LOCALES) {
      expect(t(locale, "category.zhongnan")).toBe(
        t(locale, "settings.packs.zhongnan"),
      );
      expect(t(locale, "category.xinan")).toBe(t(locale, "settings.packs.xinan"));
      expect(t(locale, "category.beifang")).toBe(
        t(locale, "settings.packs.beifang"),
      );
      expect(t(locale, "settings.packs.ethnic").length).toBeGreaterThan(0);
    }
    expect(t("zh-CN", "settings.packs.zhongnan")).toBe("中南");
    expect(t("zh-CN", "settings.packs.xinan")).toBe("西南");
    expect(t("zh-CN", "settings.packs.beifang")).toBe("北方");
  });

  it("every entry has 6-locale copy, ethnic name in titles, unique webp + credit", () => {
    const images = new Set<string>();
    const hashes = new Set<string>();
    for (const f of ALL_ETHNIC) {
      expect(f.image).toBe(`/festivals/${f.id}.webp`);
      expect(f.imageCredit?.length ?? 0).toBeGreaterThan(0);
      if (f.imageCredit?.includes("Wikimedia Commons")) {
        expect(f.imageCredit, f.id).toMatch(
          /^.+ · (CC BY(-SA)? [1-4]\.0|CC0|Public domain) · Wikimedia Commons$/,
        );
        expect(f.imageCredit, f.id).not.toMatch(
          /Unknown author|Panoramio upload bot/,
        );
      }
      const file = path.join(PUBLIC, "festivals", `${f.id}.webp`);
      expect(existsSync(file), f.id).toBe(true);
      expect(statSync(file).size, f.id).toBeGreaterThan(1000);
      const buf = readFileSync(file);
      expect(buf.subarray(0, 4).toString("ascii"), f.id).toBe("RIFF");
      expect(buf.subarray(8, 12).toString("ascii"), f.id).toBe("WEBP");
      const hash = createHash("sha256").update(buf).digest("hex");
      expect(hashes.has(hash), `duplicate hash ${f.id}`).toBe(false);
      hashes.add(hash);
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

    // Ethnic pack hashes must not collide with any other festival webp.
    const ethnicNames = new Set(ALL_ETHNIC.map((f) => `${f.id}.webp`));
    const allWebp = readdirSync(path.join(PUBLIC, "festivals")).filter((n) =>
      n.endsWith(".webp"),
    );
    const hashOwners = new Map<string, string[]>();
    for (const name of allWebp) {
      const hash = createHash("sha256")
        .update(readFileSync(path.join(PUBLIC, "festivals", name)))
        .digest("hex");
      const list = hashOwners.get(hash) ?? [];
      list.push(name);
      hashOwners.set(hash, list);
    }
    for (const [hash, names] of hashOwners) {
      const ethnicHits = names.filter((n) => ethnicNames.has(n));
      if (ethnicHits.length === 0) continue;
      expect(
        names,
        `ethnic image hash ${hash.slice(0, 12)} shared by ${names.join(", ")}`,
      ).toEqual(ethnicHits);
      expect(ethnicHits).toHaveLength(1);
    }
  });

  it("pins fixed traditional dates and special rules for 过赶年 / 赶秋", () => {
    for (const row of ZN2_FIXED) {
      const f = ZHONGNAN_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
      expect(f!.solarTermIndex).toBeUndefined();
      expect(f!.flags?.dayBeforeLastDayOfMonth12).toBeUndefined();
    }
    const guogan = ZHONGNAN_FESTIVALS.find(
      (f) => f.id === "zn2-tujia-guogannian",
    );
    expect(guogan?.flags?.dayBeforeLastDayOfMonth12).toBe(true);
    expect(guogan?.traditionalMonth).toBe(12);

    for (const row of XN_FIXED) {
      const f = XINAN_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
      expect(f!.solarTermIndex).toBeUndefined();
    }
    const ganqiu = XINAN_FESTIVALS.find((f) => f.id === "xn-miao-ganqiu");
    expect(ganqiu?.solarTermIndex).toBe(9);
    expect(ganqiu?.traditionalMonth).toBe(0);
    expect(ganqiu?.traditionalDay).toBe(0);

    for (const row of BF_FIXED) {
      const f = BEIFANG_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
    }
  });

  it("resolves 过赶年 as day before 除夕 for both 29- and 30-day 12th months", () => {
    const guogan = ZHONGNAN_FESTIVALS.find(
      (f) => f.id === "zn2-tujia-guogannian",
    )!;
    // Find traditional years with 12th month length 29 and 30 under cn.
    let year29: number | null = null;
    let year30: number | null = null;
    for (let y = 2020; y <= 2040; y++) {
      const len = getMonthLength(y, 12, false, "cn");
      if (len === 29 && year29 == null) year29 = y;
      if (len === 30 && year30 == null) year30 = y;
      if (year29 != null && year30 != null) break;
    }
    expect(year29).toBeTruthy();
    expect(year30).toBeTruthy();

    for (const [tradYear, expectDay] of [
      [year29!, 28],
      [year30!, 29],
    ] as const) {
      const eve = toGregorian(
        {
          year: tradYear,
          month: 12,
          day: getMonthLength(tradYear, 12, false, "cn"),
          isLeapMonth: false,
        },
        "cn",
      ).date;
      const want = toGregorian(
        { year: tradYear, month: 12, day: expectDay, isLeapMonth: false },
        "cn",
      ).date;
      expect(gregorianYmdForFestivalEntry(guogan, eve, "cn")).toBe(want);
      const detail = searchDetailOpenForFestival(guogan, eve, "cn");
      expect(detail?.ymd).toBe(want);

      const items = itemsForGregorianDate(want, "cn", "zh-CN", ENABLED, []);
      const hit = items.find((i) => i.id === "zn2-tujia-guogannian");
      expect(hit, `${tradYear} day ${expectDay}`).toBeTruthy();
      expect(hit!.pack).toBe("zhongnan");
      expect(hit!.color).toBe(PACK_COLORS.zhongnan);
      expect(hit!.title).toBe("土家族过赶年");

      const trad = toTraditional(want, "cn");
      expect(trad.month).toBe(12);
      expect(trad.day).toBe(expectDay);
      expect(trad.day).toBe(getMonthLength(trad.year, 12, false, "cn") - 1);
    }
  });

  it("resolves 赶秋 on 立秋 (solar-term index 9) and coexists with the solar-term row", () => {
    const ganqiu = XINAN_FESTIVALS.find((f) => f.id === "xn-miao-ganqiu")!;
    for (const year of [2024, 2025, 2026, 2027, 2028]) {
      const liqiu = getSolarTerms(year, "cn").find((t) => t.index === 9);
      expect(liqiu, String(year)).toBeTruthy();
      expect(gregorianYmdForFestivalEntry(ganqiu, `${year}-08-01`, "cn")).toBe(
        liqiu!.date,
      );
      const items = itemsForGregorianDate(
        liqiu!.date,
        "cn",
        "zh-CN",
        ENABLED,
        [],
      );
      expect(items.some((i) => i.id === "xn-miao-ganqiu")).toBe(true);
      expect(items.some((i) => i.id === "st-liqiu")).toBe(true);
      const g = items.find((i) => i.id === "xn-miao-ganqiu")!;
      expect(g.pack).toBe("xinan");
      expect(g.color).toBe(PACK_COLORS.xinan);
    }
  });

  it("overlap dates keep every ethnic entry alongside base / other packs (no dedupe)", () => {
    // 三月初三: several ethnic packs + base 上巳 when enabled
    const g = toGregorian(
      { year: 2026, month: 3, day: 3, isLeapMonth: false },
      "cn",
    );
    const items = itemsForGregorianDate(g.date, "cn", "zh-CN", ENABLED, []);
    const ids = items.map((i) => i.id);
    expect(ids.filter((id) => id === "zn2-zhuang-sanyuesan")).toHaveLength(1);
    expect(ids.filter((id) => id === "zn2-li-sanyuesan")).toHaveLength(1);
    expect(ids.filter((id) => id === "zn2-she-sanyuesan")).toHaveLength(1);
    expect(ids.filter((id) => id === "xn-buyi-sanyuesan")).toHaveLength(1);
    expect(ids.filter((id) => id === "xn-gelao-jishan")).toHaveLength(1);
    // Base Chinese Shangsi if present on same day
    const shangsi = CHINESE_FESTIVALS.find(
      (f) => f.traditionalMonth === 3 && f.traditionalDay === 3,
    );
    if (shangsi) {
      expect(ids).toContain(shangsi.id);
    }
  });

  it("packs stay independent: each toggle only activates its own entries", () => {
    const sampleDate = toGregorian(
      { year: 2026, month: 5, day: 29, isLeapMonth: false },
      "cn",
    );
    const onlyZn2 = itemsForGregorianDate(
      sampleDate.date,
      "cn",
      "zh-CN",
      { ...DEFAULT_SETTINGS, packZhongnan: true },
      [],
    );
    expect(onlyZn2.some((i) => i.id === "zn2-yao-zhuzhu")).toBe(true);
    expect(onlyZn2.some((i) => i.id.startsWith("xn-"))).toBe(false);
    expect(onlyZn2.some((i) => i.id.startsWith("bf-"))).toBe(false);

    const sampleXn = toGregorian(
      { year: 2026, month: 6, day: 24, isLeapMonth: false },
      "cn",
    );
    const onlyXn = itemsForGregorianDate(
      sampleXn.date,
      "cn",
      "zh-CN",
      { ...DEFAULT_SETTINGS, packXinan: true },
      [],
    );
    expect(onlyXn.some((i) => i.id === "xn-yi-huoba")).toBe(true);
    expect(onlyXn.some((i) => i.id.startsWith("zn2-"))).toBe(false);

    const off = getActiveFestivals("cn", {
      ...DEFAULT_SETTINGS,
      packZhongnan: false,
      packXinan: false,
      packBeifang: false,
    });
    expect(off.some((f) => f.pack === "zhongnan")).toBe(false);
    expect(off.some((f) => f.pack === "xinan")).toBe(false);
    expect(off.some((f) => f.pack === "beifang")).toBe(false);
  });

  it("localizeFestival returns pack accent, never a base calendar color override", () => {
    for (const f of ALL_ETHNIC) {
      const loc = localizeFestival(f, "zh-CN");
      expect(loc.color).toBe(PACK_COLORS[f.pack!]);
      expect(loc.title.length).toBeGreaterThan(0);
    }
  });
  it("uses natural Vietnamese titles with matching Hán-Nôm and consistent translations", () => {
    for (const f of ALL_ETHNIC) {
      expect(f.titles.vi, f.id).toMatch(/^.+ của người .+$/);
      expect(f.hanzi.vi, f.id).toMatch(/^.+𧵑𠊚.+$/);
      expect(Array.from(f.hanzi.vi.replace(/\s/g, "")).length, f.id).toBe(
        f.titles.vi.trim().split(/\s+/).length,
      );
      expect(f.introductions.ko, f.id).not.toMatch(/\p{Script=Han}/u);
      const ko = `${f.titles.ko}\n${f.introductions.ko}`;
      expect(ko, f.id).not.toMatch(
        /나시족|거라오족|부이족|푸미족|다우르족|시버족|어원커족|미콰루|판왕|목뇌/,
      );
      for (const loc of LOCALES6) {
        expect(f.introductions[loc], `${f.id} ${loc}`).not.toMatch(
          /它是本民族的新年，但不在正月初一|看你取舍|未收录/,
        );
      }
    }
    const byId = new Map(ALL_ETHNIC.map((f) => [f.id, f]));
    expect(byId.get("zn2-zhuang-sanyuesan")!.titles.vi).toBe(
      "Lễ Tam nguyệt tam của người Tráng",
    );
    expect(byId.get("zn2-jing-hajie")!.titles.ko).toBe("경족 합절");
    expect(byId.get("zn2-yao-panwang")!.titles.ko).toBe("요족 반왕절");
    const english: Record<string, string> = {
      "zn2-zhuang-sanyuesan": "Zhuang Third of the Third Month",
      "zn2-li-sanyuesan": "Li Third of the Third Month",
      "zn2-she-sanyuesan": "She Third of the Third Month",
      "xn-buyi-sanyuesan": "Buyei Third of the Third Month",
      "xn-miao-siyueba": "Miao Eighth of the Fourth Month",
      "zn2-tujia-liuyueliu": "Tujia Sixth of the Sixth Month",
      "xn-buyi-liuyueliu": "Buyei Sixth of the Sixth Month",
      "xn-bai-sanyuejie": "Bai Third-Month Fair",
    };
    for (const [id, title] of Object.entries(english)) {
      expect(byId.get(id)!.titles.en, id).toBe(title);
    }
  });

  it("uses the Zhongnan name and zn2- identifiers in every locale", () => {
    const labels = {
      "zh-CN": "中南",
      "zh-TW": "中南",
      ja: "中南",
      ko: "중남",
      vi: "Trung Nam",
      en: "Central-South China",
    } as const;
    for (const loc of LOCALES6) {
      expect(t(loc, "settings.packs.zhongnan")).toBe(labels[loc]);
      expect(t(loc, "category.zhongnan")).toBe(labels[loc]);
    }
    for (const f of ZHONGNAN_FESTIVALS) {
      expect(f.id).toMatch(/^zn2-/);
      expect(f.image).toBe(`/festivals/${f.id}.webp`);
    }
    expect(DEFAULT_SETTINGS.packZhongnan).toBe(false);
  });
});
