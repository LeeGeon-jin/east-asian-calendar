import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { formatSettingsLabel } from "@/lib/calendar-engine";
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

    expect(
      formatSettingsLabel(
        "settings.historicalCalendar",
        t("en", "settings.historicalCalendar"),
        "en",
        true,
      ),
    ).toContain(" · ");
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
});
