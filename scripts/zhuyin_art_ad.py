#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part ad.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_ad.py                  # every picture in this part
    python3 scripts/zhuyin_art_ad.py neon-sign        # one picture
    python3 scripts/zhuyin_art_ad.py --sheet out.png  # also a contact sheet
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


def _star_d(cx, cy, r_out, r_in, n=5, rot=0.0):
    pts = []
    for i in range(n * 2):
        r = r_out if i % 2 == 0 else r_in
        a = math.radians(rot - 90 + i * 180 / n)
        pts.append(f"{cx + r * math.cos(a):.1f} {cy + r * math.sin(a):.1f}")
    return "M" + " L".join(pts) + " Z"


def _neon(d, color, core="#ffffff"):
    return (f'<path d="{d}" fill="none" stroke="{color}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" opacity=".22"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{core}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>')


# ---------- ㄋ ----------

def neon_sign():
    """霓虹燈: glowing pink heart, blue star and yellow wave tubes on a dark wall."""
    wall = (f'<rect x="28" y="44" width="344" height="306" rx="26" fill="#3b3d5c" {LINE}/>'
            '<path d="M44 110 H356 M44 180 H356 M44 250 H356 M44 320 H356 M120 44 V110 M260 44 V110 M190 110 V180 '
            'M80 180 V250 M300 180 V250 M170 250 V320 M330 250 V320" stroke="#47496b" stroke-width="4"/>')
    heart = ("M138 262 C84 226 70 176 102 160 C124 149 136 166 138 180 C140 166 152 149 174 160 "
             "C206 176 192 226 138 262 Z")
    star = _star_d(272, 176, 62, 28, rot=8)
    wave = "M78 306 q26 -22 52 0 t52 0 t52 0 t52 0 t52 0"
    clips = "".join(f'<rect x="{x - 7}" y="{y - 5}" width="14" height="10" rx="3" fill="#8a8fa3"/>'
                    for x, y in [(138, 258), (100, 162), (272, 118), (230, 222), (78, 306), (338, 306)])
    cord = f'<path d="M350 318 q14 20 -6 44" fill="none" stroke="#2a2b40" stroke-width="7" stroke-linecap="round"/>'
    return (shadow(200, 360, 160, 8) + wall + _neon(heart, "#ff6fb5", "#ffe0f0") + _neon(star, "#5fd8ff", "#e6fbff")
            + _neon(wave, "#ffe066", "#fffbe0") + clips + cord + sparkle(66, 84, 0.6, "#ff9fd0") + sparkle(340, 86, 0.6, "#9fe8ff"))


def ox_cart():
    """牛車: a brown ox in a wooden yoke pulling a two-wheeled wooden cart of hay."""
    out = [shadow(200, 352, 175, 10)]
    # cart bed + hay
    out.append(f'<path d="M222 186 q10 -40 44 -34 q16 -28 46 -12 q36 -6 46 28 q14 8 8 18 Z" fill="#f6d46b" {LINE}/>'
               '<path d="M250 170 l10 -14 M290 160 l6 -16 M326 172 l12 -12 M270 182 l-6 -14" stroke="#e0b440" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<rect x="214" y="186" width="160" height="66" rx="8" fill="#d39a5e" {LINE}/>'
               '<path d="M218 208 H370 M218 230 H370" stroke="#b37845" stroke-width="4"/>'
               '<path d="M256 190 V248 M300 190 V248 M344 190 V248" stroke="#b37845" stroke-width="4"/>')
    # shafts to yoke
    out.append(_outlined("M226 236 L112 200", "#c48a5a", 10))
    # ox legs
    for x, dx in [(104, -4), (128, 4), (176, -2), (198, 6)]:
        out.append(f'<path d="M{x} 262 L{x + dx} 334" stroke="{INK}" stroke-width="24" stroke-linecap="round"/>'
                   f'<path d="M{x} 262 L{x + dx} 334" stroke="#b87a4b" stroke-width="16" stroke-linecap="round"/>'
                   f'<rect x="{x + dx - 11}" y="328" width="22" height="14" rx="4" fill="#5a4436"/>')
    # ox body
    out.append(f'<ellipse cx="152" cy="236" rx="70" ry="46" fill="#c98d5a" {LINE}/>'
               '<ellipse cx="160" cy="258" rx="42" ry="18" fill="#e0ad7e"/>'
               f'<path d="M218 226 q22 10 16 60" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
               f'<ellipse cx="234" cy="292" rx="7" ry="11" fill="#5a4436"/>')
    # yoke over the neck
    out.append(f'<path d="M96 178 Q118 168 134 182 L130 200 Q114 190 98 198 Z" fill="#a8683f" {LINE}/>')
    # head facing us
    out.append(f'<path d="M48 162 q-26 -10 -24 -40 q14 22 34 24 Z" fill="#f6ecd8" {THIN}/>'
               f'<path d="M104 162 q26 -10 24 -40 q-14 22 -34 24 Z" fill="#f6ecd8" {THIN}/>'
               f'<ellipse cx="38" cy="182" rx="18" ry="10" fill="#c98d5a" {THIN} transform="rotate(-20 38 182)"/>'
               f'<ellipse cx="114" cy="182" rx="18" ry="10" fill="#c98d5a" {THIN} transform="rotate(20 114 182)"/>'
               f'<ellipse cx="76" cy="196" rx="40" ry="42" fill="#c98d5a" {LINE}/>'
               f'<ellipse cx="76" cy="222" rx="30" ry="18" fill="#f2c9a8" {THIN}/>'
               '<circle cx="66" cy="222" r="4" fill="#8a6a55"/><circle cx="86" cy="222" r="4" fill="#8a6a55"/>')
    out.append(f'<ellipse cx="62" cy="190" rx="5.5" ry="7" fill="{EYE}"/><ellipse cx="90" cy="190" rx="5.5" ry="7" fill="{EYE}"/>'
               '<circle cx="64" cy="187" r="2" fill="#fff"/><circle cx="92" cy="187" r="2" fill="#fff"/>')
    # wheel
    spokes = "".join(f'<path d="M300 296 L{300 + 46 * math.cos(math.radians(a)):.1f} {296 + 46 * math.sin(math.radians(a)):.1f}" stroke="#b37845" stroke-width="7"/>'
                     for a in range(0, 360, 45))
    out.append(f'<circle cx="300" cy="296" r="54" fill="none" stroke="{INK}" stroke-width="20"/>'
               '<circle cx="300" cy="296" r="54" fill="none" stroke="#c48a5a" stroke-width="12"/>' + spokes +
               f'<circle cx="300" cy="296" r="12" fill="#a8683f" {THIN}/>')
    return "".join(out)


def milkshake():
    """奶昔: a tall pink milkshake with whipped cream, a cherry and a striped straw."""
    out = [shadow(200, 356, 90, 9)]
    straw = "M226 140 L262 62 L304 40"
    out.append(_outlined(straw, "#ffffff", 14)
               + '<path d="M232 128 L240 110 M248 94 L256 76 M270 58 L284 50 M292 46 L300 42" stroke="#f48f9b" stroke-width="12"/>')
    out.append(f'<path d="M118 150 L146 296 Q150 312 166 312 H234 Q250 312 254 296 L282 150 Z" fill="#eef8fd" {LINE}/>'
               '<path d="M130 166 L152 290 Q156 300 168 300 H232 Q244 300 248 290 L270 166 Z" fill="#f7b3c8"/>'
               '<path d="M140 184 L158 280" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>'
               '<path d="M136 210 Q200 226 264 210" fill="none" stroke="#f59ab6" stroke-width="5"/>')
    out.append(f'<rect x="186" y="310" width="28" height="30" fill="#eef8fd" {THIN}/>'
               f'<ellipse cx="200" cy="344" rx="64" ry="13" fill="#eef8fd" {LINE}/>')
    out.append(f'<path d="M110 156 q-14 -26 14 -36 q-4 -30 30 -30 q8 -30 44 -26 q36 -6 44 26 q34 0 32 30 q26 10 12 36 Z" fill="#fffaf3" {LINE}/>'
               '<path d="M142 132 q30 10 58 -4 M176 104 q26 10 50 -4" fill="none" stroke="#efe2d6" stroke-width="5" stroke-linecap="round"/>')
    for x, y, c in [(140, 140, "#8fc3ea"), (172, 118, "#ffd36b"), (232, 124, "#a9dcc8"), (256, 144, "#f48f9b"), (206, 140, "#b9a3e8")]:
        out.append(f'<rect x="{x - 6}" y="{y - 2.5}" width="12" height="5" rx="2.5" fill="{c}" transform="rotate(30 {x} {y})"/>')
    out.append(f'<path d="M198 66 q4 -26 22 -34" fill="none" stroke="#6b8f4e" stroke-width="5" stroke-linecap="round"/>'
               f'<circle cx="196" cy="78" r="18" fill="#e8504a" {LINE}/><circle cx="190" cy="72" r="5" fill="#fff" opacity=".8"/>')
    out.append(face(200, 240, 0.8))
    return "".join(out) + sparkle(84, 250, 0.8) + sparkle(326, 210, 0.7, "#f48f9b")


def _lantern(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M0 -60 V-34" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="-16" y="-38" width="32" height="10" rx="3" fill="#f6c453" {THIN}/>'
            f'<ellipse cx="0" cy="0" rx="40" ry="32" fill="#e8504a" {LINE}/>'
            '<path d="M-16 -28 q-10 28 0 56 M16 -28 q10 28 0 56 M0 -31 V31" fill="none" stroke="#c63d38" stroke-width="3.5"/>'
            f'<rect x="-16" y="28" width="32" height="10" rx="3" fill="#f6c453" {THIN}/>'
            '<path d="M-8 40 V64 M0 40 V68 M8 40 V64" stroke="#f6c453" stroke-width="4" stroke-linecap="round"/>'
            '</g>')


def new_year_dinner():
    """年夜飯: a round red table full of dishes with a whole fish in the middle, red lanterns above."""
    out = [_lantern(66, 88, 0.95), _lantern(334, 88, 0.95)]
    out.append(shadow(200, 362, 160, 9))
    out.append(f'<path d="M34 238 L44 330 Q200 372 356 330 L366 238 Z" fill="#d8443f" {LINE}/>'
               '<path d="M60 330 q20 10 40 2 q20 10 40 4 q30 10 60 4 q30 8 60 0 q20 8 40 -2 q20 6 40 -4" fill="none" stroke="#f6c453" stroke-width="5"/>')
    out.append(f'<ellipse cx="200" cy="238" rx="168" ry="86" fill="#ec5b56" {LINE}/>'
               '<ellipse cx="200" cy="238" rx="150" ry="72" fill="none" stroke="#f6c453" stroke-width="4" stroke-dasharray="10 8"/>')
    # fish plate
    out.append(f'<ellipse cx="200" cy="236" rx="78" ry="34" fill="#ffffff" {LINE}/>'
               f'<path d="M140 236 q30 -30 90 -6 l26 -18 q-6 24 0 48 l-26 -18 q-60 24 -90 -6 Z" fill="#f6a05b" {LINE}/>'
               '<circle cx="160" cy="230" r="4.5" fill="#5a4436"/>'
               '<path d="M180 226 q6 10 0 20 M196 224 q6 12 0 24 M212 226 q6 10 0 20" fill="none" stroke="#e07f3c" stroke-width="3"/>'
               '<path d="M170 214 q20 -10 40 0" fill="none" stroke="#7cc36c" stroke-width="5" stroke-linecap="round"/>')
    # dumplings bowl
    out.append(f'<ellipse cx="96" cy="208" rx="44" ry="20" fill="#bcd7f5" {LINE}/>')
    for x, y in [(80, 202), (102, 198), (112, 208), (88, 212)]:
        out.append(f'<path d="M{x - 12} {y + 4} q12 -20 24 0 Z" fill="#fff8ec" {THIN}/>')
    # chicken plate
    out.append(f'<ellipse cx="306" cy="208" rx="44" ry="20" fill="#ffffff" {LINE}/>'
               f'<path d="M282 210 q4 -22 26 -20 q20 0 18 14 q-2 14 -22 12 Z" fill="#f2c27e" {THIN}/>'
               f'<path d="M318 202 l14 -8" stroke="{INK}" stroke-width="9" stroke-linecap="round"/><path d="M318 202 l14 -8" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/>')
    # soup bowl and orange plate
    out.append(f'<ellipse cx="108" cy="272" rx="40" ry="18" fill="#ffffff" {LINE}/>'
               '<ellipse cx="108" cy="272" rx="30" ry="11" fill="#f8d98a"/>'
               '<circle cx="98" cy="270" r="5" fill="#7cc36c"/><circle cx="116" cy="274" r="5" fill="#f48f9b"/>')
    out.append(f'<ellipse cx="292" cy="272" rx="40" ry="18" fill="#ffffff" {LINE}/>'
               + "".join(f'<circle cx="{x}" cy="{y}" r="11" fill="#f9a23c" {THIN}/>' for x, y in [(280, 268), (302, 266), (292, 276)]))
    # chopsticks
    out.append(f'<path d="M176 296 L226 300 M178 304 L228 306" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
               '<path d="M176 296 L226 300 M178 304 L228 306" stroke="#d39a5e" stroke-width="3" stroke-linecap="round"/>')
    return "".join(out) + sparkle(200, 70, 1.0) + sparkle(140, 110, 0.6, "#f48f9b") + sparkle(262, 112, 0.6, "#f48f9b")


