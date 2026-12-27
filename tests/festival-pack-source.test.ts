import { describe, expect, it } from "vitest";
import {
  BUDDHIST_FESTIVALS,
  PACK_COLORS,
  festivalAccentColor,
  festivalCategoryMessageKey,
  localizeFestival,
  packCategoryMessageKey,
} from "@/data/festivals";
import { LOCALES, t } from "@/i18n";
import {
  formatEventFormLabel,
  getMonthLength,
  toGregorian,
  type CalendarSystem,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";
import { exportColoredMarkdown } from "@/lib/export/markdown";

const SYSTEMS: CalendarSystem[] = ["cn", "kr", "vi", "jp"];
const BASE_CATEGORY_KEYS = [
  "category.cn",
  "category.kr",
  "category.vi",
  "category.jp",
] as const;
const GOLD = "#C99716";

const ENABLED = {
  ...DEFAULT_SETTINGS,
  packBuddhist: true,
  packChaoshan: true,
  packMinnanTaiwan: true,
  packHakka: false,
  packJiangnan: false,
};

describe("Mahayana Buddhist pack identity on the unified registry", () => {
  it("stamps every Buddhist entry with pack id and saffron accent", () => {
    expect(BUDDHIST_FESTIVALS).toHaveLength(31);
    expect(PACK_COLORS.buddhist).toBe(GOLD);
    expect(packCategoryMessageKey("buddhist")).toBe("category.buddhist");
    for (const f of BUDDHIST_FESTIVALS) {
      expect(f.pack, f.id).toBe("buddhist");
      expect(f.color, f.id).toBe(GOLD);
      expect(festivalAccentColor(f), f.id).toBe(GOLD);
      expect(localizeFestival(f, "zh-CN").color).toBe(GOLD);
    }
  });

  it("resolves Calendar-row labels to 大乘佛教 under every base calendar", () => {
    for (const system of SYSTEMS) {
      for (const f of BUDDHIST_FESTIVALS) {
        const key = festivalCategoryMessageKey(f, system);
        expect(key).toBe("category.buddhist");
        expect(BASE_CATEGORY_KEYS).not.toContain(key);
      }
    }

    for (const locale of LOCALES) {
      expect(t(locale, "category.buddhist")).toBe(
        t(locale, "settings.packs.buddhist"),
      );
    }
  });

  it(
    "DayItem and markdown export keep the independent pack label and color",
    // 4 systems × 31 festivals × 6 locales exceeds the default 5s budget
    // when the suite runs under parallel load.
    { timeout: 20_000 },
    () => {
    for (const system of SYSTEMS) {
      for (const f of BUDDHIST_FESTIVALS) {
        const year = 2027;
        const day = f.flags.lastDayOfMonth
          ? getMonthLength(year, f.traditionalMonth, false, system)
          : f.traditionalDay;
        const g = toGregorian(
          { year, month: f.traditionalMonth, day, isLeapMonth: false },
          system,
        );
        const items = itemsForGregorianDate(
          g.date,
          system,
          "zh-CN",
          ENABLED,
          [],
        );
        const item = items.find((i) => i.id === f.id);
        expect(item, `${system} ${f.id}`).toBeTruthy();
        expect(item!.pack).toBe("buddhist");
        expect(item!.color).toBe(GOLD);

        for (const locale of LOCALES) {
          for (const sideBySide of [false, true] as const) {
            const key = festivalCategoryMessageKey(f, system);
            const label = formatEventFormLabel(
              key,
              t(locale, key),
              locale,
              sideBySide,
            );
            expect(label).toContain(t(locale, "category.buddhist"));
            for (const baseKey of BASE_CATEGORY_KEYS) {
              expect(label).not.toBe(t(locale, baseKey));
              expect(label).not.toBe(
                formatEventFormLabel(
                  baseKey,
                  t(locale, baseKey),
                  locale,
                  sideBySide,
                ),
              );
            }
          }

          const md = exportColoredMarkdown(
            g.date,
            [{ date: g.date, title: g.date, items: [item!] }],
            { locale, hanziSideBySide: false },
          );
          expect(md).toContain(`>${t(locale, "category.buddhist")}</span>`);
          expect(md).toContain(`color:${GOLD}`);
        }
      }
    }
  },
  );
});
