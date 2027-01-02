#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part ak.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_ak.py                  # every picture in this part
    python3 scripts/zhuyin_art_ak.py witch            # one picture
    python3 scripts/zhuyin_art_ak.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


# ---------- helpers ----------

def stick(d, w, color):
    """A thick limb or pole along path d: an outline stroke under a coloured stroke."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 8}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


def hand(x, y, r=11):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{SKIN}" {THIN}/>'


def fluff(cx, cy, rx, ry, n=14, bump=0.16, start=0.0):
    """A scalloped, fluffy outline around an ellipse (path d)."""
    pts = [(cx + rx * math.cos(start + 2 * math.pi * i / n), cy + ry * math.sin(start + 2 * math.pi * i / n))
           for i in range(n)]
    d = f"M{pts[0][0]:.1f} {pts[0][1]:.1f} "
    for i in range(n):
        a0 = start + 2 * math.pi * i / n
        am = start + 2 * math.pi * (i + 0.5) / n
        x1, y1 = pts[(i + 1) % n]
        k = 1 + bump * 2.2
        qx, qy = cx + rx * k * math.cos(am), cy + ry * k * math.sin(am)
        d += f"Q{qx:.1f} {qy:.1f} {x1:.1f} {y1:.1f} "
        del a0
    return d + "Z"


def kid_head(cx, cy, r, hair="#7a5238", style="short", mouth="smile"):
    """A round child's head with hair and the shared cute face."""
    back = ""
    if style == "long":
        back = f'<path d="M{cx - r * 1.05} {cy - r * .1} Q{cx - r * 1.15} {cy + r * 1.1} {cx - r * .7} {cy + r * 1.15} L{cx + r * .7} {cy + r * 1.15} Q{cx + r * 1.15} {cy + r * 1.1} {cx + r * 1.05} {cy - r * .1} Z" fill="{hair}" {THIN}/>'
    if style == "pigtails":
        back = (f'<circle cx="{cx - r * 1.05}" cy="{cy + r * .2}" r="{r * .38}" fill="{hair}" {THIN}/>'
                f'<circle cx="{cx + r * 1.05}" cy="{cy + r * .2}" r="{r * .38}" fill="{hair}" {THIN}/>')
    head = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{SKIN}" {LINE}/>'
    cap = (f'<path d="M{cx - r} {cy + r * .05} Q{cx - r * 1.02} {cy - r * 1.02} {cx} {cy - r} Q{cx + r * 1.02} {cy - r * 1.02} {cx + r} {cy + r * .05} '
           f'Q{cx + r * .7} {cy - r * .55} {cx + r * .1} {cy - r * .45} Q{cx - r * .2} {cy - r * .25} {cx - r * .45} {cy - r * .5} Q{cx - r * .8} {cy - r * .45} {cx - r} {cy + r * .05} Z" '
           f'fill="{hair}" {THIN}/>')
    return back + head + cap + face(cx, cy + r * .12, r / 52, mouth, eye_gap=22)


# ---------- ㄨ ----------

def witch():
    """巫婆: a friendly witch in a purple pointed hat holding her broom."""
    broom = (stick("M306 96 L300 300", 12, "#c48a5a")
             + f'<path d="M282 296 h36 l18 66 q-36 12 -72 0 Z" fill="#f2c96b" {LINE}/>'
             + '<path d="M290 312 l-6 44 M300 312 v48 M310 312 l6 44" stroke="#d9a646" stroke-width="4" stroke-linecap="round"/>'
             + f'<rect x="280" y="290" width="40" height="14" rx="5" fill="#e46b6b" {THIN}/>')
    hair = f'<path d="M144 170 Q132 262 168 270 L232 270 Q268 262 256 170 Z" fill="#f29a5a" {LINE}/>'
    dress = (f'<path d="M160 226 L112 350 Q200 374 288 350 L240 226 Z" fill="#9b7fd0" {LINE}/>'
             '<path d="M130 330 q70 18 140 0" fill="none" stroke="#c9b8ea" stroke-width="7" stroke-linecap="round"/>'
             f'<path d="M172 226 L200 252 L228 226 Z" fill="#c9b8ea" {THIN}/>')
    shoes = (f'<path d="M160 352 q-30 4 -40 14 q24 6 52 -2 Z" fill="#5a4a6e" {THIN}/>'
             f'<path d="M240 352 q30 4 40 14 q-24 6 -52 -2 Z" fill="#5a4a6e" {THIN}/>')
    arms = (stick("M168 246 Q130 232 118 198", 18, "#9b7fd0") + hand(116, 192, 12)
            + stick("M232 246 Q270 260 298 252", 18, "#9b7fd0") + hand(302, 250, 12))
    head = f'<circle cx="200" cy="182" r="50" fill="{SKIN}" {LINE}/>' + face(200, 190, 0.85)
    hat = (f'<path d="M142 140 Q176 96 196 44 Q206 30 226 40 Q244 50 236 62 Q226 54 220 62 L262 140 Z" fill="#7d68b8" {LINE}/>'
           f'<ellipse cx="200" cy="142" rx="108" ry="20" fill="#6f5ca6" {LINE}/>'
           '<path d="M150 128 Q200 140 254 128" fill="none" stroke="#f6c453" stroke-width="10"/>'
           + sparkle(206, 94, 0.75))
    return (shadow(200, 364, 120, 10) + broom + hair + dress + shoes + arms + head + hat
            + sparkle(60, 80, 0.7, "#c9b8ea") + sparkle(340, 60, 0.6))


def roof():
    """屋頂: a house whose big tiled red roof fills the picture, a cat sitting on top of it."""
    clip = ('<defs><clipPath id="roofclip"><path d="M54 254 L138 120 L262 120 L346 254 Z"/></clipPath></defs>')
    chimney = f'<rect x="252" y="80" width="34" height="62" rx="4" fill="#c9a58a" {LINE}/>' \
              f'<rect x="246" y="74" width="46" height="14" rx="4" fill="#b28c70" {THIN}/>'
    walls = (f'<rect x="96" y="246" width="208" height="116" rx="6" fill="#fff1d6" {LINE}/>'
             f'<rect x="178" y="290" width="44" height="72" rx="8" fill="#c98d5e" {LINE}/>'
             '<circle cx="212" cy="328" r="4" fill="#5a4436"/>'
             f'<rect x="114" y="270" width="46" height="40" rx="6" fill="#bfe3f7" {THIN}/>'
             f'<rect x="240" y="270" width="46" height="40" rx="6" fill="#bfe3f7" {THIN}/>'
             '<path d="M137 270 v40 M114 290 h46 M263 270 v40 M240 290 h46" stroke="#8a6a55" stroke-width="3"/>')
    scal = []
    for row, y in enumerate(range(140, 270, 26)):
        off = 0 if row % 2 == 0 else 18
        d = f"M{30 + off} {y} " + "".join("q18 22 36 0 " for _ in range(10))
        scal.append(f'<path d="{d}" fill="none" stroke="#c4503f" stroke-width="5" stroke-linecap="round"/>')
    roof_ = (f'<path d="M54 254 L138 120 L262 120 L346 254 Z" fill="#ee7a64"/>'
             f'<g clip-path="url(#roofclip)">{"".join(scal)}</g>'
             f'<path d="M54 254 L138 120 L262 120 L346 254 Z" fill="none" {LINE}/>'
             f'<path d="M132 120 H268" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
             '<path d="M132 120 H268" stroke="#c4503f" stroke-width="7" stroke-linecap="round"/>'
             '<path d="M150 134 L100 214" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>')
    cat = (f'<path d="M206 110 q34 2 40 -22 q4 -16 -8 -18" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
           '<path d="M206 110 q34 2 40 -22 q4 -16 -8 -18" fill="none" stroke="#f6b26b" stroke-width="7" stroke-linecap="round"/>'
           f'<ellipse cx="190" cy="92" rx="24" ry="24" fill="#f6b26b" {LINE}/>'
           f'<path d="M168 56 L170 30 L184 46 Z M212 56 L210 30 L196 46 Z" fill="#f6b26b" {THIN}/>'
           f'<circle cx="190" cy="58" r="22" fill="#f6b26b" {LINE}/>'
           '<path d="M184 40 l6 8 l6 -8" fill="none" stroke="#d98a3e" stroke-width="3"/>'
           + face(190, 58, 0.48))
    return (clip + shadow(200, 364, 150, 9) + chimney + walls + roof_ + cat
            + sparkle(70, 100, 0.8) + sparkle(334, 170, 0.7, "#f48f9b"))


def stationery():
    """文具: an open pencil case with a ruler, pencil, glue stick and scissors, an eraser in front."""
    ruler = ('<g transform="translate(118,160) rotate(-16)">'
             f'<rect x="-26" y="-110" width="52" height="210" rx="6" fill="#f6d37a" {LINE}/>'
             + "".join(f'<path d="M-26 {y} h{16 if i % 2 == 0 else 9}" stroke="{INK}" stroke-width="3"/>'
                       for i, y in enumerate(range(-94, 96, 16)))
             + '</g>')
    pencil = ('<g transform="translate(192,150) rotate(4)">'
              f'<rect x="-14" y="-90" width="28" height="200" rx="3" fill="#f48f9b" {LINE}/>'
              '<path d="M-4 -86 v190" stroke="#fbc3cb" stroke-width="6"/>'
              f'<path d="M-14 -90 L0 -132 L14 -90 Z" fill="#f3d9b5" {LINE}/>'
              '<path d="M-5 -118 L0 -132 L5 -118 Z" fill="#5a4436"/>'
              '</g>')
    glue = ('<g transform="translate(258,164) rotate(10)">'
            f'<rect x="-24" y="-58" width="48" height="150" rx="10" fill="#ffffff" {LINE}/>'
            f'<rect x="-24" y="-20" width="48" height="56" fill="#8fc3ea" {THIN}/>'
            f'<rect x="-26" y="-96" width="52" height="44" rx="10" fill="#a993d6" {LINE}/>'
            '</g>')
    scissors = ('<g transform="translate(322,176) rotate(28)">'
                f'<path d="M-6 -20 L-2 -96 L8 -20 Z" fill="#dfe6ee" {THIN}/>'
                f'<circle cx="-14" cy="0" r="16" fill="none" stroke="{INK}" stroke-width="14"/>'
                '<circle cx="-14" cy="0" r="16" fill="none" stroke="#f6a35a" stroke-width="8"/>'
                f'<circle cx="18" cy="4" r="16" fill="none" stroke="{INK}" stroke-width="14"/>'
                '<circle cx="18" cy="4" r="16" fill="none" stroke="#f6a35a" stroke-width="8"/>'
                '</g>')
    case = (f'<path d="M60 214 H340 Q362 214 362 236 V334 Q362 356 340 356 H60 Q38 356 38 334 V236 Q38 214 60 214 Z" fill="#8fd0b5" {LINE}/>'
            '<path d="M48 226 H352" stroke="#6fb398" stroke-width="10" stroke-dasharray="6 6"/>'
            f'<rect x="300" y="218" width="20" height="30" rx="5" fill="#f6c453" {THIN}/>'
            + face(150, 284, 0.9))
    eraser = ('<g transform="translate(268,322) rotate(-10)">'
              f'<rect x="-46" y="-24" width="92" height="48" rx="10" fill="#ffffff" {LINE}/>'
              f'<rect x="-14" y="-26" width="62" height="52" rx="3" fill="#f9a3b4" {LINE}/>'
              '</g>')
    return (shadow(200, 362, 160, 9) + ruler + scissors + glue + pencil + case + eraser
            + sparkle(56, 70, 0.7) + sparkle(352, 80, 0.6, "#8fc3ea"))


def meatballs():
    """丸子: three glossy brown meatballs on a skewer with sauce and sesame, on a plate."""
    plate = (f'<ellipse cx="200" cy="306" rx="168" ry="52" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="306" rx="130" ry="34" fill="none" stroke="#f6d37a" stroke-width="6"/>')
    skewer = stick("M60 330 L342 74", 8, "#e2b57a")
    balls = []
    for cx, cy in [(132, 268), (202, 205), (272, 142)]:
        balls.append(
            f'<circle cx="{cx}" cy="{cy}" r="52" fill="#a8653c" {LINE}/>'
            f'<path d="M{cx - 50} {cy - 6} Q{cx - 46} {cy - 52} {cx} {cy - 52} Q{cx + 46} {cy - 52} {cx + 50} {cy - 6} '
            f'q-8 10 -14 2 q-6 18 -16 4 q-8 14 -20 0 q-10 14 -18 -2 q-10 12 -16 0 q-8 8 -12 2 Z" fill="#7b3a1e" opacity=".85"/>'
            f'<path d="M{cx - 26} {cy - 30} q10 -12 26 -14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/>'
            + "".join(f'<ellipse cx="{cx + dx}" cy="{cy + dy}" rx="4" ry="2.4" transform="rotate({r} {cx + dx} {cy + dy})" fill="#fff8e6"/>'
                      for dx, dy, r in [(-10, -36, 20), (14, -28, -30), (24, -40, 10), (-24, -14, -20), (4, -16, 40)])
            + f'<path d="M{cx + 14} {cy + 8} l8 -4 l2 8 z" fill="#7cc36c"/>')
    drip = '<path d="M96 300 q-8 14 6 18 q14 -4 0 -18 Z" fill="#7b3a1e"/>'
    steam = ('<path d="M300 70 q-12 -16 0 -30 q12 -14 0 -30" fill="none" stroke="#e0cfc2" stroke-width="6" stroke-linecap="round"/>'
             '<path d="M330 92 q-10 -14 0 -26" fill="none" stroke="#e0cfc2" stroke-width="6" stroke-linecap="round"/>')
    return plate + drip + skewer + "".join(balls) + face(202, 214, 0.7) + steam + sparkle(70, 90, 0.8)


def roof_tiles():
    """瓦片: a neat stack of curved orange clay roof tiles with one tile lying in front."""
    def tile(x0, y0, w=164, h=46, dx=64, dy=-42):
        top = (f'M{x0} {y0} Q{x0 + w / 2} {y0 - 2 * h} {x0 + w} {y0} L{x0 + w + dx} {y0 + dy} '
               f'Q{x0 + w / 2 + dx} {y0 - 2 * h + dy} {x0 + dx} {y0 + dy} Z')
        front = (f'M{x0} {y0} Q{x0 + w / 2} {y0 - 2 * h} {x0 + w} {y0} L{x0 + w} {y0 + 14} '
                 f'Q{x0 + w / 2} {y0 - 2 * h + 14} {x0} {y0 + 14} Z')
        side = f'M{x0 + w} {y0} L{x0 + w + dx} {y0 + dy} L{x0 + w + dx} {y0 + dy + 14} L{x0 + w} {y0 + 14} Z'
        return (f'<path d="{side}" fill="#b85a37" {THIN}/>'
                f'<path d="{top}" fill="#e88457" {LINE}/>'
                f'<path d="M{x0 + w * .3} {y0 - h * .9} L{x0 + w * .3 + dx} {y0 - h * .9 + dy}" stroke="#f6b08a" stroke-width="8" stroke-linecap="round"/>'
                f'<path d="{front}" fill="#c4643f" {LINE}/>')
    stack = "".join(tile(64, 318 - i * 34) for i in range(5))
    single = ('<g transform="translate(250,330)">'
              f'<path d="M-30 0 Q50 -26 130 0 L118 30 Q50 6 -18 30 Z" fill="#e88457" {LINE}/>'
              '<path d="M-10 6 Q50 -12 110 6" fill="none" stroke="#f6b08a" stroke-width="7" stroke-linecap="round"/>'
              '</g>')
    return (shadow(200, 362, 160, 10) + stack + single + face(170, 205, 0.7)
            + sparkle(330, 90, 0.8) + sparkle(60, 120, 0.6, "#f48f9b"))


