#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part ae.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_ae.py                  # every picture in this part
    python3 scripts/zhuyin_art_ae.py factory          # one picture
    python3 scripts/zhuyin_art_ae.py --sheet out.png  # also a contact sheet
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


def _cloud(cx, cy, s=1.0, fill="#e6e8ee"):
    return (f'<g transform="translate({cx},{cy}) scale({s})"><path d="M-40 14 q-16 -2 -12 -20 q4 -16 22 -12 q6 -22 30 -18 '
            f'q20 -14 34 6 q22 -2 20 20 q14 10 2 24 Z" fill="{fill}" {THIN}/></g>')


# ---------- ㄍ ----------

def factory():
    """工廠: a factory with a sawtooth roof of skylights, a roll-up door and two striped chimneys puffing smoke."""
    out = [shadow(200, 352, 175, 10)]
    # chimneys (behind)
    for x, top, w in [(296, 86, 34), (338, 126, 28)]:
        out.append(f'<rect x="{x}" y="{top}" width="{w}" height="{348 - top}" rx="4" fill="#e9eef4" {LINE}/>')
        for y in range(top + 18, 300, 44):
            out.append(f'<rect x="{x}" y="{y}" width="{w}" height="18" fill="#ec6b5e" {THIN}/>')
        out.append(f'<rect x="{x - 5}" y="{top - 8}" width="{w + 10}" height="14" rx="4" fill="#9aa3b2" {THIN}/>')
    out.append(_cloud(318, 50, 0.9) + _cloud(352, 96, 0.65, "#f1f2f6") + _cloud(270, 30, 0.55, "#f1f2f6"))
    # sawtooth roof
    for i in range(3):
        x0 = 40 + 84 * i
        out.append(f'<path d="M{x0} 186 L{x0} 116 L{x0 + 84} 186 Z" fill="#f2b07a" {LINE}/>'
                   f'<path d="M{x0 + 6} 180 L{x0 + 6} 132 L{x0 + 22} 146 L{x0 + 22} 180 Z" fill="#a9d6f2"/>')
    # wall
    out.append(f'<rect x="36" y="184" width="262" height="164" rx="6" fill="#f7dcc0" {LINE}/>')
    for x in (56, 110):
        out.append(f'<rect x="{x}" y="206" width="40" height="44" rx="5" fill="#a9d6f2" {THIN}/>'
                   f'<path d="M{x + 20} 206 V250 M{x} 228 H{x + 40}" stroke="{INK}" stroke-width="3"/>')
    out.append(f'<rect x="164" y="206" width="110" height="18" rx="4" fill="#ec6b5e" {THIN}/>')
    # roll-up door
    out.append(f'<rect x="168" y="244" width="104" height="104" rx="4" fill="#f6d36b" {LINE}/>'
               + "".join(f'<path d="M172 {y} H268" stroke="#d9ad3c" stroke-width="4"/>' for y in range(262, 346, 16)))
    # gear sign
    out.append(f'<circle cx="94" cy="298" r="26" fill="#9aa3b2" {THIN}/>'
               + "".join(f'<rect x="88" y="264" width="12" height="14" rx="3" fill="#9aa3b2" {THIN} transform="rotate({a} 94 298)"/>' for a in range(0, 360, 60))
               + f'<circle cx="94" cy="298" r="20" fill="#9aa3b2"/><circle cx="94" cy="298" r="9" fill="#f7dcc0" {THIN}/>')
    return "".join(out)


def blender():
    """果汁機: a blender jug full of fruit chunks on its motor base with buttons."""
    out = [shadow(200, 362, 110, 10)]
    # handle
    out.append(f'<path d="M262 120 Q326 120 322 180 Q318 240 258 242" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
               '<path d="M262 120 Q326 120 322 180 Q318 240 258 242" fill="none" stroke="#cfe6f6" stroke-width="20" stroke-linecap="round"/>')
    # jar
    jar = "M128 92 L150 278 H250 L272 92 Z"
    out.append(f'<path d="{jar}" fill="#eaf6fd" {LINE}/>')
    pieces = [
        ("s", 174, 250, 20), ("b", 222, 252, 0), ("k", 196, 220, 0), ("s", 236, 214, -30), ("b", 166, 206, 0),
        ("k", 236, 172, 0), ("s", 170, 164, 40), ("b", 206, 176, 0), ("s", 206, 134, -10), ("k", 158, 128, 0),
        ("b", 246, 132, 0),
    ]
    for kind, x, y, r in pieces:
        if kind == "s":
            out.append(f'<path transform="translate({x},{y}) rotate({r})" d="M0 -20 C18 -20 22 0 0 20 C-22 0 -18 -20 0 -20 Z" fill="#ef6a6a" {THIN}/>'
                       f'<g transform="translate({x},{y}) rotate({r})" fill="#fff6c8"><circle cx="-6" cy="-6" r="2"/><circle cx="6" cy="-4" r="2"/><circle cx="0" cy="6" r="2"/></g>')
        elif kind == "b":
            out.append(f'<circle cx="{x}" cy="{y}" r="17" fill="#fbe99a" {THIN}/>'
                       f'<g fill="#c9a24a"><circle cx="{x - 4}" cy="{y - 3}" r="2"/><circle cx="{x + 4}" cy="{y - 3}" r="2"/><circle cx="{x}" cy="{y + 4}" r="2"/></g>')
        else:
            out.append(f'<circle cx="{x}" cy="{y}" r="18" fill="#93cf6e" {THIN}/><circle cx="{x}" cy="{y}" r="7" fill="#e9f7d6"/>'
                       + "".join(f'<circle cx="{x + 11 * math.cos(math.radians(a)):.1f}" cy="{y + 11 * math.sin(math.radians(a)):.1f}" r="1.8" fill="#3d3a2a"/>' for a in range(0, 360, 45)))
    out.append(f'<path d="M176 270 L224 262 M184 258 L216 274" stroke="#9aa3b2" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<path d="{jar}" fill="none" {LINE}/>'
               '<path d="M144 110 L160 250" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>')
    # lid
    out.append(f'<rect x="118" y="70" width="164" height="28" rx="10" fill="#8fc3ea" {LINE}/>'
               f'<rect x="184" y="48" width="32" height="26" rx="8" fill="#6fa9d8" {THIN}/>')
    # base
    out.append(f'<path d="M136 276 H264 L290 360 H110 Z" fill="#f48f9b" {LINE}/>'
               f'<rect x="132" y="272" width="136" height="16" rx="5" fill="#e46f7f" {THIN}/>'
               f'<circle cx="200" cy="324" r="18" fill="#fff" {THIN}/><path d="M200 324 L200 310" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
               f'<circle cx="152" cy="328" r="8" fill="#ffd36b" {THIN}/><circle cx="248" cy="328" r="8" fill="#a9dcc8" {THIN}/>')
    return "".join(out) + sparkle(84, 120, 0.9) + sparkle(340, 300, 0.7, "#f48f9b")


def pot_lid():
    """鍋蓋: a glass pot lid with a steel rim and black knob, lifted up with steam and drips underneath."""
    g = ('<g transform="translate(200,196) rotate(-10)">'
         f'<path d="M-150 40 Q-138 -66 0 -72 Q138 -66 150 40 Z" fill="#e3f2fb" {LINE}/>'
         '<path d="M-110 6 Q-96 -42 -40 -54" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".9"/>'
         '<path d="M60 -48 Q100 -36 112 -6" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>'
         f'<circle cx="80" cy="-24" r="6" fill="#9aa3b2" {THIN}/>'
         f'<ellipse cx="0" cy="40" rx="158" ry="18" fill="#cfd4dd" {LINE}/>'
         f'<path d="M-18 -72 V-90 H18 V-72 Z" fill="#9aa3b2" {THIN}/>'
         f'<rect x="-48" y="-112" width="96" height="28" rx="14" fill="#4a4f5e" {LINE}/>'
         '<path d="M-30 -104 h40" stroke="#7c8293" stroke-width="5" stroke-linecap="round"/>'
         '</g>')
    steam = ('<path d="M140 330 q-14 -20 0 -40 q14 -20 0 -40 M200 340 q-14 -20 0 -40 q14 -20 0 -40 M260 326 q-14 -20 0 -40 q14 -20 0 -40" '
             'fill="none" stroke="#d6dbe3" stroke-width="8" stroke-linecap="round"/>')
    drops = "".join(f'<path d="M{x} {y} q-7 12 0 16 q7 -4 0 -16 Z" fill="#a9d6f2" {THIN}/>' for x, y in [(70, 262), (330, 222), (110, 290)])
    return shadow(200, 362, 120, 9) + steam + g + drops + sparkle(340, 90, 0.8)


def _seed(x, y, a, s=1.0):
    return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})">'
            f'<path d="M0 -24 C14 -20 16 10 3 22 Q0 25 -3 22 C-16 10 -14 -20 0 -24 Z" fill="#3b3236" {THIN}/>'
            '<path d="M-3 -14 C-8 -4 -7 8 -2 14" fill="none" stroke="#6f6468" stroke-width="3" stroke-linecap="round"/></g>')


def melon_seeds():
    """瓜子: a dish heaped with black melon seeds, two cracked open with their white kernels."""
    out = [shadow(200, 340, 170, 10),
           f'<ellipse cx="200" cy="300" rx="170" ry="50" fill="#ffffff" {LINE}/>',
           '<ellipse cx="200" cy="296" rx="134" ry="34" fill="none" stroke="#f4c6cf" stroke-width="6"/>']
    pile = [(120, 286, 70), (150, 296, -20), (186, 300, 80), (222, 298, 10), (258, 292, -60), (284, 282, 30),
            (136, 260, 20), (168, 268, -70), (204, 270, 40), (240, 266, -10), (270, 258, 70),
            (150, 236, -40), (184, 240, 10), (220, 238, 80), (252, 232, -30),
            (170, 210, 60), (204, 208, -20), (236, 206, 30), (190, 182, -60), (222, 180, 20), (206, 158, 0)]
    for x, y, a in pile:
        out.append(_seed(x, y, a))
    # two cracked seeds in front
    for x, y, a in [(96, 346, -20), (300, 348, 16)]:
        out.append(f'<g transform="translate({x},{y}) rotate({a})">'
                   f'<path d="M-6 0 C-24 -6 -40 -2 -46 8 C-36 14 -20 12 -6 0 Z" fill="#3b3236" {THIN}/>'
                   f'<path d="M6 0 C24 -6 40 -2 46 8 C36 14 20 12 6 0 Z" fill="#3b3236" {THIN}/>'
                   f'<path d="M0 -26 C10 -22 12 0 0 8 C-12 0 -10 -22 0 -26 Z" fill="#fff3d6" {THIN}/></g>')
    return "".join(out) + sparkle(76, 140, 0.9) + sparkle(332, 170, 0.7, "#f48f9b")


def stick():
    """棍子: one plain wooden stick with a knot and a cut end."""
    d = "M86 330 L316 84"
    out = [shadow(200, 356, 140, 9), _outlined(d, "#c99266", 30)]
    out.append('<path d="M120 300 L150 268 M176 248 L214 208 M240 180 L262 156" stroke="#a8724b" stroke-width="4" stroke-linecap="round"/>'
               '<path d="M110 302 L290 112" stroke="#e2b48c" stroke-width="6" stroke-linecap="round" opacity=".8"/>')
    out.append(f'<ellipse cx="204" cy="222" rx="10" ry="7" fill="#a8724b" {THIN} transform="rotate(-47 204 222)"/>')
    out.append(f'<ellipse cx="316" cy="84" rx="17" ry="13" fill="#f2d3a8" {LINE} transform="rotate(-47 316 84)"/>'
               '<ellipse cx="316" cy="84" rx="8" ry="6" fill="none" stroke="#c99266" stroke-width="3" transform="rotate(-47 316 84)"/>')
    return "".join(out) + sparkle(110, 110, 1.0) + sparkle(320, 300, 0.8, "#f48f9b")


