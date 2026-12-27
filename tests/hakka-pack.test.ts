import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CHINESE_FESTIVALS,
  HAKKA_FESTIVALS,
  PACK_COLORS,
  festivalCategoryMessageKey,
  getActiveFestivals,
  localizeFestival,
} from "@/data/festivals";
import { toGregorian } from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";
import { LOCALES, t } from "@/i18n";
import { exportToIcs } from "@/lib/ics/export";
import { appendHakkaFestivalsToIcs } from "@/lib/ics/hakka";

const PUBLIC = path.resolve(__dirname, "../public");
const LOCALE_KEYS = ["zh-CN", "zh-TW", "en", "ja", "ko", "vi"] as const;
const HAKKA_VIOLET = "#6D4C9E";
const BASE_CATEGORY_KEYS = [
  "category.cn",
  "category.kr",
  "category.vi",
  "category.jp",
] as const;

const FIXED_DATE_ROWS = [
  { id: "hk-chunianjie", month: 1, day: 5 },
  { id: "hk-dingguang", month: 1, day: 6 },
  { id: "hk-meinong", month: 1, day: 9 },
  { id: "hk-shangdeng", month: 1, day: 11 },
  { id: "hk-gutian-long", month: 1, day: 15 },
  { id: "hk-puzhai", month: 1, day: 15 },
  { id: "hk-miaoli-long", month: 1, day: 15 },
  { id: "hk-liudui", month: 1, day: 15 },
  { id: "hk-guazhi", month: 1, day: 16 },
  { id: "hk-tianchuan", month: 1, day: 20 },
  { id: "hk-xuzhenjun", month: 1, day: 28 },
  { id: "hk-bogong", month: 2, day: 2 },
  { id: "hk-sanshan", month: 2, day: 25 },
  { id: "hk-wugu", month: 4, day: 26 },
  { id: "hk-qiyueban", month: 7, day: 14 },
  { id: "hk-yimin", month: 7, day: 20 },
  { id: "hk-pinganxi", month: 8, day: 2 },
  { id: "hk-zuodafu", month: 9, day: 11 },
  { id: "hk-wuxian", month: 9, day: 28 },
  { id: "hk-shiyuezhao", month: 10, day: 1 },
  { id: "hk-wanfu", month: 10, day: 15 },
  { id: "hk-runianjie", month: 12, day: 24 },
] as const;

const PACK_OFF = {
  packChaoshan: false,
  packMinnanTaiwan: false,
  packHakka: false,
  packGuangfu: false,
  packMindong: false,
  packZhenan: false,
  packJiangnan: false,
  packBuddhist: false,
  packDaoist: false,
} as const;

