import { describe, expect, it } from "vitest";
import buddhist from "@/data/festivals/buddhist.json";
import {
  BUDDHIST_FESTIVALS,
  CHAOSHAN_FESTIVALS,
  CHINESE_FESTIVALS,
  JAPANESE_FESTIVALS,
  KOREAN_FESTIVALS,
  MINNAN_TAIWAN_FESTIVALS,
  SOLAR_TERM_FESTIVALS,
  VIETNAMESE_FESTIVALS,
  localizeFestival,
} from "@/data/festivals";
import { t } from "@/i18n";
import { getMonthLength, toGregorian } from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";
import { exportColoredMarkdown } from "@/lib/export/markdown";
import { FESTIVAL_PACKS, resolveFestivalSource } from "@/lib/festival-source";

const systems = ["cn", "vi", "kr", "jp"] as const;
const expected = {
  "zh-CN": { plain: "大乘佛教", side: "大乘佛教" },
  "zh-TW": { plain: "大乘佛教", side: "大乘佛教" },
  vi: { plain: "Phật giáo Đại thừa", side: "Phật giáo Đại thừa · 佛教大乘" },
  ko: { plain: "대승불교", side: "대승불교 · 大乘佛教" },
  ja: { plain: "大乗仏教", side: "大乗仏教" },
  en: { plain: "Mahayana Buddhism", side: "Mahayana Buddhism · 大乘佛教" },
} as const;
const locales = Object.keys(expected) as Array<keyof typeof expected>;
const GOLD = "#C99716";

describe("independent expansion pack identity", () => {
  it("stores an independent pack identity and shared accent on every Buddhist entry", () => {
    expect(buddhist).toHaveLength(31);
    for (const f of buddhist) {
      expect(f.pack, f.id).toBe("buddhist");
      expect(f.color, f.id).toBe(GOLD);
    }
    const baseColors = new Set(
      [
        ...CHINESE_FESTIVALS,
        ...VIETNAMESE_FESTIVALS,
        ...KOREAN_FESTIVALS,
        ...JAPANESE_FESTIVALS,
      ].map((f) => f.color.toUpperCase()),
    );
    expect(baseColors.has(GOLD)).toBe(false);
    expect(new Set(Object.values(FESTIVAL_PACKS).map((p) => p.color)).size).toBe(3);
  });

  for (const system of systems) {
    it(`resolves every Buddhist festival to its own pack under the ${system} calendar`, () => {
      const settings = {
        ...DEFAULT_SETTINGS,
        calendarSystem: system,
        packBuddhist: true,
        packChaoshan: true,
        packMinnanTaiwan: true,
      };
      for (const f of BUDDHIST_FESTIVALS) {
        const year = 2027;
        const day = f.flags.lastDayOfMonth
          ? getMonthLength(year, f.traditionalMonth, false, system)
          : f.traditionalDay;
        const g = toGregorian(
          { year, month: f.traditionalMonth, day, isLeapMonth: false },
          system,
        );
        const items = itemsForGregorianDate(g.date, system, "zh-CN", settings, []);
        for (const locale of locales) {
          const item = items.find((i) => i.id === f.id);
          expect(item, `${system} ${locale} ${f.id}`).toBeDefined();
          expect(item!.color).toBe(GOLD);
          expect(localizeFestival(f, locale).color).toBe(GOLD);

          for (const sideBySide of [false, true]) {
            const label = sideBySide ? expected[locale].side : expected[locale].plain;
            for (const input of [
              { item, festival: f },
              { item },
              { festival: f },
            ]) {
              const resolved = resolveFestivalSource({
                ...input,
                system,
                locale,
                sideBySide,
              });
              expect(resolved).toEqual({ label, color: GOLD, pack: "buddhist" });
              expect(resolved.label).not.toBe(t(locale, `category.${system}`));
            }
          }

          const md = exportColoredMarkdown(
            g.date,
            [{ date: g.date, title: g.date, items: [item!] }],
            { locale, hanziSideBySide: true },
          );
          expect(md).toContain(`>${expected[locale].side}</span>`);
          expect(md).toContain(`color:${GOLD}`);
        }
      }
    });

    it(`keeps regional packs and base festivals distinct under the ${system} calendar`, () => {
      const settings = {
        ...DEFAULT_SETTINGS,
        calendarSystem: system,
        packBuddhist: true,
        packChaoshan: true,
        packMinnanTaiwan: true,
      };
      const regional = [
        { entries: CHAOSHAN_FESTIVALS, pack: "chaoshan" as const, label: "潮汕" },
        {
          entries: MINNAN_TAIWAN_FESTIVALS,
          pack: "minnanTaiwan" as const,
          label: "闽南·台湾",
        },
      ];
      for (const group of regional) {
        for (const f of group.entries) {
          expect(f.pack).toBe(group.pack);
          expect(
            resolveFestivalSource({
              festival: f,
              system,
              locale: "zh-CN",
              sideBySide: false,
            }),
          ).toEqual({
            label: group.label,
            color: FESTIVAL_PACKS[group.pack].color,
            pack: group.pack,
          });
        }
      }

      const g = toGregorian(
        { year: 2027, month: 1, day: 1, isLeapMonth: false },
        system,
      );
      const items = itemsForGregorianDate(g.date, system, "zh-CN", settings, []);
      const base = items.find(
        (i) =>
          i.kind === "festival" &&
          "system" in i.source &&
          !i.source.pack,
      );
      expect(base).toBeDefined();
      expect(
        resolveFestivalSource({
          item: base,
          system,
          locale: "zh-CN",
          sideBySide: false,
        }),
      ).toEqual({
        label: t("zh-CN", `category.${system}`),
        color: base!.color,
      });

      expect(
        resolveFestivalSource({
          festival: SOLAR_TERM_FESTIVALS[0],
          system,
          locale: "zh-CN",
          sideBySide: false,
        }).label,
      ).toBe(t("zh-CN", "category.solarTerm"));
      expect(
        resolveFestivalSource({
          isUser: true,
          system,
          locale: "zh-CN",
          sideBySide: false,
        }).label,
      ).toBe(t("zh-CN", "category.user"));
    });
  }
});
