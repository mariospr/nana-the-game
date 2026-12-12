#!/usr/bin/env python3
"""Draws Nana, the beagle, at the board's resolution (16 px per block).

Her frames are built from parts (body, legs, heads) so that a change to,
say, her head shows up in every pose. Writes src/mascot/frames.ts:

  python3 tools/make-nana.py              # write the frames
  python3 tools/make-nana.py preview x.png [frame...]   # look at them (needs Pillow)
"""
import json
import sys
from pathlib import Path

PALETTE = {
    'W': '#f4efe6', 'w': '#d8cfc2',          # white coat, in shade
    'T': '#c8803c', 't': '#9a5a26',          # tan, in shade
    'B': '#2b2433', 'b': '#463a52',          # black saddle, its sheen
    'L': '#8a4a1e', 'l': '#6a3414',          # ears
    'E': '#1a1c2c', 'e': '#ffffff',          # eye, its glint
    'N': '#1a1c2c', 'n': '#5a5468',          # nose, its shine
    'M': '#5a2e1c',                          # mouth
    'P': '#e85a6a', 'p': '#b83a4a',          # tongue
    'f': '#a99f92', 'F': '#c2b8aa',          # far legs, in the shadow of her body
    'O': '#2a1a14',                          # an inner outline
}
OUTLINE = '#2a1a14'

# ---------------------------------------------------------------- parts
# Facing right. '.' is transparent. Each part is stamped at an offset.

TORSO = [
    '......bbbbbbbbbbbbbbbbb.....',
    '...bbBBBBBBBBBBBBBBBBBBBbT..',
    '..bBBBBBBBBBBBBBBBBBBBBBBTT.',
    '..TBBBBBBBBBBBBBBBBBBBBBBTT.',
    '.TTBBBBBBBBBBBBBBBBBBBBBBTTT',
    'tTTBBBBBBBBBBBBBBBBBBBBBTTTT',
    'tTTTBBBBBBBBBBBBBBBBBBBTTTTT',
    'tTTTTBBBBBBBBBBBBBBBBBTTTTTW',
    'tTTTTTTBBBBBBBBBBBBBTTTTTTWW',
    '.tTTTTTWWWWWWWWWWWWWWWWWWWWW',
    '.tTTTWWWWWWWWWWWWWWWWWWWWWWW',
    '..tWWWWWWWWWWWWWWWWWWWWWWWW.',
    '...wwwWWWWWWWWWWWWWWWWWWww..',
]
NECK = [
    '....TTTTT',
    '...TTTTTW',
    '..TTTTTWW',
    '.TTTTTWWW',
    'TTTTTWWWW',
    'TTTTWWWWW',
    'TTTWWWWWW',
]

HEAD = [
    '...TTTTTT......',
    '.TTTTTTTTTT....',
    '.TTTTTTTTTTT...',
    '.TTTTTTEeTTWW..',
    'LLTTTTTEETWWWW.',
    'LLLLTTTTTWWWWNN',
    'LLLLLTTTWWWWWNn',
    'LLLLLLtTWWWWMM.',
    'lLLLLLtWWWWWW..',
    '.lLLLL.wwWWW...',
    '..lLL..........',
    '...l...........',
]
HEAD_BARK = HEAD[:7] + [
    'LLLLLLtTWWMMMM.',
    'lLLLLLtWMPPM...',
    '.lLLLL.wWWWW...',
    '..lLL...ww.....',
    '...l...........',
]
HEAD_SLEEP = HEAD[:3] + [
    '.TTTTTTTTTTWW..',
    'LLTTTTMMMTWWWW.',
] + HEAD[5:]
# Nose to the ground: her head tilts down in one line, from the crown to the nose.
HEAD_DOWN = [
    '.TTTTT..........',
    'TTTTTTTT........',
    'LTTTTTTTTT......',
    'LLTTTTTTTTW.....',
    'LLLTTTTTEeTW....',
    'LLLLTTTTEETWW...',
    'lLLLLLtTTTWWW...',
    '.lLLLLtMTWWWWW..',
    '..lLLL.MWWWWWW..',
    '...lL...MWWWWWW.',
    '....l....MWWWWW.',
    '..........MWWWNN',
    '...........MWNNn',
]
HEAD_DOWN_B = HEAD_DOWN[:11] + [
    '..........MWWWWN',
    '...........MNNNn',
]
# Nose in the air.
HEAD_UP = [
    '............NN.',
    '...........WNn.',
    '..........WWWW.',
    '.........WWWW..',
    '...TTTTTTWWWM..',
    '.TTTTTTTTWWM...',
    '.TTTTTEeTWWM...',
    'LLTTTTEETTWW...',
    'LLLLTTTTTTW....',
    'lLLLLLtTT......',
    '.lLLLLLL.......',
    '..lLLLL........',
    '...lL..........',
]
HEAD_UP_B = [
    '.............NN',
    '...........WWNn',
    '..........WWWW.',
] + HEAD_UP[3:]

