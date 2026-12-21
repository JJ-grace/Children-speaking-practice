#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part i.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_i.py                  # every picture in this part
    python3 scripts/zhuyin_art_i.py lock             # one picture
    python3 scripts/zhuyin_art_i.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _clip(cid, inner, cx=200, cy=200, r=160):
    """A round picture window: inner drawn inside a circle with an outline."""
    return (f'<defs><clipPath id="{cid}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath></defs>'
            f'<g clip-path="url(#{cid})">{inner}</g>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" {LINE}/>')


def _bez(p0, p1, p2, t):
    a = (1 - t) ** 2
    b = 2 * (1 - t) * t
    c = t * t
    return (a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1])


def _stroke(d, color, w):
    """A thick line with a warm-brown edge."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 10}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


# ---------- ㄗ ----------

def palm_tree():
    """棕櫚樹: a palm tree on a little sand island in the sea."""
    sea = (f'<ellipse cx="200" cy="334" rx="178" ry="34" fill="#8fc3ea" {LINE}/>'
           '<path d="M52 336 q12 -8 24 0 M318 330 q12 -8 24 0 M96 352 q12 -8 24 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    sand = (f'<path d="M84 338 C110 276 290 276 316 338 Z" fill="#f6dca0" {LINE}/>'
            '<circle cx="140" cy="318" r="4" fill="#e2bf7c"/><circle cx="270" cy="322" r="4" fill="#e2bf7c"/>'
            '<circle cx="250" cy="304" r="3" fill="#e2bf7c"/>')
    p0, p1, p2 = (196, 312), (166, 200), (228, 118)
    trunk = _stroke(f"M{p0[0]} {p0[1]} Q{p1[0]} {p1[1]} {p2[0]} {p2[1]}", "#c4935f", 30)
    rings = ""
    for i in range(1, 9):
        t = i / 9
        x, y = _bez(p0, p1, p2, t)
        rings += f'<path d="M{x - 13:.1f} {y - 2:.1f} q13 8 26 0" fill="none" stroke="#9a6c44" stroke-width="4" stroke-linecap="round"/>'

    def leaf(angle, L, flip, color):
        sx = "scale(-1,1) " if flip else ""
        return (f'<g transform="translate(228,114) {sx}rotate({angle})">'
                f'<path d="M0 0 C{L * .3:.0f} {-L * .38:.0f} {L * .78:.0f} {-L * .32:.0f} {L} {L * .2:.0f} '
                f'C{L * .72:.0f} {-L * .02:.0f} {L * .3:.0f} {L * .14:.0f} 0 0 Z" fill="{color}" {LINE}/>'
                f'<path d="M6 0 C{L * .35:.0f} {-L * .22:.0f} {L * .72:.0f} {-L * .16:.0f} {L * .95:.0f} {L * .16:.0f}" fill="none" '
                f'stroke="#4f9a4f" stroke-width="4" stroke-linecap="round"/>'
                '</g>')
    leaves = (leaf(-62, 120, True, "#7cc36c") + leaf(-58, 118, False, "#8fd07d") +
              leaf(-18, 150, True, "#8fd07d") + leaf(-14, 150, False, "#7cc36c") +
              leaf(20, 130, True, "#7cc36c") + leaf(24, 128, False, "#8fd07d"))
    return sea + sand + trunk + rings + leaves + sparkle(70, 90, 0.8) + sparkle(340, 230, 0.6)


def _letter_block(x, y, s, front, top, side, letter, lcolor):
    d, e = 28, 22
    out = (f'<path d="M{x} {y} L{x + d} {y - e} L{x + s + d} {y - e} L{x + s} {y} Z" fill="{top}" {LINE}/>'
           f'<path d="M{x + s} {y} L{x + s + d} {y - e} L{x + s + d} {y + s - e} L{x + s} {y + s} Z" fill="{side}" {LINE}/>'
           f'<rect x="{x}" y="{y}" width="{s}" height="{s}" rx="6" fill="{front}" {LINE}/>'
           f'<rect x="{x + 10}" y="{y + 10}" width="{s - 20}" height="{s - 20}" rx="8" fill="#fff" opacity=".55"/>')
    cx, cy = x + s / 2, y + s / 2
    out += f'<g transform="translate({cx},{cy}) scale({s / 110:.3f})">{_stroke(letter, lcolor, 11)}</g>'
    return out


_A = "M-24 30 L0 -30 L24 30 M-13 10 H13"
_B = ("M-18 -30 V30 M-18 -30 H2 q18 0 18 15 q0 15 -18 15 H-18 M2 0 H5 q20 0 20 15 q0 15 -20 15 H-18")
_C = "M22 -18 A26 32 0 1 0 22 18"


def alphabet():
    """字母: three toy alphabet blocks with A, B and C."""
    s = 118
    return (shadow(205, 352, 160, 12) +
            _letter_block(58, 226, s, "#f9b7c6", "#fcd6df", "#e993a8", _A, "#e46b6b") +
            _letter_block(196, 226, s, "#8fc3ea", "#bfdff4", "#6fa8d6", _B, "#4a86c5") +
            _letter_block(128, 92, s, "#f6d36b", "#fbe6a6", "#e0b445", _C, "#d98a2b") +
            sparkle(66, 120, 0.8) + sparkle(334, 110, 0.7, "#f48f9b"))


def bathtub():
    """澡盆: a bathtub full of bubbles with a rubber duck."""
    feet = "".join(f'<path d="M{x} 318 q-6 26 -18 30 h30 q-2 -14 0 -30 Z" fill="#f6c453" {THIN}/>' for x in (108, 300))
    tub = (f'<path d="M48 200 H352 V232 C352 300 300 330 230 330 H170 C100 330 48 300 48 232 Z" fill="#bfe3f2" {LINE}/>'
           '<path d="M78 246 q10 46 70 60" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".75"/>')
    rim = f'<rect x="36" y="190" width="328" height="26" rx="13" fill="#ffffff" {LINE}/>'
    tap = (f'<path d="M326 190 V128 q0 -24 -24 -24 h-12 v18" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>'
           '<path d="M326 190 V128 q0 -24 -24 -24 h-12 v18" fill="none" stroke="#cfd6de" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>'
           '<path d="M290 140 v8 M290 160 v8" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round"/>')
    bub = [(80, 180, 26), (118, 166, 32), (160, 178, 24), (246, 174, 28), (282, 180, 22), (100, 130, 14),
           (64, 150, 10), (300, 140, 12), (226, 120, 10), (140, 108, 9)]
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#9cc9e6" stroke-width="4"/>'
                      f'<circle cx="{x - r * .35:.1f}" cy="{y - r * .35:.1f}" r="{max(2, r * .2):.1f}" fill="#bfe3f2"/>'
                      for x, y, r in bub)
    duck = (f'<path d="M168 186 C164 150 186 140 206 146 C210 120 254 112 258 146 C260 160 250 168 242 172 '
            f'C262 170 266 188 252 192 Z" fill="#ffd84d" {LINE}/>'
            f'<path d="M256 142 q20 -4 24 6 q-10 10 -24 6 Z" fill="#f59a3c" {THIN}/>'
            '<circle cx="238" cy="138" r="5" fill="#5a4436"/><circle cx="239.5" cy="136.5" r="1.8" fill="#fff"/>'
            f'<path d="M188 168 q14 8 28 -4" fill="none" {THIN}/>')
    return shadow(200, 352, 160, 10) + feet + tub + tap + duck + bubbles + rim + sparkle(360, 60, 0.7)


def dictionary():
    """字典: a thick dictionary standing up with 字 on the cover."""
    pages = (f'<path d="M290 64 L336 40 L336 324 L290 350 Z" fill="#fff8ea" {LINE}/>'
             + "".join(f'<path d="M298 {y} L328 {y - 18}" stroke="#e7d9c2" stroke-width="3"/>' for y in range(96, 340, 22)) +
             f'<path d="M100 64 L146 40 L336 40 L290 64 Z" fill="#fff8ea" {LINE}/>')
    cover = (f'<rect x="88" y="62" width="206" height="290" rx="10" fill="#e46b6b" {LINE}/>'
             f'<rect x="88" y="62" width="30" height="290" rx="8" fill="#c94f52" {LINE}/>'
             '<path d="M118 96 H290 M118 318 H290" stroke="#f6c453" stroke-width="6"/>')
    label = f'<rect x="140" y="120" width="128" height="140" rx="12" fill="#fffaf0" {LINE}/>'
    zi = ("M204 136 l7 11 "
          "M166 160 v18 M166 160 H244 l-6 16 "
          "M180 196 H232 l-24 20 "
          "M208 216 V256 q0 6 -12 2 "
          "M164 232 H250")
    char = f'<g transform="translate(204,190) scale(0.92) translate(-204,-196)"><path d="{zi}" fill="none" stroke="#5a4436" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></g>'
    shine = '<path d="M130 84 v40" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>'
    return shadow(212, 356, 140, 12) + pages + cover + label + char + shine + sparkle(60, 110, 0.8) + sparkle(356, 330, 0.6, "#f48f9b")


def jujube():
    """棗子: three green Taiwanese jujubes with a leaf."""
    def fruit(x, y, rx, ry, rot):
        dots = "".join(f'<circle cx="{x + dx}" cy="{y + dy}" r="3" fill="#f2f8d8"/>'
                       for dx, dy in [(-30, 10), (20, 26), (34, -10), (-10, 40), (6, -6)])
        return (f'<g transform="rotate({rot} {x} {y})">'
                f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#bde07a" {LINE}/>'
                f'<path d="M{x - rx * .6:.0f} {y - ry * .1:.0f} q4 -{ry * .45:.0f} {rx * .45:.0f} -{ry * .55:.0f}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".6"/>'
                + dots +
                f'<path d="M{x - 8} {y - ry + 6} q8 6 16 0" fill="none" stroke="#7aa44a" stroke-width="4" stroke-linecap="round"/>'
                f'<path d="M{x} {y - ry + 6} q2 -16 10 -24" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
                '</g>')
    leaf = (f'<path d="M206 92 q50 -60 120 -40 q-40 64 -120 40 Z" fill="#7cc36c" {LINE}/>'
            '<path d="M222 86 q46 -16 86 -26" fill="none" stroke="#4f9a4f" stroke-width="4" stroke-linecap="round"/>')
    return (shadow(200, 350, 160, 12) + leaf +
            fruit(130, 262, 62, 82, -14) + fruit(272, 264, 62, 82, 12) +
            fruit(204, 186, 64, 84, 0) + face(206, 206, 0.9) + sparkle(64, 110, 0.8))


# ---------- ㄘ ----------

def hedgehog():
    """刺蝟: a cute round hedgehog with brown spikes."""
    cx, cy, rx, ry = 186, 262, 136, 116
    pts = []
    n = 26
    for i in range(n + 1):
        a = math.radians(176 + i * (186 / n))
        r = 1.0 if i % 2 == 0 else 1.26
        pts.append((cx + rx * r * math.cos(a), cy + ry * r * math.sin(a)))
    d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + f" L{cx + rx:.1f} {cy + 60} L{cx - rx:.1f} {cy + 60} Z"
    spikes = f'<path d="{d}" fill="#a8744a" {LINE}/>'
    inner = "".join(
        f'<path d="M{cx + rx * .55 * math.cos(math.radians(a)):.1f} {cy + ry * .55 * math.sin(math.radians(a)):.1f} '
        f'l{18 * math.cos(math.radians(a)):.1f} {18 * math.sin(math.radians(a)):.1f}" stroke="#86593a" stroke-width="5" stroke-linecap="round"/>'
        for a in range(200, 340, 22))
    body = f'<path d="M70 300 C80 340 260 352 330 320 C350 300 340 280 320 276 Z" fill="#f6d9b3" {LINE}/>'
    feet = "".join(f'<ellipse cx="{x}" cy="338" rx="20" ry="12" fill="#e8b98c" {THIN}/>' for x in (120, 250))
    head = (f'<path d="M226 196 C276 180 330 216 360 262 C366 274 360 286 344 288 C300 300 240 300 214 270 C196 246 200 206 226 196 Z" '
            f'fill="#fbe3c4" {LINE}/>'
            f'<circle cx="356" cy="268" r="12" fill="#5a4436"/><circle cx="352" cy="264" r="3.5" fill="#fff"/>'
            f'<path d="M244 196 q10 -26 30 -18 q-2 22 -20 26 Z" fill="#e8b98c" {THIN}/>')
    eye = (f'<ellipse cx="288" cy="236" rx="8" ry="10" fill="{EYE}"/><circle cx="291" cy="232" r="3" fill="#fff"/>'
           f'<ellipse cx="286" cy="262" rx="13" ry="8" fill="{BLUSH}" opacity=".8"/>'
           f'<path d="M314 274 q8 8 18 2" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>')
    return shadow(200, 352, 150, 10) + spikes + inner + body + feet + head + eye + sparkle(330, 120, 0.7)


def grass():
    """草: a tuft of green grass with a tiny flower."""
    soil = f'<ellipse cx="200" cy="330" rx="150" ry="26" fill="#c9a27a" {LINE}/>'
    blades = []
    spec = [(-150, 20, -42, "#8fd07d"), (-110, 30, -30, "#7cc36c"), (-70, 34, -12, "#8fd07d"),
            (-30, 36, -4, "#6bb25d"), (10, 36, 6, "#8fd07d"), (50, 34, 16, "#7cc36c"),
            (90, 30, 30, "#8fd07d"), (128, 22, 44, "#6bb25d"), (-20, 30, 22, "#7cc36c"), (-90, 28, -34, "#6bb25d")]
    for dx, w, lean, col in spec:
        bx = 200 + dx * 0.9
        h = 250 - abs(dx) * 0.7
        tx = bx + lean * 2.2
        ty = 326 - h
        blades.append(f'<path d="M{bx - w / 2:.0f} 330 Q{bx - w / 4 + lean * .6:.0f} {330 - h * .55:.0f} {tx:.0f} {ty:.0f} '
                      f'Q{bx + w / 4 + lean * .4:.0f} {330 - h * .5:.0f} {bx + w / 2:.0f} 330 Z" fill="{col}" {LINE}/>')
    flower = (f'<path d="M262 326 q-6 -60 6 -110" fill="none" stroke="#4f9a4f" stroke-width="6" stroke-linecap="round"/>'
              + "".join(f'<circle cx="{268 + 18 * math.cos(math.radians(a)):.1f}" cy="{206 + 18 * math.sin(math.radians(a)):.1f}" r="13" fill="#fff" {THIN}/>'
                        for a in range(-90, 270, 72)) +
              f'<circle cx="268" cy="206" r="11" fill="#ffd36b" {THIN}/>')
    return shadow(200, 352, 150, 8) + soil + "".join(blades[:7]) + flower + "".join(blades[7:]) + sparkle(70, 100, 0.8) + sparkle(330, 90, 0.6)


def fly():
    """蒼蠅: a cartoon housefly with big red eyes and clear wings."""
    legs = ""
    for side in (-1, 1):
        for y0, dx, dy in [(196, 70, -40), (214, 78, 10), (232, 66, 60)]:
            legs += (f'<path d="M{200 + side * 30} {y0} l{side * dx * .6:.0f} {dy * .3 - 10:.0f} l{side * dx * .5:.0f} {dy * .7:.0f}" '
                     f'fill="none" stroke="#3d3f4a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>')
    wings = "".join(
        f'<g transform="rotate({side * 30} 200 210)"><ellipse cx="{200 + side * 74}" cy="258" rx="46" ry="94" '
        f'fill="#e3f3fb" fill-opacity=".85" {LINE} transform="rotate({side * -10} {200 + side * 74} 258)"/>'
        f'<path d="M{200 + side * 74} 180 q{side * 10} 70 0 160 M{200 + side * 74} 220 l{side * 28} 40 M{200 + side * 74} 250 l{side * -24} 40" '
        f'fill="none" stroke="#a9cfe6" stroke-width="3.5" stroke-linecap="round"/></g>'
        for side in (-1, 1))
    abdomen = (f'<ellipse cx="200" cy="280" rx="48" ry="64" fill="#6b6e7d" {LINE}/>'
               '<path d="M160 268 q40 14 80 0 M164 298 q36 12 72 0 M176 324 q24 8 48 0" fill="none" stroke="#8d90a0" stroke-width="7" stroke-linecap="round"/>')
    thorax = f'<ellipse cx="200" cy="206" rx="50" ry="44" fill="#4d4f5c" {LINE}/>'
    head = (f'<circle cx="200" cy="142" r="44" fill="#5a5c68" {LINE}/>'
            f'<ellipse cx="166" cy="128" rx="30" ry="34" fill="#e2504f" {LINE}/>'
            f'<ellipse cx="234" cy="128" rx="30" ry="34" fill="#e2504f" {LINE}/>'
            '<circle cx="158" cy="116" r="8" fill="#fff" opacity=".85"/><circle cx="226" cy="116" r="8" fill="#fff" opacity=".85"/>'
            f'<path d="M190 170 q10 8 20 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
    hairs = "".join(f'<path d="M{x} {y} l{dx} -10" stroke="#3d3f4a" stroke-width="3.5" stroke-linecap="round"/>'
                    for x, y, dx in [(180, 100, -4), (200, 98, 0), (220, 100, 4)])
    return shadow(200, 356, 90, 10) + legs + wings + abdomen + thorax + hairs + head + sparkle(330, 90, 0.6)


def markers():
    """彩色筆: a fan of colourful felt-tip markers with caps."""
    cols = {-34: ("#f48f9b", "#e46b6b"), 34: ("#8fc3ea", "#4a86c5"), -17: ("#ffd36b", "#e7a82c"),
            17: ("#a9dcc8", "#4fae8a"), 0: ("#c9a6e6", "#9b6cc6")}
    out = []
    for a in (-34, 34, -17, 17, 0):
        body, cap = cols[a]
        out.append(
            f'<g transform="translate(200,372) rotate({a})">'
            f'<rect x="-19" y="-226" width="38" height="200" rx="10" fill="{body}" {LINE}/>'
            '<rect x="-19" y="-130" width="38" height="44" fill="#fff" opacity=".75"/>'
            f'<rect x="-19" y="-130" width="38" height="44" fill="none" {THIN}/>'
            f'<path d="M-21 -214 V-282 q0 -22 21 -22 q21 0 21 22 V-214 Z" fill="{cap}" {LINE}/>'
            f'<rect x="-21" y="-226" width="42" height="14" rx="4" fill="{cap}" {THIN}/>'
            f'<rect x="6" y="-292" width="9" height="56" rx="4" fill="{cap}" {THIN}/>'
            '<path d="M-10 -270 v40" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>'
            '</g>')
    return shadow(200, 362, 90, 10) + "".join(out) + sparkle(56, 100, 0.8) + sparkle(346, 100, 0.7, "#f48f9b")


# ---------- ㄙ ----------

def lock():
    """鎖: a golden padlock."""
    shackle = (f'<path d="M140 196 V136 a60 60 0 0 1 120 0 V196" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/>'
               '<path d="M140 196 V136 a60 60 0 0 1 120 0 V196" fill="none" stroke="#cfd6de" stroke-width="30" stroke-linecap="round"/>'
               '<path d="M142 150 q4 -40 34 -54" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>')
    body = (f'<rect x="92" y="180" width="216" height="168" rx="30" fill="#f6c453" {LINE}/>'
            '<path d="M112 206 v100" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".55"/>'
            '<path d="M100 214 H300" stroke="#e3a93a" stroke-width="5"/>')
    hole = (f'<circle cx="200" cy="254" r="20" fill="#7a5638"/>'
            '<path d="M190 262 L184 304 H216 L210 262 Z" fill="#7a5638"/>')
    return shadow(200, 360, 120, 12) + shackle + body + hole + sparkle(320, 110, 0.9) + sparkle(76, 150, 0.6)


def broom():
    """掃把: a straw broom sweeping a little pile of dust."""
    g = ('<g transform="rotate(-28 200 210)">'
         f'<rect x="188" y="20" width="24" height="210" rx="10" fill="#d9a877" {LINE}/>'
         '<path d="M196 36 v170" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>'
         f'<rect x="184" y="10" width="32" height="18" rx="8" fill="#e46b6b" {THIN}/>'
         f'<path d="M168 222 H232 L300 372 Q200 392 100 372 Z" fill="#f2cf7a" {LINE}/>'
         + "".join(f'<path d="M{200 + dx * .32:.0f} 244 L{200 + dx:.0f} 376" stroke="#d6a94f" stroke-width="4" stroke-linecap="round"/>'
                   for dx in range(-80, 90, 20)) +
         f'<rect x="164" y="216" width="72" height="26" rx="8" fill="#e46b6b" {LINE}/>'
         f'<path d="M146 290 H254" stroke="#e46b6b" stroke-width="9"/>'
         '</g>')
    dust = (f'<path d="M262 344 q16 -30 40 -24 q20 -14 36 8 q16 4 10 20 Z" fill="#d8ccbf" {THIN}/>'
            '<path d="M280 312 l-6 -12 M312 300 l2 -14 M340 314 l10 -10" stroke="#c9b8a6" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="M300 336 q10 -8 20 0 q-10 6 -20 0 Z" fill="#a9dc8a" {THIN}/>')
    return shadow(200, 356, 150, 10) + dust + g + sparkle(330, 90, 0.7)


def tricycle():
    """三輪車: a kid's red tricycle with a big front wheel."""
    def wheel(x, y, r, spokes=True):
        s = (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#5f6475" {LINE}/>'
             f'<circle cx="{x}" cy="{y}" r="{r - 12}" fill="#eef1f5" {THIN}/>')
        if spokes:
            s += "".join(f'<path d="M{x} {y} l{(r - 12) * math.cos(math.radians(a)):.1f} {(r - 12) * math.sin(math.radians(a)):.1f}" '
                         f'stroke="#b8c0cc" stroke-width="4"/>' for a in range(0, 360, 45))
        s += f'<circle cx="{x}" cy="{y}" r="9" fill="#f6c453" {THIN}/>'
        return s
    rear_back = wheel(172, 292, 38)
    rear = wheel(96, 316, 40)
    front = wheel(274, 280, 74)
    axle = _stroke("M96 316 L172 292", "#9aa3b0", 10)
    frame = _stroke("M134 304 L180 250 L246 174", "#e85a5a", 16) + _stroke("M180 250 L274 280", "#e85a5a", 12)
    fork = _stroke("M246 174 L274 280", "#e85a5a", 14)
    seat = (_stroke("M176 252 L168 206", "#9aa3b0", 8) +
            f'<path d="M136 200 q30 -20 66 -4 q6 12 -10 14 h-50 q-14 -2 -6 -10 Z" fill="#5f6475" {LINE}/>')
    bars = (_stroke("M246 174 L238 124", "#9aa3b0", 8) + _stroke("M208 122 L270 126", "#9aa3b0", 8) +
            f'<rect x="196" y="112" width="24" height="18" rx="8" fill="#f9b7c6" {THIN}/>'
            f'<rect x="262" y="116" width="24" height="18" rx="8" fill="#f9b7c6" {THIN}/>'
            '<path d="M200 122 q-20 4 -34 20 M200 126 q-14 14 -18 32" fill="none" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round"/>')
    pedal = (_stroke("M274 280 L300 304", "#9aa3b0", 6) + f'<rect x="290" y="300" width="30" height="12" rx="5" fill="#5f6475" {THIN}/>'
             + _stroke("M274 280 L250 256", "#9aa3b0", 6) + f'<rect x="236" y="248" width="28" height="10" rx="4" fill="#5f6475" {THIN}/>')
    art = rear_back + axle + rear + frame + seat + front + fork + pedal + bars
    return (shadow(200, 360, 170, 10) + f'<g transform="translate(200,236) scale(1.12) translate(-206,-236)">{art}</g>' +
            sparkle(80, 110, 0.8))


