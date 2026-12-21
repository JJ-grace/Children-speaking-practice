#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part j.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_j.py                  # every picture in this part
    python3 scripts/zhuyin_art_j.py crab             # one picture
    python3 scripts/zhuyin_art_j.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _clip(cid, shape, inner):
    """Draw inner clipped to shape (an SVG element string)."""
    return f'<defs><clipPath id="{cid}">{shape}</clipPath></defs><g clip-path="url(#{cid})">{inner}</g>'


def _drop(x, y, s=1.0, c="#8fc3ea"):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M0 -16 C6 -6 11 0 11 6 a11 11 0 0 1 -22 0 C-11 0 -6 -6 0 -16 Z" '
            f'fill="{c}" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>')


def _star(cx, cy, ro, ri, rot=-90):
    pts = []
    for i in range(10):
        r = ro if i % 2 == 0 else ri
        a = math.radians(rot + 36 * i)
        pts.append(f"{cx + r * math.cos(a):.1f},{cy + r * math.sin(a):.1f}")
    return "M" + " L".join(pts) + " Z"


def _heart(cx, cy, s):
    return (f"M{cx} {cy + 34 * s} C{cx - 60 * s} {cy - 4 * s} {cx - 44 * s} {cy - 52 * s} {cx} {cy - 24 * s} "
            f"C{cx + 44 * s} {cy - 52 * s} {cx + 60 * s} {cy - 4 * s} {cx} {cy + 34 * s} Z")


# ---------- ㄩ ----------

def corn():
    """玉米: a corn cob with green husks peeling down."""
    cob_d = "M200 44 C252 44 270 120 268 200 C266 272 246 320 200 324 C154 320 134 272 132 200 C130 120 148 44 200 44 Z"
    kernels = []
    for row, y in enumerate(range(50, 330, 22)):
        off = 0 if row % 2 == 0 else 11
        for x in range(122 + off, 290, 22):
            kernels.append(f'<rect x="{x}" y="{y}" width="19" height="19" rx="7" fill="#f8cf45" stroke="#e0a83a" stroke-width="2"/>'
                           f'<circle cx="{x + 6}" cy="{y + 6}" r="3" fill="#fff6c8"/>')
    cob = (f'<path d="{cob_d}" fill="#f6d35b"/>' + _clip("cornclip", f'<path d="{cob_d}"/>', "".join(kernels))
           + f'<path d="{cob_d}" fill="none" {LINE}/>')
    back = f'<path d="M200 300 C240 250 290 210 330 150 C330 230 300 300 230 346 Z" fill="#5aa95f" {LINE}/>'
    left = (f'<path d="M200 372 C130 356 88 280 96 160 C130 230 168 276 214 306 Z" fill="#8fd07d" {LINE}/>'
            '<path d="M186 352 C140 320 118 260 112 200" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>')
    right = (f'<path d="M196 372 C262 360 306 290 312 190 C284 252 244 290 192 312 Z" fill="#a6dc8e" {LINE}/>'
             '<path d="M214 350 C258 326 284 280 296 226" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>')
    silk = '<path d="M200 46 q-10 -14 -4 -26 M204 46 q6 -16 16 -22" fill="none" stroke="#e0a83a" stroke-width="4" stroke-linecap="round"/>'
    return shadow(200, 372, 90, 9) + back + silk + cob + left + right + sparkle(320, 80, 0.8)


def feather():
    """羽毛: one big colourful feather, slanted."""
    vane = ("M0 -168 C58 -140 80 -50 72 30 C66 88 42 120 6 132 L-6 132 C-42 120 -66 88 -72 30 "
            "C-80 -50 -58 -140 0 -168 Z")
    bands = "".join(f'<rect x="-90" y="{y}" width="180" height="62" fill="{c}"/>' for y, c in
                    [(-180, "#f9b7c6"), (-120, "#f6d35b"), (-62, "#a9dcc8"), (-4, "#8fc3ea"), (54, "#c9b2e8")])
    barbs = "".join(f'<path d="M0 {y} L{side * 56} {y - 34}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>'
                    for y in range(-110, 120, 26) for side in (-1, 1))
    notches = (f'<path d="M72 -10 l-22 -6 M-74 50 l22 -10 M60 -100 l-18 2" fill="none" {THIN}/>')
    fluff = "".join(f'<path d="M0 {130 + 8 * i} q{side * 20} -4 {side * 30} -18" fill="none" stroke="#e8dff5" stroke-width="5" stroke-linecap="round"/>'
                    for i in range(3) for side in (-1, 1))
    quill = f'<path d="M0 -150 L0 196" stroke="{INK}" stroke-width="7" stroke-linecap="round"/><path d="M0 -140 L0 190" stroke="#fff8ef" stroke-width="3" stroke-linecap="round"/>'
    g = (fluff + f'<path d="{vane}" fill="#fff"/>' + _clip("featherclip", f'<path d="{vane}"/>', bands + barbs)
         + f'<path d="{vane}" fill="none" {LINE}/>' + notches + quill)
    return (shadow(200, 372, 100, 8) + f'<g transform="translate(200,200) rotate(32) scale(.9)">{g}</g>'
            + sparkle(90, 90, 0.8, "#f48f9b") + sparkle(320, 300, 0.6))


def raincoat():
    """雨衣: a yellow hooded raincoat on a hanger, with raindrops."""
    hook = f'<path d="M200 76 V54 q0 -22 20 -22 q18 0 18 18" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
    hood = (f'<path d="M140 124 C132 56 268 56 260 124 Z" fill="#f2c23e" {LINE}/>'
            f'<path d="M160 118 C160 80 240 80 240 118 Z" fill="#d9a12c" {THIN}/>')
    coat = (f'<path d="M168 104 L126 116 C100 124 88 142 82 170 L60 262 L102 272 L114 200 L104 356 L296 356 L286 200 '
            f'L298 272 L340 262 L318 170 C312 142 300 124 274 116 L232 104 Z" fill="#f6d35b" {LINE}/>')
    cuffs = (f'<path d="M60 262 L102 272 L98 290 L56 280 Z" fill="#f2c23e" {THIN}/>'
             f'<path d="M340 262 L298 272 L302 290 L344 280 Z" fill="#f2c23e" {THIN}/>')
    front = f'<path d="M200 112 V356" fill="none" {THIN}/>'
    collar = (f'<path d="M168 104 L200 132 L188 150 L152 112 Z" fill="#f2c23e" {THIN}/>'
              f'<path d="M232 104 L200 132 L212 150 L248 112 Z" fill="#f2c23e" {THIN}/>')
    toggles = "".join(f'<rect x="188" y="{y}" width="24" height="12" rx="6" fill="#8fc3ea" {THIN}/>' for y in (172, 222, 272, 318))
    pockets = (f'<path d="M124 270 h46 v40 q0 8 -8 8 h-30 q-8 0 -8 -8 Z" fill="#f2c23e" {THIN}/>'
               f'<path d="M230 270 h46 v40 q0 8 -8 8 h-30 q-8 0 -8 -8 Z" fill="#f2c23e" {THIN}/>')
    shine = '<path d="M130 150 q-12 30 -16 70 M270 150 q8 24 10 46" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>'
    drops = "".join(_drop(x, y, s) for x, y, s in [(62, 92, 1.1), (338, 84, 1.0), (44, 330, 0.9), (356, 330, 1.0), (360, 200, 0.8), (40, 200, 0.8)])
    return hook + hood + coat + cuffs + front + collar + toggles + pockets + shine + drops