def paint_roller():
    """滾筒: a paint roller rolling a wide wet blue stripe of paint onto a pale wall."""
    out = [f'<rect x="30" y="34" width="340" height="300" rx="18" fill="#fbf1e2" {THIN}/>']
    out.append('<path d="M138 34 H262 V196 H138 Z" fill="#8fc3ea"/>'
               '<path d="M150 196 q0 22 8 22 q8 0 8 -22 M226 196 q0 34 8 34 q8 0 8 -34" fill="#8fc3ea"/>'
               '<path d="M160 50 V170" stroke="#bfe0f6" stroke-width="10" stroke-linecap="round"/>')
    out.append(f'<path d="M216 236 H310 V278 L250 316" fill="none" stroke="{INK}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>'
               '<path d="M216 236 H310 V278 L250 316" fill="none" stroke="#c7ccd6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(f'<path d="M262 300 L214 372" stroke="{INK}" stroke-width="36" stroke-linecap="round"/>'
               '<path d="M262 300 L214 372" stroke="#f6c453" stroke-width="26" stroke-linecap="round"/>')
    out.append(f'<rect x="126" y="188" width="150" height="56" rx="24" fill="#6fa9d8" {LINE}/>'
               + "".join(f'<path d="M{x} 196 v40" stroke="#5a8fc0" stroke-width="3" stroke-linecap="round"/>' for x in range(150, 262, 16))
               + '<path d="M144 202 H250" stroke="#bfe0f6" stroke-width="6" stroke-linecap="round"/>')
    return out[0] + shadow(200, 362, 120, 8) + "".join(out[1:]) + sparkle(76, 90, 0.9, "#8fc3ea") + sparkle(330, 110, 0.7)


def _tree(x, y, s=1.0, col="#8fd07d"):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="-10" y="-20" width="20" height="60" rx="5" fill="#c99a72" {THIN}/>'
            f'<circle cx="0" cy="-60" r="50" fill="{col}" {THIN}/>'
            '<circle cx="-18" cy="-76" r="12" fill="#c3e6b4"/><circle cx="16" cy="-52" r="8" fill="#c3e6b4"/></g>')


def park():
    """公園: a green park with a winding path, a pond with a duck, a bench, trees and a lamp post."""
    out = [f'<rect x="20" y="130" width="360" height="236" rx="40" fill="#c8e8b2" {THIN}/>']
    out.append(_tree(70, 160, 0.9) + _tree(330, 150, 1.0, "#a7d69a") + _tree(200, 128, 0.8, "#9fd48e"))
    out.append(f'<path d="M150 366 Q170 300 220 260 Q262 226 240 170 L262 170 Q290 232 246 276 Q206 312 214 366 Z" fill="#f4dfb6" {THIN}/>')
    out.append(f'<ellipse cx="104" cy="290" rx="84" ry="40" fill="#a9d6f2" {THIN}/>'
               '<path d="M66 286 q14 -8 28 0 M110 304 q14 -8 28 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>'
               f'<path d="M92 280 q-2 -18 14 -20 q14 0 12 14 h14 q-2 18 -24 18 q-16 0 -16 -12 Z" fill="#ffe27a" {THIN}/>'
               '<path d="M128 272 l10 2 l-10 4 Z" fill="#f59b4a"/><circle cx="112" cy="266" r="2.5" fill="#5a4436"/>')
    # bench
    out.append(f'<rect x="276" y="250" width="92" height="12" rx="4" fill="#c48a5a" {THIN}/>'
               f'<rect x="276" y="266" width="92" height="12" rx="4" fill="#c48a5a" {THIN}/>'
               f'<rect x="270" y="288" width="104" height="14" rx="4" fill="#d9a877" {THIN}/>'
               f'<path d="M282 300 v30 M362 300 v30 M284 262 v30 M360 262 v30" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    # lamp
    out.append(f'<rect x="246" y="180" width="8" height="86" fill="#5f6475"/>'
               f'<path d="M236 182 h28 l-4 -22 h-20 Z" fill="#ffe27a" {THIN}/>')
    for x, y, c in [(40, 340, "#f48f9b"), (60, 352, "#ffd36b"), (186, 336, "#f9b7c6"), (300, 348, "#ffd36b"), (340, 340, "#f48f9b")]:
        out.append(f'<circle cx="{x}" cy="{y}" r="6" fill="{c}"/>')
    return shadow(200, 370, 170, 8) + "".join(out) + sparkle(130, 60, 0.8, "#ffd36b")


def barn():
    """穀倉: a red barn with a gambrel roof, white trim, X-braced doors and hay in the loft."""
    out = [shadow(200, 356, 170, 10)]
    out.append(f'<rect x="78" y="164" width="244" height="188" fill="#e3604f" {LINE}/>'
               + "".join(f'<path d="M{x} 176 V348" stroke="#c94e40" stroke-width="3"/>' for x in range(100, 320, 22)))
    out.append(f'<path d="M54 186 L96 104 L200 56 L304 104 L346 186 L318 186 L284 116 L200 80 L116 116 L82 186 Z" fill="#ffffff" {LINE}/>'
               f'<path d="M116 116 L200 80 L284 116 L318 186 H82 Z" fill="#c9473c" {THIN}/>')
    out.append(f'<rect x="170" y="128" width="60" height="50" rx="4" fill="#7a4a35" {LINE}/>'
               '<path d="M174 176 l6 -26 l6 26 l8 -30 l6 30 l8 -26 l6 26 l8 -30 l6 30" fill="#f6d36b" stroke="#d9ad3c" stroke-width="3"/>')
    out.append(f'<rect x="136" y="232" width="128" height="120" fill="#ffffff" {LINE}/>'
               f'<rect x="146" y="242" width="50" height="104" fill="#e3604f" {THIN}/><rect x="204" y="242" width="50" height="104" fill="#e3604f" {THIN}/>'
               '<path d="M146 242 L196 346 M196 242 L146 346 M204 242 L254 346 M254 242 L204 346" stroke="#fff" stroke-width="7"/>')
    out.append(f'<rect x="92" y="196" width="30" height="30" fill="#ffffff" {THIN}/><rect x="278" y="196" width="30" height="30" fill="#ffffff" {THIN}/>')
    out.append(f'<rect x="300" y="300" width="80" height="52" rx="8" fill="#f6d36b" {LINE}/>'
               '<path d="M310 316 h60 M310 332 h60" stroke="#d9ad3c" stroke-width="4" stroke-linecap="round"/>'
               '<path d="M318 300 v52 M362 300 v52" stroke="#c48a5a" stroke-width="4"/>')
    return "".join(out) + sparkle(56, 80, 0.8) + sparkle(352, 70, 0.7, "#f48f9b")


def _goji(x, y, a, s=1.0):
    return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})">'
            f'<path d="M-18 0 C-18 -9 18 -11 18 0 C18 11 -18 9 -18 0 Z" fill="#e8463f" {THIN}/>'
            '<ellipse cx="-5" cy="-4" rx="7" ry="2.5" fill="#fff" opacity=".6"/>'
            '<circle cx="17" cy="0" r="3" fill="#f2d48c"/></g>')


def goji():
    """枸杞: a small blue-and-white bowl heaped with little red oval goji berries, a few spilled."""
    out = [shadow(200, 348, 150, 10)]
    rows = [(228, 9, 116), (212, 8, 104), (196, 7, 88), (180, 6, 70), (164, 4, 48), (150, 3, 30), (138, 1, 0)]
    k = 0
    for y, n, half in rows:
        for i in range(n):
            x = 200 - half + (2 * half) * i / max(n - 1, 1)
            out.append(_goji(round(x), y + (k % 2) * 5, (k * 53) % 120 - 60))
            k += 1
    out.append(f'<path d="M66 232 Q76 330 200 342 Q324 330 334 232 Z" fill="#ffffff" {LINE}/>'
               '<path d="M86 270 Q200 300 314 270" fill="none" stroke="#8fb8e6" stroke-width="6"/>'
               + "".join(f'<circle cx="{x}" cy="{306 - abs(x - 200) / 6:.0f}" r="7" fill="none" stroke="#8fb8e6" stroke-width="4"/>' for x in (130, 170, 210, 250))
               + f'<ellipse cx="200" cy="232" rx="134" ry="14" fill="none" {LINE}/>')
    out.append(_goji(72, 356, 20) + _goji(322, 354, -30) + _goji(352, 330, 60))
    return "".join(out) + sparkle(70, 120, 0.9) + sparkle(336, 140, 0.7, "#ffd36b")


def toolbox():
    """工具: an open red toolbox with a hammer, a screwdriver and a wrench sticking out."""
    out = [shadow(200, 356, 160, 10)]
    out.append(f'<path d="M70 214 L92 150 H308 L330 214 Z" fill="#c9473c" {LINE}/>')
    # hammer
    out.append('<g transform="rotate(-18 120 220)">'
               f'<rect x="110" y="70" width="22" height="160" rx="8" fill="#d9a877" {LINE}/>'
               f'<path d="M80 56 H150 Q166 56 166 70 V86 H80 Q70 86 70 76 V66 Q70 56 80 56 Z" fill="#9aa3b2" {LINE}/></g>')
    # screwdriver
    out.append(f'<rect x="196" y="130" width="10" height="90" fill="#c7ccd6" {THIN}/>'
               f'<rect x="184" y="66" width="34" height="70" rx="14" fill="#f6c453" {LINE}/>'
               '<path d="M194 80 v42 M208 80 v42" stroke="#d9a63c" stroke-width="4" stroke-linecap="round"/>')
    # wrench
    out.append('<g transform="rotate(16 280 150)">'
               f'<rect x="268" y="96" width="24" height="130" rx="10" fill="#b9c3d0" {LINE}/>'
               f'<path d="M280 46 a34 34 0 1 1 -0.1 0 Z" fill="#b9c3d0" {LINE}/>'
               f'<path d="M270 40 h20 v34 h-20 Z" fill="#fbf1e2" {THIN}/></g>')
    # front
    out.append(f'<rect x="62" y="206" width="276" height="146" rx="14" fill="#e3604f" {LINE}/>'
               f'<rect x="62" y="240" width="276" height="20" fill="#c9473c" {THIN}/>'
               f'<rect x="120" y="230" width="28" height="40" rx="5" fill="#c7ccd6" {THIN}/><rect x="252" y="230" width="28" height="40" rx="5" fill="#c7ccd6" {THIN}/>'
               '<path d="M80 296 H200" stroke="#f39a8c" stroke-width="8" stroke-linecap="round"/>')
    return "".join(out) + sparkle(56, 100, 0.8) + sparkle(352, 300, 0.7, "#8fc3ea")


# ---------- ㄎ ----------

def curry():
    """咖哩: a plate of white rice beside golden curry with potato, carrot and meat chunks, and a spoon."""
    out = [shadow(200, 340, 180, 10),
           f'<ellipse cx="200" cy="248" rx="182" ry="96" fill="#ffffff" {LINE}/>',
           '<ellipse cx="200" cy="248" rx="150" ry="74" fill="none" stroke="#f4dca6" stroke-width="6"/>']
    out.append(f'<path d="M70 236 Q74 170 160 168 Q214 172 214 240 Q210 310 140 316 Q72 312 70 236 Z" fill="#fffdf6" {LINE}/>'
               + "".join(f'<ellipse cx="{x}" cy="{y}" rx="6" ry="3.5" fill="#ece6d6" transform="rotate({r} {x} {y})"/>'
                         for x, y, r in [(110, 210, 20), (140, 196, -10), (170, 214, 40), (100, 250, -30), (150, 240, 10), (130, 280, 50), (184, 262, -20), (160, 296, 30)]))
    out.append(f'<path d="M196 194 Q270 162 332 200 Q370 246 332 296 Q272 336 196 304 Q176 250 196 194 Z" fill="#e9a43a" {LINE}/>'
               '<path d="M220 206 Q270 186 314 210" fill="none" stroke="#f6c86a" stroke-width="7" stroke-linecap="round"/>')
    chunks = [(236, 232, 26, "#f8de8c", 10), (292, 240, 24, "#f8de8c", -20), (262, 284, 22, "#f8de8c", 30),
              (222, 272, 18, "#f2894a", -10), (318, 270, 18, "#f2894a", 25), (270, 220, 16, "#f2894a", 40),
              (300, 290, 16, "#a8683f", 0), (246, 300, 15, "#a8683f", 20)]
    for x, y, s, c, r in chunks:
        out.append(f'<rect x="{x - s / 2}" y="{y - s / 2}" width="{s}" height="{s}" rx="5" fill="{c}" {THIN} transform="rotate({r} {x} {y})"/>')
    out.append('<g transform="rotate(-30 330 150)">'
               f'<rect x="318" y="50" width="16" height="110" rx="8" fill="#d7dbe3" {LINE}/>'
               f'<ellipse cx="326" cy="176" rx="26" ry="36" fill="#e6e9ef" {LINE}/></g>')
    out.append('<path d="M140 150 q-10 -16 0 -30 q10 -14 0 -28 M180 146 q-10 -16 0 -30 q10 -14 0 -28" fill="none" stroke="#d6c8bb" stroke-width="5" stroke-linecap="round"/>')
    return "".join(out)


