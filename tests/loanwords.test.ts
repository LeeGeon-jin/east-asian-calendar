import { describe, expect, it } from "vitest";
import ja from "@/i18n/messages/ja";
import ko from "@/i18n/messages/ko";
import vi from "@/i18n/messages/vi";
import {
  CHINESE_FESTIVALS,
  KOREAN_FESTIVALS,
  VIETNAMESE_FESTIVALS,
  JAPANESE_FESTIVALS,
  CHAOSHAN_FESTIVALS,
  MINNAN_TAIWAN_FESTIVALS,
  HAKKA_FESTIVALS,
  GUANGFU_FESTIVALS,
  MINDONG_FESTIVALS,
  WUYUE_FESTIVALS,
  BUDDHIST_FESTIVALS,
  DAOIST_FESTIVALS,
  ZHONGNAN_FESTIVALS,
  XINAN_FESTIVALS,
  BEIFANG_FESTIVALS,
  OKINAWA_AMAMI_FESTIVALS,
  SOLAR_TERM_FESTIVALS,
  SANFU_SHUJIU_MARKERS,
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
  "리듬",
  "업로드",
  "다운로드",
  "이미지",
  "앱",
  "페이지",
  "링크",
  "디자인",
  "이벤트",
  "체크",
  "클릭",
  "팝업",
  "아이콘",
  "텍스트",
  "콘텐츠",
  "서비스",
  "프로그램",
  "인터넷",
  "온라인",
  "오프라인",
  "디폴트",
  "리셋",
  "마크다운",
  "픽셀",
  "베트남",
] as const;

/**
 * Latin-script Western loanwords forbidden in Vietnamese UI.
 * File-format tokens (JSON / PDF / Markdown / .ics / UTC) are allowed.
 */
