import { describe, expect, it } from "vitest";
import {
  CHINESE_FESTIVALS,
  getActiveFestivals,
  SANFU_SHUJIU_MARKERS,
  SOLAR_TERM_FESTIVALS,
} from "@/data/festivals";
import {
  formatDetailDateLine,
  formatRokuyoForDate,
  getSolarTerms,
  toGregorian,
  toTraditional,
} from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { DEFAULT_SETTINGS, type UserEvent } from "@/lib/db/schema";
import {
  gregorianYmdForFestivalEntry,
  searchDetailOpenForFestival,
  searchDetailOpenForUserEvent,
} from "@/lib/festival-date";

/** Simulate "today" while searching — must not leak into the detail date. */
const TODAY = "2026-12-27";

const settings = {
  ...DEFAULT_SETTINGS,
  calendarSystem: "cn" as const,
  showSolarTerms: true,
  showSanfuShujiu: true,
  showRokuyo: true,
  packChaoshan: true,
  packMinnanTaiwan: true,
  packJiangnan: false,
  packHakka: false,
  packGuangfu: false,
  packMindong: false,
  packBuddhist: true,
};

function detailDateLine(ymd: string) {
  const trad = toTraditional(ymd, "cn", "zh-CN");
  const line = formatDetailDateLine({
    year: trad.year,
    month: trad.month,
    day: trad.day,
    isLeapMonth: trad.isLeapMonth,
    locale: "zh-CN",
    gregorianYmd: ymd,
    includeTraditionalYear: true,
    sideBySide: true,
  });
  return `${line} · ${formatRokuyoForDate(ymd, "cn", "zh-CN", true)}`;
}