def toaster():
    """烤麵包機: a toaster with two slices of toast popping out of its slots."""
    out = [shadow(200, 358, 140, 10)]
    out.append(f'<rect x="74" y="180" width="252" height="168" rx="46" fill="#a9d2f1" {LINE}/>'
               '<path d="M100 214 Q110 196 140 194" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>'
               f'<rect x="324" y="226" width="26" height="18" rx="6" fill="#5f6475" {THIN}/>'
               f'<path d="M326 210 V300" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
               f'<circle cx="200" cy="292" r="22" fill="#ffffff" {THIN}/><path d="M200 292 l10 -12" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
               f'<rect x="96" y="344" width="30" height="12" rx="4" fill="#5f6475"/><rect x="274" y="344" width="30" height="12" rx="4" fill="#5f6475"/>')
    for cx, rot in [(148, -6), (252, 6)]:
        out.append(f'<rect x="{cx - 50}" y="180" width="100" height="16" rx="7" fill="#4a4f5e" {THIN}/>')
        out.append(f'<g transform="translate({cx},0) rotate({rot} 0 190)">'
                   f'<path d="M-42 194 V96 Q-58 88 -52 68 Q-40 44 0 46 Q40 44 52 68 Q58 88 42 96 V194 Z" fill="#d99a55" {LINE}/>'
                   '<path d="M-30 190 V100 Q-44 92 -40 76 Q-30 58 0 60 Q30 58 40 76 Q44 92 30 100 V190 Z" fill="#f6dba8"/>'
                   '<circle cx="-10" cy="110" r="3" fill="#e6c286"/><circle cx="14" cy="140" r="3" fill="#e6c286"/></g>')
        out.append(f'<rect x="{cx - 54}" y="186" width="108" height="10" fill="#a9d2f1"/>')
    out.append(f'<path d="M64 60 l20 18 M200 20 v24 M336 60 l-20 18" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    return "".join(out)


def chewing_gum():
    """口香糖: a pack of gum with sticks sliding out, one half unwrapped, and a big pink bubble."""
    bubble = (f'<circle cx="292" cy="112" r="70" fill="#f9b7cf" {LINE}/>'
              '<path d="M248 84 Q258 62 282 56" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".8"/>'
              '<circle cx="250" cy="110" r="6" fill="#fff" opacity=".8"/>')
    pack = ('<g transform="translate(196,272) rotate(-14) scale(0.98)">'
            # sticks
            f'<rect x="10" y="-34" width="120" height="22" rx="4" fill="#ffffff" {THIN}/>'
            f'<rect x="10" y="-6" width="186" height="22" rx="4" fill="#f9c6d6" {THIN}/>'
            f'<rect x="10" y="-6" width="104" height="22" rx="4" fill="#d7dbe3" {THIN}/>'
            '<path d="M114 -6 l-8 6 l8 5 l-8 6 l8 5" fill="none" stroke="#8a6a55" stroke-width="2.5"/>'
            f'<rect x="10" y="22" width="96" height="22" rx="4" fill="#ffffff" {THIN}/>'
            # box
            f'<rect x="-150" y="-50" width="170" height="104" rx="12" fill="#7ccba6" {LINE}/>'
            f'<rect x="-150" y="-50" width="170" height="26" rx="10" fill="#5fb48d" {THIN}/>'
            f'<path d="M-96 26 q-10 -36 30 -48 q10 36 -30 48 Z" fill="#c9f0d8" {THIN}/>'
            '<path d="M-90 18 q10 -16 20 -30" stroke="#5fb48d" stroke-width="3" fill="none"/>'
            '<path d="M-130 -10 v40" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
            '</g>')
    return shadow(200, 340, 150, 10) + bubble + pack + sparkle(80, 80, 0.9) + sparkle(370, 280, 0.7, "#8fc3ea")


def roast_duck():
    """烤鴨: a glossy brown roast duck hanging by its long neck from a metal hook."""
    out = [f'<rect x="60" y="32" width="280" height="14" rx="7" fill="#b9c3d0" {THIN}/>',
           f'<path d="M200 42 V72 Q200 92 184 92 Q170 92 170 80" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>',
           '<path d="M200 42 V72 Q200 92 184 92 Q170 92 170 80" fill="none" stroke="#d7dbe3" stroke-width="5" stroke-linecap="round"/>']
    # neck and drooping head
    out.append(f'<path d="M186 196 Q176 150 182 100 Q188 84 204 90 Q214 96 212 112 Q206 150 220 196 Z" fill="#b5532c" {LINE}/>'
               f'<path d="M182 104 Q150 80 132 100 Q122 116 140 128 Q158 132 186 122 Z" fill="#b5532c" {LINE}/>'
               f'<path d="M136 120 Q112 128 108 142 Q126 144 144 128 Z" fill="#7a3a22" {THIN}/>'
               '<circle cx="152" cy="106" r="3.5" fill="#3a2418"/>')
    # body
    out.append(f'<path d="M200 168 C120 170 92 240 112 300 C130 352 270 352 288 300 C308 240 280 170 200 168 Z" fill="#c2622f" {LINE}/>'
               '<path d="M134 230 Q150 192 196 186" fill="none" stroke="#e8955a" stroke-width="12" stroke-linecap="round" opacity=".9"/>'
               '<path d="M130 262 Q136 250 144 246" fill="none" stroke="#f6c08a" stroke-width="7" stroke-linecap="round"/>'
               f'<path d="M236 210 Q284 250 262 316" fill="none" stroke="#8f4322" stroke-width="5" stroke-linecap="round"/>'
               )
    return shadow(200, 380, 90, 7) + "".join(out) + sparkle(80, 160, 0.9) + sparkle(326, 120, 0.8)


def _head(cx, cy, s=1.0, hair="#5a3d2e", style="short", skin=SKIN):
    """A round smiling head with ears and hair; cx, cy is the head's centre."""
    r = 56 * s
    out = [f'<ellipse cx="{cx - r}" cy="{cy + 6 * s}" rx="{12 * s}" ry="{16 * s}" fill="{skin}" {LINE}/>',
           f'<ellipse cx="{cx + r}" cy="{cy + 6 * s}" rx="{12 * s}" ry="{16 * s}" fill="{skin}" {LINE}/>',
           f'<ellipse cx="{cx}" cy="{cy}" rx="{r}" ry="{r * 1.02}" fill="{skin}" {LINE}/>']
    if style == "short":
        out.append(f'<path d="M{cx - r * 1.02} {cy + 2 * s} C{cx - r * 1.1} {cy - r * 1.25} {cx + r * 1.1} {cy - r * 1.25} {cx + r * 1.02} {cy + 2 * s} '
                   f'C{cx + r * 0.8} {cy - r * 0.5} {cx + r * 0.2} {cy - r * 0.62} {cx - r * 0.1} {cy - r * 0.45} '
                   f'C{cx - r * 0.4} {cy - r * 0.6} {cx - r * 0.85} {cy - r * 0.45} {cx - r * 1.02} {cy + 2 * s} Z" fill="{hair}" {THIN}/>')
    elif style == "wild":
        pts = []
        for i in range(11):
            a = math.radians(180 + i * 18)
            rr = r * (1.28 if i % 2 else 1.02)
            pts.append(f"{cx + rr * math.cos(a):.1f} {cy - 4 * s + rr * math.sin(a):.1f}")
        out.append(f'<path d="M{cx - r * 1.05} {cy + 8 * s} L{" L".join(pts)} L{cx + r * 1.05} {cy + 8 * s} '
                   f'C{cx + r * 0.7} {cy - r * 0.55} {cx - r * 0.7} {cy - r * 0.55} {cx - r * 1.05} {cy + 8 * s} Z" fill="{hair}" {THIN}/>')
    elif style == "bun":
        out.append(f'<circle cx="{cx}" cy="{cy - r * 1.05}" r="{r * 0.42}" fill="{hair}" {THIN}/>'
                   f'<path d="M{cx - r * 1.02} {cy + 10 * s} C{cx - r * 1.1} {cy - r * 1.25} {cx + r * 1.1} {cy - r * 1.25} {cx + r * 1.02} {cy + 10 * s} '
                   f'C{cx + r * 0.7} {cy - r * 0.5} {cx - r * 0.7} {cy - r * 0.5} {cx - r * 1.02} {cy + 10 * s} Z" fill="{hair}" {THIN}/>')
    out.append(face(cx, cy + 8 * s, 0.85 * s, eye_gap=22))
    return "".join(out)


def _arm(d, color, w=24):
    return _outlined(d, color, w)


def scientist():
    """科學家: a scientist with wild hair, goggles and a white lab coat, holding up a bubbling flask."""
    out = [shadow(200, 380, 140, 8)]
    out.append(f'<rect x="176" y="234" width="48" height="44" rx="12" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M64 380 C66 306 130 270 200 270 C270 270 334 306 336 380 Z" fill="#ffffff" {LINE}/>'
               f'<path d="M172 272 L200 336 L228 272 Z" fill="#8fc3ea" {THIN}/>'
               f'<path d="M172 272 L150 300 L186 316 L200 336 Z M228 272 L250 300 L214 316 L200 336 Z" fill="#f4f6f8" {THIN}/>'
               f'<rect x="232" y="330" width="40" height="30" rx="4" fill="#f4f6f8" {THIN}/>'
               '<path d="M244 326 v12 M256 326 v10" stroke="#e8504a" stroke-width="5" stroke-linecap="round"/>')
    out.append(_head(196, 176, 1.0, "#9aa3b2", "wild"))
    # goggles on forehead
    out.append(f'<path d="M140 134 Q196 118 252 134" fill="none" stroke="#5f6475" stroke-width="8"/>'
               f'<circle cx="174" cy="132" r="17" fill="#bfe3fb" {LINE}/><circle cx="218" cy="132" r="17" fill="#bfe3fb" {LINE}/>'
               '<circle cx="168" cy="126" r="5" fill="#fff"/><circle cx="212" cy="126" r="5" fill="#fff"/>')
    # arm up with flask
    out.append(_arm("M296 312 Q332 270 318 214", "#ffffff", 30))
    flask = (f'<path d="M300 86 V128 L262 200 Q256 216 274 218 H354 Q372 216 366 200 L328 128 V86 Z" fill="#eef7fd" {LINE}/>'
             f'<path d="M278 170 H350 L366 200 Q372 216 354 218 H274 Q256 216 262 200 Z" fill="#8fe0a8" {THIN}/>'
             f'<rect x="294" y="78" width="40" height="12" rx="5" fill="#d7dbe3" {THIN}/>'
             '<circle cx="296" cy="196" r="6" fill="#fff" opacity=".8"/><circle cx="324" cy="186" r="4" fill="#fff" opacity=".8"/>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#c8f0d4" {THIN}/>' for x, y, r in [(314, 62, 10), (332, 40, 7), (300, 30, 6)])
    out.append(flask + bubbles + f'<circle cx="316" cy="214" r="18" fill="{SKIN}" {LINE}/>')
    return "".join(out) + sparkle(70, 90, 0.9) + sparkle(370, 120, 0.6, "#8fe0a8")


def light_switch():
    """開關: a finger pressing a wall light switch, and the light bulb above it glows."""
    out = [f'<rect x="24" y="120" width="352" height="250" rx="18" fill="#f8efe2" {THIN}/>']
    # bulb
    out.append(f'<path d="M200 0 V40" stroke="{INK}" stroke-width="5"/>'
               f'<rect x="186" y="38" width="28" height="26" rx="4" fill="#c7ccd6" {THIN}/>'
               '<circle cx="200" cy="96" r="54" fill="#fff3a8" opacity=".55"/>'
               f'<path d="M180 62 h40 Q246 74 242 100 Q238 122 200 128 Q162 122 158 100 Q154 74 180 62 Z" fill="#ffe27a" {LINE}/>'
               '<path d="M172 84 q4 -12 16 -14" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>'
               + "".join(f'<path d="M{200 + 70 * math.cos(math.radians(a)):.0f} {96 + 70 * math.sin(math.radians(a)):.0f} L{200 + 90 * math.cos(math.radians(a)):.0f} {96 + 90 * math.sin(math.radians(a)):.0f}" stroke="#f6c453" stroke-width="7" stroke-linecap="round"/>'
                         for a in (-10, 20, 160, 190, 50, 130)))
    # switch plate
    out.append(f'<rect x="128" y="168" width="120" height="168" rx="18" fill="#ffffff" {LINE}/>'
               f'<rect x="156" y="198" width="64" height="108" rx="10" fill="#eef1f5" {THIN}/>'
               f'<path d="M160 254 L216 246 V300 H160 Z" fill="#dfe3ea" {THIN}/>'
               f'<path d="M160 254 L216 246 V206 H160 Z" fill="#ffffff" {THIN}/>'
               '<circle cx="188" cy="180" r="4" fill="#c7ccd6"/><circle cx="188" cy="324" r="4" fill="#c7ccd6"/>')
    hand = (f'<g transform="translate(300,300) rotate(-56)">'
            f'<rect x="-15" y="-136" width="30" height="110" rx="15" fill="{SKIN}" {LINE}/>'
            '<path d="M-6 -128 h12" stroke="#f7c4b0" stroke-width="5" stroke-linecap="round"/>'
            f'<rect x="-42" y="-50" width="84" height="80" rx="28" fill="{SKIN}" {LINE}/>'
            f'<path d="M16 -46 q22 0 22 16 q0 14 -22 14 M18 -18 q20 0 20 14 q0 14 -20 14" fill="{SKIN}" {THIN}/>'
            f'<rect x="-32" y="24" width="64" height="60" rx="10" fill="#f6c453" {LINE}/></g>')
    return out[0] + "".join(out[1:]) + hand


def melodica():
    """口風琴: a red melodica with a row of piano keys and a bendy tube ending in a mouthpiece."""
    out = [shadow(210, 300, 170, 10)]
    out.append('<g transform="translate(220,210) rotate(-10)">'
               f'<rect x="-160" y="-56" width="320" height="112" rx="30" fill="#ec6b6b" {LINE}/>'
               '<path d="M-136 -42 H120" stroke="#f7a8a0" stroke-width="7" stroke-linecap="round"/>'
               f'<rect x="-136" y="-24" width="272" height="66" rx="6" fill="#ffffff" {THIN}/>'
               + "".join(f'<path d="M{-136 + 17 * i} -24 V42" stroke="#c9b8a6" stroke-width="2.5"/>' for i in range(1, 16))
               + "".join(f'<rect x="{-136 + 17 * i - 5}" y="-24" width="10" height="38" rx="2" fill="#4a4047"/>'
                         for i in range(1, 16) if i % 7 not in (3, 0))
               + f'<rect x="-136" y="-24" width="272" height="66" rx="6" fill="none" {THIN}/>'
               f'<rect x="-178" y="-14" width="26" height="28" rx="6" fill="#d7dbe3" {THIN}/>'
               '</g>')
    tube = "M52 232 C10 250 20 330 90 330 C150 330 160 300 200 318"
    out.append(_outlined(tube, "#ffffff", 14)
               + f'<path d="M198 306 L262 324 Q272 330 266 338 L196 334 Z" fill="#f4f6f8" {LINE}/>')
    return "".join(out) + sparkle(80, 120, 0.9) + sparkle(340, 90, 0.8, "#8fc3ea")


def armor():
    """盔甲: an empty knight's suit of armour standing on a little base, with a plumed helmet."""
    m, d, light = "#cfd5de", "#aab3c1", "#eef1f5"
    out = [shadow(200, 372, 110, 9)]
    out.append(f'<rect x="120" y="350" width="160" height="22" rx="8" fill="#c99a72" {LINE}/>')
    # legs
    for x in (172, 228):
        out.append(f'<rect x="{x - 20}" y="246" width="40" height="90" rx="12" fill="{m}" {LINE}/>'
                   f'<circle cx="{x}" cy="292" r="12" fill="{light}" {THIN}/>'
                   f'<path d="M{x - 30} 356 Q{x - 30} 330 {x} 330 Q{x + 30} 330 {x + 30} 356 Z" fill="{d}" {LINE}/>')
    # arms
    for side in (-1, 1):
        x = 200 + side * 84
        out.append(f'<rect x="{x - 17}" y="150" width="34" height="112" rx="14" fill="{m}" {LINE}/>'
                   f'<rect x="{x - 21}" y="256" width="42" height="34" rx="12" fill="{d}" {LINE}/>')
    # torso
    out.append(f'<path d="M134 140 Q200 124 266 140 L254 238 Q200 256 146 238 Z" fill="{m}" {LINE}/>'
               f'<path d="M200 136 V246" stroke="{d}" stroke-width="5"/>'
               '<path d="M160 160 Q168 196 162 222" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".8"/>'
               f'<path d="M144 232 Q200 250 256 232 L262 262 Q200 282 138 262 Z" fill="{d}" {LINE}/>')
    # shoulders
    for side in (-1, 1):
        x = 200 + side * 76
        out.append(f'<path d="M{x - 34} 170 Q{x - 36} 128 {x} 126 Q{x + 36} 128 {x + 34} 170 Q{x} 160 {x - 34} 170 Z" fill="{light}" {LINE}/>')
    # helmet
    out.append(f'<path d="M206 46 Q238 8 252 34 Q232 30 214 58 Z" fill="#e8504a" {THIN}/>'
               f'<path d="M156 116 V84 Q156 40 200 40 Q244 40 244 84 V116 Q200 132 156 116 Z" fill="{m}" {LINE}/>'
               f'<path d="M166 80 H234 V98 H166 Z" fill="#5f6475" {THIN}/>'
               f'<path d="M180 88 H220" stroke="{light}" stroke-width="3"/>'
               f'<path d="M200 44 V78" stroke="{d}" stroke-width="5"/>'
               '<path d="M170 60 Q176 50 188 48" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>'
               + "".join(f'<circle cx="{x}" cy="110" r="3" fill="#5f6475"/>' for x in (184, 200, 216)))
    return "".join(out) + sparkle(70, 90, 0.9) + sparkle(340, 70, 0.8)


def test_paper():
    """考卷: a test sheet with question lines and red ticks, and a big red 100 circled at the top."""
    out = [shadow(200, 364, 140, 9)]
    out.append('<g transform="rotate(-4 200 200)">'
               f'<rect x="64" y="40" width="262" height="318" rx="10" fill="#ffffff" {LINE}/>'
               '<path d="M88 76 H190" stroke="#c9b8a6" stroke-width="6" stroke-linecap="round"/>'
               + "".join(f'<circle cx="96" cy="{y}" r="7" fill="none" stroke="#c9b8a6" stroke-width="3.5"/>'
                         f'<path d="M114 {y} H{250 if i % 2 else 290}" stroke="#d9cbbd" stroke-width="6" stroke-linecap="round"/>'
                         for i, y in enumerate(range(166, 350, 42)))
               + "".join(f'<path d="M{x - 12} {y} l10 12 l20 -26" fill="none" stroke="#e8504a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
                         for x, y in [(282, 158), (262, 200), (282, 242), (262, 284), (282, 326)])
               + '<ellipse cx="262" cy="92" rx="66" ry="40" fill="none" stroke="#e8504a" stroke-width="6"/>'
               '<path d="M214 80 L226 70 V116" fill="none" stroke="#e8504a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
               '<ellipse cx="256" cy="93" rx="13" ry="22" fill="none" stroke="#e8504a" stroke-width="8"/>'
               '<ellipse cx="294" cy="93" rx="13" ry="22" fill="none" stroke="#e8504a" stroke-width="8"/>'
               '<path d="M200 140 H320 M210 150 H310" stroke="#e8504a" stroke-width="5" stroke-linecap="round"/>'
               '</g>')
    pencil = (f'<g transform="translate(110,320) rotate(-50)">'
              f'<rect x="-60" y="-11" width="100" height="22" rx="3" fill="#f6c453" {THIN}/>'
              f'<path d="M40 -11 L64 0 L40 11 Z" fill="#f3d9b5" {THIN}/><path d="M56 -3 L64 0 L56 3 Z" fill="#5a4436"/>'
              f'<rect x="-76" y="-11" width="18" height="22" rx="4" fill="#f48f9b" {THIN}/></g>')
    return "".join(out) + pencil + sparkle(350, 200, 0.9) + sparkle(40, 120, 0.7, "#f48f9b")


def megaphone():
    """擴音器: a red-and-white megaphone with a handle, sending out big sound waves."""
    out = [shadow(180, 344, 130, 9)]
    out.append('<g transform="translate(170,200) rotate(-12)">'
               f'<rect x="-58" y="20" width="30" height="78" rx="10" fill="#4a4f5e" {LINE}/>'
               f'<path d="M-40 34 h14 v24 h-14" fill="#f6c453" {THIN}/>'
               f'<rect x="-132" y="-22" width="44" height="44" rx="14" fill="#4a4f5e" {LINE}/>'
               f'<path d="M-94 -30 L96 -100 Q110 0 96 100 L-94 30 Z" fill="#ffffff" {LINE}/>'
               '<path d="M2 -66 L36 -78 Q44 0 36 78 L2 66 Q8 0 2 -66 Z" fill="#ec6b6b"/>'
               f'<path d="M-94 -30 L96 -100 Q110 0 96 100 L-94 30 Z" fill="none" {LINE}/>'
               f'<ellipse cx="98" cy="0" rx="22" ry="100" fill="#ec6b6b" {LINE}/>'
               '<ellipse cx="100" cy="0" rx="12" ry="74" fill="#c94e4e"/>'
               '<path d="M-70 -20 L60 -70" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
               '</g>')
    waves = "".join(f'<path d="M{x} {200 - h} Q{x + 26} 190 {x} {200 + h}" fill="none" stroke="#8fc3ea" stroke-width="9" stroke-linecap="round" transform="rotate(-12 200 200)"/>'
                    for x, h in [(306, 60), (334, 90), (362, 120)])
    return "".join(out) + waves + sparkle(70, 80, 0.9)


def water_dispenser():
    """開飲機: a hot-and-cold water dispenser with a red tap and a blue tap filling a cup."""
    out = [shadow(200, 364, 120, 10)]
    out.append(f'<rect x="104" y="44" width="192" height="316" rx="22" fill="#f4f6f8" {LINE}/>'
               f'<rect x="104" y="44" width="192" height="40" rx="18" fill="#dfe3ea" {THIN}/>'
               f'<rect x="138" y="100" width="124" height="44" rx="10" fill="#c8e4f6" {THIN}/>'
               f'<circle cx="164" cy="122" r="10" fill="#e8504a"/><circle cx="236" cy="122" r="10" fill="#5a9ad8"/>'
               '<path d="M196 112 v20 M204 112 v20" stroke="#8fa8c0" stroke-width="4" stroke-linecap="round"/>'
               f'<rect x="128" y="160" width="144" height="150" rx="12" fill="#c7ccd6" {THIN}/>'
               f'<rect x="140" y="160" width="40" height="30" rx="6" fill="#e8504a" {LINE}/>'
               f'<rect x="220" y="160" width="40" height="30" rx="6" fill="#5a9ad8" {LINE}/>'
               f'<rect x="154" y="188" width="12" height="16" rx="3" fill="#8a6a55"/><rect x="234" y="188" width="12" height="16" rx="3" fill="#8a6a55"/>'
               f'<rect x="132" y="290" width="136" height="16" rx="5" fill="#9aa3b2" {THIN}/>'
               + "".join(f'<path d="M{x} 293 v10" stroke="#7d8494" stroke-width="3"/>' for x in range(142, 266, 12)))
    out.append('<path d="M240 206 V244" stroke="#8fd0f6" stroke-width="7" stroke-linecap="round"/>'
               f'<path d="M212 236 L218 292 H262 L268 236 Z" fill="#ffffff" {LINE}/>'
               '<path d="M216 254 L220 288 H260 L264 254 Z" fill="#bfe3fb"/>')
    out.append('<path d="M70 120 q-8 -12 0 -24 q8 -12 0 -24 M84 130 q-8 -12 0 -24 q8 -12 0 -24" fill="none" stroke="#f7a8a0" stroke-width="5" stroke-linecap="round"/>')
    return "".join(out) + sparkle(334, 100, 0.8, "#8fc3ea") + sparkle(340, 300, 0.7)


def can_opener():
    """開罐器: a hand can opener clamped on a tin can's rim, with the lid half cut open."""
    out = [shadow(170, 356, 110, 10)]
    out.append(f'<path d="M70 196 V328 Q70 352 170 352 Q270 352 270 328 V196 Z" fill="#dfe3ea" {LINE}/>'
               f'<path d="M70 236 Q170 260 270 236 V306 Q170 330 70 306 Z" fill="#f2b65a" {THIN}/>'
               f'<path d="M134 270 q20 -26 50 -8 q20 -10 30 10 q-20 30 -40 18 q-26 14 -40 -20 Z" fill="#f7e2b0" {THIN}/>'
               '<path d="M86 210 V320" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>')
    out.append(f'<ellipse cx="170" cy="196" rx="100" ry="28" fill="#eef1f5" {LINE}/>'
               '<ellipse cx="170" cy="196" rx="82" ry="20" fill="none" stroke="#c7ccd6" stroke-width="4"/>'
               f'<path d="M90 200 Q110 216 170 218" fill="none" stroke="#5f6475" stroke-width="4" stroke-dasharray="6 5"/>')
    # opener: two handles going up-right from the rim, butterfly key on top
    out.append('<g transform="translate(252,190) rotate(-40)">'
               f'<rect x="-8" y="-24" width="160" height="24" rx="10" fill="#e8504a" {LINE}/>'
               f'<rect x="-8" y="6" width="160" height="24" rx="10" fill="#d33f3a" {LINE}/>'
               f'<rect x="-28" y="-30" width="44" height="64" rx="10" fill="#c7ccd6" {LINE}/>'
               '</g>')
    out.append(f'<rect x="236" y="120" width="12" height="56" rx="4" fill="#9aa3b2" {THIN}/>'
               f'<path d="M242 124 L204 104 Q196 122 214 132 Z M242 124 L280 104 Q288 122 270 132 Z" fill="#c7ccd6" {LINE}/>'
               f'<circle cx="242" cy="124" r="10" fill="#9aa3b2" {THIN}/>')
    return "".join(out) + sparkle(70, 90, 0.9) + sparkle(352, 330, 0.7, "#f48f9b")


def courier():
    """快遞: a delivery person in a cap and uniform hurrying with a taped cardboard box."""
    out = [shadow(210, 380, 130, 8)]
    out.append('<path d="M30 200 H90 M20 240 H80 M36 280 H96" stroke="#c9d6e6" stroke-width="8" stroke-linecap="round"/>')
    out.append(f'<rect x="186" y="230" width="48" height="44" rx="12" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M84 380 C86 306 146 270 210 270 C274 270 334 306 336 380 Z" fill="#f2a24a" {LINE}/>'
               f'<path d="M190 272 L210 300 L230 272" fill="none" stroke="#d9862e" stroke-width="6" stroke-linejoin="round"/>')
    out.append(_head(210, 172, 1.0, "#3f2e26", "short"))
    out.append(f'<path d="M150 150 Q150 96 210 96 Q270 96 270 150 Z" fill="#f2a24a" {LINE}/>'
               f'<path d="M262 150 Q300 148 318 160 Q300 168 262 164 Z" fill="#d9862e" {LINE}/>'
               f'<rect x="146" y="142" width="128" height="16" rx="6" fill="#d9862e" {THIN}/>'
               '<path d="M198 112 l12 12 l12 -12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')
    # box
    out.append(f'<rect x="130" y="276" width="170" height="104" rx="6" fill="#d9a877" {LINE}/>'
               '<rect x="196" y="276" width="38" height="104" fill="#f3d9b5"/>'
               f'<path d="M130 276 h170" {THIN}/>'
               '<path d="M150 344 v-20 l-8 8 M150 324 l8 8 M168 344 v-20 l-8 8 M168 324 l8 8" fill="none" stroke="#8a6a55" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
               f'<circle cx="138" cy="312" r="16" fill="{SKIN}" {LINE}/><circle cx="294" cy="312" r="16" fill="{SKIN}" {LINE}/>')
    return "".join(out) + sparkle(340, 90, 0.8)


def carnation():
    """康乃馨: one pink carnation with frilly ruffled petals on a long stem, tied with a red ribbon."""
    out = [shadow(200, 372, 70, 8)]
    out.append(f'<path d="M200 200 Q206 290 196 368" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
               '<path d="M200 200 Q206 290 196 368" fill="none" stroke="#7cc36c" stroke-width="7" stroke-linecap="round"/>')
    for y, side in [(270, -1), (310, 1)]:
        out.append(f'<path d="M202 {y} q{side * 60} -10 {side * 100} -50 q{-side * 50} 0 {-side * 100} 46 Z" fill="#8fd07d" {THIN}/>')
    # calyx
    out.append(f'<path d="M168 170 Q174 226 200 236 Q226 226 232 170 Z" fill="#8fd07d" {LINE}/>'
               '<path d="M186 186 V222 M214 186 V222" stroke="#6fae5e" stroke-width="3"/>')

    def fan(cy, r, a0, a1, col):
        pts = []
        steps = int((a1 - a0) / 7)
        for i in range(steps + 1):
            ang = math.radians(a0 + (a1 - a0) * i / steps)
            rr = r if i % 2 == 0 else r - 13
            pts.append(f"{200 + rr * math.cos(ang):.1f} {cy + rr * math.sin(ang):.1f}")
        return f'<path d="M200 {cy} L{" L".join(pts)} Z" fill="{col}" {LINE}/>'
    out.append(fan(172, 104, -192, 12, "#f08aa8") + fan(168, 84, -172, -8, "#f5a6bf")
               + fan(166, 62, -158, -22, "#f9c2d3") + fan(164, 40, -140, -40, "#fcd9e4"))
    out.append(f'<path d="M110 166 Q200 196 290 166 Q270 188 200 192 Q130 188 110 166 Z" fill="#f08aa8" {LINE}/>')
    # ribbon
    out.append(f'<path d="M202 300 q-40 -30 -50 0 q16 20 50 0 Z M202 300 q40 -30 50 0 q-16 20 -50 0 Z" fill="#e8504a" {THIN}/>'
               f'<path d="M198 302 l-20 44 l14 -6 l6 14 Z M206 302 l18 44 l-14 -6 l-6 14 Z" fill="#e8504a" {THIN}/>'
               f'<circle cx="202" cy="300" r="9" fill="#d33f3a" {THIN}/>')
    return "".join(out) + sparkle(84, 100, 0.9) + sparkle(320, 70, 0.8, "#f48f9b")


def speedboat():
    """快艇: a sleek speedboat racing over the waves with a white wake splashing behind."""
    out = []
    out.append('<path d="M20 300 Q60 286 100 300 T180 300 T260 300 T340 300 Q360 292 380 296 V350 Q380 372 358 372 H42 Q20 372 20 350 Z" fill="#a9d6f2"/>'
               '<path d="M40 330 q20 -8 40 0 M200 340 q20 -8 40 0 M300 324 q20 -8 40 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>')
    out.append(f'<path d="M14 300 q4 -50 40 -46 q6 -40 46 -30 q22 -22 48 4 L120 306 Z" fill="#ffffff" {THIN}/>'
               '<path d="M30 316 Q100 300 170 312" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>'
               + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" {THIN}/>' for x, y, r in [(40, 226, 9), (84, 206, 7), (20, 252, 6)]))
    out.append('<g transform="translate(214,244) rotate(-10)">'
               f'<path d="M-150 -14 H150 Q178 -16 190 -30 Q178 30 120 48 H-140 Q-152 48 -152 36 Z" fill="#ffffff" {LINE}/>'
               '<path d="M-148 14 H176" stroke="#ec6b6b" stroke-width="10"/>'
               '<path d="M-146 32 H140" stroke="#8fc3ea" stroke-width="6"/>'
               f'<path d="M-150 -14 H150 Q178 -16 190 -30 Q178 30 120 48 H-140 Q-152 48 -152 36 Z" fill="none" {LINE}/>'
               f'<path d="M-6 -14 L30 -62 H70 L92 -14 Z" fill="#cfe9fb" {LINE}/>'
               '<path d="M36 -54 L18 -22" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'
               f'<path d="M-96 -14 V-38 H-50 V-14 Z" fill="#f6c453" {THIN}/>'
               f'<rect x="-186" y="-36" width="40" height="66" rx="9" fill="#4a4f5e" {LINE}/>'
               '<path d="M-176 -26 V14" stroke="#7c8293" stroke-width="5" stroke-linecap="round"/>'
               '</g>')
    out.append('<path d="M30 150 H100 M56 180 H126 M40 120 H96" stroke="#c9d6e6" stroke-width="7" stroke-linecap="round"/>')
    return "".join(out) + sparkle(330, 120, 1.0) + sparkle(120, 90, 0.7, "#8fc3ea")


def roast_chicken():
    """烤雞: a golden whole roast chicken on a platter, drumsticks up with paper frills, and salad leaves."""
    out = [shadow(200, 338, 180, 10),
           f'<ellipse cx="200" cy="284" rx="184" ry="62" fill="#ffffff" {LINE}/>',
           '<ellipse cx="200" cy="284" rx="150" ry="44" fill="none" stroke="#bcd7f5" stroke-width="6"/>']
    for x, r in [(70, -20), (330, 20), (100, -40), (300, 40)]:
        out.append(f'<path transform="translate({x},270) rotate({r})" d="M0 0 q-30 -10 -34 -36 q20 -8 34 6 q14 -14 34 -6 q-4 26 -34 36 Z" fill="#8fd07d" {THIN}/>')
    out.append(f'<circle cx="92" cy="298" r="14" fill="#e8504a" {THIN}/><circle cx="312" cy="298" r="14" fill="#e8504a" {THIN}/>')
    # body
    out.append(f'<path d="M84 246 C80 160 170 126 220 132 C296 140 330 200 316 256 C304 300 110 306 84 246 Z" fill="#e8a24a" {LINE}/>'
               '<path d="M116 210 Q140 164 200 152" fill="none" stroke="#f6c87a" stroke-width="14" stroke-linecap="round"/>'
               '<path d="M130 230 Q136 222 146 220" fill="none" stroke="#fff3c8" stroke-width="7" stroke-linecap="round"/>')
    # drumsticks up
    for x, r in [(150, -22), (262, 22)]:
        out.append(f'<g transform="translate({x},190) rotate({r})">'
                   f'<path d="M-30 30 C-40 -20 -20 -44 0 -44 C20 -44 40 -20 30 30 Z" fill="#d98a36" {LINE}/>'
                   f'<rect x="-8" y="-86" width="16" height="48" rx="6" fill="#fff6e6" {THIN}/>'
                   f'<path d="M-18 -86 l6 -14 l6 12 l6 -12 l6 12 l6 -12 l6 14 Z" fill="#ffffff" {THIN}/>'
                   '<path d="M-16 -10 q4 -18 14 -24" stroke="#f6c87a" stroke-width="6" fill="none" stroke-linecap="round"/></g>')
    return "".join(out) + sparkle(64, 120, 0.9) + sparkle(340, 110, 0.8)


def _ant(x, y, s=1.0):
    c = "#5a4436"
    legs = "".join(f'<path d="M{dx} 0 l{side * 26} {dy}" stroke="{c}" stroke-width="5" stroke-linecap="round"/>'
                   for dx in (-6, 6, 18) for side, dy in [(-1, -18), (1, 18)])
    return (f'<g transform="translate({x},{y}) scale({s}) rotate(-20)">'
            f'<g transform="rotate(90)">{legs}</g>'
            f'<ellipse cx="34" cy="0" rx="26" ry="20" fill="#7a5340" {THIN}/>'
            f'<ellipse cx="0" cy="0" rx="14" ry="12" fill="#7a5340" {THIN}/>'
            f'<circle cx="-30" cy="0" r="20" fill="#7a5340" {THIN}/>'
            f'<path d="M-40 -16 q-10 -24 -24 -26 M-30 -18 q-2 -26 -14 -34" fill="none" stroke="{c}" stroke-width="4" stroke-linecap="round"/>'
            '<circle cx="-36" cy="-4" r="4" fill="#fff"/><circle cx="-37" cy="-4" r="2" fill="#2e2420"/>'
            '<circle cx="26" cy="-8" r="5" fill="#a67c63"/></g>')


def _bee(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<ellipse cx="-10" cy="-40" rx="22" ry="30" fill="#e6f4ff" {THIN} transform="rotate(-24 -10 -40)"/>'
            f'<ellipse cx="18" cy="-38" rx="20" ry="28" fill="#e6f4ff" {THIN} transform="rotate(24 18 -38)"/>'
            f'<ellipse cx="0" cy="0" rx="46" ry="34" fill="#ffd54a" {THIN}/>'
            '<path d="M-14 -32 q-8 32 0 64 M10 -32 q8 32 0 64" fill="none" stroke="#4a3a34" stroke-width="10"/>'
            f'<path d="M44 0 l14 -4 l-14 10 Z" fill="#4a3a34"/>'
            f'<circle cx="-46" cy="-2" r="20" fill="#ffd54a" {THIN}/>'
            '<circle cx="-52" cy="-6" r="3.5" fill="#2e2420"/>'
            f'<path d="M-54 -20 q-6 -14 -16 -14 M-44 -20 q2 -16 10 -20" fill="none" stroke="#4a3a34" stroke-width="3.5" stroke-linecap="round"/></g>')


def _beetle(x, y, s=1.0):
    legs = "".join(f'<path d="M{side * 30} {dy} l{side * 20} {dy / 2 + 6}" stroke="#4a3a34" stroke-width="5" stroke-linecap="round"/>'
                   for side in (-1, 1) for dy in (-10, 12, 32))
    return (f'<g transform="translate({x},{y}) scale({s})">{legs}'
            f'<path d="M0 -36 q-12 -22 -4 -40 q16 2 12 26" fill="#4a3a34" {THIN}/>'
            f'<ellipse cx="0" cy="-28" rx="22" ry="14" fill="#5b4a6e" {THIN}/>'
            f'<path d="M-38 6 Q-38 -20 0 -20 Q38 -20 38 6 Q38 52 0 54 Q-38 52 -38 6 Z" fill="#6a5a8a" {THIN}/>'
            '<path d="M0 -20 V54" stroke="#4a3a5e" stroke-width="4"/>'
            '<path d="M-24 -6 q-6 16 -2 30" stroke="#a89ad0" stroke-width="6" fill="none" stroke-linecap="round"/></g>')


def _butterfly(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M0 0 C-30 -60 -76 -40 -60 -6 C-74 20 -40 46 0 8 Z" fill="#f7a8c8" {THIN}/>'
            f'<path d="M0 0 C30 -60 76 -40 60 -6 C74 20 40 46 0 8 Z" fill="#f7a8c8" {THIN}/>'
            '<circle cx="-34" cy="-20" r="9" fill="#ffd36b"/><circle cx="34" cy="-20" r="9" fill="#ffd36b"/>'
            '<circle cx="-30" cy="16" r="6" fill="#bcd7f5"/><circle cx="30" cy="16" r="6" fill="#bcd7f5"/>'
            f'<rect x="-6" y="-30" width="12" height="56" rx="6" fill="#5a4436"/>'
            f'<path d="M-2 -28 q-8 -16 -16 -18 M2 -28 q8 -16 16 -18" fill="none" stroke="#5a4436" stroke-width="3.5" stroke-linecap="round"/></g>')


def insects():
    """昆蟲: a set of four insects together: an ant, a bee, a beetle and a butterfly on a leaf."""
    leaf = (f'<path d="M40 330 C40 180 160 60 360 50 C360 220 240 340 40 330 Z" fill="#d5ecc4" {THIN}/>'
            '<path d="M60 316 C150 230 250 140 344 66" fill="none" stroke="#b5d8a0" stroke-width="6" stroke-linecap="round"/>')
    return (shadow(200, 356, 150, 9) + leaf + _ant(118, 116, 0.95) + _bee(292, 120, 0.95) + _beetle(112, 270, 1.0)
            + _butterfly(282, 272, 1.05) + sparkle(200, 196, 0.8) + sparkle(356, 330, 0.7, "#f48f9b"))


# ---------- ㄏ ----------

def beard():
    """鬍子: a smiling man's face with a big bushy brown beard and a curly moustache."""
    hair, light = "#8a5a3c", "#a8724b"
    out = [shadow(200, 376, 110, 8)]
    out.append(f'<ellipse cx="96" cy="178" rx="18" ry="26" fill="{SKIN}" {LINE}/><ellipse cx="304" cy="178" rx="18" ry="26" fill="{SKIN}" {LINE}/>'
               f'<ellipse cx="200" cy="170" rx="106" ry="114" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M96 150 C88 60 140 40 200 40 C260 40 312 60 304 150 C290 112 260 96 200 100 C140 96 110 112 96 150 Z" fill="{hair}" {THIN}/>')
    # beard: bumpy cloud from ear to ear down past the chin
    pts = []
    for i in range(13):
        a = math.radians(i * 15)
        r = 118 if i % 2 else 104
        pts.append(f"{200 + r * 1.05 * math.cos(a):.1f} {180 + r * 1.55 * math.sin(a) * 0.92:.1f}")
    out.append(f'<path d="M94 176 L{" L".join(pts[::-1])} L306 176 Q300 250 250 246 Q200 236 150 246 Q100 250 94 176 Z" fill="{hair}" {LINE}/>')
    out.append(''.join(f'<path d="M{x} {y} q8 12 0 24" fill="none" stroke="{light}" stroke-width="5" stroke-linecap="round"/>'
                       for x, y in [(130, 270), (170, 300), (214, 310), (256, 290), (150, 330), (236, 340)]))
    out.append(face(200, 162, 1.0, mouth=""))
    out.append('<path d="M190 246 q10 12 20 0 Z" fill="#e97a7a"/>')
    out.append(f'<path d="M200 220 C176 204 140 214 132 240 C150 232 170 240 200 232 C230 240 250 232 268 240 C260 214 224 204 200 220 Z" fill="#6f452c" {THIN}/>'
               f'<ellipse cx="200" cy="206" rx="14" ry="10" fill="#f7c4a8" {THIN}/>')
    out.append(f'<path d="M140 124 q24 -12 44 -2 M216 122 q20 -10 44 2" fill="none" stroke="{hair}" stroke-width="9" stroke-linecap="round"/>')
    return "".join(out)


def sea_turtle():
    """海龜: a sea turtle with long flippers swimming in the blue sea among bubbles."""
    out = [f'<circle cx="200" cy="200" r="176" fill="#bfe3fb" {THIN}/>',
           '<path d="M70 300 q20 -12 40 0 M260 330 q20 -12 40 0 M290 90 q20 -12 40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>']
    g = ['<g transform="translate(196,206) rotate(-25)">']
    skin = "#a9d28a"
    g.append(f'<path d="M-40 -40 C-90 -110 -150 -100 -160 -76 C-120 -70 -90 -50 -56 -12 Z" fill="{skin}" {LINE}/>'
             f'<path d="M40 -40 C90 -110 150 -100 160 -76 C120 -70 90 -50 56 -12 Z" fill="{skin}" {LINE}/>'
             f'<path d="M-40 60 C-70 90 -96 100 -100 84 C-90 66 -70 56 -50 46 Z" fill="{skin}" {LINE}/>'
             f'<path d="M40 60 C70 90 96 100 100 84 C90 66 70 56 50 46 Z" fill="{skin}" {LINE}/>'
             f'<path d="M-10 100 L0 126 L10 100 Z" fill="{skin}" {THIN}/>')
    g.append(f'<ellipse cx="0" cy="-104" rx="38" ry="34" fill="{skin}" {LINE}/>' + face(0, -110, 0.75, eye_gap=18))
    g.append(f'<ellipse cx="0" cy="10" rx="84" ry="102" fill="#8f7048" {LINE}/>'
             '<ellipse cx="0" cy="10" rx="68" ry="86" fill="#b89a62"/>'
             '<path d="M-20 -28 L20 -28 L32 2 L20 34 L-20 34 L-32 2 Z M-20 -28 L-28 -70 M20 -28 L28 -70 M32 2 L68 0 M-32 2 L-68 0 '
             'M20 34 L30 86 M-20 34 L-30 86 M-28 -70 Q0 -82 28 -70 M-68 0 Q-62 -50 -28 -70 M68 0 Q62 -50 28 -70 '
             'M-68 0 Q-62 60 -30 86 M68 0 Q62 60 30 86" fill="none" stroke="#8f7048" stroke-width="5" stroke-linejoin="round"/>'
             '<path d="M-48 -40 q8 -20 26 -30" fill="none" stroke="#d6bd88" stroke-width="7" stroke-linecap="round"/>')
    g.append('</g>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity=".9" stroke="#8fc3ea" stroke-width="3"/>'
                      for x, y, r in [(110, 60, 10), (90, 90, 7), (126, 96, 5), (330, 250, 8), (350, 222, 5)])
    return "".join(out) + "".join(g) + bubbles


def turkey():
    """火雞: a turkey with a big fanned striped tail, a red wattle and orange legs."""
    out = [shadow(200, 362, 110, 9)]
    cols = ["#c96a3c", "#f2a24a", "#e8504a", "#f6c453", "#a8683f"]
    for i, a in enumerate(range(-170, -5, 15)):
        rad = math.radians(a)
        x, y = 200 + 150 * math.cos(rad), 210 + 150 * math.sin(rad)
        c = cols[i % len(cols)]
        out.append(f'<path d="M200 210 L{200 + 60 * math.cos(rad - 0.16):.0f} {210 + 60 * math.sin(rad - 0.16):.0f} '
                   f'Q{x - 20 * math.sin(rad):.0f} {y + 20 * math.cos(rad):.0f} {x:.0f} {y:.0f} '
                   f'Q{x + 20 * math.sin(rad):.0f} {y - 20 * math.cos(rad):.0f} {200 + 60 * math.cos(rad + 0.16):.0f} {210 + 60 * math.sin(rad + 0.16):.0f} Z" fill="{c}" {THIN}/>'
                   f'<circle cx="{200 + 128 * math.cos(rad):.0f}" cy="{210 + 128 * math.sin(rad):.0f}" r="8" fill="#fff3c8"/>')
    out.append(f'<path d="M180 300 v44 M220 300 v44" stroke="#f2a24a" stroke-width="9" stroke-linecap="round"/>'
               '<path d="M168 350 l12 -8 l12 8 M208 350 l12 -8 l12 8" fill="none" stroke="#f2a24a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(f'<ellipse cx="200" cy="246" rx="78" ry="70" fill="#8f5a3a" {LINE}/>'
               '<path d="M150 236 q20 30 50 30 q30 0 50 -30" fill="none" stroke="#a8724b" stroke-width="6" stroke-linecap="round"/>'
               '<path d="M160 264 q16 22 40 22 q24 0 40 -22" fill="none" stroke="#a8724b" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<path d="M180 196 Q176 170 182 150 H218 Q224 170 220 196 Z" fill="#b9d3e8" {LINE}/>'
               f'<circle cx="200" cy="146" r="36" fill="#b9d3e8" {LINE}/>'
               f'<path d="M214 152 l22 8 l-22 8 Z" fill="#f6c453" {THIN}/>'
               f'<path d="M212 168 q8 34 -6 48 q-18 -10 -6 -46 Z" fill="#e8504a" {THIN}/>'
               f'<path d="M220 124 q14 -12 6 -28 q-16 6 -12 28 Z" fill="#e8504a" {THIN}/>'
               f'<circle cx="188" cy="140" r="7" fill="{EYE}"/><circle cx="190" cy="137" r="2.5" fill="#fff"/>'
               f'<ellipse cx="180" cy="158" rx="8" ry="5" fill="{BLUSH}" opacity=".75"/>')
    return "".join(out)


def cauliflower():
    """花椰菜: a white cauliflower head of bumpy florets wrapped in green leaves."""
    out = [shadow(200, 360, 140, 10)]
    for x, r, col in [(-1, 26, "#7cc36c"), (1, -26, "#7cc36c")]:
        out.append(f'<path transform="rotate({r} 200 300)" d="M200 340 C{200 + x * 170} 330 {200 + x * 190} 200 {200 + x * 150} 150 C{200 + x * 110} 200 {200 + x * 60} 260 200 340 Z" fill="{col}" {LINE}/>'
                   f'<path transform="rotate({r} 200 300)" d="M200 330 Q{200 + x * 110} 260 {200 + x * 146} 168" fill="none" stroke="#e8f5d8" stroke-width="6" stroke-linecap="round"/>')
    bumps = [(200, 110, 44), (148, 132, 40), (252, 132, 40), (110, 176, 38), (290, 176, 38), (166, 168, 42), (234, 168, 42),
             (200, 196, 44), (130, 220, 38), (270, 220, 38), (170, 238, 40), (230, 238, 40), (200, 150, 36)]
    for x, y, r in sorted(bumps, key=lambda b: b[1]):
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff6dc" {THIN}/>'
                   f'<circle cx="{x - r * 0.3:.0f}" cy="{y - r * 0.3:.0f}" r="{r * 0.25:.0f}" fill="#ffffff"/>'
                   f'<circle cx="{x + r * 0.35:.0f}" cy="{y + r * 0.2:.0f}" r="{r * 0.18:.0f}" fill="#f1e2b8"/>')
    for x, r, col in [(-1, 0, "#8fd07d"), (1, 0, "#8fd07d")]:
        out.append(f'<path d="M200 352 C{200 + x * 120} 344 {200 + x * 150} 280 {200 + x * 140} 220 C{200 + x * 100} 250 {200 + x * 50} 280 200 352 Z" fill="{col}" {LINE}/>'
                   f'<path d="M200 346 Q{200 + x * 90} 300 {200 + x * 132} 232" fill="none" stroke="#e8f5d8" stroke-width="5" stroke-linecap="round"/>')
    return "".join(out) + sparkle(64, 80, 0.9) + sparkle(340, 70, 0.7, "#8fc3ea")


def broccoli():
    """綠花椰菜: one green broccoli tree with a pale thick stalk (the word broccoli of 學英文)."""
    stalk = (f'<path d="M160 214 C166 260 164 300 150 334 Q200 362 250 334 C236 300 234 260 240 214 Z" fill="#c4e29a" {LINE}/>'
             f'<path d="M176 262 C150 250 126 236 112 212 L146 196 L182 226 Z" fill="#c4e29a" {LINE}/>'
             f'<path d="M224 262 C250 250 274 236 288 212 L254 196 L218 226 Z" fill="#c4e29a" {LINE}/>'
             '<path d="M184 246 C186 280 184 304 178 326 M212 250 C214 280 216 300 220 318" stroke="#a5cc78" stroke-width="6" fill="none" stroke-linecap="round"/>')
    back = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#3f8a3c" {LINE}/>' for x, y, r in [(150, 92, 44), (250, 92, 44), (200, 78, 46), (84, 160, 42), (316, 160, 42)])
    front = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" {LINE}/>' for x, y, r, c in [
        (116, 130, 42, "#4f9f48"), (284, 130, 42, "#4f9f48"), (160, 132, 46, "#57ab4f"), (240, 132, 46, "#57ab4f"),
        (120, 184, 40, "#57ab4f"), (280, 184, 40, "#57ab4f"), (200, 172, 50, "#62b858")])
    # One head, not single balls: the lines inside it go, small bumps stay.
    fill = '<path d="M112 172 C104 130 130 104 164 100 C190 88 214 88 238 100 C272 104 296 130 288 172 C280 196 120 196 112 172 Z" fill="#57ab4f"/>'
    bumps = "".join(f'<path d="M{x} {y} q12 -16 28 -6" stroke="#8fd07d" stroke-width="7" fill="none" stroke-linecap="round"/>' for x, y in
                    [(122, 124), (168, 98), (222, 106), (262, 138), (88, 172), (150, 148), (204, 140), (128, 186), (252, 182), (296, 168), (186, 184)])
    return shadow(200, 352, 96, 9) + stalk + back + front + fill + bumps + face(200, 292, 0.72) + sparkle(54, 90, 0.9) + sparkle(346, 76, 0.8, "#8fc3ea")


