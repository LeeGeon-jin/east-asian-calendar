import { z } from "zod";

export const LocaleStringSchema = z.object({
  "zh-CN": z.string(),
  "zh-TW": z.string(),
  en: z.string(),
  ja: z.string(),
  ko: z.string(),
  vi: z.string(),
});

export const FestivalPackSchema = z.enum([
  "ethnic",
  "regional",
  "daoist",
  "buddhist",
]);

export type FestivalPackId = z.infer<typeof FestivalPackSchema>;

export const FestivalEntrySchema = z.object({
  id: z.string(),
  system: z.enum(["cn", "kr", "vi", "jp", "all"]),
  type: z.enum(["festival", "solarTerm"]),
  traditionalMonth: z.number().int().min(0).max(12),
  traditionalDay: z.number().int().min(0).max(30),
  isLeapMonth: z.boolean().default(false),
  solarTermIndex: z.number().int().min(0).max(23).optional(),
  /** Optional expansion pack; base festivals omit this. */
  pack: FestivalPackSchema.optional(),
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
      /**
       * When the traditional month has only 29 days, treat day 30 as day 29
       * (e.g. Ksitigarbha birthday on month 7 day 30).
       */
      advance29IfMissing: z.boolean().optional(),
    })
    .default({}),
});

export type FestivalEntry = z.infer<typeof FestivalEntrySchema>;
