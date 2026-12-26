export const BACKGROUND_PRESET_IDS = [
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
    | "settings.background.preset.luckygods"
    | "settings.background.preset.papercut"
    | "settings.background.preset.cranes"
    | "settings.background.preset.gongbi"
    | "settings.background.preset.nianhua"
    | "settings.background.preset.nianhuaMeiren"
    | "settings.background.preset.nianhuaLiannian"
    | "settings.background.preset.nianhuaOffspring"
    | "settings.background.preset.krPainting"
    | "settings.background.preset.vnPainting"
    | "settings.background.preset.vnPhuquy"
    | "settings.background.preset.vnVinhhoa";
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
    id: "luckygods",
    labelKey: "settings.background.preset.luckygods",
    style: "illustration",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Yoshitoshi_The_Seven_Lucky_Gods.jpg/960px-Yoshitoshi_The_Seven_Lucky_Gods.jpg",
  },
  {
    id: "papercut",
    labelKey: "settings.background.preset.papercut",
    style: "illustration",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/DogYearPaperCutting.jpg/960px-DogYearPaperCutting.jpg",
  },
  {
    id: "cranes",
    labelKey: "settings.background.preset.cranes",
    style: "illustration",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/Bian_Jingzhao-Snow_Plum_and_Twin_Cranes.jpg/960px-Bian_Jingzhao-Snow_Plum_and_Twin_Cranes.jpg",
  },
  {
    id: "gongbi",
    labelKey: "settings.background.preset.gongbi",
    style: "illustration",
    image: "/backgrounds/cn-gongbi.jpg",
  },
  {
    id: "nianhua",
    labelKey: "settings.background.preset.nianhua",
    style: "illustration",
    image: "/backgrounds/cn-nianhua.jpg",
  },
  {
    id: "nianhuaMeiren",
    labelKey: "settings.background.preset.nianhuaMeiren",
    style: "illustration",
    image: "/backgrounds/cn-nianhua-meiren.jpg",
  },
  {
    id: "nianhuaLiannian",
    labelKey: "settings.background.preset.nianhuaLiannian",
    style: "illustration",
    image: "/backgrounds/cn-nianhua-liannian.jpg",
  },
  {
    id: "nianhuaOffspring",
    labelKey: "settings.background.preset.nianhuaOffspring",
    style: "illustration",
    image: "/backgrounds/cn-nianhua-offspring.jpg",
  },
  {
    id: "krPainting",
    labelKey: "settings.background.preset.krPainting",
    style: "illustration",
    image: "/backgrounds/kr-painting.jpg",
  },
  {
    id: "vnPainting",
    labelKey: "settings.background.preset.vnPainting",
    style: "illustration",
    image: "/backgrounds/vn-painting.jpg",
  },
  {
    id: "vnPhuquy",
    labelKey: "settings.background.preset.vnPhuquy",
    style: "illustration",
    image: "/backgrounds/vn-phuquy.jpg",
  },
  {
    id: "vnVinhhoa",
    labelKey: "settings.background.preset.vnVinhhoa",
    style: "illustration",
    image: "/backgrounds/vn-vinhhoa.jpg",
  },
  {
    id: "wave",
    labelKey: "settings.background.preset.wave",
    style: "illustration",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/The_Great_Wave_off_Kanagawa.jpg/960px-The_Great_Wave_off_Kanagawa.jpg",
  },
];

export function getBackgroundPreset(
  id: string | null | undefined,
): BackgroundPreset | undefined {
  if (!id) return undefined;
  return BACKGROUND_PRESETS.find((p) => p.id === id);
}
