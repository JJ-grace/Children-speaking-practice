#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part an.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_an.py                  # every picture in this part
    python3 scripts/zhuyin_art_an.py otter            # one picture
    python3 scripts/zhuyin_art_an.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


# ---------- helpers ----------

def _outlined(d, color, width):
    """A thick brown-edged stroke: ink underneath, colour on top."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{width + 10}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>')


def _note(x, y, s=1.0, color="#8fc3ea"):
    """A small music note drawn as shapes."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<ellipse cx="0" cy="0" rx="11" ry="8" transform="rotate(-20)" fill="{color}" {THIN}/>'
            f'<path d="M9 -3 V-44 q14 6 18 20" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/></g>')


def _z(x, y, s=1.0, color="#8fc3ea"):
    """A sleepy Z drawn as a path."""
    return (f'<path transform="translate({x},{y}) scale({s})" d="M0 0 H22 L0 24 H22" fill="none" stroke="{color}" '
            'stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')


def _sleepy(cx, cy, s=1.0, gap=22):
    """Closed happy eyes, cheeks and a tiny mouth."""
    out = []
    for side in (-1, 1):
        ex = cx + side * gap * s
        out.append(f'<path d="M{ex - 8 * s} {cy} q{8 * s} {7 * s} {16 * s} 0" fill="none" stroke="{EYE}" '
                   f'stroke-width="{3.5 * s}" stroke-linecap="round"/>')
        out.append(f'<ellipse cx="{cx + side * (gap + 14) * s}" cy="{cy + 14 * s}" rx="{9 * s}" ry="{6 * s}" fill="{BLUSH}" opacity=".75"/>')
    out.append(f'<ellipse cx="{cx}" cy="{cy + 14 * s}" rx="{4 * s}" ry="{3 * s}" fill="{EYE}"/>')
    return "".join(out)


def _kid_head(cx, cy, r, hair="#5a3d2e", mouth="smile", sleepy=False, ears=True):
    """A round child's head with a hair cap and bangs."""
    out = []
    if ears:
        out.append(f'<circle cx="{cx - r * 0.95}" cy="{cy + r * 0.12}" r="{r * 0.2}" fill="{SKIN}" {THIN}/>'
                   f'<circle cx="{cx + r * 0.95}" cy="{cy + r * 0.12}" r="{r * 0.2}" fill="{SKIN}" {THIN}/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M{cx - r} {cy + r * 0.05} A{r} {r} 0 0 1 {cx + r} {cy + r * 0.05} '
               f'Q{cx + r * 0.55} {cy - r * 0.5} {cx + r * 0.1} {cy - r * 0.38} Q{cx - r * 0.45} {cy - r * 0.55} {cx - r} {cy + r * 0.05} Z" '
               f'fill="{hair}" {THIN}/>')
    s = r / 52
    out.append(_sleepy(cx, cy + r * 0.2, s) if sleepy else face(cx, cy + r * 0.22, s, mouth, eye_gap=20))
    return "".join(out)


def _adult_body(coat):
    neck = f'<rect x="172" y="262" width="56" height="50" rx="14" fill="{SKIN}" {LINE}/>'
    body = f'<path d="M58 378 C62 318 126 294 200 294 C274 294 338 318 342 378 Z" fill="{coat}" {LINE}/>'
    return neck + body


def _adult_head(hair="#5a3d2e", mouth="smile", with_hair=True):
    ears = (f'<ellipse cx="128" cy="210" rx="16" ry="22" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="272" cy="210" rx="16" ry="22" fill="{SKIN}" {LINE}/>')
    head = (f'<path d="M128 200 C128 150 160 130 200 130 C240 130 272 150 272 200 C272 254 242 284 200 284 '
            f'C158 284 128 254 128 200 Z" fill="{SKIN}" {LINE}/>')
    h = ''
    if with_hair:
        h = (f'<path d="M130 196 C124 150 156 126 200 126 C244 126 276 150 270 196 C262 174 248 164 236 168 '
             f'C226 158 212 166 200 160 C186 166 172 158 162 168 C152 164 138 174 130 196 Z" fill="{hair}" {THIN}/>')
    return ears + head + h + face(200, 216, 1.0, mouth)


def _water(y, color="#9fd3ec", x0=30, x1=370, bottom=372, amp=8):
    d = f'M{x0} {y}'
    x = x0
    while x < x1:
        d += f' q20 {-amp} 40 0'
        x += 40
    d += f' L{x} {bottom} L{x0} {bottom} Z'
    return f'<path d="{d}" fill="{color}" {THIN}/>'


# ---------- ㄟ ----------

def sleeping_bag():
    """睡袋: a child zipped into a blue sleeping bag, only the face showing, Zzz."""
    bag = (f'<rect x="40" y="168" width="324" height="160" rx="80" fill="#6fb1e0" {LINE}/>'
           '<path d="M230 176 q-12 76 0 144 M284 174 q-12 78 0 148" fill="none" stroke="#4f97c9" stroke-width="5" stroke-linecap="round"/>'
           '<path d="M196 182 H330 q22 4 28 22" fill="none" stroke="#3d7fb0" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round"/>'
           f'<rect x="188" y="180" width="14" height="24" rx="5" fill="#f6c453" {THIN}/>'
           '<path d="M250 190 q40 -6 80 4" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>')
    hood = (f'<ellipse cx="124" cy="248" rx="70" ry="66" fill="#4f97c9" {LINE}/>'
            f'<ellipse cx="124" cy="250" rx="56" ry="54" fill="#f9c97a" {THIN}/>')
    kid = _kid_head(124, 252, 44, sleepy=True, ears=False)
    toggles = (f'<path d="M150 304 q8 14 2 30" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
               f'<rect x="146" y="330" width="14" height="18" rx="6" fill="#f48f9b" {THIN}/>')
    zz = _z(236, 118, 0.9) + _z(276, 84, 1.15) + _z(322, 44, 1.4)
    return shadow(200, 334, 160, 10) + bag + hood + kid + toggles + zz


def water_buffalo():
    """水牛: a grey water buffalo with huge curved horns standing in mud."""
    tail = f'<path d="M66 214 q-22 30 -14 70" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/><path d="M50 282 q2 16 12 18 q2 -14 -6 -22 Z" fill="#5f6370" {THIN}/>'
    legs = "".join(f'<rect x="{x}" y="250" width="30" height="80" rx="12" fill="#6c707d" {LINE}/>' for x in (92, 132, 210, 246))
    body = (f'<ellipse cx="170" cy="222" rx="112" ry="64" fill="#7d8290" {LINE}/>'
            '<path d="M100 186 q50 -26 120 -14" fill="none" stroke="#a3a8b4" stroke-width="8" stroke-linecap="round"/>')
    horns = (f'<path d="M256 150 C198 140 176 96 214 62 C212 98 236 122 268 132 Z" fill="#efe4cf" {LINE}/>'
             f'<path d="M314 150 C372 140 394 96 356 62 C358 98 334 122 302 132 Z" fill="#efe4cf" {LINE}/>'
             '<path d="M226 92 q-6 14 4 26 M344 92 q6 14 -4 26" fill="none" stroke="#cbbb9e" stroke-width="4" stroke-linecap="round"/>')
    ears = (f'<ellipse cx="236" cy="168" rx="22" ry="11" fill="#6c707d" transform="rotate(20 236 168)" {THIN}/>'
            f'<ellipse cx="334" cy="168" rx="22" ry="11" fill="#6c707d" transform="rotate(-20 334 168)" {THIN}/>')
    head = (f'<path d="M285 128 C320 128 330 160 326 196 C322 226 312 246 285 248 C258 246 248 226 244 196 C240 160 250 128 285 128 Z" '
            f'fill="#7d8290" {LINE}/>'
            f'<ellipse cx="285" cy="232" rx="36" ry="24" fill="#b9b3b0" {THIN}/>'
            '<ellipse cx="272" cy="232" rx="5" ry="7" fill="#5a4436"/><ellipse cx="298" cy="232" rx="5" ry="7" fill="#5a4436"/>'
            + face(285, 186, 0.75, "none", eye_gap=24))
    mud = (f'<path d="M30 316 q30 -22 90 -16 q60 -14 120 -2 q70 -10 130 14 q10 24 -20 40 H58 q-34 -10 -28 -36 Z" fill="#a9825d" {LINE}/>'
           '<path d="M80 330 q40 -10 80 0 M220 336 q40 -8 90 2" fill="none" stroke="#c9a47a" stroke-width="6" stroke-linecap="round"/>'
           '<circle cx="62" cy="292" r="7" fill="#a9825d"/><circle cx="350" cy="300" r="6" fill="#a9825d"/>')
    return tail + legs + body + ears + horns + head + mud