def fig():
    """無花果: a whole purple fig and a fig cut in half showing the pink, seedy inside."""
    leaf = (f'<path d="M260 150 q-10 -60 40 -90 q10 30 40 30 q-10 30 20 50 q-40 10 -40 40 q-30 -20 -60 -30 Z" fill="#8fcf7a" {LINE}/>'
            '<path d="M264 148 L320 86 M290 120 L346 136" stroke="#6aa95a" stroke-width="4" stroke-linecap="round"/>')
    tear = ('M0 -120 C30 -112 80 -50 80 20 C80 80 44 116 0 116 C-44 116 -80 80 -80 20 C-80 -50 -30 -112 0 -120 Z')
    whole = (f'<g transform="translate(268,210) scale(.78)">'
             f'<path d="{tear}" fill="#8e5a8a" {LINE}/>'
             '<path d="M-40 -30 q-10 40 6 80" fill="none" stroke="#b07fae" stroke-width="12" stroke-linecap="round"/>'
             f'<path d="M0 -120 q4 -22 16 -30" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
             '</g>')
    seeds = "".join(
        f'<ellipse cx="{math.cos(a) * r:.1f}" cy="{20 + math.sin(a) * r * 1.2:.1f}" rx="4" ry="2.4" '
        f'transform="rotate({math.degrees(a):.0f} {math.cos(a) * r:.1f} {20 + math.sin(a) * r * 1.2:.1f})" fill="#f6e3a0"/>'
        for r, n, off in [(22, 7, 0), (36, 11, .2), (48, 13, .1)] for a in [off + 2 * math.pi * i / n for i in range(n)])
    half = (f'<g transform="translate(150,236)">'
            f'<path d="{tear}" fill="#8e5a8a" {LINE}/>'
            '<path d="M0 -104 C26 -96 66 -44 66 20 C66 70 36 100 0 100 C-36 100 -66 70 -66 20 C-66 -44 -26 -96 0 -104 Z" fill="#fbf1df"/>'
            '<path d="M0 -70 C20 -60 52 -20 52 22 C52 60 28 84 0 84 C-28 84 -52 60 -52 22 C-52 -20 -20 -60 0 -70 Z" fill="#e8607c"/>'
            '<path d="M0 -60 C14 -50 30 -20 30 22 C30 48 16 64 0 64 C-16 64 -30 48 -30 22 C-30 -20 -14 -50 0 -60 Z" fill="#f48ea2"/>'
            + seeds + f'<path d="{tear}" fill="none" {LINE}/>'
            f'<path d="M0 -120 q4 -22 16 -30" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
            '</g>')
    return (shadow(200, 360, 150, 10) + leaf + whole + half + face(268, 230, 0.6)
            + sparkle(60, 80, 0.8) + sparkle(350, 320, 0.6, "#f48f9b"))


