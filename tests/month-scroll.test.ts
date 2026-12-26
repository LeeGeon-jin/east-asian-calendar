import { describe, expect, it } from "vitest";
import {
  parseTraditionalMonthKey,
  pickVisibleMonthKey,
  sameTraditionalMonth,
  traditionalMonthKey,
} from "@/lib/month-scroll";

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