def farm_field():
    """農田: neat green rice paddies in rows with dirt ridges and a small scarecrow."""
    out = [f'<circle cx="320" cy="78" r="30" fill="#ffd36b" {THIN}/>',
           f'<path d="M20 170 Q90 100 170 150 Q250 96 380 160 L380 176 H20 Z" fill="#bfe3a8" {THIN}/>']
    rows = [168, 206, 252, 306, 372]

    def edge(y, side):
        t = (y - 168) / (372 - 168)
        if side == "L":
            return 96 - 72 * t
        if side == "R":
            return 304 + 72 * t
        if side == "cl":
            return 194 - 14 * t
        return 206 + 14 * t

    out.append(f'<path d="M{edge(168, "L")} 168 L{edge(168, "R")} 168 L{edge(372, "R")} 372 L{edge(372, "L")} 372 Z" fill="#c99a72" {LINE}/>')
    for i in range(4):
        y0, y1 = rows[i] + 3, rows[i + 1] - 3
        for a, b in (("L", "cl"), ("cr", "R")):
            x00, x01 = edge(y0, a) + 6, edge(y0, b) - 3
            x10, x11 = edge(y1, a) + 6, edge(y1, b) - 3
            if a == "cr":
                x00, x10 = edge(y0, a) + 3, edge(y1, a) + 3
                x01, x11 = edge(y0, b) - 6, edge(y1, b) - 6
            out.append(f'<path d="M{x00:.1f} {y0} L{x01:.1f} {y0} L{x11:.1f} {y1} L{x10:.1f} {y1} Z" fill="#bfe8de"/>')
            n_r = 2 if i < 2 else 3
            sz = 4 + i * 2.2
            for r in range(n_r):
                ty = y0 + (y1 - y0) * (r + 0.7) / (n_r + 0.2)
                tl = (x00 + (x10 - x00) * (ty - y0) / (y1 - y0)) + 8
                tr = (x01 + (x11 - x01) * (ty - y0) / (y1 - y0)) - 8
                n = 4 + i
                for k in range(n):
                    tx = tl + (tr - tl) * (k + 0.5) / n
                    out.append(f'<path d="M{tx:.1f} {ty:.1f} l{-sz * .6:.1f} {-sz * 1.6:.1f} M{tx:.1f} {ty:.1f} l0 {-sz * 2:.1f} M{tx:.1f} {ty:.1f} l{sz * .6:.1f} {-sz * 1.6:.1f}" '
                               f'stroke="#5fae55" stroke-width="{2 + i * .7:.1f}" stroke-linecap="round"/>')
    # scarecrow
    sx, sy = 330, 206
    out.append(f'<path d="M{sx} {sy} V{sy + 96}" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
               f'<path d="M{sx} {sy} V{sy + 96}" stroke="#c48a5a" stroke-width="5" stroke-linecap="round"/>'
               f'<path d="M{sx - 38} {sy + 24} H{sx + 38}" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
               f'<path d="M{sx - 38} {sy + 24} H{sx + 38}" stroke="#c48a5a" stroke-width="5" stroke-linecap="round"/>'
               f'<path d="M{sx - 20} {sy + 16} H{sx + 20} L{sx + 16} {sy + 62} H{sx - 16} Z" fill="#e8504a" {THIN}/>'
               f'<circle cx="{sx}" cy="{sy - 4}" r="16" fill="#f6e0b5" {THIN}/>'
               f'<path d="M{sx - 26} {sy - 12} L{sx} {sy - 36} L{sx + 26} {sy - 12} Z" fill="#f2d48c" {THIN}/>'
               f'<circle cx="{sx - 6}" cy="{sy - 4}" r="2.5" fill="{EYE}"/><circle cx="{sx + 6}" cy="{sy - 4}" r="2.5" fill="{EYE}"/>')
    return "".join(out) + sparkle(70, 70, 0.7)


