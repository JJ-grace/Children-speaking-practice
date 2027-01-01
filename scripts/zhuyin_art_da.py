#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part da.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_da.py                  # every picture in this part
    python3 scripts/zhuyin_art_da.py hiking           # one picture
    python3 scripts/zhuyin_art_da.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401

HAIR = "#6b4a36"


def hair_cap(cx, cy, s):
    return (f'<path d="M{cx - 44 * s} {cy + 2 * s} C{cx - 48 * s} {cy - 44 * s} {cx - 20 * s} {cy - 50 * s} {cx} {cy - 48 * s} '
            f'C{cx + 26 * s} {cy - 50 * s} {cx + 50 * s} {cy - 40 * s} {cx + 44 * s} {cy + 2 * s} '
            f'C{cx + 34 * s} {cy - 18 * s} {cx + 10 * s} {cy - 22 * s} {cx - 8 * s} {cy - 26 * s} '
            f'C{cx - 20 * s} {cy - 14 * s} {cx - 34 * s} {cy - 10 * s} {cx - 44 * s} {cy + 2 * s} Z" fill="{HAIR}" {THIN}/>')


def kid_head(cx, cy, s=1.0, mouth="smile", eyes="open"):
    """A round child head with short hair. eyes: open, shut (sleeping), cry (squeezed)."""
    out = [f'<circle cx="{cx}" cy="{cy}" r="{44 * s}" fill="{SKIN}" {LINE}/>', hair_cap(cx, cy, s)]
    if eyes == "open":
        out.append(face(cx, cy + 6 * s, 0.62 * s, mouth=mouth, eye_gap=22))
        return "".join(out)
    ey = cy + 6 * s
    g = 14 * s
    for side in (-1, 1):
        ex = cx + side * g
        if eyes == "shut":
            out.append(f'<path d="M{ex - 6 * s} {ey} q{6 * s} {6 * s} {12 * s} 0" fill="none" stroke="{EYE}" '
                       f'stroke-width="{3.2 * s}" stroke-linecap="round"/>')
        else:  # cry: > < squeezed eyes
            out.append(f'<path d="M{ex - side * 7 * s} {ey - 6 * s} L{ex + side * 5 * s} {ey} L{ex - side * 7 * s} {ey + 6 * s}" '
                       f'fill="none" stroke="{EYE}" stroke-width="{3.4 * s}" stroke-linecap="round" stroke-linejoin="round"/>')
        out.append(f'<ellipse cx="{cx + side * (g + 10 * s)}" cy="{ey + 11 * s}" rx="{7 * s}" ry="{4.5 * s}" fill="{BLUSH}" opacity=".75"/>')
    if mouth == "smile":
        out.append(f'<path d="M{cx - 5 * s} {ey + 12 * s} q{5 * s} {4 * s} {10 * s} 0" fill="none" stroke="{EYE}" '
                   f'stroke-width="{3 * s}" stroke-linecap="round"/>')
    elif mouth == "wail":
        out.append(f'<path d="M{cx - 12 * s} {ey + 22 * s} q{12 * s} {-18 * s} {24 * s} 0 q{-12 * s} {6 * s} {-24 * s} 0 z" '
                   f'fill="#e97a7a" stroke="{EYE}" stroke-width="{3 * s}" stroke-linejoin="round"/>')
    return "".join(out)


def zee(x, y, s):
    """A letter Z drawn as a path."""
    return (f'<path d="M{x} {y} h{20 * s} l{-20 * s} {22 * s} h{20 * s}" fill="none" stroke="#8fb6e8" '
            f'stroke-width="{6 * s}" stroke-linecap="round" stroke-linejoin="round"/>')


# ---------- actions ----------