def fish_tank():
    """魚缸: a round fishbowl with a goldfish, a plant and pebbles."""
    bowl_d = "M144 92 C56 126 46 290 124 336 L276 336 C354 290 344 126 256 92 Z"
    water = (f'<rect x="0" y="134" width="400" height="260" fill="#bfe3f5"/>'
             '<path d="M0 134 q25 -8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="#d8eefa" stroke="#8fc3ea" stroke-width="4"/>')
    pebbles = "".join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * 0.7}" fill="{c}" {THIN}/>' for x, y, r, c in
                      [(110, 324, 14, "#f9b7c6"), (138, 330, 12, "#f6d35b"), (166, 326, 13, "#a9dcc8"), (196, 332, 12, "#c9b2e8"),
                       (226, 328, 14, "#f6c453"), (256, 332, 12, "#f9b7c6"), (284, 326, 13, "#8fc3ea"), (122, 340, 12, "#c9b2e8"), (276, 340, 12, "#a9dcc8")])
    plant = (f'<path d="M110 324 C90 280 130 250 104 200 C124 230 140 270 122 324 Z" fill="#7cc36c" {THIN}/>'
             f'<path d="M126 324 C130 280 160 262 150 222 C172 258 160 300 140 326 Z" fill="#8fd07d" {THIN}/>')
    fish = (f'<path d="M262 214 L304 186 Q296 214 304 244 Z" fill="#f2a33a" {LINE}/>'
            f'<path d="M150 214 C164 180 224 172 266 214 C224 256 164 248 150 214 Z" fill="#f78f3a" {LINE}/>'
            f'<path d="M206 186 q14 -22 36 -12 q-10 10 -14 22 Z" fill="#f2a33a" {THIN}/>'
            f'<path d="M214 226 q14 8 22 22 q-18 -2 -26 -12 Z" fill="#f2a33a" {THIN}/>'
            '<path d="M220 196 q10 18 0 36" fill="none" stroke="#e07a2a" stroke-width="4" stroke-linecap="round"/>'
            f'<circle cx="176" cy="206" r="8" fill="#fff" {THIN}/><circle cx="174" cy="206" r="4" fill="{EYE}"/>'
            '<path d="M154 222 q6 2 10 -2" fill="none" stroke="#5a4436" stroke-width="3" stroke-linecap="round"/>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="#8fc3ea" stroke-width="3"/>'
                      for x, y, r in [(140, 190, 6), (128, 166, 8), (138, 146, 5)])
    inner = water + pebbles + plant + fish + bubbles
    glass = (f'<path d="{bowl_d}" fill="#eef8ff"/>' + _clip("bowlclip", f'<path d="{bowl_d}"/>', inner)
             + f'<path d="{bowl_d}" fill="none" {LINE}/>')
    rim = f'<ellipse cx="200" cy="92" rx="60" ry="12" fill="#e4f3fc" {LINE}/>'
    base = f'<path d="M118 334 L282 334 L272 358 L128 358 Z" fill="#c9b2e8" {LINE}/>'
    shine = '<path d="M92 200 q4 -50 40 -80" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/>'
    return shadow(200, 360, 110, 10) + glass + base + rim + shine + sparkle(320, 70, 0.8)


def mooncake():
    """月餅: a whole mooncake with a pattern and a cut half showing the yolk, on a plate."""
    plate = (f'<ellipse cx="200" cy="292" rx="178" ry="62" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="292" rx="140" ry="44" fill="none" stroke="#bcd7f5" stroke-width="5"/>')
    # whole mooncake, behind
    side = (f'<path d="M58 158 L58 230 A92 34 0 0 0 242 230 L242 158 Z" fill="#d99a55" {LINE}/>'
            + "".join(f'<path d="M{x} {170 + abs(x - 150) * 0.05} V{240 - abs(x - 150) * 0.18}" stroke="#c07f3e" stroke-width="3" stroke-linecap="round"/>'
                      for x in range(72, 236, 18)))
    top = (f'<ellipse cx="150" cy="158" rx="92" ry="34" fill="#edb56b" {LINE}/>'
           '<ellipse cx="150" cy="158" rx="70" ry="24" fill="none" stroke="#c07f3e" stroke-width="4"/>'
           + "".join(f'<ellipse cx="{150 + 26 * math.cos(a)}" cy="{158 + 9 * math.sin(a)}" rx="12" ry="5" fill="#d99a55" '
                     f'transform="rotate({math.degrees(a):.0f} {150 + 26 * math.cos(a)} {158 + 9 * math.sin(a)})"/>'
                     for a in [i * math.pi / 3 for i in range(6)])
           + '<ellipse cx="150" cy="158" rx="8" ry="4" fill="#c07f3e"/>'
           + "".join(f'<circle cx="{150 + 81 * math.cos(a)}" cy="{158 + 29 * math.sin(a)}" r="3.5" fill="#c07f3e"/>'
                     for a in [i * math.pi / 8 for i in range(16)])
           + '<path d="M96 146 q20 -12 50 -14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>')
    # cut half, in front
    htop = f'<path d="M172 248 A86 32 0 0 1 344 248 Z" fill="#edb56b" {LINE}/>'
    hring = '<path d="M196 248 A62 20 0 0 1 320 248" fill="none" stroke="#c07f3e" stroke-width="4"/>'
    face_ = (f'<rect x="172" y="246" width="172" height="76" rx="12" fill="#d99a55" {LINE}/>'
             '<rect x="184" y="256" width="148" height="56" rx="8" fill="#a8683e"/>'
             f'<circle cx="258" cy="284" r="24" fill="#f6a623" {THIN}/>'
             '<circle cx="250" cy="276" r="7" fill="#ffd36b"/>')
    return shadow(200, 352, 150, 10) + plate + side + top + htop + hring + face_ + sparkle(330, 120, 0.8)


# ---------- ㄚ ----------

def fork():
    """叉子: a shiny fork with a pink handle."""
    p = ["M-36 -60"]
    for i in range(4):
        l = -36 + 20 * i
        r = l + 12
        p.append(f"L{l} -160 Q{l + 6} -172 {r} -160")
        p.append(f"L{r} -78" if i < 3 else f"L{r} -60")
        if i < 3:
            p.append(f"Q{r + 4} -70 {r + 8} -78")
    p.append("C36 -14 10 -6 8 22 L-8 22 C-10 -6 -36 -14 -36 -60 Z")
    head = f'<path d="{" ".join(p)}" fill="#dfe6ee" {LINE}/>'
    neck = f'<path d="M-8 20 L8 20 L14 70 L-14 70 Z" fill="#dfe6ee" {LINE}/>'
    handle = f'<rect x="-20" y="64" width="40" height="120" rx="20" fill="#f9b7c6" {LINE}/>'
    deco = '<circle cx="0" cy="150" r="7" fill="#fff" opacity=".9"/><path d="M-8 86 v40" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
    shine = '<path d="M-26 -50 q-2 -20 4 -34" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
    g = neck + head + shine + handle + deco
    return (shadow(200, 372, 80, 8) + f'<g transform="translate(200,198) rotate(24) scale(.98)">{g}</g>'
            + sparkle(110, 110, 0.9) + sparkle(300, 300, 0.6, "#8fc3ea"))


