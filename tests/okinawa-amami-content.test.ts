import { describe, expect, it } from "vitest";
import entries from "@/data/festivals/okinawa-amami.json";

const LOCALES = ["zh-CN", "zh-TW", "en", "ja", "ko", "vi"] as const;

describe("Okinawa·Amami festival copy", () => {
  it("has 23 entries with unique oa- ids", () => {
    const ids = entries.map((entry) => entry.id);
    expect(ids).toHaveLength(23);
    expect(new Set(ids).size).toBe(23);
    for (const id of ids) expect(id).toMatch(/^oa-/);
  });

  it("has non-empty titles, hanzi and introductions in all six locales", () => {
    const missing: string[] = [];
    for (const entry of entries) {
      for (const field of ["titles", "hanzi", "introductions"] as const) {
        for (const locale of LOCALES) {
          if (!entry[field][locale]?.trim()) {
            missing.push(`${entry.id}.${field}.${locale}`);
          }
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("annotates ko / vi names with traditional Han forms (Hanja / Chữ Hán)", () => {
    for (const entry of entries) {
      for (const locale of ["ko", "vi"] as const) {
        const annotation = entry.hanzi[locale];
        expect(annotation, `${entry.id}.${locale}`).toMatch(/\p{Script=Han}/u);
        // Annotation is the parallel Han form, not a repeat of the vernacular title.
        expect(annotation, `${entry.id}.${locale}`).not.toMatch(
          /[\p{Script=Hangul}\p{Script=Latin}]/u,
        );
        expect(annotation, `${entry.id}.${locale}`).not.toBe(entry.titles[locale]);
      }
    }
  });

  it("never says Lunar in English", () => {
    for (const entry of entries) {
      expect(entry.titles.en, entry.id).not.toMatch(/lunar/i);
      expect(entry.introductions.en, entry.id).not.toMatch(/lunar/i);
    }
  });

  it("keeps Japanese titles and intros free of katakana and Latin", () => {
    for (const entry of entries) {
      expect(entry.titles.ja, entry.id).not.toMatch(/[ァ-ヺーA-Za-z]/);
      expect(entry.introductions.ja, entry.id).not.toMatch(/[ァ-ヺーA-Za-z]/);
    }
  });
});