def hiking():
    """爬山: a child with a backpack and walking stick striding up a slope toward a peak with a flag."""
    out = []
    # far mountain with snow cap and flag
    out.append(f'<path d="M150 250 L262 62 L376 250 Z" fill="#a9cfa0" {LINE}/>')
    out.append(f'<path d="M232 112 L262 62 L292 112 q-10 10 -18 0 q-6 12 -14 0 q-8 12 -16 0 q-8 10 -12 0 Z" fill="#ffffff" {THIN}/>')
    out.append(f'<path d="M262 64 V26" {LINE}/>')
    out.append(f'<path d="M262 28 L296 38 L262 50 Z" fill="#f47a7a" {THIN}/>')
    # front slope rising to the right
    out.append(f'<path d="M20 372 L20 330 Q200 300 380 196 L380 372 Z" fill="#bfe3a8" {LINE}/>')
    # dashed trail up the slope
    out.append('<path d="M40 352 Q200 330 360 236" fill="none" stroke="#d9b98a" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 22"/>')
    # child (walking right, leaning forward)
    k = []
    # back leg and front leg (front one stepping higher)
    k.append(f'<path d="M136 262 L118 318" stroke="#5f7fb8" stroke-width="20" stroke-linecap="round"/>')
    k.append(f'<path d="M156 262 L186 296 L192 312" fill="none" stroke="#5f7fb8" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>')
    k.append(f'<ellipse cx="112" cy="324" rx="18" ry="10" fill="#a0603c" {THIN}/>')
    k.append(f'<ellipse cx="202" cy="314" rx="18" ry="10" fill="#a0603c" {THIN}/>')
    # backpack
    k.append(f'<rect x="92" y="176" width="46" height="76" rx="16" fill="#f6a03c" {LINE} transform="rotate(12 115 214)"/>')
    k.append(f'<rect x="92" y="214" width="40" height="26" rx="8" fill="#f8bf6c" {THIN} transform="rotate(12 115 214)"/>')
    # body
    k.append(f'<path d="M126 186 Q150 172 176 188 L176 262 Q150 272 124 262 Z" fill="#f47a7a" {LINE} transform="rotate(12 150 224)"/>')
    k.append(f'<path d="M128 190 L136 250" stroke="#d65f5f" stroke-width="7" stroke-linecap="round" transform="rotate(12 150 224)"/>')
    # walking stick in front hand
    k.append(f'<path d="M232 140 L218 320" stroke="#b07d52" stroke-width="9" stroke-linecap="round"/>')
    k.append(f'<path d="M170 204 Q200 206 222 196" fill="none" stroke="{SKIN}" stroke-width="16" stroke-linecap="round"/>')
    k.append(f'<path d="M170 204 Q200 206 222 196" fill="none" stroke="{INK}" stroke-width="21" stroke-linecap="round" opacity="0"/>')
    k.append(f'<circle cx="226" cy="194" r="11" fill="{SKIN}" {THIN}/>')
    k.append(kid_head(168, 140, 0.82, mouth="open"))
    # sun hat brim
    k.append(f'<path d="M126 112 Q168 92 212 112" fill="none" stroke="#f6c453" stroke-width="10" stroke-linecap="round"/>')
    out.append("".join(k))
    out.append(f'<path d="M60 90 q16 -16 32 0" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
               f'<path d="M86 70 q12 -12 24 0" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<circle cx="352" cy="60" r="26" fill="#ffd36b" {THIN}/>')
    return "".join(out)


