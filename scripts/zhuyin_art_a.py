#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part a.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_a.py                  # every picture in this part
    python3 scripts/zhuyin_art_a.py crab             # one picture
    python3 scripts/zhuyin_art_a.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401
from word_art import bamboo_shoot, board_eraser, fish_bone, plastic_bag, scallion, temple  # noqa: E402  drawn for 說話練習


def _brow(cx, cy, s=1.0, gap=26):
    """Two short, slightly thick eyebrows."""
    return "".join(
        f'<path d="M{cx + side * gap * s - 10 * s} {cy} q10 {-6 * s} {20 * s} 0" '
        f'fill="none" stroke="#4a3426" stroke-width="{5.5 * s}" stroke-linecap="round"/>' for side in (-1, 1))


def dad():
    """爸爸: a friendly young dad with short side-parted hair, a collared shirt and a tie."""
    neck = f'<rect x="170" y="250" width="60" height="60" rx="14" fill="{SKIN}" {LINE}/>'
    shirt = f'<path d="M60 376 C64 312 128 290 200 290 C272 290 336 312 340 376 Z" fill="#8fc3ea" {LINE}/>'
    tie = (f'<path d="M190 312 L210 312 L216 322 L222 372 L200 378 L178 372 L184 322 Z" fill="#e8504a" {THIN}/>'
           f'<path d="M188 298 L212 298 L216 314 L200 322 L184 314 Z" fill="#e8504a" {THIN}/>'
           '<path d="M186 344 l26 -10 M184 362 l30 -12" stroke="#f48f9b" stroke-width="4" stroke-linecap="round"/>')
    collar = (f'<path d="M168 286 L198 304 L176 334 L150 300 Z" fill="#ffffff" {THIN}/>'
              f'<path d="M232 286 L202 304 L224 334 L250 300 Z" fill="#ffffff" {THIN}/>')
    ears = (f'<ellipse cx="122" cy="194" rx="17" ry="24" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="278" cy="194" rx="17" ry="24" fill="{SKIN}" {LINE}/>'
            f'<path d="M120 184 q8 10 0 20 M280 184 q-8 10 0 20" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
    head = f'<path d="M124 170 C124 104 160 82 200 82 C240 82 276 104 276 170 C276 236 244 270 200 270 C156 270 124 236 124 170 Z" fill="{SKIN}" {LINE}/>'
    hair = (f'<path d="M124 186 C110 112 146 68 204 66 C262 66 296 108 276 186 '
            f'C272 160 266 140 256 128 C230 132 196 122 172 102 C164 124 140 140 124 186 Z" fill="#5a3d2e" {LINE}/>'
            '<path d="M176 98 q30 26 76 30" fill="none" stroke="#7a5a48" stroke-width="5" stroke-linecap="round"/>')
    return (shadow(200, 380, 130, 8) + neck + shirt + collar + tie + ears + head + hair
            + _brow(200, 160, 1.0) + face(200, 192, 1.05))


def grapes():
    """葡萄: a purple bunch of grapes with a stem and a leaf."""
    rows = [(4, 132), (4, 180), (3, 226), (2, 270), (1, 312)]
    out = []
    for n, y in rows:
        for i in range(n):
            x = 200 + (i - (n - 1) / 2) * 50
            out.append(f'<circle cx="{x}" cy="{y}" r="30" fill="#a77fd1" {LINE}/>'
                       f'<circle cx="{x - 10}" cy="{y - 11}" r="7" fill="#fff" opacity=".6"/>')
    stem = f'<path d="M200 104 q-2 -36 16 -60" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
    leaf = (f'<path d="M210 78 C230 36 300 26 330 60 C320 70 316 88 300 96 C290 112 262 114 250 104 C232 104 216 96 210 78 Z" '
            f'fill="#8fd07d" {LINE}/>'
            '<path d="M220 80 q40 -20 90 -16 M262 72 l8 -22 M282 68 l16 -14 M262 74 l4 22" fill="none" stroke="#5aa95f" '
            'stroke-width="4" stroke-linecap="round"/>')
    curl = f'<path d="M196 64 q-30 -12 -36 10 q-4 18 14 16" fill="none" stroke="#7cc36c" stroke-width="5" stroke-linecap="round"/>'
    return shadow(200, 360, 70, 9) + "".join(out) + stem + curl + leaf + sparkle(96, 110, 0.8)


def crab():
    """螃蟹: a red-orange crab with two big claws and eyes on stalks."""
    red = "#ef7a5a"
    legs = "".join(
        f'<path d="M{200 + side * 90} {236 + i * 20} q{side * 40} {-4 + i * 6} {side * 56} {34 + i * 4}" fill="none" '
        f'stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
        f'<path d="M{200 + side * 90} {236 + i * 20} q{side * 40} {-4 + i * 6} {side * 56} {34 + i * 4}" fill="none" '
        f'stroke="{red}" stroke-width="9" stroke-linecap="round"/>'
        for side in (-1, 1) for i in range(3))

    def claw(side):
        arm = (f'<path d="M{200 + side * 70} 210 q{side * 40} -30 {side * 66} -80" fill="none" stroke="{INK}" '
               f'stroke-width="26" stroke-linecap="round"/>'
               f'<path d="M{200 + side * 70} 210 q{side * 40} -30 {side * 66} -80" fill="none" stroke="{red}" '
               f'stroke-width="16" stroke-linecap="round"/>')
        cx = 200 + side * 132
        pincer = (f'<g transform="translate({cx},110) scale({side},1)">'
                  f'<path d="M-14 26 C-44 8 -40 -40 -10 -56 C-4 -40 4 -28 22 -26 C30 -4 18 24 -14 26 Z" fill="{red}" {LINE}/>'
                  f'<path d="M22 -26 C40 -40 44 -62 30 -76 C14 -66 4 -52 2 -36" fill="{red}" {LINE}/>'
                  '<path d="M-26 -22 q2 -14 12 -22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>'
                  '</g>')
        return arm + pincer

    stalks = "".join(
        f'<path d="M{200 + s * 30} 196 V148" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
        f'<path d="M{200 + s * 30} 196 V148" stroke="{red}" stroke-width="7" stroke-linecap="round"/>'
        f'<circle cx="{200 + s * 30}" cy="140" r="20" fill="#ffffff" {LINE}/>'
        f'<ellipse cx="{200 + s * 30 + 3}" cy="142" rx="8" ry="10" fill="{EYE}"/>'
        f'<circle cx="{200 + s * 30 + 6}" cy="138" r="3" fill="#fff"/>' for s in (-1, 1))
    body = f'<path d="M100 250 C96 196 140 180 200 180 C260 180 304 196 300 250 C296 300 250 318 200 318 C150 318 104 300 100 250 Z" fill="{red}" {LINE}/>'
    spots = '<circle cx="150" cy="222" r="7" fill="#f7a07f"/><circle cx="252" cy="218" r="6" fill="#f7a07f"/><circle cx="268" cy="250" r="4" fill="#f7a07f"/>'
    mouth = (f'<path d="M190 264 q10 10 20 0" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>'
             f'<ellipse cx="160" cy="262" rx="12" ry="7" fill="{BLUSH}" opacity=".85"/>'
             f'<ellipse cx="240" cy="262" rx="12" ry="7" fill="{BLUSH}" opacity=".85"/>')
    return shadow(200, 356, 140, 11) + legs + claw(-1) + claw(1) + body + spots + stalks + mouth


def hat():
    """帽子: a straw sun hat with a pink ribbon and bow."""
    straw = "#f3d68e"
    brim = f'<ellipse cx="200" cy="262" rx="170" ry="56" fill="{straw}" {LINE}/>'
    weave_brim = ('<ellipse cx="200" cy="262" rx="140" ry="42" fill="none" stroke="#dcb462" stroke-width="3.5" stroke-dasharray="10 8"/>'
                  '<ellipse cx="200" cy="262" rx="112" ry="32" fill="none" stroke="#dcb462" stroke-width="3.5" stroke-dasharray="10 8"/>')
    crown = f'<path d="M108 262 C100 170 140 120 200 120 C260 120 300 170 292 262 C260 282 140 282 108 262 Z" fill="{straw}" {LINE}/>'
    weave_crown = "".join(
        f'<path d="M{112 + i * 2} {y} Q200 {y + 18} {288 - i * 2} {y}" fill="none" stroke="#dcb462" stroke-width="3.5" stroke-dasharray="10 8"/>'
        for i, y in enumerate([200, 170, 144]))
    band = f'<path d="M106 224 C140 244 260 244 294 224 L294 254 C260 276 140 276 106 254 Z" fill="#f48f9b" {LINE}/>'
    bow = (f'<path d="M262 250 L310 222 L318 266 Z" fill="#f48f9b" {LINE}/>'
           f'<path d="M262 250 L292 296 L262 300 L250 262 Z" fill="#f48f9b" {LINE}/>'
           f'<path d="M266 254 L306 290 L282 304 Z" fill="#f9b7c6" {LINE}/>'
           f'<circle cx="262" cy="250" r="13" fill="#f48f9b" {LINE}/>')
    flower = (f'<g transform="translate(140 238)">' + "".join(
        f'<circle cx="{11 * math.cos(math.radians(a))}" cy="{11 * math.sin(math.radians(a))}" r="9" fill="#ffffff" {THIN}/>'
        for a in range(0, 360, 72)) + '<circle r="6" fill="#f6c453"/></g>')
    shine = '<path d="M140 190 q8 -40 40 -56" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".65"/>'
    return shadow(200, 330, 150, 10) + brim + weave_brim + crown + weave_crown + shine + band + flower + bow + sparkle(330, 120, 0.8)


def bee():
    """蜜蜂: a round striped bee with wings, a face and a little trail."""
    trail = '<path d="M40 300 q40 -50 80 -20 q30 22 50 -10" fill="none" stroke="#d9cbb9" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 16"/>'
    wings = (f'<ellipse cx="170" cy="120" rx="44" ry="64" transform="rotate(-24 170 120)" fill="#e3f3ff" fill-opacity=".9" {LINE}/>'
             f'<ellipse cx="250" cy="116" rx="44" ry="64" transform="rotate(26 250 116)" fill="#e3f3ff" fill-opacity=".9" {LINE}/>'
             '<path d="M162 92 q-4 -20 8 -34 M258 88 q6 -20 -6 -34" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>')
    sting = f'<path d="M318 236 L352 246 L318 260 Z" fill="#5a4436" {THIN}/>'
    defs = '<defs><clipPath id="beeBody"><ellipse cx="210" cy="240" rx="112" ry="88"/></clipPath></defs>'
    body = f'<ellipse cx="210" cy="240" rx="112" ry="88" fill="#f6c453"/>'
    stripes = ('<g clip-path="url(#beeBody)" fill="#5a4436">'
               '<path d="M222 140 q-26 100 0 200 h34 q-26 -100 0 -200 Z"/>'
               '<path d="M284 140 q-22 100 0 200 h40 q-22 -100 0 -200 Z"/></g>')
    outline = f'<ellipse cx="210" cy="240" rx="112" ry="88" fill="none" {LINE}/>'
    antenna = (f'<path d="M140 168 q-20 -50 -50 -56 M172 160 q-6 -50 -24 -70" fill="none" {LINE}/>'
               f'<circle cx="88" cy="112" r="10" fill="#5a4436"/><circle cx="146" cy="88" r="10" fill="#5a4436"/>')
    return (shadow(210, 352, 100, 10) + trail + sting + antenna + defs + body + stripes + outline + wings
            + face(150, 236, 1.0) + sparkle(330, 80, 0.8) + sparkle(70, 190, 0.7, "#f9b7c6"))


def pineapple():
    """鳳梨: a pineapple with spiky crown leaves and a diamond pattern."""
    leaves = "".join(
        f'<path d="M200 136 C{200 + dx * 0.4} {120 - h * 0.5} {200 + dx} {136 - h} {200 + dx} {136 - h} '
        f'C{200 + dx * 0.6} {136 - h * 0.4} {200 + dx * 0.2} 140 200 140 Z" fill="{c}" {LINE}/>'
        for dx, h, c in [(-78, 60, "#5aa95f"), (78, 60, "#5aa95f"), (-50, 96, "#7cc36c"), (50, 96, "#7cc36c"),
                         (-18, 118, "#8fd07d"), (20, 124, "#8fd07d")])
    defs = '<defs><clipPath id="pineBody"><ellipse cx="200" cy="250" rx="92" ry="112"/></clipPath></defs>'
    body = '<ellipse cx="200" cy="250" rx="92" ry="112" fill="#f6c453"/>'
    lines = ('<g clip-path="url(#pineBody)" stroke="#d99a3a" stroke-width="4" stroke-linecap="round">'
             + "".join(f'<path d="M{x} 130 l240 240"/>' for x in range(-120, 320, 44))
             + "".join(f'<path d="M{x} 130 l-240 240"/>' for x in range(80, 520, 44))
             + '</g>')
    dots = ('<g clip-path="url(#pineBody)" fill="#c27a2c">'
            + "".join(f'<circle cx="{x + (22 if (y // 44) % 2 else 0)}" cy="{y}" r="3.5"/>'
                      for y in range(150, 370, 22) for x in range(90, 320, 44) if ((y - 150) // 22) % 2 == 0)
            + '</g>')
    outline = f'<ellipse cx="200" cy="250" rx="92" ry="112" fill="none" {LINE}/>'
    shine = '<path d="M140 220 q2 -50 28 -74" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".6"/>'
    return shadow(200, 362, 90, 10) + leaves + defs + body + lines + outline + shine + sparkle(320, 110, 0.8)


def kite():
    """風箏: a diamond kite with a bow tail and its string, by a little cloud."""
    string = '<path d="M196 238 C170 290 120 300 70 370" fill="none" stroke="#8a6a55" stroke-width="3" stroke-linecap="round"/>'
    tail = f'<path d="M200 262 C246 280 230 316 286 322" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>'
    bows = "".join(
        f'<g transform="translate({x},{y}) rotate({r})"><path d="M0 0 L-20 -13 L-20 13 Z M0 0 L20 -13 L20 13 Z" fill="{c}" {THIN}/></g>'
        for x, y, r, c in [(228, 280, 20, "#f48f9b"), (240, 304, -10, "#f6c453"), (270, 320, 10, "#8fc3ea")])
    top, left, right, bottom = (200, 40), (110, 150), (300, 140), (200, 262)
    cx, cy = 200, 150
    quads = (f'<path d="M{top[0]} {top[1]} L{left[0]} {left[1]} L{cx} {cy} Z" fill="#f48f9b"/>'
             f'<path d="M{top[0]} {top[1]} L{right[0]} {right[1]} L{cx} {cy} Z" fill="#f6c453"/>'
             f'<path d="M{bottom[0]} {bottom[1]} L{left[0]} {left[1]} L{cx} {cy} Z" fill="#8fc3ea"/>'
             f'<path d="M{bottom[0]} {bottom[1]} L{right[0]} {right[1]} L{cx} {cy} Z" fill="#a9dcc8"/>')
    frame = (f'<path d="M{top[0]} {top[1]} L{right[0]} {right[1]} L{bottom[0]} {bottom[1]} L{left[0]} {left[1]} Z" fill="none" {LINE}/>'
             f'<path d="M{top[0]} {top[1]} L{bottom[0]} {bottom[1]} M{left[0]} {left[1]} L{right[0]} {right[1]}" {THIN}/>')
    body = string + tail + bows + quads + frame + face(200, 120, 0.8)
    cloud = f'<path d="M30 92 q0 -22 26 -20 q8 -20 32 -10 q20 -4 22 16 q20 4 14 22 Z" fill="#ffffff" {THIN}/>'
    return (cloud + f'<g transform="translate(-36,-20) scale(1.18)">' + body + '</g>' + sparkle(330, 300, 0.8) + sparkle(340, 60, 0.7, "#f9b7c6"))


def cake():
    """蛋糕: a round birthday cake with cream, strawberries and two candles."""
    plate = f'<ellipse cx="200" cy="330" rx="160" ry="30" fill="#e9f5fc" {LINE}/>'
    side = f'<path d="M80 200 V310 C80 340 320 340 320 310 V200 Z" fill="#f9c4cf" {LINE}/>'
    layer = '<path d="M82 262 C110 282 290 282 318 262" fill="none" stroke="#fff5dc" stroke-width="10" stroke-linecap="round"/>'
    top = (f'<ellipse cx="200" cy="200" rx="120" ry="34" fill="#fffaf0" {LINE}/>')
    drips = (f'<path d="M82 206 C82 226 98 230 102 216 C106 238 124 240 126 220 C132 240 150 242 154 226 C162 244 180 244 184 228 '
             f'C192 246 212 246 216 228 C222 244 242 244 246 226 C252 240 270 240 274 220 C280 238 296 236 298 214 C304 228 318 226 318 206 '
             f'C290 232 110 232 82 206 Z" fill="#fffaf0" {THIN}/>')
    berries = "".join(
        f'<path d="M{x} {y} q-16 -2 -14 -18 q2 -10 14 -10 q12 0 14 10 q2 16 -14 18 Z" fill="#e8504a" {THIN}/>'
        f'<path d="M{x - 8} {y - 28} l8 6 l8 -6" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>'
        for x, y in [(130, 206), (200, 218), (270, 206)])
    candles = "".join(
        f'<rect x="{x - 9}" y="122" width="18" height="68" rx="5" fill="{c}" {THIN}/>'
        f'<path d="M{x - 9} 140 l18 -8 M{x - 9} 160 l18 -8 M{x - 9} 180 l18 -8" stroke="#fff" stroke-width="4"/>'
        f'<path d="M{x} 122 v-10" stroke="{INK}" stroke-width="3"/>'
        f'<path d="M{x} 74 C{x + 16} 92 {x + 14} 112 {x} 112 C{x - 14} 112 {x - 16} 92 {x} 74 Z" fill="#f6c453" stroke="#f2a33a" stroke-width="3"/>'
        f'<ellipse cx="{x}" cy="102" rx="5" ry="7" fill="#fff6d6"/>'
        for x, c in [(172, "#8fc3ea"), (228, "#a9dcc8")])
    return shadow(200, 360, 150, 8) + plate + side + layer + top + drips + candles + berries + sparkle(80, 110, 0.8) + sparkle(330, 90, 0.9)


def earth():
    """地球: the globe, blue sea and green land, with a smile."""
    defs = '<defs><clipPath id="globe"><circle cx="200" cy="200" r="140"/></clipPath></defs>'
    sea = '<circle cx="200" cy="200" r="140" fill="#7fbde8"/>'
    land = ('<g clip-path="url(#globe)" fill="#8fd07d" stroke="#8a6a55" stroke-width="3.5" stroke-linejoin="round">'
            '<path d="M70 100 C100 70 150 70 170 96 C180 120 156 130 150 156 C146 184 120 196 100 184 C80 170 92 140 66 130 Z"/>'
            '<path d="M120 230 C150 214 176 232 172 262 C168 296 150 330 130 340 C118 312 104 290 108 262 C110 246 112 238 120 230 Z"/>'
            '<path d="M230 76 C270 62 320 84 334 120 C340 150 310 150 300 174 C290 200 312 226 296 246 C276 262 254 236 246 210 '
            'C240 184 214 180 210 150 C206 120 220 96 230 76 Z"/>'
            '<path d="M270 290 C300 278 330 290 330 310 C320 330 288 334 272 318 Z"/>'
            '</g>')
    ring = '<g clip-path="url(#globe)"><circle cx="230" cy="170" r="160" fill="none" stroke="#ffffff" stroke-width="22" opacity=".18"/></g>'
    shine = '<path d="M100 150 q14 -54 64 -80" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>'
    outline = f'<circle cx="200" cy="200" r="140" fill="none" {LINE}/>'
    return (shadow(200, 362, 100, 10) + defs + sea + land + ring + outline + shine + face(200, 214, 1.1)
            + sparkle(52, 60, 1.0) + sparkle(352, 330, 0.8) + sparkle(356, 70, 0.6, "#f9b7c6"))


def spoon():
    """湯匙: a soup spoon on the diagonal, a deep egg-shaped bowl shaded inside and a long handle that widens at its end."""
    g = (f'<g transform="translate(206,196) rotate(42)">'
         # handle: thin at the neck, wide and round at the end
         f'<path d="M-9 -34 C-9 30 -13 90 -20 146 C-24 186 24 186 20 146 C13 90 9 30 9 -34 Z" fill="#d3dde8" {LINE}/>'
         '<path d="M-3 0 C-3 50 -6 96 -9 140" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'
         # bowl: narrow at the tip, wide near the neck
         f'<path d="M0 -196 C34 -196 58 -136 58 -92 C58 -50 30 -24 0 -24 C-30 -24 -58 -50 -58 -92 C-58 -136 -34 -196 0 -196 Z" fill="#e6edf4" {LINE}/>'
         # the hollow: dark on the side the light does not reach
         '<path d="M0 -180 C26 -180 46 -130 46 -94 C46 -60 24 -38 0 -38 C-24 -38 -46 -60 -46 -94 C-46 -130 -26 -180 0 -180 Z" fill="#9fb0c4"/>'
         '<path d="M6 -172 C28 -168 44 -126 44 -94 C44 -62 24 -41 2 -41 C-10 -41 -20 -46 -27 -54 C0 -62 16 -92 14 -126 C13 -146 10 -160 6 -172 Z" fill="#c9d5e2"/>'
         '<path d="M30 -112 C34 -92 30 -72 20 -62" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>'
         '</g>')
    return shadow(200, 358, 130, 10) + g + sparkle(84, 110, 0.9) + sparkle(330, 300, 0.7, "#8fc3ea")


def toast():
    """吐司: a slice of toast with a golden crust and a pat of butter."""
    shape = ('M100 340 L100 170 C60 160 56 80 120 70 C150 50 190 56 200 70 C210 56 250 50 280 70 '
             'C344 80 340 160 300 170 L300 340 C300 352 290 358 280 358 L120 358 C110 358 100 352 100 340 Z')
    crust = f'<path d="{shape}" fill="#d99a55" {LINE}/>'
    inner = ('<path d="M122 336 L122 156 C90 150 86 96 128 90 C156 74 188 80 200 94 C212 80 244 74 272 90 '
             'C314 96 310 150 278 156 L278 336 Z" fill="#fff1cf"/>')
    crumbs = "".join(f'<circle cx="{x}" cy="{y}" r="2.6" fill="#e9cf9c"/>'
                     for x, y in [(150, 140), (180, 290), (240, 130), (260, 300), (150, 240), (250, 210), (200, 160)])
    butter = (f'<path d="M160 200 L232 184 L250 222 L178 240 Z" fill="#fff0a0" {THIN}/>'
              f'<path d="M178 240 L250 222 L252 236 L180 254 Z" fill="#f6d96b" {THIN}/>'
              '<path d="M176 210 l30 -6" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    return shadow(200, 366, 110, 9) + crust + inner + crumbs + butter + sparkle(330, 220, 0.8)


def pumpkin():
    """南瓜: an orange pumpkin with ribs, a stem and a curly vine."""
    lobes = (f'<ellipse cx="128" cy="242" rx="74" ry="100" fill="#f2953a" {LINE}/>'
             f'<ellipse cx="272" cy="242" rx="74" ry="100" fill="#f2953a" {LINE}/>'
             f'<ellipse cx="166" cy="244" rx="60" ry="108" fill="#f6a64a" {LINE}/>'
             f'<ellipse cx="234" cy="244" rx="60" ry="108" fill="#f6a64a" {LINE}/>'
             f'<ellipse cx="200" cy="244" rx="48" ry="112" fill="#f9b45c" {LINE}/>')
    stem = (f'<path d="M188 140 C186 110 192 90 184 70 L212 64 C220 90 214 116 214 140 Z" fill="#8a7a3c" {LINE}/>')
    vine = (f'<path d="M212 92 q40 -20 50 6 q6 22 -16 20" fill="none" stroke="#5aa95f" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M184 96 C150 64 104 76 96 108 C130 120 166 116 184 96 Z" fill="#8fd07d" {LINE}/>'
            '<path d="M180 98 q-36 -6 -70 8" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>')
    shine = '<path d="M86 220 q6 -50 34 -72" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/>'
    return shadow(200, 356, 150, 11) + lobes + shine + stem + vine + sparkle(336, 110, 0.8)


def lemon():
    """檸檬: a yellow lemon with a leaf, and a slice beside it."""
    body = (f'<path d="M60 210 C60 200 70 192 82 186 C110 120 230 110 280 170 C292 172 304 180 304 192 '
            f'C304 204 296 210 288 214 C252 290 120 300 82 236 C70 232 60 222 60 210 Z" fill="#f8d64e" {LINE}/>')
    pores = "".join(f'<circle cx="{x}" cy="{y}" r="2.5" fill="#e3b92f"/>'
                    for x, y in [(130, 180), (170, 160), (220, 170), (250, 200), (200, 220), (150, 230), (230, 240)])
    shine = '<path d="M110 180 q20 -36 64 -44" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>'
    leaf = (f'<path d="M268 168 C276 120 320 96 360 104 C350 146 312 170 268 168 Z" fill="#8fd07d" {LINE}/>'
            '<path d="M276 160 q34 -30 74 -50" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>')
    sx, sy = 286, 296
    slice_ = (f'<circle cx="{sx}" cy="{sy}" r="58" fill="#f8d64e" {LINE}/>'
              f'<circle cx="{sx}" cy="{sy}" r="46" fill="#fff6c2" stroke="#ffffff" stroke-width="3"/>'
              + "".join(
                  f'<path d="M{sx} {sy} L{sx + 40 * math.cos(math.radians(a - 22))} {sy + 40 * math.sin(math.radians(a - 22))} '
                  f'A40 40 0 0 1 {sx + 40 * math.cos(math.radians(a + 22))} {sy + 40 * math.sin(math.radians(a + 22))} Z" '
                  f'fill="#fbe27a" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/>' for a in range(0, 360, 60))
              + f'<circle cx="{sx}" cy="{sy}" r="5" fill="#ffffff"/>')
    return shadow(190, 300, 120, 10) + shadow(286, 362, 60, 7) + body + pores + shine + leaf + slice_ + sparkle(80, 100, 0.8)


def candle():
    """蠟燭: a candle with drips and a flame, on a little holder."""
    glow = '<circle cx="200" cy="96" r="76" fill="#fff1b8" opacity=".6"/>'
    holder = (f'<path d="M290 318 C338 312 346 352 300 350" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
              f'<path d="M290 318 C338 312 346 352 300 350" fill="none" stroke="#f6c453" stroke-width="9" stroke-linecap="round"/>'
              f'<ellipse cx="200" cy="334" rx="110" ry="26" fill="#f6c453" {LINE}/>'
              f'<ellipse cx="200" cy="326" rx="54" ry="12" fill="#f2b33a" {THIN}/>')
    body = f'<path d="M150 150 V322 C150 336 250 336 250 322 V150 Z" fill="#f9c4cf" {LINE}/>'
    top = (f'<path d="M150 150 C150 140 250 140 250 150 C250 160 248 172 244 176 C240 196 228 196 228 172 '
           f'C220 166 206 166 196 166 C194 206 176 210 176 168 C166 166 160 168 156 176 C156 192 150 192 150 176 Z" '
           f'fill="#fde0e6" {LINE}/>')
    shine = '<path d="M168 200 V300" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>'
    wick = f'<path d="M200 146 v-18" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    flame = ('<path d="M200 40 C226 74 232 108 200 128 C168 108 174 74 200 40 Z" fill="#f6c453" stroke="#f2a33a" stroke-width="4"/>'
             '<path d="M200 76 C212 92 212 112 200 120 C188 112 188 92 200 76 Z" fill="#fff6d6"/>')
    return glow + shadow(200, 362, 120, 8) + holder + body + top + shine + wick + flame + face(200, 254, 1.0) + sparkle(300, 80, 0.8)


def mouse():
    """老鼠: a small grey mouse, big round ears, long tail, with a bit of cheese."""
    grey = "#c9c9d2"
    tail = f'<path d="M290 300 C340 300 360 260 340 230 C326 210 300 220 310 240" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>' \
           f'<path d="M290 300 C340 300 360 260 340 230 C326 210 300 220 310 240" fill="none" stroke="#f3b6c2" stroke-width="5" stroke-linecap="round"/>'
    body = f'<path d="M150 330 C120 300 126 220 200 210 C270 204 310 260 300 310 C296 330 280 336 260 336 L170 336 C160 336 154 334 150 330 Z" fill="{grey}" {LINE}/>'
    belly = '<path d="M170 330 C160 290 180 250 214 250 C246 252 256 300 244 330 Z" fill="#ebebf0"/>'
    feet = f'<ellipse cx="180" cy="338" rx="22" ry="11" fill="#f3b6c2" {THIN}/><ellipse cx="252" cy="338" rx="22" ry="11" fill="#f3b6c2" {THIN}/>'
    ears = (f'<circle cx="118" cy="104" r="54" fill="{grey}" {LINE}/><circle cx="118" cy="104" r="34" fill="#f3b6c2"/>'
            f'<circle cx="286" cy="104" r="54" fill="{grey}" {LINE}/><circle cx="286" cy="104" r="34" fill="#f3b6c2"/>')
    head = f'<path d="M120 170 C120 110 160 96 202 96 C244 96 284 110 284 170 C284 216 246 244 202 246 C158 244 120 216 120 170 Z" fill="{grey}" {LINE}/>'
    snout = f'<ellipse cx="202" cy="200" rx="34" ry="24" fill="#ebebf0"/>'
    nose = f'<ellipse cx="202" cy="190" rx="11" ry="8" fill="#f48f9b" {THIN}/>'
    whiskers = (f'<path d="M168 198 l-52 -8 M168 208 l-50 8 M236 198 l52 -8 M236 208 l50 8" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
    eyes = "".join(f'<ellipse cx="{x}" cy="164" rx="8" ry="10" fill="{EYE}"/><circle cx="{x + 3}" cy="160" r="3" fill="#fff"/>' for x in (172, 232))
    blush = f'<ellipse cx="150" cy="196" rx="11" ry="7" fill="{BLUSH}" opacity=".75"/><ellipse cx="254" cy="196" rx="11" ry="7" fill="{BLUSH}" opacity=".75"/>'
    mouth = f'<path d="M194 206 q8 8 16 0" fill="none" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>'
    cheese = (f'<g transform="translate(78,312)">'
              f'<path d="M-36 30 L-36 0 L40 -24 L40 30 Z" fill="#f8d64e" {THIN}/>'
              f'<path d="M-36 0 L40 -24 L52 -14 L-24 10 Z" fill="#fbe27a" {THIN}/>'
              '<circle cx="-10" cy="14" r="6" fill="#e9bd38"/><circle cx="20" cy="2" r="5" fill="#e9bd38"/><circle cx="22" cy="20" r="4" fill="#e9bd38"/></g>')
    paws = f'<ellipse cx="190" cy="262" rx="13" ry="10" fill="#f3b6c2" {THIN}/><ellipse cx="226" cy="262" rx="13" ry="10" fill="#f3b6c2" {THIN}/>'
    return (shadow(210, 346, 120, 10) + tail + body + belly + feet + paws + ears + head + snout + whiskers
            + eyes + blush + nose + mouth + cheese)


def snake():
    """蛇: a friendly green snake, coiled, with its tongue out."""
    green, light = "#8fd07d", "#e6f5c8"
    coil3 = f'<ellipse cx="200" cy="320" rx="140" ry="40" fill="{green}" {LINE}/>'
    coil3b = f'<path d="M80 320 C100 340 300 340 320 320" fill="none" stroke="{light}" stroke-width="10" stroke-linecap="round"/>'
    coil2 = f'<ellipse cx="200" cy="276" rx="110" ry="36" fill="{green}" {LINE}/>'
    coil2b = f'<path d="M100 278 C120 298 280 298 300 278" fill="none" stroke="{light}" stroke-width="9" stroke-linecap="round"/>'
    tailtip = f'<path d="M318 330 C340 344 356 340 366 326 C350 330 338 326 330 318 Z" fill="{green}" {THIN}/>'
    neck_d = "M150 284 C140 250 150 222 176 210 C198 200 206 186 202 168"
    neck = (f'<path d="{neck_d}" fill="none" stroke="{INK}" stroke-width="58" stroke-linecap="round"/>'
            f'<path d="{neck_d}" fill="none" stroke="{green}" stroke-width="48" stroke-linecap="round"/>')
    neckb = f'<path d="M160 270 C154 246 162 228 184 216" fill="none" stroke="{light}" stroke-width="12" stroke-linecap="round"/>'
    head = f'<ellipse cx="206" cy="140" rx="74" ry="60" fill="{green}" {LINE}/>'
    spots = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#6db35f"/>' for x, y, r in
                    [(160, 108, 8), (184, 94, 6), (250, 106, 8), (120, 318, 9), (180, 326, 8), (250, 324, 9), (140, 270, 7), (270, 270, 7)])
    tongue = '<path d="M206 162 v18 l-9 10 M206 180 l9 10" fill="none" stroke="#e8504a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
    return (shadow(200, 360, 150, 10) + tailtip + coil3 + coil3b + neck + neckb + coil2 + coil2b + head + spots
            + face(206, 136, 1.0, mouth="") + tongue
            + f'<path d="M194 156 q12 10 24 0" fill="#5a4436" stroke="{EYE}" stroke-width="3.5" stroke-linejoin="round"/>' + sparkle(330, 90, 0.8))


def box():
    """盒子: a plain cardboard box with its lid lifted a little."""
    kraft, side, dark = "#e4b07c", "#c98f5e", "#7a5440"
    front = f'<path d="M80 200 L230 230 L230 350 L80 320 Z" fill="{kraft}" {LINE}/>'
    right = f'<path d="M230 230 L330 190 L330 310 L230 350 Z" fill="{side}" {LINE}/>'
    inside = f'<path d="M80 200 L230 230 L330 190 L180 166 Z" fill="{dark}" {LINE}/>'
    label = f'<path d="M108 262 L180 276 L180 306 L108 292 Z" fill="#fff8ef" {THIN}/>' \
            '<path d="M120 276 l46 9 M120 288 l32 6" stroke="#d9cbb9" stroke-width="4" stroke-linecap="round"/>'
    # lid: a slightly bigger, shallow box, lifted and tilted
    lid = (f'<g transform="rotate(-12 200 150)">'
           f'<path d="M66 140 L234 170 L234 196 L66 166 Z" fill="{kraft}" {LINE}/>'
           f'<path d="M234 170 L346 128 L346 154 L234 196 Z" fill="{side}" {LINE}/>'
           f'<path d="M66 140 L234 170 L346 128 L178 102 Z" fill="#efc493" {LINE}/>'
           '<path d="M120 132 L250 152" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>'
           '</g>')
    return shadow(205, 352, 150, 12) + right + front + inside + label + lid + sparkle(70, 90, 0.8)


def shaved_ice():
    """刨冰: a glass bowl of shaved ice with strawberry syrup, mango cubes and red beans."""
    mound = (f'<path d="M92 236 C86 160 140 104 200 102 C262 104 316 160 308 236 Z" fill="#fbfdff" {LINE}/>'
             '<path d="M126 196 q10 -40 40 -58 M232 132 q30 14 44 46" fill="none" stroke="#d9ecf8" stroke-width="7" stroke-linecap="round"/>')
    syrup = (f'<path d="M140 118 C170 100 236 98 262 120 C272 140 250 150 246 170 C240 186 226 170 222 190 C218 206 200 196 198 178 '
             f'C196 160 176 172 168 186 C160 198 146 186 150 168 C154 150 128 140 140 118 Z" fill="#f48f9b" {THIN}/>'
             '<path d="M170 118 q18 -8 40 -6" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>')
    mango = "".join(f'<rect x="{x}" y="{y}" width="30" height="28" rx="7" fill="#f6c453" stroke="{INK}" stroke-width="3.5" transform="rotate({r} {x + 15} {y + 14})"/>'
                    for x, y, r in [(108, 200, -12), (252, 196, 14), (186, 208, 4)])
    beans = "".join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="7" fill="#a0453f" stroke="{INK}" stroke-width="2.5"/>'
                    for x, y in [(160, 216), (230, 222), (146, 230), (274, 230), (210, 230)])
    bowl = (f'<path d="M70 232 H330 C326 300 270 336 200 336 C130 336 74 300 70 232 Z" fill="#cfe9fb" {LINE}/>'
            '<path d="M100 252 q20 50 70 64" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/>'
            f'<path d="M160 334 h80 v16 h-80 Z" fill="#a9d2f1" {THIN}/>')
    spoon = (f'<path d="M286 150 L338 64" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
             '<path d="M286 150 L338 64" stroke="#f9b7c6" stroke-width="6" stroke-linecap="round"/>')
    return shadow(200, 352, 110, 10) + spoon + mound + syrup + beans + mango + bowl + face(200, 284, 0.8) + sparkle(70, 110, 0.8) + sparkle(344, 200, 0.6, "#8fc3ea")


def panda():
    """熊貓: the painted panda friend."""
    return shadow(200, 352, 100, 12) + pet("panda-happy", 200, 364, 320)


ART = {
    "board-eraser": board_eraser, "scallion": scallion, "bamboo-shoot": bamboo_shoot, "plastic-bag": plastic_bag, "temple": temple, "fish-bone": fish_bone,
    "shaved-ice": shaved_ice, "panda": panda,
    "dad": dad, "grapes": grapes, "crab": crab, "hat": hat, "bee": bee, "pineapple": pineapple,
    "kite": kite, "cake": cake, "earth": earth, "spoon": spoon, "toast": toast, "pumpkin": pumpkin,
    "lemon": lemon, "candle": candle, "mouse": mouse, "snake": snake, "box": box,
}


def render(name):
    img = rasterize(svg_doc(ART[name]()))
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name + ".webp")
    img.save(path, "WEBP", quality=86, method=6)
    return path, img


if __name__ == "__main__":
    args = list(sys.argv[1:])
    sheet_path = None
    if "--sheet" in args:
        at = args.index("--sheet")
        sheet_path = args[at + 1]
        del args[at:at + 2]
    done = []
    for n in args or list(ART):
        p, img = render(n)
        done.append((n, img))
        print(p, os.path.getsize(p), "bytes")
    if sheet_path:
        sheet(done, sheet_path, {})