describe("Search → EventDetailSheet date resolution", () => {
  it("opens 中秋节 on its real Gregorian date, not today", () => {
    const festival = CHINESE_FESTIVALS.find((f) => f.id === "cn-zhongqiu")!;
    const expected = toGregorian(
      { year: 2026, month: 8, day: 15, isLeapMonth: false },
      "cn",
    ).date;
    expect(expected).toBe("2026-09-25");
    expect(expected).not.toBe(TODAY);

    const open = searchDetailOpenForFestival(festival, TODAY, "cn");
    expect(open).toEqual({
      kind: "festival",
      id: "cn-zhongqiu",
      ymd: expected,
    });

    const items = itemsForGregorianDate(
      open!.ymd,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    expect(items.map((i) => i.id)).toContain("cn-zhongqiu");

    // Detail header must reflect Mid-Autumn, not Dec 27.
    const line = detailDateLine(open!.ymd);
    expect(line).toContain("2026-09-25");
    expect(line).not.toContain(TODAY);
    expect(detailDateLine(TODAY)).toContain(TODAY);
  });

  it("opens a solar term on its civil date with matching day items", () => {
    const term = SOLAR_TERM_FESTIVALS.find((f) => f.id === "st-dongzhi")!;
    const solstice = getSolarTerms(2026, "cn").find((t) => t.index === 18)!;
    expect(solstice.date).toBe("2026-12-22");
    expect(solstice.date).not.toBe(TODAY);

    const open = searchDetailOpenForFestival(term, "2026-06-15", "cn");
    expect(open).toEqual({
      kind: "solarTerm",
      id: "st-dongzhi",
      ymd: solstice.date,
    });

    const items = itemsForGregorianDate(
      open!.ymd,
      "cn",
      "zh-CN",
      settings,
      [],
    );
    const row = items.find((i) => i.id === "st-dongzhi");
    expect(row?.kind).toBe("solarTerm");
    // Solar-term intro from day-items includes the local timestamp.
    expect(row?.introduction).toContain(solstice.time);
    expect(detailDateLine(open!.ymd)).toContain(solstice.date);
    expect(detailDateLine(open!.ymd)).not.toContain(TODAY);
  });

  it("opens a seasonal marker (初伏) on its Sanfu first day", () => {
    const marker = SANFU_SHUJIU_MARKERS.find((f) => f.id === "ss-chufu")!;
    const ymd = gregorianYmdForFestivalEntry(marker, TODAY, "cn");
    expect(ymd).toBeTruthy();
    expect(ymd).not.toBe(TODAY);

    const open = searchDetailOpenForFestival(marker, TODAY, "cn");
    expect(open).toEqual({ kind: "seasonalMarker", id: "ss-chufu", ymd });

    const items = itemsForGregorianDate(ymd!, "cn", "zh-CN", settings, []);
    expect(items.map((i) => i.id)).toContain("ss-chufu");
    expect(detailDateLine(ymd!)).toContain(ymd!);
  });

  it("opens a user event on its stored gregorianDate, not today", () => {
    const user: UserEvent = {
      id: "user-party",
      title: "同学聚会",
      traditionalYear: 2026,
      traditionalMonth: 3,
      traditionalDay: 3,
      isLeapMonth: false,
      gregorianDate: "2026-04-20",
      allDay: true,
      repeat: "none",
      missingDay30: "advance29",
      leapMonthRegular: "regularOnly",
      leapMonthEvent: "preferLeap",
      color: "#AF52DE",
      createdAt: 1,
      updatedAt: 1,
    };
    expect(user.gregorianDate).not.toBe(TODAY);

    const open = searchDetailOpenForUserEvent(user.id, user.gregorianDate);
    expect(open).toEqual({
      kind: "user",
      id: "user-party",
      ymd: "2026-04-20",
    });

    const items = itemsForGregorianDate(
      open.ymd,
      "cn",
      "zh-CN",
      settings,
      [user],
    );
    expect(items.find((i) => i.id === user.id)?.title).toBe("同学聚会");
    expect(detailDateLine(open.ymd)).toContain("2026-04-20");
    expect(detailDateLine(open.ymd)).not.toContain(TODAY);
  });

  it("resolves expansion-pack festivals (潮汕) relative to the active year", () => {
    const active = getActiveFestivals("cn", settings);
    const guamen = active.find((f) => f.id === "cs-guangumen");
    expect(guamen).toBeTruthy();

    const ymd = gregorianYmdForFestivalEntry(guamen!, TODAY, "cn");
    expect(ymd).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(ymd).not.toBe(TODAY);

    const open = searchDetailOpenForFestival(guamen!, TODAY, "cn");
    expect(open?.ymd).toBe(ymd);
    const items = itemsForGregorianDate(ymd!, "cn", "zh-CN", settings, []);
    expect(items.map((i) => i.id)).toContain("cs-guangumen");

    const qinglong = active.find((f) => f.id === "cs-qinglong-miaohui");
    expect(qinglong).toBeTruthy();
    const qYmd = gregorianYmdForFestivalEntry(qinglong!, TODAY, "cn");
    expect(qYmd).not.toBe(TODAY);
    expect(searchDetailOpenForFestival(qinglong!, TODAY, "cn")?.ymd).toBe(qYmd);
    expect(
      itemsForGregorianDate(qYmd!, "cn", "zh-CN", settings, []).map((i) => i.id),
    ).toContain("cs-qinglong-miaohui");
  });

  it("keeps Korean Dongji / Hansik rules when resolving from Search", () => {
    const dongji = getActiveFestivals("kr", {
      packChaoshan: false,
      packMinnanTaiwan: false,
      packJiangnan: false,
      packHakka: false,
      packGuangfu: false,
      packMindong: false,
      packZhenan: false,
      packBuddhist: false,
      packDaoist: false,
    }).find((f) => f.id === "kr-dongji")!;
    const hansik = getActiveFestivals("kr", {
      packChaoshan: false,
      packMinnanTaiwan: false,
      packJiangnan: false,
      packHakka: false,
      packGuangfu: false,
      packMindong: false,
      packZhenan: false,
      packBuddhist: false,
      packDaoist: false,
    }).find((f) => f.id === "kr-hansik")!;

    expect(gregorianYmdForFestivalEntry(dongji, TODAY, "kr")).toBe(
      "2026-12-22",
    );
    const hansikYmd = gregorianYmdForFestivalEntry(hansik, TODAY, "kr");
    expect(hansikYmd).toMatch(/^2026-/);
    expect(hansikYmd).not.toBe(TODAY);
  });
});
