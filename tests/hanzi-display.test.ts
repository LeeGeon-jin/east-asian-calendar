import { describe, expect, it } from "vitest";
import {
  formatDayStemBranch,
  formatDetailDateLine,
  formatEventFormLabel,
  formatSettingsLabel,
  formatFestivalTitle,
  formatMonthSectionTitle,
  formatMonthTitle,
  formatSolarDateWithDayStem,
  formatTraditionalDateTitle,
  DAY_NOM_VI,
  formatTraditionalDayHanziKo,
  formatTraditionalDayNomVi,
  formatTraditionalMonth,
  formatTraditionalMonthDay,
  formatTraditionalMonthHanzi,
  formatVietnameseDayMonth,
  formatYearStemBranch,
  formatYearViewTitle,
  getDayStemBranchHanzi,
  getDayStemBranchLocalized,
  getYearStemBranchLocalized,
  localeShowsHanziSideBySide,
  MONTH_NOM_VI,
  settingsLabelParts,
  uiLabelSideKeys,
  vietnameseNomGlyphCorpus,
  weekDayHeadingParts,
  weekdayShortParts,
  WEEKDAY_HANJA_KO,
  WEEKDAY_HANJA_KO_FULL,
  WEEKDAY_NOM_VI,
} from "@/lib/calendar-engine";
import {
  localizeFestival,
  SOLAR_TERM_FESTIVALS,
  VIETNAMESE_FESTIVALS,
  KOREAN_FESTIVALS,
} from "@/data/festivals";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";
import { itemsForGregorianDate } from "@/lib/day-items";

describe("localeShowsHanziSideBySide", () => {
  it("is on for vi/ko/en and off for Chinese locales", () => {
    expect(localeShowsHanziSideBySide("vi")).toBe(true);
    expect(localeShowsHanziSideBySide("ko")).toBe(true);
    expect(localeShowsHanziSideBySide("en")).toBe(true);
    expect(localeShowsHanziSideBySide("zh-CN")).toBe(false);
    expect(localeShowsHanziSideBySide("zh-TW")).toBe(false);
    expect(localeShowsHanziSideBySide("ja")).toBe(false);
  });
});

describe("Vietnamese word-for-word Hán-Nôm months", () => {
  const expected = [
    [,],
    ["tháng Giêng", "𣎃正"],
    ["tháng Hai", "𣎃𠄩"],
    ["tháng Ba", "𣎃𠀧"],
    ["tháng Tư", "𣎃四"],
    ["tháng Năm", "𣎃𠄼"],
    ["tháng Sáu", "𣎃𦒹"],
    ["tháng Bảy", "𣎃𦉱"],
    ["tháng Tám", "𣎃𠔭"],
    ["tháng Chín", "𣎃𠃩"],
    ["tháng Mười", "𣎃𨒒"],
    ["tháng Một", "𣎃𠬠"],
    ["tháng Chạp", "𣎃臘"],
  ] as const;

  it("maps all 12 months to exact Nom (never 冬月/十月/臘月)", () => {
    for (let m = 1; m <= 12; m++) {
      expect(MONTH_NOM_VI[m]).toBe(expected[m][1]);
      expect(formatTraditionalMonth(m, false, "vi")).toBe(expected[m][0]);
      expect(formatTraditionalMonthHanzi(m, false, "vi")).toBe(expected[m][1]);
      expect(formatMonthTitle(m, false, "vi", true)).toBe(
        `${expected[m][0]} · ${expected[m][1]}`,
      );
      expect(formatMonthTitle(m, false, "vi", true)).not.toMatch(
        /冬月|十月|臘月/,
      );
    }
  });

  it("leap month uses `tháng X nhuận` ↔ `𣎃…潤`", () => {
    expect(formatTraditionalMonth(6, true, "vi")).toBe("tháng Sáu nhuận");
    expect(formatTraditionalMonthHanzi(6, true, "vi")).toBe("𣎃𦒹潤");
    expect(formatMonthTitle(6, true, "vi", true)).toBe(
      "tháng Sáu nhuận · 𣎃𦒹潤",
    );
  });
});

describe("day stem-branch with hanziSideBySide (space, no ·)", () => {
  const ymd = "2026-12-26";

  it("Vietnamese pairs quốc ngữ with Hanzi via a single space", () => {
    expect(getDayStemBranchLocalized(ymd, "vi")).toBe("Giáp Tuất");
    expect(getDayStemBranchHanzi(ymd)).toBe("甲戌");
    expect(formatDayStemBranch(ymd, "vi", true)).toBe("Giáp Tuất 甲戌");
    expect(formatDayStemBranch(ymd, "vi", false)).toBe("Giáp Tuất");
    expect(formatDayStemBranch(ymd, "vi", true)).not.toMatch(/·/);
    expect(
      formatSolarDateWithDayStem(ymd, "vi", {
        showGanZhi: true,
        sideBySide: true,
      }),
    ).toBe("26-12-2026 · Giáp Tuất 甲戌");
    expect(
      formatSolarDateWithDayStem(ymd, "vi", {
        showGanZhi: true,
        sideBySide: false,
      }),
    ).toBe("26-12-2026 · Giáp Tuất");
    expect(
      formatSolarDateWithDayStem(ymd, "vi", {
        showGanZhi: false,
        sideBySide: true,
      }),
    ).toBe("26-12-2026");
  });

  it("Korean pairs Hangul with Hanzi via a single space", () => {
    expect(getDayStemBranchLocalized(ymd, "ko")).toBe("갑술");
    expect(formatDayStemBranch(ymd, "ko", true)).toBe("갑술 甲戌");
    expect(formatDayStemBranch(ymd, "ko", false)).toBe("갑술");
    expect(formatDayStemBranch(ymd, "ko", true)).not.toMatch(/·/);
    expect(
      formatSolarDateWithDayStem(ymd, "ko", {
        showGanZhi: true,
        sideBySide: true,
      }),
    ).toBe("2026-12-26 · 갑술 甲戌");
    expect(
      formatSolarDateWithDayStem(ymd, "ko", {
        showGanZhi: true,
        sideBySide: false,
      }),
    ).toBe("2026-12-26 · 갑술");
  });

  it("does not duplicate Hanzi for zh-CN / zh-TW / ja / en", () => {
    for (const locale of ["zh-CN", "zh-TW", "ja", "en"] as const) {
      expect(getDayStemBranchLocalized(ymd, locale)).toBe("甲戌");
      expect(formatDayStemBranch(ymd, locale, true)).toBe("甲戌");
      expect(formatDayStemBranch(ymd, locale, false)).toBe("甲戌");
      expect(
        formatSolarDateWithDayStem(ymd, locale, {
          showGanZhi: true,
          sideBySide: true,
        }),
      ).toBe("2026-12-26 · 甲戌");
    }
  });
});

