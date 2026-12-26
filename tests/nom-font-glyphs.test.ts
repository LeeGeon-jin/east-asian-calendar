import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  DAY_NOM_VI,
  MONTH_NOM_VI,
  WEEKDAY_NOM_VI,
  vietnameseNomGlyphCorpus,
} from "@/lib/calendar-engine";

describe("nom-subset.woff2 glyph coverage", () => {
  it("covers every codepoint in DAY/MONTH/WEEKDAY Nôm and UI_LABEL_SIDE.vi", () => {
    const corpus = vietnameseNomGlyphCorpus();
    expect(corpus).toContain(DAY_NOM_VI[1]!);
    expect(corpus).toContain(DAY_NOM_VI[18]!);
    expect(corpus).toContain(DAY_NOM_VI[30]!);
    expect(corpus).toContain(MONTH_NOM_VI[1]!);
    expect(corpus).toContain(WEEKDAY_NOM_VI[0]!);

    const dir = mkdtempSync(path.join(tmpdir(), "nom-glyphs-"));
    const corpusFile = path.join(dir, "corpus.txt");
    writeFileSync(corpusFile, corpus, "utf8");

    const script = path.resolve(__dirname, "../scripts/check-nom-glyphs.py");
    const output = execFileSync(
      "python3",
      [script, "--corpus-file", corpusFile],
      { encoding: "utf8" },
    );
    expect(output).toMatch(/^OK:/);
  });
});
