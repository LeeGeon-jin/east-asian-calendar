import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  JAPANESE_FESTIVALS,
  KOREAN_FESTIVALS,
  VIETNAMESE_FESTIVALS,
  localizeFestival,
} from "@/data/festivals";
import { formatFestivalTitle, toGregorian } from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";

const PUBLIC = path.resolve(__dirname, "../public");

const VI_NEW = [
  { id: "vn-thantai", month: 1, day: 10 },
  { id: "vn-phatdan", month: 4, day: 15 },
  { id: "vn-trungthap", month: 10, day: 10 },
] as const;

const KR_NEW = [
  { id: "kr-yeongdeung", month: 2, day: 1 },
  { id: "kr-bucheonim", month: 4, day: 8 },
] as const;

/** Japanese base pack: only nationwide old-calendar moon-viewing nights. */
const JP_KEPT = [
  { id: "jp-tsukimi", month: 8, day: 15 },
  { id: "jp-jusanya", month: 9, day: 13 },
] as const;

describe("supplemental traditional festivals", () => {
  it("updates base pack counts after additions / Japanese trim", () => {
    expect(VIETNAMESE_FESTIVALS).toHaveLength(15);
    expect(KOREAN_FESTIVALS).toHaveLength(14);
    expect(JAPANESE_FESTIVALS).toHaveLength(2);
  });

  it("includes the expected festivals on traditional dates", () => {
    for (const row of VI_NEW) {
      const f = VIETNAMESE_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
      expect(f!.system).toBe("vi");
    }
    for (const row of KR_NEW) {
      const f = KOREAN_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
      expect(f!.system).toBe("kr");
    }
    for (const row of JP_KEPT) {
      const f = JAPANESE_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
      expect(f!.system).toBe("jp");
    }
  });

  it("ships local webp images for every listed festival", () => {
    const all = [
      ...VI_NEW.map((r) => r.id),
      ...KR_NEW.map((r) => r.id),
      ...JP_KEPT.map((r) => r.id),
    ];
    for (const id of all) {
      const file = path.join(PUBLIC, "festivals", `${id}.webp`);
      expect(existsSync(file), file).toBe(true);
    }
  });

  it("pairs Vietnamese Hán-Nôm titles word-for-word", () => {
    const than = localizeFestival(
      VIETNAMESE_FESTIVALS.find((f) => f.id === "vn-thantai")!,
      "vi",
    );
    expect(formatFestivalTitle(than.title, than.hanzi, true, "vi")).toBe(
      "Ngày vía Thần Tài · 𣈜神財",
    );

    const phat = localizeFestival(
      VIETNAMESE_FESTIVALS.find((f) => f.id === "vn-phatdan")!,
      "vi",
    );
    expect(formatFestivalTitle(phat.title, phat.hanzi, true, "vi")).toBe(
      "Lễ Phật Đản · 禮佛誕",
    );

    const trung = localizeFestival(
      VIETNAMESE_FESTIVALS.find((f) => f.id === "vn-trungthap")!,
      "vi",
    );
    expect(formatFestivalTitle(trung.title, trung.hanzi, true, "vi")).toBe(
      "Tết Trùng Thập · 節重十",
    );
  });

  it("keeps pure native Korean Buddha's Birthday and Yeongdeungnal without Hanja", () => {
    const buddha = localizeFestival(
      KOREAN_FESTIVALS.find((f) => f.id === "kr-bucheonim")!,
      "ko",
    );
    expect(buddha.hanzi).toBe("");
    expect(formatFestivalTitle(buddha.title, buddha.hanzi, true, "ko")).toBe(
      "부처님 오신 날",
    );

    const yeong = localizeFestival(
      KOREAN_FESTIVALS.find((f) => f.id === "kr-yeongdeung")!,
      "ko",
    );
    // 표준국어대사전 lists 영등-날 with no Hanja parenthetical (unlike 正月大보름).
    expect(yeong.hanzi).toBe("");
    expect(formatFestivalTitle(yeong.title, yeong.hanzi, true, "ko")).toBe(
      "영등날",
    );
  });

  it("uses clean Japanese Kanji festival names without katakana titles", () => {
    const expected: Record<string, string> = {
      "jp-tsukimi": "月見",
      "jp-jusanya": "十三夜",
    };
    for (const [id, title] of Object.entries(expected)) {
      const f = JAPANESE_FESTIVALS.find((x) => x.id === id)!;
      expect(f.titles.ja).toBe(title);
      expect(f.titles.ja).not.toMatch(/[ァ-ヺー]/);
      expect(f.introductions.ja).not.toMatch(/[ァ-ヺー]/);
      expect(f.introductions.ja).not.toMatch(/ベトナム/);
    }
  });

  it("English copy never uses Lunar terminology for the new festivals", () => {
    for (const pack of [
      VIETNAMESE_FESTIVALS,
      KOREAN_FESTIVALS,
      JAPANESE_FESTIVALS,
    ]) {
      for (const row of [...VI_NEW, ...KR_NEW, ...JP_KEPT]) {
        const f = pack.find((x) => x.id === row.id);
        if (!f) continue;
        const blob = `${f.titles.en}\n${f.introductions.en}`;
        expect(blob).not.toMatch(/\bLunar\b/);
      }
    }
  });

  it("resolves on Gregorian dates via the active calendar system", () => {
    const vi = toGregorian(
      { year: 2026, month: 1, day: 10, isLeapMonth: false },
      "vi",
    );
    const viItems = itemsForGregorianDate(
      vi.date,
      "vi",
      "vi",
      { ...DEFAULT_SETTINGS, calendarSystem: "vi", showSolarTerms: true },
      [],
    );
    expect(viItems.some((i) => i.id === "vn-thantai")).toBe(true);

    const kr = toGregorian(
      { year: 2026, month: 4, day: 8, isLeapMonth: false },
      "kr",
    );
    const krItems = itemsForGregorianDate(
      kr.date,
      "kr",
      "ko",
      { ...DEFAULT_SETTINGS, calendarSystem: "kr", showSolarTerms: true },
      [],
    );
    expect(krItems.some((i) => i.id === "kr-bucheonim")).toBe(true);

    const jp = toGregorian(
      { year: 2026, month: 9, day: 13, isLeapMonth: false },
      "jp",
    );
    const jpItems = itemsForGregorianDate(
      jp.date,
      "jp",
      "ja",
      { ...DEFAULT_SETTINGS, calendarSystem: "jp", showSolarTerms: true },
      [],
    );
    expect(jpItems.some((i) => i.id === "jp-jusanya")).toBe(true);
  });

  it("coexists with a solar term on the same Gregorian day", () => {
    // 2024-02-19: Vietnamese 1/10 God of Wealth Day + 雨水
    const items = itemsForGregorianDate(
      "2024-02-19",
      "vi",
      "vi",
      {
        ...DEFAULT_SETTINGS,
        calendarSystem: "vi",
        showSolarTerms: true,
        hanziSideBySide: true,
      },
      [],
    );
    expect(items.some((i) => i.id === "vn-thantai" && i.kind === "festival")).toBe(
      true,
    );
    expect(items.some((i) => i.id === "st-yushui" && i.kind === "solarTerm")).toBe(
      true,
    );

    // 2025-05-05: Korean Buddha's Birthday + 立夏
    const krItems = itemsForGregorianDate(
      "2025-05-05",
      "kr",
      "ko",
      {
        ...DEFAULT_SETTINGS,
        calendarSystem: "kr",
        showSolarTerms: true,
      },
      [],
    );
    expect(krItems.some((i) => i.id === "kr-bucheonim")).toBe(true);
    expect(krItems.some((i) => i.id === "st-lixia")).toBe(true);

    // 2026-10-23: Japanese Thirteenth Night + 霜降
    const jpItems = itemsForGregorianDate(
      "2026-10-23",
      "jp",
      "ja",
      {
        ...DEFAULT_SETTINGS,
        calendarSystem: "jp",
        showSolarTerms: true,
      },
      [],
    );
    expect(jpItems.some((i) => i.id === "jp-jusanya")).toBe(true);
    expect(jpItems.some((i) => i.id === "st-shuangjiang")).toBe(true);
  });

  it("keeps Japanese 十五夜 and 十三夜 as a paired moon-viewing pair", () => {
    const fifteenth = JAPANESE_FESTIVALS.find((f) => f.id === "jp-tsukimi")!;
    const thirteenth = JAPANESE_FESTIVALS.find((f) => f.id === "jp-jusanya")!;
    expect(fifteenth.traditionalMonth).toBe(8);
    expect(fifteenth.traditionalDay).toBe(15);
    expect(thirteenth.traditionalMonth).toBe(9);
    expect(thirteenth.traditionalDay).toBe(13);
  });

  it("Japanese base pack contains only 十五夜 and 十三夜", () => {
    expect(JAPANESE_FESTIVALS.map((f) => f.id).sort()).toEqual([
      "jp-jusanya",
      "jp-tsukimi",
    ]);
  });
});