describe("year / month titles with hanziSideBySide", () => {
  it("Vietnamese year and month titles", () => {
    expect(getYearStemBranchLocalized(2026, "vi")).toBe("Bính Ngọ");
    expect(formatYearStemBranch(2026, "vi", true)).toBe("Bính Ngọ · 丙午");
    expect(formatYearStemBranch(2026, "vi", false)).toBe("Bính Ngọ");

    expect(formatMonthTitle(10, false, "vi", true)).toBe("tháng Mười · 𣎃𨒒");
    expect(formatMonthTitle(10, false, "vi", false)).toBe("tháng Mười");
    expect(formatMonthTitle(11, false, "vi", true)).toBe("tháng Một · 𣎃𠬠");
    expect(formatMonthTitle(12, false, "vi", true)).toBe("tháng Chạp · 𣎃臘");

    // Regular months omit the year prefix; month 1 keeps it.
    expect(formatMonthSectionTitle(2026, 10, false, "vi", true)).toBe(
      "tháng Mười · 𣎃𨒒",
    );
    expect(formatMonthSectionTitle(2026, 10, false, "vi", false)).toBe(
      "tháng Mười",
    );
    expect(formatMonthSectionTitle(2026, 1, false, "vi", true)).toBe(
      "tháng Giêng · Bính Ngọ · 𣎃正 · 丙午",
    );
    expect(formatMonthSectionTitle(2026, 10, false, "vi", true)).not.toMatch(
      /[（）()]/,
    );
  });

  it("Korean year and month titles use 一月–十二月 Hanja", () => {
    expect(getYearStemBranchLocalized(2026, "ko")).toBe("병오");
    expect(formatYearStemBranch(2026, "ko", true)).toBe("병오 · 丙午");
    expect(formatYearStemBranch(2026, "ko", false)).toBe("병오");

    expect(formatMonthTitle(1, false, "ko", true)).toBe("1월 · 一月");
    expect(formatMonthTitle(10, false, "ko", true)).toBe("10월 · 十月");
    expect(formatMonthTitle(10, false, "ko", false)).toBe("10월");
    expect(formatMonthTitle(11, false, "ko", true)).toBe("11월 · 十一月");
    expect(formatMonthTitle(12, false, "ko", true)).toBe("12월 · 十二月");
    expect(formatMonthTitle(11, true, "ko", true)).toBe("윤11월 · 閏十一月");

    expect(formatMonthSectionTitle(2026, 10, false, "ko", true)).toBe(
      "10월 · 十月",
    );
    expect(formatMonthSectionTitle(2026, 1, false, "ko", true)).toBe(
      "병오 · 1월 · 丙午 · 一月",
    );
    expect(formatMonthTitle(1, false, "ko", true)).not.toMatch(/正月|冬月|臘月/);
    expect(formatMonthTitle(11, false, "ko", true)).not.toMatch(/正月|冬月|臘月/);
    expect(formatMonthTitle(12, false, "ko", true)).not.toMatch(/正月|冬月|臘月/);
  });

  it("English year and month titles", () => {
    expect(getYearStemBranchLocalized(2026, "en")).toBe("Bing-Wu");
    expect(formatYearStemBranch(2026, "en", true)).toBe("Bing-Wu · 丙午");
    expect(formatYearStemBranch(2026, "en", false)).toBe("Bing-Wu");

    expect(formatMonthTitle(10, false, "en", true)).toBe("Month 10 · 十月");
    expect(formatMonthSectionTitle(2026, 10, false, "en", true)).toBe(
      "Month 10 · 十月",
    );
    expect(formatMonthSectionTitle(2026, 1, false, "en", true)).toBe(
      "Bing-Wu · Month 1 · 丙午 · 正月",
    );
  });

  it("Year view titles include stem · hanzi · gregorian year", () => {
    expect(formatYearViewTitle(2027, "vi", true)).toBe("Đinh Mùi · 丁未 · 2027");
    expect(formatYearViewTitle(2027, "ko", true)).toBe("정미 · 丁未 · 2027");
    expect(formatYearViewTitle(2027, "en", true)).toBe("Ding-Wei · 丁未 · 2027");
    expect(formatYearViewTitle(2027, "vi", false)).toBe("Đinh Mùi · 2027");
    expect(formatMonthTitle(1, false, "vi", true)).toBe("tháng Giêng · 𣎃正");
    expect(formatMonthTitle(12, false, "vi", true)).toBe("tháng Chạp · 𣎃臘");
  });

  it("Chinese locales do not duplicate Hanzi", () => {
    expect(formatYearStemBranch(2026, "zh-CN", true)).toBe("丙午");
    expect(formatMonthTitle(10, false, "zh-CN", true)).toBe("十月");
    expect(formatMonthSectionTitle(2026, 10, false, "zh-TW", true)).toBe(
      "十月",
    );
    expect(formatMonthSectionTitle(2026, 1, false, "zh-TW", true)).toBe(
      "丙午 · 正月",
    );
  });
});