def sleeping():
    """睡覺: a child asleep in bed under a blanket, Zzz, moon in the window."""
    out = []
    # window with night sky and moon
    out.append(f'<rect x="232" y="40" width="130" height="110" rx="12" fill="#3f4f86" {LINE}/>')
    out.append('<path d="M330 66 a26 26 0 1 0 14 46 a20 20 0 1 1 -14 -46 z" fill="#ffe38a"/>')
    out.append(sparkle(262, 70, 0.45, "#ffffff") + sparkle(284, 118, 0.35, "#ffffff"))
    out.append(f'<path d="M297 40 V150 M232 95 H362" stroke="#d9a877" stroke-width="6"/>')
    out.append(f'<rect x="232" y="40" width="130" height="110" rx="12" fill="none" {LINE}/>')
    out.append(shadow(200, 360, 170, 12))
    # bed frame
    out.append(f'<rect x="30" y="170" width="34" height="186" rx="12" fill="#c99a72" {LINE}/>')
    out.append(f'<rect x="336" y="236" width="34" height="120" rx="12" fill="#c99a72" {LINE}/>')
    out.append(f'<rect x="56" y="258" width="290" height="62" rx="10" fill="#e5b98d" {LINE}/>')
    # pillow
    out.append(f'<path d="M66 210 Q66 186 96 188 L170 192 Q190 196 186 222 Q182 244 160 242 L90 240 Q66 238 66 210 Z" fill="#ffffff" {LINE}/>')
    # head on pillow (tilted)
    out.append(f'<g transform="rotate(-12 128 200)">{kid_head(128, 200, 0.78, mouth="smile", eyes="shut")}</g>')
    # blanket
    out.append(f'<path d="M150 230 Q160 214 190 212 Q290 206 344 230 L350 290 Q250 300 160 290 Q140 270 150 230 Z" fill="#9fc8ef" {LINE}/>')
    out.append(f'<path d="M150 236 Q170 226 190 228" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/>')
    for x, y in [(220, 246), (268, 240), (310, 254), (246, 272), (296, 280), (200, 268)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="6" fill="#ffffff" opacity=".8"/>')
    # Zzz
    out.append(zee(160, 128, 0.8) + zee(190, 92, 1.05) + zee(150, 52, 1.35))
    return "".join(out)


def eating_rice():
    """吃飯: a child at a table lifting rice to the mouth with chopsticks, bowl in the other hand."""
    out = []
    out.append(f'<rect x="20" y="300" width="360" height="40" rx="12" fill="#d9a877" {LINE}/>')
    out.append(f'<path d="M50 340 V372 M350 340 V372" {LINE}/>')
    # body
    out.append(f'<path d="M120 306 Q120 222 200 220 Q280 222 280 306 Z" fill="#ffd36b" {LINE}/>')
    out.append(f'<path d="M176 222 Q200 240 224 222" fill="none" {THIN}/>')
    out.append(kid_head(200, 140, 1.4, mouth="open"))
    # left arm holding bowl
    out.append(f'<path d="M132 262 Q110 250 116 226" fill="none" stroke="{INK}" stroke-width="27" stroke-linecap="round"/>'
               f'<path d="M132 262 Q110 250 116 226" fill="none" stroke="#ffd36b" stroke-width="20" stroke-linecap="round"/>')
    out.append(f'<path d="M62 214 H178 Q174 270 120 272 Q66 270 62 214 Z" fill="#ffffff" {LINE}/>')
    out.append('<path d="M70 234 H170" stroke="#8fc3ea" stroke-width="6"/>')
    out.append('<path d="M88 252 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0" fill="none" stroke="#8fc3ea" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<path d="M66 214 Q66 180 120 178 Q174 180 174 214 Z" fill="#fffdf6" {LINE}/>')
    for x, y in [(92, 200), (108, 190), (126, 196), (144, 190), (156, 204), (116, 206), (136, 208)]:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="5" ry="3.5" fill="#f2ead8" transform="rotate(30 {x} {y})"/>')
    out.append(f'<circle cx="120" cy="240" r="12" fill="{SKIN}" {THIN}/>')
    # right arm up with chopsticks and rice
    out.append(f'<path d="M266 262 Q300 240 282 200" fill="none" stroke="{INK}" stroke-width="27" stroke-linecap="round"/>'
               f'<path d="M266 262 Q300 240 282 200" fill="none" stroke="#ffd36b" stroke-width="20" stroke-linecap="round"/>')
    out.append(f'<path d="M296 150 L228 184 M304 160 L230 194" stroke="#b07d52" stroke-width="7" stroke-linecap="round"/>')
    out.append(f'<circle cx="284" cy="192" r="15" fill="{SKIN}" {THIN}/>')
    out.append(f'<path d="M218 180 q10 -14 22 -4 q8 12 -6 18 q-16 4 -16 -14 Z" fill="#fffdf6" {THIN}/>')
    for x, y in [(330, 90), (342, 120), (60, 120), (74, 150)]:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="6" ry="4" fill="#ffffff" stroke="#c9b8a6" stroke-width="2" transform="rotate(30 {x} {y})"/>')
    out.append(sparkle(330, 250, 0.7))
    return "".join(out)


def hand(x, y, ang, s=1.0):
    """An open hand, palm down, fingers pointing right at angle 0, sleeve cuff at the left."""
    fingers = "".join(
        f'<rect x="20" y="{fy - 9}" width="{ln}" height="18" rx="9" fill="{SKIN}" {THIN} transform="rotate({fa} 26 {fy})"/>'
        for fy, ln, fa in [(-26, 50, -10), (-9, 60, -3), (8, 58, 3), (24, 46, 10)])
    return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
            f'<rect x="-86" y="-24" width="48" height="48" rx="14" fill="#9fc8ef" {LINE}/>'
            + fingers +
            f'<path d="M-8 -26 Q-6 -58 12 -60 Q24 -58 20 -44 L14 -20 Z" fill="{SKIN}" {THIN}/>'
            f'<rect x="-44" y="-36" width="76" height="72" rx="28" fill="{SKIN}" {LINE}/>'
            '<path d="M24 -20 Q36 0 24 20" fill="none" stroke="#f3c9a8" stroke-width="5" stroke-linecap="round"/>'
            '</g>')


