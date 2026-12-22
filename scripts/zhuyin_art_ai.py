#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part ai.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_ai.py                  # every picture in this part
    python3 scripts/zhuyin_art_ai.py crab             # one picture
    python3 scripts/zhuyin_art_ai.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _rng(seed):
    """A tiny repeatable random stream, so every render draws the same picture."""
    state = [seed]

    def nxt():
        state[0] = (state[0] * 1103515245 + 12345) % 2147483648
        return state[0] / 2147483648
    return nxt


def limb(d, w, col):
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 7}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


def kid_head(x, y, s=1.0, hair="#5a4436", girl=False):
    out = []
    if girl:
        out.append(f'<circle cx="{x - 44 * s}" cy="{y - 6 * s}" r="{16 * s}" fill="{hair}" {THIN}/>'
                   f'<circle cx="{x + 44 * s}" cy="{y - 6 * s}" r="{16 * s}" fill="{hair}" {THIN}/>')
    out.append(f'<circle cx="{x}" cy="{y}" r="{40 * s}" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M{x - 40 * s} {y - 4 * s} Q{x - 42 * s} {y - 46 * s} {x} {y - 44 * s} '
               f'Q{x + 42 * s} {y - 46 * s} {x + 40 * s} {y - 4 * s} Q{x + 22 * s} {y - 26 * s} {x - 4 * s} {y - 20 * s} '
               f'Q{x - 24 * s} {y - 26 * s} {x - 40 * s} {y - 4 * s} Z" fill="{hair}" {THIN}/>')
    out.append(face(x, y + 8 * s, 0.56 * s))
    return "".join(out)


# ---------- ㄕ ----------

def sand():
    """沙子: a pale yellow pile of sand with a handprint, more sand pouring from a hand."""
    r = _rng(7)
    pile = ('M34 344 C70 330 100 254 150 206 C182 176 232 172 264 204 C302 242 330 322 368 344 Z')
    grains = []
    for _ in range(110):
        y = 200 + r() * 140
        half = (y - 186) * 1.05
        x = 205 + (r() * 2 - 1) * half
        grains.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{1.8 + r() * 1.8:.1f}" fill="#d2a55e" opacity=".75"/>')
    hand_print = ('<g transform="translate(232,286) rotate(10)" fill="#e2b56c">'
                  '<ellipse cx="0" cy="0" rx="26" ry="30"/>'
                  '<ellipse cx="-36" cy="-4" rx="8" ry="16" transform="rotate(-40 -36 -4)"/>'
                  '<ellipse cx="-17" cy="-46" rx="7" ry="17"/><ellipse cx="0" cy="-52" rx="7" ry="18"/>'
                  '<ellipse cx="17" cy="-47" rx="7" ry="17"/><ellipse cx="31" cy="-34" rx="6" ry="14" transform="rotate(20 31 -34)"/>'
                  '</g>')
    hand = (f'<path d="M372 34 L306 74" stroke="{INK}" stroke-width="44" stroke-linecap="round"/>'
            '<path d="M372 34 L306 74" stroke="#8fc3ea" stroke-width="36" stroke-linecap="round"/>'
            f'<path d="M300 60 q-36 2 -46 30 q-4 14 10 18 q-4 12 10 14 q6 10 20 4 q14 4 22 -10 q14 -18 8 -40 q-8 -18 -24 -16 Z" fill="{SKIN}" {LINE}/>'
            '<path d="M266 106 q8 -6 14 -2 M276 120 q8 -6 14 -2" fill="none" stroke="#d9a989" stroke-width="3" stroke-linecap="round"/>')
    stream = "".join(f'<circle cx="{264 - i * 4 + (i % 2) * 5:.1f}" cy="{122 + i * 9}" r="{3.2 - (i % 3) * 0.5:.1f}" fill="#e2b56c"/>'
                     for i in range(8))
    loose = "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#e2b56c"/>' for x, y in [(60, 352), (78, 358), (330, 356), (350, 350), (100, 360)])
    return (shadow(200, 346, 170, 12) + f'<path d="{pile}" fill="#f6dc9e" {LINE}/>'
            + '<path d="M150 214 C176 192 214 186 240 200 C214 206 182 222 160 250 Z" fill="#fff1c9" opacity=".9"/>'
            + '<path d="M268 214 C300 250 326 316 360 340 L300 340 C300 300 290 250 268 214 Z" fill="#e9c47f" opacity=".7"/>'
            + "".join(grains) + hand_print + f'<path d="{pile}" fill="none" {LINE}/>' + loose + stream + hand
            + sparkle(70, 120, 0.8) + sparkle(130, 70, 0.6, "#f6dc9e"))


def bookmark():
    """書籤: a closed book with a pink bookmark card and its tassel sticking out of the top."""
    card = (f'<path d="M190 150 V62 Q190 44 208 44 H244 Q262 44 262 62 V150 Z" fill="#f9b7c6" {LINE}/>'
            f'<circle cx="226" cy="64" r="7" fill="#fff" {THIN}/>'
            '<path d="M226 112 c-14 -12 -20 -22 -12 -30 c6 -6 12 -2 12 4 c0 -6 6 -10 12 -4 c8 8 2 18 -12 30 Z" fill="#e8504a"/>'
            '<path d="M200 70 v26" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>')
    tassel = (f'<path d="M226 64 Q290 20 312 96" fill="none" stroke="#e8504a" stroke-width="5" stroke-linecap="round"/>'
              f'<circle cx="312" cy="98" r="9" fill="#f6c453" {THIN}/>'
              f'<path d="M304 104 L296 160 Q312 168 328 160 L320 104 Z" fill="#f6c453" {THIN}/>'
              '<path d="M306 116 l-4 40 M312 116 v42 M318 116 l4 40" stroke="#d99a2b" stroke-width="2.5"/>')
    book = (f'<rect x="96" y="128" width="210" height="232" rx="10" fill="#fffaf0" {LINE}/>'
            '<path d="M296 140 V348 M288 140 V348" stroke="#e6d6c3" stroke-width="3"/>'
            f'<path d="M96 124 H286 Q296 124 296 134 V354 Q296 362 286 362 H96 Z" fill="#7fb6e3" {LINE}/>'
            f'<rect x="96" y="124" width="30" height="238" fill="#5f97c8" {LINE}/>'
            f'<rect x="150" y="160" width="122" height="88" rx="10" fill="#ffffff" {THIN}/>'
            '<circle cx="186" cy="190" r="14" fill="#f6c453"/>'
            '<path d="M158 240 L196 206 L222 228 L240 212 L266 240 Z" fill="#9ed28c"/>'
            '<path d="M152 282 h110 M152 304 h80" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".9"/>')
    return (shadow(200, 362, 130, 10) + card + tassel + book + sparkle(70, 80, 0.8) + sparkle(346, 250, 0.6, "#f9b7c6"))


def longevity_peach_bun():
    """壽桃: three white peach-shaped steamed buns with pink tips and green leaves on a red plate."""
    defs = ('<defs><radialGradient id="pk" cx="50%" cy="0%" r="80%">'
            '<stop offset="0" stop-color="#f27d9b"/><stop offset=".45" stop-color="#fbc4d1"/>'
            '<stop offset=".85" stop-color="#fff7ee"/></radialGradient></defs>')

    def bun(x, y, s, smile=False):
        d = ('M0 62 C-64 62 -74 2 -52 -30 C-38 -52 -14 -62 0 -82 C14 -62 38 -52 52 -30 C74 2 64 62 0 62 Z')
        leaves = (f'<path d="M-6 58 C-30 70 -66 64 -78 46 C-56 38 -26 42 -6 58 Z" fill="#8fd07d" {THIN}/>'
                  f'<path d="M6 58 C30 70 66 64 78 46 C56 38 26 42 6 58 Z" fill="#7cc36c" {THIN}/>'
                  '<path d="M-14 58 L-60 48 M14 58 L60 48" stroke="#5aa24c" stroke-width="2.5"/>')
        g = (f'<g transform="translate({x},{y}) scale({s})">' + leaves
             + f'<path d="{d}" fill="url(#pk)" {LINE}/>'
             + '<path d="M0 -78 C-10 -36 -8 18 2 58" fill="none" stroke="#eaa3b3" stroke-width="4" stroke-linecap="round"/>'
             + '<path d="M-40 -16 q-8 20 0 40" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>')
        if smile:
            g += face(20, 6, 0.6)
        return g + '</g>'
    plate = (f'<ellipse cx="200" cy="318" rx="172" ry="44" fill="#e8504a" {LINE}/>'
             '<ellipse cx="200" cy="310" rx="140" ry="28" fill="#f26a5f"/>'
             '<ellipse cx="200" cy="318" rx="158" ry="36" fill="none" stroke="#f6c453" stroke-width="4"/>')
    steam = ('<path d="M150 70 q-12 -14 0 -28 q12 -14 0 -28 M250 70 q-12 -14 0 -28 q12 -14 0 -28" fill="none" '
             'stroke="#c9b8a6" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
    return (defs + shadow(200, 352, 170, 10) + plate + bun(200, 186, 0.95) + bun(128, 262, 0.95)
            + bun(272, 262, 0.95, smile=True) + steam + sparkle(60, 120, 0.8) + sparkle(346, 120, 0.7, "#f9b7c6"))


def sesame_flatbread():
    """燒餅: two golden oval baked flatbreads stacked, thick flaky edges, tops covered in sesame seeds."""
    def flat(x, y, ang, rx, ry, seed):
        r = _rng(seed)
        seeds = []
        for _ in range(44):
            a = r() * math.tau
            rr = math.sqrt(r()) * 0.84
            sx = rr * rx * math.cos(a)
            sy = rr * ry * math.sin(a)
            seeds.append(f'<ellipse cx="{sx:.1f}" cy="{sy:.1f}" rx="6.5" ry="3.8" transform="rotate({r() * 180:.0f} {sx:.1f} {sy:.1f})" '
                         'fill="#fffaf0" stroke="#c99a5e" stroke-width="1.5"/>')
        side = (f'<path d="M{-rx} 0 V22 A{rx} {ry} 0 0 0 {rx} 22 V0 Z" fill="#f6dcae" {LINE}/>'
                f'<path d="M{-rx + 4} 9 A{rx} {ry} 0 0 0 {rx - 4} 9 M{-rx + 4} 16 A{rx} {ry} 0 0 0 {rx - 4} 16" '
                'fill="none" stroke="#d8a868" stroke-width="2.5"/>')
        return (f'<g transform="translate({x},{y}) rotate({ang})">' + side
                + f'<ellipse cx="0" cy="0" rx="{rx}" ry="{ry}" fill="#e9a95c" {LINE}/>'
                + f'<ellipse cx="-12" cy="-6" rx="{rx - 30}" ry="{ry - 20}" fill="#f2c27a" opacity=".8"/>'
                + "".join(seeds) + '</g>')
    crumbs = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f2bd6e" {THIN}/>' for x, y, r in [(64, 330, 6), (86, 344, 4), (340, 340, 5)])
    return (shadow(200, 346, 168, 12) + flat(236, 262, 6, 118, 62, 5) + flat(172, 166, -8, 132, 72, 21)
            + crumbs + sparkle(352, 96, 0.8) + sparkle(60, 250, 0.6))


def branch():
    """樹枝: one bare brown tree branch with a few forks and buds."""
    segs = [("M54 330 Q120 270 190 220", 28), ("M190 220 Q260 170 340 82", 20),
            ("M150 252 Q150 190 118 140", 14), ("M118 140 Q104 110 112 80", 9),
            ("M236 186 Q290 190 330 222", 13), ("M300 120 Q330 132 352 130", 9),
            ("M126 160 Q90 150 70 120", 8), ("M300 206 Q314 236 340 250", 7)]
    out = [limb(d, w, "#b8845a") for d, w in segs]
    out.append('<path d="M70 312 Q120 268 180 226" fill="none" stroke="#d9a877" stroke-width="7" stroke-linecap="round" opacity=".8"/>')
    out.append('<path d="M100 300 q10 -4 14 -14 M150 262 q8 -2 10 -10 M240 190 q8 -2 10 -10" fill="none" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round"/>')
    for x, y in [(340, 82), (112, 80), (70, 120), (352, 130), (330, 222), (340, 250)]:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="9" fill="#a46e48" {THIN}/>')
    return shadow(200, 344, 150, 9) + "".join(out) + sparkle(250, 300, 0.8) + sparkle(70, 60, 0.6, "#8fd07d")


def crossroads():
    """十字路口: two roads crossing seen from above, zebra crossings on each side and two small cars."""
    ground = f'<rect x="34" y="34" width="332" height="332" rx="24" fill="#bfe3a0" {THIN}/>'
    roads = ('<path d="M152 34 H248 V152 H366 V248 H248 V366 H152 V248 H34 V152 H152 Z" fill="#8d929e"/>')
    edges = ('<path d="M152 34 V152 H34 M248 34 V152 H366 M152 366 V248 H34 M248 366 V248 H366" fill="none" '
             'stroke="#e8e2d6" stroke-width="7"/>')
    dash = ('<path d="M200 40 V130 M200 270 V360 M40 200 H130 M270 200 H360" stroke="#f6c453" stroke-width="5" '
            'stroke-dasharray="16 12"/>')
    zebra = []
    for i in range(6):
        o = 160 + i * 14
        zebra.append(f'<rect x="{o}" y="132" width="8" height="18" fill="#fff"/><rect x="{o}" y="250" width="8" height="18" fill="#fff"/>'
                     f'<rect x="132" y="{o}" width="18" height="8" fill="#fff"/><rect x="250" y="{o}" width="18" height="8" fill="#fff"/>')

    def car(x, y, ang, col):
        return (f'<g transform="translate({x},{y}) rotate({ang})">'
                f'<rect x="-17" y="-30" width="34" height="60" rx="11" fill="{col}" {THIN}/>'
                '<rect x="-12" y="-16" width="24" height="12" rx="3" fill="#dff1fb"/>'
                '<rect x="-12" y="10" width="24" height="9" rx="3" fill="#dff1fb"/></g>')
    trees = "".join(f'<circle cx="{x}" cy="{y}" r="24" fill="#8fd07d" {THIN}/><circle cx="{x - 6}" cy="{y - 7}" r="8" fill="#b6e3a3"/>'
                    for x, y in [(84, 84), (316, 84), (84, 316), (316, 316)])
    frame = '<path d="M34 58 Q34 34 58 34 H342 Q366 34 366 58 V342 Q366 366 342 366 H58 Q34 366 34 342 Z" fill="none" ' + THIN + '/>'
    return (ground + roads + edges + dash + "".join(zebra) + trees
            + car(176, 300, 0, "#e8504a") + car(306, 224, 90, "#7fb6e3") + frame)


def test_tube():
    """試管: three glass test tubes with coloured liquid standing in a wooden rack, bubbles rising."""
    def tube(x, col, level):
        return (f'<path d="M{x - 20} 70 V292 Q{x - 20} 316 {x} 316 Q{x + 20} 316 {x + 20} 292 V70" fill="#eef7fb" {LINE}/>'
                f'<path d="M{x - 17} {level} Q{x} {level - 6} {x + 17} {level} V292 Q{x + 17} 312 {x} 312 Q{x - 17} 312 {x - 17} 292 Z" fill="{col}"/>'
                f'<path d="M{x - 20} 70 V292 Q{x - 20} 316 {x} 316 Q{x + 20} 316 {x + 20} 292 V70" fill="none" {LINE}/>'
                f'<rect x="{x - 26}" y="62" width="52" height="12" rx="6" fill="#eef7fb" {THIN}/>'
                f'<path d="M{x - 10} 96 V160" stroke="#fff" stroke-width="6" stroke-linecap="round"/>')
    back = (f'<rect x="78" y="300" width="244" height="40" rx="8" fill="#d9a877" {LINE}/>'
            f'<rect x="78" y="170" width="16" height="140" rx="4" fill="#c4935f" {THIN}/>'
            f'<rect x="306" y="170" width="16" height="140" rx="4" fill="#c4935f" {THIN}/>')
    bar = f'<rect x="66" y="176" width="268" height="28" rx="8" fill="#e8b98a" {LINE}/>'
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity=".85" stroke="#c6dfe9" stroke-width="2"/>'
                      for x, y, r in [(126, 250, 6), (134, 226, 4), (206, 274, 5), (196, 246, 4), (272, 268, 5), (280, 246, 3)])
    pop = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#c7f0c0" {THIN}/>' for x, y, r in [(206, 46, 9), (226, 24, 6), (188, 26, 5)])
    return (shadow(200, 352, 150, 10) + back + tube(130, "#f48f9b", 220) + tube(200, "#8fd07d", 160) + tube(270, "#8fc3ea", 200)
            + bubbles + bar + pop + sparkle(56, 110, 0.8) + sparkle(348, 110, 0.7, "#8fc3ea"))


