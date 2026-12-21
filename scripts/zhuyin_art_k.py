#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part k.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_k.py                  # every picture in this part
    python3 scripts/zhuyin_art_k.py school           # one picture
    python3 scripts/zhuyin_art_k.py --sheet out.png  # also a contact sheet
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
    """A music note (♪) drawn as shapes."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<ellipse cx="0" cy="0" rx="11" ry="8" transform="rotate(-20)" fill="{color}" {THIN}/>'
            f'<path d="M9 -3 V-44 q14 6 18 20" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/></g>')


def _petal_flower(cx, cy, r, fill, center="#f6c453"):
    out = [f'<g transform="translate({cx},{cy})">']
    for a in range(0, 360, 72):
        x = r * 0.62 * math.cos(math.radians(a - 90))
        y = r * 0.62 * math.sin(math.radians(a - 90))
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r * 0.5:.1f}" fill="{fill}" {THIN}/>')
    out.append(f'<circle r="{r * 0.34:.1f}" fill="#fff4f6"/>')
    for a in range(0, 360, 45):
        x = r * 0.3 * math.cos(math.radians(a))
        y = r * 0.3 * math.sin(math.radians(a))
        out.append(f'<path d="M0 0 L{x:.1f} {y:.1f}" stroke="#e46b8b" stroke-width="2"/>'
                   f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.6" fill="{center}"/>')
    out.append('</g>')
    return "".join(out)


# ---------- ㄝ ----------

def school():
    """學校: a school building with a clock tower and a flag."""
    pole = f'<path d="M200 96 V30" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    flag = f'<path d="M202 32 q22 -8 44 2 q-4 12 0 24 q-22 -10 -44 -2 Z" fill="#e8504a" {THIN}/>'
    wings = f'<rect x="40" y="186" width="320" height="156" rx="6" fill="#fff3d0" {LINE}/>'
    roof = f'<path d="M30 192 L48 160 H352 L370 192 Z" fill="#8fc3ea" {LINE}/>'
    tower = f'<rect x="150" y="110" width="100" height="232" rx="6" fill="#ffe7b8" {LINE}/>'
    troof = f'<path d="M140 116 L200 74 L260 116 Z" fill="#e46b6b" {LINE}/>'
    clock = (f'<circle cx="200" cy="160" r="30" fill="#ffffff" {LINE}/>'
             f'<path d="M200 160 V140 M200 160 L214 168" stroke="{EYE}" stroke-width="4.5" stroke-linecap="round"/>'
             '<circle cx="200" cy="133" r="2.5" fill="#c9b8a6"/><circle cx="227" cy="160" r="2.5" fill="#c9b8a6"/>'
             '<circle cx="200" cy="187" r="2.5" fill="#c9b8a6"/><circle cx="173" cy="160" r="2.5" fill="#c9b8a6"/>')
    wins = []
    for x in (62, 104, 258, 300):
        for y in (208, 266):
            wins.append(f'<rect x="{x}" y="{y}" width="36" height="36" rx="5" fill="#bfe3fb" {THIN}/>'
                        f'<path d="M{x + 18} {y + 2} v32" stroke="{INK}" stroke-width="3"/>')
    door = (f'<path d="M170 342 V278 q0 -22 30 -22 q30 0 30 22 V342 Z" fill="#a8744a" {LINE}/>'
            f'<path d="M200 258 V342" stroke="{INK}" stroke-width="3.5"/>'
            '<circle cx="192" cy="304" r="4" fill="#ffd36b"/><circle cx="208" cy="304" r="4" fill="#ffd36b"/>')
    upper = f'<rect x="178" y="206" width="44" height="34" rx="5" fill="#bfe3fb" {THIN}/>'
    steps = f'<path d="M158 342 H242 L250 358 H150 Z" fill="#e8dccb" {THIN}/>'
    trees = (f'<path d="M20 342 q-6 -40 22 -44 q10 -24 32 -6 q18 6 8 50 Z" fill="#8fd07d" {THIN}/>'
             f'<path d="M318 342 q-8 -40 22 -44 q14 -22 32 -2 q16 10 6 46 Z" fill="#8fd07d" {THIN}/>')
    return (shadow(200, 352, 180, 10) + pole + flag + wings + roof + "".join(wins) + tower + troof + clock + upper
            + door + steps + trees)


def big_sister():
    """姐姐: a girl of about ten with a high ponytail, a fringe and a sailor-collar school uniform."""
    hair = "#5a3d2e"
    tails = (f'<path d="M244 92 C300 40 372 70 360 150 C354 200 330 230 318 250 C320 200 312 150 270 128 Z" fill="{hair}" {LINE}/>'
             '<path d="M300 76 q40 10 46 60" fill="none" stroke="#7a5a48" stroke-width="5" stroke-linecap="round"/>'
             f'<ellipse cx="256" cy="104" rx="16" ry="20" transform="rotate(-40 256 104)" fill="#f48f9b" {THIN}/>')
    neck = f'<rect x="180" y="262" width="40" height="40" rx="12" fill="{SKIN}" {LINE}/>'
    shirt = f'<path d="M96 376 C100 316 146 296 200 296 C254 296 300 316 304 376 Z" fill="#ffffff" {LINE}/>'
    collar = (f'<path d="M140 306 C160 298 176 296 186 296 L200 340 L214 296 C224 296 240 298 260 306 L246 340 L200 362 L154 340 Z" '
              f'fill="#4d79b8" {LINE}/>'
              '<path d="M160 320 L200 352 L240 320" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>')
    tie = (f'<path d="M200 338 L180 360 L194 364 L200 352 L206 364 L220 360 Z" fill="#e8504a" {THIN}/>'
           f'<circle cx="200" cy="342" r="8" fill="#e8504a" {THIN}/>')
    head = f'<ellipse cx="200" cy="186" rx="82" ry="86" fill="{SKIN}" {LINE}/>'
    top = (f'<path d="M116 186 C108 112 150 86 200 86 C250 86 292 112 284 186 C270 150 256 134 240 126 '
           f'C236 142 226 150 214 152 C214 140 210 132 204 126 C196 146 170 152 150 150 C138 160 124 170 116 186 Z" '
           f'fill="{hair}" {LINE}/>')
    shine = '<path d="M158 108 q20 -10 44 -8" fill="none" stroke="#7a5a48" stroke-width="6" stroke-linecap="round"/>'
    return (shadow(200, 378, 110, 8) + tails + neck + shirt + collar + tie + head + top + shine
            + face(200, 200, 1.1, eye_gap=28) + sparkle(334, 76, 0.7, "#f9b7c6"))


# ---------- ㄞ ----------

def _ruffle(cx, cy, rx, ry, n=14, amp=0.08):
    """A closed wavy oval, for frilly leaves."""
    pts = []
    for i in range(n * 2):
        a = 2 * math.pi * i / (n * 2)
        k = 1 + (amp if i % 2 == 0 else -amp * 0.3)
        pts.append((cx + rx * k * math.cos(a), cy + ry * k * math.sin(a)))
    d = []
    for i in range(0, len(pts), 2):
        c = pts[i]
        e = pts[(i + 1) % len(pts)]
        nx = pts[(i + 2) % len(pts)]
        if i == 0:
            d.append(f"M{(pts[-1][0] + c[0]) / 2:.1f} {(pts[-1][1] + c[1]) / 2:.1f}")
        d.append(f"Q{c[0]:.1f} {c[1]:.1f} {e[0]:.1f} {e[1]:.1f}")
    d.append("Z")
    return " ".join(d)


def bok_choy():
    """白菜: a napa cabbage lying on the diagonal, white ribs at the stem end and pale green frilly leaves."""
    def leaf(dy, tilt, green, white, ln):
        return (f'<g transform="rotate({tilt}) translate(0,{dy})">'
                f'<path d="{_ruffle(76, 0, 100, 74 * ln, 9, 0.1)}" fill="{green}" {LINE}/>'
                f'<path d="M-150 -26 C-80 -50 0 -56 64 -40 Q92 0 64 40 C0 56 -80 50 -150 26 Q-160 0 -150 -26 Z" fill="{white}" {LINE}/>'
                '<path d="M60 0 L150 0 M90 0 l24 -24 M90 0 l24 24 M120 0 l18 -18 M120 0 l18 18" fill="none" stroke="#8fc46c" '
                'stroke-width="4" stroke-linecap="round"/>'
                '<path d="M-130 -10 C-60 -20 0 -22 50 -16 M-130 10 C-60 20 0 22 50 16" fill="none" stroke="#ece7d2" '
                'stroke-width="5" stroke-linecap="round"/>'
                '</g>')
    head = ('<g transform="translate(196,214) rotate(-34)">'
            + leaf(-28, -5, "#a9d67c", "#f4f2e2", 1.0)
            + leaf(28, 5, "#a9d67c", "#f4f2e2", 1.0)
            + leaf(0, 0, "#cfeab0", "#fffef6", 1.05)
            + f'<ellipse cx="-154" cy="0" rx="13" ry="48" fill="#f2efd8" {LINE}/>'
            + '<path d="M-154 -24 v48 M-160 -8 v16" stroke="#d9d3b4" stroke-width="3.5" stroke-linecap="round"/>'
            + '</g>')
    return shadow(200, 354, 150, 10) + head + sparkle(80, 80, 0.8) + sparkle(340, 300, 0.6)


def coat():
    """外套: a puffy winter jacket with a fur collar and a zipper."""
    c, d = "#f48f6b", "#e0704e"
    sleeves = (f'<path d="M108 120 C66 140 50 220 50 320 L104 326 C104 260 112 220 124 196 Z" fill="{c}" {LINE}/>'
               f'<path d="M292 120 C334 140 350 220 350 320 L296 326 C296 260 288 220 276 196 Z" fill="{c}" {LINE}/>'
               f'<rect x="48" y="312" width="58" height="30" rx="10" fill="#f6e7d6" {LINE}/>'
               f'<rect x="294" y="312" width="58" height="30" rx="10" fill="#f6e7d6" {LINE}/>'
               f'<path d="M64 200 q20 8 46 4 M58 260 q24 8 50 4 M336 200 q-20 8 -46 4 M342 260 q-24 8 -50 4" fill="none" stroke="{d}" stroke-width="4" stroke-linecap="round"/>')
    body = f'<path d="M108 120 C140 102 260 102 292 120 C300 200 304 280 300 352 L100 352 C96 280 100 200 108 120 Z" fill="{c}" {LINE}/>'
    quilt = "".join(f'<path d="M104 {y} q48 10 96 0 q48 10 96 0" fill="none" stroke="{d}" stroke-width="4" stroke-linecap="round"/>'
                    for y in (176, 236, 296))
    neck = f'<path d="M158 104 C170 140 230 140 242 104 Z" fill="#c9504f" {THIN}/>'
    collar = (f'<path d="M110 118 C110 70 150 64 166 92 C176 126 224 126 234 92 C250 64 290 70 290 118 '
              f'C276 150 246 150 232 130 C216 152 184 152 168 130 C154 150 124 150 110 118 Z" fill="#f6e7d6" {LINE}/>'
              '<path d="M124 108 q8 -6 14 0 q8 -6 14 0 M248 108 q8 -6 14 0 q8 -6 14 0 M180 136 q8 -6 14 0 q8 -6 14 0" '
              'fill="none" stroke="#d9cbb9" stroke-width="3.5" stroke-linecap="round"/>')
    zip_ = (f'<path d="M200 138 V352" stroke="{INK}" stroke-width="5"/>'
            + "".join(f'<path d="M194 {y} h12" stroke="#c9b8a6" stroke-width="3"/>' for y in range(150, 350, 12))
            + f'<rect x="192" y="150" width="16" height="26" rx="5" fill="#d9d9d9" {THIN}/>')
    pockets = (f'<path d="M126 270 L160 262" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
               f'<path d="M274 270 L240 262" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    shine = '<path d="M126 170 q4 -20 18 -26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
    return shadow(200, 360, 160, 9) + sleeves + body + quilt + pockets + neck + zip_ + collar + shine + sparkle(350, 70, 0.7, "#bfe3fb")


def _round_star(cx, cy, R, r, rot=-90):
    """A five-armed star with rounded arm tips (for the starfish)."""
    pts = []
    for i in range(10):
        a = math.radians(rot + i * 36)
        rr = R if i % 2 == 0 else r
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d = []
    n = len(pts)
    for i in range(n):
        p0 = pts[i]
        p1 = pts[(i + 1) % n]
        mx, my = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2
        if i == 0:
            d.append(f"M{mx:.1f} {my:.1f}")
        else:
            d.append(f"Q{p0[0]:.1f} {p0[1]:.1f} {mx:.1f} {my:.1f}")
    p0 = pts[0]
    p1 = pts[1]
    d.append(f"Q{p0[0]:.1f} {p0[1]:.1f} {(p0[0] + p1[0]) / 2:.1f} {(p0[1] + p1[1]) / 2:.1f} Z")
    return " ".join(d)


def starfish():
    """海星: an orange starfish with dots, lying on sand by the sea."""
    sea = ('<path d="M40 90 q20 -12 40 0 t40 0 M300 70 q20 -12 40 0 t40 0" fill="none" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round"/>')
    sand = f'<path d="M26 300 C50 220 350 220 374 300 C384 346 330 366 200 366 C70 366 16 346 26 300 Z" fill="#f6e0b0" {THIN}/>'
    grains = "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#e2c48a"/>' for x, y in
                     [(60, 310), (90, 346), (330, 336), (350, 300), (300, 250), (100, 260), (250, 356), (56, 284)])
    body = f'<path d="{_round_star(200, 240, 128, 56, -94)}" fill="#f7944f" {LINE}/>'
    inner = f'<path d="{_round_star(200, 240, 96, 42, -94)}" fill="#f9a866"/>'
    dots = []
    for i in range(5):
        a = math.radians(-94 + i * 72)
        for k in (52, 80, 104):
            dots.append(f'<circle cx="{200 + k * math.cos(a):.1f}" cy="{240 + k * math.sin(a):.1f}" r="{7 - k / 30:.1f}" fill="#fff2c9"/>')
    shell = (f'<path d="M330 300 q-26 -2 -30 26 l30 10 l30 -10 q-4 -28 -30 -26 Z" fill="#ffd1dc" {THIN}/>'
             '<path d="M330 302 v32 M316 308 l8 24 M344 308 l-8 24" stroke="#f48f9b" stroke-width="3"/>')
    return (sea + sand + grains + shadow(200, 330, 110, 8) + body + inner + "".join(dots)
            + face(200, 242, 0.95) + shell + sparkle(70, 60, 0.7))


def _digit_one(x, y, s):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M-6 -22 L6 -28 V22 M-8 22 H18 M6 -28 V22" '
            f'fill="none" stroke="{EYE}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>')


def race_car():
    """賽車: a low racing car with big wheels, a rear wing, a driver's helmet and a number 1."""
    body_c = "#4d8fd8"
    wing = (f'<path d="M306 138 h56 v20 h-56 Z" fill="{body_c}" {LINE}/>'
            f'<path d="M322 158 V200 M346 158 V200" stroke="{INK}" stroke-width="8"/>')
    body = (f'<path d="M30 248 C34 226 70 214 120 212 L182 210 C196 178 236 172 262 186 L300 200 C336 202 362 212 364 236 '
            f'L366 262 Q366 274 352 274 H44 Q30 274 30 262 Z" fill="{body_c}" {LINE}/>')
    stripe = '<path d="M40 246 H360" stroke="#ffffff" stroke-width="10"/><path d="M40 258 H360" stroke="#f6c453" stroke-width="6"/>'
    nose = f'<path d="M30 250 L14 262 Q12 272 24 272 H40 Z" fill="#f6c453" {LINE}/>'
    helmet = (f'<path d="M206 206 C204 170 254 164 262 196 Z" fill="#f6c453" {LINE}/>'
              f'<path d="M222 190 q14 -8 34 0 v8 h-34 Z" fill="#5a6475"/>')
    roundel = f'<circle cx="150" cy="232" r="26" fill="#ffffff" {LINE}/>' + _digit_one(150, 232, 0.72)

    def wheel(x):
        return (f'<circle cx="{x}" cy="280" r="42" fill="#4a4a52" {LINE}/>'
                f'<circle cx="{x}" cy="280" r="20" fill="#d9d9d9" {THIN}/><circle cx="{x}" cy="280" r="6" fill="#8a8a94"/>')
    speed = ('<path d="M10 180 h40 M0 206 h30 M18 300 h-14" stroke="#c9b8a6" stroke-width="6" stroke-linecap="round"/>')
    return (shadow(200, 326, 170, 10) + speed + wing + nose + body + stripe + helmet + roundel + wheel(96) + wheel(300)
            + sparkle(110, 120, 0.7))


