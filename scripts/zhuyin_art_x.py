#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part x.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_x.py                  # every picture in this part
    python3 scripts/zhuyin_art_x.py seal             # one picture
    python3 scripts/zhuyin_art_x.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _outlined(d, color, width):
    """A thick brown-edged stroke: ink underneath, colour on top."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{width + 10}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>')


def _note(x, y, s=1.0, color="#8fc3ea"):
    """A small music note (♪) drawn as shapes."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<ellipse cx="0" cy="0" rx="11" ry="8" transform="rotate(-20)" fill="{color}" {THIN}/>'
            f'<path d="M9 -3 V-44 q14 6 18 20" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/></g>')


def _snowflake(x, y, s=1.0, color="#8fc3ea"):
    arms = []
    for a in range(0, 180, 60):
        arms.append(f'<g transform="rotate({a})"><path d="M0 -22 V22 M-7 -15 L0 -9 L7 -15 M-7 15 L0 9 L7 15"/></g>')
    return (f'<g transform="translate({x},{y}) scale({s})" fill="none" stroke="{color}" stroke-width="5" '
            f'stroke-linecap="round" stroke-linejoin="round">{"".join(arms)}</g>')


# ---------- ㄣ ----------

def seal():
    """印章: a wooden name stamp with red ink on its foot, and a red square seal mark on paper."""
    paper = (f'<g transform="rotate(-6 140 290)"><rect x="40" y="212" width="210" height="150" rx="8" fill="#ffffff" {LINE}/>'
             '<rect x="92" y="236" width="104" height="104" rx="8" fill="#e8504a"/>'
             '<rect x="102" y="246" width="84" height="84" rx="4" fill="none" stroke="#fff" stroke-width="6"/>'
             # a made-up character in white strokes, like a real seal mark
             '<path d="M118 264 H170 M144 256 V292 M122 292 H166 M126 308 H162 V322 H126 Z" fill="none" stroke="#fff" '
             'stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>')
    stamp = (f'<g transform="translate(268,150) rotate(16)">'
             + shadow(0, 118, 56, 9) +
             f'<path d="M-46 -40 Q-46 -66 -20 -70 H20 Q46 -66 46 -40 V96 H-46 Z" fill="#e8b77c" {LINE}/>'
             f'<rect x="-50" y="88" width="100" height="26" rx="6" fill="#e8504a" {LINE}/>'
             f'<circle cx="0" cy="-92" r="28" fill="#d39a5e" {LINE}/>'
             f'<path d="M-22 -72 h44" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
             '<path d="M-28 -30 V70" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/>'
             '<path d="M10 -40 q8 20 0 40 q-8 20 0 40" fill="none" stroke="#c78d55" stroke-width="4" stroke-linecap="round"/>'
             '<circle cx="-9" cy="-100" r="6" fill="#fff" opacity=".6"/>'
             '</g>')
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e8504a" opacity=".8"/>' for x, y, r in [(232, 300, 5), (244, 318, 3.5)])
    return paper + dots + stamp + sparkle(70, 120, 0.9) + sparkle(352, 330, 0.7, "#f48f9b")


def music_note():
    """音符: a big pair of beamed eighth notes (♫) with little notes around."""
    col = "#b9a3e8"
    stems = (f'<rect x="166" y="96" width="20" height="210" rx="6" fill="{col}" {LINE}/>'
             f'<rect x="306" y="66" width="20" height="210" rx="6" fill="{col}" {LINE}/>')
    beam = f'<path d="M160 92 L332 58 L332 116 L160 150 Z" fill="{col}" {LINE}/>'
    heads = (f'<ellipse cx="134" cy="304" rx="52" ry="38" transform="rotate(-22 134 304)" fill="{col}" {LINE}/>'
             f'<ellipse cx="274" cy="274" rx="52" ry="38" transform="rotate(-22 274 274)" fill="{col}" {LINE}/>'
             '<ellipse cx="114" cy="292" rx="16" ry="9" transform="rotate(-22 114 292)" fill="#fff" opacity=".7"/>'
             '<ellipse cx="254" cy="262" rx="16" ry="9" transform="rotate(-22 254 262)" fill="#fff" opacity=".7"/>'
             '<path d="M190 104 L320 78" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>')
    return (shadow(200, 360, 140, 10) + stems + beam + heads + _note(60, 150, 0.9, "#f7b3c6")
            + _note(350, 200, 0.8, "#a9dcc8") + sparkle(90, 70, 0.9) + sparkle(352, 330, 0.7, "#8fc3ea"))


def mosquito_coil():
    """蚊香: a green spiral coil on a little metal stand, its outer tip glowing with a curl of smoke."""
    cx, cy = 200, 214
    pts = []
    t = 0.0
    while t <= 6 * math.pi + 0.01:
        r = 22 + 40 * t / (2 * math.pi)
        pts.append((cx + r * math.cos(t), cy + r * math.sin(t) * 0.86))
        t += 0.12
    d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts)
    ex, ey = pts[-1]
    stand = (f'<path d="M{cx - 70} {cy + 128} L{cx} {cy + 6} L{cx + 70} {cy + 128}" fill="none" stroke="#a7adb9" stroke-width="7" stroke-linecap="round"/>'
             f'<rect x="{cx - 10}" y="{cy - 22}" width="20" height="30" rx="4" fill="#c7ccd6" {THIN}/>')
    coil = _outlined(d, "#7fb86a", 22) + f'<path d="{d}" fill="none" stroke="#9fd08a" stroke-width="6" stroke-linecap="round" opacity=".7" transform="translate(-3 -4)"/>'
    tip = (f'<circle cx="{ex:.1f}" cy="{ey:.1f}" r="16" fill="#ff9a5c" opacity=".45"/>'
           f'<circle cx="{ex:.1f}" cy="{ey:.1f}" r="10" fill="#ff6b4a" stroke="{INK}" stroke-width="3"/>'
           f'<circle cx="{ex:.1f}" cy="{ey:.1f}" r="4" fill="#ffe08a"/>')
    smoke = (f'<path d="M{ex:.1f} {ey - 14:.1f} q-24 -30 0 -60 q24 -30 0 -62 q-18 -22 4 -46" fill="none" stroke="#c9ccd4" '
             'stroke-width="9" stroke-linecap="round" opacity=".85"/>')
    return shadow(200, 350, 165, 12) + stand + coil + tip + smoke


def notebook():
    """本子: a closed spiral notebook with a name label, and a pencil beside it."""
    back = f'<rect x="104" y="64" width="226" height="286" rx="14" fill="#ffffff" {LINE}/>'
    pages = '<path d="M322 80 V338 M314 76 V344" stroke="#d9cbbd" stroke-width="3"/>'
    cover = f'<rect x="88" y="54" width="226" height="286" rx="14" fill="#8fc3ea" {LINE}/>'
    label = (f'<rect x="138" y="96" width="146" height="70" rx="10" fill="#fffaf0" {THIN}/>'
             '<path d="M156 120 H266 M156 144 H236" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>')
    star = f'<path d="M226 254 l10 20 l22 3 l-16 15 l4 22 l-20 -11 l-20 11 l4 -22 l-16 -15 l22 -3 z" fill="#ffd36b" {THIN}/>'
    shine = '<path d="M108 80 V200" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/>'
    rings = []
    for y in range(80, 330, 28):
        rings.append(f'<circle cx="112" cy="{y + 6}" r="5" fill="{EYE}"/>'
                     f'<path d="M113 {y + 6} H80 q-10 0 -10 -8 q0 -8 10 -8 H108" fill="none" stroke="#9aa0ad" stroke-width="6" stroke-linecap="round"/>')
    pencil = (f'<g transform="translate(320,320) rotate(-62)">'
              f'<rect x="-70" y="-11" width="110" height="22" rx="3" fill="#f6c453" {THIN}/>'
              f'<path d="M40 -11 L66 0 L40 11 Z" fill="#f3d9b5" {THIN}/>'
              '<path d="M58 -3 L66 0 L58 3 Z" fill="#5a4436"/>'
              f'<rect x="-86" y="-11" width="18" height="22" rx="4" fill="#f48f9b" {THIN}/></g>')
    return shadow(205, 356, 130, 10) + back + pages + cover + shine + label + star + "".join(rings) + pencil