# ---------- ㄖ ----------

def walking_kid(x, y, s, shirt="#f6c453", pants="#6fa2d8"):
    """A child walking to the right; x, y is between the feet."""
    out = [f'<g transform="translate({x},{y}) scale({s})">']
    out.append(limb("M-10 -82 L-32 -10", 18, SKIN) + limb("M10 -82 L28 -8", 18, SKIN))
    out.append(f'<ellipse cx="-36" cy="-4" rx="18" ry="9" fill="#e8504a" {THIN}/><ellipse cx="34" cy="-2" rx="18" ry="9" fill="#e8504a" {THIN}/>')
    out.append(limb("M-34 -146 Q-56 -116 -50 -90", 15, SKIN))
    out.append(f'<path d="M-34 -84 H34 L36 -58 H-36 Z" fill="{pants}" {LINE}/>')
    out.append(f'<path d="M-38 -152 Q0 -166 38 -152 L34 -80 H-34 Z" fill="{shirt}" {LINE}/>')
    out.append(limb("M34 -146 Q58 -124 62 -98", 15, SKIN))
    out.append(kid_head(0, -196, 1.0))
    out.append('</g>')
    return "".join(out)


def sidewalk():
    """人行道: a child walking along a tiled sidewalk beside a road with a car, trees behind."""
    trees = "".join(f'<rect x="{x - 7}" y="112" width="14" height="66" fill="#b8845a" {THIN}/>'
                    f'<circle cx="{x}" cy="98" r="36" fill="#8fd07d" {THIN}/><circle cx="{x - 10}" cy="88" r="12" fill="#b6e3a3"/>'
                    for x in (80, 320))
    grass = f'<path d="M30 164 H370 V184 H30 Z" fill="#a8d98c" {THIN}/>'
    top, bot, vy = 184, 288, -360
    walk = [f'<path d="M30 {top} H370 V{bot} H30 Z" fill="#f3dcc6" {LINE}/>',
            f'<clipPath id="sw"><rect x="30" y="{top}" width="340" height="{bot - top}"/></clipPath><g clip-path="url(#sw)">']
    for yy in (200, 220, 244, 270):
        walk.append(f'<path d="M30 {yy} H370" stroke="#d9b99a" stroke-width="3"/>')
    k = (top - vy) / (bot - vy)
    for xb in range(-160, 600, 52):
        xt = 200 + (xb - 200) * k
        walk.append(f'<path d="M{xb} {bot} L{xt:.1f} {top}" stroke="#d9b99a" stroke-width="3"/>')
    walk.append('</g>')
    curb = f'<path d="M30 288 H370 V304 H30 Z" fill="#c9ccd4" {THIN}/>'
    road = (f'<path d="M30 304 H370 V350 Q370 372 348 372 H52 Q30 372 30 350 Z" fill="#8d929e" {LINE}/>'
            '<path d="M40 342 H370" stroke="#fff" stroke-width="5" stroke-dasharray="26 18"/>')
    car = (f'<g transform="translate(290,332)">'
           f'<path d="M-62 14 V-8 Q-60 -20 -44 -22 L-28 -40 Q-22 -46 -12 -46 H26 Q36 -46 42 -38 L54 -22 Q66 -20 66 -6 V14 Z" fill="#e8504a" {THIN}/>'
           '<path d="M-22 -24 L-12 -38 H6 V-24 Z M14 -24 V-38 H28 L38 -24 Z" fill="#dff1fb"/>'
           f'<circle cx="-36" cy="16" r="11" fill="#5f6475" {THIN}/><circle cx="40" cy="16" r="11" fill="#5f6475" {THIN}/></g>')
    return (trees + grass + "".join(walk) + curb + road + car + shadow(150, 262, 40, 6) + walking_kid(150, 262, 0.78)
            + sparkle(200, 60, 0.7))


def pork_floss():
    """肉鬆: a bowl heaped with fluffy golden pork floss, a spoon dipped in."""
    r = _rng(33)
    cx, cy, rx, ry = 200, 240, 128, 120
    pts = []
    n = 16
    for i in range(n + 1):
        a = math.pi - math.pi * i / n
        pts.append((cx + rx * math.cos(a), cy - ry * math.sin(a) * (0.95 if i % 2 else 1.0)))
    d = f"M{pts[0][0]:.1f} {pts[0][1]:.1f} "
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        ox, oy = (mx - cx) * 0.16, (my - cy) * 0.16
        d += f"Q{mx + ox:.1f} {my + oy:.1f} {x1:.1f} {y1:.1f} "
    d += "Z"
    fluff = []
    for _ in range(230):
        a = r() * math.pi
        rr = math.sqrt(r()) * 0.92
        x = cx + rx * rr * math.cos(a)
        y = cy - ry * rr * math.sin(a) + 4
        col = ("#c98a3e", "#fbe1a8", "#e0a24f", "#fff0cc")[int(r() * 4)]
        L = 10 + r() * 14
        t = r() * math.tau
        ex, ey = L * math.cos(t), L * math.sin(t)
        fluff.append(f'<path d="M{x:.1f} {y:.1f} c{ex / 3 - ey / 3:.1f} {ey / 3 + ex / 3:.1f} {2 * ex / 3 + ey / 3:.1f} {2 * ey / 3 - ex / 3:.1f} {ex:.1f} {ey:.1f}" '
                     f'fill="none" stroke="{col}" stroke-width="2.4" stroke-linecap="round"/>')
    bowl = (f'<path d="M58 232 H342 Q336 318 252 338 H148 Q64 318 58 232 Z" fill="#ffffff" {LINE}/>'
            '<path d="M66 252 H334" stroke="#7fb6e3" stroke-width="7"/>'
            '<path d="M110 290 q10 -12 20 0 q10 12 20 0 M250 290 q10 -12 20 0 q10 12 20 0" fill="none" stroke="#7fb6e3" stroke-width="4" stroke-linecap="round"/>'
            f'<rect x="160" y="334" width="80" height="18" rx="6" fill="#ffffff" {THIN}/>')
    spoon = (f'<g transform="translate(296,140) rotate(38)">'
             f'<rect x="-11" y="-126" width="22" height="110" rx="10" fill="#ffffff" {LINE}/>'
             f'<path d="M-30 -20 Q-30 18 0 22 Q30 18 30 -20 Q0 -30 -30 -20 Z" fill="#ffffff" {LINE}/>'
             '<path d="M-4 -116 V-30" stroke="#7fb6e3" stroke-width="4" stroke-linecap="round"/></g>')
    return (shadow(200, 352, 140, 10) + spoon + f'<path d="{d}" fill="#ecbd70" {LINE}/>' + "".join(fluff)
            + bowl + sparkle(60, 110, 0.8) + sparkle(352, 300, 0.7))


def hot_water_bottle():
    """熱水袋: a wide flat red rubber hot-water bottle with diagonal ribs and a stopper, warm wavy heat rising."""
    body = ('M100 140 Q100 120 122 118 L170 112 V88 H230 V112 L278 118 Q300 120 300 140 L312 316 Q314 352 280 352 '
            'H120 Q86 352 88 316 Z')
    clip = f'<defs><clipPath id="hwb"><path d="{body}"/></clipPath></defs>'
    ribs = "".join(f'<path d="M{x} 100 l-120 260" stroke="#c43c3a" stroke-width="5" stroke-linecap="round"/>'
                   for x in range(110, 460, 22))
    panel = f'<rect x="136" y="168" width="128" height="136" rx="26" fill="#ee5d55" {THIN}/>'
    cap = (f'<rect x="162" y="56" width="76" height="38" rx="12" fill="#f6c453" {LINE}/>'
           '<path d="M178 62 V88 M193 62 V88 M208 62 V88 M223 62 V88" stroke="#d99a2b" stroke-width="3"/>')
    heat = "".join(f'<path d="M{x} {y} q-12 -14 0 -28 q12 -14 0 -28 q-12 -14 0 -28" fill="none" stroke="#f6a623" '
                   f'stroke-width="7" stroke-linecap="round" opacity=".9"/>' for x, y in [(62, 200), (338, 200), (352, 330)])
    hearts = "".join(f'<path transform="translate({x},{y}) scale({k})" d="M0 10 c-14 -10 -18 -18 -11 -24 c5 -4 11 -1 11 4 c0 -5 6 -8 11 -4 c7 6 3 14 -11 24 Z" fill="#f48f9b"/>'
                     for x, y, k in [(52, 300, 1.0), (330, 70, 0.9)])
    return (clip + shadow(200, 360, 130, 10) + heat + hearts + '<g transform="rotate(-8 200 230)">'
            + f'<path d="{body}" fill="#e8504a" {LINE}/>'
            + f'<g clip-path="url(#hwb)">{ribs}</g>' + panel + f'<path d="{body}" fill="none" {LINE}/>' + cap
            + face(200, 228, 0.95, mouth="open")
            + '<path d="M152 190 q-4 30 0 60" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>'
            + '</g>')


def cork():
    """軟木塞: a cork popping out of a green glass bottle, a second cork lying in front showing its spotty end."""
    def spots(cx, cy, w, h, seed):
        r = _rng(seed)
        return "".join(f'<ellipse cx="{cx + (r() - .5) * w:.1f}" cy="{cy + (r() - .5) * h:.1f}" rx="{2 + r() * 3:.1f}" ry="{1.5 + r() * 2:.1f}" fill="#b8874f" opacity=".8"/>'
                       for _ in range(16))
    bx = 246
    bottle = (f'<path d="M{bx - 22} 150 V206 Q{bx - 22} 230 {bx - 56} 248 Q{bx - 90} 264 {bx - 90} 300 V346 Q{bx - 90} 362 {bx - 74} 362 '
              f'H{bx + 74} Q{bx + 90} 362 {bx + 90} 346 V300 Q{bx + 90} 264 {bx + 56} 248 Q{bx + 22} 230 {bx + 22} 206 V150 Z" fill="#8fd0a8" {LINE}/>'
              f'<path d="M{bx - 66} 288 V336" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>'
              f'<rect x="{bx - 60}" y="290" width="120" height="44" rx="8" fill="#fff8ec" {THIN}/>'
              f'<path d="M{bx - 40} 306 h80 M{bx - 30} 320 h60" stroke="#e8b98a" stroke-width="5" stroke-linecap="round"/>')
    neck_glass = f'<rect x="{bx - 22}" y="150" width="44" height="58" fill="#bfe8cf" opacity=".55"/>'
    top_cork = (f'<g transform="rotate(-10 {bx} 140)"><rect x="{bx - 21}" y="84" width="42" height="96" rx="6" fill="#dcb787" {LINE}/>'
                f'<ellipse cx="{bx}" cy="86" rx="21" ry="7" fill="#e9c99c" {THIN}/>'
                + spots(bx, 130, 34, 80, 3) + '</g>')
    pop = (f'<path d="M{bx - 50} 60 l-18 -14 M{bx} 44 v-20 M{bx + 46} 58 l18 -14" stroke="#f6a623" stroke-width="6" stroke-linecap="round"/>')
    neck_line = (f'<path d="M{bx - 22} 150 V206 M{bx + 22} 150 V206" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
                 f'<rect x="{bx - 28}" y="146" width="56" height="12" rx="5" fill="#a9dcbb" {THIN}/>')
    lying = (f'<path d="M70 274 H150 A22 34 0 0 1 150 342 H70 Z" fill="#dcb787" {LINE}/>'
             + spots(112, 308, 60, 54, 9) +
             f'<ellipse cx="70" cy="308" rx="22" ry="34" fill="#ecd0a6" {LINE}/>'
             + spots(70, 308, 26, 46, 11))
    return (shadow(220, 364, 160, 10) + bottle + top_cork + neck_glass + neck_line + pop + lying
            + face(bx, 120, 0.55) + sparkle(70, 90, 0.8) + sparkle(350, 150, 0.7))


