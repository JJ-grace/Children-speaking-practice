#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part t.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_t.py                  # every picture in this part
    python3 scripts/zhuyin_art_t.py crab             # one picture
    python3 scripts/zhuyin_art_t.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


# ---------- ㄘ ----------

def vegetable_garden():
    """菜園: a fenced garden with three soil beds of lettuce, carrots and cabbages."""
    fence = ""
    for x in range(44, 360, 32):
        fence += f'<path d="M{x} 186 V112 l13 -16 l13 16 V186 Z" fill="#fff8ec" {THIN}/>'
    fence = (f'<rect x="34" y="124" width="332" height="12" rx="4" fill="#f3e4c4" {THIN}/>'
             f'<rect x="34" y="160" width="332" height="12" rx="4" fill="#f3e4c4" {THIN}/>' + fence)
    grass = f'<path d="M20 180 H380 V372 H20 Z" fill="#cfeab0" opacity=".0"/>'
    beds = ""
    beds_def = [(70, 330, 182, 226), (50, 350, 242, 290), (28, 372, 306, 360)]
    for x0, x1, y0, y1 in beds_def:
        beds += (f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" rx="{(y1 - y0) / 2}" fill="#b98a5e" {LINE}/>'
                 f'<path d="M{x0 + 24} {y0 + 10} H{x1 - 24}" stroke="#d2a47a" stroke-width="5" stroke-linecap="round"/>')
    # row 1: lettuce
    r1 = ""
    for x in range(100, 320, 50):
        r1 += (f'<path d="M{x - 20} 204 q-6 -26 12 -30 q8 -14 20 -2 q18 0 12 22 q-2 12 -14 14 h-20 q-10 -2 -10 -4 Z" fill="#9ed37a" {THIN}/>'
               f'<path d="M{x} 204 v-18" stroke="#6fae58" stroke-width="3" stroke-linecap="round"/>')
    # row 2: carrots
    r2 = ""
    for x in range(88, 330, 48):
        r2 += (f'<path d="M{x} 258 l-14 -30 M{x} 258 l0 -36 M{x} 258 l14 -30" stroke="#5fa86e" stroke-width="8" stroke-linecap="round"/>'
               f'<path d="M{x - 15} 268 q0 -12 15 -12 q15 0 15 12 Z" fill="#f7923f" {THIN}/>')
    # row 3: cabbages
    r3 = ""
    for x in range(78, 340, 62):
        r3 += (f'<circle cx="{x}" cy="318" r="27" fill="#bfe3a0" {LINE}/>'
               f'<path d="M{x - 16} 312 q16 -18 32 0 M{x - 10} 326 q10 -10 20 0" fill="none" stroke="#7fbf66" stroke-width="3.5" stroke-linecap="round"/>'
               f'<path d="M{x - 30} 330 q-8 -16 4 -26 M{x + 30} 330 q8 -16 -4 -26" fill="none" stroke="#7fbf66" stroke-width="4" stroke-linecap="round"/>')
    return (shadow(200, 366, 172, 8) + grass + fence + beds + r1 + r2 + r3
            + sparkle(350, 70, 0.9) + sparkle(56, 64, 0.7, "#f9b7c6"))


def shopping_basket():
    """菜籃: a red market basket with a big handle, full of vegetables."""
    handle = (f'<path d="M96 214 C96 40 304 40 304 214" fill="none" stroke="{INK}" stroke-width="24" stroke-linecap="round"/>'
              '<path d="M96 214 C96 40 304 40 304 214" fill="none" stroke="#e8605a" stroke-width="15" stroke-linecap="round"/>')
    leek = (f'<path d="M120 214 L92 86 q10 -8 18 2 L146 214 Z" fill="#7cc36c" {LINE}/>'
            f'<path d="M140 214 L140 70 q12 -6 20 4 L166 214 Z" fill="#8fd07d" {LINE}/>'
            f'<path d="M132 214 L116 120 L132 112 L150 214 Z" fill="#fbfaf2" {THIN}/>')
    carrot = (f'<g transform="translate(276,170) rotate(30)">'
              '<path d="M0 -70 l-12 -30 M0 -70 l0 -36 M0 -70 l12 -30" stroke="#5fa86e" stroke-width="9" stroke-linecap="round"/>'
              f'<path d="M-20 -70 Q0 -78 20 -70 L4 60 Q0 66 -4 60 Z" fill="#f7923f" {LINE}/>'
              f'<path d="M-10 -40 h10 M-6 -10 h9 M-4 20 h7" fill="none" {THIN}/></g>')
    cabbage = (f'<circle cx="214" cy="190" r="50" fill="#cfeab0" {LINE}/>'
               '<path d="M184 182 q30 -34 60 0 M194 204 q20 -18 40 0" fill="none" stroke="#86c06c" stroke-width="4" stroke-linecap="round"/>')
    tomato = (f'<circle cx="160" cy="200" r="32" fill="#e8504a" {LINE}/>'
              '<path d="M150 172 l10 8 l10 -8 l-4 12 h-12 Z" fill="#5fa86e"/>'
              '<ellipse cx="150" cy="192" rx="8" ry="5" fill="#fff" opacity=".6"/>')
    basket = (f'<path d="M66 212 H334 L310 340 Q306 356 290 356 H110 Q94 356 90 340 Z" fill="#f06e6a" {LINE}/>')
    holes = ""
    for row, y in enumerate((244, 278, 312)):
        for i in range(7):
            x = 106 + i * 32 + (16 if row % 2 else 0)
            if x > 300:
                continue
            holes += f'<path d="M{x} {y - 11} l10 11 l-10 11 l-10 -11 Z" fill="#ffd1d0"/>'
    rim = f'<rect x="56" y="204" width="288" height="24" rx="10" fill="#e8504a" {LINE}/>'
    shine = '<path d="M80 212 h60" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>'
    return (shadow(200, 360, 130, 9) + handle + leek + carrot + cabbage + tomato + basket + holes + rim + shine
            + sparkle(352, 96, 0.8) + sparkle(46, 130, 0.6, "#8fc3ea"))


def lawn():
    """草地: a wide patch of mown lawn with stripes, a few flowers."""
    top = "M24 200 C24 110 376 110 376 200 C376 290 24 290 24 200 Z"
    side = f'<path d="M24 200 V240 C24 330 376 330 376 240 V200 C376 290 24 290 24 200 Z" fill="#b98a5e" {LINE}/>'
    defs = f'<defs><clipPath id="lw-top"><path d="{top}"/></clipPath></defs>'
    stripes = ('<g clip-path="url(#lw-top)">'
               + "".join(f'<path d="M{x} 100 l55 0 l-90 200 l-55 0 Z" fill="#8cc96a"/>' for x in range(-40, 420, 110))
               + '</g>')
    lawn_ = f'<path d="{top}" fill="#a8d88a"/>' + stripes + f'<path d="{top}" fill="none" {LINE}/>'
    blades = "".join(f'<path d="M{x} {y} l-6 -18 l8 10 l2 -16 l6 16 l6 -10 l-4 18 Z" fill="#7cc36c" {THIN}/>'
                     for x, y in [(60, 250), (120, 270), (190, 280), (262, 274), (330, 252), (100, 180), (280, 166), (190, 150)])
    flowers = ""
    for x, y, c in [(150, 200, "#ffffff"), (240, 230, "#f9b7c6"), (318, 200, "#ffffff"), (86, 220, "#f6c453"), (230, 150, "#ffffff")]:
        flowers += "".join(f'<circle cx="{x + 8 * math.cos(a)}" cy="{y + 6 * math.sin(a)}" r="6" fill="{c}" stroke="{INK}" stroke-width="2"/>'
                           for a in [i * math.pi * 2 / 5 for i in range(5)])
        flowers += f'<circle cx="{x}" cy="{y}" r="4.5" fill="#f6c453" stroke="{INK}" stroke-width="2"/>'
    return (shadow(200, 330, 176, 10) + defs + side + lawn_ + blades + flowers
            + sparkle(80, 96, 0.9) + sparkle(330, 100, 0.8, "#8fc3ea"))