def teapot():
    """茶壺: a round teapot with flowers and steam from the spout."""
    handle = ('<path d="M282 184 C352 178 356 280 284 292" fill="none" stroke="#8a6a55" stroke-width="28" stroke-linecap="round"/>'
              '<path d="M282 184 C352 178 356 280 284 292" fill="none" stroke="#a9dcc8" stroke-width="16" stroke-linecap="round"/>')
    spout = f'<path d="M126 262 C94 252 74 214 58 166 L82 156 C98 196 114 214 136 214 Z" fill="#a9dcc8" {LINE}/>'
    body = f'<path d="M106 240 C106 170 148 148 200 148 C252 148 294 170 294 240 C294 304 254 334 200 334 C146 334 106 304 106 240 Z" fill="#a9dcc8" {LINE}/>'
    band = '<path d="M112 210 Q200 230 288 210" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>'
    flowers = ""
    for x, y in [(160, 270), (240, 268), (200, 296)]:
        flowers += "".join(f'<circle cx="{x + 11 * math.cos(a)}" cy="{y + 11 * math.sin(a)}" r="8" fill="#f9b7c6"/>'
                           for a in [i * 2 * math.pi / 5 for i in range(5)]) + f'<circle cx="{x}" cy="{y}" r="5" fill="#f6d35b"/>'
    lid = (f'<path d="M150 152 C150 116 250 116 250 152 Z" fill="#8fc9b4" {LINE}/>'
           f'<ellipse cx="200" cy="152" rx="62" ry="12" fill="#8fc9b4" {LINE}/>'
           f'<circle cx="200" cy="112" r="13" fill="#f9b7c6" {LINE}/>')
    foot = f'<path d="M150 326 L250 326 L244 346 L156 346 Z" fill="#8fc9b4" {LINE}/>'
    shine = '<path d="M134 230 q4 -40 34 -56" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".75"/>'
    steam = "".join(f'<path d="M{x} {y} q-12 -14 0 -28 t0 -28" fill="none" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
                    for x, y in [(62, 140), (84, 128)])
    return shadow(200, 350, 110, 10) + handle + spout + foot + body + band + flowers + shine + lid + steam


def crayons():
    """蠟筆: a box of wax crayons, one lying in front."""
    cols = [("#e8504a", "#c23b36"), ("#f2a33a", "#d9862a"), ("#f6d35b", "#d9b13a"),
            ("#7cc36c", "#5aa95f"), ("#5ea8e0", "#3f86c0"), ("#a98ad8", "#8a6cbc")]
    tops = [84, 58, 96, 48, 76, 100]
    out = []
    for i, ((c, d), t) in enumerate(zip(cols, tops)):
        x = 118 + 33 * i
        out.append(f'<path d="M{x - 15} {t + 38} L{x - 8} {t + 10} Q{x} {t - 4} {x + 8} {t + 10} L{x + 15} {t + 38} Z" fill="{d}" {THIN}/>'
                   f'<rect x="{x - 15}" y="{t + 36}" width="30" height="{300 - t}" fill="{c}" {THIN}/>'
                   f'<rect x="{x - 15}" y="{t + 54}" width="30" height="22" fill="#fff" opacity=".45"/>'
                   f'<path d="M{x - 15} {t + 54} h30 M{x - 15} {t + 76} h30" stroke="{d}" stroke-width="3"/>')
    box = (f'<path d="M86 196 L314 196 L306 352 L94 352 Z" fill="#8fc3ea" {LINE}/>'
           f'<path d="M86 196 L314 196 L312 222 L88 222 Z" fill="#6fa8d6" {THIN}/>'
           '<path d="M122 300 q24 -36 48 0 t48 0 t48 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>'
           f'<path d="{_star(200, 262, 22, 10)}" fill="#f6d35b" {THIN}/>')
    lying = (f'<g transform="translate(300,352) rotate(-12)">'
             f'<rect x="-50" y="-11" width="70" height="22" fill="#f48fb1" {THIN}/>'
             f'<path d="M20 -11 L40 -6 Q48 0 40 6 L20 11 Z" fill="#e06a95" {THIN}/>'
             '<rect x="-30" y="-11" width="16" height="22" fill="#fff" opacity=".45"/></g>')
    return shadow(200, 360, 130, 9) + "".join(out) + box + lying


def ramen():
    """拉麵: a bowl of ramen with an egg and chopsticks lifting noodles."""
    body = f'<path d="M48 206 H352 C350 292 290 350 200 350 C110 350 50 292 48 206 Z" fill="#e8504a" {LINE}/>'
    pattern = ('<path d="M80 262 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
               '<path d="M150 346 h100 l-6 14 h-88 Z" fill="#c23b36"/>')
    rim = f'<ellipse cx="200" cy="206" rx="152" ry="42" fill="#f9f3ea" {LINE}/>'
    broth = '<ellipse cx="200" cy="208" rx="136" ry="32" fill="#f6c98a"/>'
    noodles = "".join(f'<path d="M{x} {y} q14 -10 28 0 t28 0 t28 0" fill="none" stroke="#f8e08a" stroke-width="6" stroke-linecap="round"/>'
                      for x, y in [(90, 214), (130, 224), (110, 200), (170, 232)])
    nori = f'<rect x="250" y="148" width="50" height="62" rx="4" fill="#3f5a4a" transform="rotate(12 275 180)" {THIN}/>'
    egg = (f'<ellipse cx="246" cy="208" rx="30" ry="20" fill="#fff" {THIN}/>'
           '<ellipse cx="246" cy="208" rx="15" ry="10" fill="#f6a623"/>')
    naruto = (f'<ellipse cx="146" cy="196" rx="24" ry="14" fill="#fff" {THIN}/>'
              '<path d="M146 196 q8 -2 6 -6 q-6 -6 -14 0 q-8 8 4 14 q14 4 20 -6" fill="none" stroke="#f48fb1" stroke-width="3.5" stroke-linecap="round"/>')
    onion = "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#8fd07d" stroke="#5aa95f" stroke-width="2.5"/>' for x, y in [(190, 222), (204, 214), (300, 214), (110, 216), (214, 230)])
    lifted = "".join(f'<path d="M{x} 128 q-8 20 0 40 t0 40 t-2 22" fill="none" stroke="#f8e08a" stroke-width="7" stroke-linecap="round"/>'
                     f'<path d="M{x} 128 q-8 20 0 40 t0 40 t-2 22" fill="none" stroke="#e0b44a" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>'
                     for x in (184, 198, 212))
    sticks = (f'<path d="M346 40 L190 126" stroke="{INK}" stroke-width="16" stroke-linecap="round"/><path d="M346 40 L190 126" stroke="#d9a877" stroke-width="9" stroke-linecap="round"/>'
              f'<path d="M362 62 L208 132" stroke="{INK}" stroke-width="16" stroke-linecap="round"/><path d="M362 62 L208 132" stroke="#d9a877" stroke-width="9" stroke-linecap="round"/>')
    steam = "".join(f'<path d="M{x} 160 q-10 -14 0 -28 t0 -28" fill="none" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round" opacity=".7"/>' for x in (100, 130))
    return shadow(200, 360, 130, 9) + body + pattern + rim + broth + noodles + nori + egg + naruto + onion + steam + lifted + sticks