def music_staff():
    """五線譜: a sheet of music: five clear lines, a treble clef and colourful notes."""
    paper = (f'<g transform="rotate(-4 200 200)">'
             f'<path d="M46 92 H354 V300 Q354 318 336 318 H46 Z" fill="#ffffff" {LINE}/>'
             + "".join(f'<path d="M66 {y} H336" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                       for y in range(148, 249, 25))
             + '<path d="M66 148 V248 M336 148 V248" stroke="#8a6a55" stroke-width="4"/>'
             # treble clef
             f'<path d="M110 270 q-12 12 -22 2 q-6 -12 8 -14 M98 260 L110 108 q4 -30 18 -16 q10 16 -16 48 '
             f'q-40 40 -30 76 q10 28 40 22 q24 -8 18 -32 q-8 -20 -32 -12 q-14 8 -8 22" fill="none" stroke="#5a4436" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
             + "".join(
                 f'<path d="M{x + 13} {y} V{y - 72}" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
                 f'<ellipse cx="{x}" cy="{y}" rx="18" ry="13" transform="rotate(-22 {x} {y})" fill="{c}" {THIN}/>'
                 for x, y, c in [(170, 223, "#f48f9b"), (226, 186, "#8fc3ea"), (318, 210, "#7cc36c")])
             + f'<path d="M239 114 L290 136" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
             '</g>')
    extra = ('<g transform="rotate(-4 200 200)">'
             f'<path d="M290 136 V200" stroke="{INK}" stroke-width="5"/>'
             f'<ellipse cx="277" cy="200" rx="16" ry="12" transform="rotate(-22 277 200)" fill="#f6c453" {THIN}/>'
             '</g>')
    notes_fly = (f'<g transform="translate(330,60) rotate(10)"><path d="M10 0 V-40 q14 6 18 18" fill="none" {THIN}/>'
                 f'<ellipse cx="0" cy="0" rx="12" ry="9" fill="#a993d6" {THIN}/></g>'
                 f'<g transform="translate(40,180) rotate(-10)"><path d="M10 0 V-36" fill="none" {THIN}/>'
                 f'<ellipse cx="0" cy="0" rx="11" ry="8" fill="#f48f9b" {THIN}/></g>')
    return shadow(200, 352, 150, 9) + paper + extra + notes_fly + sparkle(60, 60, 0.7)


def dancer():
    """舞者: a ballerina in a pink tutu on her tiptoes, arms rounded above her head."""
    arms = (stick("M186 140 Q132 106 170 52", 14, SKIN) + stick("M214 140 Q268 106 230 52", 14, SKIN))
    hair = (f'<circle cx="200" cy="54" r="17" fill="#7a5238" {LINE}/>'
            '<circle cx="200" cy="54" r="7" fill="#f48f9b"/>')
    legs = (stick("M206 212 L212 340", 16, SKIN)
            + stick("M194 212 L150 262 L206 286", 16, SKIN)
            + f'<path d="M204 336 h16 l-2 26 h-12 Z" fill="#f9b7c6" {THIN}/>'
            + '<path d="M204 330 l18 -12 M220 330 l-16 -12" stroke="#f48f9b" stroke-width="3"/>')
    body = (f'<path d="M180 132 Q200 124 220 132 L214 206 L186 206 Z" fill="#f48fb0" {LINE}/>'
            '<path d="M190 146 q10 6 20 0" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/>')
    tutu = (f'<path d="{fluff(200, 210, 96, 22, n=16, bump=.12)}" fill="#fbd0dc" {LINE}/>'
            f'<path d="{fluff(200, 205, 70, 14, n=12, bump=.12)}" fill="#f9b7c6" {THIN}/>')
    head = kid_head(200, 98, 38, hair="#7a5238")
    return (shadow(210, 364, 70, 8) + hair + arms + legs + body + tutu + head
            + sparkle(80, 120, 0.8, "#f48f9b") + sparkle(326, 110, 0.7) + sparkle(300, 300, 0.6, "#c9b8ea"))


def silkie():
    """烏骨雞: a fluffy white silkie hen seen from the side, dark face and legs, red comb, upturned tail."""
    def leg(x):
        return (f'<path d="M{x} 296 v46" stroke="#4b4a63" stroke-width="10" stroke-linecap="round"/>'
                f'<path d="M{x} 342 l-22 8 M{x} 342 l-4 12 M{x} 342 l14 8" stroke="#4b4a63" stroke-width="7" stroke-linecap="round"/>'
                f'<path d="{fluff(x, 312, 20, 14, n=7, bump=.2)}" fill="#ffffff" {THIN}/>')
    tail = f'<path d="{fluff(304, 162, 50, 60, n=9, bump=.2)}" fill="#ffffff" {LINE}/>'
    body = f'<path d="{fluff(216, 236, 112, 76, n=18, bump=.11)}" fill="#ffffff" {LINE}/>'
    wing = '<path d="M196 226 q40 -14 76 10 q-10 22 -40 22" fill="none" stroke="#e5dcd2" stroke-width="7" stroke-linecap="round"/>'
    head = f'<path d="{fluff(124, 152, 48, 46, n=11, bump=.14)}" fill="#ffffff" {LINE}/>'
    crest = f'<path d="{fluff(136, 102, 38, 24, n=10, bump=.22)}" fill="#ffffff" {LINE}/>'
    comb = f'<path d="M86 124 q-2 -20 14 -16 q6 -16 20 -6 q12 -4 10 12 q-4 14 -26 14 Z" fill="#d9506a" {THIN}/>'
    dark = (f'<ellipse cx="108" cy="162" rx="34" ry="28" fill="#4b4a63" {THIN}/>'
            '<ellipse cx="98" cy="156" rx="7" ry="8.5" fill="#1f1d2b"/><circle cx="100" cy="152" r="3" fill="#fff"/>'
            '<ellipse cx="128" cy="156" rx="7" ry="8.5" fill="#1f1d2b"/><circle cx="130" cy="152" r="3" fill="#fff"/>'
            f'<path d="M84 162 L56 170 L84 178 Z" fill="#8a8aa6" {THIN}/>'
            f'<path d="M86 180 q-4 16 8 18 q8 -8 0 -18 Z" fill="#b84a66" {THIN}/>'
            '<ellipse cx="140" cy="176" rx="7" ry="6" fill="#6fc6d6"/>')
    return (shadow(210, 356, 130, 10) + leg(196) + leg(246) + tail + body + wing + head + crest + comb + dark
            + sparkle(340, 60, 0.8) + sparkle(56, 290, 0.6, "#8fc3ea"))


def rice_pudding():
    """碗粿: a bowl filled with one firm white steamed rice cake, brown sauce poured over it, yolk, mushroom and shrimp on top, a slice cut out of the front and held on a two-pronged bamboo fork."""
    bowl = (f'<path d="M22 196 Q34 348 178 354 Q322 348 334 196 Z" fill="#ffffff" {LINE}/>'
            '<path d="M42 268 Q178 318 314 268" fill="none" stroke="#7fb0de" stroke-width="8"/>'
            f'<path d="M130 352 L136 374 H220 L226 352" fill="#ffffff" {LINE}/>')
    rim = (f'<ellipse cx="178" cy="196" rx="156" ry="74" fill="#ffffff" {LINE}/>'
           '<ellipse cx="178" cy="198" rx="140" ry="62" fill="#cfe0f2"/>')
    # one solid cake, a little higher than the rim, with a slice gone in front: its white inside shows
    cake = (f'<path d="M46 172 C46 128 104 104 178 104 C252 104 310 128 310 172 V196 C310 234 252 256 178 256 C104 256 46 234 46 196 Z" fill="#efe6cf" {LINE}/>'
            f'<ellipse cx="178" cy="172" rx="132" ry="66" fill="#fffaf0" {THIN}/>')
    gap = (f'<path d="M194 184 L232 252 Q282 240 304 214 L306 176 Z" fill="#cfe0f2" {THIN}/>'
           f'<path d="M194 184 L232 234 V253 L194 212 Z" fill="#fbf3de" {THIN}/><path d="M194 184 L309 176 V198 L194 212 Z" fill="#e6dabb" {THIN}/>')
    sauce = ('<path d="M70 166 C72 134 124 120 180 120 C226 120 270 132 282 152 C286 164 262 168 240 168 L196 172 C186 176 190 186 198 198 C206 214 194 226 180 220 C168 214 158 210 148 216 C134 224 122 216 118 204 C98 206 70 190 70 166 Z" fill="#8a4f2a"/>'
             '<path d="M92 156 C104 142 128 134 150 132" fill="none" stroke="#c48a5a" stroke-width="7" stroke-linecap="round"/>')
    tops = (f'<path d="M140 162 A30 26 0 0 1 200 162 A30 12 0 0 1 140 162 Z" fill="#f6b23e" {THIN}/><path d="M152 154 Q158 144 170 143" fill="none" stroke="#ffe08a" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M88 184 Q90 158 116 160 Q140 164 138 184 Q112 194 88 184 Z" fill="#6b4a36" {THIN}/><path d="M100 174 Q106 168 116 168" fill="none" stroke="#a07a5c" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M216 158 C208 138 234 124 252 138 C262 150 254 162 242 160 C246 150 234 144 228 152 C228 158 222 162 216 158 Z" fill="#f59a7c" {THIN}/>')
    bite = ('<g transform="translate(326,110) rotate(10)">'
            f'<path d="M-7 -6 L30 -84 M9 2 L42 -78" stroke="{INK}" stroke-width="13" stroke-linecap="round"/><path d="M-7 -6 L30 -84 M9 2 L42 -78" stroke="#e9c98f" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M-46 -12 Q-10 -34 46 -10 L34 46 Q-4 58 -40 40 Z" fill="#fffaf0" {LINE}/>'
            '<path d="M-44 -12 Q-10 -32 44 -10 Q38 12 28 10 Q20 8 14 14 Q8 32 0 30 Q-8 26 -12 10 Q-24 10 -34 6 Q-42 2 -44 -12 Z" fill="#8a4f2a"/></g>')
    return shadow(178, 378, 120, 8) + bowl + rim + cake + sauce + gap + tops + bite + sparkle(40, 90, 0.8)


def school_bus_kids():
    """娃娃車: a small round yellow kindergarten bus with children waving from the windows."""
    body = (f'<path d="M44 140 Q44 104 80 104 H282 Q330 104 350 160 L358 270 Q358 300 330 300 H70 Q44 300 44 274 Z" fill="#ffd35a" {LINE}/>'
            '<path d="M48 240 H356" stroke="#f29a5a" stroke-width="16"/>'
            f'<path d="M44 232 H358 M44 248 H358" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M300 118 H318 Q336 124 344 170 H300 Z" fill="#bfe3f7" {THIN}/>'
            f'<rect x="300" y="182" width="40" height="110" rx="6" fill="#ffe08a" {THIN}/>'
            '<circle cx="354" cy="268" r="8" fill="#fff6c8" stroke="#8a6a55" stroke-width="3"/>'
            f'<rect x="40" y="258" width="16" height="22" rx="4" fill="#f48f9b" {THIN}/>')
    kids = []
    for i, (x, hair, style) in enumerate([(66, "#7a5238", "short"), (148, "#3d2b22", "pigtails"), (230, "#a86a3c", "short")]):
        kids.append(f'<rect x="{x}" y="124" width="66" height="70" rx="12" fill="#bfe3f7" {THIN}/>'
                    f'<clipPath id="win{i}"><rect x="{x}" y="124" width="66" height="70" rx="12"/></clipPath>'
                    f'<g clip-path="url(#win{i})">{kid_head(x + 33, 172, 26, hair, style)}</g>'
                    f'<rect x="{x}" y="124" width="66" height="70" rx="12" fill="none" {THIN}/>')
    wave = stick("M118 150 L128 128", 9, SKIN) + hand(129, 124, 8)
    emblem = (f'<circle cx="180" cy="270" r="0" fill="none"/>'
              + sparkle(176, 270, 0.9, "#ffffff"))
    wheels = "".join(f'<circle cx="{x}" cy="302" r="34" fill="#5f6475" {LINE}/><circle cx="{x}" cy="302" r="13" fill="#dfe6ee" {THIN}/>'
                     for x in (112, 286))
    return (shadow(200, 340, 170, 10) + body + "".join(kids) + wave + emblem + wheels
            + sparkle(60, 60, 0.7) + sparkle(352, 70, 0.6, "#f48f9b"))


def frogman():
    """蛙人: a diver in a wetsuit with a mask, air tank and big flippers, swimming among bubbles."""
    water = '<rect x="30" y="50" width="340" height="300" rx="40" fill="#cfeaf8"/>'
    weed = (f'<path d="M70 350 q-16 -40 6 -70 q-20 -30 0 -60" fill="none" stroke="#7cc36c" stroke-width="10" stroke-linecap="round"/>'
            '<path d="M330 350 q14 -30 -4 -56" fill="none" stroke="#8fd07d" stroke-width="10" stroke-linecap="round"/>')
    tank = ('<g transform="translate(196,152) rotate(-6)">'
            f'<rect x="-70" y="-20" width="140" height="40" rx="20" fill="#f6c453" {LINE}/>'
            f'<rect x="66" y="-10" width="16" height="20" rx="4" fill="#b9c2cc" {THIN}/>'
            '</g>')
    legs = (stick("M140 196 L86 160", 26, "#3d4f7a") + stick("M140 206 L84 232", 26, "#3d4f7a")
            + f'<path d="M86 160 L34 110 Q46 98 70 110 L100 146 Z" fill="#f29a5a" {LINE}/>'
            + f'<path d="M84 232 L30 260 Q32 280 58 274 L96 246 Z" fill="#f29a5a" {LINE}/>')
    body = (f'<path d="M126 176 Q200 160 270 178 Q290 200 270 222 Q200 234 126 224 Q110 200 126 176 Z" fill="#3d4f7a" {LINE}/>'
            '<path d="M150 190 H250" stroke="#f6c453" stroke-width="6" stroke-linecap="round"/>')
    arm = stick("M258 214 L332 250", 18, "#3d4f7a") + hand(338, 254, 12)
    head = (f'<circle cx="300" cy="176" r="42" fill="#3d4f7a" {LINE}/>'
            f'<rect x="268" y="152" width="70" height="44" rx="18" fill="#9fd7ef" {LINE}/>'
            f'<rect x="276" y="158" width="54" height="32" rx="14" fill="{SKIN}"/>'
            + face(303, 170, 0.55)
            + '<path d="M282 160 q10 -4 18 0" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>'
            f'<path d="M262 160 V108 q0 -8 8 -8" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
            '<path d="M262 160 V108 q0 -8 8 -8" fill="none" stroke="#f29a5a" stroke-width="6" stroke-linecap="round"/>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#8fc3ea" stroke-width="3"/>'
                      for x, y, r in [(276, 82, 9), (296, 66, 6), (284, 46, 12), (180, 110, 5)])
    fish = (f'<g transform="translate(150,300)"><path d="M-26 0 q26 -24 52 0 q-26 24 -52 0 Z" fill="#f6a35a" {THIN}/>'
            f'<path d="M-24 0 l-16 -12 v24 Z" fill="#f6a35a" {THIN}/><circle cx="12" cy="-3" r="3" fill="{EYE}"/></g>')
    return water + weed + fish + tank + legs + body + arm + head + bubbles


def ferry():
    """渡輪: a ferry on the water, cars parked inside its open car deck, passengers waving upstairs."""
    water = ('<path d="M30 292 Q200 276 370 292 V344 Q370 368 344 368 H56 Q30 368 30 344 Z" fill="#8fc8ec"/>'
             '<path d="M44 322 q16 -10 32 0 t32 0 M230 336 q16 -10 32 0 t32 0 M140 352 q16 -10 32 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    hull = (f'<path d="M36 252 H364 L340 316 H66 Z" fill="#e8504a" {LINE}/>'
            '<path d="M48 276 H354" stroke="#ffffff" stroke-width="7"/>')
    deck = (f'<rect x="46" y="172" width="308" height="82" rx="6" fill="#ffffff" {LINE}/>'
            f'<rect x="62" y="186" width="212" height="62" rx="4" fill="#6b6f80" {THIN}/>')

    def car(x, color):
        return (f'<path d="M{x} 244 v-18 q0 -8 8 -10 l12 -16 q4 -4 10 -4 h30 q6 0 10 4 l12 16 q8 2 8 10 v18 Z" fill="{color}" {THIN}/>'
                f'<path d="M{x + 22} 214 l8 -10 h26 l8 10 Z" fill="#bfe3f7"/>'
                f'<circle cx="{x + 20}" cy="244" r="8" fill="#3d3f4a"/><circle cx="{x + 72}" cy="244" r="8" fill="#3d3f4a"/>')
    cars = car(72, "#f6c453") + car(172, "#7cc36c")
    ramp = f'<path d="M354 254 L388 290 L376 300 L346 268 Z" fill="#c9cfd8" {THIN}/>'
    cabin = (f'<rect x="96" y="110" width="220" height="64" rx="10" fill="#ffffff" {LINE}/>'
             f'<path d="M84 110 H328" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
             '<path d="M84 110 H328" stroke="#5b8fd6" stroke-width="8" stroke-linecap="round"/>'
             f'<rect x="282" y="186" width="56" height="40" rx="6" fill="#bfe3f7" {THIN}/>')
    heads = "".join(f'<circle cx="{x}" cy="146" r="22" fill="#bfe3f7" {THIN}/>' for x in (130, 180, 230, 280))
    heads += "".join(kid_head(x, 150, 14, h) for x, h in [(130, "#3d2b22"), (180, "#a86a3c"), (280, "#7a5238")])
    funnel = (f'<path d="M180 110 L186 62 H226 L232 110 Z" fill="#f6c453" {LINE}/>'
              '<path d="M184 78 H228" stroke="#e8504a" stroke-width="10"/>'
              '<circle cx="230" cy="44" r="10" fill="#e9e3dc"/><circle cx="250" cy="32" r="13" fill="#e9e3dc"/>')
    return water + funnel + hull + deck + cars + ramp + cabin + heads + sparkle(60, 70, 0.7)


def bamboo_tube():
    """竹筒: a thick green bamboo tube with a node ring, filled with steaming sticky rice."""
    leaf = (f'<path d="M262 300 q60 -10 98 -60 q-60 0 -98 60 Z" fill="#8fd07d" {LINE}/>'
            '<path d="M268 296 L350 246" stroke="#6aa95a" stroke-width="4"/>')
    tube = (f'<rect x="120" y="120" width="160" height="232" rx="14" fill="#8fcf7a" {LINE}/>'
            '<path d="M146 136 V340" stroke="#b5e3a0" stroke-width="12" stroke-linecap="round"/>'
            '<path d="M252 140 V340 M232 150 V330" stroke="#72b35f" stroke-width="5" stroke-linecap="round"/>'
            f'<rect x="112" y="286" width="176" height="20" rx="10" fill="#76b864" {LINE}/>'
            '<path d="M128 292 H272" stroke="#a6d98f" stroke-width="4" stroke-linecap="round"/>')
    rim = (f'<ellipse cx="200" cy="120" rx="80" ry="24" fill="#e2efb8" {LINE}/>'
           '<ellipse cx="200" cy="120" rx="66" ry="17" fill="#ffffff"/>')
    rice = (f'<path d="M136 122 q-6 -22 20 -26 q10 -18 30 -10 q16 -16 34 -4 q24 -6 30 16 q16 8 10 24 q-60 18 -124 0 Z" fill="#ffffff" {THIN}/>'
            + "".join(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="4" fill="#ffffff" stroke="#e5dcd2" stroke-width="2" transform="rotate({r} {x} {y})"/>'
                      for x, y, r in [(160, 104, 20), (184, 96, -10), (212, 100, 30), (236, 108, -20), (198, 114, 0)])
            + '<ellipse cx="176" cy="114" rx="7" ry="5" fill="#a8553f"/><ellipse cx="228" cy="96" rx="7" ry="5" fill="#a8553f"/>'
            '<ellipse cx="206" cy="86" rx="6" ry="4" fill="#e2b57a"/>')
    steam = ('<path d="M170 70 q-12 -16 0 -30 q12 -14 0 -28" fill="none" stroke="#e0cfc2" stroke-width="6" stroke-linecap="round"/>'
             '<path d="M232 66 q-10 -14 0 -26" fill="none" stroke="#e0cfc2" stroke-width="6" stroke-linecap="round"/>')
    return (shadow(200, 356, 110, 9) + steam + leaf + tube + rim + rice + face(200, 220, 0.9)
            + sparkle(70, 100, 0.8) + sparkle(330, 120, 0.6, "#8fd07d"))


def bamboo_forest():
    """竹林: a whole forest of tall bamboo, rows fading into the distance, a path winding through."""
    ground = (f'<path d="M30 300 Q200 280 370 300 V340 Q370 366 344 366 H56 Q30 366 30 340 Z" fill="#cfe8a8"/>'
              '<path d="M170 366 Q200 330 190 300 Q186 290 206 286 Q214 300 222 330 Q230 356 260 366 Z" fill="#f3dfb6"/>')

    def stalk(x, top, w, color, node, bottom=300):
        nodes = "".join(f'<path d="M{x - w / 2} {y} h{w}" stroke="{node}" stroke-width="{max(2, w / 6):.0f}"/>'
                        for y in range(int(top) + 40, bottom - 10, 46))
        return f'<rect x="{x - w / 2}" y="{top}" width="{w}" height="{bottom - top}" rx="{w / 3:.1f}" fill="{color}"/>' + nodes

    back = "".join(stalk(x, 48, 10, "#d9efc6", "#c2e0a8", 292) for x in range(52, 360, 22))
    mid = "".join(stalk(x, 40, 16, "#a6d98f", "#86c070", 300) for x in (74, 130, 160, 238, 270, 330))
    front = ""
    for x, w in [(56, 30), (110, 26), (296, 28), (350, 30)]:
        front += (f'<rect x="{x - w / 2}" y="36" width="{w}" height="{330 - 36}" rx="8" fill="#6fbf5a" {LINE}/>'
                  + "".join(f'<path d="M{x - w / 2 - 3} {y} h{w + 6}" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
                            for y in range(90, 330, 62))
                  + f'<path d="M{x - w / 4} 50 V320" stroke="#a8e08f" stroke-width="5" stroke-linecap="round"/>')

    def leaves(x, y, flip=1):
        return "".join(
            f'<path transform="translate({x},{y}) rotate({a * flip})" d="M0 0 q20 -10 54 -2 q-30 12 -54 2 Z" fill="#7cc36c" {THIN}/>'
            for a in (-30, 0, 24))
    lv = "".join(leaves(x, y, f) for x, y, f in [(70, 120, 1), (100, 190, -1), (118, 96, 1), (296, 110, -1), (306, 180, -1),
                                                    (350, 140, 1), (340, 230, -1), (124, 256, 1), (58, 240, -1)])
    canopy = "".join(f'<path d="{fluff(x, y, rx, ry, n=9, bump=.18)}" fill="{c}" {THIN}/>'
                     for x, y, rx, ry, c in [(70, 44, 60, 26, "#8fd07d"), (200, 40, 70, 22, "#b5e3a0"), (330, 44, 60, 26, "#8fd07d")])
    return ground + back + mid + front + canopy + lv + sparkle(200, 110, 0.8) + sparkle(250, 160, 0.6, "#ffffff")


def pitcher_plant():
    """豬籠草: a pitcher plant: green leaves with tendrils holding red-rimmed pitcher cups with lids, a fly nearby."""
    def pitcher(x, y, s, body, spot):
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<path d="M-34 -56 Q-50 30 -8 66 Q0 72 8 66 Q50 30 34 -56 Z" fill="{body}" {LINE}/>'
                + "".join(f'<circle cx="{cx}" cy="{cy}" r="5" fill="{spot}"/>' for cx, cy in [(-16, 0), (10, 20), (-4, 40), (18, -14)])
                + '<path d="M-22 -30 q-6 40 6 74" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/>'
                f'<ellipse cx="0" cy="-58" rx="40" ry="14" fill="#d9506a" {LINE}/>'
                '<ellipse cx="0" cy="-58" rx="26" ry="7" fill="#7a2a3e"/>'
                f'<path d="M26 -66 Q60 -110 10 -116 Q-30 -112 -14 -76 Z" fill="#9fd07d" {LINE}/>'
                '</g>')
    vine = (f'<path d="M200 370 Q190 280 200 200 Q206 120 190 60" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
            '<path d="M200 370 Q190 280 200 200 Q206 120 190 60" fill="none" stroke="#6fae5a" stroke-width="6" stroke-linecap="round"/>')
    leaves = (f'<path d="M198 260 Q140 230 80 250 Q140 290 198 270 Z" fill="#8fd07d" {LINE}/>'
              f'<path d="M202 170 Q260 140 320 156 Q262 196 202 180 Z" fill="#8fd07d" {LINE}/>'
              f'<path d="M196 100 Q150 70 104 84 Q150 120 196 110 Z" fill="#a6d98f" {LINE}/>')
    tendrils = (f'<path d="M82 250 q-30 6 -16 40" fill="none" {THIN}/>'
                f'<path d="M318 156 q30 6 10 46" fill="none" {THIN}/>'
                f'<path d="M106 84 q-24 0 -18 30" fill="none" {THIN}/>')
    pots = (pitcher(84, 340 - 30, 0.85, "#a6d36f", "#d9506a") + pitcher(316, 268, 0.8, "#e88a7a", "#b8405a")
            + pitcher(96, 160, 0.55, "#b9dc84", "#d9506a"))
    fly = (f'<g transform="translate(300,92)">'
           f'<ellipse cx="-8" cy="-10" rx="12" ry="8" fill="#e6f3fb" {THIN} transform="rotate(-30 -8 -10)"/>'
           f'<ellipse cx="8" cy="-10" rx="12" ry="8" fill="#e6f3fb" {THIN} transform="rotate(30 8 -10)"/>'
           f'<ellipse cx="0" cy="4" rx="10" ry="13" fill="#5f6475" {THIN}/><circle cx="0" cy="-10" r="7" fill="#5f6475"/>'
           '<circle cx="-3" cy="-11" r="2" fill="#fff"/><circle cx="3" cy="-11" r="2" fill="#fff"/></g>'
           '<path d="M282 112 q-14 20 2 30" fill="none" stroke="#c9b8a6" stroke-width="3" stroke-dasharray="4 6"/>')
    return (shadow(200, 366, 110, 8) + vine + leaves + tendrils + pots + face(84, 316, 0.55) + fly
            + sparkle(350, 330, 0.6))


def roller_coaster():
    """雲霄飛車: a red roller coaster with a big hill and a loop, a car of cheering kids at the top."""
    track = "M28 330 C70 330 90 110 150 110 C214 110 210 300 262 300 C330 300 340 170 290 160 C240 150 236 250 300 260 C340 266 360 300 372 300"
    posts = "".join(f'<path d="M{x} {y} V352" stroke="#f6c453" stroke-width="7"/>'
                    for x, y in [(80, 260), (110, 156), (150, 116), (190, 160), (226, 268), (262, 300), (330, 268)])
    rails = (f'<path d="{track}" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
             f'<path d="{track}" fill="none" stroke="#e8504a" stroke-width="12" stroke-linecap="round"/>'
             f'<path d="{track}" fill="none" stroke="#ffffff" stroke-width="3" stroke-dasharray="6 10"/>')
    ground = f'<path d="M30 352 H370" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'

    def car(x, y, ang, color, hair, style):
        return (f'<g transform="translate({x},{y}) rotate({ang})">'
                + stick("M-12 -26 L-34 -58", 7, SKIN) + stick("M12 -26 L34 -58", 7, SKIN)
                + hand(-35, -61, 7) + hand(35, -61, 7)
                + kid_head(0, -36, 20, hair, style, mouth="open")
                + f'<path d="M-30 -22 H30 Q34 -22 34 -14 V4 Q34 10 28 10 H-28 Q-34 10 -34 4 V-14 Q-34 -22 -30 -22 Z" fill="{color}" {LINE}/>'
                + '</g>')
    cars = (car(100, 140, -28, "#5b8fd6", "#3d2b22", "pigtails") + car(152, 104, 0, "#f6c453", "#7a5238", "short")
            + car(204, 124, 28, "#7cc36c", "#a86a3c", "short"))
    return (shadow(200, 356, 170, 8) + posts + ground + rails + cars
            + sparkle(60, 70, 0.8) + sparkle(320, 70, 0.7, "#f48f9b") + sparkle(260, 200, 0.5, "#8fc3ea"))


