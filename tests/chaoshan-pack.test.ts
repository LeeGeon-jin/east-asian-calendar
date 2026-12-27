import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CHAOSHAN_FESTIVALS,
  CHINESE_FESTIVALS,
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
  { id: "cs-shenluotian", month: 1, day: 4 },
  { id: "cs-renri", month: 1, day: 7 },
  { id: "cs-tiangong", month: 1, day: 9 },
  { id: "cs-yinglaoye", month: 1, day: 11 },
  { id: "cs-sanshan-1", month: 2, day: 25 },
  { id: "cs-taiyanggong", month: 3, day: 19 },
  { id: "cs-mazu", month: 3, day: 23 },
  { id: "cs-bogong", month: 3, day: 29 },
  { id: "cs-zhusheng", month: 4, day: 18 },
  { id: "cs-wugu", month: 6, day: 15 },
  { id: "cs-sanshan-2", month: 6, day: 25 },
  { id: "cs-kaigumen", month: 7, day: 1 },
  { id: "cs-chuhuayuan", month: 7, day: 7 },
  { id: "cs-shigu", month: 7, day: 15 },
  { id: "cs-baiyueniang", month: 8, day: 15 },
  { id: "cs-sanshan-3", month: 9, day: 25 },
  { id: "cs-shenshangtian", month: 12, day: 24 },
] as const;

