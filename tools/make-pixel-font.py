#!/usr/bin/env python3
"""Makes Nana Pixel: the letters Silkscreen lacks, drawn in Silkscreen's style.

Silkscreen, the pixel font of the game's headings and buttons, has no Polish
letters with an ogonek, acute, dot or stroke (ą ć ę ł ń ś ź ż). This builds
them from Silkscreen's own letters and accent, pixel by pixel, for both
weights, and keeps only those letters. VT323, the body font, already has them.

style.css puts Nana Pixel before Silkscreen, limited to these letters by its
unicode-range (keep both in step). After Silkscreen it would never be used:
browsers would rather write ś as s plus Silkscreen's combining acute, and
place the accent wrong.

Silkscreen is under the SIL Open Font License, with no Reserved Font Name,
so a derived font may be bundled under another name; its licence travels
with it.

    python3 tools/make-pixel-font.py      # needs fontTools and brotli

Writes src/fonts/: nana-pixel-400.woff2, nana-pixel-700.woff2,
LICENSE-silkscreen.txt and pixel-letters.ts (the letters the pixel fonts
have, which tests/i18n.test.ts checks the translations against).
"""
import json
from pathlib import Path

from fontTools import subset
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src' / 'fonts'
FONTSOURCE = ROOT / 'node_modules' / '@fontsource'

PX = 125  # One pixel of Silkscreen, in font units.

# Each new letter: (character, glyph name, base letter, mark).
LETTERS = [
    ('ą', 'aogonek', 'a', 'ogonek'),
    ('Ą', 'Aogonek', 'A', 'ogonek'),
    ('ę', 'eogonek', 'e', 'ogonek'),
    ('Ę', 'Eogonek', 'E', 'ogonek'),
    ('ć', 'cacute', 'c', 'acute'),
    ('Ć', 'Cacute', 'C', 'acute'),
    ('ń', 'nacute', 'n', 'acute'),
    ('Ń', 'Nacute', 'N', 'acute'),
    ('ś', 'sacute', 's', 'acute'),
    ('Ś', 'Sacute', 'S', 'acute'),
    ('ź', 'zacute', 'z', 'acute'),
    ('Ź', 'Zacute', 'Z', 'acute'),
    ('ż', 'zdotaccent', 'z', 'dot'),
    ('Ż', 'Zdotaccent', 'Z', 'dot'),
    ('ł', 'lslash', 'l', 'stroke'),
    ('Ł', 'Lslash', 'L', 'stroke'),
]


def snap(v):
    return round(v / PX) * PX


def bounds(glyphs, name):
    pen = BoundsPen(glyphs)
    glyphs[name].draw(pen)
    return pen.bounds  # (xMin, yMin, xMax, yMax)


def rect(pen, x0, y0, x1, y1):
    pen.moveTo((x0, y0))
    pen.lineTo((x0, y1))
    pen.lineTo((x1, y1))
    pen.lineTo((x1, y0))
    pen.closePath()


def letter(font, base, mark):
    """The new letter's outline and advance width."""
    glyphs = font.getGlyphSet()
    pen = TTGlyphPen(glyphs)
    x0, _, x1, _ = bounds(glyphs, base)
    width = glyphs[base].width
    # Stems are one pixel wide, or two in bold.
    stem = PX if font['OS/2'].usWeightClass < 600 else 2 * PX
    shift = PX if mark == 'stroke' else 0
    glyphs[base].draw(TransformPen(pen, (1, 0, 0, 1, shift, 0)))
    if mark == 'acute':
        # Silkscreen's own acute, centred over the letter.
        a0, _, a1, _ = bounds(glyphs, 'acutecomb')
        dx = snap((x0 + x1) / 2 - (a0 + a1) / 2)
        glyphs['acutecomb'].draw(TransformPen(pen, (1, 0, 0, 1, dx, 0)))
    elif mark == 'dot':
        # A dot as wide as a stem, where the acute starts.
        left = snap((x0 + x1) / 2 - stem / 2)
        rect(pen, left, 6 * PX, left + stem, 7 * PX)
    elif mark == 'ogonek':
        # A hook under the right-hand end: down a pixel, then down and to the right.
        rect(pen, x1 - stem, -PX, x1, 0)
        rect(pen, x1, -2 * PX, x1 + PX, -PX)
    elif mark == 'stroke':
        # A rising stroke through the stem, which moves a pixel right to make room.
        left = x0 + shift
        rect(pen, left - PX, 2 * PX, left, 3 * PX)
        rect(pen, left + stem, 3 * PX, left + stem + PX, 4 * PX)
        width += PX
    return pen.glyph(), width


def make(weight):
    src = FONTSOURCE / 'silkscreen' / 'files' / f'silkscreen-latin-{weight}-normal.woff2'
    font = TTFont(src, recalcTimestamp=False)
    made = []
    for ch, name, base, mark in LETTERS:
        glyph, width = letter(font, base, mark)
        font['glyf'][name] = glyph  # Also adds the name to the glyph order.
        glyph.recalcBounds(font['glyf'])
        font['hmtx'][name] = (width, glyph.xMin)
        for table in font['cmap'].tables:
            if table.isUnicode():
                table.cmap[ord(ch)] = name
        made.append(ch)
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = []
    opts.name_IDs = ['*']
    opts.notdef_outline = True
    opts.hinting = False
    s = subset.Subsetter(opts)
    s.populate(unicodes=[ord(ch) for ch in made])
    s.subset(font)
    style = 'Regular' if weight == '400' else 'Bold'
    names = font['name']
    for rec in list(names.names):
        if rec.nameID in (3, 5, 16, 17):
            names.removeNames(nameID=rec.nameID)
    names.setName('Copyright 2001 The Silkscreen Project Authors (https://github.com/googlefonts/silkscreen). '
                  'Nana Pixel: Polish letters drawn from Silkscreen for N.A.N.A.', 0, 3, 1, 0x409)
    for nid, value in ((1, 'Nana Pixel'), (2, style), (3, f'Nana Pixel {style}'), (4, f'Nana Pixel {style}'),
                       (5, 'Version 1.001'), (6, f'NanaPixel-{style}')):
        names.setName(value, nid, 3, 1, 0x409)
        names.setName(value, nid, 1, 0, 0)
    path = OUT / f'nana-pixel-{weight}.woff2'
    font.flavor = 'woff2'
    font.save(path)
    print(f'{path.relative_to(ROOT)}: {len(made)} letters, {path.stat().st_size} bytes')
    return made


def letters(path):
    cmap = TTFont(path).getBestCmap()
    return {chr(c) for c in cmap if chr(c).isalpha()}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    made = make('400')
    make('700')
    files = FONTSOURCE / 'silkscreen' / 'files'
    silkscreen = set(made)
    for part in ('latin', 'latin-ext'):
        silkscreen |= letters(files / f'silkscreen-{part}-400-normal.woff2')
    vt323 = set()
    for part in ('latin', 'latin-ext'):
        vt323 |= letters(FONTSOURCE / 'vt323' / 'files' / f'vt323-{part}-400-normal.woff2')
    both = ''.join(sorted(silkscreen & vt323))
    (OUT / 'pixel-letters.ts').write_text(
        '// Generated by tools/make-pixel-font.py: the letters both pixel fonts have\n'
        '// (Silkscreen with Nana Pixel, and VT323).\n'
        f'export const PIXEL_LETTERS = {json.dumps(both, ensure_ascii=False)};\n'
    )
    (OUT / 'LICENSE-silkscreen.txt').write_text((FONTSOURCE / 'silkscreen' / 'LICENSE').read_text())


if __name__ == '__main__':
    main()