def otter():
    """水獺: an otter floating on its back holding a pink shell on its tummy."""
    water = _water(244, "#9fd3ec", 20, 380, 360)
    tail = f'<path d="M314 236 q34 -6 58 -26 q-4 30 -54 42 Z" fill="#9a6e4c" {LINE}/>'
    feet = (f'<path d="M290 214 q6 -30 22 -34 q10 4 8 14 q-4 20 -14 26 Z" fill="#8a6045" {THIN}/>'
            f'<path d="M312 220 q14 -24 30 -24 q8 6 4 16 q-8 16 -20 18 Z" fill="#8a6045" {THIN}/>')
    body = (f'<ellipse cx="205" cy="244" rx="122" ry="44" fill="#a87a56" {LINE}/>'
            '<ellipse cx="205" cy="234" rx="96" ry="26" fill="#ecd3b2"/>')
    ears = (f'<circle cx="62" cy="190" r="12" fill="#8a6045" {THIN}/><circle cx="124" cy="186" r="12" fill="#8a6045" {THIN}/>')
    head = (f'<circle cx="94" cy="222" r="48" fill="#a87a56" {LINE}/>'
            '<ellipse cx="94" cy="238" rx="32" ry="22" fill="#f1dfc6"/>'
            '<ellipse cx="94" cy="230" rx="9" ry="6.5" fill="#5a4436"/>'
            f'<path d="M86 242 q8 8 16 0" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>'
            '<path d="M70 236 h-26 M70 244 l-24 6 M118 236 h26 M118 244 l24 6" stroke="#8a6a55" stroke-width="2.5" stroke-linecap="round"/>'
            + face(94, 210, 0.7, "none", eye_gap=24))
    shell = ('<g transform="translate(196,196)">'
             f'<path d="M0 22 L-30 -6 Q-28 -30 0 -32 Q28 -30 30 -6 Z" fill="#f9b7c6" {LINE}/>'
             '<path d="M0 20 L-16 -26 M0 20 L0 -30 M0 20 L16 -26" stroke="#e48aa0" stroke-width="3.5" stroke-linecap="round"/>'
             f'<rect x="-10" y="16" width="20" height="10" rx="4" fill="#f9b7c6" {THIN}/></g>')
    paws = (f'<ellipse cx="166" cy="210" rx="15" ry="11" fill="#8a6045" {THIN}/>'
            f'<ellipse cx="226" cy="210" rx="15" ry="11" fill="#8a6045" {THIN}/>')
    front = ('<path d="M20 274 q30 -12 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V360 H20 Z" fill="#bfe5f5" opacity=".92"/>'
             '<path d="M50 300 q20 -8 40 0 M250 312 q20 -8 40 0 M150 330 q20 -8 40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    return water + tail + feet + body + ears + head + shell + paws + front + sparkle(330, 120, 0.8)


def bib():
    """圍兜: a baby wearing a white bib with food spots on it."""
    body = f'<path d="M66 378 C70 300 128 248 200 248 C272 248 330 300 334 378 Z" fill="#f6d36b" {LINE}/>'
    ties = (f'<path d="M134 226 q-20 -4 -28 8 M266 226 q20 -4 28 8" fill="none" stroke="#f48f9b" stroke-width="7" stroke-linecap="round"/>')
    bib_shape = (f'<path d="M134 214 Q200 238 266 214 Q302 262 284 320 Q262 372 200 372 Q138 372 116 320 Q98 262 134 214 Z" fill="#ffffff" {LINE}/>'
                 '<path d="M140 232 Q200 252 260 232 Q286 270 272 314 Q254 356 200 356 Q146 356 128 314 Q114 270 140 232 Z" fill="none" '
                 'stroke="#f48f9b" stroke-width="4" stroke-dasharray="8 7"/>')
    spots = ('<path d="M168 280 q10 -12 22 -2 q12 10 -2 20 q-14 8 -22 -2 q-6 -8 2 -16 Z" fill="#f2a24e"/>'
             '<path d="M226 306 q8 -10 18 -2 q8 10 -4 16 q-12 4 -14 -14 Z" fill="#f2a24e"/>'
             '<circle cx="236" cy="272" r="7" fill="#8fd07d"/><circle cx="174" cy="326" r="6" fill="#8fd07d"/>'
             '<circle cx="204" cy="300" r="4" fill="#d9645c"/><circle cx="150" cy="300" r="5" fill="#d9645c"/>'
             '<ellipse cx="216" cy="338" rx="6" ry="3.5" fill="#fffdf2" stroke="#c9b8a6" stroke-width="2"/>')
    ears = (f'<circle cx="128" cy="140" r="16" fill="{SKIN}" {LINE}/><circle cx="272" cy="140" r="16" fill="{SKIN}" {LINE}/>')
    head = (f'<circle cx="200" cy="134" r="74" fill="{SKIN}" {LINE}/>'
            f'<path d="M194 62 q-4 -22 16 -24 q-14 8 -4 22" fill="#5a3d2e" {THIN}/>'
            + face(200, 140, 1.05, "open"))
    crumb = '<ellipse cx="236" cy="174" rx="5" ry="3" fill="#f2a24e"/>'
    return shadow(200, 380, 130, 6) + body + ties + bib_shape + spots + ears + head + crumb


def go_game():
    """圍棋: a wooden board with a grid and black and white stones on it."""
    board = (f'<path d="M64 300 L64 330 Q64 344 78 344 H322 Q336 344 336 330 V300 Z" fill="#c98f4f" {LINE}/>'
             f'<rect x="56" y="60" width="288" height="270" rx="12" fill="#ebbd78" {LINE}/>')
    lines = []
    xs = [92 + i * 27 for i in range(9)]
    ys = [86 + i * 27 for i in range(9)]
    for x in xs:
        lines.append(f'M{x} {ys[0]} V{ys[-1]}')
    for y in ys:
        lines.append(f'M{xs[0]} {y} H{xs[-1]}')
    grid = f'<path d="{" ".join(lines)}" stroke="#8a6a55" stroke-width="2.5"/>'
    dots = "".join(f'<circle cx="{xs[i]}" cy="{ys[j]}" r="4.5" fill="#8a6a55"/>' for i in (2, 6) for j in (2, 6)) + \
        f'<circle cx="{xs[4]}" cy="{ys[4]}" r="4.5" fill="#8a6a55"/>'
    black = [(3, 2), (4, 3), (5, 3), (2, 5), (6, 5), (4, 6), (3, 4)]
    white = [(4, 2), (5, 2), (3, 3), (6, 4), (5, 5), (4, 5), (2, 6)]
    stones = []
    for i, j in black:
        stones.append(f'<circle cx="{xs[i]}" cy="{ys[j]}" r="12.5" fill="#3d3a40" stroke="#2a272d" stroke-width="2"/>'
                      f'<circle cx="{xs[i] - 4}" cy="{ys[j] - 4}" r="3.5" fill="#fff" opacity=".5"/>')
    for i, j in white:
        stones.append(f'<circle cx="{xs[i]}" cy="{ys[j]}" r="12.5" fill="#fbfaf4" stroke="#a89a8c" stroke-width="2.5"/>')
    held = (f'<circle cx="330" cy="68" r="16" fill="#3d3a40" stroke="#2a272d" stroke-width="2"/>'
            '<circle cx="325" cy="63" r="4" fill="#fff" opacity=".5"/>')
    return shadow(200, 352, 150, 8) + board + grid + dots + "".join(stones) + held + sparkle(358, 110, 0.6)


def _walkie(x, y, rot, body, s=1.0):
    return (f'<g transform="translate({x},{y}) rotate({rot}) scale({s})">'
            f'<rect x="-46" y="-178" width="24" height="90" rx="11" fill="#4a4f5e" {LINE}/>'
            f'<rect x="16" y="-116" width="24" height="22" rx="5" fill="#4a4f5e" {THIN}/>'
            f'<rect x="-74" y="-40" width="18" height="56" rx="7" fill="#4a4f5e" {THIN}/>'
            f'<rect x="-62" y="-100" width="124" height="224" rx="26" fill="{body}" {LINE}/>'
            f'<rect x="-42" y="-80" width="84" height="72" rx="14" fill="#4a4f5e" {THIN}/>'
            '<path d="M-28 -62 H28 M-28 -44 H28 M-28 -26 H28" stroke="#8d93a3" stroke-width="5" stroke-linecap="round"/>'
            f'<rect x="-40" y="4" width="80" height="34" rx="7" fill="#c6ecb8" {THIN}/>'
            '<path d="M-28 22 h16 M-4 22 h26" stroke="#7fb672" stroke-width="5" stroke-linecap="round"/>'
            f'<circle cx="-26" cy="72" r="10" fill="#ffffff" {THIN}/><circle cx="0" cy="72" r="10" fill="#ffffff" {THIN}/>'
            f'<circle cx="26" cy="72" r="10" fill="#ffffff" {THIN}/>'
            '<circle cx="40" cy="-86" r="5" fill="#e8504a"/>'
            '<path d="M-48 -90 v40" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>'
            '</g>')


def walkie_talkie():
    """對講機: two chunky walkie-talkies with antennas, talking to each other."""
    waves = ('<path d="M300 96 q16 14 0 30 M318 82 q28 28 0 58" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>'
             '<path d="M74 110 q-14 14 0 28 M56 98 q-24 26 0 52" fill="none" stroke="#f6c453" stroke-width="6" stroke-linecap="round"/>')
    return (shadow(200, 362, 150, 9) + _walkie(132, 232, -12, "#6fb1e0", 0.82)
            + _walkie(248, 228, 8, "#f6a04d", 0.96) + waves)


def pilot():
    """飛行員: a pilot in a captain's cap with a gold wings badge, a plane flying behind."""
    plane = ('<g transform="translate(318,78) rotate(-14) scale(.5)">'
             f'<path d="M-80 -4 q0 -20 32 -20 H60 q30 0 40 20 q-10 20 -40 20 H-48 q-32 0 -32 -20 Z" fill="#fdfdfb" {LINE}/>'
             f'<path d="M-6 6 L-40 56 H-16 L34 6 Z" fill="#8fc3ea" {LINE}/>'
             f'<path d="M-70 -14 L-90 -50 H-70 L-46 -18 Z" fill="#8fc3ea" {LINE}/>'
             '<circle cx="-6" cy="-6" r="6" fill="#8fc3ea"/><circle cx="16" cy="-6" r="6" fill="#8fc3ea"/><circle cx="38" cy="-6" r="6" fill="#8fc3ea"/>'
             '</g>')
    cloud = f'<path d="M290 130 q0 -16 18 -16 q6 -14 22 -8 q14 -4 18 10 q14 2 12 14 Z" fill="#ffffff" {THIN}/>'
    coat = _adult_body("#3f5a8a")
    shirt = (f'<path d="M166 296 L200 352 L234 296 Z" fill="#ffffff" {THIN}/>'
             f'<path d="M193 304 H207 L212 348 L200 362 L188 348 Z" fill="#2f3a55" {THIN}/>'
             '<path d="M166 296 L150 378 M234 296 L250 378" stroke="#2f4670" stroke-width="5" stroke-linecap="round"/>'
             '<circle cx="168" cy="360" r="5" fill="#f6c453"/><circle cx="232" cy="360" r="5" fill="#f6c453"/>')
    wings = ('<g transform="translate(276,330)">'
             '<path d="M-6 0 q-20 -10 -36 -4 q14 4 16 8 q-12 0 -18 4 q14 4 38 0 Z" fill="#f6c453" stroke="#c7962c" stroke-width="2"/>'
             '<path d="M6 0 q20 -10 36 -4 q-14 4 -16 8 q12 0 18 4 q-14 4 -38 0 Z" fill="#f6c453" stroke="#c7962c" stroke-width="2"/>'
             '<circle cx="0" cy="2" r="7" fill="#f6c453" stroke="#c7962c" stroke-width="2"/></g>')
    head = _adult_head("#5a3d2e", with_hair=False)
    hair = (f'<path d="M132 192 q-2 -26 14 -36 l8 30 Z M268 192 q2 -26 -14 -36 l-8 30 Z" fill="#5a3d2e" {THIN}/>')
    cap = (f'<path d="M116 146 C104 96 156 68 200 68 C244 68 296 96 284 146 Z" fill="#3f5a8a" {LINE}/>'
           f'<rect x="126" y="134" width="148" height="24" rx="9" fill="#2f3a55" {LINE}/>'
           f'<path d="M128 156 Q200 190 272 156 Q200 168 128 156 Z" fill="#222833" {THIN}/>'
           '<path d="M140 146 H260" stroke="#f6c453" stroke-width="4" stroke-linecap="round"/>'
           '<g transform="translate(200,108)">'
           '<path d="M-8 0 q-22 -10 -40 -4 q16 4 18 8 q-14 0 -20 4 q16 4 42 0 Z" fill="#f6c453" stroke="#c7962c" stroke-width="2"/>'
           '<path d="M8 0 q22 -10 40 -4 q-16 4 -18 8 q14 0 20 4 q-16 4 -42 0 Z" fill="#f6c453" stroke="#c7962c" stroke-width="2"/>'
           '<circle cx="0" cy="2" r="11" fill="#f6c453" stroke="#c7962c" stroke-width="2.5"/></g>')
    return shadow(200, 380, 130, 8) + cloud + plane + coat + shirt + wings + head + hair + cap


def jet_ski():
    """水上摩托車: a child riding a jet ski over the waves with spray flying behind."""
    spray = ('<path d="M96 236 q-30 -30 -58 -18 q20 6 18 20 q-22 -6 -30 10 q30 0 40 20 Z" fill="#ffffff" stroke="#8fc3ea" stroke-width="3.5" stroke-linejoin="round"/>'
             '<circle cx="40" cy="196" r="7" fill="#ffffff" stroke="#8fc3ea" stroke-width="3"/>'
             '<circle cx="62" cy="176" r="5" fill="#ffffff" stroke="#8fc3ea" stroke-width="3"/>'
             '<circle cx="28" cy="226" r="5" fill="#ffffff" stroke="#8fc3ea" stroke-width="3"/>')
    back_water = _water(268, "#9fd3ec", 20, 380, 372)
    hull = (f'<path d="M64 262 Q72 236 120 230 H300 L364 238 Q354 262 322 276 Q200 294 84 284 Q62 280 64 262 Z" fill="#ffffff" {LINE}/>'
            '<path d="M72 258 Q200 272 356 246 L346 260 Q200 286 76 272 Z" fill="#e8504a"/>'
            f'<path d="M244 232 Q296 200 340 222 L364 238 H244 Z" fill="#e8504a" {LINE}/>'
            '<path d="M268 222 q26 -12 50 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
    seat = f'<rect x="112" y="210" width="140" height="26" rx="13" fill="#3d4a66" {LINE}/>'
    column = (f'<path d="M262 230 L284 176" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
              '<path d="M262 230 L284 176" stroke="#5f6475" stroke-width="8" stroke-linecap="round"/>'
              f'<path d="M270 168 L300 178" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
              '<path d="M270 168 L300 178" stroke="#3d4a66" stroke-width="7" stroke-linecap="round"/>')
    leg = (f'<path d="M180 206 Q224 206 236 226" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
           '<path d="M180 206 Q224 206 236 226" fill="none" stroke="#6fb1e0" stroke-width="21" stroke-linecap="round"/>')
    torso = f'<path d="M156 210 Q150 160 178 146 H206 Q226 158 222 210 Z" fill="#f6a04d" {LINE}/>' \
        '<path d="M170 170 H210 M168 190 H214" stroke="#3d4a66" stroke-width="5" stroke-linecap="round"/>'
    arm = (f'<path d="M206 160 Q244 162 276 172" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
           f'<path d="M206 160 Q244 162 276 172" fill="none" stroke="{SKIN}" stroke-width="13" stroke-linecap="round"/>')
    head = _kid_head(196, 112, 36, mouth="open")
    front = ('<path d="M20 300 q30 -14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V372 H20 Z" fill="#bfe5f5" opacity=".95"/>'
             '<path d="M60 330 q20 -8 40 0 M220 340 q20 -8 40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
             '<path d="M330 120 h32 M320 140 h40" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>')
    return back_water + spray + hull + seat + leg + torso + column + arm + head + front


def _bacon(cx, cy, rot, length=270):
    top, bot = [], []
    n = 40
    for i in range(n + 1):
        t = -1 + 2 * i / n
        x = t * length / 2
        y = 16 * math.sin(t * 3 * math.pi)
        top.append((x, y - 22))
        bot.append((x, y + 22))
    d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in top) + " L" + " L".join(f"{x:.1f} {y:.1f}" for x, y in reversed(bot)) + " Z"
    fat = []
    for off, w in ((-7, 7), (9, 5)):
        pts = []
        for i in range(n + 1):
            t = -0.94 + 1.88 * i / n
            pts.append((t * length / 2, 16 * math.sin(t * 3 * math.pi) + off))
        fat.append(f'<path d="M{" L".join(f"{x:.1f} {y:.1f}" for x, y in pts)}" fill="none" stroke="#fbe3d6" stroke-width="{w}" stroke-linecap="round"/>')
    return (f'<g transform="translate({cx},{cy}) rotate({rot})">'
            f'<path d="{d}" fill="#d9645c" {LINE}/>' + "".join(fat) + '</g>')


def bacon():
    """培根: two wavy strips of crispy bacon on a plate."""
    plate = (f'<ellipse cx="200" cy="226" rx="176" ry="124" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="226" rx="140" ry="92" fill="none" stroke="#bcd7f5" stroke-width="6"/>')
    parsley = ('<g transform="translate(316,150)">'
               '<circle cx="0" cy="0" r="10" fill="#7cc36c"/><circle cx="12" cy="6" r="9" fill="#8fd07d"/><circle cx="2" cy="12" r="9" fill="#6fb35f"/></g>')
    return (shadow(200, 352, 150, 8) + plate + _bacon(200, 186, -10) + _bacon(200, 262, -10) + parsley)


def black_faced_spoonbill():
    """黑面琵鷺: a white bird with a black face and a long black spoon-shaped bill, standing in water."""
    water = (f'<ellipse cx="220" cy="344" rx="150" ry="26" fill="#bfe5f5" {THIN}/>'
             '<path d="M150 344 q20 -6 40 0 M240 350 q20 -6 40 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
    legs = (f'<path d="M216 262 L210 344 M250 262 L258 344" stroke="#3d3a40" stroke-width="8" stroke-linecap="round"/>'
            f'<path d="M196 346 h28 M246 346 h28" stroke="#3d3a40" stroke-width="6" stroke-linecap="round"/>')
    body = (f'<path d="M158 206 C170 160 280 150 330 188 L370 214 L332 222 C312 270 220 286 180 258 C156 244 150 226 158 206 Z" fill="#ffffff" {LINE}/>'
            '<path d="M220 200 q50 -10 96 16 M230 226 q44 -4 80 8" fill="none" stroke="#d9d4ce" stroke-width="5" stroke-linecap="round"/>')
    neck = (f'<path d="M168 214 C150 180 176 150 152 116 L120 132 C140 160 120 196 150 236 Z" fill="#ffffff" {LINE}/>')
    head = (f'<circle cx="138" cy="108" r="32" fill="#ffffff" {LINE}/>'
            '<path d="M112 92 q14 -10 30 0 q8 18 0 34 q-18 10 -36 -2 q-6 -16 6 -32 Z" fill="#2f2c32"/>'
            '<circle cx="128" cy="104" r="7" fill="#fff"/><circle cx="128" cy="104" r="4" fill="#5a4436"/>'
            '<path d="M150 80 q14 -6 24 4" fill="none" stroke="#f6e3a3" stroke-width="5" stroke-linecap="round"/>')
    bill = (f'<path d="M112 112 L70 176" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
            '<path d="M112 112 L70 176" stroke="#2f2c32" stroke-width="9" stroke-linecap="round"/>'
            f'<ellipse cx="62" cy="190" rx="16" ry="20" transform="rotate(32 62 190)" fill="#2f2c32" {THIN}/>')
    return shadow(230, 344, 110, 6) + water + legs + body + neck + bill + head


def waterwheel():
    """水車: a big wooden waterwheel turning in a stream, water pouring onto it from a trough."""
    cx, cy = 222, 214
    paddles = "".join(f'<g transform="rotate({a} {cx} {cy})"><rect x="{cx - 15}" y="{cy - 136}" width="30" height="42" rx="4" fill="#d9a877" {THIN}/></g>'
                      for a in range(0, 360, 30))
    rims = (f'<circle cx="{cx}" cy="{cy}" r="100" fill="none" stroke="{INK}" stroke-width="22"/>'
            f'<circle cx="{cx}" cy="{cy}" r="100" fill="none" stroke="#c4935f" stroke-width="13"/>')
    spokes = "".join(f'<g transform="rotate({a} {cx} {cy})">' + _outlined(f'M{cx} {cy} V{cy - 98}', "#b37845", 8) + '</g>'
                     for a in range(0, 360, 45))
    hub = (f'<circle cx="{cx}" cy="{cy}" r="22" fill="#8a6045" {LINE}/><circle cx="{cx}" cy="{cy}" r="8" fill="#5a4436"/>')
    post = f'<path d="M{cx} {cy} L{cx + 70} 330" stroke="{INK}" stroke-width="20" stroke-linecap="round"/><path d="M{cx} {cy} L{cx + 70} 330" stroke="#8a6045" stroke-width="11" stroke-linecap="round"/>'
    trough = (f'<path d="M30 56 L214 70 L212 92 L30 80 Z" fill="#b37845" {LINE}/>'
              '<path d="M34 64 L210 76" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>'
              f'<path d="M60 80 V120 M170 88 V124" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
              '<path d="M208 80 q20 0 26 18 q4 14 -4 22" fill="none" stroke="#8fc3ea" stroke-width="12" stroke-linecap="round"/>'
              '<circle cx="246" cy="100" r="5" fill="#8fc3ea"/><circle cx="240" cy="118" r="4" fill="#8fc3ea"/>')
    stream = ('<path d="M20 300 q30 -12 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V372 H20 Z" fill="#9fd3ec" opacity=".95" '
              f'stroke="{INK}" stroke-width="3.5"/>'
              '<path d="M60 330 q20 -8 40 0 M190 344 q20 -8 40 0 M290 326 q20 -8 40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
              '<circle cx="152" cy="292" r="7" fill="#ffffff" stroke="#8fc3ea" stroke-width="3"/>'
              '<circle cx="290" cy="290" r="6" fill="#ffffff" stroke="#8fc3ea" stroke-width="3"/>')
    return post + paddles + rims + spokes + hub + trough + stream


def awl():
    """錐子: an awl with a round wooden handle and a sharp metal point poking holes in leather."""
    leather = ('<g transform="rotate(-8 140 312)">'
               f'<rect x="40" y="282" width="220" height="64" rx="12" fill="#b0764a" {LINE}/>'
               '<path d="M56 296 H244 M56 332 H244" stroke="#d9a877" stroke-width="3" stroke-dasharray="7 7"/>'
               + "".join(f'<circle cx="{x}" cy="314" r="5" fill="#6e4a30"/>' for x in (70, 100, 130, 160))
               + '</g>')
    tool = ('<g transform="translate(236,186) rotate(-45)">'
            f'<path d="M-150 0 L-118 -5 L-118 5 Z" fill="#c9ccd6" {THIN}/>'
            f'<rect x="-120" y="-6" width="160" height="12" rx="5" fill="#c9ccd6" {THIN}/>'
            '<path d="M-110 -2 H30" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>'
            f'<rect x="30" y="-16" width="22" height="32" rx="5" fill="#9aa0ae" {THIN}/>'
            f'<path d="M50 -20 C80 -34 110 -44 140 -40 C176 -34 186 -14 186 0 C186 14 176 34 140 40 C110 44 80 34 50 20 Z" fill="#d9a877" {LINE}/>'
            '<path d="M80 -20 q40 -16 80 -6" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
            '<path d="M120 -30 q8 30 0 60" fill="none" stroke="#b37845" stroke-width="4" stroke-linecap="round"/>'
            '</g>')
    return shadow(150, 350, 120, 8) + leather + tool + sparkle(96, 250, 0.7)


def miso_soup():
    """味噌湯: a red bowl of miso soup with tofu cubes, seaweed and green onion."""
    steam = '<path d="M150 108 q-12 -18 0 -34 q12 -16 0 -34 M200 100 q-12 -18 0 -34 q12 -16 0 -34 M250 108 q-12 -18 0 -34 q12 -16 0 -34" fill="none" stroke="#d6c8bb" stroke-width="6" stroke-linecap="round"/>'
    foot = f'<rect x="150" y="322" width="100" height="26" rx="8" fill="#9a3a30" {LINE}/>'
    bowl = (f'<path d="M54 172 Q60 330 200 338 Q340 330 346 172 Z" fill="#c4473a" {LINE}/>'
            '<path d="M84 220 q14 64 70 92" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".35"/>'
            f'<ellipse cx="200" cy="172" rx="146" ry="42" fill="#6b2a24" {LINE}/>'
            '<ellipse cx="200" cy="176" rx="132" ry="34" fill="#dcae6e"/>'
            '<path d="M110 176 q30 -14 60 0 q30 14 60 0 M150 196 q30 -10 60 0 M190 158 q30 -10 60 0" fill="none" stroke="#ecca92" stroke-width="7" stroke-linecap="round"/>')
    tofu = "".join(f'<g transform="translate({x},{y})"><path d="M0 0 h20 l6 -6 h-20 Z" fill="#ffffff" stroke="#c9b8a6" stroke-width="2"/>'
                   f'<rect x="0" y="0" width="20" height="18" fill="#fbf7ee" stroke="#c9b8a6" stroke-width="2"/>'
                   f'<path d="M20 0 l6 -6 v18 l-6 6 Z" fill="#e9e1d3" stroke="#c9b8a6" stroke-width="2"/></g>'
                   for x, y in ((118, 168), (176, 182), (236, 166), (270, 186), (150, 150)))
    weed = "".join(f'<path d="M{x} {y} q14 -16 30 -4 q-6 14 -30 4 Z" fill="#3f6b3a"/>' for x, y in ((210, 158), (96, 186), (244, 194), (290, 160)))
    onion = "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="none" stroke="#7cc36c" stroke-width="4"/>' for x, y in ((140, 192), (206, 196), (230, 150), (312, 178), (170, 164)))
    return shadow(200, 352, 120, 8) + steam + foot + bowl + tofu + weed + onion


def wall():
    """圍牆: a brick wall going all the way around a yard, with a little house and tree inside."""
    L, T, R, B, h = (30, 206), (200, 120), (370, 206), (200, 292), 44

    def up(p):
        return (p[0], p[1] - h)

    def poly(pts, fill, extra=""):
        return f'<path d="M{" L".join(f"{x} {y}" for x, y in pts)} Z" fill="{fill}" {extra}/>'

    back = (poly([L, T, up(T), up(L)], "#c46e50", LINE) + poly([T, R, up(R), up(T)], "#d27d5c", LINE))
    ground = poly([L, T, R, B], "#a9dc8f", THIN)
    tree = (f'<rect x="132" y="150" width="16" height="44" rx="5" fill="#a0714f" {THIN}/>'
            f'<circle cx="140" cy="128" r="34" fill="#7cc36c" {LINE}/>'
            '<circle cx="128" cy="118" r="8" fill="#a6dd8c"/>')
    house = (f'<rect x="204" y="150" width="76" height="62" fill="#fff4e6" {LINE}/>'
             f'<path d="M194 154 L242 112 L290 154 Z" fill="#e8706a" {LINE}/>'
             f'<rect x="232" y="176" width="20" height="36" rx="3" fill="#c98f4f" {THIN}/>'
             f'<rect x="212" y="166" width="14" height="14" fill="#bfe5f5" {THIN}/>')

    def bricks(a, b, rows=3):
        out = []
        for i in range(1, rows):
            f = i / rows
            out.append(f'M{a[0]} {a[1] - h * f} L{b[0]} {b[1] - h * f}')
        return f'<path d="{" ".join(out)}" stroke="#f2c7a8" stroke-width="3"/>'

    def joints(a, b, n, rows=3):
        out = []
        for r in range(rows):
            y0 = h * r / rows
            y1 = h * (r + 1) / rows
            off = 0.5 / n if r % 2 else 0
            for k in range(n):
                f = k / n + off
                if 0 < f < 1:
                    x = a[0] + (b[0] - a[0]) * f
                    y = a[1] + (b[1] - a[1]) * f
                    out.append(f'M{x:.1f} {y - y0:.1f} V{y - y1:.1f}')
        return f'<path d="{" ".join(out)}" stroke="#f2c7a8" stroke-width="3"/>'

    fl = poly([L, B, up(B), up(L)], "#e08a66", LINE) + bricks(L, B) + joints(L, B, 7)
    fr = poly([B, R, up(R), up(B)], "#c97659", LINE) + bricks(B, R) + joints(B, R, 7)
    v1, v2 = (10.7, -5.4), (-10.7, -5.4)
    top_l = poly([up(L), up(B), (up(B)[0] + v1[0], up(B)[1] + v1[1]), (up(L)[0] + v1[0], up(L)[1] + v1[1])], "#efe4d6", THIN)
    top_r = poly([up(B), up(R), (up(R)[0] + v2[0], up(R)[1] + v2[1]), (up(B)[0] + v2[0], up(B)[1] + v2[1])], "#efe4d6", THIN)
    grass = '<path d="M60 300 q4 -12 8 0 q4 -12 8 0 M320 310 q4 -12 8 0 q4 -12 8 0 M180 340 q4 -12 8 0 q4 -12 8 0" fill="none" stroke="#7cc36c" stroke-width="4" stroke-linecap="round"/>'
    return shadow(200, 300, 175, 22) + back + ground + tree + house + fl + fr + top_l + top_r + grass


def moth():
    """飛蛾: a fuzzy brown moth with feathery antennae flying to a glowing light bulb."""
    bulb = ('<circle cx="96" cy="104" r="62" fill="#fff3b0" opacity=".55"/>'
            f'<path d="M96 0 V56" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="82" y="54" width="28" height="22" rx="4" fill="#9aa0ae" {THIN}/>'
            f'<circle cx="96" cy="100" r="28" fill="#ffe27a" {LINE}/>'
            '<path d="M86 100 q5 -10 10 0 q5 10 10 0" fill="none" stroke="#e0a43a" stroke-width="3"/>'
            '<path d="M40 150 l-14 10 M150 150 l14 10 M30 100 h-14" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/>')
    wing_f = 'M-10 -26 C-60 -84 -136 -78 -146 -22 C-128 20 -62 18 -10 8 Z'
    wing_h = 'M-10 6 C-74 14 -114 58 -92 96 C-60 106 -22 66 -6 34 Z'
    wings = (f'<path d="{wing_h}" fill="#d8bf9a" {LINE}/><path d="{wing_f}" fill="#bf9a72" {LINE}/>'
             '<circle cx="-86" cy="-26" r="14" fill="#e8d6b8" stroke="#8a6a55" stroke-width="3"/><circle cx="-86" cy="-26" r="6" fill="#8a6a55"/>'
             '<path d="M-40 -40 q-40 -16 -80 -6 M-56 0 q-36 -2 -70 -10" fill="none" stroke="#a07c58" stroke-width="4" stroke-linecap="round"/>'
             '<circle cx="-62" cy="58" r="8" fill="#b89670"/>')
    antenna = ('M-8 -74 C-20 -100 -30 -116 -46 -128')
    ant = (f'<path d="{antenna}" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
           + "".join(f'<path d="M{-8 - 4 * i * 0.95} {-74 - 6 * i} l{-10} {4}" stroke="{INK}" stroke-width="2.5" stroke-linecap="round"/>' for i in range(1, 8)))
    body = (f'<ellipse cx="0" cy="8" rx="20" ry="56" fill="#8f6d50" {LINE}/>'
            '<path d="M-16 20 h32 M-15 38 h30 M-12 54 h24" stroke="#6e5139" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="M-24 -30 q-6 -10 4 -14 q-4 -10 8 -12 q4 -10 12 -2 q8 -8 12 2 q12 2 8 12 q10 4 4 14 Z" fill="#c9a27a" {THIN}/>'
            f'<circle cx="0" cy="-58" r="20" fill="#a98463" {LINE}/>' + face(0, -60, 0.55, "smile", eye_gap=18))
    moth_g = (f'<g transform="translate(236,236) rotate(-38)">'
              f'{wings}<g transform="scale(-1,1)">{wings}</g>{ant}<g transform="scale(-1,1)">{ant}</g>{body}</g>')
    return bulb + moth_g


def _crystal(x, y, w, h, ang, light="#ece5fc", mid="#d6c8f6", dark="#b6a2ea"):
    tip = h + w * 0.8
    return (f'<g transform="translate({x},{y}) rotate({ang})">'
            f'<path d="M{-w / 2} 0 V{-h} L0 {-tip} L{w / 2} {-h} V0 Z" fill="{mid}"/>'
            f'<path d="M{-w / 2} 0 V{-h} L0 {-tip} L{-w * 0.1} {-h} V0 Z" fill="{light}"/>'
            f'<path d="M{w * 0.18} 0 V{-h} L0 {-tip} L{w / 2} {-h} V0 Z" fill="{dark}"/>'
            f'<path d="M{-w / 2} 0 V{-h} L0 {-tip} L{w / 2} {-h} V0 Z" fill="none" {LINE}/>'
            f'<path d="M{-w / 2} {-h} L{-w * 0.1} {-h} L0 {-tip} M{-w * 0.1} {-h} L{w * 0.18} {-h} L{w / 2} {-h}" fill="none" {THIN}/>'
            f'<path d="M{-w * 0.32} {-h * 0.2} V{-h * 0.75}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>'
            '</g>')


def crystal():
    """水晶: a sparkling cluster of clear lilac crystal points growing from a rock."""
    rock = (f'<path d="M64 330 Q70 296 120 300 Q160 284 210 292 Q262 282 300 298 Q342 300 340 330 Q336 356 300 358 H100 Q64 356 64 330 Z" '
            f'fill="#b9b4ae" {LINE}/>'
            '<path d="M110 336 q30 -8 60 0 M230 340 q30 -8 50 0" fill="none" stroke="#d6d1cb" stroke-width="5" stroke-linecap="round"/>')
    cluster = (_crystal(104, 318, 40, 70, -42) + _crystal(298, 318, 42, 76, 40)
               + _crystal(146, 312, 54, 136, -20) + _crystal(258, 312, 56, 126, 22)
               + _crystal(200, 310, 72, 180, 0))
    return (shadow(200, 360, 140, 8) + cluster + rock + sparkle(320, 110, 1.1, "#ffffff") + sparkle(88, 150, 0.8)
            + sparkle(232, 88, 0.6, "#ffffff") + sparkle(330, 210, 0.6))


def water_weed():
    """水草: green underwater plants swaying, with bubbles and a tiny fish."""
    back = (f'<rect x="40" y="48" width="320" height="316" rx="34" fill="#cfeaf6" {LINE}/>'
            '<path d="M46 90 q40 -10 80 0 t80 0 t80 0 t70 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>')
    gravel = (f'<path d="M42 320 q40 -16 80 -6 q50 -14 100 -2 q60 -12 136 4 V334 q0 28 -28 28 H70 q-28 0 -28 -28 Z" fill="#e9d3a6" {THIN}/>'
              + "".join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="6" fill="{c}"/>' for x, y, c in
                        ((80, 340, "#c9b08a"), (130, 330, "#d9a877"), (190, 344, "#b9b4ae"), (260, 336, "#c9b08a"), (320, 344, "#d9a877"))))

    def ribbon(x, ht, sway, color):
        return (f'<path d="M{x - 8} 330 C{x - 8 + sway} {330 - ht * 0.4} {x - 8 - sway} {330 - ht * 0.7} {x + sway * 0.4} {330 - ht} '
                f'C{x + 8 - sway} {330 - ht * 0.7} {x + 8 + sway} {330 - ht * 0.4} {x + 8} 330 Z" fill="{color}" {THIN}/>')
    tall = (ribbon(76, 230, 24, "#7cc36c") + ribbon(100, 190, -20, "#8fd07d") + ribbon(300, 250, -26, "#6fb35f")
            + ribbon(326, 200, 22, "#8fd07d") + ribbon(276, 170, 18, "#a6dd8c"))
    bush = []
    for sx, top in ((180, 130), (214, 150), (156, 180)):
        bush.append(f'<path d="M200 330 Q{(200 + sx) / 2} 260 {sx} {top}" fill="none" stroke="#5aa95f" stroke-width="5" stroke-linecap="round"/>')
    leaves = "".join(f'<ellipse cx="{x}" cy="{y}" rx="18" ry="10" transform="rotate({r} {x} {y})" fill="#7cc36c" {THIN}/>'
                     for x, y, r in ((172, 140, -30), (196, 130, 20), (188, 180, -20), (218, 160, 30), (204, 214, -30),
                                     (232, 196, 20), (166, 196, 30), (150, 230, -20), (220, 250, 20), (176, 262, -30)))
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#8fc3ea" stroke-width="3"/>'
                      for x, y, r in ((250, 110, 9), (262, 82, 6), (246, 60, 4), (120, 120, 7), (130, 96, 5)))
    fish = ('<g transform="translate(262,248)">'
            f'<path d="M-20 0 q20 -18 40 0 q-20 18 -40 0 Z" fill="#f6a04d" {THIN}/>'
            f'<path d="M18 0 l14 -10 v20 Z" fill="#f6a04d" {THIN}/><circle cx="-10" cy="-2" r="3" fill="#5a4436"/></g>')
    return back + "".join(bush) + leaves + tall + gravel + bubbles + fish


