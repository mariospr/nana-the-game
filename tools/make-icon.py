#!/usr/bin/env python3
"""Draws the app icon as 32x32 pixel art and writes it as a crisp SVG.

Run: python3 tools/make-icon.py > data/org.mariospr.games.NANA.svg
"""
import math

N = 32
INK, SKY, SKY2, STONE, STONE2 = '#1a1c2c', '#6dbbea', '#8bcdee', '#8b9bb4', '#5a6988'
PLANK, PLANK2, COPPER, COPPER2 = '#c8965a', '#5a3a18', '#e0905a', '#8f4a24'
RED, RED2, WHITE = '#e43b44', '#8a1e24', '#ffffff'

px = [[SKY if y < 16 else SKY2 for x in range(N)] for y in range(N)]

def put(x, y, c):
    if 0 <= x < N and 0 <= y < N:
        px[y][x] = c

# Stone floor.
for y in range(27, 30):
    for x in range(N):
        put(x, y, STONE2 if (x + y) % 5 == 0 else STONE)

# Ramp from top left down to the floor.
for t in range(0, 200):
    x = 3 + t * 0.09
    y = 11 + t * 0.08
    for d in range(3):
        put(int(x), int(y) + d, PLANK if d < 2 else PLANK2)

# Gear with eight teeth, top right.
cx, cy, r = 22.5, 10.5, 5.5
for y in range(N):
    for x in range(N):
        dx, dy = x + 0.5 - cx, y + 0.5 - cy
        d = math.hypot(dx, dy)
        a = math.atan2(dy, dx)
        tooth = (math.cos(a * 8) > 0.3) and d < r + 1.8
        if d < 1.5:
            put(x, y, INK)
        elif d < r or tooth:
            put(x, y, COPPER2 if d > r - 1 or tooth or (abs(dx) < 0.8 or abs(dy) < 0.8) else COPPER)

# Red ball on the ramp.
bx, by, br = 9.5, 9.5, 3.2
for y in range(N):
    for x in range(N):
        d = math.hypot(x + 0.5 - bx, y + 0.5 - by)
        if d < br:
            put(x, y, RED2 if d > br - 0.9 else RED)
put(8, 8, WHITE)

# Dark frame.
for i in range(N):
    for j in (0, 1):
        put(i, j, INK); put(i, N - 1 - j, INK); put(j, i, INK); put(N - 1 - j, i, INK)

rects = []
for y in range(N):
    x = 0
    while x < N:
        c = px[y][x]
        w = 1
        while x + w < N and px[y][x + w] == c:
            w += 1
        rects.append(f'<rect x="{x}" y="{y}" width="{w}" height="1" fill="{c}"/>')
        x += w

print(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {N} {N}" width="256" height="256" shape-rendering="crispEdges">')
print('\n'.join(rects))
print('</svg>')
