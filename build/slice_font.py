#!/usr/bin/env python3
"""Slice a verified SIL OFL 1.1 Japanese font (.ttf/.otf/.ttc) into lazy-loaded
TrueType WOFF slices (fonts/<slug>-<weight>-XXX.woff + fonts/b64/*.js) and register
it in js/typefaces.js without loading full CJK fonts during startup.

Example (after downloading Nagino from https://github.com/amazusa/Nagino):
  python3 build/slice_font.py --input path/to/Nagino.otf --family "Nagino" --slug nagino --weight 400
"""
import argparse
import base64
import io
import json
import re
from pathlib import Path
from fontTools.ttLib import TTCollection, TTFont, newTable
from fontTools.subset import Subsetter, Options
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen


def parse_unicode_range(rstr: str) -> list[int]:
    cps = []
    if not rstr:
        return cps
    for part in rstr.split(","):
        part = part.strip()
        if not part.upper().startswith("U+"):
            continue
        body = part[2:]
        if "-" in body:
            a, b = body.split("-", 1)
            cps.extend(range(int(a, 16), int(b, 16) + 1))
        else:
            cps.append(int(body, 16))
    return cps


def format_unicode_range(cps: list[int]) -> str:
    arr = sorted(set(cps))
    if not arr:
        return ""
    ranges = []
    s = e = arr[0]
    for cp in arr[1:]:
        if cp == e + 1:
            e = cp
        else:
            ranges.append(f"U+{s:x}" if s == e else f"U+{s:x}-{e:x}")
            s = e = cp
    ranges.append(f"U+{s:x}" if s == e else f"U+{s:x}-{e:x}")
    return ",".join(ranges)


def load_source_font(path: Path, ttc_index: int) -> TTFont:
    if path.suffix.lower() in (".ttc", ".otc"):
        return TTCollection(str(path)).fonts[ttc_index]
    return TTFont(str(path))


def slice_font_to_woff(path: Path, ttc_index: int, unicodes: list[int], family: str, weight: int):
    font = load_source_font(path, ttc_index)
    avail = set(font.getBestCmap().keys())
    present = sorted(cp for cp in unicodes if cp in avail)
    if not present:
        return None, []

    opts = Options()
    opts.layout_features = ["kern", "vert", "vrt2", "palt"]
    opts.hinting = False
    opts.desubroutinize = True
    opts.name_IDs = ["*"]
    opts.name_legacy = True
    opts.notdef_outline = True
    subsetter = Subsetter(options=opts)
    subsetter.populate(unicodes=present)
    subsetter.subset(font)

    # Convert CFF outlines to TrueType glyf quadratic splines for offline opentype.js outlining
    if "CFF " in font:
        glyph_order = font.getGlyphOrder()
        glyph_set = font.getGlyphSet()
        glyf_table = newTable("glyf")
        glyf_table.glyphs = {}
        glyf_table.glyphOrder = glyph_order
        for gname in glyph_order:
            tt_pen = TTGlyphPen(glyph_set)
            cu2qu_pen = Cu2QuPen(tt_pen, max_err=1.0, reverse_direction=True)
            glyph_set[gname].draw(cu2qu_pen)
            glyf_table.glyphs[gname] = tt_pen.glyph()
        font.sfntVersion = "\x00\x01\x00\x00"
        font["glyf"] = glyf_table
        font["loca"] = newTable("loca")
        maxp = newTable("maxp")
        maxp.tableVersion = 0x00010000
        maxp.numGlyphs = len(glyph_order)
        maxp.maxZones = 1
        maxp.maxTwilightPoints = 0
        maxp.maxStorage = 0
        maxp.maxFunctionDefs = 0
        maxp.maxInstructionDefs = 0
        maxp.maxStackElements = 0
        maxp.maxSizeOfInstructions = 0
        maxp.maxComponentElements = 0
        maxp.maxComponentDepth = 0
        font["maxp"] = maxp
        font["post"].formatType = 2.0
        font["post"].extraNames = []
        font["post"].mapping = {}
        del font["CFF "]
        if "VORG" in font:
            del font["VORG"]

    if "OS/2" in font:
        font["OS/2"].usWeightClass = weight
    nm = font["name"]
    for rec in list(nm.names):
        if rec.nameID in (1, 16):
            nm.setName(family, rec.nameID, rec.platformID, rec.platEncID, rec.langID)
        elif rec.nameID == 4:
            nm.setName(family, rec.nameID, rec.platformID, rec.platEncID, rec.langID)

    font.flavor = "woff"
    buf = io.BytesIO()
    font.save(buf)
    return buf.getvalue(), present