# ---------- ㄠ ----------

def remote_control():
    """遙控器: a TV remote with lots of colourful buttons, sending a signal from its tip."""
    body = ('<g transform="translate(200,222) rotate(-24)">'
            f'<rect x="-56" y="-150" width="112" height="300" rx="40" fill="#4a4f5e" {LINE}/>'
            '<rect x="-46" y="-140" width="92" height="280" rx="34" fill="#565c6d"/>'
            '<path d="M-40 -110 v180" stroke="#7a8092" stroke-width="6" stroke-linecap="round"/>'
            f'<circle cx="22" cy="-118" r="12" fill="#e8504a" {THIN}/>'
            '<circle cx="-20" cy="-120" r="6" fill="#f6c453"/>'
            f'<circle cx="0" cy="-66" r="30" fill="#8d93a3" {THIN}/>'
            f'<circle cx="0" cy="-66" r="12" fill="#c9ccd6" {THIN}/>'
            '<path d="M0 -90 l-6 8 h12 Z M0 -42 l-6 -8 h12 Z M-24 -66 l8 -6 v12 Z M24 -66 l-8 -6 v12 Z" fill="#4a4f5e"/>'
            + "".join(f'<rect x="{x - 12}" y="{y - 8}" width="24" height="16" rx="6" fill="#c9ccd6" {THIN}/>'
                      for x in (-28, 0, 28) for y in (0, 26, 52, 78))
            + "".join(f'<rect x="{x - 11}" y="104" width="22" height="14" rx="6" fill="{c}" {THIN}/>'
                      for x, c in ((-36, "#e8504a"), (-12, "#7cc36c"), (12, "#f6c453"), (36, "#6fb1e0")))
            + '</g>')
    waves = ('<path d="M226 52 q18 10 30 28 M218 30 q30 16 50 46 M210 8 q44 22 72 64" fill="none" stroke="#f6c453" '
             'stroke-width="6" stroke-linecap="round"/>')
    return shadow(200, 370, 90, 8) + waves + body


