import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CHAOSHAN_FESTIVALS,
  CHINESE_FESTIVALS,
  MINNAN_TAIWAN_FESTIVALS,
  PACK_COLORS,
  getActiveFestivals,
  localizeFestival,
} from "@/data/festivals";
import { getMonthLength, toGregorian, toTraditional } from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";

const PUBLIC = path.resolve(__dirname, "../public");
const LOCALES = ["zh-CN", "zh-TW", "en", "ja", "ko", "vi"] as const;

const FIXED_DATE_ROWS = [
  { id: "mt-jieshen", month: 1, day: 4 },
  { id: "mt-qingshui", month: 1, day: 6 },
  { id: "mt-tiangong", month: 1, day: 9 },
  { id: "mt-yuanxiao", month: 1, day: 15 },
  { id: "mt-touya", month: 2, day: 2 },
  { id: "mt-kaizhang", month: 2, day: 15 },
  { id: "mt-guangze-spring", month: 2, day: 22 },
  { id: "mt-baosheng", month: 3, day: 15 },
  { id: "mt-zhusheng", month: 3, day: 20 },
  { id: "mt-mazu", month: 3, day: 23 },
  { id: "mt-chenghuang", month: 5, day: 13 },
  { id: "mt-bannian", month: 6, day: 15 },
  { id: "mt-kaiguimen", month: 7, day: 1 },
  { id: "mt-qiniang", month: 7, day: 7 },
  { id: "mt-shuifeng", month: 7, day: 14 },
  { id: "mt-pudu", month: 7, day: 15 },
  { id: "mt-yimin", month: 7, day: 20 },
  { id: "mt-bobing", month: 8, day: 15 },
  { id: "mt-guangze-autumn", month: 8, day: 22 },
  { id: "mt-mazu-feisheng", month: 9, day: 9 },
  { id: "mt-weiya", month: 12, day: 16 },
  { id: "mt-songshen", month: 12, day: 24 },
] as const;

