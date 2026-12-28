import { describe, expect, it } from "vitest";
import {
  appendTraditionalMonths,
  appendYears,
  buildTraditionalMonthWindow,
  buildYearWindow,
  nextTraditionalMonth,
  parseTraditionalMonthKey,
  pickVisibleMonthKey,
  prependTraditionalMonths,
  prependYears,
  previousTraditionalMonth,
  reconcileTraditionalMonthWindow,
  resolveYearViewFocusYear,
  sameTraditionalMonth,
  sameTraditionalMonthWindow,
  scrollDeltaToChild,
  traditionalMonthKey,
  yearViewScrollTarget,
  YEAR_VIEW_MAX,
} from "@/lib/month-scroll";
import {
  daysInTraditionalMonth,
  monthsInTraditionalYear,
  TRADITIONAL_YEAR_MAX,
  TRADITIONAL_YEAR_MIN,
} from "@/lib/calendar-engine";

describe("month-scroll helpers", () => {
  it("round-trips traditional month keys", () => {
    const m = { year: 2025, month: 11, isLeapMonth: false };
    expect(traditionalMonthKey(m)).toBe("2025-11-0");
    expect(parseTraditionalMonthKey("2025-11-0")).toEqual(m);
    expect(parseTraditionalMonthKey("2024-6-1")).toEqual({
      year: 2024,
      month: 6,
      isLeapMonth: true,
    });
    expect(sameTraditionalMonth(m, { ...m })).toBe(true);
    expect(sameTraditionalMonth(m, { ...m, month: 10 })).toBe(false);
  });

  it("treats identical traditional month windows as unchanged (nav rebuild bail-out)", () => {
    const center = { year: 2027, month: 1, isLeapMonth: false };
    const window = buildTraditionalMonthWindow(center, "cn", 2, 3);
    // Year → month opens a window whose first month is two steps before the
    // target; a redundant rebuild must keep the same array so focus scroll
    // is not cleaned up mid-flight.
    expect(window[0]).toEqual({ year: 2026, month: 11, isLeapMonth: false });
    expect(window[2]).toEqual(center);
    expect(sameTraditionalMonthWindow(window, [...window])).toBe(true);
    expect(
      sameTraditionalMonthWindow(
        window,
        buildTraditionalMonthWindow(center, "cn", 2, 3),
      ),
    ).toBe(true);
    expect(
      sameTraditionalMonthWindow(
        window,
        buildTraditionalMonthWindow(
          { year: 2027, month: 2, isLeapMonth: false },
          "cn",
          2,
          3,
        ),
      ),
    ).toBe(false);
  });

  it("reconciles nav windows without dropping year→month focus scroll", () => {
    const center = { year: 2026, month: 11, isLeapMonth: false };
    const nav = buildTraditionalMonthWindow(center, "cn", 2, 3);
    // Initial mount: same content keeps identity (PR #40).
    expect(
      reconcileTraditionalMonthWindow(nav, [...nav], { forceRemount: false }),
    ).toBe(nav);

    // Today / re-tap with the same months: new identity so focus-scroll runs
    // after this commit (not via a scrollToken race on the old DOM).
    const remounted = reconcileTraditionalMonthWindow(nav, [...nav], {
      forceRemount: true,
    });
    expect(remounted).not.toBe(nav);
    expect(sameTraditionalMonthWindow(remounted, nav)).toBe(true);

    // Infinite-scroll expansion must collapse back to the nav window on Today.
    const expanded = prependTraditionalMonths(nav, "cn", 8);
    expect(expanded.length).toBeGreaterThan(nav.length);
    const collapsed = reconcileTraditionalMonthWindow(expanded, nav, {
      forceRemount: true,
    });
    expect(collapsed).toEqual(nav);
    expect(collapsed).toHaveLength(6);
    // Stale scrollTop against this short window would show the last month
    // (二月 when today is 十一月) — MonthView zeroes scrollTop on content change.
    expect(collapsed[collapsed.length - 1]).toEqual({
      year: 2027,
      month: 2,
      isLeapMonth: false,
    });
  });

  it("follows the sticky label pinned at the scroller top", () => {
    const viewportTop = 100;
    const viewportBottom = 700;
    const sections = [
      { key: "oct", top: -200, bottom: 133 },
      { key: "dong", top: 100, bottom: 650 },
    ];
    const stickies = [
      { key: "oct", top: -200 },
      { key: "dong", top: 100 }, // stuck
    ];
    expect(
      pickVisibleMonthKey(sections, viewportTop, viewportBottom, stickies),
    ).toBe("dong");
  });

  it("does not let a previous-month sliver win after Today centers the current month", () => {
    const viewportTop = 200;
    const viewportBottom = 800;
    // No sticky at the top — Today centered the day mid-section.
    const sections = [
      { key: "prev", top: -400, bottom: 240 },
      { key: "current", top: 240, bottom: 900 },
    ];
    const stickies = [
      { key: "prev", top: -400 },
      { key: "current", top: 240 },
    ];
    expect(
      pickVisibleMonthKey(sections, viewportTop, viewportBottom, stickies),
    ).toBe("current");
  });

  it("picks the first month when its sticky is stuck and it still has content", () => {
    const viewportTop = 100;
    const viewportBottom = 700;
    const sections = [
      { key: "a", top: 100, bottom: 500 },
      { key: "b", top: 500, bottom: 900 },
    ];
    const stickies = [
      { key: "a", top: 100 },
      { key: "b", top: 500 },
    ];
    expect(
      pickVisibleMonthKey(sections, viewportTop, viewportBottom, stickies),
    ).toBe("a");
  });

  it("falls back when scrolled past all sections", () => {
    const viewportTop = 800;
    const viewportBottom = 1200;
    const sections = [
      { key: "a", top: 0, bottom: 200 },
      { key: "b", top: 200, bottom: 400 },
    ];
    expect(pickVisibleMonthKey(sections, viewportTop, viewportBottom)).toBe("b");
  });
});

