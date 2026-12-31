import type { AppLocale, GregorianDate } from "./types";
import { toTraditional } from "./adapter";

/**
 * Traditional-month days that are 손 없는 날 under the common folk rule:
 * days whose traditional date ends in 9 or 0 → 9, 10, 19, 20, 29, 30.
 *
 * Sources:
 * - 한국민속대백과사전 “손 없는 날”
 *   https://folkency.nfm.go.kr/topic/detail/8421
 * - 표준국어대사전 “손3” (민속: ends in 9·10·19·20·29·30 have no 손)
 *   https://stdict.korean.go.kr/search/searchResult.do?searchKeyword=%EC%86%90
 *
 * Day 30 only exists in 30-day months; a 29-day month has no day 30.
 * Leap months use the same day numbers.
 */
export const SON_EOMNEUN_NAL_DAYS = [9, 10, 19, 20, 29, 30] as const;

/** Compact Hangul mark for crowded month / week cells (no spaces). */
export const SON_EOMNEUN_NAL_COMPACT = "손없는날";

/**
 * Locale labels for the annotation. Korean Hangul is the customary name;
 * zh uses the National Folk Museum Chinese encyclopedia title 无鬼之日 /
 * 無鬼之日; English uses the encyclopedia romanization “Son eomneun nal”.
 * ja / vi keep Hangul (no widely attested local name found).
 *
 * Hanja / Hán Nôm: not paired. 표준국어대사전 lists the folk-spirit sense
 * 손3 without a Hanja parenthetical (unlike 孫 / 巽 / 損), and 설날-style
 * native Korean festival titles use an empty ko hanzi side. No attested
 * Vietnamese Hán Nôm form was found.
 */
const SON_EOMNEUN_NAL_LABEL: Record<AppLocale, string> = {
  ko: "손 없는 날",
  "zh-CN": "无鬼之日",
  "zh-TW": "無鬼之日",
  en: "Son eomneun nal",
  ja: "손 없는 날",
  vi: "손 없는 날",
};

/** True when a traditional day-of-month is a 손 없는 날. */
export function isSonEomneunNalDay(traditionalDay: number): boolean {
  return (
    traditionalDay === 9 ||
    traditionalDay === 10 ||
    traditionalDay === 19 ||
    traditionalDay === 20 ||
    traditionalDay === 29 ||
    traditionalDay === 30
  );
}

/**
 * Whether a Gregorian date is 손 없는 날.
 *
 * Always converts with the Korean calendar system (UTC+9), even when the
 * active UI calendar system is cn / vi / jp — the custom is Korean and the
 * day count must follow the Korean traditional month.
 */
export function isSonEomneunNal(date: string | GregorianDate): boolean {
  const trad = toTraditional(date, "kr");
  return isSonEomneunNalDay(trad.day);
}

/** Localized label for settings / detail lines (primary only; no Hanzi pair). */
export function sonEomneunNalName(locale: AppLocale = "ko"): string {
  return SON_EOMNEUN_NAL_LABEL[locale] ?? SON_EOMNEUN_NAL_LABEL.ko;
}

/**
 * Localized label when the date is 손 없는 날; otherwise null.
 * Always converts with the Korean calendar (UTC+9), not the active UI system.
 */
export function formatSonEomneunNalForDate(
  date: string | GregorianDate,
  locale: AppLocale = "ko",
): string | null {
  if (!isSonEomneunNal(date)) return null;
  return sonEomneunNalName(locale);
}

/** Compact Hangul for month / week strip cells; null when not matching. */
export function formatSonEomneunNalCompact(
  date: string | GregorianDate,
): string | null {
  if (!isSonEomneunNal(date)) return null;
  return SON_EOMNEUN_NAL_COMPACT;
}