def satellite():
    """人造衛星: a satellite with two blue solar panels and a dish, circling a small Earth on a dotted orbit."""
    earth = (f'<circle cx="96" cy="292" r="66" fill="#7fb6e3" {LINE}/>'
             '<path d="M52 256 q24 -14 40 4 q10 20 -10 30 q-20 4 -24 22 q-18 -10 -16 -30 q2 -16 10 -26 Z" fill="#8fd07d"/>'
             '<path d="M116 300 q20 -10 34 6 q4 20 -16 30 q-20 6 -26 -10 q0 -14 8 -26 Z" fill="#8fd07d"/>'
             f'<circle cx="96" cy="292" r="66" fill="none" {LINE}/>'
             '<path d="M58 252 q10 -14 26 -18" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>')
    orbit = '<ellipse cx="190" cy="230" rx="178" ry="78" transform="rotate(-24 190 230)" fill="none" stroke="#a993d6" stroke-width="4" stroke-dasharray="10 10"/>'

    def panel(x):
        grid = "".join(f'<path d="M{x + i * 26} -30 V30" stroke="#dce8fb" stroke-width="3"/>' for i in range(1, 4))
        return (f'<rect x="{x}" y="-32" width="104" height="64" rx="6" fill="#5b7bd5" {LINE}/>' + grid
                + f'<path d="M{x} 0 H{x + 104}" stroke="#dce8fb" stroke-width="3"/>')
    sat = (f'<g transform="translate(236,150) rotate(-22)">'
           f'<path d="M-140 0 H140" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
           '<path d="M-140 0 H140" stroke="#c9ccd4" stroke-width="5"/>'
           + panel(-156) + panel(52) +
           f'<rect x="-38" y="-46" width="76" height="92" rx="12" fill="#f6c453" {LINE}/>'
           '<path d="M-28 -20 h56 M-28 20 h56" stroke="#e0a83a" stroke-width="3"/>'
           f'<path d="M-8 -46 L-14 -66 M8 -46 L14 -66" stroke="{INK}" stroke-width="4"/>'
           f'<path d="M-30 -92 Q0 -58 30 -92 Z" fill="#ffffff" {LINE}/>'
           f'<path d="M0 -78 V-104" stroke="{INK}" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-106" r="5" fill="#e8504a"/>'
           + face(0, 2, 0.6) + '</g>')
    stars = sparkle(60, 80, 0.8) + sparkle(340, 300, 0.8, "#c9b8ea") + sparkle(220, 340, 0.6)
    return orbit + earth + sat + stars


def runbing_roll():
    """潤餅: a soft white Taiwanese spring roll cut in two, both cut ends showing colourful vegetables, egg and peanut powder."""
    def piece(x, y, s, seed):
        r = _rng(seed)
        body = (f'<path d="M-62 -40 L40 -96 A70 70 0 0 1 104 16 L0 70 Z" fill="#fbf3e2" {LINE}/>'
                '<path d="M-20 -60 L70 -104 M10 54 L96 10" stroke="#eadcc0" stroke-width="3"/>'
                '<path d="M30 -60 q20 10 40 0 M40 -30 q20 10 40 0" fill="none" stroke="#b6dca0" stroke-width="6" stroke-linecap="round" opacity=".6"/>')
        bits = []
        for col, n in [("#8fd07d", 10), ("#f6c453", 7), ("#f39a5b", 7), ("#c98a5e", 6), ("#ffffff", 5)]:
            for _ in range(n):
                a = r() * math.tau
                rr = math.sqrt(r()) * 44
                bx, by = rr * math.cos(a), rr * math.sin(a)
                bits.append(f'<rect x="{bx - 9:.1f}" y="{by - 3.5:.1f}" width="18" height="7" rx="3.5" fill="{col}" '
                            f'transform="rotate({r() * 180:.0f} {bx:.1f} {by:.1f})"/>')
        powder = "".join(f'<circle cx="{(r() - .5) * 80:.1f}" cy="{(r() - .5) * 80:.1f}" r="2.4" fill="#d9a35f"/>' for _ in range(26))
        end = (f'<circle cx="0" cy="0" r="70" fill="#fbf3e2" {LINE}/>'
               '<circle cx="0" cy="0" r="56" fill="#9ed28c"/>' + "".join(bits) + powder
               + '<circle cx="0" cy="0" r="56" fill="none" stroke="#eadcc0" stroke-width="4"/>')
        return f'<g transform="translate({x},{y}) scale({s})">' + body + end + '</g>'
    plate = (f'<ellipse cx="200" cy="312" rx="176" ry="50" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="312" rx="146" ry="36" fill="none" stroke="#bcd7f5" stroke-width="5"/>')
    return (shadow(200, 352, 170, 10) + plate + piece(232, 198, 0.95, 4) + piece(122, 262, 1.0, 8)
            + sparkle(352, 80, 0.8) + sparkle(56, 120, 0.7, "#8fd07d"))


def fluorescent_lamp():
    """日光燈: a long white fluorescent tube under its ceiling batten, bright light falling below."""
    ceiling = f'<rect x="26" y="40" width="348" height="30" rx="8" fill="#e6dfd6" {THIN}/>'
    batten = f'<rect x="44" y="66" width="312" height="30" rx="8" fill="#ffffff" {LINE}/>'
    glow = ('<path d="M56 150 H344 L384 370 H16 Z" fill="#fff3b0" opacity=".55"/>'
            '<path d="M90 150 H310 L336 350 H64 Z" fill="#fff8d6" opacity=".7"/>')
    rays = ''.join(f'<path d="M{x} 176 L{x + (x - 200) * 0.4:.0f} {300}" stroke="#ffd36b" stroke-width="8" stroke-linecap="round" opacity=".85"/>'
                   for x in (80, 140, 200, 260, 320))
    tube = (f'<rect x="64" y="104" width="272" height="50" rx="25" fill="#fffdf2" {LINE}/>'
            '<path d="M88 118 H312" stroke="#fff" stroke-width="9" stroke-linecap="round"/>'
            f'<rect x="42" y="106" width="30" height="46" rx="8" fill="#c9ccd4" {THIN}/>'
            f'<rect x="328" y="106" width="30" height="46" rx="8" fill="#c9ccd4" {THIN}/>'
            f'<path d="M50 96 V106 M64 96 V106 M336 96 V106 M350 96 V106" stroke="{INK}" stroke-width="4"/>')
    halo = '<rect x="48" y="90" width="304" height="78" rx="39" fill="#fff3b0" opacity=".9"/>'
    return (glow + rays + ceiling + batten + halo + tube + face(200, 124, 0.62)
            + sparkle(60, 240, 0.8) + sparkle(340, 260, 0.9) + sparkle(200, 340, 0.7))


def judo_kid(x, y, s, flip, belt, gi="#ffffff", lap="#d9cdbd"):
    sx = -s if flip else s
    out = [f'<g transform="translate({x},{y}) scale({sx},{s})">']
    out.append(limb("M-16 -84 L-46 -8", 24, gi) + limb("M16 -84 L38 -8", 24, gi))
    out.append(f'<ellipse cx="-52" cy="-2" rx="16" ry="8" fill="{SKIN}" {THIN}/><ellipse cx="44" cy="-2" rx="16" ry="8" fill="{SKIN}" {THIN}/>')
    out.append(limb("M-30 -160 Q40 -176 104 -158", 20, gi))
    out.append(f'<path d="M-42 -168 Q0 -184 42 -168 L46 -84 H-46 Z" fill="{gi}" {LINE}/>')
    out.append(f'<path d="M-22 -176 L18 -112 M22 -176 L-6 -132" fill="none" stroke="{lap}" stroke-width="7" stroke-linecap="round"/>')
    out.append(f'<rect x="-48" y="-100" width="96" height="16" rx="4" fill="{belt}" {THIN}/>'
               f'<path d="M4 -92 l-12 26 M10 -92 l8 26" stroke="{belt}" stroke-width="9" stroke-linecap="round"/>')
    out.append(limb("M30 -158 Q60 -118 96 -118", 20, gi))
    out.append(f'<circle cx="98" cy="-118" r="11" fill="{SKIN}" {THIN}/><circle cx="106" cy="-158" r="11" fill="{SKIN}" {THIN}/>')
    out.append(kid_head(0, -214, 1.0, hair="#5a4436"))
    out.append('</g>')
    return "".join(out)


def judo():
    """柔道: two children in judo uniforms (one white, one blue) with belts gripping each other's collars on a mat."""
    mat = (f'<path d="M30 316 H370 V350 Q370 368 352 368 H48 Q30 368 30 350 Z" fill="#8fd07d" {LINE}/>'
           '<path d="M30 316 H370" stroke="#f6c453" stroke-width="8"/>')
    return (mat + judo_kid(138, 340, 0.82, False, "#5a4436") + judo_kid(262, 340, 0.82, True, "#f6c453", gi="#6f9be0", lap="#4f7cc4")
            + sparkle(200, 60, 0.8) + sparkle(46, 120, 0.6, "#8fc3ea") + sparkle(354, 120, 0.6, "#f9b7c6"))


def juggling():
    """雜耍: a performer in a striped vest juggling three colourful balls in an arc above the head."""
    arc = '<path d="M120 190 Q200 -40 280 190" fill="none" stroke="#c9b8a6" stroke-width="4" stroke-dasharray="8 10"/>'
    balls = "".join(f'<circle cx="{x}" cy="{y}" r="26" fill="{c}" {LINE}/>'
                    f'<path d="M{x - 12} {y - 6} q4 -12 14 -14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>'
                    for x, y, c in [(118, 108, "#e8504a"), (200, 62, "#5b7bd5"), (282, 108, "#f6c453")])
    s = 0.86
    out = [f'<g transform="translate(200,352) scale({s})">']
    out.append(limb("M-16 -84 L-30 -8", 18, "#6fa2d8") + limb("M16 -84 L30 -8", 18, "#6fa2d8"))
    out.append(f'<ellipse cx="-34" cy="-2" rx="18" ry="9" fill="#5f6475" {THIN}/><ellipse cx="34" cy="-2" rx="18" ry="9" fill="#5f6475" {THIN}/>')
    out.append(limb("M-34 -150 Q-84 -150 -90 -196", 15, SKIN) + limb("M34 -150 Q84 -150 90 -196", 15, SKIN))
    out.append(f'<circle cx="-90" cy="-200" r="13" fill="{SKIN}" {THIN}/><circle cx="90" cy="-200" r="13" fill="{SKIN}" {THIN}/>')
    out.append(f'<path d="M-38 -156 Q0 -170 38 -156 L36 -78 H-36 Z" fill="#ffffff" {LINE}/>')
    out.append('<path d="M-36 -136 H36 M-36 -116 H36 M-36 -96 H36" stroke="#f48f9b" stroke-width="9"/>')
    out.append(f'<path d="M-38 -156 Q0 -170 38 -156 L36 -78 H-36 Z" fill="none" {LINE}/>')
    out.append(f'<path d="M-12 -160 L0 -146 L12 -160 L12 -170 L0 -160 L-12 -170 Z" fill="#e8504a" {THIN}/>')
    out.append(kid_head(0, -206, 1.0, hair="#8a5a3c"))
    out.append('</g>')
    return (shadow(200, 354, 70, 9) + arc + "".join(out) + balls + sparkle(56, 190, 0.7) + sparkle(346, 200, 0.7, "#8fc3ea"))