def _house(x, y, s, wall, roof):
    """A small house whose bottom centre is x, y."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="-40" y="-56" width="80" height="56" fill="{wall}" {LINE}/>'
            f'<path d="M-52 -52 L0 -96 L52 -52 Z" fill="{roof}" {LINE}/>'
            f'<rect x="-10" y="-30" width="20" height="30" rx="3" fill="#c4935f" {THIN}/>'
            f'<rect x="-32" y="-44" width="16" height="14" rx="2" fill="#bfe6f7" {THIN}/>'
            f'<rect x="16" y="-44" width="16" height="14" rx="2" fill="#bfe6f7" {THIN}/>'
            '</g>')


def _round_tree(x, y, s):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="-6" y="-30" width="12" height="30" fill="#a0603a" {THIN}/>'
            f'<circle cx="0" cy="-46" r="26" fill="#7cc36c" {LINE}/></g>')


def village():
    """村莊: a cluster of little houses on green hills, a winding path and trees."""
    hills = (f'<path d="M20 230 C90 160 170 170 230 200 C280 170 340 170 380 200 V340 Q380 360 360 360 H40 Q20 360 20 340 Z" fill="#bfe3a0" {LINE}/>')
    path = '<path d="M200 360 C180 320 250 300 220 262 C200 238 170 236 160 220" fill="none" stroke="#f3e4c4" stroke-width="22" stroke-linecap="round"/>'
    houses = (_house(104, 212, 0.85, "#fff4e6", "#e8605a") + _house(300, 200, 0.8, "#fffaf0", "#6fa8dc")
              + _house(202, 184, 0.65, "#fff4e6", "#f6c453")
              + _house(110, 330, 1.0, "#fffaf0", "#8f7bd1") + _house(300, 334, 1.05, "#fff4e6", "#f7923f"))
    trees = _round_tree(40, 236, 0.8) + _round_tree(364, 226, 0.75) + _round_tree(250, 214, 0.7) + _round_tree(196, 300, 0.75)
    return (shadow(200, 364, 176, 8) + hills + path + trees + houses
            + sparkle(70, 80, 0.9) + sparkle(330, 80, 0.8, "#f9b7c6"))


# ---------- ㄙ ----------

def _numeral(d, color, dots, dot_color):
    num = (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="66" stroke-linecap="round" stroke-linejoin="round"/>'
           f'<path d="{d}" fill="none" stroke="{color}" stroke-width="56" stroke-linecap="round" stroke-linejoin="round"/>')
    n = len(dots)
    row = "".join(f'<circle cx="{200 + (i - (n - 1) / 2) * 50}" cy="356" r="15" fill="{dot_color}" {LINE}/>' for i in range(n))
    return num + row


def four():
    """四: a big puffy numeral 4 with four dots under it."""
    d = "M244 290 V70 L104 228 H306"
    return (shadow(200, 330, 130, 8) + _numeral(d, "#a8d88a", range(4), "#f6c453")
            + '<path d="M228 100 V180" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".7"/>'
            + sparkle(80, 80, 0.8) + sparkle(340, 130, 0.6, "#f48f9b"))


def garlic():
    """蒜頭: a white garlic bulb with clove lines and roots, and one clove beside it."""
    bulb = "M200 70 C192 130 92 150 92 238 C92 306 146 334 200 334 C254 334 308 306 308 238 C308 150 208 130 200 70 Z"
    neck = f'<path d="M190 82 Q186 50 200 36 Q214 50 210 82 Z" fill="#efe2c8" {LINE}/>'
    roots = "".join(f'<path d="M{x} 332 q{dx} 14 {dx * 2} 26" fill="none" stroke="#c9b08a" stroke-width="4" stroke-linecap="round"/>'
                    for x, dx in [(170, -6), (186, -3), (200, 0), (214, 3), (230, 6)])
    lines = ('<path d="M200 96 C150 150 140 260 170 330 M200 96 C250 150 260 260 230 330 M200 96 C200 180 200 260 200 334 '
             'M196 110 C110 170 110 280 140 322 M204 110 C290 170 290 280 260 322" fill="none" stroke="#d9b8d8" stroke-width="4" stroke-linecap="round"/>')
    clove = (f'<g transform="translate(320,300) rotate(24)">'
             f'<path d="M0 -50 C-30 -20 -34 30 -8 40 Q8 44 20 34 C30 6 18 -24 0 -50 Z" fill="#fbf7f0" {LINE}/>'
             '<path d="M2 -40 C-6 -10 -8 16 -2 34" fill="none" stroke="#d9b8d8" stroke-width="3.5"/></g>')
    shine = '<path d="M122 220 q0 -40 26 -66" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>'
    return (shadow(210, 352, 140, 9) + roots + f'<path d="{bulb}" fill="#fbf7f0" {LINE}/>' + lines + shine + neck + clove
            + sparkle(80, 90, 0.8) + sparkle(330, 110, 0.7, "#f9b7c6"))


def pinecone():
    """松果: a brown pinecone with rows of scales and a pine-needle twig."""
    twig = (f'<path d="M206 70 Q240 40 300 34" fill="none" stroke="#8a5a3c" stroke-width="10" stroke-linecap="round"/>'
            + "".join(f'<path d="M{x} {y} l{dx} {dy}" stroke="#5fa86e" stroke-width="5" stroke-linecap="round"/>'
                      for x, y in [(240, 46), (262, 40), (284, 36)] for dx, dy in [(-10, -34), (6, -36), (18, -28), (-4, 30), (12, 30)]))
    cone = f'<ellipse cx="200" cy="215" rx="100" ry="140" fill="#a8683e" {LINE}/>'
    scales = ""
    for j, y in enumerate(range(108, 346, 30)):
        half = 100 * math.sqrt(max(0, 1 - ((y - 215) / 140) ** 2)) - 8
        n = max(2, int(half * 2 / 44))
        w = half * 2 / n
        for k in range(n):
            x = 200 - half + w * (k + 0.5) + (w / 4 if j % 2 else -w / 4)
            scales += (f'<path d="M{x - w / 2 + 2} {y - 8} Q{x} {y + 26} {x + w / 2 - 2} {y - 8}" fill="#c98a5e" {THIN}/>'
                       f'<path d="M{x - 6} {y + 4} q6 4 12 0" fill="none" stroke="#f3d9b5" stroke-width="3" stroke-linecap="round"/>')
    defs = '<defs><clipPath id="pc-c"><ellipse cx="200" cy="215" rx="98" ry="138"/></clipPath></defs>'
    return (shadow(200, 362, 110, 9) + defs + twig + cone + f'<g clip-path="url(#pc-c)">{scales}</g>'
            + f'<ellipse cx="200" cy="215" rx="100" ry="140" fill="none" {LINE}/>'
            + sparkle(80, 120, 0.8) + sparkle(330, 300, 0.7, "#8fc3ea"))


def pine_tree():
    """松樹: a tall pine tree with jagged layered branches and a brown trunk."""
    trunk = f'<rect x="184" y="290" width="32" height="70" rx="6" fill="#a0603a" {LINE}/>'
    tiers = ""
    for top, bot, half, col in [(176, 306, 150, "#4f9560"), (118, 236, 116, "#5fa86e"), (66, 170, 84, "#6fb57a"), (34, 110, 52, "#7cc36c")]:
        n = 6
        d = f"M200 {top} L{200 + half} {bot}"
        for i in range(n - 1, -1, -1):
            x = 200 - half + i * 2 * half / n
            d += f" L{x + half / n} {bot - 16} L{x} {bot}"
        tiers += f'<path d="{d} Z" fill="{col}" {LINE}/>'
    cone = "".join(f'<path d="M{x} 360 l-6 -18 l8 10 l2 -16 l6 16 l6 -10 l-4 18 Z" fill="#8fd07d" {THIN}/>' for x in (150, 250, 280))
    return (shadow(200, 360, 120, 9) + trunk + tiers + cone + sparkle(70, 90, 0.8) + sparkle(334, 120, 0.7, "#8fc3ea"))


def traffic_cone():
    """三角錐: an orange traffic cone with white stripes on a square base."""
    base = (f'<path d="M64 318 H336 L360 352 Q362 360 352 360 H48 Q38 360 40 352 Z" fill="#e8742c" {LINE}/>')
    cone = f'<path d="M180 62 Q200 48 220 62 L292 330 H108 Z" fill="#f7923f" {LINE}/>'
    s1 = f'<path d="M163 126 H237 L250 176 H150 Z" fill="#ffffff" {THIN}/>'
    s2 = f'<path d="M140 212 H260 L274 264 H126 Z" fill="#ffffff" {THIN}/>'
    shine = '<path d="M190 80 L160 300" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>'
    return shadow(200, 362, 160, 8) + base + cone + s1 + s2 + shine + sparkle(80, 100, 0.8) + sparkle(330, 90, 0.7, "#8fc3ea")


def triangle():
    """三角形: a big flat triangle shape with rounded corners and a happy face."""
    d = "M200 74 L340 318 H60 Z"
    tri = (f'<path d="{d}" fill="{INK}" stroke="{INK}" stroke-width="44" stroke-linejoin="round"/>'
           f'<path d="{d}" fill="#f9b7c6" stroke="#f9b7c6" stroke-width="34" stroke-linejoin="round"/>'
           '<path d="M186 110 L120 230" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>')
    return (shadow(200, 352, 160, 8) + tri + face(200, 250, 1.2)
            + sparkle(70, 90, 0.9) + sparkle(334, 100, 0.8, "#8fc3ea"))


def loofah():
    """絲瓜: long ridged green loofahs hanging from a vine with a yellow flower."""
    vine = (f'<path d="M24 64 C100 40 180 84 260 56 S360 50 380 70" fill="none" stroke="#6aa04e" stroke-width="7" stroke-linecap="round"/>'
            '<path d="M330 60 q14 -24 0 -36 q-12 -6 -14 8" fill="none" stroke="#6aa04e" stroke-width="3.5" stroke-linecap="round"/>')
    leaf = (f'<path d="M70 56 C40 70 34 120 60 134 C70 116 90 118 92 130 C116 116 116 70 70 56 Z" fill="#8fd07d" {LINE}/>'
            '<path d="M70 62 L72 120" stroke="#6aa04e" stroke-width="3"/>')

    def gourd(x, y, s, col, dark):
        body = f'M0 0 C20 6 30 70 32 150 C34 230 34 270 6 276 C-24 274 -28 230 -28 150 C-28 70 -20 6 0 0 Z'
        ridges = "".join(f'<path d="M{dx * 0.3} 10 C{dx * 0.8} 80 {dx * 0.8} 200 {dx * 0.5} 268" fill="none" stroke="{dark}" stroke-width="4" stroke-linecap="round"/>'
                         for dx in (-16, 0, 16))
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<path d="M0 0 V-24" stroke="#6aa04e" stroke-width="6"/>'
                f'<path d="{body}" fill="{col}" {LINE}/>' + ridges
                + f'<path d="M0 272 q6 10 12 0" fill="#c9b08a" {THIN}/>'
                + '<path d="M-18 40 C-24 90 -24 140 -20 180" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/></g>')
    flower = "".join(f'<ellipse cx="{300 + 22 * math.cos(a)}" cy="{100 + 22 * math.sin(a)}" rx="16" ry="12" '
                     f'transform="rotate({math.degrees(a)} {300 + 22 * math.cos(a)} {100 + 22 * math.sin(a)})" fill="#f6d743" {THIN}/>'
                     for a in [i * 2 * math.pi / 5 - math.pi / 2 for i in range(5)])
    flower += f'<circle cx="300" cy="100" r="9" fill="#f0a830" {THIN}/><path d="M300 76 V64" stroke="#6aa04e" stroke-width="5"/>'
    return (shadow(200, 362, 110, 8) + vine + leaf + gourd(140, 88, 0.95, "#a8d88a", "#76b058") + gourd(220, 76, 1.04, "#8cc96a", "#5f9f46")
            + flower + sparkle(350, 200, 0.8) + sparkle(56, 250, 0.7, "#f9b7c6"))


def forest():
    """森林: many trees, pines and round ones, crowded together with mushrooms."""
    def pine(x, y, s, col):
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<rect x="-8" y="-24" width="16" height="24" fill="#a0603a" {THIN}/>'
                f'<path d="M0 -150 L44 -70 H24 L56 -20 H-56 L-24 -70 H-44 Z" fill="{col}" {LINE}/></g>')

    def round_(x, y, s, col):
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<rect x="-9" y="-50" width="18" height="50" fill="#a0603a" {THIN}/>'
                f'<path d="M-46 -70 C-60 -110 -30 -150 0 -146 C30 -150 60 -110 46 -70 C40 -46 -40 -46 -46 -70 Z" fill="{col}" {LINE}/></g>')
    ground = f'<path d="M20 300 C100 280 300 280 380 300 V340 Q380 360 360 360 H40 Q20 360 20 340 Z" fill="#bfe3a0" {LINE}/>'
    back = (pine(70, 250, 1.1, "#4f9560") + round_(150, 236, 1.0, "#6fb57a") + pine(232, 240, 1.25, "#5fa86e")
            + round_(318, 246, 1.05, "#7cc36c"))
    front = (round_(56, 330, 1.0, "#8fd07d") + pine(130, 336, 1.15, "#5fa86e") + round_(214, 340, 1.1, "#7cc36c")
             + pine(296, 334, 1.05, "#4f9560") + round_(358, 330, 0.8, "#8fd07d"))
    mush = (f'<rect x="168" y="336" width="10" height="16" rx="3" fill="#fffaf0" {THIN}/>'
            f'<path d="M158 340 q15 -26 30 0 Z" fill="#e8504a" {THIN}/>'
            '<circle cx="168" cy="332" r="3" fill="#fff"/>')
    return shadow(200, 362, 176, 8) + back + ground + front + mush + sparkle(352, 70, 0.8) + sparkle(200, 50, 0.6, "#f9b7c6")


def _note(x, y, s=1.0, col="#8f7bd1"):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<ellipse cx="0" cy="0" rx="10" ry="7.5" transform="rotate(-20)" fill="{col}"/>'
            f'<path d="M8 -3 V-36 q10 4 14 14" fill="none" stroke="{col}" stroke-width="4" stroke-linecap="round"/></g>')


def triangle_instrument():
    """三角鐵: a silver musical triangle hanging on a red string, struck by a beater."""
    string = f'<path d="M196 76 Q200 40 204 30" fill="none" stroke="#e8504a" stroke-width="5" stroke-linecap="round"/>'
    holder = f'<rect x="176" y="18" width="48" height="18" rx="8" fill="#5f6475" {THIN}/>'
    d = "M180 112 L200 76 L330 316 H70 L170 130"
    tri = (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>'
           f'<path d="{d}" fill="none" stroke="#cfd8e0" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>'
           '<path d="M206 98 L310 290" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>')
    beater = (f'<path d="M190 270 L356 168" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
              '<path d="M190 270 L356 168" stroke="#cfd8e0" stroke-width="6" stroke-linecap="round"/>'
              f'<path d="M330 184 L362 164" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
              '<path d="M330 184 L362 164" stroke="#e8504a" stroke-width="13" stroke-linecap="round"/>')
    hit = '<path d="M176 246 l-14 -8 M172 264 l-18 0 M178 282 l-12 10" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/>'
    return (shadow(200, 340, 140, 8) + string + holder + tri + beater + hit
            + _note(80, 130) + _note(320, 90, 0.9, "#f48f9b") + _note(100, 230, 0.75, "#8fc3ea") + sparkle(350, 300, 0.7))


# ---------- ㄧ ----------

def toothpaste():
    """牙膏: a toothpaste tube with its cap off, squeezing out a striped swirl."""
    tube = ('<g transform="translate(190,236) rotate(-18)">'
            f'<path d="M-150 -52 L76 -46 Q108 -42 110 -18 V18 Q108 42 76 46 L-150 52 Z" fill="#ffffff" {LINE}/>'
            f'<rect x="-170" y="-56" width="26" height="112" rx="5" fill="#e9f5fc" {LINE}/>'
            '<path d="M-164 -40 h14 M-164 -20 h14 M-164 0 h14 M-164 20 h14 M-164 40 h14" stroke="#9fbfd8" stroke-width="3"/>'
            '<path d="M-120 -50 L-20 -47 L-20 47 L-120 50 Z" fill="#8fc3ea"/>'
            '<path d="M-10 -47 L10 -46.5 L10 46.5 L-10 47 Z" fill="#e8504a"/>'
            f'<path d="M-150 -52 L76 -46 Q108 -42 110 -18 V18 Q108 42 76 46 L-150 52 Z" fill="none" {LINE}/>'
            # a tooth on the tube
            f'<path d="M30 -20 q12 -10 22 0 q10 -10 22 0 q6 16 -4 30 q-4 16 -8 14 q-4 -10 -10 -10 q-6 0 -10 10 q-4 2 -8 -14 q-10 -14 -4 -30 Z" fill="#ffffff" {THIN}/>'
            f'<rect x="110" y="-14" width="22" height="28" rx="4" fill="#dfe8f0" {THIN}/>'
            '<path d="M-130 -30 H60" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>'
            '</g>')
    # paste swirl out of the nozzle
    rib = "M318 194 C350 180 378 200 368 230 C358 260 318 262 312 240 C308 224 330 218 340 232"
    paste = (f'<path d="{rib}" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
             f'<path d="{rib}" fill="none" stroke="#ffffff" stroke-width="21" stroke-linecap="round"/>'
             f'<path d="{rib}" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>')
    cap = (f'<g transform="translate(290,322) rotate(10)"><rect x="-30" y="-24" width="60" height="48" rx="10" fill="#6fa8dc" {LINE}/>'
           '<path d="M-18 -14 v28 M-6 -14 v28 M6 -14 v28 M18 -14 v28" stroke="#4f86bd" stroke-width="3"/></g>')
    return shadow(200, 344, 160, 9) + tube + paste + cap + sparkle(70, 90, 0.8) + sparkle(90, 330, 0.7, "#8fc3ea")


def post_box():
    """郵筒: Taiwan's green and red post boxes side by side, a letter going in."""
    def box(x, col, dark):
        return (f'<rect x="{x - 14}" y="300" width="28" height="44" fill="#6b6b78" {THIN}/>'
                f'<rect x="{x - 38}" y="340" width="76" height="16" rx="5" fill="#6b6b78" {THIN}/>'
                f'<path d="M{x - 62} 300 V130 Q{x - 62} 76 {x} 76 Q{x + 62} 76 {x + 62} 130 V300 Q{x + 62} 310 {x + 52} 310 H{x - 52} Q{x - 62} 310 {x - 62} 300 Z" fill="{col}" {LINE}/>'
                f'<rect x="{x - 40}" y="136" width="80" height="16" rx="7" fill="#3d3a44" {THIN}/>'
                f'<rect x="{x - 26}" y="196" width="52" height="40" rx="6" fill="#fffaf0" {THIN}/>'
                f'<path d="M{x - 14} 208 h28 M{x - 14} 222 h20" stroke="{dark}" stroke-width="4" stroke-linecap="round"/>'
                f'<path d="M{x - 46} 110 Q{x - 40} 92 {x - 22} 88" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
                f'<path d="M{x - 48} 170 V280" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".35"/>')
    letter = (f'<g transform="translate(118,118) rotate(-8)">'
              f'<rect x="-30" y="-40" width="60" height="44" rx="4" fill="#ffffff" {THIN}/>'
              f'<path d="M-30 -40 L0 -16 L30 -40" fill="none" {THIN}/></g>')
    return (shadow(200, 360, 170, 8) + box(118, "#5fa86e", "#5fa86e") + box(282, "#e8504a", "#e8504a") + letter
            + sparkle(200, 50, 0.8) + sparkle(360, 230, 0.6, "#8fc3ea"))