def main():
    ap = argparse.ArgumentParser(description="Slice a Japanese OFL font into lazy Haku Press WOFF slices")
    ap.add_argument("--input", required=True, help="Path to source .ttf, .otf, or .ttc font file")
    ap.add_argument("--family", required=True, help="Registered CSS font-family name (e.g. Nagino)")
    ap.add_argument("--slug", required=True, help="Filename slug (e.g. nagino)")
    ap.add_argument("--weight", type=int, default=400, help="CSS font-weight (default: 400)")
    ap.add_argument("--ttc-index", type=int, default=0, help="Index inside .ttc collection (default: 0)")
    ap.add_argument("--chunk-size", type=int, default=180, help="Kanji per slice (default: 180)")
    args = ap.parse_args()

    root = Path(__file__).resolve().parents[1]
    tf_path = root / "js/typefaces.js"
    tf_txt = tf_path.read_text(encoding="utf-8")
    m = re.search(r"const localFontFaces=(\{.*\});", tf_txt, re.S)
    if not m:
        raise RuntimeError("Could not parse localFontFaces in js/typefaces.js")
    lff = json.loads(m.group(1))
    dela = lff["Dela Gothic One"]

    latin_cps = set(parse_unicode_range(dela[122][2])) | set(parse_unicode_range(dela[121][2]))
    kana_cps = set(parse_unicode_range(dela[117][2])) | set(range(0x3000, 0x30FF + 1)) | set(range(0xFF01, 0xFF65 + 1))
    seen = set(latin_cps) | set(kana_cps)
    kanji = []
    for idx in range(116, 57, -1):
        for cp in parse_unicode_range(dela[idx][2]):
            if cp not in seen and cp <= 0xFFFF:
                seen.add(cp)
                kanji.append(cp)

    buckets = [sorted(latin_cps), sorted(kana_cps)]
    for i in range(0, len(kanji), args.chunk_size):
        buckets.append(sorted(kanji[i : i + args.chunk_size]))

    src = Path(args.input)
    entries = []
    total_bytes = 0
    for s_idx, cps in enumerate(buckets):
        woff_data, covered = slice_font_to_woff(src, args.ttc_index, cps, args.family, args.weight)
        if not woff_data or not covered:
            continue
        rel_woff = f"fonts/{args.slug}-{args.weight}-{s_idx:03d}.woff"
        (root / rel_woff).write_bytes(woff_data)
        b64 = base64.b64encode(woff_data).decode("ascii")
        b64_js = f'window.__hakuFontB64=window.__hakuFontB64||{{}};window.__hakuFontB64["{rel_woff}"]="{b64}";\n'
        (root / "fonts/b64" / f"{args.slug}-{args.weight}-{s_idx:03d}.js").write_text(b64_js, encoding="utf-8")
        entries.append([args.weight, rel_woff, format_unicode_range(covered)])
        total_bytes += len(woff_data)

    lff[args.family] = entries
    lff_sorted = {k: lff[k] for k in sorted(lff.keys())}
    tf_path.write_text(
        "'use strict';\n"
        "// font manifest pointing to lazy-loaded .woff slices in fonts/\n"
        "// no more forcing phones to download 9mb of kanji just to render one kaiju title\n"
        f"const localFontFaces={json.dumps(lff_sorted, separators=(',', ':'))};\n",
        encoding="utf-8",
    )
    print(f"Sliced {args.family}: {len(entries)} slices ({total_bytes / 1024:.1f} KB total WOFF)")


if __name__ == "__main__":
    main()