SIT = [
    '......................TTTWWWWWWWW.',
    '....................bBTTTWWWWWWWW.',
    '..................bBBBTTWWWWWWWW..',
    '.................bBBBBTTWWWWWWWW..',
    '...............bBBBBBBTTWWWWWWW...',
    '..............BBBBBBBBBTTWWWWWWW..',
    '.............TBBBBBBBBTTTWWWWWWW..',
    '............TTBBBBBBBTTTWWWWWWWW..',
    '..........tTTTTBBBBBTTTWWWWWWWW...',
    '.........tTTTTTTBBBTTTWWWWWWWWW...',
    # Front legs under the chest: the far one in shadow, the near one in front.
    '........tTTTTTTTTTTTTWfFFFOwWWW...',
    '.......tTTTTTTTTTTTTTWfFFFOwWWW...',
    '......tTTTTTTTTTTTTTTWfFFFOwWWW...',
    '.....tTTTTTTTTTTTTTTWWfFFFOwWWW...',
    '.....tTTTTTTTTTTTTTWWWfFFFOwWWW...',
    '....tTTTTTTTTTTTTTWWWWfFFFOwWWW...',
    '....ttTTTTTTTTTTTWWWWWfFFFOwWWW...',
    '...wwwwwtttWWWWWWWWWWffFFFOwWWWW..',
]
# Lying down, chin on her front paws.
LIE = [
    '......bbbbbbbbbbbbbb..........',
    '....bBBBBBBBBBBBBBBBBb........',
    '...bBBBBBBBBBBBBBBBBBBb.......',
    '...bBBBBBBBBBBBBBBBBBBb.......',
    '...TBBBBBBBBBBBBBBBBBBTT......',
    '..tTTBBBBBBBBBBBBBBBBTTTT.....',
    '.tTTTTBBBBBBBBBBBBBBTTTTTW....',
    'tTTTTTTBBBBBBBBBBBTTTTTWWW....',
    'tTTTTTTTTTTTTTTTTTTTTWWWWWWW..',
    'tTTTTTTTTTTTTTTTTTTTTWWWWWWW..',
    'tTTTTTTTTTTTTTTTTTTTWWWWWWWWWW',
    '.wwWWWWWWWWWWWWWWWWWWWOwWWWWWWWWW',
    '..wwwWWWWWWWWWWWWWWWWWOwWWWWWWWWWW',
]
# Breathing in: her back rises a pixel.
LIE_B = ['.......bbbbbbbbbbbb...........', LIE[0].replace('b', 'B')] + LIE[1:]

TAILS = {
    'up': ['WW.....', 'WWW....', '.TTT...', '.TTT...', '..TTT..', '..TTT..', '..TTTT.', '...tTTT', '....tTT'],
    'wag': ['.........', 'WW.......', 'WWW......', '.TTT.....', '..TTT....', '...TTT...', '....TTTT.', '.....tTTT', '.......tT'],
    'low': ['..........', '.........T', '.......TTT', '....TTTTt.', 'WWWTTTtt..'],
    'lowWag': ['..........', '..........', '........TT', '.....TTTTt', 'WWWWTTTTt.'],
}

def parse(grid):
    return [list(r) for r in grid]


class Canvas:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.px = [[None] * w for _ in range(h)]

    def stamp(self, grid, ox, oy):
        for y, row in enumerate(grid):
            for x, ch in enumerate(row):
                if ch != '.' and 0 <= x + ox < self.w and 0 <= y + oy < self.h:
                    self.px[y + oy][x + ox] = ch

    def grid(self):
        return [''.join(c or '.' for c in row) for row in self.px]


W, H = 52, 32


