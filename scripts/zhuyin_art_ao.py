#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part ao.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_ao.py                  # every picture in this part
    python3 scripts/zhuyin_art_ao.py yogurt           # one picture
    python3 scripts/zhuyin_art_ao.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401

HAIR = "#5a3d2e"


def _outlined(d, color, width):
    """A thick brown-edged stroke: ink underneath, colour on top."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{width + 9}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>')


def _note(x, y, s=1.0, color="#8fc3ea"):
    """A small music note drawn as shapes."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<ellipse cx="0" cy="0" rx="11" ry="8" transform="rotate(-20)" fill="{color}" {THIN}/>'
            f'<path d="M9 -3 V-44 q14 6 18 20" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/></g>')


def _head(cx, cy, s=1.0, style="boy", hair=HAIR, mouth="smile"):
    """A round child-book head centred on cx, cy (radius about 66 * s)."""
    hp = {
        "boy": "M-66 6 C-78 -50 -40 -72 2 -70 C46 -70 80 -46 66 8 C62 -12 54 -26 40 -32 C20 -24 -16 -26 -36 -42 C-46 -26 -60 -16 -66 6 Z",
        "girl": "M-66 8 C-74 -46 -38 -68 2 -68 C44 -68 78 -42 66 8 C52 -18 32 -30 10 -32 C-16 -20 -44 -14 -66 8 Z",
        "none": "",
    }[style]
    out = [f'<g transform="translate({cx},{cy}) scale({s})">']
    if style == "girl":
        out.append(f'<path d="M-60 -10 Q-92 40 -70 96 Q-50 80 -50 40 Z M60 -10 Q92 40 70 96 Q50 80 50 40 Z" fill="{hair}" {LINE}/>')
    out.append(f'<ellipse cx="0" cy="0" rx="66" ry="64" fill="{SKIN}" {LINE}/>')
    if hp:
        out.append(f'<path d="{hp}" fill="{hair}" {LINE}/>')
    out.append(face(0, 10, 0.9, mouth=mouth, eye_gap=22))
    out.append('</g>')
    return "".join(out)


def _arm(d, color=SKIN, w=18, hand=None, hand_r=14):
    """An outlined arm along path d, with a round hand at `hand` (x, y)."""
    out = _outlined(d, color, w)
    if hand:
        out += f'<circle cx="{hand[0]}" cy="{hand[1]}" r="{hand_r}" fill="{SKIN}" {THIN}/>'
    return out


def _legs(x, y, shoe="#5b93d3", pants=None, gap=24, h=64):
    """Two legs whose tops sit at y, centred on x."""
    out = []
    for lx in (x - gap, x + gap):
        out.append(f'<rect x="{lx - 12}" y="{y}" width="24" height="{h}" rx="10" fill="{pants or SKIN}" {THIN}/>')
        out.append(f'<path d="M{lx - 18} {y + h + 14} Q{lx - 20} {y + h - 6} {lx} {y + h - 6} Q{lx + 22} {y + h - 6} {lx + 22} {y + h + 14} Z" fill="{shoe}" {THIN}/>')
    return "".join(out)


# ---------- ㄡ ----------