def _scallop_rect(x0, y0, x1, y1, r, step):
    """A rectangle whose edges have little bites, like a stamp's perforation."""
    def holes(a, b):
        n = int(abs(b - a) // step)
        pad = (abs(b - a) - n * step) / 2
        return [a + (pad + step * (i + 0.5)) * (1 if b > a else -1) for i in range(n)]
    p = [f"M{x0} {y0}"]
    for c in holes(x0, x1):
        p.append(f"L{c - r} {y0} A{r} {r} 0 0 0 {c + r} {y0}")
    p.append(f"L{x1} {y0}")
    for c in holes(y0, y1):
        p.append(f"L{x1} {c - r} A{r} {r} 0 0 0 {x1} {c + r}")
    p.append(f"L{x1} {y1}")
    for c in holes(x1, x0):
        p.append(f"L{c + r} {y1} A{r} {r} 0 0 0 {c - r} {y1}")
    p.append(f"L{x0} {y1}")
    for c in holes(y1, y0):
        p.append(f"L{x0} {c + r} A{r} {r} 0 0 0 {x0} {c - r}")
    return " ".join(p) + " Z"


def stamp():
    """郵票: a postage stamp with perforated edges showing a mountain and sun, with a postmark."""
    back = (f'<g transform="rotate(10 250 200)"><path d="{_scallop_rect(180, 60, 340, 250, 8, 22)}" fill="#ffe4ea" {LINE}/>'
            f'<rect x="198" y="78" width="124" height="154" fill="#f9b7c6" {THIN}/>'
            f'<path d="M260 110 q-20 -22 -36 -2 q-12 18 36 50 q48 -32 36 -50 q-16 -20 -36 2 Z" fill="#e8504a" {THIN}/></g>')
    front = (f'<g transform="rotate(-8 180 230)"><path d="{_scallop_rect(70, 110, 270, 350, 9, 24)}" fill="#ffffff" {LINE}/>'
             f'<rect x="92" y="132" width="156" height="196" fill="#bfe6f7" {THIN}/>'
             f'<circle cx="206" cy="180" r="22" fill="#f6c453" {THIN}/>'
             f'<path d="M92 300 L150 210 L182 256 L206 228 L248 300 V328 H92 Z" fill="#7cc36c" {THIN}/>'
             '<path d="M150 210 L136 232 L150 226 L162 236 Z" fill="#fff"/>'
             f'<path d="M92 300 C140 286 200 300 248 290 V328 H92 Z" fill="#a8d88a" {THIN}/></g>')
    mark = ('<g opacity=".55" fill="none" stroke="#5f6475" stroke-width="4" stroke-linecap="round">'
            '<circle cx="288" cy="296" r="42"/>'
            '<path d="M220 270 q16 -10 32 0 t32 0 t32 0 t32 0 M220 292 q16 -10 32 0 t32 0 t32 0 t32 0 M220 314 q16 -10 32 0 t32 0 t32 0 t32 0"/></g>')
    return shadow(190, 366, 140, 8) + back + front + mark + sparkle(64, 80, 0.8) + sparkle(352, 360, 0.6, "#8fc3ea")


def swim_ring():
    """游泳圈: a red-and-white swim ring floating on water."""
    ring = "M50 196 A150 98 0 1 0 350 196 A150 98 0 1 0 50 196 Z M140 190 A60 32 0 1 1 260 190 A60 32 0 1 1 140 190 Z"
    defs = f'<defs><clipPath id="sr-ring"><path d="{ring}" clip-rule="evenodd"/></clipPath></defs>'
    water = (f'<path d="M20 250 q30 -16 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V340 Q380 360 360 360 H40 Q20 360 20 340 Z" fill="#9fd6f2" {LINE}/>')
    wedges = ""
    for i in range(0, 8, 2):
        a0 = i * math.pi / 4 + 0.2
        a1 = a0 + math.pi / 4
        wedges += (f'<path d="M200 194 L{200 + 300 * math.cos(a0)} {194 + 300 * math.sin(a0)} '
                   f'L{200 + 300 * math.cos(a1)} {194 + 300 * math.sin(a1)} Z" fill="#e8504a"/>')
    body = (f'<path d="{ring}" fill="#ffffff" fill-rule="evenodd"/>'
            f'<g clip-path="url(#sr-ring)">{wedges}'
            '<path d="M70 236 C130 300 270 300 330 236" fill="none" stroke="#000" stroke-width="20" opacity=".06"/></g>'
            f'<path d="{ring}" fill="none" fill-rule="evenodd" {LINE}/>'
            '<path d="M96 150 Q150 110 220 108" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".8"/>')
    front = ('<path d="M30 300 q30 -16 60 0 t60 0 t60 0 t60 0 t60 0 t40 -6" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity=".85"/>')
    return water + defs + body + front + sparkle(70, 80, 0.9) + sparkle(340, 70, 0.7, "#8fc3ea")


def eyes():
    """眼睛: a close-up of two big open eyes with brows and lashes."""
    skin = f'<rect x="26" y="104" width="348" height="212" rx="100" fill="{SKIN}" {LINE}/>'
    out = []
    for cx, flip in ((120, -1), (280, 1)):
        alm = f"M{cx - 58} 214 C{cx - 34} 166 {cx + 34} 166 {cx + 58} 214 C{cx + 34} 256 {cx - 34} 256 {cx - 58} 214 Z"
        cid = f"ey{cx}"
        out.append(f'<defs><clipPath id="{cid}"><path d="{alm}"/></clipPath></defs>'
                   f'<path d="{alm}" fill="#ffffff"/>'
                   f'<g clip-path="url(#{cid})"><circle cx="{cx}" cy="212" r="32" fill="#9a6a44"/>'
                   f'<circle cx="{cx}" cy="212" r="16" fill="#3d2c22"/>'
                   f'<circle cx="{cx + 10}" cy="200" r="8" fill="#fff"/><circle cx="{cx - 10}" cy="224" r="4" fill="#fff"/></g>'
                   f'<path d="{alm}" fill="none" {LINE}/>'
                   f'<path d="M{cx - 58} 214 C{cx - 34} 166 {cx + 34} 166 {cx + 58} 214" fill="none" stroke="{EYE}" stroke-width="8" stroke-linecap="round"/>')
        for k, (dx, dy) in enumerate([(-30, -24), (0, -31), (30, -24)]):
            out.append(f'<path d="M{cx + dx} {184 + (0 if k == 1 else 4)} l{dx * 0.25 + flip * 4} {-16}" stroke="{EYE}" stroke-width="5" stroke-linecap="round"/>')
        out.append(f'<path d="M{cx - 50} 146 Q{cx} 120 {cx + 50} 146" fill="none" stroke="#7a5a44" stroke-width="12" stroke-linecap="round"/>')
    nose = f'<path d="M192 280 q8 10 16 0" fill="none" stroke="#d9a07a" stroke-width="5" stroke-linecap="round"/>'
    blush = "".join(f'<ellipse cx="{x}" cy="282" rx="24" ry="11" fill="{BLUSH}" opacity=".7"/>' for x in (86, 314))
    return shadow(200, 340, 150, 8) + skin + blush + "".join(out) + nose + sparkle(56, 70, 0.8) + sparkle(350, 360, 0.6, "#8fc3ea")


def swallow():
    """燕子: a swallow flying, dark blue back, white belly, red throat, long forked tail."""
    tail = (f'<path d="M242 214 L372 150 L330 200 L380 268 Z" fill="#3d4a7a" {LINE}/>')
    wing_back = f'<path d="M178 188 C206 120 270 64 352 40 C300 92 262 150 236 204 Z" fill="#33406a" {LINE}/>'
    body = f'<path d="M84 176 C110 140 190 150 252 196 C258 214 244 230 226 232 C170 238 104 226 84 176 Z" fill="#3d4a7a" {LINE}/>'
    belly = f'<path d="M110 200 C150 230 210 236 244 220 C220 246 150 246 110 200 Z" fill="#ffffff" {THIN}/>'
    throat = f'<path d="M84 176 C88 196 104 208 122 206 C118 190 106 178 84 176 Z" fill="#e8504a" {THIN}/>'
    beak = f'<path d="M86 170 L62 178 L86 184 Z" fill="#5a4436" {THIN}/>'
    wing_front = f'<path d="M168 204 C200 250 254 300 330 330 C270 330 200 300 150 222 Z" fill="#4a5a8e" {LINE}/>'
    eye = (f'<ellipse cx="112" cy="172" rx="7" ry="8" fill="{EYE}"/><circle cx="114.5" cy="169" r="2.6" fill="#fff"/>')
    return (shadow(210, 360, 100, 8) + wing_back + tail + body + belly + throat + beak + eye + wing_front
            + sparkle(70, 80, 0.8) + sparkle(110, 300, 0.7, "#8fc3ea"))


def cherries():
    """櫻桃: two shiny red cherries joined by their stems, with a leaf."""
    stems = (f'<path d="M150 236 C160 160 190 110 222 74" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
             '<path d="M150 236 C160 160 190 110 222 74" fill="none" stroke="#7cb85f" stroke-width="5" stroke-linecap="round"/>'
             f'<path d="M262 220 C256 160 240 110 222 74" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
             '<path d="M262 220 C256 160 240 110 222 74" fill="none" stroke="#7cb85f" stroke-width="5" stroke-linecap="round"/>')
    leaf = (f'<path d="M222 74 C250 40 310 40 330 60 C300 90 250 92 222 74 Z" fill="#8fd07d" {LINE}/>'
            '<path d="M228 72 C260 64 290 60 318 60" fill="none" stroke="#6aa04e" stroke-width="3"/>')

    def cherry(cx, cy, r):
        return (f'<path d="M{cx} {cy - r + 8} C{cx - r * 1.1} {cy - r - 10} {cx - r * 1.2} {cy + r * 0.9} {cx} {cy + r} '
                f'C{cx + r * 1.2} {cy + r * 0.9} {cx + r * 1.1} {cy - r - 10} {cx} {cy - r + 8} Z" fill="#e23b45" {LINE}/>'
                f'<ellipse cx="{cx - r * 0.42}" cy="{cy - r * 0.25}" rx="{r * 0.16}" ry="{r * 0.28}" fill="#fff" opacity=".75" transform="rotate(20 {cx - r * 0.42} {cy - r * 0.25})"/>')
    return (shadow(205, 342, 140, 9) + stems + leaf + cherry(150, 268, 72) + cherry(262, 256, 66)
            + face(150, 278, 0.8) + sparkle(70, 90, 0.8) + sparkle(350, 160, 0.7, "#f9b7c6"))


def parrot():
    """鸚鵡: a colourful macaw parrot with a hooked beak, perched on a branch."""
    tail = (f'<path d="M200 250 L196 372 L222 360 L236 250 Z" fill="#4f86d6" {LINE}/>'
            f'<path d="M222 246 L240 366 L262 348 L248 244 Z" fill="#e8504a" {LINE}/>')
    branch = (f'<path d="M40 272 C140 262 260 270 370 256" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
              '<path d="M40 272 C140 262 260 270 370 256" fill="none" stroke="#a0603a" stroke-width="14" stroke-linecap="round"/>'
              f'<path d="M330 258 C340 236 366 228 380 234 C372 256 350 262 330 258 Z" fill="#8fd07d" {THIN}/>')
    body = f'<path d="M184 64 C116 66 112 160 140 220 C160 268 220 282 246 246 C270 200 258 120 238 92 C224 72 206 62 184 64 Z" fill="#e8504a" {LINE}/>'
    wing = (f'<path d="M206 140 C260 140 280 210 250 286 C226 260 204 210 206 140 Z" fill="#f6c453" {LINE}/>'
            f'<path d="M214 186 C258 196 268 250 250 286 C230 266 214 234 214 186 Z" fill="#4f86d6" {LINE}/>'
            '<path d="M226 220 L248 232 M222 244 L244 260" stroke="#3a6ab0" stroke-width="3.5" stroke-linecap="round"/>')
    cheek = f'<path d="M140 96 C150 76 186 76 192 104 C190 130 156 136 140 118 Z" fill="#ffffff" {THIN}/>'
    beak = (f'<path d="M144 100 C108 92 88 122 102 156 C108 136 120 126 140 128 Z" fill="#f3e4c4" {LINE}/>'
            f'<path d="M140 128 C124 132 116 144 122 152 C134 150 146 142 148 130 Z" fill="#4a4047" {THIN}/>')
    eye = f'<circle cx="168" cy="100" r="9" fill="{EYE}"/><circle cx="171" cy="97" r="3" fill="#fff"/>'
    feet = "".join(f'<path d="M{x} 262 q-4 14 6 18 M{x + 10} 262 q2 14 12 16" fill="none" stroke="#6b6b78" stroke-width="6" stroke-linecap="round"/>' for x in (170, 206))
    return (shadow(210, 372, 90, 7) + tail + body + wing + cheek + beak + eye + branch + feet
            + sparkle(330, 80, 0.9) + sparkle(70, 200, 0.7, "#8fc3ea"))


def hanger():
    """衣架: a wooden clothes hanger with a metal hook, hanging on a rail."""
    rail = (f'<path d="M30 82 H370" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
            '<path d="M30 82 H370" stroke="#cfd8e0" stroke-width="11" stroke-linecap="round"/>')
    hook = (f'<path d="M200 170 V104 C200 60 252 60 250 96" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
            '<path d="M200 170 V104 C200 60 252 60 250 96" fill="none" stroke="#cfd8e0" stroke-width="7" stroke-linecap="round"/>')
    arm = "M52 288 C110 250 160 188 200 168 C240 188 290 250 348 288"
    wood = (f'<path d="{arm}" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{arm}" fill="none" stroke="#e0b07c" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/>'
            '<path d="M80 270 C120 244 160 200 196 180" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>')
    bar = (f'<path d="M62 300 V312 H338 V300" fill="none" stroke="{INK}" stroke-width="13" stroke-linejoin="round"/>'
           '<path d="M62 300 V312 H338 V300" fill="none" stroke="#cfd8e0" stroke-width="7" stroke-linejoin="round"/>')
    return (shadow(200, 352, 140, 8) + rail + hook + bar + wood
            + sparkle(70, 160, 0.8) + sparkle(334, 160, 0.7, "#f9b7c6"))


def youtiao():
    """油條: one long golden fried dough stick, two puffy strands stuck together, standing across a bowl of soy milk."""
    bowl = (f'<path d="M206 262 Q214 352 292 354 Q370 352 378 262 Z" fill="#8fc3ea" {LINE}/>'
            f'<ellipse cx="292" cy="262" rx="86" ry="26" fill="#ffffff" {LINE}/><ellipse cx="292" cy="264" rx="70" ry="17" fill="#fbf0d2"/>')
    def strand(dx, c, hi):
        L = [(-190, 22), (-150, 31), (-108, 25), (-64, 32), (-20, 25), (26, 32), (70, 26), (114, 32), (156, 24), (186, 18)]
        left = [(dx - w, y) for y, w in L]; right = [(dx + w, y) for y, w in reversed(L)]
        pts = left + right
        d = f'M{pts[0][0]} {pts[0][1]} '
        n = len(pts)
        for i in range(n):   # smooth closed curve through the bumpy outline
            p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
            d += (f'C{p1[0] + (p2[0] - p0[0]) / 6:.1f} {p1[1] + (p2[1] - p0[1]) / 6:.1f} {p2[0] - (p3[0] - p1[0]) / 6:.1f} {p2[1] - (p3[1] - p1[1]) / 6:.1f} {p2[0]} {p2[1]} ')
        return (f'<path d="{d}Z" fill="{c}" {LINE}/>'
                + "".join(f'<path d="M{dx - 12} {y} q12 9 25 2" fill="none" stroke="#b8702a" stroke-width="4" stroke-linecap="round"/>' for y in (-150, -96, -40, 18, 76, 132))
                + "".join(f'<path d="M{dx - 14} {y} v22" stroke="{hi}" stroke-width="7" stroke-linecap="round"/>' for y in (-130, -74, -14, 44, 102)))
    stick = f'<g transform="translate(168,196) rotate(38)">{strand(-25, "#e3a03f", "#ffd993")}{strand(25, "#eeb455", "#ffe7ae")}</g>'
    return shadow(200, 360, 160, 8) + bowl + stick + sparkle(60, 90, 0.8) + sparkle(350, 190, 0.6, "#f9b7c6")


# ---------- ㄨ ----------

def five():
    """五: a big puffy numeral 5 with five dots under it."""
    d = "M270 72 H150 L138 172 C190 144 276 156 276 226 C276 300 170 312 128 268"
    return (shadow(200, 330, 130, 8) + _numeral(d, "#f6c453", range(5), "#8fc3ea")
            + '<path d="M162 90 H240" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".7"/>'
            + sparkle(80, 90, 0.8) + sparkle(338, 120, 0.6, "#f48f9b"))


def apron():
    """圍裙: a pink apron with neck loop, waist ties, a heart pocket and frilly hem."""
    loop = f'<path d="M160 96 C150 40 250 40 240 96" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>' \
           '<path d="M160 96 C150 40 250 40 240 96" fill="none" stroke="#f48f9b" stroke-width="9" stroke-linecap="round"/>'
    ties = (f'<path d="M100 196 C64 210 50 250 40 290" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
            '<path d="M100 196 C64 210 50 250 40 290" fill="none" stroke="#f48f9b" stroke-width="9" stroke-linecap="round"/>'
            f'<path d="M300 196 C336 210 350 250 360 290" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
            '<path d="M300 196 C336 210 350 250 360 290" fill="none" stroke="#f48f9b" stroke-width="9" stroke-linecap="round"/>')
    hem = "".join(f'<circle cx="{x}" cy="338" r="17" fill="#ffffff" {THIN}/>' for x in range(98, 310, 30))
    body = (f'<path d="M150 90 H250 V166 Q250 186 280 190 Q306 194 306 220 L318 330 Q318 342 300 342 H100 Q82 342 82 330 L94 220 '
            f'Q94 194 120 190 Q150 186 150 166 Z" fill="#f9b7c6" {LINE}/>')
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#ffffff" opacity=".85"/>'
                   for x, y in [(176, 116), (224, 136), (126, 224), (274, 230), (116, 300), (290, 300), (200, 210)])
    pocket = (f'<rect x="146" y="240" width="108" height="72" rx="14" fill="#ffffff" {THIN}/>'
              f'<path d="M200 296 C176 280 170 262 182 256 C190 252 198 258 200 264 C202 258 210 252 218 256 C230 262 224 280 200 296 Z" fill="#e8504a" {THIN}/>')
    waist = f'<rect x="92" y="186" width="216" height="18" rx="8" fill="#f48f9b" {THIN}/>'
    return (shadow(200, 362, 130, 8) + loop + ties + hem + body + dots + waist + pocket
            + sparkle(70, 90, 0.8) + sparkle(336, 96, 0.7, "#8fc3ea"))


