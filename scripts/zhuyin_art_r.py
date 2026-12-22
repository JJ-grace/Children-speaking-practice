#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part r.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_r.py                  # every picture in this part
    python3 scripts/zhuyin_art_r.py claw             # one picture
    python3 scripts/zhuyin_art_r.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401
import random


def _star(cx, cy, r_out, r_in, n=5, rot=-90):
    pts = []
    for i in range(n * 2):
        r = r_out if i % 2 == 0 else r_in
        a = math.radians(rot + i * 180 / n)
        pts.append(f"{cx + r * math.cos(a):.1f},{cy + r * math.sin(a):.1f}")
    return "M" + " L".join(pts) + " Z"


def _limb(points, color, w=24):
    """A rounded limb with an outline, through the given points."""
    d = "M" + " L".join(f"{x} {y}" for x, y in points)
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 10}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


# ---------- ㄓ ----------

def claw():
    """爪子: a cat's paw held up with its sharp claws out, and scratch marks."""
    fur, dark, pad = "#f6b26b", "#d98a3f", "#f7a8b8"
    toes = [(132, 190, -28), (172, 158, -10), (228, 158, 10), (268, 190, 28)]
    claws = "".join(
        f'<g transform="translate({x},{y}) rotate({a})">'
        f'<path d="M-9 -4 C-10 -40 0 -62 14 -76 C8 -54 8 -30 9 -4 Z" fill="#fffdf8" {THIN}/></g>'
        for x, y, a in toes)
    arm = (f'<path d="M146 372 L152 250 L248 250 L254 372 Z" fill="{fur}" {LINE}/>'
           f'<path d="M154 300 q46 14 94 0 M152 336 q48 14 100 0" fill="none" stroke="{dark}" stroke-width="9" stroke-linecap="round"/>')
    paw = f'<ellipse cx="200" cy="222" rx="96" ry="82" fill="{fur}" {LINE}/>'
    beans = "".join(f'<ellipse cx="{x}" cy="{y + 12}" rx="17" ry="20" fill="{pad}" {THIN}/>' for x, y, a in toes)
    palm = f'<path d="M200 226 C232 222 252 252 244 272 C236 290 216 282 200 282 C184 282 164 290 156 272 C148 252 168 222 200 226 Z" fill="{pad}" {THIN}/>'
    shine = '<path d="M134 230 q0 -26 18 -40" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>'
    scratch = "".join(f'<path d="M{x} 56 L{x + 46} 150" stroke="#d9785f" stroke-width="7" stroke-linecap="round" opacity=".75"/>'
                      for x in (300, 320, 340))
    return (shadow(200, 372, 70, 8) + scratch + claws + arm + paw + beans + palm + shine
            + sparkle(66, 92, 0.8) + sparkle(352, 228, 0.6, "#f9b7c6"))


def bamboo_copter():
    """竹蜻蜓: a bamboo-copter toy spinning up into the air."""
    wood, wood2 = "#f2d08a", "#d9b06a"
    spin = ('<ellipse cx="200" cy="124" rx="178" ry="40" fill="none" stroke="#ffffff" stroke-width="6" stroke-dasharray="20 14" opacity=".9"/>'
            '<path d="M46 76 q-18 12 -22 30 M354 76 q18 12 22 30" fill="none" stroke="#9fd0ea" stroke-width="7" stroke-linecap="round"/>')
    stick = (f'<rect x="186" y="132" width="28" height="222" rx="12" fill="{wood}" {LINE}/>'
             f'<path d="M186 206 h28 M186 282 h28" {THIN}/>'
             '<path d="M195 154 v40 M195 220 v50 M195 294 v40" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
    left = f'<path d="M200 112 C150 84 80 84 30 102 C40 144 140 150 200 140 Z" fill="{wood}" {LINE}/>'
    right = f'<path d="M200 140 C250 154 320 156 370 136 C360 98 260 90 200 112 Z" fill="{wood2}" {LINE}/>'
    vein = (f'<path d="M54 114 q70 -12 136 8" fill="none" stroke="{INK}" stroke-width="3" opacity=".45"/>'
            f'<path d="M346 128 q-70 12 -136 -6" fill="none" stroke="{INK}" stroke-width="3" opacity=".45"/>'
            '<path d="M70 104 q50 -10 100 -2" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
    hub = f'<ellipse cx="200" cy="126" rx="22" ry="16" fill="{wood2}" {THIN}/>'
    return (shadow(200, 372, 56, 8) + spin + stick + left + right + vein + hub
            + sparkle(84, 220, 0.9) + sparkle(318, 240, 0.7, "#f9b7c6") + sparkle(300, 50, 0.5))


def steamer():
    """蒸籠: a stack of round bamboo steamers with a lid, steam puffing out."""
    c1, c2, band = "#efcf95", "#e2b877", "#c9995a"
    out = [shadow(200, 360, 150, 12)]
    for y0, h in [(262, 86), (180, 82)]:
        out.append(f'<rect x="58" y="{y0}" width="284" height="{h}" rx="14" fill="{c1}" {LINE}/>')
        out.append(f'<rect x="58" y="{y0}" width="284" height="16" rx="7" fill="{band}" {THIN}/>')
        out.append(f'<rect x="58" y="{y0 + h - 16}" width="284" height="16" rx="7" fill="{band}" {THIN}/>')
        for x in range(80, 330, 22):
            out.append(f'<path d="M{x} {y0 + 24} v{h - 48}" stroke="{c2}" stroke-width="7" stroke-linecap="round"/>')
        out.append(f'<path d="M74 {y0 + 30} v{h - 60}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>')
    lid = (f'<path d="M50 184 C66 112 334 112 350 184 Z" fill="{c1}" {LINE}/>'
           + "".join(f'<path d="M200 128 L{x} 182" stroke="{c2}" stroke-width="5" stroke-linecap="round"/>' for x in range(78, 330, 30))
           + f'<path d="M84 160 q116 -30 232 0" fill="none" stroke="{band}" stroke-width="6" stroke-linecap="round"/>'
           + f'<ellipse cx="200" cy="124" rx="24" ry="10" fill="{band}" {THIN}/>')
    steam = "".join(
        f'<path d="M{x} 104 q-18 -20 0 -40 q18 -20 0 -44" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round" opacity=".95"/>'
        for x in (138, 200, 262))
    return "".join(out) + lid + steam + sparkle(48, 70, 0.7) + sparkle(352, 76, 0.6, "#f9b7c6")


def helicopter():
    """直升機: a little yellow helicopter with a big rotor, flying."""
    body, dark = "#f6c453", "#e2a93a"
    tail = (f'<path d="M240 186 L346 160 L350 186 L250 230 Z" fill="{body}" {LINE}/>'
            f'<path d="M330 164 L340 112 L362 116 L356 180 Z" fill="{dark}" {LINE}/>'
            f'<circle cx="350" cy="156" r="22" fill="#ffffff" opacity=".5" stroke="{INK}" stroke-width="3" stroke-dasharray="6 6"/>'
            f'<circle cx="350" cy="156" r="5" fill="{INK}"/>')
    skids = (f'<path d="M120 266 L108 304 M220 266 L232 304" fill="none" {LINE}/>'
             f'<path d="M58 300 q4 8 18 8 H270" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
             f'<path d="M58 300 q4 8 18 8 H270" fill="none" stroke="#9aa3b5" stroke-width="5" stroke-linecap="round"/>')
    cabin = f'<ellipse cx="172" cy="210" rx="104" ry="72" fill="{body}" {LINE}/>'
    window = (f'<path d="M80 196 C84 160 116 140 160 140 L160 206 Z" fill="#bfe6f7" {THIN}/>'
              '<path d="M98 184 q6 -22 30 -32" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'
              f'<rect x="178" y="166" width="56" height="40" rx="12" fill="#bfe6f7" {THIN}/>')
    stripe = f'<path d="M72 236 q100 24 200 -4" fill="none" stroke="#e46b6b" stroke-width="10" stroke-linecap="round"/>'
    mast = f'<rect x="164" y="118" width="16" height="22" rx="4" fill="#9aa3b5" {THIN}/>'
    rotor = (f'<rect x="30" y="106" width="284" height="14" rx="7" fill="#7d8394" {THIN}/>'
             f'<ellipse cx="172" cy="113" rx="18" ry="10" fill="#e46b6b" {THIN}/>')
    whoosh = ('<path d="M40 86 q132 -30 264 0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-dasharray="16 14"/>')
    return (shadow(170, 360, 110, 9) + tail + skids + cabin + window + stripe + mast + rotor + whoosh
            + sparkle(330, 60, 0.7) + sparkle(56, 230, 0.6, "#9fd0ea"))


def compass():
    """指南針: a brass compass with a red needle pointing to N."""
    brass, brass2 = "#f0b35a", "#d99a3f"
    bail = (f'<circle cx="200" cy="66" r="18" fill="none" stroke="{INK}" stroke-width="15"/>'
            f'<circle cx="200" cy="66" r="18" fill="none" stroke="{brass}" stroke-width="8"/>'
            f'<rect x="186" y="78" width="28" height="22" rx="6" fill="{brass2}" {THIN}/>')
    ring = (f'<circle cx="200" cy="224" r="134" fill="{brass}" {LINE}/>'
            f'<circle cx="200" cy="224" r="110" fill="#fffaf0" {THIN}/>')
    ticks = []
    for i in range(16):
        a = math.radians(i * 22.5 - 90)
        r1 = 90 if i % 4 == 0 else 98
        ticks.append(f'<path d="M{200 + r1 * math.cos(a):.1f} {224 + r1 * math.sin(a):.1f} '
                     f'L{200 + 106 * math.cos(a):.1f} {224 + 106 * math.sin(a):.1f}" stroke="{INK}" '
                     f'stroke-width="{5 if i % 4 == 0 else 3}" stroke-linecap="round"/>')
    n = '<path d="M188 152 V126 L212 152 V126" fill="none" stroke="#e05a5a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
    needle = (f'<g transform="rotate(12 200 224)">'
              f'<path d="M200 140 L222 224 L178 224 Z" fill="#e85d5d" {THIN}/>'
              f'<path d="M200 308 L222 224 L178 224 Z" fill="#8fc3ea" {THIN}/></g>'
              f'<circle cx="200" cy="224" r="11" fill="{brass2}" {THIN}/>')
    glass = '<path d="M124 196 q14 -52 64 -70" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".8"/>'
    return (shadow(200, 368, 110, 9) + bail + ring + "".join(ticks) + n + needle + glass
            + sparkle(352, 100, 0.7) + sparkle(54, 330, 0.6, "#f9b7c6"))


def _seed(x, y, a, s=1.0, fill="#9a6a44"):
    return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})">'
            f'<path d="M0 -30 C18 -20 24 6 20 18 C14 32 -14 32 -20 18 C-24 6 -18 -20 0 -30 Z" fill="{fill}" {THIN}/>'
            '<path d="M-7 -14 q-4 14 -1 28" fill="none" stroke="#f3e2c8" stroke-width="3.5" stroke-linecap="round"/>'
            '<ellipse cx="7" cy="-2" rx="3" ry="7" fill="#ffffff" opacity=".45"/>'
            '</g>')