def brush():
    """刷子: a wooden scrubbing brush with soap bubbles."""
    wood = (f'<path d="M-146 0 C-146 -54 -92 -76 0 -76 C92 -76 146 -54 146 0 Z" fill="#e2b07a" {LINE}/>'
            '<path d="M-100 -30 q50 -20 100 -14 t90 -6 M-70 -54 q40 -10 90 -6" fill="none" stroke="#c98a54" stroke-width="4" stroke-linecap="round"/>'
            '<path d="M-110 -18 q10 -26 40 -38" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/>')
    plate = f'<rect x="-150" y="-4" width="300" height="20" rx="8" fill="#c98a54" {LINE}/>'
    zig = " ".join(f"L{x} {66 + (8 if (x // 12) % 2 else 0)}" for x in range(132, -133, -12))
    tufts = (f'<path d="M-138 10 L138 10 L138 66 {zig} L-138 66 Z" fill="#f6e3b0" {LINE}/>'
             + "".join(f'<path d="M{x} 18 V{58 + (6 if (x // 9) % 2 else 0)}" stroke="#d9bf80" stroke-width="3" stroke-linecap="round"/>'
                       for x in range(-128, 130, 9)))
    g = tufts + plate + wood
    puffs = [(96, 300, 26), (134, 312, 30), (176, 304, 24), (214, 316, 28), (252, 306, 22),
             (290, 312, 24), (116, 334, 22), (160, 340, 24), (204, 342, 22), (246, 338, 24), (284, 336, 18)]
    foam = ("".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}" stroke="{INK}" stroke-width="10"/>' for x, y, r in puffs)
            + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff"/>' for x, y, r in puffs)
            + "".join(f'<path d="M{x - r * .5} {y - r * .1} q{r * .3} {-r * .5} {r * .7} {-r * .5}" fill="none" stroke="#d8eefa" stroke-width="4" stroke-linecap="round"/>'
                      for x, y, r in puffs[:6]))
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e4f3fc" {THIN}/><circle cx="{x - r * .35}" cy="{y - r * .35}" r="{r * .25}" fill="#fff"/>'
                      for x, y, r in [(310, 112, 18), (338, 74, 11), (60, 120, 14), (84, 84, 9), (340, 270, 13), (62, 280, 10)])
    return (shadow(200, 372, 150, 8) + f'<g transform="translate(200,200) rotate(-6)">{g}</g>' + foam + bubbles)


# ---------- ㄛ ----------

def scooter():
    """摩托車: a Taiwanese motor scooter, side view, facing left."""
    def wheel(cx):
        return (f'<circle cx="{cx}" cy="302" r="42" fill="#5f6475" {LINE}/>'
                f'<circle cx="{cx}" cy="302" r="20" fill="#dfe6ee" {THIN}/><circle cx="{cx}" cy="302" r="6" fill="#8a8f9e"/>')
    fork_ = f'<path d="M150 132 L112 300" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M150 132 L112 300" stroke="#b8bfcc" stroke-width="7" stroke-linecap="round"/>'
    rear = (f'<path d="M226 288 L230 214 C232 194 254 184 290 184 L352 188 C372 192 382 214 376 246 L366 268 '
            f'C356 248 332 236 302 238 C272 240 254 258 250 288 Z" fill="#a9dcc8" {LINE}/>')
    engine = f'<path d="M250 286 C254 262 270 248 296 248 C318 248 334 258 344 274 L330 300 L256 300 Z" fill="#8a8f9e" {LINE}/>'
    floor = f'<path d="M150 272 L236 272 L240 296 L150 296 Z" fill="#8fc9b4" {LINE}/>'
    shield = (f'<path d="M168 296 L118 296 C102 252 110 196 136 148 L160 110 L184 118 C162 170 156 230 172 272 Z" fill="#a9dcc8" {LINE}/>')
    fender = f'<path d="M66 290 C70 250 96 236 120 238 C144 240 160 256 162 276" fill="none" stroke="{INK}" stroke-width="17" stroke-linecap="round"/><path d="M66 290 C70 250 96 236 120 238 C144 240 160 256 162 276" fill="none" stroke="#a9dcc8" stroke-width="9" stroke-linecap="round"/>'
    seat = f'<path d="M222 186 C222 168 236 160 260 160 L340 162 C360 164 364 180 356 190 L222 192 Z" fill="#6b4a3a" {LINE}/>'
    bars = (f'<path d="M150 112 L196 102" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
            '<path d="M180 105 L198 101" stroke="#5f6475" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M168 104 L184 64" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
            f'<ellipse cx="186" cy="58" rx="12" ry="9" fill="#dfe6ee" {THIN}/>')
    head = (f'<path d="M132 92 C148 82 176 86 182 106 L146 128 Z" fill="#a9dcc8" {LINE}/>'
            f'<ellipse cx="128" cy="116" rx="13" ry="16" fill="#ffe58a" {THIN}/>')
    tail = f'<path d="M370 204 L382 212 L378 232 L366 228 Z" fill="#e8504a" {THIN}/>'
    shine = '<path d="M250 206 q30 -10 80 -8" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/><path d="M126 240 q-4 -40 14 -74" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>'
    return (shadow(210, 346, 170, 9) + wheel(304) + engine + rear + seat + tail + floor + fork_ + wheel(112)
            + fender + shield + head + bars + shine)


