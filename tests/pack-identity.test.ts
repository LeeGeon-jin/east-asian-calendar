import { describe, expect, it } from "vitest";
import {
  CHAOSHAN_FESTIVALS,
  MINNAN_TAIWAN_FESTIVALS,
  JIANGNAN_FESTIVALS,
  HAKKA_FESTIVALS,
  GUANGFU_FESTIVALS,
  MINDONG_FESTIVALS,
  ZHENAN_FESTIVALS,
  PACK_COLORS,
  festivalAccentColor,
  festivalCategoryMessageKey,
  getActiveFestivals,
  packCategoryMessageKey,
} from "@/data/festivals";
import {
  formatEventFormLabel,
  toGregorian,
  type CalendarSystem,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";
import { LOCALES, t } from "@/i18n";

const SYSTEMS: CalendarSystem[] = ["cn", "kr", "vi", "jp"];
const BASE_CATEGORY_KEYS = [
  "category.cn",
  "category.kr",
  "category.vi",
  "category.jp",
] as const;

const ENABLED = {
  ...DEFAULT_SETTINGS,
  packChaoshan: true,
  packMinnanTaiwan: true,
  packHakka: true,
  packGuangfu: true,
  packMindong: true,
  packZhenan: true,
  packJiangnan: true,
};

describe("expansion pack identity", () => {
  it("stamps every Chaoshan / Minnan·Taiwan / Hakka / Guangfu / Mindong / Zhenan / Jiangnan entry with its own pack id", () => {
    expect(CHAOSHAN_FESTIVALS.length).toBeGreaterThan(0);
    expect(MINNAN_TAIWAN_FESTIVALS.length).toBeGreaterThan(0);
    expect(JIANGNAN_FESTIVALS.length).toBeGreaterThan(0);
    expect(HAKKA_FESTIVALS.length).toBeGreaterThan(0);
    expect(GUANGFU_FESTIVALS.length).toBeGreaterThan(0);
    expect(MINDONG_FESTIVALS.length).toBeGreaterThan(0);
    expect(ZHENAN_FESTIVALS.length).toBeGreaterThan(0);
    for (const f of CHAOSHAN_FESTIVALS) {
      expect(f.pack).toBe("chaoshan");
    }
    for (const f of MINNAN_TAIWAN_FESTIVALS) {
      expect(f.pack).toBe("minnan-taiwan");
    }
    for (const f of JIANGNAN_FESTIVALS) {
      expect(f.pack).toBe("jiangnan");
    }
    for (const f of HAKKA_FESTIVALS) {
      expect(f.pack).toBe("hakka");
    }
    for (const f of GUANGFU_FESTIVALS) {
      expect(f.pack).toBe("guangfu");
    }
    for (const f of MINDONG_FESTIVALS) {
      expect(f.pack).toBe("mindong");
    }
    for (const f of ZHENAN_FESTIVALS) {
      expect(f.pack).toBe("zhenan");
    }
  });

  it("uses distinct pack accent colors, separate from base regional accents", () => {
    const baseAccents = new Set(["#FF375F", "#30D158", "#FF9F0A"]);
    expect(PACK_COLORS.chaoshan).not.toEqual(PACK_COLORS["minnan-taiwan"]);
    expect(PACK_COLORS.jiangnan).toBe("#5B7B3A");
    expect(PACK_COLORS.hakka).toBe("#6D4C9E");
    expect(PACK_COLORS.guangfu).toBe("#B8336A");
    expect(PACK_COLORS.mindong).toBe("#1B7A8C");
    expect(PACK_COLORS.zhenan).toBe("#2B4C7E");
    expect(PACK_COLORS.jiangnan).not.toEqual(PACK_COLORS.chaoshan);
    expect(PACK_COLORS.jiangnan).not.toEqual(PACK_COLORS["minnan-taiwan"]);
    expect(PACK_COLORS.jiangnan).not.toEqual(PACK_COLORS.hakka);
    expect(PACK_COLORS.jiangnan).not.toEqual(PACK_COLORS.guangfu);
    expect(PACK_COLORS.jiangnan).not.toEqual(PACK_COLORS.mindong);
    expect(PACK_COLORS.jiangnan).not.toEqual(PACK_COLORS.zhenan);
    expect(PACK_COLORS.zhenan).not.toEqual(PACK_COLORS.chaoshan);
    expect(PACK_COLORS.hakka).not.toEqual(PACK_COLORS.chaoshan);
    expect(PACK_COLORS.hakka).not.toEqual(PACK_COLORS["minnan-taiwan"]);
    expect(PACK_COLORS.hakka).not.toEqual(PACK_COLORS.guangfu);
    expect(PACK_COLORS.hakka).not.toEqual(PACK_COLORS.mindong);
    expect(PACK_COLORS.guangfu).not.toEqual(PACK_COLORS.mindong);
    expect(PACK_COLORS.hakka).not.toEqual(PACK_COLORS.buddhist);
    expect(PACK_COLORS.hakka).not.toEqual(PACK_COLORS.daoist);
    expect(PACK_COLORS.mindong).not.toEqual(PACK_COLORS.chaoshan);
    expect(PACK_COLORS.mindong).not.toEqual(PACK_COLORS["minnan-taiwan"]);
    expect(PACK_COLORS.mindong).not.toEqual(PACK_COLORS.buddhist);
    expect(PACK_COLORS.mindong).not.toEqual(PACK_COLORS.daoist);
    expect(PACK_COLORS.zhenan).not.toEqual(PACK_COLORS.mindong);
    expect(PACK_COLORS.zhenan).not.toEqual(PACK_COLORS.chaoshan);
    expect(PACK_COLORS.zhenan).not.toEqual(PACK_COLORS["minnan-taiwan"]);
    expect(PACK_COLORS.zhenan).not.toEqual(PACK_COLORS.hakka);
    expect(PACK_COLORS.zhenan).not.toEqual(PACK_COLORS.guangfu);
    expect(PACK_COLORS.zhenan).not.toEqual(PACK_COLORS.buddhist);
    expect(PACK_COLORS.zhenan).not.toEqual(PACK_COLORS.daoist);
    expect(baseAccents.has(PACK_COLORS.chaoshan)).toBe(false);
    expect(baseAccents.has(PACK_COLORS["minnan-taiwan"])).toBe(false);
    expect(baseAccents.has(PACK_COLORS.jiangnan)).toBe(false);
    expect(baseAccents.has(PACK_COLORS.hakka)).toBe(false);
    expect(baseAccents.has(PACK_COLORS.guangfu)).toBe(false);
    expect(baseAccents.has(PACK_COLORS.mindong)).toBe(false);
    expect(baseAccents.has(PACK_COLORS.zhenan)).toBe(false);

    for (const f of CHAOSHAN_FESTIVALS) {
      expect(f.color).toBe(PACK_COLORS.chaoshan);
      expect(festivalAccentColor(f)).toBe(PACK_COLORS.chaoshan);
    }
    for (const f of MINNAN_TAIWAN_FESTIVALS) {
      expect(f.color).toBe(PACK_COLORS["minnan-taiwan"]);
      expect(festivalAccentColor(f)).toBe(PACK_COLORS["minnan-taiwan"]);
    }
    for (const f of JIANGNAN_FESTIVALS) {
      expect(f.color).toBe(PACK_COLORS.jiangnan);
      expect(festivalAccentColor(f)).toBe(PACK_COLORS.jiangnan);
    }
    for (const f of HAKKA_FESTIVALS) {
      expect(f.color).toBe(PACK_COLORS.hakka);
      expect(festivalAccentColor(f)).toBe(PACK_COLORS.hakka);
    }
    for (const f of GUANGFU_FESTIVALS) {
      expect(f.color).toBe(PACK_COLORS.guangfu);
      expect(festivalAccentColor(f)).toBe(PACK_COLORS.guangfu);
    }
    for (const f of MINDONG_FESTIVALS) {
      expect(f.color).toBe(PACK_COLORS.mindong);
      expect(festivalAccentColor(f)).toBe(PACK_COLORS.mindong);
    }
    for (const f of ZHENAN_FESTIVALS) {
      expect(f.color).toBe(PACK_COLORS.zhenan);
      expect(festivalAccentColor(f)).toBe(PACK_COLORS.zhenan);
    }
  });

  it("resolves Calendar-row labels to pack names — never base regional labels", () => {
    for (const system of SYSTEMS) {
      for (const f of CHAOSHAN_FESTIVALS) {
        const key = festivalCategoryMessageKey(f, system);
        expect(key).toBe("category.chaoshan");
        expect(BASE_CATEGORY_KEYS).not.toContain(key);
      }
      for (const f of MINNAN_TAIWAN_FESTIVALS) {
        const key = festivalCategoryMessageKey(f, system);
        expect(key).toBe("category.minnanTaiwan");
        expect(BASE_CATEGORY_KEYS).not.toContain(key);
      }
      for (const f of JIANGNAN_FESTIVALS) {
        const key = festivalCategoryMessageKey(f, system);
        expect(key).toBe("category.jiangnan");
        expect(BASE_CATEGORY_KEYS).not.toContain(key);
      }
      for (const f of HAKKA_FESTIVALS) {
        const key = festivalCategoryMessageKey(f, system);
        expect(key).toBe("category.hakka");
        expect(BASE_CATEGORY_KEYS).not.toContain(key);
      }
      for (const f of GUANGFU_FESTIVALS) {
        const key = festivalCategoryMessageKey(f, system);
        expect(key).toBe("category.guangfu");
        expect(BASE_CATEGORY_KEYS).not.toContain(key);
      }
      for (const f of MINDONG_FESTIVALS) {
        const key = festivalCategoryMessageKey(f, system);
        expect(key).toBe("category.mindong");
        expect(BASE_CATEGORY_KEYS).not.toContain(key);
      }
      for (const f of ZHENAN_FESTIVALS) {
        const key = festivalCategoryMessageKey(f, system);
        expect(key).toBe("category.zhenan");
        expect(BASE_CATEGORY_KEYS).not.toContain(key);
      }
    }
  });

  it("pack category labels match Settings → 节日 pack names in all 6 locales", () => {
    for (const locale of LOCALES) {
      expect(t(locale, "category.chaoshan")).toBe(
        t(locale, "settings.packs.chaoshan"),
      );
      expect(t(locale, "category.minnanTaiwan")).toBe(
        t(locale, "settings.packs.minnanTaiwan"),
      );
      expect(t(locale, "category.jiangnan")).toBe(
        t(locale, "settings.packs.jiangnan"),
      );
      expect(t(locale, "category.hakka")).toBe(
        t(locale, "settings.packs.hakka"),
      );
      expect(t(locale, "category.guangfu")).toBe(
        t(locale, "settings.packs.guangfu"),
      );
      expect(t(locale, "category.mindong")).toBe(
        t(locale, "settings.packs.mindong"),
      );
      expect(t(locale, "category.zhenan")).toBe(
        t(locale, "settings.packs.zhenan"),
      );
      expect(t(locale, "category.buddhist")).toBe(
        t(locale, "settings.packs.buddhist"),
      );
      expect(t(locale, "category.daoist")).toBe(
        t(locale, "settings.packs.daoist"),
      );
      expect(t(locale, "category.ethnic")).toBe(
        t(locale, "settings.packs.ethnic"),
      );
    }
  });

  it("formatEventFormLabel never yields base regional names for pack festivals", () => {
    const sampleCs = CHAOSHAN_FESTIVALS[0]!;
    const sampleMt = MINNAN_TAIWAN_FESTIVALS[0]!;
    const sampleJn = JIANGNAN_FESTIVALS[0]!;
    const sampleHk = HAKKA_FESTIVALS[0]!;
    const sampleGf = GUANGFU_FESTIVALS[0]!;
    const sampleMd = MINDONG_FESTIVALS[0]!;
    const sampleZn = ZHENAN_FESTIVALS[0]!;
    for (const system of SYSTEMS) {
      for (const locale of LOCALES) {
        for (const sideBySide of [false, true] as const) {
          for (const f of [
            sampleCs,
            sampleMt,
            sampleHk,
            sampleGf,
            sampleMd,
            sampleZn,
            sampleJn,
          ]) {
            const key = festivalCategoryMessageKey(f, system);
            const label = formatEventFormLabel(
              key,
              t(locale, key),
              locale,
              sideBySide,
            );
            // Must not be any of the four base regional calendar labels
            // (with or without side-by-side Hanzi pairing).
            for (const baseKey of BASE_CATEGORY_KEYS) {
              const basePrimary = t(locale, baseKey);
              const baseLabel = formatEventFormLabel(
                baseKey,
                basePrimary,
                locale,
                sideBySide,
              );
              expect(label).not.toBe(basePrimary);
              expect(label).not.toBe(baseLabel);
            }
            // Must contain the pack's own Settings name
            const packPrimary = t(locale, key);
            expect(label).toContain(packPrimary);
          }
        }
      }
    }
  });

  it("DayItem carries pack id + pack accent on every base calendar system", () => {
    // 出花园 · 生公婆母 — Chaoshan month 7 day 7
    // Pick a Gregorian date that lands on traditional 7/7 for cn (and works
    // as a representative lookup across systems via festival list color).
    for (const system of SYSTEMS) {
      const active = getActiveFestivals(system, ENABLED);
      const cs = active.find((f) => f.id === "cs-chuhuayuan");
      const mt = active.find((f) => f.id === "mt-jieshen");
      const jn = active.find((f) => f.id === "jn-jielutou");
      const hk = active.find((f) => f.id === "hk-tianchuan");
      const gf = active.find((f) => f.id === "gf-kainian");
      const md = active.find((f) => f.id === "md-cuoci");
      const zn = active.find((f) => f.id === "zn-jiecaifan");
      expect(cs?.pack).toBe("chaoshan");
      expect(mt?.pack).toBe("minnan-taiwan");
      expect(jn?.pack).toBe("jiangnan");
      expect(hk?.pack).toBe("hakka");
      expect(gf?.pack).toBe("guangfu");
      expect(md?.pack).toBe("mindong");
      expect(zn?.pack).toBe("zhenan");
      expect(cs?.color).toBe(PACK_COLORS.chaoshan);
      expect(mt?.color).toBe(PACK_COLORS["minnan-taiwan"]);
      expect(jn?.color).toBe(PACK_COLORS.jiangnan);
      expect(hk?.color).toBe(PACK_COLORS.hakka);
      expect(gf?.color).toBe(PACK_COLORS.guangfu);
      expect(md?.color).toBe(PACK_COLORS.mindong);
      expect(zn?.color).toBe(PACK_COLORS.zhenan);
    }

    // Concrete DayItem color/pack for Chaoshan 出花园 on traditional 7/7.
    const qixi = toGregorian(
      { year: 2026, month: 7, day: 7, isLeapMonth: false },
      "cn",
    );
    const items = itemsForGregorianDate(
      qixi.date,
      "cn",
      "zh-CN",
      ENABLED,
      [],
    );
    const chuhuayuan = items.find((i) => i.id === "cs-chuhuayuan");
    expect(chuhuayuan).toBeTruthy();
    expect(chuhuayuan!.pack).toBe("chaoshan");
    expect(chuhuayuan!.color).toBe(PACK_COLORS.chaoshan);

    const jieshen = toGregorian(
      { year: 2026, month: 1, day: 4, isLeapMonth: false },
      "cn",
    );
    const mtItems = itemsForGregorianDate(
      jieshen.date,
      "cn",
      "zh-CN",
      ENABLED,
      [],
    );
    const jieshenItem = mtItems.find((i) => i.id === "mt-jieshen");
    expect(jieshenItem).toBeTruthy();
    expect(jieshenItem!.pack).toBe("minnan-taiwan");
    expect(jieshenItem!.color).toBe(PACK_COLORS["minnan-taiwan"]);
  });

  it("packCategoryMessageKey stays extensible for zhenan / jiangnan / hakka / mindong / buddhist / daoist / ethnic", () => {
    expect(packCategoryMessageKey("jiangnan")).toBe("category.jiangnan");
    expect(packCategoryMessageKey("hakka")).toBe("category.hakka");
    expect(packCategoryMessageKey("mindong")).toBe("category.mindong");
    expect(packCategoryMessageKey("zhenan")).toBe("category.zhenan");
    expect(packCategoryMessageKey("buddhist")).toBe("category.buddhist");
    expect(packCategoryMessageKey("daoist")).toBe("category.daoist");
    expect(packCategoryMessageKey("ethnic")).toBe("category.ethnic");
    expect(PACK_COLORS.jiangnan).toBe("#5B7B3A");
    expect(PACK_COLORS.hakka).toBe("#6D4C9E");
    expect(PACK_COLORS.guangfu).toBe("#B8336A");
    expect(PACK_COLORS.mindong).toBe("#1B7A8C");
    expect(PACK_COLORS.zhenan).toBe("#2B4C7E");
    expect(PACK_COLORS.buddhist).toBe("#C99716");
    expect(PACK_COLORS.daoist).toBe("#0F8A6B");
    expect(PACK_COLORS.ethnic).toBeTruthy();
    const reserved = new Set([
      PACK_COLORS.chaoshan,
      PACK_COLORS["minnan-taiwan"],
      PACK_COLORS.jiangnan,
      PACK_COLORS.hakka,
      PACK_COLORS.guangfu,
      PACK_COLORS.mindong,
      PACK_COLORS.zhenan,
      "#FF375F",
      "#30D158",
      "#FF9F0A",
    ]);
    expect(reserved.has(PACK_COLORS.buddhist)).toBe(false);
    expect(reserved.has(PACK_COLORS.daoist)).toBe(false);
    expect(reserved.has(PACK_COLORS.ethnic)).toBe(false);
  });
});