def corn_soup():
    """濃湯: a bowl of thick yellow corn cream soup with corn kernels, a spoon, and a corn cob beside."""
    out = [shadow(200, 352, 160, 9)]
    # spoon handle behind
    out.append(f'<path d="M262 200 L336 92" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
               '<path d="M262 200 L336 92" stroke="#ffffff" stroke-width="16" stroke-linecap="round"/>')
    out.append(f'<path d="M58 196 Q66 318 200 332 Q334 318 342 196 Z" fill="#ffffff" {LINE}/>'
               '<path d="M76 254 Q200 290 324 254" fill="none" stroke="#8fc3ea" stroke-width="7" stroke-linecap="round"/>'
               '<path d="M96 282 Q200 312 304 282" fill="none" stroke="#bcd7f5" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 14"/>')
    out.append(f'<ellipse cx="200" cy="196" rx="142" ry="40" fill="#ffffff" {LINE}/>'
               '<ellipse cx="200" cy="198" rx="126" ry="30" fill="#f8d461"/>'
               '<path d="M110 196 q40 -16 80 0 q40 16 80 0" fill="none" stroke="#fde79b" stroke-width="7" stroke-linecap="round"/>')
    for x, y in [(118, 204), (148, 190), (176, 210), (214, 190), (242, 208), (270, 196), (196, 200), (160, 214), (290, 206), (132, 186)]:
        out.append(f'<rect x="{x - 6}" y="{y - 5}" width="12" height="10" rx="4" fill="#f6b72e" stroke="#c98a1e" stroke-width="2"/>')
    for x, y in [(186, 186), (226, 214), (252, 188)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="3" fill="#6fae55"/>')
    # spoon bowl in soup
    out.append(f'<ellipse cx="258" cy="204" rx="26" ry="12" fill="#ffffff" {THIN} transform="rotate(-30 258 204)"/>'
               '<ellipse cx="258" cy="204" rx="17" ry="7" fill="#f8d461" transform="rotate(-30 258 204)"/>')
    # corn cob
    out.append('<g transform="translate(78,318) rotate(-30)">'
               f'<path d="M-12 -8 q-30 -20 -38 4 q22 -2 38 14 Z" fill="#8fd07d" {THIN}/>'
               f'<path d="M12 -8 q30 -20 38 4 q-22 -2 -38 14 Z" fill="#7cc36c" {THIN}/>'
               f'<rect x="-18" y="-74" width="36" height="76" rx="18" fill="#f8d461" {LINE}/>'
               '<path d="M-8 -64 V-6 M4 -66 V-6 M-16 -48 H16 M-18 -32 H18 M-18 -16 H18" stroke="#e0b440" stroke-width="3"/>'
               '</g>')
    out.append('<path d="M160 150 q-10 -14 0 -26 q10 -12 0 -26 M200 146 q-10 -14 0 -26 q10 -12 0 -26 M240 150 q-10 -14 0 -26 q10 -12 0 -26" '
               'fill="none" stroke="#d6c8bb" stroke-width="5" stroke-linecap="round"/>')
    return "".join(out) + sparkle(340, 280, 0.7)


def sticky_rice():
    """糯米: a wooden bowl heaped with glossy clumped sticky rice, a rice paddle pulling up a stretchy sticky lump."""
    out = [shadow(200, 350, 150, 9)]
    out.append(f'<path d="M64 214 Q72 320 200 334 Q328 320 336 214 Z" fill="#c98d5a" {LINE}/>'
               '<path d="M84 250 Q200 280 316 250" fill="none" stroke="#a8683f" stroke-width="5"/>'
               '<path d="M96 280 Q200 306 304 280" fill="none" stroke="#a8683f" stroke-width="5"/>')
    out.append(f'<path d="M70 216 Q74 150 130 140 Q160 106 206 116 Q260 104 286 140 Q332 152 330 216 Z" fill="#fbfaf4" {LINE}/>')
    grains = [(102, 196), (128, 176), (156, 158), (188, 146), (222, 150), (254, 160), (282, 180), (306, 200),
              (120, 206), (150, 192), (180, 176), (210, 172), (240, 184), (270, 200), (168, 206), (226, 206), (198, 198),
              (290, 150), (140, 146), (110, 168)]
    for i, (x, y) in enumerate(grains):
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="5" fill="#ffffff" stroke="#d9cbbd" stroke-width="2.5" transform="rotate({(i * 47) % 120 - 60} {x} {y})"/>')
    out.append('<path d="M110 160 q20 -20 50 -22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>')
    out.append(f'<path d="M64 214 Q200 232 336 214" fill="none" {LINE}/>')
    # paddle with stretchy rice
    out.append('<g transform="rotate(28 270 110)">'
               f'<rect x="258" y="-4" width="24" height="96" rx="10" fill="#f0d6ae" {LINE}/>'
               f'<ellipse cx="270" cy="112" rx="38" ry="46" fill="#f0d6ae" {LINE}/></g>')
    out.append(f'<path d="M224 110 q20 -14 42 -4 q10 18 -6 30 q-20 8 -36 -4 Q214 122 224 110 Z" fill="#fbfaf4" {THIN}/>'
               f'<path d="M226 134 Q216 152 222 176 M246 136 Q254 156 248 178 M236 138 Q234 158 236 174" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
               '<path d="M226 134 Q216 152 222 176 M246 136 Q254 156 248 178 M236 138 Q234 158 236 174" fill="none" stroke="#fbfaf4" stroke-width="5" stroke-linecap="round"/>')
    for x, y in [(234, 114), (252, 120), (240, 128)]:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="4" fill="#ffffff" stroke="#d9cbbd" stroke-width="2"/>')
    out.append(face(200, 256, 0.75))
    return "".join(out) + sparkle(92, 110, 0.8) + sparkle(330, 300, 0.6, "#f48f9b")


def ox_tongue_pastry():
    """牛舌餅: long flat golden oval pastries with a slit down the middle on a plate, one bitten to show flaky layers."""
    out = [shadow(200, 340, 165, 10)]
    out.append(f'<ellipse cx="200" cy="262" rx="178" ry="70" fill="#ffffff" {LINE}/>'
               '<ellipse cx="200" cy="262" rx="150" ry="54" fill="none" stroke="#bcd7f5" stroke-width="5"/>')
    bite = "q-16 12 -8 26 q-12 10 -2 22 q-10 12 6 22"

    def pastry(cx, cy, rot, cid=None):
        g = [f'<g transform="translate({cx},{cy}) rotate({rot})">']
        if cid:
            g.append(f'<defs><clipPath id="{cid}"><path d="M-150 -60 H100 {bite} L110 70 H-150 Z"/></clipPath></defs>'
                     f'<g clip-path="url(#{cid})">')
        g.append(f'<ellipse cx="0" cy="10" rx="128" ry="34" fill="#c98a3e" {LINE}/>')
        g.append(f'<ellipse cx="0" cy="0" rx="128" ry="34" fill="#efb760" {LINE}/>')
        g.append(f'<path d="M-56 0 H56" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
                 '<path d="M-54 0 H54" stroke="#b8742d" stroke-width="3" stroke-linecap="round"/>')
        g.append('<path d="M-100 -14 q40 -14 90 -14" fill="none" stroke="#fbd796" stroke-width="7" stroke-linecap="round"/>')
        g.append('<ellipse cx="60" cy="-12" rx="26" ry="7" fill="#e39f45" opacity=".6"/>')
        if cid:
            g.append(f'<path d="M100 -60 {bite} L100 -60 Z" fill="none"/>'
                     f'<path d="M100 -33 {bite}" fill="none" stroke="#fbe6bf" stroke-width="16" stroke-linejoin="round"/>'
                     f'<path d="M100 -33 {bite}" fill="none" {LINE}/></g>')
            g.append('<path d="M88 -18 q6 4 2 10 M86 4 q8 2 4 10 M92 22 q6 2 2 8" fill="none" stroke="#d89a4c" stroke-width="3" stroke-linecap="round"/>')
        g.append('</g>')
        return "".join(g)

    out.append(pastry(186, 226, -8))
    out.append(pastry(206, 286, -3, cid="otp-bite"))
    for x, y in [(338, 300), (350, 286), (330, 314)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="3.5" fill="#efb760" {THIN}/>')
    out.append(face(150, 288, 0.7))
    return "".join(out) + sparkle(352, 140, 0.9) + sparkle(52, 150, 0.7, "#f48f9b")


def burdock():
    """牛蒡: long thin brown burdock roots with leafy stubs, and a little dish of round slices."""
    out = [shadow(200, 352, 170, 9)]
    for x0, y0, x1, y1, col in [(60, 70, 300, 340, "#a8794f"), (110, 50, 330, 300, "#b88a5e"), (40, 120, 250, 352, "#9c6e46")]:
        d = f"M{x0} {y0} L{x1} {y1}"
        out.append(f'<path d="{d}" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
                   f'<path d="{d}" stroke="{col}" stroke-width="20" stroke-linecap="round"/>')
        L = math.hypot(x1 - x0, y1 - y0)
        ux, uy = (x1 - x0) / L, (y1 - y0) / L
        for k in range(1, 9):
            px, py = x0 + ux * L * k / 9, y0 + uy * L * k / 9
            out.append(f'<path d="M{px - uy * 8:.1f} {py + ux * 8:.1f} L{px + uy * 6:.1f} {py - ux * 6:.1f}" stroke="#7a5236" stroke-width="2.5" stroke-linecap="round"/>')
        out.append(f'<path d="M{x1:.0f} {y1:.0f} l{ux * 22 + 4:.1f} {uy * 22:.1f} M{x1:.0f} {y1:.0f} l{ux * 18 - 6:.1f} {uy * 18 + 6:.1f}" stroke="#7a5236" stroke-width="2.5" stroke-linecap="round"/>')
        out.append(f'<path d="M{x0} {y0} q-14 -22 -4 -40 q12 14 8 38 Z" fill="#7cc36c" {THIN}/>'
                   f'<path d="M{x0} {y0} q-26 -6 -34 -24 q22 -2 34 22 Z" fill="#8fd07d" {THIN}/>')
    out.append(f'<ellipse cx="296" cy="122" rx="66" ry="30" fill="#ffffff" {LINE}/>')
    for x, y in [(270, 116), (298, 108), (322, 120), (284, 130), (312, 134)]:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="15" ry="11" fill="#f3e6cf" stroke="#9c6e46" stroke-width="4"/>'
                   f'<circle cx="{x}" cy="{y}" r="3.5" fill="#d8c29e"/>')
    return "".join(out) + sparkle(360, 220, 0.7)


def dough_figurine():
    """捏麵人: three shiny dough figurines on bamboo sticks stuck in a straw stand: a girl, a piglet and a chick."""
    out = [shadow(200, 366, 140, 10), '<g transform="translate(0,30) translate(200,200) scale(1.25) translate(-200,-200)">']
    for x0, x1 in [(130, 118), (200, 200), (270, 284)]:
        out.append(f'<path d="M{x0} 304 L{x1} 200" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
                   f'<path d="M{x0} 304 L{x1} 200" stroke="#e8d3a0" stroke-width="5" stroke-linecap="round"/>')
    # girl (middle, tallest)
    g = ['<g transform="translate(200,0)">']
    g.append(f'<path d="M-34 200 Q-30 150 0 146 Q30 150 34 200 Z" fill="#e8504a" {LINE}/>'
             '<path d="M-30 186 H30" stroke="#f6c453" stroke-width="6"/>')
    g.append(f'<circle cx="-26" cy="72" r="14" fill="#3e3a44" {THIN}/><circle cx="26" cy="72" r="14" fill="#3e3a44" {THIN}/>'
             f'<circle cx="0" cy="110" r="38" fill="#fff0e0" {LINE}/>'
             f'<path d="M-38 104 Q-36 70 0 70 Q36 70 38 104 Q20 90 0 92 Q-20 90 -38 104 Z" fill="#3e3a44" {THIN}/>'
             '<circle cx="-26" cy="72" r="5" fill="#e8504a"/><circle cx="26" cy="72" r="5" fill="#e8504a"/>')
    g.append(face(0, 112, 0.62))
    g.append('</g>')
    out.append("".join(g))
    # piglet (left)
    out.append(f'<ellipse cx="114" cy="196" rx="40" ry="34" fill="#f9b7c6" {LINE}/>'
               f'<path d="M84 172 l-8 -24 l22 12 Z M144 172 l8 -24 l-22 12 Z" fill="#f9b7c6" {THIN}/>'
               f'<ellipse cx="114" cy="206" rx="15" ry="10" fill="#f48fa8" {THIN}/>'
               '<circle cx="109" cy="206" r="2.5" fill="#8a6a55"/><circle cx="119" cy="206" r="2.5" fill="#8a6a55"/>'
               f'<ellipse cx="102" cy="188" rx="4.5" ry="5.5" fill="{EYE}"/><ellipse cx="126" cy="188" rx="4.5" ry="5.5" fill="{EYE}"/>'
               '<path d="M96 174 q10 -10 22 -6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>')
    # chick (right)
    out.append(f'<ellipse cx="286" cy="194" rx="36" ry="36" fill="#ffd95a" {LINE}/>'
               f'<path d="M280 158 q-2 -16 8 -20 q0 12 4 18" fill="#ffd95a" {THIN}/>'
               f'<path d="M286 196 l14 6 l-14 6 Z" fill="#f6a05b" {THIN}/>'
               f'<ellipse cx="274" cy="186" rx="4.5" ry="5.5" fill="{EYE}"/><ellipse cx="300" cy="186" rx="4.5" ry="5.5" fill="{EYE}"/>'
               f'<path d="M256 204 q-14 4 -8 18 q10 -2 14 -10" fill="#f6c43a" {THIN}/>'
               '<circle cx="266" cy="200" r="5" fill="#f7a8a0" opacity=".8"/><circle cx="308" cy="200" r="5" fill="#f7a8a0" opacity=".8"/>'
               '<path d="M268 172 q8 -8 18 -6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>')
    out.append('</g>')
    out.append(f'<path d="M84 318 H316 L304 364 H96 Z" fill="#e9c77d" {LINE}/>'
               '<path d="M92 334 H310 M96 350 H306" stroke="#d2a94f" stroke-width="4"/>'
               '<path d="M110 320 l-4 -10 M150 320 l3 -12 M250 320 l-3 -11 M292 320 l5 -10" stroke="#d2a94f" stroke-width="4" stroke-linecap="round"/>')
    return "".join(out) + sparkle(56, 110, 0.9) + sparkle(346, 96, 0.8, "#8fc3ea") + sparkle(200, 30, 0.6, "#f48f9b")


# ---------- ㄌ ----------

def shooting_star():
    """流星: a smiling star streaking across a night sky with a long glowing tail."""
    out = ['<defs><clipPath id="ss-sky"><circle cx="200" cy="200" r="168"/></clipPath></defs>',
           f'<circle cx="200" cy="200" r="168" fill="#3b3f6b" {LINE}/>', '<g clip-path="url(#ss-sky)">',
           '<path d="M20 330 Q110 280 200 318 Q290 276 380 320 V380 H20 Z" fill="#2d3056"/>']
    for x, y, r in [(90, 90, 3), (130, 150, 2.5), (320, 260, 3), (250, 300, 2), (80, 230, 2.5), (170, 70, 2), (340, 180, 2)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff6d0"/>')
    out.append('</g>')
    # tail from lower left to the star
    sx, sy = 262, 132
    for w, c, o in [(46, "#ffe58a", ".35"), (30, "#ffd36b", ".7"), (14, "#fff6d0", "1")]:
        out.append(f'<path d="M{sx} {sy - w / 2} L58 {326 - 2} L{sx + w / 2} {sy + w / 2 + 6} Z" fill="{c}" opacity="{o}" stroke-linejoin="round"/>')
    out.append(f'<path d="{_star_d(sx, sy, 58, 27, rot=14)}" fill="#ffd36b" {LINE}/>')
    out.append(face(sx, sy + 4, 0.62, eye_gap=22))
    return "".join(out) + sparkle(110, 110, 0.7, "#fff6d0") + sparkle(316, 230, 0.6, "#fff6d0") + sparkle(356, 60, 0.8)


def _skate(x, y, s, col, dark):
    """One quad roller skate, toe to the right; x, y is the bottom of the heel wheel line."""
    g = [f'<g transform="translate({x},{y}) scale({s})">']
    g.append(f'<rect x="-8" y="-12" width="176" height="16" rx="6" fill="#c7ccd6" {LINE}/>')
    for wx in (22, 132):
        g.append(f'<circle cx="{wx}" cy="16" r="22" fill="#ffd36b" {LINE}/><circle cx="{wx}" cy="16" r="8" fill="#fff4c2" {THIN}/>')
    g.append(f'<ellipse cx="170" cy="-4" rx="14" ry="12" fill="#e8504a" {THIN}/>')
    g.append(f'<path d="M0 -12 V-150 Q0 -162 12 -162 H70 Q82 -162 82 -150 V-92 Q118 -82 150 -62 Q172 -46 168 -12 Z" fill="{col}" {LINE}/>')
    g.append(f'<path d="M0 -40 H168" stroke="#ffffff" stroke-width="8" opacity=".9"/>'
             f'<path d="M-2 -150 H84" stroke="{dark}" stroke-width="14" stroke-linecap="round"/>')
    for i in range(4):
        lx, ly = 72 + i * 18, -140 + i * 22 if i < 2 else -96 + (i - 2) * 14
        g.append(f'<path d="M{lx - 10} {ly - 6} L{lx + 10} {ly + 6} M{lx - 10} {ly + 6} L{lx + 10} {ly - 6}" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')
    g.append('<path d="M16 -130 V-60" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>')
    g.append('</g>')
    return "".join(g)


def roller_skates():
    """溜冰鞋: a pair of pink roller skates with yellow wheels and a red toe stop."""
    return (shadow(200, 358, 160, 10) + _skate(150, 290, 1.05, "#c6b4f0", "#a690e0")
            + _skate(64, 334, 1.05, "#f9a8c0", "#f07ea0") + sparkle(340, 80, 0.9) + sparkle(70, 70, 0.7, "#8fc3ea"))


def street_lamp():
    """路燈: a tall curved street lamp glowing at dusk over a paved sidewalk."""
    out = ['<defs><clipPath id="sl-sky"><circle cx="200" cy="190" r="160"/></clipPath></defs>',
           '<g clip-path="url(#sl-sky)"><rect x="0" y="0" width="400" height="400" fill="#c9b6ea"/>'
           '<rect x="0" y="170" width="400" height="300" fill="#f9c6b0"/><rect x="0" y="250" width="400" height="200" fill="#fde2b8"/>'
           '<circle cx="90" cy="270" r="40" fill="#ffb26b" opacity=".8"/></g>',
           f'<circle cx="200" cy="190" r="160" fill="none" {LINE}/>']
    out.append('<path d="M250 132 L330 330 H150 Z" fill="#fff3a8" opacity=".55"/>')
    out.append(f'<rect x="28" y="318" width="344" height="40" rx="10" fill="#d9d4cc" {LINE}/>'
               '<path d="M90 320 V356 M160 320 V356 M230 320 V356 M300 320 V356" stroke="#bcb5aa" stroke-width="4"/>')
    post = "M140 330 V96 Q140 60 180 60 Q232 60 246 98"
    out.append(_outlined(post, "#4f6b78", 14))
    out.append(f'<rect x="124" y="300" width="32" height="34" rx="6" fill="#4f6b78" {LINE}/>')
    out.append(f'<circle cx="250" cy="138" r="30" fill="#fff3a8" opacity=".7"/>'
               f'<path d="M222 104 H278 L266 130 H234 Z" fill="#4f6b78" {LINE}/>'
               f'<path d="M234 128 Q250 160 266 128 Z" fill="#ffe066" {THIN}/>'
               f'<circle cx="250" cy="98" r="7" fill="#4f6b78" {THIN}/>')
    return "".join(out) + sparkle(320, 70, 0.6, "#fff6d0") + sparkle(84, 100, 0.5, "#fff6d0")


def donkey():
    """驢子: a grey donkey with very long ears, a short spiky dark mane and a tufted tail."""
    grey, pale, dark = "#b9b6c4", "#ebe8f0", "#6c6878"
    out = [shadow(190, 352, 140, 10)]
    out.append(f'<path d="M92 204 q-30 20 -26 70" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
               f'<path d="M92 204 q-30 20 -26 70" fill="none" stroke="{grey}" stroke-width="6" stroke-linecap="round"/>'
               f'<path d="M66 266 q-12 14 -2 34 q14 -8 12 -34 Z" fill="{dark}" {THIN}/>')
    for x, dx in [(112, -2), (138, 4), (214, -4), (240, 4)]:
        out.append(f'<path d="M{x} 250 L{x + dx} 334" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
                   f'<path d="M{x} 250 L{x + dx} 334" stroke="{grey}" stroke-width="18" stroke-linecap="round"/>'
                   f'<rect x="{x + dx - 12}" y="326" width="24" height="16" rx="4" fill="{dark}"/>')
    out.append(f'<ellipse cx="176" cy="228" rx="90" ry="50" fill="{grey}" {LINE}/>'
               f'<ellipse cx="176" cy="254" rx="58" ry="20" fill="{pale}"/>')
    out.append(f'<path d="M230 210 Q250 150 272 126 L310 150 Q286 190 262 240 Z" fill="{grey}" {LINE}/>')
    out.append(f'<path d="M238 178 l-6 -12 l14 4 l-2 -14 l14 6 l0 -14 l14 8 l2 -14 l12 10 l6 -10" fill="{dark}" stroke="{dark}" stroke-width="6" stroke-linejoin="round"/>')
    # ears
    out.append(f'<path d="M276 110 Q252 50 262 30 Q284 56 292 104 Z" fill="{grey}" {LINE}/>'
               f'<path d="M272 92 Q264 60 266 46 Q278 66 282 92 Z" fill="#f4c6cf"/>'
               f'<path d="M298 106 Q306 44 326 30 Q326 64 312 110 Z" fill="{grey}" {LINE}/>'
               f'<path d="M304 92 Q312 60 320 48 Q320 70 312 94 Z" fill="#f4c6cf"/>')
    out.append(f'<path d="M262 128 Q290 92 320 118 L350 186 Q356 214 330 218 Q304 222 296 196 Z" fill="{grey}" {LINE}/>'
               f'<path d="M318 172 Q350 168 352 194 Q350 216 328 216 Q306 214 304 196 Q306 176 318 172 Z" fill="{pale}" {THIN}/>'
               '<circle cx="324" cy="190" r="3.5" fill="#6c6878"/><circle cx="340" cy="190" r="3.5" fill="#6c6878"/>'
               f'<path d="M318 204 q12 8 24 0" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>'
               f'<ellipse cx="300" cy="148" rx="6.5" ry="8" fill="{EYE}"/><circle cx="302" cy="145" r="2.5" fill="#fff"/>'
               f'<ellipse cx="290" cy="168" rx="10" ry="6" fill="{BLUSH}" opacity=".75"/>')
    return "".join(out) + sparkle(70, 90, 0.8) + sparkle(360, 290, 0.6, "#f48f9b")


def avocado():
    """酪梨: an avocado cut in half showing pale green flesh and a big brown pit, with a whole one behind."""
    out = [shadow(200, 352, 160, 10)]
    out.append(f'<path d="M262 64 Q306 60 318 110 Q330 150 346 200 Q368 290 290 318 Q214 330 214 250 Q218 190 236 150 Q244 70 262 64 Z" fill="#3f6b3a" {LINE}/>'
               '<path d="M246 120 q4 -30 20 -40" fill="none" stroke="#5e8a52" stroke-width="7" stroke-linecap="round"/>'
               + "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#56804a"/>' for x, y in [(280, 160), (300, 220), (260, 260), (320, 270), (290, 120)])
               + f'<path d="M262 64 q2 -14 10 -22" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<path d="M150 92 Q194 90 206 142 Q216 182 236 228 Q262 312 174 344 Q86 360 74 276 Q70 220 102 176 Q112 98 150 92 Z" fill="#2f5a2f" {LINE}/>'
               '<path d="M150 106 Q186 106 194 146 Q202 184 222 228 Q244 300 172 328 Q98 342 88 274 Q86 224 114 184 Q122 110 150 106 Z" fill="#d6ea8a"/>'
               '<path d="M150 124 Q178 126 184 156 Q190 190 206 228 Q222 288 170 310 Q112 322 104 272 Q104 228 128 192 Q134 128 150 124 Z" fill="#eef5b0"/>')
    out.append(f'<ellipse cx="160" cy="258" rx="40" ry="44" fill="#a8683f" {LINE}/>'
               '<ellipse cx="146" cy="242" rx="12" ry="16" fill="#c98a5a"/><circle cx="142" cy="236" r="5" fill="#fff" opacity=".6"/>')
    out.append(face(160, 166, 0.7))
    return "".join(out) + sparkle(70, 80, 0.8) + sparkle(352, 70, 0.7, "#a9dcc8")


def cable_car():
    """纜車: a red cable-car cabin hanging from a wire high above green mountains."""
    out = [f'<path d="M20 330 L110 196 L170 260 L250 150 L380 330 Z" fill="#a9d6a0" {LINE}/>',
           '<path d="M250 150 L226 186 L244 182 L256 196 L270 176 Z" fill="#ffffff"/>',
           f'<path d="M20 360 Q120 300 220 340 Q300 300 380 350 V372 H20 Z" fill="#7fc07a" {LINE}/>']
    for x, y in [(90, 306), (300, 318), (180, 330)]:
        out.append(f'<path d="M{x} {y} l-12 22 h24 Z" fill="#4f9a5a" {THIN}/>')
    out.append(f'<path d="M24 52 Q200 112 376 150" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<path d="M64 74 Q100 64 120 84" fill="none" stroke="{INK}" stroke-width="4"/>')
    # cabin
    cx = 208
    out.append(f'<circle cx="{cx - 10}" cy="100" r="9" fill="#c7ccd6" {THIN}/><circle cx="{cx + 14}" cy="106" r="9" fill="#c7ccd6" {THIN}/>'
               f'<rect x="{cx - 22}" y="104" width="44" height="14" rx="4" fill="#9aa0ad" {THIN}/>'
               f'<path d="M{cx} 118 V150" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><path d="M{cx} 118 V150" stroke="#9aa0ad" stroke-width="5"/>')
    out.append(f'<path d="M{cx - 64} 160 Q{cx - 64} 146 {cx - 50} 146 H{cx + 50} Q{cx + 64} 146 {cx + 64} 160 V246 Q{cx + 64} 262 {cx + 48} 262 H{cx - 48} Q{cx - 64} 262 {cx - 64} 246 Z" fill="#e8504a" {LINE}/>'
               f'<rect x="{cx - 52}" y="164" width="46" height="44" rx="8" fill="#cfeafb" {THIN}/>'
               f'<rect x="{cx + 6}" y="164" width="46" height="44" rx="8" fill="#cfeafb" {THIN}/>'
               f'<path d="M{cx - 44} 172 l14 -0 M{cx + 14} 172 l14 0" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
               f'<path d="M{cx - 64} 226 H{cx + 64}" stroke="#ffffff" stroke-width="7"/>')
    out.append(f'<path d="M312 60 q14 -18 34 -8 q18 -12 30 6 q-2 12 -16 12 h-40 q-14 0 -8 -10 Z" fill="#ffffff" {THIN}/>')
    return "".join(out) + sparkle(60, 130, 0.7)


def necktie():
    """領帶: one blue necktie with diagonal yellow stripes, on its own."""
    tie = "M170 98 L230 98 L262 300 L200 362 L138 300 Z"
    out = [shadow(200, 372, 70, 8), '<defs><clipPath id="nt-tie"><path d="' + tie + '"/></clipPath></defs>']
    out.append(f'<path d="{tie}" fill="#5b8fd6" {LINE}/>')
    out.append('<g clip-path="url(#nt-tie)">' + "".join(
        f'<path d="M100 {y} L300 {y - 90}" stroke="#ffd36b" stroke-width="14"/><path d="M100 {y + 22} L300 {y - 68}" stroke="#ffffff" stroke-width="5"/>'
        for y in range(150, 520, 70)) + '</g>')
    out.append(f'<path d="{tie}" fill="none" {LINE}/>')
    out.append(f'<path d="M160 40 H240 L226 104 H174 Z" fill="#4a7bc0" {LINE}/>'
               '<path d="M178 52 H222" stroke="#ffd36b" stroke-width="8" stroke-linecap="round"/>')
    return "".join(out) + sparkle(304, 150, 0.9) + sparkle(96, 230, 0.7, "#f48f9b")


def tornado():
    """龍捲風: a grey twisting funnel cloud reaching down from a dark cloud to the ground, with flying leaves."""
    out = [f'<path d="M20 330 Q200 300 380 330 V362 Q200 376 20 362 Z" fill="#bfe3a8" {LINE}/>']
    out.append(f'<path d="M40 92 q0 -40 46 -38 q20 -34 66 -24 q30 -26 74 -8 q40 -16 74 14 q46 0 42 44 q0 30 -40 30 H80 q-40 0 -40 -18 Z" fill="#8f94a3" {LINE}/>')
    layers = [(212, 122, 128), (204, 150, 108), (214, 176, 88), (198, 202, 72), (208, 228, 58), (194, 252, 46),
              (202, 276, 36), (190, 298, 26), (198, 318, 18)]
    for i, (x, y, rx) in enumerate(layers):
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{14 + rx * .06:.1f}" fill="{"#b3b7c3" if i % 2 else "#a3a8b6"}" {LINE}/>')
        out.append(f'<path d="M{x - rx * .6:.1f} {y - 2} q{rx * .5:.1f} -8 {rx:.1f} 0" fill="none" stroke="#d7dae2" stroke-width="4" stroke-linecap="round"/>')
    out.append('<path d="M150 330 q-40 -10 -50 10 M250 330 q40 -12 56 6" fill="none" stroke="#c9b08a" stroke-width="7" stroke-linecap="round"/>')
    for x, y, r in [(150, 322, 8), (246, 324, 9), (170, 336, 6), (230, 338, 6)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#d9c4a0" opacity=".9"/>')
    for x, y, a in [(80, 200, 30), (320, 230, -40), (300, 160, 70)]:
        out.append(f'<path d="M0 -12 Q12 0 0 12 Q-12 0 0 -12 Z" transform="translate({x},{y}) rotate({a})" fill="#7cc36c" {THIN}/>')
    out.append(f'<rect x="58" y="268" width="34" height="10" rx="2" fill="#c99a72" {THIN} transform="rotate(-24 75 273)"/>')
    out.append('<path d="M100 150 q-20 10 -30 30 M318 120 q20 14 26 36" fill="none" stroke="#c9ccd4" stroke-width="5" stroke-linecap="round"/>')
    return "".join(out)


def teacher():
    """老師: a smiling teacher with glasses and a hair bun, pointing a stick at a green chalkboard."""
    out = [f'<rect x="20" y="48" width="230" height="170" rx="12" fill="#c99a72" {LINE}/>',
           f'<rect x="34" y="62" width="202" height="142" rx="6" fill="#5f9e80" {THIN}/>',
           f'<rect x="60" y="218" width="150" height="10" rx="4" fill="#b37845" {THIN}/>']
    # chalk drawings: an apple and wavy lines
    out.append('<path d="M74 136 q-2 -30 22 -30 q8 0 12 6 q4 -6 12 -6 q24 0 22 30 q-4 30 -34 32 q-30 -2 -34 -32 Z" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>'
               '<path d="M108 106 q2 -12 10 -16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
               '<path d="M160 100 q12 -10 24 0 t24 0 M160 132 q12 -10 24 0 t24 0 M160 164 h40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>')
    tx = 286
    out.append(shadow(tx, 372, 84, 8))
    # skirt and legs
    out.append(f'<rect x="{tx - 26}" y="320" width="18" height="40" rx="6" fill="{SKIN}" {THIN}/><rect x="{tx + 8}" y="320" width="18" height="40" rx="6" fill="{SKIN}" {THIN}/>'
               f'<ellipse cx="{tx - 18}" cy="362" rx="16" ry="8" fill="#5a4436"/><ellipse cx="{tx + 18}" cy="362" rx="16" ry="8" fill="#5a4436"/>'
               f'<path d="M{tx - 46} 326 L{tx - 36} 268 H{tx + 36} L{tx + 46} 326 Z" fill="#5f6475" {LINE}/>')
    # body (cardigan)
    out.append(f'<path d="M{tx - 50} 284 Q{tx - 54} 210 {tx} 206 Q{tx + 54} 210 {tx + 50} 284 Z" fill="#f2a08f" {LINE}/>'
               f'<path d="M{tx - 14} 208 L{tx} 250 L{tx + 14} 208 Z" fill="#ffffff" {THIN}/>'
               + "".join(f'<circle cx="{tx + 6}" cy="{y}" r="4" fill="#fff"/>' for y in (258, 274)))
    # arm with pointer to the board
    out.append(f'<path d="M{tx - 40} 226 Q{tx - 70} 214 {tx - 84} 186" fill="none" stroke="{INK}" stroke-width="28" stroke-linecap="round"/>'
               f'<path d="M{tx - 40} 226 Q{tx - 70} 214 {tx - 84} 186" fill="none" stroke="#f2a08f" stroke-width="20" stroke-linecap="round"/>')
    out.append(f'<path d="M{tx - 86} 186 L148 120" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
               f'<path d="M{tx - 86} 186 L148 120" stroke="#e0b07a" stroke-width="5" stroke-linecap="round"/>'
               f'<circle cx="{tx - 88}" cy="184" r="14" fill="{SKIN}" {THIN}/>')
    out.append(f'<path d="M{tx + 40} 226 Q{tx + 56} 260 {tx + 40} 286" fill="none" stroke="{INK}" stroke-width="28" stroke-linecap="round"/>'
               f'<path d="M{tx + 40} 226 Q{tx + 56} 260 {tx + 40} 286" fill="none" stroke="#f2a08f" stroke-width="20" stroke-linecap="round"/>'
               f'<rect x="{tx + 22}" y="262" width="40" height="50" rx="5" fill="#8fc3ea" {THIN} transform="rotate(10 {tx + 42} 287)"/>')
    # head
    out.append(f'<circle cx="{tx}" cy="96" r="22" fill="#5a3d2e" {THIN}/>'
               f'<rect x="{tx - 12}" y="180" width="24" height="28" rx="8" fill="{SKIN}" {THIN}/>'
               f'<ellipse cx="{tx}" cy="150" rx="46" ry="46" fill="{SKIN}" {LINE}/>'
               f'<path d="M{tx - 46} 150 Q{tx - 48} 104 {tx} 104 Q{tx + 48} 104 {tx + 46} 150 Q{tx + 30} 126 {tx + 4} 124 Q{tx - 24} 122 {tx - 46} 150 Z" fill="#5a3d2e" {THIN}/>')
    out.append(face(tx, 156, 0.8, eye_gap=20))
    out.append(f'<circle cx="{tx - 16}" cy="156" r="14" fill="none" stroke="#5a4436" stroke-width="3.5"/>'
               f'<circle cx="{tx + 16}" cy="156" r="14" fill="none" stroke="#5a4436" stroke-width="3.5"/>'
               f'<path d="M{tx - 2} 154 h4" stroke="#5a4436" stroke-width="3.5"/>')
    return "".join(out) + sparkle(360, 70, 0.8)


def _chestnut(x, y, s=1.0, rot=0):
    return (f'<g transform="translate({x},{y}) rotate({rot}) scale({s})">'
            f'<path d="M0 -46 Q14 -40 30 -16 Q50 14 40 32 Q30 46 0 46 Q-30 46 -40 32 Q-50 14 -30 -16 Q-14 -40 0 -46 Z" fill="#8c4a2b" {LINE}/>'
            f'<path d="M-40 28 Q0 16 40 28 Q34 46 0 46 Q-34 46 -40 28 Z" fill="#e8d0a8" {THIN}/>'
            f'<path d="M0 -46 l0 -10" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M-18 -22 Q-26 -4 -22 12" fill="none" stroke="#c47a52" stroke-width="7" stroke-linecap="round"/>'
            '</g>')


def chestnut():
    """栗子: shiny brown chestnuts with pale bottoms, and one peeking out of an open green spiky husk."""
    out = [shadow(200, 350, 160, 10)]
    # husk
    hx, hy = 120, 170
    spikes = []
    for a in range(0, 360, 12):
        r1, r2 = 66, 92 + (a % 24) * .4
        ra = math.radians(a)
        spikes.append(f'M{hx + r1 * math.cos(ra):.1f} {hy + r1 * math.sin(ra):.1f} L{hx + r2 * math.cos(ra):.1f} {hy + r2 * math.sin(ra):.1f}')
    out.append(f'<path d="{" ".join(spikes)}" stroke="#6fae55" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<circle cx="{hx}" cy="{hy}" r="70" fill="#9fd08a" {LINE}/>'
               f'<path d="M{hx - 44} {hy - 26} Q{hx} {hy - 60} {hx + 44} {hy - 26} Q{hx + 40} {hy + 40} {hx} {hy + 44} Q{hx - 40} {hy + 40} {hx - 44} {hy - 26} Z" fill="#f3e6c4" {THIN}/>')
    out.append(_chestnut(hx, hy + 6, 0.8))
    out.append(_chestnut(222, 270, 1.15, -8) + _chestnut(318, 252, 1.0, 14) + _chestnut(282, 150, 0.9, 6))
    out.append(face(222, 276, 0.7))
    return "".join(out) + sparkle(340, 70, 0.8) + sparkle(60, 300, 0.6, "#f48f9b")


def _egg_half(x, y, s=1.0, rot=0):
    return (f'<g transform="translate({x},{y}) rotate({rot}) scale({s})">'
            f'<ellipse cx="0" cy="6" rx="70" ry="46" fill="#7a4424" {LINE}/>'
            f'<ellipse cx="0" cy="0" rx="70" ry="46" fill="#9a5a2e" {LINE}/>'
            '<ellipse cx="0" cy="0" rx="58" ry="36" fill="#e9c89a"/>'
            '<ellipse cx="0" cy="0" rx="50" ry="30" fill="#fbf1e0"/>'
            f'<circle cx="4" cy="2" r="22" fill="#f4a93a" {THIN}/>'
            '<circle cx="-2" cy="-4" r="7" fill="#ffd27a"/>'
            '</g>')


def braised_egg():
    """滷蛋: a dark-brown braised egg cut in half on a small plate with brown sauce and a star anise."""
    out = [shadow(200, 348, 160, 10)]
    out.append(f'<ellipse cx="200" cy="262" rx="176" ry="74" fill="#ffffff" {LINE}/>'
               '<ellipse cx="200" cy="262" rx="150" ry="58" fill="none" stroke="#bcd7f5" stroke-width="6"/>'
               '<path d="M90 268 q30 -24 80 -14 q60 -16 120 6 q30 16 -10 30 q-70 20 -150 6 q-50 -10 -40 -28 Z" fill="#b5703a" opacity=".55"/>')
    # whole egg behind
    out.append(f'<path d="M262 116 Q306 118 316 186 Q322 246 270 250 Q218 250 220 190 Q224 118 262 116 Z" fill="#8e5028" {LINE}/>'
               '<path d="M242 150 q8 -20 22 -22" fill="none" stroke="#c48250" stroke-width="7" stroke-linecap="round"/>')
    out.append(_egg_half(142, 240, 1.0, -8) + _egg_half(244, 276, 0.95, 6))
    out.append(f'<path d="{_star_d(330, 300, 26, 10, n=8, rot=10)}" fill="#8a4a2b" {THIN}/>'
               '<circle cx="330" cy="300" r="5" fill="#c47a52"/>')
    return "".join(out) + sparkle(70, 110, 0.8) + sparkle(352, 100, 0.6, "#f48f9b")


def shower_head():
    """蓮蓬頭: a round shower head on a wall of tiles spraying lines of water and drops."""
    out = ['<defs><clipPath id="sh-wall"><rect x="30" y="34" width="340" height="332" rx="26"/></clipPath></defs>',
           f'<rect x="30" y="34" width="340" height="332" rx="26" fill="#e4f2fb" {LINE}/>',
           '<g clip-path="url(#sh-wall)">' + "".join(f'<path d="M{x} 34 V366" stroke="#cbe2f2" stroke-width="4"/>' for x in range(86, 370, 56))
           + "".join(f'<path d="M30 {y} H370" stroke="#cbe2f2" stroke-width="4"/>' for y in range(90, 366, 56)) + '</g>']
    # water
    for i, (x0, x1) in enumerate([(206, 150), (224, 186), (242, 222), (260, 258), (278, 294), (296, 330)]):
        out.append(f'<path d="M{x0} 150 L{x1} 330" stroke="#7fc4ee" stroke-width="6" stroke-linecap="round" stroke-dasharray="{26 + i * 3} 14"/>')
    for x, y in [(150, 350), (200, 344), (250, 352), (306, 346), (340, 334)]:
        out.append(f'<path d="M{x} {y - 12} Q{x + 8} {y} {x} {y + 6} Q{x - 8} {y} {x} {y - 12} Z" fill="#8fd0f5" {THIN}/>')
    # pipe and head
    out.append(_outlined("M70 34 V80 Q70 96 86 96 H200 Q226 96 236 116", "#c7ccd6", 16))
    out.append(f'<rect x="60" y="70" width="22" height="34" rx="6" fill="#aeb4c0" {THIN}/>')
    out.append(f'<g transform="rotate(-24 252 136)"><path d="M232 112 L272 112 L300 146 H204 Z" fill="#c7ccd6" {LINE}/>'
               f'<ellipse cx="252" cy="148" rx="56" ry="14" fill="#aeb4c0" {LINE}/>'
               + "".join(f'<circle cx="{x}" cy="148" r="3.2" fill="#6c7280"/>' for x in range(214, 292, 13)) + '</g>')
    out.append('<path d="M218 116 L246 106" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>')
    for x, y, r in [(80, 300, 12), (104, 330, 8), (330, 90, 10)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#bcd7f5" stroke-width="3"/>')
    return "".join(out)


def juice_box():
    """鋁箔包: a small boxed drink with a bendy straw poked into its top."""
    out = [shadow(210, 352, 110, 10)]
    out.append(_outlined("M246 104 L252 52 Q254 40 266 38 L300 34", "#f48f9b", 12))
    out.append(f'<path d="M126 104 L166 84 H314 L274 104 Z" fill="#dff0fb" {LINE}/>'
               f'<path d="M274 104 L314 84 V316 L274 342 Z" fill="#7fb4e6" {LINE}/>'
               f'<rect x="126" y="104" width="148" height="238" fill="#a9d1f3" {LINE}/>'
               f'<path d="M126 210 Q164 190 200 210 T274 206 V342 H126 Z" fill="#ffffff" {THIN}/>'
               f'<path d="M274 206 Q296 196 314 204 V316 L274 342 Z" fill="#e4eef7" {THIN}/>'
               f'<path d="M140 92 l22 -6 M296 96 l10 -6" stroke="{INK}" stroke-width="3"/>'
               '<ellipse cx="246" cy="98" rx="9" ry="4" fill="#5a4436"/>'
               '<path d="M140 124 V190" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>')
    out.append(face(200, 262, 0.9))
    out.append(f'<path d="M150 312 H250" stroke="#bcd7f5" stroke-width="6" stroke-linecap="round"/>')
    return "".join(out) + sparkle(84, 150, 0.8) + sparkle(346, 200, 0.7, "#f48f9b")


def asparagus():
    """蘆筍: a bundle of green asparagus spears with pointy scaly tips, tied with a purple band."""
    out = [shadow(200, 356, 110, 10)]
    spears = [(-30, -12), (-18, -6), (-6, -2), (6, 2), (18, 7), (30, 12), (0, 0)]
    for dx, ang in spears:
        g = f'<g transform="translate({200 + dx},340) rotate({ang})">'
        g += f'<path d="M-11 0 V-230 Q-11 -270 0 -284 Q11 -270 11 -230 V0 Z" fill="#7cc36c" {LINE}/>'
        g += '<path d="M-11 -40 V0 H11 V-40 Z" fill="#e4efc8"/>'
        g += f'<path d="M-11 0 V-230 Q-11 -270 0 -284 Q11 -270 11 -230 V0 Z" fill="none" {LINE}/>'
        g += '<path d="M-10 -246 L0 -236 L10 -246 M-10 -262 L0 -254 L10 -262 M-8 -200 L0 -192 M8 -160 L0 -152 M-8 -120 L0 -112" fill="none" stroke="#4f9a4a" stroke-width="3" stroke-linecap="round"/>'
        g += '<path d="M-3 -220 V-60" stroke="#b6e3a4" stroke-width="4" stroke-linecap="round"/>'
        g += '</g>'
        out.append(g)
    out.append(f'<path d="M150 236 Q200 254 252 236 L254 256 Q200 274 148 256 Z" fill="#b9a3e8" {LINE}/>')
    return "".join(out) + sparkle(96, 110, 0.8) + sparkle(312, 150, 0.7, "#f48f9b")


def screwdriver():
    """螺絲起子: one big screwdriver with a red-and-yellow handle and a steel shaft with a flat tip."""
    out = [shadow(200, 340, 150, 10), '<g transform="rotate(-38 200 200)">']
    out.append(f'<rect x="196" y="186" width="150" height="28" rx="6" fill="#c7ccd6" {LINE}/>'
               '<path d="M206 194 H336" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
               f'<path d="M344 186 L372 192 V208 L344 214 Z" fill="#aeb4c0" {LINE}/>')
    out.append(f'<path d="M30 200 Q30 160 70 158 H180 Q206 162 210 186 V214 Q206 238 180 242 H70 Q30 240 30 200 Z" fill="#e8504a" {LINE}/>'
               '<path d="M70 176 H186 M70 224 H186" stroke="#c63d38" stroke-width="7" stroke-linecap="round"/>'
               f'<path d="M100 158 V242 M150 158 V242" stroke="#ffd36b" stroke-width="14"/>'
               f'<path d="M30 200 Q30 160 70 158 H180 Q206 162 210 186 V214 Q206 238 180 242 H70 Q30 240 30 200 Z" fill="none" {LINE}/>'
               '<path d="M52 180 Q60 170 80 170" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>')
    out.append('</g>')
    return "".join(out) + sparkle(330, 300, 0.8) + sparkle(80, 90, 0.7, "#8fc3ea")


def tape_recorder():
    """錄音機: a cassette tape recorder with a handle, a speaker, a tape in its window and play/stop buttons."""
    out = [shadow(200, 340, 160, 10)]
    out.append(_outlined("M112 120 V92 Q112 72 132 72 H268 Q288 72 288 92 V120", "#9aa0ad", 12))
    keys = [(112, "#e8504a"), (156, "#c7ccd6"), (200, "#c7ccd6"), (244, "#c7ccd6"), (288, "#c7ccd6")]
    for x, c in keys:
        out.append(f'<rect x="{x - 18}" y="110" width="36" height="26" rx="5" fill="{c}" {THIN}/>')
    out.append('<circle cx="112" cy="122" r="6" fill="#fff"/>'
               '<path d="M150 115 L164 123 L150 131 Z" fill="#5a4436"/>'
               '<rect x="193" y="116" width="14" height="14" rx="2" fill="#5a4436"/>'
               '<path d="M236 115 L248 123 L236 131 Z M248 115 L260 123 L248 131 Z" fill="#5a4436"/>'
               '<path d="M294 115 L282 123 L294 131 Z M282 115 L270 123 L282 131 Z" fill="#5a4436" transform="translate(6 0)"/>')
    out.append(f'<rect x="40" y="132" width="320" height="196" rx="24" fill="#6f9fd6" {LINE}/>'
               '<path d="M60 150 H340" stroke="#a9c9ee" stroke-width="7" stroke-linecap="round"/>')
    out.append(f'<circle cx="120" cy="232" r="62" fill="#4d6f9c" {LINE}/>'
               + "".join(f'<circle cx="{120 + dx}" cy="{232 + dy}" r="5" fill="#2f4a70"/>'
                         for dx in range(-42, 43, 14) for dy in range(-42, 43, 14) if dx * dx + dy * dy < 46 * 46))
    out.append(f'<rect x="200" y="176" width="140" height="112" rx="12" fill="#2f4a70" {LINE}/>'
               f'<rect x="210" y="186" width="120" height="84" rx="8" fill="#f6efe2" {THIN}/>'
               f'<rect x="226" y="208" width="88" height="34" rx="16" fill="#5f6475" {THIN}/>')
    for cx in (246, 294):
        out.append(f'<circle cx="{cx}" cy="225" r="13" fill="#ffffff" {THIN}/>'
                   + "".join(f'<path d="M{cx} 225 L{cx + 9 * math.cos(math.radians(a)):.1f} {225 + 9 * math.sin(math.radians(a)):.1f}" stroke="#5a4436" stroke-width="3"/>' for a in range(0, 360, 60)))
    out.append('<path d="M222 256 H318" stroke="#f48f9b" stroke-width="6" stroke-linecap="round"/>'
               '<circle cx="230" cy="306" r="7" fill="#ffd36b"/><circle cx="254" cy="306" r="7" fill="#a9dcc8"/>')
    return "".join(out) + sparkle(352, 80, 0.8) + sparkle(46, 90, 0.7, "#f48f9b")


def antelope():
    """羚羊: a tan antelope with long ringed curved horns leaping over savanna grass."""
    tan, light = "#e2ad72", "#fff4e4"
    out = [f'<path d="M20 340 Q200 316 380 340 V366 H20 Z" fill="#e6d38a" {LINE}/>',
]
    for x in (60, 100, 150, 240, 290, 350):
        out.append(f'<path d="M{x} 340 l-6 -20 M{x} 340 l2 -24 M{x} 340 l8 -18" stroke="#c9a94a" stroke-width="4" stroke-linecap="round"/>')
    out.append(shadow(200, 346, 90, 8))
    # legs: front reaching forward, back pushing back
    for d, ex, ey in [("M234 200 L282 228 L276 266", 276, 266), ("M222 208 L262 242 L250 278", 250, 278),
                      ("M128 214 L90 250 L52 262", 52, 262), ("M142 222 L110 264 L80 292", 80, 292)]:
        out.append(_outlined(d, tan, 13) + f'<circle cx="{ex}" cy="{ey}" r="8" fill="#5a4436"/>')
    out.append(f'<path d="M98 196 l-24 -10 l10 18 Z" fill="{tan}" {THIN}/>')
    out.append(f'<ellipse cx="180" cy="196" rx="78" ry="38" fill="{tan}" {LINE} transform="rotate(-8 180 196)"/>'
               f'<path d="M112 206 Q180 220 248 194" fill="none" stroke="#8a5a36" stroke-width="7" stroke-linecap="round"/>'
               f'<path d="M120 214 Q180 236 244 206 Q220 232 180 234 Q140 234 120 214 Z" fill="{light}"/>')
    out.append(f'<path d="M234 178 Q250 140 270 116 L298 132 Q278 160 256 200 Z" fill="{tan}" {LINE}/>')
    # horns
    for dx in (0, 14):
        out.append(_outlined(f"M{270 + dx} 104 Q{256 + dx} 62 {276 + dx} 40 Q{292 + dx} 28 {288 + dx} 18", "#6b5040", 6))
    out.append(''.join(f'<path d="M{262 + i * 2} {88 - i * 10} h12 M{276 + i * 2} {88 - i * 10} h12" stroke="#c9b8a6" stroke-width="2.5"/>' for i in range(4)))
    out.append(f'<ellipse cx="262" cy="104" rx="10" ry="16" fill="{tan}" {THIN} transform="rotate(-40 262 104)"/>')
    out.append(f'<path d="M268 102 Q296 88 316 108 L330 132 Q332 146 318 146 L292 140 Q270 130 268 102 Z" fill="{tan}" {LINE}/>'
               f'<path d="M314 128 L330 132 Q332 146 318 146 L306 144 Z" fill="{light}"/>'
               f'<ellipse cx="296" cy="114" rx="5.5" ry="6.5" fill="{EYE}"/><circle cx="298" cy="112" r="2" fill="#fff"/>'
               '<circle cx="324" cy="136" r="3" fill="#5a4436"/>')
    return "".join(out) + sparkle(70, 80, 0.8) + sparkle(352, 70, 0.6, "#f48f9b")


def _plum(x, y, r=52):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#8e2f57" {LINE}/>'
            f'<path d="M{x + r * .15:.1f} {y - r * .95:.1f} Q{x + r * .45:.1f} {y} {x + r * .1:.1f} {y + r * .95:.1f}" fill="none" stroke="#6e2244" stroke-width="4"/>'
            f'<ellipse cx="{x - r * .4:.1f}" cy="{y - r * .3:.1f}" rx="{r * .22:.1f}" ry="{r * .32:.1f}" fill="#c06a8f" opacity=".8"/>'
            f'<circle cx="{x - r * .44:.1f}" cy="{y - r * .44:.1f}" r="{r * .08:.1f}" fill="#fff" opacity=".8"/>'
            f'<path d="M{x + r * .12:.1f} {y - r * .95:.1f} q2 -14 10 -20" fill="none" stroke="#7a5236" stroke-width="5" stroke-linecap="round"/>')


def plum():
    """李子: dark red-purple plums with a leaf, and one cut open to show yellow flesh and a pit."""
    out = [shadow(200, 350, 160, 10)]
    out.append(f'<path d="M150 90 Q196 40 250 60 Q214 110 150 90 Z" fill="#7cc36c" {LINE}/>'
               '<path d="M160 88 Q206 70 240 62" fill="none" stroke="#4f9a4a" stroke-width="3"/>')
    out.append(_plum(256, 172, 62) + _plum(146, 186, 60))
    # cut half
    out.append(f'<ellipse cx="226" cy="286" rx="78" ry="58" fill="#8e2f57" {LINE}/>'
               '<ellipse cx="226" cy="282" rx="68" ry="48" fill="#f7cc5a"/>'
               '<ellipse cx="226" cy="282" rx="68" ry="48" fill="none" stroke="#e9786a" stroke-width="7" opacity=".7"/>'
               f'<ellipse cx="230" cy="284" rx="22" ry="30" fill="#b5703a" {THIN} transform="rotate(20 230 284)"/>'
               '<path d="M222 268 q-4 12 2 26" fill="none" stroke="#8a5434" stroke-width="3" stroke-linecap="round"/>')
    return "".join(out) + sparkle(84, 300, 0.8) + sparkle(350, 90, 0.7, "#f48f9b")


def reeds():
    """蘆葦: tall reeds with fluffy feather-like plumes leaning in the wind beside water."""
    out = [f'<ellipse cx="200" cy="342" rx="182" ry="34" fill="#bfe3fb" {LINE}/>',
           '<path d="M70 346 q20 -8 40 0 M250 352 q20 -8 40 0 M160 334 q16 -6 32 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>']
    stalks = [(70, 340, 74, 176, -14), (120, 344, 130, 140, -8), (170, 340, 184, 120, -2), (220, 342, 236, 134, 4), (268, 340, 286, 156, 8), (314, 342, 330, 186, 14)]
    for x0, y0, x1, y1, lean in stalks:
        d = f"M{x0} {y0} Q{x0 + 4} {(y0 + y1) / 2} {x1} {y1}"
        out.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
                   f'<path d="{d}" fill="none" stroke="#9cbf6a" stroke-width="4" stroke-linecap="round"/>')
        my = (y0 + y1) / 2 + 10
        out.append(f'<path d="M{x0 + 2} {my} q34 -30 54 -16 q-30 4 -54 22 Z" fill="#a9cc76" {THIN}/>'
                   f'<path d="M{x0 + 2} {my + 50} q-34 -24 -50 -8 q28 2 50 14 Z" fill="#9cbf6a" {THIN}/>')
        # plume
        g = f'<g transform="translate({x1},{y1}) rotate({lean})">'
        g += f'<path d="M0 0 Q-36 -40 -10 -96 Q8 -118 26 -94 Q46 -46 0 0 Z" fill="#efe2c8" {THIN}/>'
        g += '<path d="M2 -6 Q4 -50 8 -100 M2 -20 l-12 -16 M4 -36 l-12 -14 M6 -52 l-10 -12 M4 -22 l12 -12 M6 -40 l12 -12" fill="none" stroke="#d6c3a0" stroke-width="2.5" stroke-linecap="round"/>'
        g += '</g>'
        out.append(g)
    return "".join(out)


# ---------- ㄍ ----------

def excavator():
    """怪手: a yellow excavator on crawler tracks with a long bent digging arm and a toothed bucket in a dirt pile."""
    yel, dark = "#f6c43a", "#d9a21e"
    out = [shadow(200, 350, 175, 10)]
    out.append(f'<path d="M262 340 Q300 268 372 290 L380 340 Z" fill="#c9905e" {LINE}/>'
               + "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="#a8683f"/>' for x, y in [(300, 320), (330, 300), (350, 324), (318, 334)]))
    # tracks
    out.append(f'<rect x="40" y="276" width="220" height="64" rx="32" fill="#5f6475" {LINE}/>'
               + "".join(f'<circle cx="{x}" cy="308" r="16" fill="#9aa0ad" {THIN}/><circle cx="{x}" cy="308" r="5" fill="#5f6475"/>' for x in (76, 126, 176, 226)))
    out.append(f'<rect x="120" y="262" width="80" height="18" rx="4" fill="#7d8394" {THIN}/>')
    # body + cab
    out.append(f'<path d="M50 262 V214 Q50 196 68 196 H232 Q250 196 250 214 V262 Z" fill="{yel}" {LINE}/>'
               '<path d="M66 230 H140" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
               f'<rect x="58" y="236" width="40" height="18" rx="4" fill="{dark}" {THIN}/>')
    out.append(f'<path d="M140 196 V128 Q140 116 152 116 H204 Q226 116 232 140 L244 196 Z" fill="{yel}" {LINE}/>'
               f'<path d="M154 186 V136 Q154 130 160 130 H200 Q214 130 218 144 L228 186 Z" fill="#cfeafb" {THIN}/>'
               '<path d="M166 176 L176 142" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>')
    # arm
    boom = "M236 214 Q268 110 306 84"
    out.append(_outlined(boom, yel, 26))
    out.append(_outlined("M306 84 L346 248", dark, 18))
    out.append(f'<path d="M258 168 L300 100" stroke="#c7ccd6" stroke-width="8" stroke-linecap="round"/>'
               f'<circle cx="306" cy="84" r="12" fill="#5f6475" {THIN}/><circle cx="240" cy="210" r="10" fill="#5f6475" {THIN}/>')
    out.append(f'<path d="M324 236 Q372 232 372 270 L366 300 L296 288 Q300 248 324 236 Z" fill="{dark}" {LINE}/>'
               '<path d="M304 290 l-4 12 l10 -10 M322 293 l-4 12 l10 -10 M340 296 l-4 12 l10 -10 M356 298 l-2 12 l8 -10" fill="#c7ccd6" stroke="#8a6a55" stroke-width="3" stroke-linejoin="round"/>'
               f'<circle cx="346" cy="248" r="9" fill="#5f6475" {THIN}/>')
    return "".join(out) + sparkle(70, 90, 0.8)


def king():
    """國王: a bearded king with a big gold crown, a red robe with white spotted fur and a sceptre, on a throne."""
    out = [shadow(200, 370, 150, 9)]
    # throne back
    out.append(f'<path d="M78 370 V120 Q78 60 200 52 Q322 60 322 120 V370 Z" fill="#7fb4e6" {LINE}/>'
               f'<path d="M98 360 V128 Q100 80 200 72 Q300 80 302 128 V360" fill="none" stroke="#f6c453" stroke-width="7"/>'
               f'<circle cx="200" cy="44" r="14" fill="#f6c453" {THIN}/>')
    # robe
    out.append(f'<path d="M80 370 Q92 250 200 236 Q308 250 320 370 Z" fill="#d8443f" {LINE}/>'
               f'<path d="M176 244 H224 V370 H176 Z" fill="#ffffff" {THIN}/>'
               + "".join(f'<path d="M{x} {y} l-3 8 l3 -2 l3 2 Z" fill="#3e3a44"/>' for x, y in [(190, 270), (210, 300), (190, 330), (210, 356)]))
    out.append(f'<path d="M106 256 Q200 300 294 256 Q300 236 280 232 Q200 262 120 232 Q100 236 106 256 Z" fill="#ffffff" {LINE}/>'
               + "".join(f'<path d="M{x} {y} l-3 8 l3 -2 l3 2 Z" fill="#3e3a44"/>' for x, y in [(130, 250), (170, 262), (230, 262), (270, 250)]))
    # sceptre
    out.append(f'<path d="M296 360 L322 140" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
               '<path d="M296 360 L322 140" stroke="#f6c453" stroke-width="7" stroke-linecap="round"/>'
               f'<circle cx="324" cy="128" r="20" fill="#f6c453" {LINE}/><circle cx="324" cy="128" r="8" fill="#e8504a"/>'
               f'<circle cx="300" cy="300" r="18" fill="{SKIN}" {THIN}/>')
    # head
    out.append(f'<ellipse cx="148" cy="168" rx="12" ry="16" fill="{SKIN}" {THIN}/><ellipse cx="252" cy="168" rx="12" ry="16" fill="{SKIN}" {THIN}/>'
               f'<ellipse cx="200" cy="164" rx="52" ry="56" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M150 176 Q150 252 200 262 Q250 252 250 176 Q240 196 226 194 Q212 210 200 204 Q188 210 174 194 Q160 196 150 176 Z" fill="#8a5a36" {LINE}/>'
               f'<path d="M178 196 Q190 188 200 196 Q210 188 222 196" fill="none" stroke="#8a5a36" stroke-width="9" stroke-linecap="round"/>'
               f'<path d="M190 214 Q200 222 210 214" fill="#e97a7a" stroke="{EYE}" stroke-width="3"/>')
    out.append(f'<ellipse cx="180" cy="160" rx="7" ry="8.5" fill="{EYE}"/><ellipse cx="220" cy="160" rx="7" ry="8.5" fill="{EYE}"/>'
               '<circle cx="182" cy="157" r="2.6" fill="#fff"/><circle cx="222" cy="157" r="2.6" fill="#fff"/>'
               f'<path d="M168 144 q12 -8 22 0 M210 144 q12 -8 22 0" fill="none" stroke="#8a5a36" stroke-width="5" stroke-linecap="round"/>')
    # crown
    out.append(f'<path d="M146 124 L140 64 L170 92 L200 52 L230 92 L260 64 L254 124 Z" fill="#f6c453" {LINE}/>'
               f'<rect x="144" y="112" width="112" height="20" rx="6" fill="#f2b93b" {LINE}/>'
               '<circle cx="174" cy="122" r="5" fill="#e8504a"/><circle cx="200" cy="122" r="5" fill="#5b8fd6"/><circle cx="226" cy="122" r="5" fill="#7cc36c"/>'
               f'<circle cx="140" cy="62" r="6" fill="#ffffff" {THIN}/><circle cx="200" cy="50" r="6" fill="#ffffff" {THIN}/><circle cx="260" cy="62" r="6" fill="#ffffff" {THIN}/>')
    return "".join(out) + sparkle(52, 80, 0.8) + sparkle(352, 70, 0.7)


def bullet_train():
    """高鐵: a sleek white high-speed train with a long pointed nose and an orange stripe, zooming on a raised track."""
    out = [f'<rect x="16" y="282" width="368" height="22" rx="4" fill="#c7ccd6" {LINE}/>']
    for x in (70, 200, 330):
        out.append(f'<path d="M{x - 24} 304 H{x + 24} L{x + 16} 370 H{x - 16} Z" fill="#dcdfe6" {LINE}/>')
    out.append(shadow(200, 278, 170, 6))
    body = "M20 168 Q20 150 40 150 H240 Q300 150 340 190 Q370 222 380 262 Q382 274 368 274 H40 Q20 274 20 254 Z"
    out.append(f'<path d="{body}" fill="#ffffff" {LINE}/>')
    out.append('<defs><clipPath id="bt-body"><path d="' + body + '"/></clipPath></defs><g clip-path="url(#bt-body)">'
               '<path d="M0 232 H300 Q350 232 390 252 V262 Q350 244 300 246 H0 Z" fill="#f38a3a"/>'
               '<path d="M0 252 H320 L390 268 V280 H0 Z" fill="#5f6475"/>'
               '</g>')
    out.append(f'<path d="M262 160 Q306 168 336 206 Q318 212 290 206 Q270 196 262 178 Z" fill="#3e4a63" {THIN}/>'
               '<path d="M278 172 Q300 178 314 194" stroke="#9fb6d6" stroke-width="5" stroke-linecap="round" fill="none"/>')
    out.append(f'<rect x="34" y="178" width="214" height="30" rx="10" fill="#3e4a63" {THIN}/>'
               + "".join(f'<path d="M{x} 182 V204" stroke="#ffffff" stroke-width="4"/>' for x in (76, 120, 164, 208))
               + '<path d="M44 186 h20 M90 186 h18" stroke="#9fb6d6" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<path d="{body}" fill="none" {LINE}/>')
    out.append(f'<circle cx="352" cy="248" r="6" fill="#fff3a8" {THIN}/>')
    out.append('<path d="M14 120 H80 M30 100 H120 M8 140 H50" stroke="#bcd7f5" stroke-width="6" stroke-linecap="round"/>')
    return "".join(out) + sparkle(330, 100, 0.9)


def dominoes():
    """骨牌: a curving row of white dominoes with black dots, the first ones toppling onto the next."""
    out = [shadow(200, 334, 180, 10)]
    pips = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, -1), (-1, 1), (1, 1)],
            5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 6: [(-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1)]}
    tiles = [(52, 58, 3, 5), (104, 44, 6, 2), (156, 30, 4, 1), (208, 16, 5, 3), (260, 0, 2, 6), (312, 0, 1, 4)]
    out.append('<g transform="translate(200,322) scale(1.18) translate(-200,-322) translate(-10,0)">')
    for x, ang, top, bot in tiles:
        g = f'<g transform="rotate({ang} {x + 44} 322)">'
        g += f'<rect x="{x}" y="196" width="44" height="126" rx="8" fill="#e8dccd" {LINE}/>'
        g += f'<rect x="{x - 8}" y="190" width="44" height="126" rx="8" fill="#fffdf8" {LINE}/>'
        g += f'<path d="M{x - 2} 253 H{x + 30}" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
        for n, cy in ((top, 222), (bot, 286)):
            for px, py in pips[n]:
                g += f'<circle cx="{x + 14 + px * 10}" cy="{cy + py * 14}" r="5" fill="#3e3a44"/>'
        g += '</g>'
        out.append(g)
    out.append('</g>')
    return "".join(out) + sparkle(340, 130, 0.9) + sparkle(250, 110, 0.6, "#f48f9b")