describe("festival / solar-term titles", () => {
  it("Vietnamese Minor Snow side-by-side", () => {
    const term = SOLAR_TERM_FESTIVALS.find((s) => s.id === "st-xiaoxue")!;
    const loc = localizeFestival(term, "vi");
    expect(loc.title).toBe("Tiểu tuyết");
    expect(loc.hanzi).toBe("小雪");
    expect(formatFestivalTitle(loc.title, loc.hanzi, true, "vi")).toBe(
      "Tiểu tuyết · 小雪",
    );
    expect(formatFestivalTitle(loc.title, loc.hanzi, false, "vi")).toBe(
      "Tiểu tuyết",
    );
  });

  it("Vietnamese festivals use word-for-word Hán-Nôm / Hán-Việt", () => {
    const tet = localizeFestival(
      VIETNAMESE_FESTIVALS.find((f) => f.id === "vn-tet")!,
      "vi",
    );
    expect(formatFestivalTitle(tet.title, tet.hanzi, true, "vi")).toBe(
      "Tết Nguyên Đán · 節元旦",
    );

    const ram = localizeFestival(
      VIETNAMESE_FESTIVALS.find((f) => f.id === "vn-ramgieng")!,
      "vi",
    );
    expect(formatFestivalTitle(ram.title, ram.hanzi, true, "vi")).toBe(
      "Rằm tháng Giêng · 林𣎃正",
    );

    const vulan = localizeFestival(
      VIETNAMESE_FESTIVALS.find((f) => f.id === "vn-trungnguyen")!,
      "vi",
    );
    expect(formatFestivalTitle(vulan.title, vulan.hanzi, true, "vi")).toBe(
      "Lễ Vu Lan · 禮盂蘭",
    );

    const hung = localizeFestival(
      VIETNAMESE_FESTIVALS.find((f) => f.id === "vn-hungvuong")!,
      "vi",
    );
    expect(formatFestivalTitle(hung.title, hung.hanzi, true, "vi")).toBe(
      "Giỗ Tổ Hùng Vương · 杜祖雄王",
    );
  });

  it("Korean weekday headers stack Hanja under Hangul when enabled", () => {
    expect(WEEKDAY_HANJA_KO.join("")).toBe("月火水木金土日");
    expect(weekdayShortParts(0, "월", "ko", true)).toEqual({
      primary: "월",
      hanzi: "月",
    });
    expect(weekdayShortParts(6, "일", "ko", true)).toEqual({
      primary: "일",
      hanzi: "日",
    });
    expect(weekdayShortParts(0, "월", "ko", false)).toEqual({ primary: "월" });
    expect(weekdayShortParts(0, "T2", "vi", true)).toEqual({ primary: "T2" });
  });

  it("maps Vietnamese lunar days 1–30 to word-for-word Hán-Nôm", () => {
    const expected = [
      ,
      "曚𠬠",
      "曚𠄩",
      "曚𠀧",
      "曚𦊚",
      "曚𠄼",
      "曚𦒹",
      "曚𦉱",
      "曚𠔭",
      "曚𠃩",
      "曚𨒒",
      "𨒒𠬠",
      "𨒒𠄩",
      "𨒒𠀧",
      "𨒒𦊚",
      "𨒒𠄻",
      "𨒒𦒹",
      "𨒒𦉱",
      "𨒒𠔭",
      "𨒒𠃩",
      "𠄩𨒒",
      "𠄩𨒒𠬠",
      "𠄩𨒒𠄩",
      "𠄩𨒒𠀧",
      "𠄩𨒒𦊚",
      "𠄩𨒒𠄻",
      "𠄩𨒒𦒹",
      "𠄩𨒒𦉱",
      "𠄩𨒒𠔭",
      "𠄩𨒒𠃩",
      "𠀧𨒒",
    ] as const;
    for (let d = 1; d <= 30; d++) {
      expect(DAY_NOM_VI[d]).toBe(expected[d]);
      expect(formatTraditionalDayNomVi(d)).toBe(expected[d]!);
      expect(formatTraditionalDayNomVi(d)).not.toMatch(/[0-9]/);
    }
    expect(vietnameseNomGlyphCorpus()).toContain("曚");
    expect(vietnameseNomGlyphCorpus()).toContain("𦊚");
    expect(vietnameseNomGlyphCorpus()).toContain("𠄻");
  });

  it("Day/Week heading splits native and Hanja/Nôm into clean segment lines", () => {
    expect(formatTraditionalDayHanziKo(15)).toBe("十五日");
    expect(formatVietnameseDayMonth(11, 18, false)).toBe("18 tháng Một");
    expect(formatVietnameseDayMonth(1, 1, false)).toBe("mùng 1 tháng Giêng");
    expect(WEEKDAY_HANJA_KO_FULL[2]).toBe("水曜日");
    expect(WEEKDAY_NOM_VI[5]).toBe("次𦉱");
    expect(WEEKDAY_NOM_VI[6]).toBe("主日");

    const koOn = weekDayHeadingParts({
      year: 2026,
      month: 11,
      day: 15,
      isLeapMonth: false,
      weekdayIndex: 2,
      weekdayLabel: "수요일",
      locale: "ko",
      sideBySide: true,
      showYearStem: true,
    });
    expect(koOn.primarySegments).toEqual([
      getYearStemBranchLocalized(2026, "ko"),
      "11월 15일",
      "수요일",
    ]);
    expect(koOn.hanziSegments).toEqual(["丙午", "十一月 十五日", "水曜日"]);

    const koOff = weekDayHeadingParts({
      year: 2026,
      month: 11,
      day: 15,
      isLeapMonth: false,
      weekdayIndex: 2,
      weekdayLabel: "수요일",
      locale: "ko",
      sideBySide: true,
      showYearStem: false,
    });
    expect(koOff.primarySegments).toEqual(["11월 15일", "수요일"]);
    expect(koOff.hanziSegments).toEqual(["十一月 十五日", "水曜日"]);

    const viOn = weekDayHeadingParts({
      year: 2026,
      month: 11,
      day: 18,
      isLeapMonth: false,
      weekdayIndex: 5,
      weekdayLabel: "Thứ Bảy",
      locale: "vi",
      sideBySide: true,
      showYearStem: true,
    });
    expect(viOn.primarySegments).toEqual([
      "Thứ Bảy",
      "18 tháng Một",
      getYearStemBranchLocalized(2026, "vi"),
    ]);
    expect(viOn.hanziSegments).toEqual(["次𦉱", "𨒒𠔭 𣎃𠬠", "丙午"]);
    expect(viOn.hanziSegments?.join("")).not.toMatch(/[0-9]/);

    const viMung1 = weekDayHeadingParts({
      year: 2026,
      month: 1,
      day: 1,
      isLeapMonth: false,
      weekdayIndex: 1, // Thứ Ba (Monday-first index)
      weekdayLabel: "Thứ Ba",
      locale: "vi",
      sideBySide: true,
      showYearStem: true,
    });
    expect(viMung1.primarySegments).toEqual([
      "Thứ Ba",
      "mùng 1 tháng Giêng",
      getYearStemBranchLocalized(2026, "vi"),
    ]);
    expect(viMung1.hanziSegments).toEqual(["次𠀧", "曚𠬠 𣎃正", "丙午"]);

    const viNoSide = weekDayHeadingParts({
      year: 2026,
      month: 11,
      day: 18,
      isLeapMonth: false,
      weekdayIndex: 5,
      weekdayLabel: "Thứ Bảy",
      locale: "vi",
      sideBySide: false,
      showYearStem: true,
    });
    expect(viNoSide.hanziSegments).toBeUndefined();
    expect(viNoSide.primarySegments).toEqual([
      "Thứ Bảy",
      "18 tháng Một",
      "Bính Ngọ",
    ]);

    const enOn = weekDayHeadingParts({
      year: 2026,
      month: 11,
      day: 15,
      isLeapMonth: false,
      weekdayIndex: 2,
      weekdayLabel: "Wed",
      locale: "en",
      sideBySide: true,
      showYearStem: true,
    });
    expect(enOn.primarySegments).toEqual([
      "Bing-Wu",
      "Month 11, Day 15",
      "Wed",
    ]);
    expect(enOn.hanziSegments).toEqual(["丙午", "冬月十五"]);
    expect(enOn.primarySegments.join(" · ")).not.toMatch(/[丙午冬月]/);

    const enOff = weekDayHeadingParts({
      year: 2026,
      month: 11,
      day: 15,
      isLeapMonth: false,
      weekdayIndex: 2,
      weekdayLabel: "Wed",
      locale: "en",
      sideBySide: false,
      showYearStem: true,
    });
    expect(enOff.primarySegments).toEqual([
      "Bing-Wu",
      "Month 11, Day 15",
      "Wed",
    ]);
    expect(enOff.hanziSegments).toBeUndefined();
  });

  it("Korean Seollal / Daeboreum / Chuseok / Baekjung / Jungyang", () => {
    const seollal = localizeFestival(
      KOREAN_FESTIVALS.find((f) => f.id === "kr-seollal")!,
      "ko",
    );
    // Pure native Korean — no Hanja
    expect(formatFestivalTitle(seollal.title, seollal.hanzi, true, "ko")).toBe(
      "설날",
    );

    const daeboreum = localizeFestival(
      KOREAN_FESTIVALS.find((f) => f.id === "kr-daeboreum")!,
      "ko",
    );
    expect(
      formatFestivalTitle(daeboreum.title, daeboreum.hanzi, true, "ko"),
    ).toBe("정월대보름 · 正月大보름");

    const chuseok = localizeFestival(
      KOREAN_FESTIVALS.find((f) => f.id === "kr-chuseok")!,
      "ko",
    );
    expect(formatFestivalTitle(chuseok.title, chuseok.hanzi, true, "ko")).toBe(
      "추석 · 秋夕",
    );

    const baekjung = localizeFestival(
      KOREAN_FESTIVALS.find((f) => f.id === "kr-baekjung")!,
      "ko",
    );
    expect(
      formatFestivalTitle(baekjung.title, baekjung.hanzi, true, "ko"),
    ).toBe("백중 · 百中");

    const jungyang = localizeFestival(
      KOREAN_FESTIVALS.find((f) => f.id === "kr-jungyang")!,
      "ko",
    );
    expect(
      formatFestivalTitle(jungyang.title, jungyang.hanzi, true, "ko"),
    ).toBe("중양절 · 重陽節");
  });

  it("all 24 solar terms have traditional Hanzi for vi and ko", () => {
    const expectedVi: Record<string, [string, string]> = {
      "st-lichun": ["Lập xuân", "立春"],
      "st-yushui": ["Vũ thủy", "雨水"],
      "st-jingzhe": ["Kinh trập", "驚蟄"],
      "st-chunfen": ["Xuân phân", "春分"],
      "st-qingming": ["Thanh minh", "清明"],
      "st-guyu": ["Cốc vũ", "穀雨"],
      "st-lixia": ["Lập hạ", "立夏"],
      "st-xiaoman": ["Tiểu mãn", "小滿"],
      "st-mangzhong": ["Mang chủng", "芒種"],
      "st-xiazhi": ["Hạ chí", "夏至"],
      "st-xiaoshu": ["Tiểu thử", "小暑"],
      "st-dashu": ["Đại thử", "大暑"],
      "st-liqiu": ["Lập thu", "立秋"],
      "st-chushu": ["Xử thử", "處暑"],
      "st-bailu": ["Bạch lộ", "白露"],
      "st-qiufen": ["Thu phân", "秋分"],
      "st-hanlu": ["Hàn lộ", "寒露"],
      "st-shuangjiang": ["Sương giáng", "霜降"],
      "st-lidong": ["Lập đông", "立冬"],
      "st-xiaoxue": ["Tiểu tuyết", "小雪"],
      "st-daxue": ["Đại tuyết", "大雪"],
      "st-dongzhi": ["Đông chí", "冬至"],
      "st-xiaohan": ["Tiểu hàn", "小寒"],
      "st-dahan": ["Đại hàn", "大寒"],
    };
    const expectedKo: Record<string, [string, string]> = {
      "st-lichun": ["입춘", "立春"],
      "st-yushui": ["우수", "雨水"],
      "st-jingzhe": ["경칩", "驚蟄"],
      "st-chunfen": ["춘분", "春分"],
      "st-qingming": ["청명", "清明"],
      "st-guyu": ["곡우", "穀雨"],
      "st-lixia": ["입하", "立夏"],
      "st-xiaoman": ["소만", "小滿"],
      "st-mangzhong": ["망종", "芒種"],
      "st-xiazhi": ["하지", "夏至"],
      "st-xiaoshu": ["소서", "小暑"],
      "st-dashu": ["대서", "大暑"],
      "st-liqiu": ["입추", "立秋"],
      "st-chushu": ["처서", "處暑"],
      "st-bailu": ["백로", "白露"],
      "st-qiufen": ["추분", "秋分"],
      "st-hanlu": ["한로", "寒露"],
      "st-shuangjiang": ["상강", "霜降"],
      "st-lidong": ["입동", "立冬"],
      "st-xiaoxue": ["소설", "小雪"],
      "st-daxue": ["대설", "大雪"],
      "st-dongzhi": ["동지", "冬至"],
      "st-xiaohan": ["소한", "小寒"],
      "st-dahan": ["대한", "大寒"],
    };
    expect(SOLAR_TERM_FESTIVALS).toHaveLength(24);
    for (const term of SOLAR_TERM_FESTIVALS) {
      const [viTitle, viHanzi] = expectedVi[term.id]!;
      const [koTitle, koHanzi] = expectedKo[term.id]!;
      const vi = localizeFestival(term, "vi");
      const ko = localizeFestival(term, "ko");
      expect(formatFestivalTitle(vi.title, vi.hanzi, true, "vi")).toBe(
        `${viTitle} · ${viHanzi}`,
      );
      expect(formatFestivalTitle(ko.title, ko.hanzi, true, "ko")).toBe(
        `${koTitle} · ${koHanzi}`,
      );
      expect(viHanzi).not.toMatch(/[满惊蛰处谷灶]/);
      expect(koHanzi).not.toMatch(/[满惊蛰处谷灶]/);
    }
  });

  it("Vietnamese Kitchen Gods uses traditional 竈", () => {
    const tao = localizeFestival(
      VIETNAMESE_FESTIVALS.find((f) => f.id === "vn-taoquan")!,
      "vi",
    );
    expect(formatFestivalTitle(tao.title, tao.hanzi, true, "vi")).toBe(
      "Ông Công Ông Táo · 翁公翁竈",
    );
  });

  it("English Minor Snow side-by-side", () => {
    const term = localizeFestival(
      SOLAR_TERM_FESTIVALS.find((s) => s.id === "st-xiaoxue")!,
      "en",
    );
    expect(formatFestivalTitle(term.title, term.hanzi, true, "en")).toBe(
      "Minor Snow · 小雪",
    );
  });

  it("itemsForGregorianDate attaches/omits hanzi from setting", () => {
    const on = itemsForGregorianDate(
      "2026-11-22",
      "vi",
      "vi",
      { ...DEFAULT_SETTINGS, calendarSystem: "vi", hanziSideBySide: true },
      [],
    );
    const snow = on.find((i) => i.id === "st-xiaoxue");
    expect(snow?.title).toBe("Tiểu tuyết");
    expect(snow?.hanzi).toBe("小雪");

    const off = itemsForGregorianDate(
      "2026-11-22",
      "vi",
      "vi",
      { ...DEFAULT_SETTINGS, calendarSystem: "vi", hanziSideBySide: false },
      [],
    );
    expect(off.find((i) => i.id === "st-xiaoxue")?.hanzi).toBeUndefined();
  });
});

