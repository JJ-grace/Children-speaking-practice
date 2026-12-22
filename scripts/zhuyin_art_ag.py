#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part ag.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_ag.py                  # every picture in this part
    python3 scripts/zhuyin_art_ag.py bride            # one picture
    python3 scripts/zhuyin_art_ag.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _tube(d, color, w=18):
    """A brown-edged thick stroke (arms, hoses, poles)."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 8}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


def _star(cx, cy, r, ir=None, n=5, rot=-90):
    ir = ir or r * 0.45
    pts = []
    for i in range(n * 2):
        rr = r if i % 2 == 0 else ir
        a = math.radians(rot + i * 180 / n)
        pts.append(f"{cx + rr * math.cos(a):.1f} {cy + rr * math.sin(a):.1f}")
    return "M" + " L".join(pts) + " Z"


def _heart(x, y, s=1.0, color="#e8504a"):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M0 10 C-22 -6 -14 -24 0 -12 C14 -24 22 -6 0 10 Z" '
            f'fill="{color}"/>')


def _spade(x, y, s=1.0, color="#4a4047"):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M0 -14 C-20 2 -16 16 -2 10 L-6 18 H6 L2 10 '
            f'C16 16 20 2 0 -14 Z" fill="{color}"/>')


def _tree(x, y, s=1.0, c="#8fd07d"):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="-7" y="-10" width="14" height="40" rx="4" fill="#c99a72" {THIN}/>'
            f'<path d="M0 -90 L34 -30 H18 L40 4 H-40 L-18 -30 H-34 Z" fill="{c}" {THIN}/></g>')


# ---------- ㄑ ----------

def spring_water():
    """泉水: clear water bubbling out between mossy rocks into a small round pool, trees behind."""
    out = [_tree(64, 170, 1.0, "#9fd68c"), _tree(336, 160, 1.1, "#86c878"), _tree(300, 190, 0.8, "#a9dc95")]
    # pool
    out.append(f'<ellipse cx="200" cy="318" rx="164" ry="46" fill="#bfe3fb" {LINE}/>')
    out.append('<ellipse cx="200" cy="320" rx="132" ry="30" fill="#d8f0ff"/>'
               '<path d="M120 318 q24 -10 48 0 M226 330 q22 -9 44 0 M150 340 q16 -6 32 0" fill="none" stroke="#8fc3ea" stroke-width="4" stroke-linecap="round"/>')
    # rocks
    out.append(f'<path d="M84 300 Q70 220 130 186 Q172 168 186 214 L190 300 Z" fill="#b8b2a8" {LINE}/>'
               f'<path d="M210 300 L214 210 Q230 160 282 182 Q338 214 318 300 Z" fill="#a9a39a" {LINE}/>'
               '<path d="M100 214 q20 -26 50 -30 M234 196 q24 -12 48 -4" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>'
               '<path d="M96 196 q14 -22 40 -24 q20 -2 34 12 q-30 -6 -74 12 Z" fill="#8fd07d"/>'
               '<path d="M226 190 q20 -18 50 -12 q20 6 28 18 q-36 -16 -78 -6 Z" fill="#8fd07d"/>')
    # dark gap between the rocks with water flowing out and down into the pool
    out.append(f'<path d="M180 232 Q200 206 220 232 Q222 250 200 254 Q178 250 180 232 Z" fill="#4f6a86" {THIN}/>')
    out.append(f'<path d="M182 240 Q200 232 218 240 Q236 280 232 312 Q200 322 168 312 Q164 280 182 240 Z" fill="#8fd0f5" {THIN}/>'
               '<path d="M192 246 Q186 280 184 306 M208 246 Q214 280 216 306 M200 250 V310" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" opacity=".9"/>')
    out.append('<path d="M150 318 q14 -16 28 -2 M222 316 q14 -14 28 2" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')
    for x, y, r in [(170, 300, 6), (236, 296, 5), (150, 290, 4), (252, 282, 4), (200, 330, 5)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#8fc3ea" stroke-width="2.5"/>')
    out.append(sparkle(340, 290, 0.6, "#ffffff") + sparkle(64, 330, 0.6, "#ffffff") + sparkle(200, 90, 0.7))
    return "".join(out)


def _digit(d, x, y, s, color="#ffffff", w=16):
    return (f'<path transform="translate({x},{y}) scale({s})" d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 7}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path transform="translate({x},{y}) scale({s})" d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


def sports_jersey():
    """球衣: a red team jersey laid flat, seen from the back, with a big white number 10 and striped sleeves."""
    red = "#ee6a5f"
    body = (f'<path d="M140 52 Q200 76 260 52 L340 92 L370 166 L318 186 L306 160 L306 352 Q200 366 94 352 L94 160 L82 186 L30 166 L60 92 Z" '
            f'fill="{red}" {LINE}/>')
    collar = f'<path d="M140 52 Q200 80 260 52 Q252 72 200 80 Q148 72 140 52 Z" fill="#ffffff" {THIN}/>'
    sleeves = ('<path d="M44 150 L74 162 M50 136 L80 148" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>'
               '<path d="M356 150 L326 162 M350 136 L320 148" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>')
    sides = ('<path d="M100 170 V346 M300 170 V346" stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity=".9"/>'
             '<path d="M100 338 Q200 352 300 338" stroke="#c94f47" stroke-width="5" fill="none"/>')
    one = _digit("M0 -50 L14 -62 V62", 142, 236, 1.0, w=22)
    zero = (f'<ellipse cx="236" cy="236" rx="46" ry="62" fill="none" stroke="{INK}" stroke-width="29"/>'
            '<ellipse cx="236" cy="236" rx="46" ry="62" fill="none" stroke="#ffffff" stroke-width="22"/>')
    name = '<path d="M150 116 H250" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".9"/>'
    return shadow(200, 362, 140, 9) + body + collar + sleeves + sides + name + one + zero + sparkle(352, 60, 0.8) + sparkle(46, 320, 0.7)


def soba_noodles():
    """蕎麥麵: cold grey-brown soba strands piled on a square bamboo tray, chopsticks lifting some, a blue dipping cup."""
    tray = (f'<path d="M30 250 L200 200 L370 250 L200 306 Z" fill="#e7c48a" {LINE}/>'
            f'<path d="M30 250 V270 L200 326 L370 270 V250 L200 306 Z" fill="#c99a5a" {LINE}/>')
    slats = "".join(f'<path d="M{30 + i * 17:.1f} {250 - i * 5:.1f} L{200 + i * 17:.1f} {306 - i * 5.6:.1f}" stroke="#c99a5a" stroke-width="2.5"/>'
                    for i in range(1, 10))
    out = [shadow(200, 330, 170, 12), tray, slats]
    # mound of strands: back fill then many wavy strands
    out.append(f'<path d="M92 252 Q100 176 196 166 Q296 170 304 248 Q200 280 92 252 Z" fill="#a8927a" {THIN}/>')
    cols = ["#c7b49c", "#8e7a64", "#b8a48c"]
    k = 0
    for row in range(7):
        y = 182 + row * 12
        half = 60 + row * 14 if row < 4 else 102 - (row - 4) * 2
        x0, x1 = 196 - half, 196 + half
        d = f"M{x0} {y}"
        x = x0
        while x < x1:
            d += f" q8 -10 16 0 q8 10 16 0"
            x += 32
        out.append(f'<path d="{d}" fill="none" stroke="{cols[k % 3]}" stroke-width="5" stroke-linecap="round"/>')
        k += 1
    # lifted strands + chopsticks
    out.append('<path d="M230 120 q-10 40 6 80 M240 118 q4 40 -8 84 M250 122 q-6 34 10 76" fill="none" stroke="#8e7a64" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="M180 110 L330 70 M186 128 L334 90" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
               '<path d="M180 110 L330 70 M186 128 L334 90" stroke="#e8c48c" stroke-width="5" stroke-linecap="round"/>')
    nori = "".join(f'<rect x="{x}" y="{y}" width="22" height="7" rx="2" fill="#3f5a48" transform="rotate({r} {x} {y})"/>'
                   for x, y, r in [(150, 178, 14), (190, 168, -10), (214, 184, 24), (170, 196, -30), (130, 200, 6)])
    out.append(nori)
    out.append(f'<path d="M270 300 L278 362 Q312 374 346 362 L354 300 Z" fill="#8fc3ea" {LINE}/>'
               f'<ellipse cx="312" cy="300" rx="42" ry="13" fill="#5a3a2a" {LINE}/>'
               '<path d="M284 324 q28 10 56 0" stroke="#ffffff" stroke-width="5" fill="none" opacity=".8"/>'
               '<circle cx="298" cy="342" r="5" fill="#fff"/><circle cx="326" cy="342" r="5" fill="#fff"/>')
    out.append("".join(f'<circle cx="{x}" cy="{y}" r="7" fill="#a5dc7c" stroke="#5aa95f" stroke-width="2.5"/>' for x, y in [(70, 340), (88, 352), (60, 358)]))
    out.append(f'<path d="M100 342 q8 -18 20 0 q2 10 -10 12 q-12 -2 -10 -12 Z" fill="#9ccf5a" {THIN}/>')
    out.append(sparkle(60, 120, 0.8) + sparkle(360, 160, 0.7, "#8fc3ea"))
    return "".join(out)


def marker_pen():
    """簽字筆: one black marker pen with its cap off, drawing a thick black wavy line on paper."""
    paper = f'<g transform="rotate(-4 200 300)"><rect x="40" y="220" width="320" height="140" rx="10" fill="#ffffff" {LINE}/></g>'
    line = (f'<path d="M66 316 C100 262 130 340 168 296 C196 264 214 300 232 290" fill="none" stroke="#2f2a2e" stroke-width="12" stroke-linecap="round"/>')
    pen = ('<g transform="translate(250,262) rotate(-50)">'
           f'<path d="M-18 -16 L-6 -16 L-2 -4 L-2 4 L-6 16 L-18 16 Z" fill="#2f2a2e" {THIN}/>'
           f'<path d="M-18 -18 H14 V18 H-18 Z" fill="#6b6570" {THIN}/>'
           f'<rect x="10" y="-22" width="200" height="44" rx="12" fill="#ffffff" {LINE}/>'
           f'<rect x="60" y="-22" width="70" height="44" fill="#2f2a2e" {THIN}/>'
           '<path d="M74 -6 H116 M74 6 H104" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>'
           f'<rect x="196" y="-22" width="14" height="44" rx="6" fill="#2f2a2e" {THIN}/>'
           '<path d="M24 -12 H186" stroke="#e6e6ea" stroke-width="5" stroke-linecap="round"/>'
           '</g>')
    pen_tip = '<path d="M228 288 L236 296" stroke="#2f2a2e" stroke-width="10" stroke-linecap="round"/>'
    cap = ('<g transform="translate(90,130) rotate(30)">'
           f'<rect x="-50" y="-26" width="100" height="52" rx="14" fill="#2f2a2e" {LINE}/>'
           f'<rect x="-26" y="-40" width="72" height="14" rx="6" fill="#4a4550" {THIN}/>'
           '<path d="M-36 -12 H30" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".4"/></g>')
    return shadow(200, 362, 160, 8) + paper + line + pen_tip + pen + cap + sparkle(330, 360 - 40, 0.6) + sparkle(200, 70, 0.8)


def periscope():
    """潛望鏡: a grey periscope tube sticking up out of the sea, its head turned with a shiny round lens."""
    sky = ''
    tube = (f'<rect x="176" y="120" width="48" height="200" fill="#a7b2c2" {LINE}/>'
            f'<path d="M168 130 Q168 74 224 74 H292 V166 H224 V140 Z" fill="#a7b2c2" {LINE}/>'
            f'<rect x="168" y="196" width="64" height="16" rx="4" fill="#8592a6" {THIN}/>'
            f'<rect x="168" y="250" width="64" height="16" rx="4" fill="#8592a6" {THIN}/>'
            '<path d="M188 140 V300" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".45"/>'
            f'<rect x="286" y="66" width="22" height="108" rx="8" fill="#6b7790" {LINE}/>'
            f'<ellipse cx="312" cy="120" rx="18" ry="40" fill="#8fd0f5" {LINE}/>'
            '<ellipse cx="308" cy="104" rx="6" ry="12" fill="#ffffff" opacity=".85"/>')
    sea = (f'<path d="M20 300 Q60 280 100 300 T180 300 T260 300 T340 300 T380 300 V372 H20 Z" fill="#8fc3ea" {LINE}/>'
           '<path d="M40 334 q20 -10 40 0 M140 350 q20 -10 40 0 M250 332 q20 -10 40 0 M320 354 q16 -8 32 0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>'
           '<path d="M150 300 q-20 -14 -40 -4 M250 300 q20 -14 40 -4" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#8fc3ea" stroke-width="3"/>' for x, y, r in [(150, 280, 7), (248, 276, 6), (140, 256, 4)])
    gull = f'<path d="M70 110 q14 -14 28 0 q14 -14 28 0" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    return sky + tube + sea + bubbles + gull + sparkle(350, 60, 0.7) + sparkle(80, 200, 0.6, "#8fc3ea")


# ---------- ㄒ ----------

def _hair_long(cx, cy, color):
    return (f'<path d="M{cx - 66} {cy + 70} C{cx - 84} {cy - 40} {cx - 40} {cy - 76} {cx} {cy - 74} C{cx + 40} {cy - 76} {cx + 84} {cy - 40} {cx + 66} {cy + 70} '
            f'Q{cx + 40} {cy + 80} {cx + 44} {cy + 20} L{cx - 44} {cy + 20} Q{cx - 40} {cy + 80} {cx - 66} {cy + 70} Z" fill="{color}" {LINE}/>')


def bride():
    """新娘: a bride in a long white wedding gown and veil with a tiara, holding a pink bouquet."""
    out = [shadow(200, 370, 120, 9)]
    hx, hy = 200, 112
    # veil behind
    out.append(f'<path d="M150 80 Q80 200 56 356 Q120 370 160 340 L200 120 Z" fill="#eef6fb" opacity=".95" {THIN}/>'
               f'<path d="M250 80 Q320 200 344 356 Q280 370 240 340 L200 120 Z" fill="#eef6fb" opacity=".95" {THIN}/>')
    out.append(_hair_long(hx, hy, "#8a5a3c"))
    # gown
    out.append(f'<path d="M168 190 Q200 180 232 190 L238 236 Q300 300 316 362 Q200 378 84 362 Q100 300 162 236 Z" fill="#ffffff" {LINE}/>'
               '<path d="M162 236 Q200 250 238 236" fill="none" stroke="#d6dde6" stroke-width="5"/>'
               '<path d="M140 300 q20 30 10 58 M200 280 V366 M260 300 q-20 30 -10 58" fill="none" stroke="#e3e9ef" stroke-width="4" stroke-linecap="round"/>')
    out.append(_tube("M172 204 Q150 236 182 262", SKIN, 15) + _tube("M228 204 Q250 236 218 262", SKIN, 15))
    # bouquet
    for x, y, c in [(186, 258, "#f7a8b8"), (214, 258, "#f9c0cc"), (200, 244, "#f48f9b"), (176, 242, "#ffd36b"), (224, 242, "#f7a8b8"), (200, 268, "#f48f9b")]:
        out.append(f'<circle cx="{x}" cy="{y}" r="13" fill="{c}" {THIN}/><circle cx="{x}" cy="{y}" r="4" fill="#fff" opacity=".7"/>')
    out.append('<path d="M180 272 l-10 18 M220 272 l10 18" stroke="#8fd07d" stroke-width="7" stroke-linecap="round"/>'
               f'<path d="M192 276 L200 316 L208 276 Z" fill="#f9c0cc" {THIN}/>')
    # head
    out.append(f'<rect x="{hx - 13}" y="{hy + 52}" width="26" height="24" rx="8" fill="{SKIN}" {THIN}/>')
    out.append(f'<ellipse cx="{hx}" cy="{hy}" rx="56" ry="56" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M{hx - 58} {hy - 2} C{hx - 50} {hy - 60} {hx + 50} {hy - 64} {hx + 58} {hy - 2} C{hx + 30} {hy - 40} {hx - 30} {hy - 40} {hx - 58} {hy - 2} Z" fill="#8a5a3c" {THIN}/>')
    out.append(face(hx, hy + 10, 0.8, eye_gap=20))
    out.append(f'<path d="M{hx - 26} {hy - 50} L{hx - 16} {hy - 72} L{hx - 4} {hy - 56} L{hx} {hy - 78} L{hx + 4} {hy - 56} L{hx + 16} {hy - 72} L{hx + 26} {hy - 50} Z" fill="#f6c453" {THIN}/>'
               f'<circle cx="{hx}" cy="{hy - 62}" r="4" fill="#8fc3ea"/>')
    out.append(sparkle(70, 80, 0.8, "#f9b7c6") + sparkle(336, 70, 0.8) + sparkle(340, 250, 0.6))
    return "".join(out)


def firefighter():
    """消防員: a firefighter in a red helmet and yellow suit with reflective stripes, spraying water from a hose."""
    out = [shadow(170, 370, 100, 9)]
    suit = "#f2c94c"
    # hose behind body, coming from bottom
    out.append(_tube("M120 372 Q60 330 96 290 Q130 254 196 250 L276 210", "#e8504a", 18))
    # legs and boots
    for x in (146, 194):
        out.append(f'<rect x="{x - 17}" y="290" width="34" height="58" rx="6" fill="{suit}" {THIN}/>'
                   f'<rect x="{x - 17}" y="318" width="34" height="8" fill="#c9cdd6"/>'
                   f'<path d="M{x - 22} 368 V342 H{x + 20} Q{x + 30} 352 {x + 26} 368 Z" fill="#3f3a44" {THIN}/>')
    # body
    out.append(f'<path d="M122 192 Q170 178 218 192 L226 300 H114 Z" fill="{suit}" {LINE}/>'
               '<path d="M118 250 H222" stroke="#c9cdd6" stroke-width="12"/><path d="M118 250 H222" stroke="#e8eaef" stroke-width="5"/>'
               '<path d="M170 196 V296" stroke="#d9a93a" stroke-width="4"/>')
    # arms forward holding hose
    out.append(_tube("M134 204 Q140 250 196 250", suit, 22) + _tube("M206 204 Q240 222 262 214", suit, 22))
    out.append(f'<circle cx="198" cy="250" r="14" fill="#4a4047" {THIN}/><circle cx="264" cy="212" r="14" fill="#4a4047" {THIN}/>')
    # nozzle and water
    out.append(f'<g transform="translate(286,206) rotate(-24)"><rect x="-14" y="-12" width="44" height="24" rx="5" fill="#c9cdd6" {THIN}/>'
               f'<rect x="28" y="-9" width="12" height="18" rx="3" fill="#a7adb9" {THIN}/></g>')
    out.append('<path d="M322 188 Q356 150 372 196" fill="none" stroke="#8fc3ea" stroke-width="16" stroke-linecap="round"/>'
               '<path d="M322 188 Q356 150 372 196" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')
    out.append("".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#8fc3ea"/>' for x, y, r in [(372, 222, 7), (360, 240, 5), (380, 250, 5)]))
    # head
    out.append(f'<rect x="157" y="160" width="26" height="30" rx="8" fill="{SKIN}" {THIN}/>')
    out.append(f'<ellipse cx="170" cy="130" rx="50" ry="48" fill="{SKIN}" {LINE}/>')
    out.append(face(170, 140, 0.8, eye_gap=19))
    # helmet
    out.append(f'<path d="M96 118 Q100 50 170 46 Q240 50 244 118 Z" fill="#e8504a" {LINE}/>'
               f'<path d="M84 120 Q170 100 256 120 Q262 138 240 134 Q170 120 100 134 Q78 138 84 120 Z" fill="#d23f3a" {LINE}/>'
               '<path d="M170 48 V104" stroke="#c23a35" stroke-width="10" stroke-linecap="round"/>'
               f'<path d="M150 70 h40 v22 q-20 16 -40 0 z" fill="#f6c453" {THIN}/>'
               '<path d="M118 84 q8 -24 26 -30" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity=".5"/>')
    out.append(sparkle(56, 80, 0.8) + sparkle(330, 330, 0.6, "#8fc3ea"))
    return "".join(out)


def _xlb(x, y, s=1.0):
    """One small soup dumpling with many fine pleats twisting to a top knot."""
    pleats = "".join(f'<path d="M{x + math.cos(math.radians(a)) * 34 * s:.1f} {y + math.sin(math.radians(a)) * 12 * s - 4 * s:.1f} '
                     f'Q{x + math.cos(math.radians(a + 30)) * 18 * s:.1f} {y - 22 * s:.1f} {x:.1f} {y - 34 * s:.1f}" '
                     f'fill="none" stroke="#e2cfb0" stroke-width="{3 * s:.1f}" stroke-linecap="round"/>'
                     for a in range(-170, 0, 22))
    return (f'<path d="M{x - 40 * s} {y + 6 * s} Q{x - 44 * s} {y - 26 * s} {x - 6 * s} {y - 36 * s} L{x} {y - 42 * s} L{x + 6 * s} {y - 36 * s} '
            f'Q{x + 44 * s} {y - 26 * s} {x + 40 * s} {y + 6 * s} Q{x} {y + 20 * s} {x - 40 * s} {y + 6 * s} Z" fill="#fffaf0" {THIN}/>'
            + pleats + f'<circle cx="{x}" cy="{y - 38 * s}" r="{4 * s}" fill="#f2e4cc" stroke="{INK}" stroke-width="2"/>'
            f'<path d="M{x - 26 * s} {y - 4 * s} q6 -14 18 -20" fill="none" stroke="#fff" stroke-width="{5 * s}" stroke-linecap="round"/>')


def xiaolongbao():
    """小籠包: a round bamboo steamer with little pleated soup dumplings, one on a spoon with ginger."""
    out = [shadow(200, 358, 170, 10)]
    out.append(f'<path d="M40 200 V266 Q200 318 360 266 V200 Z" fill="#e2b874" {LINE}/>'
               '<path d="M44 236 Q200 286 356 236" fill="none" stroke="#c99a52" stroke-width="5"/>'
               '<path d="M70 250 V290 M120 262 V302 M170 268 V310 M230 268 V310 M280 262 V302 M330 250 V290" stroke="#c99a52" stroke-width="3"/>')
    out.append(f'<ellipse cx="200" cy="200" rx="160" ry="54" fill="#f2d49a" {LINE}/>'
               '<ellipse cx="200" cy="204" rx="140" ry="42" fill="#d9ecc0"/>')
    for x, y, s in [(120, 196, 0.85), (200, 180, 0.85), (280, 196, 0.85), (160, 222, 0.85), (240, 222, 0.85)]:
        out.append(_xlb(x, y, s))
    # steam
    out.append('<path d="M150 112 q-14 -20 0 -40 q14 -20 0 -40 M250 112 q-14 -20 0 -40 q14 -20 0 -40" fill="none" stroke="#d6dde6" stroke-width="7" stroke-linecap="round"/>')
    # spoon in front
    out.append(f'<path d="M210 330 L120 368" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
               '<path d="M210 330 L120 368" stroke="#ffffff" stroke-width="14" stroke-linecap="round"/>'
               f'<path d="M206 318 Q240 290 300 300 Q350 312 344 336 Q336 362 286 364 Q230 362 206 338 Z" fill="#ffffff" {LINE}/>')
    out.append(_xlb(278, 338, 0.8))
    out.append('<path d="M300 328 l14 -6 M304 334 l14 -4 M300 340 l12 0" stroke="#f6c453" stroke-width="4" stroke-linecap="round"/>')
    out.append(sparkle(350, 110, 0.7) + sparkle(52, 120, 0.7, "#f9b7c6"))
    return "".join(out)


def vacuum_cleaner():
    """吸塵器: a canister vacuum cleaner on a rug, its hose and floor head sucking up crumbs."""
    out = [f'<path d="M20 310 L380 310 L392 372 L8 372 Z" fill="#f7c6a3" {LINE}/>',
           '<path d="M40 330 H360 M30 352 H370" stroke="#eea67a" stroke-width="4" stroke-dasharray="14 10"/>']
    out.append(shadow(140, 306, 110, 9))
    # canister
    out.append(f'<path d="M40 300 Q36 200 120 190 H180 Q244 196 248 300 Z" fill="#9ed0c8" {LINE}/>'
               f'<path d="M60 220 Q100 196 170 200" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".55"/>'
               f'<rect x="88" y="232" width="100" height="44" rx="12" fill="#6fb0a6" {THIN}/>'
               '<path d="M102 246 H174 M102 262 H160" stroke="#d6efe9" stroke-width="5" stroke-linecap="round"/>'
               f'<circle cx="214" cy="232" r="12" fill="#f48f9b" {THIN}/>'
               f'<path d="M100 192 Q140 160 180 192" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
               '<path d="M100 192 Q140 160 180 192" fill="none" stroke="#6fb0a6" stroke-width="7" stroke-linecap="round"/>')
    for x in (70, 214):
        out.append(f'<circle cx="{x}" cy="300" r="16" fill="#5a5560" {THIN}/><circle cx="{x}" cy="300" r="6" fill="#c9cdd6"/>')
    # hose and wand
    out.append(_tube("M244 252 Q300 230 300 170 Q300 120 330 110", "#8592a6", 14))
    out.append(f'<path d="M330 110 L330 112 L300 290" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
               '<path d="M330 110 L300 290" stroke="#c9cdd6" stroke-width="11" stroke-linecap="round"/>')
    out.append(f'<path d="M260 288 H350 Q362 288 362 300 V308 H248 V300 Q248 288 260 288 Z" fill="#6fb0a6" {LINE}/>')
    # crumbs flying in
    for x, y, r in [(214, 300, 5), (196, 296, 4), (226, 290, 3.5), (180, 302, 4), (236, 300, 3)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#c48a5a"/>')
    out.append(f'<path d="M190 280 q20 -6 44 0 M200 268 q14 -4 30 0" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>')
    out.append(sparkle(64, 120, 0.8) + sparkle(360, 60, 0.7, "#8fc3ea"))
    return "".join(out)


def _antler(x, y, side):
    d = (f"M{x} {y} Q{x + side * 10} {y - 40} {x + side * 40} {y - 76} "
         f"M{x + side * 12} {y - 36} Q{x + side * 40} {y - 40} {x + side * 60} {y - 56} "
         f"M{x + side * 28} {y - 60} Q{x + side * 22} {y - 86} {x + side * 26} {y - 102} "
         f"M{x + side * 40} {y - 76} Q{x + side * 56} {y - 92} {x + side * 70} {y - 96} "
         f"M{x + side * 4} {y - 20} Q{x - side * 10} {y - 40} {x - side * 6} {y - 60}")
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="#e8d1a8" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>')


def reindeer():
    """馴鹿: a dark brown reindeer with huge branching antlers and a white neck ruff, standing in snow."""
    out = [f'<path d="M10 330 Q120 304 220 322 Q320 300 390 326 V380 H10 Z" fill="#ffffff" {LINE}/>', shadow(220, 344, 130, 9),
           '<g transform="translate(220,342) scale(0.86) translate(-220,-342)">']
    brown = "#a8714a"
    # legs
    for x, y in [(150, 268), (180, 272), (276, 268), (306, 266)]:
        out.append(f'<rect x="{x - 11}" y="{y}" width="22" height="70" rx="8" fill="#94603c" {THIN}/>'
                   f'<rect x="{x - 12}" y="{y + 56}" width="24" height="16" rx="4" fill="#4a4047" {THIN}/>')
    # body
    out.append(f'<ellipse cx="230" cy="244" rx="104" ry="54" fill="{brown}" {LINE}/>'
               '<path d="M160 268 Q230 290 300 268" fill="none" stroke="#d9b48a" stroke-width="10" stroke-linecap="round" opacity=".7"/>')
    out.append(f'<path d="M330 222 q20 -12 22 6 q-6 12 -18 6 Z" fill="#ffffff" {THIN}/>')
    # neck
    out.append(f'<path d="M140 238 Q120 180 126 150 L166 146 Q176 196 196 222 Z" fill="{brown}" {LINE}/>')
    out.append(f'<path d="M120 196 q10 18 4 34 q14 -8 20 10 q10 -12 22 2 q4 -20 -6 -38 Z" fill="#f4ede2" {THIN}/>')
    # antlers
    out.append(f'<g transform="translate(142,108) scale(1.25) translate(-142,-108)">' + _antler(128, 108, -1) + _antler(156, 106, 1) + "</g>")
    # head
    out.append(f'<path d="M108 108 Q140 86 170 108 Q182 140 156 172 Q130 190 106 176 Q84 160 92 140 Z" fill="{brown}" {LINE}/>')
    out.append(f'<ellipse cx="100" cy="162" rx="22" ry="17" fill="#c99a72" {THIN}/><ellipse cx="94" cy="158" rx="6" ry="5" fill="#4a4047"/>')
    out.append(f'<path d="M168 112 q26 -10 30 8 q-14 10 -30 2 Z" fill="{brown}" {THIN}/>')
    out.append(f'<ellipse cx="136" cy="130" rx="6.5" ry="8" fill="{EYE}"/><circle cx="138" cy="127" r="2.4" fill="#fff"/>'
               f'<ellipse cx="148" cy="152" rx="9" ry="6" fill="{BLUSH}" opacity=".7"/>')
    out.append("</g>")
    # snowflakes
    for x, y in [(60, 70), (330, 90), (360, 170), (40, 230), (250, 40)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="6" fill="#ffffff" stroke="#8fc3ea" stroke-width="3"/>')
    return "".join(out)


def lizard():
    """蜥蜴: a green lizard in side view on a flat rock, long curled tail, four splayed legs, tongue out."""
    out = [shadow(200, 364, 170, 9)]
    out.append(f'<path d="M30 356 Q40 290 120 280 Q220 268 300 282 Q372 296 372 356 Z" fill="#c9c1b4" {LINE}/>'
               '<path d="M70 304 q40 -18 90 -14 M250 290 q40 2 70 16" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".5"/>')
    g = "#86c86e"
    # tail curling
    out.append(f'<path d="M262 250 Q330 250 344 206 Q356 160 318 150 Q290 146 292 172 Q296 190 312 184 Q300 172 312 166 Q332 170 326 200 Q316 226 262 232 Z" fill="{g}" {LINE}/>')
    # legs
    for d in ["M128 250 L106 280 L90 282 M106 280 L100 292 M106 280 L114 292",
              "M162 256 L176 282 L192 284 M176 282 L170 294 M176 282 L184 294",
              "M222 252 L202 280 L188 282 M202 280 L196 292 M202 280 L210 292",
              "M252 248 L270 278 L286 280 M270 278 L264 290 M270 278 L278 290"]:
        out.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>'
                   f'<path d="{d}" fill="none" stroke="{g}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>')
    # body + head
    out.append(f'<path d="M58 222 Q62 196 96 194 Q130 194 150 210 Q200 220 262 226 Q276 240 262 254 Q200 266 150 256 Q120 252 96 244 Q60 244 58 222 Z" fill="{g}" {LINE}/>')
    out.append('<path d="M150 252 Q200 262 258 248" fill="none" stroke="#c4e8a8" stroke-width="8" stroke-linecap="round"/>')
    for x in range(160, 250, 22):
        out.append(f'<circle cx="{x}" cy="230" r="5" fill="#5aa95f" opacity=".7"/>')
    out.append(f'<ellipse cx="94" cy="210" rx="9" ry="10" fill="{EYE}"/><circle cx="97" cy="206" r="3" fill="#fff"/>'
               f'<path d="M60 226 Q46 228 34 220 M34 220 l-8 -6 M34 220 l-8 6" fill="none" stroke="#e8504a" stroke-width="4" stroke-linecap="round"/>'
               f'<ellipse cx="110" cy="228" rx="9" ry="5" fill="{BLUSH}" opacity=".7"/>')
    out.append(sparkle(70, 110, 0.8) + sparkle(330, 80, 0.7, "#8fd07d") + f'<circle cx="360" cy="60" r="26" fill="#ffd36b" {THIN}/>')
    return "".join(out)



def fairy():
    """仙女: a tiny flying fairy girl with see-through butterfly wings, a flower crown and a pink tutu, waving a wand with a sparkle trail."""
    out = []
    # wings
    for side in (-1, 1):
        out.append(f'<g transform="translate(200,200) scale({side} 1)">'
                   f'<path d="M10 -10 C40 -110 150 -120 140 -50 C134 -10 80 6 10 -4 Z" fill="#d8c8f5" opacity=".9" {LINE}/>'
                   f'<path d="M10 6 C70 10 130 40 110 90 C90 120 40 80 8 16 Z" fill="#c4e6f5" opacity=".9" {LINE}/>'
                   '<path d="M30 -20 Q80 -70 120 -60 M30 16 Q70 40 100 70" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
                   '<circle cx="100" cy="-56" r="8" fill="#ffffff" opacity=".7"/></g>')
    # legs (kicked back, flying)
    out.append(_tube("M184 300 Q176 340 160 352", SKIN, 13) + _tube("M214 300 Q236 330 254 330", SKIN, 13))
    out.append(f'<ellipse cx="156" cy="356" rx="14" ry="8" fill="#f48f9b" {THIN}/><ellipse cx="260" cy="330" rx="14" ry="8" fill="#f48f9b" {THIN}/>')
    # tutu dress
    out.append(f'<path d="M176 210 Q200 200 224 210 L230 262 H170 Z" fill="#f7a8c4" {LINE}/>'
               f'<path d="M150 300 Q140 270 170 258 H230 Q260 270 250 300 Q236 290 224 302 Q212 290 200 304 Q188 290 176 302 Q164 290 150 300 Z" fill="#fbc6d8" {LINE}/>')
    # arms: one waving wand up
    out.append(_tube("M180 218 Q160 250 170 272", SKIN, 13))
    out.append(_tube("M222 216 Q256 206 270 172", SKIN, 13))
    out.append(f'<path d="M272 170 L312 96" stroke="{INK}" stroke-width="9" stroke-linecap="round"/><path d="M272 170 L312 96" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>'
               f'<path d="{_star(316, 86, 22)}" fill="#ffd36b" {THIN}/>')
    out.append(sparkle(350, 60, 0.7) + sparkle(352, 120, 0.5, "#f9b7c6") + sparkle(330, 34, 0.45, "#8fc3ea"))
    out.append('<circle cx="340" cy="96" r="4" fill="#ffd36b"/><circle cx="296" cy="56" r="3.5" fill="#f9b7c6"/>')
    # head
    hx, hy = 200, 150
    out.append(f'<rect x="{hx - 10}" y="{hy + 40}" width="20" height="22" rx="7" fill="{SKIN}" {THIN}/>')
    out.append(f'<path d="M{hx - 52} {hy + 40} C{hx - 70} {hy - 30} {hx - 30} {hy - 58} {hx} {hy - 56} C{hx + 30} {hy - 58} {hx + 70} {hy - 30} {hx + 52} {hy + 40} Q{hx} {hy + 20} {hx - 52} {hy + 40} Z" fill="#f2c26a" {LINE}/>')
    out.append(f'<ellipse cx="{hx}" cy="{hy}" rx="46" ry="46" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M{hx - 48} {hy - 4} C{hx - 40} {hy - 50} {hx + 40} {hy - 54} {hx + 48} {hy - 4} C{hx + 24} {hy - 32} {hx - 24} {hy - 32} {hx - 48} {hy - 4} Z" fill="#f2c26a" {THIN}/>')
    out.append(face(hx, hy + 8, 0.7, eye_gap=17))
    for i, c in enumerate(["#f7a8b8", "#ffd36b", "#b9a3e8", "#f7a8b8", "#a9dcc8"]):
        a = math.radians(-160 + i * 35)
        x, y = hx + 46 * math.cos(a), hy - 10 + 40 * math.sin(a)
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="10" fill="{c}" {THIN}/><circle cx="{x:.1f}" cy="{y:.1f}" r="3.5" fill="#fff"/>')
    out.append(sparkle(60, 300, 0.7, "#b9a3e8") + sparkle(70, 90, 0.6))
    return "".join(out)


def knee():
    """膝蓋: one bent leg in blue shorts, side view, knee pointing up, with the knee circled in a bright dashed ring."""
    out = [shadow(250, 364, 100, 9)]
    hip, kn, ank = (96, 292), (222, 138), (262, 316)
    out.append(_tube(f"M{hip[0]} {hip[1]} L{kn[0]} {kn[1]}", SKIN, 74))
    out.append(_tube(f"M{kn[0]} {kn[1]} L{ank[0]} {ank[1]}", SKIN, 58))
    out.append(f'<circle cx="{kn[0]}" cy="{kn[1]}" r="38" fill="{SKIN}"/>'
               f'<path d="M{hip[0]} {hip[1]} L{kn[0]} {kn[1]} L{ank[0]} {ank[1]}" fill="none" stroke="{SKIN}" stroke-width="52" stroke-linejoin="round"/>')
    out.append(f'<path d="M196 116 q22 -10 40 8" fill="none" stroke="#f2c4a8" stroke-width="6" stroke-linecap="round"/>')
    # shorts on the upper thigh
    out.append(f'<g transform="translate(102,284) rotate(-50)"><rect x="-64" y="-58" width="120" height="116" rx="12" fill="#7cb5d8" {LINE}/>'
               '<path d="M46 -52 V52" stroke="#5b93d3" stroke-width="6"/><path d="M-50 -40 V30" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".4"/></g>')
    # sock and shoe
    out.append(f'<path d="M238 300 L286 296 L290 330 L242 334 Z" fill="#ffffff" {THIN}/>'
               '<path d="M240 312 H288" stroke="#f48f9b" stroke-width="5"/>'
               f'<path d="M236 330 Q238 370 268 372 H350 Q366 370 360 350 Q352 336 296 326 Z" fill="#f48f9b" {LINE}/>'
               '<path d="M240 362 H356" stroke="#ffffff" stroke-width="6"/>')
    out.append(f'<circle cx="{kn[0] + 6}" cy="{kn[1] - 4}" r="62" fill="#ffd36b" opacity=".25"/>'
               f'<circle cx="{kn[0] + 6}" cy="{kn[1] - 4}" r="62" fill="none" stroke="#f08a3c" stroke-width="7" stroke-dasharray="18 12" stroke-linecap="round"/>')
    out.append(sparkle(330, 90, 0.9) + sparkle(330, 220, 0.6, "#f48f9b") + sparkle(110, 70, 0.7))
    return "".join(out)


def hydrangea():
    """繡球花: one big round ball of little blue-purple four-petal florets on its leaves."""
    out = [shadow(200, 366, 120, 10)]
    for side in (-1, 1):
        out.append(f'<g transform="translate(200,300) scale({side} 1)"><path d="M0 0 Q70 -30 130 10 Q90 60 0 0 Z" fill="#7cc36c" {LINE}/>'
                   '<path d="M10 2 Q70 6 120 10" fill="none" stroke="#5aa95f" stroke-width="4"/></g>')
    out.append(f'<path d="M190 360 Q200 330 200 300" stroke="#6fae5e" stroke-width="12" stroke-linecap="round"/>'
               f'<path d="M200 300 Q130 340 90 300 Q140 290 200 300 Z" fill="#8fd07d" {LINE}/>')
    out.append(f'<circle cx="200" cy="180" r="140" fill="#b9b2ec" {LINE}/>')
    import random
    rnd = random.Random(5)
    pts = []
    for ring_r, n in [(0, 1), (40, 7), (78, 13), (114, 19)]:
        for i in range(n):
            a = 2 * math.pi * i / n + ring_r
            pts.append((200 + ring_r * math.cos(a), 180 + ring_r * math.sin(a)))
    pts.sort(key=lambda p: p[1])
    cols = ["#8fb4ef", "#a69bea", "#c4a8ef", "#9fc6f2", "#b9a3e8"]
    for x, y in pts:
        c = rnd.choice(cols)
        rot = rnd.randint(0, 90)
        out.append(f'<g transform="translate({x:.1f},{y:.1f}) rotate({rot})">'
                   + "".join(f'<ellipse cx="0" cy="-12" rx="10" ry="13" transform="rotate({a})" fill="{c}" stroke="{INK}" stroke-width="2.5"/>' for a in (0, 90, 180, 270))
                   + '<circle r="4" fill="#fffaf0"/></g>')
    out.append(sparkle(350, 60, 0.8) + sparkle(50, 70, 0.7, "#8fc3ea") + sparkle(356, 300, 0.6, "#b9a3e8"))
    return "".join(out)


def _almond(x, y, ang, s=1.0, split=False):
    body = (f'<path d="M0 -40 C24 -30 30 10 18 30 Q0 46 -18 30 C-30 10 -24 -30 0 -40 Z" fill="#c98a52" {THIN}/>'
            '<path d="M-8 -24 q-8 20 -4 40 M6 -28 q8 22 2 46 M-1 -30 V30" fill="none" stroke="#a86c3a" stroke-width="2.5" stroke-linecap="round"/>'
            '<path d="M-10 -20 q-4 12 -4 22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>')
    if split:
        body = (f'<path d="M0 -40 C24 -30 30 10 18 30 Q0 46 -18 30 C-30 10 -24 -30 0 -40 Z" fill="#c98a52" {THIN}/>'
                f'<path d="M0 -34 C18 -26 22 8 13 25 Q0 36 -13 25 C-22 8 -18 -26 0 -34 Z" fill="#fbecd2" stroke="#e2c79e" stroke-width="2.5"/>'
                '<path d="M0 -26 Q4 0 0 26" fill="none" stroke="#ead2ac" stroke-width="3"/>')
    return f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">{body}</g>'


def almond():
    """杏仁: a little heap of brown teardrop almonds with grooves, one cut open showing the cream inside, in a small dish."""
    out = [shadow(200, 352, 150, 10)]
    out.append(f'<path d="M60 270 Q200 380 340 270 Z" fill="#a9dcc8" {LINE}/>'
               f'<ellipse cx="200" cy="270" rx="140" ry="26" fill="#c6eadb" {LINE}/>')
    heap = [(130, 250, -60), (180, 256, 80), (240, 252, -100), (280, 250, 60), (160, 220, 20), (210, 214, -30),
            (256, 222, 40), (186, 184, -10), (232, 180, 30)]
    for x, y, a in heap:
        out.append(_almond(x, y, a, 1.0))
    out.append(_almond(110, 330, -30, 1.15))
    out.append(_almond(300, 332, 40, 1.15, split=True))
    out.append(_almond(326, 330, 60, 0.0) if False else "")
    out.append(sparkle(70, 110, 0.8) + sparkle(340, 120, 0.7, "#f9b7c6"))
    return "".join(out)


def dog_collar():
    """項圈: a red dog collar on its own with a silver buckle and a round gold name tag with a paw print."""
    out = [shadow(200, 352, 140, 10)]
    out.append(f'<ellipse cx="200" cy="190" rx="148" ry="88" fill="none" stroke="{INK}" stroke-width="52"/>'
               '<ellipse cx="200" cy="190" rx="148" ry="88" fill="none" stroke="#e8504a" stroke-width="42"/>'
               '<path d="M86 150 Q200 80 314 150" fill="none" stroke="#f28a82" stroke-width="8" stroke-linecap="round"/>')
    for a in range(200, 345, 24):
        r = math.radians(a)
        out.append(f'<circle cx="{200 + 148 * math.cos(r):.1f}" cy="{190 + 88 * math.sin(r):.1f}" r="6" fill="#ffe08a" stroke="{INK}" stroke-width="2.5"/>')
    # buckle on the left
    out.append(f'<rect x="30" y="160" width="46" height="62" rx="10" fill="none" stroke="{INK}" stroke-width="16"/>'
               '<rect x="30" y="160" width="46" height="62" rx="10" fill="none" stroke="#c9cdd6" stroke-width="9"/>'
               f'<path d="M53 168 V214" stroke="{INK}" stroke-width="9" stroke-linecap="round"/><path d="M53 168 V214" stroke="#e8eaef" stroke-width="4" stroke-linecap="round"/>')
    # ring + tag at bottom
    out.append(f'<circle cx="200" cy="290" r="14" fill="none" stroke="{INK}" stroke-width="10"/><circle cx="200" cy="290" r="14" fill="none" stroke="#c9cdd6" stroke-width="5"/>')
    out.append(f'<circle cx="200" cy="330" r="34" fill="#f6c453" {LINE}/><circle cx="200" cy="330" r="24" fill="#ffe08a"/>'
               '<ellipse cx="200" cy="338" rx="10" ry="8" fill="#c48a3a"/>'
               + "".join(f'<circle cx="{200 + dx}" cy="{324 + dy}" r="4.2" fill="#c48a3a"/>' for dx, dy in [(-12, 0), (-4, -7), (4, -7), (12, 0)]))
    out.append(sparkle(350, 300, 0.8) + sparkle(60, 300, 0.6) + sparkle(200, 60, 0.7, "#f9b7c6"))
    return "".join(out)


def _band(x, y, rx, ry, rot, color):
    return (f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" transform="rotate({rot} {x} {y})" fill="none" stroke="{INK}" stroke-width="13"/>'
            f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" transform="rotate({rot} {x} {y})" fill="none" stroke="{color}" stroke-width="7"/>')


def _fist(x, y, side):
    """A fist at x, y with the pointer finger stretched out sideways (side 1 = pointing right)."""
    return (f'<g transform="translate({x},{y}) scale({side} 1)">'
            f'<rect x="-104" y="-26" width="50" height="74" rx="12" fill="#8fc3ea" {LINE}/>'
            f'<rect x="-6" y="-16" width="74" height="30" rx="15" fill="{SKIN}" {LINE}/>'
            f'<rect x="-66" y="-36" width="84" height="92" rx="30" fill="{SKIN}" {LINE}/>'
            f'<path d="M14 18 q18 0 18 12 q0 12 -18 12 M14 42 q16 0 16 10 q0 10 -16 10" fill="{SKIN}" {THIN}/>'
            f'<path d="M-20 -30 q20 -8 34 8" fill="none" {THIN}/>'
            '<path d="M44 -8 q10 -4 18 2" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>')


def rubber_band():
    """橡皮筋: two hands with pointer fingers out, a red rubber band stretched tight between them, loose colored bands below."""
    out = [shadow(200, 362, 150, 9)]
    out.append(_band(90, 316, 40, 22, -10, "#f6c453") + _band(160, 334, 38, 20, 14, "#8fc3ea") + _band(300, 322, 40, 22, -8, "#8fd07d")
               + _band(240, 342, 34, 18, 20, "#f48f9b"))
    out.append(_fist(108, 170, 1) + _fist(292, 170, -1))
    # band: a long thin loop around both fingertips
    out.append(f'<path d="M150 148 H250 A18 18 0 0 1 250 184 H150 A18 18 0 0 1 150 148 Z" fill="none" stroke="{INK}" stroke-width="13"/>'
               '<path d="M150 148 H250 A18 18 0 0 1 250 184 H150 A18 18 0 0 1 150 148 Z" fill="none" stroke="#e8504a" stroke-width="7"/>')
    out.append(f'<path d="M180 126 l-6 -14 M200 122 V106 M220 126 l6 -14" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
               f'<path d="M190 210 v12 M210 210 v12" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
    out.append(sparkle(200, 60, 0.7) + sparkle(46, 250, 0.6, "#f9b7c6") + sparkle(356, 250, 0.6))
    return "".join(out)


def planet_saturn():
    """行星: a Saturn-like planet with a wide tilted ring, inside a round dark night sky with stars."""
    out = [f'<circle cx="200" cy="200" r="170" fill="#3b3f73" {LINE}/>']
    for x, y, r in [(90, 90, 3), (300, 80, 4), (330, 260, 3), (80, 270, 3.5), (150, 330, 3), (270, 340, 3), (60, 180, 2.5)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff"/>')
    out.append(sparkle(110, 300, 0.6) + sparkle(300, 120, 0.5, "#ffffff") + sparkle(250, 70, 0.4))
    rot = -18
    out.append(f'<g transform="rotate({rot} 200 200)">'
               '<path d="M56 200 A144 40 0 0 1 344 200" fill="none" stroke="#8a6a55" stroke-width="34"/>'
               '<path d="M56 200 A144 40 0 0 1 344 200" fill="none" stroke="#e8c48c" stroke-width="26"/>'
               '<path d="M66 198 A134 34 0 0 1 334 198" fill="none" stroke="#f6dfae" stroke-width="6"/></g>')
    out.append(f'<circle cx="200" cy="200" r="88" fill="#f2b06a" {LINE}/>'
               '<path d="M118 172 Q200 150 280 168 M114 206 Q200 186 286 204 M124 240 Q200 222 278 236" fill="none" stroke="#e08a4a" stroke-width="10" stroke-linecap="round"/>'
               '<path d="M144 150 q20 -24 48 -28" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".5"/>')
    out.append(f'<g transform="rotate({rot} 200 200)">'
               '<path d="M56 200 A144 40 0 0 0 344 200" fill="none" stroke="#8a6a55" stroke-width="34"/>'
               '<path d="M56 200 A144 40 0 0 0 344 200" fill="none" stroke="#e8c48c" stroke-width="26"/>'
               '<path d="M66 202 A134 34 0 0 0 334 202" fill="none" stroke="#f6dfae" stroke-width="6"/></g>')
    return "".join(out)


def whirlpool():
    """漩渦: blue water seen from above spinning into a deep spiral whirlpool."""
    out = [f'<circle cx="200" cy="200" r="168" fill="#8fc3ea" {LINE}/>']
    for k, (col, w) in enumerate([("#5a8fc0", 14), ("#d8f0ff", 7)]):
        pts = []
        t = 0.0
        off = k * 0.5
        while t <= 5 * math.pi:
            r = 10 + 150 * t / (5 * math.pi)
            a = t + off
            pts.append((200 + r * math.cos(a), 200 + r * math.sin(a)))
            t += 0.1
        d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts)
        out.append(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round"/>')
    out.append('<circle cx="200" cy="200" r="20" fill="#2f5f8f"/>')
    for a in (30, 150, 260):
        r = math.radians(a)
        out.append(f'<path d="M{200 + 120 * math.cos(r):.1f} {200 + 120 * math.sin(r):.1f} q14 -10 26 4" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')
    out.append(sparkle(70, 70, 0.7, "#ffffff") + sparkle(340, 330, 0.6, "#ffffff"))
    return "".join(out)


def suction_cup():
    """吸盤: a clear round suction cup with a hook, stuck on blue bathroom tiles, a striped towel hanging from it."""
    out = [f'<rect x="30" y="30" width="340" height="340" rx="24" fill="#d8eef8" {LINE}/>']
    for i in range(1, 5):
        out.append(f'<path d="M{30 + i * 68} 32 V368 M32 {30 + i * 68} H368" stroke="#ffffff" stroke-width="6"/>')
    # cup
    out.append('<circle cx="200" cy="110" r="66" fill="#ffffff" opacity=".55"/>'
               f'<circle cx="200" cy="110" r="66" fill="none" {LINE}/>'
               '<circle cx="200" cy="110" r="46" fill="none" stroke="#bcd6e4" stroke-width="4"/>'
               '<path d="M156 84 q16 -24 44 -26" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>'
               f'<circle cx="200" cy="110" r="18" fill="#e9f4fa" {THIN}/>')
    # hook
    out.append(f'<path d="M200 128 V170 Q200 196 226 196 Q246 194 246 172" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
               '<path d="M200 128 V170 Q200 196 226 196 Q246 194 246 172" fill="none" stroke="#c9cdd6" stroke-width="9" stroke-linecap="round"/>')
    # towel over hook
    out.append(f'<path d="M150 180 Q200 196 228 190 Q248 196 270 190 L290 340 Q220 356 136 340 Z" fill="#f7a8b8" {LINE}/>'
               '<path d="M142 300 Q216 314 286 300 M140 316 Q216 330 288 316" fill="none" stroke="#ffffff" stroke-width="8"/>'
               '<path d="M160 200 Q170 260 158 330" fill="none" stroke="#f08aa0" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="M216 192 Q228 180 244 188" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    out.append(sparkle(320, 80, 0.8, "#ffffff") + sparkle(82, 250, 0.6, "#ffffff"))
    return "".join(out)


def oriental_melon():
    """香瓜: a small yellow oval Taiwanese melon with white stripes, and a cut wedge with white flesh and seeds."""
    out = [shadow(200, 352, 160, 11)]
    out.append(f'<g transform="rotate(-12 160 220)"><ellipse cx="160" cy="220" rx="118" ry="88" fill="#f7d74a" {LINE}/>')
    for dy in (-60, -30, 0, 30, 60):
        out.append(f'<path d="M{60 + abs(dy) * 0.5} {220 + dy} Q160 {220 + dy * 1.25} {260 - abs(dy) * 0.5} {220 + dy}" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity=".95"/>')
    out.append(f'<path d="M272 220 q16 -6 18 -20" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
               '<path d="M86 180 q20 -36 56 -46" fill="none" stroke="#fffbe0" stroke-width="10" stroke-linecap="round" opacity=".6"/></g>')
    # wedge
    out.append(f'<path d="M210 320 Q290 250 360 280 Q340 340 270 356 Q230 352 210 320 Z" fill="#f7d74a" {LINE}/>'
               f'<path d="M222 318 Q290 262 350 286 Q332 334 270 346 Q236 342 222 318 Z" fill="#fbf6e4" {THIN}/>'
               '<path d="M248 318 Q290 290 330 296" fill="none" stroke="#f1e6b8" stroke-width="14" stroke-linecap="round"/>')
    for x, y in [(262, 314), (280, 306), (298, 302), (316, 300), (272, 324), (300, 314)]:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="5" ry="3" fill="#e6c870" stroke="#c9a94a" stroke-width="1.5"/>')
    out.append(face(160, 214, 0.75, eye_gap=22))
    out.append(sparkle(340, 90, 0.8) + sparkle(60, 340, 0.6))
    return "".join(out)


def _king(x, y, s, fill, edge):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M-46 0 H46 V-18 H-46 Z" fill="{fill}" {LINE}/>'
            f'<path d="M-36 -18 Q-24 -60 -20 -96 H20 Q24 -60 36 -18 Z" fill="{fill}" {LINE}/>'
            f'<path d="M-30 -96 H30 V-110 H-30 Z" fill="{fill}" {LINE}/>'
            f'<path d="M-22 -110 Q0 -150 22 -110 Z" fill="{fill}" {LINE}/>'
            f'<path d="M0 -140 V-176 M-14 -160 H14" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
            f'<path d="M0 -140 V-176 M-14 -160 H14" stroke="{fill}" stroke-width="8" stroke-linecap="round"/>'
            f'<path d="M-14 -30 Q-10 -60 -8 -86" stroke="{edge}" stroke-width="6" stroke-linecap="round" fill="none"/></g>')


def _knight(x, y, s, fill, edge):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M-46 0 H46 V-18 H-46 Z" fill="{fill}" {LINE}/>'
            f'<path d="M-36 -18 Q-40 -60 -10 -90 Q-30 -96 -40 -110 Q-30 -140 10 -150 L16 -166 L28 -146 Q60 -120 44 -18 Z" fill="{fill}" {LINE}/>'
            f'<circle cx="-2" cy="-124" r="6" fill="{EYE if fill != "#4a4047" else "#ffffff"}"/>'
            f'<path d="M24 -140 Q44 -100 34 -30" stroke="{edge}" stroke-width="6" fill="none" stroke-linecap="round"/></g>')


def chess():
    """西洋棋: a brown-and-cream chessboard with a big white king and a black knight standing on it."""
    out = [shadow(200, 352, 170, 10)]
    # board in perspective
    tl, tr, br, bl = (90, 170), (310, 170), (370, 330), (30, 330)
    out.append(f'<path d="M{bl[0]} {bl[1]} V350 H{br[0]} V{br[1]} Z" fill="#a8714a" {LINE}/>')
    n = 6
    def P(u, v):
        xl = tl[0] + (bl[0] - tl[0]) * v
        xr = tr[0] + (br[0] - tr[0]) * v
        y = tl[1] + (bl[1] - tl[1]) * v
        return xl + (xr - xl) * u, y
    for i in range(n):
        for j in range(n):
            pts = [P(i / n, j / n), P((i + 1) / n, j / n), P((i + 1) / n, (j + 1) / n), P(i / n, (j + 1) / n)]
            c = "#f6e3c2" if (i + j) % 2 == 0 else "#c48a5a"
            out.append(f'<path d="M' + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + f' Z" fill="{c}"/>')
    out.append(f'<path d="M{tl[0]} {tl[1]} L{tr[0]} {tr[1]} L{br[0]} {br[1]} L{bl[0]} {bl[1]} Z" fill="none" {LINE}/>')
    out.append(_knight(268, 272, 0.95, "#4a4047", "#6b6570"))
    out.append(_king(150, 296, 1.15, "#fffaf0", "#ffffff"))
    out.append(sparkle(60, 80, 0.8) + sparkle(350, 80, 0.7, "#f9b7c6"))
    return "".join(out)


def _shirt_icon(x, y, s, color):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M-14 -20 Q0 -14 14 -20 L30 -10 L24 2 L16 -2 V24 H-16 V-2 L-24 2 L-30 -10 Z" '
            f'fill="{color}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>')


def laundry_powder():
    """洗衣粉: a blue box of washing powder with a shirt and bubbles on it, a scoop of white powder pouring beside it."""
    out = [shadow(200, 360, 160, 10)]
    # box (3/4 view)
    out.append(f'<path d="M70 120 L210 104 L250 124 V346 L110 360 L70 340 Z" fill="#5a8fc0" {LINE}/>'
               f'<path d="M110 136 L250 124 V346 L110 360 Z" fill="#8fc3ea" {LINE}/>'
               f'<path d="M70 120 L210 104 L250 124 L110 136 Z" fill="#bfe3fb" {LINE}/>'
               f'<path d="M126 124 L196 116 L222 126 L150 134 Z" fill="#ffffff" {THIN}/>')
    # front: bubbles + shirt + wave
    out.append(f'<circle cx="180" cy="236" r="52" fill="#ffffff" {THIN}/>')
    out.append(_shirt_icon(180, 238, 1.5, "#f6c453"))
    for x, y, r in [(132, 176, 12), (152, 160, 8), (226, 172, 10), (224, 296, 9), (138, 300, 7)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#5a8fc0" stroke-width="3"/>'
                   f'<circle cx="{x - r * 0.35:.1f}" cy="{y - r * 0.35:.1f}" r="{r * 0.25:.1f}" fill="#bfe3fb"/>')
    out.append('<path d="M116 324 Q150 310 180 322 T246 316" fill="none" stroke="#f48f9b" stroke-width="8" stroke-linecap="round"/>')
    # scoop with powder
    out.append(f'<path d="M270 262 Q262 312 300 318 Q340 318 338 262 Z" fill="#f7a8b8" {LINE}/>'
               f'<path d="M336 276 L376 250" stroke="{INK}" stroke-width="16" stroke-linecap="round"/><path d="M336 276 L376 250" stroke="#f7a8b8" stroke-width="9" stroke-linecap="round"/>'
               f'<path d="M266 264 Q280 232 304 240 Q326 228 342 262 Z" fill="#ffffff" {THIN}/>')
    out.append(f'<path d="M262 340 Q300 322 352 340 Q340 356 300 358 Q268 356 262 340 Z" fill="#ffffff" {THIN}/>')
    for x, y in [(276, 326), (290, 330), (306, 324), (322, 330), (284, 344), (316, 344)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="2.5" fill="#bfe3fb"/>')
    out.append(sparkle(320, 100, 0.8, "#8fc3ea") + sparkle(46, 90, 0.7) + sparkle(360, 190, 0.6, "#f9b7c6"))
    return "".join(out)


def wedding_cookies():
    """喜餅: an open red gift box with gold trim holding big round golden wedding cakes with red stamped flowers, a ribbon and lid beside."""
    out = [shadow(200, 358, 170, 10)]
    # lid leaning behind
    out.append(f'<g transform="rotate(-10 280 120)"><rect x="170" y="44" width="200" height="140" rx="10" fill="#e8504a" {LINE}/>'
               '<rect x="184" y="58" width="172" height="112" rx="6" fill="none" stroke="#f6c453" stroke-width="5"/>'
               + _heart(270, 118, 2.0, "#f6c453") + _heart(242, 112, 0.9, "#ffd36b") + _heart(298, 112, 0.9, "#ffd36b") + '</g>')
    # box
    out.append(f'<path d="M30 220 L370 220 L350 352 L50 352 Z" fill="#e8504a" {LINE}/>'
               '<path d="M44 246 H356 M54 330 H346" stroke="#f6c453" stroke-width="6"/>'
               f'<path d="M30 220 L370 220 L362 236 L38 236 Z" fill="#d23f3a" {THIN}/>')
    # cookies peeking out of the box
    for x, y, r in [(110, 214, 56), (290, 214, 56), (200, 200, 62)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f2be6a" {LINE}/>'
                   f'<circle cx="{x}" cy="{y}" r="{r - 10}" fill="#f7d38e"/>'
                   + "".join(f'<circle cx="{x + 16 * math.cos(math.radians(a)):.1f}" cy="{y + 16 * math.sin(math.radians(a)):.1f}" r="9" fill="#e8504a" opacity=".85"/>' for a in range(0, 360, 72))
                   + f'<circle cx="{x}" cy="{y}" r="7" fill="#ffd36b"/>'
                   f'<path d="M{x - r + 14} {y - 14} q10 -28 34 -36" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>')
    out.append(f'<path d="M30 236 L370 236 L350 352 L50 352 Z" fill="#e8504a" {LINE}/>'
               '<path d="M42 262 H358 M52 330 H348" stroke="#f6c453" stroke-width="6"/>')
    # ribbon bow on box front
    out.append(f'<path d="M200 292 Q160 262 150 290 Q160 316 200 292 Q240 262 250 290 Q240 316 200 292 Z" fill="#f6c453" {LINE}/>'
               f'<circle cx="200" cy="292" r="10" fill="#ffd36b" {THIN}/>'
               f'<path d="M194 300 L180 340 M206 300 L220 340" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
               '<path d="M194 300 L180 340 M206 300 L220 340" stroke="#f6c453" stroke-width="6" stroke-linecap="round"/>')
    out.append(sparkle(54, 110, 0.8) + sparkle(110, 60, 0.5, "#f9b7c6"))
    return "".join(out)


def grasshopper():
    """蚱蜢: a green grasshopper in side view on a long leaf, big bent jumping back legs, long antennae."""
    out = [shadow(200, 352, 160, 9)]
    out.append(f'<path d="M24 330 Q200 250 380 300 Q200 340 24 330 Z" fill="#8fd07d" {LINE}/>'
               '<path d="M40 326 Q200 290 360 300" fill="none" stroke="#5aa95f" stroke-width="4"/>')
    g, dg = "#9ad46e", "#6fae4e"
    # far legs
    out.append(_tube("M150 236 L130 290", dg, 8) + _tube("M196 240 L210 292", dg, 8))
    # body
    out.append(f'<path d="M110 214 Q160 184 270 200 Q320 210 324 226 Q300 248 240 250 Q160 256 120 246 Z" fill="{g}" {LINE}/>')
    for x in range(222, 312, 18):
        out.append(f'<path d="M{x} 206 Q{x + 4} 226 {x} 246" fill="none" stroke="{dg}" stroke-width="3.5"/>')
    # wing
    out.append(f'<path d="M140 206 Q220 180 314 214 Q230 218 150 230 Z" fill="#c4e8a0" {THIN}/>')
    # big back leg (near)
    out.append(f'<path d="M210 230 Q270 130 300 150 Q310 160 236 240 Z" fill="{g}" {LINE}/>'
               '<path d="M224 222 Q262 166 292 154" fill="none" stroke="#c4e8a0" stroke-width="5" stroke-linecap="round"/>')
    out.append(_tube("M298 156 L330 296", dg, 9) + _tube("M330 296 L352 298", dg, 7))
    # front legs
    out.append(_tube("M132 238 L112 290 L98 292", dg, 8) + _tube("M170 244 L172 296 L186 298", dg, 8))
    # head
    out.append(f'<path d="M66 206 Q70 168 112 170 Q140 176 134 216 Q130 244 100 246 Q68 244 66 206 Z" fill="{g}" {LINE}/>')
    out.append(f'<ellipse cx="96" cy="196" rx="12" ry="14" fill="{EYE}"/><circle cx="100" cy="190" r="4" fill="#fff"/>'
               f'<ellipse cx="88" cy="226" rx="10" ry="6" fill="{BLUSH}" opacity=".7"/>'
               f'<path d="M70 228 q6 8 14 4" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>')
    out.append(f'<path d="M104 172 Q90 110 40 74 M114 174 Q120 110 92 56" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    out.append(sparkle(340, 80, 0.9) + sparkle(250, 100, 0.6, "#f9b7c6"))
    return "".join(out)


def recorder():
    """直笛: a cream school recorder held upright, with its beak mouthpiece, window, a column of finger holes and music notes."""
    out = [shadow(200, 372, 50, 8)]
    body = "#f6ead2"
    out.append(f'<path d="M176 84 H224 L222 300 Q240 330 240 356 H160 Q160 330 178 300 Z" fill="{body}" {LINE}/>')
    out.append(f'<path d="M186 30 Q200 20 214 30 L226 86 H174 Z" fill="#c99a72" {LINE}/>'
               '<path d="M190 34 H210" stroke="#8a6a55" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<rect x="172" y="84" width="56" height="14" rx="4" fill="#c99a72" {THIN}/>'
               f'<rect x="172" y="200" width="56" height="12" rx="4" fill="#c99a72" {THIN}/>'
               f'<path d="M168 300 H232" stroke="#c99a72" stroke-width="10" stroke-linecap="round"/>')
    out.append(f'<path d="M188 110 H212 L208 126 H192 Z" fill="#5a4436"/>')
    for y in (148, 176, 228, 254, 280):
        out.append(f'<ellipse cx="200" cy="{y}" rx="8" ry="7" fill="#5a4436"/>')
    out.append(f'<ellipse cx="200" cy="334" rx="7" ry="5" fill="#5a4436"/>')
    out.append('<path d="M184 104 V290" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".7"/>')
    out.append(_note(96, 160, 1.2, "#f7b3c6") + _note(300, 120, 1.1, "#8fc3ea") + _note(310, 270, 1.0, "#a9dcc8"))
    out.append(sparkle(90, 290, 0.8) + sparkle(110, 70, 0.6, "#b9a3e8"))
    return "".join(out)


def _note(x, y, s=1.0, color="#8fc3ea"):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<ellipse cx="0" cy="0" rx="11" ry="8" transform="rotate(-20)" fill="{color}" {THIN}/>'
            f'<path d="M9 -3 V-44 q14 6 18 20" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/></g>')


def photo():
    """照片: one printed photo with a wide white border, a little tilted, showing a sunny hill landscape."""
    out = [shadow(200, 352, 150, 10)]
    out.append('<g transform="rotate(-8 200 200)">')
    out.append(f'<rect x="54" y="70" width="292" height="268" rx="8" fill="#ffffff" {LINE}/>')
    out.append('<clipPath id="ph"><rect x="74" y="90" width="252" height="190" rx="3"/></clipPath>')
    out.append('<g clip-path="url(#ph)"><rect x="74" y="90" width="252" height="190" fill="#bfe3fb"/>'
               f'<circle cx="270" cy="140" r="26" fill="#ffd36b" {THIN}/>'
               f'<path d="M60 290 Q130 180 210 250 Q260 210 340 240 V300 H60 Z" fill="#8fd07d" {THIN}/>'
               f'<path d="M60 300 Q160 250 340 280 V300 Z" fill="#6fbf6a" {THIN}/>'
               f'<path d="M110 130 q10 -12 20 0 q10 -12 20 0" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
               f'<path d="M130 224 V250" stroke="#c99a72" stroke-width="8"/><circle cx="130" cy="214" r="18" fill="#5aa95f" {THIN}/>'
               '</g>')
    out.append(f'<rect x="74" y="90" width="252" height="190" rx="3" fill="none" {THIN}/>')
    out.append('<path d="M86 104 L120 96" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".8"/>')
    out.append('</g>')
    # tape corner
    out.append('<rect x="160" y="46" width="80" height="26" rx="3" fill="#fbe3a0" opacity=".85" transform="rotate(-14 200 59)"/>')
    out.append(sparkle(352, 60, 0.8) + sparkle(50, 340, 0.6, "#f9b7c6"))
    return "".join(out)


def bamboo_raft():
    """竹筏: a raft of green bamboo poles tied with rope floating on a river, a person standing on it pushing a long pole."""
    out = [f'<path d="M10 250 Q100 236 200 250 T390 250 V380 H10 Z" fill="#8fc3ea" {LINE}/>',
           '<path d="M30 300 q20 -10 40 0 M300 352 q20 -10 40 0 M340 280 q16 -8 32 0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>']
    # poling pole
    out.append(_tube("M260 70 L300 360", "#d9b060", 8))
    # person
    out.append(_tube("M186 270 L180 300", "#5b93d3", 18) + _tube("M214 270 L222 300", "#5b93d3", 18))
    out.append(f'<path d="M172 186 Q200 176 228 186 L232 276 H168 Z" fill="#f2a65a" {LINE}/>')
    out.append(_tube("M222 196 Q250 170 268 150", SKIN, 13) + _tube("M178 196 Q220 230 274 210", SKIN, 13))
    out.append(f'<rect x="190" y="160" width="20" height="22" rx="7" fill="{SKIN}" {THIN}/>'
               f'<ellipse cx="200" cy="140" rx="34" ry="32" fill="{SKIN}" {LINE}/>' + face(200, 146, 0.55, eye_gap=13))
    out.append(f'<path d="M140 124 L200 82 L260 124 Q200 134 140 124 Z" fill="#f2d48c" {LINE}/>'
               '<path d="M200 82 L176 128 M200 82 L224 128 M200 82 V130" stroke="#d9b060" stroke-width="3"/>')
    # raft: row of bamboo poles end-on look, seen slightly from above
    out.append(shadow(200, 330, 170, 10))
    for i, y in enumerate(range(286, 336, 12)):
        c = "#9ccf6a" if i % 2 == 0 else "#8bc25a"
        out.append(f'<rect x="{34 + (i % 2) * 6}" y="{y}" width="{326 - (i % 2) * 6}" height="16" rx="8" fill="{c}" {THIN}/>'
                   + "".join(f'<path d="M{x} {y + 2} V{y + 14}" stroke="#6f9f45" stroke-width="3"/>' for x in (110, 200, 290)))
    out.append(f'<path d="M70 282 V338 M330 282 V338" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
               '<path d="M70 282 V338 M330 282 V338" stroke="#e8c48c" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 4"/>')
    out.append(f'<path d="M298 344 q-16 6 -30 -2 M302 344 q16 6 30 -2" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')
    out.append(_tree(60, 210, 0.9, "#9fd68c") + _tree(350, 200, 0.8, "#86c878"))
    out.append(sparkle(110, 60, 0.7) + sparkle(340, 60, 0.6, "#8fc3ea"))
    return "".join(out)


def _pool_ball(x, y, color, stripe=False, eight=False, r=22):
    s = f'<circle cx="{x}" cy="{y}" r="{r}" fill="{"#ffffff" if stripe else color}" {THIN}/>'
    if stripe:
        s += f'<path d="M{x - r + 3} {y - 8} H{x + r - 3} V{y + 8} H{x - r + 3} Z" fill="{color}"/>' + f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" {THIN}/>'
    s += f'<circle cx="{x}" cy="{y}" r="{r * 0.42:.1f}" fill="#ffffff"/>'
    if eight:
        s += f'<circle cx="{x}" cy="{y - 2.5}" r="2.6" fill="none" stroke="#2f2a2e" stroke-width="2"/><circle cx="{x}" cy="{y + 3}" r="3.2" fill="none" stroke="#2f2a2e" stroke-width="2"/>'
    else:
        s += f'<circle cx="{x}" cy="{y}" r="2.2" fill="{color}"/>'
    s += f'<circle cx="{x - r * 0.45:.1f}" cy="{y - r * 0.5:.1f}" r="{r * 0.18:.1f}" fill="#ffffff" opacity=".8"/>'
    return s


def billiards():
    """撞球: a green pool table with a triangle of colorful numbered balls, the white cue ball and a long cue stick."""
    out = [shadow(200, 362, 180, 10)]
    out.append(f'<path d="M50 120 H350 L384 320 H16 Z" fill="#a8714a" {LINE}/>'
               f'<path d="M70 136 H330 L358 302 H42 Z" fill="#5fb07a" {THIN}/>')
    for x, y in [(66, 130), (200, 126), (334, 130), (36, 312), (200, 314), (364, 312)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="11" fill="#3f3a44"/>')
    out.append(f'<rect x="40" y="320" width="24" height="40" fill="#8a5a3c" {THIN}/><rect x="336" y="320" width="24" height="40" fill="#8a5a3c" {THIN}/>')
    balls = [("#f6c453", False), ("#5a8fc0", False), ("#e8504a", True), ("#b9a3e8", False), ("#2f2a2e", False), ("#f08a3c", True),
             ("#5aa95f", False), ("#a8463e", True), ("#e8504a", False), ("#f6c453", True)]
    k = 0
    for row in range(4):
        for j in range(row + 1):
            x = 210 - row * 22 + j * 44
            y = 160 + row * 36
            c, st = balls[k]
            out.append(_pool_ball(x, y, c, st, eight=(c == "#2f2a2e")))
            k += 1
    out.append(_pool_ball(170, 290, "#ffffff", r=22).replace('fill="#ffffff"/><circle', 'fill="#ffffff"/><circle', 1))
    # cue stick
    out.append(f'<path d="M160 304 L40 388" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
               '<path d="M160 304 L40 388" stroke="#e8c48c" stroke-width="10" stroke-linecap="round"/>'
               '<path d="M100 346 L40 388" stroke="#8a5a3c" stroke-width="11" stroke-linecap="round"/>'
               '<path d="M160 304 L150 311" stroke="#8fc3ea" stroke-width="11" stroke-linecap="round"/>')
    out.append(sparkle(350, 70, 0.8) + sparkle(56, 70, 0.6, "#f9b7c6"))
    return "".join(out)


def cardboard_box():
    """紙箱: a closed brown corrugated cardboard box with a strip of packing tape over the top, this-way-up arrows and a cup sign."""
    out = [shadow(200, 360, 170, 11)]
    top = (200, 80)
    out.append(f'<path d="M40 140 L200 90 L360 140 L200 196 Z" fill="#e2b87a" {LINE}/>')
    out.append(f'<path d="M40 140 L200 196 V362 L40 304 Z" fill="#d4a062" {LINE}/>')
    out.append(f'<path d="M360 140 L200 196 V362 L360 304 Z" fill="#c48e52" {LINE}/>')
    # flaps seam + tape
    out.append(f'<path d="M120 115 L280 168" stroke="#b9854a" stroke-width="4"/>')
    out.append(f'<path d="M106 118 L134 108 L296 162 L266 174 Z" fill="#f2dca8" opacity=".9" {THIN}/>')
    out.append(f'<path d="M266 174 L296 162 L296 214 L266 226 Z" fill="#f2dca8" opacity=".9" {THIN}/>')
    # corrugated edge lines
    out.append('<path d="M56 162 L190 208 M56 286 L190 334" stroke="#e8c48c" stroke-width="5" stroke-linecap="round" opacity=".8"/>')
    # up arrows on left face
    for dx in (0, 46):
        x0 = 88 + dx
        y0 = 268 + dx * 0.35
        out.append(f'<path d="M{x0} {y0} V{y0 - 56} M{x0 - 14} {y0 - 40} L{x0} {y0 - 58} L{x0 + 14} {y0 - 40}" fill="none" stroke="#7a5230" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>')
    # wine glass sign on right face
    out.append('<g transform="translate(286,262) skewY(-19)">'
               '<path d="M-18 -40 H18 Q18 -8 0 -4 Q-18 -8 -18 -40 Z M0 -4 V22 M-14 24 H14" fill="none" stroke="#7a5230" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
               '<rect x="-34" y="-54" width="68" height="90" rx="6" fill="none" stroke="#7a5230" stroke-width="4"/></g>')
    out.append(sparkle(60, 70, 0.8) + sparkle(352, 70, 0.6, "#f9b7c6"))
    return "".join(out)


def paper_bag():
    """紙袋: a brown kraft paper shopping bag with twisted paper handles, folded top edge and side pleats."""
    out = [shadow(200, 362, 140, 11)]
    out.append(f'<path d="M150 120 Q150 40 200 40 Q250 40 250 120" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
               '<path d="M150 120 Q150 40 200 40 Q250 40 250 120" fill="none" stroke="#c48e52" stroke-width="9" stroke-linecap="round"/>')
    out.append(f'<path d="M270 106 L330 92 L346 340 L282 356 Z" fill="#c48e52" {LINE}/>'
               '<path d="M300 100 L312 348" stroke="#a87440" stroke-width="4"/>')
    out.append(f'<path d="M70 106 H282 L286 356 H62 Z" fill="#dcaa6c" {LINE}/>'
               f'<path d="M70 106 H282 L282 132 H70 Z" fill="#e8c48c" {THIN}/>')
    out.append(f'<path d="M130 120 Q130 60 176 58 Q222 60 222 120" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
               '<path d="M130 120 Q130 60 176 58 Q222 60 222 120" fill="none" stroke="#d9a868" stroke-width="9" stroke-linecap="round"/>'
               f'<circle cx="130" cy="120" r="6" fill="#8a5a3c"/><circle cx="222" cy="120" r="6" fill="#8a5a3c"/>')
    out.append(_heart(176, 236, 2.4, "#f48f9b") + '<path d="M88 150 V330" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".35"/>')
    out.append(f'<path d="M70 328 H282" stroke="#c48e52" stroke-width="4"/>')
    out.append(sparkle(360, 60, 0.8) + sparkle(44, 220, 0.6, "#f9b7c6"))
    return "".join(out)


def _card(rank_suit, color, sym):
    return (f'<rect x="-50" y="-150" width="100" height="150" rx="10" fill="#ffffff" {LINE}/>'
            + sym(0, -80, 2.2, color) + sym(-32, -128, 0.75, color) + sym(32, -22, 0.75, color))


def playing_cards():
    """紙牌: a hand holding a fan of playing cards showing hearts, spades, clubs and diamonds."""
    out = [shadow(200, 366, 120, 9), '<g transform="translate(200,330) scale(1.2) translate(-200,-336)">']

    def diamond(x, y, s, c):
        return f'<path transform="translate({x},{y}) scale({s})" d="M0 -14 L10 0 L0 14 L-10 0 Z" fill="{c}"/>'

    def club(x, y, s, c):
        return (f'<g transform="translate({x},{y}) scale({s})" fill="{c}"><circle cx="0" cy="-7" r="6"/><circle cx="-7" cy="2" r="6"/>'
                '<circle cx="7" cy="2" r="6"/><path d="M-2 2 L-5 14 H5 L2 2 Z"/></g>')
    cards = [(-36, "#2f2a2e", club), (-12, "#e8504a", diamond), (12, "#2f2a2e", _spade), (36, "#e8504a", _heart)]
    for ang, col, sym in cards:
        out.append(f'<g transform="translate(200,300) rotate({ang})">' + _card("", col, sym) + '</g>')
    # hand holding at bottom
    out.append(f'<path d="M150 290 Q150 260 186 262 L222 262 Q256 266 254 300 L250 350 Q200 372 154 350 Z" fill="{SKIN}" {LINE}/>'
               f'<path d="M150 292 Q130 286 128 266 Q140 250 172 270" fill="{SKIN}" {LINE}/>'
               f'<path d="M190 300 q20 -4 34 4 M194 320 q18 -4 30 2" fill="none" {THIN}/>')
    out.append(f'<rect x="156" y="346" width="96" height="30" rx="8" fill="#8fc3ea" {LINE}/></g>')
    out.append(sparkle(60, 90, 0.8) + sparkle(340, 70, 0.7, "#f9b7c6"))
    return "".join(out)

ART = {
    "spring-water": spring_water,
    "sports-jersey": sports_jersey,
    "soba-noodles": soba_noodles,
    "marker-pen": marker_pen,
    "periscope": periscope,
    "bride": bride,
    "firefighter": firefighter,
    "xiaolongbao": xiaolongbao,
    "vacuum-cleaner": vacuum_cleaner,
    "reindeer": reindeer,
    "lizard": lizard,
    "fairy": fairy,
    "knee": knee,
    "hydrangea": hydrangea,
    "almond": almond,
    "dog-collar": dog_collar,
    "rubber-band": rubber_band,
    "planet-saturn": planet_saturn,
    "whirlpool": whirlpool,
    "suction-cup": suction_cup,
    "oriental-melon": oriental_melon,
    "chess": chess,
    "laundry-powder": laundry_powder,
    "wedding-cookies": wedding_cookies,
    "grasshopper": grasshopper,
    "recorder": recorder,
    "photo": photo,
    "bamboo-raft": bamboo_raft,
    "billiards": billiards,
    "cardboard-box": cardboard_box,
    "paper-bag": paper_bag,
    "playing-cards": playing_cards,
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