def seeds():
    """種子: big seeds lying on the soil, one of them cracking open with a sprout."""
    soil = (f'<path d="M30 356 C60 250 340 250 370 356 Z" fill="#a8774f" {LINE}/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="4" fill="#8a5d3b"/>' for x, y in
                      [(90, 340), (300, 340), (330, 334), (250, 290), (150, 290)]))
    sprout = (f'<path d="M200 236 C200 200 196 170 200 130" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
              '<path d="M200 236 C200 200 196 170 200 130" fill="none" stroke="#7cc36c" stroke-width="7" stroke-linecap="round"/>'
              f'<path d="M200 136 C170 140 126 120 118 84 C156 78 194 100 200 136 Z" fill="#8fd07d" {LINE}/>'
              f'<path d="M200 136 C232 136 274 112 280 76 C242 72 206 96 200 136 Z" fill="#7cc36c" {LINE}/>'
              '<path d="M196 130 q-30 -14 -60 -40 M204 130 q30 -14 58 -44" fill="none" stroke="#e3f6d2" stroke-width="3" stroke-linecap="round"/>')
    cracked = (f'<g transform="translate(200,258) scale(1.3)">'
               f'<path d="M-4 -20 L-10 -6 L0 2 L-4 14 C-14 30 -30 24 -32 12 C-36 -4 -26 -24 -4 -20 Z" fill="#9a6a44" {THIN}/>'
               f'<path d="M4 -20 L10 -6 L0 2 L4 14 C14 30 30 24 32 12 C36 -4 26 -24 4 -20 Z" fill="#9a6a44" {THIN}/>'
               '</g>')
    pile = "".join(_seed(x, y, a, s, f) for x, y, a, s, f in
                   [(92, 300, -28, 1.45, "#8a5d3b"), (300, 302, 26, 1.45, "#9a6a44"),
                    (146, 330, 12, 1.4, "#a8774f"), (254, 330, -14, 1.4, "#8a5d3b")])
    return (shadow(200, 360, 150, 8) + soil + sprout + cracked + pile
            + sparkle(70, 120, 0.8) + sparkle(336, 170, 0.6, "#f9b7c6"))


def pearl():
    """珍珠: an open oyster shell with a big shiny pearl inside."""
    defs = ('<defs><radialGradient id="r-pearl" cx=".38" cy=".34" r=".7">'
            '<stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f6eef6"/>'
            '<stop offset="1" stop-color="#d9cbe0"/></radialGradient></defs>')
    top = (f'<path d="M48 236 C40 120 120 62 200 62 C280 62 360 120 352 236 C300 214 100 214 48 236 Z" fill="#a99abf" {LINE}/>'
           f'<path d="M72 226 C70 140 130 88 200 88 C270 88 330 140 328 226 C280 210 120 210 72 226 Z" fill="#fde6ee"/>'
           + "".join(f'<path d="M200 220 Q{200 + dx * 0.6} 150 {200 + dx} 96" fill="none" stroke="#f3cadb" stroke-width="5" stroke-linecap="round"/>'
                     for dx in (-90, -45, 0, 45, 90)))
    inner = f'<ellipse cx="200" cy="252" rx="142" ry="36" fill="#fbd9e6" {THIN}/>'
    pearl_ = (f'<circle cx="200" cy="232" r="50" fill="url(#r-pearl)" {LINE}/>'
              '<ellipse cx="182" cy="212" rx="14" ry="9" fill="#fff" transform="rotate(-30 182 212)"/>')
    bottom = (f'<path d="M48 250 C60 340 340 340 352 250 C330 280 70 280 48 250 Z" fill="#a99abf" {LINE}/>'
              + "".join(f'<path d="M{x} 276 q6 22 {8 if x > 200 else -8} 40" fill="none" stroke="#8c7ca6" stroke-width="4" stroke-linecap="round"/>'
                        for x in (110, 160, 240, 290)))
    return (defs + shadow(200, 340, 150, 10) + top + inner + pearl_ + bottom
            + sparkle(268, 188, 0.9) + sparkle(130, 196, 0.5, "#ffffff") + sparkle(350, 60, 0.6))


def origami():
    """摺紙: a pink folded-paper crane, with a square of folding paper beside it."""
    lw = f'<path d="M168 236 L96 70 L214 228 Z" fill="#f48f9b" {LINE}/>'
    rw = f'<path d="M196 226 L306 60 L250 238 Z" fill="#f9b7c6" {LINE}/>'
    body = (f'<path d="M132 244 L204 222 L276 244 L204 302 Z" fill="#f7a3b0" {LINE}/>'
            f'<path d="M204 222 L204 302" {THIN}/>')
    neck = (f'<path d="M150 252 L66 140 L170 252 Z" fill="#f48f9b" {LINE}/>'
            f'<path d="M66 140 L48 170 L80 160 Z" fill="#f48f9b" {LINE}/>')
    tail = f'<path d="M244 252 L344 168 L262 256 Z" fill="#f9b7c6" {LINE}/>'
    fold = (f'<path d="M110 100 L196 220 M290 90 L232 230" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>')
    paper = (f'<g transform="translate(292,318) rotate(-14)">'
             f'<rect x="-44" y="-30" width="88" height="60" rx="3" fill="#8fc3ea" {THIN} transform="skewX(-14)"/>'
             '<path d="M-36 -26 L36 26 M30 -26 L-38 26" stroke="#ffffff" stroke-width="3" stroke-dasharray="6 6" transform="skewX(-14)"/>'
             '</g>')
    return (shadow(200, 330, 100, 9) + lw + neck + tail + body + rw + fold + paper
            + sparkle(70, 290, 0.7) + sparkle(340, 70, 0.6, "#9fd0ea"))