def cradle():
    """搖籃: a wooden rocking cradle with a sleeping baby under a blanket."""
    rockers = (_outlined('M56 318 Q200 380 344 318', "#b37845", 14)
               + _outlined('M120 300 L106 336 M280 300 L294 336', "#b37845", 12))
    back = f'<path d="M290 180 Q300 120 340 118 Q360 160 340 260 L290 270 Z" fill="#d9a877" {LINE}/>'
    basket = (f'<path d="M64 196 H336 Q344 300 290 310 H110 Q56 300 64 196 Z" fill="#e7bf86" {LINE}/>'
              '<path d="M90 230 H316 M96 262 H306" stroke="#c4935f" stroke-width="4" stroke-linecap="round"/>'
              + "".join(f'<path d="M{x} 200 V300" stroke="#c4935f" stroke-width="4"/>' for x in (120, 170, 220, 270)))
    pillow = f'<ellipse cx="128" cy="188" rx="48" ry="22" fill="#ffffff" {THIN}/>'
    baby = (f'<circle cx="132" cy="170" r="36" fill="{SKIN}" {LINE}/>'
            f'<path d="M98 168 A36 36 0 0 1 166 160 Q140 142 112 148 Q100 156 98 168 Z" fill="#f9b7c6" {THIN}/>'
            + _sleepy(134, 172, 0.7, gap=22))
    blanket = (f'<path d="M150 196 Q190 160 290 176 Q312 190 306 210 H154 Z" fill="#f9b7c6" {LINE}/>'
               + "".join(sparkle(x, y, 0.4, "#ffffff") for x, y in ((210, 190), (256, 186), (180, 202))))
    zz = _z(176, 110, 0.8) + _z(212, 80, 1.0) + _z(254, 48, 1.25)
    return shadow(200, 352, 150, 8) + rockers + back + pillow + baby + blanket + basket + zz


