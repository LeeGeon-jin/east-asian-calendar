import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  SettingsSchema,
  buildBackupPayload,
  finalizeSettings,
  migrateLegacyRegionalPacks,
  parseBackupJson,
} from "@/lib/db/schema";

describe("Chinese regional folk pack settings", () => {
  it("defaults all regional folk packs to false", () => {
    expect(DEFAULT_SETTINGS.packChaoshan).toBe(false);
    expect(DEFAULT_SETTINGS.packMinnanTaiwan).toBe(false);
    expect(DEFAULT_SETTINGS.packHakka).toBe(false);
    expect(DEFAULT_SETTINGS.packGuangfu).toBe(false);
    expect(DEFAULT_SETTINGS.packMindong).toBe(false);
    expect(DEFAULT_SETTINGS.packWuyue).toBe(false);

    const parsed = SettingsSchema.parse({ id: "app" });
    expect(parsed.packChaoshan).toBe(false);
    expect(parsed.packMinnanTaiwan).toBe(false);
    expect(parsed.packHakka).toBe(false);
    expect(parsed.packGuangfu).toBe(false);
    expect(parsed.packMindong).toBe(false);
    expect(parsed.packWuyue).toBe(false);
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
      // regional folk packs intentionally omitted
    });
    expect(parsed.packChaoshan).toBe(false);
    expect(parsed.packMinnanTaiwan).toBe(false);
    expect(parsed.packHakka).toBe(false);
    expect(parsed.packGuangfu).toBe(false);
    expect(parsed.packMindong).toBe(false);
    expect(parsed.packWuyue).toBe(false);
  });

  it("persists toggled regional folk packs through schema parse", () => {
    const toggled = SettingsSchema.parse({
      ...DEFAULT_SETTINGS,
      packChaoshan: true,
      packMinnanTaiwan: true,
      packHakka: true,
      packGuangfu: true,
      packMindong: true,
      packWuyue: true,
    });
    expect(toggled.packChaoshan).toBe(true);
    expect(toggled.packMinnanTaiwan).toBe(true);
    expect(toggled.packHakka).toBe(true);
    expect(toggled.packGuangfu).toBe(true);
    expect(toggled.packMindong).toBe(true);
    expect(toggled.packWuyue).toBe(true);

    for (const [key, flag] of [
      ["packChaoshan", "packChaoshan"],
      ["packMinnanTaiwan", "packMinnanTaiwan"],
      ["packHakka", "packHakka"],
      ["packGuangfu", "packGuangfu"],
      ["packMindong", "packMindong"],
      ["packWuyue", "packWuyue"],
    ] as const) {
      const only = SettingsSchema.parse({
        ...DEFAULT_SETTINGS,
        packChaoshan: false,
        packMinnanTaiwan: false,
        packHakka: false,
        packGuangfu: false,
        packMindong: false,
        packWuyue: false,
        [flag]: true,
      });
      expect(only.packChaoshan).toBe(flag === "packChaoshan");
      expect(only.packMinnanTaiwan).toBe(flag === "packMinnanTaiwan");
      expect(only.packHakka).toBe(flag === "packHakka");
      expect(only.packGuangfu).toBe(flag === "packGuangfu");
      expect(only.packMindong).toBe(flag === "packMindong");
      expect(only.packWuyue).toBe(flag === "packWuyue");
      void key;
    }
  });

  it("migrates legacy Zhenan / Jiangnan toggles onto Wu-Yue", () => {
    const fromZhenan = SettingsSchema.parse(
      migrateLegacyRegionalPacks({
        ...DEFAULT_SETTINGS,
        packZhenan: true,
        packJiangnan: false,
      }),
    );
    expect(fromZhenan.packWuyue).toBe(true);
    expect("packZhenan" in fromZhenan).toBe(false);
    expect("packJiangnan" in fromZhenan).toBe(false);

    const fromJiangnan = SettingsSchema.parse(
      migrateLegacyRegionalPacks({
        ...DEFAULT_SETTINGS,
        packZhenan: false,
        packJiangnan: true,
      }),
    );
    expect(fromJiangnan.packWuyue).toBe(true);

    const bothOff = SettingsSchema.parse(
      migrateLegacyRegionalPacks({
        ...DEFAULT_SETTINGS,
        packZhenan: false,
        packJiangnan: false,
      }),
    );
    expect(bothOff.packWuyue).toBe(false);
  });

  it("round-trips regional pack toggles through backup JSON", () => {
    const settings = SettingsSchema.parse({
      ...DEFAULT_SETTINGS,
      packChaoshan: true,
      packMinnanTaiwan: true,
      packHakka: true,
      packGuangfu: true,
      packMindong: true,
      packWuyue: true,
    });
    const json = JSON.stringify(buildBackupPayload(settings, []), null, 2);
    const restored = parseBackupJson(json);
    expect(restored.settings.packChaoshan).toBe(true);
    expect(restored.settings.packMinnanTaiwan).toBe(true);
    expect(restored.settings.packHakka).toBe(true);
    expect(restored.settings.packGuangfu).toBe(true);
    expect(restored.settings.packMindong).toBe(true);
    expect(restored.settings.packWuyue).toBe(true);
  });

  it("loads backups that still reference packZhenan / packJiangnan", () => {
    const legacy = {
      version: 1,
      settings: {
        ...DEFAULT_SETTINGS,
        packZhenan: true,
        packJiangnan: false,
      },
      events: [],
    };
    const restored = parseBackupJson(JSON.stringify(legacy));
    expect(restored.settings.packWuyue).toBe(true);
    expect("packZhenan" in restored.settings).toBe(false);
    expect("packJiangnan" in restored.settings).toBe(false);
  });

  it("finalizeSettings leaves regional pack toggles unchanged", () => {
    const on = finalizeSettings(
      SettingsSchema.parse({
        ...DEFAULT_SETTINGS,
        packChaoshan: true,
        packMinnanTaiwan: true,
        packHakka: true,
        packGuangfu: true,
        packMindong: true,
        packWuyue: true,
      }),
    );
    expect(on.packChaoshan).toBe(true);
    expect(on.packMinnanTaiwan).toBe(true);
    expect(on.packHakka).toBe(true);
    expect(on.packGuangfu).toBe(true);
    expect(on.packMindong).toBe(true);
    expect(on.packWuyue).toBe(true);

    const off = finalizeSettings(
      SettingsSchema.parse({
        ...DEFAULT_SETTINGS,
        packChaoshan: false,
        packMinnanTaiwan: false,
        packHakka: false,
        packGuangfu: false,
        packMindong: false,
        packWuyue: false,
      }),
    );
    expect(off.packChaoshan).toBe(false);
    expect(off.packMinnanTaiwan).toBe(false);
    expect(off.packHakka).toBe(false);
    expect(off.packGuangfu).toBe(false);
    expect(off.packMindong).toBe(false);
    expect(off.packWuyue).toBe(false);
  });
});