const VI_LOANWORD_RE =
  /\b(file|backup|menu|theme|mode|system|list|timeline|data|photo|upload|reset|default|filter|preset|overlay|blur|archive|reminder|option|button|card|tab|category|Rokuyo|Markdown|búp bê|app|web|website|internet|online|offline|download|link|icon|popup|check|click|calendar|theme|image|screen|sync|export|import|settings|event|note|notes|calendar|AI)\b/i;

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
    ...CHAOSHAN_FESTIVALS,
    ...MINNAN_TAIWAN_FESTIVALS,
    ...HAKKA_FESTIVALS,
    ...GUANGFU_FESTIVALS,
    ...MINDONG_FESTIVALS,
    ...WUYUE_FESTIVALS,
    ...BUDDHIST_FESTIVALS,
    ...DAOIST_FESTIVALS,
    ...ZHONGNAN_FESTIVALS,
    ...XINAN_FESTIVALS,
    ...BEIFANG_FESTIVALS,
    ...OKINAWA_AMAMI_FESTIVALS,
    ...SOLAR_TERM_FESTIVALS,
    ...SANFU_SHUJIU_MARKERS,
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

  it("Japanese and Okinawa·Amami Vietnamese copy uses only Vietnamese syllables", () => {
    // Customary local Latin spellings kept in Vietnamese UI (not invented Sino-Viet).
    const CUSTOMARY = new Set(["okinawa", "amami", "dunga"]);
    const violations: string[] = [];
    for (const f of [...JAPANESE_FESTIVALS, ...OKINAWA_AMAMI_FESTIVALS]) {
      for (const [field, value] of [
        ["title", f.titles.vi],
        ["introduction", f.introductions.vi],
      ] as const) {
        for (const word of value.match(/[\p{L}\p{M}]+/gu) ?? []) {
          const lower = word.toLowerCase();
          if (CUSTOMARY.has(lower)) continue;
          const base = lower.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
          const valid =
            /^[a-z]+$/.test(base) &&
            !/[fjwz]/.test(base) &&
            /^(?:ngh|ng|nh|ch|gh|gi|kh|ph|qu|th|tr|[bcdghklmnpqrstvx])?[aeiouy]+(?:ch|ng|nh|[cmnpt])?$/.test(
              base,
            );
          if (!valid) violations.push(`${f.id}.${field}: ${word}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it("obsolete Xiaonian settings keys are removed from ko/vi dictionaries", () => {
    expect(ko).not.toHaveProperty("settings.festivals.xiaonian23");
    expect(ko).not.toHaveProperty("settings.festivals.xiaonian24");
    expect(vi).not.toHaveProperty("settings.festivals.xiaonian23");
    expect(vi).not.toHaveProperty("settings.festivals.xiaonian24");
  });
});

const JA_LOANWORDS = [
  "システム", "テーマ", "ライト", "ダーク", "カレンダー", "タイムライン",
  "リスト", "キャンセル", "バックアップ", "リストア", "エクスポート",
  "インポート", "アップロード", "ダウンロード", "データ", "プリント",
  "イベント", "タイトル", "メモ", "デフォルト", "カスタム", "ブラー",
  "フィルター", "アーカイブ", "ファイル", "リマインダー", "ルール",
  "スキップ", "カラー", "エラー", "モード", "メニュー", "ボタン",
  "オプション", "プリセット", "オーバーレイ", "カテゴリー", "カテゴリ",
  "カード", "タブ", "スクリーン", "ネットワーク", "アプリ", "ページ",
  "リンク", "アイコン", "デザイン", "イメージ", "テキスト", "コンテンツ",
  "サービス", "プログラム", "インターネット", "オンライン", "オフライン",
  "リセット", "ピクセル", "ドラゴンボート", "ブランコ", "リズム", "ベトナム",
  "パレード", "フェスティバル", "スタート", "シーズン", "ファミリー",
  "メイン", "ポイント", "スーパー",
] as const;

/**
 * Okinawan / Amami native words written in katakana (Ryukyuan), not Western
 * gairaigo. Strip before treating remaining katakana as loanword hits.
 */
const RYUKYUAN_NATIVE_KATAKANA = [
  "ソーグヮチ",
  "ムーチー",
  "カジマヤー",
  "ヒヌカン",
  "ウンケー",
  "ドゥンガ",
  "シイミー",
  "ハマウリ",
  "ユッカヌヒー",
  "ナカヌヒー",
  "ウークイ",
  "ジューグヤ",
  "トゥンジー",
  "トゥシヌユール",
  "アラセツ",
  "シバサシ",
  "トーカチ",
  "スークー",
  "トゥシビー",
  "ウグヮンブトゥチ",
  "フチャギ",
  "ジューシー",
] as const;

function japaneseKatakana(text: string): string[] {
  return text.normalize("NFKC").match(/[ァ-ヺー]+/g) ?? [];
}

function stripRyukyuanNativeKatakana(text: string): string {
  let out = text.normalize("NFKC");
  // Longer forms first so partial overlaps do not leave fragments.
  const ordered = [...RYUKYUAN_NATIVE_KATAKANA].sort((a, b) => b.length - a.length);
  for (const word of ordered) {
    out = out.replaceAll(word, "");
  }
  return out;
}

function unexpectedLatin(text: string): string[] {
  const remaining = text
    .normalize("NFKC")
    .replace(/\{n\}/g, " ")
    .replace(/UTC[+-]\d{1,2}(?::\d{2})?/g, " ")
    .replace(/(?<![A-Za-z])(?:\.(?:ics|json|md|pdf)|JSON|ICS|PDF|Markdown)(?![A-Za-z])/g, " ");
  return remaining.match(/[A-Za-z]+/g) ?? [];
}

describe("ja / ko / vi strict traditional vocabulary", () => {
  it.each([
    ["dictionary", () => Object.entries(ja)],
    ["festivals", () =>
      [
        ...CHINESE_FESTIVALS,
        ...KOREAN_FESTIVALS,
        ...VIETNAMESE_FESTIVALS,
        ...JAPANESE_FESTIVALS,
        ...CHAOSHAN_FESTIVALS,
        ...MINNAN_TAIWAN_FESTIVALS,
        ...HAKKA_FESTIVALS,
        ...GUANGFU_FESTIVALS,
        ...MINDONG_FESTIVALS,
        ...WUYUE_FESTIVALS,
        ...BUDDHIST_FESTIVALS,
        ...DAOIST_FESTIVALS,
        ...ZHONGNAN_FESTIVALS,
        ...XINAN_FESTIVALS,
        ...BEIFANG_FESTIVALS,
        ...OKINAWA_AMAMI_FESTIVALS,
        ...SOLAR_TERM_FESTIVALS,
      ].flatMap((f) => [
        [`${f.id}.title`, f.titles.ja],
        [`${f.id}.introduction`, f.introductions.ja],
      ])],
  ] as const)("Japanese %s contains no Western loanwords", (_name, getEntries) => {
    // Established place-name katakana allowed in About author bio only.
    const PLACE_NAME_KATAKANA = ["アジア", "シドニー"] as const;
    const violations: string[] = [];
    for (const [key, value] of getEntries()) {
      let normalized = value.normalize("NFKC");
      if (key === "about.author.bio") {
        for (const place of PLACE_NAME_KATAKANA) {
          normalized = normalized.replaceAll(place, "");
        }
      }
      // Festival / pack copy may keep Ryukyuan native katakana.
      normalized = stripRyukyuanNativeKatakana(normalized);
      const hits = [
        ...collectHits(normalized, JA_LOANWORDS),
        ...japaneseKatakana(normalized),
        ...unexpectedLatin(normalized),
      ];
      if (hits.length) violations.push(`${key}: ${[...new Set(hits)].join(", ")} (${value})`);
    }
    expect(violations).toEqual([]);
  });

  it("Korean dictionary allows Latin only for formats, standards, and placeholders", () => {
    const violations = Object.entries(ko).flatMap(([key, value]) => {
      const hits = unexpectedLatin(value);
      return hits.length ? [`${key}: ${hits.join(", ")}`] : [];
    });
    expect(violations).toEqual([]);
  });

  it("Vietnamese dictionary allows only Vietnamese vocabulary and standard identifiers", () => {
    const violations: string[] = [];
    for (const [key, value] of Object.entries(vi)) {
      // CLDR-style Vietnamese weekday shorts: T2…T7, CN
      if (
        /^weekdayShort\.[0-6]$/.test(key) &&
        /^(?:T[2-7]|CN)$/.test(value)
      ) {
        continue;
      }
      let remaining = value
        .normalize("NFC")
        .replace(/\{n\}/g, " ")
        .replace(/UTC[+-]\d{1,2}/g, " ")
        .replace(/(?<![\p{L}\p{N}])(?:\.(?:ics|json|md|pdf)|JSON|ICS|PDF|Markdown)(?![\p{L}\p{N}])/gu, " ");
      // Usual Latin place name in About author bio only.
      if (key === "about.author.bio") {
        remaining = remaining.replace(/\bSydney\b/g, " ");
      }
      // Customary local names for the Okinawa·Amami pack (vi UI convention).
      remaining = remaining
        .replace(/\bOkinawa\b/g, " ")
        .replace(/\bAmami\b/g, " ");
      // Korean customary name kept in Hangul (no attested Vietnamese form;
      // same convention as keeping Okinawa / Amami as local names).
      remaining = remaining
        .replace(/손 없는 날/g, " ")
        .replace(/손/g, " ");
      for (const word of remaining.match(/[\p{L}\p{M}]+/gu) ?? []) {
        // Vietnamese syllables use only the Vietnamese alphabet and have
        // restricted initial and final consonants.
        const lower = word.toLowerCase();
        const base = lower.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
        const valid =
          /^[a-z]+$/.test(base) &&
          !/[fjwz]/.test(base) &&
          /^(?:ngh|ng|nh|ch|gh|gi|kh|ph|qu|th|tr|[bcdghklmnpqrstvx])?[aeiouy]+(?:ch|ng|nh|[cmnpt])?$/.test(base);
        if (!valid) violations.push(`${key}: ${word}`);
      }
    }
    expect(violations).toEqual([]);
  });

  it("detects full-width and half-width Japanese loanwords", () => {
    expect(japaneseKatakana("システムとテーマ")).toEqual(["システム", "テーマ"]);
    expect(japaneseKatakana("ｶﾚﾝﾀﾞｰ")).toEqual(["カレンダー"]);
    expect(japaneseKatakana("ベトナムの伝統")).toEqual(["ベトナム"]);
    expect(japaneseKatakana("越南の伝統")).toEqual([]);
    expect(japaneseKatakana("ベトナムのシステム")).toEqual(["ベトナム", "システム"]);
    expect(unexpectedLatin("PDF と .ics、UTC+9")).toEqual([]);
    expect(unexpectedLatin("Step 2")).toEqual(["Step"]);
  });
});