def goggles():
    """蛙鏡: blue swim goggles with an elastic strap and water drops."""
    strap = (f'<path d="M56 200 C20 300 380 300 344 200" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
             '<path d="M56 200 C20 300 380 300 344 200" fill="none" stroke="#4f86d6" stroke-width="14" stroke-linecap="round"/>')
    lens = ""
    for cx in (128, 272):
        lens += (f'<ellipse cx="{cx}" cy="196" rx="76" ry="58" fill="#4f86d6" {LINE}/>'
                 f'<ellipse cx="{cx}" cy="196" rx="58" ry="42" fill="#bfe6f7" {THIN}/>'
                 f'<path d="M{cx - 34} 180 Q{cx - 24} 162 {cx - 4} 160" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>'
                 f'<circle cx="{cx + 28}" cy="214" r="6" fill="#fff" opacity=".8"/>')
    bridge = f'<rect x="188" y="186" width="24" height="18" rx="6" fill="#3a6ab0" {THIN}/>'
    drops = "".join(f'<path d="M{x} {y} q-10 14 0 20 q10 -6 0 -20 Z" fill="#8fc3ea" {THIN}/>' for x, y in [(80, 86), (320, 80), (200, 300), (350, 300)])
    return shadow(200, 340, 150, 8) + strap + lens + bridge + drops + sparkle(200, 90, 0.8) + sparkle(50, 320, 0.6, "#f6c453")