# ---------- ㄧ ----------

def toothbrush():
    """牙刷: a toothbrush with a swirl of toothpaste."""
    g = ('<g transform="rotate(-30 200 210)">'
         f'<path d="M40 214 H230 q10 0 14 -8 h96 q14 0 14 14 v6 q0 14 -14 14 h-96 q-4 -8 -14 -8 H40 q-14 0 -14 -9 q0 -9 14 -9 Z" '
         f'fill="#8fc3ea" {LINE}/>'
         f'<rect x="70" y="206" width="90" height="28" rx="12" fill="#a9dcc8" {THIN}/>'
         '<path d="M56 216 h150" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>'
         + "".join(f'<rect x="{x}" y="160" width="14" height="48" rx="5" fill="{c}" {THIN}/>'
                   for x, c in zip(range(254, 344, 17), ["#ffffff", "#d7ecfa", "#ffffff", "#d7ecfa", "#ffffff", "#d7ecfa"])) +
         f'<path d="M248 160 q-6 -26 20 -26 q4 -22 30 -18 q20 -18 40 0 q26 0 20 26 Z" fill="#ffffff" {LINE}/>'
         '<path d="M262 148 q20 -12 40 -6 q20 6 36 -6" fill="none" stroke="#7fd1b9" stroke-width="7" stroke-linecap="round"/>'
         '</g>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="#9cc9e6" stroke-width="3.5"/>'
                      for x, y, r in [(330, 64, 14), (356, 102, 9), (296, 46, 8)])
    return shadow(200, 340, 140, 10) + g + bubbles + sparkle(84, 110, 0.8) + sparkle(330, 300, 0.7)


