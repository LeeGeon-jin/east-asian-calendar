import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  BUDDHIST_FESTIVALS,
  CHAOSHAN_FESTIVALS,
  CHINESE_FESTIVALS,
  MINNAN_TAIWAN_FESTIVALS,
  getActiveFestivals,
  localizeFestival,
} from "@/data/festivals";
import {
  getMonthLength,
  toGregorian,
  toTraditional,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";

const PUBLIC = path.resolve(__dirname, "../public");
const LOCALES = ["zh-CN", "zh-TW", "en", "ja", "ko", "vi"] as const;

const FIXED_DATE_ROWS = [
  { id: "bd-mile", month: 1, day: 1 },
  { id: "bd-zhaiyue-1", month: 1, day: 1 },
  { id: "bd-chujia", month: 2, day: 8 },
  { id: "bd-huineng", month: 2, day: 9 },
  { id: "bd-niepan", month: 2, day: 15 },
  { id: "bd-guanyin-sheng", month: 2, day: 19 },
  { id: "bd-puxian", month: 2, day: 21 },
  { id: "bd-zhunti", month: 3, day: 16 },
  { id: "bd-wenshu", month: 4, day: 4 },
  { id: "bd-fodian", month: 4, day: 8 },
  { id: "bd-jiexia", month: 4, day: 15 },
  { id: "bd-yaowang", month: 4, day: 28 },
  { id: "bd-zhaiyue-5", month: 5, day: 1 },
  { id: "bd-qielan", month: 5, day: 13 },
  { id: "bd-weituo", month: 6, day: 3 },
  { id: "bd-fanjing", month: 6, day: 6 },
  { id: "bd-guanyin-chengdao", month: 6, day: 19 },
  { id: "bd-dashizhi", month: 7, day: 13 },
  { id: "bd-yulanpen", month: 7, day: 15 },
  { id: "bd-longshu", month: 7, day: 24 },
  { id: "bd-yueguang", month: 8, day: 15 },
  { id: "bd-randeng", month: 8, day: 22 },
  { id: "bd-zhaiyue-9", month: 9, day: 1 },
  { id: "bd-guanyin-chujia", month: 9, day: 19 },
  { id: "bd-damo", month: 10, day: 5 },
  { id: "bd-jiedong", month: 10, day: 15 },
  { id: "bd-amituo", month: 11, day: 17 },
  { id: "bd-riguang", month: 11, day: 19 },
  { id: "bd-chengdao", month: 12, day: 8 },
] as const;

describe("Mahayana Buddhist festival pack", () => {
  it("contains exactly 31 festivals", () => {
    expect(BUDDHIST_FESTIVALS).toHaveLength(31);
  });

  it("every entry has non-empty 6-locale titles, intros, hanzi, and local webp + credit", () => {
    for (const f of BUDDHIST_FESTIVALS) {
      expect(f.system).toBe("cn");
      expect(f.type).toBe("festival");
      expect(f.image).toBe(`/festivals/${f.id}.webp`);
      expect(f.imageCredit?.length ?? 0).toBeGreaterThan(0);
      if (f.imageCredit?.includes("Wikimedia Commons")) {
        expect(f.imageCredit).toMatch(/Wikimedia Commons/);
      }
      const imgPath = path.join(PUBLIC, "festivals", `${f.id}.webp`);
      expect(existsSync(imgPath), f.id).toBe(true);
      expect(statSync(imgPath).size, f.id).toBeGreaterThan(3000);
      for (const loc of LOCALES) {
        expect(
          f.titles[loc].trim().length,
          `${f.id} title ${loc}`,
        ).toBeGreaterThan(0);
        expect(
          f.introductions[loc].trim().length,
          `${f.id} intro ${loc}`,
        ).toBeGreaterThan(40);
        expect(
          f.hanzi[loc].trim().length,
          `${f.id} hanzi ${loc}`,
        ).toBeGreaterThan(0);
      }
      expect(f.titles.en).not.toMatch(/\bLunar\b/);
      expect(f.introductions.en).not.toMatch(/\bLunar\b/);
      for (const loc of ["ja", "ko", "vi"] as const) {
        expect(f.titles[loc]).not.toBe(f.titles.en);
        expect(f.introductions[loc]).not.toBe(f.introductions.en);
      }
    }
  });

  it("uses 31 distinct local webp images", () => {
    const images = BUDDHIST_FESTIVALS.map((f) => f.image);
    expect(images).toHaveLength(31);
    expect(new Set(images).size).toBe(31);

    const hashes = BUDDHIST_FESTIVALS.map((f) => {
      const buf = readFileSync(path.join(PUBLIC, "festivals", `${f.id}.webp`));
      expect(buf.subarray(0, 4).toString("ascii"), f.id).toBe("RIFF");
      expect(buf.subarray(8, 12).toString("ascii"), f.id).toBe("WEBP");
      if (f.imageCredit?.includes("Wikimedia Commons")) {
        expect(f.imageCredit, f.id).toMatch(
          /^.+ · (CC0|CC BY(-SA)? [0-9.]+|Public domain) · Wikimedia Commons$/i,
        );
      } else {
        expect(f.imageCredit?.trim().length, f.id).toBeGreaterThan(0);
      }
      return createHash("sha256").update(buf).digest("hex");
    });
    expect(new Set(hashes).size).toBe(31);

    const files = readdirSync(path.join(PUBLIC, "festivals"))
      .filter((name) => name.startsWith("bd-") && name.endsWith(".webp"))
      .sort();
    expect(files).toEqual(BUDDHIST_FESTIVALS.map((f) => `${f.id}.webp`).sort());
  });

  it("pins fixed traditional dates and last-day rules for 地藏 / 药师", () => {
    expect(FIXED_DATE_ROWS).toHaveLength(29);
    expect(
      [
        ...FIXED_DATE_ROWS.map((r) => r.id as string),
        "bd-dizang",
        "bd-yaoshi",
      ].sort(),
    ).toEqual(BUDDHIST_FESTIVALS.map((f) => f.id).sort());
    for (const row of FIXED_DATE_ROWS) {
      const f = BUDDHIST_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
      expect(f!.flags?.lastDayOfMonth).toBeUndefined();
    }

    const dizang = BUDDHIST_FESTIVALS.find((f) => f.id === "bd-dizang");
    expect(dizang?.flags?.lastDayOfMonth).toBe(7);
    expect(dizang?.traditionalMonth).toBe(7);

    const yaoshi = BUDDHIST_FESTIVALS.find((f) => f.id === "bd-yaoshi");
    expect(yaoshi?.flags?.lastDayOfMonth).toBe(9);
    expect(yaoshi?.traditionalMonth).toBe(9);
  });

  it("hides Buddhist festivals when packBuddhist is off (default)", () => {
    const g = toGregorian(
      { year: 2026, month: 4, day: 8, isLeapMonth: false },
      "cn",
    );
    const off = itemsForGregorianDate(
      g.date,
      "cn",
      "zh-CN",
      { ...DEFAULT_SETTINGS, calendarSystem: "cn", packBuddhist: false },
      [],
    );
    expect(off.some((i) => i.id.startsWith("bd-"))).toBe(false);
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

  it("shows Buddhist festivals when packBuddhist is on", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packBuddhist: true,
    };
    expect(getActiveFestivals("cn", settings)).toHaveLength(
      CHINESE_FESTIVALS.length + 31,
    );

    const fodian = toGregorian(
      { year: 2026, month: 4, day: 8, isLeapMonth: false },
      "cn",
    );
    const items = itemsForGregorianDate(
      fodian.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(items.some((i) => i.id === "bd-fodian")).toBe(true);
    expect(
      items.find((i) => i.id === "bd-fodian")?.introduction?.length,
    ).toBeGreaterThan(40);
    expect(items.find((i) => i.id === "bd-fodian")?.image).toBe(
      "/festivals/bd-fodian.webp",
    );
  });

  it("does not deduplicate overlapping dates with base Chinese festivals", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packBuddhist: true,
      showSolarTerms: true,
    };

    const yufuo = toGregorian(
      { year: 2026, month: 4, day: 8, isLeapMonth: false },
      "cn",
    );
    const yfItems = itemsForGregorianDate(
      yufuo.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(yfItems.some((i) => i.id === "cn-yuefo")).toBe(true);
    expect(yfItems.some((i) => i.id === "bd-fodian")).toBe(true);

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
    expect(zyItems.some((i) => i.id === "bd-yulanpen")).toBe(true);

    const zhongqiu = toGregorian(
      { year: 2026, month: 8, day: 15, isLeapMonth: false },
      "cn",
    );
    const zqItems = itemsForGregorianDate(
      zhongqiu.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(zqItems.some((i) => i.id === "cn-zhongqiu")).toBe(true);
    expect(zqItems.some((i) => i.id === "bd-yueguang")).toBe(true);

    const laba = toGregorian(
      { year: 2026, month: 12, day: 8, isLeapMonth: false },
      "cn",
    );
    const lbItems = itemsForGregorianDate(
      laba.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(lbItems.some((i) => i.id === "cn-laba")).toBe(true);
    expect(lbItems.some((i) => i.id === "bd-chengdao")).toBe(true);
  });

  it("does not deduplicate alongside Chaoshan / Minnan·Taiwan regional packs", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packBuddhist: true,
      packChaoshan: true,
      packMinnanTaiwan: true,
      packWuyue: false,
    };
    expect(getActiveFestivals("cn", settings)).toHaveLength(
      CHINESE_FESTIVALS.length +
        CHAOSHAN_FESTIVALS.length +
        MINNAN_TAIWAN_FESTIVALS.length +
        31,
    );

    const zhongyuan = toGregorian(
      { year: 2026, month: 7, day: 15, isLeapMonth: false },
      "cn",
    );
    const items = itemsForGregorianDate(
      zhongyuan.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(items.some((i) => i.id === "cn-zhongyuan")).toBe(true);
    expect(items.some((i) => i.id === "cs-shigu")).toBe(true);
    expect(items.some((i) => i.id === "mt-pudu")).toBe(true);
    expect(items.some((i) => i.id === "bd-yulanpen")).toBe(true);
  });

  it("matches 地藏王菩萨圣诞 on the last day of traditional month 7 (29 or 30)", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packBuddhist: true,
    };

    for (const year of [2024, 2025, 2026, 2027, 2028]) {
      const len = getMonthLength(year, 7, false, "cn");
      expect(len === 29 || len === 30).toBe(true);
      const last = toGregorian(
        { year, month: 7, day: len, isLeapMonth: false },
        "cn",
      );
      const items = itemsForGregorianDate(
        last.date,
        "cn",
        "zh-CN",
        settings,
        [],
      );
      expect(
        items.some((i) => i.id === "bd-dizang"),
        `${year} day ${len}`,
      ).toBe(true);

      if (len === 30) {
        const day29 = toGregorian(
          { year, month: 7, day: 29, isLeapMonth: false },
          "cn",
        );
        expect(
          itemsForGregorianDate(day29.date, "cn", "zh-CN", settings, []).some(
            (i) => i.id === "bd-dizang",
          ),
        ).toBe(false);
      } else {
        const day28 = toGregorian(
          { year, month: 7, day: 28, isLeapMonth: false },
          "cn",
        );
        expect(
          itemsForGregorianDate(day28.date, "cn", "zh-CN", settings, []).some(
            (i) => i.id === "bd-dizang",
          ),
        ).toBe(false);
      }

      const trad = toTraditional(last.date, "cn");
      expect(trad.month).toBe(7);
      expect(trad.day).toBe(len);
    }
  });

  it("matches 药师佛圣诞 on the last day of traditional month 9 (29 or 30)", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packBuddhist: true,
    };

    for (const year of [2024, 2025, 2026, 2027, 2028]) {
      const len = getMonthLength(year, 9, false, "cn");
      expect(len === 29 || len === 30).toBe(true);
      const last = toGregorian(
        { year, month: 9, day: len, isLeapMonth: false },
        "cn",
      );
      expect(
        itemsForGregorianDate(last.date, "cn", "zh-CN", settings, []).some(
          (i) => i.id === "bd-yaoshi",
        ),
        `${year} day ${len}`,
      ).toBe(true);

      if (len === 30) {
        const day29 = toGregorian(
          { year, month: 9, day: 29, isLeapMonth: false },
          "cn",
        );
        expect(
          itemsForGregorianDate(day29.date, "cn", "zh-CN", settings, []).some(
            (i) => i.id === "bd-yaoshi",
          ),
        ).toBe(false);
      }
    }
  });

  it(
    "shows each annual observance once a year alongside shared-date festivals",
    { timeout: 20_000 },
    () => {
    const observances = [
      {
        id: "bd-zhaiyue-1",
        month: 1,
        day: 1,
        title: "正月斋月启",
        shared: ["bd-mile", "cn-chunjie"],
      },
      { id: "bd-jiexia", month: 4, day: 15, title: "结夏安居", shared: [] },
      { id: "bd-zhaiyue-5", month: 5, day: 1, title: "五月斋月启", shared: [] },
      {
        id: "bd-fanjing",
        month: 6,
        day: 6,
        title: "翻经节",
        shared: ["cn-tiankuang"],
      },
      { id: "bd-zhaiyue-9", month: 9, day: 1, title: "九月斋月启", shared: [] },
      {
        id: "bd-jiedong",
        month: 10,
        day: 15,
        title: "结冬安居",
        shared: ["cn-xiayuan"],
      },
    ];
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packBuddhist: true,
      packChaoshan: true,
      packMinnanTaiwan: true,
      packWuyue: false,
    };

    for (const year of [2025, 2026, 2027]) {
      for (const o of observances) {
        const f = BUDDHIST_FESTIVALS.find((x) => x.id === o.id)!;
        expect(f.titles["zh-CN"]).toBe(o.title);
        const g = toGregorian(
          { year, month: o.month, day: o.day, isLeapMonth: false },
          "cn",
        );
        for (const locale of year === 2027 ? LOCALES : (["zh-CN"] as const)) {
          const items = itemsForGregorianDate(
            g.date,
            "cn",
            locale,
            settings,
            [],
          );
          const matches = items.filter((i) => i.id === o.id);
          expect(matches, `${year} ${o.id} ${locale}`).toHaveLength(1);
          expect(matches[0].title).toBe(f.titles[locale]);
          expect(matches[0].introduction).toBe(f.introductions[locale]);
          expect(matches[0].image).toBe(`/festivals/${o.id}.webp`);
          for (const shared of o.shared) {
            expect(
              items.some((i) => i.id === shared),
              `${o.id} with ${shared}`,
            ).toBe(true);
          }
        }

        const disabled = itemsForGregorianDate(
          g.date,
          "cn",
          "zh-CN",
          { ...settings, packBuddhist: false },
          [],
        );
        expect(disabled.some((i) => i.id === o.id)).toBe(false);
        for (const shared of o.shared.filter((id) => id.startsWith("cn-"))) {
          expect(disabled.some((i) => i.id === shared)).toBe(true);
        }

        const adjacentDays = [o.day - 1, o.day + 1].filter((d) => d >= 1);
        for (const day of adjacentDays) {
          const adjacent = toGregorian(
            { year, month: o.month, day, isLeapMonth: false },
            "cn",
          );
          expect(
            itemsForGregorianDate(
              adjacent.date,
              "cn",
              "zh-CN",
              settings,
              [],
            ).some((i) => i.id === o.id),
          ).toBe(false);
        }
        for (let month = 1; month <= 12; month++) {
          if (month === o.month) continue;
          const other = toGregorian(
            { year, month, day: o.day, isLeapMonth: false },
            "cn",
          );
          expect(
            itemsForGregorianDate(other.date, "cn", "zh-CN", settings, []).some(
              (i) => i.id === o.id,
            ),
            `${year} ${month}/${o.day} ${o.id}`,
          ).toBe(false);
        }
      }
    }
  },
  );

  it("preserves new-year festivals across calendar systems that keep a base New Year", () => {
    // Japanese base pack keeps only 十五夜 / 十三夜 (no old-calendar New Year).
    const cases = [
      { system: "cn", locale: "zh-CN", base: "cn-chunjie" },
      { system: "kr", locale: "ko", base: "kr-seollal" },
      { system: "vi", locale: "vi", base: "vn-tet" },
    ] as const;
    for (const c of cases) {
      const g = toGregorian(
        { year: 2026, month: 1, day: 1, isLeapMonth: false },
        c.system,
      );
      const items = itemsForGregorianDate(
        g.date,
        c.system,
        c.locale,
        {
          ...DEFAULT_SETTINGS,
          calendarSystem: c.system,
          packBuddhist: true,
          hanziSideBySide: true,
        },
        [],
      );
      for (const id of [c.base, "bd-mile", "bd-zhaiyue-1"]) {
        expect(
          items.filter((i) => i.id === id),
          `${c.system} ${id}`,
        ).toHaveLength(1);
      }
    }

    // Japanese 正月初一 still shows Buddhist New Year items without a JP base festival.
    const jp = toGregorian(
      { year: 2026, month: 1, day: 1, isLeapMonth: false },
      "jp",
    );
    const jpItems = itemsForGregorianDate(
      jp.date,
      "jp",
      "ja",
      {
        ...DEFAULT_SETTINGS,
        calendarSystem: "jp",
        packBuddhist: true,
        hanziSideBySide: true,
      },
      [],
    );
    for (const id of ["bd-mile", "bd-zhaiyue-1"] as const) {
      expect(jpItems.filter((i) => i.id === id), `jp ${id}`).toHaveLength(1);
    }
    expect(jpItems.some((i) => i.id.startsWith("jp-"))).toBe(false);
  });

  it("localizes sample Buddhist titles for detail/search chrome", () => {
    const fodian = localizeFestival(
      BUDDHIST_FESTIVALS.find((f) => f.id === "bd-fodian")!,
      "zh-CN",
    );
    expect(fodian.title).toBe("佛诞节");
    expect(fodian.image).toBe("/festivals/bd-fodian.webp");
    expect(fodian.introduction.length).toBeGreaterThan(40);

    const guanyin = localizeFestival(
      BUDDHIST_FESTIVALS.find((f) => f.id === "bd-guanyin-sheng")!,
      "vi",
    );
    expect(guanyin.title).toContain("Quán");
    expect(guanyin.hanzi).toContain("觀世音");
  });
});
