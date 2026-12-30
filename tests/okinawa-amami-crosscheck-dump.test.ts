/**
 * Generates scripts/fixtures/okinawa-amami-app-dates.json for the Skyfield
 * cross-check (1900–2100). Run:
 *   npx vitest run tests/okinawa-amami-crosscheck-dump.test.ts
 *   python3 scripts/okinawa-amami-skyfield-crosscheck.py scripts/fixtures/okinawa-amami-app-dates.json
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect } from "vitest";
import { OKINAWA_AMAMI_FESTIVALS } from "@/data/festivals";
import {
  getDayStemBranchHanzi,
  getLeapMonth,
  getMonthLength,
  getSolarTerms,
  toGregorian,
  toTraditional,
} from "@/lib/calendar-engine";
import { gregorianYmdInTraditionalYear } from "@/lib/festival-date";

const YEAR_FROM = 1900;
const YEAR_TO = 2100;

describe("Okinawa·Amami date dump for independent cross-check", () => {
  it.skipIf(!process.env.UPDATE_OA_DUMP)(
    "writes 1900–2100 JP UTC+9 dates and Amami pillars",
    () => {
      const fixed: object[] = [];
      const leaps: object[] = [];
      for (let y = YEAR_FROM; y <= YEAR_TO; y++) {
        leaps.push({ year: y, leap: getLeapMonth(y, "jp") });
      }

      for (const entry of OKINAWA_AMAMI_FESTIVALS) {
        for (let y = YEAR_FROM; y <= YEAR_TO; y++) {
          let ymd: string | null = null;
          let rule: Record<string, unknown> = { kind: "unknown" };
          try {
            if (entry.solarTermIndex != null) {
              const terms = getSolarTerms(y, "jp");
              ymd =
                terms.find((t) => t.index === entry.solarTermIndex)?.date ??
                null;
              rule = {
                kind: "jieqi",
                index: entry.solarTermIndex,
                lon: (entry.solarTermIndex * 15) % 360,
              };
              fixed.push({
                id: entry.id,
                tradYear: y,
                gregYear: y,
                ymd,
                rule,
              });
              continue;
            }
            if (entry.flags?.monthlyTraditionalDays) continue;
            if (entry.flags?.firstHeavenlyStemInTraditionalMonth) {
              ymd = gregorianYmdInTraditionalYear(
                entry,
                y,
                "jp",
                OKINAWA_AMAMI_FESTIVALS,
              );
              rule = {
                kind: "stemMonth",
                ...entry.flags.firstHeavenlyStemInTraditionalMonth,
              };
            } else if (entry.flags?.nthStemBranchAfterFestival) {
              ymd = gregorianYmdInTraditionalYear(
                entry,
                y,
                "jp",
                OKINAWA_AMAMI_FESTIVALS,
              );
              rule = {
                kind: "afterStem",
                ...entry.flags.nthStemBranchAfterFestival,
              };
            } else if (entry.flags?.lastDayOfMonth12) {
              const day = getMonthLength(y, 12, false, "jp");
              ymd = toGregorian(
                { year: y, month: 12, day, isLeapMonth: false },
                "jp",
              ).date;
              rule = { kind: "lastDay", month: 12 };
            } else if (entry.traditionalMonth >= 1 && entry.traditionalDay >= 1) {
              ymd = toGregorian(
                {
                  year: y,
                  month: entry.traditionalMonth,
                  day: entry.traditionalDay,
                  isLeapMonth: false,
                },
                "jp",
              ).date;
              rule = {
                kind: "md",
                month: entry.traditionalMonth,
                day: entry.traditionalDay,
              };
            }
          } catch {
            ymd = null;
          }
          fixed.push({ id: entry.id, tradYear: y, ymd, rule });
        }
      }

      const amami = [];
      const ara = OKINAWA_AMAMI_FESTIVALS.find((e) => e.id === "oa-arasetsu")!;
      const shi = OKINAWA_AMAMI_FESTIVALS.find((e) => e.id === "oa-shibasashi")!;
      const dun = OKINAWA_AMAMI_FESTIVALS.find((e) => e.id === "oa-dunga")!;
      for (let y = YEAR_FROM; y <= YEAR_TO; y++) {
        const a = gregorianYmdInTraditionalYear(ara, y, "jp", OKINAWA_AMAMI_FESTIVALS);
        const s = gregorianYmdInTraditionalYear(shi, y, "jp", OKINAWA_AMAMI_FESTIVALS);
        const d = gregorianYmdInTraditionalYear(dun, y, "jp", OKINAWA_AMAMI_FESTIVALS);
        amami.push({
          year: y,
          arasetsu: a,
          arasetsuPillar: a ? getDayStemBranchHanzi(a) : null,
          arasetsuTrad: a ? toTraditional(a, "jp") : null,
          shibasashi: s,
          shibasashiPillar: s ? getDayStemBranchHanzi(s) : null,
          dunga: d,
          dungaPillar: d ? getDayStemBranchHanzi(d) : null,
        });
      }

      const payload = {
        yearFrom: YEAR_FROM,
        yearTo: YEAR_TO,
        leap2033: getLeapMonth(2033, "jp"),
        leaps,
        fixed,
        amami,
      };
      const dir = join(process.cwd(), "scripts/fixtures");
      mkdirSync(dir, { recursive: true });
      const out = join(dir, "okinawa-amami-app-dates.json");
      writeFileSync(out, JSON.stringify(payload));
      expect(payload.leap2033).toBe(11);
      expect(fixed.length).toBeGreaterThan(1000);
    },
    120_000,
  );
});