def fireworks():
    """煙火: colourful fireworks bursting in a round night sky."""
    sky = '<rect x="0" y="0" width="400" height="400" fill="#3b4677"/>'
    stars = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity=".8"/>'
                    for x, y, r in [(90, 120, 3), (310, 90, 3), (150, 70, 2.5), (330, 200, 2.5), (70, 220, 2.5), (250, 60, 2)])

    def burst(cx, cy, r, c1, c2, n=12):
        s = ""
        for i in range(n):
            a = math.radians(i * 360 / n)
            x1, y1 = cx + r * .32 * math.cos(a), cy + r * .32 * math.sin(a)
            x2, y2 = cx + r * .82 * math.cos(a), cy + r * .82 * math.sin(a)
            col = c1 if i % 2 == 0 else c2
            s += (f'<path d="M{x1:.1f} {y1:.1f} L{x2:.1f} {y2:.1f}" stroke="{col}" stroke-width="8" stroke-linecap="round"/>'
                  f'<circle cx="{cx + r * math.cos(a):.1f}" cy="{cy + r * math.sin(a):.1f}" r="6" fill="{col}"/>')
        s += f'<circle cx="{cx}" cy="{cy}" r="{r * .14:.1f}" fill="#fff"/>'
        return s
    trail = ('<path d="M150 360 q6 -100 -10 -170" fill="none" stroke="#ffd36b" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 14"/>'
             '<path d="M270 370 q-4 -80 6 -120" fill="none" stroke="#f9b7c6" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 14"/>')
    b = (burst(140, 160, 86, "#ffd36b", "#f48f9b", 14) + burst(282, 220, 66, "#8fc3ea", "#a9dcc8", 12) +
         burst(262, 106, 40, "#f9b7c6", "#fff", 10))
    city = ('<path d="M0 400 V330 H50 V300 H90 V340 H130 V316 H180 V350 H230 V310 H270 V336 H320 V296 H360 V330 H400 V400 Z" fill="#2b3359"/>'
            + "".join(f'<rect x="{x}" y="{y}" width="8" height="10" fill="#ffd36b" opacity=".8"/>'
                      for x, y in [(62, 312), (72, 330), (194, 324), (330, 308), (340, 326), (282, 344)]))
    return _clip("fwclip", sky + stars + trail + b + city, 200, 205, 160)


