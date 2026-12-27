import type { MessageKey } from "@/i18n";
import type { FestivalEntry } from "./schema";

export type FestivalPack = NonNullable<FestivalEntry["pack"]>;

export const FESTIVAL_PACKS = {
  buddhist: { labelKey: "settings.packs.buddhist", color: "#C99716" },
  chaoshan: { labelKey: "settings.packs.chaoshan", color: "#159A9C" },
  minnanTaiwan: { labelKey: "settings.packs.minnanTaiwan", color: "#8E6BBE" },
} as const satisfies Record<FestivalPack, { labelKey: MessageKey; color: string }>;
