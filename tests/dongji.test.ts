import { describe, expect, it } from "vitest";
import { KOREAN_FESTIVALS } from "@/data/festivals";
import { getSolarTerms } from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";

describe("Korean Dongji (kr-dongji) follows UTC+9 Winter Solstice", () => {
  const dongji = KOREAN_FESTIVALS.find((f) => f.id === "kr-dongji")!;

  it("is a festival pinned to solar term index 18 (冬至), not lunar 11/15", () => {
    expect(dongji).toBeDefined();
    expect(dongji.type).toBe("festival");
    expect(dongji.solarTermIndex).toBe(18);
    expect(dongji.traditionalMonth).toBe(0);
    expect(dongji.traditionalDay).toBe(0);
  });

  it("lands on 2026-12-22 with KR Winter Solstice (KASI 05:50 KST), not Dec 23", () => {
    const terms = getSolarTerms(2026, "kr", "ko");
    const solstice = terms.find((t) => t.index === 18);
    expect(solstice?.date).toBe("2026-12-22");
    expect(solstice?.timeZone).toBe(9);
    expect(solstice?.time?.startsWith("05:50")).toBe(true);

    const on = itemsForGregorianDate(
      "2026-12-22",
      "kr",
      "ko",
      {
        ...DEFAULT_SETTINGS,
        calendarSystem: "kr",
        showSolarTerms: true,
        hanziSideBySide: true,
      },
      [],
    );
    expect(on.map((i) => i.id)).toContain("kr-dongji");
    expect(on.map((i) => i.id)).toContain("st-dongzhi");

    const off = itemsForGregorianDate(
      "2026-12-23",
      "kr",
      "ko",
      {
        ...DEFAULT_SETTINGS,
        calendarSystem: "kr",
        showSolarTerms: true,
        hanziSideBySide: true,
      },
      [],
    );
    expect(off.map((i) => i.id)).not.toContain("kr-dongji");
  });

  it("still shows Korean Dongji when the 24-term overlay is disabled", () => {
    const items = itemsForGregorianDate(
      "2026-12-22",
      "kr",
      "ko",
      {
        ...DEFAULT_SETTINGS,
        calendarSystem: "kr",
        showSolarTerms: false,
        hanziSideBySide: true,
      },
      [],
    );
    expect(items.map((i) => i.id)).toContain("kr-dongji");
    expect(items.map((i) => i.id)).not.toContain("st-dongzhi");
  });

  it("keeps regional solar-term packs intact (CN/KR may split across midnight)", () => {
    const cn = getSolarTerms(2025, "cn", "zh-CN").find((t) => t.index === 18);
    const kr = getSolarTerms(2025, "kr", "ko").find((t) => t.index === 18);
    expect(cn?.date).toBe("2025-12-21");
    expect(kr?.date).toBe("2025-12-22");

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
    expect(krItems.map((i) => i.id)).toContain("kr-dongji");
    expect(krItems.map((i) => i.id)).toContain("st-dongzhi");
  });
});