describe("Minnan·Taiwan regional folk pack", () => {
  it("contains exactly 23 festivals", () => {
    expect(MINNAN_TAIWAN_FESTIVALS).toHaveLength(23);
  });

  it("every entry has non-empty 6-locale titles, intros, hanzi, and local non-empty webp + credit", () => {
    const images = new Set<string>();
    for (const f of MINNAN_TAIWAN_FESTIVALS) {
      expect(f.system).toBe("cn");
      expect(f.pack).toBe("minnan-taiwan");
      expect(f.color).toBe(PACK_COLORS["minnan-taiwan"]);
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
    expect(images.size).toBe(23);
  });

  it("pins fixed traditional dates and last-day-of-month-7 for 关鬼门", () => {
    for (const row of FIXED_DATE_ROWS) {
      const f = MINNAN_TAIWAN_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
      expect(f!.flags?.lastDayOfMonth).toBeUndefined();
    }
    const guan = MINNAN_TAIWAN_FESTIVALS.find((f) => f.id === "mt-guanguimen");
    expect(guan?.flags?.lastDayOfMonth).toBe(7);
    expect(guan?.traditionalMonth).toBe(7);
  });

  it("hides Minnan·Taiwan festivals when packMinnanTaiwan is off", () => {
    const g = toGregorian(
      { year: 2026, month: 1, day: 15, isLeapMonth: false },
      "cn",
    );
    const off = itemsForGregorianDate(
      g.date,
      "cn",
      "zh-CN",
      { ...DEFAULT_SETTINGS, calendarSystem: "cn", packMinnanTaiwan: false },
      [],
    );
    expect(off.some((i) => i.id.startsWith("mt-"))).toBe(false);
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
    ).toHaveLength(
      CHINESE_FESTIVALS.length,
    );
  });

  it("shows Minnan·Taiwan festivals when packMinnanTaiwan is on", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packMinnanTaiwan: true,
      packJiangnan: false,
    };
    expect(
      getActiveFestivals("cn", settings),
    ).toHaveLength(CHINESE_FESTIVALS.length + 23);

    const yuanxiao = toGregorian(
      { year: 2026, month: 1, day: 15, isLeapMonth: false },
      "cn",
    );
    const items = itemsForGregorianDate(
      yuanxiao.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    const hit = items.find((i) => i.id === "mt-yuanxiao");
    expect(hit).toBeTruthy();
    expect(hit!.introduction?.length).toBeGreaterThan(40);
    expect(hit!.image).toBe("/festivals/mt-yuanxiao.webp");
  });

  it("does not deduplicate against base Chinese or Chaoshan packs", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packChaoshan: true,
      packMinnanTaiwan: true,
      packJiangnan: false,
    };

    // 正月初四: Chaoshan 神落天 + Minnan 接神日
    const d4 = toGregorian({ year: 2026, month: 1, day: 4, isLeapMonth: false }, "cn");
    const d4Items = itemsForGregorianDate(d4.date, "cn", "zh-CN", settings, []);
    expect(d4Items.some((i) => i.id === "cs-shenluotian")).toBe(true);
    expect(d4Items.some((i) => i.id === "mt-jieshen")).toBe(true);

    // 正月初九: both 天公生
    const d9 = toGregorian({ year: 2026, month: 1, day: 9, isLeapMonth: false }, "cn");
    const d9Items = itemsForGregorianDate(d9.date, "cn", "zh-CN", settings, []);
    expect(d9Items.some((i) => i.id === "cs-tiangong")).toBe(true);
    expect(d9Items.some((i) => i.id === "mt-tiangong")).toBe(true);

    // 七月初七: base 七夕 + Chaoshan 出花园 + Minnan 七娘妈
    const d77 = toGregorian({ year: 2026, month: 7, day: 7, isLeapMonth: false }, "cn");
    const d77Items = itemsForGregorianDate(d77.date, "cn", "zh-CN", settings, []);
    expect(d77Items.some((i) => i.id === "cn-qixi")).toBe(true);
    expect(d77Items.some((i) => i.id === "cs-chuhuayuan")).toBe(true);
    expect(d77Items.some((i) => i.id === "mt-qiniang")).toBe(true);

    // 七月十五: base 中元 + Chaoshan 施孤 + Minnan 普度
    const d715 = toGregorian({ year: 2026, month: 7, day: 15, isLeapMonth: false }, "cn");
    const d715Items = itemsForGregorianDate(d715.date, "cn", "zh-CN", settings, []);
    expect(d715Items.some((i) => i.id === "cn-zhongyuan")).toBe(true);
    expect(d715Items.some((i) => i.id === "cs-shigu")).toBe(true);
    expect(d715Items.some((i) => i.id === "mt-pudu")).toBe(true);

    // 八月十五: base 中秋 + Chaoshan 拜月娘 + Minnan 博饼
    const d815 = toGregorian({ year: 2026, month: 8, day: 15, isLeapMonth: false }, "cn");
    const d815Items = itemsForGregorianDate(d815.date, "cn", "zh-CN", settings, []);
    expect(d815Items.some((i) => i.id === "cn-zhongqiu")).toBe(true);
    expect(d815Items.some((i) => i.id === "cs-baiyueniang")).toBe(true);
    expect(d815Items.some((i) => i.id === "mt-bobing")).toBe(true);

    // 腊月廿四: base 小年廿四 + Chaoshan 神上天 + Minnan 送神日
    const d1224 = toGregorian({ year: 2026, month: 12, day: 24, isLeapMonth: false }, "cn");
    const d1224Items = itemsForGregorianDate(d1224.date, "cn", "zh-CN", settings, []);
    expect(d1224Items.some((i) => i.id === "cn-xiaonian-24")).toBe(true);
    expect(d1224Items.some((i) => i.id === "cs-shenshangtian")).toBe(true);
    expect(d1224Items.some((i) => i.id === "mt-songshen")).toBe(true);

    expect(
      getActiveFestivals("cn", settings),
    ).toHaveLength(CHINESE_FESTIVALS.length + CHAOSHAN_FESTIVALS.length + 23);
  });

  it("matches 关鬼门 on the last day of traditional month 7 (29 or 30)", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packMinnanTaiwan: true,
      packJiangnan: false,
    };
    for (const year of [2024, 2025, 2026, 2027, 2028]) {
      const len = getMonthLength(year, 7, false, "cn");
      expect(len === 29 || len === 30).toBe(true);
      const last = toGregorian({ year, month: 7, day: len, isLeapMonth: false }, "cn");
      expect(
        itemsForGregorianDate(last.date, "cn", "zh-CN", settings, []).some(
          (i) => i.id === "mt-guanguimen",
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
            (i) => i.id === "mt-guanguimen",
          ),
        ).toBe(false);
      }
    }
  });

  it("localizes sample titles for detail chrome", () => {
    const mazu = localizeFestival(
      MINNAN_TAIWAN_FESTIVALS.find((f) => f.id === "mt-mazu")!,
      "zh-TW",
    );
    expect(mazu.title).toBe("媽祖誕");
    expect(mazu.image).toBe("/festivals/mt-mazu.webp");
    expect(mazu.introduction.length).toBeGreaterThan(40);
  });
});