def woodpecker():
    """啄木鳥: a woodpecker with a red cap pecking at a tree trunk, chips flying."""
    trunk = (f'<path d="M262 20 C252 140 250 260 256 380 H372 C366 260 368 140 376 20 Z" fill="#b98a62" {LINE}/>'
             '<path d="M290 60 q-8 40 0 80 M330 120 q8 50 -2 100 M300 250 q-6 40 4 90 M350 280 q6 30 0 60" '
             'fill="none" stroke="#9a6d48" stroke-width="6" stroke-linecap="round"/>'
             f'<ellipse cx="300" cy="196" rx="16" ry="22" fill="#6b4a33" {THIN}/>')
    tail = f'<path d="M190 290 L232 356 L250 344 L222 282 Z" fill="#4a4047" {LINE}/>'
    body = f'<ellipse cx="200" cy="228" rx="50" ry="80" fill="#fff8ee" {LINE} transform="rotate(-14 200 228)"/>'
    wing = (f'<path d="M156 170 C120 210 128 290 186 316 C196 270 190 210 176 172 Z" fill="#4a4047" {LINE}/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="#ffffff"/>' for x, y in [(150, 220), (162, 250), (156, 280), (176, 290), (170, 230)]))
    feet = f'<path d="M238 262 l20 -6 M240 276 l20 2" fill="none" stroke="#7d8394" stroke-width="6" stroke-linecap="round"/>'
    head = (f'<circle cx="196" cy="128" r="42" fill="#fff8ee" {LINE}/>'
            f'<path d="M156 118 C156 84 200 74 226 96 C214 112 180 118 156 118 Z" fill="#4a4047" {THIN}/>'
            f'<path d="M168 96 C176 62 214 58 230 84 C214 90 190 92 168 96 Z" fill="#e85d5d" {LINE}/>'
            f'<path d="M160 146 q26 10 46 -2" fill="none" stroke="#4a4047" stroke-width="8" stroke-linecap="round"/>'
            f'<path d="M232 120 L268 130 L232 142 Z" fill="#7d8394" {THIN}/>'
            f'<ellipse cx="212" cy="122" rx="6" ry="7" fill="{EYE}"/><circle cx="214" cy="119" r="2.2" fill="#fff"/>')
    chips = "".join(f'<path d="M{x} {y} l12 -4 l-2 10 z" fill="#e2b877" {THIN}/>' for x, y in [(236, 96), (226, 70), (248, 158), (232, 176)])
    knock = '<path d="M244 104 q8 -14 6 -30 M256 112 q16 -10 22 -26" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>'
    return (shadow(200, 372, 60, 7) + trunk + tail + body + wing + feet + head + chips + knock
            + sparkle(70, 80, 0.8) + sparkle(80, 330, 0.6, "#f9b7c6"))


def bus_stop():
    """站牌: a bus-stop sign on a pole, with a bus picture and a timetable."""
    pole = (f'<rect x="191" y="150" width="18" height="210" rx="6" fill="#b8bfcc" {LINE}/>'
            f'<ellipse cx="200" cy="360" rx="46" ry="12" fill="#9aa3b5" {THIN}/>')
    sign = (f'<circle cx="200" cy="112" r="74" fill="#4f9fd9" {LINE}/>'
            f'<circle cx="200" cy="112" r="58" fill="#ffffff" {THIN}/>')
    bus = (f'<rect x="150" y="82" width="100" height="52" rx="12" fill="#4f9fd9" {THIN}/>'
           + "".join(f'<rect x="{x}" y="92" width="18" height="16" rx="3" fill="#ffffff"/>' for x in (160, 184, 208))
           + '<rect x="230" y="92" width="12" height="30" rx="3" fill="#ffffff"/>'
           + f'<circle cx="172" cy="136" r="9" fill="#5a4436"/><circle cx="228" cy="136" r="9" fill="#5a4436"/>')
    table = (f'<rect x="154" y="196" width="92" height="100" rx="8" fill="#fffaf0" {LINE}/>'
             f'<rect x="154" y="196" width="92" height="22" rx="8" fill="#f6c453" {THIN}/>'
             + "".join(f'<path d="M168 {y} h64" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>' for y in (236, 254, 272)))
    return (shadow(200, 366, 70, 8) + pole + sign + bus + table
            + sparkle(330, 60, 0.7) + sparkle(70, 250, 0.6, "#f9b7c6"))


# ---------- ㄔ ----------

def fried_rice():
    """炒飯: a plate of golden fried rice with peas, carrot and egg, and a spoon."""
    rnd = random.Random(7)
    plate = (f'<ellipse cx="200" cy="282" rx="176" ry="72" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="282" rx="146" ry="54" fill="none" stroke="#bcd7f5" stroke-width="6"/>')
    mound = f'<path d="M66 290 C70 170 150 132 200 132 C250 132 330 170 334 290 C260 316 140 316 66 290 Z" fill="#f6d27a" {LINE}/>'
    bits = []
    for _ in range(70):
        x = rnd.uniform(86, 314)
        top = 300 - 150 * (1 - ((x - 200) / 125) ** 2) + 12
        y = rnd.uniform(top, 292)
        bits.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="6" ry="3.5" fill="#fff6dc" transform="rotate({rnd.randint(-60, 60)} {x:.0f} {y:.0f})"/>')
    for i in range(30):
        x = rnd.uniform(92, 308)
        top = 300 - 150 * (1 - ((x - 200) / 125) ** 2) + 18
        y = rnd.uniform(top, 288)
        k = i % 3
        if k == 0:
            bits.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="7" fill="#7cc36c" stroke="{INK}" stroke-width="2"/>')
        elif k == 1:
            bits.append(f'<rect x="{x - 6:.0f}" y="{y - 6:.0f}" width="12" height="12" rx="2" fill="#f39a4a" stroke="{INK}" stroke-width="2"/>')
        else:
            bits.append(f'<path d="M{x - 9:.0f} {y:.0f} q4 -10 10 -6 q8 -4 8 6 q-8 8 -18 0 z" fill="#ffe36b" stroke="{INK}" stroke-width="2"/>')
    spoon = (f'<g transform="translate(300,190) rotate(38)">'
             f'<rect x="-8" y="-110" width="16" height="96" rx="8" fill="#d8dde6" {THIN}/>'
             f'<ellipse cx="0" cy="0" rx="26" ry="34" fill="#e6eaf0" {THIN}/></g>')
    steam = "".join(f'<path d="M{x} 112 q-14 -16 0 -32 q14 -16 0 -34" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".9"/>'
                    for x in (160, 220))
    return shadow(200, 352, 150, 8) + plate + mound + "".join(bits) + spoon + steam + sparkle(60, 90, 0.7)


