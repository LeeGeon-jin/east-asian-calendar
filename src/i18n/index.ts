import type { MessageKey } from "./messages/en";
import en from "./messages/en";
import zhCN from "./messages/zh-CN";
import zhTW from "./messages/zh-TW";
import ja from "./messages/ja";
import ko from "./messages/ko";
import vi from "./messages/vi";
import { APP_NAMES, LOCALES, detectSystemLocale, type Locale } from "./locales";

export type { Locale, MessageKey };
export { APP_NAMES, LOCALES, detectSystemLocale };

const TABLES: Record<Locale, Record<MessageKey, string>> = {
  en,
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  ja,
  ko,
  vi,
};

export function t(
  locale: Locale,
  key: MessageKey,
  vars?: Record<string, string | number>,
): string {
  let s = TABLES[locale]?.[key] ?? TABLES.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.replace(`{${k}}`, String(v));
    }
  }
  return s;
}

export function appNameFor(locale: Locale): string {
  return APP_NAMES[locale];
}

export function messageKeys(): MessageKey[] {
  return Object.keys(en) as MessageKey[];
}