def basin():
    """盆子: a wide pink plastic washbasin with a flower print, water inside and a towel over the rim."""
    body = f'<path d="M36 186 Q52 296 98 326 Q200 350 302 326 Q348 296 364 186 Z" fill="#f7a8b8" {LINE}/>'
    base = f'<ellipse cx="200" cy="332" rx="104" ry="14" fill="#f08aa0" {LINE}/>'
    stripe = '<path d="M52 232 Q200 262 348 232" fill="none" stroke="#fbd0d9" stroke-width="8" stroke-linecap="round"/>'
    flower = []
    for fx, fy, s in [(200, 292, 1.0), (118, 280, 0.7), (282, 280, 0.7)]:
        petals = "".join(f'<circle cx="{fx + 14 * s * math.cos(math.radians(a)):.1f}" cy="{fy + 14 * s * math.sin(math.radians(a)):.1f}" r="{10 * s:.1f}" fill="#fff4f6"/>'
                         for a in range(0, 360, 72))
        flower.append(petals + f'<circle cx="{fx}" cy="{fy}" r="{7 * s:.1f}" fill="#ffd36b"/>')
    rim = f'<ellipse cx="200" cy="186" rx="168" ry="50" fill="#f9c0cc" {LINE}/>'
    water = (f'<ellipse cx="200" cy="192" rx="146" ry="36" fill="#bfe3fb" {THIN}/>'
             '<path d="M130 188 q20 -8 40 0 M220 200 q20 -8 40 0 M170 206 q14 -6 28 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    towel = (f'<path d="M296 150 Q330 136 352 150 L360 240 Q336 252 312 240 Z" fill="#ffe08a" {LINE}/>'
             '<path d="M306 196 Q332 186 356 196 M308 214 Q334 204 358 214" stroke="#f6a85b" stroke-width="5" fill="none"/>')
    return shadow(200, 344, 150, 10) + body + stripe + "".join(flower) + base + rim + water + towel + sparkle(70, 100, 0.8)


def mailbox():
    """信箱: a blue rounded mailbox on a wooden post with its red flag up and a letter in the door."""
    post = f'<rect x="200" y="236" width="40" height="124" rx="4" fill="#c99a72" {LINE}/>'
    grass = '<path d="M160 362 q10 -24 16 0 q8 -30 16 0 M240 362 q8 -26 14 0 q10 -22 16 0" fill="#8fd07d" stroke="#6fae5e" stroke-width="3"/>'
    body = f'<path d="M120 116 H290 Q344 116 344 170 V244 H120 Z" fill="#8fc3ea" {LINE}/>'
    ridge = '<path d="M150 136 H300" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>'
    front = (f'<path d="M64 248 V172 a56 56 0 0 1 112 0 V248 Z" fill="#6fa9d8" {LINE}/>'
             f'<path d="M80 236 V176 a40 40 0 0 1 80 0 V236 Z" fill="#5a8fc0" {THIN}/>')
    letter = (f'<g transform="translate(120,190) rotate(-14)"><rect x="-42" y="-28" width="84" height="56" rx="5" fill="#ffffff" {THIN}/>'
              f'<path d="M-40 -24 L0 6 L40 -24" fill="none" {THIN}/>'
              '<path d="M-6 2 c-6 -10 -18 -2 -10 8 l10 10 l10 -10 c8 -10 -4 -18 -10 -8z" fill="#f48f9b"/></g>')
    handle = f'<rect x="160" y="200" width="20" height="12" rx="5" fill="#ffd36b" {THIN}/>'
    flag = (f'<rect x="300" y="96" width="12" height="110" rx="5" fill="#e8504a" {THIN}/>'
            f'<path d="M306 98 H352 V136 H306 Z" fill="#e8504a" {LINE}/>'
            '<circle cx="306" cy="196" r="7" fill="#ffd36b" stroke="#8a6a55" stroke-width="3"/>')
    return (shadow(220, 362, 110, 10) + post + grass + flag + body + ridge + front + letter + handle
            + sparkle(70, 80, 0.9) + sparkle(360, 290, 0.7, "#f48f9b"))


def doorbell():
    """門鈴: a finger pressing the round doorbell button next to a front door, with ding-dong notes."""
    door = (f'<rect x="28" y="40" width="130" height="330" rx="8" fill="#c99a72" {LINE}/>'
            f'<rect x="48" y="62" width="90" height="120" rx="8" fill="#b5835a" {THIN}/>'
            f'<rect x="48" y="206" width="90" height="140" rx="8" fill="#b5835a" {THIN}/>'
            f'<circle cx="140" cy="214" r="10" fill="#ffd36b" {THIN}/>')
    plate = (f'<rect x="196" y="110" width="90" height="140" rx="22" fill="#fffaf0" {LINE}/>'
             f'<circle cx="241" cy="164" r="32" fill="#ffd36b" {LINE}/>'
             '<circle cx="241" cy="164" r="20" fill="#ffe8a3"/>'
             '<path d="M220 218 H262 M224 232 H258" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>')
    hand = (f'<g transform="translate(318,262) rotate(-40)">'
            f'<rect x="-15" y="-112" width="30" height="96" rx="15" fill="{SKIN}" {LINE}/>'
            '<path d="M-6 -104 h12" stroke="#f7c4b0" stroke-width="5" stroke-linecap="round"/>'
            f'<rect x="-42" y="-50" width="84" height="80" rx="28" fill="{SKIN}" {LINE}/>'
            f'<path d="M16 -46 q22 0 22 16 q0 14 -22 14 M18 -18 q20 0 20 14 q0 14 -20 14" fill="{SKIN}" {THIN}/>'
            f'<rect x="-32" y="24" width="64" height="60" rx="10" fill="#8fc3ea" {LINE}/></g>')
    waves = (f'<path d="M296 118 q18 14 0 30 M314 102 q30 28 0 60" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
             f'<path d="M190 118 q-14 14 0 30" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    return (door + plate + waves + _note(332, 74, 0.9, "#f7b3c6") + _note(200, 72, 0.8, "#a9dcc8") + hand
            + sparkle(372, 180, 0.6))


def question_mark():
    """問號: a big chunky question mark with its dot."""
    d = "M128 138 Q128 66 200 66 Q272 66 272 130 Q272 172 232 192 Q202 208 202 250"
    q = _outlined(d, "#ffb86b", 48)
    shine = '<path d="M150 118 Q160 92 190 88" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".6"/>'
    dot = (f'<circle cx="202" cy="322" r="31" fill="#ffb86b" {LINE}/>'
           '<circle cx="192" cy="312" r="8" fill="#fff" opacity=".6"/>')
    return (shadow(202, 364, 60, 9) + q + shine + dot + sparkle(80, 250, 1.0, "#8fc3ea") + sparkle(320, 280, 0.9, "#f48f9b")
            + sparkle(330, 70, 0.7))


def syringe():
    """針筒: a toy-doctor syringe with a plunger, markings, liquid and a drop at the needle."""
    g = ('<g transform="translate(206,196) rotate(-40)">'
         f'<rect x="-206" y="-40" width="14" height="80" rx="6" fill="#8fc3ea" {LINE}/>'
         f'<rect x="-196" y="-9" width="96" height="18" fill="#b8c0cc" {THIN}/>'
         f'<rect x="-122" y="-58" width="16" height="116" rx="6" fill="#d7dbe3" {LINE}/>'
         f'<rect x="-108" y="-34" width="178" height="68" rx="10" fill="#eef7fd" {LINE}/>'
         '<rect x="-42" y="-28" width="108" height="56" rx="6" fill="#a9dcc8"/>'
         f'<rect x="-54" y="-30" width="14" height="60" rx="3" fill="#6b7380"/>'
         '<path d="M-20 -34 v16 M4 -34 v10 M28 -34 v16 M52 -34 v10" stroke="#8a6a55" stroke-width="4" stroke-linecap="round"/>'
         '<path d="M-96 -20 H-60" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>'
         f'<path d="M70 -14 H90 L96 -6 V6 L90 14 H70 Z" fill="#d7dbe3" {THIN}/>'
         f'<rect x="94" y="-3.5" width="92" height="7" rx="3" fill="#e3e7ee" stroke="{INK}" stroke-width="3"/>'
         '</g>')
    drop = f'<path d="M352 66 q-12 18 0 26 q12 -8 0 -26 z" fill="#a9dcc8" {THIN}/>'
    return shadow(200, 352, 120, 10) + g + drop + sparkle(80, 110, 0.9) + sparkle(330, 300, 0.7, "#f48f9b")