def superhero():
    """超人: a kid superhero with a red cape, eye mask and a fist up in the air."""
    suit, cape, gold = "#5b9be0", "#e85d5d", "#f6c453"
    cape_ = f'<path d="M168 178 C120 216 86 286 60 350 q30 -16 52 2 q24 -18 48 0 q22 -14 44 2 L234 178 Z" fill="{cape}" {LINE}/>'
    legs = (f'<rect x="166" y="258" width="30" height="76" rx="12" fill="{suit}" {LINE}/>'
            f'<rect x="204" y="258" width="30" height="76" rx="12" fill="{suit}" {LINE}/>'
            f'<rect x="160" y="318" width="38" height="32" rx="12" fill="{cape}" {LINE}/>'
            f'<rect x="202" y="318" width="38" height="32" rx="12" fill="{cape}" {LINE}/>')
    arm_l = _limb([(168, 192), (130, 226), (160, 254)], suit) + f'<circle cx="160" cy="254" r="15" fill="{SKIN}" {THIN}/>'
    arm_r = _limb([(232, 192), (266, 150), (284, 92)], suit) + f'<circle cx="286" cy="84" r="19" fill="{SKIN}" {LINE}/>'
    torso = (f'<rect x="158" y="170" width="84" height="98" rx="26" fill="{suit}" {LINE}/>'
             f'<rect x="160" y="246" width="80" height="14" rx="5" fill="{gold}" {THIN}/>'
             f'<path d="{_star(200, 210, 24, 10)}" fill="{gold}" {THIN}/>')
    head = (f'<circle cx="200" cy="118" r="54" fill="{SKIN}" {LINE}/>'
            f'<path d="M146 112 C140 60 180 52 200 56 C230 50 262 66 254 112 C244 92 226 84 214 80 l-8 16 l-12 -18 C176 84 156 92 146 112 Z" fill="#7a5a44" {LINE}/>'
            f'<path d="M150 108 C170 96 230 96 250 108 L250 128 C230 120 170 120 150 128 Z" fill="{cape}" {THIN}/>'
            f'<ellipse cx="178" cy="116" rx="11" ry="9" fill="#fff"/><ellipse cx="222" cy="116" rx="11" ry="9" fill="#fff"/>'
            f'<circle cx="179" cy="117" r="5.5" fill="{EYE}"/><circle cx="223" cy="117" r="5.5" fill="{EYE}"/>'
            f'<ellipse cx="164" cy="142" rx="10" ry="6" fill="{BLUSH}" opacity=".75"/><ellipse cx="236" cy="142" rx="10" ry="6" fill="{BLUSH}" opacity=".75"/>'
            f'<path d="M186 146 q14 14 28 0" fill="none" stroke="{EYE}" stroke-width="4" stroke-linecap="round"/>')
    speed = '<path d="M318 70 l30 -10 M322 102 l34 0 M312 40 l24 -18" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>'
    return (shadow(200, 352, 60, 8) + cape_ + legs + torso + arm_l + arm_r + head + speed
            + sparkle(330, 210, 0.8) + sparkle(70, 90, 0.6, "#f9b7c6"))


def _pad(cx, cy, r, notch=0, fill="#7cc36c"):
    a1, a2 = math.radians(notch - 16), math.radians(notch + 16)
    ry = r * 0.5
    x1, y1 = cx + r * math.cos(a1), cy + ry * math.sin(a1)
    x2, y2 = cx + r * math.cos(a2), cy + ry * math.sin(a2)
    return (f'<path d="M{cx} {cy} L{x2:.1f} {y2:.1f} A{r} {ry} 0 1 1 {x1:.1f} {y1:.1f} Z" fill="{fill}" {THIN}/>'
            f'<path d="M{cx} {cy} l{-r * 0.6:.0f} {-ry * 0.3:.0f} M{cx} {cy} l{-r * 0.2:.0f} {ry * 0.6:.0f}" stroke="#5aa24f" stroke-width="3" stroke-linecap="round"/>')


def pond():
    """池塘: a little pond with lily pads, a pink lotus, ripples and cattails."""
    bank = f'<ellipse cx="200" cy="258" rx="186" ry="108" fill="#a7d88a" {LINE}/>'
    water = (f'<ellipse cx="200" cy="262" rx="162" ry="86" fill="#8fd0e8" {THIN}/>'
             '<path d="M70 250 q130 -50 260 0" fill="none" stroke="#bfe6f7" stroke-width="8" stroke-linecap="round"/>')
    cattails = ""
    for x, h, lean in [(62, 120, -8), (86, 150, 0), (108, 110, 8)]:
        top = 210 - h
        cattails += (f'<path d="M{x} 214 q{lean} -{h / 2} {lean} -{h}" fill="none" stroke="#6aa85a" stroke-width="6" stroke-linecap="round"/>'
                     f'<rect x="{x + lean - 9}" y="{top + 6}" width="18" height="44" rx="9" fill="#9a6a44" {THIN}/>')
    leaves = (f'<path d="M50 214 q-4 -60 20 -96 q-6 50 4 96 Z" fill="#7cc36c" {THIN}/>'
              f'<path d="M124 214 q10 -50 34 -70 q-14 40 -20 70 Z" fill="#8fd07d" {THIN}/>')
    pads = _pad(130, 290, 46, 300) + _pad(286, 240, 40, 200) + _pad(230, 318, 34, 340) + _pad(150, 226, 28, 30)
    lotus = (f'<g transform="translate(286,232)">'
             f'<path d="M0 0 C-26 -8 -40 -30 -34 -46 C-14 -40 -4 -24 0 0 Z" fill="#f9b7c6" {THIN}/>'
             f'<path d="M0 0 C26 -8 40 -30 34 -46 C14 -40 4 -24 0 0 Z" fill="#f9b7c6" {THIN}/>'
             f'<path d="M0 2 C-18 -14 -16 -50 0 -64 C16 -50 18 -14 0 2 Z" fill="#f48f9b" {THIN}/>'
             '</g>')
    ripples = ('<ellipse cx="216" cy="268" rx="34" ry="10" fill="none" stroke="#ffffff" stroke-width="4"/>'
               '<ellipse cx="216" cy="268" rx="18" ry="5" fill="none" stroke="#ffffff" stroke-width="4"/>')
    return (bank + water + ripples + pads + lotus + cattails + leaves
            + sparkle(330, 90, 0.8) + sparkle(190, 110, 0.6, "#f9b7c6"))


def spring_roll():
    """春捲: crispy golden spring rolls on a plate, one cut open, with dipping sauce."""
    rnd = random.Random(3)
    plate = f'<ellipse cx="200" cy="270" rx="178" ry="84" fill="#ffffff" {LINE}/>'
    leaf = f'<path d="M70 250 C90 200 170 190 220 210 C180 230 120 250 70 250 Z" fill="#a7d88a" {THIN}/>'

    def roll(x, y, a, length=230, cut=False):
        h = 60
        dots = "".join(f'<circle cx="{rnd.uniform(-length / 2 + 14, length / 2 - 14):.0f}" cy="{rnd.uniform(-h / 2 + 10, h / 2 - 10):.0f}" '
                       f'r="{rnd.uniform(2.5, 5):.1f}" fill="#d98a32" opacity=".8"/>' for _ in range(16))
        end = (f'<ellipse cx="{length / 2}" cy="0" rx="18" ry="{h / 2}" fill="#f5e6c8" {THIN}/>'
               f'<circle cx="{length / 2 - 4}" cy="-8" r="7" fill="#8fd07d"/><circle cx="{length / 2 + 4}" cy="6" r="6" fill="#f39a4a"/>'
               f'<circle cx="{length / 2 - 6}" cy="10" r="5" fill="#f9b7c6"/>') if cut else ""
        return (f'<g transform="translate({x},{y}) rotate({a})">'
                f'<rect x="{-length / 2}" y="{-h / 2}" width="{length}" height="{h}" rx="{h / 2}" fill="#eba84a" {LINE}/>'
                f'<path d="M{-length / 2 + 40} {-h / 2 + 6} v{h - 12} M{-length / 2 + 74} {-h / 2 + 4} q-8 {h / 2 - 4} 0 {h - 8}" '
                'fill="none" stroke="#d98a32" stroke-width="4" stroke-linecap="round"/>'
                + dots +
                f'<path d="M{-length / 2 + 20} {-h / 2 + 12} h{length - 60}" stroke="#ffd897" stroke-width="7" stroke-linecap="round"/>'
                + end + '</g>')
    sauce = (f'<ellipse cx="318" cy="300" rx="44" ry="20" fill="#ffffff" {THIN}/>'
             '<ellipse cx="318" cy="298" rx="32" ry="12" fill="#e46b6b"/>')
    return (shadow(200, 348, 150, 8) + plate + leaf + roll(186, 216, -12) + roll(196, 264, -12, cut=True)
            + roll(168, 306, -12, 200) + sauce + sparkle(320, 120, 0.7) + sparkle(60, 120, 0.6, "#f9b7c6"))


