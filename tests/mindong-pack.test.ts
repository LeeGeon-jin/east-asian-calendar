import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CHAOSHAN_FESTIVALS,
  CHINESE_FESTIVALS,
  MINDONG_FESTIVALS,
  MINNAN_TAIWAN_FESTIVALS,
  PACK_COLORS,
  festivalCategoryMessageKey,
  getActiveFestivals,
  localizeFestival,
} from "@/data/festivals";
import {
  findNthStemDayOnOrAfter,
  getAutumnSheDay,
  getDayStemBranchHanzi,
  getMonthLength,
  getSolarTerms,
  toGregorian,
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

const FIXED_DATE_ROWS = [
  { id: "md-youshen", month: 1, day: 10 },
  { id: "md-baiming", month: 1, day: 12 },
  { id: "md-songdeng", month: 1, day: 13 },
  { id: "md-chenjinggu", month: 1, day: 15 },
  { id: "md-aojiujie", month: 1, day: 29 },
  { id: "md-huotong-eryueer", month: 2, day: 2 },
  { id: "md-baimazunwang", month: 2, day: 2 },
  { id: "md-chenwenlong", month: 2, day: 17 },
  { id: "md-wulinggong", month: 5, day: 5 },
  { id: "md-zuobanduan", month: 7, day: 15 },
  { id: "md-qitiandasheng", month: 7, day: 25 },
  { id: "md-baita-shaota", month: 8, day: 15 },
  { id: "md-chongyang-mazu", month: 9, day: 9 },
] as const;

const ENABLED = {
  ...DEFAULT_SETTINGS,
  calendarSystem: "cn" as const,
  packHakka: false,
  packGuangfu: false,
  packMindong: true,
  showSolarTerms: true,
};

describe("Mindong (闽东) regional folk pack", () => {
  it("contains exactly 17 festivals with independent pack identity", () => {
    expect(MINDONG_FESTIVALS).toHaveLength(17);
    expect(PACK_COLORS.mindong).toBe("#1B7A8C");
    const reserved = new Set([
      PACK_COLORS.chaoshan,
      PACK_COLORS["minnan-taiwan"],
      PACK_COLORS.buddhist,
      PACK_COLORS.daoist,
      "#6D4C9E",
      "#B8336A",
      "#FF375F",
      "#30D158",
      "#FF9F0A",
    ]);
    expect(reserved.has(PACK_COLORS.mindong)).toBe(false);
    for (const f of MINDONG_FESTIVALS) {
      expect(f.pack).toBe("mindong");
      expect(f.color).toBe(PACK_COLORS.mindong);
      expect(f.system).toBe("cn");
      expect(f.type).toBe("festival");
      expect(festivalCategoryMessageKey(f, "cn")).toBe("category.mindong");
      expect(festivalCategoryMessageKey(f, "jp")).not.toBe("category.jp");
    }
  });

  it("every entry has non-empty 6-locale titles, intros, hanzi, unique webp + credit", () => {
    const images = new Set<string>();
    for (const f of MINDONG_FESTIVALS) {
      expect(f.image).toBe(`/festivals/${f.id}.webp`);
      expect(f.imageCredit?.length ?? 0).toBeGreaterThan(0);
      expect(f.imageCredit).toMatch(/Wikimedia Commons/);
      const file = path.join(PUBLIC, "festivals", `${f.id}.webp`);
      expect(existsSync(file), f.id).toBe(true);
      expect(statSync(file).size, f.id).toBeGreaterThan(1000);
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
  });

  it("pins fixed traditional dates and solar-term / Chuxi / Autumn She rules", () => {
    for (const row of FIXED_DATE_ROWS) {
      const f = MINDONG_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
      expect(f!.solarTermIndex).toBeUndefined();
      expect(f!.flags?.nthHeavenlyStemOnOrAfterTerm).toBeUndefined();
      expect(f!.flags?.lastDayOfMonth12).toBeUndefined();
    }

    const boboguo = MINDONG_FESTIVALS.find((f) => f.id === "md-boboguo");
    expect(boboguo?.solarTermIndex).toBe(1);
    expect(boboguo?.traditionalMonth).toBe(0);

    const cuoci = MINDONG_FESTIVALS.find((f) => f.id === "md-cuoci");
    expect(cuoci?.solarTermIndex).toBe(18);
    expect(cuoci?.titles["zh-CN"]).toContain("搓");

    const fennian = MINDONG_FESTIVALS.find((f) => f.id === "md-fennian-zuosui");
    expect(fennian?.flags?.lastDayOfMonth12).toBe(true);
    expect(fennian?.traditionalMonth).toBe(12);

    const qiushe = MINDONG_FESTIVALS.find((f) => f.id === "md-qiushe-zuofu");
    expect(qiushe?.flags?.nthHeavenlyStemOnOrAfterTerm).toEqual({
      stem: "戊",
      n: 5,
      solarTermIndex: 9,
    });
  });

  it("computes Autumn She as the 5th 戊 day on or after 立秋 across years", () => {
    for (const year of [2023, 2024, 2025, 2026, 2027, 2028]) {
      const liqiu = getSolarTerms(year, "cn").find((t) => t.index === 9);
      expect(liqiu, String(year)).toBeTruthy();
      const she = getAutumnSheDay(year, "cn");
      expect(she >= liqiu!.date).toBe(true);
      expect(getDayStemBranchHanzi(she).startsWith("戊")).toBe(true);
      expect(findNthStemDayOnOrAfter(liqiu!.date, "戊", 5)).toBe(she);

      // Exactly five 戊 days from 立秋 through 秋社 (inclusive).
      let count = 0;
      let cursor = liqiu!.date;
      while (cursor <= she) {
        if (getDayStemBranchHanzi(cursor).startsWith("戊")) count += 1;
        if (cursor === she) break;
        const [y, m, d] = cursor.split("-").map(Number);
        const next = new Date(Date.UTC(y!, m! - 1, d! + 1));
        cursor = next.toISOString().slice(0, 10);
      }
      expect(count, String(year)).toBe(5);
    }
  });

  it("hides Mindong festivals when packMindong is off (default)", () => {
    const g = toGregorian(
      { year: 2026, month: 1, day: 10, isLeapMonth: false },
      "cn",
    );
    const off = itemsForGregorianDate(
      g.date,
      "cn",
      "zh-CN",
      { ...DEFAULT_SETTINGS, calendarSystem: "cn", packMindong: false },
      [],
    );
    expect(off.some((i) => i.id.startsWith("md-"))).toBe(false);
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

  it("shows Mindong festivals when packMindong is on", () => {
    expect(getActiveFestivals("cn", ENABLED)).toHaveLength(
      CHINESE_FESTIVALS.length + 17,
    );
    const youshen = toGregorian(
      { year: 2026, month: 1, day: 10, isLeapMonth: false },
      "cn",
    );
    const items = itemsForGregorianDate(
      youshen.date,
      "cn",
      "zh-CN",
      ENABLED,
      [],
    );
    expect(items.some((i) => i.id === "md-youshen")).toBe(true);
    expect(items.find((i) => i.id === "md-youshen")?.color).toBe(
      PACK_COLORS.mindong,
    );
  });

  it("does not deduplicate overlaps with base calendars or other packs", () => {
    const settings = {
      ...ENABLED,
      packChaoshan: true,
      packMinnanTaiwan: true,
      packHakka: false,
      packGuangfu: false,
    };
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
    expect(items.some((i) => i.id === "cn-yuanxiao")).toBe(true);
    expect(items.some((i) => i.id === "md-chenjinggu")).toBe(true);

    const eryueer = toGregorian(
      { year: 2026, month: 2, day: 2, isLeapMonth: false },
      "cn",
    );
    const e2 = itemsForGregorianDate(eryueer.date, "cn", "zh-CN", settings, []);
    expect(e2.some((i) => i.id === "md-huotong-eryueer")).toBe(true);
    expect(e2.some((i) => i.id === "md-baimazunwang")).toBe(true);

    expect(CHAOSHAN_FESTIVALS.some((f) => f.id.startsWith("md-"))).toBe(false);
    expect(MINNAN_TAIWAN_FESTIVALS.some((f) => f.id.startsWith("md-"))).toBe(
      false,
    );
  });

  it("resolves Search → EventDetailSheet Gregorian dates for all 17 entries", () => {
    const anchor = "2026-06-15";
    for (const f of MINDONG_FESTIVALS) {
      const ymd = gregorianYmdForFestivalEntry(f, anchor, "cn");
      expect(ymd, f.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const open = searchDetailOpenForFestival(f, anchor, "cn");
      expect(open).toEqual({ kind: "festival", id: f.id, ymd });
      const items = itemsForGregorianDate(ymd!, "cn", "zh-CN", ENABLED, []);
      expect(
        items.some((i) => i.id === f.id),
        `${f.id} on ${ymd}`,
      ).toBe(true);
    }

    const boboguo = MINDONG_FESTIVALS.find((f) => f.id === "md-boboguo")!;
    const qingming = getSolarTerms(2026, "cn").find((t) => t.index === 1)!;
    expect(gregorianYmdForFestivalEntry(boboguo, anchor, "cn")).toBe(
      qingming.date,
    );

    const cuoci = MINDONG_FESTIVALS.find((f) => f.id === "md-cuoci")!;
    const dongzhi = getSolarTerms(2026, "cn").find((t) => t.index === 18)!;
    expect(gregorianYmdForFestivalEntry(cuoci, anchor, "cn")).toBe(dongzhi.date);

    const qiushe = MINDONG_FESTIVALS.find((f) => f.id === "md-qiushe-zuofu")!;
    expect(gregorianYmdForFestivalEntry(qiushe, anchor, "cn")).toBe(
      getAutumnSheDay(2026, "cn"),
    );

    const fennian = MINDONG_FESTIVALS.find((f) => f.id === "md-fennian-zuosui")!;
    const len = getMonthLength(2026, 12, false, "cn");
    const chuxi = toGregorian(
      { year: 2026, month: 12, day: len, isLeapMonth: false },
      "cn",
    ).date;
    expect(gregorianYmdForFestivalEntry(fennian, "2026-12-01", "cn")).toBe(
      chuxi,
    );
  });

  it("pack category labels match Settings → 节日 pack names", () => {
    for (const locale of LOCALES) {
      expect(t(locale, "category.mindong")).toBe(
        t(locale, "settings.packs.mindong"),
      );
    }
    expect(t("zh-CN", "settings.packs.mindong")).toBe("闽东");
    expect(t("zh-TW", "settings.packs.mindong")).toBe("閩東");
    expect(t("en", "settings.packs.mindong")).toBe("Min Dong");
    expect(t("ja", "settings.packs.mindong")).toBe("閩東");
    expect(t("ko", "settings.packs.mindong")).toBe("민동");
    expect(t("vi", "settings.packs.mindong")).toBe("Mân Đông");
  });

  it("localizes a sample Mindong title for detail chrome", () => {
    const aojiu = localizeFestival(
      MINDONG_FESTIVALS.find((f) => f.id === "md-aojiujie")!,
      "zh-CN",
    );
    expect(aojiu.title).toContain("拗九");
    expect(aojiu.image).toBe("/festivals/md-aojiujie.webp");
    expect(aojiu.introduction.length).toBeGreaterThan(40);
  });
});