# ---------- ㄤ ----------

def sunflower():
    """向日葵: a tall sunflower with a seedy brown middle, a green stem and two big leaves."""
    stem = f'<path d="M200 220 Q206 300 198 372" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>' \
           '<path d="M200 220 Q206 300 198 372" fill="none" stroke="#7cc36c" stroke-width="12" stroke-linecap="round"/>'
    leaves = (f'<path d="M202 300 Q140 250 82 284 Q138 336 202 300 Z" fill="#8fd07d" {LINE}/>'
              '<path d="M196 300 Q140 286 100 286" stroke="#6fae5e" stroke-width="4" fill="none" stroke-linecap="round"/>'
              f'<path d="M202 272 Q262 220 318 248 Q266 300 202 272 Z" fill="#8fd07d" {LINE}/>'
              '<path d="M208 270 Q262 252 300 250" stroke="#6fae5e" stroke-width="4" fill="none" stroke-linecap="round"/>')
    cx, cy = 200, 150
    petals = []
    for i in range(18):
        a = i * 20
        petals.append(f'<ellipse cx="{cx}" cy="{cy - 84}" rx="20" ry="42" transform="rotate({a} {cx} {cy})" fill="#ffd34d" {THIN}/>')
    for i in range(18):
        a = i * 20 + 10
        petals.append(f'<ellipse cx="{cx}" cy="{cy - 76}" rx="16" ry="34" transform="rotate({a} {cx} {cy})" fill="#ffbf3d" {THIN}/>')
    middle = [f'<circle cx="{cx}" cy="{cy}" r="60" fill="#9a6a45" {LINE}/>',
              f'<circle cx="{cx}" cy="{cy}" r="44" fill="#7d5236"/>']
    for r, n in [(16, 6), (30, 12), (48, 18)]:
        for k in range(n):
            a = math.radians(k * 360 / n + r)
            middle.append(f'<circle cx="{cx + r * math.cos(a):.1f}" cy="{cy + r * math.sin(a):.1f}" r="3.6" fill="#c9965f"/>')
    return shadow(200, 372, 70, 9) + stem + leaves + "".join(petals[18:]) + "".join(petals[:18]) + "".join(middle)


def eraser():
    """橡皮擦: a big white eraser with a blue paper sleeve rubbing out a pencil line, crumbs falling."""
    line = '<path d="M50 300 q40 -40 80 -6 t70 0" fill="none" stroke="#7a7a7a" stroke-width="7" stroke-linecap="round"/>'
    faint = '<path d="M200 294 q34 28 70 0 t70 -10" fill="none" stroke="#7a7a7a" stroke-width="7" stroke-linecap="round" stroke-dasharray="3 14" opacity=".35"/>'
    er = ('<g transform="translate(226,180) rotate(-22)">'
          + f'<path d="M-130 -54 H110 Q130 -54 130 -34 V34 Q130 54 110 54 H-120 Q-136 54 -134 30 Q-142 0 -134 -30 Q-136 -54 -130 -54 Z" fill="#fffaf5" {LINE}/>'
          + f'<rect x="-50" y="-58" width="150" height="116" rx="6" fill="#8fc3ea" {LINE}/>'
          + '<path d="M-30 -30 H80 M-30 -8 H50" stroke="#fff" stroke-width="9" stroke-linecap="round"/>'
          + '<path d="M-30 22 H70" stroke="#5a8fc0" stroke-width="6" stroke-linecap="round"/>'
          + '<path d="M-118 -36 V20" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>'
          + '<path d="M-130 30 Q-110 44 -70 50" fill="none" stroke="#c9c2bb" stroke-width="5" stroke-linecap="round"/>'
          + '</g>')
    crumbs = "".join(f'<path d="M{x} {y} q7 -9 14 0 q-7 7 -14 0z" fill="#f4ece4" {THIN}/>'
                     for x, y in [(120, 266), (150, 290), (100, 296), (176, 318), (134, 330)])
    return shadow(200, 352, 150, 10) + line + faint + crumbs + er + sparkle(70, 90, 0.9)


def _star_path(cx, cy, ro, ri, n=5, rot=-90):
    pts = []
    for k in range(n * 2):
        r = ro if k % 2 == 0 else ri
        a = math.radians(rot + k * 180 / n)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    d = f"M{(pts[0][0] + pts[-1][0]) / 2:.1f} {(pts[0][1] + pts[-1][1]) / 2:.1f}"
    for i in range(len(pts)):
        p = pts[i]
        q = pts[(i + 1) % len(pts)]
        d += f" Q{p[0]:.1f} {p[1]:.1f} {(p[0] + q[0]) / 2:.1f} {(p[1] + q[1]) / 2:.1f}"
    return d + " Z", pts


def starfruit():
    """楊桃: a star-shaped starfruit slice in front of a whole ridged yellow starfruit with a leaf."""
    whole = ('<g transform="translate(226,140) rotate(-18)">'
             f'<path d="M-132 4 Q-126 -50 -40 -58 Q40 -66 110 -36 Q140 -18 130 8 Q118 46 40 56 Q-40 66 -110 36 Q-134 24 -132 4 Z" fill="#f6d55c" {LINE}/>'
             '<path d="M-124 -10 Q0 -48 126 -20 M-126 6 Q0 0 130 0 M-118 24 Q0 36 122 18" fill="none" stroke="#d9b23a" stroke-width="5" stroke-linecap="round"/>'
             '<path d="M-80 -40 Q-30 -52 20 -48" fill="none" stroke="#fff6c4" stroke-width="7" stroke-linecap="round"/>'
             f'<path d="M128 -4 q14 -4 18 -18" fill="none" {THIN}/>'
             f'<path d="M140 -18 q22 -24 46 -8 q-20 24 -46 8 z" fill="#8fd07d" {THIN}/>'
             '</g>')
    cx, cy = 156, 258
    back, _ = _star_path(cx + 8, cy + 10, 108, 60)
    face_d, pts = _star_path(cx, cy, 108, 60)
    inner_d, ipts = _star_path(cx, cy, 58, 30)
    slice_ = (f'<path d="{back}" fill="#e7c33e" {LINE}/>'
              f'<path d="{face_d}" fill="#fff1a6" {LINE}/>'
              f'<path d="{inner_d}" fill="#fff9d6" stroke="#e7cf6a" stroke-width="3"/>')
    veins = "".join(f'<path d="M{cx} {cy} L{ipts[k][0]:.1f} {ipts[k][1]:.1f}" stroke="#e7cf6a" stroke-width="3"/>' for k in range(0, 10, 2))
    seeds = ""
    for k in range(1, 10, 2):
        x, y = ipts[k]
        mx, my = (cx + x) / 2, (cy + y) / 2
        ang = math.degrees(math.atan2(y - cy, x - cx)) + 90
        seeds += f'<ellipse cx="{mx:.1f}" cy="{my:.1f}" rx="4.5" ry="8" transform="rotate({ang:.0f} {mx:.1f} {my:.1f})" fill="#8a6a45"/>'
    return shadow(210, 366, 150, 10) + whole + slice_ + veins + seeds + sparkle(66, 80, 0.8)