def hair_dryer():
    """吹風機: a pink hair dryer blowing warm air, with its cord."""
    pink, pink2 = "#f9b7c6", "#f48f9b"
    cord = f'<path d="M262 330 C270 370 330 360 330 330 C330 300 370 300 372 340" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
    handle = (f'<g transform="rotate(16 250 210)">'
              f'<rect x="222" y="190" width="56" height="140" rx="22" fill="{pink2}" {LINE}/>'
              f'<rect x="240" y="226" width="20" height="34" rx="8" fill="#ffffff" {THIN}/>'
              f'<rect x="244" y="230" width="12" height="14" rx="4" fill="#7cc36c"/></g>')
    barrel = (f'<rect x="96" y="114" width="200" height="96" rx="30" fill="{pink}" {LINE}/>'
              f'<circle cx="290" cy="162" r="72" fill="{pink}" {LINE}/>'
              f'<circle cx="290" cy="162" r="46" fill="#fde6ee" {THIN}/>'
              + "".join(f'<path d="M{290 - w} {162 + dy} h{2 * w}" stroke="{pink2}" stroke-width="5" stroke-linecap="round"/>'
                        for dy, w in [(-24, 26), (-8, 38), (8, 38), (24, 26)]))
    nozzle = f'<path d="M100 124 L56 132 L56 192 L100 200 Z" fill="{pink2}" {LINE}/>'
    shine = '<path d="M120 134 h110" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".8"/>'
    air = "".join(f'<path d="M44 {y} q-8 -8 -16 0 q-8 8 -16 0" fill="none" stroke="#9fd0ea" stroke-width="6" stroke-linecap="round"/>'
                  for y in (130, 162, 194))
    return (shadow(250, 360, 80, 8) + cord + handle + nozzle + barrel + shine + air
            + sparkle(180, 70, 0.7) + sparkle(110, 270, 0.6, "#9fd0ea"))


def curtains():
    """窗簾: two long patterned curtains hanging from a rod with rings, a sliver of light between."""
    light = '<path d="M188 72 L212 72 L240 352 L160 352 Z" fill="#fff4c2" opacity=".9"/>'
    rod = (f'<rect x="34" y="52" width="332" height="14" rx="7" fill="#b98a62" {LINE}/>'
           f'<circle cx="34" cy="59" r="14" fill="#d9a877" {LINE}/><circle cx="366" cy="59" r="14" fill="#d9a877" {LINE}/>')

    def panel(x0, x1, side):
        w = x1 - x0
        folds = 4
        hem = "".join(f' q{w / folds / 2:.1f} {14 if i % 2 == 0 else 4} {w / folds:.1f} 0' for i in range(folds))
        d = f'M{x0} 64 H{x1} V340' + "".join(f' q{-w / folds / 2:.1f} 12 {-w / folds:.1f} 0' for _ in range(folds)) + ' Z'
        lines = "".join(f'<path d="M{x0 + w * i / folds:.0f} 72 V334" stroke="#e7b84a" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
                        for i in range(1, folds))
        stars = "".join(f'<path d="{_star(x0 + w * (i + 0.5) / folds, y + (16 if i % 2 else 0), 11, 5)}" fill="#ffffff" opacity=".9"/>'
                        for i in range(folds) for y in (120, 200, 280))
        _ = hem
        return f'<path d="{d}" fill="#f6c453" {LINE}/>' + lines + stars
    rings = "".join(f'<circle cx="{x}" cy="62" r="8" fill="none" stroke="{INK}" stroke-width="4"/>' for x in range(56, 360, 34))
    tassel = (f'<path d="M348 66 V250" stroke="{INK}" stroke-width="3"/>'
              f'<path d="M340 250 h16 l6 30 h-28 Z" fill="#e85d5d" {THIN}/>')
    return (shadow(200, 362, 160, 7) + light + panel(52, 192, -1) + panel(208, 348, 1) + rod + rings + tassel
            + sparkle(200, 200, 0.7) + sparkle(200, 300, 0.5))


def cicada():
    """蟬: a cicada with big clear veined wings, singing on a tree trunk."""
    trunk = (f'<path d="M162 20 C156 120 156 260 162 380 H238 C244 260 244 120 238 20 Z" fill="#c49a70" {LINE}/>'
             '<path d="M178 40 q-6 30 2 60 M224 300 q6 30 0 60" fill="none" stroke="#a87e58" stroke-width="6" stroke-linecap="round"/>')
    legs = "".join(f'<path d="M{200 + s * 20} {y} l{s * 44} {dy} l{s * 6} {dy // 2 + 10}" fill="none" stroke="#4a3a28" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
                   for s in (-1, 1) for y, dy in [(146, -24), (166, 6), (184, 26)])
    abdomen = f'<ellipse cx="200" cy="240" rx="40" ry="80" fill="#5d4a35" {LINE}/>'
    wings = (f'<path d="M190 150 C130 180 118 300 150 352 C170 330 196 260 200 170 Z" fill="#e9f6fb" opacity=".8" {THIN}/>'
             f'<path d="M210 150 C270 180 282 300 250 352 C230 330 204 260 200 170 Z" fill="#e9f6fb" opacity=".8" {THIN}/>'
             '<path d="M186 180 q-30 60 -32 160 M178 220 q-16 30 -40 60 M214 180 q30 60 32 160 M222 220 q16 30 40 60" '
             'fill="none" stroke="#8fae6a" stroke-width="3" stroke-linecap="round"/>')
    thorax = (f'<ellipse cx="200" cy="146" rx="54" ry="34" fill="#7d6a45" {LINE}/>'
              '<path d="M180 136 q20 18 40 0" fill="none" stroke="#a7c97a" stroke-width="5" stroke-linecap="round"/>')
    head = (f'<ellipse cx="200" cy="106" rx="50" ry="24" fill="#6b5a3c" {LINE}/>'
            f'<circle cx="150" cy="102" r="16" fill="#8a4a3a" {THIN}/><circle cx="250" cy="102" r="16" fill="#8a4a3a" {THIN}/>'
            '<circle cx="146" cy="97" r="5" fill="#fff"/><circle cx="246" cy="97" r="5" fill="#fff"/>')
    song = "".join(f'<path d="M{200 + s * r} 70 q{s * 16} 24 0 48" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>'
                   for s in (-1, 1) for r in (96, 116))
    notes = (f'<path d="M64 168 v-30 l20 -6 v30" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
             f'<ellipse cx="58" cy="170" rx="8" ry="6" fill="{INK}"/><ellipse cx="78" cy="164" rx="8" ry="6" fill="{INK}"/>')
    return trunk + abdomen + legs + wings + thorax + head + song + notes + sparkle(340, 220, 0.7) + sparkle(60, 300, 0.6, "#f9b7c6")


def teacup():
    """茶杯: a tall porcelain teacup of green tea on a saucer, steaming, with a tea leaf."""
    saucer = (f'<ellipse cx="200" cy="322" rx="140" ry="36" fill="#ffffff" {LINE}/>'
              '<ellipse cx="200" cy="316" rx="80" ry="16" fill="#eef3fa"/>')
    cup = (f'<path d="M116 134 C114 230 150 304 200 308 C250 304 286 230 284 134 Z" fill="#ffffff" {LINE}/>'
           '<path d="M124 178 Q200 200 276 178" fill="none" stroke="#5b9be0" stroke-width="7"/>'
           '<path d="M150 276 Q200 292 250 276" fill="none" stroke="#5b9be0" stroke-width="5"/>'
           f'<path d="{_star(200, 230, 20, 9)}" fill="#8fc3ea"/>'
           '<circle cx="158" cy="226" r="8" fill="#8fc3ea"/><circle cx="242" cy="226" r="8" fill="#8fc3ea"/>'
           '<path d="M132 156 q2 60 24 110" fill="none" stroke="#e9f0f8" stroke-width="10" stroke-linecap="round"/>')
    rim = (f'<ellipse cx="200" cy="134" rx="84" ry="22" fill="#ffffff" {LINE}/>'
           '<ellipse cx="200" cy="138" rx="70" ry="15" fill="#a9c25a"/>'
           '<ellipse cx="184" cy="135" rx="28" ry="5" fill="#cfe08a"/>')
    leaf = f'<path d="M216 138 q18 -14 36 -4 q-16 12 -36 4 Z" fill="#5fa24f" {THIN}/>'
    steam = "".join(f'<path d="M{x} 104 q-14 -16 0 -32 q14 -16 0 -34" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity=".95"/>'
                    for x in (176, 226))
    return (shadow(200, 360, 130, 7) + saucer + cup + rim + leaf + steam
            + sparkle(70, 110, 0.7) + sparkle(336, 120, 0.6, "#9fd0ea"))