def sponge():
    """海綿: a yellow kitchen sponge with a green scrubbing layer, covered in soap bubbles."""
    out = [shadow(200, 330, 160, 10)]
    out.append('<g transform="rotate(-8 200 240)">'
               f'<path d="M70 200 L120 156 H336 L286 200 Z" fill="#6fbf5e" {LINE}/>'
               f'<path d="M70 200 H286 V226 H70 Z" fill="#5aa84c" {LINE}/>'
               f'<path d="M286 200 L336 156 V182 L286 226 Z" fill="#4f9643" {LINE}/>'
               + "".join(f'<path d="M{x} 170 l10 18" stroke="#8fd07d" stroke-width="4" stroke-linecap="round"/>' for x in range(120, 300, 22))
               + f'<path d="M70 226 H286 V316 H70 Z" fill="#ffd95a" {LINE}/>'
               f'<path d="M286 226 L336 182 V272 L286 316 Z" fill="#f2c13c" {LINE}/>'
               + "".join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * 0.8:.1f}" fill="#e9b52e"/>'
                         for x, y, r in [(96, 252, 7), (130, 280, 5), (160, 246, 6), (196, 290, 8), (230, 256, 5), (262, 290, 6), (110, 300, 4), (250, 240, 4), (310, 220, 5), (318, 262, 4)])
               + '</g>')
    bubbles = [(110, 130, 30), (160, 100, 22), (210, 128, 26), (262, 96, 34), (318, 120, 20), (70, 170, 16), (300, 60, 14), (190, 70, 12)]
    for x, y, r in bubbles:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" fill-opacity=".85" stroke="#9fc9ea" stroke-width="3.5"/>'
                   f'<path d="M{x - r * 0.5:.0f} {y - r * 0.1:.0f} q{r * 0.15:.0f} {-r * 0.4:.0f} {r * 0.45:.0f} {-r * 0.45:.0f}" stroke="#bfe0f6" stroke-width="4" fill="none" stroke-linecap="round"/>')
    return "".join(out)