def golf_ball():
    """高爾夫球: a big white dimpled golf ball on a wooden tee in the grass, a golf club and a flag behind."""
    out = [f'<ellipse cx="200" cy="330" rx="180" ry="44" fill="#a9d89a" {LINE}/>',
           f'<ellipse cx="318" cy="306" rx="22" ry="7" fill="#5a7a4a"/>',
           f'<path d="M320 304 V150" stroke="{INK}" stroke-width="7" stroke-linecap="round"/><path d="M320 304 V150" stroke="#ffffff" stroke-width="3"/>',
           f'<path d="M322 150 L372 168 L322 186 Z" fill="#e8504a" {THIN}/>']
    # club
    out.append(f'<path d="M48 50 L118 262" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
               '<path d="M48 50 L118 262" stroke="#c7ccd6" stroke-width="7" stroke-linecap="round"/>'
               f'<path d="M42 30 L56 74" stroke="{INK}" stroke-width="20" stroke-linecap="round"/><path d="M42 30 L56 74" stroke="#3e3a44" stroke-width="12" stroke-linecap="round"/>'
               f'<path d="M104 250 Q118 248 146 266 Q160 280 140 290 L102 282 Q92 268 104 250 Z" fill="#aeb4c0" {LINE}/>')
    # tee
    out.append(f'<path d="M180 320 L196 262 H204 L220 320 Z" fill="#f2c27e" {THIN}/>'
               f'<ellipse cx="200" cy="262" rx="26" ry="7" fill="#f2c27e" {THIN}/>')
    out.append(f'<circle cx="200" cy="196" r="70" fill="#ffffff" {LINE}/>')
    for r, n, off in [(0, 1, 0), (22, 6, 0), (44, 12, 15), (60, 16, 0)]:
        for k in range(n):
            a = math.radians(off + k * 360 / n)
            x, y = 200 + r * math.cos(a), 196 + r * math.sin(a)
            rr = 6 - r / 20
            out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rr:.1f}" fill="#e3e6ec"/>')
    out.append('<path d="M156 156 Q170 140 192 136" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>')
    for x, y in [(240, 300), (260, 312), (150, 310)]:
        out.append(f'<path d="M{x} {y} l-4 -14 M{x} {y} l4 -12" stroke="#6fae55" stroke-width="3.5" stroke-linecap="round"/>')
    return "".join(out) + sparkle(290, 90, 0.8)