def sneakers():
    """運動鞋: a pair of sporty running shoes with laces and thick tread soles, speed lines behind."""
    def shoe(tx, ty, s, upper, accent):
        return (f'<g transform="translate({tx},{ty}) scale({s})">'
                f'<path d="M-150 30 V54 Q-150 70 -134 70 H132 Q156 70 156 50 Q156 30 140 30 Z" fill="#ffffff" {LINE}/>'
                '<path d="M-130 56 h20 M-96 56 h20 M-62 56 h20 M-28 56 h20 M6 56 h20 M40 56 h20 M74 56 h20 M108 56 h20" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>'
                f'<path d="M-146 32 Q-152 -40 -120 -66 Q-96 -76 -70 -62 L-40 -40 Q20 -30 70 -14 Q140 6 146 32 Z" fill="{upper}" {LINE}/>'
                f'<path d="M-128 -58 Q-98 -40 -70 -60 Q-98 -74 -128 -58 Z" fill="#5f6475" {THIN}/>'
                f'<path d="M-140 10 Q-60 -10 10 18 Q60 34 120 20" fill="none" stroke="{accent}" stroke-width="12" stroke-linecap="round"/>'
                f'<path d="M80 -6 Q120 4 140 26 L90 26 Q76 10 80 -6 Z" fill="{accent}" opacity=".9"/>'
                + "".join(f'<path d="M{x} {y} l22 14 M{x + 22} {y} l-22 14" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>'
                          for x, y in [(-60, -50), (-30, -40), (0, -32)])
                + f'<path d="M-150 -10 q-16 -10 -10 -30" fill="none" stroke="{accent}" stroke-width="10" stroke-linecap="round"/>'
                + '</g>')
    speed = ('<path d="M30 150 H80 M22 190 H66 M36 290 H70" stroke="#c9b8a6" stroke-width="7" stroke-linecap="round"/>'
             '<circle cx="74" cy="330" r="12" fill="#efe3d6"/><circle cx="52" cy="318" r="8" fill="#efe3d6"/>')
    return (shadow(212, 356, 150, 10) + speed + shoe(232, 170, 0.8, "#8fc3ea", "#f6c453")
            + shoe(206, 270, 0.92, "#f2716a", "#ffffff") + sparkle(340, 60, 0.7) + sparkle(110, 70, 0.6, "#8fc3ea"))


def rain():
    """雨: big raindrops pouring down in slanted streaks, splashing into a puddle with ripples."""
    streaks = "".join(f'<path d="M{x} {y} l-14 34" stroke="#a9d4f2" stroke-width="5" stroke-linecap="round"/>'
                      for x, y in [(70, 40), (130, 70), (200, 40), (270, 60), (340, 46), (100, 140), (170, 120),
                                   (240, 140), (320, 130), (60, 210), (300, 210), (150, 200)])

    def drop(x, y, s):
        return (f'<path transform="translate({x},{y}) scale({s})" d="M0 -40 Q30 0 30 18 A30 30 0 0 1 -30 18 Q-30 0 0 -40 Z" fill="#7cbde8" {LINE}/>'
                f'<path transform="translate({x},{y}) scale({s})" d="M-14 10 q0 -12 8 -20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    drops = drop(110, 100, 0.9) + drop(260, 120, 1.0) + drop(190, 200, 1.25) + drop(320, 220, 0.7) + drop(80, 240, 0.7)
    puddle = (f'<ellipse cx="200" cy="320" rx="160" ry="38" fill="#bfe3f7" {LINE}/>'
              '<ellipse cx="190" cy="318" rx="70" ry="14" fill="none" stroke="#fff" stroke-width="5"/>'
              '<ellipse cx="190" cy="318" rx="34" ry="7" fill="none" stroke="#fff" stroke-width="4"/>'
              '<ellipse cx="300" cy="326" rx="30" ry="7" fill="none" stroke="#fff" stroke-width="4"/>')
    splash = ('<path d="M174 302 l-10 -22 M190 298 v-26 M206 302 l10 -22" stroke="#7cbde8" stroke-width="6" stroke-linecap="round"/>'
              '<circle cx="160" cy="272" r="5" fill="#7cbde8"/><circle cx="220" cy="272" r="5" fill="#7cbde8"/>'
              '<path d="M292 314 l-6 -14 M308 314 l6 -14" stroke="#7cbde8" stroke-width="5" stroke-linecap="round"/>')
    return streaks + puddle + splash + drops + face(190, 218, 0.8)


def fisherman():
    """漁夫: a fisherman in a bucket hat and green overalls holding up a big fish, a net of fish in the other hand."""
    net = (f'<path d="M84 246 Q60 300 80 340 Q110 356 132 336 Q146 296 118 246 Z" fill="#fff4e0" {THIN}/>'
           '<path d="M86 260 L132 330 M100 250 L136 300 M76 290 L112 344 M118 254 L82 320 M128 280 L94 346 M106 250 L74 300" stroke="#c9a58a" stroke-width="3"/>'
           f'<g transform="translate(106,312)"><path d="M-14 0 q14 -14 28 0 q-14 14 -28 0 Z" fill="#8fc3ea" {THIN}/></g>')
    legs = (f'<rect x="160" y="290" width="34" height="58" rx="8" fill="#5f9a6a" {LINE}/>'
            f'<rect x="206" y="290" width="34" height="58" rx="8" fill="#5f9a6a" {LINE}/>'
            f'<path d="M154 344 h44 v18 h-48 Z M202 344 h44 l4 18 h-48 Z" fill="#4b4a63" {THIN}/>')
    body = (f'<path d="M150 206 Q200 190 250 206 L256 300 H144 Z" fill="#dbe9f6" {LINE}/>'
            '<path d="M150 232 H250 M148 258 H252 M146 284 H254" stroke="#8fb7de" stroke-width="5"/>'
            f'<path d="M156 250 H244 V304 H156 Z" fill="#6fae7a" {LINE}/>'
            '<path d="M166 250 L170 206 M234 250 L230 206" stroke="#6fae7a" stroke-width="9" stroke-linecap="round"/>'
            f'<rect x="184" y="262" width="32" height="22" rx="4" fill="#5f9a6a" {THIN}/>')
    arms = (stick("M156 222 Q120 232 112 248", 18, "#dbe9f6") + hand(108, 250, 12)
            + stick("M244 222 Q276 196 290 150", 18, "#dbe9f6") + hand(292, 146, 12))
    fish = ('<g transform="translate(316,110) rotate(-70)">'
            f'<path d="M-56 0 Q-10 -40 46 -6 L74 -30 Q68 0 74 30 L46 6 Q-10 40 -56 0 Z" fill="#f6a35a" {LINE}/>'
            '<path d="M-10 -18 q8 18 0 36" fill="none" stroke="#e07f3a" stroke-width="4"/>'
            f'<circle cx="-34" cy="-6" r="6" fill="#fff" {THIN}/><circle cx="-34" cy="-6" r="2.5" fill="{EYE}"/>'
            '</g>')
    head = kid_head(200, 160, 46, hair="#7a5238")
    hat = (f'<path d="M150 136 Q150 92 200 90 Q250 92 250 136 Z" fill="#c9b07a" {LINE}/>'
           f'<path d="M136 138 Q200 120 264 138 Q268 150 256 150 Q200 136 144 150 Q132 150 136 138 Z" fill="#b39a62" {LINE}/>')
    return (shadow(200, 364, 110, 9) + net + legs + body + arms + head + hat + fish
            + sparkle(70, 90, 0.7) + sparkle(352, 250, 0.6, "#8fc3ea"))


def fishing_boat():
    """漁船: a small blue fishing boat with a cabin, a net hanging from its boom, buoys and a fish jumping."""
    water = ('<path d="M30 290 Q200 274 370 290 V344 Q370 368 344 368 H56 Q30 368 30 344 Z" fill="#8fc8ec"/>'
             '<path d="M48 322 q16 -10 32 0 t32 0 M250 340 q16 -10 32 0 t32 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    mast = (stick("M150 260 V66", 10, "#c48a5a") + stick("M150 96 L322 150", 8, "#c48a5a"))
    net = (f'<path d="M300 144 Q330 200 300 250 Q270 258 258 230 Q262 180 290 142 Z" fill="#fff4e0" {THIN}/>'
           '<path d="M266 168 L314 236 M276 154 L320 210 M262 200 L300 252 M296 146 L266 226 M312 170 L280 250" stroke="#c9a58a" stroke-width="3"/>'
           '<g transform="translate(290,222)"><path d="M-14 0 q14 -12 28 0 q-14 12 -28 0 Z" fill="#f6a35a" stroke="#8a6a55" stroke-width="2.5"/></g>'
           '<g transform="translate(284,190)"><path d="M-12 0 q12 -10 24 0 q-12 10 -24 0 Z" fill="#8fc3ea" stroke="#8a6a55" stroke-width="2.5"/></g>'
           f'<path d="M322 150 L300 144" {THIN}/>')
    flags = (f'<path d="M150 70 L196 84 L150 98 Z" fill="#e8504a" {THIN}/>')
    cabin = (f'<rect x="70" y="182" width="88" height="80" rx="8" fill="#ffffff" {LINE}/>'
             f'<path d="M62 186 H166" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
             '<path d="M62 186 H166" stroke="#e8504a" stroke-width="8" stroke-linecap="round"/>'
             f'<rect x="84" y="200" width="28" height="26" rx="5" fill="#bfe3f7" {THIN}/>'
             f'<rect x="120" y="200" width="28" height="26" rx="5" fill="#bfe3f7" {THIN}/>')
    hull = (f'<path d="M40 252 H360 Q352 300 316 316 H84 Q52 304 40 252 Z" fill="#5b8fd6" {LINE}/>'
            '<path d="M50 272 H350" stroke="#ffffff" stroke-width="7"/>')
    buoys = "".join(f'<circle cx="{x}" cy="262" r="11" fill="{c}" {THIN}/>' for x, c in [(200, "#f6a35a"), (232, "#f6c453"), (264, "#f6a35a")])
    jump = ('<g transform="translate(340,286) rotate(-40)">'
            f'<path d="M-20 0 q20 -18 40 0 q-20 18 -40 0 Z" fill="#f6a35a" {THIN}/>'
            f'<path d="M-18 0 l-12 -10 v20 Z" fill="#f6a35a" {THIN}/></g>')
    return water + mast + flags + net + cabin + hull + buoys + face(200, 292, 0.6) + jump + sparkle(300, 70, 0.7)


def mandarin_ducks():
    """鴛鴦: a pair of mandarin ducks facing each other on the water, the colourful drake and the grey-brown hen."""
    body = ('M-92 10 Q-100 -30 -60 -36 Q-20 -42 6 -36 Q10 -84 50 -84 Q86 -82 88 -48 L114 -40 L88 -28 '
            'Q80 -8 60 -2 Q72 40 20 46 L-62 46 Q-96 42 -92 10 Z')
    water = (f'<ellipse cx="200" cy="318" rx="170" ry="40" fill="#bfe3f7"/>'
             '<path d="M60 318 q20 -10 40 0 t40 0 M250 324 q20 -10 40 0 t40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    drake = ('<g transform="translate(108,262) scale(.95)">'
             f'<path d="M-56 -30 Q-46 -110 -6 -44 Z" fill="#f29a3a" {LINE}/>'
             '<path d="M-44 -40 L-30 -88 M-34 -40 L-20 -76" stroke="#e07f2a" stroke-width="4" stroke-linecap="round"/>'
             f'<path d="{body}" fill="#e9b886" {LINE}/>'
             '<path d="M20 -30 Q70 -10 60 0 Q72 40 20 46 Q40 10 20 -30 Z" fill="#8e5aa8"/>'
             '<path d="M10 -6 v40 M18 -8 v44" stroke="#ffffff" stroke-width="4"/>'
             '<path d="M-80 14 q30 -6 54 6" fill="none" stroke="#c48a5a" stroke-width="5" stroke-linecap="round"/>'
             '<path d="M8 -38 Q10 -84 50 -84 Q80 -82 86 -58 Q50 -72 8 -38 Z" fill="#4f8f6a"/>'
             '<path d="M40 -62 Q20 -70 4 -52 Q24 -58 40 -50 Z" fill="#ffffff"/>'
             '<path d="M44 -44 q30 0 40 14 q-20 16 -50 4 Z" fill="#f29a3a"/>'
             f'<path d="M86 -50 L118 -42 L86 -32 Z" fill="#e8504a" {THIN}/>'
             f'<circle cx="62" cy="-58" r="6.5" fill="{EYE}"/><circle cx="64" cy="-60" r="2.2" fill="#fff"/>'
             f'<path d="{body}" fill="none" {LINE}/>'
             '</g>')
    hen = ('<g transform="translate(296,268) scale(-.86,.86)">'
           f'<path d="{body}" fill="#b8a28c" {LINE}/>'
           '<path d="M-70 20 q30 -10 60 4 M-60 0 q20 -6 40 2" fill="none" stroke="#9a8470" stroke-width="5" stroke-linecap="round"/>'
           '<circle cx="62" cy="-54" r="11" fill="#ffffff"/>'
           '<path d="M70 -54 Q86 -50 92 -40" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>'
           f'<path d="M88 -48 L114 -40 L88 -28 Z" fill="#9a8f86" {THIN}/>'
           f'<circle cx="62" cy="-54" r="6" fill="{EYE}"/><circle cx="60" cy="-56" r="2" fill="#fff"/>'
           f'<path d="{body}" fill="none" {LINE}/>'
           '</g>')
    heart = '<path d="M200 120 c-10 -20 -40 -14 -34 10 c4 14 24 24 34 34 c10 -10 30 -20 34 -34 c6 -24 -24 -30 -34 -10 Z" fill="#f48f9b" stroke="#8a6a55" stroke-width="3.5"/>'
    return water + drake + hen + heart + sparkle(70, 80, 0.7) + sparkle(330, 90, 0.7, "#f48f9b")


def yard():
    """院子: a green yard in front of a house, a low wooden fence around it, a tree, flowers and a swing."""
    grass = f'<path d="M30 236 Q200 214 370 236 V340 Q370 366 344 366 H56 Q30 366 30 340 Z" fill="#b9e08f" {LINE}/>'
    house = (f'<rect x="58" y="138" width="130" height="104" fill="#fff1d6" {LINE}/>'
             f'<path d="M40 146 L123 76 L206 146 Z" fill="#ee7a64" {LINE}/>'
             f'<rect x="108" y="180" width="34" height="62" rx="6" fill="#c98d5e" {THIN}/>'
             f'<rect x="70" y="166" width="28" height="26" rx="4" fill="#bfe3f7" {THIN}/>'
             f'<rect x="152" y="166" width="28" height="26" rx="4" fill="#bfe3f7" {THIN}/>')
    path = '<path d="M112 244 Q140 300 120 366 H170 Q180 300 142 244 Z" fill="#f3dfb6"/>'
    tree = (f'<rect x="286" y="160" width="22" height="100" rx="6" fill="#b98457" {LINE}/>'
            f'<path d="{fluff(296, 124, 62, 54, n=10, bump=.14)}" fill="#7cc36c" {LINE}/>'
            '<circle cx="270" cy="110" r="7" fill="#e8504a"/><circle cx="316" cy="140" r="7" fill="#e8504a"/>')
    swing = (f'<path d="M262 186 H340" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
             f'<path d="M282 186 L276 246 M324 186 L330 246" stroke="{INK}" stroke-width="3.5"/>'
             f'<rect x="266" y="244" width="72" height="10" rx="4" fill="#f6c453" {THIN}/>')
    fence = (f'<path d="M30 300 H370 M30 326 H370" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
             '<path d="M30 300 H370 M30 326 H370" stroke="#d9a877" stroke-width="9" stroke-linecap="round"/>'
             + "".join(f'<rect x="{x - 8}" y="284" width="16" height="62" rx="5" fill="#c4935f" {THIN}/>'
                       for x in (44, 96, 200, 252, 304, 356)))
    flowers = "".join(f'<circle cx="{x}" cy="{y}" r="8" fill="{c}" {THIN}/><circle cx="{x}" cy="{y}" r="3" fill="#f6c453"/>'
                      for x, y, c in [(206, 262, "#f48f9b"), (230, 276, "#ffffff"), (66, 262, "#c9b8ea"), (250, 254, "#f48f9b")])
    ball = f'<circle cx="214" cy="356" r="0"/>'
    return (shadow(200, 366, 170, 6) + grass + house + path + tree + swing + flowers + fence + ball
            + sparkle(250, 60, 0.7) + sparkle(352, 60, 0.6, "#f48f9b"))


def swimsuit():
    """泳衣: a pink polka-dot one-piece swimsuit with a little ruffle skirt, water drops sparkling."""
    suit = ('M146 96 Q152 90 160 94 L174 132 Q200 146 226 132 L240 94 Q248 90 254 96 L268 150 '
            'Q290 200 276 250 Q268 290 290 330 Q250 340 230 314 Q200 296 170 314 Q150 340 110 330 '
            'Q132 290 124 250 Q110 200 132 150 Z')
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="7" fill="#ffffff" opacity=".9"/>'
                   for x, y in [(150, 180), (200, 170), (250, 180), (172, 222), (228, 222), (150, 264), (200, 258), (250, 264), (200, 300)])
    ruffle = f'<path d="M122 246 Q200 270 278 246 L290 276 Q270 290 250 280 Q232 294 214 282 Q200 296 186 282 Q168 294 150 280 Q130 290 110 276 Z" fill="#fbd0dc" {LINE}/>'
    bow = (f'<path d="M200 148 l-22 -14 v28 Z M200 148 l22 -14 v28 Z" fill="#f6c453" {THIN}/>'
           f'<circle cx="200" cy="148" r="7" fill="#f6c453" {THIN}/>')
    drops = "".join(f'<path transform="translate({x},{y}) scale({s})" d="M0 -20 Q14 0 14 8 A14 14 0 0 1 -14 8 Q-14 0 0 -20 Z" fill="#8fc8ec" {THIN}/>'
                    for x, y, s in [(70, 140, 1), (330, 120, .8), (320, 300, .9), (82, 300, .7)])
    return (shadow(200, 352, 110, 8) + f'<path d="{suit}" fill="#f48fb0" {LINE}/>' + dots + ruffle + bow + drops
            + sparkle(80, 70, 0.7) + sparkle(330, 210, 0.6))


def universe():
    """宇宙: deep dark space full of planets, a ringed planet, a swirling galaxy and twinkling stars."""
    sky = f'<rect x="34" y="34" width="332" height="332" rx="50" fill="#2f3566" {LINE}/>'
    galaxy = ('<g transform="translate(110,110) rotate(-20)">'
              '<ellipse cx="0" cy="0" rx="58" ry="22" fill="#6b5fa6" opacity=".7"/>'
              '<path d="M-50 4 Q-20 -26 10 -6 Q30 10 50 -4" fill="none" stroke="#c9b8ea" stroke-width="6" stroke-linecap="round"/>'
              '<path d="M-40 -8 Q0 24 44 6" fill="none" stroke="#a993d6" stroke-width="5" stroke-linecap="round"/>'
              '<circle cx="0" cy="0" r="9" fill="#fff6c8"/></g>')
    saturn = (f'<circle cx="250" cy="210" r="58" fill="#f6c27a" {LINE}/>'
              '<path d="M200 196 Q250 186 300 200 M196 222 Q250 212 304 226" fill="none" stroke="#e8a456" stroke-width="7" stroke-linecap="round"/>'
              f'<ellipse cx="250" cy="214" rx="104" ry="24" fill="none" stroke="{INK}" stroke-width="16" transform="rotate(-14 250 214)"/>'
              '<ellipse cx="250" cy="214" rx="104" ry="24" fill="none" stroke="#f9e0a8" stroke-width="9" transform="rotate(-14 250 214)"/>'
              f'<path d="M192 210 A58 58 0 0 1 308 210" fill="#f6c27a" transform="rotate(-14 250 214)"/>'
              '<path d="M196 196 A58 58 0 0 1 304 196" fill="none" stroke="#e8a456" stroke-width="7" stroke-linecap="round" transform="rotate(-14 250 210)" opacity="0"/>')
    saturn = (f'<ellipse cx="250" cy="214" rx="104" ry="24" fill="none" stroke="{INK}" stroke-width="16" transform="rotate(-14 250 214)"/>'
              '<ellipse cx="250" cy="214" rx="104" ry="24" fill="none" stroke="#f9e0a8" stroke-width="9" transform="rotate(-14 250 214)"/>'
              f'<circle cx="250" cy="210" r="58" fill="#f6c27a" {LINE}/>'
              '<path d="M198 196 Q250 186 302 200 M196 224 Q250 214 304 228" fill="none" stroke="#e8a456" stroke-width="7" stroke-linecap="round"/>'
              f'<path d="M146 239 A104 24 -14 0 0 354 189" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round" transform="rotate(0)"/>'
              '<path d="M146 239 A104 24 -14 0 0 354 189" fill="none" stroke="#f9e0a8" stroke-width="9" stroke-linecap="round"/>'
              + face(250, 206, 0.75))
    earth = (f'<circle cx="104" cy="290" r="40" fill="#7cbde8" {LINE}/>'
             '<path d="M80 276 q14 -12 26 0 q6 14 -8 20 q-16 -2 -18 -20 Z M112 300 q14 -6 20 6 q-6 14 -20 8 Z" fill="#7cc36c"/>')
    red = f'<circle cx="318" cy="88" r="20" fill="#f2716a" {LINE}/><circle cx="312" cy="82" r="5" fill="#d95550"/>'
    moon = f'<circle cx="190" cy="320" r="14" fill="#e9e3dc" {THIN}/>'
    stars = "".join(sparkle(x, y, s, c) for x, y, s, c in [(200, 70, .7, "#ffd36b"), (330, 320, .8, "#ffd36b"),
                                                          (60, 200, .5, "#ffffff"), (170, 170, .45, "#ffffff"), (300, 130, .4, "#ffffff")])
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="2.5" fill="#ffffff"/>' for x, y in
                   [(70, 60), (150, 60), (240, 90), (350, 160), (140, 230), (60, 350), (260, 330), (340, 260), (190, 260)])
    return sky + dots + galaxy + red + earth + moon + saturn + stars


