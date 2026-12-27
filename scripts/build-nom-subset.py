#!/usr/bin/env python3
"""Rebuild public/fonts/nom-subset.woff2 from NomNaTong-Regular (MIT, v5.20).

Keeps every codepoint already present in the current subset, then unions in
codepoints required by DAY_NOM_VI / MONTH_NOM_VI / WEEKDAY_NOM_VI /
UI_LABEL_SIDE.vi (passed via --unicodes-file or discovered from the TS source
+ existing cmap).

Usage:
  python3 scripts/build-nom-subset.py \\
    --source /path/to/NomNaTong-Regular.ttf \\
    --unicodes-file /tmp/nom-unicodes.txt
"""

from __future__ import annotations

import argparse
import json
import pathlib
import re
import sys

from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont


ROOT = pathlib.Path(__file__).resolve().parents[1]
DEFAULT_OUT = ROOT / "public" / "fonts" / "nom-subset.woff2"
DEFAULT_EXISTING = DEFAULT_OUT
HANZI_DISPLAY = ROOT / "src" / "lib" / "calendar-engine" / "hanzi-display.ts"
# NomNaTong lacks a few BMP UI glyphs (e.g. 吤 U+5424); scale-copy from here.
DEFAULT_FALLBACK = pathlib.Path(
    "/usr/share/fonts/truetype/droid/DroidSansFallbackFull.ttf"
)


def cmap_codepoints(font_path: pathlib.Path) -> set[int]:
    font = TTFont(str(font_path))
    out: set[int] = set()
    for table in font["cmap"].tables:
        out.update(table.cmap)
    font.close()
    return out


def parse_unicodes_file(path: pathlib.Path) -> set[int]:
    cps: set[int] = set()
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if line.lower().startswith("u+"):
            line = line[2:]
        cps.add(int(line, 16))
    return cps


def scrape_array_const(text: str, name: str) -> set[int]:
    m = re.search(rf"export const {name} = \[([\s\S]*?)\] as const;", text)
    if not m:
        return set()
    cps: set[int] = set()
    for lit in re.findall(r'"([^"\\]*)"', m.group(1)):
        for ch in lit:
            cps.add(ord(ch))
    return cps


def scrape_ui_label_vi(text: str) -> set[int]:
    m = re.search(r"\bvi:\s*\{([\s\S]*?)\n  \},?\n  (?:en|ko):", text)
    if not m:
        return set()
    cps: set[int] = set()
    for lit in re.findall(r'"([^"\\]*)"', m.group(1)):
        # Skip i18n keys (ascii / dots).
        if all(ord(c) < 128 for c in lit):
            continue
        for ch in lit:
            o = ord(ch)
            if o > 0x7F:
                cps.add(o)
    return cps


def scrape_required_from_ts(path: pathlib.Path) -> tuple[set[int], set[int]]:
    """Return (must_have DAY/MONTH/WEEKDAY, optional UI_LABEL_SIDE.vi) codepoints."""
    text = path.read_text(encoding="utf-8")
    required: set[int] = set()
    for name in ("DAY_NOM_VI", "MONTH_NOM_VI", "WEEKDAY_NOM_VI"):
        required |= scrape_array_const(text, name)
    # Year stem-branch characters and the leap-month suffix in Vietnamese headings.
    required |= {ord(ch) for ch in "甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥潤"}
    optional = scrape_ui_label_vi(text)
    return required, optional


def build(source: pathlib.Path, unicodes: set[int], out: pathlib.Path) -> None:
    if not unicodes:
        raise SystemExit("no unicodes to subset")
    # Always keep .notdef / space
    unicodes |= {0x20}

    options = Options()
    options.layout_closure = False
    options.glyph_names = False
    options.name_IDs = ["*"]
    options.name_legacy = True
    options.name_languages = ["*"]
    options.notdef_outline = True
    options.recalc_bounds = True
    options.recalc_timestamp = False
    options.canonical_order = True
    options.flavor = "woff2"

    font = TTFont(str(source))
    subsetter = Subsetter(options=options)
    subsetter.populate(unicodes=unicodes)
    subsetter.subset(font)

    out.parent.mkdir(parents=True, exist_ok=True)
    font.save(str(out))
    font.close()
    print(f"Wrote {out} ({out.stat().st_size} bytes, {len(unicodes)} unicodes requested)")