def ginger():
    """薑: a knobbly tan ginger root with pinkish tips, and a pale yellow slice."""
    lobes = [(150, 230, 72, 46, -10), (226, 214, 60, 42, 12), (98, 190, 34, 50, -30), (186, 168, 32, 46, 10),
             (270, 168, 30, 44, 24), (306, 236, 46, 32, -20), (120, 272, 40, 30, 10)]
    ink = "".join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" transform="rotate({a} {x} {y})" fill="{INK}" stroke="{INK}" stroke-width="10"/>'
                  for x, y, rx, ry, a in lobes)
    fill = "".join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" transform="rotate({a} {x} {y})" fill="#e9c48a"/>'
                   for x, y, rx, ry, a in lobes)
    tips = "".join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" transform="rotate({a} {x} {y})" fill="#f5a9a0" opacity=".75"/>'
                   for x, y, rx, ry, a in [(90, 156, 16, 12, -30), (190, 134, 16, 12, 10), (278, 134, 14, 11, 24)])
    rings = ('<path d="M100 214 q14 -8 24 4 M120 246 q16 -10 30 4 M180 232 q14 -10 28 2 M168 186 q12 -8 24 2 '
             'M240 196 q14 -8 26 4 M262 182 q12 -8 22 2 M290 236 q10 -8 22 2 M220 244 q12 -8 24 2 M100 284 q12 -8 24 2" '
             'fill="none" stroke="#c4955a" stroke-width="4" stroke-linecap="round"/>')
    shine = '<path d="M130 208 q30 -12 60 -6" fill="none" stroke="#fff3d6" stroke-width="7" stroke-linecap="round"/>'
    sl = (f'<ellipse cx="282" cy="318" rx="58" ry="36" fill="#d9a85f" {LINE}/>'
          f'<ellipse cx="282" cy="312" rx="54" ry="32" fill="#fbe9a0" {THIN}/>'
          '<ellipse cx="282" cy="312" rx="36" ry="20" fill="none" stroke="#efd07a" stroke-width="3"/>')
    fib = "".join(f'<circle cx="{282 + dx}" cy="{312 + dy}" r="2.4" fill="#e6c26a"/>'
                  for dx, dy in [(-10, -4), (8, 6), (20, -8), (-24, 8), (0, -14), (30, 4), (-36, -6), (12, 16)])
    return shadow(200, 352, 160, 10) + ink + fill + tips + rings + shine + sl + fib


def soy_sauce():
    """醬油: a dark soy sauce bottle with a red cap and soybean label, and a little dish of sauce."""
    bottle = (f'<path d="M150 70 H190 V118 Q190 150 232 176 V352 Q232 362 222 362 H118 Q108 362 108 352 V176 Q150 150 150 118 Z" fill="#5b3a29" {LINE}/>'
              f'<rect x="140" y="44" width="60" height="42" rx="8" fill="#e8504a" {LINE}/>'
              f'<path d="M184 44 V30 Q184 24 192 24 H200" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
              '<path d="M184 44 V30 Q184 24 192 24 H200" fill="none" stroke="#e8504a" stroke-width="3" stroke-linecap="round"/>'
              '<path d="M124 196 V340" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".3"/>')
    label = (f'<rect x="116" y="214" width="108" height="100" rx="10" fill="#fff3d0" {THIN}/>'
             f'<path d="M128 282 Q170 226 212 246 Q196 292 128 282 Z" fill="#8cc66b" {THIN}/>'
             f'<ellipse cx="156" cy="270" rx="10" ry="8" fill="#f3d9a0" {THIN}/>'
             f'<ellipse cx="176" cy="262" rx="10" ry="8" fill="#f3d9a0" {THIN}/>'
             f'<ellipse cx="196" cy="254" rx="10" ry="8" fill="#f3d9a0" {THIN}/>')
    dish = (f'<ellipse cx="310" cy="336" rx="64" ry="24" fill="#ffffff" {LINE}/>'
            '<ellipse cx="310" cy="332" rx="44" ry="14" fill="#5b3a29"/>'
            '<ellipse cx="296" cy="328" rx="12" ry="4" fill="#fff" opacity=".35"/>'
            f'<path d="M306 260 q-12 18 0 26 q12 -8 0 -26 z" fill="#5b3a29" {THIN}/>')
    return shadow(200, 364, 160, 10) + bottle + label + dish + sparkle(80, 100, 0.9) + sparkle(330, 150, 0.7, "#f48f9b")


def tennis_ball():
    """網球: a fuzzy yellow-green tennis ball with its white curvy seam, in front of a racket."""
    racket = ('<g transform="translate(110,140) rotate(-35)">'
              f'<rect x="-10" y="70" width="20" height="150" rx="8" fill="#5f6475" {LINE}/>'
              f'<path d="M-10 70 L-4 40 H4 L10 70 Z" fill="#e8504a" {THIN}/>'
              f'<ellipse cx="0" cy="-30" rx="62" ry="80" fill="#fffaf0" stroke="{INK}" stroke-width="14"/>'
              '<ellipse cx="0" cy="-30" rx="62" ry="80" fill="none" stroke="#e8504a" stroke-width="7"/>'
              '<path d="M-40 -90 V30 M-20 -104 V46 M0 -108 V50 M20 -104 V46 M40 -90 V30 '
              'M-56 -70 H56 M-60 -46 H60 M-62 -22 H62 M-60 2 H60 M-54 26 H54" stroke="#c9b8a6" stroke-width="3"/>'
              '</g>')
    cx, cy, r = 236, 240, 112
    defs = f'<defs><clipPath id="tball"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath></defs>'
    ball = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#d9ec5a" {LINE}/>'
    seam = ('<g clip-path="url(#tball)">'
            + _outlined(f"M{cx - 92} {cy - 96} Q{cx - 10} {cy} {cx - 92} {cy + 96}", "#ffffff", 12)
            + _outlined(f"M{cx + 92} {cy - 96} Q{cx + 10} {cy} {cx + 92} {cy + 96}", "#ffffff", 12)
            + '</g>')
    fuzz = "".join(f'<circle cx="{cx + dx}" cy="{cy + dy}" r="3" fill="#bfd44a"/>'
                   for dx, dy in [(-40, -60), (30, -70), (-20, 50), (50, 40), (0, -20), (-50, 10), (60, -10), (10, 80)])
    shine = f'<path d="M{cx - 60} {cy - 66} q30 -26 70 -24" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/>'
    return defs + shadow(cx, 362, 100, 10) + racket + ball + fuzz + seam + shine + sparkle(350, 90, 0.9)


def net():
    """網子: a hand net — a round hoop with a drooping mesh bag and a long wooden handle."""
    defs = ('<defs><clipPath id="netbag"><path d="M64 140 Q60 260 140 322 Q186 352 210 300 Q236 220 264 120 Z"/></clipPath></defs>')
    handle = (f'<path d="M262 146 L356 356" stroke="{INK}" stroke-width="24" stroke-linecap="round"/>'
              '<path d="M262 146 L356 356" stroke="#d8a66e" stroke-width="14" stroke-linecap="round"/>'
              f'<path d="M332 302 L352 346" stroke="#e8504a" stroke-width="16" stroke-linecap="round"/>')
    bag = (f'<path d="M64 140 Q60 260 140 322 Q186 352 210 300 Q236 220 264 120" fill="#eaf6ee" fill-opacity=".6" {LINE}/>'
           '<g clip-path="url(#netbag)" stroke="#8fbf9a" stroke-width="4">'
           + "".join(f'<path d="M{x} 60 L{x + 240} 380"/><path d="M{x + 240} 60 L{x} 380"/>' for x in range(-200, 400, 30))
           + '</g>')
    hoop = (f'<ellipse cx="164" cy="128" rx="104" ry="44" transform="rotate(-8 164 128)" fill="none" stroke="{INK}" stroke-width="20"/>'
            '<ellipse cx="164" cy="128" rx="104" ry="44" transform="rotate(-8 164 128)" fill="none" stroke="#8fc3ea" stroke-width="10"/>')
    return defs + shadow(220, 360, 140, 10) + bag + handle + hoop + sparkle(330, 80, 0.9) + sparkle(56, 330, 0.7, "#f48f9b")


def baseball():
    """棒球: a white baseball with red stitches in front of a wooden bat."""
    bat = ('<g transform="translate(46,352) rotate(-47)">'
           f'<path d="M0 -9 L150 -10 Q250 -28 356 -28 Q382 -28 382 0 Q382 28 356 28 Q250 28 150 10 L0 9 Z" fill="#e8b77c" {LINE}/>'
           f'<ellipse cx="-4" cy="0" rx="10" ry="18" fill="#c99a72" {LINE}/>'
           '<path d="M14 -8 V8 M30 -8 V8 M46 -8 V8 M62 -8 V8" stroke="#5f6475" stroke-width="5"/>'
           '<path d="M220 -16 Q290 -22 350 -20" fill="none" stroke="#fff3d6" stroke-width="6" stroke-linecap="round"/>'
           '</g>')
    cx, cy, r = 252, 262, 96
    defs = f'<defs><clipPath id="bball"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath></defs>'
    ball = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#fffdf8" {LINE}/>'
    seams = []
    for side in (-1, 1):
        x0 = cx + side * 78
        d = f"M{x0} {cy - 80} Q{cx + side * 8} {cy} {x0} {cy + 80}"
        seams.append(f'<path d="{d}" fill="none" stroke="#e8504a" stroke-width="4"/>')
        for k in range(1, 8):
            t = k / 8
            px = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * (cx + side * 8) + t ** 2 * x0
            py = (1 - t) ** 2 * (cy - 80) + 2 * (1 - t) * t * cy + t ** 2 * (cy + 80)
            seams.append(f'<path d="M{px - 8:.1f} {py - 6:.1f} L{px:.1f} {py:.1f} L{px + 8:.1f} {py - 6:.1f}" fill="none" stroke="#e8504a" stroke-width="3.5" stroke-linecap="round"/>')
    shine = f'<path d="M{cx - 50} {cy - 58} q24 -20 56 -20" fill="none" stroke="#e6edf5" stroke-width="8" stroke-linecap="round"/>'
    return (defs + shadow(220, 364, 140, 10) + bat + ball + f'<g clip-path="url(#bball)">{"".join(seams)}</g>' + shine
            + sparkle(80, 110, 0.9))