def volleyball():
    """排球: a volleyball, three groups of curved yellow, white and blue panels."""
    defs = ['<defs>']
    for k in range(3):
        rot = k * 120
        pts = [(200, 200)]
        for a in range(-90, 31, 10):
            aa = math.radians(a + rot)
            pts.append((200 + 220 * math.cos(aa), 200 + 220 * math.sin(aa)))
        defs.append(f'<clipPath id="vbK{k}"><path d="M' + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + ' Z"/></clipPath>')
    defs.append('<clipPath id="vbKb"><circle cx="200" cy="200" r="150"/></clipPath></defs>')
    out = []
    cols = [("#4d8fd8", "#ffffff", "#f6c453"), ("#f6c453", "#4d8fd8", "#ffffff"), ("#ffffff", "#f6c453", "#4d8fd8")]
    D = 300
    for k in range(3):
        mid = math.radians(-30 + k * 120)
        cx, cy = 200 + D * math.cos(mid), 200 + D * math.sin(mid)
        rings = []
        for j, (r0, r1) in enumerate([(D - 160, D - 82), (D - 82, D - 4), (D - 4, D + 120)]):
            rm = (r0 + r1) / 2
            rings.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{rm}" fill="none" stroke="{cols[k][j]}" stroke-width="{r1 - r0}"/>')
        seams = "".join(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r}" fill="none" stroke="{INK}" stroke-width="3.5"/>'
                        for r in (D - 82, D - 4))
        out.append(f'<g clip-path="url(#vbK{k})">' + "".join(rings) + seams + '</g>')
        a = math.radians(-90 + k * 120)
        out.append(f'<path d="M200 200 L{200 + 160 * math.cos(a):.1f} {200 + 160 * math.sin(a):.1f}" stroke="{INK}" stroke-width="4"/>')
    rim = f'<circle cx="200" cy="200" r="150" fill="none" {LINE}/>'
    shine = '<path d="M98 160 q14 -46 56 -70" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>'
    return (shadow(200, 366, 110, 10) + "".join(defs) + '<g clip-path="url(#vbKb)">' + "".join(out) + '</g>'
            + rim + shine + sparkle(350, 70, 0.7))