def alien():
    """外星人: a friendly green alien with a big head, antennae and waving arms."""
    ant = ""
    for x0, x1 in ((160, 120), (240, 280)):
        ant += (f'<path d="M{x0} 90 Q{(x0 + x1) / 2} 60 {x1} 40" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
                f'<circle cx="{x1}" cy="40" r="15" fill="#f6c453" {LINE}/>')
    body = (f'<path d="M150 236 Q140 340 160 350 H240 Q260 340 250 236 Z" fill="#a8e08a" {LINE}/>'
            f'<path d="M156 254 C120 240 90 210 82 176" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
            '<path d="M156 254 C120 240 90 210 82 176" fill="none" stroke="#a8e08a" stroke-width="17" stroke-linecap="round"/>'
            f'<path d="M244 254 C280 260 300 290 312 318" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
            '<path d="M244 254 C280 260 300 290 312 318" fill="none" stroke="#a8e08a" stroke-width="17" stroke-linecap="round"/>'
            f'<circle cx="80" cy="166" r="18" fill="#a8e08a" {LINE}/><circle cx="314" cy="326" r="18" fill="#a8e08a" {LINE}/>'
            f'<rect x="164" y="340" width="28" height="22" rx="10" fill="#a8e08a" {THIN}/><rect x="208" y="340" width="28" height="22" rx="10" fill="#a8e08a" {THIN}/>'
            f'<circle cx="200" cy="290" r="14" fill="#cdf0b8" {THIN}/>')
    head = f'<ellipse cx="200" cy="160" rx="112" ry="88" fill="#a8e08a" {LINE}/>'
    eyes_ = ""
    for x in (156, 244):
        eyes_ += (f'<ellipse cx="{x}" cy="160" rx="30" ry="36" fill="#3d2c4a" transform="rotate({-15 if x < 200 else 15} {x} 160)"/>'
                  f'<circle cx="{x + 10}" cy="146" r="10" fill="#fff"/><circle cx="{x - 8}" cy="174" r="4" fill="#fff"/>')
    mouth = f'<path d="M182 206 q18 18 36 0" fill="none" stroke="{EYE}" stroke-width="5" stroke-linecap="round"/>'
    blush = "".join(f'<ellipse cx="{x}" cy="206" rx="14" ry="8" fill="{BLUSH}" opacity=".75"/>' for x in (122, 278))
    stars = "".join(f'<path d="M{x} {y} l5 10 l11 1 l-8 8 l3 11 l-11 -6 l-11 6 l3 -11 l-8 -8 l11 -1 Z" fill="#f6c453" {THIN}/>' for x, y in [(56, 60), (344, 120), (60, 300)])
    return shadow(200, 362, 90, 8) + ant + body + head + eyes_ + blush + mouth + stars