describe("Chaoshan regional folk pack", () => {
  it("contains exactly 19 festivals", () => {
    expect(CHAOSHAN_FESTIVALS).toHaveLength(19);
  });

  it("every entry has non-empty 6-locale titles, intros, hanzi, and local webp + credit", () => {
    for (const f of CHAOSHAN_FESTIVALS) {
      expect(f.system).toBe("cn");
      expect(f.pack).toBe("chaoshan");
      expect(f.color).toBe(PACK_COLORS.chaoshan);
      expect(f.type).toBe("festival");
      expect(f.image).toBe(`/festivals/${f.id}.webp`);
      expect(f.imageCredit?.length ?? 0).toBeGreaterThan(0);
      expect(existsSync(path.join(PUBLIC, "festivals", `${f.id}.webp`)), f.id).toBe(
        true,
      );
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

  it("pins fixed traditional dates and Winter Solstice / last-day-of-month-7 rules", () => {
    for (const row of FIXED_DATE_ROWS) {
      const f = CHAOSHAN_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
      expect(f!.solarTermIndex).toBeUndefined();
      expect(f!.flags?.lastDayOfMonth).toBeUndefined();
    }

    const dongjie = CHAOSHAN_FESTIVALS.find((f) => f.id === "cs-dongjie");
    expect(dongjie?.solarTermIndex).toBe(18);
    expect(dongjie?.traditionalMonth).toBe(0);
    expect(dongjie?.traditionalDay).toBe(0);

    const guangumen = CHAOSHAN_FESTIVALS.find((f) => f.id === "cs-guangumen");
    expect(guangumen?.flags?.lastDayOfMonth).toBe(7);
    expect(guangumen?.traditionalMonth).toBe(7);
  });

  it("hides Chaoshan festivals when packChaoshan is off (default)", () => {
    const g = toGregorian(
      { year: 2026, month: 1, day: 11, isLeapMonth: false },
      "cn",
    );
    const off = itemsForGregorianDate(
      g.date,
      "cn",
      "zh-CN",
      { ...DEFAULT_SETTINGS, calendarSystem: "cn", packChaoshan: false },
      [],
    );
    expect(off.some((i) => i.id.startsWith("cs-"))).toBe(false);
    expect(
      getActiveFestivals("cn", {
        packChaoshan: false,
        packMinnanTaiwan: false,
        packHakka: false,
        packMindong: false,
        packBuddhist: false,
        packDaoist: false,
      }),
    ).toEqual(
      expect.not.arrayContaining(
        CHAOSHAN_FESTIVALS.map((f) => expect.objectContaining({ id: f.id })),
      ),
    );
    expect(
      getActiveFestivals("cn", {
        packChaoshan: false,
        packMinnanTaiwan: false,
        packHakka: false,
        packMindong: false,
        packBuddhist: false,
        packDaoist: false,
      }),
    ).toHaveLength(CHINESE_FESTIVALS.length);
  });

  it("shows Chaoshan festivals when packChaoshan is on", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packChaoshan: true,
    };
    expect(getActiveFestivals("cn", settings)).toHaveLength(
      CHINESE_FESTIVALS.length + 19,
    );

    const ying = toGregorian(
      { year: 2026, month: 1, day: 11, isLeapMonth: false },
      "cn",
    );
    const items = itemsForGregorianDate(
      ying.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(items.some((i) => i.id === "cs-yinglaoye")).toBe(true);
    expect(items.find((i) => i.id === "cs-yinglaoye")?.introduction?.length).toBeGreaterThan(
      40,
    );
    expect(items.find((i) => i.id === "cs-yinglaoye")?.image).toBe(
      "/festivals/cs-yinglaoye.webp",
    );
  });

  it("does not deduplicate overlapping dates with base Chinese festivals", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packChaoshan: true,
      showSolarTerms: true,
    };

    const qixi = toGregorian(
      { year: 2026, month: 7, day: 7, isLeapMonth: false },
      "cn",
    );
    const qixiItems = itemsForGregorianDate(
      qixi.date,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(qixiItems.some((i) => i.id === "cn-qixi")).toBe(true);
    expect(qixiItems.some((i) => i.id === "cs-chuhuayuan")).toBe(true);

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
    expect(zyItems.some((i) => i.id === "cs-shigu")).toBe(true);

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
    expect(zqItems.some((i) => i.id === "cs-baiyueniang")).toBe(true);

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
    expect(xnItems.some((i) => i.id === "cs-shenshangtian")).toBe(true);
  });

  it("aligns 冬节 with Winter Solstice and keeps solar-term entry alongside", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packChaoshan: true,
      showSolarTerms: true,
    };
    // 2026-12-22 is Winter Solstice in cn timezone.
    const items = itemsForGregorianDate(
      "2026-12-22",
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(items.some((i) => i.id === "cs-dongjie")).toBe(true);
    expect(items.some((i) => i.id === "st-dongzhi")).toBe(true);

    const offTerms = itemsForGregorianDate(
      "2026-12-22",
      "cn",
      "zh-CN",
      { ...settings, showSolarTerms: false },
      [],
    );
    expect(offTerms.some((i) => i.id === "cs-dongjie")).toBe(true);
    expect(offTerms.some((i) => i.id === "st-dongzhi")).toBe(false);

    expect(
      itemsForGregorianDate("2026-12-23", "cn", "zh-CN", settings, []).some(
        (i) => i.id === "cs-dongjie",
      ),
    ).toBe(false);
  });

  it("matches 关孤门 on the last day of traditional month 7 (29 or 30)", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packChaoshan: true,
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
      expect(items.some((i) => i.id === "cs-guangumen"), `${year} day ${len}`).toBe(
        true,
      );

      if (len === 30) {
        const day29 = toGregorian(
          { year, month: 7, day: 29, isLeapMonth: false },
          "cn",
        );
        expect(
          itemsForGregorianDate(day29.date, "cn", "zh-CN", settings, []).some(
            (i) => i.id === "cs-guangumen",
          ),
        ).toBe(false);
      } else {
        // Short month: day 30 does not exist — convert may throw or shift; use day 28.
        const day28 = toGregorian(
          { year, month: 7, day: 28, isLeapMonth: false },
          "cn",
        );
        expect(
          itemsForGregorianDate(day28.date, "cn", "zh-CN", settings, []).some(
            (i) => i.id === "cs-guangumen",
          ),
        ).toBe(false);
      }

      const trad = toTraditional(last.date, "cn");
      expect(trad.month).toBe(7);
      expect(trad.day).toBe(len);
    }
  });

  it("localizes sample Chaoshan titles for detail/search chrome", () => {
    const mazu = localizeFestival(
      CHAOSHAN_FESTIVALS.find((f) => f.id === "cs-mazu")!,
      "zh-CN",
    );
    expect(mazu.title).toBe("妈祖生");
    expect(mazu.image).toBe("/festivals/cs-mazu.webp");
    expect(mazu.introduction.length).toBeGreaterThan(40);

    const chu = localizeFestival(
      CHAOSHAN_FESTIVALS.find((f) => f.id === "cs-chuhuayuan")!,
      "vi",
    );
    expect(chu.title).toContain("vườn hoa");
    expect(chu.hanzi).toContain("出花園");
  });
});