def pirate():
    """海盜: a friendly pirate with an eye patch, a black tricorn hat with a gold coin badge and a striped shirt."""
    out = [shadow(200, 380, 140, 8)]
    out.append(f'<rect x="176" y="236" width="48" height="44" rx="12" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M64 380 C66 306 130 272 200 272 C270 272 334 306 336 380 Z" fill="#ffffff" {LINE}/>'
               + "".join(f'<path d="M{90 - (y - 300) * 0.2:.0f} {y} H{310 + (y - 300) * 0.2:.0f}" stroke="#e8504a" stroke-width="10"/>' for y in (300, 326, 352))
               + f'<path d="M64 380 C66 306 130 272 200 272 C270 272 334 306 336 380 Z" fill="none" {LINE}/>'
               f'<path d="M170 274 L200 300 L230 274" fill="#e8504a" {THIN}/>')
    out.append(f'<ellipse cx="144" cy="186" rx="12" ry="16" fill="{SKIN}" {LINE}/><ellipse cx="256" cy="186" rx="12" ry="16" fill="{SKIN}" {LINE}/>'
               f'<ellipse cx="200" cy="180" rx="58" ry="60" fill="{SKIN}" {LINE}/>'
               '<path d="M148 196 q-6 30 10 46 M252 196 q6 30 -10 46" fill="none" stroke="#5a3d2e" stroke-width="10" stroke-linecap="round"/>')
    # eyes: one eye, one patch
    out.append(f'<ellipse cx="178" cy="186" rx="7" ry="8.5" fill="{EYE}"/><circle cx="180" cy="183" r="2.5" fill="#fff"/>'
               f'<path d="M146 150 L252 214" stroke="#3a3236" stroke-width="5"/>'
               f'<path d="M206 174 h30 q4 0 4 4 q0 22 -19 22 q-19 0 -19 -22 q0 -4 4 -4 Z" fill="#3a3236" {THIN}/>'
               f'<ellipse cx="166" cy="204" rx="10" ry="6" fill="{BLUSH}" opacity=".75"/><ellipse cx="236" cy="210" rx="10" ry="6" fill="{BLUSH}" opacity=".75"/>'
               f'<path d="M184 212 q16 14 32 0" fill="none" stroke="{EYE}" stroke-width="4" stroke-linecap="round"/>')
    # tricorn hat
    out.append(f'<path d="M90 150 Q110 100 150 112 Q170 62 200 62 Q230 62 250 112 Q290 100 310 150 Q200 120 90 150 Z" fill="#3e3a46" {LINE}/>'
               '<path d="M98 146 Q200 118 302 146" fill="none" stroke="#f6c453" stroke-width="7" stroke-linecap="round"/>'
               f'<circle cx="200" cy="106" r="18" fill="#f6c453" {THIN}/>'
               f'<path d="M200 94 l4 8 l9 1 l-7 6 l2 9 l-8 -5 l-8 5 l2 -9 l-7 -6 l9 -1 Z" fill="#e8a83a"/>')
    return "".join(out) + sparkle(60, 90, 0.9) + sparkle(350, 70, 0.8)


