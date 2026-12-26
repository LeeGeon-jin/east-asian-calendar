import { describe, expect, it } from "vitest";
import {
  dayCircleClass,
  dayCircleInheritsContrast,
} from "@/lib/day-circle";

describe("dayCircleClass (iOS Calendar rules)", () => {
  it("selected + today → red filled circle", () => {
    expect(dayCircleClass(true, true)).toBe("day-circle-selected-today");
  });

  it("selected + not today → inverted theme circle", () => {
    expect(dayCircleClass(true, false)).toBe("day-circle-selected");
  });

  it("not selected + today → red text, no fill", () => {
    expect(dayCircleClass(false, true)).toBe("day-today-text");
  });

  it("not selected + not today → no special class", () => {
    expect(dayCircleClass(false, false)).toBe("");
  });

  it("selected states inherit circle contrast for both number lines", () => {
    expect(dayCircleInheritsContrast(true)).toBe(true);
    expect(dayCircleInheritsContrast(false)).toBe(false);
  });
});
