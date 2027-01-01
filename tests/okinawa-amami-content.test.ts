import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import entries from "@/data/festivals/okinawa-amami.json";

const LOCALES = ["zh-CN", "zh-TW", "en", "ja", "ko", "vi"] as const;
const KANA = /[\u3040-\u30ff]/;

describe("Okinawa·Amami festival copy", () => {
  it("has 23 entries with unique oa- ids", () => {
    const ids = entries.map((entry) => entry.id);
    expect(ids).toHaveLength(23);
    expect(new Set(ids).size).toBe(23);
    for (const id of ids) expect(id).toMatch(/^oa-/);
  });

  it("has non-empty titles and introductions in all six locales", () => {
    const missing: string[] = [];
    for (const entry of entries) {
      for (const field of ["titles", "introductions"] as const) {
        for (const locale of LOCALES) {
          if (!entry[field][locale]?.trim()) {
            missing.push(`${entry.id}.${field}.${locale}`);
          }
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("annotates ko / vi names with pure traditional Han (except dunga)", () => {
    for (const entry of entries) {
      for (const locale of ["ko", "vi"] as const) {
        const annotation = entry.hanzi[locale];
        if (entry.id === "oa-dunga") {
          expect(annotation, `${entry.id}.${locale}`).toBe("");
          continue;
        }
        expect(annotation, `${entry.id}.${locale}`).toMatch(/\p{Script=Han}/u);
        expect(annotation, `${entry.id}.${locale}`).not.toMatch(KANA);
        expect(annotation, `${entry.id}.${locale}`).not.toMatch(
          /[\p{Script=Hangul}\p{Script=Latin}]/u,
        );
        expect(annotation, `${entry.id}.${locale}`).not.toBe(
          entry.titles[locale],
        );
      }
    }
  });

  it("does not use 嫩芽 for dunga and leaves hanzi empty", () => {
    const dunga = entries.find((e) => e.id === "oa-dunga");
    expect(dunga).toBeTruthy();
    expect(dunga!.titles.ko).toBe("둥가");
    expect(dunga!.titles.vi).toBe("Dunga");
    for (const locale of LOCALES) {
      expect(dunga!.hanzi[locale]).toBe("");
      expect(dunga!.titles[locale]).not.toMatch(/嫩芽/);
      expect(dunga!.introductions[locale]).not.toMatch(/嫩芽/);
    }
  });

  it("never says Lunar in English", () => {
    for (const entry of entries) {
      expect(entry.titles.en, entry.id).not.toMatch(/lunar/i);
      expect(entry.introductions.en, entry.id).not.toMatch(/lunar/i);
    }
  });

  it("uses local katakana titles in Japanese with kanji kept in hanzi.ja", () => {
    const expected: Record<string, { title: string; hanzi: string }> = {
      "oa-muchi": { title: "ムーチー", hanzi: "鬼餅" },
      "oa-arasetsu": { title: "アラセツ", hanzi: "新節" },
      "oa-shibasashi": { title: "シバサシ", hanzi: "柴差し" },
      "oa-kajimaya": { title: "カジマヤー", hanzi: "風車" },
      "oa-shiimii": { title: "シーミー", hanzi: "清明祭" },
      "oa-yukkanuhi": { title: "ユッカヌヒー", hanzi: "四日の日" },
      "oa-unke": { title: "ウンケー", hanzi: "旧盆・御迎え" },
      "oa-nakanuhi": { title: "ナカヌヒー", hanzi: "旧盆・中の日" },
      "oa-ukui": { title: "ウークイ", hanzi: "旧盆・御送り" },
      "oa-tushibi": { title: "トゥシビー", hanzi: "生年祝い" },
      "oa-ugwanbutuchi": { title: "ウグヮンブトゥチ", hanzi: "御願解き" },
      "oa-hinukan-unke": { title: "ヒヌカンウンケー", hanzi: "火の神迎え" },
      "oa-suukou": { title: "スーコー", hanzi: "年忌焼香" },
      "oa-tushinuyuru": { title: "トゥシヌユール", hanzi: "年の夜" },
    };
    for (const [id, { title, hanzi }] of Object.entries(expected)) {
      const entry = entries.find((e) => e.id === id);
      expect(entry, id).toBeTruthy();
      expect(entry!.titles.ja).toBe(title);
      expect(entry!.hanzi.ja).toBe(hanzi);
      expect(
        entry!.introductions.ja.startsWith(title) ||
          entry!.introductions.ja.includes(title),
      ).toBe(true);
      // Hiragana glosses that only restated the old title must not remain.
      expect(entry!.introductions.ja).not.toMatch(
        /鬼餅（むうちい）|新節（あらせつ）|柴差し（しばさし）|清明祭（しいみい）|生年祝い（とぅしびい）|御願解き（うぐゎんぶとぅち）|火の神迎え（ひぬかんうんけえ）|焼香（すうこう）/,
      );
      expect(entry!.introductions.ja).not.toMatch(
        /「かじまやあ」|「ゆっかぬひい」|「うんけえ」|「なかぬひい」|「ううくい」|「とぅしぬゆうる」/,
      );
    }
    // 旧盆 three-day set: local names stand alone (no 旧盆・ prefix).
    for (const id of ["oa-unke", "oa-nakanuhi", "oa-ukui"] as const) {
      expect(expected[id].title).not.toMatch(/旧盆/);
    }
    const dunga = entries.find((e) => e.id === "oa-dunga")!;
    expect(dunga.introductions.ja).toContain("シバサシ");
    expect(dunga.introductions.ja).not.toContain("柴差し");
    const hinukanUnke = entries.find((e) => e.id === "oa-hinukan-unke")!;
    expect(hinukanUnke.introductions.ja).toContain("ウグヮンブトゥチ");
    expect(hinukanUnke.introductions.ja).not.toContain("御願解き");
  });

  it("avoids 琉球 / Lưu Cầu / 류구 in titles, hanzi, and pack-facing names", () => {
    for (const entry of entries) {
      for (const field of ["titles", "hanzi"] as const) {
        for (const locale of LOCALES) {
          const v = entry[field][locale];
          expect(v, `${entry.id}.${field}.${locale}`).not.toMatch(
            /琉球|Lưu Cầu|류구/,
          );
        }
      }
    }
  });

  it("gives every entry its own image file with no shared binary content", () => {
    const hashes = new Map<string, string>();
    const missing: string[] = [];
    for (const entry of entries) {
      expect(entry.image, entry.id).toMatch(/^\/festivals\/oa-.+\.webp$/);
      expect(entry.imageCredit?.trim(), entry.id).toBeTruthy();
      const abs = join(process.cwd(), "public", entry.image);
      let bytes: Buffer;
      try {
        bytes = readFileSync(abs);
      } catch {
        missing.push(entry.id);
        continue;
      }
      const digest = createHash("sha256").update(bytes).digest("hex");
      const prior = hashes.get(digest);
      expect(prior, `${entry.id} shares image bytes with ${prior}`).toBeUndefined();
      hashes.set(digest, entry.id);
    }
    expect(missing).toEqual([]);
  });

  it("credits every photo with author, license string, and source URL (no placeholders)", () => {
    const license =
      /(?:CC BY(?:-SA)? \d(?:\.\d)?|CC0|Public domain|GFDL|KOGL)/i;
    const placeholder =
      /placeholder|TODO|TBD|unknown author|author name|lorem ipsum|FIXME/i;
    for (const entry of entries) {
      const credit = entry.imageCredit?.trim() ?? "";
      expect(credit, entry.id).toBeTruthy();
      expect(credit, entry.id).toMatch(license);
      expect(credit, entry.id).not.toMatch(placeholder);
      const parts = credit.split(" · ").map((p) => p.trim());
      expect(parts.length, entry.id).toBeGreaterThanOrEqual(3);
      expect(parts[0], entry.id).toBeTruthy();
      expect(parts[parts.length - 1], entry.id).toMatch(
        /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/,
      );
    }
  });
});