def wipers():
    """雨刷: the front of a car seen head-on, two wipers sweeping rain off the big windshield."""
    body = (f'<path d="M40 228 Q44 186 92 176 H308 Q356 186 360 228 V300 Q360 320 340 320 H60 Q40 320 40 300 Z" fill="#f2716a" {LINE}/>'
            f'<path d="M92 178 L124 70 Q130 56 146 56 H254 Q270 56 276 70 L308 178 Z" fill="#f2716a" {LINE}/>'
            f'<path d="M108 172 L134 82 Q138 72 150 72 H250 Q262 72 266 82 L292 172 Z" fill="#bfe3f7" {LINE}/>')
    wiped = ('<path d="M150 172 A62 62 0 0 1 120 120 L150 172 Z" fill="#dff1fb"/>'
             '<path d="M230 172 L200 100 A90 90 0 0 1 286 150 Z" fill="#e6f5fc"/>')
    drops = "".join(f'<path transform="translate({x},{y}) scale(.5)" d="M0 -20 Q14 0 14 8 A14 14 0 0 1 -14 8 Q-14 0 0 -20 Z" fill="#7cbde8"/>'
                    for x, y in [(160, 96), (184, 130), (230, 90), (140, 150), (250, 120), (176, 104)])
    arms = (f'<path d="M150 172 L118 112" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
            '<path d="M150 172 L118 112" stroke="#3d3f4a" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M230 172 L206 96" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
            '<path d="M230 172 L206 96" stroke="#3d3f4a" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M136 160 q-24 -30 -26 -60 M266 156 q-10 -40 -52 -66" fill="none" stroke="#ffffff" stroke-width="4" stroke-dasharray="6 8" stroke-linecap="round"/>')
    lights = (f'<circle cx="92" cy="240" r="24" fill="#fff6c8" {LINE}/><circle cx="308" cy="240" r="24" fill="#fff6c8" {LINE}/>'
              f'<rect x="150" y="232" width="100" height="36" rx="10" fill="#dfe6ee" {THIN}/>'
              '<path d="M164 244 H236 M164 256 H236" stroke="#a9b3bf" stroke-width="4"/>'
              f'<rect x="60" y="284" width="280" height="22" rx="8" fill="#dfe6ee" {THIN}/>')
    wheels = (f'<rect x="58" y="318" width="44" height="34" rx="8" fill="#3d3f4a" {THIN}/>'
              f'<rect x="298" y="318" width="44" height="34" rx="8" fill="#3d3f4a" {THIN}/>')
    rain = "".join(f'<path d="M{x} {y} l-8 20" stroke="#8fc3ea" stroke-width="4" stroke-linecap="round"/>'
                   for x, y in [(60, 60), (90, 120), (330, 70), (350, 130), (40, 150), (310, 40), (80, 40)])
    return shadow(200, 352, 160, 8) + rain + wheels + body + wiped + drops + arms + lights


def shower_cap():
    """浴帽: a child with a frilly pink shower cap on, soap bubbles floating around after the shower."""
    shoulders = (f'<path d="M110 370 Q112 300 200 296 Q288 300 290 370 Z" fill="#ffffff" {LINE}/>'
                 '<path d="M140 330 Q200 350 260 330" fill="none" stroke="#f9b7c6" stroke-width="6"/>')
    neck = f'<rect x="182" y="270" width="36" height="36" fill="{SKIN}" {THIN}/>'
    head = (f'<circle cx="200" cy="200" r="84" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="116" cy="216" rx="14" ry="20" fill="{SKIN}" {THIN}/>'
            f'<ellipse cx="284" cy="216" rx="14" ry="20" fill="{SKIN}" {THIN}/>'
            + face(200, 222, 1.05))
    cap = (f'<path d="M100 192 Q92 70 200 64 Q308 70 300 192 Z" fill="#f9b7c6" {LINE}/>'
           + "".join(f'<circle cx="{x}" cy="{y}" r="9" fill="#ffffff" opacity=".9"/>'
                     for x, y in [(150, 110), (200, 96), (250, 110), (130, 154), (178, 146), (226, 146), (272, 154)])
           + f'<path d="M92 186 ' + "".join(f"q{9.5} -14 19 0 " for _ in range(12)) + 'L320 204 ' + "".join(f"q-9.5 14 -19 0 " for _ in range(12)) + f'Z" fill="#fbd0dc" {LINE}/>'
           '<path d="M140 92 q30 -18 60 -18" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e6f5fc" stroke="#8fc3ea" stroke-width="3"/>'
                      f'<circle cx="{x - r / 3:.1f}" cy="{y - r / 3:.1f}" r="{r / 4:.1f}" fill="#fff"/>'
                      for x, y, r in [(56, 90, 18), (84, 44, 10), (344, 80, 22), (330, 300, 14), (62, 300, 12), (360, 210, 9)])
    return shoulders + neck + head + cap + bubbles


def fishing_net():
    """漁網: a big fishing net hauled up on a rope, bulging with fish, floats along its top edge."""
    rope = f'<path d="M200 30 V96" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>' \
           '<path d="M200 30 V96" stroke="#d9a877" stroke-width="5" stroke-linecap="round"/>'
    bag = 'M200 96 Q90 110 64 220 Q50 330 200 350 Q350 330 336 220 Q310 110 200 96 Z'
    clip = f'<defs><clipPath id="netclip"><path d="{bag}"/></clipPath></defs>'
    fish = []
    for x, y, a, c in [(150, 250, -20, "#f6a35a"), (240, 270, 15, "#8fc3ea"), (190, 310, 5, "#f6c453"),
                       (270, 210, -30, "#f48f9b"), (120, 300, 25, "#8fc3ea"), (210, 200, 10, "#f6a35a")]:
        fish.append(f'<g transform="translate({x},{y}) rotate({a})">'
                    f'<path d="M-36 0 Q0 -28 32 0 Q0 28 -36 0 Z" fill="{c}" {THIN}/>'
                    f'<path d="M30 0 L52 -16 V16 Z" fill="{c}" {THIN}/>'
                    f'<circle cx="-18" cy="-4" r="4" fill="{EYE}"/></g>')
    mesh = ('<g clip-path="url(#netclip)">'
            + "".join(f'<path d="M{x} 80 L{x + 260} 360" stroke="#8a6a55" stroke-width="3" opacity=".8"/>' for x in range(-200, 400, 28))
            + "".join(f'<path d="M{x} 80 L{x - 260} 360" stroke="#8a6a55" stroke-width="3" opacity=".8"/>' for x in range(0, 600, 28))
            + '</g>')
    netbg = f'<path d="{bag}" fill="#eef6f9" opacity=".6"/>'
    out = f'<path d="{bag}" fill="none" {LINE}/>'
    floats = "".join(f'<ellipse cx="{x}" cy="{y}" rx="13" ry="10" fill="{c}" {THIN}/>'
                     for x, y, c in [(120, 128, "#f6a35a"), (160, 108, "#f6c453"), (240, 108, "#f6a35a"), (280, 128, "#f6c453")])
    drips = "".join(f'<path transform="translate({x},{y}) scale(.45)" d="M0 -20 Q14 0 14 8 A14 14 0 0 1 -14 8 Q-14 0 0 -20 Z" fill="#7cbde8"/>'
                    for x, y in [(130, 370), (260, 372), (200, 380)])
    return (clip + shadow(200, 370, 120, 8) + rope + netbg + "".join(fish) + mesh + out + floats + drips
            + face(190, 304, 0.5) + sparkle(64, 70, 0.7) + sparkle(340, 80, 0.6, "#8fc3ea"))


def gardener():
    """園丁: a gardener in a sun hat and green apron watering a bed of flowers, pruning shears in the pocket."""
    flowers = ""
    for x, c in [(64, "#f48f9b"), (100, "#f6c453"), (136, "#c9b8ea")]:
        flowers += (f'<path d="M{x} 360 V300" stroke="#6fae5a" stroke-width="6"/>'
                    f'<path d="M{x} 330 q-16 -4 -18 -16 q14 0 18 16 Z" fill="#8fd07d"/>'
                    + "".join(f'<circle cx="{x + 11 * math.cos(a):.1f}" cy="{292 + 11 * math.sin(a):.1f}" r="9" fill="{c}" {THIN}/>'
                              for a in [i * math.pi * 2 / 5 for i in range(5)])
                    + f'<circle cx="{x}" cy="292" r="7" fill="#f6a35a"/>')
    bed = f'<path d="M40 356 Q100 340 160 356 V368 H40 Z" fill="#b98457" {THIN}/>'
    can = ('<g transform="translate(160,214) rotate(-18)">'
           f'<path d="M-20 -6 L-90 -40" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
           '<path d="M-20 -6 L-90 -40" stroke="#7cbde8" stroke-width="9" stroke-linecap="round"/>'
           f'<ellipse cx="-96" cy="-44" rx="12" ry="16" fill="#7cbde8" {THIN} transform="rotate(-30 -96 -44)"/>'
           f'<rect x="-24" y="-30" width="64" height="64" rx="10" fill="#7cbde8" {LINE}/>'
           f'<path d="M0 -30 Q10 -62 36 -30" fill="none" stroke="{INK}" stroke-width="7"/>'
           '</g>')
    water = "".join(f'<path d="M{x} {y} l-4 14" stroke="#7cbde8" stroke-width="5" stroke-linecap="round"/>'
                    for x, y in [(70, 210), (84, 230), (60, 240), (96, 250), (74, 262)])
    legs = (f'<rect x="210" y="286" width="30" height="62" rx="8" fill="#8a7a6a" {LINE}/>'
            f'<rect x="250" y="286" width="30" height="62" rx="8" fill="#8a7a6a" {LINE}/>'
            f'<path d="M204 344 h40 v16 h-44 Z M246 344 h40 l4 16 h-44 Z" fill="#5f9a6a" {THIN}/>')
    body = (f'<path d="M200 200 Q245 186 290 200 L298 296 H192 Z" fill="#fff4cc" {LINE}/>'
            f'<path d="M206 226 H284 L290 300 H200 Z" fill="#7cc36c" {LINE}/>'
            f'<rect x="222" y="252" width="46" height="30" rx="6" fill="#6fae5a" {THIN}/>'
            f'<path d="M236 252 l-6 -24 M250 252 l8 -24" stroke="#e8504a" stroke-width="6" stroke-linecap="round"/>')
    arms = (stick("M206 216 Q180 226 170 224", 18, "#fff4cc") + hand(166, 222, 12)
            + stick("M284 216 Q312 240 308 270", 18, "#fff4cc") + hand(306, 276, 12))
    head = kid_head(245, 152, 46, hair="#a86a3c")
    hat = (f'<ellipse cx="245" cy="122" rx="82" ry="18" fill="#f6d37a" {LINE}/>'
           f'<path d="M200 122 Q200 76 245 74 Q290 76 290 122 Z" fill="#f6d37a" {LINE}/>'
           '<path d="M202 108 Q245 118 288 108" fill="none" stroke="#7cc36c" stroke-width="10"/>'
           f'<circle cx="276" cy="104" r="9" fill="#f48f9b" {THIN}/>')
    return (shadow(220, 362, 160, 8) + bed + flowers + water + legs + body + arms + can + head + hat
            + sparkle(340, 60, 0.7) + sparkle(60, 120, 0.6, "#8fc3ea"))


