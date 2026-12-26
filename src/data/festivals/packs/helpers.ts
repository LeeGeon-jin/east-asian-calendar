import {
  FestivalEntrySchema,
  type FestivalEntry,
  type FestivalPackId,
} from "../schema";

export const PACK_COLORS: Record<FestivalPackId, string> = {
  ethnic: "#C45C26",
  regional: "#2F6FED",
  daoist: "#0F8A6B",
  buddhist: "#8B5CF6",
};

type LocaleBundle = FestivalEntry["titles"];

export function packFestival(input: {
  id: string;
  pack: FestivalPackId;
  traditionalMonth: number;
  traditionalDay: number;
  titles: LocaleBundle;
  hanzi: LocaleBundle;
  introductions: LocaleBundle;
  image?: string;
  imageCredit?: string;
  advance29IfMissing?: boolean;
  color?: string;
}): FestivalEntry {
  return FestivalEntrySchema.parse({
    id: input.id,
    pack: input.pack,
    system: "all",
    type: "festival",
    traditionalMonth: input.traditionalMonth,
    traditionalDay: input.traditionalDay,
    isLeapMonth: false,
    color: input.color ?? PACK_COLORS[input.pack],
    image: input.image ?? "",
    imageCredit: input.imageCredit ?? "",
    titles: input.titles,
    hanzi: input.hanzi,
    introductions: input.introductions,
    flags: input.advance29IfMissing
      ? { advance29IfMissing: true }
      : {},
  });
}
