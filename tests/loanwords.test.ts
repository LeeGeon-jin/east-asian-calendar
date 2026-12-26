import { describe, expect, it } from "vitest";
import ko from "@/i18n/messages/ko";
import vi from "@/i18n/messages/vi";
import {
  CHINESE_FESTIVALS,
  KOREAN_FESTIVALS,
  VIETNAMESE_FESTIVALS,
  JAPANESE_FESTIVALS,
  SOLAR_TERM_FESTIVALS,
} from "@/data/festivals";

/** Western/English loanwords forbidden in Korean UI (hangul transliterations). */
const KO_LOANWORDS = [
  "시스템",
  "테마",
  "백업",
  "캘린더",
  "다크",
  "라이트",
  "프리셋",
  "오버레이",
  "블러",
  "타임라인",
  "리스트",
  "데이터",
  "파일",
  "옵션",
  "모드",
  "아카이브",
  "리마인더",
  "메모",
  "스크린",
  "버튼",
  "메뉴",
  "필터",
  "카테고리",
  "카드",
  "탭",
  "컬러",
  "네트워크",
  "노트",
] as const;

/**
 * Latin-script Western loanwords forbidden in Vietnamese UI.
 * File-format tokens (JSON / PDF / Markdown / .ics / UTC) are allowed.
 */
const VI_LOANWORD_RE =
  /\b(file|backup|menu|theme|mode|system|list|timeline|data|photo|upload|reset|default|filter|preset|overlay|blur|archive|reminder|option|button|card|tab|category|Rokuyo)\b/i;

function collectHits(text: string, words: readonly string[]): string[] {
  return words.filter((w) => text.includes(w));
}

function festivalLocaleBlob(
  locale: "ko" | "vi",
): string {
  const packs = [
    ...CHINESE_FESTIVALS,
    ...KOREAN_FESTIVALS,
    ...VIETNAMESE_FESTIVALS,
    ...JAPANESE_FESTIVALS,
    ...SOLAR_TERM_FESTIVALS,
  ];
  return packs
    .map((f) => `${f.titles[locale]}\n${f.introductions[locale]}`)
    .join("\n");
}

describe("ko / vi traditional vocabulary (no Western loanwords)", () => {
  it("Korean i18n dictionary has no hangul loanwords", () => {
    const blob = Object.values(ko).join("\n");
    const hits = collectHits(blob, KO_LOANWORDS);
    expect(hits, `Forbidden Korean loanwords: ${hits.join(", ")}`).toEqual([]);
  });

  it("Vietnamese i18n dictionary has no Latin Western loanwords", () => {
    const blob = Object.values(vi).join("\n");
    const match = blob.match(VI_LOANWORD_RE);
    expect(match, `Forbidden Vietnamese loanword: ${match?.[0] ?? ""}`).toBeNull();
  });

  it("Korean festival titles/intros avoid UI hangul loanwords", () => {
    // Exclude 초파일 (Buddha's Birthday) which contains 파일 as a native compound.
    const blob = festivalLocaleBlob("ko").replaceAll("초파일", "◯◯◯");
    const hits = collectHits(blob, KO_LOANWORDS);
    expect(hits, `Forbidden Korean festival loanwords: ${hits.join(", ")}`).toEqual(
      [],
    );
  });

  it("Vietnamese festival titles/intros avoid Latin Western loanwords", () => {
    const blob = festivalLocaleBlob("vi");
    const match = blob.match(VI_LOANWORD_RE);
    expect(match, `Forbidden Vietnamese festival loanword: ${match?.[0] ?? ""}`).toBeNull();
  });

  it("obsolete Xiaonian settings keys are removed from ko/vi dictionaries", () => {
    expect(ko).not.toHaveProperty("settings.festivals.xiaonian23");
    expect(ko).not.toHaveProperty("settings.festivals.xiaonian24");
    expect(vi).not.toHaveProperty("settings.festivals.xiaonian23");
    expect(vi).not.toHaveProperty("settings.festivals.xiaonian24");
  });
});
