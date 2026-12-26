import { describe, expect, it } from "vitest";
import { getSolarTerms } from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";
import type { CalendarSystem } from "@/lib/calendar-engine";

describe("Solar term civil-date accuracy", () => {
  it("2030 Rain Water stays on 2030-02-18 in cn/vn/kr/jp (no UTC+9 midnight rollover)", () => {
    for (const system of ["cn", "vi", "kr", "jp"] as const) {
      const rain = getSolarTerms(2030, system).find((t) => t.index === 22);
      expect(rain?.date, system).toBe("2030-02-18");
      expect(rain?.timeZone).toBe(
        system === "cn" ? 8 : system === "vi" ? 7 : 9,
      );
    }
    // KR/JP were the buggy pair (library said 02-19 00:00).
    expect(getSolarTerms(2030, "kr").find((t) => t.index === 22)?.time).toBe(
      "23:59",
    );
    expect(getSolarTerms(2030, "jp").find((t) => t.index === 22)?.time).toBe(
      "23:59",
    );
  });

  it("2026 Rain Water and Grain in Ear keep cross-zone day splits", () => {
    expect(getSolarTerms(2026, "cn").find((t) => t.index === 22)?.date).toBe(
      "2026-02-18",
    );
    expect(getSolarTerms(2026, "vi").find((t) => t.index === 22)?.date).toBe(
      "2026-02-18",
    );
    expect(getSolarTerms(2026, "kr").find((t) => t.index === 22)?.date).toBe(
      "2026-02-19",
    );
    expect(getSolarTerms(2026, "jp").find((t) => t.index === 22)?.date).toBe(
      "2026-02-19",
    );

    expect(getSolarTerms(2026, "cn").find((t) => t.index === 5)?.date).toBe(
      "2026-06-05",
    );
    expect(getSolarTerms(2026, "vi").find((t) => t.index === 5)?.date).toBe(
      "2026-06-05",
    );
    expect(getSolarTerms(2026, "kr").find((t) => t.index === 5)?.date).toBe(
      "2026-06-06",
    );
    expect(getSolarTerms(2026, "jp").find((t) => t.index === 5)?.date).toBe(
      "2026-06-06",
    );
  });

  it("each calendar system only surfaces its own timezone solar terms", () => {
    // 2025 Winter Solstice splits: CN 12-21, KR/JP 12-22.
    const cn = getSolarTerms(2025, "cn").find((t) => t.index === 18)!;
    const kr = getSolarTerms(2025, "kr").find((t) => t.index === 18)!;
    expect(cn.date).toBe("2025-12-21");
    expect(kr.date).toBe("2025-12-22");
    expect(cn.timeZone).toBe(8);
    expect(kr.timeZone).toBe(9);

    const cnItems = itemsForGregorianDate(
      "2025-12-21",
      "cn",
      "zh-CN",
      {
        ...DEFAULT_SETTINGS,
        calendarSystem: "cn",
        showSolarTerms: true,
      },
      [],
    );
    expect(cnItems.filter((i) => i.kind === "solarTerm").map((i) => i.id)).toEqual(
      ["st-dongzhi"],
    );

    const krOnCnDate = itemsForGregorianDate(
      "2025-12-21",
      "kr",
      "ko",
      {
        ...DEFAULT_SETTINGS,
        calendarSystem: "kr",
        showSolarTerms: true,
      },
      [],
    );
    expect(
      krOnCnDate.filter((i) => i.kind === "solarTerm").map((i) => i.id),
    ).not.toContain("st-dongzhi");

    const krItems = itemsForGregorianDate(
      "2025-12-22",
      "kr",
      "ko",
      {
        ...DEFAULT_SETTINGS,
        calendarSystem: "kr",
        showSolarTerms: true,
      },
      [],
    );
    expect(krItems.filter((i) => i.kind === "solarTerm").map((i) => i.id)).toContain(
      "st-dongzhi",
    );
  });

  it("2016–2036: every system yields exactly 24 terms per year with matching TZ", () => {
    const systems: CalendarSystem[] = ["cn", "vi", "kr", "jp"];
    const tz: Record<CalendarSystem, number> = {
      cn: 8,
      vi: 7,
      kr: 9,
      jp: 9,
    };
    for (let year = 2016; year <= 2036; year++) {
      for (const system of systems) {
        const terms = getSolarTerms(year, system);
        expect(terms, `${system} ${year}`).toHaveLength(24);
        for (const t of terms) {
          expect(t.timeZone).toBe(tz[system]);
          expect(t.date.startsWith(String(year))).toBe(true);
        }
        const indexes = new Set(terms.map((t) => t.index));
        expect(indexes.size).toBe(24);
      }
    }
  });
});