def kaleidoscope():
    """萬花筒: a decorated kaleidoscope tube and the colourful pattern seen inside it."""
    view = '<g transform="translate(132,132)">'
    view += f'<circle cx="0" cy="0" r="96" fill="#3d3a5c" {LINE}/>'
    cols = ["#f48f9b", "#f6c453", "#8fc3ea", "#a8d88a", "#c3a6e8", "#f7923f"]
    for i in range(12):
        a = i * 30
        view += f'<path d="M0 0 C14 -30 10 -62 0 -84 C-10 -62 -14 -30 0 0 Z" transform="rotate({a})" fill="{cols[i % 6]}" stroke="#fff" stroke-width="2"/>'
    for i in range(6):
        a = i * 60 + 30
        view += f'<circle cx="0" cy="-48" r="9" transform="rotate({a})" fill="{cols[(i + 2) % 6]}" stroke="#fff" stroke-width="2"/>'
    view += '<circle cx="0" cy="0" r="16" fill="#fff8ec" stroke="#fff" stroke-width="2"/><circle cx="0" cy="0" r="8" fill="#f48f9b"/></g>'
    tube = ('<g transform="translate(250,270) rotate(-32)">'
            f'<rect x="-150" y="-22" width="34" height="44" rx="8" fill="#5f6475" {LINE}/>'
            f'<rect x="-122" y="-42" width="250" height="84" rx="12" fill="#8f7bd1" {LINE}/>'
            '<path d="M-90 -42 V42 M90 -42 V42" stroke="#f6c453" stroke-width="12"/>'
            + "".join(f'<path d="M{x} -12 l5 10 l11 1 l-8 8 l3 11 l-11 -6 l-11 6 l3 -11 l-8 -8 l11 -1 Z" fill="#f6c453"/>' for x in (-50, 10))
            + '<circle cx="50" cy="14" r="9" fill="#f9b7c6"/><circle cx="-20" cy="24" r="7" fill="#8fc3ea"/>'
            + '<path d="M-100 -30 H110" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>'
            f'<ellipse cx="128" cy="0" rx="16" ry="42" fill="#f6c453" {LINE}/>'
            '<path d="M128 -30 L122 0 L128 30 L134 0 Z" fill="#f48f9b"/></g>')
    return shadow(250, 352, 130, 8) + view + tube + sparkle(330, 80, 0.9) + sparkle(60, 330, 0.7, "#f9b7c6")