# ---------- ㄟ ----------

def backpack():
    """背包: a kid's backpack with a top handle, side straps and a front pocket."""
    c = "#f48f9b"
    straps = (f'<path d="M112 140 C80 160 74 260 96 320" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
              f'<path d="M112 140 C80 160 74 260 96 320" fill="none" stroke="#e46b8b" stroke-width="16" stroke-linecap="round"/>'
              f'<path d="M288 140 C320 160 326 260 304 320" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
              f'<path d="M288 140 C320 160 326 260 304 320" fill="none" stroke="#e46b8b" stroke-width="16" stroke-linecap="round"/>')
    handle = f'<path d="M172 92 C172 50 228 50 228 92" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>' \
             f'<path d="M172 92 C172 50 228 50 228 92" fill="none" stroke="#e46b8b" stroke-width="10" stroke-linecap="round"/>'
    body = f'<path d="M110 150 C110 96 150 80 200 80 C250 80 290 96 290 150 V332 Q290 356 266 356 H134 Q110 356 110 332 Z" fill="{c}" {LINE}/>'
    flap = f'<path d="M114 150 C120 110 156 96 200 96 C244 96 280 110 286 150 Q240 170 200 170 Q160 170 114 150 Z" fill="#f9b7c6" {LINE}/>'
    zip_ = f'<path d="M124 186 Q200 204 276 186" fill="none" stroke="{INK}" stroke-width="4" stroke-dasharray="6 6"/>' \
           f'<rect x="262" y="184" width="10" height="22" rx="4" fill="#f6c453" {THIN}/>'
    pocket = (f'<rect x="138" y="236" width="124" height="96" rx="20" fill="#8fc3ea" {LINE}/>'
              f'<path d="M140 262 H260" stroke="{INK}" stroke-width="4"/>')
    patch = (f'<path transform="translate(200,298) scale(0.9)" d="M0 -22 L6 -7 L22 -7 L9 3 L14 19 L0 9 L-14 19 L-9 3 L-22 -7 L-6 -7 Z" '
             f'fill="#ffd36b" {THIN}/>')
    shine = '<path d="M132 210 v60" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".55"/>'
    return shadow(200, 362, 120, 10) + straps + handle + body + flap + zip_ + pocket + patch + shine + sparkle(330, 80, 0.7)