def leg(c, x, y, tilt=0, lift=0, far=False, length=9, thigh=False):
    """A leg from (x, y) down: 4 px wide, paw at the bottom pointing right.
    tilt: how far the paw is from straight below the hip (+ forward).
    Near legs get a dark back edge, so they stand out from the legs behind."""
    rows = length - lift
    for r in range(rows):
        xo = x + round(tilt * r / max(1, rows - 1))
        last = r == rows - 1
        if far:
            row = 'ffFFF' if last else 'fFFF'
        elif thigh and r < 3:
            row = ['tTTT', 'tTTW', 'tTWW'][r]
        else:
            row = 'OwWWWW' if last else 'OwWWW'
            xo -= 1
        c.stamp([row], xo, y + r)


# Each pose of the legs: (tilt, lift) for far back, near back, far front, near front.
LEGS = {
    'stand': [(0, 0), (0, 0), (0, 0), (0, 0)],
    'walkA': [(3, 0), (-3, 0), (-3, 0), (3, 0)],
    'walkB': [(1, 2), (0, 0), (0, 0), (1, 2)],
    'walkC': [(-3, 0), (3, 0), (3, 0), (-3, 0)],
    'walkD': [(0, 0), (1, 2), (1, 2), (0, 0)],
}


def body(c, legs):
    (fb, nb, ff, nf) = LEGS[legs]
    leg(c, 11, 23, *fb, far=True)
    leg(c, 22, 23, *ff, far=True)
    leg(c, 5, 22, nb[0], lift=nb[1], length=10, thigh=True)
    leg(c, 27, 23, *nf)
    c.stamp(TORSO, 4, 11)


def frame_stand(legs='stand', head=HEAD, head_at=(31, 5)):
    c = Canvas(W, H)
    body(c, legs)
    c.stamp(NECK, 26, 8)
    c.stamp(head, *head_at)
    return c.grid()


def frame_down(legs='stand', head=HEAD_DOWN):
    c = Canvas(W, H)
    body(c, legs)
    c.stamp(['TTTT', 'TTTTT', 'TTTTTT', '.TTTTT', '..TTTT', '...TTT', '...TTT'], 28, 13)
    c.stamp(head, 31, 18)
    return c.grid()


def frame_leap():
    c = Canvas(W, H)
    # Back legs pushing off behind, front legs reaching forward and down.
    def diag(x, y, step, far, n=9):
        for r in range(n):
            row = ('fFFF' if far else 'OwWWW') if r < n - 1 else ('ffFFF' if far else 'OwWWWW')
            c.stamp([row], x + round(step * r) - (0 if far else 1), y + r)
    diag(11, 22, -0.8, True)
    diag(6, 22, -1.0, False)
    diag(22, 22, 0.7, True)
    diag(27, 22, 0.9, False)
    c.stamp(TORSO, 4, 11)
    c.stamp(NECK, 26, 8)
    c.stamp(HEAD, 31, 5)
    return c.grid()


def frame_sit(head=HEAD):
    c = Canvas(W, H)
    c.stamp(SIT, 3, 14)
    c.stamp(head, 26, 4)
    return c.grid()


def frame_lie(lie=LIE, head=HEAD_SLEEP):
    c = Canvas(W, H)
    c.stamp(lie, 3, 32 - len(lie))
    c.stamp(head, 28, 18 if lie is LIE else 17)
    return c.grid()


TAIL_AT = {
    'stand': (8, 13), 'walkA': (8, 13), 'walkB': (8, 13), 'walkC': (8, 13), 'walkD': (8, 13), 'bark': (8, 13),
    'sniff': (8, 13), 'sniffB': (8, 13), 'trackA': (8, 13), 'trackB': (8, 13), 'trackC': (8, 13), 'trackD': (8, 13),
    'sniffAir': (8, 13), 'sniffAirB': (8, 13), 'leap': (8, 13),
    'sit': (10, 31), 'sitBark': (10, 31), 'lie': (6, 30), 'lieB': (6, 30),
}

