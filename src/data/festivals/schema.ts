import { z } from "zod";

export const LocaleStringSchema = z.object({
  "zh-CN": z.string(),
  "zh-TW": z.string(),
  en: z.string(),
  ja: z.string(),
  ko: z.string(),
  vi: z.string(),
});

/**
 * Optional expansion festival packs. Base regional calendars (cn/kr/vi/jp)
 * omit this field; expansion packs always carry their own pack identity.
 */
export const FestivalPackSchema = z.enum([
  "chaoshan",
  "minnan-taiwan",
  "hakka",
  "guangfu",
  "mindong",
  "wuyue",
  "buddhist",
  "daoist",
  "huazhongnan",
  "xinan",
  "beifang",
]);

export type FestivalPackId = z.infer<typeof FestivalPackSchema>;

export const FestivalEntrySchema = z.object({
  id: z.string(),
  system: z.enum(["cn", "kr", "vi", "jp", "all"]),
  type: z.enum(["festival", "solarTerm", "seasonalMarker"]),
  traditionalMonth: z.number().int().min(0).max(12),
  traditionalDay: z.number().int().min(0).max(30),
  isLeapMonth: z.boolean().default(false),
  solarTermIndex: z.number().int().min(0).max(23).optional(),
  /** Expansion pack identity; base festivals omit this. */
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
       * Day before 除夕 (腊月 last day − 1): 廿九 when month 12 has 30 days,
       * 廿八 when it has 29. Used for Tujia 过赶年.
       */
      dayBeforeLastDayOfMonth12: z.boolean().optional(),
      /**
       * Match the last day of a traditional month (29 or 30 depending on
       * year/system). Used for Chaoshan 关孤门 (month 7) and similar rites.
       */
      lastDayOfMonth: z.number().int().min(1).max(12).optional(),
      /**
       * Korean Hansik rule: Gregorian date = previous Winter Solstice
       * (solar-term index 18) in this calendar's timezone + N days.
       */
      daysAfterPrevWinterSolstice: z.number().int().positive().optional(),
      /**
       * Match any Gregorian day whose day stem-branch (traditional Hanzi)
       * equals this value, e.g. Daoist 守庚申 → "庚申".
       */
      dayStemBranch: z.string().min(2).optional(),
      /**
       * Seasonal stem-branch rules (Daoist 天赦日): match `stemBranch` only
       * within the solar-term half-open window [startTerm, endTerm).
       * Windows may wrap across the year boundary (e.g. 立冬 → next 立春).
       */
      seasonalStemBranches: z
        .array(
          z.object({
            startTerm: z.number().int().min(0).max(23),
            endTerm: z.number().int().min(0).max(23),
            stemBranch: z.string().min(2),
          }),
        )
        .optional(),
      /**
       * N-th day with heavenly stem `stem` on or after a solar term
       * (inclusive). Used for Autumn She Day 秋社: 立秋后第五个戊日.
       */
      nthHeavenlyStemOnOrAfterTerm: z
        .object({
          stem: z.string().min(1).max(1),
          n: z.number().int().positive(),
          solarTermIndex: z.number().int().min(0).max(23),
        })
        .optional(),
    })
    .default({}),
});

export type FestivalEntry = z.infer<typeof FestivalEntrySchema>;