def _marble(cx, cy, rx, ry, seed):
    """An egg with a tea-egg crackle: a web of dark cracks on light brown."""
    rnd = random.Random(seed)
    cid = f"r-egg{seed}"
    out = [f'<defs><clipPath id="{cid}"><ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}"/></clipPath></defs>',
           f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#e0b47e"/>',
           f'<g clip-path="url(#{cid})" fill="none" stroke="#7a4e2e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity=".8">']
    rows = [cy - ry + i * (2 * ry / 6) for i in range(1, 6)]
    for y in rows:
        d = f"M{cx - rx - 5} {y:.0f}"
        x = cx - rx - 5
        while x < cx + rx + 5:
            x += rnd.uniform(14, 22)
            d += f" L{x:.0f} {y + rnd.uniform(-7, 7):.0f}"
        out.append(f'<path d="{d}"/>')
    for i in range(len(rows) - 1):
        for _ in range(4):
            x = cx + rnd.uniform(-rx * .9, rx * .9)
            out.append(f'<path d="M{x:.0f} {rows[i]:.0f} L{x + rnd.uniform(-10, 10):.0f} {rows[i + 1]:.0f}"/>')
    out.append('</g>')
    out.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="none" {LINE}/>')
    out.append(f'<ellipse cx="{cx - rx * .38}" cy="{cy - ry * .42}" rx="{rx * .16}" ry="{ry * .12}" fill="#fff" opacity=".7"/>')
    return "".join(out)


def tea_egg():
    """茶葉蛋: marbled tea eggs simmering in a pot of tea, and one peeled egg on a dish."""
    pot = (f'<path d="M40 130 L58 270 Q160 304 262 270 L280 130 Z" fill="#b5764a" {LINE}/>'
           f'<rect x="22" y="142" width="28" height="20" rx="9" fill="#9a6040" {THIN}/>'
           f'<rect x="270" y="142" width="28" height="20" rx="9" fill="#9a6040" {THIN}/>'
           '<path d="M64 186 q96 24 192 0" fill="none" stroke="#9a6040" stroke-width="6"/>')
    rim = (f'<ellipse cx="160" cy="130" rx="122" ry="32" fill="#9a6040" {LINE}/>'
           '<ellipse cx="160" cy="134" rx="106" ry="23" fill="#6b3f24"/>')
    eggs_in = "".join(f'<path d="M{x - 28} 142 C{x - 28} 100 {x + 28} 100 {x + 28} 142 Z" fill="#8a5a36" {THIN}/>'
                      f'<path d="M{x - 18} 126 l8 -6 l8 8 l8 -8 l8 6 M{x - 10} 112 l6 6 l8 -6" fill="none" stroke="#4a2c18" stroke-width="2.5"/>'
                      for x in (104, 166, 222))
    anise = (f'<g transform="translate(140,146) scale(.7)"><path d="{_star(0, 0, 26, 9, 8)}" fill="#9a4a2a" {THIN}/>'
             '<circle cx="0" cy="0" r="5" fill="#e0a060"/></g>')
    dish = f'<ellipse cx="278" cy="330" rx="96" ry="26" fill="#ffffff" {LINE}/>'
    egg = _marble(278, 262, 60, 76, 11)
    steam = "".join(f'<path d="M{x} 86 q-14 -16 0 -32 q14 -16 0 -34" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".9"/>'
                    for x in (110, 210))
    return (shadow(160, 300, 120, 8) + shadow(278, 352, 96, 8) + pot + rim + eggs_in + anise + dish + egg + steam
            + sparkle(352, 100, 0.7) + sparkle(60, 330, 0.6, "#f9b7c6"))


def socket():
    """插座: a wall socket plate with two outlets and a plug about to go in."""
    plate = (f'<rect x="92" y="54" width="180" height="292" rx="26" fill="#fffdf8" {LINE}/>'
             '<path d="M108 80 v160" stroke="#f0ebe3" stroke-width="8" stroke-linecap="round"/>')
    outs = ""
    for cy in (132, 268):
        outs += (f'<rect x="122" y="{cy - 52}" width="120" height="104" rx="22" fill="#eef0f4" {THIN}/>'
                 f'<rect x="150" y="{cy - 30}" width="12" height="36" rx="4" fill="#5a4436"/>'
                 f'<rect x="202" y="{cy - 30}" width="12" height="36" rx="4" fill="#5a4436"/>'
                 f'<path d="M170 {cy + 22} a12 12 0 0 1 24 0 v10 h-24 Z" fill="#5a4436"/>'
                 f'<circle cx="138" cy="{cy - 38}" r="3" fill="#c9b8a6"/>')
    plug = (f'<g transform="translate(326,268)">'
            f'<rect x="-26" y="-14" width="22" height="9" rx="3" fill="#d8dde6" {THIN}/>'
            f'<rect x="-26" y="10" width="22" height="9" rx="3" fill="#d8dde6" {THIN}/>'
            f'<rect x="-8" y="-40" width="56" height="84" rx="16" fill="#f6c453" {LINE}/>'
            f'<path d="M8 -24 v52 M22 -24 v52" stroke="#e2a93a" stroke-width="4" stroke-linecap="round"/></g>')
    cord = f'<path d="M370 280 C392 300 360 330 376 372" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
    move = '<path d="M296 214 l-12 -12 M310 208 l-4 -16" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>'
    return (plate + outs + cord + plug + move + sparkle(52, 110, 0.7) + sparkle(340, 120, 0.6, "#f9b7c6"))


# ---------- ㄕ ----------

def school_bag():
    """書包: a blue satchel school bag with a flap, buckles and a shoulder strap, books peeking out."""
    blue, blue2, gold = "#6fb7e0", "#4f9fd9", "#f6c453"
    strap = (f'<path d="M96 180 C96 40 304 40 304 180" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
             f'<path d="M96 180 C96 40 304 40 304 180" fill="none" stroke="{blue2}" stroke-width="16" stroke-linecap="round"/>')
    books = (f'<rect x="120" y="118" width="40" height="70" rx="4" fill="#e85d5d" {THIN} transform="rotate(-8 140 150)"/>'
             f'<rect x="166" y="108" width="40" height="80" rx="4" fill="#7cc36c" {THIN}/>'
             f'<rect x="212" y="122" width="36" height="66" rx="4" fill="#f6c453" {THIN} transform="rotate(6 230 150)"/>'
             f'<rect x="258" y="100" width="12" height="90" rx="3" fill="#f9b7c6" {THIN} transform="rotate(10 264 150)"/>')
    body = f'<rect x="72" y="160" width="256" height="190" rx="30" fill="{blue}" {LINE}/>'
    flap = (f'<path d="M72 196 C72 172 88 160 110 160 H290 C312 160 328 172 328 196 V262 C328 280 314 290 296 290 H104 C86 290 72 280 72 262 Z" fill="{blue2}" {LINE}/>'
            '<path d="M92 184 h60" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".7"/>')
    buckles = "".join(f'<rect x="{x - 12}" y="210" width="24" height="96" rx="6" fill="#5a8fc4" {THIN}/>'
                      f'<rect x="{x - 20}" y="282" width="40" height="30" rx="8" fill="{gold}" {LINE}/>'
                      f'<rect x="{x - 8}" y="291" width="16" height="12" rx="3" fill="{blue2}"/>' for x in (140, 260))
    tag = f'<rect x="174" y="318" width="52" height="24" rx="6" fill="#fffaf0" {THIN}/>'
    star = f'<path d="{_star(200, 232, 22, 9)}" fill="{gold}" {THIN}/>'
    return (shadow(200, 360, 140, 8) + strap + books + body + flap + buckles + tag + star
            + sparkle(56, 120, 0.7) + sparkle(350, 110, 0.6, "#f9b7c6"))


