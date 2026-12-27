import { describe, expect, it } from "vitest";
import { BACKGROUND_PRESETS } from "@/data/backgrounds";
import { compressImageFile } from "@/lib/background/compress";
import {
  BACKUP_UPLOAD_OMITTED_NOTE,
  DEFAULT_SETTINGS,
  SettingsSchema,
  buildBackupPayload,
  parseBackupJson,
} from "@/lib/db/schema";

describe("background settings schema", () => {
  it("applies defaults for new background fields", () => {
    const parsed = SettingsSchema.parse({ id: "app" });
    expect(parsed.backgroundMode).toBe("none");
    expect(parsed.backgroundOverlay).toBe(0.68);
    expect(parsed.backgroundBlur).toBe(4);
    expect(DEFAULT_SETTINGS.backgroundMode).toBe("none");
    expect(DEFAULT_SETTINGS.backgroundPresetId).toBeNull();
    expect(DEFAULT_SETTINGS.backgroundOverlay).toBe(0.68);
    expect(DEFAULT_SETTINGS.backgroundBlur).toBe(4);
  });

  it("accepts preset, overlay, and blur values", () => {
    const parsed = SettingsSchema.parse({
      ...DEFAULT_SETTINGS,
      backgroundMode: "preset",
      backgroundPresetId: "plum",
      backgroundOverlay: 0.5,
      backgroundBlur: 8,
    });
    expect(parsed.backgroundMode).toBe("preset");
    expect(parsed.backgroundPresetId).toBe("plum");
    expect(parsed.backgroundOverlay).toBe(0.5);
    expect(parsed.backgroundBlur).toBe(8);
  });

  it("rejects overlay and blur outside allowed ranges", () => {
    expect(() =>
      SettingsSchema.parse({ ...DEFAULT_SETTINGS, backgroundOverlay: 0.2 }),
    ).toThrow();
    expect(() =>
      SettingsSchema.parse({ ...DEFAULT_SETTINGS, backgroundBlur: 20 }),
    ).toThrow();
  });
});

describe("background presets and compress helper", () => {
  it("exports presets with local illustrations after cranes and wave last", () => {
    expect(BACKGROUND_PRESETS.map((p) => p.id)).toEqual([
      "mountains",
      "courtyard",
      "plum",
      "maple",
      "bamboo",
      "pavilion",
      "luckygods",
      "papercut",
      "cranes",
      "gongbi",
      "nianhua",
      "nianhuaMeiren",
      "nianhuaLiannian",
      "nianhuaOffspring",
      "krPainting",
      "vnPainting",
      "vnPhuquy",
      "vnVinhhoa",
      "wave",
    ]);
    expect(BACKGROUND_PRESETS.filter((p) => p.style === "photo")).toHaveLength(
      6,
    );
    expect(
      BACKGROUND_PRESETS.filter((p) => p.style === "illustration"),
    ).toHaveLength(13);
    expect(BACKGROUND_PRESETS.at(-1)?.id).toBe("wave");
    const localIds = [
      "gongbi",
      "nianhua",
      "nianhuaMeiren",
      "nianhuaLiannian",
      "nianhuaOffspring",
      "krPainting",
      "vnPainting",
      "vnPhuquy",
      "vnVinhhoa",
    ];
    for (const id of localIds) {
      const preset = BACKGROUND_PRESETS.find((p) => p.id === id)!;
      expect(preset.image.startsWith("/backgrounds/")).toBe(true);
      expect(preset.style).toBe("illustration");
    }
  });

  it("exports compressImageFile", () => {
    expect(typeof compressImageFile).toBe("function");
  });
});

describe("backup JSON background roundtrip", () => {
  it("preserves backgroundMode, preset, overlay, and blur", () => {
    const settings = SettingsSchema.parse({
      ...DEFAULT_SETTINGS,
      backgroundMode: "preset",
      backgroundPresetId: "bamboo",
      backgroundOverlay: 0.44,
      backgroundBlur: 12,
    });
    const json = JSON.stringify(buildBackupPayload(settings, []), null, 2);
    const restored = parseBackupJson(json);
    expect(restored.settings.backgroundMode).toBe("preset");
    expect(restored.settings.backgroundPresetId).toBe("bamboo");
    expect(restored.settings.backgroundOverlay).toBe(0.44);
    expect(restored.settings.backgroundBlur).toBe(12);
    expect(restored.uploadedBackground).toBeUndefined();
    expect(restored.uploadedBackgroundOmitted).toBe(true);
    expect(restored.uploadedBackgroundNote).toBe(BACKUP_UPLOAD_OMITTED_NOTE);
  });

  it("still restores version 1 backups that omit background fields", () => {
    const v1 = {
      version: 1,
      settings: {
        id: "app",
        localeMode: "manual",
        locale: "zh-CN",
        theme: "dark",
        calendarSystem: "cn",
        showSolarTerms: true,
        showGanZhi: false,
        hanziSideBySide: true,
        showRokuyo: false,
        xiaonianDay: 23,
        packEthnic: false,
        packRegional: false,
        packHakka: false,
        packDaoist: false,
        packBuddhist: false,
      },
      events: [],
    };
    const restored = parseBackupJson(JSON.stringify(v1));
    expect(restored.settings.theme).toBe("dark");
    expect(restored.settings.backgroundMode).toBe("none");
    expect(restored.settings.backgroundOverlay).toBe(0.68);
    expect(restored.uploadedBackground).toBeUndefined();
  });
});
