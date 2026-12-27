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

describe("Chinese regional folk pack settings", () => {
  it("defaults packChaoshan, packMinnanTaiwan, packHakka, and packMindong to false", () => {
    expect(DEFAULT_SETTINGS.packChaoshan).toBe(false);
    expect(DEFAULT_SETTINGS.packMinnanTaiwan).toBe(false);
    expect(DEFAULT_SETTINGS.packHakka).toBe(false);
    expect(DEFAULT_SETTINGS.packMindong).toBe(false);

    const parsed = SettingsSchema.parse({ id: "app" });
    expect(parsed.packChaoshan).toBe(false);
    expect(parsed.packMinnanTaiwan).toBe(false);
    expect(parsed.packHakka).toBe(false);
    expect(parsed.packMindong).toBe(false);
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
      // packChaoshan / packMinnanTaiwan / packHakka / packMindong intentionally omitted
    });
    expect(parsed.packChaoshan).toBe(false);
    expect(parsed.packMinnanTaiwan).toBe(false);
    expect(parsed.packHakka).toBe(false);
    expect(parsed.packMindong).toBe(false);
  });

  it("persists toggled packChaoshan, packMinnanTaiwan, packHakka, and packMindong through schema parse", () => {
    const toggled = SettingsSchema.parse({
      ...DEFAULT_SETTINGS,
      packChaoshan: true,
      packMinnanTaiwan: true,
      packHakka: true,
      packMindong: true,
    });
    expect(toggled.packChaoshan).toBe(true);
    expect(toggled.packMinnanTaiwan).toBe(true);
    expect(toggled.packHakka).toBe(true);
    expect(toggled.packMindong).toBe(true);

    const chaoshanOnly = SettingsSchema.parse({
      ...DEFAULT_SETTINGS,
      packChaoshan: true,
      packMinnanTaiwan: false,
      packHakka: false,
      packMindong: false,
    });
    expect(chaoshanOnly.packChaoshan).toBe(true);
    expect(chaoshanOnly.packMinnanTaiwan).toBe(false);
    expect(chaoshanOnly.packHakka).toBe(false);
    expect(chaoshanOnly.packMindong).toBe(false);

    const minnanOnly = SettingsSchema.parse({
      ...DEFAULT_SETTINGS,
      packChaoshan: false,
      packMinnanTaiwan: true,
      packHakka: false,
      packMindong: false,
    });
    expect(minnanOnly.packChaoshan).toBe(false);
    expect(minnanOnly.packMinnanTaiwan).toBe(true);
    expect(minnanOnly.packHakka).toBe(false);
    expect(minnanOnly.packMindong).toBe(false);

    const hakkaOnly = SettingsSchema.parse({
      ...DEFAULT_SETTINGS,
      packChaoshan: false,
      packMinnanTaiwan: false,
      packHakka: true,
      packMindong: false,
    });
    expect(hakkaOnly.packChaoshan).toBe(false);
    expect(hakkaOnly.packMinnanTaiwan).toBe(false);
    expect(hakkaOnly.packHakka).toBe(true);
    expect(hakkaOnly.packMindong).toBe(false);

    const mindongOnly = SettingsSchema.parse({
      ...DEFAULT_SETTINGS,
      packChaoshan: false,
      packMinnanTaiwan: false,
      packHakka: false,
      packMindong: true,
    });
    expect(mindongOnly.packChaoshan).toBe(false);
    expect(mindongOnly.packMinnanTaiwan).toBe(false);
    expect(mindongOnly.packHakka).toBe(false);
    expect(mindongOnly.packMindong).toBe(true);
  });

  it("round-trips regional pack toggles through backup JSON", () => {
    const settings = SettingsSchema.parse({
      ...DEFAULT_SETTINGS,
      packChaoshan: true,
      packMinnanTaiwan: true,
      packHakka: true,
      packMindong: true,
    });
    const json = JSON.stringify(buildBackupPayload(settings, []), null, 2);
    const restored = parseBackupJson(json);
    expect(restored.settings.packChaoshan).toBe(true);
    expect(restored.settings.packMinnanTaiwan).toBe(true);
    expect(restored.settings.packHakka).toBe(true);
    expect(restored.settings.packMindong).toBe(true);
  });

  it("finalizeSettings leaves regional pack toggles unchanged", () => {
    const on = finalizeSettings(
      SettingsSchema.parse({
        ...DEFAULT_SETTINGS,
        packChaoshan: true,
        packMinnanTaiwan: true,
        packHakka: true,
        packMindong: true,
      }),
    );
    expect(on.packChaoshan).toBe(true);
    expect(on.packMinnanTaiwan).toBe(true);
    expect(on.packHakka).toBe(true);
    expect(on.packMindong).toBe(true);

    const off = finalizeSettings(
      SettingsSchema.parse({
        ...DEFAULT_SETTINGS,
        packChaoshan: false,
        packMinnanTaiwan: false,
        packHakka: false,
        packMindong: false,
      }),
    );
    expect(off.packChaoshan).toBe(false);
    expect(off.packMinnanTaiwan).toBe(false);
    expect(off.packHakka).toBe(false);
    expect(off.packMindong).toBe(false);
  });
});

describe("Festivals tab regional folk Toggle rendering", () => {
  it("uses Toggle checkboxes for Chaoshan, Minnan Taiwan, Hakka, and Mindong under regional", () => {
    const source = readFileSync(
      resolve(__dirname, "../src/components/settings/SettingsSheet.tsx"),
      "utf8",
    );
    const festivalsPanel = source.slice(
      source.indexOf('id="settings-panel-festivals"'),
      source.indexOf('id="settings-panel-appearance"'),
    );
    const regionalSection = festivalsPanel.slice(
      festivalsPanel.indexOf('label("settings.packs.regional")'),
      festivalsPanel.indexOf('label("settings.packs.ethnic")'),
    );

    expect(regionalSection).toContain('label("settings.packs.chaoshan")');
    expect(regionalSection).toContain('label("settings.packs.minnanTaiwan")');
    expect(regionalSection).toContain('label("settings.packs.hakka")');
    expect(regionalSection).toContain('label("settings.packs.mindong")');
    expect(regionalSection).toContain('toggle("packChaoshan", v)');
    expect(regionalSection).toContain('toggle("packMinnanTaiwan", v)');
    expect(regionalSection).toContain('toggle("packHakka", v)');
    expect(regionalSection).toContain('toggle("packMindong", v)');
    expect(regionalSection).toMatch(/<Toggle[\s\S]*settings\.packs\.chaoshan/);
    expect(regionalSection).toMatch(
      /<Toggle[\s\S]*settings\.packs\.minnanTaiwan/,
    );
    expect(regionalSection).toMatch(/<Toggle[\s\S]*settings\.packs\.hakka/);
    expect(regionalSection).toMatch(/<Toggle[\s\S]*settings\.packs\.mindong/);
    // Order inside 华夏地方民俗: Chaoshan → Minnan·Taiwan → Hakka → Mindong.
    expect(
      regionalSection.indexOf('settings.packs.minnanTaiwan'),
    ).toBeLessThan(regionalSection.indexOf('settings.packs.hakka'));
    expect(
      regionalSection.indexOf('settings.packs.hakka'),
    ).toBeLessThan(regionalSection.indexOf('settings.packs.mindong'));
    expect(regionalSection).not.toContain("settings.packs.regional.hint");
    expect(regionalSection).not.toContain("settings.packs.buddhist");
    expect(regionalSection).not.toContain("settings.packs.daoist");
  });
});
