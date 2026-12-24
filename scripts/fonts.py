"""Cuts the open-licence fonts to the letters and axes the site uses. Usage: python3 scripts/fonts.py <folder with the original .ttf files>
"""
import io
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "fonts")
TEXT = list(range(0x20, 0x7F)) + [0xA0, 0xA9, 0xAB, 0xB0, 0xB2, 0xB7, 0xBB, 0xD7, 0xE4, 0xE9, 0xF3, 0xF6, 0xFC, 0xDF] + list(range(0x100, 0x180)) + list(range(0x2010, 0x2028)) + [0x2032, 0x20AC, 0x2122, 0x2190, 0x2192, 0x2212, 0x2264, 0x2265]
FILES = [("familjen.ttf", "rent-sans", "Rent Sans", {"wght": (400, 400, 700)}, TEXT)]
for source, name, family, limits, letters in FILES:
    font = instancer.instantiateVariableFont(TTFont(os.path.join(SRC, source)), limits)
    buffer = io.BytesIO()
    font.save(buffer)
    buffer.seek(0)
    font = TTFont(buffer)
    options = subset.Options()
    options.layout_features = ["kern", "liga", "mark", "ccmp", "locl", "calt", "tnum", "case"]
    options.hinting = False
    options.notdef_outline = True
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    cut = subset.Subsetter(options)
    cut.populate(unicodes=letters)
    cut.subset(font)
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 16):
            record.string = family
        if record.nameID == 6:
            record.string = family.replace(" ", "")
    font.flavor = "woff2"
    path = os.path.join(OUT, name + ".woff2")
    font.save(path)
    print(name, os.path.getsize(path))