def anchor():
    """錨: a big ship's anchor with a chain looping from its ring."""
    col = "#6a7d9a"
    arms = _outlined('M86 236 Q100 340 200 344 Q300 340 314 236', col, 24)
    flukes = (f'<path d="M64 250 L86 206 L112 252 Z" fill="{col}" {LINE}/>'
              f'<path d="M336 250 L314 206 L288 252 Z" fill="{col}" {LINE}/>')
    shaft = f'<rect x="184" y="104" width="32" height="244" rx="12" fill="{col}" {LINE}/>'
    bar = f'<rect x="120" y="132" width="160" height="28" rx="12" fill="{col}" {LINE}/>'
    ring = (f'<circle cx="200" cy="82" r="28" fill="none" stroke="{INK}" stroke-width="22"/>'
            f'<circle cx="200" cy="82" r="28" fill="none" stroke="{col}" stroke-width="13"/>')
    chain = "".join(f'<ellipse cx="{x}" cy="{y}" rx="13" ry="8" transform="rotate({r} {x} {y})" fill="none" stroke="{INK}" stroke-width="10"/>'
                    f'<ellipse cx="{x}" cy="{y}" rx="13" ry="8" transform="rotate({r} {x} {y})" fill="none" stroke="#c9ccd6" stroke-width="5"/>'
                    for x, y, r in ((232, 62, -30), (256, 50, -10), (282, 48, 10), (306, 58, 30), (326, 76, 50), (340, 98, 70)))
    shine = '<path d="M194 180 V320" stroke="#9fb0c8" stroke-width="6" stroke-linecap="round"/>'
    return shadow(200, 360, 140, 8) + arms + flukes + shaft + shine + bar + chain + ring + sparkle(84, 110, 0.8)


def smiley_face():
    """笑臉: one big round yellow smiley face."""
    return (shadow(200, 362, 120, 10)
            + f'<circle cx="200" cy="200" r="150" fill="#ffd95a" {LINE}/>'
            '<path d="M96 140 q24 -60 90 -70" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".6"/>'
            '<ellipse cx="146" cy="160" rx="18" ry="26" fill="#5a4436"/><ellipse cx="254" cy="160" rx="18" ry="26" fill="#5a4436"/>'
            '<circle cx="152" cy="150" r="7" fill="#fff"/><circle cx="260" cy="150" r="7" fill="#fff"/>'
            '<ellipse cx="108" cy="226" rx="24" ry="14" fill="#f7a08a" opacity=".8"/><ellipse cx="292" cy="226" rx="24" ry="14" fill="#f7a08a" opacity=".8"/>'
            f'<path d="M120 222 Q200 330 280 222 Q200 250 120 222 Z" fill="#e97a7a" stroke="{EYE}" stroke-width="7" stroke-linejoin="round"/>'
            '<path d="M168 266 q32 22 64 0" fill="#f6b3b3"/>')


def safe():
    """保險箱: a heavy grey safe with a round number dial and a handle."""
    box = (f'<rect x="70" y="70" width="260" height="262" rx="22" fill="#8d93a3" {LINE}/>'
           f'<rect x="94" y="92" width="212" height="218" rx="12" fill="#a8aebc" {LINE}/>'
           f'<rect x="80" y="120" width="20" height="40" rx="6" fill="#6c7280" {THIN}/>'
           f'<rect x="80" y="242" width="20" height="40" rx="6" fill="#6c7280" {THIN}/>'
           f'<rect x="96" y="330" width="40" height="24" rx="6" fill="#6c7280" {LINE}/><rect x="264" y="330" width="40" height="24" rx="6" fill="#6c7280" {LINE}/>'
           '<path d="M108 108 h120" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>')
    ticks = "".join(f'<g transform="rotate({a} 190 200)"><path d="M190 146 v10" stroke="#5a4436" stroke-width="4" stroke-linecap="round"/></g>'
                    for a in range(0, 360, 30))
    dial = (f'<circle cx="190" cy="200" r="60" fill="#e4e7ee" {LINE}/>' + ticks
            + f'<circle cx="190" cy="200" r="34" fill="#c9ccd6" {LINE}/>'
            '<path d="M190 170 v22" stroke="#e8504a" stroke-width="6" stroke-linecap="round"/>'
            '<circle cx="190" cy="200" r="7" fill="#5a4436"/>')
    handle = (_outlined('M272 168 V232', "#c9ccd6", 14)
              + f'<circle cx="272" cy="168" r="12" fill="#c9ccd6" {THIN}/><circle cx="272" cy="232" r="12" fill="#c9ccd6" {THIN}/>')
    coins = (f'<ellipse cx="342" cy="346" rx="24" ry="10" fill="#f6c453" {THIN}/>'
             f'<ellipse cx="342" cy="336" rx="24" ry="10" fill="#f9d36b" {THIN}/>')
    return shadow(200, 356, 150, 8) + box + dial + handle + coins + sparkle(352, 70, 0.8)


def statue():
    """雕像: a grey stone statue of a person on a tall pedestal in a park, a bird on its head."""
    stone, dark = "#c3c6cd", "#a2a6b0"
    bushes = (f'<circle cx="74" cy="320" r="34" fill="#7cc36c" {LINE}/><circle cx="110" cy="334" r="26" fill="#8fd07d" {LINE}/>'
              f'<circle cx="326" cy="320" r="34" fill="#7cc36c" {LINE}/><circle cx="290" cy="334" r="26" fill="#8fd07d" {LINE}/>')
    base = (f'<rect x="120" y="330" width="160" height="30" rx="6" fill="{dark}" {LINE}/>'
            f'<rect x="138" y="236" width="124" height="98" rx="6" fill="{stone}" {LINE}/>'
            f'<rect x="128" y="226" width="144" height="18" rx="5" fill="{dark}" {LINE}/>'
            f'<rect x="164" y="262" width="72" height="40" rx="4" fill="#d9a877" {THIN}/>'
            '<path d="M176 276 h48 M176 290 h34" stroke="#b37845" stroke-width="4" stroke-linecap="round"/>')
    legs = f'<path d="M178 226 V180 H222 V226 Z" fill="{dark}" {LINE}/><path d="M200 186 V226" stroke="#8d929c" stroke-width="4"/>'
    body = f'<path d="M168 186 Q166 128 200 122 Q234 128 232 186 Z" fill="{stone}" {LINE}/>'
    arm_up = _outlined('M226 136 Q252 110 260 68', stone, 18)
    arm_dn = _outlined('M174 136 Q160 160 164 186', stone, 18)
    book = f'<rect x="244" y="46" width="34" height="26" rx="3" fill="{dark}" transform="rotate(-14 261 59)" {THIN}/>'
    head = (f'<circle cx="200" cy="96" r="30" fill="{stone}" {LINE}/>'
            '<path d="M186 96 q5 4 10 0 M204 96 q5 4 10 0" fill="none" stroke="#7a7f8a" stroke-width="3" stroke-linecap="round"/>'
            '<path d="M194 110 q6 4 12 0" fill="none" stroke="#7a7f8a" stroke-width="3" stroke-linecap="round"/>')
    bird = ('<g transform="translate(196,60)">'
            f'<ellipse cx="0" cy="0" rx="18" ry="13" fill="#8fc3ea" {THIN}/>'
            f'<circle cx="14" cy="-10" r="9" fill="#8fc3ea" {THIN}/>'
            '<path d="M22 -10 l8 2 l-8 3 Z" fill="#f6c453"/><circle cx="16" cy="-12" r="2.4" fill="#5a4436"/>'
            f'<path d="M-16 -2 l-12 -6 l4 12 Z" fill="#6fb1e0" {THIN}/></g>')
    return shadow(200, 362, 150, 8) + bushes + base + legs + body + arm_dn + arm_up + book + head + bird


def vaulting_box():
    """跳箱: a stacked wooden gym vaulting box with a child leaping over it, legs wide."""
    mat = f'<rect x="36" y="334" width="328" height="28" rx="10" fill="#6fb1e0" {LINE}/>'
    tiers = []
    for i, y in enumerate((240, 264, 288, 312)):
        w0 = 116 + i * 14
        w1 = 116 + (i + 1) * 14
        tiers.append(f'<path d="M{200 - w0} {y} L{200 + w0} {y} L{200 + w1} {y + 24} L{200 - w1} {y + 24} Z" '
                     f'fill="{"#e2b071" if i % 2 else "#d9a35e"}" {LINE}/>')
    top = (f'<path d="M84 240 Q86 214 112 212 H288 Q314 214 316 240 Z" fill="#fbf3e4" {LINE}/>'
           '<path d="M120 224 h160" stroke="#e4d6c2" stroke-width="4" stroke-dasharray="6 6"/>')
    legs = (_outlined('M186 146 Q140 136 88 140', "#6fb1e0", 22) + _outlined('M214 146 Q260 136 312 140', "#6fb1e0", 22)
            + f'<ellipse cx="72" cy="140" rx="20" ry="12" fill="#3d4a66" {THIN}/>'
            + f'<ellipse cx="328" cy="140" rx="20" ry="12" fill="#3d4a66" {THIN}/>')
    shorts = f'<path d="M170 132 H230 L236 158 H164 Z" fill="#3d4a66" {LINE}/>'
    hands = (_outlined('M180 104 L162 208', SKIN, 13) + _outlined('M220 104 L238 208', SKIN, 13)
             + f'<ellipse cx="160" cy="212" rx="14" ry="8" fill="{SKIN}" {THIN}/><ellipse cx="240" cy="212" rx="14" ry="8" fill="{SKIN}" {THIN}/>')
    shirt = f'<path d="M172 138 Q170 96 200 92 Q230 96 228 138 Z" fill="#f6a04d" {LINE}/>'
    head = _kid_head(200, 64, 32, mouth="open")
    lines = ('<path d="M40 70 h30 M34 92 h24 M330 70 h30 M342 92 h24" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>'
             '<path d="M120 180 q16 -6 32 0 M248 180 q16 -6 32 0" fill="none" stroke="#c9b8a6" stroke-width="4" stroke-linecap="round"/>')
    return mat + "".join(tiers) + top + legs + shorts + shirt + hands + head + lines


def _swimmer(cap="#e8504a", suit="#6fb1e0"):
    """A child standing straight with arms raised above the head, in local coords (head at 0,0)."""
    return (_outlined('M-12 22 L-8 -64', SKIN, 14) + _outlined('M12 22 L8 -64', SKIN, 14)
            + _outlined('M-11 96 L-12 168', SKIN, 16) + _outlined('M11 96 L12 168', SKIN, 16)
            + f'<path d="M-24 28 Q-26 22 -12 20 H12 Q26 22 24 28 L24 104 Q0 114 -24 104 Z" fill="{suit}" {LINE}/>'
            + f'<circle cx="0" cy="0" r="27" fill="{SKIN}" {LINE}/>'
            + f'<path d="M-27 2 A27 27 0 0 1 27 2 Q0 -10 -27 2 Z" fill="{cap}" {THIN}/>'
            + face(0, 6, 0.5, "smile", eye_gap=20))