FRAMES = {
    'stand': frame_stand(),
    'walkA': frame_stand('walkA'),
    'walkB': frame_stand('walkB'),
    'walkC': frame_stand('walkC'),
    'walkD': frame_stand('walkD'),
    'bark': frame_stand(head=HEAD_BARK),
    'sniff': frame_down(),
    'sniffB': frame_down(head=HEAD_DOWN_B),
    'trackA': frame_down('walkA'),
    'trackB': frame_down('walkB', HEAD_DOWN_B),
    'trackC': frame_down('walkC'),
    'trackD': frame_down('walkD', HEAD_DOWN_B),
    'sniffAir': frame_stand(head=HEAD_UP, head_at=(29, 1)),
    'sniffAirB': frame_stand(head=HEAD_UP_B, head_at=(29, 1)),
    'leap': frame_leap(),
    'sit': frame_sit(),
    'sitBark': frame_sit(HEAD_BARK),
    'lie': frame_lie(),
    'lieB': frame_lie(LIE_B),
}


# ---------------------------------------------------------------- output
def outline(px):
    h, w = len(px), len(px[0])
    out = [r[:] for r in px]
    for y in range(h):
        for x in range(w):
            if px[y][x]:
                continue
            n = [px[y - 1][x] if y else None, px[y + 1][x] if y < h - 1 else None,
                 px[y][x - 1] if x else None, px[y][x + 1] if x < w - 1 else None]
            if any(n):
                out[y][x] = OUTLINE
    return out


def to_image(grid):
    from PIL import Image

    px = [[PALETTE.get(ch) if ch != '.' else None for ch in row] for row in grid]
    pad = [[None] * (len(px[0]) + 2)] + [[None] + r + [None] for r in px] + [[None] * (len(px[0]) + 2)]
    px = outline(pad)
    im = Image.new('RGBA', (len(px[0]), len(px)), (0, 0, 0, 0))
    for y, row in enumerate(px):
        for x, col in enumerate(row):
            if col:
                im.putpixel((x, y), tuple(int(col[i:i + 2], 16) for i in (1, 3, 5)) + (255,))
    return im


def with_tail(name, tail):
    """The frame with its tail (attached at its bottom-right pixel), on a canvas with room for it."""
    pad = 9
    c = Canvas(W + pad, H + pad)
    tg = TAILS[tail]
    ax, ay = TAIL_AT[name]
    c.stamp(tg, ax + pad - (len(tg[0]) - 1), ay + pad - (len(tg) - 1))
    c.stamp(FRAMES[name], pad, pad)
    return c.grid()


def preview(path, names=None, zoom=5, per_row=5):
    from PIL import Image

    names = names or list(FRAMES)
    low = ('sit', 'sitBark', 'lie', 'lieB')
    ims = [to_image(with_tail(n, 'low' if n in low else 'up')) for n in names]
    cw = max(i.width for i in ims) + 8
    ch = max(i.height for i in ims) + 8
    rows = (len(ims) + per_row - 1) // per_row
    sheet = Image.new('RGBA', (cw * min(per_row, len(ims)) + 8, ch * rows + 8), (109, 187, 234, 255))
    for k, im in enumerate(ims):
        x = 8 + (k % per_row) * cw
        y = 8 + (k // per_row) * ch
        sheet.alpha_composite(im, (x, y + ch - 8 - im.height))
    sheet.resize((sheet.width * zoom, sheet.height * zoom), Image.NEAREST).save(path)


def emit():
    out = Path(__file__).resolve().parent.parent / 'src/mascot/frames.ts'
    lines = [
        '// Generated by tools/make-nana.py: edit that, not this.',
        '// Nana\'s frames, facing right, one character per pixel (see PALETTE in',
        '// sprites.ts); \'.\' is transparent. Tails are separate, so they can wag.',
        '',
        f'export const FRAME_WIDTH = {W};',
        f'export const FRAME_HEIGHT = {H};',
        '',
        'export const FRAMES = {',
    ]
    for name, grid in FRAMES.items():
        lines.append(f'  {name}: [')
        lines += [f"    '{row}'," for row in grid]
        lines.append('  ],')
    lines += ['} as const;', '', 'export const TAILS = {']
    for name, grid in TAILS.items():
        lines.append(f'  {name}: {json.dumps(grid)},'.replace('"', "'"))
    lines += ['} as const;', '', '/** Where each frame\'s tail attaches (its bottom-right pixel). */']
    lines.append('export const TAIL_AT: Record<keyof typeof FRAMES, [number, number]> = {')
    for name, (x, y) in TAIL_AT.items():
        lines.append(f'  {name}: [{x}, {y}],')
    lines += ['};', '']
    out.write_text('\n'.join(lines))
    print(f'wrote {out}')


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'preview':
        preview(sys.argv[2], sys.argv[3:] or None)
    else:
        emit()