def granny():
    """婆婆: a grandma with a grey bun and glasses, head and shoulders."""
    bun = f'<circle cx="200" cy="80" r="36" fill="#d6d3d0" {LINE}/><path d="M180 74 q20 -18 40 0" fill="none" stroke="#b8b3ae" stroke-width="4" stroke-linecap="round"/>'
    hair_back = f'<path d="M112 210 C98 120 150 90 200 90 C250 90 302 120 288 210 C286 236 276 250 262 254 L138 254 C124 250 114 236 112 210 Z" fill="#d6d3d0" {LINE}/>'
    neck = f'<rect x="178" y="268" width="44" height="40" rx="12" fill="{SKIN}" {LINE}/>'
    shirt = (f'<path d="M92 376 C96 316 146 296 200 296 C254 296 304 316 308 376 Z" fill="#c9b2e8" {LINE}/>'
             f'<path d="M168 296 L200 326 L232 296 Z" fill="#fff" {THIN}/>'
             f'<path d="M200 326 V376" fill="none" {THIN}/>'
             + "".join(f'<circle cx="212" cy="{y}" r="5" fill="#f9b7c6" stroke="{INK}" stroke-width="2"/>' for y in (342, 364)))
    head = f'<ellipse cx="200" cy="196" rx="82" ry="88" fill="{SKIN}" {LINE}/>'
    fringe = (f'<path d="M118 186 C116 128 156 108 200 108 C244 108 284 128 282 186 C270 158 246 140 220 136 '
              f'C204 150 176 146 160 136 C140 146 126 162 118 186 Z" fill="#d6d3d0" {LINE}/>'
              '<path d="M150 124 q20 -8 40 -4 M214 122 q22 0 40 10" fill="none" stroke="#b8b3ae" stroke-width="4" stroke-linecap="round"/>')
    glasses = (f'<circle cx="174" cy="200" r="22" fill="#fff" fill-opacity=".25" stroke="{INK}" stroke-width="4.5"/>'
               f'<circle cx="226" cy="200" r="22" fill="#fff" fill-opacity=".25" stroke="{INK}" stroke-width="4.5"/>'
               f'<path d="M196 198 q4 -5 8 0 M152 196 L120 188 M248 196 L280 188" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
    lines = '<path d="M140 206 l-8 -4 M140 214 l-8 2 M260 206 l8 -4 M260 214 l8 2" stroke="#d9b59a" stroke-width="3" stroke-linecap="round"/>'
    pearls = f'<circle cx="122" cy="236" r="7" fill="#fff" {THIN}/><circle cx="278" cy="236" r="7" fill="#fff" {THIN}/>'
    return (shadow(200, 378, 110, 8) + bun + hair_back + neck + shirt + head + fringe
            + face(200, 200, 1.0, eye_gap=26) + glasses + lines + pearls)


def spinning_top():
    """陀螺: a striped wooden top spinning on its point, with motion lines."""
    body_d = "M200 336 L134 238 C118 212 138 172 200 168 C262 172 282 212 266 238 Z"
    stripes = (f'<rect x="100" y="150" width="200" height="200" fill="#f6d35b"/>'
               '<rect x="100" y="196" width="200" height="22" fill="#e8504a"/>'
               '<rect x="100" y="236" width="200" height="18" fill="#5ea8e0"/>'
               '<rect x="100" y="270" width="200" height="14" fill="#7cc36c"/>')
    body = (_clip("topclip", f'<path d="{body_d}"/>', stripes) + f'<path d="{body_d}" fill="none" {LINE}/>')
    lid = f'<ellipse cx="200" cy="176" rx="64" ry="16" fill="#f8e08a" {LINE}/>'
    knob = f'<path d="M188 174 L188 136 q12 -12 24 0 L212 174 Z" fill="#e2b07a" {LINE}/>'
    tip = f'<path d="M190 322 L200 352 L210 322 Z" fill="#b8bfcc" {THIN}/>'
    shine = '<path d="M150 214 q8 30 30 56" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>'
    motion = ('<path d="M98 188 q-30 50 10 96" fill="none" stroke="#8fc3ea" stroke-width="7" stroke-linecap="round"/>'
              '<path d="M302 188 q30 50 -10 96" fill="none" stroke="#8fc3ea" stroke-width="7" stroke-linecap="round"/>'
              '<path d="M66 202 q-18 34 6 66" fill="none" stroke="#bcd7f5" stroke-width="6" stroke-linecap="round"/>'
              '<path d="M334 202 q18 34 -6 66" fill="none" stroke="#bcd7f5" stroke-width="6" stroke-linecap="round"/>')
    ground = '<ellipse cx="200" cy="356" rx="56" ry="10" fill="none" stroke="#bcd7f5" stroke-width="5" stroke-dasharray="14 10"/>'
    return shadow(200, 358, 40, 6) + ground + motion + tip + body + lid + knob + shine + sparkle(320, 110, 0.8)


def camel():
    """駱駝: a two-humped camel, side view, facing left."""
    legs = "".join(f'<path d="M{x} 262 L{x} 348" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
                   f'<path d="M{x} 262 L{x} 348" stroke="{c}" stroke-width="13" stroke-linecap="round"/>'
                   f'<ellipse cx="{x}" cy="306" rx="9" ry="7" fill="{c}" stroke="{INK}" stroke-width="2.5"/>'
                   for x, c in [(166, "#d9ad73"), (282, "#d9ad73"), (190, "#e9c48f"), (306, "#e9c48f")])
    tail = f'<path d="M334 210 q14 30 6 60" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/><path d="M332 262 q14 6 16 22 q-16 -2 -22 -14 Z" fill="#a8683e" {THIN}/>'
    body = (f'<path d="M140 236 C136 196 156 176 180 176 C188 120 236 116 246 172 C256 118 306 118 312 178 '
            f'C336 184 346 210 340 240 C334 268 310 278 280 278 L170 278 C150 278 142 260 140 236 Z" fill="#e9c48f" {LINE}/>')
    neck = f'<path d="M164 220 C130 210 110 170 102 136 L74 124 C82 176 108 238 160 258 Z" fill="#e9c48f" {LINE}/>'
    head = (f'<path d="M58 120 C58 92 84 78 112 84 C134 90 140 116 126 134 C114 148 84 150 66 146 C56 142 54 132 58 120 Z" fill="#e9c48f" {LINE}/>'
            f'<path d="M108 86 q8 -16 22 -10 q-2 14 -14 18 Z" fill="#d9ad73" {THIN}/>'
            f'<ellipse cx="98" cy="108" rx="6" ry="7.5" fill="{EYE}"/><circle cx="100" cy="105" r="2.3" fill="#fff"/>'
            f'<path d="M90 98 l-4 -6 M98 96 l0 -7 M106 98 l4 -6" stroke="{EYE}" stroke-width="2.5" stroke-linecap="round"/>'
            f'<ellipse cx="112" cy="124" rx="9" ry="6" fill="{BLUSH}" opacity=".75"/>'
            f'<path d="M62 120 q4 3 8 0" fill="none" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>'
            f'<path d="M64 136 q10 6 22 2" fill="none" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>')
    tufts = f'<path d="M196 150 q10 -14 22 -6 q8 -10 18 0 M262 150 q10 -12 20 -4 q10 -8 18 2" fill="none" stroke="#c99a5c" stroke-width="5" stroke-linecap="round"/>'
    return shadow(220, 352, 130, 9) + tail + legs + body + neck + head + tufts + sparkle(330, 80, 0.8)


def spinach():
    """菠菜: a bunch of spinach with pink roots, tied with a band."""
    leaves = []
    for ang, length, col in [(-46, 0.86, "#5aa95f"), (46, 0.84, "#5aa95f"), (-24, 1.0, "#6fb866"), (24, 0.98, "#6fb866"), (0, 1.06, "#7cc36c")]:
        L = length
        leaves.append(
            f'<g transform="translate(200,300) rotate({ang}) scale({L})">'
            '<path d="M0 0 L0 -90" stroke="#8a6a55" stroke-width="15" stroke-linecap="round"/>'
            '<path d="M0 -4 L0 -90" stroke="#b9e0a0" stroke-width="8" stroke-linecap="round"/>'
            f'<path d="M0 -80 C-60 -96 -64 -200 -26 -236 C-12 -250 12 -250 26 -236 C64 -200 60 -96 0 -80 Z" fill="{col}" {LINE}/>'
            '<path d="M0 -84 L0 -226 M0 -120 l-24 -20 M0 -120 l24 -20 M0 -160 l-22 -20 M0 -160 l22 -20 M0 -196 l-14 -14 M0 -196 l14 -14" '
            'fill="none" stroke="#b9e0a0" stroke-width="3.5" stroke-linecap="round"/>'
            '</g>')
    root = (f'<path d="M178 292 C176 320 190 336 200 340 C210 336 224 320 222 292 Z" fill="#f48fb1" {LINE}/>'
            f'<path d="M194 338 q-6 14 -16 22 M200 340 q0 14 -2 24 M206 338 q6 14 14 20" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
    pinkstems = '<path d="M186 296 L176 270 M214 296 L224 270 M200 296 L200 266" stroke="#f48fb1" stroke-width="8" stroke-linecap="round"/>'
    band = f'<rect x="168" y="264" width="64" height="16" rx="7" fill="#e8504a" {THIN}/>'
    return shadow(200, 366, 60, 7) + "".join(leaves) + pinkstems + root + band


# ---------- ㄜ ----------

def pigeon():
    """鴿子: a grey pigeon with a shiny green-purple neck, standing, facing left."""
    legs = (f'<path d="M206 300 L200 344 M240 300 L240 344" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
            '<path d="M206 300 L200 344 M240 300 L240 344" stroke="#f48f9b" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M182 348 h30 M222 348 h30" stroke="#f48f9b" stroke-width="7" stroke-linecap="round"/>')
    tail = f'<path d="M296 236 L370 268 L360 296 L288 286 Z" fill="#8a91a3" {LINE}/><path d="M340 266 L332 290" stroke="#5f6475" stroke-width="8"/>'
    body = f'<path d="M140 210 C150 170 190 160 240 170 C290 180 320 220 312 260 C304 300 260 316 216 312 C170 308 138 270 140 210 Z" fill="#c3c9d6" {LINE}/>'
    neck = (f'<path d="M110 150 C108 196 130 226 168 230 C186 214 190 182 176 150 Z" fill="#8fc9a8" {LINE}/>'
            '<path d="M122 186 q20 20 48 14" fill="none" stroke="#b39ad8" stroke-width="9" stroke-linecap="round" opacity=".85"/>'
            '<path d="M118 166 q22 14 52 6" fill="none" stroke="#a9e0c8" stroke-width="6" stroke-linecap="round" opacity=".9"/>')
    head = f'<circle cx="138" cy="126" r="44" fill="#b8bfcc" {LINE}/>'
    beak = (f'<path d="M98 128 L70 140 L100 144 Z" fill="#5f6475" {THIN}/>'
            '<ellipse cx="100" cy="128" rx="8" ry="5" fill="#fff"/>')
    eye = (f'<circle cx="126" cy="116" r="11" fill="#f2a33a" {THIN}/><circle cx="125" cy="116" r="6" fill="{EYE}"/>'
           '<circle cx="128" cy="113" r="2.2" fill="#fff"/>'
           f'<ellipse cx="146" cy="140" rx="10" ry="6" fill="{BLUSH}" opacity=".7"/>')
    wing = (f'<path d="M196 196 C240 182 298 206 304 252 C280 268 232 270 204 250 C188 236 186 212 196 196 Z" fill="#a7afbf" {LINE}/>'
            '<path d="M232 220 q26 4 50 22 M224 240 q30 6 60 18" fill="none" stroke="#5f6475" stroke-width="7" stroke-linecap="round"/>')
    return shadow(222, 350, 110, 9) + legs + tail + body + wing + neck + head + beak + eye


def tadpole():
    """蝌蚪: three tadpoles swimming in a pond, with a lily pad and bubbles."""
    pond = (f'<path d="M60 120 C70 60 160 44 220 52 C300 62 360 100 356 190 C352 280 310 352 210 356 C110 360 44 300 46 210 C46 170 54 140 60 120 Z" fill="#cfe9f7" {LINE}/>'
            '<path d="M90 160 q20 -10 40 0 M250 300 q20 -10 40 0 M120 300 q16 -8 32 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    pad = (f'<path d="M282 108 m-44 0 a44 30 0 1 0 88 0 a44 30 0 1 0 -88 0 Z" fill="#8fd07d" {LINE}/>'
           '<path d="M282 108 L326 98 L322 116 Z" fill="#cfe9f7"/>'
           '<path d="M282 108 L254 96 M282 108 L262 126 M282 108 L300 128" stroke="#5aa95f" stroke-width="3" stroke-linecap="round"/>')

    def tad(x, y, ang, s):
        return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
                f'<path d="M20 -12 C56 -34 74 18 116 -6 C84 30 58 -10 20 14 Z" fill="#7a7488" {THIN}/>'
                f'<ellipse cx="0" cy="0" rx="34" ry="28" fill="#6d6a7a" {LINE}/>'
                '<ellipse cx="-6" cy="-12" rx="14" ry="7" fill="#fff" opacity=".35"/>'
                '<circle cx="-14" cy="-2" r="8" fill="#fff"/><circle cx="-16" cy="-2" r="4.5" fill="#2e2a36"/>'
                '<circle cx="10" cy="-2" r="8" fill="#fff"/><circle cx="8" cy="-2" r="4.5" fill="#2e2a36"/>'
                '<path d="M-8 12 q4 5 8 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>'
                '</g>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="#8fc3ea" stroke-width="3"/>'
                      for x, y, r in [(100, 200, 7), (88, 178, 5), (230, 160, 6), (176, 232, 5)])
    return (shadow(200, 360, 140, 8) + pond + pad + tad(116, 236, -8, 1.0) + tad(210, 196, 16, 0.85)
            + tad(186, 306, -14, 0.9) + bubbles)


def tongue():
    """舌頭: a cheeky kid's face sticking out a big pink tongue."""
    head = f'<ellipse cx="200" cy="186" rx="140" ry="128" fill="{SKIN}" {LINE}/>'
    ears = (f'<ellipse cx="62" cy="196" rx="20" ry="28" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="338" cy="196" rx="20" ry="28" fill="{SKIN}" {LINE}/>')
    hair = f'<path d="M64 170 C60 80 130 46 200 46 C270 46 340 80 336 170 C318 128 280 104 240 100 C220 118 180 120 160 100 C120 106 82 130 64 170 Z" fill="#5a3d2e" {LINE}/>'
    eyes = ('<path d="M128 174 l22 12 l-22 12" fill="none" stroke="#5a4436" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
            '<path d="M272 174 l-22 12 l22 12" fill="none" stroke="#5a4436" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>')
    cheeks = f'<ellipse cx="112" cy="226" rx="20" ry="12" fill="{BLUSH}" opacity=".8"/><ellipse cx="288" cy="226" rx="20" ry="12" fill="{BLUSH}" opacity=".8"/>'
    mouth = f'<path d="M150 236 Q200 262 250 236 Q246 266 200 268 Q154 266 150 236 Z" fill="#9c4a4a" {LINE}/>'
    tongue_ = (f'<path d="M160 250 C158 320 176 364 200 364 C224 364 242 320 240 250 Z" fill="#f48f9b" {LINE}/>'
               '<path d="M200 262 V330" stroke="#e06a7a" stroke-width="5" stroke-linecap="round"/>'
               '<ellipse cx="180" cy="300" rx="7" ry="16" fill="#fff" opacity=".55"/>')
    lip = f'<path d="M150 238 Q200 262 250 238" fill="none" {LINE}/>'
    return (shadow(200, 372, 90, 7) + ears + head + hair + eyes + cheeks + mouth + tongue_ + lip
            + sparkle(340, 300, 0.8, "#f48f9b") + sparkle(60, 300, 0.6))


def cola():
    """可樂: a cola bottle and a glass of cola with ice and a straw, fizzing."""
    bottle_d = ("M126 58 L164 58 L166 96 C190 118 196 150 190 180 C184 206 180 222 186 250 C194 290 194 330 186 356 "
                "L104 356 C96 330 96 290 104 250 C110 222 106 206 100 180 C94 150 100 118 124 96 Z")
    liquid = ('<rect x="80" y="120" width="140" height="260" fill="#7a4532"/>'
              '<rect x="80" y="112" width="140" height="10" fill="#c98a6a"/>')
    fizz = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity=".7"/>'
                   for x, y, r in [(126, 300, 4), (160, 280, 3), (140, 160, 3.5), (166, 330, 4), (118, 200, 3)])
    label = ('<rect x="80" y="212" width="140" height="44" fill="#e8504a"/>'
             '<path d="M92 244 q30 -26 56 -6 t52 -14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>')
    shine = '<path d="M116 130 q-10 30 -6 60 M112 276 q-4 30 2 60" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>'
    bottle = (f'<path d="{bottle_d}" fill="#e8f2ec"/>' + _clip("colaclip", f'<path d="{bottle_d}"/>', liquid + fizz + label + shine)
              + f'<path d="{bottle_d}" fill="none" {LINE}/>')
    cap = f'<rect x="120" y="38" width="50" height="24" rx="5" fill="#e8504a" {LINE}/><path d="M130 42 v16 M140 42 v16 M150 42 v16 M160 42 v16" stroke="#c23b36" stroke-width="3"/>'
    glass_d = "M226 200 L338 200 L326 356 L238 356 Z"
    gl_in = ('<rect x="200" y="226" width="160" height="140" fill="#7a4532"/>'
             '<rect x="200" y="220" width="160" height="10" fill="#c98a6a"/>'
             f'<rect x="246" y="230" width="32" height="30" rx="6" fill="#e9f6ff" fill-opacity=".85" transform="rotate(-12 262 245)" {THIN}/>'
             f'<rect x="284" y="250" width="30" height="28" rx="6" fill="#e9f6ff" fill-opacity=".85" transform="rotate(14 299 264)" {THIN}/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="3.5" fill="#fff" opacity=".75"/>' for x, y in [(258, 300), (300, 320), (280, 340), (310, 296)]))
    straw = (f'<path d="M296 214 L318 110 L346 96" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>'
             '<path d="M296 214 L318 110 L346 96" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'
             '<path d="M314 128 L320 108 M308 156 L312 140 M302 184 L306 168" stroke="#e8504a" stroke-width="9"/>')
    glass = (straw + f'<path d="{glass_d}" fill="#eef7fb"/>' + _clip("glassclip", f'<path d="{glass_d}"/>', gl_in)
             + f'<path d="{glass_d}" fill="none" {LINE}/>'
             '<path d="M242 240 l-4 60" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>')
    pop = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="#c98a6a" stroke-width="2.5"/>'
                  for x, y, r in [(262, 186, 5), (276, 168, 4), (256, 160, 3.5), (288, 186, 3.5)])
    return shadow(210, 360, 140, 8) + bottle + cap + glass + pop


