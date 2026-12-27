import { describe, expect, it } from "vitest";
import { LOCALES, messageKeys, t, appNameFor } from "@/i18n";
import en from "@/i18n/messages/en";
import zhCN from "@/i18n/messages/zh-CN";
import zhTW from "@/i18n/messages/zh-TW";
import ja from "@/i18n/messages/ja";
import ko from "@/i18n/messages/ko";
import vi from "@/i18n/messages/vi";

const tables = { en, "zh-CN": zhCN, "zh-TW": zhTW, ja, ko, vi } as const;

describe("i18n key completeness", () => {
  const keys = messageKeys();

  it("has the same key set across all 6 locales", () => {
    for (const locale of LOCALES) {
      const tableKeys = Object.keys(tables[locale]).sort();
      expect(tableKeys).toEqual([...keys].sort());
    }
  });

  it("has no empty strings", () => {
    for (const locale of LOCALES) {
      for (const key of keys) {
        expect(tables[locale][key].length).toBeGreaterThan(0);
      }
    }
  });

  it("localized app names match spec", () => {
    expect(appNameFor("zh-CN")).toBe("农历宝");
    expect(appNameFor("zh-TW")).toBe("農曆寶");
    expect(appNameFor("en")).toBe("Chinese Calendar");
    expect(appNameFor("ja")).toBe("旧暦こよみ");
    expect(appNameFor("ko")).toBe("음력달력");
    expect(appNameFor("vi")).toBe("Lịch Âm Bảo");
  });

  it("English copy never uses forbidden Lunar terminology", () => {
    const blob = Object.values(en).join("\n");
    expect(blob).not.toMatch(/\bLunar\b/);
    expect(blob).not.toMatch(/Lunar Calendar/);
    expect(blob).not.toMatch(/Lunar New Year/);
  });

  it("t() interpolates variables", () => {
    expect(t("en", "moreEvents", { n: 2 })).toBe("+2");
  });

  it("event.new vs event.edit titles across locales", () => {
    expect(en["event.new"]).toBe("New Event");
    expect(en["event.edit"]).toBe("Edit Event");
    expect(zhCN["event.new"]).toBe("新建事件");
    expect(zhCN["event.edit"]).toBe("编辑事件");
    expect(zhTW["event.new"]).toBe("新建事件");
    expect(zhTW["event.edit"]).toBe("編輯事件");
    expect(ja["event.new"]).toBe("新規予定");
    expect(ja["event.edit"]).toBe("予定を編集");
    expect(ko["event.new"]).toBe("새 일정");
    expect(ko["event.edit"]).toBe("일정 편집");
    expect(vi["event.new"]).toBe("Sự kiện mới");
    expect(vi["event.edit"]).toBe("Sửa sự kiện");
  });

  it("background settings keys exist in every locale without English fallback", () => {
    const bgKeys = [
      "settings.background",
      "settings.background.none",
      "settings.background.presets",
      "settings.background.upload",
      "settings.background.removeUpload",
      "settings.background.overlay",
      "settings.background.blur",
      "settings.background.preset.mountains",
      "settings.background.preset.courtyard",
      "settings.background.preset.plum",
      "settings.background.preset.maple",
      "settings.background.preset.bamboo",
      "settings.background.preset.pavilion",
      "settings.background.preset.wave",
      "settings.background.preset.luckygods",
      "settings.background.preset.papercut",
      "settings.background.preset.cranes",
      "settings.background.preset.gongbi",
      "settings.background.preset.nianhua",
      "settings.background.preset.nianhuaMeiren",
      "settings.background.preset.nianhuaLiannian",
      "settings.background.preset.nianhuaOffspring",
      "settings.background.preset.krPainting",
      "settings.background.preset.vnPainting",
      "settings.background.preset.vnPhuquy",
      "settings.background.preset.vnVinhhoa",
      "settings.background.preview",
      "archive.range.traditional",
      "archive.range.gregorian",
      "event.imageCredit",
    ] as const;
    for (const key of bgKeys) {
      expect(en[key].length).toBeGreaterThan(0);
      for (const locale of LOCALES) {
        if (locale === "en") continue;
        expect(tables[locale][key].length).toBeGreaterThan(0);
        expect(tables[locale][key]).not.toBe(en[key]);
      }
    }
  });

  it("settings tab labels match all 6 locales with no English fallback", () => {
    expect(en["settings.tab.general"]).toBe("General");
    expect(en["settings.tab.festivals"]).toBe("Festivals");
    expect(en["settings.tab.appearance"]).toBe("Appearance");
    expect(zhCN["settings.tab.general"]).toBe("通用");
    expect(zhCN["settings.tab.festivals"]).toBe("节日");
    expect(zhCN["settings.tab.appearance"]).toBe("外观");
    expect(zhTW["settings.tab.general"]).toBe("一般");
    expect(zhTW["settings.tab.festivals"]).toBe("節日");
    expect(zhTW["settings.tab.appearance"]).toBe("外觀");
    expect(ja["settings.tab.general"]).toBe("一般");
    expect(ja["settings.tab.festivals"]).toBe("祭日");
    expect(ja["settings.tab.appearance"]).toBe("外観");
    expect(ko["settings.tab.general"]).toBe("일반");
    expect(ko["settings.tab.festivals"]).toBe("명절");
    expect(ko["settings.tab.appearance"]).toBe("화면");
    expect(vi["settings.tab.general"]).toBe("Chung");
    expect(vi["settings.tab.festivals"]).toBe("Lễ hội");
    expect(vi["settings.tab.appearance"]).toBe("Sắc thái");

    for (const locale of LOCALES) {
      if (locale === "en") continue;
      expect(tables[locale]["settings.tab.general"]).not.toBe(
        en["settings.tab.general"],
      );
      expect(tables[locale]["settings.tab.festivals"]).not.toBe(
        en["settings.tab.festivals"],
      );
      expect(tables[locale]["settings.tab.appearance"]).not.toBe(
        en["settings.tab.appearance"],
      );
    }
  });

  it("festivals tab three-section keys exist without Lunar or empty copy", () => {
    const packKeys = [
      "settings.packs.religions",
      "settings.packs.buddhist",
      "settings.packs.daoist",
      "settings.packs.regional",
      "settings.packs.chaoshan",
      "settings.packs.minnanTaiwan",
      "settings.packs.hakka",
      "settings.packs.guangfu",
      "settings.packs.mindong",
      "settings.packs.wuyue",
      "settings.packs.ethnic",
      "settings.packs.huazhongnan",
      "settings.packs.xinan",
      "settings.packs.beifang",
    ] as const;
    for (const key of packKeys) {
      expect(en[key].length).toBeGreaterThan(0);
      expect(en[key]).not.toMatch(/\bLunar\b/);
      for (const locale of LOCALES) {
        expect(tables[locale][key].length).toBeGreaterThan(0);
      }
    }
    expect(zhCN["settings.packs.religions"]).toBe("传统宗教");
    expect(zhCN["settings.packs.buddhist"]).toBe("大乘佛教");
    expect(zhCN["settings.packs.daoist"]).toBe("道教");
    expect(zhCN["settings.packs.regional"]).toBe("华夏地方民俗");
    expect(zhCN["settings.packs.chaoshan"]).toBe("潮汕");
    expect(zhCN["settings.packs.minnanTaiwan"]).toBe("闽南·台湾");
    expect(zhCN["settings.packs.hakka"]).toBe("客家");
    expect(zhCN["settings.packs.guangfu"]).toBe("广府");
    expect(zhCN["settings.packs.mindong"]).toBe("闽东");
    expect(zhCN["settings.packs.wuyue"]).toBe("吴越");
    expect(zhCN["settings.packs.ethnic"]).toBe("中国少数民族");
    expect(zhCN["settings.packs.huazhongnan"]).toBe("华中南");
    expect(zhCN["settings.packs.xinan"]).toBe("西南");
    expect(zhCN["settings.packs.beifang"]).toBe("北方");
    expect(zhTW["settings.packs.religions"]).toBe("傳統宗教");
    expect(zhTW["settings.packs.regional"]).toBe("華夏地方民俗");
    expect(zhTW["settings.packs.chaoshan"]).toBe("潮汕");
    expect(zhTW["settings.packs.minnanTaiwan"]).toBe("閩南·臺灣");
    expect(zhTW["settings.packs.hakka"]).toBe("客家");
    expect(zhTW["settings.packs.guangfu"]).toBe("廣府");
    expect(zhTW["settings.packs.mindong"]).toBe("閩東");
    expect(zhTW["settings.packs.wuyue"]).toBe("吳越");
    expect(zhTW["settings.packs.ethnic"]).toBe("中國少數民族");
    expect(zhTW["settings.packs.huazhongnan"]).toBe("華中南");
    expect(zhTW["settings.packs.xinan"]).toBe("西南");
    expect(zhTW["settings.packs.beifang"]).toBe("北方");
    expect(ja["settings.packs.religions"]).toBe("伝統宗教");
    expect(ja["settings.packs.buddhist"]).toBe("大乗仏教");
    expect(ja["settings.packs.regional"]).toBe("華夏地方民俗");
    expect(ja["settings.packs.chaoshan"]).toBe("潮汕");
    expect(ja["settings.packs.minnanTaiwan"]).toBe("閩南・台湾");
    expect(ja["settings.packs.hakka"]).toBe("客家");
    expect(ja["settings.packs.guangfu"]).toBe("広府");
    expect(ja["settings.packs.mindong"]).toBe("閩東");
    expect(ja["settings.packs.wuyue"]).toBe("呉越");
    expect(ja["settings.packs.ethnic"]).toBe("中国少数民族");
    expect(ja["settings.packs.huazhongnan"]).toBe("華中南");
    expect(ja["settings.packs.xinan"]).toBe("西南");
    expect(ja["settings.packs.beifang"]).toBe("北方");
    expect(ko["settings.packs.religions"]).toBe("전통 종교");
    expect(ko["settings.packs.buddhist"]).toBe("대승불교");
    expect(ko["settings.packs.daoist"]).toBe("도교");
    expect(ko["settings.packs.regional"]).toBe("화하 지역 민속");
    expect(ko["settings.packs.chaoshan"]).toBe("조산");
    expect(ko["settings.packs.minnanTaiwan"]).toBe("민남·대만");
    expect(ko["settings.packs.hakka"]).toBe("객가");
    expect(ko["settings.packs.guangfu"]).toBe("광부");
    expect(ko["settings.packs.mindong"]).toBe("민동");
    expect(ko["settings.packs.wuyue"]).toBe("오월 지방");
    expect(ko["settings.packs.ethnic"]).toBe("중국 소수민족");
    expect(ko["settings.packs.huazhongnan"]).toBe("화중남");
    expect(ko["settings.packs.xinan"]).toBe("서남");
    expect(ko["settings.packs.beifang"]).toBe("북방");
    expect(vi["settings.packs.religions"]).toBe("Tôn giáo truyền thống");
    expect(vi["settings.packs.buddhist"]).toBe("Phật giáo Đại thừa");
    expect(vi["settings.packs.daoist"]).toBe("Đạo giáo");
    expect(vi["settings.packs.regional"]).toBe("Dân gian địa phương Hoa Hạ");
    expect(vi["settings.packs.chaoshan"]).toBe("Triều Sán");
    expect(vi["settings.packs.minnanTaiwan"]).toBe("Mân Nam · Đài Loan");
    expect(vi["settings.packs.hakka"]).toBe("Khách Gia");
    expect(vi["settings.packs.guangfu"]).toBe("Quảng Phủ");
    expect(vi["settings.packs.mindong"]).toBe("Mân Đông");
    expect(vi["settings.packs.wuyue"]).toBe("Ngô Việt");
    expect(vi["settings.packs.ethnic"]).toBe("Dân tộc thiểu số Trung Quốc");
    expect(vi["settings.packs.huazhongnan"]).toBe("Hoa Trung Nam");
    expect(vi["settings.packs.xinan"]).toBe("Tây Nam");
    expect(vi["settings.packs.beifang"]).toBe("Bắc Phương");
    expect(en["settings.packs.religions"]).toBe("Traditional Religions");
    expect(en["settings.packs.buddhist"]).toBe("Mahayana Buddhism");
    expect(en["settings.packs.daoist"]).toBe("Taoist");
    expect(en["settings.packs.regional"]).toBe("Chinese Regional Folk");
    expect(en["settings.packs.chaoshan"]).toBe("Chaoshan");
    expect(en["settings.packs.minnanTaiwan"]).toBe("Minnan · Taiwan");
    expect(en["settings.packs.hakka"]).toBe("Hakka");
    expect(en["settings.packs.guangfu"]).toBe("Guangfu");
    expect(en["settings.packs.mindong"]).toBe("Min Dong");
    expect(en["settings.packs.wuyue"]).toBe("Wu-Yue");
    expect(en["settings.packs.ethnic"]).toBe("Chinese Ethnic Minorities");
    expect(en["settings.packs.huazhongnan"]).toBe("Central-South China");
    expect(en["settings.packs.xinan"]).toBe("Southwest China");
    expect(en["settings.packs.beifang"]).toBe("North China");
  });

  it("expansion pack category labels mirror Settings pack names in every locale", () => {
    const pairs = [
      ["category.chaoshan", "settings.packs.chaoshan"],
      ["category.minnanTaiwan", "settings.packs.minnanTaiwan"],
      ["category.hakka", "settings.packs.hakka"],
      ["category.guangfu", "settings.packs.guangfu"],
      ["category.mindong", "settings.packs.mindong"],
      ["category.wuyue", "settings.packs.wuyue"],
      ["category.buddhist", "settings.packs.buddhist"],
      ["category.daoist", "settings.packs.daoist"],
      ["category.huazhongnan", "settings.packs.huazhongnan"],
      ["category.xinan", "settings.packs.xinan"],
      ["category.beifang", "settings.packs.beifang"],
    ] as const;
    for (const locale of LOCALES) {
      for (const [categoryKey, settingsKey] of pairs) {
        expect(tables[locale][categoryKey]).toBe(tables[locale][settingsKey]);
      }
    }
  });
});
