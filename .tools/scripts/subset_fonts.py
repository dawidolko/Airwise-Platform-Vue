"""
Builds the two small web fonts in src/assets/fonts from the Fontsource
variable fonts in node_modules.

Fraunces is pinned to the soft, wonk-free, display-size cut and keeps only the
weight axis from 500 to 700; Onest keeps the weight axis from 400 to 700. Both
are cut to Basic Latin, Polish letters and the punctuation the site uses, which
brings first-paint font weight from about 180 KB to under 50 KB.

Usage: python3 .tools/scripts/subset_fonts.py   (needs fonttools and brotli)
"""

from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "node_modules" / "@fontsource-variable"
TARGET = ROOT / "src" / "assets" / "fonts"

LATIN = "U+0020-007E,U+00A0,U+00A9,U+00B0,U+00B2,U+00B3,U+00B1,U+00B5,U+00B7,U+00D7,U+2013,U+2014,U+2018,U+2019,U+201A,U+201C,U+201D,U+201E,U+2022,U+2026,U+2082,U+2083,U+2191,U+2193,U+2195,U+2212,U+2264,U+2265"
POLISH = "U+0104,U+0105,U+0106,U+0107,U+0118,U+0119,U+0141,U+0142,U+0143,U+0144,U+00D3,U+00F3,U+015A,U+015B,U+0179,U+017A,U+017B,U+017C"


def build(source: Path, name: str, limits: dict, unicodes: str) -> None:
    font = TTFont(source)
    if limits:
        font = instancer.instantiateVariableFont(font, limits)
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
fraunces = SOURCE / "fraunces" / "files" / "fraunces-latin-full-normal.woff2"
onest = SOURCE / "onest" / "files"
display = {"opsz": 48, "SOFT": 100, "WONK": 0, "wght": (500, 700)}
text = {"wght": (400, 700)}
build(fraunces, "fraunces-latin.woff2", display, LATIN)
build(fraunces, "fraunces-polish.woff2", display, POLISH)
build(onest / "onest-latin-wght-normal.woff2", "onest-latin.woff2", text, LATIN)
build(onest / "onest-latin-ext-wght-normal.woff2", "onest-polish.woff2", text, POLISH)