def duck():
    """鴨子: a yellow duckling swimming, with a flat orange bill."""
    water = (f'<ellipse cx="200" cy="314" rx="170" ry="40" fill="#bfe3f2" {LINE}/>'
             '<path d="M60 318 q14 -8 28 0 M300 326 q14 -8 28 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    body = (f'<path d="M110 270 C110 224 170 212 230 222 C270 228 300 214 330 182 C346 200 344 250 320 286 '
            f'C300 316 250 326 190 324 C140 322 110 302 110 270 Z" fill="#ffd84d" {LINE}/>')
    ripple = ('<path d="M100 304 q50 26 100 20 q60 -6 120 -26" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>')
    wing = (f'<path d="M190 248 C214 230 262 236 278 256 C266 282 224 290 196 276 Z" fill="#ffc93d" {LINE}/>'
            '<path d="M214 262 q20 6 40 0" fill="none" stroke="#e8a92a" stroke-width="4" stroke-linecap="round"/>')
    head = (f'<circle cx="150" cy="168" r="66" fill="#ffd84d" {LINE}/>'
            '<path d="M146 104 q-6 -22 10 -30 q0 18 8 28 q6 -16 20 -16 q-8 14 -12 24" fill="#ffd84d" stroke="#8a6a55" stroke-width="4" stroke-linejoin="round"/>'
            '<path d="M106 150 q8 -26 30 -34" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>')
    bill = (f'<path d="M100 186 C70 176 44 182 40 194 C40 208 70 214 104 206 Z" fill="#f59a3c" {LINE}/>'
            '<path d="M46 196 q28 2 54 0" fill="none" stroke="#c96f22" stroke-width="3.5" stroke-linecap="round"/>')
    eye = (f'<ellipse cx="148" cy="160" rx="8.5" ry="10" fill="{EYE}"/><circle cx="151" cy="156" r="3.2" fill="#fff"/>'
           f'<ellipse cx="166" cy="190" rx="13" ry="8" fill="{BLUSH}" opacity=".75"/>')
    return water + body + wing + ripple + head + bill + eye + sparkle(330, 100, 0.8) + sparkle(64, 100, 0.6)