def diving():
    """跳水: a child diving head-first from a springboard down into a pool, splash where they go in."""
    board = (f'<rect x="20" y="200" width="40" height="172" fill="#c9ccd6" {LINE}/>'
             f'<rect x="20" y="180" width="140" height="18" rx="7" fill="#6fb1e0" {LINE}/>')
    pool = (_water(286, "#7fc0e6", 20, 380, 372, 10)
            + '<path d="M70 326 q20 -8 40 0 M160 346 q20 -8 40 0 M250 330 q20 -8 40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    kid = f'<g transform="translate(232,190) rotate(146) scale(.9)">{_swimmer()}</g>'
    splash = ('<path d="M266 290 q-10 -40 6 -50 q2 26 14 34 q2 -34 18 -40 q-4 30 6 50 q10 -24 26 -24 q-14 20 -10 34 Z" '
              'fill="#ffffff" stroke="#8fc3ea" stroke-width="3.5" stroke-linejoin="round"/>'
              '<circle cx="262" cy="232" r="6" fill="#ffffff" stroke="#8fc3ea" stroke-width="3"/>'
              '<circle cx="340" cy="250" r="5" fill="#ffffff" stroke="#8fc3ea" stroke-width="3"/>')
    arc = '<path d="M120 170 Q150 60 210 110" fill="none" stroke="#c9b8a6" stroke-width="5" stroke-dasharray="4 12" stroke-linecap="round"/>'
    return board + pool + arc + kid + splash


def diving_board():
    """跳板: a long springboard sticking out over a pool, a child standing at its end ready to jump."""
    pool = (_water(272, "#7fc0e6", 20, 380, 372, 10)
            + '<path d="M120 310 q20 -8 40 0 M240 330 q20 -8 40 0 M300 300 q20 -8 40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    deck = f'<path d="M20 230 H96 V372 H20 Z" fill="#f4ece4" {LINE}/>' \
        '<path d="M20 270 H96 M20 310 H96 M20 350 H96 M58 230 V372" stroke="#d6c8bb" stroke-width="3"/>'
    stand = (f'<path d="M40 230 L56 210 H96 L104 230 Z" fill="#6fb1e0" {LINE}/>'
             f'<path d="M40 210 V130 M40 150 H62 M40 176 H62" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    board = (f'<path d="M50 196 L334 206 Q348 208 348 220 L348 226 L50 216 Z" fill="#ffffff" {LINE}/>'
             '<path d="M70 206 L324 214" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>')
    kid = f'<g transform="translate(300,88) scale(.7)">{_swimmer(cap="#f6c453", suit="#e8504a")}</g>'
    spring = '<path d="M352 166 q10 10 0 20 M364 156 q18 20 0 40" fill="none" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>'
    return pool + deck + stand + board + kid + spring + sparkle(180, 90, 0.8)


def thatched_hut():
    """茅屋: a small mud hut with a thick golden straw roof and a wooden door."""
    ground = f'<ellipse cx="200" cy="344" rx="176" ry="24" fill="#a9dc8f" {THIN}/>'
    walls = (f'<rect x="96" y="196" width="208" height="146" rx="8" fill="#e8c99a" {LINE}/>'
             '<path d="M112 250 q20 -6 34 2 M250 300 q20 -6 34 2 M120 312 q16 -4 28 2" fill="none" stroke="#cfa877" stroke-width="5" stroke-linecap="round"/>')
    door = (f'<path d="M176 342 V266 Q200 246 224 266 V342 Z" fill="#a0714f" {LINE}/>'
            '<path d="M200 256 V342" stroke="#7d5438" stroke-width="4"/>')
    window = (f'<rect x="240" y="226" width="40" height="36" rx="4" fill="#5a4436" {THIN}/>'
              f'<path d="M260 226 V262 M240 244 H280" stroke="#a0714f" stroke-width="5"/>')
    roof = (f'<path d="M40 226 Q60 200 96 160 Q150 76 200 54 Q250 76 304 160 Q340 200 360 226 Q330 238 300 228 Q270 240 240 228 '
            f'Q210 242 180 228 Q150 240 120 228 Q90 240 66 228 Q52 236 40 226 Z" fill="#f2c55e" {LINE}/>')
    straw = "".join(f'<path d="M{x1} {y1} L{x2} {y2}" stroke="#d9a23a" stroke-width="4" stroke-linecap="round"/>'
                    for x1, y1, x2, y2 in ((200, 70, 190, 130), (178, 84, 150, 150), (222, 84, 250, 150), (156, 108, 116, 190),
                                           (244, 108, 284, 190), (200, 150, 196, 214), (140, 168, 128, 218), (260, 168, 272, 218),
                                           (96, 190, 80, 222), (304, 190, 320, 222)))
    band = '<path d="M84 180 Q200 150 316 180" fill="none" stroke="#c98f2f" stroke-width="6" stroke-linecap="round"/>'
    tuft = f'<path d="M190 58 q10 -26 20 0" fill="#f2c55e" {THIN}/>'
    return shadow(200, 346, 150, 8) + ground + walls + door + window + roof + straw + band + tuft


def food_container():
    """保鮮盒: a see-through plastic food box with a blue snap-lock lid, leftovers inside."""
    back = f'<rect x="70" y="160" width="260" height="170" rx="22" fill="#e6f4fb" {LINE}/>'
    rice = f'<path d="M86 300 Q90 240 150 236 Q196 240 196 300 Z" fill="#ffffff" stroke="#c9b8a6" stroke-width="3"/>' + \
        "".join(f'<ellipse cx="{x}" cy="{y}" rx="5" ry="3" fill="#f4ece4"/>' for x, y in ((120, 262), (150, 252), (170, 270), (110, 284), (140, 280)))
    broc = ('<g transform="translate(240,250)">'
            f'<rect x="-8" y="10" width="16" height="36" rx="6" fill="#a6dd8c" {THIN}/>'
            f'<circle cx="-16" cy="4" r="16" fill="#5aa95f" {THIN}/><circle cx="14" cy="2" r="17" fill="#6fb35f" {THIN}/>'
            f'<circle cx="0" cy="-10" r="17" fill="#7cc36c" {THIN}/></g>')
    carrot = "".join(f'<circle cx="{x}" cy="{y}" r="13" fill="#f6a04d" {THIN}/><circle cx="{x}" cy="{y}" r="5" fill="#f9c27a"/>'
                     for x, y in ((290, 290), (272, 306), (306, 260)))
    egg = f'<rect x="196" y="282" width="56" height="28" rx="10" fill="#f9e07a" {THIN}/><path d="M210 290 q6 10 0 18 M226 290 q6 10 0 18" stroke="#e6c24a" stroke-width="3" fill="none"/>'
    front = ('<rect x="70" y="160" width="260" height="170" rx="22" fill="#bfe5f5" opacity=".35"/>'
             '<path d="M88 190 V300" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>'
             f'<rect x="70" y="160" width="260" height="170" rx="22" fill="none" {LINE}/>')
    lid = (f'<path d="M56 138 Q56 116 80 116 H320 Q344 116 344 138 V166 H56 Z" fill="#6fb1e0" {LINE}/>'
           '<path d="M80 130 H320" stroke="#a7d3f2" stroke-width="6" stroke-linecap="round"/>')
    clips = (f'<rect x="170" y="156" width="60" height="38" rx="8" fill="#4f97c9" {LINE}/>'
             f'<rect x="20" y="150" width="34" height="56" rx="8" fill="#4f97c9" {LINE}/>'
             f'<rect x="346" y="150" width="34" height="56" rx="8" fill="#4f97c9" {LINE}/>')
    return shadow(200, 344, 150, 8) + back + rice + broc + egg + carrot + front + lid + clips


def abalone():
    """鮑魚: an abalone on a plate: its oval shell with a row of little holes, the soft body on top."""
    plate = (f'<ellipse cx="200" cy="246" rx="174" ry="110" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="246" rx="140" ry="82" fill="none" stroke="#bcd7f5" stroke-width="6"/>')
    shell = (f'<path d="M66 214 C70 140 170 104 260 116 C334 128 352 196 330 248 C306 300 220 318 150 304 C90 292 62 262 66 214 Z" '
             f'fill="#9c8a6a" {LINE}/>'
             '<path d="M90 220 C100 160 180 132 256 140 M104 250 C120 190 190 164 260 174" fill="none" stroke="#7f6f52" stroke-width="5" stroke-linecap="round"/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="7" fill="#4a3f30" stroke="#d6c8a8" stroke-width="2.5"/>'
                       for x, y in ((96, 196), (118, 168), (146, 146), (178, 132), (212, 126), (246, 126))))
    pearl = '<path d="M310 192 C320 240 290 286 230 300" fill="none" stroke="#bfe0e6" stroke-width="9" stroke-linecap="round" opacity=".9"/>' \
        '<path d="M300 210 C304 246 282 274 246 288" fill="none" stroke="#f2c6e0" stroke-width="6" stroke-linecap="round" opacity=".9"/>'
    meat = (f'<path d="M128 232 C128 196 186 176 238 182 C290 190 304 222 290 254 C276 284 222 294 180 288 C140 282 128 262 128 232 Z" '
            f'fill="#f3d58c" {LINE}/>'
            '<path d="M140 236 C142 206 190 192 236 196 C278 202 290 226 280 250 C268 274 222 282 184 276 C150 272 140 258 140 236 Z" '
            'fill="none" stroke="#c9a24f" stroke-width="5" stroke-dasharray="3 8" stroke-linecap="round"/>'
            '<path d="M176 222 q30 -16 70 -6" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>')
    return shadow(200, 352, 150, 8) + plate + shell + pearl + meat + sparkle(330, 120, 0.7)


def xiao_flute():
    """簫: a long straight bamboo flute standing upright, with finger holes, bamboo joints and a red tassel."""
    g = ('<g transform="rotate(12 200 200)">'
         f'<rect x="184" y="34" width="32" height="300" rx="10" fill="#e2be78" {LINE}/>'
         '<path d="M192 46 V320" stroke="#f4dca8" stroke-width="6" stroke-linecap="round"/>'
         + "".join(f'<path d="M184 {y} H216" stroke="#b58a44" stroke-width="5"/>' for y in (100, 190, 270))
         + f'<path d="M190 34 q10 14 20 0" fill="#5a4436" {THIN}/>'
         + "".join(f'<ellipse cx="200" cy="{y}" rx="6" ry="7.5" fill="#5a4436"/>' for y in (140, 164, 210, 234, 296))
         + f'<path d="M200 334 V350" stroke="#e8504a" stroke-width="5"/>'
         f'<circle cx="200" cy="352" r="7" fill="#e8504a" {THIN}/>'
         f'<path d="M192 356 L184 392 H216 L208 356 Z" fill="#e8504a" {THIN}/>'
         '<path d="M194 364 L190 388 M200 364 V388 M206 364 L210 388" stroke="#c73a35" stroke-width="2.5"/>'
         '</g>')
    notes = _note(110, 110, 1.0, "#8fc3ea") + _note(290, 90, 0.9, "#f6c453") + _note(306, 200, 0.8, "#f9b7c6") + _note(96, 230, 0.8, "#a9dcc8")
    return shadow(200, 372, 50, 6) + g + notes


def principal():
    """校長: a grown-up in a suit with glasses speaking into a microphone behind a school podium."""
    coat = _adult_body("#6a5a8a")
    shirt = (f'<path d="M168 296 L200 340 L232 296 Z" fill="#ffffff" {THIN}/>'
             f'<path d="M193 302 H207 L210 336 L200 346 L190 336 Z" fill="#e8504a" {THIN}/>')
    head = _adult_head("#9a9aa2")
    glasses = ('<circle cx="176" cy="214" r="17" fill="#ffffff" fill-opacity=".25" stroke="#5a4436" stroke-width="4"/>'
               '<circle cx="224" cy="214" r="17" fill="#ffffff" fill-opacity=".25" stroke="#5a4436" stroke-width="4"/>'
               '<path d="M193 212 q7 -6 14 0 M159 210 L132 204 M241 210 L268 204" fill="none" stroke="#5a4436" stroke-width="4"/>')
    podium = (f'<path d="M96 302 H304 L290 380 H110 Z" fill="#c98f4f" {LINE}/>'
              f'<rect x="84" y="292" width="232" height="22" rx="6" fill="#b37845" {LINE}/>'
              f'<circle cx="200" cy="346" r="24" fill="#f6c453" {THIN}/>'
              f'<path d="M200 330 l5 10 l11 1 l-8 7 l3 11 l-11 -6 l-11 6 l3 -11 l-8 -7 l11 -1 Z" fill="#ffffff"/>')
    mic = (f'<path d="M250 296 Q252 270 234 256" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
           '<path d="M250 296 Q252 270 234 256" fill="none" stroke="#5f6475" stroke-width="4" stroke-linecap="round"/>'
           f'<rect x="216" y="240" width="22" height="30" rx="10" fill="#3d4a66" transform="rotate(-40 227 255)" {THIN}/>')
    sound = '<path d="M296 150 q14 14 0 30 M314 138 q26 28 0 56" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>'
    return shadow(200, 380, 130, 6) + coat + shirt + head + glasses + podium + mic + sound


def swamp():
    """沼澤: murky green-brown swamp water with reeds and cattails, a frog sitting on a log."""
    bank = f'<path d="M24 210 Q120 180 200 196 Q300 176 376 206 V340 Q376 364 350 364 H50 Q24 364 24 340 Z" fill="#9b8a5e" {LINE}/>'
    water = (f'<path d="M44 236 Q130 206 210 222 Q300 206 356 232 Q372 290 330 330 Q200 356 70 330 Q30 290 44 236 Z" fill="#7d9468" {LINE}/>'
             '<path d="M80 270 q30 -10 60 0 M210 300 q30 -10 60 0 M120 316 q20 -6 40 0" fill="none" stroke="#a3b78c" stroke-width="5" stroke-linecap="round"/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#c4d1ad" stroke-width="3"/>' for x, y, r in ((300, 270, 7), (312, 256, 4), (150, 244, 5))))

    def cattail(x, y, ht, lean):
        return (f'<path d="M{x} {y} Q{x + lean / 2} {y - ht / 2} {x + lean} {y - ht}" fill="none" stroke="#5aa95f" stroke-width="5" stroke-linecap="round"/>'
                f'<rect x="{x + lean - 8}" y="{y - ht - 4}" width="16" height="40" rx="8" fill="#8a6045" {THIN} '
                f'transform="rotate({lean / 3} {x + lean} {y - ht})"/>')
    reeds = (''.join(f'<path d="M{x} {y} q{d} -60 {d * 2} -120" fill="none" stroke="#6fb35f" stroke-width="6" stroke-linecap="round"/>'
                     for x, y, d in ((52, 250, 4), (70, 254, -6), (330, 246, 6), (346, 250, -4), (88, 252, 8)))
             + cattail(60, 252, 150, -10) + cattail(80, 256, 120, 14) + cattail(338, 248, 160, 8) + cattail(320, 250, 118, -14))
    log = (f'<rect x="150" y="262" width="130" height="34" rx="16" fill="#a0714f" {LINE}/>'
           f'<ellipse cx="278" cy="279" rx="12" ry="16" fill="#d9a877" {THIN}/><circle cx="278" cy="279" r="5" fill="none" stroke="#a0714f" stroke-width="2.5"/>')
    frog = ('<g transform="translate(206,230)">'
            f'<ellipse cx="0" cy="20" rx="36" ry="24" fill="#8fd07d" {LINE}/>'
            f'<circle cx="-18" cy="-6" r="14" fill="#8fd07d" {LINE}/><circle cx="18" cy="-6" r="14" fill="#8fd07d" {LINE}/>'
            '<circle cx="-18" cy="-6" r="7" fill="#5a4436"/><circle cx="18" cy="-6" r="7" fill="#5a4436"/>'
            '<circle cx="-16" cy="-9" r="2.5" fill="#fff"/><circle cx="20" cy="-9" r="2.5" fill="#fff"/>'
            '<path d="M-14 16 q14 10 28 0" fill="none" stroke="#5a4436" stroke-width="3.5" stroke-linecap="round"/>'
            '<ellipse cx="-26" cy="12" rx="7" ry="4" fill="#f7a8a0"/><ellipse cx="26" cy="12" rx="7" ry="4" fill="#f7a8a0"/></g>')
    mud = '<path d="M40 350 q20 -10 40 0 M300 352 q20 -10 40 0" fill="none" stroke="#7d6c48" stroke-width="5" stroke-linecap="round"/>'
    fly = '<circle cx="300" cy="120" r="4" fill="#5a4436"/><path d="M296 116 q-6 -8 0 -10 M304 116 q6 -8 0 -10" fill="none" stroke="#8a6a55" stroke-width="2"/>'
    return bank + water + reeds + log + frog + mud + fly