def phone():
    """手機: a smartphone with a screen full of colourful app icons, ringing."""
    cols = ["#e85d5d", "#f6c453", "#7cc36c", "#5b9be0", "#f9b7c6", "#a99abf", "#f39a4a", "#8fd0e8",
            "#7cc36c", "#e85d5d", "#5b9be0", "#f6c453"]
    icons = "".join(f'<rect x="{150 + (i % 3) * 36}" y="{112 + (i // 3) * 40}" width="26" height="26" rx="7" fill="{c}"/>'
                    for i, c in enumerate(cols))
    body = (f'<g transform="rotate(-8 200 210)">'
            f'<rect x="118" y="46" width="164" height="318" rx="32" fill="#4a4a5a" {LINE}/>'
            f'<rect x="132" y="72" width="136" height="266" rx="18" fill="#e9f6fb"/>'
            f'<rect x="180" y="78" width="40" height="10" rx="5" fill="#4a4a5a"/>'
            + icons +
            f'<rect x="146" y="290" width="108" height="34" rx="12" fill="#ffffff" opacity=".9"/>'
            + "".join(f'<rect x="{156 + i * 26}" y="296" width="20" height="22" rx="6" fill="{c}"/>'
                      for i, c in enumerate(["#7cc36c", "#5b9be0", "#e85d5d", "#f6c453"]))
            + '<path d="M140 120 l40 -40" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".6"/>'
            '</g>')
    ring = "".join(f'<path d="M{200 + s * r} 150 q{s * 18} 40 0 80" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>'
                   for s in (-1, 1) for r in (112, 136))
    return shadow(200, 370, 90, 8) + ring + body + sparkle(330, 70, 0.7) + sparkle(64, 300, 0.6, "#f9b7c6")


def hourglass():
    """沙漏: an hourglass with a wooden frame and sand trickling down."""
    wood, wood2 = "#d9a877", "#b98a62"
    glass = 'M140 78 C140 164 190 178 190 200 C190 222 140 236 140 322 H260 C260 236 210 222 210 200 C210 178 260 164 260 78 Z'
    sand_top = f'<path d="M152 132 C160 168 190 180 196 196 H204 C210 180 240 168 248 132 Q200 120 152 132 Z" fill="#f6c453"/>'
    stream = '<path d="M200 196 V300" stroke="#f6c453" stroke-width="5"/>'
    sand_bot = f'<path d="M142 320 C150 280 180 268 200 266 C220 268 250 280 258 320 Z" fill="#f6c453"/>'
    glass_ = (f'<path d="{glass}" fill="#e9f6fb" opacity=".9"/>' + sand_top + stream + sand_bot
              + f'<path d="{glass}" fill="none" {LINE}/>'
              '<path d="M154 96 q0 40 16 64 M154 300 q2 -30 14 -46" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>')
    posts = "".join(f'<rect x="{x}" y="70" width="18" height="260" rx="8" fill="{wood2}" {LINE}/>' for x in (98, 284))
    planks = (f'<rect x="80" y="44" width="240" height="34" rx="12" fill="{wood}" {LINE}/>'
              f'<rect x="80" y="322" width="240" height="34" rx="12" fill="{wood}" {LINE}/>')
    return shadow(200, 366, 120, 8) + posts + glass_ + planks + sparkle(350, 180, 0.7) + sparkle(50, 200, 0.6, "#f9b7c6")


def kettle():
    """水壺: a kid's water bottle with a flip-up straw lid and a carrying strap."""
    green, green2 = "#8fd0b8", "#5fb89a"
    strap = (f'<path d="M150 116 C60 120 50 30 150 34 C200 36 250 40 252 100" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
             f'<path d="M150 116 C60 120 50 30 150 34 C200 36 250 40 252 100" fill="none" stroke="#f48f9b" stroke-width="11" stroke-linecap="round"/>')
    body = (f'<rect x="124" y="122" width="152" height="234" rx="42" fill="#e9f6fb" {LINE}/>'
            f'<path d="M127 210 H273 V316 C273 338 256 353 234 353 H166 C144 353 127 338 127 316 Z" fill="#9fd6f0"/>'
            f'<rect x="124" y="122" width="152" height="234" rx="42" fill="none" {LINE}/>'
            '<path d="M150 150 v150" stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity=".8"/>'
            '<circle cx="230" cy="280" r="7" fill="#ffffff" opacity=".8"/><circle cx="246" cy="250" r="5" fill="#ffffff" opacity=".8"/>')
    cap = (f'<rect x="132" y="92" width="136" height="44" rx="16" fill="{green}" {LINE}/>'
           f'<path d="M236 96 L262 50 L280 58 L256 100 Z" fill="{green2}" {LINE}/>'
           f'<circle cx="150" cy="114" r="10" fill="#f48f9b" {THIN}/>')
    label = f'<rect x="150" y="226" width="100" height="56" rx="16" fill="#ffffff" {THIN}/>' + face(200, 248, 0.75)
    return shadow(200, 368, 90, 8) + strap + body + cap + label + sparkle(330, 120, 0.7) + sparkle(64, 260, 0.6, "#f9b7c6")


def water_gun():
    """水槍: a colourful toy water gun squirting a stream of water."""
    blue, orange = "#7cc7f0", "#f6a44a"
    spray = ('<path d="M296 178 C320 170 340 172 372 190" fill="none" stroke="#9fd6f0" stroke-width="14" stroke-linecap="round"/>'
             '<path d="M296 178 C320 170 340 172 372 190" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
             + "".join(f'<path d="M{x} {y} q6 10 0 16 q-6 -6 0 -16 Z" fill="#9fd6f0" {THIN}/>' for x, y in
                       [(330, 206), (356, 214), (346, 150), (370, 236), (316, 222)]))
    handle = (f'<path d="M84 200 L64 316 Q66 332 84 332 H118 Q134 332 134 316 L142 200 Z" fill="{orange}" {LINE}/>'
              f'<path d="M150 206 q-4 30 18 38" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
              f'<path d="M150 206 q-4 30 18 38" fill="none" stroke="#e85d5d" stroke-width="4" stroke-linecap="round"/>')
    pump = f'<rect x="184" y="202" width="90" height="34" rx="14" fill="{orange}" {LINE}/>' + "".join(
        f'<path d="M{x} 208 v22" stroke="#e08a30" stroke-width="4" stroke-linecap="round"/>' for x in (204, 224, 244))
    barrel = (f'<rect x="54" y="152" width="236" height="58" rx="26" fill="{blue}" {LINE}/>'
              f'<rect x="282" y="164" width="20" height="30" rx="6" fill="{orange}" {LINE}/>'
              '<path d="M76 166 h170" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity=".7"/>')
    tank = (f'<rect x="96" y="80" width="118" height="80" rx="30" fill="#e9f6fb" {LINE}/>'
            '<path d="M99 120 H211 V130 C211 146 198 157 182 157 H128 C112 157 99 146 99 130 Z" fill="#9fd6f0"/>'
            f'<rect x="96" y="80" width="118" height="80" rx="30" fill="none" {LINE}/>'
            f'<rect x="140" y="62" width="30" height="22" rx="6" fill="{orange}" {THIN}/>'
            '<path d="M116 100 v24" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>')
    return (shadow(170, 350, 110, 8) + handle + pump + barrel + tank + spray
            + sparkle(330, 80, 0.7) + sparkle(260, 300, 0.6, "#f9b7c6"))