def tooth():
    """牙齒: a cute white molar with a face and a sparkle."""
    d = ("M200 100 C180 70 112 66 106 130 C102 182 118 218 128 250 C138 290 138 334 160 342 C182 350 184 300 192 282 "
         "C196 270 204 270 208 282 C216 300 218 350 240 342 C262 334 262 290 272 250 C282 218 298 182 294 130 C288 66 220 70 200 100 Z")
    body = f'<path d="{d}" fill="#ffffff" {LINE}/>'
    shade = ('<path d="M268 120 q14 60 -6 120" fill="none" stroke="#dcecf6" stroke-width="12" stroke-linecap="round"/>'
             '<path d="M132 124 q6 -30 34 -34" fill="none" stroke="#e3f3fb" stroke-width="10" stroke-linecap="round"/>')
    return (shadow(200, 356, 90, 10) + body + shade + face(200, 186, 1.15) +
            sparkle(320, 90, 1.1) + sparkle(84, 110, 0.7, "#8fc3ea") + sparkle(326, 290, 0.6, "#8fc3ea"))


def onion():
    """洋蔥: a golden-brown onion bulb and a sliced half showing rings."""
    bulb = (f'<path d="M210 70 C222 110 330 150 326 240 C322 310 268 344 210 344 C152 344 98 310 94 240 C90 150 198 110 210 70 Z" '
            f'fill="#e7ae5e" {LINE}/>'
            '<path d="M210 100 C170 150 150 220 168 334 M210 100 C250 150 270 220 252 334 M210 100 V340" '
            'fill="none" stroke="#c98a3e" stroke-width="4.5" stroke-linecap="round"/>'
            '<path d="M128 220 q4 -50 40 -80" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".5"/>')
    top = (f'<path d="M204 74 q-6 -30 -18 -44 M212 72 q6 -24 24 -36" fill="none" stroke="#b07a3c" stroke-width="7" stroke-linecap="round"/>')
    roots = ('<path d="M196 344 l-8 18 M206 346 l-2 20 M216 346 l4 18 M226 344 l10 14" fill="none" stroke="#a8814f" stroke-width="4" stroke-linecap="round"/>')
    half = (f'<path d="M50 330 a62 50 0 0 1 124 0 Z" fill="#fbf4e2" {LINE}/>'
            + "".join(f'<path d="M{112 - r} 330 a{r} {r * .8:.0f} 0 0 1 {2 * r} 0" fill="none" stroke="#e2c98f" stroke-width="4"/>'
                      for r in (46, 32, 18)) +
            f'<path d="M50 330 H174" {LINE}/>')
    return shadow(200, 356, 150, 10) + top + roots + bulb + face(210, 244, 1.0) + half + sparkle(330, 90, 0.8)


