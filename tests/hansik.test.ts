import { describe, expect, it } from "vitest";
import { KOREAN_FESTIVALS } from "@/data/festivals";
import {
  getHansikGregorianDate,
  getSolarTerms,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";

describe("Korean Hansik (kr-hansik)", () => {
  const hansik = KOREAN_FESTIVALS.find((f) => f.id === "kr-hansik")!;

  it("is pinned to previous Winter Solstice + 105 days (not lunar 3/5)", () => {
    expect(hansik).toBeDefined();
    expect(hansik.type).toBe("festival");
    expect(hansik.flags.daysAfterPrevWinterSolstice).toBe(105);
    expect(hansik.traditionalMonth).toBe(0);
    expect(hansik.traditionalDay).toBe(0);
  });

  it.each([
    [2018, "2018-04-06"],
    [2023, "2023-04-06"],
    [2024, "2024-04-05"],
    [2025, "2025-04-05"],
    [2026, "2026-04-06"],
  ] as const)("lands on %s → %s (KASI / dallyeok)", (year, expected) => {
    const prev = getSolarTerms(year - 1, "kr").find((t) => t.index === 18);
    expect(prev).toBeDefined();
    expect(getHansikGregorianDate(year, "kr")).toBe(expected);

    const on = itemsForGregorianDate(
      expected,
      "kr",
      "ko",
      { ...DEFAULT_SETTINGS, calendarSystem: "kr", showSolarTerms: true },
      [],
    );
    expect(on.map((i) => i.id)).toContain("kr-hansik");

    // Must not still appear on the old wrong lunar 3/5 date for 2026.
    if (year === 2026) {
      const wrong = itemsForGregorianDate(
        "2026-04-21",
        "kr",
        "ko",
        { ...DEFAULT_SETTINGS, calendarSystem: "kr" },
        [],
      );
      expect(wrong.map((i) => i.id)).not.toContain("kr-hansik");
    }
  });
});