def telescope():
    """望遠鏡: a telescope on a tripod pointing up at the stars and moon."""
    legs = (f'<path d="M206 214 L128 356 M206 214 L210 362 M206 214 L290 354" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
            '<path d="M206 214 L128 356 M206 214 L210 362 M206 214 L290 354" fill="none" stroke="#c99a72" stroke-width="8" stroke-linecap="round"/>')
    tube = ('<g transform="translate(200,196) rotate(-28)">'
            f'<rect x="-150" y="-18" width="70" height="36" rx="6" fill="#5f6475" {LINE}/>'
            f'<rect x="-164" y="-24" width="20" height="48" rx="5" fill="#3f4454" {THIN}/>'
            f'<rect x="-84" y="-30" width="110" height="60" rx="8" fill="#6f8fd0" {LINE}/>'
            f'<rect x="20" y="-40" width="120" height="80" rx="10" fill="#8fb0ea" {LINE}/>'
            f'<rect x="130" y="-46" width="26" height="92" rx="8" fill="#f6c453" {LINE}/>'
            f'<ellipse cx="156" cy="0" rx="9" ry="38" fill="#cfe8fb" {THIN}/>'
            f'<rect x="-12" y="-34" width="20" height="68" rx="4" fill="#f6c453" {THIN}/>'
            '<path d="M40 -24 H120" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
            '</g>')
    mount = f'<circle cx="206" cy="212" r="16" fill="#3f4454" {THIN}/>'
    moon = (f'<path d="M352 40 a40 40 0 1 0 22 72 a34 34 0 1 1 -22 -72 z" fill="#ffe08a" {THIN}/>')
    return (shadow(210, 362, 110, 10) + legs + mount + tube + moon + sparkle(300, 50, 0.9) + sparkle(250, 100, 0.6)
            + sparkle(370, 160, 0.6) + sparkle(60, 90, 0.7, "#8fc3ea"))


def _sandal(x, y, s):
    """One sandal seen from the side, toe to the right; x, y is the middle of the sole."""
    sole = (f'<path d="M-124 -6 Q-128 -22 -108 -22 H96 Q130 -22 130 0 Q130 18 104 18 H-110 Q-124 18 -124 -6 Z" fill="#c99a72" {LINE}/>'
            '<path d="M-110 -10 H112" stroke="#f3dcb6" stroke-width="6" stroke-linecap="round"/>')
    back_ring = '<path d="M-110 -96 Q-70 -112 -30 -96" fill="none" stroke="#d9707f" stroke-width="12" stroke-linecap="round"/>'
    straps = (_outlined("M30 -22 Q40 -78 82 -76 Q120 -72 122 -22", "#f48f9b", 20)
              + _outlined("M-14 -22 Q-20 -60 -34 -86", "#f48f9b", 16)
              + _outlined("M-112 -22 Q-118 -60 -108 -88", "#f48f9b", 16)
              + _outlined("M-110 -92 Q-70 -76 -30 -92", "#f48f9b", 14)
              + f'<rect x="-44" y="-102" width="22" height="22" rx="4" fill="#ffd36b" {THIN}/>'
              + f'<path d="M-33 -98 V-84" stroke="{INK}" stroke-width="3"/>'
              + '<circle cx="80" cy="-60" r="10" fill="#fff4f6" stroke="#8a6a55" stroke-width="3"/>'
              + '<circle cx="80" cy="-60" r="4" fill="#ffd36b"/>')
    return f'<g transform="translate({x},{y}) scale({s})">{back_ring}{sole}{straps}</g>'


def sandals():
    """涼鞋: a pair of pink strappy sandals with open toes, a heel strap and a little buckle."""
    return (shadow(200, 352, 160, 10) + _sandal(176, 222, 0.92) + _sandal(222, 322, 1.0)
            + sparkle(340, 110, 0.9) + sparkle(64, 90, 0.7, "#8fc3ea"))



# ---------- ㄥ ----------

def lighthouse():
    """燈塔: a red-and-white striped lighthouse on rocks by the sea, its lamp shining beams."""
    defs = '<defs><clipPath id="lhtower"><path d="M150 330 L170 132 H230 L250 330 Z"/></clipPath></defs>'
    beams = ('<path d="M200 86 L40 40 L40 140 Z" fill="#ffe08a" opacity=".55"/>'
             '<path d="M200 86 L360 40 L360 140 Z" fill="#ffe08a" opacity=".55"/>')
    tower = (f'<path d="M150 330 L170 132 H230 L250 330 Z" fill="#ffffff" {LINE}/>'
             '<g clip-path="url(#lhtower)" fill="#e8504a">'
             '<rect x="140" y="160" width="120" height="36"/><rect x="140" y="232" width="120" height="36"/>'
             '<rect x="140" y="304" width="120" height="30"/></g>'
             f'<path d="M150 330 L170 132 H230 L250 330 Z" fill="none" {LINE}/>'
             f'<path d="M186 330 V296 q0 -14 14 -14 q14 0 14 14 V330 Z" fill="#a8744a" {THIN}/>'
             f'<rect x="190" y="202" width="20" height="24" rx="8" fill="#bfe3fb" {THIN}/>')
    top = (f'<rect x="156" y="120" width="88" height="16" rx="4" fill="#5f6475" {LINE}/>'
           f'<rect x="174" y="70" width="52" height="52" rx="6" fill="#fff07a" {LINE}/>'
           '<path d="M190 72 V120 M210 72 V120" stroke="#e8c94a" stroke-width="3"/>'
           f'<path d="M164 74 Q200 30 236 74 Z" fill="#e8504a" {LINE}/>'
           f'<circle cx="200" cy="38" r="7" fill="#5f6475" {THIN}/>')
    rocks = (f'<path d="M96 344 Q110 306 150 314 Q170 300 200 316 Q236 300 258 316 Q296 306 308 344 Z" fill="#b8bcc6" {LINE}/>'
             '<path d="M140 330 q12 -8 24 0 M236 328 q12 -8 24 0" fill="none" stroke="#9aa0ad" stroke-width="4" stroke-linecap="round"/>')
    sea = (f'<path d="M30 348 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V372 H30 Z" fill="#8fc3ea" {THIN}/>')
    return defs + beams + tower + top + rocks + sea + sparkle(70, 210, 0.7) + sparkle(340, 220, 0.7, "#8fc3ea")