describe("Vietnamese date spacing", () => {
  it("puts a space between month name and day number", () => {
    expect(formatTraditionalMonthDay(10, 14, false, "vi")).toBe(
      "14 tháng Mười",
    );
    expect(formatTraditionalMonthDay(11, 14, false, "vi")).toBe(
      "14 tháng Một",
    );
    expect(formatTraditionalMonthDay(12, 23, false, "vi")).toBe(
      "23 tháng Chạp",
    );
    expect(formatTraditionalMonthDay(1, 28, false, "vi")).toBe(
      "28 tháng Giêng",
    );
    expect(
      formatDetailDateLine({
        year: 2026,
        month: 10,
        day: 14,
        isLeapMonth: false,
        locale: "vi",
        gregorianYmd: "2026-11-22",
      }),
    ).toBe("14 tháng Mười năm 2026 · 22-11-2026");
    expect(
      formatDetailDateLine({
        year: 2026,
        month: 11,
        day: 14,
        isLeapMonth: false,
        locale: "vi",
        gregorianYmd: "2026-12-22",
      }),
    ).toBe("14 tháng Một năm 2026 · 22-12-2026");
    expect(
      formatDetailDateLine({
        year: 2026,
        month: 12,
        day: 23,
        isLeapMonth: false,
        locale: "vi",
        gregorianYmd: "2027-01-30",
      }),
    ).toBe("23 tháng Chạp năm 2026 · 30-01-2027");
    expect(
      formatDetailDateLine({
        year: 2026,
        month: 10,
        day: 14,
        isLeapMonth: false,
        locale: "vi",
        gregorianYmd: "2026-11-22",
        sideBySide: true,
      }),
    ).toBe("14 tháng Mười năm 2026 · 𨒒𦊚 𣎃𨒒 · 22-11-2026");
    expect(
      formatDetailDateLine({
        year: 2026,
        month: 10,
        day: 14,
        isLeapMonth: false,
        locale: "vi",
        gregorianYmd: "2026-11-22",
        includeTraditionalYear: false,
        sideBySide: true,
      }),
    ).toBe("14 tháng Mười · 𨒒𦊚 𣎃𨒒 · 22-11-2026");
  });

  it("user events never receive hanzi from itemsForGregorianDate", () => {
    const items = itemsForGregorianDate(
      "2026-12-26",
      "vi",
      "vi",
      { ...DEFAULT_SETTINGS, calendarSystem: "vi", hanziSideBySide: true },
      [
        {
          id: "ev-user-1",
          title: "My custom note",
          notes: "",
          traditionalYear: 2026,
          traditionalMonth: 11,
          traditionalDay: 18,
          isLeapMonth: false,
          gregorianDate: "2026-12-26",
          allDay: true,
          repeat: "none",
          repeatEnd: "never",
          reminderMinutes: null,
          missingDay30: "advance29",
          leapMonthRegular: "regularOnly",
          leapMonthEvent: "preferLeap",
          color: "#AF52DE",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
    );
    const user = items.find((i) => i.id === "ev-user-1");
    expect(user?.kind).toBe("user");
    expect(user?.title).toBe("My custom note");
    expect(user?.hanzi).toBeUndefined();
  });

  it("spaces Korean month and day", () => {
    expect(formatTraditionalMonthDay(10, 14, false, "ko")).toBe("10월 14일");
  });
});

describe("no parentheses in side-by-side titles", () => {
  it("section and date titles use · only", () => {
    const section = formatMonthSectionTitle(2026, 11, false, "vi", true);
    expect(section).toBe("tháng Một · 𣎃𠬠");
    expect(section).not.toMatch(/[（）()]/);

    const dateTitle = formatTraditionalDateTitle({
      year: 2026,
      month: 10,
      day: 14,
      isLeapMonth: false,
      locale: "vi",
      sideBySide: true,
    });
    expect(dateTitle).toBe("14 tháng Mười · Bính Ngọ · 𨒒𦊚 𣎃𨒒 · 丙午");
    expect(dateTitle).not.toMatch(/[（）()]/);

    expect(
      formatMonthSectionTitle(2026, 10, false, "en", true),
    ).not.toMatch(/[（）()]/);
    expect(
      formatDetailDateLine({
        year: 2026,
        month: 10,
        day: 1,
        isLeapMonth: false,
        locale: "zh-CN",
        gregorianYmd: "2026-11-09",
        includeTraditionalYear: false,
      }),
    ).toBe("十月初一 · 2026-11-09");
  });
});

describe("Event form side-by-side labels", () => {
  it("Vietnamese New Event title uses word-for-word 事件𡤓", () => {
    expect(
      formatEventFormLabel("event.new", "Sự kiện mới", "vi", true),
    ).toBe("Sự kiện mới · 事件𡤓");
    expect(
      formatEventFormLabel("event.new", "Sự kiện mới", "vi", true),
    ).toContain("\u{21913}");
    expect(
      formatEventFormLabel("event.new", "Sự kiện mới", "vi", false),
    ).toBe("Sự kiện mới");
  });

  it("Vietnamese New Event form labels use word-for-word Hán-Nôm", () => {
    expect(formatEventFormLabel("event.title", "Tiêu đề", "vi", true)).toBe(
      "Tiêu đề · 標題",
    );
    expect(
      formatEventFormLabel("event.date", "Ngày âm lịch", "vi", true),
    ).toBe("Ngày âm lịch · 𣈜陰曆");
    expect(formatEventFormLabel("allDay", "Cả ngày", "vi", true)).toBe(
      "Cả ngày · 哿𣈜",
    );
    expect(formatEventFormLabel("event.repeat", "Lặp lại", "vi", true)).toBe(
      "Lặp lại · 立吏",
    );
    expect(
      formatEventFormLabel(
        "event.repeatEnd",
        "Kết thúc lặp lại",
        "vi",
        true,
      ),
    ).toBe("Kết thúc lặp lại · 結束立吏");
    expect(
      formatEventFormLabel("event.repeatEnd.endsAt", "Kết thúc tại", "vi", true),
    ).toBe("Kết thúc tại · 結束在");
    expect(
      formatEventFormLabel(
        "event.repeatEnd.endDate",
        "Ngày kết thúc",
        "vi",
        true,
      ),
    ).toBe("Ngày kết thúc · 𣈜結束");
    expect(
      formatEventFormLabel("event.reminder", "Nhắc nhở", "vi", true),
    ).toBe("Nhắc nhở · 𢩮𠲤");
    expect(formatEventFormLabel("event.notes", "Ghi chú", "vi", true)).toBe(
      "Ghi chú · 記註",
    );
    expect(formatEventFormLabel("save", "Lưu", "vi", true)).toBe("Lưu · 留");
  });

  it("Vietnamese / Korean Event Detail subheadings", () => {
    expect(formatEventFormLabel("allDay", "Cả ngày", "vi", true)).toBe(
      "Cả ngày · 哿𣈜",
    );
    expect(formatEventFormLabel("event.category", "Lịch", "vi", true)).toBe(
      "Lịch · 曆",
    );
    expect(formatEventFormLabel("event.details", "Chi tiết", "vi", true)).toBe(
      "Chi tiết · 細節",
    );
    expect(formatEventFormLabel("allDay", "종일", "ko", true)).toBe(
      "종일 · 終日",
    );
    expect(
      formatEventFormLabel("event.details", "상세 정보", "ko", true),
    ).toBe("상세 정보 · 詳細 情報");
    expect(formatEventFormLabel("event.category", "달력", "ko", true)).toBe(
      "달력 · 달曆",
    );
    expect(
      formatSettingsLabel(
        "settings.festivals.solarTerms",
        "이십사절기",
        "ko",
        true,
      ),
    ).toBe("이십사절기 · 二十四節氣");
    expect(
      formatSettingsLabel(
        "settings.festivals.solarTerms",
        "Hai mươi tư tiết khí",
        "vi",
        true,
      ),
    ).toBe("Hai mươi tư tiết khí · 𠄩𨒒四節氣");
  });

  it("Korean form labels use authentic Hanja without forcing native words", () => {
    expect(formatEventFormLabel("event.new", "새 일정", "ko", true)).toBe(
      "새 일정 · 새 日程",
    );
    expect(formatEventFormLabel("event.title", "제목", "ko", true)).toBe(
      "제목 · 題目",
    );
    expect(formatEventFormLabel("event.date", "음력 날짜", "ko", true)).toBe(
      "음력 날짜 · 陰曆 날짜",
    );
    expect(formatEventFormLabel("event.repeat", "반복", "ko", true)).toBe(
      "반복 · 反復",
    );
    expect(
      formatEventFormLabel("event.repeatEnd", "반복 종료", "ko", true),
    ).toBe("반복 종료 · 反復 終了");
    expect(formatEventFormLabel("event.repeatEnd.endsAt", "종료", "ko", true)).toBe(
      "종료 · 終了",
    );
    expect(
      formatEventFormLabel("event.repeatEnd.endDate", "종료 날짜", "ko", true),
    ).toBe("종료 날짜 · 終了 날짜");
    expect(formatEventFormLabel("event.notes", "기록", "ko", true)).toBe(
      "기록 · 記錄",
    );
    expect(formatEventFormLabel("save", "저장", "ko", true)).toBe(
      "저장 · 貯藏",
    );
    // Pure native — no Hanja forced onto 알림
    expect(formatEventFormLabel("event.reminder", "알림", "ko", true)).toBe(
      "알림",
    );
    expect(formatEventFormLabel("event.new", "새 일정", "ko", true)).not.toMatch(
      /[（）()]/,
    );
  });

  it("English New Event title side-by-side", () => {
    expect(formatEventFormLabel("event.new", "New Event", "en", true)).toBe(
      "New Event · 新建事件",
    );
    expect(formatEventFormLabel("event.new", "New Event", "en", false)).toBe(
      "New Event",
    );
  });

  it("English New Event form labels use Traditional Hanzi", () => {
    expect(formatEventFormLabel("event.title", "Title", "en", true)).toBe(
      "Title · 標題",
    );
    expect(
      formatEventFormLabel("event.date", "Traditional date", "en", true),
    ).toBe("Traditional date · 農曆日期");
    expect(formatEventFormLabel("allDay", "All-day", "en", true)).toBe(
      "All-day · 全天",
    );
    expect(formatEventFormLabel("event.repeat", "Repeat", "en", true)).toBe(
      "Repeat · 重複",
    );
    expect(
      formatEventFormLabel("event.reminder", "Reminder", "en", true),
    ).toBe("Reminder · 提醒");
    expect(formatEventFormLabel("event.notes", "Notes", "en", true)).toBe(
      "Notes · 備註",
    );
    expect(formatEventFormLabel("save", "Save", "en", true)).toBe(
      "Save · 儲存",
    );
    expect(
      formatEventFormLabel(
        "event.repeat.yearly",
        "Every traditional year",
        "en",
        true,
      ),
    ).toBe("Every traditional year · 每年按農曆重複");
    expect(formatEventFormLabel("save", "Save", "en", false)).toBe("Save");
    // Reminder dropdown options stay primary-only (same as ko / vi).
    expect(
      formatEventFormLabel(
        "event.reminder.allDay.onDay9",
        "On day of event (9:00 AM)",
        "en",
        true,
      ),
    ).toBe("On day of event (9:00 AM)");
  });

  it("Edit Event title side-by-side for vi / ko / en", () => {
    expect(
      formatEventFormLabel("event.edit", "Sửa sự kiện", "vi", true),
    ).toBe("Sửa sự kiện · 所事件");
    expect(
      formatEventFormLabel("event.edit", "Sửa sự kiện", "vi", false),
    ).toBe("Sửa sự kiện");
    expect(formatEventFormLabel("event.edit", "일정 편집", "ko", true)).toBe(
      "일정 편집 · 日程 編輯",
    );
    expect(formatEventFormLabel("event.edit", "Edit Event", "en", true)).toBe(
      "Edit Event · 編輯事件",
    );
    expect(formatEventFormLabel("event.edit", "Edit Event", "en", false)).toBe(
      "Edit Event",
    );
  });
});

describe("Settings sheet side-by-side labels", () => {
  it("Korean settings title, tabs, and sections", () => {
    expect(formatSettingsLabel("settings", "설정", "ko", true)).toBe(
      "설정 · 設定",
    );
    expect(
      formatSettingsLabel("settings.tab.general", "일반", "ko", true),
    ).toBe("일반 · 一般");
    expect(
      formatSettingsLabel("settings.tab.festivals", "명절", "ko", true),
    ).toBe("명절 · 名節");
    expect(
      formatSettingsLabel("settings.tab.appearance", "화면", "ko", true),
    ).toBe("화면 · 畫面");
    expect(
      formatSettingsLabel("settings.language", "표시 언어", "ko", true),
    ).toBe("표시 언어 · 表示 言語");
    expect(
      formatSettingsLabel(
        "settings.language.system",
        "기기 기본값",
        "ko",
        true,
      ),
    ).toBe("기기 기본값 · 機器 基本값");
    expect(
      formatSettingsLabel("settings.system.cn", "중국 (UTC+8)", "ko", true),
    ).toBe("중국 · 中國 (UTC+8)");
    expect(
      formatSettingsLabel("settings.system.vi", "월남 (UTC+7)", "ko", true),
    ).toBe("월남 · 越南 (UTC+7)");
    expect(
      formatSettingsLabel("settings.system.kr", "한국 (UTC+9)", "ko", true),
    ).toBe("한국 · 韓國 (UTC+9)");
    expect(
      formatSettingsLabel(
        "settings.system.jp",
        "일본 구력 (UTC+9)",
        "ko",
        true,
      ),
    ).toBe("일본 구력 · 日本 舊曆 (UTC+9)");
    expect(
      formatSettingsLabel(
        "settings.backup",
        "자료 보관 (.json)",
        "ko",
        true,
      ),
    ).toBe("자료 보관 · 資料 保管 (.json)");
    expect(
      formatSettingsLabel(
        "settings.restore",
        "자료 되돌리기 (.json)",
        "ko",
        true,
      ),
    ).toBe("자료 되돌리기 · 資料 되돌리기 (.json)");
    expect(
      formatSettingsLabel(
        "settings.icsExport",
        ".ics 내보내기 (십 년)",
        "ko",
        true,
      ),
    ).toBe(".ics 내보내기 (십 년 · 十年)");
    expect(
      formatSettingsLabel("settings.calendarSystem", "역법 체계", "ko", true),
    ).toBe("역법 체계 · 曆法 體系");
    expect(
      formatSettingsLabel("settings.weekStart", "주 시작 요일", "ko", true),
    ).toBe("주 시작 요일 · 週 始作 曜日");
    expect(
      formatSettingsLabel("settings.weekStart.monday", "월요일", "ko", true),
    ).toBe("월요일 · 月曜日");
    expect(
      formatSettingsLabel("settings.weekStart.sunday", "일요일", "ko", true),
    ).toBe("일요일 · 日曜日");
    expect(
      formatSettingsLabel("settings.festivals", "전통 역주", "ko", true),
    ).toBe("전통 역주 · 傳統曆註");
    expect(
      formatSettingsLabel("settings.festivals.ganZhi", "일간지", "ko", true),
    ).toBe("일간지 · 日干支");
    expect(
      formatSettingsLabel("settings.packs.religions", "전통 종교", "ko", true),
    ).toBe("전통 종교 · 傳統 宗教");
    expect(
      formatSettingsLabel("settings.packs.buddhist", "대승불교", "ko", true),
    ).toBe("대승불교 · 大乘佛教");
    expect(
      formatSettingsLabel("settings.packs.daoist", "도교", "ko", true),
    ).toBe("도교 · 道教");
    expect(
      formatSettingsLabel(
        "settings.packs.regional",
        "화하 지역 민속",
        "ko",
        true,
      ),
    ).toBe("화하 지역 민속 · 華夏 地域 民俗");
    expect(
      formatSettingsLabel("settings.packs.chaoshan", "조산", "ko", true),
    ).toBe("조산 · 潮汕");
    expect(
      formatEventFormLabel("category.chaoshan", "조산", "ko", true),
    ).toBe("조산 · 潮汕");
    expect(
      formatSettingsLabel(
        "settings.packs.minnanTaiwan",
        "민남·대만",
        "ko",
        true,
      ),
    ).toBe("민남·대만 · 閩南·臺灣");
    expect(
      formatEventFormLabel("category.minnanTaiwan", "민남·대만", "ko", true),
    ).toBe("민남·대만 · 閩南·臺灣");
    expect(
      formatSettingsLabel("settings.packs.hakka", "객가", "ko", true),
    ).toBe("객가 · 客家");
    expect(
      formatEventFormLabel("category.hakka", "객가", "ko", true),
    ).toBe("객가 · 客家");
    expect(
      formatSettingsLabel("settings.packs.guangfu", "광부", "ko", true),
    ).toBe("광부 · 廣府");
    expect(
      formatEventFormLabel("category.guangfu", "광부", "ko", true),
    ).toBe("광부 · 廣府");
    expect(
      formatSettingsLabel("settings.packs.mindong", "민동", "ko", true),
    ).toBe("민동 · 閩東");
    expect(
      formatEventFormLabel("category.mindong", "민동", "ko", true),
    ).toBe("민동 · 閩東");
    expect(
      formatSettingsLabel("settings.packs.wuyue", "오월 지방", "ko", true),
    ).toBe("오월 지방 · 吳越 地方");
    expect(
      formatEventFormLabel("category.wuyue", "오월 지방", "ko", true),
    ).toBe("오월 지방 · 吳越 地方");
    expect(
      formatSettingsLabel(
        "settings.packs.ethnic",
        "중국 소수민족",
        "ko",
        true,
      ),
    ).toBe("중국 소수민족 · 中國 少數民族");
    expect(
      formatSettingsLabel("settings.packs.zhongnan", "중남", "ko", true),
    ).toBe("중남 · 中南");
    expect(
      formatEventFormLabel("category.zhongnan", "중남", "ko", true),
    ).toBe("중남 · 中南");
    expect(
      formatSettingsLabel("settings.packs.xinan", "서남", "ko", true),
    ).toBe("서남 · 西南");
    expect(
      formatEventFormLabel("category.xinan", "서남", "ko", true),
    ).toBe("서남 · 西南");
    expect(
      formatSettingsLabel("settings.packs.beifang", "북방", "ko", true),
    ).toBe("북방 · 北方");
    expect(
      formatEventFormLabel("category.beifang", "북방", "ko", true),
    ).toBe("북방 · 北方");
    expect(formatSettingsLabel("search", "검색", "ko", true)).toBe(
      "검색 · 檢索",
    );
    expect(
      formatSettingsLabel(
        "archive.hint",
        "범위 안 모든 일정의 목록을 내보냅니다",
        "ko",
        true,
      ),
    ).toBe(
      "범위 안 모든 일정의 목록을 내보냅니다 · 範圍 안 모든 日程의 目錄을 내보냅니다",
    );
    // Archive UI stacks hint Hanzi on its own line (no · between lines).
    expect(
      settingsLabelParts(
        "archive.hint",
        "범위 안 모든 일정의 목록을 내보냅니다",
        "ko",
        true,
      ),
    ).toEqual({
      primary: "범위 안 모든 일정의 목록을 내보냅니다",
      hanzi: "範圍 안 모든 日程의 目錄을 내보냅니다",
    });
    expect(
      settingsLabelParts(
        "archive.hint",
        "Xuất danh sách mọi sự kiện trong phạm vi",
        "vi",
        true,
      ),
    ).toEqual({
      primary: "Xuất danh sách mọi sự kiện trong phạm vi",
      hanzi: "出名冊諸事件𥪝範圍",
    });
    expect(
      settingsLabelParts(
        "archive.hint",
        "Export a list of all events in the selected range",
        "en",
        true,
      ),
    ).toEqual({
      primary: "Export a list of all events in the selected range",
      hanzi: "匯出範圍內所有事件的列表",
    });
    expect(
      settingsLabelParts(
        "archive.hint",
        "범위 안 모든 일정의 목록을 내보냅니다",
        "ko",
        false,
      ),
    ).toEqual({ primary: "범위 안 모든 일정의 목록을 내보냅니다" });
    // Archive export / print buttons stack Hanzi under the primary (no ·).
    expect(
      settingsLabelParts(
        "archive.exportMd",
        "색채 문서 내보내기 (.md)",
        "ko",
        true,
      ),
    ).toEqual({
      primary: "색채 문서 내보내기 (.md)",
      hanzi: "色彩 文書 내보내기",
    });
    expect(
      settingsLabelParts("archive.printPdf", "인쇄 / PDF 저장", "ko", true),
    ).toEqual({
      primary: "인쇄 / PDF 저장",
      hanzi: "印刷 / PDF 貯藏",
    });
    expect(
      settingsLabelParts(
        "archive.exportMd",
        "Xuất văn bản có màu (.md)",
        "vi",
        true,
      ),
    ).toEqual({
      primary: "Xuất văn bản có màu (.md)",
      hanzi: "出文本𣎏牟",
    });
    expect(
      settingsLabelParts("archive.printPdf", "In / Lưu PDF", "vi", true),
    ).toEqual({
      primary: "In / Lưu PDF",
      hanzi: "印 / 留 PDF",
    });
    expect(
      settingsLabelParts(
        "archive.exportMd",
        "Export colored Markdown",
        "en",
        true,
      ),
    ).toEqual({
      primary: "Export colored Markdown",
      hanzi: "匯出彩色 Markdown",
    });
    expect(
      settingsLabelParts(
        "archive.printPdf",
        "Print / Save as PDF",
        "en",
        true,
      ),
    ).toEqual({
      primary: "Print / Save as PDF",
      hanzi: "列印 / 存為 PDF",
    });
    expect(
      settingsLabelParts(
        "archive.exportMd",
        "Export colored Markdown",
        "en",
        false,
      ),
    ).toEqual({ primary: "Export colored Markdown" });
    expect(formatSettingsLabel("settings", "설정", "ko", true)).not.toMatch(
      /[（）()]/,
    );
  });

  it("Vietnamese settings title uses verified 掑達", () => {
    expect(formatSettingsLabel("settings", "Cài đặt", "vi", true)).toBe(
      "Cài đặt · 掑達",
    );
    expect(
      formatSettingsLabel("settings.tab.general", "Chung", "vi", true),
    ).toBe("Chung · 終");
    expect(
      formatSettingsLabel("settings.tab.festivals", "Lễ hội", "vi", true),
    ).toBe("Lễ hội · 禮會");
    expect(
      formatSettingsLabel(
        "settings.festivals",
        "Lịch chú truyền thống",
        "vi",
        true,
      ),
    ).toBe("Lịch chú truyền thống · 曆注傳統");
    expect(
      formatSettingsLabel(
        "settings.packs.religions",
        "Tôn giáo truyền thống",
        "vi",
        true,
      ),
    ).toBe("Tôn giáo truyền thống · 宗教傳統");
    expect(
      formatSettingsLabel(
        "settings.packs.buddhist",
        "Phật giáo Đại thừa",
        "vi",
        true,
      ),
    ).toBe("Phật giáo Đại thừa · 佛教大乘");
    expect(
      formatSettingsLabel("settings.packs.daoist", "Đạo giáo", "vi", true),
    ).toBe("Đạo giáo · 道教");
    expect(
      formatSettingsLabel(
        "settings.packs.regional",
        "Dân gian địa phương Hoa Hạ",
        "vi",
        true,
      ),
    ).toBe("Dân gian địa phương Hoa Hạ · 民間地方華夏");
    expect(
      formatSettingsLabel("settings.packs.chaoshan", "Triều Sán", "vi", true),
    ).toBe("Triều Sán · 潮汕");
    expect(
      formatEventFormLabel("category.chaoshan", "Triều Sán", "vi", true),
    ).toBe("Triều Sán · 潮汕");
    expect(
      formatSettingsLabel(
        "settings.packs.minnanTaiwan",
        "Mân Nam · Đài Loan",
        "vi",
        true,
      ),
    ).toBe("Mân Nam · Đài Loan · 閩南·臺灣");
    expect(
      formatEventFormLabel(
        "category.minnanTaiwan",
        "Mân Nam · Đài Loan",
        "vi",
        true,
      ),
    ).toBe("Mân Nam · Đài Loan · 閩南·臺灣");
    expect(
      formatSettingsLabel("settings.packs.hakka", "Khách Gia", "vi", true),
    ).toBe("Khách Gia · 客家");
    expect(
      formatEventFormLabel("category.hakka", "Khách Gia", "vi", true),
    ).toBe("Khách Gia · 客家");
    expect(
      formatSettingsLabel("settings.packs.guangfu", "Quảng Phủ", "vi", true),
    ).toBe("Quảng Phủ · 廣府");
    expect(
      formatEventFormLabel("category.guangfu", "Quảng Phủ", "vi", true),
    ).toBe("Quảng Phủ · 廣府");
    expect(
      formatSettingsLabel("settings.packs.mindong", "Mân Đông", "vi", true),
    ).toBe("Mân Đông · 閩東");
    expect(
      formatEventFormLabel("category.mindong", "Mân Đông", "vi", true),
    ).toBe("Mân Đông · 閩東");
    expect(
      formatSettingsLabel(
        "settings.packs.wuyue",
        "Ngô Việt",
        "vi",
        true,
      ),
    ).toBe("Ngô Việt · 吳越");
    expect(
      formatEventFormLabel(
        "category.wuyue",
        "Ngô Việt",
        "vi",
        true,
      ),
    ).toBe("Ngô Việt · 吳越");
    expect(
      formatSettingsLabel(
        "settings.packs.ethnic",
        "Dân tộc thiểu số Trung Quốc",
        "vi",
        true,
      ),
    ).toBe("Dân tộc thiểu số Trung Quốc · 民族少數中國");
    expect(
      formatSettingsLabel(
        "settings.packs.zhongnan",
        "Trung Nam",
        "vi",
        true,
      ),
    ).toBe("Trung Nam · 中南");
    expect(
      formatEventFormLabel("category.zhongnan", "Trung Nam", "vi", true),
    ).toBe("Trung Nam · 中南");
    expect(
      formatSettingsLabel("settings.packs.xinan", "Tây Nam", "vi", true),
    ).toBe("Tây Nam · 西南");
    expect(
      formatEventFormLabel("category.xinan", "Tây Nam", "vi", true),
    ).toBe("Tây Nam · 西南");
    expect(
      formatSettingsLabel("settings.packs.beifang", "Bắc Phương", "vi", true),
    ).toBe("Bắc Phương · 北方");
    expect(
      formatEventFormLabel("category.beifang", "Bắc Phương", "vi", true),
    ).toBe("Bắc Phương · 北方");
    expect(
      formatSettingsLabel("settings.language", "Ngôn ngữ hiển thị", "vi", true),
    ).toBe("Ngôn ngữ hiển thị · 言語顯示");
    expect(
      formatSettingsLabel(
        "settings.language.system",
        "Mặc định thiết bị",
        "vi",
        true,
      ),
    ).toBe("Mặc định thiết bị · 默定設備");
    expect(
      formatSettingsLabel(
        "settings.system.cn",
        "Trung Hoa (UTC+8)",
        "vi",
        true,
      ),
    ).toBe("Trung Hoa · 中華 (UTC+8)");
    expect(
      formatSettingsLabel(
        "settings.system.vi",
        "Việt Nam (UTC+7)",
        "vi",
        true,
      ),
    ).toBe("Việt Nam · 越南 (UTC+7)");
    expect(
      formatSettingsLabel(
        "settings.system.kr",
        "Hàn Quốc (UTC+9)",
        "vi",
        true,
      ),
    ).toBe("Hàn Quốc · 韓國 (UTC+9)");
    expect(
      formatSettingsLabel(
        "settings.system.jp",
        "Nhật Bản lịch cũ (UTC+9)",
        "vi",
        true,
      ),
    ).toBe("Nhật Bản lịch cũ · 日本曆舊 (UTC+9)");
    expect(
      formatSettingsLabel(
        "settings.backup",
        "Sao lưu dữ liệu (.json)",
        "vi",
        true,
      ),
    ).toBe("Sao lưu dữ liệu · 抄留與料 (.json)");
    expect(
      formatSettingsLabel(
        "settings.restore",
        "Khôi phục dữ liệu (.json)",
        "vi",
        true,
      ),
    ).toBe("Khôi phục dữ liệu · 恢復與料 (.json)");
    expect(
      formatSettingsLabel(
        "settings.icsExport",
        "Xuất .ics (mười năm)",
        "vi",
        true,
      ),
    ).toBe("Xuất .ics (mười năm) · 出 .ics (𨒒𢆥)");
    expect(
      formatSettingsLabel("settings.calendarSystem", "Hệ lịch", "vi", true),
    ).toBe("Hệ lịch · 系曆");
    expect(
      formatSettingsLabel(
        "settings.festivals.ganZhi",
        "Can Chi ngày",
        "vi",
        true,
      ),
    ).toBe("Can Chi ngày · 干支𣈜");
    expect(
      formatSettingsLabel(
        "settings.festivals.sonEomneunNal",
        "Ngày vắng quỷ",
        "vi",
        true,
      ),
    ).toBe("Ngày vắng quỷ · 𣈜咏鬼");
    expect(
      formatSettingsLabel("settings.weekStart", "Ngày đầu tuần", "vi", true),
    ).toBe("Ngày đầu tuần · 𣈜頭旬");
    expect(
      formatSettingsLabel("settings.weekStart.monday", "Thứ Hai", "vi", true),
    ).toBe("Thứ Hai · 次𠄩");
    expect(
      formatSettingsLabel("settings.weekStart.sunday", "Chủ Nhật", "vi", true),
    ).toBe("Chủ Nhật · 主日");
    expect(
      formatSettingsLabel("settings.tab.appearance", "Sắc thái", "vi", true),
    ).toBe("Sắc thái · 色態");
    expect(
      formatSettingsLabel("settings.theme", "Sắc thái giao diện", "vi", true),
    ).toBe("Sắc thái giao diện · 色態交面");
    expect(
      formatSettingsLabel("settings.background", "Hình nền", "vi", true),
    ).toBe("Hình nền · 形𡋂");
    expect(formatSettingsLabel("search", "Tìm kiếm", "vi", true)).toBe(
      "Tìm kiếm · 尋劍",
    );
    expect(
      formatEventFormLabel(
        "event.repeat.yearly",
        "Hàng năm theo âm lịch",
        "vi",
        true,
      ),
    ).toBe("Hàng năm theo âm lịch · 行𢆥蹺陰曆");
    expect(
      formatEventFormLabel(
        "event.repeat.monthly",
        "Hàng tháng theo âm lịch",
        "vi",
        true,
      ),
    ).toBe("Hàng tháng theo âm lịch · 行𣎃蹺陰曆");
    expect(
      formatEventFormLabel(
        "event.specialRules",
        "Quy tắc ngày âm đặc biệt",
        "vi",
        true,
      ),
    ).toBe("Quy tắc ngày âm đặc biệt · 規則𣈜陰特別");
    expect(
      formatEventFormLabel(
        "event.leapRegular",
        "Ngày thường gặp năm nhuận",
        "vi",
        true,
      ),
    ).toBe("Ngày thường gặp năm nhuận · 𣈜常及𢆥潤");
    expect(
      formatEventFormLabel("event.leapEvent", "Sự kiện tháng nhuận", "vi", true),
    ).toBe("Sự kiện tháng nhuận · 事件𣎃潤");
  });

  it("English settings title side-by-side", () => {
    expect(formatSettingsLabel("settings", "Settings", "en", true)).toBe(
      "Settings · 設定",
    );
    expect(
      formatSettingsLabel(
        "settings.packs.religions",
        "Traditional Religions",
        "en",
        true,
      ),
    ).toBe("Traditional Religions · 傳統宗教");
    expect(
      formatSettingsLabel(
        "settings.packs.buddhist",
        "Mahayana Buddhism",
        "en",
        true,
      ),
    ).toBe("Mahayana Buddhism · 大乘佛教");
    expect(
      formatSettingsLabel("settings.packs.daoist", "Taoist", "en", true),
    ).toBe("Taoist · 道教");
    expect(
      formatSettingsLabel(
        "settings.packs.regional",
        "Chinese Regional Folk",
        "en",
        true,
      ),
    ).toBe("Chinese Regional Folk · 華夏地方民俗");
    expect(
      formatSettingsLabel("settings.packs.chaoshan", "Chaoshan", "en", true),
    ).toBe("Chaoshan · 潮汕");
    expect(
      formatEventFormLabel("category.chaoshan", "Chaoshan", "en", true),
    ).toBe("Chaoshan · 潮汕");
    expect(
      formatSettingsLabel(
        "settings.packs.minnanTaiwan",
        "Minnan · Taiwan",
        "en",
        true,
      ),
    ).toBe("Minnan · Taiwan · 閩南·臺灣");
    expect(
      formatEventFormLabel(
        "category.minnanTaiwan",
        "Minnan · Taiwan",
        "en",
        true,
      ),
    ).toBe("Minnan · Taiwan · 閩南·臺灣");
    expect(
      formatSettingsLabel("settings.packs.hakka", "Hakka", "en", true),
    ).toBe("Hakka · 客家");
    expect(
      formatEventFormLabel("category.hakka", "Hakka", "en", true),
    ).toBe("Hakka · 客家");
    expect(
      formatSettingsLabel("settings.packs.guangfu", "Guangfu", "en", true),
    ).toBe("Guangfu · 廣府");
    expect(
      formatEventFormLabel("category.guangfu", "Guangfu", "en", true),
    ).toBe("Guangfu · 廣府");
    expect(
      formatSettingsLabel("settings.packs.mindong", "Min Dong", "en", true),
    ).toBe("Min Dong · 閩東");
    expect(
      formatEventFormLabel("category.mindong", "Min Dong", "en", true),
    ).toBe("Min Dong · 閩東");
    expect(
      formatSettingsLabel(
        "settings.packs.wuyue",
        "Wu-Yue",
        "en",
        true,
      ),
    ).toBe("Wu-Yue · 吳越");
    expect(
      formatEventFormLabel(
        "category.wuyue",
        "Wu-Yue",
        "en",
        true,
      ),
    ).toBe("Wu-Yue · 吳越");
    expect(
      formatSettingsLabel(
        "settings.packs.ethnic",
        "Chinese Ethnic Minorities",
        "en",
        true,
      ),
    ).toBe("Chinese Ethnic Minorities · 中國少數民族");
    expect(
      formatSettingsLabel(
        "settings.packs.zhongnan",
        "Central-South China",
        "en",
        true,
      ),
    ).toBe("Central-South China · 中南");
    expect(
      formatEventFormLabel(
        "category.zhongnan",
        "Central-South China",
        "en",
        true,
      ),
    ).toBe("Central-South China · 中南");
    expect(
      formatSettingsLabel(
        "settings.packs.xinan",
        "Southwest China",
        "en",
        true,
      ),
    ).toBe("Southwest China · 西南");
    expect(
      formatEventFormLabel("category.xinan", "Southwest China", "en", true),
    ).toBe("Southwest China · 西南");
    expect(
      formatSettingsLabel("settings.packs.beifang", "North China", "en", true),
    ).toBe("North China · 北方");
    expect(
      formatEventFormLabel("category.beifang", "North China", "en", true),
    ).toBe("North China · 北方");
    expect(
      formatSettingsLabel(
        "settings.festivals.rokuyo",
        "Japanese Rokuyo",
        "en",
        true,
      ),
    ).toBe("Japanese Rokuyo · 日本六曜");
    expect(
      formatSettingsLabel(
        "settings.festivals.sonEomneunNal",
        "Day Without Evil Spirits",
        "en",
        true,
      ),
    ).toBe("Day Without Evil Spirits · 無鬼之日");
    expect(
      formatSettingsLabel(
        "settings.festivals.hanziSideBySide",
        "Show traditional Hanzi / Han-Nom side-by-side",
        "en",
        true,
      ),
    ).toBe(
      "Show traditional Hanzi / Han-Nom side-by-side · 並列顯示傳統漢字 / 漢喃字",
    );
    expect(
      formatSettingsLabel(
        "settings.language.system",
        "System default",
        "en",
        true,
      ),
    ).toBe("System default · 跟隨系統");
    expect(
      formatSettingsLabel("settings.system.cn", "Chinese (UTC+8)", "en", true),
    ).toBe("Chinese · 中華 (UTC+8)");
    expect(
      formatSettingsLabel(
        "settings.system.vi",
        "Vietnamese (UTC+7)",
        "en",
        true,
      ),
    ).toBe("Vietnamese · 越南 (UTC+7)");
    expect(
      formatSettingsLabel("settings.system.kr", "Korean (UTC+9)", "en", true),
    ).toBe("Korean · 韓國 (UTC+9)");
    expect(
      formatSettingsLabel(
        "settings.system.jp",
        "Japanese old calendar (UTC+9)",
        "en",
        true,
      ),
    ).toBe("Japanese old calendar · 日本舊曆 (UTC+9)");
    expect(
      formatSettingsLabel("settings.backup", "Backup JSON", "en", true),
    ).toBe("Backup JSON · 備份");
    expect(
      formatSettingsLabel("settings.restore", "Restore JSON", "en", true),
    ).toBe("Restore JSON · 還原");
    expect(
      formatSettingsLabel(
        "settings.icsExport",
        "Export .ics (10 years)",
        "en",
        true,
      ),
    ).toBe("Export .ics (10 years · 十年)");
    expect(
      formatSettingsLabel("archive.title", "Archive export", "en", true),
    ).toBe("Archive export · 檔案匯出");
    expect(formatSettingsLabel("archive.from", "From", "en", true)).toBe(
      "From · 起始",
    );
    expect(formatSettingsLabel("archive.to", "To", "en", true)).toBe(
      "To · 結束",
    );
    expect(
      formatSettingsLabel(
        "archive.hint",
        "Export a list of all events in the selected range",
        "en",
        true,
      ),
    ).toBe("Export a list of all events in the selected range · 匯出範圍內所有事件的列表");
    expect(
      formatEventFormLabel("category.festival", "Traditional festivals", "en", true),
    ).toBe("Traditional festivals · 傳統節日");
    expect(
      formatEventFormLabel("category.user", "My events", "en", true),
    ).toBe("My events · 我的事件");
    expect(
      formatEventFormLabel("category.cn", "Chinese traditional", "en", true),
    ).toBe("Chinese traditional · 中華傳統");
    expect(
      formatSettingsLabel("settings.background.overlay", "Overlay", "en", true),
    ).toBe("Overlay · 遮罩");
    expect(
      formatSettingsLabel("settings.background.blur", "Blur", "en", true),
    ).toBe("Blur · 模糊");
    expect(
      formatSettingsLabel("settings.background.presets", "Presets", "en", true),
    ).toBe("Presets · 預設");
    // Theme options and background preset names stay primary-only.
    expect(
      formatSettingsLabel("settings.theme.dark", "Dark", "en", true),
    ).toBe("Dark");
    expect(
      formatSettingsLabel(
        "settings.background.preset.mountains",
        "Mountains",
        "en",
        true,
      ),
    ).toBe("Mountains");
    expect(
      formatSettingsLabel("settings.backup", "Backup JSON", "en", false),
    ).toBe("Backup JSON");
    expect(
      formatSettingsLabel(
        "settings.icsExport",
        "Export .ics (10 years)",
        "en",
        false,
      ),
    ).toBe("Export .ics (10 years)");
  });

  it("English UI_LABEL_SIDE covers every ko and vi chrome key", () => {
    const enKeys = new Set(uiLabelSideKeys("en"));
    for (const locale of ["ko", "vi"] as const) {
      for (const key of uiLabelSideKeys(locale)) {
        expect(enKeys.has(key), `${key} missing from English side-by-side`).toBe(
          true,
        );
      }
    }
  });

  it("settings.theme.system stays primary-only for ko / vi", () => {
    expect(
      formatSettingsLabel(
        "settings.theme.system",
        "기기 기본값",
        "ko",
        true,
      ),
    ).toBe("기기 기본값");
    expect(
      formatSettingsLabel(
        "settings.theme.system",
        "Mặc định thiết bị",
        "vi",
        true,
      ),
    ).toBe("Mặc định thiết bị");
  });

  it("settings festival labels stay primary-only when side-by-side is off", () => {
    expect(
      formatSettingsLabel(
        "settings.language.system",
        "기기 기본값",
        "ko",
        false,
      ),
    ).toBe("기기 기본값");
    expect(
      formatSettingsLabel(
        "settings.language.system",
        "Mặc định thiết bị",
        "vi",
        false,
      ),
    ).toBe("Mặc định thiết bị");
    expect(
      formatSettingsLabel("settings.system.vi", "월남 (UTC+7)", "ko", false),
    ).toBe("월남 (UTC+7)");
    expect(
      formatSettingsLabel(
        "settings.system.vi",
        "Việt Nam (UTC+7)",
        "vi",
        false,
      ),
    ).toBe("Việt Nam (UTC+7)");
    expect(
      formatSettingsLabel(
        "settings.system.jp",
        "Nhật Bản lịch cũ (UTC+9)",
        "vi",
        false,
      ),
    ).toBe("Nhật Bản lịch cũ (UTC+9)");
    expect(
      formatSettingsLabel(
        "settings.backup",
        "자료 보관 (.json)",
        "ko",
        false,
      ),
    ).toBe("자료 보관 (.json)");
    expect(
      formatSettingsLabel(
        "settings.icsExport",
        "Xuất .ics (mười năm)",
        "vi",
        false,
      ),
    ).toBe("Xuất .ics (mười năm)");
    expect(
      formatSettingsLabel("settings.tab.festivals", "명절", "ko", false),
    ).toBe("명절");
    expect(
      formatSettingsLabel("settings.tab.festivals", "Lễ hội", "vi", false),
    ).toBe("Lễ hội");
    expect(
      formatSettingsLabel("settings.festivals", "전통 역주", "ko", false),
    ).toBe("전통 역주");
    expect(
      formatSettingsLabel(
        "settings.festivals",
        "Lịch chú truyền thống",
        "vi",
        false,
      ),
    ).toBe("Lịch chú truyền thống");
    expect(
      formatSettingsLabel("settings.packs.religions", "전통 종교", "ko", false),
    ).toBe("전통 종교");
    expect(
      formatSettingsLabel(
        "settings.packs.religions",
        "Tôn giáo truyền thống",
        "vi",
        false,
      ),
    ).toBe("Tôn giáo truyền thống");
    expect(
      formatSettingsLabel("settings.packs.buddhist", "대승불교", "ko", false),
    ).toBe("대승불교");
    expect(
      formatSettingsLabel(
        "settings.packs.buddhist",
        "Phật giáo Đại thừa",
        "vi",
        false,
      ),
    ).toBe("Phật giáo Đại thừa");
    expect(
      formatSettingsLabel("settings.packs.chaoshan", "조산", "ko", false),
    ).toBe("조산");
    expect(
      formatSettingsLabel("settings.packs.chaoshan", "Triều Sán", "vi", false),
    ).toBe("Triều Sán");
    expect(
      formatSettingsLabel(
        "settings.packs.minnanTaiwan",
        "민남·대만",
        "ko",
        false,
      ),
    ).toBe("민남·대만");
    expect(
      formatSettingsLabel(
        "settings.packs.wuyue",
        "오월 지방",
        "ko",
        false,
      ),
    ).toBe("오월 지방");
    expect(
      formatSettingsLabel(
        "settings.packs.wuyue",
        "Ngô Việt",
        "vi",
        false,
      ),
    ).toBe("Ngô Việt");
    expect(
      formatSettingsLabel(
        "settings.packs.minnanTaiwan",
        "Mân Nam · Đài Loan",
        "vi",
        false,
      ),
    ).toBe("Mân Nam · Đài Loan");
  });
});
