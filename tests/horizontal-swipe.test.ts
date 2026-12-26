import { describe, expect, it } from "vitest";
import {
  SWIPE_HORIZONTAL_BIAS,
  SWIPE_LOCK_PX,
  SWIPE_THRESHOLD_PX,
  SWIPE_VELOCITY_PX_PER_MS,
  addDaysYmd,
  commitTrackOffset,
  decideSwipeAxis,
  resolveSwipeCommit,
  stepDateBySwipe,
} from "@/lib/horizontal-swipe";

describe("decideSwipeAxis", () => {
  it("stays undecided under the lock distance", () => {
    expect(decideSwipeAxis(4, 2)).toBe("undecided");
    expect(decideSwipeAxis(0, 0, { lockPx: SWIPE_LOCK_PX })).toBe("undecided");
  });

  it("locks horizontal when dx dominates with bias", () => {
    expect(decideSwipeAxis(20, 5)).toBe("horizontal");
    expect(decideSwipeAxis(20, 20 / SWIPE_HORIZONTAL_BIAS - 0.1)).toBe(
      "horizontal",
    );
  });

  it("locks vertical when dy dominates and vertical is allowed", () => {
    expect(decideSwipeAxis(5, 20, { allowVertical: true })).toBe("vertical");
    expect(decideSwipeAxis(3, 15)).toBe("vertical");
  });

  it("prefers horizontal when vertical scroll is not allowed", () => {
    expect(decideSwipeAxis(5, 20, { allowVertical: false })).toBe("horizontal");
    expect(decideSwipeAxis(10, 10, { allowVertical: false })).toBe("horizontal");
  });
});

describe("resolveSwipeCommit", () => {
  it("springs back under threshold without a flick", () => {
    expect(resolveSwipeCommit(20, 0)).toBe(0);
    expect(resolveSwipeCommit(-30, 0.1)).toBe(0);
  });

  it("commits next (left) past distance threshold", () => {
    expect(resolveSwipeCommit(-(SWIPE_THRESHOLD_PX + 1), 0)).toBe(1);
  });

  it("commits previous (right) past distance threshold", () => {
    expect(resolveSwipeCommit(SWIPE_THRESHOLD_PX + 1, 0)).toBe(-1);
  });

  it("commits from fast flick velocity", () => {
    expect(
      resolveSwipeCommit(-10, -(SWIPE_VELOCITY_PX_PER_MS + 0.05)),
    ).toBe(1);
    expect(
      resolveSwipeCommit(10, SWIPE_VELOCITY_PX_PER_MS + 0.05),
    ).toBe(-1);
  });
});

describe("date stepping", () => {
  it("addDaysYmd shifts Gregorian dates across month boundaries", () => {
    expect(addDaysYmd("2025-01-31", 1)).toBe("2025-02-01");
    expect(addDaysYmd("2025-03-01", -1)).toBe("2025-02-28");
    expect(addDaysYmd("2024-02-28", 1)).toBe("2024-02-29"); // leap year
  });

  it("steps ±1 day for day-area swipes", () => {
    expect(stepDateBySwipe("2025-12-26", 1, 1)).toBe("2025-12-27");
    expect(stepDateBySwipe("2025-12-26", -1, 1)).toBe("2025-12-25");
    expect(stepDateBySwipe("2025-12-26", 0, 1)).toBe("2025-12-26");
  });

  it("steps ±7 days for week-strip swipes", () => {
    expect(stepDateBySwipe("2025-12-26", 1, 7)).toBe("2026-01-02");
    expect(stepDateBySwipe("2025-12-26", -1, 7)).toBe("2025-12-19");
  });

  it("crosses week boundaries for day steps (Sun→Mon / Mon→Sun)", () => {
    // 2025-12-28 is Sunday; 2025-12-29 is Monday
    expect(stepDateBySwipe("2025-12-28", 1, 1)).toBe("2025-12-29");
    expect(stepDateBySwipe("2025-12-29", -1, 1)).toBe("2025-12-28");
  });
});

describe("commitTrackOffset", () => {
  it("maps commit sign to pane-width offsets", () => {
    expect(commitTrackOffset(0, 375)).toBe(0);
    expect(commitTrackOffset(1, 375)).toBe(-375);
    expect(commitTrackOffset(-1, 375)).toBe(375);
  });
});