# ---------- ㄨ ----------

def snail():
    """蝸牛: a snail with a big spiral shell and eye stalks."""
    foot = (f'<path d="M44 330 C40 300 70 296 96 300 L300 300 C340 300 360 316 362 336 C330 344 120 346 60 344 C48 342 44 338 44 330 Z" '
            f'fill="#cfe3c0" {LINE}/>')
    neck = (f'<path d="M70 306 C60 260 70 210 104 196 C134 186 150 214 148 250 L146 306 Z" fill="#cfe3c0" {LINE}/>')
    stalks = (f'<path d="M96 200 L82 140 M124 198 L136 140" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
              '<path d="M96 200 L82 140 M124 198 L136 140" fill="none" stroke="#cfe3c0" stroke-width="6" stroke-linecap="round"/>'
              f'<circle cx="82" cy="136" r="10" fill="#cfe3c0" {THIN}/><circle cx="136" cy="136" r="10" fill="#cfe3c0" {THIN}/>')
    cx, cy = 236, 206
    shell = f'<circle cx="{cx}" cy="{cy}" r="104" fill="#f2b880" {LINE}/>'
    pts = []
    for i in range(0, 241):
        th = i / 240 * 2.75 * 2 * math.pi
        r = 8 + 86 * (th / (2.75 * 2 * math.pi))
        pts.append((cx + r * math.cos(th + math.pi), cy + r * math.sin(th + math.pi)))
    spiral = ('<path d="M' + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + '" fill="none" stroke="#c97f45" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>')
    shine = '<path d="M168 150 q20 -40 64 -48" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".55"/>'
    return (shadow(200, 352, 170, 10) + foot + neck + stalks + shell + spiral + shine + face(108, 238, 0.8) +
            sparkle(350, 90, 0.8))