def cd():
    """光碟: a shiny silver disc with a rainbow sheen and a hole in the middle."""
    out = [shadow(200, 366, 130, 9)]
    disc = "M200 46 A150 150 0 1 1 199.9 46 Z M200 176 A22 22 0 1 0 200.1 176 Z"
    out.append(f'<path d="{disc}" fill="#e9edf3" fill-rule="evenodd" {LINE}/>')
    out.append('<defs><clipPath id="cd-disc"><path d="' + disc + '" clip-rule="evenodd"/></clipPath></defs><g clip-path="url(#cd-disc)">')
    for r, c, a0, a1 in [(130, "#f9b7c6", 200, 290), (112, "#ffe08a", 210, 300), (94, "#a9e5d6", 220, 310), (76, "#bcd7f5", 230, 320),
                         (130, "#bcd7f5", 20, 110), (112, "#a9e5d6", 30, 120), (94, "#ffe08a", 40, 130), (76, "#f9b7c6", 50, 140)]:
        x0, y0 = 200 + r * math.cos(math.radians(a0)), 196 + r * math.sin(math.radians(a0))
        x1, y1 = 200 + r * math.cos(math.radians(a1)), 196 + r * math.sin(math.radians(a1))
        out.append(f'<path d="M{x0:.1f} {y0:.1f} A{r} {r} 0 0 1 {x1:.1f} {y1:.1f}" fill="none" stroke="{c}" stroke-width="20" stroke-linecap="round"/>')
    out.append('<path d="M120 110 L170 170" stroke="#ffffff" stroke-width="16" stroke-linecap="round" opacity=".8"/>'
               '<path d="M230 226 L276 280" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".7"/></g>')
    out.append(f'<circle cx="200" cy="196" r="50" fill="none" stroke="#c9ccd6" stroke-width="3"/>'
               f'<circle cx="200" cy="196" r="38" fill="#f5f8fc" fill-opacity=".6"/>'
               f'<path d="{disc}" fill="none" {LINE}/>')
    return "".join(out) + sparkle(330, 70, 1.0) + sparkle(64, 320, 0.8, "#f48f9b") + sparkle(300, 300, 0.6, "#8fc3ea")


