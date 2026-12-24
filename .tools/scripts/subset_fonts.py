"""
Builds the small web fonts in src/assets/fonts from the Fontsource variable
font in node_modules.

Atkinson Hyperlegible Next, drawn by the Braille Institute for readers with low
vision, keeps its full weight axis and is cut to Basic Latin, Polish
letters and the punctuation the site uses, so the first paint needs one file
of about 30 KB. The letter ó is Latin-1, so it comes from the latin file; a
letter missing from its source file stops the script.

Usage: python3 .tools/scripts/subset_fonts.py [folder of @fontsource-variable]   (needs fonttools and brotli)
"""

import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parents[2]
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "node_modules" / "@fontsource-variable"
TARGET = ROOT / "src" / "assets" / "fonts"

LATIN = "U+0020-007E,U+00A0,U+00A9,U+00B0,U+00B2,U+00B3,U+00B1,U+00B5,U+00B7,U+00D3,U+00D7,U+00F3,U+2013,U+2014,U+2018,U+2019,U+201A,U+201C,U+201D,U+201E,U+2022,U+2026,U+2082,U+2083,U+2191,U+2193,U+2195,U+2212,U+2264,U+2265"
POLISH = "U+0104,U+0105,U+0106,U+0107,U+0118,U+0119,U+0141,U+0142,U+0143,U+0144,U+015A,U+015B,U+0179,U+017A,U+017B,U+017C"


def build(source: Path, name: str, limits: dict, unicodes: str) -> None:
    font = TTFont(source)
    if limits:
        font = instancer.instantiateVariableFont(font, limits)
    missing = [f"U+{code:04X}" for code in subset.parse_unicodes(unicodes) if chr(code).isalpha() and code != 0xB5 and code not in font.getBestCmap()]
    if missing:
        raise SystemExit(f"{name}: {source.name} has no {', '.join(missing)}")
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk"]
    options.name_IDs = [1, 2]
    options.notdef_outline = True
    sub = subset.Subsetter(options)
    sub.populate(unicodes=subset.parse_unicodes(unicodes))
    sub.subset(font)
    target = TARGET / name
    subset.save_font(font, str(target), options)
    print(f"{name}: {target.stat().st_size} bytes")


TARGET.mkdir(parents=True, exist_ok=True)
atkinson = SOURCE / "atkinson-hyperlegible-next" / "files"
text = {}
build(atkinson / "atkinson-hyperlegible-next-latin-wght-normal.woff2", "atkinson-latin.woff2", text, LATIN)
build(atkinson / "atkinson-hyperlegible-next-latin-ext-wght-normal.woff2", "atkinson-polish.woff2", text, POLISH)
