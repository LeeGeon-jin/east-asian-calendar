/**
 * Dump Okinawa·Amami festival Gregorian dates (JP UTC+9) for trad years 1900–2100.
 * Usage: node --import tsx scripts/dump-okinawa-amami-dates.mjs > /tmp/oa-app-dates.json
 */
import { OKINAWA_AMAMI_FESTIVALS } from "../src/data/festivals/index.ts";
import {
  getDayStemBranchHanzi,
  getLeapMonth,
  getMonthLength,
  getSolarTerms,
  toGregorian,
  toTraditional,
} from "../src/lib/calendar-engine/index.ts";
import { gregorianYmdInTraditionalYear } from "../src/lib/festival-date.ts";

const YEAR_FROM = 1900;
const YEAR_TO = 2100;

const fixed = [];
const leaps = [];

for (let y = YEAR_FROM; y <= YEAR_TO; y++) {
  leaps.push({ year: y, leap: getLeapMonth(y, "jp") });
}

for (const entry of OKINAWA_AMAMI_FESTIVALS) {
  for (let y = YEAR_FROM; y <= YEAR_TO; y++) {
    let ymd = null;
    let rule = { kind: "unknown" };
    try {
      if (entry.solarTermIndex != null) {
        const terms = getSolarTerms(y, "jp");
        ymd = terms.find((t) => t.index === entry.solarTermIndex)?.date ?? null;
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
      if (entry.flags?.firstHeavenlyStemInTraditionalMonth) {
        ymd = gregorianYmdInTraditionalYear(entry, y, "jp", OKINAWA_AMAMI_FESTIVALS);
        rule = {
          kind: "stemMonth",
          ...entry.flags.firstHeavenlyStemInTraditionalMonth,
        };
      } else if (entry.flags?.nthStemBranchAfterFestival) {
        ymd = gregorianYmdInTraditionalYear(entry, y, "jp", OKINAWA_AMAMI_FESTIVALS);
        rule = { kind: "afterStem", ...entry.flags.nthStemBranchAfterFestival };
      } else if (entry.flags?.lastDayOfMonth12) {
        const day = getMonthLength(y, 12, false, "jp");
        ymd = toGregorian(
          { year: y, month: 12, day, isLeapMonth: false },
          "jp",
        ).date;
        rule = { kind: "lastDay", month: 12 };
      } else if (entry.flags?.monthlyTraditionalDays) {
        // Skip monthly rites in year dump (many per year); handled separately.
        continue;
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

// Spot pillars for Amami chain
const amami = [];
for (let y = YEAR_FROM; y <= YEAR_TO; y++) {
  const a = gregorianYmdInTraditionalYear(
    OKINAWA_AMAMI_FESTIVALS.find((e) => e.id === "oa-arasetsu"),
    y,
    "jp",
    OKINAWA_AMAMI_FESTIVALS,
  );
  const s = gregorianYmdInTraditionalYear(
    OKINAWA_AMAMI_FESTIVALS.find((e) => e.id === "oa-shibasashi"),
    y,
    "jp",
    OKINAWA_AMAMI_FESTIVALS,
  );
  const d = gregorianYmdInTraditionalYear(
    OKINAWA_AMAMI_FESTIVALS.find((e) => e.id === "oa-dunga"),
    y,
    "jp",
    OKINAWA_AMAMI_FESTIVALS,
  );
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

process.stdout.write(
  JSON.stringify(
    {
      yearFrom: YEAR_FROM,
      yearTo: YEAR_TO,
      leap2033: getLeapMonth(2033, "jp"),
      leaps,
      fixed,
      amami,
    },
    null,
    0,
  ),
);