def bald_head():
    """光頭: a cheerful man with a completely bald, very shiny head that sparkles."""
    out = [shadow(200, 376, 120, 8)]
    out.append(f'<path d="M70 376 C74 316 130 292 200 292 C270 292 326 316 330 376 Z" fill="#7cc36c" {LINE}/>'
               f'<path d="M168 294 L200 330 L232 294" fill="#ffffff" {THIN}/>'
               f'<rect x="174" y="262" width="52" height="40" rx="12" fill="{SKIN}" {LINE}/>')
    out.append(f'<ellipse cx="104" cy="196" rx="20" ry="28" fill="{SKIN}" {LINE}/><ellipse cx="296" cy="196" rx="20" ry="28" fill="{SKIN}" {LINE}/>'
               f'<ellipse cx="200" cy="180" rx="100" ry="106" fill="{SKIN}" {LINE}/>')
    out.append('<ellipse cx="150" cy="110" rx="34" ry="18" fill="#ffffff" opacity=".85" transform="rotate(-30 150 110)"/>'
               '<ellipse cx="196" cy="88" rx="14" ry="8" fill="#ffffff" opacity=".85" transform="rotate(-10 196 88)"/>'
               '<path d="M124 150 Q120 126 132 110" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>')
    out.append(f'<path d="M150 170 q16 -12 32 0 M218 170 q16 -12 32 0" fill="none" stroke="#5a3d2e" stroke-width="7" stroke-linecap="round"/>')
    out.append(f'<ellipse cx="166" cy="194" rx="8" ry="10" fill="{EYE}"/><ellipse cx="234" cy="194" rx="8" ry="10" fill="{EYE}"/>'
               '<circle cx="169" cy="190" r="3" fill="#fff"/><circle cx="237" cy="190" r="3" fill="#fff"/>'
               f'<ellipse cx="146" cy="222" rx="13" ry="8" fill="{BLUSH}" opacity=".75"/><ellipse cx="254" cy="222" rx="13" ry="8" fill="{BLUSH}" opacity=".75"/>'
               f'<path d="M200 200 q-8 14 0 18" fill="none" stroke="#e0b090" stroke-width="4" stroke-linecap="round"/>'
               f'<path d="M168 232 Q200 270 232 232 Z" fill="#e97a7a" stroke="{EYE}" stroke-width="4" stroke-linejoin="round"/>'
               '<path d="M176 236 H224" stroke="#fff" stroke-width="6"/>')
    return ("".join(out) + sparkle(118, 64, 1.3, "#ffd36b") + sparkle(262, 52, 1.0, "#ffd36b") + sparkle(318, 112, 0.8, "#ffe9a0")
            + sparkle(70, 128, 0.7, "#ffe9a0"))