def big_brother():
    """哥哥: a sporty boy of about ten, spiky hair, striped T-shirt, grinning."""
    neck = f'<rect x="180" y="262" width="40" height="34" rx="12" fill="{SKIN}" {LINE}/>'
    shirt = (f'<path d="M100 378 C104 322 146 294 200 294 C254 294 296 322 300 378 Z" fill="#f2a33a" {LINE}/>'
             '<path d="M120 330 L146 304 M280 330 L254 304" stroke="#fff" stroke-width="9" stroke-linecap="round"/>'
             f'<path d="M172 296 Q200 318 228 296" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>'
             f'<path d="M172 296 Q200 318 228 296" fill="none" {THIN}/>'
             '<path d="M192 338 L204 330 V372" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>')
    ears = (f'<ellipse cx="116" cy="188" rx="18" ry="24" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="284" cy="188" rx="18" ry="24" fill="{SKIN}" {LINE}/>')
    head = f'<ellipse cx="200" cy="180" rx="86" ry="90" fill="{SKIN}" {LINE}/>'
    hair = (f'<path d="M114 170 C104 120 120 92 140 84 L136 56 L166 74 L176 40 L198 70 L218 38 L230 72 L258 50 L258 84 '
            f'C284 96 298 126 286 170 C278 140 262 124 246 118 L232 132 L222 112 L204 128 L190 110 L176 126 L164 112 '
            f'C140 124 122 140 114 170 Z" fill="#4a3426" {LINE}/>')
    band = f'<path d="M118 150 C150 128 250 128 282 150 L284 168 C250 146 150 146 116 168 Z" fill="#5ea8e0" {THIN}/>'
    brows = ('<path d="M156 172 q12 -8 24 -2 M220 170 q12 -6 24 2" fill="none" stroke="#4a3426" stroke-width="5" stroke-linecap="round"/>')
    plaster = (f'<g transform="rotate(-20 262 222)"><rect x="244" y="214" width="36" height="16" rx="6" fill="#f6d7b0" {THIN}/>'
               '<circle cx="258" cy="222" r="1.8" fill="#c9a27e"/><circle cx="266" cy="222" r="1.8" fill="#c9a27e"/></g>')
    return (shadow(200, 380, 100, 7) + neck + shirt + ears + head + hair + band + brows
            + face(200, 198, 1.05, "open") + plaster)


