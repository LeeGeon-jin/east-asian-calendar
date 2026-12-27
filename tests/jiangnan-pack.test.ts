import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CHAOSHAN_FESTIVALS,
  CHINESE_FESTIVALS,
  JIANGNAN_FESTIVALS,
  MINNAN_TAIWAN_FESTIVALS,
  PACK_COLORS,
  getActiveFestivals,
  localizeFestival,
} from "@/data/festivals";
import { getMonthLength, toGregorian, toTraditional } from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { gregorianYmdForFestivalEntry } from "@/lib/festival-date";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";

const PUBLIC = path.resolve(__dirname, "../public");
const LOCALES = ["zh-CN", "zh-TW", "en", "ja", "ko", "vi"] as const;

const FIXED_DATE_ROWS = [
  { id: "jn-jielutou", month: 1, day: 5 },
  { id: "jn-taibo-miaohui", month: 1, day: 9 },
  { id: "jn-ningbo-shisiye", month: 1, day: 14 },
  { id: "jn-qianwangji", month: 1, day: 18 },
  { id: "jn-chengyaogao", month: 2, day: 2 },
  { id: "jn-suzhou-huazhao", month: 2, day: 12 },
  { id: "jn-putuoshan-xianghui", month: 2, day: 19 },
  { id: "jn-lanting-xiuxi", month: 3, day: 3 },
  { id: "jn-longhua-miaohui", month: 3, day: 3 },
  { id: "jn-xiyumiao", month: 3, day: 5 },
  { id: "jn-santa-tabaichuan", month: 3, day: 16 },
  { id: "jn-huishan-miaohui", month: 3, day: 28 },
  { id: "jn-wumifan", month: 4, day: 8 },
  { id: "jn-gashenxian", month: 4, day: 14 },
  { id: "jn-jiaxing-duanwu", month: 5, day: 5 },
  { id: "jn-tiankuang-shaishu", month: 6, day: 6 },
  { id: "jn-xieyangjie", month: 6, day: 23 },
  { id: "jn-hehua-shengri", month: 6, day: 24 },
  { id: "jn-wangchuanhui", month: 8, day: 13 },
  { id: "jn-ningzhou-zhongqiu", month: 8, day: 16 },
  { id: "jn-shihu-chuanyue", month: 8, day: 18 },
  { id: "jn-qiantang-guanchao", month: 8, day: 18 },
  { id: "jn-fangfeng-miaohui", month: 8, day: 25 },
  { id: "jn-zhaotiancan", month: 12, day: 25 },
  { id: "jn-shaoxing-zhufu", month: 12, day: 27 },
] as const;

const SOLAR_TERM_ROWS = [
  { id: "jn-hanshan-canhua", index: 1 },
  { id: "jn-lixia-chengren", index: 3 },
  { id: "jn-kaiyangjie", index: 3 },
  { id: "jn-xiaoman-qican", index: 4 },
  { id: "jn-dongzhi-darunian", index: 18 },
] as const;