def blackboard():
    """黑板: a green chalkboard on an easel stand, with chalk drawings and chalk on the tray."""
    legs = (f'<path d="M110 120 L58 370" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
            '<path d="M110 120 L58 370" stroke="#c4935f" stroke-width="10" stroke-linecap="round"/>'
            f'<path d="M290 120 L342 370" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
            '<path d="M290 120 L342 370" stroke="#c4935f" stroke-width="10" stroke-linecap="round"/>'
            f'<path d="M200 110 V290" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
            '<path d="M200 110 V290" stroke="#b07a4f" stroke-width="10" stroke-linecap="round"/>')
    frame = f'<rect x="44" y="40" width="312" height="226" rx="14" fill="#d9a877" {LINE}/>'
    board = f'<rect x="60" y="56" width="280" height="194" rx="8" fill="#3f7d63" {THIN}/>'
    chalk = 'fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".92"'
    sun = (f'<circle cx="112" cy="104" r="20" {chalk}/>'
           + "".join(f'<path d="M{112 + 30 * math.cos(math.radians(a)):.1f} {104 + 30 * math.sin(math.radians(a)):.1f} '
                     f'L{112 + 40 * math.cos(math.radians(a)):.1f} {104 + 40 * math.sin(math.radians(a)):.1f}" {chalk}/>'
                     for a in range(0, 360, 45)))
    house = f'<path d="M196 214 V160 L236 128 L276 160 V214 Z M226 214 V186 H246 V214" {chalk}/>'
    sum_ = (f'<path d="M84 186 L96 180 V220" {chalk}/>'
            f'<path d="M112 200 h18 M121 191 v18" {chalk}/>'
            f'<path d="M144 186 L156 180 V220" {chalk}/>')
    flower = (f'<path d="M310 214 V176" stroke="#ffe08a" stroke-width="5" stroke-linecap="round" fill="none"/>'
              + "".join(f'<circle cx="{310 + 12 * math.cos(math.radians(a)):.1f}" cy="{168 + 12 * math.sin(math.radians(a)):.1f}" r="7" '
                        f'fill="none" stroke="#ffd1dc" stroke-width="4.5"/>' for a in range(0, 360, 72)))
    tray = (f'<rect x="64" y="262" width="272" height="16" rx="6" fill="#c4935f" {THIN}/>'
            '<rect x="98" y="254" width="36" height="10" rx="4" fill="#fff" stroke="#c9b8a6" stroke-width="2"/>'
            '<rect x="146" y="254" width="26" height="10" rx="4" fill="#ffd36b" stroke="#c9b8a6" stroke-width="2"/>'
            '<rect x="184" y="254" width="30" height="10" rx="4" fill="#ffd1dc" stroke="#c9b8a6" stroke-width="2"/>')
    return shadow(200, 372, 160, 8) + legs + frame + board + sun + sum_ + house + flower + tray


def polar_bear():
    """北極熊: a white polar bear walking on an ice floe in blue water."""
    water = (f'<path d="M20 300 q30 -14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V352 Q380 370 362 370 H38 Q20 370 20 352 Z" fill="#8fc3ea"/>'
             '<path d="M50 340 q14 -8 28 0 M290 344 q14 -8 28 0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>')
    ice = f'<path d="M40 300 L70 270 H330 L362 300 L340 320 H64 Z" fill="#e8f6ff" {LINE}/>' \
          '<path d="M70 272 L64 318 M330 272 L340 318" stroke="#bfe3fb" stroke-width="4"/>'
    w, sh = "#fbfbf7", "#e4e6ea"
    legs = "".join(f'<path d="M{x} 224 V{282 - d} q0 8 10 8 h20 q10 0 10 -8 V224 Z" fill="{c}" {LINE}/>'
                   for x, d, c in [(126, -6, sh), (256, -6, sh), (156, 0, w), (286, 0, w)])
    body = f'<path d="M96 210 C92 150 150 128 220 130 C290 132 330 160 326 214 C322 252 290 262 220 262 C150 262 98 254 96 210 Z" fill="{w}" {LINE}/>'
    tail = f'<circle cx="324" cy="186" r="12" fill="{w}" {THIN}/>'
    head = (f'<circle cx="92" cy="118" r="14" fill="{w}" {THIN}/><circle cx="92" cy="118" r="6" fill="#f2d4d4"/>'
            f'<circle cx="130" cy="114" r="14" fill="{w}" {THIN}/><circle cx="130" cy="114" r="6" fill="#f2d4d4"/>'
            f'<ellipse cx="108" cy="160" rx="54" ry="46" fill="{w}" {LINE}/>'
            f'<ellipse cx="66" cy="176" rx="30" ry="22" fill="{w}" {LINE}/>'
            f'<path d="M84 160 q12 10 10 30" fill="none" stroke="{w}" stroke-width="12"/>'
            f'<ellipse cx="44" cy="170" rx="11" ry="9" fill="{EYE}"/>'
            f'<ellipse cx="100" cy="146" rx="7" ry="8.5" fill="{EYE}"/><circle cx="102" cy="143" r="2.6" fill="#fff"/>'
            f'<ellipse cx="120" cy="174" rx="12" ry="7" fill="{BLUSH}" opacity=".75"/>'
            f'<path d="M52 188 q8 8 18 2" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>')
    flakes = "".join(f'<path transform="translate({x},{y}) scale({s})" d="M0 -12 V12 M-10 -6 L10 6 M-10 6 L10 -6" stroke="#bfe3fb" '
                     'stroke-width="4" stroke-linecap="round"/>' for x, y, s in [(250, 60, 1.1), (340, 96, 0.8), (170, 76, 0.7)])
    return water + ice + legs + body + tail + head + flakes