def merge_scaled_glyphs(
    target: pathlib.Path,
    fallback: pathlib.Path,
    codepoints: set[int],
) -> None:
    """Copy missing codepoints from fallback, scaling outlines to target UPM."""
    if not codepoints:
        return
    if not fallback.exists():
        raise SystemExit(f"fallback font missing for {sorted(codepoints)}: {fallback}")

    src = TTFont(str(fallback))
    src_cmap: dict[int, str] = {}
    for table in src["cmap"].tables:
        src_cmap.update(table.cmap)
    src_upm = src["head"].unitsPerEm
    glyph_set = src.getGlyphSet()

    dst = TTFont(str(target))
    dst_cmap: dict[int, str] = {}
    for table in dst["cmap"].tables:
        dst_cmap.update(table.cmap)
    scale = dst["head"].unitsPerEm / src_upm
    order = dst.getGlyphOrder()
    added = 0

    for cp in sorted(codepoints):
        if cp in dst_cmap:
            continue
        if cp not in src_cmap:
            src.close()
            dst.close()
            raise SystemExit(f"fallback missing U+{cp:04X} {chr(cp)}")
        src_name = src_cmap[cp]
        pen = DecomposingRecordingPen(glyph_set)
        glyph_set[src_name].draw(pen)
        out_pen = TTGlyphPen(None)
        for op, args in pen.value:
            if op == "moveTo":
                out_pen.moveTo((args[0][0] * scale, args[0][1] * scale))
            elif op == "lineTo":
                out_pen.lineTo((args[0][0] * scale, args[0][1] * scale))
            elif op == "qCurveTo":
                scaled = [
                    None if a is None else (a[0] * scale, a[1] * scale) for a in args
                ]
                out_pen.qCurveTo(*scaled)
            elif op == "curveTo":
                out_pen.curveTo(*[(a[0] * scale, a[1] * scale) for a in args])
            elif op == "closePath":
                out_pen.closePath()
            elif op == "endPath":
                out_pen.endPath()
            else:
                src.close()
                dst.close()
                raise SystemExit(f"unhandled pen op {op} for U+{cp:04X}")

        glyph_name = f"uni{cp:04X}"
        dst["glyf"][glyph_name] = out_pen.glyph()
        src_width, src_lsb = src["hmtx"][src_name]
        dst["hmtx"][glyph_name] = (
            int(round(src_width * scale)),
            int(round(src_lsb * scale)),
        )
        if glyph_name not in order:
            order.append(glyph_name)
        for table in dst["cmap"].tables:
            if not table.isUnicode():
                continue
            # Format 4 (BMP-only) cannot hold non-BMP Ext-B+ codepoints.
            fmt = getattr(table, "format", None)
            if cp > 0xFFFF and fmt == 4:
                continue
            table.cmap[cp] = glyph_name
        added += 1

    dst.setGlyphOrder(order)
    dst["maxp"].numGlyphs = len(order)
    dst.flavor = "woff2"
    dst.save(str(target))
    dst.close()
    src.close()
    print(f"Merged {added} scaled glyph(s) from {fallback.name}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument(
        "--source",
        type=pathlib.Path,
        required=True,
        help="Path to NomNaTong-Regular.ttf or .otf",
    )
    ap.add_argument(
        "--out",
        type=pathlib.Path,
        default=DEFAULT_OUT,
    )
    ap.add_argument(
        "--existing",
        type=pathlib.Path,
        default=DEFAULT_EXISTING,
        help="Existing subset whose cmap is preserved (default: current out)",
    )
    ap.add_argument(
        "--unicodes-file",
        type=pathlib.Path,
        help="Optional extra U+XXXX / hex lines to include",
    )
    ap.add_argument(
        "--no-preserve-existing",
        action="store_true",
        help="Do not union in the current subset cmap",
    )
    ap.add_argument(
        "--fallback",
        type=pathlib.Path,
        default=DEFAULT_FALLBACK,
        help="CJK font used to fill UI glyphs absent from NomNaTong (scaled)",
    )
    ap.add_argument(
        "--ext-fallback",
        type=pathlib.Path,
        default=pathlib.Path("/tmp/nomfont/BabelStoneHan.ttf"),
        help="Font used to fill Ext-B+ festival glyphs absent from NomNaTong",
    )
    args = ap.parse_args()

    unicodes: set[int] = set()
    if not args.no_preserve_existing and args.existing.exists():
        unicodes |= cmap_codepoints(args.existing)
        print(f"Preserved {len(unicodes)} codepoints from {args.existing}")
    if args.unicodes_file:
        extra = parse_unicodes_file(args.unicodes_file)
        unicodes |= extra
        print(f"Added {len(extra)} from {args.unicodes_file}")

    required, optional_ui = scrape_required_from_ts(HANZI_DISPLAY)
    festival_dir = ROOT / "src" / "data" / "festivals"
    pack_files = sorted(festival_dir.glob("*.json"))
    pack_festivals: list[dict] = []
    for path in pack_files:
        pack_festivals.extend(
            json.loads(path.read_text(encoding="utf-8")),
        )
    for festival in pack_festivals:
        texts = [
            festival["hanzi"]["vi"],
            festival["titles"]["vi"],
            festival["introductions"]["vi"],
        ]
        for text in texts:
            for ch in text:
                o = ord(ch)
                if (
                    0x2E80 <= o <= 0x2FDF
                    or 0x3000 <= o <= 0x303F
                    or 0x3400 <= o <= 0x9FFF
                    or 0xF900 <= o <= 0xFAFF
                    or 0x20000 <= o <= 0x323AF
                ):
                    required.add(o)
    print(
        f"Scraped {len(required)} required + {len(optional_ui)} UI "
        f"codepoints from {HANZI_DISPLAY.name} + {len(pack_files)} festival packs"
    )

    # Rare Ext-B/C+ characters (e.g. Hakka 𪹚, Mindong 𥻵) need cmap coverage.
    for festival in pack_festivals:
        texts = [festival.get("imageCredit", "")]
        for field in ("hanzi", "titles", "introductions"):
            texts.extend(festival[field].values())
        for text in texts:
            required.update(ord(ch) for ch in text if 0x20000 <= ord(ch) <= 0x323AF)

    source_cps = cmap_codepoints(args.source)
    missing_required = {cp for cp in required if cp not in source_cps}
    ext_need_fallback: set[int] = set()
    if missing_required:
        if not args.ext_fallback.exists():
            print("ERROR: NomNaTong source missing required glyphs:", file=sys.stderr)
            for cp in sorted(missing_required):
                print(f"  U+{cp:04X} {chr(cp)}", file=sys.stderr)
            raise SystemExit(1)
        ext_cps = cmap_codepoints(args.ext_fallback)
        still_missing = sorted(cp for cp in missing_required if cp not in ext_cps)
        if still_missing:
            print(
                "ERROR: required glyphs absent from NomNaTong and "
                f"{args.ext_fallback.name}:",
                file=sys.stderr,
            )
            for cp in still_missing:
                print(f"  U+{cp:04X} {chr(cp)}", file=sys.stderr)
            raise SystemExit(1)
        ext_need_fallback = set(missing_required)
        print(
            f"Ext-B+ glyphs absent from NomNaTong "
            f"(will merge from {args.ext_fallback.name}):"
        )
        for cp in sorted(ext_need_fallback):
            print(f"  U+{cp:04X} {chr(cp)}")
        required -= ext_need_fallback

    ui_in_source = {cp for cp in optional_ui if cp in source_cps}
    ui_need_fallback = optional_ui - ui_in_source
    if ui_need_fallback:
        print(
            "UI_LABEL_SIDE.vi glyphs absent from NomNaTong "
            f"(will merge from {args.fallback.name}):"
        )
        for cp in sorted(ui_need_fallback):
            print(f"  U+{cp:04X} {chr(cp)}")

    unicodes |= required | ui_in_source
    build(args.source, unicodes, args.out)
    merge_scaled_glyphs(args.out, args.fallback, ui_need_fallback)
    merge_scaled_glyphs(args.out, args.ext_fallback, ext_need_fallback)

    out_cps = cmap_codepoints(args.out)
    must_check = required | optional_ui | ext_need_fallback
    missing_out = sorted(cp for cp in must_check if cp not in out_cps)
    if missing_out:
        print("ERROR: subset missing required glyphs:", file=sys.stderr)
        for cp in missing_out:
            print(f"  U+{cp:04X} {chr(cp)}", file=sys.stderr)
        raise SystemExit(1)
    print(f"OK: all {len(must_check)} corpus codepoints present in subset")


if __name__ == "__main__":
    main()