describe("Jiangnan Water Towns regional folk pack", () => {
  it("contains exactly 31 festivals", () => {
    expect(JIANGNAN_FESTIVALS).toHaveLength(31);
  });

  it("every entry has non-empty 6-locale titles, intros, hanzi, and local non-empty webp + credit", () => {
    const images = new Set<string>();
    for (const f of JIANGNAN_FESTIVALS) {
      expect(f.system).toBe("cn");
      expect(f.pack).toBe("jiangnan");
      expect(f.color).toBe(PACK_COLORS.jiangnan);
      expect(PACK_COLORS.jiangnan).toBe("#5B7B3A");
      expect(f.type).toBe("festival");
      expect(f.image).toBe(`/festivals/${f.id}.webp`);
      expect(f.imageCredit?.length ?? 0).toBeGreaterThan(0);
      expect(f.imageCredit, f.id).toMatch(
        /^.+ · .+ · (?:CC BY(?:-SA)? \d\.\d|CC0|Public domain) · Wikimedia Commons$/,
      );
      const content = readFileSync(path.join(PUBLIC, "festivals", `${f.id}.webp`));
      expect(content.subarray(0, 4).toString()).toBe("RIFF");
      expect(content.subarray(8, 12).toString()).toBe("WEBP");
      for (const other of readdirSync(path.join(PUBLIC, "festivals"))) {
        if (!other.endsWith(".webp") || other === `${f.id}.webp`) continue;
        expect(
          content.equals(readFileSync(path.join(PUBLIC, "festivals", other))),
          `${f.id} duplicates ${other}`,
        ).toBe(false);
      }
      const file = path.join(PUBLIC, "festivals", `${f.id}.webp`);
      expect(existsSync(file), f.id).toBe(true);
      expect(statSync(file).size, f.id).toBeGreaterThan(1000);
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
    expect(images.size).toBe(31);
  });

  it("pins fixed traditional dates, solar terms, and last-day-of-month-7 for 烧地藏香", () => {
    for (const row of FIXED_DATE_ROWS) {
      const f = JIANGNAN_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
      expect(f!.flags?.lastDayOfMonth).toBeUndefined();
      expect(f!.solarTermIndex).toBeUndefined();
    }
    for (const row of SOLAR_TERM_ROWS) {
      const f = JIANGNAN_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.solarTermIndex).toBe(row.index);
      expect(f!.traditionalMonth).toBe(0);
      expect(f!.traditionalDay).toBe(0);
    }
    const dizang = JIANGNAN_FESTIVALS.find((f) => f.id === "jn-dizangxiang");
    expect(dizang?.flags?.lastDayOfMonth).toBe(7);
    expect(dizang?.traditionalMonth).toBe(7);
  });

  it("hides Jiangnan festivals when packJiangnan is off", () => {
    const g = toGregorian(
      { year: 2026, month: 1, day: 5, isLeapMonth: false },
      "cn",
    );
    const off = itemsForGregorianDate(
      g.date,
      "cn",
      "zh-CN",
      { ...DEFAULT_SETTINGS, calendarSystem: "cn", packJiangnan: false },
      [],
    );
    expect(off.some((i) => i.id.startsWith("jn-"))).toBe(false);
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

  it("shows Jiangnan festivals when packJiangnan is on", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packJiangnan: true,
    };
    expect(getActiveFestivals("cn", settings)).toHaveLength(
      CHINESE_FESTIVALS.length + 31,
    );

    const jielutou = toGregorian(
      { year: 2026, month: 1, day: 5, isLeapMonth: false },
      "cn",
    );
    const items = itemsForGregorianDate(
      jielutou.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    const hit = items.find((i) => i.id === "jn-jielutou");
    expect(hit).toBeTruthy();
    expect(hit!.introduction?.length).toBeGreaterThan(40);
    expect(hit!.image).toBe("/festivals/jn-jielutou.webp");
    expect(hit!.pack).toBe("jiangnan");
    expect(hit!.color).toBe("#5B7B3A");
  });

  it("does not deduplicate against base Chinese or other regional packs", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packChaoshan: true,
      packMinnanTaiwan: true,
      packJiangnan: true,
    };

    // 三月初三: base 上巳 + Jiangnan 兰亭修禊 + 龙华庙会
    const d33 = toGregorian(
      { year: 2026, month: 3, day: 3, isLeapMonth: false },
      "cn",
    );
    const d33Items = itemsForGregorianDate(d33.date, "cn", "zh-CN", settings, []);
    expect(d33Items.some((i) => i.id === "cn-shangsi")).toBe(true);
    expect(d33Items.some((i) => i.id === "jn-lanting-xiuxi")).toBe(true);
    expect(d33Items.some((i) => i.id === "jn-longhua-miaohui")).toBe(true);

    // 五月初五: base 端午 + Jiangnan 嘉兴端午
    const d55 = toGregorian(
      { year: 2026, month: 5, day: 5, isLeapMonth: false },
      "cn",
    );
    const d55Items = itemsForGregorianDate(d55.date, "cn", "zh-CN", settings, []);
    expect(d55Items.some((i) => i.id === "cn-duanwu")).toBe(true);
    expect(d55Items.some((i) => i.id === "jn-jiaxing-duanwu")).toBe(true);

    // 六月初六: base 天贶 + Jiangnan 天贶晒书
    const d66 = toGregorian(
      { year: 2026, month: 6, day: 6, isLeapMonth: false },
      "cn",
    );
    const d66Items = itemsForGregorianDate(d66.date, "cn", "zh-CN", settings, []);
    expect(d66Items.some((i) => i.id === "cn-tiankuang")).toBe(true);
    expect(d66Items.some((i) => i.id === "jn-tiankuang-shaishu")).toBe(true);

    // 正月初九: Chaoshan/Minnan 天公 + Jiangnan 泰伯庙会
    const d19 = toGregorian(
      { year: 2026, month: 1, day: 9, isLeapMonth: false },
      "cn",
    );
    const d19Items = itemsForGregorianDate(d19.date, "cn", "zh-CN", settings, []);
    expect(d19Items.some((i) => i.id === "cs-tiangong")).toBe(true);
    expect(d19Items.some((i) => i.id === "mt-tiangong")).toBe(true);
    expect(d19Items.some((i) => i.id === "jn-taibo-miaohui")).toBe(true);

    expect(getActiveFestivals("cn", settings)).toHaveLength(
      CHINESE_FESTIVALS.length +
        CHAOSHAN_FESTIVALS.length +
        MINNAN_TAIWAN_FESTIVALS.length +
        31,
    );
  });

  it("matches 烧地藏香 on the last day of traditional month 7 (29 or 30)", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packJiangnan: true,
    };
    for (const year of [2024, 2025, 2026, 2027, 2028]) {
      const len = getMonthLength(year, 7, false, "cn");
      expect(len === 29 || len === 30).toBe(true);
      const last = toGregorian({ year, month: 7, day: len, isLeapMonth: false }, "cn");
      expect(
        itemsForGregorianDate(last.date, "cn", "zh-CN", settings, []).some(
          (i) => i.id === "jn-dizangxiang",
        ),
        `${year} day ${len}`,
      ).toBe(true);
      const trad = toTraditional(last.date, "cn");
      expect(trad.month).toBe(7);
      expect(trad.day).toBe(len);
      if (len === 30) {
        const d29 = toGregorian({ year, month: 7, day: 29, isLeapMonth: false }, "cn");
        expect(
          itemsForGregorianDate(d29.date, "cn", "zh-CN", settings, []).some(
            (i) => i.id === "jn-dizangxiang",
          ),
        ).toBe(false);
      }
    }
  });

  it("resolves Gregorian dates for fixed, solar-term, and last-day entries", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packJiangnan: true,
    };
    const anchor = "2026-06-15";
    for (const f of JIANGNAN_FESTIVALS) {
      const ymd = gregorianYmdForFestivalEntry(f, anchor, "cn");
      expect(ymd, f.id).toBeTruthy();
      expect(ymd).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const items = itemsForGregorianDate(ymd!, "cn", "zh-CN", settings, []);
      expect(
        items.some((i) => i.id === f.id),
        `${f.id} on ${ymd}`,
      ).toBe(true);
    }
  });

  it("localizes sample titles for detail chrome", () => {
    const sample = localizeFestival(
      JIANGNAN_FESTIVALS.find((f) => f.id === "jn-qiantang-guanchao")!,
      "zh-TW",
    );
    expect(sample.title).toBe("錢塘觀潮");
    expect(sample.image).toBe("/festivals/jn-qiantang-guanchao.webp");
    expect(sample.introduction.length).toBeGreaterThan(40);
  });
});