def jellyfish():
    """水母: a pink jellyfish with a dome bell, a frilly edge and long wavy tentacles."""
    tents = []
    for i, x in enumerate((142, 172, 200, 228, 258)):
        amp = 14 if i % 2 else -14
        d = f"M{x} 196 q{amp} 30 0 60 q{-amp} 30 0 60 q{amp} 24 0 50"
        tents.append(_outlined(d, "#f9b7c6" if i % 2 else "#d9b8f0", 7))
    arms = (f'<path d="M180 196 q-14 50 10 90 q10 20 -4 40" fill="none" stroke="#f48f9b" stroke-width="16" stroke-linecap="round" opacity=".7"/>'
            f'<path d="M220 196 q14 50 -10 90 q-10 20 4 40" fill="none" stroke="#f48f9b" stroke-width="16" stroke-linecap="round" opacity=".7"/>')
    bell = (f'<path d="M96 196 C92 104 144 58 200 58 C256 58 308 104 304 196 '
            f'q-13 14 -26 0 q-13 14 -26 0 q-13 14 -26 0 q-13 14 -26 0 q-13 14 -26 0 q-13 14 -26 0 q-13 14 -26 0 q-13 14 -26 0 Z" '
            f'fill="#f9c0d6" {LINE}/>')
    inner = '<path d="M130 170 C130 120 160 96 200 96 C240 96 270 120 270 170" fill="none" stroke="#fde1ec" stroke-width="10" stroke-linecap="round"/>'
    spots = '<circle cx="150" cy="128" r="8" fill="#fff" opacity=".6"/><circle cx="254" cy="122" r="6" fill="#fff" opacity=".5"/>'
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e3f3ff" stroke="#8fc3ea" stroke-width="3"/>'
                      for x, y, r in [(330, 100, 10), (352, 66, 6), (60, 240, 8), (76, 210, 5), (334, 300, 7)])
    return bubbles + "".join(tents) + arms + bell + inner + spots + face(200, 150, 1.0)


def plum_blossom():
    """梅花: a dark plum branch with pink five-petal flowers and round buds."""
    branch = (_outlined("M40 360 C100 300 150 260 210 220 C260 186 300 140 350 70", "#8a5a42", 18)
              + _outlined("M170 248 C160 200 130 160 92 120", "#8a5a42", 11)
              + _outlined("M262 176 C296 184 330 200 362 236", "#8a5a42", 10))
    flowers = (_petal_flower(210, 220, 74, "#f9b7c6") + _petal_flower(110, 140, 56, "#fbd0dc")
               + _petal_flower(300, 128, 60, "#f9b7c6") + _petal_flower(332, 226, 46, "#fbd0dc")
               + _petal_flower(100, 310, 48, "#f9b7c6"))
    buds = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f48f9b" {THIN}/>'
                   for x, y, r in [(352, 64, 12), (154, 264, 10), (86, 116, 9), (250, 300, 0.1)][:3])
    petals = "".join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="6" transform="rotate({r} {x} {y})" fill="#fbd0dc" {THIN}/>'
                     for x, y, r in [(270, 320, 30), (330, 330, -20), (60, 80, 10)])
    return shadow(200, 366, 120, 8) + branch + flowers + buds + petals


# ---------- ㄠ ----------

def owl():
    """貓頭鷹: a round brown owl with big eyes and ear tufts, sitting on a branch."""
    b, lt = "#b88a62", "#f2dcc0"
    body = (f'<path d="M110 200 C100 120 140 70 200 70 C260 70 300 120 290 200 C300 280 260 330 200 330 C140 330 100 280 110 200 Z" '
            f'fill="{b}" {LINE}/>')
    tufts = (f'<path d="M124 110 L112 52 L164 86 Z" fill="{b}" {LINE}/>'
             f'<path d="M276 110 L288 52 L236 86 Z" fill="{b}" {LINE}/>')
    body2 = f'<path d="M118 118 C140 70 260 70 282 118 Z" fill="{b}"/>'
    belly = f'<ellipse cx="200" cy="262" rx="58" ry="62" fill="{lt}" {THIN}/>'
    marks = "".join(f'<path d="M{x - 8} {y} q8 8 16 0" fill="none" stroke="#c9a37e" stroke-width="4" stroke-linecap="round"/>'
                    for x, y in [(180, 236), (220, 236), (200, 262), (176, 288), (224, 288)])
    wings = (f'<path d="M112 190 C76 220 84 290 128 310 C124 270 128 230 138 200 Z" fill="#9a6e4a" {LINE}/>'
             f'<path d="M288 190 C324 220 316 290 272 310 C276 270 272 230 262 200 Z" fill="#9a6e4a" {LINE}/>')
    eyes = "".join(f'<circle cx="{200 + s * 44}" cy="150" r="38" fill="#fff8e6" {LINE}/>'
                   f'<circle cx="{200 + s * 44}" cy="152" r="20" fill="{EYE}"/>'
                   f'<circle cx="{200 + s * 44 + 6}" cy="145" r="7" fill="#fff"/>' for s in (-1, 1))
    beak = f'<path d="M188 182 L212 182 L200 206 Z" fill="#f6c453" {THIN}/>'
    blush = (f'<ellipse cx="136" cy="200" rx="13" ry="8" fill="{BLUSH}" opacity=".75"/>'
             f'<ellipse cx="264" cy="200" rx="13" ry="8" fill="{BLUSH}" opacity=".75"/>')
    branch = (f'<path d="M30 336 C120 326 280 326 370 340 L370 360 C280 350 120 350 30 358 Z" fill="#8a5a42" {LINE}/>'
              f'<path d="M300 340 q20 -30 50 -34 q-20 30 -50 34 Z" fill="#8fd07d" {THIN}/>')
    feet = "".join(f'<path d="M{x - 14} 332 v12 M{x} 332 v14 M{x + 14} 332 v12" stroke="#f2a33a" stroke-width="7" stroke-linecap="round"/>'
                   for x in (172, 228))
    moon = (f'<path d="M352 50 a30 30 0 1 0 22 48 a24 24 0 1 1 -22 -48 Z" fill="#ffe08a" {THIN}/>')
    return (branch + tufts + body + body2 + wings + belly + marks + eyes + beak + blush + feet + moon + sparkle(50, 70, 0.7))


def key():
    """鑰匙: a big golden key with a round head, hanging on a key ring with a small blue key."""
    gold = "#f6c453"
    small = (f'<g transform="translate(150,120) rotate(64)">'
             f'<path d="M30 -8 H150 V8 H140 V24 H126 V8 H114 V20 H100 V8 H30 Z" fill="#8fc3ea" {LINE}/>'
             f'<rect x="0" y="-26" width="52" height="52" rx="16" fill="#8fc3ea" {LINE}/>'
             f'<circle cx="16" cy="0" r="9" fill="none" {THIN}/>'
             '</g>')
    big = (f'<g transform="translate(150,120) rotate(36)">'
           f'<path d="M70 -12 H280 V12 H264 V40 H242 V12 H226 V32 H204 V12 H70 Z" fill="{gold}" {LINE}/>'
           f'<circle cx="50" cy="0" r="58" fill="{gold}" {LINE}/>'
           f'<circle cx="30" cy="0" r="16" fill="#fff8e6" {LINE}/>'
           '<path d="M24 -40 q20 -12 44 -4" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>'
           '<path d="M120 -2 H270" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>'
           f'<circle cx="80" cy="0" r="4" fill="#e2a83a"/>'
           '</g>')
    ring = (f'<circle cx="130" cy="96" r="46" fill="none" stroke="{INK}" stroke-width="15"/>'
            '<circle cx="130" cy="96" r="46" fill="none" stroke="#c9ccd4" stroke-width="6"/>'
            '<path d="M100 66 q14 -10 30 -10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>')
    return shadow(240, 366, 120, 9) + small + big + ring + sparkle(330, 90, 0.9) + sparkle(64, 250, 0.6)