def fried_noodles():
    """炒麵: brown stir-fried noodles with cabbage and carrot tossed in a black wok, steam rising."""
    steam = '<path d="M150 90 q-12 -18 0 -34 q12 -16 0 -30 M210 84 q-12 -18 0 -34 q12 -16 0 -30" fill="none" stroke="#d6c8bb" stroke-width="6" stroke-linecap="round"/>'
    handle = (_outlined('M330 200 L376 186', "#3d3a40", 14)
              + f'<path d="M24 196 q-6 -16 10 -20 q16 -2 22 10" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
              '<path d="M24 196 q-6 -16 10 -20 q16 -2 22 10" fill="none" stroke="#3d3a40" stroke-width="6" stroke-linecap="round"/>')
    wok = (f'<path d="M40 190 Q60 330 200 336 Q340 330 360 190 Z" fill="#4a4f5e" {LINE}/>'
           '<path d="M80 230 q30 70 100 84" fill="none" stroke="#7a8092" stroke-width="8" stroke-linecap="round"/>'
           f'<ellipse cx="200" cy="190" rx="160" ry="34" fill="#3d3a40" {LINE}/>')
    pile = f'<path d="M66 196 Q90 126 200 118 Q310 126 334 196 Q200 224 66 196 Z" fill="#c98a4b" {LINE}/>'
    curls = "".join(f'<path d="M{x} {y} q14 -18 28 0 q14 18 28 0 q14 -18 28 0" fill="none" stroke="{c}" stroke-width="6" stroke-linecap="round"/>'
                    for x, y, c in ((92, 180, "#a8692f"), (150, 160, "#e0a866"), (210, 176, "#a8692f"), (120, 196, "#e0a866"),
                                    (180, 140, "#a8692f"), (236, 150, "#e0a866"), (250, 192, "#a8692f")))
    veg = ('<path d="M150 170 q14 -18 30 -4 q-4 16 -30 4 Z" fill="#8fd07d" stroke="#5aa95f" stroke-width="2.5"/>'
           '<path d="M250 168 q14 -18 30 -4 q-4 16 -30 4 Z" fill="#a6dd8c" stroke="#5aa95f" stroke-width="2.5"/>'
           '<path d="M104 176 q14 -14 28 -2 q-6 12 -28 2 Z" fill="#a6dd8c" stroke="#5aa95f" stroke-width="2.5"/>'
           '<rect x="200" y="134" width="24" height="9" rx="3" fill="#f6a04d" transform="rotate(20 212 138)"/>'
           '<rect x="130" y="146" width="22" height="9" rx="3" fill="#f6a04d" transform="rotate(-24 141 150)"/>'
           '<rect x="280" y="184" width="22" height="9" rx="3" fill="#f6a04d" transform="rotate(10 291 188)"/>')
    sticks = (_outlined('M246 108 L330 30', "#d9a877", 7) + _outlined('M262 116 L348 44', "#d9a877", 7))
    return shadow(200, 346, 150, 8) + steam + handle + wok + pile + curls + veg + sticks


def straw_mat():
    """草蓆: a woven straw sleeping mat half rolled up, with cloth edges."""
    flat = (f'<path d="M40 310 L236 186 L362 236 L174 368 Z" fill="#ecd28f" {LINE}/>')
    weave = []
    for i in range(1, 12):
        f = i / 12
        ax, ay = 40 + (236 - 40) * f, 310 + (186 - 310) * f
        bx, by = 174 + (362 - 174) * f, 368 + (236 - 368) * f
        weave.append(f'M{ax:.1f} {ay:.1f} L{bx:.1f} {by:.1f}')
    weave_s = f'<path d="{" ".join(weave)}" stroke="#cfae62" stroke-width="3"/>'
    edges = ('<path d="M40 310 L236 186" stroke="#5aa0b8" stroke-width="12" stroke-linecap="round"/>'
             '<path d="M174 368 L362 236" stroke="#5aa0b8" stroke-width="12" stroke-linecap="round"/>')
    roll = ('<g transform="translate(300,212) rotate(22)">'
            f'<rect x="-120" y="-40" width="130" height="80" rx="10" fill="#e6c579" {LINE}/>'
            + "".join(f'<path d="M{x} -38 V38" stroke="#cfae62" stroke-width="3"/>' for x in range(-108, 10, 12))
            + '<rect x="-120" y="-40" width="130" height="10" fill="#5aa0b8"/><rect x="-120" y="30" width="130" height="10" fill="#5aa0b8"/>'
            f'<rect x="-120" y="-40" width="130" height="80" rx="10" fill="none" {LINE}/>'
            f'<ellipse cx="10" cy="0" rx="22" ry="40" fill="#e6c579" {LINE}/>'
            '<path d="M10 0 m-4 0 a4 6 0 1 1 8 0 a10 16 0 1 1 -20 0 a16 26 0 1 1 32 0" fill="none" stroke="#b58a44" stroke-width="3.5"/>'
            '</g>')
    return shadow(200, 360, 160, 10) + flat + weave_s + edges + roll


def haystack():
    """草堆: a big round golden haystack in a green field, a pitchfork leaning on it."""
    field = f'<path d="M20 320 Q200 290 380 320 V350 Q380 372 356 372 H44 Q20 372 20 350 Z" fill="#a9dc8f" {LINE}/>'
    stack = (f'<path d="M58 330 Q48 180 120 120 Q200 50 280 120 Q352 180 342 330 Q200 350 58 330 Z" fill="#f2c55e" {LINE}/>'
             f'<path d="M86 236 Q200 208 314 236 L320 262 Q200 236 80 262 Z" fill="#e0a83a" {THIN}/>')
    straws = "".join(f'<path d="M{x} {y} q{d} -18 {d * 2} -34" fill="none" stroke="#d9a23a" stroke-width="4" stroke-linecap="round"/>'
                     for x, y, d in ((120, 160, 4), (170, 120, -4), (230, 118, 6), (280, 170, -6), (110, 300, 6), (170, 300, -4),
                                     (240, 306, 4), (300, 296, -6), (150, 210, 2), (260, 210, -2)))
    loose = ('<path d="M196 54 q4 -16 0 -26 M206 56 q8 -14 14 -18" fill="none" stroke="#d9a23a" stroke-width="4" stroke-linecap="round"/>'
             '<path d="M40 340 l20 -10 M352 332 l-20 -8" stroke="#d9a23a" stroke-width="4" stroke-linecap="round"/>')
    fork = (_outlined('M312 336 L360 120', "#b37845", 8)
            + f'<path d="M346 126 L376 132 M350 118 L344 84 M360 120 L360 86 M370 124 L376 90 M344 120 L374 128" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
            '<path d="M346 126 L376 132 M350 118 L344 84 M360 120 L360 86 M370 124 L376 90 M344 120 L374 128" stroke="#c9ccd6" stroke-width="4" stroke-linecap="round"/>')
    return field + stack + straws + loose + fork


# ---------- ㄡ ----------

def finger():
    """手指: a hand pointing straight up with its index finger, the fingertip sparkling."""
    sleeve = f'<path d="M140 316 H262 L270 376 H132 Z" fill="#8fc3ea" {LINE}/>'
    fist = (f'<path d="M136 214 Q132 186 160 184 H246 Q276 188 272 222 L268 290 Q262 322 226 324 H170 Q140 322 138 290 Z" fill="{SKIN}" {LINE}/>')
    index = f'<path d="M164 196 V82 Q164 58 186 58 Q208 58 208 82 V196 Z" fill="{SKIN}" {LINE}/>' \
        '<path d="M174 84 q12 -12 24 0" fill="none" stroke="#f6c8a8" stroke-width="4" stroke-linecap="round"/>' \
        '<path d="M172 156 q14 6 28 0" fill="none" stroke="#e8b48e" stroke-width="3.5" stroke-linecap="round"/>'
    curls = "".join(f'<path d="M{x} 196 q0 -18 18 -18 q18 0 18 18 v{h} q0 12 -18 12 q-18 0 -18 -12 Z" fill="{SKIN}" {THIN}/>'
                    for x, h in ((206, 34), (234, 30)))
    thumb = f'<path d="M140 246 Q132 214 156 214 Q190 220 218 252 Q226 266 210 270 Q180 270 150 262 Z" fill="{SKIN}" {LINE}/>'
    nail = f'<path d="M174 72 q12 -10 24 0 v10 q-12 6 -24 0 Z" fill="#ffd9d0" stroke="#e8b48e" stroke-width="2.5"/>'
    glow = '<circle cx="186" cy="52" r="34" fill="#fff3b0" opacity=".7"/>'
    return (glow + sleeve + fist + curls + index + nail + thumb
            + sparkle(186, 28, 1.0) + sparkle(240, 60, 0.7) + sparkle(130, 70, 0.6, "#f48f9b"))


def mail_carrier():
    """郵差: a mail carrier in a green uniform and cap with a mail bag, holding up a letter."""
    green = "#4f9a5a"
    coat = _adult_body(green)
    collar = (f'<path d="M168 296 L200 326 L232 296 L222 292 L200 312 L178 292 Z" fill="#3f7e48" {THIN}/>'
              '<path d="M200 330 V378" stroke="#3f7e48" stroke-width="4"/>'
              '<circle cx="200" cy="346" r="4.5" fill="#f6c453"/><circle cx="200" cy="368" r="4.5" fill="#f6c453"/>')
    strap = _outlined('M132 316 L292 372', "#a0714f", 12)
    bag = (f'<path d="M256 318 H356 Q364 318 364 326 V372 H252 V326 Q252 318 256 318 Z" fill="#b37845" {LINE}/>'
           f'<path d="M252 322 H364 V346 Q308 358 252 346 Z" fill="#c98f4f" {THIN}/>'
           f'<rect x="270" y="300" width="56" height="30" rx="3" fill="#ffffff" transform="rotate(-8 298 315)" {THIN}/>'
           f'<rect x="300" y="290" width="50" height="30" rx="3" fill="#fdf1c7" transform="rotate(10 325 305)" {THIN}/>')
    head = _adult_head(with_hair=False)
    hair = f'<path d="M132 192 q-2 -26 14 -36 l8 30 Z M268 192 q2 -26 -14 -36 l-8 30 Z" fill="#5a3d2e" {THIN}/>'
    cap = (f'<path d="M126 150 C120 100 160 82 200 82 C240 82 280 100 274 150 Z" fill="{green}" {LINE}/>'
           f'<rect x="128" y="138" width="144" height="20" rx="8" fill="#3f7e48" {LINE}/>'
           f'<path d="M128 156 Q200 188 272 156 Q200 166 128 156 Z" fill="#2f5e36" {THIN}/>'
           f'<circle cx="200" cy="114" r="13" fill="#f6c453" {THIN}/>'
           '<path d="M192 114 h16 M200 106 v16" stroke="#4f9a5a" stroke-width="3.5" stroke-linecap="round"/>')
    letter = ('<g transform="translate(78,248) rotate(-12)">'
              f'<rect x="-46" y="-32" width="92" height="62" rx="5" fill="#ffffff" {LINE}/>'
              '<path d="M-44 -28 L0 6 L44 -28" fill="none" stroke="#8a6a55" stroke-width="3.5" stroke-linejoin="round"/>'
              '<rect x="22" y="-24" width="16" height="18" rx="2" fill="#e8504a"/></g>'
              f'<circle cx="104" cy="282" r="17" fill="{SKIN}" {LINE}/>')
    return shadow(200, 380, 140, 6) + coat + collar + strap + bag + head + hair + cap + letter