def peas():
    """豌豆: an open green pea pod with round peas inside, two smiling."""
    pod = f'<path d="M36 214 C90 120 300 110 364 176 C320 280 110 300 36 214 Z" fill="#7cc36c" {LINE}/>'
    inner = f'<path d="M64 206 C120 156 290 144 338 184 C300 246 120 258 64 206 Z" fill="#cfeab0" {THIN}/>'
    pea_s = ""
    for i, x in enumerate(range(100, 320, 46)):
        y = 206 - 8 * math.sin((x - 80) / 240 * math.pi)
        pea_s += (f'<circle cx="{x}" cy="{y}" r="24" fill="#9ed37a" {LINE}/>'
                  f'<circle cx="{x - 8}" cy="{y - 9}" r="6" fill="#fff" opacity=".7"/>')
    faces = face(146, 194, 0.55) + face(238, 190, 0.55)
    flap = f'<path d="M64 206 C110 120 300 90 350 160 C300 130 150 130 64 206 Z" fill="#a8d88a" {LINE}/>'
    stem = (f'<path d="M40 214 C24 200 20 176 34 160" fill="none" stroke="#5f9f46" stroke-width="7" stroke-linecap="round"/>'
            '<path d="M34 160 q-12 -14 2 -26 q12 -4 12 8" fill="none" stroke="#5f9f46" stroke-width="3.5" stroke-linecap="round"/>')
    loose = "".join(f'<circle cx="{x}" cy="{y}" r="20" fill="#9ed37a" {LINE}/><circle cx="{x - 6}" cy="{y - 7}" r="5" fill="#fff" opacity=".7"/>' for x, y in [(250, 320), (296, 312)])
    return (shadow(200, 330, 160, 9) + stem + pod + inner + pea_s + faces + flap + loose
            + sparkle(70, 90, 0.8) + sparkle(340, 80, 0.7, "#f9b7c6"))