def scarecrow():
    """稻草人: a scarecrow with a straw hat, a patched shirt and straw hands, standing in a rice field."""
    field = (f'<path d="M20 330 C100 316 300 316 380 330 V352 Q380 370 362 370 H38 Q20 370 20 352 Z" fill="#cfe7a0" {THIN}/>'
             + "".join(f'<path d="M{x} 340 q-6 -26 -2 -46 M{x} 340 q6 -24 14 -40 M{x} 340 q-12 -20 -18 -30" fill="none" '
                       f'stroke="#7cb35c" stroke-width="4" stroke-linecap="round"/>' for x in (40, 90, 310, 360)))
    pole = f'<rect x="190" y="200" width="20" height="150" rx="6" fill="#b07a4f" {LINE}/>'
    arm = f'<rect x="56" y="196" width="288" height="18" rx="6" fill="#b07a4f" {LINE}/>'
    straw = "".join(f'<path d="M{x} {y} l{dx} {dy}" stroke="#f3d68e" stroke-width="6" stroke-linecap="round"/>'
                    for x, y, dx, dy in [(76, 206, -30, -10), (76, 206, -32, 6), (76, 206, -26, 20),
                                         (324, 206, 30, -10), (324, 206, 32, 6), (324, 206, 26, 20),
                                         (180, 292, -8, 24), (200, 292, 0, 28), (220, 292, 8, 24)])
    straw_ink = straw.replace('stroke="#f3d68e" stroke-width="6"', f'stroke="{INK}" stroke-width="11"')
    shirt = (f'<path d="M150 180 H250 L320 192 L318 228 L262 226 L258 296 H142 L138 226 L82 228 L80 192 Z" fill="#8fc3ea" {LINE}/>'
             f'<rect x="160" y="240" width="30" height="28" rx="3" fill="#f6c453" {THIN}/>'
             '<path d="M164 246 h22 M164 254 h22 M164 262 h22" stroke="#e2a83a" stroke-width="2.5"/>'
             f'<rect x="258" y="196" width="26" height="22" rx="3" fill="#f48f9b" {THIN}/>'
             f'<path d="M140 296 H260" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
             '<path d="M140 296 H260" stroke="#e46b6b" stroke-width="6" stroke-linecap="round"/>')
    head = f'<circle cx="200" cy="140" r="50" fill="#f2deb8" {LINE}/>'
    stitch = f'<path d="M176 162 q24 16 48 0" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="6 6"/>'
    eyes = (f'<circle cx="182" cy="136" r="7" fill="{EYE}"/><circle cx="218" cy="136" r="7" fill="{EYE}"/>'
            f'<ellipse cx="166" cy="152" rx="9" ry="6" fill="{BLUSH}" opacity=".8"/><ellipse cx="234" cy="152" rx="9" ry="6" fill="{BLUSH}" opacity=".8"/>')
    hat = (f'<ellipse cx="200" cy="104" rx="88" ry="20" fill="#f3d68e" {LINE}/>'
           f'<path d="M150 104 C150 60 170 46 200 46 C230 46 250 60 250 104 Z" fill="#f3d68e" {LINE}/>'
           f'<path d="M151 92 C180 100 220 100 249 92 L250 104 C220 112 180 112 150 104 Z" fill="#e46b6b"/>')
    crow = (f'<g transform="translate(320,176)"><path d="M-16 0 C-16 -20 10 -24 18 -8 L30 -4 L18 2 C14 14 -10 16 -16 0 Z" fill="#5a5a66" {THIN}/>'
            '<circle cx="8" cy="-8" r="3" fill="#fff"/></g>')
    return field + pole + arm + straw_ink + straw + shirt + head + stitch + eyes + hat + crow + sparkle(60, 80, 0.7)


def baby():
    """寶寶: a baby sitting in a onesie, with a curl of hair and a pacifier."""
    c = "#bfe3fb"
    legs = (f'<ellipse cx="140" cy="334" rx="52" ry="28" fill="{c}" {LINE}/>'
            f'<ellipse cx="260" cy="334" rx="52" ry="28" fill="{c}" {LINE}/>'
            f'<ellipse cx="96" cy="334" rx="20" ry="22" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="304" cy="334" rx="20" ry="22" fill="{SKIN}" {LINE}/>')
    body = f'<path d="M126 330 C112 260 140 224 200 224 C260 224 288 260 274 330 Z" fill="{c}" {LINE}/>'
    snaps = '<circle cx="200" cy="270" r="4" fill="#fff"/><circle cx="200" cy="292" r="4" fill="#fff"/>'
    bib = f'<path d="M160 230 Q200 276 240 230 Z" fill="#fff8f2" {THIN}/>'
    duck = (f'<g transform="translate(200,300)"><ellipse cx="0" cy="4" rx="16" ry="11" fill="#ffd36b" {THIN}/>'
            f'<circle cx="-10" cy="-8" r="9" fill="#ffd36b" {THIN}/><path d="M-19 -8 l-8 3 l8 2 Z" fill="#f2a33a"/></g>')
    arms = (f'<path d="M136 252 q-30 20 -24 60" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>'
            f'<path d="M136 252 q-30 20 -24 60" fill="none" stroke="{c}" stroke-width="24" stroke-linecap="round"/>'
            f'<path d="M264 252 q30 20 24 60" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>'
            f'<path d="M264 252 q30 20 24 60" fill="none" stroke="{c}" stroke-width="24" stroke-linecap="round"/>'
            f'<circle cx="112" cy="316" r="16" fill="{SKIN}" {LINE}/><circle cx="288" cy="316" r="16" fill="{SKIN}" {LINE}/>')
    ears = (f'<ellipse cx="114" cy="150" rx="16" ry="20" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="286" cy="150" rx="16" ry="20" fill="{SKIN}" {LINE}/>')
    head = f'<circle cx="200" cy="146" r="90" fill="{SKIN}" {LINE}/>'
    curl = f'<path d="M196 58 q-6 -26 18 -26 q16 2 8 18 q-6 8 -12 0" fill="none" stroke="#8a6a55" stroke-width="6" stroke-linecap="round"/>'
    eyes = "".join(f'<ellipse cx="{200 + s * 34}" cy="138" rx="8" ry="10" fill="{EYE}"/>'
                   f'<circle cx="{203 + s * 34}" cy="134" r="3" fill="#fff"/>'
                   f'<ellipse cx="{200 + s * 54}" cy="166" rx="14" ry="9" fill="{BLUSH}" opacity=".75"/>' for s in (-1, 1))
    paci = (f'<ellipse cx="200" cy="184" rx="26" ry="14" fill="#f48f9b" {THIN}/>'
            f'<circle cx="200" cy="184" r="9" fill="#f9b7c6" {THIN}/>'
            f'<path d="M188 196 q12 22 24 0" fill="none" stroke="#e46b8b" stroke-width="5" stroke-linecap="round"/>')
    return (shadow(200, 360, 140, 10) + legs + body + bib + snaps + duck + arms + ears + head + curl + eyes + paci
            + sparkle(330, 70, 0.7, "#f9b7c6"))


