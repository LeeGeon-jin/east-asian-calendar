import { describe, expect, it } from "vitest";
import {
  formatGregorianConversionHint,
  formatGregorianDate,
  formatGregorianDayMonth,
  formatGregorianDayNumber,
  formatGregorianMonthYear,
} from "@/lib/calendar-engine";

describe("formatGregorianDate", () => {
  it("formats Vietnamese as zero-padded DD-MM-YYYY", () => {
    expect(formatGregorianDate("2026-12-26", "vi")).toBe("26-12-2026");
    expect(formatGregorianDate("2026-01-05", "vi")).toBe("05-01-2026");
    expect(formatGregorianDate({ year: 2027, month: 1, day: 30 }, "vi")).toBe(
      "30-01-2027",
    );
  });

  it("keeps YYYY-MM-DD for other locales", () => {
    for (const locale of ["zh-CN", "zh-TW", "ko", "ja", "en"] as const) {
      expect(formatGregorianDate("2026-12-26", locale)).toBe("2026-12-26");
      expect(formatGregorianDate("2026-01-05", locale)).toBe("2026-01-05");
    }
  });

  it("never uses slashes for Vietnamese full dates", () => {
    expect(formatGregorianDate("2026-12-26", "vi")).not.toMatch(/\//);
    expect(formatGregorianDate("2026-12-26", "vi")).toMatch(
      /^\d{2}-\d{2}-\d{4}$/,
    );
  });
});

describe("formatGregorianDayMonth / MonthYear / DayNumber", () => {
  it("uses day-month and month-year order for Vietnamese", () => {
    expect(formatGregorianDayMonth("2026-12-26", "vi")).toBe("26-12");
    expect(formatGregorianMonthYear(2026, 12, "vi")).toBe("12-2026");
  });

  it("keeps month-day / year-month for other locales", () => {
    expect(formatGregorianDayMonth("2026-12-26", "en")).toBe("12-26");
    expect(formatGregorianMonthYear(2026, 12, "en")).toBe("2026-12");
    expect(formatGregorianDayMonth("2026-12-26", "ko")).toBe("12-26");
  });

  it("zero-pads day-of-month digits", () => {
    expect(formatGregorianDayNumber("2026-01-05")).toBe("05");
    expect(formatGregorianDayNumber(5)).toBe("05");
    expect(formatGregorianDayNumber(26)).toBe("26");
  });
});

describe("formatGregorianConversionHint Vietnamese", () => {
  it("embeds DD-MM-YYYY in the Dương lịch hint", () => {
    expect(formatGregorianConversionHint("2026-12-26", "vi", "Thứ Bảy")).toBe(
      "Dương lịch 26-12-2026 · Thứ Bảy",
    );
  });
});