describe("Hakka regional folk pack", () => {
  it("contains exactly 22 festivals", () => {
    expect(HAKKA_FESTIVALS).toHaveLength(22);
  });

  it("uses independent pack accent #6D4C9E and category.hakka label", () => {
    expect(PACK_COLORS.hakka).toBe(HAKKA_VIOLET);
    expect(PACK_COLORS.hakka).not.toBe(PACK_COLORS.chaoshan);
    expect(PACK_COLORS.hakka).not.toBe(PACK_COLORS["minnan-taiwan"]);
    expect(PACK_COLORS.hakka).not.toBe(PACK_COLORS.buddhist);
    expect(PACK_COLORS.hakka).not.toBe(PACK_COLORS.daoist);
    for (const locale of LOCALES) {
      expect(t(locale, "category.hakka")).toBe(t(locale, "settings.packs.hakka"));
    }
    expect(t("zh-CN", "category.hakka")).toBe("客家");
    expect(t("zh-TW", "category.hakka")).toBe("客家");
    expect(t("en", "category.hakka")).toBe("Hakka");
    expect(t("ja", "category.hakka")).toBe("客家");
    expect(t("ko", "category.hakka")).toBe("객가");
    expect(t("vi", "category.hakka")).toBe("Khách Gia");
  });

  it("every entry has non-empty 6-locale titles, intros, hanzi, and unique local webp + credit", () => {
    const images = new Set<string>();
    for (const f of HAKKA_FESTIVALS) {
      expect(f.system).toBe("cn");
      expect(f.pack).toBe("hakka");
      expect(f.color).toBe(HAKKA_VIOLET);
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
      for (const loc of LOCALE_KEYS) {
        expect(f.titles[loc].trim().length, `${f.id} title ${loc}`).toBeGreaterThan(
          0,
        );
        expect(
          f.introductions[loc].trim().length,
          `${f.id} intro ${loc}`,
        ).toBeGreaterThan(40);
        expect(f.hanzi[loc].trim().length, `${f.id} hanzi ${loc}`).toBeGreaterThan(0);
      }
      const forbidden = new RegExp(["Lu", "nar"].join(""), "i");
      expect(f.titles.en).not.toMatch(forbidden);
      expect(f.introductions.en).not.toMatch(forbidden);
      for (const loc of ["ja", "ko", "vi"] as const) {
        expect(f.titles[loc]).not.toBe(f.titles.en);
        expect(f.introductions[loc]).not.toBe(f.introductions.en);
      }
      for (const system of ["cn", "kr", "vi", "jp"] as const) {
        const key = festivalCategoryMessageKey(f, system);
        expect(key).toBe("category.hakka");
        expect(BASE_CATEGORY_KEYS).not.toContain(key);
      }
    }
    expect(images.size).toBe(22);
  });

  it("pins all 22 fixed traditional dates", () => {
    for (const row of FIXED_DATE_ROWS) {
      const f = HAKKA_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
      expect(f!.solarTermIndex).toBeUndefined();
      expect(f!.flags?.lastDayOfMonth).toBeUndefined();
    }
  });

  it("hides Hakka festivals when packHakka is off (default)", () => {
    const g = toGregorian(
      { year: 2026, month: 1, day: 15, isLeapMonth: false },
      "cn",
    );
    const off = itemsForGregorianDate(
      g.date,
      "cn",
      "zh-CN",
      { ...DEFAULT_SETTINGS, calendarSystem: "cn", packHakka: false },
      [],
    );
    expect(off.some((i) => i.id.startsWith("hk-"))).toBe(false);
    expect(getActiveFestivals("cn", PACK_OFF)).toEqual(
      expect.not.arrayContaining(
        HAKKA_FESTIVALS.map((f) => expect.objectContaining({ id: f.id })),
      ),
    );
    expect(getActiveFestivals("cn", PACK_OFF)).toHaveLength(CHINESE_FESTIVALS.length);
  });

  it("shows Hakka festivals when packHakka is on", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packHakka: true,
      packGuangfu: false,
      packMindong: false,
    };
    expect(getActiveFestivals("cn", settings)).toHaveLength(
      CHINESE_FESTIVALS.length + 22,
    );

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
    expect(items.some((i) => i.id === "hk-puzhai")).toBe(true);
    expect(items.some((i) => i.id === "hk-gutian-long")).toBe(true);
    expect(items.some((i) => i.id === "hk-miaoli-long")).toBe(true);
    expect(items.some((i) => i.id === "hk-liudui")).toBe(true);
    const puzhai = items.find((i) => i.id === "hk-puzhai");
    expect(puzhai?.pack).toBe("hakka");
    expect(puzhai?.color).toBe(HAKKA_VIOLET);
    expect(puzhai?.introduction?.length).toBeGreaterThan(40);
    expect(puzhai?.image).toBe("/festivals/hk-puzhai.webp");
  });

  it("does not deduplicate overlapping dates with base Chinese festivals or other packs", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packHakka: true,
      packGuangfu: false,
      packMindong: false,
      packChaoshan: true,
      packMinnanTaiwan: true,
      showSolarTerms: true,
    };

    const yuanxiao = toGregorian(
      { year: 2026, month: 1, day: 15, isLeapMonth: false },
      "cn",
    );
    const yxItems = itemsForGregorianDate(
      yuanxiao.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(yxItems.some((i) => i.id === "cn-yuanxiao")).toBe(true);
    expect(yxItems.some((i) => i.id === "hk-puzhai")).toBe(true);
    expect(yxItems.some((i) => i.id === "mt-yuanxiao")).toBe(true);

    const sanshan = toGregorian(
      { year: 2026, month: 2, day: 25, isLeapMonth: false },
      "cn",
    );
    const ssItems = itemsForGregorianDate(
      sanshan.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(ssItems.some((i) => i.id === "cs-sanshan-1")).toBe(true);
    expect(ssItems.some((i) => i.id === "hk-sanshan")).toBe(true);

    const yimin = toGregorian(
      { year: 2026, month: 7, day: 20, isLeapMonth: false },
      "cn",
    );
    const ymItems = itemsForGregorianDate(
      yimin.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(ymItems.some((i) => i.id === "mt-yimin")).toBe(true);
    expect(ymItems.some((i) => i.id === "hk-yimin")).toBe(true);

    const xiaonian = toGregorian(
      { year: 2026, month: 12, day: 24, isLeapMonth: false },
      "cn",
    );
    const xnItems = itemsForGregorianDate(
      xiaonian.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(xnItems.some((i) => i.id === "cn-xiaonian-24")).toBe(true);
    expect(xnItems.some((i) => i.id === "hk-runianjie")).toBe(true);
    expect(xnItems.some((i) => i.id === "cs-shenshangtian")).toBe(true);
  });

  it("localizes sample Hakka titles for detail/search chrome", () => {
    const tianchuan = localizeFestival(
      HAKKA_FESTIVALS.find((f) => f.id === "hk-tianchuan")!,
      "zh-CN",
    );
    expect(tianchuan.title).toContain("天穿日");
    expect(tianchuan.image).toBe("/festivals/hk-tianchuan.webp");
    expect(tianchuan.introduction.length).toBeGreaterThan(40);
    expect(tianchuan.color).toBe(HAKKA_VIOLET);
    expect(tianchuan.pack).toBe("hakka");

    const yimin = localizeFestival(
      HAKKA_FESTIVALS.find((f) => f.id === "hk-yimin")!,
      "vi",
    );
    expect(yimin.title.length).toBeGreaterThan(0);
    expect(yimin.hanzi).toContain("義民");
  });
  it("defaults to disabled and stores valid Vietnamese Hán-Nôm titles", () => {
    expect(DEFAULT_SETTINGS.packHakka).toBe(false);
    for (const f of HAKKA_FESTIVALS) {
      expect(f.hanzi.vi, f.id).not.toMatch(/[A-Za-z]/);
    }
  });

  it("exports Hakka festivals to .ics with their own category and color only when enabled", () => {
    const base = exportToIcs([], "cn", { years: 1, fromYear: 2026 });
    expect(
      appendHakkaFestivalsToIcs(base, "cn", "zh-CN", { packHakka: false }, {
        years: 1,
        fromYear: 2026,
      }),
    ).toBe(base);

    for (const locale of LOCALES) {
      const ics = appendHakkaFestivalsToIcs(
        base,
        "cn",
        locale,
        { packHakka: true, hanziSideBySide: true },
        { years: 1, fromYear: 2026 },
      ).replace(/\r\n /g, "");
      const events = ics.split("BEGIN:VEVENT").slice(1);
      expect(events).toHaveLength(22);
      for (const f of HAKKA_FESTIVALS) {
        const matches = events.filter((e) => e.includes(`UID:${f.id}-`));
        expect(matches, f.id).toHaveLength(1);
        expect(matches[0]).toContain(`CATEGORIES:${t(locale, "category.hakka")}`);
        expect(matches[0]).toContain("X-FESTIVAL-PACK:hakka");
        expect(matches[0]).toContain(`X-APPLE-CALENDAR-COLOR:${HAKKA_VIOLET}`);
      }
      expect(ics.match(/END:VCALENDAR/g)).toHaveLength(1);
    }
  });
});