def round_table():
    """圓桌: a big round wooden table seen from above at an angle, chairs all around and dishes in the middle."""
    def chair(x, y, s=1.0):
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<rect x="-28" y="-70" width="56" height="62" rx="12" fill="#e9b886" {LINE}/>'
                f'<rect x="-34" y="-12" width="68" height="20" rx="6" fill="#d9a877" {LINE}/>'
                '</g>')
    back = chair(120, 180, .8) + chair(200, 160, .8) + chair(280, 180, .8)
    leg = (f'<path d="M184 250 L176 350 H224 L216 250 Z" fill="#b98457" {LINE}/>'
           f'<ellipse cx="200" cy="350" rx="60" ry="12" fill="#b98457" {LINE}/>')
    top = (f'<ellipse cx="200" cy="236" rx="166" ry="70" fill="#c4935f" {LINE}/>'
           f'<ellipse cx="200" cy="226" rx="166" ry="70" fill="#e2b57a" {LINE}/>'
           '<ellipse cx="200" cy="226" rx="140" ry="56" fill="none" stroke="#d29e63" stroke-width="5"/>'
           f'<ellipse cx="200" cy="222" rx="66" ry="26" fill="#f5e6cf" {THIN}/>')
    dishes = (f'<ellipse cx="200" cy="216" rx="34" ry="13" fill="#ffffff" {THIN}/>'
              '<path d="M178 212 q22 -22 44 0 Z" fill="#f6a35a" stroke="#8a6a55" stroke-width="2.5"/>'
              + "".join(f'<ellipse cx="{x}" cy="{y}" rx="22" ry="9" fill="#ffffff" {THIN}/>'
                        f'<ellipse cx="{x}" cy="{y - 2}" rx="12" ry="4" fill="{c}"/>'
                        for x, y, c in [(100, 226, "#7cc36c"), (300, 226, "#f48f9b"), (150, 270, "#f6c453"), (250, 270, "#8fc3ea")]))
    front = chair(76, 330, .95) + chair(324, 330, .95)
    return shadow(200, 356, 170, 10) + back + leg + top + dishes + front + sparkle(60, 80, 0.7) + sparkle(340, 70, 0.6)


def jade():
    """玉: a round green jade disc pendant with a hole in the middle, hanging on a red cord with a tassel."""
    cord = (f'<path d="M150 40 Q140 90 200 112 Q260 90 250 40" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
            '<path d="M150 40 Q140 90 200 112 Q260 90 250 40" fill="none" stroke="#e04b4b" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M200 106 V132" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
            '<path d="M200 106 V132" stroke="#e04b4b" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M188 112 l12 -12 l12 12 l-12 12 Z" fill="#e04b4b" {THIN}/>')
    disc = (f'<path d="M200 132 A100 100 0 1 1 199.9 132 Z M200 210 A22 22 0 1 0 200.1 210 Z" fill="#6cc08a" fill-rule="evenodd" {LINE}/>'
            '<path d="M120 190 Q160 170 150 220 Q140 270 190 290 M250 150 Q290 200 250 230 Q220 250 260 300" fill="none" stroke="#a8e2bb" stroke-width="9" stroke-linecap="round" opacity=".8"/>'
            '<path d="M112 230 A88 88 0 0 1 170 150" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".7"/>'
            '<circle cx="200" cy="232" r="40" fill="none" stroke="#4f9e6c" stroke-width="5"/>'
            + "".join(f'<path transform="translate({200 + 72 * math.cos(a):.1f},{232 + 72 * math.sin(a):.1f}) rotate({math.degrees(a) + 90:.0f})" d="M-10 0 q0 -10 10 -10 q10 0 10 10 q0 6 -6 6" fill="none" stroke="#4f9e6c" stroke-width="4" stroke-linecap="round"/>'
                      for a in [i * math.pi / 3 + .5 for i in range(6)]))
    tassel = (f'<path d="M200 332 V346" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
              '<path d="M200 332 V346" stroke="#e04b4b" stroke-width="5" stroke-linecap="round"/>'
              f'<rect x="190" y="342" width="20" height="12" rx="4" fill="#f6c453" {THIN}/>'
              f'<path d="M190 354 L180 384 H220 L210 354 Z" fill="#e04b4b" {THIN}/>')
    return shadow(200, 388, 70, 6) + cord + tassel + disc + face(200, 296, 0.5) + sparkle(300, 160, 1.0, "#ffffff") + sparkle(80, 300, 0.7) + sparkle(320, 330, 0.6, "#7cc98f")


def scales():
    """魚鱗: a magnifying glass over a fish showing its shiny overlapping scales up close."""
    fish = ('<g transform="translate(160,250)">'
            f'<path d="M-130 0 Q-40 -90 80 -20 L130 -66 Q116 0 130 66 L80 20 Q-40 90 -130 0 Z" fill="#8fc3ea" {LINE}/>'
            f'<circle cx="-92" cy="-10" r="12" fill="#fff" {THIN}/><circle cx="-90" cy="-10" r="6" fill="{EYE}"/>'
            '<path d="M-60 -40 q14 40 0 80" fill="none" stroke="#6fa8d6" stroke-width="5"/>'
            '</g>')
    clip = '<defs><clipPath id="lens"><circle cx="232" cy="176" r="96"/></clipPath></defs>'
    rows = []
    for r_i, y in enumerate(range(80, 290, 26)):
        off = 0 if r_i % 2 == 0 else 20
        for x in range(120 + off, 360, 40):
            rows.append(f'<path d="M{x - 22} {y} A22 22 0 0 0 {x + 22} {y}" fill="{"#a9d4f2" if (x + y) % 3 else "#c4e3f8"}" stroke="#5f98c8" stroke-width="3.5"/>')
    lens = (f'<circle cx="232" cy="176" r="96" fill="#7fb7e2"/>'
            f'<g clip-path="url(#lens)">{"".join(rows)}</g>'
            '<path d="M170 120 q20 -26 56 -30" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".8"/>'
            f'<circle cx="232" cy="176" r="96" fill="none" stroke="{INK}" stroke-width="20"/>'
            '<circle cx="232" cy="176" r="96" fill="none" stroke="#f6c453" stroke-width="12"/>')
    handle = (f'<path d="M300 246 L356 320" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>'
              '<path d="M300 246 L356 320" stroke="#e46b6b" stroke-width="24" stroke-linecap="round"/>')
    return (clip + shadow(170, 344, 140, 8) + fish + handle + lens
            + sparkle(60, 80, 0.7) + sparkle(340, 60, 0.7, "#8fc3ea"))


def bait():
    """魚餌: a wiggly pink worm on a fishing hook dangling from the line, a fish swimming over for a bite."""
    water = '<rect x="30" y="40" width="340" height="320" rx="40" fill="#d8eefa"/>'
    line = f'<path d="M210 40 V160" stroke="{INK}" stroke-width="4"/>'
    hook = (f'<path d="M210 160 V250 Q210 290 180 290 Q152 290 152 262 L166 254" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
            '<path d="M210 160 V250 Q210 290 180 290 Q152 290 152 262 L166 254" fill="none" stroke="#c9cfd8" stroke-width="6" stroke-linecap="round"/>'
            f'<circle cx="210" cy="160" r="8" fill="#c9cfd8" {THIN}/>')
    worm = (f'<path d="M212 190 q34 10 28 34 q-6 22 -32 16 q-26 -6 -40 18 q-12 24 10 36" fill="none" stroke="{INK}" stroke-width="24" stroke-linecap="round"/>'
            '<path d="M212 190 q34 10 28 34 q-6 22 -32 16 q-26 -6 -40 18 q-12 24 10 36" fill="none" stroke="#f9a3b4" stroke-width="16" stroke-linecap="round"/>'
            '<path d="M228 204 l6 -6 M236 224 l8 0 M194 236 l-2 8" stroke="#e57a90" stroke-width="3" stroke-linecap="round"/>'
            + face(182, 290, 0.4))
    fish = ('<g transform="translate(300,256) scale(-1,1)">'
            f'<path d="M-56 0 Q-10 -46 44 -8 L72 -30 Q64 0 72 30 L44 8 Q-10 46 -56 0 Z" fill="#f6a35a" {LINE}/>'
            '<path d="M-6 -24 q10 24 0 48" fill="none" stroke="#e07f3a" stroke-width="4"/>'
            f'<circle cx="-30" cy="-8" r="9" fill="#fff" {THIN}/><circle cx="-31" cy="-8" r="4.5" fill="{EYE}"/>'
            f'<path d="M-56 2 q8 8 14 0" fill="none" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>'
            '</g>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#8fc3ea" stroke-width="3"/>'
                      for x, y, r in [(352, 210, 6), (340, 186, 9), (80, 120, 7), (100, 92, 5)])
    weed = '<path d="M70 360 q-14 -40 6 -70 q-18 -30 2 -56" fill="none" stroke="#7cc36c" stroke-width="10" stroke-linecap="round"/>'
    return water + weed + line + hook + worm + fish + bubbles


def bathroom():
    """浴室: a tiled bathroom with a shower head spraying water, a towel on the rail, a mat and a rubber duck."""
    room = (f'<rect x="40" y="40" width="320" height="300" rx="20" fill="#dff1fb" {LINE}/>'
            + "".join(f'<path d="M{x} 44 V280" stroke="#bcdcef" stroke-width="3"/>' for x in range(80, 360, 40))
            + "".join(f'<path d="M44 {y} H356" stroke="#bcdcef" stroke-width="3"/>' for y in range(80, 280, 40))
            + f'<path d="M42 280 H358 V320 Q358 338 340 338 H60 Q42 338 42 320 Z" fill="#c9cfd8" {THIN}/>')
    pipe = (f'<path d="M110 300 V90 Q110 70 130 70 H168" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
            '<path d="M110 300 V90 Q110 70 130 70 H168" fill="none" stroke="#dfe6ee" stroke-width="9" stroke-linecap="round"/>'
            f'<path d="M150 64 L196 74 L190 104 L140 92 Z" fill="#b9c2cc" {LINE}/>'
            f'<circle cx="110" cy="180" r="12" fill="#dfe6ee" {THIN}/>')
    spray = "".join(f'<path d="M{165 + i * 6} {100 + i * 1} l{-8 + i * 5} 140" stroke="#7cbde8" stroke-width="4" stroke-linecap="round" stroke-dasharray="14 10"/>'
                    for i in range(6))
    drain = f'<ellipse cx="190" cy="300" rx="20" ry="6" fill="#9aa4b0" {THIN}/>'
    rail = (f'<path d="M244 120 H340" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
            '<path d="M244 120 H340" stroke="#dfe6ee" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M256 116 H330 V214 Q330 222 322 222 H264 Q256 222 256 214 Z" fill="#f9b7c6" {LINE}/>'
            '<path d="M256 196 H330 M256 206 H330" stroke="#ffffff" stroke-width="5"/>')
    mat = f'<rect x="246" y="300" width="96" height="26" rx="8" fill="#a6d98f" {THIN}/>'
    duck = ('<g transform="translate(296,272)">'
            f'<path d="M-24 0 Q-26 24 0 24 Q26 24 24 4 Q20 -6 8 -4 Q14 -28 -2 -30 Q-20 -30 -16 -10 Q-24 -10 -24 0 Z" fill="#f6d34a" {THIN}/>'
            '<path d="M-16 -18 l-12 2 l10 6 Z" fill="#f29a3a"/><circle cx="-6" cy="-20" r="3" fill="#5a4436"/>'
            '</g>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#8fc3ea" stroke-width="3"/>'
                      for x, y, r in [(214, 150, 10), (232, 124, 7), (224, 190, 5)])
    return shadow(200, 352, 160, 8) + room + spray + pipe + drain + rail + mat + duck + bubbles


def ponytail():
    """馬尾: the back of a girl's head with a high ponytail tied with a pink scrunchie, swinging."""
    shoulders = (f'<path d="M100 372 Q104 300 200 290 Q296 300 300 372 Z" fill="#8fc3ea" {LINE}/>')
    neck = f'<rect x="178" y="250" width="44" height="50" fill="{SKIN}" {THIN}/>'
    head = (f'<ellipse cx="130" cy="200" rx="14" ry="22" fill="{SKIN}" {THIN}/>'
            f'<ellipse cx="270" cy="200" rx="14" ry="22" fill="{SKIN}" {THIN}/>'
            f'<circle cx="200" cy="180" r="82" fill="#6b4630" {LINE}/>'
            '<path d="M200 104 Q180 160 160 250 M200 104 Q224 170 244 252 M200 104 Q150 140 134 214 M200 104 Q256 140 266 214" fill="none" stroke="#8a5a3c" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M140 160 q20 -40 60 -54" fill="none" stroke="#a8764f" stroke-width="9" stroke-linecap="round" opacity=".8"/>')
    tail = (f'<path d="M206 98 Q290 70 316 120 Q340 180 300 240 Q290 200 278 170 Q262 130 214 120 Z" fill="#6b4630" {LINE}/>'
            '<path d="M232 100 Q290 100 306 160 M226 112 Q276 118 292 190" fill="none" stroke="#8a5a3c" stroke-width="5" stroke-linecap="round"/>')
    tie = (f'<path d="{fluff(204, 104, 24, 18, n=8, bump=.2)}" fill="#f48fb0" {LINE}/>'
           '<circle cx="204" cy="104" r="6" fill="#fbd0dc"/>')
    motion = ('<path d="M336 110 q14 30 4 64 M352 130 q8 20 0 40" fill="none" stroke="#c9b8a6" stroke-width="6" stroke-linecap="round"/>')
    return shoulders + neck + head + tail + tie + motion + sparkle(70, 80, 0.8, "#f48f9b") + sparkle(80, 300, 0.6)