def goat():
    """山羊: a goat with curved horns and a little pointy beard, standing sideways."""
    coat, patch, hoof = "#f7f1e6", "#d9b48a", "#7d6a5a"
    legs = "".join(f'<rect x="{x - 11}" y="236" width="22" height="{98}" rx="9" fill="{coat}" {LINE}/>'
                   f'<rect x="{x - 12}" y="318" width="24" height="20" rx="6" fill="{hoof}" {THIN}/>'
                   for x in (150, 182, 268, 298))
    tail = f'<path d="M318 192 q22 -26 14 -46 q-14 14 -22 34 Z" fill="{coat}" {THIN}/>'
    body = (f'<ellipse cx="228" cy="214" rx="100" ry="58" fill="{coat}" {LINE}/>'
            f'<path d="M244 168 C278 164 302 184 296 210 C276 222 250 210 244 168 Z" fill="{patch}"/>')
    neck = f'<path d="M110 150 L168 176 L178 232 L124 214 Z" fill="{coat}"/>'
    neckline = f'<path d="M124 214 C132 226 160 236 180 232" fill="none" {LINE}/><path d="M110 148 C130 150 150 164 168 176" fill="none" {LINE}/>'
    horns = (f'<path d="M110 96 C118 54 156 42 176 64 C166 62 148 66 132 102 Z" fill="#c9b8a6" {LINE}/>'
             f'<path d="M94 100 C96 62 126 48 142 62 C130 66 118 78 112 106 Z" fill="#b8a690" {LINE}/>')
    ear = f'<path d="M136 120 q34 -6 44 12 q-24 14 -44 4 Z" fill="{coat}" {LINE}/>'
    head = (f'<path d="M72 130 C70 98 110 86 132 106 C146 120 146 150 130 168 C118 184 86 186 74 172 C66 160 68 146 72 130 Z" fill="{coat}" {LINE}/>'
            f'<ellipse cx="84" cy="160" rx="6" ry="4" fill="{EYE}"/>'
            f'<ellipse cx="106" cy="128" rx="6.5" ry="7.5" fill="{EYE}"/><circle cx="108" cy="125" r="2.3" fill="#fff"/>'
            f'<ellipse cx="116" cy="150" rx="9" ry="6" fill="{BLUSH}" opacity=".75"/>'
            f'<path d="M80 174 q6 4 14 0" fill="none" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>')
    beard = f'<path d="M86 180 L96 232 L112 178 Z" fill="#e8dccb" {LINE}/>'
    return (shadow(220, 342, 120, 9) + tail + legs + body + neck + neckline + horns + ear + head + beard
            + sparkle(330, 90, 0.7) + sparkle(56, 290, 0.6, "#f9b7c6"))


def christmas_tree():
    """聖誕樹: a Christmas tree with a star on top, ornaments, garland and presents."""
    g1, g2 = "#5fb86a", "#7cc36c"
    trunk = f'<rect x="182" y="300" width="36" height="46" rx="6" fill="#9a6a44" {LINE}/>'
    tiers = ""
    for top, bot, half in [(186, 312, 134), (118, 234, 106), (64, 162, 76)]:
        n = 5
        w = 2 * half / n
        scallop = "".join(f" q{-w / 2:.1f} 14 {-w:.1f} 0" for _ in range(n))
        tiers += f'<path d="M200 {top} L{200 + half} {bot}{scallop} Z" fill="{g2 if top == 64 else g1}" {LINE}/>'
    garland = ('<path d="M120 268 Q200 296 286 260" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 12"/>'
               '<path d="M136 194 Q200 216 262 188" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 12"/>')
    balls = "".join(f'<circle cx="{x}" cy="{y}" r="11" fill="{c}" {THIN}/><circle cx="{x - 3}" cy="{y - 4}" r="3" fill="#fff"/>'
                    for x, y, c in [(160, 150, "#e85d5d"), (236, 134, "#f6c453"), (140, 230, "#5b9be0"),
                                    (254, 214, "#e85d5d"), (196, 176, "#f9b7c6"), (110, 296, "#f6c453"),
                                    (210, 284, "#5b9be0"), (290, 296, "#f9b7c6")])
    star = f'<path d="{_star(200, 58, 30, 13)}" fill="#f6c453" {LINE}/>'
    gifts = (f'<rect x="58" y="300" width="64" height="52" rx="6" fill="#e85d5d" {LINE}/>'
             '<path d="M90 300 v52 M58 324 h64" stroke="#f6c453" stroke-width="8"/>'
             f'<rect x="280" y="310" width="58" height="42" rx="6" fill="#8fc3ea" {LINE}/>'
             '<path d="M309 310 v42 M280 330 h58" stroke="#ffffff" stroke-width="8"/>')
    return (shadow(200, 352, 160, 9) + trunk + tiers + garland + balls + star + gifts
            + sparkle(330, 80, 0.7, "#ffffff") + sparkle(70, 120, 0.6))


def comb():
    """梳子: a pink comb with a heart, and a curl of hair caught in its teeth."""
    teeth = "".join(f'<rect x="{x}" y="196" width="11" height="{100 if (x - 74) % 2 == 0 else 100}" rx="5" fill="#f9b7c6" {THIN}/>'
                    for x in range(78, 316, 19))
    spine = (f'<path d="M60 206 C60 140 120 120 200 120 C280 120 340 140 340 206 Z" fill="#f48f9b" {LINE}/>'
             '<path d="M96 160 q60 -26 140 -22" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity=".7"/>'
             '<path d="M200 186 C186 172 170 182 178 196 L200 214 L222 196 C230 182 214 172 200 186 Z" transform="translate(0,-28)" fill="#ffffff"/>')
    hair = '<path d="M120 300 C150 330 200 300 230 330 C250 350 280 340 300 320" fill="none" stroke="#a5764f" stroke-width="5" stroke-linecap="round"/>'
    g = f'<g transform="rotate(-14 200 220)">{teeth}{spine}</g>'
    return shadow(200, 352, 130, 8) + g + hair + sparkle(330, 90, 0.8) + sparkle(70, 320, 0.6, "#f9b7c6")


def flashlight():
    """手電筒: a yellow flashlight shining a bright beam."""
    beam = ('<path d="M232 178 L380 40 L380 330 L250 230 Z" fill="#fff4b0" opacity=".85"/>'
            '<path d="M240 190 L380 120 M246 214 L380 240" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".7"/>')
    torch = (f'<g transform="translate(150,236) rotate(-22)">'
             f'<rect x="-120" y="-30" width="170" height="60" rx="18" fill="#f6c453" {LINE}/>'
             + "".join(f'<path d="M{x} -26 v52" stroke="#e2a93a" stroke-width="5" stroke-linecap="round"/>' for x in (-100, -86, -72))
             + f'<rect x="-10" y="-42" width="30" height="16" rx="6" fill="#e85d5d" {THIN}/>'
             f'<path d="M48 -30 L100 -54 L100 54 L48 30 Z" fill="#5b9be0" {LINE}/>'
             f'<ellipse cx="100" cy="0" rx="16" ry="54" fill="#fff9d0" {LINE}/>'
             '<path d="M-100 -16 h120" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".7"/>'
             '</g>')
    return beam + shadow(150, 340, 110, 9) + torch + sparkle(310, 170, 1.0) + sparkle(60, 120, 0.6, "#f9b7c6")


ART = {
    "claw": claw,
    "bamboo-copter": bamboo_copter,
    "steamer": steamer,
    "helicopter": helicopter,
    "compass": compass,
    "seeds": seeds,
    "pearl": pearl,
    "origami": origami,
    "woodpecker": woodpecker,
    "bus-stop": bus_stop,
    "fried-rice": fried_rice,
    "superhero": superhero,
    "pond": pond,
    "spring-roll": spring_roll,
    "hair-dryer": hair_dryer,
    "curtains": curtains,
    "cicada": cicada,
    "teacup": teacup,
    "tea-egg": tea_egg,
    "socket": socket,
    "school-bag": school_bag,
    "phone": phone,
    "hourglass": hourglass,
    "kettle": kettle,
    "water-gun": water_gun,
    "goat": goat,
    "christmas-tree": christmas_tree,
    "comb": comb,
    "flashlight": flashlight,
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