def barbell():
    """槓鈴: a long weightlifting bar with big round weight plates on both ends, on the floor."""
    out = [shadow(200, 300, 180, 12)]
    out.append(f'<rect x="20" y="190" width="360" height="20" rx="8" fill="#c7ccd6" {LINE}/>'
               '<path d="M140 196 H260" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>'
               '<path d="M150 192 V208 M170 192 V208 M230 192 V208 M250 192 V208" stroke="#9aa0ad" stroke-width="3"/>')
    for side in (-1, 1):
        for off, ry, rx, col in [(118, 104, 30, "#4a5f8f"), (90, 82, 26, "#e8504a"), (66, 60, 22, "#ffd36b")]:
            x = 200 + side * off
            out.append(f'<ellipse cx="{x}" cy="200" rx="{rx}" ry="{ry}" fill="{col}" {LINE}/>'
                       f'<ellipse cx="{x - side * 6}" cy="200" rx="{rx * .45:.1f}" ry="{ry * .7:.1f}" fill="#ffffff" opacity=".18"/>')
        x = 200 + side * 52
        out.append(f'<rect x="{x - 9}" y="178" width="18" height="44" rx="5" fill="#9aa0ad" {THIN}/>')
    out.append('<circle cx="200" cy="200" r="0" fill="none"/>')
    return "".join(out) + sparkle(200, 110, 1.0) + sparkle(200, 300, 0.7, "#8fc3ea")