def winter_melon():
    """冬瓜: a huge dark green winter melon with a dusty white bloom, and a thick cut piece with white flesh."""
    defs = '<defs><clipPath id="wmel"><ellipse cx="180" cy="176" rx="150" ry="88" transform="rotate(-12 180 176)"/></clipPath></defs>'
    melon = (f'<ellipse cx="180" cy="176" rx="150" ry="88" transform="rotate(-12 180 176)" fill="#4f8f60" {LINE}/>'
             '<g clip-path="url(#wmel)">'
             + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e8f2e6" opacity=".45"/>'
                       for x, y, r in [(90, 170, 6), (130, 130, 5), (170, 160, 7), (220, 120, 5), (260, 150, 6), (120, 210, 5),
                                       (200, 200, 5), (280, 110, 4), (240, 190, 5), (70, 200, 4), (150, 240, 4)])
             + '<path d="M40 200 Q170 150 320 100 M50 240 Q180 200 330 150" fill="none" stroke="#3f7a50" stroke-width="5" opacity=".6"/>'
             '<path d="M70 150 Q130 104 220 92" fill="none" stroke="#e8f2e6" stroke-width="12" stroke-linecap="round" opacity=".5"/>'
             '</g>'
             f'<ellipse cx="180" cy="176" rx="150" ry="88" transform="rotate(-12 180 176)" fill="none" {LINE}/>'
             f'<path d="M324 112 q12 -10 24 -6" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>')
    cx, cy = 270, 296
    piece = (f'<path d="M{cx - 76} {cy} V{cy + 26} A76 34 0 0 0 {cx + 76} {cy + 26} V{cy} Z" fill="#4f8f60" {LINE}/>'
             f'<ellipse cx="{cx}" cy="{cy}" rx="76" ry="34" fill="#4f8f60" {LINE}/>'
             f'<ellipse cx="{cx}" cy="{cy}" rx="66" ry="27" fill="#f6f8ea"/>'
             f'<ellipse cx="{cx}" cy="{cy}" rx="34" ry="13" fill="#e9eccf"/>'
             + "".join(f'<ellipse cx="{cx + dx}" cy="{cy + dy}" rx="6" ry="3.5" fill="#fff3c4" stroke="#d8cf9a" stroke-width="1.5"/>'
                       for dx, dy in [(-20, -4), (-6, 6), (10, -6), (22, 4), (0, -2)]))
    return defs + shadow(200, 352, 165, 12) + melon + piece + sparkle(60, 300, 0.8)


def dragon_boat():
    """龍舟: a long red dragon boat with a dragon head and tail, three rowers, paddles and waves."""
    paddles = "".join(f'<path d="M{x} 206 L{x - 34} 300" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
                      f'<path d="M{x} 206 L{x - 34} 300" stroke="#e8b77c" stroke-width="5" stroke-linecap="round"/>'
                      f'<path d="M{x - 40} 292 q-4 24 8 30 q10 -4 10 -26 z" fill="#e8b77c" {THIN}/>'
                      for x in (150, 214, 278))
    rowers = ""
    for x, c in [(140, "#8fc3ea"), (204, "#f7b3c6"), (268, "#a9dcc8")]:
        rowers += (f'<path d="M{x - 22} 252 V226 q0 -20 22 -20 q22 0 22 20 V252 Z" fill="{c}" {THIN}/>'
                   f'<circle cx="{x}" cy="184" r="26" fill="{SKIN}" {THIN}/>'
                   f'<path d="M{x - 26} 176 q26 -14 52 0" fill="none" stroke="#e8504a" stroke-width="7" stroke-linecap="round"/>'
                   + face(x, 186, 0.42))
    hull = (f'<path d="M58 236 H350 Q356 274 318 290 H100 Q66 280 58 236 Z" fill="#e8504a" {LINE}/>'
            '<path d="M70 254 H340" stroke="#ffd36b" stroke-width="10" stroke-linecap="round"/>'
            + "".join(f'<path d="M{x} 266 q10 10 20 0" fill="none" stroke="#ffd36b" stroke-width="4" stroke-linecap="round"/>'
                      for x in range(96, 320, 24)))
    drum = (f'<rect x="300" y="208" width="34" height="30" rx="6" fill="#e8504a" {THIN}/>'
            f'<ellipse cx="317" cy="208" rx="17" ry="6" fill="#fff3d0" {THIN}/>')
    neck = _outlined("M74 244 Q50 200 70 156", "#e8504a", 30)
    head = (f'<path d="M80 110 q8 -30 26 -36 q-6 18 2 28 M62 112 q-6 -28 6 -40 q2 18 12 26" fill="#ffd36b" {THIN}/>'
            f'<path d="M100 120 q18 0 20 16 q-10 -4 -18 4 q12 6 10 18 q-12 -8 -20 -4" fill="#8fd07d" {THIN}/>'
            f'<ellipse cx="72" cy="134" rx="38" ry="28" fill="#e8504a" {LINE}/>'
            f'<path d="M40 128 Q16 130 14 146 Q30 160 48 154 Z" fill="#f48a7a" {LINE}/>'
            f'<path d="M20 156 Q34 172 56 160" fill="none" {THIN}/>'
            f'<circle cx="80" cy="124" r="11" fill="#fff" {THIN}/><circle cx="76" cy="124" r="5.5" fill="{EYE}"/>'
            f'<path d="M24 140 q-14 4 -12 -10 M40 150 q-10 18 -26 18" fill="none" stroke="#ffd36b" stroke-width="4" stroke-linecap="round"/>')
    tail = (_outlined("M340 240 Q364 220 352 186", "#e8504a", 18)
            + f'<path d="M352 190 q-14 -26 4 -46 q6 22 18 28 q-4 14 -22 18 z" fill="#8fd07d" {THIN}/>')
    waves = (f'<path d="M30 300 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V340 H30 Z" fill="#8fc3ea" {THIN}/>'
             '<path d="M60 324 q14 -8 28 0 M180 330 q14 -8 28 0 M290 322 q14 -8 28 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    return shadow(200, 352, 170, 10) + rowers + hull + paddles + drum + tail + neck + head + waves


def firefly():
    """螢火蟲: a cute firefly with a glowing yellow tail flying in a little night sky."""
    sky = '<circle cx="200" cy="200" r="168" fill="#3f4a7a"/>'
    stars = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity=".8"/>'
                    for x, y, r in [(90, 110, 3), (300, 90, 2.5), (320, 300, 3), (80, 280, 2.5), (150, 70, 2), (340, 180, 2)])
    glows = "".join(f'<circle cx="{x}" cy="{y}" r="{r * 2.2}" fill="#fff36b" opacity=".25"/><circle cx="{x}" cy="{y}" r="{r}" fill="#fff59a"/>'
                    for x, y, r in [(96, 190, 6), (300, 120, 5), (290, 320, 6), (120, 320, 4)])
    tx, ty = 236, 256
    tail = (f'<circle cx="{tx}" cy="{ty}" r="78" fill="#fff36b" opacity=".18"/>'
            f'<circle cx="{tx}" cy="{ty}" r="58" fill="#fff36b" opacity=".3"/>'
            f'<ellipse cx="{tx}" cy="{ty}" rx="40" ry="36" transform="rotate(35 {tx} {ty})" fill="#fff59a" {LINE}/>'
            f'<ellipse cx="{tx - 8}" cy="{ty - 10}" rx="14" ry="9" fill="#fff" opacity=".7"/>')
    body = (f'<ellipse cx="190" cy="206" rx="46" ry="38" transform="rotate(35 190 206)" fill="#7a6a8a" {LINE}/>'
            f'<ellipse cx="146" cy="160" rx="30" ry="24" transform="rotate(35 146 160)" fill="#f48a7a" {LINE}/>')
    wings = (f'<ellipse cx="226" cy="150" rx="52" ry="28" transform="rotate(-20 226 150)" fill="#dff0fb" fill-opacity=".85" {THIN}/>'
             f'<ellipse cx="250" cy="184" rx="44" ry="22" transform="rotate(10 250 184)" fill="#dff0fb" fill-opacity=".85" {THIN}/>')
    head = (f'<circle cx="118" cy="132" r="40" fill="#ffd9b0" {LINE}/>' + face(118, 132, 0.8)
            + f'<path d="M104 96 Q92 60 70 56 M130 94 Q140 58 164 52" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>'
            '<circle cx="70" cy="56" r="6" fill="#5a4436"/><circle cx="164" cy="52" r="6" fill="#5a4436"/>')
    legs = f'<path d="M176 240 l-10 22 M196 246 l-4 24 M214 240 l6 20" fill="none" {THIN}/>'
    return sky + stars + glows + legs + tail + body + wings + head