def doll():
    """娃娃: a sitting rag doll with button eyes and yarn hair."""
    legs = (f'<path d="M150 300 L120 352" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>'
            '<path d="M150 300 L120 352" fill="none" stroke="#fff" stroke-width="24" stroke-linecap="round"/>'
            '<path d="M146 314 l-16 -8 M138 330 l-16 -8" stroke="#f48f9b" stroke-width="8"/>'
            f'<path d="M250 300 L280 352" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>'
            '<path d="M250 300 L280 352" fill="none" stroke="#fff" stroke-width="24" stroke-linecap="round"/>'
            '<path d="M254 314 l16 -8 M262 330 l16 -8" stroke="#f48f9b" stroke-width="8"/>'
            f'<ellipse cx="114" cy="358" rx="22" ry="14" fill="#9b6cc6" {THIN}/><ellipse cx="286" cy="358" rx="22" ry="14" fill="#9b6cc6" {THIN}/>')
    dress = (f'<path d="M168 196 H232 L292 322 Q200 342 108 322 Z" fill="#8fc3ea" {LINE}/>'
             f'<rect x="210" y="262" width="40" height="34" rx="4" fill="#f6d36b" {THIN} transform="rotate(8 230 279)"/>'
             '<path d="M214 266 l34 6 M210 292 l34 6" stroke="#8a6a55" stroke-width="3" stroke-dasharray="5 5"/>'
             '<path d="M118 312 q82 18 164 0" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="7 7"/>'
             f'<circle cx="200" cy="230" r="6" fill="#fff" {THIN}/><circle cx="200" cy="254" r="6" fill="#fff" {THIN}/>')
    arms = (f'<path d="M172 206 C140 220 124 250 128 276" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
            '<path d="M172 206 C140 220 124 250 128 276" fill="none" stroke="#8fc3ea" stroke-width="20" stroke-linecap="round"/>'
            f'<circle cx="128" cy="282" r="14" fill="{SKIN}" {THIN}/>'
            f'<path d="M228 206 C260 220 276 250 272 276" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
            '<path d="M228 206 C260 220 276 250 272 276" fill="none" stroke="#8fc3ea" stroke-width="20" stroke-linecap="round"/>'
            f'<circle cx="272" cy="282" r="14" fill="{SKIN}" {THIN}/>')
    hair_back = "".join(f'<circle cx="{x}" cy="{y}" r="22" fill="#e9774f" {THIN}/>'
                        for x, y in [(124, 120), (118, 152), (126, 184), (276, 120), (282, 152), (274, 184)])
    head = f'<circle cx="200" cy="130" r="74" fill="{SKIN}" {LINE}/>'
    bangs = "".join(f'<circle cx="{x}" cy="{y}" r="20" fill="#e9774f" {THIN}/>'
                    for x, y in [(150, 76), (178, 62), (210, 58), (240, 66), (262, 86), (136, 98)])
    bow = (f'<path d="M262 64 l30 -22 l4 34 Z M262 64 l-6 -36 l-26 18 Z" fill="#f48f9b" {THIN}/>'
           f'<circle cx="262" cy="62" r="8" fill="#e46b6b" {THIN}/>')
    eyes = "".join(f'<circle cx="{x}" cy="132" r="13" fill="#5a4436"/>'
                   f'<circle cx="{x - 4}" cy="129" r="2.6" fill="#fff"/><circle cx="{x + 4}" cy="135" r="2.6" fill="#fff"/>'
                   for x in (174, 226))
    cheeks = f'<circle cx="160" cy="160" r="11" fill="{BLUSH}" opacity=".8"/><circle cx="240" cy="160" r="11" fill="{BLUSH}" opacity=".8"/>'
    mouth = ('<path d="M182 166 q18 16 36 0" fill="none" stroke="#e46b6b" stroke-width="4" stroke-linecap="round"/>'
             '<path d="M186 166 l-4 6 M200 174 v7 M214 166 l4 6" stroke="#e46b6b" stroke-width="3" stroke-linecap="round"/>')
    seam = '<path d="M134 150 q-4 -20 6 -40" fill="none" stroke="#c9a68a" stroke-width="3" stroke-dasharray="5 5"/>'
    return (shadow(200, 362, 140, 10) + legs + dress + arms + hair_back + head + seam + bangs + bow + eyes + cheeks + mouth +
            sparkle(340, 200, 0.7))


def crown():
    """王冠: a golden crown with jewels."""
    d = ("M70 300 L56 128 L130 196 L162 96 L200 180 L238 96 L270 196 L344 128 L330 300 Z")
    body = f'<path d="{d}" fill="#f6c453" {LINE}/>'
    balls = "".join(f'<circle cx="{x}" cy="{y}" r="16" fill="#ffe08a" {LINE}/>' for x, y in [(56, 122), (162, 88), (238, 88), (344, 122)])
    top = f'<circle cx="200" cy="168" r="0" fill="none"/>'
    band = (f'<rect x="62" y="258" width="276" height="60" rx="14" fill="#f2b33d" {LINE}/>'
            '<path d="M80 270 H320" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>')
    gems = (f'<circle cx="200" cy="288" r="18" fill="#e8504a" {LINE}/>'
            f'<path d="M120 272 l16 16 l-16 16 l-16 -16 Z" fill="#8fc3ea" {THIN}/>'
            f'<path d="M280 272 l16 16 l-16 16 l-16 -16 Z" fill="#a9dcc8" {THIN}/>'
            '<circle cx="194" cy="282" r="5" fill="#fff" opacity=".8"/>'
            f'<ellipse cx="200" cy="218" rx="16" ry="20" fill="#c9a6e6" {THIN}/>'
            f'<circle cx="114" cy="226" r="10" fill="#f48f9b" {THIN}/><circle cx="286" cy="226" r="10" fill="#f48f9b" {THIN}/>')
    shine = '<path d="M86 160 L96 250" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/>'
    return shadow(200, 342, 150, 12) + body + top + shine + band + gems + balls + sparkle(350, 60, 0.9) + sparkle(44, 60, 0.7) + sparkle(364, 300, 0.6)


