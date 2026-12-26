import { z } from "zod";

export const LocaleStringSchema = z.object({
  "zh-CN": z.string(),
  "zh-TW": z.string(),
  en: z.string(),
  ja: z.string(),
  ko: z.string(),
  vi: z.string(),
});

export const FestivalEntrySchema = z.object({
  id: z.string(),
  system: z.enum(["cn", "kr", "vi", "jp", "all"]),
  type: z.enum(["festival", "solarTerm", "seasonalMarker"]),
  traditionalMonth: z.number().int().min(0).max(12),
  traditionalDay: z.number().int().min(0).max(30),
  isLeapMonth: z.boolean().default(false),
  solarTermIndex: z.number().int().min(0).max(23).optional(),
  color: z.string(),
  image: z.string(),
  imageCredit: z.string().optional(),
  titles: LocaleStringSchema,
  hanzi: LocaleStringSchema,
  introductions: LocaleStringSchema,
  flags: z
    .object({
      lastDayOfMonth12: z.boolean().optional(),
      /**
       * Korean Hansik rule: Gregorian date = previous Winter Solstice
       * (solar-term index 18) in this calendar's timezone + N days.
       */
      daysAfterPrevWinterSolstice: z.number().int().positive().optional(),
    })
    .default({}),
});

export type FestivalEntry = z.infer<typeof FestivalEntrySchema>;