def swimming_pool():
    """游泳池: a blue swimming pool with red-and-white lane ropes and a silver ladder."""
    deck = f'<path d="M60 70 H340 L384 360 H16 Z" fill="#f4ece4" {LINE}/>'
    water = (f'<path d="M86 92 H314 L350 340 H50 Z" fill="#7fc0e6" {LINE}/>'
             '<path d="M100 140 q20 -8 40 0 M220 200 q20 -8 40 0 M120 280 q20 -8 40 0 M260 300 q20 -8 40 0" fill="none" stroke="#bfe5f5" stroke-width="5" stroke-linecap="round"/>')
    tiles = '<path d="M60 70 L86 92 M340 70 L314 92 M384 360 L350 340 M16 360 L50 340" stroke="#d6c8bb" stroke-width="3"/>'
    ropes = []
    for f in (0.25, 0.5, 0.75):
        x0 = 86 + (314 - 86) * f
        x1 = 50 + (350 - 50) * f
        for k in range(16):
            t = (k + 0.5) / 16
            x = x0 + (x1 - x0) * t
            y = 92 + (340 - 92) * t
            r = 4 + 3 * t
            c = "#e8504a" if k % 2 else "#ffffff"
            ropes.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{c}" stroke="#8a6a55" stroke-width="1.5"/>')
    ladder = (_outlined('M300 378 V300 Q300 278 320 278 Q336 280 336 300', "#c9ccd6", 7)
              + _outlined('M330 378 V300 Q330 278 350 278 Q366 280 366 300', "#c9ccd6", 7)
              + '<path d="M300 330 H330 M300 360 H330" stroke="#c9ccd6" stroke-width="6"/>')
    return deck + water + tiles + "".join(ropes) + ladder + sparkle(70, 50, 0.7)


def life_jacket():
    """救生衣: an orange life vest with black straps, buckles and shiny reflective stripes."""
    orange = "#f6873d"
    vest = (f'<path d="M110 70 Q150 64 168 96 Q180 130 194 140 V348 Q150 360 96 350 Q76 344 78 320 L84 168 Q60 150 72 112 Q88 80 110 70 Z" fill="{orange}" {LINE}/>'
            f'<path d="M290 70 Q250 64 232 96 Q220 130 206 140 V348 Q250 360 304 350 Q324 344 322 320 L316 168 Q340 150 328 112 Q312 80 290 70 Z" fill="{orange}" {LINE}/>'
            '<path d="M100 96 q-14 30 -6 60" fill="none" stroke="#ffb27a" stroke-width="8" stroke-linecap="round"/>')
    stripes = ('<path d="M84 190 L194 196 M84 206 L194 212 M206 196 L316 190 M206 212 L316 206" stroke="#e4e7ee" stroke-width="10"/>'
               '<path d="M84 190 L194 196 M206 196 L316 190" stroke="#ffffff" stroke-width="3"/>')
    straps = ''
    for y in (254, 304):
        straps += (f'<path d="M76 {y} H324" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
                   f'<path d="M76 {y} H324" stroke="#3d3a40" stroke-width="12" stroke-linecap="round"/>'
                   f'<rect x="176" y="{y - 18}" width="48" height="36" rx="8" fill="#5f6475" {THIN}/>'
                   f'<rect x="188" y="{y - 8}" width="24" height="16" rx="4" fill="#3d3a40"/>')
    zip_ = '<path d="M200 140 V348" stroke="#3d3a40" stroke-width="5" stroke-dasharray="4 5"/>'
    whistle = (f'<path d="M126 120 q-6 30 6 56" fill="none" stroke="#3d3a40" stroke-width="3"/>'
               f'<rect x="120" y="174" width="26" height="14" rx="6" fill="#f6c453" {THIN}/>')
    return shadow(200, 362, 140, 8) + vest + zip_ + stripes + straps + whistle


def radio():
    """收音機: an old-fashioned radio with an antenna, speaker, tuning dial and music coming out."""
    antenna = (_outlined('M270 130 L340 40', "#c9ccd6", 6) + f'<circle cx="340" cy="40" r="8" fill="#c9ccd6" {THIN}/>')
    handle = f'<path d="M130 132 Q130 92 200 92 Q270 92 270 132" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>' \
        '<path d="M130 132 Q130 92 200 92 Q270 92 270 132" fill="none" stroke="#a0714f" stroke-width="10" stroke-linecap="round"/>'
    box = (f'<rect x="50" y="128" width="300" height="200" rx="34" fill="#e8706a" {LINE}/>'
           '<path d="M80 150 h200" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/>'
           f'<rect x="80" y="324" width="34" height="20" rx="6" fill="#a0714f" {THIN}/><rect x="286" y="324" width="34" height="20" rx="6" fill="#a0714f" {THIN}/>')
    speaker = (f'<circle cx="138" cy="234" r="62" fill="#f4ece4" {LINE}/>'
               + "".join(f'<circle cx="{138 + dx}" cy="{234 + dy}" r="6" fill="#c9b8a6"/>'
                         for dx in (-36, -18, 0, 18, 36) for dy in (-36, -18, 0, 18, 36) if dx * dx + dy * dy <= 1600))
    dial = (f'<rect x="220" y="168" width="106" height="52" rx="10" fill="#fdf1c7" {THIN}/>'
            + "".join(f'<path d="M{x} 180 v{10 if i % 2 else 16}" stroke="#8a6a55" stroke-width="3"/>' for i, x in enumerate(range(232, 320, 10)))
            + '<path d="M270 172 V216" stroke="#e8504a" stroke-width="4"/>')
    knobs = (f'<circle cx="244" cy="272" r="22" fill="#f6c453" {LINE}/><path d="M244 256 v12" stroke="#8a6a55" stroke-width="4" stroke-linecap="round"/>'
             f'<circle cx="302" cy="272" r="22" fill="#f6c453" {LINE}/><path d="M302 256 v12" stroke="#8a6a55" stroke-width="4" stroke-linecap="round"/>')
    notes = _note(70, 104, 1.0, "#8fc3ea") + _note(112, 66, 0.8, "#f9b7c6")
    return shadow(200, 350, 150, 8) + antenna + handle + box + speaker + dial + knobs + notes


def paint():
    """油漆: an open can of blue paint with drips down its side and a wet paintbrush across the top."""
    lid = (f'<ellipse cx="310" cy="300" rx="36" ry="54" fill="#c9ccd6" transform="rotate(-14 310 300)" {LINE}/>'
           '<ellipse cx="310" cy="300" rx="26" ry="42" fill="#5aa0e0" transform="rotate(-14 310 300)" opacity=".8"/>')
    can = (f'<path d="M80 150 V320 Q80 352 180 352 Q280 352 280 320 V150 Z" fill="#dfe3ea" {LINE}/>'
           f'<rect x="80" y="214" width="200" height="80" fill="#f6c453"/>'
           f'<path d="M80 214 H280 M80 294 H280" stroke="{INK}" stroke-width="3.5"/>'
           '<circle cx="180" cy="254" r="22" fill="#5aa0e0"/><circle cx="168" cy="248" r="10" fill="#e8504a"/><circle cx="192" cy="262" r="9" fill="#7cc36c"/>'
           '<path d="M96 170 V330" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>'
           f'<ellipse cx="180" cy="150" rx="100" ry="28" fill="#c9ccd6" {LINE}/>'
           '<ellipse cx="180" cy="152" rx="86" ry="20" fill="#5aa0e0"/>'
           '<path d="M130 148 q30 -10 60 -2" fill="none" stroke="#a7d3f2" stroke-width="6" stroke-linecap="round"/>')
    drips = ('<path d="M100 164 Q100 200 104 214 Q112 214 112 200 L114 170 Z" fill="#5aa0e0"/>'
             '<path d="M226 174 Q224 220 230 238 Q240 236 238 214 L236 176 Z" fill="#5aa0e0"/>'
             '<path d="M150 178 Q150 196 156 202 Q162 198 160 180 Z" fill="#5aa0e0"/>')
    brush = ('<g transform="translate(206,120) rotate(-28)">'
             f'<rect x="-30" y="-130" width="20" height="96" rx="8" fill="#c98f4f" {LINE}/>'
             f'<rect x="-36" y="-40" width="32" height="24" rx="4" fill="#c9ccd6" {LINE}/>'
             f'<path d="M-38 -18 H-2 L0 20 Q-20 32 -40 20 Z" fill="#5aa0e0" {LINE}/></g>')
    puddle = '<path d="M60 350 q30 -12 60 -2 q12 8 -6 14 q-30 6 -54 -12 Z" fill="#5aa0e0"/>'
    return shadow(200, 358, 150, 8) + puddle + lid + can + drips + brush


def willow_tree():
    """柳樹: a weeping willow with long green branches hanging down to a little pond."""
    pond = (f'<ellipse cx="200" cy="340" rx="176" ry="28" fill="#9fd3ec" {THIN}/>'
            '<path d="M80 340 q20 -6 40 0 M260 344 q20 -6 40 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
    bank = f'<path d="M150 336 Q200 314 260 336 Z" fill="#a9dc8f" {THIN}/>'
    trunk = (f'<path d="M184 330 Q192 250 176 190 L202 176 Q214 250 226 330 Z" fill="#a0714f" {LINE}/>'
             f'<path d="M190 200 Q160 160 130 150 M204 196 Q240 150 276 146" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
             '<path d="M190 200 Q160 160 130 150 M204 196 Q240 150 276 146" fill="none" stroke="#a0714f" stroke-width="6" stroke-linecap="round"/>')
    crown = (f'<path d="M66 150 Q70 70 200 56 Q330 70 334 150 Q300 130 200 120 Q100 130 66 150 Z" fill="#8fd07d" {LINE}/>')
    strands = []
    for i, x in enumerate(range(70, 336, 16)):
        top = 124 + abs(x - 200) * 0.18
        bottom = 260 + (30 if i % 2 else 0) - abs(x - 200) * 0.25
        sway = 8 if i % 2 else -8
        c = "#7cc36c" if i % 2 else "#6fb35f"
        strands.append(f'<path d="M{x} {top:.0f} Q{x + sway} {(top + bottom) / 2:.0f} {x - sway / 2} {bottom:.0f}" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
                       f'<path d="M{x} {top:.0f} Q{x + sway} {(top + bottom) / 2:.0f} {x - sway / 2} {bottom:.0f}" fill="none" stroke="{c}" stroke-width="5" stroke-linecap="round"/>')
        for k in range(1, 6):
            t = k / 6
            ly = top + (bottom - top) * t
            strands.append(f'<ellipse cx="{x + sway * 0.6 * math.sin(t * math.pi) + 6:.0f}" cy="{ly:.0f}" rx="6" ry="3" '
                           f'transform="rotate(50 {x + sway * 0.6 * math.sin(t * math.pi) + 6:.0f} {ly:.0f})" fill="#a6dd8c"/>')
    return pond + bank + trunk + crown + "".join(strands)


ART = {
    "sleeping-bag": sleeping_bag,
    "water-buffalo": water_buffalo,
    "otter": otter,
    "bib": bib,
    "go-game": go_game,
    "walkie-talkie": walkie_talkie,
    "pilot": pilot,
    "jet-ski": jet_ski,
    "bacon": bacon,
    "black-faced-spoonbill": black_faced_spoonbill,
    "waterwheel": waterwheel,
    "awl": awl,
    "miso-soup": miso_soup,
    "wall": wall,
    "moth": moth,
    "crystal": crystal,
    "water-weed": water_weed,
    "remote-control": remote_control,
    "cradle": cradle,
    "anchor": anchor,
    "smiley-face": smiley_face,
    "safe": safe,
    "statue": statue,
    "vaulting-box": vaulting_box,
    "diving": diving,
    "thatched-hut": thatched_hut,
    "food-container": food_container,
    "abalone": abalone,
    "diving-board": diving_board,
    "xiao-flute": xiao_flute,
    "principal": principal,
    "swamp": swamp,
    "fried-noodles": fried_noodles,
    "straw-mat": straw_mat,
    "haystack": haystack,
    "finger": finger,
    "mail-carrier": mail_carrier,
    "swimming-pool": swimming_pool,
    "life-jacket": life_jacket,
    "radio": radio,
    "paint": paint,
    "willow-tree": willow_tree,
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
