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
  BEIFANG_FESTIVALS,
  BUDDHIST_FESTIVALS,
  CHAOSHAN_FESTIVALS,
  CHINESE_FESTIVALS,
  DAOIST_FESTIVALS,
  GUANGFU_FESTIVALS,
  HAKKA_FESTIVALS,
  JAPANESE_FESTIVALS,
  KOREAN_FESTIVALS,
  MINDONG_FESTIVALS,
  MINNAN_TAIWAN_FESTIVALS,
  SOLAR_TERM_FESTIVALS,
  VIETNAMESE_FESTIVALS,
  WUYUE_FESTIVALS,
  XINAN_FESTIVALS,
  ZHONGNAN_FESTIVALS,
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
    expect(source).toContain('openSubpage(element, "about")');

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
  it("pairs localized festival names with original credits in pack order", () => {
    const rows = collectFestivalImageCredits("zh-CN");
    expect(rows.length).toBeGreaterThan(50);

    const firstChinese = CHINESE_FESTIVALS.find((f) => f.imageCredit?.trim());
    const firstVietnamese = VIETNAMESE_FESTIVALS.find((f) =>
      f.imageCredit?.trim(),
    );
    const firstKorean = KOREAN_FESTIVALS.find((f) => f.imageCredit?.trim());
    const firstJapanese = JAPANESE_FESTIVALS.find((f) => f.imageCredit?.trim());
    const firstSolar = SOLAR_TERM_FESTIVALS.find((f) => f.imageCredit?.trim());
    const firstBuddhist = BUDDHIST_FESTIVALS.find((f) => f.imageCredit?.trim());
    expect(firstChinese).toBeTruthy();
    expect(firstVietnamese).toBeTruthy();
    expect(firstKorean).toBeTruthy();
    expect(firstJapanese).toBeTruthy();
    expect(firstSolar).toBeTruthy();
    expect(firstBuddhist).toBeTruthy();

    const idx = (id: string) => rows.findIndex((r) => r.id === id);
    expect(idx(firstChinese!.id)).toBeGreaterThanOrEqual(0);
    expect(idx(firstChinese!.id)).toBeLessThan(idx(firstVietnamese!.id));
    expect(idx(firstVietnamese!.id)).toBeLessThan(idx(firstKorean!.id));
    expect(idx(firstKorean!.id)).toBeLessThan(idx(firstJapanese!.id));
    expect(idx(firstJapanese!.id)).toBeLessThan(idx(firstSolar!.id));
    expect(idx(firstSolar!.id)).toBeLessThan(idx(firstBuddhist!.id));

    // Expansion packs follow Settings order: religions → regional → ethnic
    const firstChaoshan = CHAOSHAN_FESTIVALS.find((f) => f.imageCredit?.trim())!;
    const firstDaoist = DAOIST_FESTIVALS.find((f) => f.imageCredit?.trim())!;
    const firstBeifang = BEIFANG_FESTIVALS.find((f) => f.imageCredit?.trim())!;
    expect(idx(firstBuddhist!.id)).toBeLessThan(idx(firstDaoist.id));
    expect(idx(firstDaoist.id)).toBeLessThan(idx(firstChaoshan.id));
    expect(idx(firstChaoshan.id)).toBeLessThan(idx(firstBeifang.id));

    for (const pack of [
      CHINESE_FESTIVALS,
      VIETNAMESE_FESTIVALS,
      KOREAN_FESTIVALS,
      JAPANESE_FESTIVALS,
      SOLAR_TERM_FESTIVALS,
      BUDDHIST_FESTIVALS,
      DAOIST_FESTIVALS,
      CHAOSHAN_FESTIVALS,
      MINNAN_TAIWAN_FESTIVALS,
      HAKKA_FESTIVALS,
      GUANGFU_FESTIVALS,
      MINDONG_FESTIVALS,
      WUYUE_FESTIVALS,
      ZHONGNAN_FESTIVALS,
      XINAN_FESTIVALS,
      BEIFANG_FESTIVALS,
    ]) {
      for (const entry of pack) {
        const credit = entry.imageCredit?.trim();
        if (!credit) continue;
        const row = rows.find((r) => r.id === entry.id);
        expect(row).toBeTruthy();
        expect(row!.name).toBe(entry.titles["zh-CN"]);
        expect(row!.credit).toBe(credit);
      }
    }
  });

  it("omits intentional text-only festivals from image credits", () => {
    const rows = collectFestivalImageCredits("zh-CN");
    for (const id of [
      "cn-hanyi",
      "hk-guazhi",
      "hk-qiyueban",
      "dj-juqian",
      "dj-qingsheng",
    ]) {
      expect(rows.find((r) => r.id === id)).toBeUndefined();
    }
  });

  it("localizes festival names for the active locale", () => {
    const zh = collectFestivalImageCredits("zh-CN");
    const en = collectFestivalImageCredits("en");
    const sample = CHINESE_FESTIVALS.find((f) => f.imageCredit?.trim())!;
    expect(zh.find((r) => r.id === sample.id)?.name).toBe(sample.titles["zh-CN"]);
    expect(en.find((r) => r.id === sample.id)?.name).toBe(sample.titles.en);
    expect(zh.find((r) => r.id === sample.id)?.credit).toBe(
      en.find((r) => r.id === sample.id)?.credit,
    );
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
      expect(t(locale, "about.version", { n: "1.7.0" })).toContain("1.7.0");
    }

    expect(t("zh-CN", "settings.about")).toBe("关于");
    expect(t("zh-TW", "settings.about")).toBe("關於");
    expect(t("en", "settings.about")).toBe("About");
    expect(t("ja", "settings.about")).toBe("情報");
    expect(t("ko", "settings.about")).toBe("정보");
    expect(t("vi", "settings.about")).toBe("Giới thiệu");

    expect(t("zh-CN", "about.statement")).toContain("服务器只临时转发，不会保存");
    expect(t("zh-CN", "about.credits.font")).toBe("喃字字体");
    expect(t("zh-TW", "about.credits.font")).toBe("喃字字型");
    expect(t("en", "about.credits.font")).toBe("Nôm font");
    expect(t("ja", "about.credits.font")).toBe("喃字書体");
    expect(t("ko", "about.credits.font")).toBe("남자 글꼴");
    expect(t("vi", "about.credits.font")).toBe("Kiểu chữ Nôm");

    expect(t("zh-CN", "about.source")).toBe("源代码");
    expect(t("zh-TW", "about.source")).toBe("原始碼");
    expect(t("en", "about.source")).toBe("Source code");
    expect(t("ja", "about.source")).toBe("公開元");
    expect(t("ko", "about.source")).toBe("원본");
    expect(t("vi", "about.source")).toBe("Mã nguồn");

    expect(t("zh-CN", "about.author")).toBe("作者");
    expect(t("zh-TW", "about.author")).toBe("作者");
    expect(t("en", "about.author")).toBe("Author");
    expect(t("ja", "about.author")).toBe("作者");
    expect(t("ko", "about.author")).toBe("저자");
    expect(t("vi", "about.author")).toBe("Tác giả");

    expect(t("zh-CN", "about.author.bio")).toBe(
      "东亚传统文化爱好者，IT独立开发者，来自澳洲悉尼",
    );
    expect(t("zh-TW", "about.author.bio")).toBe(
      "東亞傳統文化愛好者，IT獨立開發者，來自澳洲雪梨",
    );
    expect(t("en", "about.author.bio")).toBe(
      "Lover of East Asian traditional culture and independent IT developer from Sydney, Australia",
    );
    expect(t("ja", "about.author.bio")).toBe(
      "東アジアの伝統文化を愛する個人開発者。豪州シドニー在住。",
    );
    expect(t("ko", "about.author.bio")).toBe(
      "동아시아 전통문화 애호가, 독립 정보기술 개발자, 호주 시드니 거주",
    );
    expect(t("vi", "about.author.bio")).toBe(
      "Người yêu văn hóa truyền thống Đông Á, lập trình viên độc lập, đến từ Sydney, Úc",
    );

    expect(t("zh-CN", "about.author.email")).toBe("电子邮件");
    expect(t("zh-TW", "about.author.email")).toBe("電子郵件");
    expect(t("en", "about.author.email")).toBe("Email");
    expect(t("ja", "about.author.email")).toBe("電子郵便");
    expect(t("ko", "about.author.email")).toBe("전자 우편");
    expect(t("vi", "about.author.email")).toBe("Thư điện tử");

    expect(t("en", "about.statement")).not.toMatch(/\bLunar\b/);
    expect(t("en", "about.statement")).not.toMatch(/stateless/i);
    expect(t("ja", "about.statement")).not.toMatch(/サーバー|無状態/);
    expect(t("ko", "about.statement")).not.toMatch(/서버|상태/);
    expect(t("ja", "about.license")).not.toMatch(/ライセンス|License/i);
    expect(t("ja", "about.source")).not.toMatch(/[ァ-ヺー]|ソース|コード/);
    expect(t("ja", "about.author")).not.toMatch(/[ァ-ヺー]|オーサー|Author/i);
    // Place-name katakana (アジア / シドニー) is intentional in the Japanese bio.
    expect(t("ja", "about.author.bio")).not.toMatch(/[A-Za-z]|アイティー|IT/);
    expect(t("ja", "about.author.bio")).toMatch(/アジア/);
    expect(t("ja", "about.author.bio")).toMatch(/シドニー/);
    expect(t("ja", "about.author.email")).not.toMatch(/[ァ-ヺー]|メール|Email/i);
    expect(t("ko", "about.license")).not.toMatch(/라이선스|License/i);
    expect(t("ko", "about.source")).not.toMatch(/[A-Za-z]|소스|코드/);
    expect(t("ko", "about.author")).not.toMatch(/[A-Za-z]|오서|어써|Author/i);
    expect(t("ko", "about.author.bio")).not.toMatch(/[A-Za-z]|아이티|IT/);
    expect(t("ko", "about.author.email")).not.toMatch(/[A-Za-z]|이메일|메일/);
    expect(t("vi", "about.author")).not.toMatch(/author|Author/i);
    expect(t("vi", "about.author.bio")).not.toMatch(/\b(IT|Australia|developer)\b/i);
    expect(t("vi", "about.author.bio")).toContain("Sydney");
    expect(t("vi", "about.author.email")).not.toMatch(/\bemail\b/i);
    expect(t("vi", "about.credits.libraries")).not.toMatch(/library|Library/i);
  });

  it("pairs About headings for en / ko / vi side-by-side", () => {
    expect(formatSettingsLabel("settings.about", "About", "en", true)).toBe(
      "About · 關於",
    );
    expect(formatSettingsLabel("about.author", "Author", "en", true)).toBe(
      "Author · 作者",
    );
    expect(formatSettingsLabel("about.author.email", "Email", "en", true)).toBe(
      "Email · 電子郵件",
    );
    expect(formatSettingsLabel("about.license", "License", "en", true)).toBe(
      "License · 授權",
    );
    expect(
      formatSettingsLabel("about.source", "Source code", "en", true),
    ).toBe("Source code · 原始碼");
    expect(formatSettingsLabel("about.credits", "Credits", "en", true)).toBe(
      "Credits · 鳴謝",
    );

    expect(formatSettingsLabel("settings.about", "정보", "ko", true)).toBe(
      "정보 · 情報",
    );
    expect(formatSettingsLabel("about.author", "저자", "ko", true)).toBe(
      "저자 · 著者",
    );
    expect(
      formatSettingsLabel("about.author.email", "전자 우편", "ko", true),
    ).toBe("전자 우편 · 電子郵便");
    expect(formatSettingsLabel("about.license", "이용 허락", "ko", true)).toBe(
      "이용 허락 · 利用 許諾",
    );
    expect(formatSettingsLabel("about.source", "원본", "ko", true)).toBe(
      "원본 · 原本",
    );
    expect(
      formatSettingsLabel("about.credits", "감사의 글", "ko", true),
    ).toBe("감사의 글 · 感謝의 글");
    expect(
      formatSettingsLabel("about.credits.font", "남자 글꼴", "ko", true),
    ).toBe("남자 글꼴 · 喃字 글꼴");

    expect(
      formatSettingsLabel("settings.about", "Giới thiệu", "vi", true),
    ).toBe("Giới thiệu · 介紹");
    expect(formatSettingsLabel("about.author", "Tác giả", "vi", true)).toBe(
      "Tác giả · 作者",
    );
    expect(
      formatSettingsLabel("about.author.email", "Thư điện tử", "vi", true),
    ).toBe("Thư điện tử · 書電子");
    expect(formatSettingsLabel("about.license", "Giấy phép", "vi", true)).toBe(
      "Giấy phép · 紙法",
    );
    expect(formatSettingsLabel("about.source", "Mã nguồn", "vi", true)).toBe(
      "Mã nguồn · 碼源",
    );
    expect(formatSettingsLabel("about.credits", "Cảm ơn", "vi", true)).toBe(
      "Cảm ơn · 感恩",
    );
  });

  it("links the GitHub source from the license section only", () => {
    const aboutPanel = readFileSync(
      resolve(__dirname, "../src/components/settings/AboutPanel.tsx"),
      "utf8",
    );
    expect(aboutPanel).toContain(
      "https://github.com/LeeGeon-jin/east-asian-calendar",
    );
    expect(aboutPanel).toContain('target="_blank"');
    expect(aboutPanel).toContain('rel="noopener noreferrer"');
    expect(aboutPanel).toContain('label("about.source")');
  });

  it("shows a fixed author value and copyright line without all-rights wording", () => {
    const aboutPanel = readFileSync(
      resolve(__dirname, "../src/components/settings/AboutPanel.tsx"),
      "utf8",
    );
    const credits = readFileSync(
      resolve(__dirname, "../src/lib/about/credits.ts"),
      "utf8",
    );
    expect(credits).toMatch(/APP_AUTHOR\s*=\s*"LeeGeon-jin"/);
    expect(credits).toMatch(/APP_COPYRIGHT\s*=\s*`© 2026 \$\{APP_AUTHOR\}`/);
    expect(aboutPanel).toContain("APP_AUTHOR");
    expect(aboutPanel).toContain("APP_COPYRIGHT");
    expect(aboutPanel).toContain('label("about.author")');
    expect(aboutPanel).toContain('t("about.author.bio")');
    expect(aboutPanel).not.toContain('label("about.author.bio")');
    expect(aboutPanel).toContain(
      "mt-1 text-[12px] leading-snug text-[color:var(--foreground-secondary)]",
    );
    expect(aboutPanel).not.toMatch(/All rights reserved/i);
    expect(aboutPanel).not.toMatch(/保留所有权利|版權所有|無断転載|판권|bản quyền/i);

    const statementIdx = aboutPanel.indexOf('t("about.statement")');
    const authorIdx = aboutPanel.indexOf('label("about.author")');
    const bioIdx = aboutPanel.indexOf('t("about.author.bio")');
    const emailIdx = aboutPanel.indexOf("mailto:${APP_AUTHOR_EMAIL}");
    const licenseIdx = aboutPanel.indexOf('label("about.license")');
    const copyrightIdx = aboutPanel.indexOf("{APP_COPYRIGHT}");
    expect(statementIdx).toBeGreaterThan(-1);
    expect(authorIdx).toBeGreaterThan(statementIdx);
    expect(bioIdx).toBeGreaterThan(authorIdx);
    expect(emailIdx).toBeGreaterThan(bioIdx);
    expect(licenseIdx).toBeGreaterThan(authorIdx);
    expect(copyrightIdx).toBeGreaterThan(licenseIdx);
  });

  it("shows author contact icons under the bio without visible link text", () => {
    const aboutPanel = readFileSync(
      resolve(__dirname, "../src/components/settings/AboutPanel.tsx"),
      "utf8",
    );
    const credits = readFileSync(
      resolve(__dirname, "../src/lib/about/credits.ts"),
      "utf8",
    );
    const icons = readFileSync(
      resolve(__dirname, "../src/components/chrome/icons.tsx"),
      "utf8",
    );
    expect(credits).toContain(
      'APP_AUTHOR_EMAIL = "liqianchen1211@hotmail.com"',
    );
    expect(credits).toContain(
      'APP_AUTHOR_GITHUB_URL = "https://github.com/LeeGeon-jin"',
    );
    expect(credits).toContain(
      '"https://www.linkedin.com/in/qianchen-li-bb2612169"',
    );

    expect(aboutPanel).toContain("IconMail");
    expect(aboutPanel).toContain("IconGitHub");
    expect(aboutPanel).toContain("IconLinkedIn");
    expect(aboutPanel).toContain("mailto:${APP_AUTHOR_EMAIL}");
    expect(aboutPanel).toContain("APP_AUTHOR_GITHUB_URL");
    expect(aboutPanel).toContain("APP_AUTHOR_LINKEDIN_URL");
    expect(aboutPanel).toContain('label("about.author.email")');
    expect(aboutPanel).toMatch(/aria-label="GitHub"/);
    expect(aboutPanel).toMatch(/aria-label="LinkedIn"/);
    expect(aboutPanel).not.toContain("break-all");
    expect(aboutPanel).not.toMatch(/>\s*GitHub\s*</);
    expect(aboutPanel).not.toMatch(/>\s*LinkedIn\s*</);
    expect(aboutPanel).not.toContain("liqianchen1211@hotmail.com");
    expect(icons).toContain("export function IconMail");
    expect(icons).toContain("export function IconGitHub");
    expect(icons).toContain("export function IconLinkedIn");

    const bioIdx = aboutPanel.indexOf('t("about.author.bio")');
    const emailIdx = aboutPanel.indexOf("mailto:${APP_AUTHOR_EMAIL}");
    const githubIdx = aboutPanel.indexOf("href={APP_AUTHOR_GITHUB_URL}");
    const linkedinIdx = aboutPanel.indexOf("href={APP_AUTHOR_LINKEDIN_URL}");
    const licenseIdx = aboutPanel.indexOf('label("about.license")');
    expect(bioIdx).toBeGreaterThan(-1);
    expect(emailIdx).toBeGreaterThan(bioIdx);
    expect(githubIdx).toBeGreaterThan(emailIdx);
    expect(linkedinIdx).toBeGreaterThan(githubIdx);
    expect(licenseIdx).toBeGreaterThan(linkedinIdx);

    const githubBlock = aboutPanel.slice(githubIdx, linkedinIdx);
    const linkedinBlock = aboutPanel.slice(linkedinIdx, licenseIdx);
    const emailBlock = aboutPanel.slice(emailIdx, githubIdx);
    expect(githubBlock).toContain('target="_blank"');
    expect(githubBlock).toContain('rel="noopener noreferrer"');
    expect(linkedinBlock).toContain('target="_blank"');
    expect(linkedinBlock).toContain('rel="noopener noreferrer"');
    expect(emailBlock).not.toContain('target="_blank"');
  });
});
