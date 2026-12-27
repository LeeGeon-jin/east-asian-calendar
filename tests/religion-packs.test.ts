import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  SettingsSchema,
  buildBackupPayload,
  finalizeSettings,
  parseBackupJson,
} from "@/lib/db/schema";

describe("traditional religion pack settings", () => {
  it("defaults packBuddhist and packDaoist to false", () => {
    expect(DEFAULT_SETTINGS.packBuddhist).toBe(false);
    expect(DEFAULT_SETTINGS.packDaoist).toBe(false);

    const parsed = SettingsSchema.parse({ id: "app" });
    expect(parsed.packBuddhist).toBe(false);
    expect(parsed.packDaoist).toBe(false);
  });

  it("loads omitted pack fields as false for backward compatibility", () => {
    const parsed = SettingsSchema.parse({
      id: "app",
      localeMode: "manual",
      locale: "zh-CN",
      theme: "system",
      calendarSystem: "cn",
      showSolarTerms: true,
      showGanZhi: false,
      hanziSideBySide: true,
      // packBuddhist / packDaoist intentionally omitted
    });
    expect(parsed.packBuddhist).toBe(false);
    expect(parsed.packDaoist).toBe(false);
  });

  it("persists toggled packBuddhist and packDaoist through schema parse", () => {
    const toggled = SettingsSchema.parse({
      ...DEFAULT_SETTINGS,
      packBuddhist: true,
      packDaoist: true,
    });
    expect(toggled.packBuddhist).toBe(true);
    expect(toggled.packDaoist).toBe(true);

    const buddhistOnly = SettingsSchema.parse({
      ...DEFAULT_SETTINGS,
      packBuddhist: true,
      packDaoist: false,
    });
    expect(buddhistOnly.packBuddhist).toBe(true);
    expect(buddhistOnly.packDaoist).toBe(false);

    const daoistOnly = SettingsSchema.parse({
      ...DEFAULT_SETTINGS,
      packBuddhist: false,
      packDaoist: true,
    });
    expect(daoistOnly.packBuddhist).toBe(false);
    expect(daoistOnly.packDaoist).toBe(true);
  });

  it("round-trips religion pack toggles through backup JSON", () => {
    const settings = SettingsSchema.parse({
      ...DEFAULT_SETTINGS,
      packBuddhist: true,
      packDaoist: true,
    });
    const json = JSON.stringify(buildBackupPayload(settings, []), null, 2);
    const restored = parseBackupJson(json);
    expect(restored.settings.packBuddhist).toBe(true);
    expect(restored.settings.packDaoist).toBe(true);
  });

  it("finalizeSettings leaves religion pack toggles unchanged", () => {
    const on = finalizeSettings(
      SettingsSchema.parse({
        ...DEFAULT_SETTINGS,
        packBuddhist: true,
        packDaoist: true,
      }),
    );
    expect(on.packBuddhist).toBe(true);
    expect(on.packDaoist).toBe(true);

    const off = finalizeSettings(
      SettingsSchema.parse({
        ...DEFAULT_SETTINGS,
        packBuddhist: false,
        packDaoist: false,
      }),
    );
    expect(off.packBuddhist).toBe(false);
    expect(off.packDaoist).toBe(false);
  });

  it("uses Toggle checkboxes for Buddhist and Daoist under traditional religions", () => {
    const source = readFileSync(
      resolve(__dirname, "../src/components/settings/SettingsSheet.tsx"),
      "utf8",
    );
    const festivalsPanel = source.slice(
      source.indexOf('id="settings-panel-festivals"'),
      source.indexOf('id="settings-panel-appearance"'),
    );
    const religionsSection = festivalsPanel.slice(
      festivalsPanel.indexOf('label("settings.packs.religions")'),
      festivalsPanel.indexOf('label("settings.packs.regional")'),
    );

    expect(religionsSection).toContain('label("settings.packs.buddhist")');
    expect(religionsSection).toContain('label("settings.packs.daoist")');
    expect(religionsSection).toContain('toggle("packBuddhist", v)');
    expect(religionsSection).toContain('toggle("packDaoist", v)');
    expect(religionsSection).toMatch(/<Toggle[\s\S]*settings\.packs\.buddhist/);
    expect(religionsSection).toMatch(/<Toggle[\s\S]*settings\.packs\.daoist/);
  });
});
