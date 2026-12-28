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

/**
 * Curated traditional backgrounds (photos + illustrations).
 * All preset images are served locally from `/backgrounds/` (sourced from
 * Wikimedia Commons where noted historically; low-res originals were
 * Real-ESRGAN upscaled before save).
 */
export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: "mountains",
    labelKey: "settings.background.preset.mountains",
    style: "photo",
    image: "/backgrounds/mountains.jpg",
  },
  {
    id: "courtyard",
    labelKey: "settings.background.preset.courtyard",
    style: "photo",
    image: "/backgrounds/courtyard.jpg",
  },
  {
    id: "plum",
    labelKey: "settings.background.preset.plum",
    style: "photo",
    image: "/backgrounds/plum.jpg",
  },
  {
    id: "maple",
    labelKey: "settings.background.preset.maple",
    style: "photo",
    image: "/backgrounds/maple.jpg",
  },
  {
    id: "bamboo",
    labelKey: "settings.background.preset.bamboo",
    style: "photo",
    image: "/backgrounds/bamboo.jpg",
  },
  {
    id: "pavilion",
    labelKey: "settings.background.preset.pavilion",
    style: "photo",
    image: "/backgrounds/pavilion.jpg",
  },
  {
    id: "luckygods",
    labelKey: "settings.background.preset.luckygods",
    style: "illustration",
    image: "/backgrounds/luckygods.jpg",
  },
  {
    id: "papercut",
    labelKey: "settings.background.preset.papercut",
    style: "illustration",
    image: "/backgrounds/papercut.jpg",
  },
  {
    id: "cranes",
    labelKey: "settings.background.preset.cranes",
    style: "illustration",
    image: "/backgrounds/cranes.jpg",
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
    image: "/backgrounds/wave.jpg",
  },
];

export function getBackgroundPreset(
  id: string | null | undefined,
): BackgroundPreset | undefined {
  if (!id) return undefined;
  return BACKGROUND_PRESETS.find((p) => p.id === id);
}