def sandcastle():
    """沙堡: a sandcastle with towers and a little flag on the beach, a bucket and spade beside it, waves behind."""
    sea = ('<path d="M30 150 Q200 136 370 150 V210 Q200 196 30 210 Z" fill="#8fc8ec"/>'
           '<path d="M30 210 Q60 196 90 210 T150 210 T210 210 T270 210 T330 210 T370 210" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>')
    beach = '<path d="M30 206 Q200 194 370 206 V340 Q370 366 344 366 H56 Q30 366 30 340 Z" fill="#f8deaa"/>'
    sand = "#f2c27e"

    def tower(x, top, w):
        crenel = "".join(f'<rect x="{x - w / 2 + i * w / 3 + 2:.1f}" y="{top - 16}" width="{w / 3 - 8:.1f}" height="18" rx="3" fill="{sand}" {THIN}/>'
                         for i in range(3))
        return crenel + f'<rect x="{x - w / 2}" y="{top}" width="{w}" height="{330 - top}" rx="6" fill="{sand}" {LINE}/>'
    wall = f'<path d="M90 330 V250 H310 V330 Z" fill="{sand}" {LINE}/>'
    castle = (tower(100, 214, 60) + tower(300, 214, 60) + wall + tower(200, 150, 80)
              + f'<path d="M180 330 V286 Q200 266 220 286 V330 Z" fill="#c98d5e" {THIN}/>'
              + f'<rect x="188" y="176" width="24" height="30" rx="12" fill="#c98d5e" {THIN}/>'
              + '<path d="M70 300 H330" stroke="#e0aa62" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round"/>'
              + f'<path d="M200 134 V86" stroke="{INK}" stroke-width="5"/>'
              + f'<path d="M200 88 L236 100 L200 112 Z" fill="#e8504a" {THIN}/>')
    base = f'<ellipse cx="200" cy="334" rx="150" ry="14" fill="{sand}" {THIN}/>'
    bucket = (f'<path d="M298 296 L306 356 H356 L364 296 Z" fill="#f48f9b" {LINE}/>'
              f'<path d="M296 296 Q331 262 366 296" fill="none" stroke="{INK}" stroke-width="5"/>')
    spade = ('<g transform="translate(66,320) rotate(-30)">'
             f'<rect x="-5" y="-80" width="10" height="70" rx="4" fill="#7cbde8" {THIN}/>'
             f'<path d="M-20 -14 H20 Q18 20 0 28 Q-18 20 -20 -14 Z" fill="#7cbde8" {THIN}/></g>')
    shell = f'<path d="M140 356 q10 -20 20 0 Z" fill="#fbd0dc" {THIN}/>'
    return beach + sea + base + castle + face(200, 232, 0.8) + bucket + spade + shell + sparkle(80, 80, 0.8) + sparkle(330, 70, 0.6)


def eaves():
    """屋簷: close up under the edge of a tiled roof, rain dripping off the eaves, a cat staying dry underneath."""
    wall = (f'<path d="M60 150 H360 V350 Q360 366 344 366 H60 Z" fill="#fff1d6" {LINE}/>'
            f'<rect x="220" y="200" width="100" height="90" rx="8" fill="#bfe3f7" {LINE}/>'
            '<path d="M270 200 V290 M220 245 H320" stroke="#8a6a55" stroke-width="4"/>')
    under = f'<path d="M30 130 H370 V160 H30 Z" fill="#c98d5e" {LINE}/>' + "".join(
        f'<rect x="{x}" y="150" width="14" height="22" rx="3" fill="#b07548" {THIN}/>' for x in range(60, 360, 44))
    rows = "".join(f'<path d="M{-10 + (r % 2) * 16} {y} ' + "".join("q16 -16 32 0 " for _ in range(14)) + '" fill="none" stroke="#b9503f" stroke-width="5" stroke-linecap="round"/>'
                   for r, y in enumerate(range(58, 132, 18)))
    tiles = ('<defs><clipPath id="eaveroof"><path d="M80 34 H320 L378 134 H22 Z"/></clipPath></defs>'
             '<path d="M80 34 H320 L378 134 H22 Z" fill="#e07a5f"/>'
             f'<g clip-path="url(#eaveroof)">{rows}'
             + "".join(f'<path d="M{200 + (x - 200) * .62:.0f} 34 L{x} 134" stroke="#c9604a" stroke-width="7"/>' for x in range(52, 370, 34))
             + '</g>'
             f'<path d="M80 34 H320 L378 134 H22 Z" fill="none" {LINE}/>'
             + "".join(f'<circle cx="{x}" cy="134" r="14" fill="#c9604a" {THIN}/><circle cx="{x}" cy="134" r="5" fill="#e8907a"/>' for x in range(52, 370, 34)))
    drips = ""
    for x in range(52, 370, 34):
        drips += (f'<path d="M{x} 150 V{186 + (x % 3) * 30}" stroke="#7cbde8" stroke-width="4" stroke-dasharray="10 12" stroke-linecap="round"/>'
                  f'<path transform="translate({x},{200 + (x % 3) * 34}) scale(.45)" d="M0 -20 Q14 0 14 8 A14 14 0 0 1 -14 8 Q-14 0 0 -20 Z" fill="#7cbde8"/>')
    puddle = '<ellipse cx="120" cy="352" rx="70" ry="10" fill="#bfe3f7"/>'
    cat = ('<g transform="translate(130,330)">'
           f'<path d="M30 0 q40 -4 34 -40" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
           '<path d="M30 0 q40 -4 34 -40" fill="none" stroke="#c9cfd8" stroke-width="7" stroke-linecap="round"/>'
           f'<ellipse cx="0" cy="-30" rx="38" ry="34" fill="#c9cfd8" {LINE}/>'
           f'<path d="M-30 -86 L-28 -114 L-10 -96 Z M30 -86 L28 -114 L10 -96 Z" fill="#c9cfd8" {THIN}/>'
           f'<circle cx="0" cy="-80" r="32" fill="#c9cfd8" {LINE}/>'
           + face(0, -78, 0.6) + '</g>')
    return shadow(200, 366, 170, 6) + wall + under + drips + puddle + cat + tiles + sparkle(330, 330, 0.6, "#8fc3ea")


def plug():
    """插頭: an electric plug with two shiny metal prongs and a curly cord."""
    cord = (f'<path d="M200 300 Q200 340 160 340 Q110 340 120 300 Q130 270 160 290 Q190 310 170 350 Q150 380 90 360 Q50 344 60 300" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
            '<path d="M200 300 Q200 340 160 340 Q110 340 120 300 Q130 270 160 290 Q190 310 170 350 Q150 380 90 360 Q50 344 60 300" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/>')
    prongs = (f'<rect x="146" y="56" width="26" height="90" rx="6" fill="#f2c94c" {LINE}/>'
              f'<rect x="228" y="56" width="26" height="90" rx="6" fill="#f2c94c" {LINE}/>'
              '<path d="M154 66 V130 M236 66 V130" stroke="#fff3c0" stroke-width="5" stroke-linecap="round"/>')
    body = (f'<path d="M110 140 H290 Q306 140 306 156 V220 Q306 270 240 282 L230 310 H170 L160 282 Q94 270 94 220 V156 Q94 140 110 140 Z" fill="#ffffff" {LINE}/>'
            '<path d="M120 170 v60" stroke="#e6ebf1" stroke-width="12" stroke-linecap="round"/>'
            '<path d="M150 254 H250" stroke="#e6ebf1" stroke-width="6" stroke-linecap="round"/>')
    zap = (f'<path d="M80 70 l-20 30 h18 l-14 30" fill="none" stroke="#f6c453" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
           f'<path d="M326 70 l20 30 h-18 l14 30" fill="none" stroke="#f6c453" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')
    return shadow(170, 370, 120, 8) + cord + prongs + body + face(200, 200, 0.95) + zap + sparkle(340, 220, 0.6, "#8fc3ea")


def platypus():
    """鴨嘴獸: a brown platypus with a flat duck bill, a wide flat tail and webbed feet."""
    tail = (f'<path d="M270 230 Q330 200 368 236 Q372 270 330 280 Q290 286 270 270 Z" fill="#9a6a48" {LINE}/>'
            '<path d="M296 234 L344 270 M312 222 L354 254 M330 222 L300 272 M352 236 L320 278" stroke="#7d5236" stroke-width="3"/>')
    body = (f'<path d="M110 200 Q120 140 210 140 Q290 140 296 220 Q300 290 200 294 Q110 296 104 250 Z" fill="#b07e58" {LINE}/>'
            '<path d="M150 270 Q200 286 260 268" fill="none" stroke="#d1a37e" stroke-width="10" stroke-linecap="round"/>')

    def foot(x, y, flip=1):
        return (f'<path d="M{x} {y - 30} V{y}" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
                f'<path d="M{x} {y - 30} V{y}" stroke="#b07e58" stroke-width="12" stroke-linecap="round"/>'
                f'<path d="M{x - 24 * flip} {y + 14} Q{x} {y - 10} {x + 24 * flip} {y + 14} q-8 -4 -12 2 q-4 -6 -12 0 q-4 -6 -12 0 q-6 -4 -12 -2 Z" fill="#6d6a7e" {THIN}/>')
    feet = foot(150, 310) + foot(240, 310)
    head = f'<circle cx="122" cy="190" r="50" fill="#b07e58" {LINE}/>'
    bill = (f'<path d="M84 186 Q40 170 30 196 Q24 222 52 228 Q76 232 96 214 Z" fill="#5f6475" {LINE}/>'
            '<circle cx="44" cy="198" r="3" fill="#3d3f4a"/><circle cx="54" cy="196" r="3" fill="#3d3f4a"/>'
            '<path d="M40 214 q20 6 44 -4" fill="none" stroke="#3d3f4a" stroke-width="3" stroke-linecap="round"/>')
    eyes = (f'<ellipse cx="114" cy="172" rx="7" ry="8.5" fill="{EYE}"/><circle cx="116" cy="169" r="2.6" fill="#fff"/>'
            f'<ellipse cx="148" cy="172" rx="7" ry="8.5" fill="{EYE}"/><circle cx="150" cy="169" r="2.6" fill="#fff"/>'
            f'<ellipse cx="160" cy="196" rx="10" ry="6" fill="{BLUSH}" opacity=".75"/>')
    water = ('<path d="M40 340 q20 -10 40 0 t40 0 M260 346 q20 -10 40 0 t40 0" fill="none" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round"/>')
    return (shadow(200, 330, 150, 10) + tail + feet + body + head + bill + eyes + water
            + sparkle(330, 90, 0.8) + sparkle(220, 90, 0.6, "#8fc3ea"))


def pompom(x, y, r, color):
    return (f'<path d="{fluff(x, y, r, r, n=12, bump=.28)}" fill="{color}" {LINE}/>'
            + "".join(f'<path d="M{x} {y} l{r * .7 * math.cos(a):.1f} {r * .7 * math.sin(a):.1f}" stroke="#ffffff" stroke-width="3" opacity=".7" stroke-linecap="round"/>'
                      for a in [i * math.pi / 4 for i in range(8)]))


def cheerleaders():
    """啦啦隊: two cheerleaders in red and white with big fluffy pom-poms raised, one doing a jump."""
    def girl(x, y, hair, skirt, jump=False, style="pigtails"):
        legs = (stick(f"M{x - 10} {y + 70} L{x - 30} {y + 110}", 13, SKIN) + stick(f"M{x + 10} {y + 70} L{x + 30} {y + 110}", 13, SKIN)) if jump else \
               (stick(f"M{x - 10} {y + 70} V{y + 126}", 13, SKIN) + stick(f"M{x + 10} {y + 70} V{y + 126}", 13, SKIN))
        foot_y = y + 110 if jump else y + 126
        fx = 30 if jump else 10
        shoes = (f'<ellipse cx="{x - fx - 4}" cy="{foot_y + 4}" rx="13" ry="8" fill="#ffffff" {THIN}/>'
                 f'<ellipse cx="{x + fx + 4}" cy="{foot_y + 4}" rx="13" ry="8" fill="#ffffff" {THIN}/>')
        top = (f'<path d="M{x - 28} {y - 10} Q{x} {y - 22} {x + 28} {y - 10} L{x + 24} {y + 40} H{x - 24} Z" fill="#ffffff" {LINE}/>'
               f'<path d="M{x - 26} {y + 6} L{x} {y + 22} L{x + 26} {y + 6}" fill="none" stroke="{skirt}" stroke-width="8"/>')
        sk = (f'<path d="M{x - 26} {y + 38} H{x + 26} L{x + 42} {y + 80} H{x - 42} Z" fill="{skirt}" {LINE}/>'
              f'<path d="M{x - 10} {y + 42} L{x - 16} {y + 78} M{x + 10} {y + 42} L{x + 16} {y + 78}" stroke="#ffffff" stroke-width="5"/>')
        arms = (stick(f"M{x - 24} {y - 4} L{x - 56} {y - 56}", 12, SKIN) + stick(f"M{x + 24} {y - 4} L{x + 56} {y - 56}", 12, SKIN))
        poms = pompom(x - 62, y - 66, 30, skirt) + pompom(x + 62, y - 66, 30, "#f6c453")
        return legs + shoes + arms + top + sk + kid_head(x, y - 52, 36, hair, style, mouth="open") + poms
    return (shadow(120, 352, 70, 8) + shadow(280, 352, 70, 8)
            + girl(116, 206, "#7a5238", "#e8504a") + girl(284, 186, "#3d2b22", "#5b8fd6", jump=True, style="long")
            + sparkle(200, 70, 0.8) + sparkle(200, 300, 0.6, "#f48f9b"))


def fossil():
    """化石: a grey stone slab with a dinosaur skeleton pressed into it and a spiral shell fossil in the corner."""
    slab = (f'<path d="M50 110 L120 56 L300 64 L358 130 L350 300 L280 352 L100 348 L42 280 Z" fill="#d8cbbb" {LINE}/>'
            '<path d="M70 300 L60 250 M320 80 L340 120 M300 330 L330 300" stroke="#bfae9a" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M120 76 L280 82 L330 136" fill="none" stroke="#e9e0d4" stroke-width="8" stroke-linecap="round"/>')
    bone = "#fffaf0"
    spine = "M100 150 Q120 190 150 200 Q200 214 250 206 Q300 196 330 230"
    skel = (f'<path d="{spine}" fill="none" stroke="#9c8a76" stroke-width="18" stroke-linecap="round"/>'
            f'<path d="{spine}" fill="none" stroke="{bone}" stroke-width="10" stroke-linecap="round"/>'
            # skull
            f'<path d="M70 128 Q84 104 112 116 Q124 130 110 150 Q90 156 72 146 Z" fill="{bone}" stroke="#9c8a76" stroke-width="5"/>'
            '<circle cx="96" cy="128" r="6" fill="#9c8a76"/>'
            '<path d="M76 144 l4 6 l4 -6 l4 6 l4 -6" fill="none" stroke="#9c8a76" stroke-width="3"/>'
            # ribs
            + "".join(f'<path d="M{x} {y} q-4 30 6 44" fill="none" stroke="#9c8a76" stroke-width="12" stroke-linecap="round"/>'
                      f'<path d="M{x} {y} q-4 30 6 44" fill="none" stroke="{bone}" stroke-width="6" stroke-linecap="round"/>'
                      for x, y in [(170, 206), (196, 210), (222, 210), (248, 206)])
            # legs
            + "".join(f'<path d="M{x} 210 L{x + dx} 260 L{x + dx - 4} 300" fill="none" stroke="#9c8a76" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>'
                      f'<path d="M{x} 210 L{x + dx} 260 L{x + dx - 4} 300" fill="none" stroke="{bone}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
                      f'<path d="M{x + dx - 18} 304 H{x + dx + 10}" stroke="#9c8a76" stroke-width="8" stroke-linecap="round"/>'
                      for x, dx in [(170, -16), (260, 14)]))
    ammo = ('<g transform="translate(300,292)">'
            f'<circle r="34" fill="#c9b49b" stroke="#9c8a76" stroke-width="4"/>'
            '<path d="M0 0 m4 0 a4 4 0 1 0 -8 0 a10 10 0 1 0 18 2 a17 17 0 1 0 -30 -4 a24 24 0 1 0 40 -10" fill="none" stroke="#8a7864" stroke-width="4" stroke-linecap="round"/>'
            '</g>')
    brush = ('<g transform="translate(70,330) rotate(-40)">'
             f'<rect x="-6" y="-60" width="12" height="60" rx="4" fill="#c48a5a" {THIN}/>'
             f'<path d="M-12 0 H12 L16 30 H-16 Z" fill="#f2c96b" {THIN}/></g>')
    return shadow(200, 360, 160, 8) + slab + skel + ammo + brush + sparkle(330, 60, 0.7)