def bandage():
    """繃帶: a white gauze bandage wrapped round an arm, its loose end running to the roll."""
    arm = ('<g transform="translate(160,210) rotate(-30)">'
           f'<rect x="-42" y="-120" width="84" height="230" rx="40" fill="{SKIN}" {LINE}/>'
           f'<rect x="-52" y="96" width="104" height="60" rx="12" fill="#8fc3ea" {LINE}/>'
           f'<rect x="-50" y="-178" width="100" height="78" rx="34" fill="{SKIN}" {LINE}/>'
           f'<path d="M-24 -176 V-146 M0 -178 V-144 M24 -176 V-146" fill="none" {THIN}/>'
           f'<path d="M-50 -130 q-26 -6 -22 -30 q12 -8 26 4" fill="{SKIN}" {THIN}/>'
           + "".join(f'<path d="M-50 {y} L50 {y - 14} L50 {y + 12} L-50 {y + 26} Z" fill="#fbfbf7" {THIN}/>'
                     f'<path d="M-40 {y + 6} L40 {y - 6} M-40 {y + 16} L40 {y + 4}" stroke="#e2ddd2" stroke-width="2"/>'
                     for y in range(-80, 60, 26))
           + '</g>')
    strip = (f'<path d="M206 230 Q236 300 270 296 L282 318 Q232 330 190 250 Z" fill="#fbfbf7" {THIN}/>'
             '<path d="M210 250 Q240 300 272 306" fill="none" stroke="#e2ddd2" stroke-width="2"/>')
    roll = (f'<rect x="268" y="262" width="70" height="80" rx="8" fill="#fbfbf7" {LINE}/>'
            f'<ellipse cx="338" cy="302" rx="22" ry="40" fill="#ffffff" {LINE}/>'
            '<ellipse cx="338" cy="302" rx="14" ry="27" fill="none" stroke="#e2ddd2" stroke-width="3"/>'
            f'<ellipse cx="338" cy="302" rx="7" ry="13" fill="#e8dccb" {THIN}/>'
            '<path d="M282 276 H326 M282 292 H326 M282 308 H326 M282 324 H326" stroke="#e2ddd2" stroke-width="2"/>')
    clip = f'<rect x="214" y="200" width="22" height="16" rx="3" fill="#c7ccd6" transform="rotate(-30 225 208)" {THIN}/>'
    cross = (f'<path d="M300 90 h20 v-20 h20 v20 h20 v20 h-20 v20 h-20 v-20 h-20 z" fill="#e8504a" {THIN}/>')
    return shadow(210, 352, 160, 10) + arm + strip + roll + clip + cross + sparkle(60, 300, 0.7, "#8fc3ea")


def yurt():
    """蒙古包: a round white yurt with a domed roof, a patterned band and a little red door."""
    ground = '<ellipse cx="200" cy="346" rx="176" ry="24" fill="#bfe3a8" stroke="#9cc98a" stroke-width="4"/>'
    wall = f'<path d="M66 206 V330 Q200 356 334 330 V206 Z" fill="#fffaf0" {LINE}/>'
    lattice = '<path d="M90 230 L120 330 M120 230 L90 330 M290 230 L320 330 M320 230 L290 330" stroke="#e8dccb" stroke-width="4"/>'
    roof = f'<path d="M50 214 Q80 150 200 92 Q320 150 350 214 Q200 238 50 214 Z" fill="#fffaf0" {LINE}/>'
    ribs = ('<path d="M200 96 L90 214 M200 96 L140 222 M200 96 L200 226 M200 96 L260 222 M200 96 L310 214" '
            'stroke="#e8dccb" stroke-width="4"/>')
    crown = f'<ellipse cx="200" cy="96" rx="26" ry="10" fill="#8fc3ea" {THIN}/>'
    band = (f'<path d="M66 214 Q200 240 334 214 V240 Q200 266 66 240 Z" fill="#6f9fd8" {THIN}/>'
            + "".join(f'<path d="M{x} {y} l8 -8 l8 8 l-8 8 z" fill="#ffd36b"/>'
                      for x, y in [(88, 232), (124, 240), (160, 245), (232, 245), (268, 240), (304, 232)]))
    roofband = f'<path d="M100 172 Q200 196 300 172" fill="none" stroke="#e8504a" stroke-width="8" stroke-linecap="round"/>'
    door = (f'<rect x="172" y="262" width="56" height="80" rx="6" fill="#e8504a" {LINE}/>'
            '<path d="M182 274 H218 M182 330 H218" stroke="#ffd36b" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M200 284 V322" stroke="#ffd36b" stroke-width="4"/>')
    return ground + wall + lattice + roof + ribs + roofband + crown + band + door + sparkle(66, 100, 0.9) + sparkle(340, 110, 0.7, "#8fc3ea")


def air_conditioner():
    """冷氣機: a wall air conditioner blowing cool wavy air with snowflakes."""
    unit = (f'<rect x="44" y="70" width="312" height="132" rx="26" fill="#fbfdff" {LINE}/>'
            f'<path d="M58 160 H342 V176 Q342 196 322 196 H78 Q58 196 58 176 Z" fill="#e3e9f2" {THIN}/>'
            f'<path d="M80 176 H320" stroke="#b8c0cc" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M70 92 H200" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'
            '<circle cx="320" cy="134" r="7" fill="#7fd07a"/>'
            f'<rect x="262" y="124" width="40" height="20" rx="5" fill="#5f6475"/>'
            '<path d="M270 134 h8 M284 134 h10" stroke="#8fe0ff" stroke-width="4" stroke-linecap="round"/>')
    air = "".join(f'<path d="M{x} 216 q-16 22 0 44 t0 44" fill="none" stroke="#8fc3ea" stroke-width="9" stroke-linecap="round" opacity=".85"/>'
                  for x in (120, 200, 280))
    flakes = _snowflake(80, 300, 0.9) + _snowflake(240, 330, 0.8, "#a9c8f0") + _snowflake(330, 270, 0.7)
    return air + unit + flakes + sparkle(160, 330, 0.6, "#8fc3ea")


def square():
    """正方形: a big blue square with equal-side tick marks and right-angle corners."""
    sq = (f'<rect x="88" y="80" width="224" height="224" rx="8" fill="#8fc3ea" {LINE}/>'
          '<rect x="104" y="96" width="192" height="192" rx="4" fill="none" stroke="#bfdcf3" stroke-width="5"/>'
          '<path d="M104 120 V96 H160" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".7"/>')
    corners = "".join(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
                      for d in ["M118 80 V110 H88", "M282 80 V110 H312", "M118 304 V274 H88", "M282 304 V274 H312"])
    ticks = (f'<path d="M200 66 V94 M200 290 V318 M74 192 H102 M298 192 H326" stroke="#e8504a" stroke-width="6" stroke-linecap="round"/>')
    return (shadow(200, 352, 130, 10) + sq + corners + ticks + sparkle(60, 60, 0.9) + sparkle(350, 330, 0.8, "#f48f9b")
            + sparkle(346, 60, 0.6, "#a9dcc8"))


def archway():
    """拱門: a stone archway standing on grass, a path running through it and vines on one side."""
    grass = '<ellipse cx="200" cy="346" rx="180" ry="26" fill="#bfe3a8" stroke="#9cc98a" stroke-width="4"/>'
    inside = '<path d="M140 346 V190 A60 60 0 0 1 260 190 V346 Z" fill="#cfe8fb"/>'
    path = '<path d="M176 346 L192 250 H208 L224 346 Z" fill="#f3dcb6"/>'
    hills = '<path d="M140 270 Q180 240 220 262 Q244 250 260 262 V300 H140 Z" fill="#a7d69a"/>'
    arch = (f'<path d="M76 346 V180 A124 124 0 0 1 324 180 V346 H260 V190 A60 60 0 0 0 140 190 V346 Z" fill="#e8dccb" {LINE}/>')
    blocks = []
    for k in range(1, 8):
        a = math.radians(180 + k * 180 / 8)
        blocks.append(f'<path d="M{200 + 60 * math.cos(a):.1f} {190 + 60 * math.sin(a):.1f} L{200 + 124 * math.cos(a):.1f} {180 + 124 * math.sin(a):.1f}" stroke="#c9b8a6" stroke-width="4"/>')
    for y in (230, 270, 310):
        blocks.append(f'<path d="M76 {y} H140 M260 {y} H324" stroke="#c9b8a6" stroke-width="4"/>')
    for y, off in [(210, 0), (250, 1), (290, 0), (330, 1)]:
        x1 = 108 if off else 96
        blocks.append(f'<path d="M{x1} {y} v20 M{x1 + 200} {y} v20" stroke="#c9b8a6" stroke-width="4"/>')
    key = f'<path d="M186 54 H214 L210 132 H190 Z" fill="#d9cbb5" {LINE}/>'
    base = (f'<rect x="64" y="330" width="88" height="20" rx="4" fill="#d9cbb5" {THIN}/>'
            f'<rect x="248" y="330" width="88" height="20" rx="4" fill="#d9cbb5" {THIN}/>')
    vine = ('<path d="M84 330 Q70 260 96 200 Q110 140 160 100" fill="none" stroke="#6fae5e" stroke-width="5" stroke-linecap="round"/>'
            + "".join(f'<path d="M{x} {y} q-16 -6 -18 -18 q16 2 18 18 z" fill="#8fd07d" {THIN}/>' for x, y in [(80, 290), (92, 232), (104, 170), (140, 116)])
            + "".join(f'<circle cx="{x}" cy="{y}" r="7" fill="#f7b3c6" stroke="#8a6a55" stroke-width="2.5"/>' for x, y in [(94, 262), (100, 200), (126, 136)]))
    return grass + inside + hills + path + arch + "".join(blocks) + key + base + vine + sparkle(350, 70, 0.8)


