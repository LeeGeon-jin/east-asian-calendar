/** Supported East Asian calendar systems */
export type CalendarSystem = "cn" | "kr" | "vi" | "jp";

export type AppLocale = "zh-CN" | "zh-TW" | "en" | "ja" | "ko" | "vi";

export interface GregorianDate {
  year: number;
  month: number;
  day: number;
}

export interface TraditionalDate {
  year: number;
  month: number;
  day: number;
  isLeapMonth: boolean;
}

export interface TraditionalDateInfo extends TraditionalDate {
  /** Gregorian date string YYYY-MM-DD */
  solarDate: string;
  yearStemBranch: string;
  monthStemBranch: string;
  dayStemBranch: string;
  zodiac: string;
  solarTerm: string | null;
  country: string;
  timeZone: number;
}

export interface SolarTermMoment {
  index: number;
  name: string;
  nameVi: string;
  kind: "jie" | "qi";
  /** Local date YYYY-MM-DD */
  date: string;
  /** Local time HH:MM in `timeZone`; null when only the date is known */
  time: string | null;
  /** Offset in hours of `date` / `time`; fractional for local mean time */
  timeZone: number;
  longitude: number;
}

export type MissingDay30Rule = "advance29" | "defer1" | "skip";
export type LeapMonthRegularRule = "regularOnly" | "leapOnly" | "both";
export type LeapMonthEventRule = "preferLeap" | "leapOnly" | "bothInLeapYear";