# ---------- ㄡ ----------

def slide():
    """溜滑梯: a playground slide with a ladder, a little platform and a long slope."""
    ladder = (f'<path d="M70 360 L112 120 M118 360 L156 120" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
              '<path d="M70 360 L112 120 M118 360 L156 120" stroke="#4d8fd8" stroke-width="8" stroke-linecap="round"/>'
              + "".join(f'<path d="M{75 + i * 8.4:.0f} {330 - i * 48} H{122 + i * 8:.0f}" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
                        f'<path d="M{75 + i * 8.4:.0f} {330 - i * 48} H{122 + i * 8:.0f}" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/>'
                        for i in range(5)))
    rails = (f'<path d="M112 120 V76 M156 120 V76 M112 80 H156" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
             '<path d="M112 120 V76 M156 120 V76 M112 80 H156" stroke="#4d8fd8" stroke-width="6" stroke-linecap="round"/>')
    platform = f'<rect x="100" y="114" width="70" height="18" rx="5" fill="#e46b6b" {LINE}/>'
    chute = (f'<path d="M160 114 C220 120 250 220 300 300 C316 324 340 334 372 334 L372 356 C330 358 300 344 280 316 '
             f'C232 240 206 150 160 136 Z" fill="#f48f6b" {LINE}/>'
             '<path d="M170 124 C224 136 250 226 298 304" fill="none" stroke="#fbc0a6" stroke-width="7" stroke-linecap="round"/>')
    post = (f'<path d="M290 316 V364" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
            '<path d="M290 316 V364" stroke="#4d8fd8" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M156 130 V360" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
            '<path d="M156 130 V360" stroke="#4d8fd8" stroke-width="6" stroke-linecap="round"/>')
    grass = f'<path d="M20 366 C100 356 300 356 380 366" fill="none" stroke="#8fd07d" stroke-width="8" stroke-linecap="round"/>'
    return shadow(220, 366, 170, 8) + grass + post + chute + ladder + rails + platform + sparkle(300, 90, 0.8) + sparkle(350, 190, 0.6, "#f9b7c6")


def gloves():
    """手套: a pair of knitted mittens with striped cuffs, joined by a string."""
    def mitten(cx, flip, c):
        s = -1 if flip else 1
        return (f'<g transform="translate({cx},0) scale({s},1)">'
                f'<path d="M-58 300 V170 C-58 112 -30 80 6 80 C44 80 64 112 64 170 V300 Z" fill="{c}" {LINE}/>'
                f'<path d="M-56 214 C-92 200 -104 160 -88 140 C-74 124 -54 138 -50 166" fill="{c}" {LINE}/>'
                f'<rect x="-66" y="290" width="138" height="52" rx="12" fill="#ffffff" {LINE}/>'
                '<path d="M-56 306 h120 M-56 326 h120" stroke="#f48f9b" stroke-width="6"/>'
                + "".join(f'<path d="M{x} 300 v34" stroke="#e8dccb" stroke-width="3"/>' for x in range(-50, 70, 14))
                + '<path transform="translate(4,200) scale(1.1)" d="M0 -6 C-6 -20 -26 -14 -20 2 C-16 12 0 20 0 20 C0 20 16 12 20 2 C26 -14 6 -20 0 -6 Z" fill="#ffffff" opacity=".9"/>'
                + "".join(f'<path d="M{-40 + i * 24} 130 l6 8 l6 -8" fill="none" stroke="#ffffff" stroke-width="3.5" opacity=".7"/>' for i in range(4))
                + '</g>')
    string = '<path d="M130 340 C140 376 260 376 270 340" fill="none" stroke="#f6c453" stroke-width="6" stroke-linecap="round"/>'
    return (shadow(200, 352, 160, 8) + string + f'<g transform="rotate(-10 110 220)">{mitten(110, False, "#e46b6b")}</g>'
            + f'<g transform="rotate(10 290 220)">{mitten(290, True, "#e46b6b")}</g>' + sparkle(200, 70, 0.8, "#bfe3fb"))


def tofu():
    """豆腐: white tofu cubes on a little plate, with green onion and soy sauce."""
    plate = (f'<ellipse cx="200" cy="270" rx="176" ry="80" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="270" rx="140" ry="58" fill="none" stroke="#bcd7f5" stroke-width="6"/>')
    sauce = '<ellipse cx="200" cy="284" rx="120" ry="40" fill="#c9905e" opacity=".45"/>'

    def cube(x, y, s):
        top = f'M{x} {y} l{60 * s} {-26 * s} l{60 * s} {26 * s} l{-60 * s} {26 * s} Z'
        left = f'M{x} {y} l{60 * s} {26 * s} v{62 * s} l{-60 * s} {-26 * s} Z'
        right = f'M{x + 60 * s} {y + 26 * s} l{60 * s} {-26 * s} v{62 * s} l{-60 * s} {26 * s} Z'
        return (f'<path d="{left}" fill="#f3efe2" {LINE}/><path d="{right}" fill="#e8e2d0" {LINE}/>'
                f'<path d="{top}" fill="#fffdf6" {LINE}/>')
    cubes = cube(88, 200, 0.95) + cube(196, 196, 0.95) + cube(144, 250, 0.95)
    onion = "".join(f'<circle cx="{x}" cy="{y}" r="7" fill="#8fd07d" stroke="#5aa95f" stroke-width="2.5"/>'
                    f'<circle cx="{x}" cy="{y}" r="2.5" fill="#e8f6d8"/>'
                    for x, y in [(150, 192), (262, 190), (206, 244), (186, 252), (234, 186)])
    steam = "".join(f'<path d="M{x} 140 q-12 -18 0 -36 q12 -18 0 -36" fill="none" stroke="#e3d8ca" stroke-width="6" stroke-linecap="round"/>'
                    for x in (170, 230))
    return shadow(200, 352, 150, 8) + plate + sauce + cubes + onion + steam + sparkle(340, 120, 0.7)


