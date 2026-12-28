import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import packageJson from "../package.json";
import {
  APP_LICENSE_ID,
  APP_VERSION,
  DEPENDENCY_LICENSE_BY_NAME,
  NOM_FONT_CREDIT,
  collectDependencyCredits,
  collectFestivalImageCredits,
} from "@/lib/about/credits";
import {
  CHINESE_FESTIVALS,
  SOLAR_TERM_FESTIVALS,
  WUYUE_FESTIVALS,
} from "@/data/festivals";
import { formatSettingsLabel } from "@/lib/calendar-engine";
import { LOCALES, t } from "@/i18n";

function settingsSheetSource(): string {
  return readFileSync(
    resolve(__dirname, "../src/components/settings/SettingsSheet.tsx"),
    "utf8",
  );
}

describe("About entry placement", () => {
  it("adds the About row only on the General tab", () => {
    const source = settingsSheetSource();
    const generalPanel = source.slice(
      source.indexOf('id="settings-panel-general"'),
      source.indexOf('id="settings-panel-festivals"'),
    );
    const festivalsPanel = source.slice(
      source.indexOf('id="settings-panel-festivals"'),
      source.indexOf('id="settings-panel-appearance"'),
    );
    const appearancePanel = source.slice(
      source.indexOf('id="settings-panel-appearance"'),
    );

    expect(generalPanel).toContain('id="settings-about-entry"');
    expect(generalPanel).toContain('label("settings.about")');
    expect(generalPanel).toContain("openAbout(");
    expect(source).toContain('setView("about")');

    const aboutPanel = readFileSync(
      resolve(__dirname, "../src/components/settings/AboutPanel.tsx"),
      "utf8",
    );
    expect(aboutPanel).toContain('id="settings-about-panel"');

    expect(festivalsPanel).not.toContain("settings.about");
    expect(festivalsPanel).not.toContain("settings-about-entry");
    expect(appearancePanel).not.toContain("settings.about");
    expect(appearancePanel).not.toContain("settings-about-entry");
  });

  it("keeps About after the data section at the bottom of General", () => {
    const source = settingsSheetSource();
    const generalPanel = source.slice(
      source.indexOf('id="settings-panel-general"'),
      source.indexOf('id="settings-panel-festivals"'),
    );
    const dataIdx = generalPanel.indexOf('label("settings.data")');
    const aboutIdx = generalPanel.indexOf('id="settings-about-entry"');
    expect(dataIdx).toBeGreaterThan(-1);
    expect(aboutIdx).toBeGreaterThan(dataIdx);
  });
});

describe("About credits derived from festival data", () => {
  it("collects unique imageCredit values from packs including solar terms", () => {
    const credits = collectFestivalImageCredits();
    expect(credits.length).toBeGreaterThan(50);

    const fromChinese = CHINESE_FESTIVALS.map((f) => f.imageCredit?.trim()).filter(
      Boolean,
    ) as string[];
    const fromSolar = SOLAR_TERM_FESTIVALS.map((f) =>
      f.imageCredit?.trim(),
    ).filter(Boolean) as string[];
    const fromWuyue = WUYUE_FESTIVALS.map((f) => f.imageCredit?.trim()).filter(
      Boolean,
    ) as string[];

    for (const credit of [...fromChinese, ...fromSolar, ...fromWuyue]) {
      expect(credits).toContain(credit);
    }

    // Sorted + unique
    expect(credits).toEqual([...new Set(credits)].sort((a, b) => a.localeCompare(b, "en")));
    expect(credits.every((c) => c.length > 0)).toBe(true);
  });

  it("does not hand-copy credits into AboutPanel", () => {
    const aboutPanel = readFileSync(
      resolve(__dirname, "../src/components/settings/AboutPanel.tsx"),
      "utf8",
    );
    expect(aboutPanel).toContain("collectFestivalImageCredits");
    expect(aboutPanel).not.toMatch(/Wikimedia Commons/);
    expect(aboutPanel).not.toMatch(/CC BY-SA/);
  });

  it("lists package.json dependencies with known licenses", () => {
    expect(APP_VERSION).toBe(packageJson.version);
    expect(APP_LICENSE_ID).toBe(packageJson.license);
    expect(NOM_FONT_CREDIT).toMatch(/NomNaTong/);
    expect(NOM_FONT_CREDIT).toMatch(/MIT/);

    const deps = collectDependencyCredits();
    const expectedNames = Object.keys(packageJson.dependencies).sort((a, b) =>
      a.localeCompare(b, "en"),
    );
    expect(deps.map((d) => d.name)).toEqual(expectedNames);
    for (const dep of deps) {
      expect(DEPENDENCY_LICENSE_BY_NAME[dep.name]).toBe(dep.license);
      expect(dep.license).not.toBe("UNKNOWN");
    }
  });
});

describe("About i18n labels", () => {
  it("provides native About copy in all 6 locales without English fallbacks", () => {
    for (const locale of LOCALES) {
      expect(t(locale, "settings.about").length).toBeGreaterThan(0);
      expect(t(locale, "about.statement").length).toBeGreaterThan(0);
      expect(t(locale, "about.license").length).toBeGreaterThan(0);
      expect(t(locale, "about.credits").length).toBeGreaterThan(0);
      expect(t(locale, "about.version", { n: "0.1.0" })).toContain("0.1.0");
    }

    expect(t("zh-CN", "settings.about")).toBe("关于");
    expect(t("zh-TW", "settings.about")).toBe("關於");
    expect(t("en", "settings.about")).toBe("About");
    expect(t("ja", "settings.about")).toBe("情報");
    expect(t("ko", "settings.about")).toBe("정보");
    expect(t("vi", "settings.about")).toBe("Giới thiệu");

    expect(t("en", "about.statement")).not.toMatch(/\bLunar\b/);
    expect(t("ja", "about.license")).not.toMatch(/ライセンス|License/i);
    expect(t("ko", "about.license")).not.toMatch(/라이선스|License/i);
    expect(t("vi", "about.credits.libraries")).not.toMatch(/library|Library/i);
  });

  it("pairs About headings for en / ko / vi side-by-side", () => {
    expect(formatSettingsLabel("settings.about", "About", "en", true)).toBe(
      "About · 關於",
    );
    expect(formatSettingsLabel("about.license", "License", "en", true)).toBe(
      "License · 授權",
    );
    expect(formatSettingsLabel("about.credits", "Credits", "en", true)).toBe(
      "Credits · 鳴謝",
    );

    expect(formatSettingsLabel("settings.about", "정보", "ko", true)).toBe(
      "정보 · 情報",
    );
    expect(formatSettingsLabel("about.license", "이용 허락", "ko", true)).toBe(
      "이용 허락 · 利用 許諾",
    );
    // Pure native — no Hanja forced onto 감사의 글
    expect(
      formatSettingsLabel("about.credits", "감사의 글", "ko", true),
    ).toBe("감사의 글");

    expect(
      formatSettingsLabel("settings.about", "Giới thiệu", "vi", true),
    ).toBe("Giới thiệu · 介紹");
    expect(formatSettingsLabel("about.license", "Giấy phép", "vi", true)).toBe(
      "Giấy phép · 紙法",
    );
    expect(formatSettingsLabel("about.credits", "Cảm ơn", "vi", true)).toBe(
      "Cảm ơn · 感恩",
    );
  });
});
