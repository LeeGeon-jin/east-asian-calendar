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
