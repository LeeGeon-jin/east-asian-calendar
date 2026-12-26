#!/usr/bin/env python3
"""Verify every codepoint in a corpus text is present in nom-subset.woff2.

Exit 0 on success; exit 1 and print missing U+XXXX + character on failure.

Usage:
  python3 scripts/check-nom-glyphs.py --corpus-file /tmp/corpus.txt
  echo '曚𠬠' | python3 scripts/check-nom-glyphs.py --corpus -
"""

from __future__ import annotations

import argparse
import pathlib
import sys

from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
DEFAULT_FONT = ROOT / "public" / "fonts" / "nom-subset.woff2"


def load_cmap(font_path: pathlib.Path) -> dict[int, str]:
    font = TTFont(str(font_path))
    cmap: dict[int, str] = {}
    for table in font["cmap"].tables:
        cmap.update(table.cmap)
    font.close()
    return cmap


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument(
        "--font",
        type=pathlib.Path,
        default=DEFAULT_FONT,
    )
    ap.add_argument(
        "--corpus-file",
        type=pathlib.Path,
        help="UTF-8 file of characters to check (or '-' for stdin)",
    )
    ap.add_argument(
        "--corpus",
        type=str,
        help="Inline corpus string",
    )
    args = ap.parse_args()

    if args.corpus is not None:
        corpus = args.corpus
    elif args.corpus_file is not None:
        if str(args.corpus_file) == "-":
            corpus = sys.stdin.read()
        else:
            corpus = args.corpus_file.read_text(encoding="utf-8")
    else:
        raise SystemExit("provide --corpus or --corpus-file")

    # Unique non-ASCII / CJK-relevant codepoints (skip ASCII space & punctuation used as separators).
    needed = sorted({ord(ch) for ch in corpus if ord(ch) > 0x7F})
    cmap = load_cmap(args.font)
    missing = [cp for cp in needed if cp not in cmap]
    if missing:
        print(f"MISSING {len(missing)} glyph(s) from {args.font}:", file=sys.stderr)
        for cp in missing:
            print(f"  U+{cp:04X} {chr(cp)}", file=sys.stderr)
        raise SystemExit(1)
    print(f"OK: {len(needed)} non-ASCII codepoints covered by {args.font.name}")


if __name__ == "__main__":
    main()