def kindergarten():
    """幼稚園: a cheerful little school with a scalloped pink roof, a smiling-sun sign, a red slide and a crayon fence."""
    out = ['<ellipse cx="200" cy="350" rx="186" ry="22" fill="#bfe3a8" stroke="#9cc98a" stroke-width="4"/>']
    # slide on the right
    out.append(f'<path d="M262 186 H300 V346" fill="none" {LINE}/>')
    out.append(f'<path d="M286 186 V346" fill="none" {THIN}/>')
    out.append(''.join(f'<path d="M286 {y} H300" {THIN}/>' for y in (214, 244, 274, 304, 334)))
    out.append(f'<path d="M296 186 Q330 200 344 280 Q352 330 380 340 L380 356 Q332 350 326 288 Q316 214 290 204 Z" fill="#f2756a" {LINE}/>')
    out.append('<path d="M302 196 Q330 214 338 284" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
    # building
    out.append(f'<rect x="52" y="180" width="232" height="164" rx="10" fill="#fff1b8" {LINE}/>')
    out.append(f'<path d="M36 192 L168 86 L300 192 Q284 206 268 192 Q252 206 236 192 Q220 206 204 192 Q188 206 172 192 '
               f'Q156 206 140 192 Q124 206 108 192 Q92 206 76 192 Q60 206 44 192 Z" fill="#f7a6c0" {LINE}/>')
    # sun sign in the roof
    out.append(''.join(f'<path d="M168 {148 - 34} l0 -10" stroke="#f2a93b" stroke-width="5" stroke-linecap="round" transform="rotate({a} 168 148)"/>'
                       for a in range(0, 360, 45)))
    out.append(f'<circle cx="168" cy="148" r="26" fill="#ffd36b" {THIN}/>' + face(168, 144, 0.55, eye_gap=18))
    # windows
    for x, c in ((96, "#8fc3ea"), (240, "#a9dcc8")):
        out.append(f'<circle cx="{x}" cy="238" r="26" fill="{c}" {LINE}/>'
                   f'<path d="M{x - 26} 238 H{x + 26} M{x} 212 V264" {THIN}/>'
                   f'<path d="M{x - 14} 226 q6 -8 14 -8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="M142 344 V262 Q168 232 194 262 V344 Z" fill="#7fbfe0" {LINE}/>'
               '<circle cx="184" cy="306" r="5" fill="#fff1b8"/>')
    # crayon fence in front
    cols = ["#e8504a", "#f2a93b", "#ffd36b", "#7fd07a", "#6f9fd8", "#b48fe0", "#f48fb1"]
    for i, x in enumerate(range(44, 290, 34)):
        c = cols[i % len(cols)]
        out.append(f'<path d="M{x} 362 V318 L{x + 12} 296 L{x + 24} 318 V362 Z" fill="{c}" {THIN}/>'
                   f'<path d="M{x + 7} 306 L{x + 12} 296 L{x + 17} 306 Z" fill="{INK}"/>'
                   f'<path d="M{x} 330 H{x + 24}" stroke="#fff" stroke-width="3" opacity=".7"/>')
    out.append(f'<path d="M40 340 H290" stroke="{INK}" stroke-width="4"/>')
    # bunting
    out.append(f'<path d="M60 70 Q120 96 168 86" fill="none" {THIN}/>'
               + ''.join(f'<path d="M{x} {y} l14 2 l-9 16 z" fill="{c}" {THIN}/>' for x, y, c in
                         [(74, 76, "#6f9fd8"), (100, 86, "#ffd36b"), (128, 90, "#7fd07a"), (152, 88, "#e8504a")]))
    return "".join(out) + sparkle(352, 80, 0.9) + sparkle(40, 120, 0.6, "#8fc3ea")


def yogurt():
    """優格: a cup of thick white yogurt topped with strawberries and blueberries, a spoon dipped in, the foil lid beside."""
    out = [shadow(200, 352, 120, 11)]
    # cup
    out.append(f'<path d="M110 186 H290 L268 334 Q266 348 252 348 H148 Q134 348 132 334 Z" fill="#cfe6f8" {LINE}/>')
    out.append(f'<path d="M118 240 H282 L274 296 H126 Z" fill="#ffffff" {THIN}/>')
    # strawberry icon on label
    out.append(f'<path d="M200 284 Q178 268 182 254 Q190 244 200 250 Q210 244 218 254 Q222 268 200 284 Z" fill="#ec5b56" {THIN}/>'
               '<path d="M190 250 l10 -8 l10 8" fill="#7fd07a" stroke="#5aa85a" stroke-width="3" stroke-linejoin="round"/>')
    out.append('<path d="M138 200 L150 326" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>')
    # yogurt mound
    out.append(f'<path d="M104 190 Q104 150 140 150 Q156 118 200 120 Q244 118 260 150 Q296 150 296 190 Z" fill="#fffdf6" {LINE}/>')
    out.append('<path d="M150 168 q30 -22 60 -6 q24 12 52 0" fill="none" stroke="#efe6d6" stroke-width="5" stroke-linecap="round"/>')
    # spoon
    out.append(f'<g transform="rotate(28 262 120)"><rect x="254" y="30" width="16" height="96" rx="8" fill="#f2c94c" {THIN}/>'
               f'<ellipse cx="262" cy="134" rx="20" ry="26" fill="#f2c94c" {THIN}/></g>')
    out.append(f'<path d="M238 156 Q252 146 268 154" fill="#fffdf6" stroke="none"/>')
    # fruit on top
    out.append(f'<path d="M170 150 Q150 130 158 112 Q170 100 184 110 Q196 104 204 118 Q210 138 170 150 Z" fill="#ec5b56" {THIN}/>'
               '<path d="M162 118 l6 2 M176 112 l4 4 M188 122 l5 2 M172 132 l5 3" stroke="#ffd36b" stroke-width="3" stroke-linecap="round"/>'
               '<path d="M176 108 l-6 -14 l12 8 l6 -12 l2 16 z" fill="#7fd07a" stroke="#5aa85a" stroke-width="3" stroke-linejoin="round"/>')
    out.append(f'<path d="M218 154 Q214 136 232 128 Q250 128 248 150 Z" fill="#f7a6a0" {THIN}/>'
               '<path d="M226 136 l14 10" stroke="#fff" stroke-width="3" opacity=".7"/>')
    for x, y in ((140, 168), (206, 160), (260, 172), (124, 180)):
        out.append(f'<circle cx="{x}" cy="{y}" r="11" fill="#5b6fc4" {THIN}/><circle cx="{x - 3}" cy="{y - 4}" r="3" fill="#fff" opacity=".7"/>')
    return "".join(out) + sparkle(330, 240, 0.8, "#f48f9b") + sparkle(60, 300, 0.6)


def bean_sprouts():
    """豆芽: a bunch of crisp white bean sprouts with little yellow heads, spilling out of a blue bowl."""
    out = [shadow(200, 352, 130, 10)]
    sprouts = [
        ("M150 300 C140 240 100 200 96 150", 96, 150, -30),
        ("M170 300 C170 230 140 160 150 96", 150, 96, -10),
        ("M196 300 C200 220 190 140 204 76", 204, 76, 6),
        ("M220 300 C230 230 250 160 248 100", 248, 100, 20),
        ("M238 300 C250 250 290 200 300 150", 300, 150, 40),
        ("M182 300 C176 250 120 240 76 220", 76, 220, -70),
        ("M226 300 C240 260 290 250 324 226", 324, 226, 70),
    ]
    for d, x, y, a in sprouts:
        out.append(_outlined(d, "#fffdf2", 10))
        out.append(f'<g transform="translate({x},{y}) rotate({a})">'
                   f'<ellipse cx="0" cy="-10" rx="13" ry="17" fill="#f6d453" {THIN}/>'
                   f'<path d="M0 -24 V2" stroke="#d6b03a" stroke-width="2.5"/>'
                   f'<path d="M2 -26 q8 -10 16 -6" fill="none" stroke="#9cc98a" stroke-width="4" stroke-linecap="round"/></g>')
    # bowl
    out.append(f'<path d="M88 270 H312 Q306 344 200 350 Q94 344 88 270 Z" fill="#f7a6c0" {LINE}/>')
    out.append(f'<ellipse cx="200" cy="270" rx="112" ry="16" fill="#fbd0de" {LINE}/>')
    out.append(f'<path d="M98 272 Q120 240 160 256 Q200 236 240 256 Q280 240 302 272 Q200 290 98 272 Z" fill="#fffdf2" {THIN}/>')
    out.append('<path d="M120 266 q20 -16 40 -4 q16 10 34 -2 q20 -12 40 0 q18 10 40 -4" fill="none" stroke="#e8dccb" stroke-width="3" stroke-linecap="round"/>')
    out.append('<path d="M118 300 q20 10 40 0 q20 -10 40 0 q20 10 40 0 q20 -10 40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>')
    return "".join(out) + sparkle(64, 80, 0.8) + sparkle(346, 90, 0.6, "#a9dcc8")


def goalkeeper():
    """守門員: a goalkeeper in a green jersey and big orange gloves standing ready in front of the goal net, a ball flying in."""
    out = ['<ellipse cx="200" cy="356" rx="186" ry="20" fill="#bfe3a8" stroke="#9cc98a" stroke-width="4"/>']
    # goal frame and net
    net = []
    for x in range(56, 350, 22):
        net.append(f'M{x} 66 V340')
    for y in range(80, 340, 22):
        net.append(f'M44 {y} H356')
    out.append(f'<path d="{" ".join(net)}" stroke="#d6dde6" stroke-width="3"/>')
    out.append(_outlined("M44 346 V60 H356 V346", "#ffffff", 14))
    # keeper
    k = []
    k.append(_legs(200, 290, shoe="#3f3f4a", pants="#2f6db5", gap=22, h=50))
    k.append(_arm("M156 212 Q110 196 84 150", "#3fa06a", 20, None))
    k.append(_arm("M244 212 Q290 196 316 150", "#3fa06a", 20, None))
    for gx, gy, rot in ((80, 140, -30), (320, 140, 30)):
        k.append(f'<g transform="translate({gx},{gy}) rotate({rot})"><rect x="-26" y="-30" width="52" height="54" rx="20" fill="#f28c38" {LINE}/>'
                 f'<path d="M-14 -30 V-48 M0 -32 V-52 M14 -30 V-48" stroke="{INK}" stroke-width="15" stroke-linecap="round"/>'
                 f'<path d="M-14 -30 V-48 M0 -32 V-52 M14 -30 V-48" stroke="#f28c38" stroke-width="8" stroke-linecap="round"/>'
                 f'<rect x="-28" y="10" width="56" height="18" rx="6" fill="#ffd36b" {THIN}/></g>')
    k.append(f'<path d="M150 200 Q200 190 250 200 L256 300 H144 Z" fill="#3fa06a" {LINE}/>')
    k.append('<path d="M150 228 H250" stroke="#2c7d4f" stroke-width="6"/>')
    # number 1 on the shirt
    k.append(_outlined("M194 246 L206 238 V280", "#ffffff", 7))
    k.append(_head(200, 136, 0.82))
    out.append("".join(k))
    # ball
    out.append(f'<g transform="translate(338,250)"><circle r="30" fill="#fff" {LINE}/>'
               f'<path d="M0 -10 l10 7 l-4 12 h-12 l-4 -12 z" fill="{INK}"/>'
               f'<path d="M0 -10 V-28 M10 -3 L26 -10 M6 9 L16 24 M-6 9 L-16 24 M-10 -3 L-26 -10" stroke="{INK}" stroke-width="3"/></g>')
    out.append('<path d="M378 226 h14 M380 244 h16 M378 262 h14" stroke="#9cc98a" stroke-width="4" stroke-linecap="round"/>')
    return "".join(out)


def _kid_body(shirt="#f6c453", pants="#5b93d3", shoe="#5b93d3"):
    """Shirt, shorts and legs of a standing child; head goes at (200, 122)."""
    out = [_legs(200, 290, shoe=shoe, gap=24)]
    out.append(f'<path d="M156 270 H244 L250 316 H208 L200 296 L192 316 H150 Z" fill="{pants}" {LINE}/>')
    out.append(f'<path d="M160 200 Q200 190 240 200 L252 280 H148 Z" fill="{shirt}" {LINE}/>')
    out.append(f'<rect x="186" y="180" width="28" height="24" rx="8" fill="{SKIN}" {THIN}/>')
    return "".join(out)


def arm():
    """手臂: a child stretching one whole arm straight out, the arm glowing yellow from shoulder to hand."""
    out = [shadow(170, 372, 90, 9)]
    body = '<g transform="translate(-40,0)">'
    body += _arm("M156 214 Q132 250 134 290", SKIN, 18, (134, 292))
    body += _kid_body("#7fbfe0", "#5b6fc4", "#e8504a")
    body += '</g>'
    glow = ('<path d="M206 212 H356" stroke="#ffd36b" stroke-width="66" stroke-linecap="round" opacity=".8"/>'
            '<rect x="186" y="176" width="200" height="72" rx="36" fill="none" stroke="#e8504a" stroke-width="7" '
            'stroke-dasharray="14 9" stroke-linecap="round"/>')
    stretched = _arm("M204 212 H340", SKIN, 26, None)
    hand = (f'<path d="M336 196 q22 -4 26 6 q10 2 10 10 q0 8 -10 10 q-4 10 -26 6 Z" fill="{SKIN}" {THIN}/>'
            f'<path d="M346 196 q4 -16 12 -12 q4 6 -2 14" fill="{SKIN}" {THIN}/>')
    sleeve = f'<path d="M196 196 L236 198 Q240 212 236 226 L196 228 Z" fill="#7fbfe0" {LINE}/>'
    out.append(glow + body + stretched + sleeve + hand)
    out.append(_head(160, 122, 1.0, "boy"))
    out.append(sparkle(280, 162, 0.8) + sparkle(318, 262, 0.7) + sparkle(250, 256, 0.5, "#f48f9b"))
    return "".join(out)


def handkerchief():
    """手帕: a pink handkerchief with a lace edge and a little embroidered flower, one corner folded over, fluttering."""
    out = [shadow(200, 350, 130, 10)]
    out.append(f'<path d="M80 110 Q200 80 316 104 Q300 210 330 318 Q200 340 70 322 Q96 220 80 110 Z" fill="#fbd0de" {LINE}/>')
    # lace scallops along the edge
    out.append('<path d="M80 110 Q200 80 316 104 Q300 210 330 318 Q200 340 70 322 Q96 220 80 110 Z" fill="none" '
               'stroke="#fff" stroke-width="7" stroke-dasharray="2 12" stroke-linecap="round" transform="translate(200 210) scale(.9) translate(-200 -210)"/>')
    # checked stripes
    out.append('<path d="M104 160 Q200 136 300 156 M100 260 Q200 276 306 270 M150 104 Q140 220 140 326 M252 98 Q250 220 262 326" '
               'fill="none" stroke="#f48fb1" stroke-width="6" opacity=".7"/>')
    # folded corner
    out.append(f'<path d="M330 318 Q290 300 262 326 Q300 310 316 270 Z" fill="#f7b3c8" {THIN}/>')
    out.append(f'<path d="M262 326 L330 318 L300 250 Z" fill="#f9c1d3" {THIN}/>')
    # embroidered flower
    for a in range(0, 360, 72):
        out.append(f'<ellipse cx="128" cy="292" rx="9" ry="14" transform="rotate({a} 128 306) translate(0 0)" fill="#fff" {THIN}/>')
    out.append(f'<circle cx="128" cy="306" r="7" fill="#ffd36b" {THIN}/>')
    out.append('<path d="M128 314 q4 14 -6 20" fill="none" stroke="#7fd07a" stroke-width="4" stroke-linecap="round"/>')
    out.append('<path d="M110 130 q40 -14 80 -12" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>')
    return "".join(out) + sparkle(56, 70, 0.8, "#f48f9b") + sparkle(350, 70, 0.7)


def bangle():
    """手鐲: a shiny gold bangle round a child's wrist, a green jade bangle lying beside it."""
    out = [shadow(200, 352, 150, 11)]
    # jade bangle lying down
    out.append(f'<ellipse cx="270" cy="306" rx="86" ry="36" fill="none" stroke="{INK}" stroke-width="30"/>'
               '<ellipse cx="270" cy="306" rx="86" ry="36" fill="none" stroke="#7fcf9f" stroke-width="21"/>'
               '<path d="M206 290 Q240 272 290 272" fill="none" stroke="#c9f0d6" stroke-width="6" stroke-linecap="round"/>')
    # forearm and hand from the left
    out.append(f'<g transform="rotate(-24 150 200)">'
               f'<path d="M-20 168 H170 Q186 168 196 160 Q214 150 236 154 Q262 160 262 196 Q262 228 236 234 Q210 238 190 230 Q180 226 170 226 H-20 Z" fill="{SKIN}" {LINE}/>'
               f'<path d="M236 160 q22 -10 34 4 M240 174 q26 -6 34 8 M240 192 q24 0 30 14 M234 214 q18 4 20 16" fill="none" {THIN}/>'
               # gold bangle around the wrist
               f'<ellipse cx="140" cy="197" rx="20" ry="46" fill="none" stroke="{INK}" stroke-width="28"/>'
               '<ellipse cx="140" cy="197" rx="20" ry="46" fill="none" stroke="#f2c94c" stroke-width="19"/>'
               '<path d="M126 162 Q130 150 140 150" fill="none" stroke="#fff6c8" stroke-width="6" stroke-linecap="round"/>'
               '<path d="M152 214 q2 14 -6 26" fill="none" stroke="#d9a520" stroke-width="5" stroke-linecap="round"/>'
               '</g>')
    return "".join(out) + sparkle(110, 96, 1.0) + sparkle(70, 150, 0.6) + sparkle(340, 240, 0.7, "#a9dcc8")


def wrinkles():
    """皺紋: a smiling grandpa's face, big, with deep wavy wrinkles on his forehead shown under a magnifying glass."""
    out = [shadow(190, 368, 120, 9)]
    out.append(f'<path d="M110 300 Q190 380 270 300 L280 372 H100 Z" fill="#9c7bc4" {LINE}/>')
    out.append(f'<ellipse cx="108" cy="210" rx="18" ry="26" fill="{SKIN}" {LINE}/><ellipse cx="272" cy="210" rx="18" ry="26" fill="{SKIN}" {LINE}/>')
    out.append(f'<ellipse cx="190" cy="196" rx="92" ry="112" fill="{SKIN}" {LINE}/>')
    # white hair on the sides
    out.append(f'<path d="M100 190 Q92 120 120 100 Q110 150 124 170 Z M280 190 Q288 120 260 100 Q270 150 256 170 Z" fill="#f2f2f2" {THIN}/>')
    # eyes (crinkly smiling), nose, mouth, beard
    out.append(f'<path d="M140 212 q16 -16 32 0 M208 212 q16 -16 32 0" fill="none" stroke="{EYE}" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="M126 206 l-12 -6 M126 214 l-14 2 M254 206 l12 -6 M254 214 l14 2" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>')
    out.append(f'<path d="M190 222 q-12 26 4 30" fill="none" {THIN}/>')
    out.append(f'<ellipse cx="140" cy="244" rx="13" ry="8" fill="{BLUSH}" opacity=".7"/><ellipse cx="240" cy="244" rx="13" ry="8" fill="{BLUSH}" opacity=".7"/>')
    out.append(f'<path d="M144 266 Q190 300 236 266 Q226 316 190 318 Q154 316 144 266 Z" fill="#f4f4f4" {THIN}/>')
    out.append(f'<path d="M172 276 q18 12 36 0" fill="none" stroke="{EYE}" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<path d="M150 184 q16 -8 30 -2 M200 182 q16 -6 30 2" fill="none" stroke="#dcdcdc" stroke-width="8" stroke-linecap="round"/>')
    # forehead wrinkles
    wr = ("M126 122 q16 -8 32 0 t32 0 t32 0 t32 0", "M120 146 q18 -8 35 0 t35 0 t35 0 t35 0", "M134 100 q14 -6 28 0 t28 0 t28 0 t28 0")
    for d in wr:
        out.append(f'<path d="{d}" fill="none" stroke="#c58b6a" stroke-width="5" stroke-linecap="round"/>')
    # magnifying glass over the forehead
    out.append(f'<circle cx="250" cy="110" r="58" fill="#cfe8fb" fill-opacity=".35" stroke="{INK}" stroke-width="16"/>'
               '<circle cx="250" cy="110" r="58" fill="none" stroke="#f2a93b" stroke-width="9"/>'
               '<path d="M226 80 q14 -14 34 -14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>')
    out.append(_outlined("M294 152 L346 206", "#a8764a", 18))
    return "".join(out) + sparkle(70, 70, 0.8) + sparkle(350, 300, 0.6, "#8fc3ea")


def elbow():
    """手肘: a bent arm in a short sleeve, its pointy elbow ringed in red with an arrow pointing to it."""
    out = [shadow(200, 352, 130, 9)]
    # upper arm coming down from the sleeve, bent at a pointy elbow, forearm going right
    out.append(f'<path d="M80 40 L76 246 Q76 300 102 316 Q126 304 164 300 L304 298 L304 234 L194 234 Q172 234 172 214 L172 40 Z" fill="{SKIN}" {LINE}/>')
    # open hand at the end, fingers pointing right
    out.append(''.join(f'<rect x="300" y="{y}" width="{w}" height="17" rx="8.5" fill="{SKIN}" {THIN}/>'
                       for y, w in ((236, 62), (254, 68), (272, 64), (290, 54))))
    out.append(f'<path d="M296 232 Q330 230 334 266 Q332 304 296 302 Z" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M312 236 Q318 206 338 204 Q346 212 334 238" fill="{SKIN}" {THIN}/>')
    # sleeve
    out.append(f'<path d="M80 34 H176 L180 110 H76 Z" fill="#f6c453" {LINE}/>')
    out.append('<path d="M86 96 H172" stroke="#ec8a5a" stroke-width="7"/>')
    # elbow crease
    out.append(f'<path d="M150 254 q16 2 22 -10" fill="none" {THIN}/>')
    # red ring and arrow
    out.append('<circle cx="98" cy="290" r="42" fill="none" stroke="#e8504a" stroke-width="8" stroke-dasharray="14 9" stroke-linecap="round"/>')
    out.append(_outlined("M30 372 L66 330", "#e8504a", 9))
    out.append(f'<path d="M50 324 L74 322 L72 346 Z" fill="#e8504a" {THIN}/>')
    return "".join(out) + sparkle(260, 130, 0.9) + sparkle(330, 80, 0.6, "#f48f9b")


def gramophone():
    """留聲機: an old wooden gramophone with a big golden flower-shaped horn and a spinning black record."""
    out = [shadow(200, 362, 150, 11)]
    out.append(f'<rect x="70" y="250" width="230" height="100" rx="10" fill="#c98b55" {LINE}/>')
    out.append(f'<rect x="88" y="270" width="194" height="62" rx="6" fill="#b47640" {THIN}/>')
    out.append(f'<circle cx="290" cy="300" r="10" fill="#ffd36b" {THIN}/>')
    out.append(_outlined("M300 300 h26 v-16", "#ffd36b", 5))
    # record
    out.append(f'<ellipse cx="170" cy="250" rx="94" ry="22" fill="#3a3340" {LINE}/>'
               '<ellipse cx="170" cy="250" rx="70" ry="15" fill="none" stroke="#5d5566" stroke-width="3"/>'
               '<ellipse cx="170" cy="250" rx="50" ry="10" fill="none" stroke="#5d5566" stroke-width="3"/>'
               f'<ellipse cx="170" cy="250" rx="22" ry="6" fill="#e8504a"/>')
    out.append('<path d="M100 254 q20 10 50 10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>')
    # arm and neck of the horn
    out.append(_outlined("M250 248 Q258 220 240 200", "#d9a520", 9))
    out.append(f'<path d="M236 206 Q220 160 200 140" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
               '<path d="M236 206 Q220 160 200 140" fill="none" stroke="#f2c94c" stroke-width="13" stroke-linecap="round"/>')
    # big flower horn opening up-left
    out.append(f'<g transform="rotate(-38 170 110)">'
               f'<path d="M156 150 L110 40 Q170 10 230 40 L184 150 Z" fill="#f2c94c" {LINE}/>'
               f'<ellipse cx="170" cy="40" rx="66" ry="24" fill="#ffe28a" {LINE}/>'
               f'<ellipse cx="170" cy="44" rx="44" ry="14" fill="#d9a520"/>'
               '<path d="M140 46 L162 146 M200 46 L178 146" stroke="#d9a520" stroke-width="4"/>'
               '<path d="M128 56 L156 130" stroke="#fff6c8" stroke-width="6" stroke-linecap="round"/></g>')
    out.append(_note(322, 120, 1.0, "#f48f9b") + _note(352, 196, 0.8, "#8fc3ea") + _note(300, 60, 0.7, "#a9dcc8"))
    return "".join(out) + sparkle(60, 220, 0.6)


def vet():
    """獸醫: a vet in a white coat and stethoscope listening to a happy puppy on the exam table."""
    out = [shadow(200, 366, 170, 10)]
    # vet standing on the left
    v = []
    v.append(_legs(130, 296, shoe="#5f6475", pants="#7fb7d8", gap=20, h=56))
    v.append(f'<path d="M86 196 Q130 184 174 196 L188 330 H72 Z" fill="#fbfdff" {LINE}/>')
    v.append(f'<path d="M116 196 L130 236 L144 196 Z" fill="#7fb7d8" {THIN}/>')
    v.append('<path d="M130 236 V328" stroke="#d6dde6" stroke-width="4"/>')
    v.append(f'<rect x="146" y="252" width="24" height="20" rx="4" fill="#cfe6f8" {THIN}/>')
    # paw badge
    v.append(f'<circle cx="104" cy="262" r="14" fill="#f7a6c0" {THIN}/>'
             '<circle cx="104" cy="266" r="5" fill="#fff"/><circle cx="96" cy="257" r="2.6" fill="#fff"/><circle cx="104" cy="254" r="2.6" fill="#fff"/><circle cx="112" cy="257" r="2.6" fill="#fff"/>')
    v.append(f'<rect x="118" y="176" width="24" height="24" rx="8" fill="{SKIN}" {THIN}/>')
    v.append(_head(130, 120, 0.8, "girl"))
    # stethoscope around the neck reaching out to the puppy
    v.append(f'<path d="M110 196 Q112 226 130 230 Q148 226 150 196" fill="none" stroke="#5f6475" stroke-width="5"/>')
    v.append(_arm("M172 214 Q214 236 248 238", "#fbfdff", 20, (252, 238)))
    v.append('<path d="M140 228 Q190 290 236 252" fill="none" stroke="#5f6475" stroke-width="5"/>')
    v.append(f'<circle cx="252" cy="250" r="12" fill="#c7ccd6" {THIN}/>')
    out.append("".join(v))
    # exam table and puppy
    out.append(f'<rect x="210" y="300" width="170" height="20" rx="6" fill="#a9dcc8" {LINE}/>'
               f'<path d="M226 320 V362 M364 320 V362" {LINE}/>')
    out.append(pet("dog-happy", 300, 312, 150))
    out.append(f'<circle cx="252" cy="250" r="12" fill="#c7ccd6" {THIN}/>')
    # medical cross
    out.append(f'<path d="M318 62 h16 v-16 h16 v16 h16 v16 h-16 v16 h-16 v-16 h-16 z" fill="#e8504a" {THIN}/>')
    return "".join(out) + sparkle(370, 140, 0.6, "#f48f9b")


def _kid(style="boy", shirt="#f6c453", pants="#5b93d3", shoe="#5b93d3", arms=None, dress=False, hair=HAIR, mouth="smile"):
    """A whole standing child in the 400-box (head at 200, 122; feet at 368). arms: list of (d, colour, hand)."""
    if arms is None:
        arms = [("M152 214 Q126 250 128 290", shirt, (128, 292)), ("M248 214 Q274 250 272 290", shirt, (272, 292))]
    out = [_legs(200, 290, shoe=shoe, gap=24)]
    back = [a for a in arms if len(a) > 3 and a[3] == "back"]
    front = [a for a in arms if not (len(a) > 3 and a[3] == "back")]
    for a in back:
        out.append(_arm(a[0], a[1], 18, a[2]))
    if dress:
        out.append(f'<path d="M168 200 Q200 192 232 200 L270 310 Q200 326 130 310 Z" fill="{shirt}" {LINE}/>')
    else:
        out.append(f'<path d="M156 270 H244 L250 316 H208 L200 296 L192 316 H150 Z" fill="{pants}" {LINE}/>')
        out.append(f'<path d="M160 200 Q200 190 240 200 L252 280 H148 Z" fill="{shirt}" {LINE}/>')
    out.append(f'<rect x="186" y="180" width="28" height="24" rx="8" fill="{SKIN}" {THIN}/>')
    out.append(_head(200, 122, 1.0, style, hair, mouth))
    for a in front:
        out.append(_arm(a[0], a[1], 18, a[2]))
    return "".join(out)


def _place(svg, x, y, s):
    """Draw a 400-box drawing scaled by s with its foot centre (200, 368) at x, y."""
    return f'<g transform="translate({x - 200 * s},{y - 368 * s}) scale({s})">{svg}</g>'


# ---------- ㄢ ----------

def toys():
    """玩具: an open wooden toy box spilling toys — a teddy bear, a beach ball, a rocket, and a toy car in front."""
    out = [shadow(200, 356, 170, 11)]
    out.append(f'<path d="M88 220 L110 120 H310 L312 220 Z" fill="#e8a868" {LINE}/>')
    out.append(f'<path d="M110 120 H310" stroke="#c98b55" stroke-width="6"/>')
    # teddy bear
    out.append(f'<circle cx="138" cy="150" r="18" fill="#c98b55" {LINE}/><circle cx="198" cy="150" r="18" fill="#c98b55" {LINE}/>'
               f'<circle cx="168" cy="186" r="46" fill="#c98b55" {LINE}/>'
               f'<ellipse cx="168" cy="204" rx="22" ry="16" fill="#f2d4b0" {THIN}/>'
               f'<ellipse cx="168" cy="198" rx="7" ry="5" fill="{EYE}"/>'
               f'<circle cx="152" cy="178" r="5" fill="{EYE}"/><circle cx="184" cy="178" r="5" fill="{EYE}"/>')
    # rocket leaning out
    out.append(f'<g transform="rotate(24 262 170)"><path d="M262 90 Q286 120 284 200 H240 Q238 120 262 90 Z" fill="#ffffff" {LINE}/>'
               f'<circle cx="262" cy="146" r="12" fill="#8fc3ea" {THIN}/>'
               f'<path d="M240 172 L222 206 L242 200 Z M284 172 L302 206 L282 200 Z" fill="#e8504a" {THIN}/></g>')
    # beach ball
    out.append(f'<circle cx="292" cy="214" r="34" fill="#fff" {LINE}/>'
               '<path d="M292 180 Q270 214 292 248 Q258 236 258 214 Q258 192 292 180 Z" fill="#e8504a"/>'
               '<path d="M292 180 Q314 214 292 248 Q326 236 326 214 Q326 192 292 180 Z" fill="#6f9fd8"/>'
               f'<circle cx="292" cy="214" r="34" fill="none" {LINE}/>')
    # box
    out.append(f'<rect x="76" y="214" width="248" height="130" rx="12" fill="#f2c27e" {LINE}/>')
    out.append('<path d="M84 258 H316 M84 302 H316" stroke="#d99a55" stroke-width="5"/>')
    out.append(f'<path d="M180 246 h40 v28 h-40 z" fill="#ffd36b" {THIN}/>'
               f'<path d="M200 252 l4 8 h8 l-6 6 l2 8 l-8 -5 l-8 5 l2 -8 l-6 -6 h8 z" fill="#e8504a"/>')
    # toy car in front
    out.append(f'<g transform="translate(-30,8)"><path d="M70 330 V306 Q70 296 80 296 H96 L108 278 H148 L162 296 H174 Q182 296 182 306 V330 Z" fill="#7fd07a" {LINE}/>'
               f'<path d="M112 284 H144 L154 296 H104 Z" fill="#cfe8fb" {THIN}/>'
               f'<circle cx="96" cy="334" r="13" fill="#5f6475" {THIN}/><circle cx="158" cy="334" r="13" fill="#5f6475" {THIN}/></g>')
    # a block
    out.append(f'<rect x="300" y="300" width="50" height="50" rx="6" fill="#8fc3ea" {LINE}/>'
               f'<path d="M314 314 h22 v22 h-22 z" fill="none" stroke="#fff" stroke-width="5"/>')
    return "".join(out) + sparkle(56, 120, 0.8) + sparkle(352, 110, 0.7, "#f48f9b")


def circle():
    """圓形: a big flat lavender circle with a smiling face."""
    out = [shadow(200, 352, 120, 10)]
    out.append(f'<circle cx="200" cy="200" r="138" fill="#b9a3e8" {LINE}/>')
    out.append('<circle cx="200" cy="200" r="118" fill="none" stroke="#d3c4f2" stroke-width="6"/>')
    out.append(face(200, 210, 1.4, eye_gap=26))
    return "".join(out) + sparkle(56, 60, 0.9) + sparkle(352, 330, 0.8, "#f48f9b") + sparkle(350, 66, 0.6, "#8fc3ea")


def eel():
    """鰻魚: a long, slippery grey-green eel swimming in a wavy S, with a fin all along its back, bubbles and seaweed."""
    out = []
    out.append('<path d="M20 360 Q200 340 380 360" fill="none" stroke="#cfe8fb" stroke-width="10" stroke-linecap="round"/>')
    for x, h in ((60, 70), (82, 50), (340, 60)):
        out.append(f'<path d="M{x} 360 q-14 -{h // 2} 0 -{h} q14 -{h // 3} 0 -{h // 2}" fill="none" stroke="#7fbf7a" stroke-width="9" stroke-linecap="round"/>')
    body = "M48 232 C90 150 150 156 186 220 S276 300 318 196"
    out.append(f'<path d="{body}" transform="translate(0,-26)" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
               f'<path d="{body}" transform="translate(0,-26)" fill="none" stroke="#c9d9a8" stroke-width="17" stroke-linecap="round"/>')
    out.append(f'<path d="{body}" transform="translate(0,20)" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
               f'<path d="{body}" transform="translate(0,20)" fill="none" stroke="#c9d9a8" stroke-width="8" stroke-linecap="round"/>')
    out.append(_outlined(body, "#7d9a78", 46))
    out.append(f'<path d="{body}" transform="translate(0,12)" fill="none" stroke="#d9e8c6" stroke-width="12" stroke-linecap="round"/>')
    # tail fin
    out.append(f'<path d="M50 230 L18 214 Q14 246 30 262 Z" fill="#c9d9a8" {THIN}/>')
    # head
    out.append(f'<g transform="translate(322,180) rotate(-62)"><ellipse cx="0" cy="0" rx="38" ry="48" fill="#7d9a78" {LINE}/>'
               '<path d="M-20 18 Q0 30 22 16" fill="none" stroke="#5f7a5c" stroke-width="4"/></g>')
    out.append(f'<path d="M300 170 q10 10 26 8" fill="none" {THIN}/>')
    out.append(f'<circle cx="340" cy="164" r="10" fill="{EYE}"/><circle cx="343" cy="160" r="3.5" fill="#fff"/>')
    out.append(f'<path d="M346 194 q10 -2 16 -12" fill="none" {THIN}/>')
    out.append(f'<path d="M300 204 q-26 10 -22 34 q18 -4 30 -22 Z" fill="#c9d9a8" {THIN}/>')
    out.append(f'<ellipse cx="354" cy="180" rx="8" ry="5" fill="{BLUSH}" opacity=".7"/>')
    for x, y, r in ((352, 130, 9), (366, 100, 6), (348, 76, 4)):
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e6f4fc" stroke="#8fc3ea" stroke-width="3"/>')
    return "".join(out) + sparkle(110, 90, 0.7, "#8fc3ea")


def chameleon():
    """變色龍: a chameleon on a branch with a turret eye and curly tail, its back half turning from green to orange."""
    out = ['<defs><linearGradient id="chm" x1="0" x2="1" y1="0" y2="0">'
           '<stop offset="0" stop-color="#f2a05a"/><stop offset=".45" stop-color="#f7c96b"/><stop offset=".62" stop-color="#8fd07d"/>'
           '<stop offset="1" stop-color="#7fc76d"/></linearGradient></defs>']
    # branch
    out.append(_outlined("M20 300 Q200 266 384 288", "#b47640", 20))
    out.append(f'<path d="M340 286 q20 -30 46 -28 q-10 30 -46 28 Z" fill="#8fd07d" {THIN}/>')
    # tail curl
    out.append(_outlined("M112 236 Q66 246 64 290 Q66 330 104 326 Q130 320 122 296 Q114 280 98 290 Q92 300 104 304", "#f2a05a", 18))
    # legs
    for d in ("M140 250 L128 290", "M170 254 L182 290", "M256 246 L246 284", "M286 238 L300 278"):
        out.append(_outlined(d, "#9cd48a", 13))
    # body
    out.append(f'<path d="M110 236 Q114 156 200 140 Q262 130 300 160 Q338 182 344 206 Q330 232 296 238 Q236 262 150 258 Q112 256 110 236 Z" fill="url(#chm)" {LINE}/>')
    out.append('<path d="M150 236 q50 12 120 -4" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/>')
    out.append(''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="#fff" opacity=".45"/>' for x, y in ((170, 190), (204, 176), (236, 196), (150, 214))))
    # crest
    out.append(f'<path d="M130 182 l10 -18 l8 16 l12 -22 l8 18 l14 -22 l8 18 l16 -20 l6 18 l18 -16 l2 18" fill="none" {THIN}/>')
    # head with casque
    out.append(f'<path d="M262 150 Q284 110 310 138 Q300 150 296 162 Z" fill="#7fc76d" {THIN}/>')
    out.append(f'<path d="M306 214 q22 -2 36 -10" fill="none" {THIN}/>')
    # turret eye
    out.append(f'<circle cx="294" cy="186" r="24" fill="#9cd48a" {LINE}/>'
               '<circle cx="294" cy="186" r="16" fill="none" stroke="#6aa85a" stroke-width="3"/>'
               f'<circle cx="300" cy="184" r="9" fill="{EYE}"/><circle cx="303" cy="180" r="3" fill="#fff"/>')
    out.append(f'<ellipse cx="320" cy="214" rx="9" ry="5" fill="{BLUSH}" opacity=".7"/>')
    return "".join(out) + sparkle(80, 120, 0.9) + sparkle(350, 110, 0.7, "#f48f9b") + sparkle(210, 80, 0.6, "#a9dcc8")


def shoulder():
    """肩膀: a child hugging across to pat their own shoulder, which shines inside a dashed red ring."""
    out = []
    # torso, cut off at the bottom
    out.append(f'<path d="M60 400 Q58 290 120 262 Q160 248 200 248 Q240 248 280 262 Q342 290 340 400 Z" fill="#f6c453" {LINE}/>')
    out.append('<path d="M86 330 Q200 350 314 330" stroke="#ec8a5a" stroke-width="10" fill="none"/>')
    out.append(f'<rect x="180" y="214" width="40" height="40" rx="12" fill="{SKIN}" {THIN}/>')
    out.append(f'<path d="M170 252 Q200 272 230 252" fill="none" {THIN}/>')
    # highlight on the viewer-left shoulder
    out.append('<circle cx="118" cy="272" r="56" fill="#fff3b0" opacity=".85"/>')
    out.append(_head(200, 140, 1.15, "girl"))
    # arm across the chest, hand on the shoulder
    out.append(_arm("M290 300 Q250 380 196 340 Q160 310 132 282", "#f6c453", 30, None))
    out.append(f'<path d="M112 290 Q104 262 128 258 Q150 256 158 276 Q160 296 140 300 Z" fill="{SKIN}" {LINE}/>'
               f'<path d="M118 264 q-8 -10 2 -16 M132 258 q-4 -12 8 -14 M146 262 q2 -12 12 -10" fill="none" {THIN}/>')
    out.append('<circle cx="118" cy="272" r="62" fill="none" stroke="#e8504a" stroke-width="8" stroke-dasharray="15 10" stroke-linecap="round"/>')
    return "".join(out) + sparkle(46, 190, 0.8) + sparkle(64, 356, 0.6) + sparkle(352, 80, 0.7, "#f48f9b")


def chimney():
    """煙囪: a tall red-brick chimney on a tiled roof, puffing round clouds of smoke into the sky."""
    out = []
    # smoke
    for x, y, r in ((258, 96, 26), (226, 72, 30), (184, 54, 32), (138, 50, 26), (100, 62, 20)):
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#eef0f4" stroke="#c9ccd6" stroke-width="4"/>')
    out.append(f'<path d="M150 46 q16 -12 36 -6" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>')
    # chimney
    out.append(f'<path d="M230 120 H300 V300 H230 Z" fill="#d9674f" {LINE}/>')
    bricks = []
    for i, y in enumerate(range(140, 300, 22)):
        bricks.append(f'M230 {y} H300')
        off = 0 if i % 2 else 17
        for x in range(232 + off, 300, 34):
            bricks.append(f'M{x} {y - 22} V{y}')
    out.append(f'<path d="{" ".join(bricks)}" stroke="#b3503c" stroke-width="3"/>')
    out.append(f'<rect x="220" y="108" width="90" height="24" rx="6" fill="#e8806a" {LINE}/>')
    out.append('<path d="M244 140 V220" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>')
    # roof
    out.append(f'<path d="M14 376 L180 200 L386 376 Z" fill="#6f9fd8" {LINE}/>')
    tiles = []
    for k in range(1, 6):
        y = 200 + k * 32
        xl = 180 - (y - 200) * 166 / 176
        xr = 180 + (y - 200) * 206 / 176
        tiles.append(f'M{xl:.0f} {y} Q{(xl + xr) / 2:.0f} {y + 10} {xr:.0f} {y}')
    out.append(f'<path d="{" ".join(tiles)}" fill="none" stroke="#4f7fbf" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="M14 376 L180 200 L386 376" fill="none" {LINE}/>')
    # cover the chimney foot with the roof line
    out.append(f'<path d="M226 248 L300 310" stroke="none"/>')
    out.append(f'<path d="M150 312 h44 v44 h-44 z" fill="#ffe28a" {LINE}/><path d="M172 312 V356 M150 334 H194" {THIN}/>')
    return "".join(out) + sparkle(340, 60, 0.9) + sparkle(60, 160, 0.7, "#8fc3ea")


def gold_ingot():
    """元寶: a shiny gold ingot shaped like a little boat with a round dome on top, a smaller one behind it."""
    def ingot(s):
        return (f'<ellipse cx="200" cy="196" rx="70" ry="62" fill="#f7c948" {LINE}/>'
                '<path d="M160 170 Q172 146 198 140" fill="none" stroke="#fff6c8" stroke-width="9" stroke-linecap="round"/>'
                f'<path d="M48 196 Q70 166 116 206 Q200 236 284 206 Q330 166 352 196 Q356 300 200 312 Q44 300 48 196 Z" fill="#f2b632" {LINE}/>'
                f'<path d="M58 202 Q80 186 112 214 Q200 248 288 214 Q320 186 342 202" fill="none" stroke="#d9952a" stroke-width="5"/>'
                '<path d="M86 240 Q120 286 200 292" fill="none" stroke="#ffe28a" stroke-width="9" stroke-linecap="round" opacity=".9"/>')
    out = [shadow(200, 348, 160, 11)]
    out.append(f'<g transform="translate(176,40) scale(.5)">{ingot(1)}</g>')
    out.append(f'<g transform="translate(-10,30) scale(1.05)">{ingot(1)}</g>')
    return "".join(out) + sparkle(80, 120, 1.0) + sparkle(330, 330, 0.8) + sparkle(360, 140, 0.6, "#f48f9b")


def food_stall():
    """攤子: a night-market food cart with a red-and-white striped awning, a red lantern, a steaming pot and skewers."""
    out = [shadow(200, 366, 170, 10)]
    # poles
    out.append(f'<path d="M72 130 V300 M328 130 V300" {LINE}/>')
    # awning
    stripes = []
    for i in range(8):
        x = 46 + i * 38.5
        c = "#e8504a" if i % 2 == 0 else "#ffffff"
        stripes.append(f'<path d="M{x} 92 H{x + 38.5} V140 Q{x + 19} 160 {x} 140 Z" fill="{c}" {THIN}/>')
    out.append("".join(stripes))
    out.append(f'<path d="M46 92 H354 L330 54 H70 Z" fill="#e8504a" {LINE}/>')
    # lantern
    out.append(f'<path d="M110 140 V160" {THIN}/><ellipse cx="110" cy="186" rx="20" ry="26" fill="#e8504a" {THIN}/>'
               '<path d="M98 168 h24 M98 204 h24" stroke="#ffd36b" stroke-width="5" stroke-linecap="round"/>'
               '<path d="M110 212 v14" stroke="#ffd36b" stroke-width="4"/>')
    # cart body
    out.append(f'<rect x="50" y="242" width="300" height="86" rx="10" fill="#f2c27e" {LINE}/>')
    out.append(f'<rect x="40" y="232" width="320" height="18" rx="6" fill="#c98b55" {LINE}/>')
    out.append('<path d="M70 270 H330 M70 300 H330" stroke="#d99a55" stroke-width="4"/>')
    for x in (92, 308):
        out.append(f'<circle cx="{x}" cy="338" r="22" fill="#5f6475" {LINE}/><circle cx="{x}" cy="338" r="8" fill="#c7ccd6"/>')
    # pot with steam
    out.append(f'<path d="M150 186 H250 V222 Q250 236 236 236 H164 Q150 236 150 222 Z" fill="#c7ccd6" {LINE}/>'
               f'<ellipse cx="200" cy="186" rx="50" ry="10" fill="#f6e3b8" {THIN}/>'
               '<circle cx="182" cy="184" r="7" fill="#fff"/><circle cx="204" cy="182" r="7" fill="#fff"/><circle cx="222" cy="186" r="6" fill="#fff"/>')
    out.append(''.join(f'<path d="M{x} 170 q-10 -12 0 -24 q10 -12 0 -22" fill="none" stroke="#d6dde6" stroke-width="5" stroke-linecap="round"/>'
                       for x in (180, 200, 220)))
    # skewers
    for i, x in enumerate((268, 288, 308)):
        out.append(f'<path d="M{x} 232 L{x + 6} 170" stroke="#c98b55" stroke-width="4" stroke-linecap="round"/>')
        out.append(f'<rect x="{x - 6}" y="180" width="20" height="44" rx="9" fill="{["#e8806a", "#f2a93b", "#e8504a"][i]}" transform="rotate(5 {x} 200)" {THIN}/>')
    return "".join(out) + sparkle(360, 190, 0.7) + sparkle(36, 190, 0.6, "#f48f9b")


def cinema():
    """電影院: rows of red cinema seats facing a big glowing screen between red curtains, with a popcorn box."""
    out = []
    # curtains and screen
    out.append(f'<rect x="58" y="44" width="284" height="164" rx="8" fill="#cfe8fb" {LINE}/>')
    out.append('<path d="M70 196 L150 110 L196 160 L240 120 L330 196 Z" fill="#8fd07d"/>'
               '<circle cx="270" cy="86" r="20" fill="#ffd36b"/>'
               '<path d="M110 80 q20 -10 40 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<rect x="58" y="44" width="284" height="164" rx="8" fill="none" {LINE}/>')
    for side in (-1, 1):
        x = 200 + side * 170
        out.append(f'<path d="M{x} 20 Q{x - side * 70} 20 {x - side * 64} 60 Q{x - side * 40} 160 {x - side * 46} 244 H{x} Z" fill="#e8504a" {LINE}/>'
                   f'<path d="M{x - side * 30} 40 Q{x - side * 22} 140 {x - side * 26} 236" fill="none" stroke="#b8392f" stroke-width="5"/>')
    out.append(f'<path d="M20 26 H380" stroke="#b8392f" stroke-width="16" stroke-linecap="round"/>')
    # seats, back row then front row
    for y, n, w in ((262, 5, 62), (316, 4, 78)):
        x0 = 200 - n * w / 2
        for i in range(n):
            x = x0 + i * w + 4
            out.append(f'<rect x="{x}" y="{y}" width="{w - 8}" height="{70 if y > 300 else 56}" rx="16" fill="#d9504a" {LINE}/>'
                       f'<path d="M{x + 10} {y + 12} H{x + w - 18}" stroke="#f08a7e" stroke-width="5" stroke-linecap="round"/>')
    # popcorn box on a front seat
    out.append(f'<path d="M262 278 L272 344 H318 L328 278 Z" fill="#ffffff" {LINE}/>'
               '<path d="M276 278 L282 344 M296 278 V344 M314 278 L308 344" stroke="#e8504a" stroke-width="7"/>'
               f'<path d="M262 278 L272 344 H318 L328 278 Z" fill="none" {LINE}/>')
    out.append(''.join(f'<circle cx="{x}" cy="{y}" r="11" fill="#fff6d8" {THIN}/>' for x, y in
                       ((272, 272), (290, 266), (308, 270), (322, 276), (282, 256), (302, 254))))
    return "".join(out)


def arrow_sign():
    """箭頭: one big fat orange arrow pointing right, with a thick side so it looks solid."""
    shape = "M40 160 H212 V86 L360 200 L212 314 V240 H40 Z"
    out = [shadow(200, 352, 150, 10)]
    out.append(f'<path d="{shape}" transform="translate(10,16)" fill="#d97a2a" {LINE}/>')
    out.append(f'<path d="{shape}" fill="#f7a23b" {LINE}/>')
    out.append('<path d="M58 178 H226 V120" fill="none" stroke="#ffd39a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>')
    return "".join(out) + sparkle(60, 90, 0.9) + sparkle(340, 70, 0.7, "#8fc3ea") + sparkle(84, 320, 0.6, "#f48f9b")


def chain():
    """鍊子: a heavy grey metal chain of interlocking oval links curving across, the last link hanging loose."""
    pts = [(54, 96), (100, 128), (146, 162), (188, 200), (226, 242), (258, 288), (290, 330)]
    out = [shadow(200, 356, 150, 9)]
    for i, (x, y) in enumerate(pts):
        if i + 1 < len(pts):
            nx, ny = pts[i + 1]
        else:
            px, py = pts[i - 1]
            nx, ny = 2 * x - px, 2 * y - py
        ang = math.degrees(math.atan2(ny - y, nx - x))
        if i % 2 == 0:
            out.append(f'<g transform="translate({x},{y}) rotate({ang:.1f})">'
                       f'<rect x="-40" y="-24" width="80" height="48" rx="24" fill="none" stroke="{INK}" stroke-width="22"/>'
                       '<rect x="-40" y="-24" width="80" height="48" rx="24" fill="none" stroke="#b8c0cc" stroke-width="13"/>'
                       '<path d="M-26 -24 H18" stroke="#eef2f7" stroke-width="5" stroke-linecap="round"/></g>')
        else:
            out.append(f'<g transform="translate({x},{y}) rotate({ang:.1f})">'
                       f'<rect x="-42" y="-10" width="84" height="20" rx="10" fill="#9aa3b2" {LINE}/>'
                       '<path d="M-30 -2 H24" stroke="#dfe4ec" stroke-width="5" stroke-linecap="round"/></g>')
    return "".join(out) + sparkle(300, 120, 1.0) + sparkle(110, 280, 0.7, "#8fc3ea")


def shop_clerk():
    """店員: a smiling shop clerk in a green apron with a name badge, standing behind the counter by the cash register."""
    out = []
    # shelves behind
    out.append(f'<rect x="30" y="60" width="340" height="200" rx="8" fill="#fbeed6" {THIN}/>')
    out.append(f'<path d="M30 126 H370 M30 192 H370" {THIN}/>')
    items = [(46, "#e8504a"), (76, "#6f9fd8"), (300, "#7fd07a"), (330, "#f2a93b")]
    for x, c in items:
        out.append(f'<rect x="{x}" y="88" width="24" height="38" rx="5" fill="{c}" {THIN}/>'
                   f'<rect x="{x}" y="160" width="24" height="32" rx="12" fill="{c}" opacity=".8" {THIN}/>')
    # clerk
    out.append(f'<path d="M120 400 Q118 300 150 270 Q200 252 250 270 Q282 300 280 400 Z" fill="#fbfdff" {LINE}/>')
    out.append(f'<path d="M156 280 Q200 270 244 280 L252 400 H148 Z" fill="#3fa06a" {LINE}/>')
    out.append('<path d="M160 280 L140 258 M240 280 L260 258" stroke="#3fa06a" stroke-width="8" stroke-linecap="round"/>')
    out.append(f'<rect x="210" y="300" width="30" height="20" rx="4" fill="#fff" {THIN}/><path d="M216 310 h18" stroke="#9cc7ea" stroke-width="4"/>')
    out.append(f'<rect x="184" y="236" width="32" height="30" rx="10" fill="{SKIN}" {THIN}/>')
    out.append(_head(200, 180, 0.95, "girl"))
    out.append(f'<path d="M140 150 Q200 98 260 150 L262 130 Q200 70 138 130 Z" fill="#3fa06a" {THIN}/>')
    # waving hand
    out.append(_arm("M270 300 Q318 270 312 222", "#fbfdff", 22, (312, 214), 16))
    # counter
    out.append(f'<rect x="20" y="318" width="360" height="70" rx="8" fill="#e8a868" {LINE}/>')
    out.append(f'<rect x="14" y="308" width="372" height="18" rx="6" fill="#c98b55" {LINE}/>')
    # cash register
    out.append(f'<path d="M50 308 V262 H130 V308 Z" fill="#8fc3ea" {LINE}/>'
               f'<rect x="60" y="270" width="60" height="16" rx="3" fill="#2f3a4a"/>'
               '<path d="M66 278 h20" stroke="#7fd07a" stroke-width="4"/>'
               + ''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="#fff"/>' for x in (68, 84, 100, 116) for y in (294,)))
    out.append(f'<path d="M64 262 V236 H116 V262" fill="#cfe6f8" {THIN}/>')
    return "".join(out) + sparkle(350, 290, 0.6)


def playing_house():
    """扮家家酒: two children playing house on a mat — a girl in an apron cooking at a pink toy stove, a boy feeding a teddy bear."""
    out = ['<ellipse cx="200" cy="350" rx="186" ry="28" fill="#fbd0de" stroke="#f4a7bf" stroke-width="4"/>',
           '<path d="M40 350 H360 M120 326 L100 376 M200 322 V378 M280 326 L300 376" stroke="#fff" stroke-width="4" opacity=".7"/>']
    # toy stove
    out.append(f'<rect x="20" y="214" width="96" height="120" rx="10" fill="#f7a6c0" {LINE}/>'
               f'<rect x="34" y="262" width="68" height="56" rx="8" fill="#fbd0de" {THIN}/>'
               '<circle cx="48" cy="244" r="6" fill="#fff"/><circle cx="68" cy="244" r="6" fill="#fff"/>'
               f'<ellipse cx="62" cy="212" rx="30" ry="7" fill="#5f6475"/>'
               f'<path d="M36 186 H90 V206 Q90 214 82 214 H44 Q36 214 36 206 Z" fill="#8fc3ea" {THIN}/>'
               f'<path d="M30 190 h-10 M96 190 h10" {THIN}/>')
    # girl with apron and ladle
    girl = _kid("girl", "#ffd36b", dress=True, shoe="#ec5b56",
                arms=[("M168 214 Q130 240 96 236", "#ffd36b", (90, 234)), ("M236 214 Q262 250 260 290", "#ffd36b", (260, 292))])
    girl += f'<path d="M176 220 H224 L240 312 Q200 322 160 312 Z" fill="#ffffff" {THIN}/><circle cx="200" cy="270" r="8" fill="#f48fb1"/>'
    girl += _outlined("M90 234 L40 150", "#f2a93b", 6) + f'<ellipse cx="38" cy="146" rx="14" ry="9" fill="#f2a93b" {THIN}/>'
    out.append(_place(girl, 152, 362, 0.66))
    # boy with teddy
    boy = _kid("boy", "#8fc3ea", "#5b6fc4", "#5b93d3",
               arms=[("M152 214 Q140 260 176 272", "#8fc3ea", (182, 272)), ("M248 214 Q270 250 236 272", "#8fc3ea", (230, 272))])
    out.append(_place(boy, 286, 362, 0.66))
    # teddy in the boy's arms, and a toy cup
    out.append(f'<circle cx="270" cy="264" r="11" fill="#c98b55" {THIN}/><circle cx="302" cy="264" r="11" fill="#c98b55" {THIN}/>'
               f'<circle cx="286" cy="286" r="26" fill="#c98b55" {THIN}/>'
               f'<ellipse cx="286" cy="294" rx="11" ry="8" fill="#f2d4b0"/><circle cx="278" cy="282" r="3.5" fill="{EYE}"/><circle cx="294" cy="282" r="3.5" fill="{EYE}"/>')
    out.append(f'<path d="M330 330 h26 l-4 20 h-18 z" fill="#a9dcc8" {THIN}/><ellipse cx="343" cy="356" rx="22" ry="5" fill="#fff" {THIN}/>')
    return "".join(out) + sparkle(200, 60, 0.8) + sparkle(360, 120, 0.6, "#f48f9b")


def convex_mirror():
    """反光鏡: a round convex traffic mirror with a thick orange rim on a grey pole, showing a curved road and a little car."""
    out = [shadow(200, 372, 70, 8)]
    out.append(f'<rect x="188" y="236" width="24" height="134" rx="6" fill="#c7ccd6" {LINE}/>')
    out.append('<path d="M196 250 V360" stroke="#fff" stroke-width="5" opacity=".6"/>')
    out.append(f'<rect x="172" y="226" width="56" height="20" rx="6" fill="#9aa3b2" {THIN}/>')
    # mirror
    out.append(f'<circle cx="200" cy="140" r="118" fill="#f28c38" {LINE}/>')
    out.append(f'<path d="M96 96 Q200 0 304 96 Q200 60 96 96 Z" fill="#d9702a"/>')
    out.append(f'<circle cx="200" cy="146" r="92" fill="#dff0fb" {THIN}/>')
    out.append('<clipPath id="cm"><circle cx="200" cy="146" r="92"/></clipPath>')
    out.append('<g clip-path="url(#cm)">'
               '<path d="M90 200 Q200 120 320 200 V260 H90 Z" fill="#bfe3a8"/>'
               '<path d="M110 260 Q140 170 260 160 Q300 160 320 170 V200 Q280 186 250 192 Q170 206 160 260 Z" fill="#9aa3b2"/>'
               '<path d="M140 250 Q160 200 230 184 Q260 178 300 180" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="12 10"/>'
               f'<g transform="translate(206,176) rotate(-14)"><rect x="-26" y="-14" width="52" height="24" rx="8" fill="#e8504a" {THIN}/>'
               f'<rect x="-14" y="-26" width="28" height="16" rx="5" fill="#cfe8fb" {THIN}/>'
               f'<circle cx="-14" cy="12" r="6" fill="{EYE}"/><circle cx="14" cy="12" r="6" fill="{EYE}"/></g>'
               '</g>')
    out.append('<path d="M140 96 Q166 70 204 66" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".85"/>')
    out.append(f'<circle cx="200" cy="146" r="92" fill="none" {LINE}/>')
    return "".join(out) + sparkle(352, 300, 0.8) + sparkle(56, 290, 0.6, "#8fc3ea")


def microscope():
    """顯微鏡: a white-and-blue microscope with an eyepiece, a big focus knob, lenses and a glass slide on the stage."""
    out = [shadow(200, 360, 140, 11)]
    out.append(f'<path d="M84 316 Q84 296 104 296 H300 Q320 296 320 316 V344 H84 Z" fill="#6f9fd8" {LINE}/>')
    # arm
    out.append(f'<path d="M232 296 Q300 240 286 160 Q276 110 226 100 L210 130 Q256 140 256 180 Q256 240 196 280 Z" fill="#fbfdff" {LINE}/>')
    # stage
    out.append(f'<rect x="112" y="226" width="150" height="20" rx="6" fill="#5f6475" {LINE}/>')
    out.append(f'<rect x="128" y="214" width="100" height="14" rx="3" fill="#dff3ff" {THIN}/>'
               '<circle cx="176" cy="221" r="5" fill="#f48fb1"/>')
    out.append(f'<path d="M144 246 V276 H208 V246" fill="#c7ccd6" {THIN}/>')
    out.append(f'<ellipse cx="176" cy="282" rx="18" ry="6" fill="#ffd36b" {THIN}/>')
    # tube
    out.append(f'<g transform="rotate(-24 196 130)"><rect x="168" y="40" width="58" height="140" rx="10" fill="#fbfdff" {LINE}/>'
               f'<rect x="156" y="24" width="82" height="30" rx="10" fill="#6f9fd8" {LINE}/>'
               f'<rect x="178" y="176" width="38" height="34" rx="6" fill="#c7ccd6" {LINE}/>'
               '<path d="M182 70 V160" stroke="#dfe9f5" stroke-width="6" stroke-linecap="round"/></g>')
    out.append(f'<circle cx="266" cy="176" r="26" fill="#6f9fd8" {LINE}/><circle cx="266" cy="176" r="10" fill="#cfe6f8" {THIN}/>')
    return "".join(out) + sparkle(76, 120, 0.9) + sparkle(340, 80, 0.7, "#f48f9b")


def swivel_chair():
    """轉椅: a blue office swivel chair on five little wheels, with curved arrows round it showing that it spins."""
    out = [shadow(200, 366, 140, 11)]
    # back arrow (behind)
    out.append('<path d="M70 230 Q60 170 130 150" fill="none" stroke="#f2a93b" stroke-width="10" stroke-linecap="round"/>')
    # star base and wheels
    for d in ("M200 318 L80 342", "M200 318 L320 342", "M200 318 L130 356", "M200 318 L270 356", "M200 318 L200 340"):
        out.append(_outlined(d, "#5f6475", 12))
    for x, y in ((76, 348), (324, 348), (128, 362), (272, 362)):
        out.append(f'<circle cx="{x}" cy="{y}" r="12" fill="#3f3f4a" {THIN}/>')
    out.append(f'<rect x="188" y="236" width="24" height="84" rx="6" fill="#9aa3b2" {LINE}/>')
    # seat
    out.append(f'<path d="M106 226 Q104 200 130 198 H270 Q296 200 294 226 Q294 248 270 250 H130 Q106 248 106 226 Z" fill="#6f9fd8" {LINE}/>')
    # back
    out.append(f'<path d="M130 196 Q122 80 200 70 Q278 80 270 196 Z" fill="#6f9fd8" {LINE}/>')
    out.append('<path d="M150 170 Q146 108 196 96" fill="none" stroke="#a9c8f0" stroke-width="9" stroke-linecap="round"/>')
    out.append(f'<path d="M200 196 V212" {LINE}/>')
    # arm rests
    for s in (-1, 1):
        x = 200 + s * 110
        out.append(_outlined(f"M{200 + s * 82} 212 Q{x} 214 {x} 176 H{x - s * 30}", "#5f6475", 12))
    # front arrow
    out.append('<path d="M330 240 Q350 290 280 300" fill="none" stroke="#f2a93b" stroke-width="10" stroke-linecap="round"/>')
    out.append(f'<path d="M290 284 L262 304 L294 316 Z" fill="#f2a93b" stroke="#f2a93b" stroke-width="4" stroke-linejoin="round"/>')
    out.append(f'<path d="M116 138 L146 148 L124 166 Z" fill="#f2a93b" stroke="#f2a93b" stroke-width="4" stroke-linejoin="round"/>')
    return "".join(out) + sparkle(340, 90, 0.8) + sparkle(50, 300, 0.6, "#8fc3ea")


def flyer():
    """傳單: a hand holding out a bright paper flyer with a starburst, a little picture and wavy lines, more flyers stacked below."""
    out = [shadow(200, 360, 140, 10)]
    # stack
    for i, c in enumerate(("#cfe6f8", "#fbd0de", "#fff1b8")):
        out.append(f'<rect x="{200 + i * 6}" y="{300 - i * 8}" width="150" height="40" rx="4" fill="{c}" transform="rotate(-4 280 320)" {THIN}/>')
    # flyer held up
    out.append(f'<g transform="rotate(-8 170 170)"><rect x="70" y="40" width="200" height="250" rx="6" fill="#fff1b8" {LINE}/>'
               f'<path d="M118 70 l14 18 l22 -8 l-2 23 l20 12 l-20 12 l2 23 l-22 -8 l-14 18 l-14 -18 l-22 8 l2 -23 l-20 -12 l20 -12 l-2 -23 l22 8 z" '
               f'fill="#e8504a" {THIN}/>'
               '<circle cx="118" cy="128" r="14" fill="#fff"/>'
               f'<rect x="168" y="78" width="80" height="60" rx="6" fill="#a9dcc8" {THIN}/>'
               '<circle cx="190" cy="98" r="9" fill="#ffd36b"/><path d="M172 134 L200 108 L222 128 L234 118 L246 134 Z" fill="#7fbf7a"/>'
               '<path d="M96 188 q14 -8 28 0 t28 0 t28 0 t28 0 t28 0" fill="none" stroke="#c98b55" stroke-width="6" stroke-linecap="round"/>'
               '<path d="M96 216 q14 -8 28 0 t28 0 t28 0 t28 0" fill="none" stroke="#c98b55" stroke-width="5" stroke-linecap="round"/>'
               '<path d="M96 244 q14 -8 28 0 t28 0 t28 0" fill="none" stroke="#c98b55" stroke-width="5" stroke-linecap="round"/>'
               f'<rect x="200" y="236" width="50" height="30" rx="8" fill="#6f9fd8" {THIN}/></g>')
    # hand holding the bottom right corner
    out.append(_arm("M392 330 Q340 300 300 280", "#f6c453", 34, None))
    out.append(f'<path d="M262 262 Q270 240 298 252 Q318 262 314 284 Q306 304 282 298 Z" fill="{SKIN}" {LINE}/>'
               f'<path d="M262 262 Q240 258 238 270 Q242 280 266 278" fill="{SKIN}" {THIN}/>')
    out.append('<path d="M330 120 l24 -10 M336 150 l28 0 M330 180 l24 10" stroke="#f2a93b" stroke-width="6" stroke-linecap="round"/>')
    return "".join(out) + sparkle(46, 320, 0.7)


def restaurant():
    """餐廳: a restaurant front with a striped awning, a fork-plate-knife sign, and big windows showing set tables."""
    out = ['<ellipse cx="200" cy="356" rx="186" ry="16" fill="#e8dccb"/>']
    out.append(f'<rect x="40" y="120" width="320" height="234" rx="6" fill="#fff4e0" {LINE}/>')
    # sign on the roof
    out.append(f'<rect x="110" y="36" width="180" height="74" rx="14" fill="#e8504a" {LINE}/>')
    out.append(f'<path d="M110 110 L120 122 M290 110 L280 122" {THIN}/>')
    out.append(f'<circle cx="200" cy="73" r="26" fill="#fff" {THIN}/><circle cx="200" cy="73" r="16" fill="none" stroke="#f2c4b8" stroke-width="4"/>')
    out.append(_outlined("M156 52 V96 M148 52 V68 Q156 76 164 68 V52", "#ffffff", 4))
    out.append(_outlined("M244 52 Q256 66 246 82 V96", "#ffffff", 6))
    # awning
    for i in range(8):
        x = 30 + i * 42.5
        c = "#3fa06a" if i % 2 == 0 else "#ffffff"
        out.append(f'<path d="M{x} 128 H{x + 42.5} V160 Q{x + 21} 178 {x} 160 Z" fill="{c}" {THIN}/>')
    out.append(f'<rect x="26" y="118" width="348" height="14" rx="5" fill="#2c7d4f" {THIN}/>')
    # windows with tables
    for wx in (58, 252):
        out.append(f'<rect x="{wx}" y="194" width="92" height="96" rx="6" fill="#cfe8fb" {LINE}/>')
        out.append(f'<path d="M{wx + 8} 262 H{wx + 84} L{wx + 80} 284 H{wx + 12} Z" fill="#f7a6a0" {THIN}/>'
                   f'<ellipse cx="{wx + 46}" cy="258" rx="18" ry="5" fill="#fff" {THIN}/>'
                   f'<path d="M{wx + 46} 244 V230 M{wx + 42} 230 h8" stroke="#ffd36b" stroke-width="4" stroke-linecap="round"/>'
                   f'<path d="M{wx + 46} 222 q4 -6 0 -10" stroke="#f2a93b" stroke-width="3" fill="none"/>')
    # door
    out.append(f'<rect x="166" y="206" width="68" height="148" rx="6" fill="#c98b55" {LINE}/>'
               f'<rect x="178" y="220" width="44" height="54" rx="4" fill="#cfe8fb" {THIN}/>'
               '<circle cx="222" cy="296" r="5" fill="#ffd36b"/>')
    # potted plants
    for x in (36, 364):
        out.append(f'<path d="M{x - 16} 326 H{x + 16} L{x + 12} 354 H{x - 12} Z" fill="#e8806a" {THIN}/>'
                   f'<circle cx="{x}" cy="314" r="18" fill="#7fd07a" {THIN}/>')
    return "".join(out) + sparkle(340, 60, 0.8) + sparkle(60, 70, 0.6, "#f48f9b")


# ---------- ㄣ ----------

def june_beetle():
    """金龜子: a shiny green-gold beetle seen from above, with a hard split shell, fan-tipped feelers and six legs, on a leaf."""
    out = ['<defs><linearGradient id="jb" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#9fe08a"/>'
           '<stop offset=".55" stop-color="#3fae6a"/><stop offset="1" stop-color="#c9b13a"/></linearGradient></defs>']
    out.append(f'<path d="M40 330 Q120 200 300 210 Q380 240 360 330 Q200 390 40 330 Z" fill="#a9dc8f" {LINE}/>')
    out.append('<path d="M60 324 Q200 290 350 300 M140 304 L120 262 M220 296 L220 236 M290 300 L320 250" fill="none" stroke="#7fbf6a" stroke-width="5" stroke-linecap="round"/>')
    # legs
    for d in ("M150 170 L96 140 L80 150", "M148 220 L86 222 L72 240", "M156 270 L104 304 L98 324",
              "M250 170 L304 140 L320 150", "M252 220 L314 222 L328 240", "M244 270 L296 304 L302 324"):
        out.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>')
    # feelers with fan tips
    for s in (-1, 1):
        out.append(f'<path d="M{200 + s * 14} 84 Q{200 + s * 30} 50 {200 + s * 48} 44" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
        out.append(''.join(f'<ellipse cx="{200 + s * 54}" cy="44" rx="5" ry="13" transform="rotate({a * s} {200 + s * 50} 46)" fill="#c9b13a" {THIN}/>'
                           for a in (-30, 10, 50)))
    # head and thorax
    out.append(f'<ellipse cx="200" cy="98" rx="30" ry="22" fill="#2f8a55" {LINE}/>')
    out.append(f'<path d="M140 150 Q140 112 200 112 Q260 112 260 150 Q250 160 200 160 Q150 160 140 150 Z" fill="url(#jb)" {LINE}/>')
    # wing cases
    out.append(f'<path d="M142 156 Q130 250 156 300 Q178 330 200 330 Q222 330 244 300 Q270 250 258 156 Z" fill="url(#jb)" {LINE}/>')
    out.append(f'<path d="M200 158 V328" {THIN}/>')
    out.append('<path d="M162 176 Q154 240 172 290" fill="none" stroke="#e6ffd8" stroke-width="10" stroke-linecap="round" opacity=".8"/>'
               '<path d="M166 126 q20 -8 40 -6" fill="none" stroke="#e6ffd8" stroke-width="6" stroke-linecap="round" opacity=".8"/>'
               '<path d="M224 180 Q238 230 230 270" fill="none" stroke="#2f8a55" stroke-width="4" opacity=".5"/>')
    out.append(f'<circle cx="184" cy="96" r="6" fill="{EYE}"/><circle cx="216" cy="96" r="6" fill="{EYE}"/>'
               '<circle cx="186" cy="94" r="2" fill="#fff"/><circle cx="218" cy="94" r="2" fill="#fff"/>')
    return "".join(out) + sparkle(110, 200, 0.8) + sparkle(296, 120, 1.0) + sparkle(330, 70, 0.6, "#f48f9b")


def _dollar(cx, cy, s, color):
    return _outlined(f"M{cx + 12 * s} {cy - 14 * s} Q{cx} {cy - 22 * s} {cx - 10 * s} {cy - 14 * s} Q{cx - 18 * s} {cy - 4 * s} {cx} {cy} "
                     f"Q{cx + 18 * s} {cy + 4 * s} {cx + 10 * s} {cy + 14 * s} Q{cx} {cy + 22 * s} {cx - 12 * s} {cy + 14 * s} "
                     f"M{cx} {cy - 26 * s} V{cy + 26 * s}", color, 5 * s)


def bank():
    """銀行: a bank building with a triangle roof, white pillars and steps, a big gold coin sign and a stack of coins by the door."""
    out = [shadow(200, 360, 170, 10)]
    out.append(f'<path d="M30 140 L200 46 L370 140 Z" fill="#e8eef7" {LINE}/>')
    out.append(f'<circle cx="200" cy="108" r="28" fill="#f7c948" {LINE}/>' + _dollar(200, 108, 0.9, "#d9952a"))
    out.append(f'<rect x="40" y="138" width="320" height="22" rx="4" fill="#c7d3e6" {LINE}/>')
    out.append(f'<rect x="56" y="160" width="288" height="150" fill="#f4f7fb" {LINE}/>')
    for x in (78, 138, 236, 296):
        out.append(f'<rect x="{x}" y="166" width="28" height="140" rx="4" fill="#ffffff" {THIN}/>'
                   f'<path d="M{x + 9} 176 V296 M{x + 19} 176 V296" stroke="#dfe6f0" stroke-width="3"/>'
                   f'<rect x="{x - 4}" y="160" width="36" height="10" rx="3" fill="#dfe6f0" {THIN}/>')
    out.append(f'<path d="M172 310 V220 Q200 196 228 220 V310 Z" fill="#6f9fd8" {LINE}/><path d="M200 210 V310" {THIN}/>')
    for i, w in enumerate((300, 320, 340)):
        out.append(f'<rect x="{200 - w / 2}" y="{310 + i * 14}" width="{w}" height="14" rx="3" fill="#dfe6f0" {THIN}/>')
    # coin stack
    for i in range(4):
        out.append(f'<ellipse cx="350" cy="{330 - i * 12}" rx="26" ry="9" fill="#f2b632" {THIN}/>')
    out.append(f'<circle cx="352" cy="264" r="22" fill="#f7c948" {THIN}/>' + _dollar(352, 264, 0.65, "#d9952a"))
    return "".join(out) + sparkle(70, 70, 0.9) + sparkle(330, 60, 0.7)


def drink():
    """飲料: a tall take-away drink cup with a sealed film top, a fat straw, ice cubes and peach-coloured drink, with a smaller green-tea cup."""
    out = [shadow(200, 360, 140, 10)]
    # smaller cup behind
    out.append(f'<path d="M248 170 H340 L330 346 H258 Z" fill="#d8efb8" {LINE}/>'
               f'<path d="M250 200 H338" stroke="#fff" stroke-width="5" opacity=".7"/>'
               f'<ellipse cx="294" cy="170" rx="46" ry="10" fill="#fdfbe8" {THIN}/>')
    out.append(_outlined("M310 172 L330 90", "#a9dcc8", 12))
    # main cup
    out.append(f'<path d="M96 126 H244 L228 350 H112 Z" fill="#f9c3a0" {LINE}/>')
    out.append('<path d="M98 150 H242 L240 170 H100 Z" fill="#fde6d4"/>')
    for x, y, a in ((126, 196, 12), (184, 214, -10), (148, 256, 20), (206, 270, -6), (130, 306, 8)):
        out.append(f'<rect x="{x}" y="{y}" width="34" height="34" rx="8" transform="rotate({a} {x + 17} {y + 17})" fill="#ffffff" fill-opacity=".7" stroke="#fbe0cf" stroke-width="4"/>')
    out.append('<path d="M110 150 L124 340" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".6"/>')
    out.append(f'<path d="M96 126 H244 L228 350 H112 Z" fill="none" {LINE}/>')
    # sealed film top
    out.append(f'<ellipse cx="170" cy="126" rx="76" ry="16" fill="#fffaf0" {LINE}/>'
               '<path d="M120 124 q12 -8 24 0 t24 0 t24 0 t24 0" fill="none" stroke="#f48fb1" stroke-width="4" stroke-linecap="round"/>')
    # straw
    out.append(_outlined("M180 124 L214 30", "#e8504a", 16))
    out.append('<path d="M190 106 L200 78 M205 64 L211 48" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    # cup sleeve and drops
    out.append(f'<path d="M106 230 H234 L230 280 H110 Z" fill="#ffffff" {THIN}/>'
               f'<path d="M150 255 q10 -12 20 0 q10 12 20 0" fill="none" stroke="#f2a05a" stroke-width="5" stroke-linecap="round"/>')
    out.append(''.join(f'<path d="M{x} {y} q-5 8 0 12 q5 -4 0 -12 Z" fill="#cfe8fb"/>' for x, y in ((90, 200), (252, 240), (82, 270))))
    return "".join(out) + sparkle(60, 120, 0.8) + sparkle(350, 70, 0.7, "#f48f9b")


def soldier():
    """軍人: a friendly soldier in a green camouflage uniform and helmet, standing straight and saluting."""
    camo = "#6f9a5a"
    body = _kid("boy", camo, camo, "#3f3f4a",
                arms=[("M152 214 Q140 256 144 296", camo, (144, 298)),
                      ("M248 214 Q318 196 268 104", camo, None)])
    out = [shadow(200, 372, 90, 9), body]
    # camo spots
    out.append(''.join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#4f7a44" opacity=".8"/>' for x, y, rx, ry in
                       ((176, 226, 12, 7), (222, 246, 14, 8), (190, 266, 10, 6), (232, 214, 8, 5), (176, 302, 10, 6), (224, 304, 9, 5))))
    out.append(f'<path d="M160 200 Q200 190 240 200 L252 280 H148 Z" fill="none" {LINE}/>')
    out.append(f'<rect x="150" y="266" width="100" height="14" rx="4" fill="#4f6a3a" {THIN}/><rect x="190" y="264" width="20" height="18" rx="3" fill="#d9b04a" {THIN}/>')
    # boots
    out.append(f'<rect x="160" y="336" width="32" height="30" rx="6" fill="#3f3f4a" {THIN}/><rect x="208" y="336" width="32" height="30" rx="6" fill="#3f3f4a" {THIN}/>')
    # helmet
    out.append(f'<path d="M126 112 Q124 44 200 40 Q276 44 274 112 Q200 96 126 112 Z" fill="#5a8048" {LINE}/>'
               f'<path d="M118 114 Q200 92 282 114" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
               '<path d="M118 114 Q200 92 282 114" fill="none" stroke="#4f6a3a" stroke-width="6" stroke-linecap="round"/>'
               '<ellipse cx="170" cy="70" rx="12" ry="7" fill="#4f6a3a"/><ellipse cx="226" cy="80" rx="14" ry="7" fill="#4f6a3a"/>')
    # saluting hand at the brow
    out.append(f'<path d="M246 118 L276 92 Q286 86 290 96 L262 126 Z" fill="{SKIN}" {THIN}/>')
    out.append(f'<path d="M226 230 l6 6 l8 -10" fill="none" stroke="#ffd36b" stroke-width="4" stroke-linecap="round"/>')
    return "".join(out) + sparkle(330, 60, 0.8) + sparkle(70, 120, 0.6, "#a9dcc8")


def groom():
    """新郎: a smiling groom in a black suit with a red bow tie and a flower on his lapel, under a flowery wedding arch with hearts."""
    out = []
    # flower arch
    out.append(f'<path d="M40 370 V180 A160 150 0 0 1 360 180 V370" fill="none" stroke="{INK}" stroke-width="22"/>'
               '<path d="M40 370 V180 A160 150 0 0 1 360 180 V370" fill="none" stroke="#bfe3a8" stroke-width="13"/>')
    for i in range(13):
        t = i / 12
        if t < 0.25:
            x, y = 40, 370 - (370 - 180) * t / 0.25
        elif t > 0.75:
            x, y = 360, 180 + (370 - 180) * (t - 0.75) / 0.25
        else:
            a = math.pi * (1 - (t - 0.25) / 0.5)
            x, y = 200 + 160 * math.cos(a), 180 - 150 * math.sin(a)
        c = ["#f7a6c0", "#ffffff", "#f48fb1"][i % 3]
        out.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="14" fill="{c}" {THIN}/><circle cx="{x:.0f}" cy="{y:.0f}" r="5" fill="#ffd36b"/>')
    suit = "#3a3a48"
    g = _kid("boy", suit, suit, "#2a2a33",
             arms=[("M152 214 Q130 256 134 294", suit, (134, 296)), ("M248 214 Q270 256 266 294", suit, (266, 296))])
    out.append(_place(g, 200, 368, 0.92))

    def P(x, y):
        return 200 + (x - 200) * 0.92, 368 + (y - 368) * 0.92
    x0, y0 = P(184, 200)
    x1, y1 = P(200, 262)
    x2, y2 = P(216, 200)
    out.append(f'<path d="M{x0} {y0} L{x1} {y1} L{x2} {y2} Z" fill="#ffffff" {THIN}/>')
    bx, by = P(200, 210)
    out.append(f'<path d="M{bx} {by} l-20 -10 v20 z M{bx} {by} l20 -10 v20 z" fill="#e8504a" {THIN}/><circle cx="{bx}" cy="{by}" r="6" fill="#e8504a" {THIN}/>')
    fx, fy = P(232, 226)
    out.append(''.join(f'<circle cx="{fx + 8 * math.cos(a)}" cy="{fy + 8 * math.sin(a)}" r="7" fill="#ffffff" {THIN}/>' for a in (0, 1.26, 2.51, 3.77, 5.03)))
    out.append(f'<circle cx="{fx}" cy="{fy}" r="5" fill="#ffd36b"/>')
    out.append(f'<path d="M{fx - 4} {fy + 10} l-6 14" stroke="#7fd07a" stroke-width="4" stroke-linecap="round"/>')
    for x, y, s in ((96, 120, 1.0), (300, 110, 0.8), (320, 170, 0.6)):
        out.append(f'<path transform="translate({x},{y}) scale({s})" d="M0 10 C-26 -8 -14 -28 0 -14 C14 -28 26 -8 0 10 Z" fill="#f48fb1" {THIN}/>')
    return "".join(out)


def fish_scales():
    """鱗片: a fish with a big round zoom bubble showing its shiny overlapping scales up close."""
    out = []
    # fish bottom left
    out.append(shadow(118, 362, 96, 8))
    out.append(f'<path d="M30 300 Q100 226 186 300 Q100 374 30 300 Z" fill="#8fc3ea" {LINE}/>'
               f'<path d="M180 300 L222 268 V332 Z" fill="#6f9fd8" {LINE}/>'
               f'<path d="M96 254 Q120 236 140 262" fill="#6f9fd8" {THIN}/>'
               f'<circle cx="58" cy="292" r="8" fill="{EYE}"/><circle cx="60" cy="289" r="2.5" fill="#fff"/>'
               f'<path d="M80 276 q-8 24 0 48" fill="none" {THIN}/>')
    for r, y in enumerate((282, 300, 318)):
        for k in range(4):
            x = 104 + k * 18 + (9 if r % 2 else 0)
            out.append(f'<path d="M{x - 8} {y - 8} q8 14 16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>')
    out.append(f'<circle cx="138" cy="296" r="30" fill="none" stroke="#e8504a" stroke-width="5"/>')
    out.append('<path d="M150 268 L196 214 M166 300 L278 272" stroke="#e8504a" stroke-width="4" stroke-dasharray="8 8"/>')
    # zoom bubble
    out.append('<clipPath id="fs"><circle cx="256" cy="140" r="112"/></clipPath>')
    cols = ["#dcecf9", "#c6e0f5", "#b2d4f0", "#9fc7eb", "#8dbbe6", "#7cafe0", "#6f9fd8", "#6393cf"]
    sc = []
    for r in reversed(range(8)):
        y = 50 + r * 30
        off = 0 if r % 2 == 0 else 24
        for k in range(-1, 8):
            x = 140 + off + k * 48
            sc.append(f'<path d="M{x - 26} {y - 40} V{y} A26 26 0 0 0 {x + 26} {y} V{y - 40} Z" fill="{cols[r]}" stroke="{INK}" stroke-width="3.5"/>'
                      f'<path d="M{x - 12} {y + 12} q10 8 22 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>')
    out.append('<circle cx="256" cy="140" r="112" fill="#6f9fd8"/>')
    out.append(f'<g clip-path="url(#fs)">{"".join(sc)}</g>')
    out.append(f'<circle cx="256" cy="140" r="112" fill="none" stroke="{INK}" stroke-width="12"/>'
               '<circle cx="256" cy="140" r="112" fill="none" stroke="#ffffff" stroke-width="5"/>')
    return "".join(out) + sparkle(110, 70, 0.9) + sparkle(370, 300, 0.7, "#f48f9b")


def hot_spring():
    """溫泉: a steaming rocky hot-spring pool with a snow monkey relaxing in the water, a towel on its head."""
    out = []
    # steam
    for x in (90, 150, 260, 320):
        out.append(f'<path d="M{x} 170 q-14 -20 0 -40 q14 -20 0 -40" fill="none" stroke="#e6ecf4" stroke-width="9" stroke-linecap="round"/>')
    # pool
    out.append(f'<ellipse cx="200" cy="280" rx="176" ry="74" fill="#9ad6d0" {LINE}/>')
    out.append('<path d="M70 290 q30 -12 60 0 t60 0 M220 310 q30 -12 60 0 t60 0 M120 326 q20 -8 40 0" fill="none" stroke="#d6f1ee" stroke-width="5" stroke-linecap="round"/>')
    # monkey in the water
    out.append(f'<ellipse cx="200" cy="262" rx="62" ry="30" fill="#b99272" {LINE}/>')
    out.append(f'<circle cx="200" cy="210" r="56" fill="#b99272" {LINE}/>')
    out.append(f'<circle cx="146" cy="214" r="14" fill="#e9a6a0" {THIN}/><circle cx="254" cy="214" r="14" fill="#e9a6a0" {THIN}/>')
    out.append(f'<path d="M160 214 Q160 180 200 182 Q240 180 240 214 Q244 250 200 252 Q156 250 160 214 Z" fill="#f4b1a8" {THIN}/>')
    out.append(f'<path d="M184 210 q6 -6 12 0 M204 210 q6 -6 12 0" fill="none" stroke="{EYE}" stroke-width="4" stroke-linecap="round"/>'
               f'<path d="M190 232 q10 8 20 0" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>'
               f'<ellipse cx="174" cy="226" rx="8" ry="5" fill="#e97a7a" opacity=".6"/><ellipse cx="226" cy="226" rx="8" ry="5" fill="#e97a7a" opacity=".6"/>')
    out.append(f'<path d="M168 162 Q200 140 232 162 L226 172 Q200 160 174 172 Z" fill="#ffffff" {THIN}/><path d="M184 154 V168 M200 150 V164 M216 154 V168" stroke="#8fc3ea" stroke-width="3"/>')
    # water line over the monkey
    out.append(f'<path d="M120 268 Q200 252 280 268 Q300 300 200 306 Q100 300 120 268 Z" fill="#9ad6d0" opacity=".85"/>')
    out.append('<path d="M140 272 q20 -8 40 0 t40 0 t40 0" fill="none" stroke="#d6f1ee" stroke-width="4" stroke-linecap="round"/>')
    # rocks around
    for x, y, rx, ry in ((40, 300, 36, 30), (80, 344, 42, 26), (160, 360, 44, 22), (246, 362, 44, 20), (322, 346, 44, 26), (362, 296, 32, 30), (70, 236, 30, 22), (340, 236, 28, 22)):
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#b8b4ae" {THIN}/>'
                   f'<path d="M{x - rx * 0.5} {y - ry * 0.4} q{rx * 0.3} -{ry * 0.3} {rx * 0.6} -{ry * 0.1}" fill="none" stroke="#e2dfda" stroke-width="4" stroke-linecap="round"/>')
    return "".join(out)


def mosquito_net():
    """蚊帳: a bed with a pillow and blanket under a see-through white net tent, a mosquito stuck outside."""
    out = [shadow(200, 366, 170, 10)]
    # bed
    out.append(f'<rect x="40" y="250" width="320" height="60" rx="10" fill="#fdf6ea" {LINE}/>')
    out.append(f'<path d="M150 250 H350 Q360 250 360 262 V296 H150 Z" fill="#8fc3ea" {THIN}/>'
               '<path d="M180 262 h30 M230 276 h30 M290 264 h30" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<ellipse cx="96" cy="246" rx="44" ry="20" fill="#ffffff" {THIN}/>')
    out.append(f'<rect x="30" y="300" width="340" height="24" rx="6" fill="#c98b55" {LINE}/>'
               f'<path d="M44 324 V356 M356 324 V356" {LINE}/>')
    # net tent
    net = "M200 40 L40 120 V312 H360 V120 Z"
    out.append(f'<path d="M200 40 L40 120 V312 H360 V120 Z" fill="#ffffff" fill-opacity=".45" {THIN}/>')
    grid = []
    for x in range(52, 360, 18):
        grid.append(f'M{x} {120 if x <= 40 else 0} V312')
    out.append('<clipPath id="mn"><path d="' + net + '"/></clipPath>')
    lines = "".join(f'<path d="M{x} 30 V312" stroke="#d6dde6" stroke-width="2"/>' for x in range(50, 360, 16))
    lines += "".join(f'<path d="M30 {y} H370" stroke="#d6dde6" stroke-width="2"/>' for y in range(54, 312, 16))
    out.append(f'<g clip-path="url(#mn)" opacity=".8">{lines}</g>')
    out.append(f'<path d="M200 40 L40 120 V312 M200 40 L360 120 V312 M200 40 L150 312 M200 40 L250 312" fill="none" stroke="#c9ccd6" stroke-width="4"/>')
    out.append(f'<path d="M200 40 V20" {THIN}/><circle cx="200" cy="16" r="6" fill="#c98b55" {THIN}/>')
    # mosquito outside
    out.append(f'<g transform="translate(360,70)"><ellipse cx="0" cy="0" rx="14" ry="7" fill="#7a6a6a" {THIN}/>'
               f'<ellipse cx="-4" cy="-12" rx="7" ry="12" fill="#e6f4fc" stroke="#8fc3ea" stroke-width="2"/>'
               f'<ellipse cx="6" cy="-12" rx="7" ry="12" fill="#e6f4fc" stroke="#8fc3ea" stroke-width="2"/>'
               f'<path d="M-14 0 L-28 4 M-8 6 L-12 16 M2 6 L4 16 M10 4 L16 14" stroke="{INK}" stroke-width="2.5"/></g>')
    out.append('<path d="M326 92 l-8 -4 M330 102 l-10 2" stroke="#e8504a" stroke-width="3" stroke-linecap="round"/>')
    return "".join(out) + sparkle(60, 60, 0.7, "#8fc3ea")


def house_number():
    """門牌: a blue house-number plate with a white border on a brick wall, a big number and wavy street-name lines."""
    out = []
    out.append(f'<rect x="20" y="40" width="360" height="320" rx="10" fill="#f2c4a4" {LINE}/>')
    br = []
    for i, y in enumerate(range(80, 360, 40)):
        br.append(f'M20 {y} H380')
        off = 0 if i % 2 else 40
        for x in range(20 + off, 380, 80):
            br.append(f'M{x} {y - 40} V{y}')
    out.append(f'<path d="{" ".join(br)}" stroke="#e0a988" stroke-width="4"/>')
    out.append(shadow(206, 300, 140, 9))
    out.append(f'<rect x="64" y="110" width="272" height="180" rx="14" fill="#2f6db5" {LINE}/>')
    out.append('<rect x="78" y="124" width="244" height="152" rx="8" fill="none" stroke="#fff" stroke-width="5"/>')
    out.append('<path d="M100 156 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    # number 25
    out.append('<path d="M140 196 Q142 180 162 180 Q182 180 182 198 Q182 214 140 256 H186" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append('<path d="M252 180 H214 L210 214 Q220 208 232 208 Q256 208 256 232 Q256 256 232 256 Q216 256 208 246" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>')
    for x, y in ((80, 128), (320, 128), (80, 272), (320, 272)):
        out.append(f'<circle cx="{x}" cy="{y}" r="4" fill="#cfd6e0"/>')
    return "".join(out)


def enoki():
    """金針菇: a bunch of long thin white enoki mushrooms with tiny round caps, held together at the root by a green band."""
    out = [shadow(200, 360, 100, 10)]
    stems = []
    for i in range(15):
        t = i / 14
        top_x = 96 + 208 * t
        top_y = 92 + 40 * abs(t - 0.5) * 2 + (12 if i % 2 else 0)
        base_x = 176 + 48 * t
        stems.append((top_x, top_y, base_x))
    for tx, ty, bx in stems:
        d = f"M{bx:.0f} 300 Q{(tx + bx) / 2:.0f} 200 {tx:.0f} {ty + 14:.0f}"
        out.append(_outlined(d, "#fffbea", 7))
    for tx, ty, bx in stems:
        out.append(f'<ellipse cx="{tx:.0f}" cy="{ty:.0f}" rx="15" ry="12" fill="#fff6d8" {THIN}/>'
                   f'<path d="M{tx - 8:.0f} {ty - 3:.0f} q5 -5 10 -4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>')
    out.append(f'<path d="M168 300 Q200 290 232 300 L240 346 Q200 362 160 346 Z" fill="#d9b98a" {LINE}/>')
    out.append(f'<rect x="160" y="270" width="80" height="26" rx="8" fill="#7fbf7a" {LINE}/>')
    return "".join(out) + sparkle(64, 220, 0.8) + sparkle(336, 220, 0.7, "#a9dcc8")


def milky_way():
    """銀河: a dark night sky with a wide glowing band of stars sweeping across it, above dark hills."""
    out = ['<defs><linearGradient id="mw" x1="0" x2="1" y1="1" y2="0"><stop offset="0" stop-color="#b48fe0" stop-opacity="0"/>'
           '<stop offset=".5" stop-color="#f7c6e8" stop-opacity=".95"/><stop offset="1" stop-color="#8fc3ea" stop-opacity="0"/></linearGradient></defs>']
    out.append('<clipPath id="sky"><rect x="30" y="30" width="340" height="340" rx="40"/></clipPath>')
    inner = ['<rect x="30" y="30" width="340" height="340" fill="#2a2f5a"/>']
    inner.append('<path d="M0 330 Q120 220 210 160 Q300 100 420 40 L420 110 Q300 170 230 220 Q140 290 40 400 Z" fill="url(#mw)"/>')
    inner.append('<path d="M40 340 Q140 250 220 190 Q300 136 400 80" fill="none" stroke="#fff6fb" stroke-width="22" stroke-linecap="round" opacity=".55"/>')
    import random
    rnd = random.Random(7)
    for _ in range(70):
        t = rnd.random()
        x = 40 + 340 * t + rnd.uniform(-40, 40)
        y = 340 - 260 * t + rnd.uniform(-50, 50)
        inner.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rnd.choice((2, 2.5, 3, 4))}" fill="#ffffff" opacity="{rnd.choice((.6, .8, 1))}"/>')
    for _ in range(14):
        x, y = rnd.uniform(40, 360), rnd.uniform(40, 300)
        inner.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="2.5" fill="#ffe9a8"/>')
    inner.append('<path d="M30 330 Q100 290 170 320 Q250 280 370 320 V370 H30 Z" fill="#1d2244"/>')
    out.append(f'<g clip-path="url(#sky)">{"".join(inner)}</g>')
    out.append(f'<rect x="30" y="30" width="340" height="340" rx="40" fill="none" {LINE}/>')
    return "".join(out) + sparkle(90, 90, 0.9) + sparkle(300, 250, 0.7) + sparkle(320, 70, 0.6, "#fff6fb")


def speaker():
    """音響: a pair of stereo speakers with big round woofers and small tweeters, sound waves and music notes coming out."""
    out = [shadow(200, 352, 170, 10)]
    for x in (54, 230):
        out.append(f'<rect x="{x}" y="110" width="116" height="236" rx="16" fill="#5f6475" {LINE}/>')
        cx = x + 58
        out.append(f'<circle cx="{cx}" cy="156" r="24" fill="#3a3d48" {THIN}/><circle cx="{cx}" cy="156" r="10" fill="#c7ccd6" {THIN}/>')
        out.append(f'<circle cx="{cx}" cy="262" r="50" fill="#3a3d48" {THIN}/><circle cx="{cx}" cy="262" r="34" fill="#8fc3ea" {THIN}/>'
                   f'<circle cx="{cx}" cy="262" r="14" fill="#3a3d48" {THIN}/>'
                   f'<path d="M{cx - 22} 244 q10 -10 22 -10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
        out.append(f'<path d="M{x + 14} 124 V330" stroke="#7a7f8e" stroke-width="5" stroke-linecap="round"/>')
    for r in (22, 40):
        for s, x0 in ((1, 354), (-1, 46)):
            out.append(f'<path d="M{x0} {262 - r} Q{x0 + s * r * 0.6} 262 {x0} {262 + r}" fill="none" stroke="#f2a93b" stroke-width="6" stroke-linecap="round" transform="translate({s * (r - 18) * 0.7} 0)"/>')
    out.append(_note(116, 70, 1.1, "#f48f9b") + _note(206, 60, 0.9, "#ffd36b") + _note(300, 70, 1.0, "#a9dcc8"))
    return "".join(out)


def _ginkgo_leaf(x, y, ang, s=1.0, color="#f7c948", dark="#d9a520"):
    return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
            f'<path d="M0 0 L0 70" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
            f'<path d="M0 0 L0 70" stroke="#c9a24a" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="M0 0 Q-80 -40 -84 -100 Q-50 -128 -8 -112 L0 -86 L8 -112 Q50 -128 84 -100 Q80 -40 0 0 Z" fill="{color}" {LINE}/>'
            f'<path d="M0 -6 L-62 -98 M0 -6 L-36 -110 M0 -6 L-14 -104 M0 -6 L14 -104 M0 -6 L36 -110 M0 -6 L62 -98" stroke="{dark}" stroke-width="3" opacity=".7"/>'
            '</g>')


def ginkgo():
    """銀杏: three fan-shaped ginkgo leaves, golden yellow with a notch in the middle and fine radiating veins."""
    out = [shadow(200, 350, 140, 9)]
    out.append(_ginkgo_leaf(110, 250, -40, 0.9, "#cfe08a", "#9cb84a"))
    out.append(_ginkgo_leaf(292, 260, 38, 0.95, "#f7b84a", "#d98a2a"))
    out.append(_ginkgo_leaf(200, 220, 0, 1.25))
    return "".join(out) + sparkle(60, 80, 0.9) + sparkle(340, 90, 0.7) + sparkle(330, 330, 0.6, "#f48f9b")


def greenhouse():
    """溫室: a glass greenhouse with a curved see-through roof and walls, rows of green plants and red tomatoes inside."""
    out = ['<ellipse cx="200" cy="352" rx="186" ry="18" fill="#bfe3a8" stroke="#9cc98a" stroke-width="4"/>']
    # plants inside (drawn first, glass over them)
    for x in (90, 150, 250, 310):
        out.append(f'<path d="M{x} 340 V250" stroke="#5aa85a" stroke-width="5"/>'
                   f'<ellipse cx="{x - 16}" cy="270" rx="16" ry="9" fill="#7fd07a" transform="rotate(-30 {x - 16} 270)" {THIN}/>'
                   f'<ellipse cx="{x + 16}" cy="250" rx="16" ry="9" fill="#7fd07a" transform="rotate(30 {x + 16} 250)" {THIN}/>'
                   f'<ellipse cx="{x - 14}" cy="300" rx="16" ry="9" fill="#7fd07a" transform="rotate(-20 {x - 14} 300)" {THIN}/>'
                   f'<circle cx="{x + 12}" cy="290" r="10" fill="#e8504a" {THIN}/><circle cx="{x - 4}" cy="240" r="9" fill="#e8504a" {THIN}/>')
    for x in (60, 120, 220, 280):
        out.append(f'<rect x="{x}" y="326" width="60" height="22" rx="4" fill="#c98b55" {THIN}/>')
    # glass
    out.append(f'<path d="M40 348 V190 Q40 80 200 64 Q360 80 360 190 V348 Z" fill="#dff3ff" fill-opacity=".45" {LINE}/>')
    frame = ("M40 190 H360 M40 270 H360 M120 348 V190 M280 348 V190 M200 64 V348 "
             "M120 190 Q118 110 200 64 M280 190 Q282 110 200 64")
    out.append(f'<path d="{frame}" fill="none" stroke="#ffffff" stroke-width="10"/>')
    out.append(f'<path d="{frame}" fill="none" stroke="#a9b8c8" stroke-width="3"/>')
    out.append(f'<path d="M40 348 V190 Q40 80 200 64 Q360 80 360 190 V348" fill="none" {LINE}/>')
    out.append('<path d="M60 170 Q66 120 110 98 M230 210 L260 180 M70 240 L100 210" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>')
    out.append(f'<path d="M176 348 V286 H224 V348" fill="#cfe8fb" fill-opacity=".6" {THIN}/>')
    return "".join(out) + sparkle(352, 50, 0.9) + sparkle(40, 50, 0.6, "#8fc3ea")


def powder_compact():
    """粉餅: an open round powder compact — a mirror in the lid, a pressed beige powder cake below — and a fluffy pink puff."""
    out = [shadow(190, 352, 150, 11)]
    # lid with mirror
    out.append(f'<ellipse cx="170" cy="128" rx="118" ry="90" fill="#f7a6c0" {LINE}/>')
    out.append(f'<ellipse cx="170" cy="130" rx="94" ry="70" fill="#e6f4fc" {THIN}/>')
    out.append('<path d="M110 110 Q130 80 168 74 M120 140 Q140 106 186 96" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>')
    # hinge
    out.append(f'<rect x="146" y="210" width="48" height="16" rx="6" fill="#d9a520" {THIN}/>')
    # base with powder
    out.append(f'<ellipse cx="170" cy="282" rx="128" ry="62" fill="#f48fb1" {LINE}/>')
    out.append(f'<ellipse cx="170" cy="270" rx="118" ry="54" fill="#f7a6c0" {LINE}/>')
    out.append(f'<ellipse cx="170" cy="270" rx="96" ry="40" fill="#f3d1b0" {THIN}/>')
    out.append('<ellipse cx="170" cy="270" rx="70" ry="28" fill="none" stroke="#e8bc96" stroke-width="3"/>'
               '<path d="M130 262 q20 -10 44 -6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
    # puff
    out.append(f'<g transform="rotate(-14 316 300)"><ellipse cx="316" cy="306" rx="58" ry="30" fill="#fbd0de" {LINE}/>'
               f'<ellipse cx="316" cy="296" rx="50" ry="20" fill="#fde4ec"/>'
               f'<path d="M286 290 q30 -18 60 0" fill="none" stroke="#f48fb1" stroke-width="7" stroke-linecap="round"/></g>')
    out.append(''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f3d1b0" opacity=".8"/>' for x, y, r in ((268, 250, 4), (282, 236, 3), (300, 248, 3.5))))
    return "".join(out) + sparkle(320, 70, 0.9, "#f48f9b") + sparkle(46, 230, 0.6)



ART = dict([
    ("kindergarten", kindergarten), ("yogurt", yogurt), ("bean-sprouts", bean_sprouts), ("goalkeeper", goalkeeper),
    ("arm", arm), ("handkerchief", handkerchief), ("bangle", bangle), ("wrinkles", wrinkles), ("elbow", elbow),
    ("gramophone", gramophone), ("vet", vet),
    ("toys", toys), ("circle", circle), ("eel", eel), ("chameleon", chameleon), ("shoulder", shoulder),
    ("chimney", chimney), ("gold-ingot", gold_ingot), ("food-stall", food_stall), ("cinema", cinema),
    ("arrow-sign", arrow_sign), ("chain", chain), ("shop-clerk", shop_clerk), ("playing-house", playing_house),
    ("convex-mirror", convex_mirror), ("microscope", microscope), ("swivel-chair", swivel_chair),
    ("flyer", flyer), ("restaurant", restaurant),
    ("june-beetle", june_beetle), ("bank", bank), ("drink", drink), ("soldier", soldier), ("groom", groom),
    ("fish-scales", fish_scales), ("hot-spring", hot_spring), ("mosquito-net", mosquito_net),
    ("house-number", house_number), ("enoki", enoki), ("milky-way", milky_way), ("speaker", speaker),
    ("ginkgo", ginkgo), ("greenhouse", greenhouse), ("powder-compact", powder_compact),
])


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