def stroller():
    """嬰兒車: a pink baby pram with a hood, a sleeping baby peeking out, a handle and four wheels."""
    def wheel(x, y, r):
        spokes = "".join(f'<path d="M{x} {y} L{x + r * 0.8 * math.cos(math.radians(a)):.1f} {y + r * 0.8 * math.sin(math.radians(a)):.1f}" stroke="#b8c0cc" stroke-width="3"/>'
                         for a in range(0, 360, 45))
        return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="{INK}" stroke-width="12"/>'
                f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#5f6475" stroke-width="6"/>'
                + spokes + f'<circle cx="{x}" cy="{y}" r="6" fill="#5f6475"/>')
    frame = f'<path d="M140 300 L196 254 L270 300 M196 254 L120 300" fill="none" stroke="#5f6475" stroke-width="7" stroke-linecap="round"/>'
    handle = (f'<path d="M300 210 L346 120" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
              '<path d="M300 210 L346 120" stroke="#9aa0ad" stroke-width="8" stroke-linecap="round"/>'
              f'<rect x="326" y="104" width="44" height="22" rx="10" fill="#5f6475" {THIN}/>')
    body = f'<path d="M70 190 H310 Q312 278 230 280 H150 Q72 278 70 190 Z" fill="#f7b3c6" {LINE}/>'
    baby = (f'<circle cx="160" cy="178" r="32" fill="{SKIN}" {THIN}/>'
            f'<path d="M146 176 q6 5 12 0 M164 176 q6 5 12 0" fill="none" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>'
            f'<ellipse cx="142" cy="190" rx="7" ry="4" fill="{BLUSH}" opacity=".75"/><ellipse cx="180" cy="190" rx="7" ry="4" fill="{BLUSH}" opacity=".75"/>'
            '<path d="M150 150 q10 -10 18 0" fill="none" stroke="#8a6a55" stroke-width="3" stroke-linecap="round"/>')
    blanket = f'<path d="M120 196 Q200 180 300 196 V214 Q200 200 120 214 Z" fill="#fff3d0" {THIN}/>'
    hood = (f'<path d="M70 196 Q60 80 190 70 L218 196 Z" fill="#e88aa4" {LINE}/>'
            '<path d="M86 160 Q110 100 196 96 M76 190 Q84 130 202 130" fill="none" stroke="#f7c4d2" stroke-width="5"/>')
    rim = '<path d="M84 230 Q190 250 300 230" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>'
    return (shadow(200, 352, 150, 10) + frame + handle + wheel(116, 316, 34) + wheel(274, 316, 34) + body + rim
            + baby + blanket + hood + sparkle(330, 60, 0.8) + sparkle(56, 70, 0.7, "#8fc3ea"))


# ---------- ㄦ ----------

def _plug(x, y, ang, s=1.0):
    """One orange foam earplug, a soft rounded cylinder with tiny pores."""
    return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
            f'<path d="M-30 -40 Q-34 -58 -16 -60 H16 Q34 -58 30 -40 L26 40 Q24 56 0 58 Q-24 56 -26 40 Z" fill="#ffa65c" {LINE}/>'
            '<ellipse cx="0" cy="-48" rx="24" ry="8" fill="#ffc28a"/>'
            '<path d="M-14 -24 V30" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/>'
            + "".join(f'<circle cx="{dx}" cy="{dy}" r="2.2" fill="#e5853f"/>' for dx, dy in [(8, -20), (14, 4), (2, 18), (10, 34), (-4, 0)])
            + '</g>')


EAR_D = ("M150 66 Q246 60 250 160 Q252 210 210 246 Q186 268 190 304 Q190 346 150 348 Q112 346 112 308 "
         "Q100 240 120 200 Q60 150 150 66 Z")


def _ear():
    return (f'<path d="{EAR_D}" fill="{SKIN}" {LINE}/>'
            '<path d="M160 100 Q218 104 218 160 Q218 196 184 214" fill="none" stroke="#e7b896" stroke-width="12" stroke-linecap="round"/>'
            f'<path d="M160 100 Q218 104 218 160 Q218 196 184 214" fill="none" {THIN}/>')


def earplugs():
    """耳塞: two orange foam earplugs, one of them tucked into an ear, the other beside it."""
    plug_in = _plug(168, 200, -60, 0.72)
    loose = _plug(300, 276, 30, 1.0)
    zz = ('<path d="M286 70 h26 l-26 28 h26 M330 112 h18 l-18 20 h18" fill="none" stroke="#8fc3ea" stroke-width="6" '
          'stroke-linecap="round" stroke-linejoin="round"/>')
    return shadow(220, 360, 150, 10) + _ear() + plug_in + loose + zz + sparkle(60, 100, 0.8)


def ear_pick():
    """耳挖子: a bamboo ear pick with a little scoop at its tip and a white puff at the other end, reaching an ear."""
    ear = f'<g transform="translate(236,40) scale(.52)">{_ear()}</g>'
    stick = ('<g transform="translate(196,244) rotate(-38)">'
             f'<path d="M-130 -8 H126 Q132 -8 136 -14 L138 8 Q132 8 126 8 H-130 Z" fill="#e8c98a" {LINE}/>'
             '<path d="M-112 -2 H118" stroke="#f6e3b8" stroke-width="4" stroke-linecap="round"/>'
             '<path d="M-60 -8 V8 M30 -8 V8" stroke="#c9a66a" stroke-width="3.5"/>'
             f'<path d="M132 -6 Q140 -30 160 -26 Q170 -16 162 -4 Q150 8 136 6 Z" fill="#e8c98a" {LINE}/>'
             '<path d="M144 -8 Q150 -18 158 -16" fill="none" stroke="#c9a66a" stroke-width="3" stroke-linecap="round"/>'
             '</g>')
    a = math.radians(38)
    cx, cy = 196 - 150 * math.cos(a), 244 + 150 * math.sin(a)
    puff = "".join(f'<circle cx="{cx + dx:.1f}" cy="{cy + dy:.1f}" r="{r}" fill="#ffffff" {THIN}/>'
                   for dx, dy, r in [(-26, -10, 22), (22, -22, 22), (24, 16, 20), (-16, 24, 20), (-4, -30, 18), (0, 0, 30)])
    puff += f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="26" fill="#ffffff"/>'
    return shadow(200, 362, 140, 10) + ear + stick + puff + sparkle(90, 90, 0.9) + sparkle(250, 320, 0.7, "#f48f9b")


ART = {
    "seal": seal,
    "music-note": music_note,
    "mosquito-coil": mosquito_coil,
    "notebook": notebook,
    "basin": basin,
    "mailbox": mailbox,
    "doorbell": doorbell,
    "question-mark": question_mark,
    "syringe": syringe,
    "sunflower": sunflower,
    "eraser": eraser,
    "starfruit": starfruit,
    "ginger": ginger,
    "soy-sauce": soy_sauce,
    "tennis-ball": tennis_ball,
    "net": net,
    "baseball": baseball,
    "telescope": telescope,
    "sandals": sandals,
    "lighthouse": lighthouse,
    "winter-melon": winter_melon,
    "dragon-boat": dragon_boat,
    "firefly": firefly,
    "bandage": bandage,
    "yurt": yurt,
    "air-conditioner": air_conditioner,
    "square": square,
    "archway": archway,
    "stroller": stroller,
    "earplugs": earplugs,
    "ear-pick": ear_pick,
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