def worker():
    """工人: a smiling construction worker in a yellow hard hat and orange safety vest, holding a big wrench beside a cone."""
    out = [shadow(200, 370, 150, 9)]
    # cone
    out.append(f'<path d="M300 360 L328 250 H342 L370 360 Z" fill="#f38a3a" {LINE}/>'
               '<path d="M316 300 H354 M310 330 H360" stroke="#ffffff" stroke-width="10"/>'
               f'<rect x="290" y="352" width="90" height="16" rx="4" fill="#f38a3a" {THIN}/>')
    tx = 180
    for x in (tx - 22, tx + 22):
        out.append(f'<rect x="{x - 16}" y="296" width="32" height="56" rx="8" fill="#5b7fb8" {THIN}/>'
                   f'<path d="M{x - 22} 368 Q{x - 22} 346 {x} 346 Q{x + 22} 346 {x + 22} 368 Z" fill="#8a5a36" {THIN}/>')
    out.append(f'<path d="M{tx - 56} 304 Q{tx - 60} 214 {tx} 208 Q{tx + 60} 214 {tx + 56} 304 Z" fill="#7fa8d8" {LINE}/>')
    out.append(f'<path d="M{tx - 54} 300 Q{tx - 58} 222 {tx - 20} 212 L{tx - 8} 300 Z" fill="#f7863a" {LINE}/>'
               f'<path d="M{tx + 54} 300 Q{tx + 58} 222 {tx + 20} 212 L{tx + 8} 300 Z" fill="#f7863a" {LINE}/>'
               f'<path d="M{tx - 50} 262 H{tx - 10} M{tx + 10} 262 H{tx + 50}" stroke="#fff6a8" stroke-width="9"/>')
    # arm with wrench
    out.append(f'<path d="M{tx + 44} 226 Q{tx + 80} 240 {tx + 92} 206" fill="none" stroke="{INK}" stroke-width="28" stroke-linecap="round"/>'
               f'<path d="M{tx + 44} 226 Q{tx + 80} 240 {tx + 92} 206" fill="none" stroke="#7fa8d8" stroke-width="20" stroke-linecap="round"/>')
    out.append(f'<g transform="rotate(20 {tx + 96} 160)"><rect x="{tx + 88}" y="120" width="18" height="96" rx="7" fill="#aeb4c0" {LINE}/>'
               f'<path d="M{tx + 76} 120 Q{tx + 76} 86 {tx + 97} 82 Q{tx + 118} 86 {tx + 118} 120 L{tx + 106} 120 L{tx + 106} 100 H{tx + 88} V120 Z" fill="#aeb4c0" {LINE}/></g>')
    out.append(f'<circle cx="{tx + 94}" cy="204" r="15" fill="{SKIN}" {THIN}/>')
    out.append(f'<path d="M{tx - 44} 226 Q{tx - 70} 260 {tx - 58} 290" fill="none" stroke="{INK}" stroke-width="28" stroke-linecap="round"/>'
               f'<path d="M{tx - 44} 226 Q{tx - 70} 260 {tx - 58} 290" fill="none" stroke="#7fa8d8" stroke-width="20" stroke-linecap="round"/>'
               f'<circle cx="{tx - 58}" cy="294" r="15" fill="{SKIN}" {THIN}/>')
    # head
    out.append(f'<rect x="{tx - 13}" y="186" width="26" height="26" rx="8" fill="{SKIN}" {THIN}/>'
               f'<ellipse cx="{tx}" cy="150" rx="50" ry="48" fill="{SKIN}" {LINE}/>')
    out.append(face(tx, 160, 0.85, eye_gap=20))
    out.append(f'<path d="M{tx - 60} 138 Q{tx - 64} 72 {tx} 70 Q{tx + 64} 72 {tx + 60} 138 Z" fill="#f6c43a" {LINE}/>'
               f'<rect x="{tx - 70}" y="130" width="140" height="16" rx="8" fill="#f2b23a" {LINE}/>'
               f'<path d="M{tx} 72 V128" stroke="#e0a42a" stroke-width="8"/>'
               f'<path d="M{tx - 40} 110 Q{tx - 40} 88 {tx - 22} 80" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>')
    return "".join(out) + sparkle(56, 90, 0.8)


ART = {
    "neon-sign": neon_sign,
    "ox-cart": ox_cart,
    "milkshake": milkshake,
    "new-year-dinner": new_year_dinner,
    "farm-field": farm_field,
    "corn-soup": corn_soup,
    "sticky-rice": sticky_rice,
    "ox-tongue-pastry": ox_tongue_pastry,
    "burdock": burdock,
    "dough-figurine": dough_figurine,
    "shooting-star": shooting_star,
    "roller-skates": roller_skates,
    "street-lamp": street_lamp,
    "donkey": donkey,
    "avocado": avocado,
    "cable-car": cable_car,
    "necktie": necktie,
    "tornado": tornado,
    "teacher": teacher,
    "chestnut": chestnut,
    "braised-egg": braised_egg,
    "shower-head": shower_head,
    "juice-box": juice_box,
    "asparagus": asparagus,
    "screwdriver": screwdriver,
    "tape-recorder": tape_recorder,
    "antelope": antelope,
    "plum": plum,
    "reeds": reeds,
    "excavator": excavator,
    "king": king,
    "bullet-train": bullet_train,
    "dominoes": dominoes,
    "golf-ball": golf_ball,
    "cd": cd,
    "bald-head": bald_head,
    "barbell": barbell,
    "worker": worker,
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
