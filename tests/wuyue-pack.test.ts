import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CHAOSHAN_FESTIVALS,
  CHINESE_FESTIVALS,
  MINNAN_TAIWAN_FESTIVALS,
  PACK_COLORS,
  WUYUE_FESTIVALS,
  festivalCategoryMessageKey,
  getActiveFestivals,
  localizeFestival,
} from "@/data/festivals";
import { toGregorian } from "@/lib/calendar-engine";
import { itemsForGregorianDate } from "@/lib/day-items";
import { gregorianYmdForFestivalEntry } from "@/lib/festival-date";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";
import { LOCALES, t } from "@/i18n";

const PUBLIC = path.resolve(__dirname, "../public");
const LOCALES6 = ["zh-CN", "zh-TW", "en", "ja", "ko", "vi"] as const;

const ORDERED_IDS = [
  "jn-taibo-miaohui",
  "zn-chenshisi",
  "wy-shisiye",
  "zn-panan-chunshe",
  "zn-suichang-banchun",
  "zn-lanjiefu",
  "jn-xiyumiao",
  "jn-hanshan-canhua",
  "jn-gashenxian",
  "zn-tiantai-nanjie",
  "zn-meiyuan-kaili",
  "jn-xieyangjie",
  "jn-hehua-shengri",
  "zn-dashuchuan",
  "zn-shitang-xiaorenjie",
  "jn-wangchuanhui",
  "zn-fangyan-hugong",
  "wy-zhongqiu-shiliuye",
  "jn-qiantang-guanchao",
  "jn-shihu-chuanyue",
  "zn-huangdaxian",
  "zn-panan-qiushe",
  "jn-zhaotiancan",
] as const;

const FIXED_DATE_ROWS = [
  { id: "jn-taibo-miaohui", month: 1, day: 9 },
  { id: "zn-chenshisi", month: 1, day: 14 },
  { id: "wy-shisiye", month: 1, day: 14 },
  { id: "zn-panan-chunshe", month: 1, day: 15 },
  { id: "zn-lanjiefu", month: 2, day: 1 },
  { id: "jn-xiyumiao", month: 3, day: 5 },
  { id: "jn-gashenxian", month: 4, day: 14 },
  { id: "zn-tiantai-nanjie", month: 5, day: 13 },
  { id: "jn-xieyangjie", month: 6, day: 23 },
  { id: "jn-hehua-shengri", month: 6, day: 24 },
  { id: "zn-shitang-xiaorenjie", month: 7, day: 7 },
  { id: "jn-wangchuanhui", month: 8, day: 13 },
  { id: "zn-fangyan-hugong", month: 8, day: 13 },
  { id: "wy-zhongqiu-shiliuye", month: 8, day: 16 },
  { id: "jn-qiantang-guanchao", month: 8, day: 18 },
  { id: "jn-shihu-chuanyue", month: 8, day: 18 },
  { id: "zn-huangdaxian", month: 8, day: 23 },
  { id: "zn-panan-qiushe", month: 10, day: 15 },
  { id: "jn-zhaotiancan", month: 12, day: 25 },
] as const;

const SOLAR_TERM_ROWS = [
  { id: "zn-suichang-banchun", index: 21 },
  { id: "jn-hanshan-canhua", index: 1 },
  { id: "zn-meiyuan-kaili", index: 5 },
  { id: "zn-dashuchuan", index: 8 },
] as const;

const ENABLED = {
  ...DEFAULT_SETTINGS,
  calendarSystem: "cn" as const,
  packWuyue: true,
  showSolarTerms: true,
};

