export const BACKGROUND_PRESET_IDS = [
  "mountains",
  "courtyard",
  "plum",
  "maple",
  "bamboo",
  "pavilion",
] as const;

export type BackgroundPresetId = (typeof BACKGROUND_PRESET_IDS)[number];

export interface BackgroundPreset {
  id: BackgroundPresetId;
  labelKey:
    | "settings.background.preset.mountains"
    | "settings.background.preset.courtyard"
    | "settings.background.preset.plum"
    | "settings.background.preset.maple"
    | "settings.background.preset.bamboo"
    | "settings.background.preset.pavilion";
  image: string;
}

/** Curated Wikimedia Commons traditional landscape / architecture photos. */
export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: "mountains",
    labelKey: "settings.background.preset.mountains",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/d/d5/Baiyun_mountain%2Cfuan.jpg",
  },
  {
    id: "courtyard",
    labelKey: "settings.background.preset.courtyard",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Lingering_Garden.jpg/960px-Lingering_Garden.jpg",
  },
  {
    id: "plum",
    labelKey: "settings.background.preset.plum",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Pink_Prunus_mume_flowers.jpg/960px-Pink_Prunus_mume_flowers.jpg",
  },
  {
    id: "maple",
    labelKey: "settings.background.preset.maple",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/d/d6/Acer_palmatum0.jpg",
  },
  {
    id: "bamboo",
    labelKey: "settings.background.preset.bamboo",
    image: "https://upload.wikimedia.org/wikipedia/commons/f/f3/Bamboo_forest.jpg",
  },
  {
    id: "pavilion",
    labelKey: "settings.background.preset.pavilion",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/a/a0/%E7%BE%8E%E6%99%AF%E5%A6%82%E7%94%BB_-_panoramio_%282%29.jpg",
  },
];

export function getBackgroundPreset(
  id: string | null | undefined,
): BackgroundPreset | undefined {
  if (!id) return undefined;
  return BACKGROUND_PRESETS.find((p) => p.id === id);
}