def nurse():
    """護士: a friendly nurse in a white cap with a red cross, a pink uniform and a clipboard."""
    out = [shadow(200, 380, 140, 8)]
    out.append(f'<rect x="176" y="236" width="48" height="44" rx="12" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M64 380 C66 306 130 272 200 272 C270 272 334 306 336 380 Z" fill="#f9c6d6" {LINE}/>'
               f'<path d="M160 274 L200 306 L240 274 L236 290 L200 318 L164 290 Z" fill="#ffffff" {THIN}/>'
               f'<rect x="92" y="330" width="36" height="22" rx="6" fill="#ffffff" {THIN}/>')
    out.append(_head(200, 180, 1.0, "#5a3d2e", "bun"))
    out.append(f'<path d="M150 120 Q200 96 250 120 L240 150 Q200 136 160 150 Z" fill="#ffffff" {LINE}/>'
               '<path d="M194 112 h12 v-10 h0 M188 120 h24 M200 108 v24" stroke="#e8504a" stroke-width="7" stroke-linecap="round"/>')
    out.append('<g transform="rotate(8 270 316)">'
               f'<rect x="222" y="262" width="100" height="120" rx="8" fill="#c99a72" {LINE}/>'
               f'<rect x="232" y="278" width="80" height="96" rx="4" fill="#ffffff" {THIN}/>'
               f'<rect x="252" y="254" width="40" height="18" rx="5" fill="#9aa3b2" {THIN}/>'
               '<path d="M244 300 h56 M244 320 h44 M244 340 h52" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>'
               '</g>'
               f'<circle cx="236" cy="350" r="16" fill="{SKIN}" {LINE}/>')
    return "".join(out) + sparkle(60, 100, 0.9, "#f48f9b") + sparkle(340, 80, 0.8)