def orange():
    """柳丁: a round orange with a leaf, and a cut half showing its segments."""
    o = "#f7944f"
    whole = (f'<circle cx="250" cy="170" r="104" fill="{o}" {LINE}/>'
             '<path d="M196 120 q12 -36 48 -50" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".5"/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#e0773a"/>' for x, y in [(300, 200), (320, 140), (280, 250), (230, 110)])
             + f'<circle cx="252" cy="68" r="6" fill="#7cb35c" {THIN}/>'
             f'<path d="M258 68 C278 24 334 24 352 44 C328 72 288 80 258 68 Z" fill="#8fd07d" {LINE}/>'
             '<path d="M268 64 q36 -16 70 -18" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>')
    cx, cy, r = 150, 250, 104
    half = (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{o}" {LINE}/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r - 12}" fill="#fff3dc"/>')
    segs = []
    for i in range(8):
        a0 = math.radians(i * 45 + 4)
        a1 = math.radians(i * 45 + 41)
        rr = r - 20
        segs.append(f'<path d="M{cx + 8 * math.cos((a0 + a1) / 2):.1f} {cy + 8 * math.sin((a0 + a1) / 2):.1f} '
                    f'L{cx + rr * math.cos(a0):.1f} {cy + rr * math.sin(a0):.1f} '
                    f'A{rr} {rr} 0 0 1 {cx + rr * math.cos(a1):.1f} {cy + rr * math.sin(a1):.1f} Z" fill="#fbb04f"/>')
    pips = f'<circle cx="{cx}" cy="{cy}" r="7" fill="#fff3dc"/>'
    juice = "".join(f'<path transform="translate({x},{y}) scale(0.5)" d="M0 -20 C8 -6 14 2 14 10 A14 14 0 0 1 -14 10 C-14 2 -8 -6 0 -20 Z" fill="#ffd36b" {THIN}/>'
                    for x, y in [(52, 120), (70, 150)])
    return shadow(200, 362, 160, 10) + whole + half + "".join(segs) + pips + juice + sparkle(350, 300, 0.7)


def harmonica():
    """口琴: a harmonica with silver covers and a row of holes, with music notes coming out."""
    g = 'transform="rotate(-12 190 230)"'
    body = (f'<g {g}>'
            f'<rect x="40" y="186" width="300" height="96" rx="18" fill="#d9dde4" {LINE}/>'
            f'<rect x="40" y="218" width="300" height="34" fill="#4d8fd8" {THIN}/>'
            + "".join(f'<rect x="{54 + i * 28}" y="224" width="18" height="22" rx="4" fill="#2e4a6e"/>' for i in range(10))
            + '<path d="M60 200 H320" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>'
            '<path d="M60 268 H320" stroke="#b8bec9" stroke-width="5" stroke-linecap="round"/>'
            f'<circle cx="60" cy="204" r="5" fill="#b8bec9" {THIN}/><circle cx="320" cy="204" r="5" fill="#b8bec9" {THIN}/>'
            '</g>')
    notes = _note(120, 130, 1.3, "#f48f9b") + _note(220, 96, 1.0, "#8fc3ea") + _note(320, 120, 1.2, "#f6c453") + _note(300, 350, 0.9, "#a9dcc8")
    return shadow(190, 330, 150, 10) + body + notes + sparkle(60, 90, 0.7)


# ---------- ㄢ ----------

def hand_fan():
    """扇子: an open folding paper fan with bamboo ribs, flowers and a tassel."""
    cx, cy = 200, 312
    R, r0 = 210, 54
    a0, a1 = 200, 340
    paper = []
    n = 12
    for i in range(n):
        s = math.radians(a0 + (a1 - a0) * i / n)
        e = math.radians(a0 + (a1 - a0) * (i + 1) / n)
        col = "#f9b7c6" if i % 2 == 0 else "#fbd0dc"
        paper.append(f'<path d="M{cx + r0 * 1.9 * math.cos(s):.1f} {cy + r0 * 1.9 * math.sin(s):.1f} '
                     f'L{cx + R * math.cos(s):.1f} {cy + R * math.sin(s):.1f} '
                     f'A{R} {R} 0 0 1 {cx + R * math.cos(e):.1f} {cy + R * math.sin(e):.1f} '
                     f'L{cx + r0 * 1.9 * math.cos(e):.1f} {cy + r0 * 1.9 * math.sin(e):.1f} '
                     f'A{r0 * 1.9} {r0 * 1.9} 0 0 0 {cx + r0 * 1.9 * math.cos(s):.1f} {cy + r0 * 1.9 * math.sin(s):.1f} Z" '
                     f'fill="{col}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>')
    ribs = "".join(f'<path d="M{cx} {cy} L{cx + r0 * 2 * math.cos(math.radians(a0 + (a1 - a0) * i / n)):.1f} '
                   f'{cy + r0 * 2 * math.sin(math.radians(a0 + (a1 - a0) * i / n)):.1f}" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
                   f'<path d="M{cx} {cy} L{cx + r0 * 2 * math.cos(math.radians(a0 + (a1 - a0) * i / n)):.1f} '
                   f'{cy + r0 * 2 * math.sin(math.radians(a0 + (a1 - a0) * i / n)):.1f}" stroke="#d9a877" stroke-width="6" stroke-linecap="round"/>'
                   for i in range(n + 1))
    edge = (f'<path d="M{cx + R * math.cos(math.radians(a0)):.1f} {cy + R * math.sin(math.radians(a0)):.1f} '
            f'A{R} {R} 0 0 1 {cx + R * math.cos(math.radians(a1)):.1f} {cy + R * math.sin(math.radians(a1)):.1f}" fill="none" {LINE}/>')
    flowers = (_petal_flower(150, 170, 40, "#ffffff") + _petal_flower(262, 150, 34, "#ffffff") + _petal_flower(206, 120, 24, "#f48f9b"))
    branch = '<path d="M110 222 C150 200 200 150 280 120" fill="none" stroke="#8a5a42" stroke-width="5" stroke-linecap="round"/>'
    pivot = f'<circle cx="{cx}" cy="{cy}" r="12" fill="#f6c453" {LINE}/>'
    tassel = (f'<path d="M{cx} {cy + 10} V346" stroke="#e46b6b" stroke-width="5"/>'
              f'<circle cx="{cx}" cy="346" r="7" fill="#e46b6b" {THIN}/>'
              f'<path d="M{cx - 8} 352 L{cx - 12} 378 H{cx + 12} L{cx + 8} 352 Z" fill="#e46b6b" {THIN}/>')
    return shadow(200, 374, 60, 6) + "".join(paper) + branch + flowers + edge + ribs + pivot + tassel + sparkle(350, 330, 0.7)


ART = {
    "school": school, "big-sister": big_sister,
    "bok-choy": bok_choy, "coat": coat, "starfish": starfish, "race-car": race_car, "volleyball": volleyball,
    "backpack": backpack, "blackboard": blackboard, "polar-bear": polar_bear, "jellyfish": jellyfish,
    "plum-blossom": plum_blossom,
    "owl": owl, "key": key, "scarecrow": scarecrow, "baby": baby,
    "slide": slide, "gloves": gloves, "tofu": tofu, "orange": orange, "harmonica": harmonica,
    "hand-fan": hand_fan,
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
