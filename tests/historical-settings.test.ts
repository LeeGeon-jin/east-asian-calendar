import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  formatSettingsLabel,
  settingsLabelParts,
} from "@/lib/calendar-engine";
import { LOCALES, t } from "@/i18n";

function settingsSheetSource(): string {
  return readFileSync(
    resolve(__dirname, "../src/components/settings/SettingsSheet.tsx"),
    "utf8",
  );
}

describe("Historical calendar settings entry", () => {
  it("places the entry on General directly below the calendar system selector", () => {
    const source = settingsSheetSource();
    const generalPanel = source.slice(
      source.indexOf('id="settings-panel-general"'),
      source.indexOf('id="settings-panel-festivals"'),
    );

    expect(generalPanel).toContain('id="settings-historical-calendar-entry"');
    expect(generalPanel).toContain('label("settings.historicalCalendar")');
    expect(generalPanel).toContain("openHistorical(");

    const systemIdx = generalPanel.indexOf('label("settings.calendarSystem")');
    const historicalIdx = generalPanel.indexOf(
      'id="settings-historical-calendar-entry"',
    );
    const festivalsIdx = generalPanel.indexOf('label("settings.festivals")');
    expect(systemIdx).toBeGreaterThan(-1);
    expect(historicalIdx).toBeGreaterThan(systemIdx);
    expect(festivalsIdx).toBeGreaterThan(historicalIdx);

    const panel = readFileSync(
      resolve(
        __dirname,
        "../src/components/settings/HistoricalCalendarPanel.tsx",
      ),
      "utf8",
    );
    expect(panel).toContain('id="settings-historical-calendar-panel"');
    expect(panel).toContain('t("historical.intro")');
    expect(panel).toContain("historical.cn.title");
    expect(panel).toContain("historical.vi.title");
    expect(panel).toContain("historical.kr.title");
    expect(panel).toContain("historical.jp.title");
    // Vietnamese page title stacks via settingsLabelParts; entry row keeps ·.
    expect(panel).toContain("settingsLabelParts");
    expect(panel).toContain('locale === "vi"');
  });

  it("does not put the historical entry on Festivals or Appearance", () => {
    const source = settingsSheetSource();
    const festivalsPanel = source.slice(
      source.indexOf('id="settings-panel-festivals"'),
      source.indexOf('id="settings-panel-appearance"'),
    );
    const appearancePanel = source.slice(
      source.indexOf('id="settings-panel-appearance"'),
    );
    expect(festivalsPanel).not.toContain("settings-historical-calendar-entry");
    expect(appearancePanel).not.toContain("settings-historical-calendar-entry");
  });

  it("provides six-locale copy and side-by-side headings for vi/ko/en", () => {
    for (const locale of LOCALES) {
      expect(t(locale, "settings.historicalCalendar").length).toBeGreaterThan(0);
      expect(t(locale, "historical.intro")).toMatch(/1900/);
      expect(t(locale, "historical.cn.body")).toMatch(/1916/);
      expect(t(locale, "historical.cn.body")).toMatch(/1979/);
      expect(t(locale, "historical.vi.body")).toMatch(/1968/);
    }

    expect(t("vi", "historical.vi.body")).toMatch(/29-01-1968/);
    expect(t("ko", "historical.vi.title")).toBe("월남");
    expect(t("ja", "historical.vi.title")).toBe("越南");
    expect(t("en", "settings.historicalCalendar")).not.toMatch(/Lunar/i);
    expect(t("en", "historical.intro")).not.toMatch(/Lunar/i);

    const entry = (locale: "vi" | "ko" | "en") =>
      formatSettingsLabel(
        "settings.historicalCalendar",
        t(locale, "settings.historicalCalendar"),
        locale,
        true,
      );
    expect(entry("vi")).toBe("Giải thích lịch pháp lịch sử · 解釋曆法歷史");
    expect(entry("ko")).toBe("역사 역법 설명 · 歷史 曆法 說明");
    expect(entry("en")).toBe("Historical calendar rules · 歷史曆法說明");
    // Page title (vi only): stack without ·; side-by-side off → primary only.
    expect(
      settingsLabelParts(
        "settings.historicalCalendar",
        t("vi", "settings.historicalCalendar"),
        "vi",
        true,
      ),
    ).toEqual({
      primary: "Giải thích lịch pháp lịch sử",
      hanzi: "解釋曆法歷史",
    });
    expect(
      settingsLabelParts(
        "settings.historicalCalendar",
        t("vi", "settings.historicalCalendar"),
        "vi",
        false,
      ),
    ).toEqual({ primary: "Giải thích lịch pháp lịch sử" });
    expect(
      formatSettingsLabel(
        "historical.vi.title",
        t("ko", "historical.vi.title"),
        "ko",
        true,
      ),
    ).toBe("월남 · 越南");
    expect(
      formatSettingsLabel(
        "historical.cn.title",
        t("vi", "historical.cn.title"),
        "vi",
        true,
      ),
    ).toContain(" · ");
  });

  it("states that Korean solar terms stay on UTC+9 through 1911", () => {
    const noTermData: Record<(typeof LOCALES)[number], RegExp> = {
      "zh-CN": /只有月首.*节气仍按 UTC\+9/,
      "zh-TW": /只有月首.*節氣仍依 UTC\+9/,
      en: /only month starts.*solar terms remain on UTC\+9/,
      ja: /朔日だけ.*節気はUTC\+9のまま/,
      ko: /초하루만.*절기는 그대로 UTC\+9/,
      vi: /chỉ ngày đầu tháng.*tiết khí vẫn tính theo UTC\+9/,
    };
    for (const locale of LOCALES) {
      expect(t(locale, "historical.kr.body")).toMatch(noTermData[locale]);
    }
  });

  it("gives full dates and period-appropriate names", () => {
    for (const locale of LOCALES) {
      // A month-day pair must belong to a full date.
      expect(t(locale, "historical.cn.body")).not.toMatch(/(?<![\d-])\d{2}-\d{2}(?![\d-])/);
    }
    expect(t("en", "historical.vi.body")).toContain("Vietnamese New Year 1968");
    expect(t("zh-CN", "historical.vi.body")).toContain("越南北部");
    expect(t("zh-TW", "historical.vi.body")).toContain("越南北部");
    expect(t("ja", "settings.historicalCalendar")).toBe("過去の暦法の説明");
    const ko = t("ko", "historical.intro") + t("ko", "historical.cn.body");
    expect(ko).toContain("북경");
    expect(ko).not.toMatch(/베이징|관보/);
  });
});
