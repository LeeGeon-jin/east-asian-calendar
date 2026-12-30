import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { OKINAWA_AMAMI_FESTIVALS } from "@/data/festivals";
import { getLeapMonth, getSolarTerms, toGregorian } from "@/lib/calendar-engine";
import { gregorianYmdInTraditionalYear } from "@/lib/festival-date";

describe("Okinawa·Amami independent-check spot anchors", () => {
  it("uses 閏11月 for 2033 (暦文協 / common Okinawa almanacs)", () => {
    expect(getLeapMonth(2033, "jp")).toBe(11);
  });

  it("matches published JP/Okinawa old-calendar dates", () => {
    const sougwachi = OKINAWA_AMAMI_FESTIVALS.find((e) => e.id === "oa-sougwachi")!;
    const shiimii = OKINAWA_AMAMI_FESTIVALS.find((e) => e.id === "oa-shiimii")!;
    const juuguya = OKINAWA_AMAMI_FESTIVALS.find((e) => e.id === "oa-juuguya")!;
    const unke = OKINAWA_AMAMI_FESTIVALS.find((e) => e.id === "oa-unke")!;
    expect(toGregorian({ year: 2024, month: 1, day: 1, isLeapMonth: false }, "jp").date).toBe(
      "2024-02-10",
    );
    expect(toGregorian({ year: 2027, month: 1, day: 1, isLeapMonth: false }, "jp").date).toBe(
      "2027-02-07",
    );
    expect(shiimii.solarTermIndex).toBe(1);
    expect(getSolarTerms(2027, "jp").find((t) => t.index === 1)?.date).toBe("2027-04-05");
    expect(toGregorian({ year: 2024, month: 8, day: 15, isLeapMonth: false }, "jp").date).toBe(
      "2024-09-17",
    );
    expect(toGregorian({ year: 2024, month: 7, day: 13, isLeapMonth: false }, "jp").date).toBe(
      "2024-08-16",
    );
    expect(toGregorian({ year: 2033, month: 8, day: 15, isLeapMonth: false }, "jp").date).toBe(
      "2033-09-08",
    );
    expect(toGregorian({ year: 2034, month: 1, day: 1, isLeapMonth: false }, "jp").date).toBe(
      "2034-02-19",
    );
    // silence unused
    void sougwachi;
    void juuguya;
    void unke;
  });

  it("keeps Amami stem chain for sample years", () => {
    const ara = OKINAWA_AMAMI_FESTIVALS.find((e) => e.id === "oa-arasetsu")!;
    const shi = OKINAWA_AMAMI_FESTIVALS.find((e) => e.id === "oa-shibasashi")!;
    const dun = OKINAWA_AMAMI_FESTIVALS.find((e) => e.id === "oa-dunga")!;
    for (const y of [2004, 2011, 2026, 2033, 2099]) {
      const a = gregorianYmdInTraditionalYear(ara, y, "jp", OKINAWA_AMAMI_FESTIVALS)!;
      const s = gregorianYmdInTraditionalYear(shi, y, "jp", OKINAWA_AMAMI_FESTIVALS)!;
      const d = gregorianYmdInTraditionalYear(dun, y, "jp", OKINAWA_AMAMI_FESTIVALS)!;
      expect(s > a).toBe(true);
      expect(d > s).toBe(true);
    }
  });

  it("records the latest Skyfield cross-check report as green on hard checks", () => {
    const reportPath = join(
      process.cwd(),
      "scripts/fixtures/okinawa-amami-crosscheck-report.json",
    );
    expect(existsSync(reportPath)).toBe(true);
    const report = JSON.parse(readFileSync(reportPath, "utf8"));
    expect(report.hard_mismatch_count).toBe(0);
    expect(report.spot_failures).toEqual([]);
    expect(report.leap_2033_app).toBe(11);
    // ±1 civil-day synodic/month-end offsets stay explicit (not folded into silent soft).
    expect(Array.isArray(report.one_day_offsets)).toBe(true);
    expect(report.one_day_offset_count).toBe(report.one_day_offsets.length);
    expect(report.leap_2033_policy).toMatch(/2033-12-21 22:46 JST/);
    expect(report.bon_2074?.decision).toMatch(/1-day offset/);
  });
});