describe("bidirectional month / year windows", () => {
  it("builds a contiguous traditional-month window around the center", () => {
    const center = { year: 2026, month: 10, isLeapMonth: false };
    const window = buildTraditionalMonthWindow(center, "cn", 2, 3);
    expect(window.length).toBe(6);
    expect(window[2]).toEqual(center);
    expect(previousTraditionalMonth(center, "cn")).toEqual({
      year: 2026,
      month: 9,
      isLeapMonth: false,
    });
    expect(nextTraditionalMonth(center, "cn")).toEqual({
      year: 2026,
      month: 11,
      isLeapMonth: false,
    });
  });

  it("opens year view on the visible month year from month back chrome", () => {
    // Scrolling month view into 丁未 must not fall back to "today" (丙午 / 2026).
    expect(resolveYearViewFocusYear(2027, 2026, 2026)).toBe(2027);
    expect(resolveYearViewFocusYear(undefined, 2028, 2026)).toBe(2028);
    expect(resolveYearViewFocusYear(undefined, undefined, 2026)).toBe(2026);
    // Window for the chrome year must include that year (not only today's neighbors).
    expect(buildYearWindow(resolveYearViewFocusYear(2027, 2026, 2026))).toEqual([
      2026, 2027, 2028,
    ]);
    expect(yearViewScrollTarget(2027, 2026)).toBe("year");
    expect(yearViewScrollTarget(2026, 2026)).toBe("today");
  });

  it("computes scrollTop deltas for start and center alignment", () => {
    // scroller at y=100, height 600; target at y=100 → start delta 0
    expect(scrollDeltaToChild(100, 600, 100, 800, "start")).toBe(0);
    // target 916px below scroller top → start delta 916
    expect(scrollDeltaToChild(100, 600, 1016, 800, "start")).toBe(916);
    // center: target mid should align with scroller mid
    // scroller mid = 100+300=400; target mid = 500+50=550 → delta 150
    expect(scrollDeltaToChild(100, 600, 500, 100, "center")).toBe(150);
  });

  it("clamps traditional months and years to 1900–2100", () => {
    expect(
      previousTraditionalMonth(
        { year: TRADITIONAL_YEAR_MIN, month: 1, isLeapMonth: false },
        "cn",
      ),
    ).toBeNull();
    expect(
      nextTraditionalMonth(
        { year: TRADITIONAL_YEAR_MAX, month: 12, isLeapMonth: false },
        "cn",
      ),
    ).toBeNull();

    const years = buildYearWindow(2026, 1, 1);
    expect(years).toEqual([2025, 2026, 2027]);
    expect(prependYears([TRADITIONAL_YEAR_MIN], 3)).toEqual([
      TRADITIONAL_YEAR_MIN,
    ]);
    expect(appendYears([TRADITIONAL_YEAR_MAX], 3)).toEqual([
      TRADITIONAL_YEAR_MAX,
    ]);
  });

  it("year view never lists 2100, which the engine cannot render in full", () => {
    // Back from a 2099 month must not pull 2100 into the window.
    expect(buildYearWindow(2099, 1, 1)).toEqual([2098, 2099]);
    expect(appendYears([2097, 2098], 2)).toEqual([2097, 2098, 2099]);
    const last = [2098, 2099];
    expect(appendYears(last, 2)).toBe(last);
    for (const system of ["cn", "jp", "kr", "vi"] as const) {
      for (const year of [TRADITIONAL_YEAR_MIN, YEAR_VIEW_MAX]) {
        for (const m of monthsInTraditionalYear(year, system)) {
          expect(
            daysInTraditionalMonth(year, m.month, m.isLeapMonth, system).length,
          ).toBeGreaterThanOrEqual(29);
        }
      }
    }
  });

  it("prepends and appends traditional months without duplicates", () => {
    const seed = [{ year: 2026, month: 6, isLeapMonth: false }];
    const up = prependTraditionalMonths(seed, "cn", 2);
    expect(up).toHaveLength(3);
    expect(up[up.length - 1]).toEqual(seed[0]);
    const down = appendTraditionalMonths(seed, "cn", 2);
    expect(down).toHaveLength(3);
    expect(down[0]).toEqual(seed[0]);
  });
});