def washing_hands():
    """洗手: two soapy hands rubbing together under a running tap, bubbles all round."""
    out = []
    # basin
    out.append(f'<path d="M30 296 H370 Q360 372 200 372 Q40 372 30 296 Z" fill="#ffffff" {LINE}/>')
    out.append('<ellipse cx="200" cy="312" rx="130" ry="12" fill="#cfe3f5"/>')
    # tap
    out.append(f'<rect x="250" y="40" width="40" height="70" rx="10" fill="#c7d3df" {LINE}/>')
    out.append(f'<path d="M250 76 H186 Q168 76 168 94 V108 H200 V100 H250 Z" fill="#c7d3df" {LINE}/>')
    out.append(f'<rect x="236" y="30" width="68" height="16" rx="8" fill="#8fb6e8" {THIN}/>')
    # water
    out.append('<path d="M172 110 Q170 160 178 200 M196 110 Q198 160 190 200" fill="none" stroke="#8fc3ea" stroke-width="9" stroke-linecap="round"/>')
    out.append('<path d="M184 112 V190" stroke="#bfe0f5" stroke-width="10" stroke-linecap="round"/>')
    # two hands meeting, fingers interlocked
    out.append(hand(118, 250, -22, 0.95))
    out.append(f'<g transform="translate(400,0) scale(-1,1)">{hand(128, 236, 18, 0.95)}</g>')
    # soap foam over the hands
    for x, y, r in [(186, 222, 16), (210, 214, 13), (172, 244, 12), (224, 240, 14), (198, 256, 11),
                    (150, 210, 9), (244, 218, 10), (140, 266, 8), (264, 266, 9)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#bcd7f5" stroke-width="3"/>')
    # floating bubbles
    for x, y, r in [(80, 150, 18), (110, 110, 11), (320, 160, 20), (346, 120, 11), (60, 200, 9), (300, 128, 8)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e8f4ff" stroke="#8fc3ea" stroke-width="3"/>'
                   f'<path d="M{x - r * .5} {y - r * .2} q{r * .2} {-r * .4} {r * .5} {-r * .5}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>')
    return "".join(out)


def writing():
    """寫字: a child at a desk writing with a pencil in an open notebook."""
    out = []
    out.append(kid_head(200, 104, 1.1, mouth="smile"))
    # shoulders
    out.append(f'<path d="M110 250 Q110 168 200 164 Q290 168 290 250 Z" fill="#a9dcc8" {LINE}/>')
    out.append(f'<path d="M176 166 Q200 184 224 166" fill="none" {THIN}/>')
    # desk
    out.append(f'<path d="M20 240 H380 V300 H20 Z" fill="#d9a877" {LINE}/>')
    out.append(f'<path d="M40 300 V370 M360 300 V370" {LINE}/>')
    # open notebook (flat, perspective)
    out.append(f'<path d="M70 296 L94 214 L200 222 L306 214 L330 296 L200 304 Z" fill="#ffffff" {LINE}/>')
    out.append(f'<path d="M200 222 V304" {THIN}/>')
    for i in range(3):
        y = 240 + i * 18
        out.append(f'<path d="M{96 - i * 5} {y - 2} L{192} {y + 2} M{208} {y + 2} L{300 + i * 5} {y - 2}" stroke="#cfe3f5" stroke-width="3"/>')
    # squiggle writing
    out.append('<path d="M100 240 q8 -10 14 0 t14 0 t14 0 t14 0 M96 258 q8 -10 14 0 t14 0 t14 0 t14 0 t14 0 '
               'M214 242 q8 -10 14 0 t14 0 t14 0" fill="none" stroke="#5a4436" stroke-width="4" stroke-linecap="round"/>')
    # left hand resting on page
    out.append(f'<ellipse cx="128" cy="282" rx="22" ry="14" fill="{SKIN}" {THIN}/>')
    # pencil in right hand writing
    out.append(f'<g transform="translate(262,262) rotate(-58)">'
               f'<rect x="-6" y="-11" width="96" height="22" rx="3" fill="#f6c453" {THIN}/>'
               f'<path d="M-6 -11 L-30 0 L-6 11 Z" fill="#f3d9b5" {THIN}/>'
               '<path d="M-22 -4 L-30 0 L-22 4 Z" fill="#5a4436"/>'
               f'<rect x="88" y="-11" width="18" height="22" rx="4" fill="#f48f9b" {THIN}/>'
               '</g>')
    out.append(f'<ellipse cx="262" cy="262" rx="20" ry="16" fill="{SKIN}" {THIN}/>')
    out.append('<path d="M236 266 q10 -10 18 0 t16 0" fill="none" stroke="#5a4436" stroke-width="4" stroke-linecap="round"/>')
    out.append(sparkle(70, 70, 0.8) + sparkle(334, 60, 0.6, "#a9dcc8"))
    return "".join(out)


def crying():
    """哭泣: a child wailing with big streams of tears and tear drops flying."""
    out = []
    out.append(shadow(200, 362, 130, 12))
    out.append(f'<path d="M96 368 Q96 268 200 262 Q304 268 304 368 Z" fill="#c5b3ea" {LINE}/>')
    out.append(f'<path d="M172 264 Q200 286 228 264" fill="none" {THIN}/>')
    cx, cy, s = 200, 160, 2.0
    out.append(kid_head(cx, cy, s, mouth="wail", eyes="cry"))
    # tear streams falling from eye corners
    for side in (-1, 1):
        x = cx + side * 30
        out.append(f'<path d="M{x} {cy + 16} Q{x + side * 18} {cy + 30} {x + side * 40} {cy + 50} Q{x + side * 66} {cy + 76} {x + side * 74} {cy + 112} '
                   f'Q{x + side * 70} {cy + 130} {x + side * 54} {cy + 118} Q{x + side * 46} {cy + 82} {x + side * 26} {cy + 60} '
                   f'Q{x + side * 8} {cy + 40} {x - side * 6} {cy + 22} Z" fill="#8fc3ea" stroke="#5f97cf" stroke-width="3.5" stroke-linejoin="round"/>')
        out.append(f'<path d="M{x + side * 34} {cy + 56} Q{x + side * 54} {cy + 76} {x + side * 60} {cy + 100}" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".8"/>')
    # flying drops
    for x, y, r, a in [(84, 140, 1.0, -40), (64, 196, 0.8, -60), (316, 140, 1.0, 40), (336, 196, 0.8, 60), (104, 96, 0.7, -25), (296, 96, 0.7, 25)]:
        out.append(f'<path transform="translate({x},{y}) rotate({a}) scale({r})" d="M0 -18 Q14 2 12 10 A12 12 0 0 1 -12 10 Q-14 2 0 -18 Z" '
                   'fill="#8fc3ea" stroke="#5f97cf" stroke-width="3"/>')
    # worried brows
    out.append(f'<path d="M150 146 L176 156 M250 146 L224 156" stroke="{EYE}" stroke-width="5" stroke-linecap="round"/>')
    return "".join(out)


# ---------- colour cards: same splat, only the colour changes ----------

def _splat_outline():
    """A blobby paint splat around 200,190, as a smooth closed path."""
    radii = [118, 96, 128, 102, 132, 92, 120, 104, 126, 94, 122, 100, 130, 98]
    pts = []
    n = len(radii)
    for i, r in enumerate(radii):
        a = -math.pi / 2 + 2 * math.pi * i / n
        pts.append((200 + r * math.cos(a), 190 + r * 0.92 * math.sin(a)))
    d = []
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        if i == 0:
            d.append(f"M{p1[0]:.1f} {p1[1]:.1f}")
        d.append(f"C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}")
    return " ".join(d) + " Z"


SPLAT = _splat_outline()
DRIPS = [(150, 282, 56), (206, 290, 72), (262, 280, 44)]  # x, top y, length
DOTS = [(62, 88, 14), (348, 112, 11), (44, 214, 9), (360, 238, 16), (330, 50, 7), (80, 300, 8)]


def color_card(fill, edge, shine="#ffffff", shine_op=".55"):
    out = [shadow(200, 366, 120, 12)]
    w = f'stroke="{edge}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'
    # drips: a rounded bar ending in a drop, drawn under the splat body so it merges
    for x, y, ln in DRIPS:
        out.append(f'<path d="M{x - 12} {y - 30} V{y + ln} A12 12 0 0 0 {x + 12} {y + ln} V{y - 30} Z" fill="{fill}" {w}/>')
    out.append(f'<path d="{SPLAT}" fill="{fill}" {w}/>')
    # cover the seams where drips join the body
    for x, y, ln in DRIPS:
        out.append(f'<rect x="{x - 9.5}" y="{y - 34}" width="19" height="{40}" fill="{fill}"/>')
    for x, y, r in DOTS:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" {w}/>')
    out.append(f'<path d="M130 120 Q150 92 186 86" fill="none" stroke="{shine}" stroke-width="12" stroke-linecap="round" opacity="{shine_op}"/>')
    out.append(f'<circle cx="118" cy="146" r="7" fill="{shine}" opacity="{shine_op}"/>')
    return "".join(out)


def color_red():
    """紅色: a red paint splat."""
    return color_card("#e8403f", "#b02a2a")


def color_yellow():
    """黃色: a yellow paint splat."""
    return color_card("#ffd21f", "#d4a40a", shine_op=".7")


def color_blue():
    """藍色: a blue paint splat."""
    return color_card("#2f7de1", "#1f58a8")


def color_green():
    """綠色: a green paint splat."""
    return color_card("#3cb94a", "#26843a")


def color_pink():
    """粉紅色: a pink paint splat (學英文, pink)."""
    return color_card("#ff97c2", "#d1608f", shine_op=".7")


def color_purple():
    """紫色: a purple paint splat (學英文, purple)."""
    return color_card("#9b6fdc", "#6f45ae")


def color_brown():
    """咖啡色: a brown paint splat (學英文, brown)."""
    return color_card("#95613f", "#694026")


def color_white():
    """白色: a white paint splat with a grey-brown edge."""
    return color_card("#ffffff", "#a8968a", shine="#e4ecf4", shine_op="1")


def color_black():
    """黑色: a black paint splat with a white shine."""
    return color_card("#2b2b2b", "#141414", shine_op=".75")


ART = {
    "hiking": hiking,
    "sleeping": sleeping,
    "eating-rice": eating_rice,
    "washing-hands": washing_hands,
    "writing": writing,
    "crying": crying,
    "color-red": color_red,
    "color-yellow": color_yellow,
    "color-blue": color_blue,
    "color-green": color_green,
    "color-white": color_white,
    "color-black": color_black,
    "color-pink": color_pink,
    "color-purple": color_purple,
    "color-brown": color_brown,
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