def painter():
    """畫家: a painter in a red beret holding a paint palette and a brush beside an easel with a picture."""
    out = [shadow(200, 380, 170, 8)]
    # easel
    out.append(f'<path d="M262 380 L300 90 M360 380 L316 90 M288 380 L308 120" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
               '<path d="M262 380 L300 90 M360 380 L316 90 M288 380 L308 120" stroke="#c99a72" stroke-width="7" stroke-linecap="round"/>'
               f'<rect x="236" y="96" width="146" height="150" rx="6" fill="#ffffff" {LINE}/>'
               '<circle cx="342" cy="132" r="18" fill="#ffd36b"/>'
               '<path d="M244 236 L284 170 L314 210 L334 186 L374 236 Z" fill="#8fd07d"/>'
               f'<rect x="246" y="244" width="130" height="12" rx="4" fill="#c99a72" {THIN}/>')
    # person
    out.append(f'<rect x="114" y="226" width="44" height="40" rx="12" fill="{SKIN}" {LINE}/>'
               f'<path d="M24 380 C26 310 80 260 136 260 C192 260 230 300 236 380 Z" fill="#8fc3ea" {LINE}/>'
               f'<path d="M120 262 L136 300 L152 262" fill="none" stroke="#f6c453" stroke-width="10" stroke-linecap="round"/>')
    out.append(_head(136, 176, 0.95, "#5a3d2e", "short"))
    out.append(f'<path d="M70 152 Q72 98 136 96 Q204 96 204 144 Q140 160 70 152 Z" fill="#e8504a" {LINE}/>'
               f'<path d="M136 94 q2 -16 12 -16" fill="none" stroke="#e8504a" stroke-width="8" stroke-linecap="round"/>')
    # brush hand reaching to canvas
    out.append(_outlined("M196 300 Q228 272 238 236", "#8fc3ea", 26)
               + f'<path d="M240 232 L282 176" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
               '<path d="M240 232 L282 176" stroke="#f6c453" stroke-width="6" stroke-linecap="round"/>'
               '<path d="M280 178 l14 -20 l6 6 Z" fill="#4a90d8" stroke="#8a6a55" stroke-width="3"/>'
               f'<circle cx="238" cy="234" r="15" fill="{SKIN}" {LINE}/>')
    # palette
    out.append(f'<path d="M30 316 C24 268 90 256 142 270 C182 280 186 316 160 330 C146 338 150 352 132 358 C80 372 36 352 30 316 Z" fill="#e8c08e" {LINE}/>'
               '<ellipse cx="146" cy="300" rx="11" ry="8" fill="#f8efe2" stroke="#8a6a55" stroke-width="3"/>'
               + "".join(f'<circle cx="{x}" cy="{y}" r="12" fill="{c}"/>' for x, y, c in [(60, 300, "#e8504a"), (92, 284, "#f6c453"), (124, 280, "#7cc36c"), (62, 334, "#4a90d8"), (98, 340, "#f48fb4")]))
    return "".join(out)


def _snow_dots():
    return "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#bcd7f5" stroke-width="2.5"/>'
                   for x, y, r in [(260, 60, 7), (320, 100, 5), (360, 50, 6), (290, 150, 4), (40, 50, 5), (120, 70, 4)])