# ---------- ㄝ ----------

def stickers():
    """貼紙: a sheet of cute stickers, one being peeled off."""
    sheet_ = (f'<rect x="64" y="52" width="272" height="306" rx="18" fill="#eaf6ff" {LINE}/>'
              '<path d="M200 70 V340 M82 205 H318" stroke="#bcd7f5" stroke-width="4" stroke-dasharray="10 9"/>')

    def die(d, fill, extra=""):
        return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="16" stroke-linejoin="round"/>'
                f'<path d="{d}" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>'
                f'<path d="{d}" fill="{fill}"/>' + extra)
    star = die(_star(132, 132, 52, 23), "#f6d35b", '<path d="M118 118 l8 -12" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    heart = die(_heart(268, 136, 1.15), "#f48f9b", '<path d="M244 122 q4 -12 16 -14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    smile = die("M132 228 a50 50 0 1 0 0.1 0 Z", "#a9dcc8") + face(132, 268, 0.9, eye_gap=20)
    # peeling flower sticker, folded along x + y = 572
    cx, cy, r = 262, 268, 52
    keep = '<path d="M0 0 L400 0 L400 172 L172 400 L0 400 Z"/>'
    flower = "".join(f'<circle cx="{cx + 26 * math.cos(a):.1f}" cy="{cy + 26 * math.sin(a):.1f}" r="26" fill="#c9b2e8"/>'
                     for a in [i * 2 * math.pi / 5 - math.pi / 2 for i in range(5)])
    flower += f'<circle cx="{cx}" cy="{cy}" r="16" fill="#f6d35b"/>'
    disc = f'M{cx} {cy - r} a{r} {r} 0 1 0 0.1 0 Z'
    peel_body = _clip("keepclip", keep, f'<path d="{disc}" fill="#fff" stroke="{INK}" stroke-width="6"/>' + flower)
    fx, fy = cx + 42, cy + 42
    flap_d = f'M{fx} {fy - r} a{r} {r} 0 1 0 0.1 0 Z'
    flap = (f'<path d="M318 256 L252 322" stroke="#000" stroke-width="10" opacity=".08"/>'
            + _clip("flapclip", keep, f'<path d="{flap_d}" fill="#f3f0ec" stroke="{INK}" stroke-width="6"/>'
                    '<path d="M286 290 l18 -18" stroke="#ddd6cd" stroke-width="5" stroke-linecap="round"/>'))
    return shadow(200, 366, 130, 8) + sheet_ + star + heart + smile + peel_body + flap + sparkle(350, 60, 0.7)


def grandpa():
    """爺爺: a grandpa, bald on top with white hair at the sides, glasses and a moustache."""
    neck = f'<rect x="176" y="268" width="48" height="40" rx="12" fill="{SKIN}" {LINE}/>'
    shirt = (f'<path d="M84 378 C88 316 140 294 200 294 C260 294 312 316 316 378 Z" fill="#fff8ef" {LINE}/>'
             f'<path d="M84 378 C88 316 130 298 168 296 L186 378 Z" fill="#c98a54" {THIN}/>'
             f'<path d="M316 378 C312 316 270 298 232 296 L214 378 Z" fill="#c98a54" {THIN}/>'
             f'<path d="M168 296 L200 320 L232 296" fill="none" {THIN}/>'
             + "".join(f'<circle cx="200" cy="{y}" r="5" fill="#e2b07a" stroke="{INK}" stroke-width="2"/>' for y in (338, 362)))
    ears = (f'<ellipse cx="118" cy="204" rx="18" ry="26" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="282" cy="204" rx="18" ry="26" fill="{SKIN}" {LINE}/>')
    head = f'<ellipse cx="200" cy="190" rx="84" ry="94" fill="{SKIN}" {LINE}/>'
    shine = '<path d="M160 120 q20 -20 50 -20" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>'
    sides = (f'<path d="M118 196 C104 160 112 130 132 118 C130 140 136 166 146 182 C134 178 124 186 118 196 Z" fill="#f3f0ec" {LINE}/>'
             f'<path d="M282 196 C296 160 288 130 268 118 C270 140 264 166 254 182 C266 178 276 186 282 196 Z" fill="#f3f0ec" {LINE}/>')
    brows = ('<path d="M154 168 q18 -12 34 -2 M212 166 q16 -10 34 2" fill="none" stroke="#e6e1da" stroke-width="9" stroke-linecap="round"/>'
             f'<path d="M154 168 q18 -12 34 -2 M212 166 q16 -10 34 2" fill="none" stroke="{INK}" stroke-width="2" stroke-linecap="round" opacity=".5"/>')
    glasses = (f'<rect x="150" y="180" width="46" height="36" rx="14" fill="#fff" fill-opacity=".25" stroke="{INK}" stroke-width="4.5"/>'
               f'<rect x="204" y="180" width="46" height="36" rx="14" fill="#fff" fill-opacity=".25" stroke="{INK}" stroke-width="4.5"/>'
               f'<path d="M196 196 q4 -5 8 0 M150 194 L122 190 M250 194 L278 190" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
    nose = f'<path d="M200 214 q-10 12 0 18" fill="none" stroke="#d9a888" stroke-width="4" stroke-linecap="round"/>'
    stache = f'<path d="M200 234 C186 226 160 228 152 246 C170 254 190 250 200 242 C210 250 230 254 248 246 C240 228 214 226 200 234 Z" fill="#f3f0ec" {LINE}/>'
    mouth = f'<path d="M188 260 q12 8 24 0" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>'
    return (shadow(200, 380, 110, 7) + neck + shirt + ears + head + shine + sides
            + face(200, 198, 0.9, "none", eye_gap=27) + brows + glasses + nose + stache + mouth)


def hammer():
    """鐵鎚: a hammer with a wooden handle and a steel head with a claw."""
    handle = (f'<rect x="-16" y="-50" width="32" height="226" rx="14" fill="#e2b07a" {LINE}/>'
              '<path d="M-4 -30 v80" stroke="#c98a54" stroke-width="3.5" stroke-linecap="round"/>'
              f'<rect x="-19" y="96" width="38" height="84" rx="16" fill="#e8504a" {LINE}/>'
              '<path d="M-19 116 h38 M-19 136 h38 M-19 156 h38" stroke="#c23b36" stroke-width="3"/>')
    head = (f'<path d="M-34 -96 L34 -96 L34 -40 L-34 -40 Z" fill="#9aa2b2" {LINE}/>'
            f'<rect x="-108" y="-104" width="78" height="72" rx="12" fill="#b8bfcc" {LINE}/>'
            f'<rect x="-120" y="-108" width="22" height="80" rx="8" fill="#dfe6ee" {LINE}/>'
            f'<path d="M30 -96 C74 -98 112 -76 132 -34 L112 -28 C96 -56 70 -68 30 -66 Z" fill="#b8bfcc" {LINE}/>'
            f'<path d="M30 -70 C66 -66 90 -50 104 -26 L86 -22 C76 -40 56 -50 30 -46 Z" fill="#9aa2b2" {LINE}/>'
            '<path d="M-96 -92 h50" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>')
    g = handle + head
    return (shadow(200, 370, 110, 9) + f'<g transform="translate(206,222) rotate(28)">{g}</g>'
            + sparkle(80, 120, 0.9) + sparkle(330, 300, 0.6, "#8fc3ea"))


ART = {
    "corn": corn, "feather": feather, "raincoat": raincoat, "fish-tank": fish_tank, "mooncake": mooncake,
    "fork": fork, "teapot": teapot, "crayons": crayons, "ramen": ramen, "brush": brush,
    "scooter": scooter, "granny": granny, "top": spinning_top, "camel": camel, "spinach": spinach,
    "pigeon": pigeon, "tadpole": tadpole, "tongue": tongue, "cola": cola, "big-brother": big_brother,
    "stickers": stickers, "grandpa": grandpa, "hammer": hammer,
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