def koala():
    """無尾熊: a grey koala hugging a tree trunk, big fluffy ears and black nose."""
    trunk = (f'<path d="M262 20 C252 140 256 260 262 380 H322 C318 260 316 140 326 20 Z" fill="#c4935f" {LINE}/>'
             '<path d="M282 60 q-6 30 0 60 M300 200 q6 30 0 60" fill="none" stroke="#a0703f" stroke-width="4" stroke-linecap="round"/>')
    leaves = "".join(f'<path d="M{x} {y} C{x + 20 * d} {y - 24} {x + 50 * d} {y - 20} {x + 60 * d} {y - 6} C{x + 40 * d} {y + 8} {x + 16 * d} {y + 8} {x} {y} Z" fill="#9ccf9b" {THIN}/>'
                     for x, y, d in [(324, 74, 1), (326, 120, 1), (262, 300, -1)])
    body = f'<ellipse cx="196" cy="268" rx="84" ry="90" fill="#b8b8c6" {LINE}/>'
    belly = '<ellipse cx="190" cy="282" rx="48" ry="58" fill="#e6e6ee"/>'
    arms = (f'<path d="M226 210 C258 206 286 200 300 214" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/>'
            '<path d="M226 210 C258 206 286 200 300 214" fill="none" stroke="#b8b8c6" stroke-width="31" stroke-linecap="round"/>'
            f'<path d="M240 310 C268 312 290 304 302 316" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/>'
            '<path d="M240 310 C268 312 290 304 302 316" fill="none" stroke="#b8b8c6" stroke-width="31" stroke-linecap="round"/>')
    ears = "".join(f'<circle cx="{x}" cy="96" r="50" fill="#b8b8c6" {LINE}/><circle cx="{x}" cy="100" r="30" fill="#f2f0f6"/>' for x in (92, 260))
    head = f'<ellipse cx="176" cy="150" rx="94" ry="82" fill="#b8b8c6" {LINE}/>'
    nose = (f'<path d="M176 132 C200 132 204 160 198 184 C194 200 158 200 154 184 C148 160 152 132 176 132 Z" fill="#4a4047" {THIN}/>'
            '<ellipse cx="168" cy="148" rx="6" ry="9" fill="#fff" opacity=".5"/>')
    eyes_ = "".join(f'<ellipse cx="{x}" cy="136" rx="8" ry="10" fill="{EYE}"/><circle cx="{x + 3}" cy="132" r="3" fill="#fff"/>' for x in (122, 230))
    blush = "".join(f'<ellipse cx="{x}" cy="174" rx="15" ry="8" fill="{BLUSH}" opacity=".75"/>' for x in (112, 240))
    mouth = f'<path d="M166 206 q10 8 20 0" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>'
    return (shadow(220, 374, 130, 7) + trunk + leaves + ears + body + belly + head + eyes_ + blush + nose + mouth + arms
            + sparkle(56, 320, 0.8) + sparkle(370, 200, 0.6, "#f9b7c6"))


def centipede():
    """蜈蚣: a long wavy centipede with many segments and many little legs on each side."""
    n = 11
    pts = []
    for i in range(n):
        t = i / (n - 1)
        x = 96 + 240 * t
        y = 214 - 34 * math.sin(2 * math.pi * t)
        dx = 240
        dy = -34 * 2 * math.pi * math.cos(2 * math.pi * t)
        L = math.hypot(dx, dy)
        pts.append((x, y, dx / L, dy / L))
    legs = ""
    segs = ""
    for i, (x, y, tx, ty) in enumerate(pts):
        if i == 0:
            continue
        nx, ny = -ty, tx
        for s in (1, -1):
            x1, y1 = x + s * nx * 20, y + s * ny * 20
            x2, y2 = x + s * nx * 50 - tx * 10, y + s * ny * 50 - ty * 10
            legs += (f'<path d="M{x1:.1f} {y1:.1f} L{x2:.1f} {y2:.1f}" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
                     f'<path d="M{x1:.1f} {y1:.1f} L{x2:.1f} {y2:.1f}" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/>')
    for i in range(n - 1, 0, -1):
        x, y, tx, ty = pts[i]
        ang = math.degrees(math.atan2(ty, tx))
        r = 27 if i < n - 1 else 22
        segs += (f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r * 0.62}" ry="{r}" transform="rotate({ang:.1f} {x:.1f} {y:.1f})" fill="#e8604a" {LINE}/>'
                 f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r * 0.35}" ry="{r * 0.5}" transform="rotate({ang:.1f} {x:.1f} {y:.1f})" fill="#f7923f"/>')
    x, y, tx, ty = pts[-1]
    tail = (f'<path d="M{x + tx * 14:.1f} {y + ty * 14:.1f} l{tx * 34 - ty * 18:.1f} {ty * 34 + tx * 18:.1f} M{x + tx * 14:.1f} {y + ty * 14:.1f} l{tx * 34 + ty * 18:.1f} {ty * 34 - tx * 18:.1f}" '
            f'stroke="{INK}" stroke-width="7" stroke-linecap="round"/>')
    hx, hy, _, _ = pts[0]
    ants = (f'<path d="M{hx - 8} {hy - 24} Q{hx - 30} {hy - 70} {hx - 10} {hy - 92}" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M{hx + 10} {hy - 24} Q{hx + 10} {hy - 74} {hx + 40} {hy - 88}" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>')
    head = f'<circle cx="{hx}" cy="{hy}" r="38" fill="#c9453f" {LINE}/>' + face(hx, hy - 4, 0.75)
    return (shadow(204, 330, 160, 9) + '<g transform="translate(200,214) scale(1.12) translate(-200,-214)">' + tail + legs + segs + ants + head + '</g>'
            + sparkle(330, 70, 0.8) + sparkle(70, 330, 0.7, "#8fc3ea"))


ART = {
    "vegetable-garden": vegetable_garden,
    "shopping-basket": shopping_basket,
    "lawn": lawn,
    "village": village,
    "four": four,
    "garlic": garlic,
    "pinecone": pinecone,
    "pine-tree": pine_tree,
    "traffic-cone": traffic_cone,
    "triangle": triangle,
    "loofah": loofah,
    "forest": forest,
    "triangle-instrument": triangle_instrument,
    "toothpaste": toothpaste,
    "post-box": post_box,
    "stamp": stamp,
    "swim-ring": swim_ring,
    "eyes": eyes,
    "swallow": swallow,
    "cherries": cherries,
    "parrot": parrot,
    "hanger": hanger,
    "youtiao": youtiao,
    "five": five,
    "apron": apron,
    "goggles": goggles,
    "alien": alien,
    "kaleidoscope": kaleidoscope,
    "peas": peas,
    "koala": koala,
    "centipede": centipede,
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