def magazine():
    """雜誌: a thin glossy magazine with a big photo cover and a bold title block, another one behind it."""
    back = (f'<g transform="rotate(12 250 200)"><rect x="160" y="56" width="190" height="260" rx="6" fill="#8fc3ea" {LINE}/>'
            '<rect x="176" y="72" width="120" height="26" rx="6" fill="#ffffff" opacity=".9"/></g>')
    title = ('<path d="M120 82 h24 v34 h-24 Z M152 82 h24 l-6 34 h-18 Z M184 82 h22 v34 h-22 Z M214 82 h24 l4 34 h-28 Z M248 82 h26 v34 h-26 Z" '
             'fill="#e8504a"/>')
    cover = (f'<g transform="rotate(-6 200 210)">'
             f'<rect x="114" y="68" width="200" height="280" rx="6" fill="#ffffff" stroke="#d9cdbd" stroke-width="3"/>'
             f'<rect x="104" y="60" width="200" height="280" rx="6" fill="#fbd3dc" {LINE}/>'
             '<circle cx="250" cy="170" r="30" fill="#ffe8a3"/>'
             f'<path d="M140 340 Q144 262 204 256 Q264 262 268 340 Z" fill="#8fd3c8" {THIN}/>'
             + kid_head(204, 214, 1.0, hair="#8a5a3c", girl=True) + title +
             '<path d="M118 132 h44 M118 148 h30" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>'
             '<path d="M240 286 h48 M248 302 h40" stroke="#5b7bd5" stroke-width="7" stroke-linecap="round"/>'
             f'<rect x="118" y="300" width="30" height="26" fill="#ffffff" {THIN}/>'
             '<path d="M124 304 v18 M129 304 v18 M134 304 v18 M140 304 v18 M144 304 v18" stroke="#5a4436" stroke-width="2"/>'
             f'<rect x="104" y="60" width="200" height="280" rx="6" fill="none" {LINE}/>'
             '<path d="M114 66 q60 -6 120 0" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/>'
             '</g>')
    return shadow(210, 360, 140, 10) + back + cover + sparkle(340, 70, 0.9) + sparkle(60, 280, 0.7, "#f9b7c6")


def hairpin():
    """簪子: the back of a girl's head with a hair bun, a long gold hairpin with a pink flower and dangles pushed through it."""
    head = (f'<rect x="168" y="296" width="64" height="60" rx="20" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="88" cy="238" rx="14" ry="22" fill="{SKIN}" {THIN}/><ellipse cx="312" cy="238" rx="14" ry="22" fill="{SKIN}" {THIN}/>'
            f'<circle cx="200" cy="224" r="112" fill="#5a4436" {LINE}/>'
            '<path d="M120 170 Q150 250 140 320 M170 140 Q190 230 180 330 M230 140 Q210 230 220 330 M280 170 Q250 250 260 320" '
            'fill="none" stroke="#7a5c48" stroke-width="5" stroke-linecap="round"/>')
    bun = (f'<circle cx="200" cy="112" r="62" fill="#5a4436" {LINE}/>'
           '<path d="M162 96 Q200 60 238 96 M158 126 Q200 90 242 126 M170 150 Q200 128 232 150" fill="none" stroke="#7a5c48" stroke-width="6" stroke-linecap="round"/>'
           '<path d="M168 82 q20 -18 46 -14" fill="none" stroke="#8a6a55" stroke-width="7" stroke-linecap="round"/>')
    stick = (f'<path d="M86 178 L318 66" stroke="{INK}" stroke-width="15" stroke-linecap="round"/>'
             '<path d="M86 178 L318 66" stroke="#f6c453" stroke-width="9" stroke-linecap="round"/>'
             '<path d="M120 158 L300 72" stroke="#fff3c4" stroke-width="3" stroke-linecap="round"/>')
    petals = "".join(f'<ellipse cx="{318 + 22 * math.cos(math.radians(a)):.1f}" cy="{62 + 22 * math.sin(math.radians(a)):.1f}" rx="16" ry="12" '
                     f'transform="rotate({a} {318 + 22 * math.cos(math.radians(a)):.1f} {62 + 22 * math.sin(math.radians(a)):.1f})" fill="#f9a3b4" {THIN}/>'
                     for a in range(0, 360, 72))
    flower = petals + f'<circle cx="318" cy="62" r="11" fill="#f6c453" {THIN}/>'
    dangles = "".join(f'<path d="M{x} 84 V{y}" stroke="#f6c453" stroke-width="3"/><circle cx="{x}" cy="{y + 8}" r="8" fill="{c}" {THIN}/>'
                      for x, y, c in [(304, 122, "#e8504a"), (318, 140, "#8fc3ea"), (332, 122, "#e8504a")])
    return (shadow(200, 360, 100, 8) + head + bun + stick + dangles + flower
            + sparkle(70, 70, 0.8) + sparkle(356, 200, 0.7, "#f9b7c6"))


def mane():
    """鬃毛: a close-up horse head with a big golden flowing mane blowing in the wind."""
    head = ('M262 370 C258 300 262 236 246 190 C238 150 222 118 204 104 L204 64 L182 94 C162 92 142 98 126 118 '
            'C102 148 82 188 70 216 C62 238 74 258 98 260 C122 262 142 252 162 240 C176 270 168 324 156 370 Z')
    mane_back = ('M196 92 C236 62 282 92 306 140 C334 192 366 250 350 336 C336 316 322 328 312 358 C300 330 288 340 276 368 '
                 'C270 318 262 262 248 210 C238 170 224 130 196 92 Z')
    strands = ('M220 92 C262 104 290 150 308 200 M234 120 C270 150 300 220 320 290 M246 170 C270 220 290 280 292 340 '
               'M206 90 C240 96 270 130 286 160')
    forelock = 'M204 84 C182 96 168 116 170 146 C182 132 190 124 204 120 C198 136 200 150 208 160 C216 132 222 108 214 88 Z'
    ear = f'<path d="M204 104 L206 52 L226 100 Z" fill="#c98a5e" {LINE}/><path d="M208 94 L208 66 L220 94 Z" fill="#f9b7c6"/>'
    face_bits = ('<ellipse cx="88" cy="232" rx="6" ry="8" fill="#5a4436"/>'
                 '<ellipse cx="150" cy="160" rx="10" ry="12" fill="#5a4436"/><circle cx="153" cy="156" r="3.5" fill="#fff"/>'
                 '<path d="M140 146 q8 -6 18 -2" fill="none" stroke="#5a4436" stroke-width="3" stroke-linecap="round"/>'
                 '<ellipse cx="128" cy="190" rx="12" ry="7" fill="#f7a8a0" opacity=".75"/>'
                 '<path d="M90 252 q16 8 30 -2" fill="none" stroke="#5a4436" stroke-width="3.5" stroke-linecap="round"/>'
                 '<path d="M150 114 C120 150 100 190 92 214" fill="none" stroke="#fff3e0" stroke-width="14" stroke-linecap="round" opacity=".7"/>')
    wind = ('<path d="M330 60 q20 -8 30 4 M340 90 q16 -6 24 4" fill="none" stroke="#c9b8a6" stroke-width="4" stroke-linecap="round"/>')
    return (f'<path d="{mane_back}" fill="#f6b13c" {LINE}/>'
            + f'<path d="{strands}" fill="none" stroke="#ffd98a" stroke-width="7" stroke-linecap="round"/>'
            + f'<path d="{head}" fill="#c98a5e" {LINE}/>' + ear + face_bits
            + f'<path d="{forelock}" fill="#f6b13c" {LINE}/>'
            + wind + sparkle(340, 220, 0.9) + sparkle(300, 30, 0.6) + sparkle(56, 100, 0.7, "#f6b13c"))


def chisel():
    """鑿子: a flat metal chisel with a wooden handle chipping a block of wood, a mallet tapping it and chips flying."""
    block = (f'<path d="M50 250 L110 210 H350 L290 250 Z" fill="#f2cf9a" {LINE}/>'
             f'<path d="M50 250 H290 V350 H50 Z" fill="#e3b277" {LINE}/>'
             f'<path d="M290 250 L350 210 V310 L290 350 Z" fill="#cf9a5e" {LINE}/>'
             '<path d="M70 280 q60 -10 200 0 M70 312 q80 10 200 -2" fill="none" stroke="#c98a5e" stroke-width="3"/>'
             '<path d="M140 240 L190 222 L230 232 L180 250 Z" fill="#d6a26a"/>')
    ch = (f'<g transform="translate(196,222) rotate(-42)">'
          f'<path d="M-8 0 L8 0 L10 -110 H-10 Z" fill="#c9ccd4" {LINE}/>'
          '<path d="M-2 -10 V-100" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
          f'<rect x="-14" y="-128" width="28" height="20" rx="4" fill="#9aa0ad" {THIN}/>'
          f'<path d="M-16 -128 Q-20 -200 -14 -230 Q0 -240 14 -230 Q20 -200 16 -128 Z" fill="#d9a877" {LINE}/>'
          '<path d="M-6 -140 V-216" stroke="#f2cf9a" stroke-width="5" stroke-linecap="round"/></g>')
    mallet = (f'<g transform="translate(330,74) rotate(28)">'
              f'<rect x="-6" y="-10" width="16" height="100" rx="6" fill="#c98a5e" {LINE}/>'
              f'<rect x="-44" y="-44" width="96" height="44" rx="10" fill="#a46e48" {LINE}/></g>')
    hit = '<path d="M296 112 l-16 -8 M300 128 l-18 4" stroke="#f6a623" stroke-width="5" stroke-linecap="round"/>'
    chips = "".join(f'<path transform="translate({x},{y}) rotate({a})" d="M-10 0 q10 -12 20 0 q-10 6 -20 0 Z" fill="#f2cf9a" {THIN}/>'
                    for x, y, a in [(132, 196, -20), (110, 170, 30), (150, 162, 60), (96, 204, 10)])
    return (shadow(200, 352, 170, 10) + block + ch + chips + mallet + hit + sparkle(60, 80, 0.8))


# ---------- ㄗ ----------

