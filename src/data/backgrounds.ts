export const BACKGROUND_PRESET_IDS = [
  "mountains",
  "courtyard",
  "plum",
  "maple",
  "bamboo",
  "pavilion",
  "wave",
  "doorgods",
  "papercut",
  "nianhua",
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
    | "settings.background.preset.pavilion"
    | "settings.background.preset.wave"
    | "settings.background.preset.doorgods"
    | "settings.background.preset.papercut"
    | "settings.background.preset.nianhua";
  image: string;
  /** Real photo vs illustrated / folk-art style. */
  style: "photo" | "illustration";
}

/** Curated Wikimedia Commons traditional backgrounds (photos + illustrations). */
export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: "mountains",
    labelKey: "settings.background.preset.mountains",
    style: "photo",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/d/d5/Baiyun_mountain%2Cfuan.jpg",
  },
  {
    id: "courtyard",
    labelKey: "settings.background.preset.courtyard",
    style: "photo",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Lingering_Garden.jpg/960px-Lingering_Garden.jpg",
  },
  {
    id: "plum",
    labelKey: "settings.background.preset.plum",
    style: "photo",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Pink_Prunus_mume_flowers.jpg/960px-Pink_Prunus_mume_flowers.jpg",
  },
  {
    id: "maple",
    labelKey: "settings.background.preset.maple",
    style: "photo",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/d/d6/Acer_palmatum0.jpg",
  },
  {
    id: "bamboo",
    labelKey: "settings.background.preset.bamboo",
    style: "photo",
    image: "https://upload.wikimedia.org/wikipedia/commons/f/f3/Bamboo_forest.jpg",
  },
  {
    id: "pavilion",
    labelKey: "settings.background.preset.pavilion",
    style: "photo",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/a/a0/%E7%BE%8E%E6%99%AF%E5%A6%82%E7%94%BB_-_panoramio_%282%29.jpg",
  },
  {
    id: "wave",
    labelKey: "settings.background.preset.wave",
    style: "illustration",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/The_Great_Wave_off_Kanagawa.jpg/960px-The_Great_Wave_off_Kanagawa.jpg",
  },
  {
    id: "doorgods",
    labelKey: "settings.background.preset.doorgods",
    style: "illustration",
    image: "https://upload.wikimedia.org/wikipedia/commons/e/ec/Door_god.jpg",
  },
  {
    id: "papercut",
    labelKey: "settings.background.preset.papercut",
    style: "illustration",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/DogYearPaperCutting.jpg/960px-DogYearPaperCutting.jpg",
  },
  {
    id: "nianhua",
    labelKey: "settings.background.preset.nianhua",
    style: "illustration",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/3/32/Brooklyn_Museum_-_Charm.jpg",
  },
];

export function getBackgroundPreset(
  id: string | null | undefined,
): BackgroundPreset | undefined {
  if (!id) return undefined;
  return BACKGROUND_PRESETS.find((p) => p.id === id);
}