describe("Festivals tab regional folk Toggle rendering", () => {
  it("uses Toggle checkboxes for all regional folk packs under 华夏地方民俗", () => {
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
    expect(regionalSection).toContain('label("settings.packs.guangfu")');
    expect(regionalSection).toContain('label("settings.packs.mindong")');
    expect(regionalSection).toContain('label("settings.packs.wuyue")');
    expect(regionalSection).toContain('toggle("packChaoshan", v)');
    expect(regionalSection).toContain('toggle("packMinnanTaiwan", v)');
    expect(regionalSection).toContain('toggle("packHakka", v)');
    expect(regionalSection).toContain('toggle("packGuangfu", v)');
    expect(regionalSection).toContain('toggle("packMindong", v)');
    expect(regionalSection).toContain('toggle("packWuyue", v)');
    expect(regionalSection).not.toContain("settings.packs.zhenan");
    expect(regionalSection).not.toContain("settings.packs.jiangnan");
    expect(regionalSection).not.toContain("packZhenan");
    expect(regionalSection).not.toContain("packJiangnan");
    // Order: Chaoshan → Minnan·Taiwan → Hakka → Guangfu → Mindong → Wu-Yue
    expect(
      regionalSection.indexOf('settings.packs.minnanTaiwan'),
    ).toBeLessThan(regionalSection.indexOf('settings.packs.hakka'));
    expect(
      regionalSection.indexOf('settings.packs.hakka'),
    ).toBeLessThan(regionalSection.indexOf('settings.packs.guangfu'));
    expect(
      regionalSection.indexOf('settings.packs.guangfu'),
    ).toBeLessThan(regionalSection.indexOf('settings.packs.mindong'));
    expect(
      regionalSection.indexOf('settings.packs.mindong'),
    ).toBeLessThan(regionalSection.indexOf('settings.packs.wuyue'));
    expect(regionalSection).not.toContain("settings.packs.regional.hint");
    expect(regionalSection).not.toContain("settings.packs.buddhist");
    expect(regionalSection).not.toContain("settings.packs.daoist");
  });

  it("uses Toggle checkboxes for ethnic-minority packs under 中国少数民族", () => {
    const source = readFileSync(
      resolve(__dirname, "../src/components/settings/SettingsSheet.tsx"),
      "utf8",
    );
    const festivalsPanel = source.slice(
      source.indexOf('id="settings-panel-festivals"'),
      source.indexOf('id="settings-panel-appearance"'),
    );
    const ethnicSection = festivalsPanel.slice(
      festivalsPanel.indexOf('label("settings.packs.ethnic")'),
    );
    expect(ethnicSection).toContain('label("settings.packs.huazhongnan")');
    expect(ethnicSection).toContain('label("settings.packs.xinan")');
    expect(ethnicSection).toContain('label("settings.packs.beifang")');
    expect(ethnicSection).toContain('toggle("packHuazhongnan", v)');
    expect(ethnicSection).toContain('toggle("packXinan", v)');
    expect(ethnicSection).toContain('toggle("packBeifang", v)');
    expect(ethnicSection).not.toContain("settings.packs.ethnic.hint");
    expect(
      ethnicSection.indexOf("settings.packs.huazhongnan"),
    ).toBeLessThan(ethnicSection.indexOf("settings.packs.xinan"));
    expect(
      ethnicSection.indexOf("settings.packs.xinan"),
    ).toBeLessThan(ethnicSection.indexOf("settings.packs.beifang"));
  });
});