def scarf():
    """圍巾: a striped knitted scarf in a loop with fringed ends."""
    loop = ('<ellipse cx="200" cy="130" rx="116" ry="52" fill="none" stroke="#8a6a55" stroke-width="66"/>'
            '<ellipse cx="200" cy="130" rx="116" ry="52" fill="none" stroke="#e46b6b" stroke-width="56"/>'
            '<ellipse cx="200" cy="130" rx="116" ry="52" fill="none" stroke="#fff4e6" stroke-width="56" stroke-dasharray="22 30"/>')
    knit = ('<ellipse cx="200" cy="130" rx="116" ry="52" fill="none" stroke="#c94f52" stroke-width="3" stroke-dasharray="6 8" opacity=".6"/>')

    def tail(tl, tr, bl, br, n=7):
        out = ""
        for i in range(n):
            t0, t1 = i / n, (i + 1) / n

            def lerp(a, b, t):
                return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
            a, b = lerp(tl, bl, t0), lerp(tr, br, t0)
            c, d = lerp(tr, br, t1), lerp(tl, bl, t1)
            col = "#e46b6b" if i % 2 == 0 else "#fff4e6"
            out += f'<path d="M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f} L{c[0]:.1f} {c[1]:.1f} L{d[0]:.1f} {d[1]:.1f} Z" fill="{col}"/>'
        out += f'<path d="M{tl[0]} {tl[1]} L{tr[0]} {tr[1]} L{br[0]} {br[1]} L{bl[0]} {bl[1]} Z" fill="none" {LINE}/>'
        fr = ""
        for k in range(6):
            t = (k + .5) / 6
            x = bl[0] + (br[0] - bl[0]) * t
            y = bl[1] + (br[1] - bl[1]) * t
            fr += f'<path d="M{x:.1f} {y:.1f} l{(bl[0] - tl[0]) * .1:.1f} 26" stroke="#e46b6b" stroke-width="7" stroke-linecap="round"/>'
        return fr + out
    t1 = tail((150, 160), (206, 166), (112, 318), (170, 330))
    t2 = tail((196, 168), (250, 158), (240, 296), (296, 282))
    knot = f'<path d="M158 150 q46 -18 96 0 q-8 30 -48 34 q-40 -4 -48 -34 Z" fill="#e46b6b" {LINE}/>' \
           '<path d="M176 162 h56" stroke="#fff4e6" stroke-width="8" stroke-linecap="round"/>'
    return shadow(200, 352, 130, 10) + loop + knit + t2 + t1 + knot + sparkle(340, 260, 0.8) + sparkle(64, 240, 0.6)


def crow():
    """烏鴉: a black crow standing on a branch."""
    branch = (f'<path d="M30 318 C120 300 260 306 372 290" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
              '<path d="M30 318 C120 300 260 306 372 290" fill="none" stroke="#b88a5e" stroke-width="16" stroke-linecap="round"/>'
              f'<path d="M320 294 q20 -30 50 -30 q-10 30 -50 30 Z" fill="#8fd07d" {THIN}/>'
              f'<path d="M70 312 q-10 30 -40 38 q4 -30 40 -38 Z" fill="#7cc36c" {THIN}/>')
    tail = f'<path d="M262 236 L346 266 L340 288 L252 270 Z" fill="#3b3d4a" {LINE}/>'
    body = (f'<path d="M140 150 C190 130 268 170 280 230 C286 268 250 300 200 300 C150 300 120 270 118 230 C116 196 120 166 140 150 Z" '
            f'fill="#454857" {LINE}/>')
    wing = (f'<path d="M180 190 C220 180 276 210 286 254 C250 270 200 262 176 236 Z" fill="#33353f" {LINE}/>'
            '<path d="M200 226 q30 14 64 18 M196 244 q30 12 58 12" fill="none" stroke="#5c6070" stroke-width="4" stroke-linecap="round"/>')
    head = f'<circle cx="140" cy="142" r="52" fill="#454857" {LINE}/>'
    beak = (f'<path d="M96 132 L36 150 L96 160 Z" fill="#6e6f78" {LINE}/>'
            '<path d="M40 150 L96 146" stroke="#4a4b55" stroke-width="3"/>')
    eye = ('<circle cx="134" cy="132" r="14" fill="#fff"/>'
           f'<circle cx="131" cy="133" r="8" fill="{EYE}"/><circle cx="134" cy="129" r="3" fill="#fff"/>'
           '<path d="M118 112 q22 -14 40 2" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".25"/>')
    feet = (f'<path d="M180 296 v14 l-12 8 M180 310 l8 8 M214 296 v12 l-12 8 M214 308 l8 8" fill="none" stroke="#6e6f78" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')
    return (shadow(200, 356, 160, 8) + branch + tail + body + wing + feet + head + beak + eye +
            f'<ellipse cx="158" cy="160" rx="10" ry="6" fill="{BLUSH}" opacity=".6"/>' + sparkle(330, 90, 0.8))


ART = {
    "palm-tree": palm_tree,
    "alphabet": alphabet,
    "bathtub": bathtub,
    "dictionary": dictionary,
    "jujube": jujube,
    "hedgehog": hedgehog,
    "grass": grass,
    "fly": fly,
    "markers": markers,
    "lock": lock,
    "broom": broom,
    "tricycle": tricycle,
    "toothbrush": toothbrush,
    "fireworks": fireworks,
    "duck": duck,
    "tooth": tooth,
    "onion": onion,
    "snail": snail,
    "doll": doll,
    "crown": crown,
    "scarf": scarf,
    "crow": crow,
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