describe("Wu-Yue (吴越) regional folk pack", () => {
  it("contains exactly 23 festivals with independent pack identity", () => {
    expect(WUYUE_FESTIVALS).toHaveLength(23);
    expect(PACK_COLORS.wuyue).toBe("#5B7B3A");
    expect(WUYUE_FESTIVALS.map((f) => f.id)).toEqual([...ORDERED_IDS]);
    for (const f of WUYUE_FESTIVALS) {
      expect(f.pack).toBe("wuyue");
      expect(f.color).toBe(PACK_COLORS.wuyue);
      expect(f.system).toBe("cn");
      expect(f.type).toBe("festival");
      expect(festivalCategoryMessageKey(f, "cn")).toBe("category.wuyue");
      expect(festivalCategoryMessageKey(f, "jp")).not.toBe("category.jp");
    }
  });

  it("renames festival titles in all 6 locales", () => {
    const taibo = WUYUE_FESTIVALS.find((f) => f.id === "jn-taibo-miaohui")!;
    expect(taibo.titles["zh-CN"]).toBe("泰伯诞日");
    expect(taibo.titles["zh-TW"]).toBe("泰伯誕日");
    expect(taibo.titles.en).toBe("Birthday of Taibo");
    expect(taibo.titles.ja).toBe("泰伯の誕生日");
    expect(taibo.titles.ko).toBe("태백 탄일");
    expect(taibo.titles.vi).toBe("Ngày đản Thái Bá");
    expect(taibo.hanzi["zh-CN"]).toBe("泰伯诞日");
    expect(taibo.hanzi["zh-TW"]).toBe("泰伯誕日");
    expect(taibo.hanzi.en).toBe("泰伯誕日");
    expect(taibo.hanzi.ja).toBe("泰伯誕日");
    expect(taibo.hanzi.ko).toBe("泰伯誕日");
    expect(taibo.hanzi.vi).toBe("𣈜誕泰伯");
    expect(taibo.introductions["zh-CN"]).toMatch(/^无锡泰伯诞日/);
    expect(taibo.introductions["zh-TW"]).toMatch(/^無錫泰伯誕日/);
    expect(taibo.introductions.en).toMatch(/^The Birthday of Taibo/);
    expect(taibo.introductions.ja).toMatch(/^無錫の泰伯の誕生日/);
    expect(taibo.introductions.ko).toMatch(/^무석 태백 탄일은/);
    expect(taibo.introductions.vi).toMatch(/^Ngày đản Thái Bá/);

    const xiyumiao = WUYUE_FESTIVALS.find((f) => f.id === "jn-xiyumiao")!;
    expect(xiyumiao.titles["zh-CN"]).toBe("游禹庙");
    expect(xiyumiao.titles["zh-TW"]).toBe("遊禹廟");
    expect(xiyumiao.titles.en).toBe("Yu Temple Outing");
    expect(xiyumiao.titles.ja).toBe("遊禹廟");
    expect(xiyumiao.titles.ko).toBe("유우묘");
    expect(xiyumiao.titles.vi).toBe("Du Vũ miếu");
    expect(xiyumiao.hanzi["zh-CN"]).toBe("游禹庙");
    expect(xiyumiao.hanzi["zh-TW"]).toBe("遊禹廟");
    expect(xiyumiao.hanzi.en).toBe("遊禹廟");
    expect(xiyumiao.hanzi.ja).toBe("遊禹廟");
    expect(xiyumiao.hanzi.ko).toBe("遊禹廟");
    expect(xiyumiao.hanzi.vi).toBe("遊禹廟");
    expect(xiyumiao.introductions["zh-CN"]).toMatch(
      /^游禹庙在三月初五，相传是大禹生日，绍兴民间到禹陵、禹庙一带游玩踏青。/,
    );
    expect(xiyumiao.introductions["zh-TW"]).toMatch(
      /^遊禹廟在三月初五，相傳是大禹生日，紹興民間到禹陵、禹廟一帶遊玩踏青。/,
    );
    expect(xiyumiao.introductions.en).toMatch(
      /^The Yu Temple Outing falls on the fifth of the third traditional month, said to be Yu the Great’s birthday, when Shaoxing folk go for a spring outing around the Yu Mausoleum and temple\./,
    );
    expect(xiyumiao.introductions.ja).toMatch(
      /^遊禹廟は三月五日、大禹の誕生日と伝えられ、紹興の人々が禹陵・禹廟一帯へ遊びに出かけ春を楽しみます。/,
    );
    expect(xiyumiao.introductions.ko).toMatch(
      /^유우묘는 삼월 초닷새, 대우의 생일로 전해지는 날로 소흥 사람들이 우릉·우묘 일대로 봄나들이를 나갑니다\./,
    );
    expect(xiyumiao.introductions.vi).toMatch(
      /^Du Vũ miếu nhằm mùng năm tháng Ba, tương truyền là ngày sinh Đại Vũ, dân Thiệu Hưng đến quanh Vũ Lăng, Vũ Miếu dạo chơi xuân\./,
    );

    const canhua = WUYUE_FESTIVALS.find((f) => f.id === "jn-hanshan-canhua")!;
    expect(canhua.titles["zh-CN"]).toBe("含山轧蚕花");
    expect(canhua.titles["zh-TW"]).toBe("含山軋蠶花");
    expect(canhua.titles.en).toBe("Hanshan Silkworm Flower Crowding");
    expect(canhua.titles.ja).toBe("含山軋蚕花");
    expect(canhua.titles.ko).toBe("함산압잠화");
    expect(canhua.titles.vi).toBe("Cấn hoa tằm Hàm Sơn");
    expect(canhua.hanzi["zh-CN"]).toBe("含山轧蚕花");
    expect(canhua.hanzi["zh-TW"]).toBe("含山軋蠶花");
    expect(canhua.hanzi.en).toBe("含山軋蠶花");
    expect(canhua.hanzi.ja).toBe("含山軋蚕花");
    expect(canhua.hanzi.ko).toBe("含山軋蠶花");
    expect(canhua.hanzi.vi).toBe("軋花蠶含山");
    expect(canhua.introductions["zh-CN"]).toMatch(/^含山轧蚕花/);
    expect(canhua.introductions["zh-TW"]).toMatch(/^含山軋蠶花/);
    expect(canhua.introductions.en).toMatch(/^The Hanshan Silkworm Flower Crowding/);
    expect(canhua.introductions.ja).toMatch(/^含山軋蚕花/);
    expect(canhua.introductions.ko).toMatch(/^함산압잠화/);
    expect(canhua.introductions.vi).toMatch(/^Cấn hoa tằm Hàm Sơn/);

    const hehua = WUYUE_FESTIVALS.find((f) => f.id === "jn-hehua-shengri")!;
    expect(hehua.titles["zh-CN"]).toBe("荷花生日");
    expect(hehua.titles["zh-TW"]).toBe("荷花生日");
    expect(hehua.titles.en).toBe("Lotus Birthday");
    expect(hehua.titles.ja).toBe("蓮の誕生日");
    expect(hehua.titles.ko).toBe("연꽃의 생일");
    expect(hehua.titles.vi).toBe("Ngày vía hoa sen");
    expect(hehua.hanzi["zh-CN"]).toBe("荷花生日");
    expect(hehua.hanzi["zh-TW"]).toBe("荷花生日");
    expect(hehua.hanzi.en).toBe("荷花生日");
    expect(hehua.hanzi.ja).toBe("荷花生日");
    expect(hehua.hanzi.ko).toBe("연꽃의 生日");
    expect(hehua.hanzi.vi).toBe("𣈜𤽸蓮");
    expect(hehua.introductions["zh-CN"]).toMatch(/^荷花生日在六月廿四，又称观莲节，/);
    expect(hehua.introductions["zh-TW"]).toMatch(/^荷花生日在六月廿四，又稱觀蓮節，/);
    expect(hehua.introductions.en).toMatch(
      /^Lotus Birthday falls on the twenty-fourth of the sixth traditional month, also called the Lotus-Viewing Festival,/,
    );
    expect(hehua.introductions.ja).toMatch(/^蓮の誕生日は六月二十四日、観蓮節とも呼ばれ、/);
    expect(hehua.introductions.ko).toMatch(
      /^연꽃의 생일은 유월 스무나흘, 연꽃 구경 명절이라고도 하며,/,
    );
    expect(hehua.introductions.vi).toMatch(
      /^Ngày vía hoa sen nhằm ngày hai mươi bốn tháng Sáu, còn gọi Quan liên tiết,/,
    );
    expect(hehua.introductions.ko).toMatch(/스무나흘/);

    const hugong = WUYUE_FESTIVALS.find((f) => f.id === "zn-fangyan-hugong")!;
    expect(hugong.titles["zh-CN"]).toBe("胡公大帝祭");
    expect(hugong.titles["zh-TW"]).toBe("胡公大帝祭");
    expect(hugong.titles.ko).toBe("호공대제 제사");
    expect(hugong.hanzi.ko).toBe("胡公大帝 祭祀");

    const shisiye = WUYUE_FESTIVALS.find((f) => f.id === "wy-shisiye")!;
    expect(shisiye.titles["zh-CN"]).toBe("十四夜元宵");
    expect(shisiye.introductions["zh-CN"]).toMatch(/台州/);
    expect(shisiye.introductions["zh-CN"]).toMatch(/宁波|寧波|石浦/);
    expect(shisiye.introductions["zh-CN"]).toMatch(/浙东岁首灯市/);
    expect(shisiye.introductions["zh-CN"]).not.toMatch(/吴越岁首/);
    expect(shisiye.introductions["zh-TW"]).toMatch(/浙東歲首燈市/);
    expect(shisiye.introductions.en).toMatch(/eastern Zhejiang/);
    expect(shisiye.introductions.ja).toMatch(/浙東の歳首/);
    expect(shisiye.introductions.ko).toMatch(/절동\(浙東\) 새해 등불 잔치/);
    expect(shisiye.introductions.vi).toMatch(/Chiết Đông/);

    const zhongqiu = WUYUE_FESTIVALS.find(
      (f) => f.id === "wy-zhongqiu-shiliuye",
    )!;
    expect(zhongqiu.titles["zh-CN"]).toBe("十六夜中秋");
    expect(zhongqiu.introductions["zh-CN"]).toMatch(/台州/);
    expect(zhongqiu.introductions["zh-CN"]).toMatch(/宁波|舟山/);
    expect(zhongqiu.introductions.ko).toMatch(/이 밤에 명절을 쇠니다/);
    expect(zhongqiu.introductions.ko).toMatch(/재계하자/);
    expect(zhongqiu.introductions.ko).not.toMatch(/이 밤에 싶습니다|소식을 하자/);
  });

  it("every entry has non-empty 6-locale titles, intros, hanzi, unique webp + credit", () => {
    const images = new Set<string>();
    for (const f of WUYUE_FESTIVALS) {
      expect(f.image).toBe(`/festivals/${f.id}.webp`);
      expect(f.imageCredit?.length ?? 0).toBeGreaterThan(0);
      if (f.imageCredit?.includes("Wikimedia Commons")) {
        expect(f.imageCredit, f.id).toMatch(
          /^.+ · (?:CC BY(?:-SA)? \d\.\d|CC0|Public domain) · Wikimedia Commons$|^.+ · .+ · (?:CC BY(?:-SA)? \d\.\d|CC0|Public domain) · Wikimedia Commons$/,
        );
      }
      const file = path.join(PUBLIC, "festivals", `${f.id}.webp`);
      expect(existsSync(file), f.id).toBe(true);
      expect(statSync(file).size, f.id).toBeGreaterThan(1000);
      const content = readFileSync(file);
      expect(content.subarray(0, 4).toString()).toBe("RIFF");
      expect(content.subarray(8, 12).toString()).toBe("WEBP");
      for (const other of readdirSync(path.join(PUBLIC, "festivals"))) {
        if (!other.endsWith(".webp") || other === `${f.id}.webp`) continue;
        expect(
          content.equals(readFileSync(path.join(PUBLIC, "festivals", other))),
          `${f.id} duplicates ${other}`,
        ).toBe(false);
      }
      expect(images.has(f.image), `duplicate image ${f.image}`).toBe(false);
      images.add(f.image);
      for (const loc of LOCALES6) {
        expect(f.titles[loc].trim().length, `${f.id} title ${loc}`).toBeGreaterThan(
          0,
        );
        expect(
          f.introductions[loc].trim().length,
          `${f.id} intro ${loc}`,
        ).toBeGreaterThan(40);
        expect(f.hanzi[loc].trim().length, `${f.id} hanzi ${loc}`).toBeGreaterThan(
          0,
        );
      }
      expect(f.titles.en).not.toMatch(/\bLunar\b/);
      expect(f.introductions.en).not.toMatch(/\bLunar\b/);
      for (const loc of ["ja", "ko", "vi"] as const) {
        expect(f.titles[loc]).not.toBe(f.titles.en);
        expect(f.introductions[loc]).not.toBe(f.introductions.en);
      }
    }
    expect(images.size).toBe(23);
  });

  it("pins fixed traditional dates and solar-term anchors", () => {
    for (const row of FIXED_DATE_ROWS) {
      const f = WUYUE_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.traditionalMonth).toBe(row.month);
      expect(f!.traditionalDay).toBe(row.day);
      expect(f!.solarTermIndex).toBeUndefined();
    }
    for (const row of SOLAR_TERM_ROWS) {
      const f = WUYUE_FESTIVALS.find((x) => x.id === row.id);
      expect(f, row.id).toBeTruthy();
      expect(f!.solarTermIndex).toBe(row.index);
      expect(f!.traditionalMonth).toBe(0);
      expect(f!.traditionalDay).toBe(0);
    }
  });

  it("hides Wu-Yue festivals when packWuyue is off (default)", () => {
    expect(DEFAULT_SETTINGS.packWuyue).toBe(false);
    const g = toGregorian(
      { year: 2026, month: 1, day: 9, isLeapMonth: false },
      "cn",
    );
    const off = itemsForGregorianDate(
      g.date,
      "cn",
      "zh-CN",
      { ...DEFAULT_SETTINGS, calendarSystem: "cn", packWuyue: false },
      [],
    );
    expect(off.some((i) => i.id === "jn-taibo-miaohui")).toBe(false);
    expect(
      getActiveFestivals("cn", {
        packChaoshan: false,
        packMinnanTaiwan: false,
        packHakka: false,
        packGuangfu: false,
        packMindong: false,
        packWuyue: false,
        packBuddhist: false,
        packDaoist: false,
      }),
    ).toHaveLength(CHINESE_FESTIVALS.length);
  });

  it("shows Wu-Yue festivals when packWuyue is on", () => {
    expect(getActiveFestivals("cn", ENABLED)).toHaveLength(
      CHINESE_FESTIVALS.length + 23,
    );
    const taiboDay = toGregorian(
      { year: 2026, month: 1, day: 9, isLeapMonth: false },
      "cn",
    );
    const items = itemsForGregorianDate(
      taiboDay.date,
      "cn",
      "zh-CN",
      ENABLED,
      [],
    );
    const hit = items.find((i) => i.id === "jn-taibo-miaohui");
    expect(hit).toBeTruthy();
    expect(hit!.title).toBe("泰伯诞日");
    expect(hit!.pack).toBe("wuyue");
    expect(hit!.color).toBe("#5B7B3A");
  });

  it("does not deduplicate against base Chinese or other regional packs", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      calendarSystem: "cn" as const,
      packChaoshan: true,
      packMinnanTaiwan: true,
      packWuyue: true,
    };

    const d19 = toGregorian(
      { year: 2026, month: 1, day: 9, isLeapMonth: false },
      "cn",
    );
    const d19Items = itemsForGregorianDate(d19.date, "cn", "zh-CN", settings, []);
    expect(d19Items.some((i) => i.id === "cs-tiangong")).toBe(true);
    expect(d19Items.some((i) => i.id === "mt-tiangong")).toBe(true);
    expect(d19Items.some((i) => i.id === "jn-taibo-miaohui")).toBe(true);

    expect(getActiveFestivals("cn", settings)).toHaveLength(
      CHINESE_FESTIVALS.length +
        CHAOSHAN_FESTIVALS.length +
        MINNAN_TAIWAN_FESTIVALS.length +
        23,
    );
  });

  it("resolves Gregorian dates for every entry", () => {
    const anchor = "2026-06-15";
    for (const f of WUYUE_FESTIVALS) {
      const ymd = gregorianYmdForFestivalEntry(f, anchor, "cn");
      expect(ymd, f.id).toBeTruthy();
      expect(ymd).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const items = itemsForGregorianDate(ymd!, "cn", "zh-CN", ENABLED, []);
      expect(
        items.some((i) => i.id === f.id),
        `${f.id} on ${ymd}`,
      ).toBe(true);
    }
  });

  it("pack category labels match Settings pack names in all locales", () => {
    for (const locale of LOCALES) {
      expect(t(locale, "category.wuyue")).toBe(t(locale, "settings.packs.wuyue"));
    }
    expect(t("zh-CN", "settings.packs.wuyue")).toBe("吴越");
    expect(t("zh-TW", "settings.packs.wuyue")).toBe("吳越");
    expect(t("ja", "settings.packs.wuyue")).toBe("呉越");
    expect(t("ko", "settings.packs.wuyue")).toBe("오월 지방");
    expect(t("vi", "settings.packs.wuyue")).toBe("Ngô Việt");
    expect(t("en", "settings.packs.wuyue")).toBe("Wu-Yue");
  });

  it("localizes sample titles for detail chrome", () => {
    const sample = localizeFestival(
      WUYUE_FESTIVALS.find((f) => f.id === "jn-qiantang-guanchao")!,
      "zh-TW",
    );
    expect(sample.title).toBe("錢塘觀潮");
    expect(sample.image).toBe("/festivals/jn-qiantang-guanchao.webp");
    expect(sample.introduction.length).toBeGreaterThan(40);
  });
});