def circus():
    """馬戲團: a big red-and-white striped circus tent with flags and bunting, a star ball and juggling balls."""
    stripes = []
    for i in range(8):
        x0 = 60 + i * 35
        c = "#e8504a" if i % 2 == 0 else "#ffffff"
        stripes.append(f'<path d="M200 80 L{x0} 300 H{x0 + 35} Z" fill="{c}"/>')
    clip = '<defs><clipPath id="tent"><path d="M200 80 Q120 150 56 170 V320 H344 V170 Q280 150 200 80 Z"/></clipPath></defs>'
    body = (f'<g clip-path="url(#tent)">'
            + "".join(f'<rect x="{56 + i * 36}" y="160" width="36" height="170" fill="{"#e8504a" if i % 2 == 0 else "#ffffff"}"/>' for i in range(8))
            + "".join(stripes) + '</g>'
            f'<path d="M200 80 Q120 150 56 170 V320 H344 V170 Q280 150 200 80 Z" fill="none" {LINE}/>')
    valance = (f'<path d="M56 170 ' + "".join("q18 22 36 0 " for _ in range(8)) + f'" fill="#f6c453" {LINE}/>')
    door = (f'<path d="M160 320 V250 Q200 210 240 250 V320 Z" fill="#7a2a3e" {LINE}/>'
            f'<path d="M160 320 V250 Q180 228 200 226 Q186 280 172 320 Z M240 320 V250 Q220 228 200 226 Q214 280 228 320 Z" fill="#f6c453" {THIN}/>')
    flag = (f'<path d="M200 82 V40" stroke="{INK}" stroke-width="5"/>'
            f'<path d="M200 42 L236 52 L200 64 Z" fill="#5b8fd6" {THIN}/>')
    bunting = (f'<path d="M200 84 Q120 96 40 150 M200 84 Q280 96 360 150" fill="none" stroke="{INK}" stroke-width="3"/>'
               + "".join(f'<path d="M{x} {y} l12 4 l-10 16 Z" fill="{c}" stroke="#8a6a55" stroke-width="2"/>'
                         for x, y, c in [(160, 90, "#7cc36c"), (120, 104, "#5b8fd6"), (80, 124, "#f6c453"),
                                         (230, 90, "#7cc36c"), (272, 104, "#5b8fd6"), (316, 124, "#f6c453")]))
    ball = (f'<circle cx="320" cy="320" r="38" fill="#5b8fd6" {LINE}/>'
            '<path d="M286 310 Q320 300 354 310" fill="none" stroke="#ffffff" stroke-width="8"/>'
            + sparkle(320, 326, 0.7, "#f6c453"))
    juggle = "".join(f'<circle cx="{x}" cy="{y}" r="11" fill="{c}" {THIN}/>' for x, y, c in [(60, 300, "#f48f9b"), (84, 262, "#f6c453"), (110, 300, "#7cc36c")])
    return clip + shadow(200, 358, 170, 8) + bunting + body + valance + door + flag + ball + juggle + sparkle(60, 60, 0.7) + sparkle(340, 60, 0.6, "#f48f9b")


def road_roller():
    """壓路機: a yellow road roller with a huge steel drum at the front pressing fresh black asphalt flat."""
    road = ('<path d="M30 330 H370 V354 Q370 368 356 368 H44 Q30 368 30 354 Z" fill="#4b4d57"/>'
            '<path d="M200 330 H370" stroke="#3d3f4a" stroke-width="0"/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="#8a8d99"/>' for x, y in [(240, 344), (270, 352), (300, 342), (330, 354), (356, 344)])
            + '<path d="M44 344 H180" stroke="#6b6e7a" stroke-width="4" stroke-linecap="round"/>')
    cab = (f'<path d="M180 90 H300 V112 H180 Z" fill="#f6c453" {LINE}/>'
           f'<path d="M196 112 V200 M286 112 V200" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
           '<path d="M196 112 V200 M286 112 V200" stroke="#5f6475" stroke-width="5" stroke-linecap="round"/>'
           f'<rect x="204" y="120" width="74" height="70" rx="6" fill="#bfe3f7" opacity=".6"/>')
    driver = kid_head(242, 160, 24, "#3d2b22") + f'<path d="M220 140 Q242 120 264 140 Z" fill="#f29a3a" {THIN}/>'
    body = (f'<path d="M150 200 H330 Q350 200 350 220 V280 Q350 296 334 296 H150 Z" fill="#f6c453" {LINE}/>'
            f'<rect x="300" y="226" width="40" height="44" rx="6" fill="#e0a92e" {THIN}/>'
            '<path d="M306 236 H334 M306 248 H334 M306 260 H334" stroke="#8a6a55" stroke-width="3"/>'
            f'<path d="M150 214 H110 V250" fill="none" stroke="{INK}" stroke-width="14"/>'
            '<path d="M150 214 H110 V250" fill="none" stroke="#e0a92e" stroke-width="8"/>'
            f'<rect x="316" y="172" width="12" height="30" rx="3" fill="#5f6475" {THIN}/>')
    drum = (f'<circle cx="110" cy="270" r="62" fill="#c9cfd8" {LINE}/>'
            f'<circle cx="110" cy="270" r="40" fill="#dfe6ee" {THIN}/>'
            f'<circle cx="110" cy="270" r="12" fill="#f6c453" {THIN}/>'
            '<path d="M70 240 Q86 218 112 214" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>')
    wheel = (f'<circle cx="300" cy="300" r="34" fill="#3d3f4a" {LINE}/><circle cx="300" cy="300" r="13" fill="#c9cfd8" {THIN}/>')
    return road + cab + driver + body + drum + wheel + sparkle(80, 80, 0.7) + sparkle(350, 80, 0.6, "#8fc3ea")


def skis():
    """滑雪板: a pair of red skis and two ski poles standing upright in a snow bank, mountains behind."""
    mount = ('<path d="M30 230 L110 120 L170 190 L240 100 L370 230 Z" fill="#cfe3f2"/>'
             '<path d="M110 120 L94 142 L110 150 L124 138 Z M240 100 L222 124 L242 134 L258 120 Z" fill="#ffffff"/>')

    def ski(x, ang, color):
        return (f'<g transform="translate({x},300) rotate({ang})">'
                f'<path d="M-14 40 V-200 Q-14 -240 10 -250 Q4 -236 14 -220 V40 Z" fill="{color}" {LINE}/>'
                '<path d="M-4 -200 V30" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".7"/>'
                f'<rect x="-20" y="-80" width="40" height="34" rx="6" fill="#5f6475" {THIN}/>'
                f'<rect x="-18" y="-40" width="36" height="14" rx="4" fill="#5f6475" {THIN}/>'
                '</g>')

    def pole(x, ang):
        return (f'<g transform="translate({x},310) rotate({ang})">'
                f'<path d="M0 30 V-210" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
                '<path d="M0 30 V-210" stroke="#c9cfd8" stroke-width="5" stroke-linecap="round"/>'
                f'<rect x="-8" y="-232" width="16" height="36" rx="6" fill="#3d3f4a" {THIN}/>'
                f'<ellipse cx="0" cy="0" rx="22" ry="7" fill="none" stroke="{INK}" stroke-width="4"/>'
                '</g>')
    snow = (f'<path d="M30 300 Q100 270 200 284 Q300 270 370 300 V350 Q370 366 354 366 H46 Q30 366 30 350 Z" fill="#ffffff" {LINE}/>'
            '<path d="M80 320 q20 -6 40 0 M250 326 q20 -6 40 0" fill="none" stroke="#dbe7f2" stroke-width="5" stroke-linecap="round"/>')
    flakes = "".join(sparkle(x, y, s, "#bfe3f7") for x, y, s in [(60, 80, .6), (340, 60, .7), (330, 170, .5), (64, 190, .5)])
    return mount + pole(120, -12) + pole(286, 12) + ski(180, -6, "#e8504a") + ski(222, 6, "#e8504a") + snow + flakes


def beanbag():
    """沙包: little cloth beanbags for throwing games, flowered and checked fabric, one tossed up into the air."""
    def bag(x, y, ang, fab, pat):
        corners = ""
        for cx, cy in [(-40, -40), (40, -40), (40, 40), (-40, 40)]:
            corners += f'<path d="M{cx} {cy} l{-8 if cx < 0 else 8} {-8 if cy < 0 else 8}" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
        body = (f'<path d="M-40 -40 Q0 -30 40 -40 Q30 0 40 40 Q0 30 -40 40 Q-30 0 -40 -40 Z" fill="{fab}" {LINE}/>')
        if pat == "flower":
            p = "".join(f'<circle cx="{px}" cy="{py}" r="6" fill="#ffffff" opacity=".9"/><circle cx="{px}" cy="{py}" r="2.5" fill="#f6c453"/>'
                        for px, py in [(-16, -14), (14, -6), (-6, 18), (20, 20), (-22, 10)])
        else:
            p = ('<path d="M-30 -14 H30 M-30 6 H30 M-30 24 H30 M-16 -30 V30 M4 -30 V30 M22 -30 V30" stroke="#ffffff" stroke-width="5" opacity=".7"/>')
        stitch = '<path d="M-32 -32 Q0 -24 32 -32 Q24 0 32 32 Q0 24 -32 32 Q-24 0 -32 -32 Z" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="5 5"/>'
        return f'<g transform="translate({x},{y}) rotate({ang})">' + corners + body + p + stitch + '</g>'
    arc = ('<path d="M110 270 Q120 120 220 110" fill="none" stroke="#c9b8a6" stroke-width="5" stroke-dasharray="4 12" stroke-linecap="round"/>'
           '<path d="M274 80 l14 -10 M280 120 l18 4 M240 60 l4 -16" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>')
    return (shadow(200, 348, 150, 10) + arc + bag(110, 300, -10, "#f48f9b", "flower") + bag(210, 306, 8, "#8fc3ea", "check")
            + bag(306, 298, -6, "#f6c453", "flower") + bag(250, 110, 24, "#7cc36c", "check")
            + face(210, 310, 0.6) + sparkle(70, 80, 0.7) + sparkle(350, 190, 0.6, "#f48f9b"))


def picket_fence():
    """柵欄: a white wooden picket fence with pointed tops standing on green grass, flowers and a bird."""
    grass = f'<path d="M30 300 Q200 284 370 300 V346 Q370 366 350 366 H50 Q30 366 30 346 Z" fill="#a6d98f" {LINE}/>'
    rails = (f'<rect x="34" y="160" width="332" height="20" rx="6" fill="#ffffff" {LINE}/>'
             f'<rect x="34" y="252" width="332" height="20" rx="6" fill="#ffffff" {LINE}/>')
    pickets = "".join(
        f'<path d="M{x - 18} 330 V120 L{x} 92 L{x + 18} 120 V330 Z" fill="#ffffff" {LINE}/>'
        f'<path d="M{x - 8} 126 V320" stroke="#e8edf2" stroke-width="5" stroke-linecap="round"/>'
        for x in range(56, 370, 48))
    flowers = "".join(f'<path d="M{x} 340 V306" stroke="#6fae5a" stroke-width="5"/>'
                      f'<circle cx="{x}" cy="300" r="11" fill="{c}" {THIN}/><circle cx="{x}" cy="300" r="4" fill="#f6c453"/>'
                      for x, c in [(80, "#f48f9b"), (176, "#c9b8ea"), (290, "#f48f9b"), (336, "#f6a35a")])
    bird = ('<g transform="translate(248,70)">'
            f'<ellipse cx="0" cy="0" rx="24" ry="18" fill="#8fc3ea" {LINE}/>'
            f'<circle cx="16" cy="-14" r="13" fill="#8fc3ea" {LINE}/>'
            '<path d="M28 -14 l10 4 l-10 4 Z" fill="#f6a35a"/><circle cx="20" cy="-16" r="3" fill="#5a4436"/>'
            '<path d="M-24 -4 l-14 -8 l4 14 Z" fill="#8fc3ea" stroke="#8a6a55" stroke-width="3"/>'
            '<path d="M-4 18 v8 M6 18 v8" stroke="#8a6a55" stroke-width="3"/></g>')
    return grass + pickets + rails + flowers + bird + sparkle(70, 60, 0.7) + sparkle(350, 60, 0.6)


def tug_of_war():
    """拔河: two teams of kids leaning back and pulling hard on a thick rope, a red ribbon on the middle line."""
    line = '<path d="M200 260 V350" stroke="#ffffff" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>'
    ground = '<path d="M30 340 Q200 326 370 340" fill="none" stroke="#c9b8a6" stroke-width="6" stroke-linecap="round"/>'
    rope = (f'<path d="M30 212 Q200 226 370 212" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
            '<path d="M30 212 Q200 226 370 212" fill="none" stroke="#e2b57a" stroke-width="11" stroke-linecap="round"/>'
            '<path d="M40 212 Q200 226 360 212" fill="none" stroke="#c48a5a" stroke-width="3" stroke-dasharray="6 8"/>')
    ribbon = (f'<path d="M200 220 l-16 -24 h32 Z M200 220 l-14 30 l14 -8 l14 8 Z" fill="#e8504a" {THIN}/>'
              f'<circle cx="200" cy="220" r="8" fill="#e8504a" {THIN}/>')

    def kid(x, side, shirt, hair, style):
        # side = -1 leans left (left team), +1 leans right
        lean = 22 * side
        hx = x + side * 26
        return (f'<g transform="rotate({lean} {x} 330)">'
                + stick(f"M{x - 8} 280 L{x - 18} 330", 12, "#5f6475") + stick(f"M{x + 8} 280 L{x + 14} 330", 12, "#5f6475")
                + f'<path d="M{x - 24} 220 Q{x} 210 {x + 24} 220 L{x + 20} 284 H{x - 20} Z" fill="{shirt}" {LINE}/>'
                + '</g>'
                + stick(f"M{x + side * 2} 236 L{x - side * 44} 214", 11, SKIN) + hand(x - side * 46, 214, 10)
                + kid_head(hx, 176, 30, hair, style, mouth="open"))
    left = kid(70, -1, "#5b8fd6", "#3d2b22", "short") + kid(140, -1, "#5b8fd6", "#7a5238", "pigtails")
    right = kid(260, 1, "#f2716a", "#a86a3c", "short") + kid(330, 1, "#f2716a", "#3d2b22", "long")
    return shadow(200, 344, 170, 8) + ground + line + rope + left + right + ribbon + sparkle(200, 80, 0.8)


ART = {
    "witch": witch,
    "roof": roof,
    "stationery": stationery,
    "meatballs": meatballs,
    "roof-tiles": roof_tiles,
    "fig": fig,
    "music-staff": music_staff,
    "dancer": dancer,
    "silkie": silkie,
    "rice-pudding": rice_pudding,
    "school-bus-kids": school_bus_kids,
    "frogman": frogman,
    "eaves": eaves,
    "ferry": ferry,
    "bamboo-tube": bamboo_tube,
    "bamboo-forest": bamboo_forest,
    "pitcher-plant": pitcher_plant,
    "roller-coaster": roller_coaster,
    "sneakers": sneakers,
    "rain": rain,
    "fisherman": fisherman,
    "fishing-boat": fishing_boat,
    "mandarin-ducks": mandarin_ducks,
    "yard": yard,
    "swimsuit": swimsuit,
    "universe": universe,
    "wipers": wipers,
    "shower-cap": shower_cap,
    "fishing-net": fishing_net,
    "gardener": gardener,
    "round-table": round_table,
    "jade": jade,
    
    "bait": bait,
    "bathroom": bathroom,
    "ponytail": ponytail,
    "sandcastle": sandcastle,
    "plug": plug,
    "platypus": platypus,
    "cheerleaders": cheerleaders,
    "fossil": fossil,
    "circus": circus,
    "road-roller": road_roller,
    "skis": skis,
    "beanbag": beanbag,
    "picket-fence": picket_fence,
    "tug-of-war": tug_of_war,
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