def grocery_store():
    """雜貨店: a little old-style corner shop with a striped awning, candy jars on the counter and shelves of snacks."""
    wall = (f'<rect x="44" y="70" width="312" height="290" rx="10" fill="#f6e2c4" {LINE}/>'
            f'<rect x="80" y="44" width="240" height="44" rx="10" fill="#e8504a" {LINE}/>'
            '<circle cx="118" cy="66" r="12" fill="#f6c453"/><path d="M144 66 h130" stroke="#fff" stroke-width="9" stroke-linecap="round"/>')
    inside = f'<rect x="66" y="150" width="268" height="150" fill="#fff8ec" {THIN}/>'
    shelves = []
    for y in (196, 246):
        shelves.append(f'<path d="M66 {y} H334" stroke="#c98a5e" stroke-width="7"/>')
    cols = ["#f48f9b", "#8fc3ea", "#f6c453", "#8fd07d", "#c9b8ea", "#f39a5b", "#8fc3ea", "#f48f9b"]
    for i, c in enumerate(cols):
        x = 78 + i * 32
        shelves.append(f'<rect x="{x}" y="166" width="24" height="28" rx="4" fill="{c}" {THIN}/>')
        c2 = cols[(i + 3) % len(cols)]
        shelves.append(f'<path d="M{x} 244 V222 Q{x} 214 {x + 12} 214 Q{x + 24} 214 {x + 24} 222 V244 Z" fill="{c2}" {THIN}/>')
    awning = []
    for i in range(8):
        x = 44 + i * 39
        c = "#e8504a" if i % 2 == 0 else "#ffffff"
        awning.append(f'<path d="M{x} 100 H{x + 39} V140 Q{x + 29.5} 156 {x + 19.5} 140 Q{x + 9.5} 156 {x} 140 Z" fill="{c}" {THIN}/>')
    awning.append(f'<rect x="40" y="94" width="320" height="10" rx="4" fill="#c43c3a" {THIN}/>')
    hang = "".join(f'<path d="M{x} 146 V160" stroke="{INK}" stroke-width="2"/><rect x="{x - 10}" y="158" width="20" height="26" rx="3" fill="{c}" {THIN}/>'
                   for x, c in [(300, "#f6c453"), (322, "#8fd07d")])
    counter = (f'<rect x="56" y="292" width="288" height="68" rx="8" fill="#c98a5e" {LINE}/>'
               '<path d="M70 316 H330" stroke="#a46e48" stroke-width="4"/>')

    def jar(x, col):
        return (f'<rect x="{x - 24}" y="240" width="48" height="56" rx="12" fill="#eef7fb" {THIN}/>'
                + "".join(f'<circle cx="{x + dx}" cy="{y}" r="7" fill="{c}"/>' for dx, y, c in [(-10, 284, col), (8, 282, "#f6c453"), (-2, 268, "#8fd07d"), (12, 262, col), (-12, 260, "#f48f9b")])
                + f'<rect x="{x - 28}" y="230" width="56" height="14" rx="5" fill="#e8504a" {THIN}/>'
                + f'<path d="M{x - 16} 250 v26" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    jars = jar(120, "#c9b8ea") + jar(200, "#8fc3ea") + jar(280, "#f39a5b")
    return shadow(200, 360, 170, 10) + wall + inside + "".join(shelves) + hang + counter + jars + "".join(awning)


def corridor():
    """走廊: a long indoor hallway with doors on both sides and ceiling lights, getting smaller into the distance."""
    L, R, T, B = 40, 360, 40, 370
    fl, fr, ft, fb = 166, 234, 156, 236

    def lw(t, h):
        """left wall point at depth t (0 near, 1 far), height h (0 floor, 1 ceiling)."""
        x = L + (fl - L) * t
        yb = B + (fb - B) * t
        yt = T + (ft - T) * t
        return x, yb + (yt - yb) * h

    def rw(t, h):
        x, y = lw(t, h)
        return 400 - x, y
    out = [f'<rect x="{L}" y="{T}" width="{R - L}" height="{B - T}" rx="14" fill="#f6efe4" {LINE}/>',
           f'<path d="M{L} {B} L{fl} {fb} H{fr} L{R} {B} Z" fill="#e3c9a8"/>',
           f'<path d="M{L} {T} L{fl} {ft} H{fr} L{R} {T} Z" fill="#fbf7f0"/>',
           f'<path d="M{L} {T} L{fl} {ft} H{fr} L{R} {T} Z" fill="#fbf7f0"/>',
           f'<path d="M{R} {T} L{fr} {ft} V{fb} L{R} {B} Z" fill="#efe4d4"/>',
           f'<rect x="{fl}" y="{ft}" width="{fr - fl}" height="{fb - ft}" fill="#cfe8f7" {THIN}/>',
           f'<path d="M200 {ft} V{fb} M{fl} 196 H{fr}" stroke="#ffffff" stroke-width="4"/>']
    for k in range(1, 6):
        x = 200 + (k * 64 - 192)
        out.append(f'<path d="M{x} {B} L{200 + (x - 200) * (fr - 200) / (R - 200):.1f} {fb}" stroke="#d2b48f" stroke-width="3"/>')
    for t in (0.35, 0.62, 0.82):
        y = B + (fb - B) * t
        xl = L + (fl - L) * t
        out.append(f'<path d="M{xl:.1f} {y:.1f} H{400 - xl:.1f}" stroke="#d2b48f" stroke-width="3"/>')
    doors = [(0.08, 0.34, "#8fc3ea"), (0.48, 0.66, "#f9b7c6"), (0.76, 0.86, "#f6c453")]
    for t1, t2, c in doors:
        for side in (lw, rw):
            a, b, cc, d = side(t1, 0), side(t2, 0), side(t2, 0.72), side(t1, 0.72)
            out.append(f'<path d="M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f} L{cc[0]:.1f} {cc[1]:.1f} L{d[0]:.1f} {d[1]:.1f} Z" fill="{c}" {THIN}/>')
            k = side(t1 + (t2 - t1) * 0.8, 0.36)
            out.append(f'<circle cx="{k[0]:.1f}" cy="{k[1]:.1f}" r="{5 - 3 * t1:.1f}" fill="#f6a623"/>')
        c = "#8fd07d" if c == "#8fc3ea" else c
    for t in (0.15, 0.5, 0.78):
        a, b = lw(t, 1), rw(t, 1)
        w = 70 * (1 - t) + 14
        y = a[1] + 6
        out.append(f'<rect x="{200 - w / 2:.1f}" y="{y:.1f}" width="{w:.1f}" height="{10 - 6 * t:.1f}" rx="4" fill="#fff3b0" stroke="#e0c46a" stroke-width="2"/>')
    out.append(f'<path d="M{L} {T} L{fl} {ft} M{R} {T} L{fr} {ft} M{L} {B} L{fl} {fb} M{R} {B} L{fr} {fb}" stroke="#c9b8a6" stroke-width="3"/>')
    out.append(f'<rect x="{L}" y="{T}" width="{R - L}" height="{B - T}" rx="14" fill="none" {LINE}/>')
    out.insert(1, f'<clipPath id="cr"><rect x="{L}" y="{T}" width="{R - L}" height="{B - T}" rx="14"/></clipPath><g clip-path="url(#cr)">')
    out.insert(-1, '</g>')
    return "".join(out)


def weeds():
    """雜草: messy scraggly weeds poking up out of cracks in grey paving stones."""
    top, bot, vy = 236, 362, -200
    pave = [f'<path d="M34 {top} H366 V{bot - 12} Q366 {bot} 354 {bot} H46 Q34 {bot} 34 {bot - 12} Z" fill="#c9ccd4" {LINE}/>',
            f'<clipPath id="pv"><rect x="34" y="{top}" width="332" height="{bot - top}" rx="12"/></clipPath><g clip-path="url(#pv)">']
    for yy in (260, 292, 330):
        pave.append(f'<path d="M30 {yy} H370" stroke="#9aa0ad" stroke-width="4"/>')
    k = (top - vy) / (bot - vy)
    for xb in range(-100, 520, 80):
        pave.append(f'<path d="M{xb} {bot} L{200 + (xb - 200) * k:.1f} {top}" stroke="#9aa0ad" stroke-width="4"/>')
    pave.append('<path d="M150 356 l18 -24 l-6 -18 M250 300 l18 16 l-4 22" fill="none" stroke="#7d8394" stroke-width="3" stroke-linecap="round"/>')
    pave.append('</g>')

    def tuft(x, y, s, col, seed, n=6):
        r = _rng(seed)
        blades = []
        for i in range(n):
            a = -90 + (i / (n - 1) - .5) * 120 + (r() - .5) * 16
            L = (80 + r() * 80) * s
            bend = (r() - .5) * 60 * s
            ex = x + L * math.cos(math.radians(a))
            ey = y + L * math.sin(math.radians(a))
            w = 11 * s
            blades.append(f'<path d="M{x - w:.1f} {y} Q{(x + ex) / 2 + bend - 4:.1f} {(y + ey) / 2:.1f} {ex:.1f} {ey:.1f} Q{(x + ex) / 2 + bend + 8:.1f} {(y + ey) / 2 + 4:.1f} {x + w:.1f} {y} Z" '
                          f'fill="{col}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>')
        return "".join(blades)

    def jagged(x, y, s):
        leaf = ('M0 0 L-16 -20 L-8 -24 L-28 -44 L-16 -46 L-34 -72 L-6 -52 L-10 -40 L4 -30 Z')
        return "".join(f'<path transform="translate({x},{y}) rotate({a}) scale({s})" d="{leaf}" fill="#7cc36c" {THIN}/>'
                       for a in (-60, -20, 20, 60))
    flower = (f'<path d="M286 300 Q276 230 292 168" fill="none" stroke="#5aa24c" stroke-width="6" stroke-linecap="round"/>'
              + "".join(f'<circle cx="{292 + 14 * math.cos(math.radians(a)):.1f}" cy="{168 + 14 * math.sin(math.radians(a)):.1f}" r="10" fill="#f6c453" {THIN}/>' for a in range(0, 360, 60))
              + f'<circle cx="292" cy="168" r="9" fill="#f39a5b"/>')
    seedhead = (f'<path d="M118 262 Q130 170 108 96" fill="none" stroke="#8fbf6a" stroke-width="6" stroke-linecap="round"/>'
                + "".join(f'<ellipse cx="{108 + dx}" cy="{96 + dy}" rx="6" ry="11" transform="rotate({dx * 2} {108 + dx} {96 + dy})" fill="#c9d98a" {THIN}/>'
                          for dx, dy in [(0, 0), (-9, 16), (9, 16), (-9, 34), (9, 34), (0, 50)]))
    return (shadow(200, 364, 170, 8) + "".join(pave) + seedhead + tuft(116, 264, 1.0, "#8fd07d", 3, 7) + flower
            + tuft(214, 296, 0.85, "#a8d98c", 9) + tuft(310, 330, 0.8, "#7cc36c", 13)
            + jagged(212, 300, 1.2) + tuft(66, 340, 0.6, "#9ed28c", 17, 5) + jagged(354, 300, 0.7)
            + sparkle(350, 80, 0.8) + sparkle(200, 90, 0.6, "#8fd07d"))


def buffet():
    """自助餐: a buffet counter with metal trays of different dishes, serving tongs, and a stack of plates."""
    glass = (f'<path d="M66 70 H334 L350 112 H50 Z" fill="#dff1fb" opacity=".8" {THIN}/>'
             f'<path d="M80 70 V40 M320 70 V40" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
             '<path d="M90 78 l-10 26" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    counter = (f'<path d="M34 176 H366 L366 266 H34 Z" fill="#e6e8ee" {LINE}/>'
               f'<rect x="34" y="260" width="332" height="96" rx="8" fill="#d9a877" {LINE}/>'
               '<path d="M60 290 H340 M60 322 H340" stroke="#c4935f" stroke-width="4"/>')
    pans = []
    foods = [("#8fd07d", "veg"), ("#f39a5b", "meat"), ("#f6e27a", "egg"), ("#c98a5e", "tofu"), ("#ffffff", "rice"), ("#e8504a", "tomato")]
    k = 0
    for row, (y, h, x0, w, gap) in enumerate([(122, 52, 62, 80, 13), (186, 66, 46, 92, 12)]):
        for i in range(3):
            x = x0 + i * (w + gap)
            col, kind = foods[k]
            k += 1
            pans.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#c9ccd4" {THIN}/>'
                        f'<rect x="{x + 6}" y="{y + 6}" width="{w - 12}" height="{h - 12}" rx="5" fill="{col}"/>')
            r = _rng(k * 7)
            for _ in range(7):
                cx = x + 14 + r() * (w - 28)
                cy = y + 14 + r() * (h - 28)
                if kind == "veg":
                    pans.append(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="9" ry="5" fill="#5aa24c" transform="rotate({r() * 180:.0f} {cx:.1f} {cy:.1f})"/>')
                elif kind == "meat":
                    pans.append(f'<rect x="{cx - 8:.1f}" y="{cy - 6:.1f}" width="16" height="12" rx="4" fill="#c4602f"/>')
                elif kind == "egg":
                    pans.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="5" fill="#f6a623"/>')
                elif kind == "tofu":
                    pans.append(f'<rect x="{cx - 7:.1f}" y="{cy - 7:.1f}" width="14" height="14" rx="2" fill="#fbe6c0"/>')
                elif kind == "rice":
                    pans.append(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="4" ry="2.5" fill="#e9e1d3"/>')
                else:
                    pans.append(f'<path d="M{cx - 7:.1f} {cy:.1f} a7 7 0 0 1 14 0 Z" fill="#f6e27a"/>')
    tongs = (f'<g transform="translate(226,150) rotate(-30)">'
             f'<path d="M0 0 L-70 -10 M0 0 L-70 6" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
             '<path d="M0 0 L-70 -10 M0 0 L-70 6" stroke="#9aa0ad" stroke-width="4" stroke-linecap="round"/></g>')
    plates = "".join(f'<ellipse cx="330" cy="{134 - i * 8}" rx="34" ry="11" fill="#ffffff" {THIN}/>' for i in range(4))
    plates = (f'<rect x="300" y="122" width="1" height="1" fill="none"/>' + plates)
    return (shadow(200, 360, 170, 10) + glass + counter + "".join(pans) + tongs + plates
            + sparkle(370, 60, 0.7))


def automatic_door():
    """自動門: glass sliding doors sliding open by themselves, arrows pointing apart, a sensor box on top."""
    frame = (f'<rect x="40" y="70" width="320" height="290" rx="8" fill="#9aa0ad" {LINE}/>'
             f'<rect x="58" y="88" width="284" height="262" fill="#fff3d6" {THIN}/>'
             '<path d="M150 350 L200 120 L250 350 Z" fill="#ffe8a3" opacity=".7"/>')
    sensor = (f'<rect x="164" y="30" width="72" height="36" rx="8" fill="#5f6475" {LINE}/>'
              '<circle cx="186" cy="48" r="7" fill="#8fd07d"/><circle cx="212" cy="48" r="7" fill="#e8504a" opacity=".5"/>'
              '<path d="M178 84 q22 14 44 0 M168 98 q32 20 64 0" fill="none" stroke="#8fd07d" stroke-width="5" stroke-linecap="round"/>')

    def pane(x):
        return (f'<rect x="{x}" y="96" width="104" height="250" rx="4" fill="#bfe3f5" opacity=".9" {LINE}/>'
                f'<path d="M{x + 18} 130 l50 -26 M{x + 18} 168 l70 -36" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".8"/>'
                f'<rect x="{x}" y="96" width="104" height="250" rx="4" fill="none" stroke="#7d8394" stroke-width="7"/>')
    arrows = ('<path d="M136 214 H72 M90 196 L70 214 L90 232" fill="none" stroke="#5b7bd5" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>'
              '<path d="M264 214 H328 M310 196 L330 214 L310 232" fill="none" stroke="#5b7bd5" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>')
    mat = f'<rect x="120" y="344" width="160" height="16" rx="6" fill="#8fd07d" {THIN}/>'
    return (shadow(200, 362, 170, 8) + frame + pane(58) + pane(238) + arrows + mat + sensor
            + sparkle(352, 40, 0.7))


def wisteria():
    """紫藤: long hanging bunches of purple wisteria flowers dangling from a wooden trellis, with leaves."""
    beams = (f'<rect x="30" y="40" width="340" height="22" rx="8" fill="#c98a5e" {LINE}/>'
             + "".join(f'<rect x="{x}" y="30" width="18" height="44" rx="6" fill="#b8784e" {THIN}/>' for x in (60, 150, 240, 322)))

    def cluster(x, top, length, w, seed):
        r = _rng(seed)
        out = [f'<path d="M{x} {top - 10} V{top + 8}" stroke="#7a9a4c" stroke-width="4"/>']
        n = int(length / 7)
        for i in range(n):
            t = i / n
            y = top + t * length
            half = w * (1 - t) * 0.5 + 6
            cols = ("#8a6fc7", "#a68ad8", "#c4b0ea", "#e4d9f6")
            col = cols[min(3, int(t * 4))]
            for _ in range(3):
                px = x + (r() * 2 - 1) * half
                out.append(f'<ellipse cx="{px:.1f}" cy="{y + r() * 6:.1f}" rx="{12 - 5 * t:.1f}" ry="{9 - 4 * t:.1f}" fill="{col}" stroke="#6f56a8" stroke-width="1.8"/>')
        return "".join(out)

    def leaf(x, y, a):
        return (f'<g transform="translate({x},{y}) rotate({a})"><path d="M0 0 V60" stroke="#6ea84c" stroke-width="3"/>'
                + "".join(f'<ellipse cx="{side * 10}" cy="{12 + j * 14}" rx="10" ry="5" transform="rotate({side * 30} {side * 10} {12 + j * 14})" fill="#8fd07d" {THIN}/>'
                          for j in range(4) for side in (-1, 1)) + '</g>')
    leaves = leaf(100, 64, 20) + leaf(196, 64, -10) + leaf(300, 64, 24) + leaf(356, 64, -20)
    clusters = (cluster(82, 74, 230, 84, 1) + cluster(160, 74, 290, 90, 2) + cluster(240, 74, 250, 86, 3)
                + cluster(318, 74, 210, 80, 4))
    return beams + leaves + clusters + sparkle(370, 300, 0.7, "#c4b0ea")


def car_seat():
    """座椅: a child car seat with a five-point harness, buckled onto the back seat of a car under the car window."""
    window = (f'<path d="M60 40 H300 Q330 40 344 70 L360 106 H44 L44 56 Q44 40 60 40 Z" fill="#cfe8f7" {LINE}/>'
              '<path d="M90 52 l-24 40 M120 52 l-24 40" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>')
    bench = (f'<rect x="30" y="100" width="340" height="190" rx="26" fill="#9aa0ad" {LINE}/>'
             '<path d="M140 110 V280 M260 110 V280" stroke="#858b98" stroke-width="5"/>'
             f'<rect x="24" y="276" width="352" height="74" rx="22" fill="#858b98" {LINE}/>')
    belt = f'<path d="M336 104 L252 240" stroke="{INK}" stroke-width="16" stroke-linecap="round"/><path d="M336 104 L252 240" stroke="#5f6475" stroke-width="10" stroke-linecap="round"/>'
    seat = (f'<path d="M116 96 Q116 60 152 60 H248 Q284 60 284 96 V220 Q300 240 300 280 Q300 330 260 334 H140 Q100 330 100 280 Q100 240 116 220 Z" fill="#f48f9b" {LINE}/>'
            f'<path d="M100 150 Q92 110 116 96 V220 Q100 200 100 150 Z M300 150 Q308 110 284 96 V220 Q300 200 300 150 Z" fill="#e66f80" {LINE}/>'
            f'<path d="M140 92 Q140 80 154 80 H246 Q260 80 260 92 V250 Q260 290 230 296 H170 Q140 290 140 250 Z" fill="#fbd3dc" {THIN}/>'
            '<path d="M150 86 q30 -8 60 -4" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>')
    harness = (f'<path d="M168 120 L192 236 M232 120 L208 236 M150 268 L200 244 L250 268 M200 244 V300" fill="none" stroke="{INK}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>'
               '<path d="M168 120 L192 236 M232 120 L208 236 M150 268 L200 244 L250 268 M200 244 V300" fill="none" stroke="#5f6475" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'
               f'<rect x="184" y="230" width="32" height="28" rx="7" fill="#e8504a" {THIN}/>'
               f'<rect x="176" y="168" width="48" height="16" rx="5" fill="#8fc3ea" {THIN}/>')
    return (shadow(200, 360, 170, 8) + window + bench + seat + belt + harness)


def amethyst():
    """紫水晶: a cluster of pointed purple six-sided crystals growing out of a grey rock."""
    def crystal(x, y, w, h, ang, light, mid, dark):
        tip = w * 0.8
        return (f'<g transform="translate({x},{y}) rotate({ang})">'
                f'<path d="M{-w / 2} 0 V{-h} L0 {-h - tip} V0 Z" fill="{light}"/>'
                f'<path d="M0 0 V{-h - tip} L{w / 2} {-h} V0 Z" fill="{dark}"/>'
                f'<path d="M{-w / 6} 0 V{-h - tip * 0.66} L0 {-h - tip} L{w / 6} {-h - tip * 0.66} V0 Z" fill="{mid}"/>'
                f'<path d="M{-w / 2} {-h} L{-w / 6} {-h - tip * 0.66} M{w / 2} {-h} L{w / 6} {-h - tip * 0.66}" stroke="#6f56a8" stroke-width="2.5"/>'
                f'<path d="M{-w / 2} 0 V{-h} L0 {-h - tip} L{w / 2} {-h} V0" fill="none" {LINE}/>'
                f'<path d="M{-w / 3} -14 V{-h + 10}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>'
                '</g>')
    rock = (f'<path d="M48 330 Q40 290 80 278 Q120 262 200 264 Q290 262 326 280 Q364 292 352 334 Q340 360 300 360 H96 Q56 360 48 330 Z" fill="#b5b0aa" {LINE}/>'
            '<path d="M86 330 q20 -10 40 0 M250 336 q20 -10 40 0 M170 344 q16 -8 32 0" fill="none" stroke="#9a948d" stroke-width="4" stroke-linecap="round"/>')
    c = [(110, 296, 44, 70, -34), (290, 296, 46, 76, 32), (152, 290, 54, 120, -14), (250, 290, 52, 110, 14), (200, 290, 64, 160, 0),
         (176, 300, 34, 50, -46), (232, 300, 34, 54, 44)]
    cr = "".join(crystal(x, y, w, h, a, "#c9b2f0", "#a98ae0", "#8a6cc9") for x, y, w, h, a in c[:5])
    cr += "".join(crystal(x, y, w, h, a, "#dccbf7", "#bfa6ec", "#9d80d6") for x, y, w, h, a in c[5:])
    return shadow(200, 360, 160, 10) + rock + cr + sparkle(86, 120, 0.9, "#c9b2f0") + sparkle(316, 100, 0.8) + sparkle(340, 220, 0.6, "#c9b2f0")


def recycle_symbol(cx, cy, s, col="#ffffff"):
    """Three arrows chasing each other round a triangle."""
    pts = [(0, -34), (30, 18), (-30, 18)]
    out = [f'<g transform="translate({cx},{cy}) scale({s})">']
    for i in range(3):
        (ax, ay), (bx, by) = pts[i], pts[(i + 1) % 3]
        dx, dy = bx - ax, by - ay
        p0 = (ax + dx * 0.2, ay + dy * 0.2)
        p1 = (ax + dx * 0.6, ay + dy * 0.6)
        tip = (ax + dx * 0.86, ay + dy * 0.86)
        nx, ny = -dy / 60 * 12, dx / 60 * 12
        out.append(f'<path d="M{p0[0]:.1f} {p0[1]:.1f} L{p1[0]:.1f} {p1[1]:.1f}" stroke="{col}" stroke-width="9" stroke-linecap="round"/>'
                   f'<path d="M{p1[0] + nx:.1f} {p1[1] + ny:.1f} L{tip[0]:.1f} {tip[1]:.1f} L{p1[0] - nx:.1f} {p1[1] - ny:.1f} Z" fill="{col}" '
                   f'stroke="{col}" stroke-width="3" stroke-linejoin="round"/>')
    out.append('</g>')
    return "".join(out)


def recycling():
    """資源回收: three coloured recycling bins with the recycle arrows on them, a bottle, a can and paper going in."""
    def bin_(x, col, dark):
        return (f'<path d="M{x - 52} 190 L{x - 42} 350 H{x + 42} L{x + 52} 190 Z" fill="{col}" {LINE}/>'
                f'<rect x="{x - 60}" y="172" width="120" height="24" rx="8" fill="{dark}" {LINE}/>'
                f'<rect x="{x - 26}" y="180" width="52" height="8" rx="4" fill="#5a4436" opacity=".6"/>'
                + recycle_symbol(x, 274, 1.25))
    bottle = (f'<g transform="translate(80,96) rotate(-16)"><path d="M-8 -50 h16 v14 q16 8 16 26 v56 q0 8 -8 8 h-32 q-8 0 -8 -8 v-56 q0 -18 16 -26 Z" fill="#cfeaf8" {THIN}/>'
              f'<rect x="-10" y="-60" width="20" height="12" rx="3" fill="#5b7bd5" {THIN}/><rect x="-16" y="0" width="32" height="20" fill="#8fd07d"/></g>')
    can = (f'<g transform="translate(200,98) rotate(12)"><rect x="-22" y="-34" width="44" height="68" rx="8" fill="#e8504a" {THIN}/>'
           '<rect x="-22" y="-12" width="44" height="18" fill="#ffffff" opacity=".8"/><ellipse cx="0" cy="-34" rx="22" ry="6" fill="#c9ccd4" stroke="#8a6a55" stroke-width="3"/></g>')
    paper = (f'<g transform="translate(320,104) rotate(14)"><rect x="-32" y="-40" width="64" height="76" rx="4" fill="#ffffff" {THIN}/>'
             '<path d="M-20 -22 h40 M-20 -8 h40 M-20 6 h28" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/></g>')
    motion = '<path d="M80 150 v14 M200 146 v14 M320 150 v14" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 8"/>'
    return (shadow(200, 354, 176, 10) + bin_(80, "#7fb6e3", "#5f97c8") + bin_(200, "#f6c453", "#e0a83a") + bin_(320, "#8fd07d", "#6ab35a")
            + bottle + can + paper + motion)


def menu():
    """菜單: an open restaurant menu card with little food pictures, wavy item lines and coin price tags."""
    def page(x0, flip):
        out = []
        items = [(130, "bowl"), (186, "cup"), (242, "dumpling"), (298, "cake")] if not flip else [(130, "rice"), (186, "noodle"), (242, "drink"), (298, "fruit")]
        for y, kind in items:
            ix = x0 + 32
            if kind in ("bowl", "noodle", "rice"):
                inner = {"bowl": "#f39a5b", "noodle": "#f6e27a", "rice": "#ffffff"}[kind]
                out.append(f'<path d="M{ix - 18} {y - 4} H{ix + 18} Q{ix + 16} {y + 16} {ix} {y + 16} Q{ix - 16} {y + 16} {ix - 18} {y - 4} Z" fill="#8fc3ea" {THIN}/>'
                           f'<ellipse cx="{ix}" cy="{y - 6}" rx="16" ry="6" fill="{inner}" {THIN}/>')
            elif kind in ("cup", "drink"):
                c = "#c98a5e" if kind == "cup" else "#f48f9b"
                out.append(f'<path d="M{ix - 13} {y - 18} H{ix + 13} L{ix + 10} {y + 16} H{ix - 10} Z" fill="{c}" {THIN}/>'
                           f'<path d="M{ix + 4} {y - 18} L{ix + 10} {y - 30}" stroke="{INK}" stroke-width="3"/>')
            elif kind == "dumpling":
                out.append(f'<path d="M{ix - 20} {y + 8} Q{ix} {y - 28} {ix + 20} {y + 8} Z" fill="#fff4e6" {THIN}/>')
            elif kind == "cake":
                out.append(f'<path d="M{ix - 18} {y + 12} V{y - 4} L{ix + 18} {y - 14} V{y + 12} Z" fill="#fbd3dc" {THIN}/>'
                           f'<circle cx="{ix + 8}" cy="{y - 18}" r="5" fill="#e8504a"/>')
            else:
                out.append(f'<circle cx="{ix}" cy="{y}" r="16" fill="#f39a5b" {THIN}/><path d="M{ix} {y - 16} q6 -8 12 -6" stroke="#6ea84c" stroke-width="4" fill="none"/>')
            out.append(f'<path d="M{ix + 28} {y - 4} q8 -8 16 0 t16 0 t16 0 t16 0" fill="none" stroke="#c9b8a6" stroke-width="4" stroke-linecap="round"/>'
                       f'<path d="M{ix + 28} {y + 10} h46" stroke="#e6d6c3" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 7"/>'
                       f'<circle cx="{ix + 104}" cy="{y + 2}" r="11" fill="#f6c453" {THIN}/>')
        return "".join(out)
    card = (f'<path d="M200 74 L56 58 Q40 58 40 74 V334 Q40 348 56 350 L200 362 Z" fill="#e8504a" {LINE}/>'
            f'<path d="M200 74 L344 58 Q360 58 360 74 V334 Q360 348 344 350 L200 362 Z" fill="#e8504a" {LINE}/>'
            f'<path d="M196 84 L60 72 V336 L196 348 Z" fill="#fff8ec" {THIN}/>'
            f'<path d="M204 84 L340 72 V336 L204 348 Z" fill="#fff8ec" {THIN}/>'
            f'<path d="M200 74 V362" {LINE}/>')
    icon = (f'<path d="M104 96 v16 M112 96 v16 M108 112 v18" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
            '<path d="M130 100 h40 M240 100 h56" stroke="#e8504a" stroke-width="8" stroke-linecap="round"/>'
            f'<ellipse cx="316" cy="100" rx="8" ry="11" fill="none" stroke="{INK}" stroke-width="4"/><path d="M316 111 v18" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
    return shadow(200, 366, 170, 8) + card + icon + page(60, False) + page(204, True)


# ---------- ㄘ ----------

def cutlery():
    """餐具: a fork, a knife, a spoon and a pair of chopsticks laid side by side on a checked napkin."""
    napkin = (f'<g transform="rotate(-4 200 205)"><rect x="56" y="60" width="288" height="290" rx="14" fill="#fde0e6" {LINE}/>'
              + "".join(f'<path d="M{56 + i * 36} 64 V346" stroke="#f9b7c6" stroke-width="10" opacity=".6"/>' for i in range(1, 8))
              + "".join(f'<path d="M60 {60 + i * 36} H340" stroke="#f9b7c6" stroke-width="10" opacity=".6"/>' for i in range(1, 8))
              + f'<rect x="56" y="60" width="288" height="290" rx="14" fill="none" {LINE}/></g>')
    metal = "#d8dbe3"
    fork = (f'<path d="M96 80 V140 Q96 170 114 178 V320 Q114 334 124 334 Q134 334 134 320 V178 Q152 170 152 140 V80 '
            f'H142 V140 H134 V80 H124 V140 H114 V80 H106 V140 Z" fill="{metal}" {LINE}/>'
            '<path d="M120 200 V310" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    knife = (f'<path d="M176 76 Q204 90 204 180 V200 H176 Z" fill="{metal}" {LINE}/>'
             f'<rect x="174" y="196" width="32" height="138" rx="14" fill="#c98a5e" {LINE}/>'
             '<path d="M184 100 V180" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    spoon = (f'<ellipse cx="248" cy="120" rx="32" ry="44" fill="{metal}" {LINE}/>'
             f'<path d="M240 160 Q236 220 238 320 Q238 334 248 334 Q258 334 258 320 Q260 220 256 160 Z" fill="{metal}" {LINE}/>'
             '<ellipse cx="238" cy="108" rx="10" ry="18" fill="#fff" opacity=".8"/>')
    chop = (f'<path d="M290 76 L300 76 L304 338 L294 338 Z" fill="#e9c28c" {THIN}/>'
            f'<path d="M314 76 L324 76 L322 338 L312 338 Z" fill="#e9c28c" {THIN}/>'
            '<rect x="288" y="76" width="14" height="40" fill="#e8504a"/><rect x="312" y="76" width="14" height="40" fill="#e8504a"/>'
            f'<path d="M290 76 L300 76 L304 338 L294 338 Z M314 76 L324 76 L322 338 L312 338 Z" fill="none" {THIN}/>'
            f'<rect x="280" y="282" width="56" height="18" rx="9" fill="#8fc3ea" {THIN}/>')
    return shadow(200, 360, 160, 8) + napkin + fork + knife + spoon + chop + sparkle(368, 50, 0.8)


def treasure():
    """財寶: an open wooden treasure chest overflowing with gold coins, gems and a pearl necklace."""
    lid = (f'<path d="M78 200 L92 106 Q200 66 308 106 L322 200 Z" fill="#a46e48" {LINE}/>'
           f'<path d="M96 196 L106 118 Q200 86 294 118 L304 196 Z" fill="#7a4e32"/>'
           f'<path d="M140 92 L134 198 M260 92 L266 198" stroke="#f6c453" stroke-width="14"/>'
           f'<path d="M78 200 L92 106 Q200 66 308 106 L322 200" fill="none" {LINE}/>')
    coins_back = "".join(f'<ellipse cx="{x}" cy="{y}" rx="22" ry="14" fill="#f6c453" {THIN}/>'
                         for x, y in [(120, 196), (160, 180), (200, 172), (240, 178), (282, 192), (140, 204), (186, 194), (228, 196), (268, 206)])
    gems = (f'<path d="M168 150 L186 132 L204 150 L186 176 Z" fill="#e8504a" {THIN}/>'
            f'<path d="M232 146 L246 130 L262 140 L258 164 L238 166 Z" fill="#5b7bd5" {THIN}/>'
            f'<path d="M118 170 L132 152 L146 170 L132 188 Z" fill="#8fd07d" {THIN}/>'
            f'<circle cx="214" cy="160" r="15" fill="#f6c453" {THIN}/><path d="M206 160 h16 M214 152 v16" stroke="#d99a2b" stroke-width="3"/>'
            '<path d="M180 140 l6 8 M240 136 l5 8" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
    box = (f'<rect x="70" y="206" width="260" height="146" rx="10" fill="#c98a5e" {LINE}/>'
           '<path d="M74 250 H326 M74 296 H326" stroke="#a46e48" stroke-width="4"/>'
           f'<rect x="126" y="206" width="22" height="146" fill="#f6c453" {THIN}/><rect x="252" y="206" width="22" height="146" fill="#f6c453" {THIN}/>'
           f'<rect x="174" y="222" width="52" height="58" rx="8" fill="#f6c453" {LINE}/>'
           '<path d="M200 240 a7 7 0 1 1 -0.1 0 Z M197 250 h6 l2 16 h-10 Z" fill="#5a4436"/>')
    spill = "".join(f'<ellipse cx="{x}" cy="{y}" rx="20" ry="12" fill="#f6c453" {THIN}/>'
                    for x, y in [(60, 346), (98, 352), (318, 350), (350, 340), (334, 324)])
    pearls = "".join(f'<circle cx="{88 + i * 9}" cy="{214 + math.sin(i * 0.5) * 10 + i * 3}" r="6" fill="#ffffff" stroke="#c9b8a6" stroke-width="2"/>' for i in range(9))
    return (shadow(200, 360, 170, 10) + lid + coins_back + gems + box + pearls + spill
            + sparkle(60, 120, 1.0) + sparkle(340, 110, 0.9) + sparkle(200, 50, 0.8, "#f6c453"))


def stilts():
    """踩高蹺: a performer walking high up on two tall wooden stilts, arms out for balance."""
    out = [shadow(200, 360, 110, 10)]
    out.append(limb("M168 226 L140 356", 14, "#c98a5e") + limb("M236 226 L264 356", 14, "#c98a5e"))
    out.append(f'<rect x="146" y="216" width="44" height="14" rx="5" fill="#a46e48" {THIN}/>'
               f'<rect x="212" y="216" width="46" height="14" rx="5" fill="#a46e48" {THIN}/>')
    s = 0.74
    out.append(f'<g transform="translate(200,218) scale({s})">')
    out.append(limb("M-16 -84 L-30 -6", 18, "#e8504a") + limb("M16 -84 L46 -6", 18, "#e8504a"))
    out.append(f'<ellipse cx="-34" cy="-2" rx="18" ry="9" fill="#5f6475" {THIN}/><ellipse cx="50" cy="-2" rx="18" ry="9" fill="#5f6475" {THIN}/>')
    out.append(limb("M-34 -150 Q-80 -150 -112 -176", 15, SKIN) + limb("M34 -150 Q80 -140 112 -122", 15, SKIN))
    out.append(f'<path d="M-38 -156 Q0 -170 38 -156 L36 -78 H-36 Z" fill="#f6c453" {LINE}/>')
    out.append(f'<path d="M-36 -96 H36" stroke="#e8504a" stroke-width="10"/>')
    out.append(kid_head(0, -206, 1.0, hair="#5a4436"))
    out.append('</g>')
    straps = (f'<path d="M156 204 L180 204 M224 204 L250 204" stroke="#5a4436" stroke-width="6" stroke-linecap="round"/>')
    out.append(straps)
    out.append(sparkle(70, 90, 0.8) + sparkle(340, 100, 0.8, "#f9b7c6") + sparkle(330, 300, 0.6))
    return "".join(out)


def warehouse():
    """倉庫: a big warehouse with a half-open roll-up door and stacks of cardboard boxes inside and outside."""
    roof = f'<path d="M24 142 L200 62 L376 142 Z" fill="#7fb6e3" {LINE}/><path d="M60 136 L200 76 L340 136" fill="none" stroke="#a9cdee" stroke-width="5"/>'
    wall = (f'<rect x="40" y="138" width="320" height="216" fill="#e6e8ee" {LINE}/>'
            + "".join(f'<path d="M{x} 142 V350" stroke="#cdd1d9" stroke-width="4"/>' for x in range(60, 360, 20))
            + f'<rect x="40" y="138" width="320" height="216" fill="none" {LINE}/>')
    inside = f'<rect x="104" y="200" width="192" height="154" fill="#6b6f7c" {THIN}/>'

    def box(x, y, w, h, col="#d9a877"):
        return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="{col}" {THIN}/>'
                f'<path d="M{x + w / 2} {y} V{y + h * 0.35}" stroke="#a46e48" stroke-width="4"/>'
                f'<path d="M{x + 6} {y + h - 12} h{w * 0.3:.0f}" stroke="#a46e48" stroke-width="3"/>')
    inner_boxes = (box(116, 300, 56, 54) + box(176, 300, 56, 54) + box(236, 300, 52, 54)
                   + box(136, 252, 52, 48) + box(194, 252, 54, 48) + box(160, 210, 50, 42))
    door = (f'<rect x="96" y="176" width="208" height="64" fill="#c9ccd4" {LINE}/>'
            + "".join(f'<path d="M98 {188 + i * 12} H302" stroke="#9aa0ad" stroke-width="3"/>' for i in range(4))
            + f'<rect x="96" y="168" width="208" height="14" rx="5" fill="#9aa0ad" {THIN}/>'
            + f'<path d="M96 176 V354 M304 176 V354" {LINE}/>')
    sign = f'<rect x="150" y="146" width="100" height="18" rx="6" fill="#f6c453" {THIN}/>'
    outside = (f'<rect x="300" y="336" width="80" height="16" rx="3" fill="#c98a5e" {THIN}/>' + box(308, 290, 34, 46) + box(344, 296, 30, 40)
               + box(316, 252, 40, 38) + f'<rect x="22" y="336" width="72" height="16" rx="3" fill="#c98a5e" {THIN}/>' + box(28, 296, 58, 40))
    return shadow(200, 360, 180, 10) + roof + wall + inside + inner_boxes + door + sign + outside + sparkle(60, 60, 0.8)


def kingfisher():
    """翠鳥: a bright blue-and-orange kingfisher with a long sharp beak perched on a branch over water."""
    water = (f'<path d="M30 300 H370 V346 Q370 368 348 368 H52 Q30 368 30 346 Z" fill="#9fd0f2" {LINE}/>'
             '<path d="M60 324 q14 -8 28 0 t28 0 M220 336 q14 -8 28 0 t28 0 M150 350 q12 -6 24 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    branch = (limb("M40 262 Q200 236 360 250", 16, "#b8845a") + limb("M300 246 Q330 214 352 206", 8, "#b8845a")
              + f'<path d="M352 206 q14 -16 6 -30 q-16 8 -6 30 Z" fill="#8fd07d" {THIN}/>')
    tail = f'<path d="M262 216 L328 268 L306 282 L248 236 Z" fill="#2f7fb8" {LINE}/>'
    body = (f'<path d="M150 150 Q170 120 220 140 Q276 166 268 214 Q260 252 210 254 Q164 254 150 214 Z" fill="#2f9ad6" {LINE}/>'
            f'<path d="M156 196 Q168 252 214 252 Q248 250 258 226 Q230 236 206 226 Q176 212 156 196 Z" fill="#f39a5b" {LINE}/>'
            f'<path d="M190 150 Q246 150 266 196 Q258 226 226 222 Q196 210 190 150 Z" fill="#3fc1c9" {THIN}/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="4" fill="#bdf0f2"/>' for x, y in [(214, 170), (230, 184), (244, 198), (222, 196), (238, 212)]))
    head = (f'<circle cx="150" cy="138" r="50" fill="#2f9ad6" {LINE}/>'
            '<path d="M106 128 Q118 90 160 92 Q180 96 190 110 Q160 104 130 120 Z" fill="#3fc1c9"/>'
            f'<path d="M118 152 Q140 176 172 168 Q158 186 132 182 Q114 172 118 152 Z" fill="#ffffff" {THIN}/>'
            f'<path d="M150 150 Q178 138 196 152 Q190 170 168 166 Z" fill="#f39a5b" {THIN}/>'
            f'<circle cx="150" cy="138" r="50" fill="none" {LINE}/>')
    beak = f'<path d="M108 130 L30 150 L110 152 Z" fill="#3b3b44" {LINE}/>'
    eye = ('<ellipse cx="138" cy="132" rx="8" ry="9" fill="#3b2a20"/><circle cx="141" cy="129" r="3" fill="#fff"/>'
           '<ellipse cx="160" cy="150" rx="9" ry="5" fill="#f7a8a0" opacity=".8"/>')
    feet = f'<path d="M196 252 v10 M214 252 v10" stroke="#e8504a" stroke-width="6" stroke-linecap="round"/>'
    return water + branch + tail + feet + body + head + beak + eye + sparkle(320, 70, 0.9) + sparkle(60, 80, 0.6, "#3fc1c9")


def straw_sandals():
    """草鞋: a pair of woven straw sandals with straw rope straps, seen from above."""
    def sandal(x, y, ang, flip):
        sole = 'M0 -120 C40 -120 50 -60 44 0 C40 60 38 110 0 116 C-38 110 -40 60 -44 0 C-50 -60 -40 -120 0 -120 Z'
        weave = "".join(f'<path d="M-44 {yy} Q0 {yy + 6} 44 {yy}" stroke="#c99a4e" stroke-width="3"/>' for yy in range(-104, 110, 14))
        weave += '<path d="M-14 -116 V112 M14 -116 V112" stroke="#d9b06a" stroke-width="3"/>'
        sx = -1 if flip else 1
        rope = ('M-40 -20 Q-20 -60 0 -96 Q20 -60 40 -20 M-42 36 Q0 10 42 36')
        return (f'<g transform="translate({x},{y}) rotate({ang}) scale({sx},1)">'
                f'<clipPath id="ss{int(x)}"><path d="{sole}"/></clipPath>'
                f'<path d="{sole}" fill="#f0d494" {LINE}/>'
                f'<g clip-path="url(#ss{int(x)})">{weave}</g>'
                f'<path d="{sole}" fill="none" {LINE}/>'
                f'<path d="{rope}" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
                f'<path d="{rope}" fill="none" stroke="#e0b866" stroke-width="8" stroke-linecap="round" stroke-dasharray="6 4"/>'
                f'<circle cx="0" cy="-96" r="8" fill="#e0b866" {THIN}/>'
                '<path d="M44 0 q16 -4 22 6 M44 0 q18 6 16 18" fill="none" stroke="#c99a4e" stroke-width="4" stroke-linecap="round"/>'
                '<path d="M-6 116 l-6 14 M0 116 v16 M6 116 l6 14" stroke="#c99a4e" stroke-width="4" stroke-linecap="round"/>'
                '</g>')
    return (shadow(200, 352, 160, 10) + sandal(132, 214, -10, False) + sandal(268, 204, 10, True)
            + sparkle(60, 70, 0.8) + sparkle(346, 340, 0.7))


def scrub_sponge():
    """菜瓜布: a green scouring pad scrubbing a dirty pot, soap bubbles all around."""
    pot = (f'<path d="M50 170 H290 V300 Q290 340 250 340 H90 Q50 340 50 300 Z" fill="#c9ccd4" {LINE}/>'
           f'<ellipse cx="170" cy="170" rx="120" ry="30" fill="#e6e8ee" {LINE}/>'
           '<ellipse cx="170" cy="174" rx="104" ry="22" fill="#9aa0ad"/>'
           '<path d="M76 228 q14 -10 26 2 q12 -6 14 8 q-6 14 -22 10 q-20 4 -18 -20 Z M210 286 q14 -12 30 -2 q10 12 -4 20 q-20 6 -26 -18 Z" fill="#b07a4e" opacity=".55"/>'
           '<circle cx="150" cy="300" r="9" fill="#b07a4e" opacity=".5"/><circle cx="246" cy="250" r="6" fill="#b07a4e" opacity=".5"/>'
           f'<rect x="20" y="196" width="34" height="16" rx="8" fill="#9aa0ad" {THIN}/><rect x="286" y="196" width="34" height="16" rx="8" fill="#9aa0ad" {THIN}/>')
    r = _rng(41)
    fibers = "".join(f'<path d="M{-60 + r() * 120:.1f} {-36 + r() * 72:.1f} q{r() * 10 - 5:.1f} {r() * 10 - 5:.1f} {r() * 16 - 8:.1f} {r() * 16 - 8:.1f}" '
                     'fill="none" stroke="#3f9a4a" stroke-width="3" stroke-linecap="round"/>' for _ in range(70))
    pad = (f'<g transform="translate(272,170) rotate(-20)">'
           f'<rect x="-72" y="-46" width="144" height="92" rx="16" fill="#62bd5c" {LINE}/>'
           + fibers +
           f'<rect x="-72" y="-46" width="144" height="92" rx="16" fill="none" {LINE}/>'
           + face(0, -4, 0.7) + '</g>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{rr}" fill="#ffffff" opacity=".9" stroke="#bcd7f5" stroke-width="3"/>'
                      f'<circle cx="{x - rr * .35:.1f}" cy="{y - rr * .35:.1f}" r="{rr * .22:.1f}" fill="#dff1fb"/>'
                      for x, y, rr in [(200, 230, 18), (224, 252, 12), (330, 250, 16), (352, 226, 10), (196, 112, 14), (162, 90, 10), (346, 92, 12), (130, 146, 12)])
    return shadow(190, 350, 160, 10) + pot + bubbles + pad + sparkle(60, 80, 0.8)


def pompoms():
    """彩球: two big fluffy cheerleader pompoms made of shiny crinkly streamers, with short handles."""
    def pom(cx, cy, c1, c2, seed):
        r = _rng(seed)
        pts = []
        n = 40
        for i in range(2 * n):
            a = i / (2 * n) * math.tau
            rad = (100 + r() * 10) if i % 2 == 0 else 80
            pts.append(f"{cx + rad * math.cos(a):.1f} {cy + rad * math.sin(a):.1f}")
        ball = f'<path d="M{" L".join(pts)} Z" fill="{c1}" {THIN}/>'
        strands = []
        for _ in range(90):
            a = r() * math.tau
            L0 = r() * 40
            L1 = 60 + r() * 34
            bend = (r() - .5) * 16
            x0, y0 = cx + L0 * math.cos(a), cy + L0 * math.sin(a)
            x1, y1 = cx + L1 * math.cos(a), cy + L1 * math.sin(a)
            mx = (x0 + x1) / 2 - bend * math.sin(a)
            my = (y0 + y1) / 2 + bend * math.cos(a)
            strands.append(f'<path d="M{x0:.1f} {y0:.1f} Q{mx:.1f} {my:.1f} {x1:.1f} {y1:.1f}" fill="none" stroke="{c2}" stroke-width="5" stroke-linecap="round" opacity=".9"/>')
        shine = f'<ellipse cx="{cx - 30}" cy="{cy - 32}" rx="22" ry="14" transform="rotate(-35 {cx - 30} {cy - 32})" fill="#fff" opacity=".45"/>'
        return ball + "".join(strands) + shine

    handles = (f'<rect x="124" y="236" width="26" height="82" rx="10" fill="#5f6475" {LINE}/>'
               f'<rect x="250" y="226" width="26" height="82" rx="10" fill="#5f6475" {LINE}/>')
    return (shadow(200, 352, 120, 9) + handles + pom(132, 176, "#f48f9b", "#fde0e6", 5) + pom(270, 166, "#6f9be0", "#f6c453", 9)
            + sparkle(200, 300, 0.9) + sparkle(56, 330, 0.7, "#f48f9b") + sparkle(346, 320, 0.7, "#8fc3ea"))


def food_truck():
    """餐車: a small food truck with its side window open, a striped awning, food on the counter and a menu board."""
    body = (f'<path d="M34 300 V120 Q34 98 56 98 H290 Q306 98 306 116 V300 Z" fill="#8fd3c8" {LINE}/>'
            f'<path d="M306 160 H342 Q366 166 370 200 V300 H306 Z" fill="#8fd3c8" {LINE}/>'
            f'<path d="M314 172 H338 Q356 176 360 210 H314 Z" fill="#dff1fb" {THIN}/>'
            f'<rect x="30" y="292" width="344" height="22" rx="8" fill="#5f9e95" {LINE}/>')
    window = (f'<rect x="64" y="150" width="210" height="96" rx="6" fill="#fff3d6" {LINE}/>'
              f'<rect x="58" y="240" width="222" height="16" rx="5" fill="#f2cf9a" {THIN}/>'
              f'<circle cx="104" cy="198" r="24" fill="{SKIN}" {THIN}/>' + face(104, 200, 0.5)
              + f'<path d="M80 186 Q104 160 128 186 Z" fill="#ffffff" {THIN}/>'
              f'<path d="M150 240 V214 H178 V240 Z" fill="#f48f9b" {THIN}/><path d="M166 214 l6 -16" stroke="{INK}" stroke-width="3"/>'
              f'<path d="M196 240 q0 -26 28 -26 q28 0 28 26 Z" fill="#f2bd6e" {THIN}/><path d="M198 230 h52" stroke="#8fd07d" stroke-width="5"/>')
    awning = "".join(f'<path d="M{50 + i * 30} 118 H{80 + i * 30} V148 Q{65 + i * 30} 162 {50 + i * 30} 148 Z" fill="{"#e8504a" if i % 2 == 0 else "#ffffff"}" {THIN}/>'
                     for i in range(8))
    wheels = "".join(f'<circle cx="{x}" cy="316" r="28" fill="#5f6475" {LINE}/><circle cx="{x}" cy="316" r="11" fill="#c9ccd4"/>' for x in (100, 312))
    board = (f'<path d="M156 356 L180 270 H232 L256 356" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
             f'<rect x="170" y="266" width="72" height="72" rx="6" fill="#5a4436" {THIN}/>'
             '<path d="M182 286 h20 M182 302 h30 M182 318 h22" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
             '<circle cx="226" cy="288" r="6" fill="#f6c453"/><circle cx="226" cy="318" r="6" fill="#f6c453"/>')
    return shadow(200, 352, 176, 10) + body + window + awning + wheels + board + sparkle(340, 70, 0.8)


def meal_box():
    """餐盒: a brown paper takeaway box with its lid flipped open, rice, a drumstick, egg and greens inside, paper-wrapped chopsticks."""
    lid = (f'<path d="M84 160 L118 56 H282 L316 160 Z" fill="#d9b48a" {LINE}/>'
           '<path d="M130 74 H270" stroke="#c49a6c" stroke-width="5" stroke-linecap="round"/>'
           '<circle cx="200" cy="110" r="20" fill="#c49a6c" opacity=".5"/><path d="M190 112 q10 -16 20 0" fill="none" stroke="#a87c4e" stroke-width="4"/>')
    opening = f'<path d="M84 160 H316 L300 196 H100 Z" fill="#fff8ec" {LINE}/>'
    rice = "".join(f'<ellipse cx="{x}" cy="{y}" rx="6" ry="4" fill="#ffffff" stroke="#e9e1d3" stroke-width="2"/>'
                   for x, y in [(116, 178), (130, 172), (144, 180), (158, 172), (126, 188), (150, 190), (170, 184)])
    rice_mound = f'<path d="M104 196 Q104 158 150 158 Q186 158 190 196 Z" fill="#ffffff" {THIN}/>'
    leg = (f'<g transform="translate(240,164) rotate(-20)"><ellipse cx="0" cy="0" rx="40" ry="26" fill="#d98a3e" {THIN}/>'
           f'<path d="M34 6 L60 14" stroke="#fff8ec" stroke-width="10" stroke-linecap="round"/>'
           f'<circle cx="62" cy="10" r="7" fill="#fff8ec" {THIN}/><circle cx="64" cy="20" r="7" fill="#fff8ec" {THIN}/>'
           '<path d="M-26 -8 q10 -10 26 -8" fill="none" stroke="#f2bd6e" stroke-width="5" stroke-linecap="round"/></g>')
    egg = f'<ellipse cx="290" cy="186" rx="20" ry="13" fill="#f6e27a" {THIN}/><ellipse cx="290" cy="186" rx="10" ry="7" fill="#f6a623"/>'
    greens = "".join(f'<ellipse cx="{x}" cy="{y}" rx="12" ry="6" transform="rotate({a} {x} {y})" fill="#7cc36c" {THIN}/>' for x, y, a in [(196, 186, 20), (210, 190, -30)])
    body = (f'<path d="M100 196 H300 L282 344 Q280 352 270 352 H130 Q120 352 118 344 Z" fill="#d9b48a" {LINE}/>'
            '<path d="M100 196 L118 344 M300 196 L282 344" fill="none" stroke="#c49a6c" stroke-width="4"/>'
            '<path d="M150 230 V320" stroke="#e9cba4" stroke-width="10" stroke-linecap="round"/>'
            f'<rect x="170" y="250" width="60" height="40" rx="8" fill="#f6e3c7" {THIN}/>'
            '<path d="M186 270 q14 -16 28 0" fill="none" stroke="#8fd07d" stroke-width="5" stroke-linecap="round"/>')
    chop = (f'<g transform="translate(336,266) rotate(12)"><rect x="-13" y="-90" width="26" height="180" rx="6" fill="#ffffff" {THIN}/>'
            '<path d="M-6 -100 V-90 M6 -100 V-90" stroke="#e9c28c" stroke-width="6" stroke-linecap="round"/>'
            '<rect x="-13" y="-30" width="26" height="30" fill="#e8504a"/></g>')
    return (shadow(200, 358, 150, 10) + lid + opening + rice_mound + rice + leg + egg + greens + body + chop
            + sparkle(60, 90, 0.8) + sparkle(340, 60, 0.7))


def tiles():
    """磁磚: a wall of shiny square tiles in white and pale blue with grout lines, a few with a small flower print."""
    out = [f'<rect x="40" y="40" width="320" height="320" rx="16" fill="#c9c2b8" {LINE}/>']
    n = 4
    size = 72
    gap = 6
    start = 40 + (320 - (n * size + (n - 1) * gap)) / 2
    for i in range(n):
        for j in range(n):
            x = start + j * (size + gap)
            y = start + i * (size + gap)
            col = "#ffffff" if (i + j) % 2 == 0 else "#bfe3f5"
            out.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{size}" height="{size}" rx="6" fill="{col}" {THIN}/>')
            if (i, j) in ((0, 1), (1, 3), (2, 0), (3, 2), (1, 1), (2, 2)):
                cx, cy = x + size / 2, y + size / 2
                out.append("".join(f'<circle cx="{cx + 12 * math.cos(math.radians(a)):.1f}" cy="{cy + 12 * math.sin(math.radians(a)):.1f}" r="8" fill="#5b7bd5"/>' for a in range(0, 360, 90)))
                out.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="6" fill="#f6c453"/>')
            out.append(f'<path d="M{x + 10:.1f} {y + 26:.1f} L{x + 26:.1f} {y + 10:.1f}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>')
    out.append(f'<rect x="40" y="40" width="320" height="320" rx="16" fill="none" {LINE}/>')
    return "".join(out) + sparkle(334, 72, 0.9) + sparkle(110, 300, 0.7)


ART = {
    "sand": sand, "bookmark": bookmark, "longevity-peach-bun": longevity_peach_bun,
    "sesame-flatbread": sesame_flatbread, "branch": branch, "crossroads": crossroads,
    "test-tube": test_tube, "sidewalk": sidewalk, "pork-floss": pork_floss,
    "hot-water-bottle": hot_water_bottle, "cork": cork, "satellite": satellite, "runbing-roll": runbing_roll,
    "fluorescent-lamp": fluorescent_lamp, "judo": judo, "juggling": juggling, "magazine": magazine,
    "hairpin": hairpin, "mane": mane, "chisel": chisel, "grocery-store": grocery_store, "corridor": corridor,
    "weeds": weeds, "buffet": buffet, "automatic-door": automatic_door, "wisteria": wisteria, "car-seat": car_seat,
    "amethyst": amethyst, "recycling": recycling, "menu": menu, "cutlery": cutlery, "treasure": treasure,
    "stilts": stilts, "warehouse": warehouse, "kingfisher": kingfisher, "straw-sandals": straw_sandals,
    "scrub-sponge": scrub_sponge, "pompoms": pompoms, "food-truck": food_truck, "meal-box": meal_box, "tiles": tiles,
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