def skiing():
    """滑雪: a child skiing down a snowy slope with skis and poles, snow spraying behind."""
    out = [f'<path d="M20 120 Q200 200 380 330 V372 H20 Z" fill="#eef6fc" {THIN}/>',
           '<path d="M60 170 Q200 236 340 330" fill="none" stroke="#cfe3f5" stroke-width="6" stroke-linecap="round"/>',
           _snow_dots()]
    # spray
    out.append("".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#bcd7f5" stroke-width="3"/>' for x, y, r in [(92, 206, 12), (70, 190, 9), (110, 186, 8), (60, 216, 6), (84, 170, 6)]))
    g = ['<g transform="translate(206,232) rotate(28)">']
    # skis
    g.append(f'<rect x="-110" y="52" width="220" height="12" rx="6" fill="#ec6b6b" {THIN}/><path d="M108 58 q16 0 18 -16" fill="none" stroke="#ec6b6b" stroke-width="10" stroke-linecap="round"/>'
             f'<rect x="-96" y="70" width="220" height="12" rx="6" fill="#ec6b6b" {THIN}/><path d="M122 76 q16 0 18 -16" fill="none" stroke="#ec6b6b" stroke-width="10" stroke-linecap="round"/>')
    # legs bent
    g.append(_outlined("M-14 20 L10 36 L-4 60", "#5a7fc0", 22) + _outlined("M10 20 L34 40 L22 72", "#4a6fae", 22))
    # poles
    g.append(f'<path d="M-50 -20 L-100 80 M40 -10 L-10 96" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
             '<path d="M-50 -20 L-100 80 M40 -10 L-10 96" stroke="#c7ccd6" stroke-width="4" stroke-linecap="round"/>')
    # body
    g.append(f'<rect x="-36" y="-52" width="70" height="80" rx="26" fill="#f6c453" {LINE}/>'
             '<path d="M-36 -20 H34" stroke="#ec6b6b" stroke-width="8"/>')
    g.append(_outlined("M-28 -36 Q-50 -20 -50 -16", "#f6c453", 20) + _outlined("M28 -36 Q44 -16 40 -10", "#f6c453", 20)
             + f'<circle cx="-50" cy="-16" r="10" fill="#ec6b6b" {THIN}/><circle cx="40" cy="-10" r="10" fill="#ec6b6b" {THIN}/>')
    g.append('</g>')
    head = (f'<circle cx="186" cy="146" r="40" fill="{SKIN}" {LINE}/>' + face(186, 154, 0.7, eye_gap=18)
            + f'<path d="M146 142 Q146 98 186 98 Q226 98 226 142 Z" fill="#8fc3ea" {LINE}/>'
            f'<circle cx="186" cy="92" r="12" fill="#ffffff" {THIN}/>'
            '<path d="M150 132 H222" stroke="#ffffff" stroke-width="6"/>'
            f'<path d="M156 182 Q186 196 216 182 L212 196 Q186 206 160 196 Z" fill="#ec6b6b" {THIN}/>')
    return "".join(out) + "".join(g) + head + sparkle(330, 120, 0.9, "#8fc3ea") + sparkle(60, 300, 0.7)


def conch():
    """海螺: a big spiral conch shell with knobby whorls and a pink flared opening."""
    out = [shadow(200, 340, 150, 10)]
    g = ['<g transform="translate(200,210) rotate(-28)">']
    g.append(f'<path d="M-170 0 L-100 -40 Q-40 -70 30 -76 Q120 -80 150 -20 Q170 30 120 70 Q60 100 -10 60 L-100 32 Z" fill="#f7dcb4" {LINE}/>')
    for x, h in [(-132, 10), (-96, 16), (-54, 22)]:
        g.append(f'<path d="M{x} {-h * 2.4:.0f} Q{x + 8} 0 {x} {h * 1.6:.0f}" fill="none" stroke="#d9a877" stroke-width="5" stroke-linecap="round"/>')
    for x, y in [(-20, -72), (20, -80), (60, -80), (100, -70)]:
        g.append(f'<path d="M{x - 14} {y + 8} L{x} {y - 22} L{x + 14} {y + 8} Z" fill="#f7dcb4" {THIN}/>')
    g.append('<path d="M-10 -40 Q60 -60 120 -30" fill="none" stroke="#e8b67a" stroke-width="10" stroke-linecap="round"/>'
             '<path d="M0 0 Q60 -16 120 4" fill="none" stroke="#e8b67a" stroke-width="10" stroke-linecap="round"/>')
    # flared pink lip
    g.append(f'<path d="M20 30 Q70 -6 140 -6 Q190 20 170 70 Q140 120 60 110 Q10 96 20 30 Z" fill="#f9b7c6" {LINE}/>'
             '<path d="M40 40 Q90 14 150 22 Q150 70 90 90 Q40 92 40 40 Z" fill="#f48fa8"/>'
             '<path d="M60 52 Q100 34 132 38" fill="none" stroke="#fde2ea" stroke-width="7" stroke-linecap="round"/>')
    g.append('</g>')
    return "".join(out) + "".join(g) + sparkle(70, 90, 0.9) + sparkle(340, 300, 0.8, "#8fc3ea")


def _flower(x, y, r, col, center="#ffd36b"):
    petals = "".join(f'<circle cx="{x + r * math.cos(math.radians(a)):.1f}" cy="{y + r * math.sin(math.radians(a)):.1f}" r="{r * 0.75:.1f}" fill="{col}" stroke="#8a6a55" stroke-width="2.5"/>'
                     for a in range(0, 360, 72))
    return petals + f'<circle cx="{x}" cy="{y}" r="{r * 0.6:.1f}" fill="{center}" stroke="#8a6a55" stroke-width="2.5"/>'


def _tulip(x, y, col):
    return (f'<path d="M{x} {y + 50} V{y}" stroke="#6fae5e" stroke-width="5"/>'
            f'<path d="M{x - 14} {y - 4} V{y - 24} l7 8 l7 -10 l7 10 l7 -8 V{y - 4} Q{x} {y + 8} {x - 14} {y - 4} Z" fill="{col}" stroke="#8a6a55" stroke-width="3"/>')


def garden():
    """花園: a flower garden: beds full of colourful flowers along a stepping-stone path, behind a white picket fence."""
    out = [f'<rect x="20" y="120" width="360" height="250" rx="30" fill="#c8e8b2" {THIN}/>']
    # fence
    for x in range(34, 372, 30):
        out.append(f'<path d="M{x} 166 V112 l11 -14 l11 14 V166 Z" fill="#ffffff" {THIN}/>')
    out.append(f'<rect x="24" y="118" width="352" height="10" rx="3" fill="#ffffff" {THIN}/><rect x="24" y="146" width="352" height="10" rx="3" fill="#ffffff" {THIN}/>')
    # path
    out.append(f'<path d="M168 370 Q186 260 196 170 H214 Q226 260 240 370 Z" fill="#f4dfb6" {THIN}/>'
               + "".join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#e2c995" {THIN}/>' for x, y, rx, ry in [(204, 190, 10, 6), (206, 230, 14, 7), (208, 280, 18, 9), (204, 336, 22, 11)]))
    # beds
    for bx in (30, 252):
        out.append(f'<rect x="{bx}" y="176" width="118" height="180" rx="22" fill="#a8683f" {THIN}/>')
    cols = ["#f48f9b", "#ffd36b", "#b9a3e8", "#ffffff", "#f7a07a"]
    k = 0
    for bx in (54, 276):
        for row, y in enumerate((210, 262, 314)):
            for i in range(3):
                x = bx + i * 36 + (row % 2) * 6
                if (k + row) % 3 == 0:
                    out.append(_tulip(x, y, ["#e8504a", "#f48f9b", "#ffd36b"][k % 3]))
                else:
                    out.append(f'<path d="M{x} {y + 40} V{y}" stroke="#6fae5e" stroke-width="5"/>' + _flower(x, y, 11, cols[k % len(cols)]))
                k += 1
    out.append(_butterfly(116, 70, 0.55) + _butterfly(300, 74, 0.45))
    return shadow(200, 372, 170, 8) + "".join(out)


def pepper():
    """胡椒: a pepper shaker full of black ground pepper, sprinkling black specks, with peppercorns spilled."""
    out = [shadow(200, 362, 150, 9)]
    g = ['<g transform="translate(200,190) rotate(-30)">']
    g.append(f'<path d="M-62 -40 Q-66 -70 -40 -76 H40 Q66 -70 62 -40 L66 120 Q66 142 44 142 H-44 Q-66 142 -66 120 Z" fill="#eef7fd" {LINE}/>'
             f'<path d="M-60 0 H60 L64 120 Q64 140 44 140 H-44 Q-64 140 -64 120 Z" fill="#6b6266"/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#3b3236"/>' for x, y in [(-40, 20), (-10, 40), (20, 16), (44, 50), (-30, 80), (10, 100), (40, 112), (-48, 120)])
             + '<path d="M-44 -30 V100" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/>'
             f'<path d="M-46 -74 Q-50 -130 0 -132 Q50 -130 46 -74 Z" fill="#3e3a46" {LINE}/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="4" fill="#bfc5d0"/>' for x, y in [(-16, -112), (0, -118), (16, -112), (-8, -98), (8, -98)])
             + f'<rect x="-54" y="-82" width="108" height="16" rx="6" fill="#2e2a34" {THIN}/>')
    g.append('</g>')
    specks = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#3b3236"/>'
                     for x, y, r in [(88, 70, 4), (70, 96, 3), (104, 104, 3.5), (58, 132, 4), (90, 140, 3), (74, 170, 3.5), (52, 190, 3), (96, 196, 4), (40, 240, 3), (70, 230, 3)])
    corns = ""
    for x, y in [(240, 330), (272, 336), (306, 326), (256, 312), (290, 312), (330, 340), (210, 344), (322, 306)]:
        corns += (f'<circle cx="{x}" cy="{y}" r="13" fill="#4a3f3c" {THIN}/>'
                  f'<path d="M{x - 6} {y - 2} q6 -6 12 0 M{x - 4} {y + 5} q5 -4 9 0" fill="none" stroke="#7a6a64" stroke-width="2.5" stroke-linecap="round"/>')
    return "".join(out) + "".join(g) + specks + corns + sparkle(350, 80, 0.8)


def torch():
    """火把: a wooden torch with cloth wrapped round its top and a big bright flame."""
    out = [shadow(200, 372, 60, 8)]
    out.append(_outlined("M200 360 L200 200", "#c48a5a", 30)
               + '<path d="M192 350 L192 214" stroke="#dca878" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<path d="M160 160 H240 L230 220 Q200 232 170 220 Z" fill="#a8683f" {LINE}/>'
               '<path d="M166 180 Q200 194 236 180 M168 200 Q200 214 232 200" fill="none" stroke="#7a4a35" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="M200 22 C232 70 286 92 272 140 C262 176 230 176 200 172 C170 176 138 176 128 140 C114 96 170 80 168 40 C186 60 190 76 200 22 Z" fill="#f2804a" {LINE}/>'
               '<path d="M200 70 C222 100 250 112 240 142 C232 162 214 162 200 160 C186 162 168 162 160 142 C152 116 184 106 184 84 C192 94 196 100 200 70 Z" fill="#ffc24d"/>'
               '<path d="M200 110 C212 126 222 134 216 150 C210 160 190 160 184 150 C180 138 194 132 200 110 Z" fill="#fff3a8"/>')
    out.append("".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffc24d"/>' for x, y, r in [(262, 60, 6), (138, 70, 5), (286, 100, 4), (118, 110, 4)]))
    return "".join(out) + sparkle(84, 230, 0.8) + sparkle(320, 250, 0.7, "#f48f9b")


ART = {
    "factory": factory,
    "blender": blender,
    "pot-lid": pot_lid,
    "melon-seeds": melon_seeds,
    "stick": stick,
    "paint-roller": paint_roller,
    "park": park,
    "barn": barn,
    "goji": goji,
    "toolbox": toolbox,
    "curry": curry,
    "toaster": toaster,
    "chewing-gum": chewing_gum,
    "roast-duck": roast_duck,
    "scientist": scientist,
    "light-switch": light_switch,
    "melodica": melodica,
    "armor": armor,
    "test-paper": test_paper,
    "megaphone": megaphone,
    "water-dispenser": water_dispenser,
    "can-opener": can_opener,
    "courier": courier,
    "carnation": carnation,
    "speedboat": speedboat,
    "roast-chicken": roast_chicken,
    "insects": insects,
    "beard": beard,
    "sea-turtle": sea_turtle,
    "turkey": turkey,
    "cauliflower": cauliflower,
    "broccoli": broccoli,
    "sponge": sponge,
    "pirate": pirate,
    "nurse": nurse,
    "painter": painter,
    "skiing": skiing,
    "conch": conch,
    "garden": garden,
    "pepper": pepper,
    "torch": torch,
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
