#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part aa.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_aa.py                  # every picture in this part
    python3 scripts/zhuyin_art_aa.py popcorn          # one picture
    python3 scripts/zhuyin_art_aa.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401

# Stroke paths for digits in a 20 x 30 box (no SVG text).
DIGITS = {
    "1": "M5 7 L11 1 V30",
    "2": "M2 8 Q2 0 10 0 Q18 0 18 8 Q18 15 2 30 H19",
    "3": "M2 4 Q9 -3 16 4 Q19 12 9 14 Q20 16 18 24 Q13 33 2 27",
    "4": "M14 30 V0 L1 20 H19",
    "5": "M17 0 H5 L3 13 Q10 9 16 14 Q20 22 14 28 Q8 32 2 27",
}


def digits(text, x, y, s=1.0, color=INK, w=4):
    """Draw a number with stroke paths; x, y is the top-left corner."""
    out = []
    for i, ch in enumerate(text):
        out.append(f'<path transform="translate({x + i * 25 * s},{y}) scale({s})" d="{DIGITS[ch]}" fill="none" '
                   f'stroke="{color}" stroke-width="{w / s}" stroke-linecap="round" stroke-linejoin="round"/>')
    return "".join(out)


def blob(parts, fill, w=7):
    """A soft lumpy shape from circles (x, y, r): one outline round the whole lump."""
    edge = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}" stroke="{INK}" stroke-width="{w}"/>' for x, y, r in parts)
    body = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"/>' for x, y, r in parts)
    return edge + body


def limb(d, w, col):
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 7}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


# ---------- ㄅ ----------

def popcorn():
    """爆米花: a red-and-white striped paper bucket overflowing with fluffy popcorn."""
    bucket = 'M112 186 L288 186 L266 354 Q200 366 134 354 Z'
    stripes = []
    for i in range(0, 8, 2):
        t0, t1 = 112 + i * 22, 112 + (i + 1) * 22
        b0, b1 = 134 + i * 16.5, 134 + (i + 1) * 16.5
        stripes.append(f'<path d="M{t0} 180 L{t1} 180 L{b1} 370 L{b0} 370 Z" fill="#ef6b6b"/>')
    out = [shadow(200, 360, 110, 10),
           f'<defs><clipPath id="pcb"><path d="{bucket}"/></clipPath></defs>',
           f'<path d="{bucket}" fill="#ffffff"/>',
           f'<g clip-path="url(#pcb)">{"".join(stripes)}</g>',
           f'<path d="{bucket}" fill="none" {LINE}/>']
    kernels = [(128, 178), (166, 168), (206, 172), (246, 168), (280, 180),
               (146, 140), (188, 132), (230, 134), (268, 146),
               (166, 100), (210, 96), (248, 108), (122, 150), (300, 156), (190, 62), (232, 70)]
    for x, y in kernels:
        parts = [(x - 12, y, 15), (x + 8, y - 9, 15), (x + 12, y + 9, 14), (x - 2, y + 12, 13), (x - 4, y - 12, 12)]
        out.append(blob(parts, "#fffaf0", 6))
        out.append(f'<circle cx="{x + 2}" cy="{y + 1}" r="5" fill="#f6d27a"/>')
        out.append(f'<path d="M{x - 14} {y - 4} q4 -8 12 -8" fill="none" stroke="#f3e0b5" stroke-width="3" stroke-linecap="round"/>')
    for x, y in [(70, 270), (334, 250), (88, 336), (318, 330)]:
        parts = [(x - 7, y, 10), (x + 6, y - 6, 10), (x + 6, y + 7, 9)]
        out.append(blob(parts, "#fffaf0", 5) + f'<circle cx="{x + 1}" cy="{y}" r="3.5" fill="#f6d27a"/>')
    out.append(f'<path d="M112 186 L288 186 L286 204 L114 204 Z" fill="#ffffff" {THIN}/>')
    out.append(face(200, 262, 0.85))
    out.append(sparkle(64, 120, 0.8) + sparkle(342, 100, 0.7, "#f48f9b"))
    return "".join(out)


def roly_poly_toy():
    """不倒翁: an egg-shaped doll with a heavy round bottom, rocking to one side with motion arcs."""
    toy = (f'<g transform="translate(200,352) rotate(-12)">'
           f'<path d="M0 0 C-70 0 -104 -50 -100 -110 C-96 -170 -56 -196 0 -196 C56 -196 96 -170 100 -110 C104 -50 70 0 0 0 Z" fill="#ef6b6b" {LINE}/>'
           '<ellipse cx="0" cy="-72" rx="56" ry="46" fill="#ffe8a3"/>'
           '<path d="M-28 -84 q28 -16 56 0 M-24 -62 q24 -14 48 0" fill="none" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/>'
           f'<circle cx="-86" cy="-130" r="17" fill="{SKIN}" {THIN}/><circle cx="86" cy="-130" r="17" fill="{SKIN}" {THIN}/>'
           f'<circle cx="0" cy="-226" r="66" fill="{SKIN}" {LINE}/>'
           f'<path d="M-66 -234 Q-64 -298 0 -296 Q64 -298 66 -234 Q36 -264 0 -256 Q-36 -264 -66 -234 Z" fill="#5a4436" {THIN}/>'
           f'<path d="M0 -296 q-6 -18 10 -26" fill="none" stroke="#5a4436" stroke-width="7" stroke-linecap="round"/>'
           + face(0, -218, 0.95) +
           '<path d="M-74 -140 q-10 40 4 80" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".5"/>'
           '</g>')
    ground = f'<path d="M90 354 H310" stroke="{INK}" stroke-width="5" stroke-linecap="round" opacity=".45"/>'
    rock = (f'<path d="M120 338 q-10 8 -22 8 M286 338 q10 8 22 8" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" opacity=".5"/>')
    arcs = ''.join(f'<path d="{d}" fill="none" stroke="#f48f9b" stroke-width="6" stroke-linecap="round"/>'
                   for d in ['M70 120 q-22 40 -4 82', 'M46 104 q-28 52 -4 110',
                             'M326 140 q22 40 4 82', 'M350 124 q28 52 4 110'])
    return shadow(200, 354, 100, 10) + ground + rock + arcs + toy + sparkle(330, 60, 0.7) + sparkle(70, 320, 0.6, "#8fc3ea")


def gecko():
    """壁虎: a small pale gecko clinging to a wall, round sticky toe pads, a tiny bug nearby."""
    wall = (f'<rect x="30" y="30" width="340" height="340" rx="34" fill="#f4ece2" {THIN}/>'
            '<path d="M30 130 H370 M30 240 H370 M120 30 V130 M260 30 V130 M190 130 V240 M330 130 V240 M100 240 V370 M260 240 V370" '
            'stroke="#e6d8c6" stroke-width="4"/>')
    col, dark = "#cfe6b0", "#a9cd86"

    def leg(d, tx, ty, ang):
        toes = "".join(f'<g transform="translate({tx},{ty}) rotate({ang + a})"><path d="M0 0 V-20" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
                       f'<path d="M0 0 V-20" stroke="{col}" stroke-width="5" stroke-linecap="round"/>'
                       f'<circle cx="0" cy="-22" r="7" fill="{col}" {THIN}/></g>' for a in (-50, -18, 18, 50))
        return limb(d, 16, col) + toes
    legs = (leg("M180 150 Q140 150 124 112", 124, 112, -20) + leg("M220 150 Q260 150 276 112", 276, 112, 20)
            + leg("M182 250 Q138 256 120 296", 120, 296, -150) + leg("M218 250 Q262 256 280 296", 280, 296, 150))
    tail = f'<path d="M184 270 Q176 330 128 342 Q96 348 84 330 Q120 330 148 306 Q170 286 170 262 Z" fill="{col}" {LINE}/>'
    body = (f'<ellipse cx="200" cy="208" rx="40" ry="74" fill="{col}" {LINE}/>'
            f'<ellipse cx="200" cy="112" rx="44" ry="38" fill="{col}" {LINE}/>')
    spots = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{dark}"/>' for x, y, r in
                    [(188, 180, 6), (212, 200, 7), (192, 230, 6), (214, 250, 5), (150, 316, 5), (120, 334, 4)])
    bug = (f'<g transform="translate(316,70)"><ellipse cx="0" cy="0" rx="9" ry="12" fill="#5f6475"/>'
           '<ellipse cx="-9" cy="-6" rx="9" ry="6" fill="#ffffff" opacity=".85" stroke="#c9b8a6" stroke-width="2"/>'
           '<ellipse cx="9" cy="-6" rx="9" ry="6" fill="#ffffff" opacity=".85" stroke="#c9b8a6" stroke-width="2"/></g>'
           '<path d="M290 84 q-8 6 -16 4 M296 96 q-6 8 -16 8" fill="none" stroke="#c9b8a6" stroke-width="3" stroke-linecap="round"/>')
    return wall + legs + tail + body + spots + face(200, 108, 0.78) + bug + sparkle(70, 70, 0.6)


def crosswalk():
    """斑馬線: a road seen from above with bold white zebra stripes and a green walking-man light."""
    out = [f'<rect x="24" y="60" width="352" height="300" rx="26" fill="#f2dfc3" {THIN}/>',
           f'<rect x="24" y="104" width="352" height="212" fill="#9aa1ad" {THIN}/>',
           '<path d="M30 210 H90 M310 210 H370" stroke="#ffd36b" stroke-width="8" stroke-dasharray="26 18"/>']
    for i in range(6):
        y = 116 + i * 33
        out.append(f'<rect x="110" y="{y}" width="180" height="22" rx="4" fill="#ffffff"/>')
    # pedestrian signal on the pavement
    out.append(f'<path d="M332 330 V100" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
               '<path d="M332 330 V100" stroke="#8d93a0" stroke-width="6" stroke-linecap="round"/>'
               f'<rect x="292" y="24" width="80" height="96" rx="14" fill="#5f6475" {LINE}/>'
               '<rect x="304" y="36" width="56" height="72" rx="8" fill="#3c4150"/>')
    man = ('<g transform="translate(332,72)" fill="none" stroke="#7ee08a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">'
           '<circle cx="2" cy="-20" r="6" fill="#7ee08a" stroke="none"/><path d="M0 -10 L-2 8 L-12 26 M-2 8 L10 24 M-12 -2 L0 -10 L12 0"/></g>')
    out.append(man)
    # a little walker crossing
    out.append(pet("dog-happy", 200, 300, 120))
    out.append(f'<ellipse cx="72" cy="80" rx="22" ry="8" fill="#bfe3a8"/>')
    return "".join(out) + sparkle(60, 340, 0.6)


def newspaper():
    """報紙: a folded newspaper with a big masthead, headline bars, a photo box and columns of squiggles."""
    back = f'<path d="M96 70 L336 58 L344 352 L104 362 Z" fill="#e4e0d6" {LINE}/>'
    page = (f'<g transform="translate(200,212) rotate(-5)">'
            f'<rect x="-142" y="-150" width="270" height="300" rx="6" fill="#f7f4ec" {LINE}/>'
            '<path d="M-6 -150 V150" stroke="#d6d0c2" stroke-width="4"/>'
            '<rect x="-120" y="-130" width="226" height="34" rx="6" fill="#5a4436"/>'
            '<path d="M-106 -113 h40 M-52 -113 h56 M16 -113 h44" stroke="#f7f4ec" stroke-width="7" stroke-linecap="round"/>'
            '<path d="M-120 -78 H100 M-120 -60 H40" stroke="#8a8f99" stroke-width="10" stroke-linecap="round"/>'
            f'<rect x="-120" y="-40" width="100" height="78" rx="4" fill="#bfe0f5" {THIN}/>'
            '<circle cx="-46" cy="-20" r="10" fill="#f6c453"/>'
            '<path d="M-120 38 L-88 4 L-66 24 L-50 10 L-20 38 Z" fill="#9fd08a"/>'
            '<path d="M-120 54 h100 M-120 72 h90 M-120 90 h100 M-120 108 h70 M-120 126 h96" stroke="#b8b1a3" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M8 -36 h96 M8 -18 h80 M8 0 h96 M8 18 h88 M8 36 h60" stroke="#b8b1a3" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M8 62 H104" stroke="#8a8f99" stroke-width="8" stroke-linecap="round"/>'
            '<path d="M8 84 h96 M8 102 h80 M8 120 h96" stroke="#b8b1a3" stroke-width="5" stroke-linecap="round"/>'
            '</g>')
    return shadow(210, 362, 140, 10) + back + page + sparkle(352, 70, 0.7) + sparkle(52, 300, 0.6, "#8fc3ea")


def igloo():
    """冰屋: a dome of ice blocks with a round tunnel door, on snow."""
    dome = 'M48 318 A152 152 0 0 1 352 318 Z'
    rows = []
    for i, y in enumerate([288, 256, 222, 188]):
        rows.append(f'<path d="M40 {y} H360" stroke="#a9cde6" stroke-width="4"/>')
    joints = []
    for i, (y0, y1) in enumerate([(288, 318), (256, 288), (222, 256), (188, 222), (150, 188)]):
        off = 0 if i % 2 == 0 else 30
        for x in range(60 + off, 360, 60):
            joints.append(f'<path d="M{x} {y0} V{y1}" stroke="#a9cde6" stroke-width="4"/>')
    out = ['<ellipse cx="200" cy="330" rx="186" ry="38" fill="#ffffff" stroke="#c9e2f2" stroke-width="5"/>',
           f'<defs><clipPath id="igc"><path d="{dome}"/></clipPath></defs>',
           f'<path d="{dome}" fill="#eef7fd"/>',
           f'<g clip-path="url(#igc)">{"".join(rows)}{"".join(joints)}'
           '<path d="M240 170 A150 150 0 0 1 352 318 H310 A120 120 0 0 0 230 190 Z" fill="#d8ecf8" opacity=".8"/></g>',
           f'<path d="{dome}" fill="none" {LINE}/>',
           f'<path d="M136 326 V262 A64 64 0 0 1 264 262 V326 Z" fill="#eef7fd" {LINE}/>',
           '<path d="M136 290 H264 M180 262 V290 M220 262 V290 M160 290 V326 M240 290 V326" stroke="#a9cde6" stroke-width="4"/>',
           f'<path d="M164 326 V276 A36 36 0 0 1 236 276 V326 Z" fill="#4c6f9a" {THIN}/>',
           '<path d="M84 210 q20 -50 70 -70" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/>']
    flakes = "".join(f'<g transform="translate({x},{y})" stroke="#a9cde6" stroke-width="4" stroke-linecap="round">'
                     '<path d="M-10 0 H10 M-5 -9 L5 9 M-5 9 L5 -9"/></g>' for x, y in [(70, 90), (330, 70), (300, 130), (110, 40)])
    return "".join(out) + flakes + sparkle(200, 60, 0.9)


def braid():
    """辮子: a girl seen from behind, one long plaited braid hanging down her back, tied with a pink band."""
    hair, dark = "#8a5a3c", "#6e4630"
    out = [shadow(200, 366, 120, 8),
           f'<path d="M70 370 Q72 270 150 250 H250 Q328 270 330 370 Z" fill="#8fd3c8" {LINE}/>',
           f'<rect x="174" y="210" width="52" height="50" fill="{SKIN}" {THIN}/>',
           f'<ellipse cx="114" cy="150" rx="16" ry="24" fill="{SKIN}" {THIN}/><ellipse cx="286" cy="150" rx="16" ry="24" fill="{SKIN}" {THIN}/>',
           f'<path d="M110 140 Q110 46 200 44 Q290 46 290 140 Q286 210 200 222 Q114 210 110 140 Z" fill="{hair}" {LINE}/>',
           f'<path d="M150 70 Q160 150 196 214 M250 70 Q240 150 204 214 M200 46 V210 M124 112 Q150 180 190 216 M276 112 Q250 180 210 216" '
           f'fill="none" stroke="{dark}" stroke-width="4" stroke-linecap="round"/>']
    y = 216
    for i in range(7):
        side = -1 if i % 2 == 0 else 1
        out.append(f'<ellipse cx="{200 + side * 10}" cy="{y + 12}" rx="22" ry="15" transform="rotate({side * 28} {200 + side * 10} {y + 12})" fill="{hair}" {THIN}/>')
        y += 17
    out.append(f'<rect x="184" y="{y + 2}" width="32" height="14" rx="6" fill="#f48f9b" {THIN}/>')
    out.append(f'<path d="M188 {y + 16} Q180 {y + 44} 192 {y + 52} Q200 {y + 40} 208 {y + 52} Q220 {y + 44} 212 {y + 16} Z" fill="{hair}" {THIN}/>')
    out.append(f'<circle cx="200" cy="{y + 9}" r="9" fill="#f9b7c6" {THIN}/>')
    out.append('<path d="M150 70 q20 -14 40 -16" fill="none" stroke="#b07a58" stroke-width="7" stroke-linecap="round"/>')
    return "".join(out) + sparkle(60, 80, 0.8) + sparkle(340, 90, 0.7, "#f48f9b")


def throw_pillow():
    """抱枕: a plump square cushion with a face and pinched corners, sitting in the corner of a sofa."""
    sofa = (f'<rect x="40" y="110" width="320" height="170" rx="40" fill="#9fd8c8" {LINE}/>'
            f'<rect x="30" y="200" width="70" height="140" rx="30" fill="#8bcab8" {LINE}/>'
            f'<rect x="300" y="200" width="70" height="140" rx="30" fill="#8bcab8" {LINE}/>'
            f'<rect x="90" y="250" width="220" height="80" rx="20" fill="#b2e2d4" {LINE}/>'
            f'<path d="M70 336 v24 M330 336 v24" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>')
    back = (f'<g transform="translate(268,200) rotate(10)">'
            f'<path d="M-56 -56 Q0 -44 56 -56 Q44 0 56 56 Q0 44 -56 56 Q-44 0 -56 -56 Z" fill="#f9b7c6" {LINE}/>'
            '<circle cx="-14" cy="-10" r="7" fill="#fff" opacity=".8"/><circle cx="18" cy="14" r="7" fill="#fff" opacity=".8"/>'
            '<circle cx="-20" cy="24" r="7" fill="#fff" opacity=".8"/><circle cx="20" cy="-26" r="7" fill="#fff" opacity=".8"/></g>')
    main = (f'<g transform="translate(168,222) rotate(-8)">'
            f'<path d="M-84 -84 Q0 -66 84 -84 Q66 0 84 84 Q0 66 -84 84 Q-66 0 -84 -84 Z" fill="#ffe08a" {LINE}/>'
            + "".join(f'<path transform="translate({x},{y})" d="M0 0 l-8 -10 M0 0 l-12 0 M0 0 l0 -12" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                      for x, y in [(-84, -84)]) +
            f'<circle cx="-86" cy="-86" r="9" fill="#f6a623" {THIN}/><circle cx="86" cy="-86" r="9" fill="#f6a623" {THIN}/>'
            f'<circle cx="-86" cy="86" r="9" fill="#f6a623" {THIN}/><circle cx="86" cy="86" r="9" fill="#f6a623" {THIN}/>'
            '<path d="M-60 -50 q10 -12 30 -14" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>'
            + face(0, -4, 1.1) + '</g>')
    return shadow(200, 362, 170, 10) + sofa + back + main + sparkle(70, 70, 0.8) + sparkle(340, 70, 0.7, "#f48f9b")


def bug_net():
    """捕蟲網: a long-handled bug-catching net held up, with butterflies fluttering nearby."""
    handle = (f'<path d="M232 372 L188 150" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
              '<path d="M232 372 L188 150" stroke="#e2b07c" stroke-width="10" stroke-linecap="round"/>'
              '<path d="M228 350 L218 300" stroke="#c4935f" stroke-width="10" stroke-linecap="round"/>')
    bag = 'M116 110 Q100 190 160 250 Q200 280 236 240 Q270 190 262 96 Z'
    mesh = "".join(f'<path d="M{100 + i * 18} 90 L{120 + i * 14} 280" stroke="#9cc98a" stroke-width="2.5"/>' for i in range(10))
    mesh += "".join(f'<path d="M90 {110 + i * 20} H290" stroke="#9cc98a" stroke-width="2.5"/>' for i in range(9))
    net = (f'<defs><clipPath id="bnb"><path d="{bag}"/></clipPath></defs>'
           f'<path d="{bag}" fill="#f1fbe9" opacity=".9"/><g clip-path="url(#bnb)">{mesh}</g>'
           f'<path d="{bag}" fill="none" {THIN}/>'
           f'<ellipse cx="189" cy="103" rx="76" ry="26" transform="rotate(-6 189 103)" fill="none" stroke="{INK}" stroke-width="15"/>'
           '<ellipse cx="189" cy="103" rx="76" ry="26" transform="rotate(-6 189 103)" fill="none" stroke="#7cc36c" stroke-width="8"/>')

    def fly(x, y, s, a, c1, c2):
        return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})">'
                f'<path d="M0 0 C-30 -46 -62 -20 -40 4 C-56 16 -40 40 0 8 Z" fill="{c1}" {THIN}/>'
                f'<path d="M0 0 C30 -46 62 -20 40 4 C56 16 40 40 0 8 Z" fill="{c2}" {THIN}/>'
                f'<ellipse cx="0" cy="4" rx="5" ry="16" fill="#5a4436"/>'
                f'<path d="M-2 -10 q-6 -14 -14 -16 M2 -10 q6 -14 14 -16" fill="none" stroke="#5a4436" stroke-width="2.5" stroke-linecap="round"/></g>')
    grass = ''.join(f'<path d="M{x} 372 q-4 -26 -14 -36 M{x} 372 q2 -30 10 -40 M{x} 372 q6 -20 18 -26" fill="none" stroke="#7cc36c" stroke-width="5" stroke-linecap="round"/>'
                    for x in (70, 120, 300, 350))
    flowers = (f'<circle cx="84" cy="330" r="11" fill="#f9b7c6" {THIN}/><circle cx="84" cy="330" r="4" fill="#f6c453"/>'
               f'<circle cx="336" cy="324" r="11" fill="#ffe08a" {THIN}/><circle cx="336" cy="324" r="4" fill="#f6a623"/>')
    trail = '<path d="M300 210 q-20 20 -6 40 q14 20 -10 34" fill="none" stroke="#f9b7c6" stroke-width="4" stroke-dasharray="6 9" stroke-linecap="round"/>'
    return (shadow(232, 370, 40, 6) + grass + flowers + trail + handle + net
            + fly(320, 186, 1.0, 14, "#f9a3c4", "#f9b7c6") + fly(74, 230, 0.75, -18, "#8fc3ea", "#b7dbf5")
            + sparkle(340, 70, 0.7))


def parcel():
    """包裹: a taped brown cardboard shipping box with a label and this-way-up arrows."""
    top = 'M200 82 L344 134 L200 186 L56 134 Z'
    left = 'M56 134 L200 186 L200 352 L56 300 Z'
    right = 'M200 186 L344 134 L344 300 L200 352 Z'
    out = [shadow(200, 352, 150, 12),
           f'<path d="{left}" fill="#d9a46a" {LINE}/>',
           f'<path d="{right}" fill="#c48d55" {LINE}/>',
           f'<path d="{top}" fill="#e9bf86" {LINE}/>',
           '<path d="M118 110 L136 104 L282 158 L264 164 Z" fill="#f6e7c4" opacity=".95"/>',
           '<path d="M264 164 L282 158 L282 236 L264 242 Z" fill="#f6e7c4" opacity=".95"/>',
           '<path d="M200 186 L200 352" stroke="#a87444" stroke-width="3"/>',
           # label on the front-left face
           f'<path d="M80 196 L174 230 L174 296 L80 262 Z" fill="#ffffff" {THIN}/>',
           '<path d="M92 212 L92 236 M100 215 L100 239 M106 217 L106 241 M114 220 L114 244 M120 222 L120 246 M128 225 L128 249" stroke="#5a4436" stroke-width="3.5"/>',
           '<path d="M140 236 L164 245 M140 250 L160 257 M92 254 L160 278" stroke="#b8b1a3" stroke-width="4" stroke-linecap="round"/>',
           # arrows
           '<path d="M298 240 V196 M286 208 L298 194 L310 204 M318 230 V188 M306 200 L318 186 L330 196" fill="none" stroke="#5a4436" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
           f'<path d="M290 258 L330 244" stroke="#5a4436" stroke-width="4.5" stroke-linecap="round"/>']
    return "".join(out) + sparkle(352, 70, 0.8) + sparkle(56, 70, 0.6, "#8fc3ea")


def dustpan():
    """簸箕: a blue dustpan seen from the side with its tall handle; a broom sweeps a little dust pile in."""
    pan = 'M112 336 L318 336 L324 176 Q322 164 310 166 Z'
    out = [shadow(220, 342, 150, 10),
           f'<path d="M314 176 L350 40" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>',
           '<path d="M314 176 L350 40" stroke="#5b9bd5" stroke-width="12" stroke-linecap="round"/>',
           f'<rect x="334" y="28" width="32" height="22" rx="8" fill="#3f7fbf" transform="rotate(15 350 39)" {THIN}/>',
           f'<path d="{pan}" fill="#8fc3ea" {LINE}/>',
           f'<path d="M318 336 L324 176 Q332 168 338 178 L336 336 Z" fill="#5b9bd5" {LINE}/>',
           '<path d="M180 316 L302 254 M250 322 L304 294" stroke="#bfe0f5" stroke-width="6" stroke-linecap="round"/>',
           f'<path d="M106 336 H338 L338 346 H106 Z" fill="#3f7fbf" {THIN}/>']
    # broom, only its brush end showing
    out.append(f'<path d="M56 250 L8 60" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
               '<path d="M56 250 L8 60" stroke="#e2b07c" stroke-width="9" stroke-linecap="round"/>'
               f'<path d="M36 240 L80 236 L112 334 L26 344 Z" fill="#f6d27a" {LINE}/>'
               '<path d="M50 252 L46 336 M64 250 L68 334 M78 250 L90 332" stroke="#d9a845" stroke-width="3.5"/>'
               f'<rect x="32" y="232" width="52" height="16" rx="6" fill="#ef6b6b" transform="rotate(-6 58 240)" {THIN}/>')
    dust = [(130, 322, 20), (156, 316, 22), (180, 324, 16), (114, 330, 12)]
    out.append(blob(dust, "#c9c3ba", 6))
    out.append("".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>' for x, y, r, c in
                       [(134, 312, 4, "#8a8077"), (160, 304, 4, "#8a8077"), (172, 320, 4, "#a08f7a"), (146, 326, 3, "#8a8077")]))
    out.append("".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#d9d4cc" opacity=".85"/>' for x, y, r in
                       [(130, 284, 10), (152, 270, 7), (112, 296, 7)]))
    return "".join(out) + sparkle(200, 100, 0.8) + sparkle(250, 190, 0.6, "#8fc3ea")


def icicles():
    """冰柱: a row of pointed icicles hanging from a snowy roof edge, one dripping."""
    roof = (f'<path d="M14 40 H386 L386 104 H14 Z" fill="#c97b63" {LINE}/>'
            '<path d="M14 72 H386" stroke="#b0654f" stroke-width="4"/>'
            '<path d="M60 40 V72 M120 72 V104 M180 40 V72 M240 72 V104 M300 40 V72 M360 72 V104" stroke="#b0654f" stroke-width="4"/>')
    snow = (f'<path d="M10 30 Q40 14 70 28 Q100 12 140 26 Q180 10 214 26 Q250 12 286 26 Q320 12 360 26 Q384 18 392 30 '
            f'L392 50 Q372 62 350 52 Q330 64 300 54 Q276 66 250 54 Q222 64 196 52 Q170 64 140 54 Q114 64 90 52 Q60 64 36 52 Q18 60 8 50 Z" '
            f'fill="#ffffff" {LINE}/>'
            '<path d="M14 92 H386" stroke="#e3f0f9" stroke-width="10" opacity="0"/>')
    out = [roof, snow]
    spec = [(46, 30, 120), (92, 38, 200), (140, 28, 130), (186, 44, 250), (236, 32, 160), (282, 40, 220), (328, 30, 140), (366, 24, 100)]
    for x, w, ln in spec:
        d = f'M{x - w / 2} 100 Q{x - w / 4} {116 + ln * 0.6} {x} {116 + ln} Q{x + w / 4} {116 + ln * 0.6} {x + w / 2} 116 Z'
        out.append(f'<path d="{d}" fill="#cfeaf8" {THIN}/>')
        out.append(f'<path d="M{x - w / 5} 126 Q{x - w / 8} {116 + ln * 0.5} {x - 2} {116 + ln * 0.8}" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="M186 384 q-9 -14 0 -22 q9 8 0 22 Z" fill="#8fc3ea" {THIN}/>')
    out.append(f'<path d="M92 356 q-8 -12 0 -20 q8 8 0 20 Z" fill="#8fc3ea" {THIN}/>')
    out.append(face(186, 220, 0.7))
    return "".join(out) + sparkle(130, 300, 0.7, "#8fc3ea") + sparkle(320, 330, 0.8)


def convenience_store():
    """便利商店: a small bright shop front with a striped sign, a 24 badge, glass doors and snack shelves."""
    out = [shadow(200, 360, 180, 10),
           f'<rect x="40" y="128" width="320" height="226" rx="8" fill="#fdf7ec" {LINE}/>',
           f'<rect x="28" y="62" width="344" height="76" rx="14" fill="#ffffff" {LINE}/>',
           '<rect x="34" y="88" width="332" height="14" fill="#5b9bd5"/>',
           '<rect x="34" y="102" width="332" height="14" fill="#ffd36b"/>',
           '<rect x="34" y="116" width="332" height="14" fill="#5b9bd5"/>',
           f'<rect x="28" y="62" width="344" height="76" rx="14" fill="none" {LINE}/>',
           f'<circle cx="200" cy="96" r="40" fill="#ffffff" {LINE}/>',
           digits("24", 177, 80, 1.0, "#3f7fbf", 6)]
    for x0 in (58, 252):
        out.append(f'<rect x="{x0}" y="160" width="90" height="150" rx="6" fill="#d8eefc" {THIN}/>')
        for i, y in enumerate((202, 246, 290)):
            out.append(f'<path d="M{x0} {y} h90" stroke="#a9cde6" stroke-width="4"/>')
            cols = ["#f48f9b", "#f6c453", "#8fd07d", "#8fc3ea", "#c9a6e8"]
            for j in range(4):
                c = cols[(i + j) % 5]
                h = 20 + (j % 2) * 8
                out.append(f'<rect x="{x0 + 8 + j * 20}" y="{y - h}" width="16" height="{h}" rx="3" fill="{c}"/>')
        out.append(f'<path d="M{x0 + 10} 172 l20 -0 M{x0 + 10} 172 l0 0" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<rect x="160" y="160" width="80" height="194" rx="4" fill="#bfe0f5" {THIN}/>'
               f'<path d="M200 160 V354" {THIN}/>'
               '<path d="M190 240 v30 M210 240 v30" stroke="#5f6475" stroke-width="6" stroke-linecap="round"/>'
               '<path d="M172 176 l18 -0 M172 190 l10 0" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<rect x="28" y="350" width="344" height="14" rx="6" fill="#d6d0c2" {THIN}/>')
    return "".join(out) + sparkle(352, 44, 0.7) + sparkle(48, 44, 0.6, "#f48f9b")


def fireplace():
    """壁爐: a brick fireplace with a wooden mantel and a cosy log fire."""
    out = [f'<rect x="44" y="96" width="312" height="254" fill="#e9a283" {LINE}/>']
    bricks = []
    for r, y in enumerate(range(96, 350, 28)):
        bricks.append(f'<path d="M44 {y} H356" stroke="#cf8466" stroke-width="3"/>')
        off = 0 if r % 2 == 0 else 26
        for x in range(70 + off, 356, 52):
            bricks.append(f'<path d="M{x} {y} V{y + 28}" stroke="#cf8466" stroke-width="3"/>')
    out.append("".join(bricks))
    out.append(f'<rect x="44" y="96" width="312" height="254" fill="none" {LINE}/>')
    out.append(f'<rect x="26" y="84" width="348" height="30" rx="8" fill="#c99a72" {LINE}/>')
    out.append(f'<path d="M110 350 V230 Q110 168 200 168 Q290 168 290 230 V350 Z" fill="#4a3a32" {LINE}/>')
    out.append('<ellipse cx="200" cy="300" rx="80" ry="50" fill="#f6a623" opacity=".25"/>')
    out.append(f'<g transform="rotate(-10 200 330)"><rect x="130" y="318" width="140" height="22" rx="11" fill="#a8744c" {THIN}/>'
               '<circle cx="262" cy="329" r="8" fill="#e2b07c"/></g>'
               f'<g transform="rotate(10 200 330)"><rect x="130" y="318" width="140" height="22" rx="11" fill="#b8855a" {THIN}/>'
               '<circle cx="138" cy="329" r="8" fill="#e2b07c"/></g>')
    flame = (f'<path d="M200 320 C150 318 140 280 160 250 C164 270 174 276 178 268 C170 240 186 214 204 196 '
             f'C202 224 220 232 226 218 C246 244 262 290 236 316 Z" fill="#f6a623" {THIN}/>'
             '<path d="M200 316 C176 312 172 290 184 272 C190 284 196 284 198 276 C198 262 206 250 214 244 C216 262 234 276 226 300 C222 312 212 316 200 316 Z" fill="#ffd36b"/>')
    out.append(flame)
    out.append(f'<rect x="30" y="346" width="340" height="20" rx="6" fill="#bdb3a8" {THIN}/>')
    # mantel things
    out.append(f'<rect x="80" y="44" width="40" height="40" rx="8" fill="#ffffff" {THIN}/><circle cx="100" cy="64" r="12" fill="none" stroke="{INK}" stroke-width="3"/>'
               '<path d="M100 64 v-8 M100 64 h6" stroke="#5a4436" stroke-width="3" stroke-linecap="round"/>'
               f'<rect x="290" y="56" width="28" height="28" rx="6" fill="#f9b7c6" {THIN}/>'
               '<path d="M304 56 q-14 -16 -6 -30 M304 56 q12 -18 4 -32 M304 56 v-24" fill="none" stroke="#7cc36c" stroke-width="5" stroke-linecap="round"/>')
    return "".join(out) + sparkle(200, 40, 0.7)


def glove_puppet_show():
    """布袋戲: a small ornate red-and-gold puppet stage with two hand puppets popping up."""
    out = [shadow(200, 362, 160, 10),
           f'<rect x="78" y="112" width="244" height="150" fill="#bfe0f5" {THIN}/>',
           '<path d="M78 210 Q200 180 322 210 V262 H78 Z" fill="#9fd08a" opacity=".6"/>']

    def puppet(x, robe, trim, hat, beard=False):
        g = [f'<path d="M{x - 44} 262 Q{x - 46} 206 {x} 200 Q{x + 46} 206 {x + 44} 262 Z" fill="{robe}" {LINE}/>',
             f'<path d="M{x - 8} 204 L{x - 22} 262 M{x + 8} 204 L{x + 22} 262" stroke="{trim}" stroke-width="7"/>',
             f'<circle cx="{x - 46}" cy="222" r="14" fill="{robe}" {THIN}/><circle cx="{x + 46}" cy="222" r="14" fill="{robe}" {THIN}/>',
             f'<circle cx="{x - 54}" cy="212" r="7" fill="{SKIN}" {THIN}/><circle cx="{x + 54}" cy="212" r="7" fill="{SKIN}" {THIN}/>',
             f'<circle cx="{x}" cy="168" r="34" fill="{SKIN}" {LINE}/>',
             face(x, 168, 0.6)]
        if beard:
            g.append(f'<path d="M{x - 20} 184 Q{x} 230 {x + 20} 184 Q{x} 196 {x - 20} 184 Z" fill="#ffffff" {THIN}/>')
        g.append(f'<path d="M{x - 38} 156 Q{x - 36} 110 {x} 108 Q{x + 36} 110 {x + 38} 156 Q{x} 140 {x - 38} 156 Z" fill="{hat}" {THIN}/>')
        g.append(f'<circle cx="{x}" cy="104" r="9" fill="{trim}" {THIN}/>')
        g.append(f'<path d="M{x - 38} 150 l-18 -18 M{x + 38} 150 l18 -18" stroke="{trim}" stroke-width="6" stroke-linecap="round"/>')
        return "".join(g)
    out.append(puppet(150, "#ef6b6b", "#f6c453", "#5a4436"))
    out.append(puppet(254, "#5b9bd5", "#f6c453", "#9b6fc4", beard=True))
    # frame
    gold = "#f6c453"
    out.append(f'<rect x="56" y="104" width="24" height="170" fill="{gold}" {LINE}/>'
               f'<rect x="320" y="104" width="24" height="170" fill="{gold}" {LINE}/>')
    out.append('<path d="M80 112 Q120 150 132 112 Z M320 112 Q280 150 268 112 Z" fill="#f48f9b"/>'
               f'<path d="M80 112 Q120 150 132 112 M320 112 Q280 150 268 112" fill="none" {THIN}/>')
    out.append(f'<rect x="40" y="262" width="320" height="94" rx="8" fill="#e8504a" {LINE}/>'
               f'<rect x="64" y="280" width="272" height="56" rx="6" fill="none" stroke="{gold}" stroke-width="6"/>'
               + "".join(f'<circle cx="{x}" cy="308" r="10" fill="{gold}" {THIN}/>' for x in (110, 160, 200, 240, 290)))
    out.append(f'<rect x="50" y="88" width="300" height="26" rx="6" fill="{gold}" {LINE}/>'
               + "".join(f'<circle cx="{x}" cy="101" r="5" fill="#e8504a"/>' for x in range(74, 340, 28)))
    out.append(f'<path d="M24 92 Q40 66 70 62 L330 62 Q360 66 376 92 Q350 80 330 80 L70 80 Q50 80 24 92 Z" fill="#e8504a" {LINE}/>'
               f'<path d="M110 62 L130 38 H270 L290 62 Z" fill="#e8504a" {LINE}/>'
               f'<circle cx="200" cy="40" r="12" fill="{gold}" {THIN}/>'
               f'<path d="M24 92 q-6 -16 4 -24 M376 92 q6 -16 -4 -24" fill="none" stroke="{gold}" stroke-width="6" stroke-linecap="round"/>')
    return "".join(out)


def pencil_case():
    """筆袋: a soft zipped pencil pouch, half open, with pencils and a ruler peeking out."""
    out = [shadow(200, 346, 160, 10),
           # things inside, peeking out of the opening
           f'<g transform="rotate(-18 120 200)"><rect x="110" y="96" width="22" height="120" rx="3" fill="#f6c453" {THIN}/>'
           f'<path d="M110 96 L121 70 L132 96 Z" fill="#f3d9b5" {THIN}/><path d="M117 79 L121 70 L125 79 Z" fill="#5a4436"/></g>',
           f'<g transform="rotate(-6 160 200)"><rect x="150" y="86" width="22" height="130" rx="3" fill="#ef6b6b" {THIN}/>'
           f'<path d="M150 86 L161 60 L172 86 Z" fill="#f3d9b5" {THIN}/><path d="M157 69 L161 60 L165 69 Z" fill="#ef6b6b"/></g>',
           f'<g transform="rotate(10 210 200)"><rect x="192" y="90" width="34" height="130" rx="4" fill="#bfe0f5" {THIN}/>'
           '<path d="M192 104 h10 M192 120 h16 M192 136 h10 M192 152 h16 M192 168 h10" stroke="#5a4436" stroke-width="3"/></g>',
           f'<rect x="236" y="134" width="40" height="30" rx="6" fill="#f9b7c6" {THIN}/>',
           f'<path d="M50 200 Q50 170 84 170 H316 Q350 170 350 200 V296 Q350 340 306 340 H94 Q50 340 50 296 Z" fill="#8fc3ea" {LINE}/>',
           f'<path d="M84 170 Q170 192 252 170" fill="#4c6f9a" {THIN}/>']
    out.append("".join(f'<circle cx="{x}" cy="{y}" r="9" fill="#ffffff" opacity=".7"/>' for x, y in
                       [(100, 230), (160, 270), (220, 226), (280, 270), (310, 220), (130, 310), (250, 316)]))
    teeth = "".join(f'<path d="M{x} 166 v8" stroke="#f6c453" stroke-width="4"/>' for x in range(256, 318, 8))
    out.append(f'<path d="M252 170 H316" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>' + teeth)
    out.append(f'<rect x="240" y="162" width="20" height="22" rx="4" fill="#f6c453" {THIN}/>'
               f'<path d="M250 184 q-14 30 0 40 q14 -10 0 -40" fill="#f48f9b" {THIN}/>')
    out.append('<path d="M70 300 q0 20 20 24" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>')
    return "".join(out) + sparkle(340, 80, 0.8) + sparkle(60, 100, 0.6, "#f48f9b")


def gemstone():
    """寶石: a red, a blue, a green and a yellow cut gem sparkling on a purple velvet cushion."""
    out = [shadow(200, 352, 170, 12),
           f'<path d="M40 300 Q40 250 100 250 H300 Q360 250 360 300 Q360 350 300 350 H100 Q40 350 40 300 Z" fill="#a993d6" {LINE}/>',
           '<path d="M70 280 Q200 300 330 280" fill="none" stroke="#c9b8ea" stroke-width="8" stroke-linecap="round"/>']
    # blue emerald-cut at the back
    out.append(f'<g transform="translate(206,170)"><path d="M-56 -90 H56 L80 -64 V64 L56 90 H-56 L-80 64 V-64 Z" fill="#5b9bd5" {LINE}/>'
               '<path d="M-36 -60 H36 L50 -46 V46 L36 60 H-36 L-50 46 V-46 Z" fill="#8fc3ea" stroke="#3f7fbf" stroke-width="3"/>'
               '<path d="M-56 -90 L-36 -60 M56 -90 L36 -60 M80 -64 L50 -46 M80 64 L50 46 M56 90 L36 60 M-56 90 L-36 60 M-80 64 L-50 46 M-80 -64 L-50 -46" stroke="#3f7fbf" stroke-width="3"/>'
               '<path d="M-30 -36 L-14 -50" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity=".85"/></g>')
    # red oval at left
    out.append(f'<g transform="translate(110,250) rotate(-12)"><ellipse cx="0" cy="0" rx="58" ry="44" fill="#ef5b6b" {LINE}/>'
               '<ellipse cx="0" cy="0" rx="30" ry="22" fill="#f78a96" stroke="#c03a4a" stroke-width="3"/>'
               '<path d="M-58 0 L-30 0 M58 0 L30 0 M0 -44 L0 -22 M0 44 L0 22 M-40 -32 L-22 -16 M40 -32 L22 -16 M-40 32 L-22 16 M40 32 L22 16" stroke="#c03a4a" stroke-width="3"/>'
               '<path d="M-20 -10 q6 -8 16 -8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/></g>')
    # green hexagon at right
    out.append(f'<g transform="translate(300,256) rotate(8)"><path d="M-52 0 L-26 -46 H26 L52 0 L26 46 H-26 Z" fill="#5fc28a" {LINE}/>'
               '<path d="M-26 0 L-13 -22 H13 L26 0 L13 22 H-13 Z" fill="#94dfb2" stroke="#3c9a66" stroke-width="3"/>'
               '<path d="M-52 0 L-26 0 M52 0 L26 0 M-26 -46 L-13 -22 M26 -46 L13 -22 M-26 46 L-13 22 M26 46 L13 22" stroke="#3c9a66" stroke-width="3"/>'
               '<path d="M-12 -12 l8 -6" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/></g>')
    # yellow small at front
    out.append(f'<g transform="translate(206,304)"><path d="M-36 -10 L-22 -26 H22 L36 -10 L0 30 Z" fill="#ffd36b" {LINE}/>'
               '<path d="M-36 -10 H36 M-22 -26 L-10 -10 L0 30 L10 -10 L22 -26 M-10 -10 L0 -26 L10 -10" fill="none" stroke="#e0a630" stroke-width="3"/></g>')
    return "".join(out) + sparkle(60, 120, 1.0) + sparkle(340, 90, 0.9, "#f48f9b") + sparkle(300, 180, 0.6, "#ffffff") + sparkle(120, 60, 0.6, "#8fc3ea")


def bulletin_board():
    """布告欄: a cork board on a wooden frame with pinned notes, a child's drawing and a star."""
    out = [shadow(200, 362, 150, 8),
           f'<rect x="36" y="46" width="328" height="290" rx="16" fill="#c4935f" {LINE}/>',
           f'<rect x="56" y="66" width="288" height="250" rx="6" fill="#e6be8e" {THIN}/>']
    out.append("".join(f'<circle cx="{x}" cy="{y}" r="2.5" fill="#c99a6a"/>' for x in range(70, 340, 22) for y in range(80, 310, 24) if (x + y) % 3 == 0))

    def pin(x, y, c):
        return f'<circle cx="{x}" cy="{y}" r="9" fill="{c}" {THIN}/><circle cx="{x - 3}" cy="{y - 3}" r="3" fill="#fff" opacity=".8"/>'
    out.append(f'<g transform="rotate(-6 120 140)"><rect x="76" y="84" width="96" height="112" rx="4" fill="#ffffff" {THIN}/>'
               '<path d="M90 112 h66 M90 132 h56 M90 152 h66 M90 172 h40" stroke="#b8b1a3" stroke-width="5" stroke-linecap="round"/></g>' + pin(122, 92, "#ef6b6b"))
    out.append(f'<g transform="rotate(5 260 150)"><rect x="200" y="84" width="128" height="110" rx="4" fill="#fff4c2" {THIN}/>'
               '<circle cx="300" cy="112" r="14" fill="#f6a623"/>'
               f'<path d="M222 182 V144 L250 120 L278 144 V182 Z" fill="#f9b7c6" {THIN}/>'
               f'<rect x="242" y="156" width="16" height="26" fill="#8fc3ea" {THIN}/>'
               '<path d="M206 186 H322" stroke="#7cc36c" stroke-width="6"/></g>' + pin(264, 90, "#5b9bd5"))
    out.append(f'<g transform="rotate(4 120 260)"><rect x="76" y="214" width="104" height="84" rx="4" fill="#ffd1dc" {THIN}/>'
               '<path d="M90 238 h72 M90 256 h60 M90 274 h72" stroke="#e7959f" stroke-width="5" stroke-linecap="round"/></g>' + pin(128, 218, "#7cc36c"))
    out.append(f'<g transform="rotate(-4 270 260)"><rect x="216" y="216" width="108" height="80" rx="4" fill="#d8eefc" {THIN}/>'
               f'<path d="M270 274 c-26 -18 -24 -38 -10 -40 c6 0 10 6 10 10 c0 -4 4 -10 10 -10 c14 2 16 22 -10 40 Z" fill="#ef6b6b" {THIN}/></g>' + pin(270, 220, "#f6c453"))
    out.append(f'<path d="M196 196 l8 16 l18 3 l-13 12 l3 18 l-16 -9 l-16 9 l3 -18 l-13 -12 l18 -3 Z" fill="#f6c453" {THIN}/>')
    out.append(f'<path d="M110 336 L96 368 M290 336 L304 368" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
               '<path d="M110 336 L96 368 M290 336 L304 368" stroke="#c4935f" stroke-width="4" stroke-linecap="round"/>')
    return "".join(out)


def cloth_sack():
    """布袋: a bulging burlap sack tied at the neck with a rope."""
    body = 'M150 120 Q120 150 92 200 Q50 280 76 330 Q100 362 200 362 Q300 362 324 330 Q350 280 308 200 Q280 150 250 120 Z'
    out = [shadow(200, 362, 140, 12),
           f'<defs><clipPath id="sk"><path d="{body}"/></clipPath></defs>',
           f'<path d="{body}" fill="#dcbf8f"/>',
           '<g clip-path="url(#sk)">' + "".join(f'<path d="M{x} 100 V370" stroke="#c9a874" stroke-width="2.5"/>' for x in range(60, 350, 12))
           + "".join(f'<path d="M40 {y} H360" stroke="#c9a874" stroke-width="2.5"/>' for y in range(120, 370, 12))
           + '<path d="M120 170 Q100 260 130 330" fill="none" stroke="#ead3aa" stroke-width="18" stroke-linecap="round" opacity=".8"/></g>',
           f'<path d="{body}" fill="none" {LINE}/>',
           f'<path d="M150 120 Q120 70 136 46 Q170 70 200 60 Q230 70 264 46 Q280 70 250 120 Z" fill="#dcbf8f" {LINE}/>',
           '<path d="M162 112 Q160 80 170 66 M200 112 V70 M238 112 Q240 80 230 66" fill="none" stroke="#c9a874" stroke-width="3"/>',
           f'<path d="M142 118 Q200 136 258 118" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>',
           '<path d="M142 118 Q200 136 258 118" fill="none" stroke="#a8744c" stroke-width="11" stroke-linecap="round"/>',
           f'<path d="M210 128 q30 20 20 56 M214 128 q-6 30 -26 44" fill="none" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>',
           '<path d="M210 128 q30 20 20 56 M214 128 q-6 30 -26 44" fill="none" stroke="#a8744c" stroke-width="5" stroke-linecap="round"/>',
           f'<rect x="234" y="250" width="52" height="46" rx="4" fill="#c9a874" transform="rotate(8 260 272)" {THIN}/>',
           '<path d="M240 258 l6 4 M276 262 l6 4 M236 288 l6 4 M272 294 l6 4" stroke="#8a6a55" stroke-width="3" stroke-linecap="round"/>']
    return "".join(out) + face(184, 256, 0.9) + sparkle(340, 80, 0.7) + sparkle(64, 110, 0.6, "#8fc3ea")


# ---------- ㄆ ----------

def kid_head(x, y, s=1.0, hair="#5a4436", girl=False, mouth="smile"):
    out = []
    if girl:
        out.append(f'<circle cx="{x - 44 * s}" cy="{y - 10 * s}" r="{16 * s}" fill="{hair}" {THIN}/>'
                   f'<circle cx="{x + 44 * s}" cy="{y - 10 * s}" r="{16 * s}" fill="{hair}" {THIN}/>')
    out.append(f'<circle cx="{x}" cy="{y}" r="{44 * s}" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M{x - 44 * s} {y - 4 * s} Q{x - 46 * s} {y - 50 * s} {x} {y - 48 * s} Q{x + 46 * s} {y - 50 * s} {x + 44 * s} {y - 4 * s} '
               f'Q{x + 20 * s} {y - 26 * s} {x - 6 * s} {y - 20 * s} Q{x - 26 * s} {y - 26 * s} {x - 44 * s} {y - 4 * s} Z" fill="{hair}" {THIN}/>')
    out.append(face(x, y + 8 * s, 0.62 * s, mouth))
    return "".join(out)


def waterfall():
    """瀑布: white water pouring off a green cliff into a splashing pool."""
    out = [f'<path d="M20 340 Q20 300 60 296 H340 Q380 300 380 340 Q380 372 340 372 H60 Q20 372 20 340 Z" fill="#8fc3ea" {LINE}/>',
           f'<path d="M24 60 Q60 40 120 50 L150 52 L150 320 L24 320 Z" fill="#b59a83" {LINE}/>',
           f'<path d="M250 52 L290 46 Q340 38 376 60 L376 320 L250 320 Z" fill="#b59a83" {LINE}/>',
           f'<path d="M24 60 Q60 40 120 50 L150 52 L150 84 Q90 92 24 84 Z" fill="#8fd07d" {THIN}/>',
           f'<path d="M250 52 L290 46 Q340 38 376 60 L376 84 Q310 94 250 84 Z" fill="#8fd07d" {THIN}/>',
           '<path d="M50 150 q30 -10 60 4 M60 230 q30 -10 50 6 M280 180 q30 -12 60 2 M290 260 q24 -8 50 6" fill="none" stroke="#9c826c" stroke-width="5" stroke-linecap="round"/>',
           f'<path d="M140 52 L260 52 L262 318 L138 318 Z" fill="#bfe0f5" {LINE}/>']
    out.append("".join(f'<path d="M{x} 60 V{300 - (x % 3) * 20}" stroke="#ffffff" stroke-width="{w}" stroke-linecap="round"/>'
                       for x, w in [(156, 8), (178, 6), (200, 10), (222, 6), (244, 8)]))
    out.append(f'<path d="M140 40 Q200 26 260 40 L260 58 L140 58 Z" fill="#8fc3ea" {THIN}/>')
    foam = [(130, 320, 22), (160, 308, 26), (200, 312, 30), (240, 306, 26), (272, 320, 22), (100, 334, 14), (300, 334, 14)]
    out.append(blob(foam, "#ffffff", 5))
    out.append('<path d="M70 352 q20 -8 40 0 M280 352 q20 -8 40 0 M180 352 q20 -8 40 0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<circle cx="64" cy="30" r="16" fill="#7cc36c" {THIN}/><circle cx="90" cy="24" r="14" fill="#8fd07d" {THIN}/>'
               f'<circle cx="330" cy="24" r="16" fill="#7cc36c" {THIN}/>')
    return "".join(out) + sparkle(330, 120, 0.7, "#ffffff") + sparkle(70, 260, 0.6, "#ffffff")


def piggy_bank():
    """撲滿: a pink pig-shaped coin bank with a slot on its back and a gold coin dropping in."""
    out = [shadow(200, 352, 140, 12),
           f'<path d="M110 300 v40 h30 v-36 M250 304 v36 h30 v-40" fill="#f9a3b4" {LINE}/>',
           f'<path d="M326 220 q34 -6 26 -30 q-8 -18 -22 0" fill="none" {LINE}/>',
           f'<ellipse cx="208" cy="236" rx="132" ry="100" fill="#f9b7c6" {LINE}/>',
           f'<path d="M110 160 L100 112 L148 140 Z" fill="#f9a3b4" {LINE}/>',
           f'<path d="M190 144 L210 98 L232 146 Z" fill="#f9a3b4" {LINE}/>',
           f'<ellipse cx="90" cy="250" rx="36" ry="30" fill="#f9a3b4" {LINE}/>',
           '<ellipse cx="80" cy="250" rx="6" ry="9" fill="#c9707f"/><ellipse cx="100" cy="250" rx="6" ry="9" fill="#c9707f"/>',
           '<path d="M240 170 q40 -2 70 30" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".6"/>',
           f'<rect x="232" y="136" width="64" height="16" rx="8" fill="#5a4436" transform="rotate(14 264 144)"/>',
           face(150, 206, 0.85),
           # coin
           f'<g transform="translate(270,82) rotate(14)"><ellipse cx="0" cy="0" rx="34" ry="34" fill="#f6c453" {LINE}/>'
           '<ellipse cx="0" cy="0" rx="22" ry="22" fill="none" stroke="#e0a630" stroke-width="4"/>'
           f'<path d="M-6 -12 v24 M6 -12 v24" stroke="#e0a630" stroke-width="4"/></g>',
           f'<path d="M318 40 l14 -10 M326 66 l18 -2 M222 44 l-14 -10" stroke="{INK}" stroke-width="4" stroke-linecap="round" opacity=".6"/>']
    for x, y in [(330, 342), (346, 330)]:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="22" ry="8" fill="#f6c453" {THIN}/>')
    return "".join(out) + sparkle(60, 110, 0.8)


def bumper_car():
    """碰碰車: two round bumper cars with fat rubber rings and poles up to the ceiling grid, bumping."""
    out = [f'<rect x="20" y="22" width="360" height="22" rx="6" fill="#d6d0c2" {THIN}/>',
           '<path d="M40 22 L60 44 M80 22 L100 44 M120 22 L140 44 M160 22 L180 44 M200 22 L220 44 M240 22 L260 44 M280 22 L300 44 M320 22 L340 44" stroke="#a59c8e" stroke-width="3"/>']

    def car(x, y, body, light, hair, girl, flip):
        sgn = -1 if flip else 1
        pole_x = x - sgn * 70
        g = [f'<path d="M{pole_x} {y - 20} L{pole_x} 44" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>',
             f'<path d="M{pole_x} {y - 20} L{pole_x} 44" stroke="#b8bcc6" stroke-width="4" stroke-linecap="round"/>',
             f'<path d="M{pole_x - 12} 50 l12 -10 l12 10" fill="none" stroke="#ffd36b" stroke-width="5" stroke-linecap="round"/>',
             kid_head(x - sgn * 14, y - 70, 0.78, hair, girl),
             f'<ellipse cx="{x}" cy="{y + 36}" rx="100" ry="34" fill="#5f6475" {LINE}/>',
             f'<path d="M{x - 90} {y + 20} Q{x - 92} {y - 40} {x - sgn * 40} {y - 46} L{x + sgn * 60} {y - 20} Q{x + sgn * 96} {y - 8} {x + 92} {y + 20} Z" fill="{body}" {LINE}/>'
             if not flip else
             f'<path d="M{x + 90} {y + 20} Q{x + 92} {y - 40} {x + 40} {y - 46} L{x - 60} {y - 20} Q{x - 96} {y - 8} {x - 92} {y + 20} Z" fill="{body}" {LINE}/>',
             f'<path d="M{x - 80} {y + 10} H{x + 80}" stroke="{light}" stroke-width="10" stroke-linecap="round"/>',
             f'<circle cx="{x + sgn * 64}" cy="{y - 4}" r="9" fill="#fff8c8" {THIN}/>']
        return "".join(g)
    out.append(car(118, 262, "#ef6b6b", "#f9b7c6", "#5a4436", False, False))
    out.append(car(286, 276, "#5b9bd5", "#bfe0f5", "#8a5a3c", True, True))
    out.append(f'<path d="M202 222 l10 -22 l6 20 l20 -6 l-12 18 l18 10 l-22 2 l2 22 l-14 -16 l-14 16 l0 -22 l-20 -4 l18 -12 l-10 -18 Z" fill="#ffd36b" {THIN}/>')
    return "".join(out) + sparkle(60, 340, 0.6) + sparkle(344, 120, 0.6, "#f48f9b")


def bubble_gum():
    """泡泡糖: a child blowing a big shiny pink gum bubble from their lips."""
    out = [shadow(200, 366, 120, 8),
           f'<path d="M84 372 Q90 300 150 286 H250 Q310 300 316 372 Z" fill="#8fd3c8" {LINE}/>',
           f'<circle cx="200" cy="150" r="104" fill="{SKIN}" {LINE}/>',
           f'<path d="M96 150 Q92 44 200 42 Q308 44 304 150 Q290 100 250 94 Q230 120 200 100 Q170 120 150 94 Q110 100 96 150 Z" fill="#8a5a3c" {THIN}/>']
    for side in (-1, 1):
        ex = 200 + side * 38
        out.append(f'<ellipse cx="{ex}" cy="148" rx="9" ry="11" fill="{EYE}"/><circle cx="{ex + 3}" cy="143" r="3.4" fill="#fff"/>')
        out.append(f'<ellipse cx="{200 + side * 68}" cy="178" rx="18" ry="11" fill="{BLUSH}" opacity=".8"/>')
    out.append(f'<circle cx="200" cy="262" r="92" fill="#f9a3c4" {LINE}/>')
    out.append('<path d="M140 222 q14 -30 46 -38" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".8"/>'
               '<circle cx="134" cy="252" r="7" fill="#fff" opacity=".8"/>'
               '<path d="M250 320 q20 -14 26 -36" fill="none" stroke="#fbd0e0" stroke-width="8" stroke-linecap="round"/>')
    out.append(f'<path d="M186 182 q14 -8 28 0 q-14 10 -28 0 Z" fill="#f48f9b" {THIN}/>')
    # gum pack
    out.append(f'<g transform="translate(330,320) rotate(-14)"><rect x="-30" y="-16" width="60" height="32" rx="5" fill="#ffffff" {THIN}/>'
               '<rect x="-14" y="-16" width="28" height="32" fill="#f9a3c4"/>'
               f'<rect x="-30" y="-16" width="60" height="32" rx="5" fill="none" {THIN}/></g>')
    return "".join(out) + sparkle(56, 80, 0.8) + sparkle(346, 90, 0.7, "#f48f9b")


def cream_puff():
    """泡芙: a golden choux cream puff with its lid lifted, a big swirl of cream piped inside, sugar dusted on top."""
    out = [f'<ellipse cx="200" cy="322" rx="166" ry="42" fill="#ffffff" {LINE}/>',
           '<ellipse cx="200" cy="318" rx="124" ry="26" fill="none" stroke="#bcd7f5" stroke-width="5"/>',
           f'<path d="M92 236 Q96 316 200 318 Q304 316 308 236 Q200 252 92 236 Z" fill="#eba84c" {LINE}/>',
           '<path d="M118 262 q30 20 70 26" fill="none" stroke="#f6c97e" stroke-width="8" stroke-linecap="round"/>']
    cream = [(104, 234, 24), (138, 222, 30), (176, 212, 34), (220, 210, 34), (260, 220, 30), (294, 232, 24),
             (156, 182, 28), (200, 172, 32), (244, 184, 28), (200, 140, 22)]
    out.append(blob(cream, "#fffaf0", 6))
    out.append('<path d="M128 224 q16 -14 32 0 M178 200 q20 -16 40 0 M232 208 q16 -14 32 0 M170 166 q14 -12 28 0 M206 160 q14 -12 28 0 M188 132 q12 -10 24 0" '
               'fill="none" stroke="#efdcb8" stroke-width="4" stroke-linecap="round"/>')
    top = ('M60 140 Q50 90 98 70 Q120 40 160 46 Q196 30 226 56 Q262 62 270 96 Q280 128 250 136 Q160 156 76 156 Q60 156 60 140 Z')
    out.append(f'<g transform="rotate(-14 160 110)"><path d="{top}" fill="#f0b860" {LINE}/>'
               '<path d="M96 100 q18 -10 36 2 M150 80 q20 -10 40 4 M196 100 q20 -10 40 4 M120 130 q22 -8 44 4" fill="none" stroke="#d48e3c" stroke-width="4.5" stroke-linecap="round"/>'
               '<path d="M86 86 q16 -18 40 -22" fill="none" stroke="#fde0ae" stroke-width="9" stroke-linecap="round"/>'
               + "".join(f'<circle cx="{x}" cy="{y}" r="3.5" fill="#ffffff"/>' for x, y in
                         [(110, 70), (140, 60), (170, 54), (200, 62), (230, 72), (124, 88), (180, 80), (250, 96), (210, 112), (96, 120)])
               + '</g>')
    out.append(face(200, 272, 0.8))
    return "".join(out) + sparkle(330, 90, 0.8) + sparkle(60, 250, 0.6, "#f48f9b")


def watering_can():
    """噴壺: a green watering can tipped over, sprinkling water drops onto little sprouts."""
    can = (f'<g transform="translate(150,150) rotate(18)">'
           f'<path d="M30 -10 L150 -60" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
           '<path d="M30 -10 L150 -60" stroke="#7cc36c" stroke-width="14" stroke-linecap="round"/>'
           f'<path d="M140 -82 L172 -40 Q178 -30 168 -28 L136 -70 Q132 -84 140 -82 Z" fill="#5fae55" {LINE}/>'
           f'<path d="M-50 -80 Q-90 -120 -10 -116 Q50 -114 30 -76" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
           '<path d="M-50 -80 Q-90 -120 -10 -116 Q50 -114 30 -76" fill="none" stroke="#7cc36c" stroke-width="10" stroke-linecap="round"/>'
           f'<path d="M-90 -80 H50 L60 60 Q60 80 40 80 H-80 Q-100 80 -100 60 Z" fill="#8fd07d" {LINE}/>'
           '<path d="M-90 -80 H50" stroke="#5fae55" stroke-width="8"/>'
           '<path d="M-76 -50 V40" stroke="#c8ecb8" stroke-width="10" stroke-linecap="round"/>'
           + face(-20, 4, 0.85) + '</g>')
    drops = "".join(f'<path d="M{x} {y} q-7 11 0 17 q7 -6 0 -17 Z" fill="#8fc3ea" {THIN}/>' for x, y in
                    [(290, 150), (314, 176), (282, 196), (308, 222), (330, 200), (296, 248), (322, 266), (346, 238)])
    soil = f'<path d="M210 360 Q220 310 300 310 Q380 310 386 360 Z" fill="#b8855a" {LINE}/>'
    sprouts = "".join(f'<path d="M{x} 316 V{290}" stroke="#7cc36c" stroke-width="6" stroke-linecap="round"/>'
                      f'<path d="M{x} 296 q-20 -10 -22 -24 q18 2 22 24 Z M{x} 292 q18 -12 22 -26 q-20 0 -22 26 Z" fill="#8fd07d" {THIN}/>'
                      for x in (262, 306, 348))
    return shadow(150, 300, 110, 10) + soil + sprouts + can + drops + sparkle(60, 340, 0.7)


def rake():
    """耙子: a garden rake with a fan of springy teeth gathering autumn leaves."""
    out = [f'<path d="M346 34 L196 236" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>',
           '<path d="M346 34 L196 236" stroke="#e2b07c" stroke-width="10" stroke-linecap="round"/>']
    tips = []
    for i in range(9):
        a = math.radians(72 + i * 13)
        tips.append((196 + 118 * math.cos(a), 236 + 118 * math.sin(a)))
    for tx, ty in tips:
        out.append(f'<path d="M196 236 L{tx:.0f} {ty:.0f}" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
                   f'<path d="M196 236 L{tx:.0f} {ty:.0f}" stroke="#7cc36c" stroke-width="4.5" stroke-linecap="round"/>')
    mid = []
    for i in range(9):
        a = math.radians(72 + i * 13)
        mid.append(f"{196 + 70 * math.cos(a):.0f} {236 + 70 * math.sin(a):.0f}")
    out.append(f'<path d="M{" L".join(mid)}" fill="none" stroke="{INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>'
               f'<path d="M{" L".join(mid)}" fill="none" stroke="#5fae55" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(f'<rect x="184" y="222" width="26" height="30" rx="6" fill="#5fae55" transform="rotate(35 197 237)" {THIN}/>')

    def leaf(x, y, a, c):
        return (f'<g transform="translate({x},{y}) rotate({a})"><path d="M0 -24 Q22 -6 0 24 Q-22 -6 0 -24 Z" fill="{c}" {THIN}/>'
                f'<path d="M0 -18 V26" stroke="{INK}" stroke-width="2.5"/></g>')
    leaves = [(60, 360, 20, "#f6a623"), (96, 350, -30, "#ef6b6b"), (132, 362, 60, "#f6c453"), (168, 356, -10, "#e8834a"),
              (80, 334, 80, "#f6c453"), (120, 336, -60, "#e8834a"), (210, 362, 40, "#ef6b6b"), (250, 356, -40, "#f6a623"),
              (300, 360, 10, "#f6c453"), (334, 330, 60, "#ef6b6b"), (280, 316, -20, "#e8834a")]
    out.insert(0, shadow(160, 362, 130, 10) + "".join(leaf(*l) for l in leaves))
    return "".join(out) + sparkle(80, 90, 0.8) + sparkle(250, 60, 0.6, "#f48f9b")


def century_egg():
    """皮蛋: a peeled black century egg, one cut open with a big dark green yolk, and one still in its grey speckled shell."""
    plate = (f'<ellipse cx="200" cy="284" rx="186" ry="76" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="280" rx="150" ry="52" fill="none" stroke="#bcd7f5" stroke-width="5"/>')
    shell = (f'<g transform="translate(276,140) rotate(16)"><path d="M0 -96 C42 -96 70 -36 70 8 C70 54 38 82 0 82 C-38 82 -70 54 -70 8 C-70 -36 -42 -96 0 -96 Z" fill="#c6d3d6" {LINE}/>'
             '<path d="M-42 4 C-42 -26 -28 -60 -12 -72" fill="none" stroke="#eef4f5" stroke-width="10" stroke-linecap="round"/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#7f9196"/>' for x, y, r in [(10, -50, 4), (34, -20, 5), (8, -10, 3.5), (44, 20, 4), (16, 24, 5), (-18, 36, 4), (24, 54, 3.5), (-36, 50, 3.5), (-14, 4, 3)])
             + '</g>')
    whole = (f'<g transform="translate(118,182) rotate(-16)"><path d="M0 -92 C40 -92 66 -34 66 8 C66 52 36 78 0 78 C-36 78 -66 52 -66 8 C-66 -34 -40 -92 0 -92 Z" fill="#3a2418" {LINE}/>'
             '<path d="M40 40 C52 20 52 -6 44 -30" fill="none" stroke="#7a4b28" stroke-width="12" stroke-linecap="round"/>'
             '<path d="M-40 4 C-40 -26 -26 -58 -10 -68" fill="none" stroke="#d9a878" stroke-width="9" stroke-linecap="round"/>'
             + "".join(f'<path transform="translate({x},{y})" d="M-9 0 H9 M0 -9 V9 M-6 -6 L6 6 M-6 6 L6 -6" stroke="#b08a63" stroke-width="2.5" stroke-linecap="round"/>' for x, y in [(6, -24), (-22, 30), (18, 34)])
             + '</g>')

    half = ('<g transform="translate(222,276) rotate(-8)">'
            f'<path d="M-112 6 C-112 -38 -44 -62 14 -58 C66 -54 98 -26 98 6 C98 42 58 66 8 66 C-50 66 -112 48 -112 6 Z" fill="#3a2418" {LINE}/>'
            '<path d="M-98 0 C-98 -34 -40 -52 14 -48 C58 -44 86 -22 86 2 C86 30 52 50 8 50 C-46 50 -98 34 -98 0 Z" fill="#8a5530"/>'
            '<path d="M-82 -6 C-74 -24 -46 -34 -20 -38" fill="none" stroke="#d9a878" stroke-width="7" stroke-linecap="round"/>'
            '<path d="M-26 -6 C-18 -30 18 -36 44 -30 C70 -22 76 6 60 24 C42 40 4 40 -14 30 C-30 22 -32 8 -26 -6 Z" fill="#55624a"/>'
            '<path d="M30 38 C52 34 68 18 66 0" fill="none" stroke="#3a4433" stroke-width="7" stroke-linecap="round"/>'
            '<path d="M-10 -8 C-2 -18 14 -22 28 -20" fill="none" stroke="#94a37a" stroke-width="8" stroke-linecap="round"/></g>')
    return shadow(200, 364, 160, 8) + plate + shell + whole + half + sparkle(44, 76, 0.8) + sparkle(182, 50, 0.6, "#8fc3ea")


def running_track():
    """跑道: a red oval running track with white lane lines round a green field, a dog sprinting on it."""
    out = [f'<rect x="22" y="76" width="356" height="256" rx="128" fill="#ef8b6b" {LINE}/>']
    for inset in (22, 44, 66):
        w, h = 356 - 2 * inset, 256 - 2 * inset
        out.append(f'<rect x="{22 + inset}" y="{76 + inset}" width="{w}" height="{h}" rx="{h / 2}" fill="none" stroke="#ffffff" stroke-width="4"/>')
    out.append(f'<rect x="110" y="164" width="180" height="80" rx="40" fill="#8fd07d" {THIN}/>'
               '<path d="M200 164 V244" stroke="#c8ecb8" stroke-width="4"/><circle cx="200" cy="204" r="18" fill="none" stroke="#c8ecb8" stroke-width="4"/>')
    out.append('<path d="M236 244 V332" stroke="#ffffff" stroke-width="10"/>'
               '<path d="M236 244 V332" stroke="#5a4436" stroke-width="10" stroke-dasharray="11 11" opacity=".55"/>')
    out.append(pet("dog-jump", 140, 336, 110))
    out.append(f'<path d="M70 300 h-24 M76 316 h-30" stroke="{INK}" stroke-width="4" stroke-linecap="round" opacity=".6"/>')
    out.append(f'<path d="M340 70 V24 L370 34 L340 44" fill="#f6c453" {THIN}/>')
    return shadow(200, 340, 170, 10) + "".join(out) + sparkle(50, 50, 0.7)


def police_station():
    """派出所: a small white-and-blue police building with a police badge over the door and a red-blue light on the roof."""
    blue = "#4f7fd0"
    out = [shadow(200, 360, 180, 10),
           f'<rect x="44" y="132" width="312" height="222" rx="6" fill="#f7f9fc" {LINE}/>',
           f'<rect x="36" y="118" width="328" height="46" rx="8" fill="{blue}" {LINE}/>',
           f'<rect x="44" y="318" width="312" height="14" fill="{blue}"/>',
           f'<rect x="44" y="132" width="312" height="222" rx="6" fill="none" {LINE}/>',
           # roof light
           f'<rect x="168" y="92" width="64" height="28" rx="10" fill="#f7f9fc" {THIN}/>',
           f'<path d="M172 98 Q172 66 200 66 V96 Z" fill="#ef5b5b" {THIN}/><path d="M228 98 Q228 66 200 66 V96 Z" fill="#5b9bd5" {THIN}/>',
           '<path d="M150 60 l-16 -12 M146 82 l-20 0 M250 60 l16 -12 M254 82 l20 0 M200 52 v-18" stroke="#ffd36b" stroke-width="6" stroke-linecap="round"/>',
           # badge over door
           f'<path d="M200 176 L236 188 Q236 230 200 246 Q164 230 164 188 Z" fill="#f6c453" {LINE}/>',
           f'<path d="M200 192 l6 12 l13 2 l-10 9 l3 13 l-12 -7 l-12 7 l3 -13 l-10 -9 l13 -2 Z" fill="{blue}"/>',
           # door
           f'<rect x="168" y="256" width="64" height="98" rx="4" fill="#bfe0f5" {LINE}/>',
           f'<path d="M200 256 V354" {THIN}/>',
           '<path d="M192 300 v18 M208 300 v18" stroke="#5f6475" stroke-width="5" stroke-linecap="round"/>']
    for x in (70, 262):
        out.append(f'<rect x="{x}" y="190" width="68" height="56" rx="4" fill="#bfe0f5" {THIN}/>'
                   f'<path d="M{x + 34} 190 V246 M{x} 218 H{x + 68}" stroke="{INK}" stroke-width="3"/>'
                   f'<rect x="{x}" y="262" width="68" height="44" rx="4" fill="#bfe0f5" {THIN}/>'
                   f'<path d="M{x + 34} 262 V306" stroke="{INK}" stroke-width="3"/>')
    out.append(f'<rect x="28" y="350" width="344" height="14" rx="6" fill="#d6d0c2" {THIN}/>')
    return "".join(out)


def spray_bottle():
    """噴霧器: a trigger spray bottle misting fine water onto a potted plant."""
    out = [shadow(200, 356, 170, 10),
           # plant
           f'<path d="M272 290 H360 L350 352 H282 Z" fill="#e2936a" {LINE}/>',
           f'<rect x="266" y="280" width="100" height="18" rx="6" fill="#d17f58" {THIN}/>']
    for a, c in [(-40, "#7cc36c"), (-10, "#8fd07d"), (20, "#7cc36c"), (50, "#8fd07d")]:
        out.append(f'<g transform="translate(316,282) rotate({a})"><path d="M0 0 Q-26 -60 0 -104 Q26 -60 0 0 Z" fill="{c}" {THIN}/>'
                   '<path d="M0 -6 V-90" stroke="#5fae55" stroke-width="3"/></g>')
    # bottle
    out.append(f'<path d="M64 196 Q60 170 90 166 H150 Q180 170 176 196 L182 336 Q182 354 164 354 H76 Q58 354 58 336 Z" fill="#d8eefc" {LINE}/>'
               '<path d="M62 250 H178 L182 336 Q182 354 164 354 H76 Q58 354 58 336 Z" fill="#8fc3ea" opacity=".8"/>'
               f'<path d="M64 196 Q60 170 90 166 H150 Q180 170 176 196 L182 336 Q182 354 164 354 H76 Q58 354 58 336 Z" fill="none" {LINE}/>'
               '<path d="M80 200 V320" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".8"/>'
               f'<rect x="94" y="138" width="52" height="30" rx="6" fill="#ffffff" {LINE}/>'
               f'<path d="M86 140 Q84 94 130 92 H220 Q232 92 232 104 V118 Q232 128 220 128 H170 L160 140 Z" fill="#f6a623" {LINE}/>'
               f'<path d="M158 132 Q176 150 166 196 Q160 204 152 196 Q158 162 144 140 Z" fill="#f6a623" {LINE}/>'
               f'<rect x="228" y="100" width="12" height="22" rx="3" fill="#ffffff" {THIN}/>')
    mist = []
    for i, (x, y, r) in enumerate([(256, 108, 5), (270, 96, 4), (272, 120, 5), (290, 104, 6), (292, 130, 5), (286, 84, 4),
                                   (310, 92, 5), (312, 118, 6), (306, 144, 5), (330, 100, 5), (334, 130, 6), (328, 156, 5),
                                   (350, 112, 5), (352, 142, 5), (344, 80, 4)]):
        mist.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#8fc3ea" opacity=".85"/>')
    out.append("".join(mist))
    return "".join(out) + sparkle(54, 90, 0.7)


def grapefruit():
    """葡萄柚: a big round yellow-pink grapefruit and a cut half showing ruby-red segments."""
    out = [shadow(200, 356, 160, 12),
           f'<circle cx="150" cy="196" r="116" fill="#fbcf6a" {LINE}/>',
           '<path d="M64 200 Q66 120 140 92" fill="none" stroke="#fde6a8" stroke-width="14" stroke-linecap="round"/>',
           '<path d="M150 90 Q220 100 250 170 Q262 230 220 290 Q250 230 230 170 Q210 110 150 90 Z" fill="#f7a08a" opacity=".55"/>',
           f'<circle cx="150" cy="196" r="116" fill="none" {LINE}/>',
           f'<circle cx="150" cy="86" r="8" fill="#9c826c" {THIN}/>']
    out.append("".join(f'<circle cx="{x}" cy="{y}" r="2.5" fill="#e8b048"/>' for x, y in
                       [(110, 150), (130, 240), (170, 180), (190, 260), (100, 200), (150, 140), (200, 220)]))
    cx, cy = 268, 270
    out.append(f'<ellipse cx="{cx}" cy="{cy}" rx="104" ry="90" fill="#fbcf6a" {LINE}/>'
               f'<ellipse cx="{cx}" cy="{cy}" rx="90" ry="77" fill="#fff4dc"/>'
               f'<ellipse cx="{cx}" cy="{cy}" rx="80" ry="68" fill="#ef5b6b"/>')
    segs = []
    for i in range(10):
        a = math.radians(i * 36)
        segs.append(f'<path d="M{cx} {cy} L{cx + 80 * math.cos(a):.0f} {cy + 68 * math.sin(a):.0f}" stroke="#ffd1d6" stroke-width="5" stroke-linecap="round"/>')
    out.append("".join(segs))
    out.append(f'<circle cx="{cx}" cy="{cy}" r="9" fill="#fff4dc"/>')
    out.append("".join(f'<ellipse cx="{cx + 46 * math.cos(math.radians(18 + i * 36)):.0f}" cy="{cy + 40 * math.sin(math.radians(18 + i * 36)):.0f}" rx="6" ry="4" fill="#f78a96"/>' for i in range(10)))
    out.append(f'<ellipse cx="{cx}" cy="{cy}" rx="104" ry="90" fill="none" {LINE}/>')
    return "".join(out) + face(110, 210, 0.8) + sparkle(330, 80, 0.9) + sparkle(56, 330, 0.6, "#f48f9b")


def pork_ribs():
    """排骨: a rack of glazed ribs side by side, the bones sticking out at the top, on a plate."""
    out = [shadow(200, 346, 166, 10),
           f'<ellipse cx="200" cy="284" rx="182" ry="62" fill="#ffffff" {LINE}/>',
           '<ellipse cx="200" cy="280" rx="146" ry="42" fill="none" stroke="#bcd7f5" stroke-width="5"/>']
    xs = (84, 142, 200, 258, 316)
    for i, x in enumerate(xs):
        y = 74 + (10 if i in (0, 4) else 0)
        # a flat bone end, two small knobs, and the same again below the meat
        out.append(f'<path d="M{x - 11} 190 V{y + 20} C{x - 24} {y + 14} {x - 18} {y - 8} {x - 2} {y + 2} C{x + 14} {y - 10} {x + 24} {y + 12} {x + 11} {y + 20} V190 Z" fill="#fff6e8" {LINE}/>')
        out.append(f'<path d="M{x - 11} 250 V306 Q{x} 322 {x + 11} 306 V250 Z" fill="#fff6e8" {LINE}/>')
    meat = ('M52 156 Q52 128 84 130 Q113 120 142 130 Q171 120 200 130 Q229 120 258 130 Q287 120 316 130 Q350 128 348 158 '
            'V256 Q350 288 316 284 Q287 294 258 284 Q229 294 200 284 Q171 294 142 284 Q113 294 84 284 Q52 288 52 256 Z')
    out.append(f'<path d="{meat}" fill="#a8532f" {LINE}/>')
    for x in xs:
        out.append(f'<rect x="{x - 21}" y="144" width="42" height="126" rx="20" fill="#c26a3e"/>'
                   f'<path d="M{x - 9} 162 V214" stroke="#eba577" stroke-width="9" stroke-linecap="round"/>')
    for x in (113, 171, 229, 287):
        out.append(f'<path d="M{x} 142 V272" stroke="#7c3a20" stroke-width="6" stroke-linecap="round"/>')
    out.append("".join(f'<ellipse cx="{x}" cy="{y}" rx="5" ry="3" fill="#fff4dc" transform="rotate({a} {x} {y})"/>' for x, y, a in
                       [(92, 236, 30), (76, 200, -20), (150, 246, 10), (134, 232, 60), (206, 236, -30), (214, 196, 20), (264, 244, 40), (250, 226, 0), (322, 232, 20), (310, 250, -30)]))
    out.append('<path d="M152 52 q-9 -12 0 -24 q9 -12 0 -22 M248 52 q-9 -12 0 -24 q9 -12 0 -22" fill="none" stroke="#d6d0c2" stroke-width="6" stroke-linecap="round"/>')
    return "".join(out) + sparkle(36, 96, 0.8) + sparkle(368, 90, 0.7, "#f9b7c6")


def tape_measure():
    """皮尺: a soft yellow sewing tape measure, coiled up with its end unrolling, tick marks and numbers."""
    out = [shadow(210, 350, 170, 10)]
    # unrolled tape
    out.append(f'<g transform="translate(150,262) rotate(8)">'
               f'<rect x="0" y="-26" width="220" height="52" rx="4" fill="#ffe08a" {LINE}/>'
               + "".join(f'<path d="M{x} -26 v{14 if x % 40 == 0 else 8}" stroke="#5a4436" stroke-width="3"/>' for x in range(20, 220, 10))
               + digits("1", 34, -6, 0.75, "#5a4436", 3.5) + digits("2", 74, -6, 0.75, "#5a4436", 3.5)
               + digits("3", 114, -6, 0.75, "#5a4436", 3.5) + digits("4", 154, -6, 0.75, "#5a4436", 3.5)
               + f'<rect x="214" y="-28" width="22" height="56" rx="4" fill="#c9ccd4" {THIN}/>'
               '</g>')
    # coil
    out.append(f'<circle cx="140" cy="186" r="110" fill="#ffe08a" {LINE}/>')
    for r in (92, 74, 56, 38):
        out.append(f'<circle cx="140" cy="186" r="{r}" fill="none" stroke="#e8c25a" stroke-width="4"/>')
    out.append("".join(f'<path d="M{140 + 110 * math.cos(math.radians(a)):.0f} {186 + 110 * math.sin(math.radians(a)):.0f} '
                       f'L{140 + 98 * math.cos(math.radians(a)):.0f} {186 + 98 * math.sin(math.radians(a)):.0f}" stroke="#5a4436" stroke-width="3"/>'
                       for a in range(0, 360, 12)))
    out.append(f'<circle cx="140" cy="186" r="20" fill="#ef6b6b" {THIN}/>')
    out.append('<path d="M66 150 q16 -40 54 -52" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>')
    return "".join(out) + sparkle(320, 90, 0.9) + sparkle(340, 340, 0.6, "#f48f9b")


def balance_beam():
    """平衡木: a little gymnast walking carefully along a narrow beam with both arms stretched out."""
    out = [shadow(200, 360, 170, 10),
           f'<path d="M80 270 L64 356 H116 L104 270 Z" fill="#b8bcc6" {LINE}/>',
           f'<path d="M296 270 L284 356 H336 L320 270 Z" fill="#b8bcc6" {LINE}/>',
           f'<rect x="24" y="252" width="352" height="24" rx="8" fill="#f2cf9a" {LINE}/>',
           '<path d="M40 258 H360" stroke="#fde7c8" stroke-width="4" stroke-linecap="round"/>']
    out.append(limb("M190 196 L180 252", 18, SKIN) + limb("M212 196 L246 222 L268 212", 18, SKIN))
    out.append(f'<ellipse cx="178" cy="254" rx="16" ry="7" fill="#f48f9b" {THIN}/>')
    out.append(limb("M164 130 L60 112", 16, SKIN) + limb("M236 130 L340 112", 16, SKIN))
    out.append(f'<path d="M166 118 Q200 108 234 118 L230 200 Q200 212 170 200 Z" fill="#f48f9b" {LINE}/>')
    out.append('<path d="M176 140 q24 12 48 0" fill="none" stroke="#fde0e6" stroke-width="7" stroke-linecap="round"/>')
    out.append(kid_head(200, 74, 0.86, "#5a4436", False))
    out.append(f'<circle cx="200" cy="22" r="16" fill="#5a4436" {THIN}/>')
    out.append(sparkle(52, 70, 0.7) + sparkle(348, 70, 0.7, "#f48f9b"))
    return "".join(out)


def kimchi():
    """泡菜: a bowl piled with red spicy pickled cabbage, chilli flakes on top, chopsticks beside."""
    out = [shadow(200, 352, 150, 10),
           f'<path d="M354 100 L250 230 M370 112 L262 236" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>',
           '<path d="M354 100 L250 230 M370 112 L262 236" stroke="#d9a877" stroke-width="5" stroke-linecap="round"/>']

    def leaf(x, y, a, s=1.0):
        d = ('M-46 30 Q-56 -6 -40 -34 Q-30 -52 -14 -44 Q-4 -60 10 -48 Q26 -58 36 -40 Q54 -20 46 30 Q0 42 -46 30 Z')
        return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})">'
                f'<path d="{d}" fill="#e2593f" {LINE}/>'
                '<path d="M-24 28 Q-30 -4 -20 -30 M0 30 V-40 M22 28 Q30 -4 20 -30" fill="none" stroke="#ffd9b8" stroke-width="9" stroke-linecap="round"/>'
                '<path d="M-34 -30 q10 -14 22 -8 M8 -42 q12 -10 22 0" fill="none" stroke="#f48a6a" stroke-width="5" stroke-linecap="round"/>'
                '</g>')
    out.append(leaf(110, 196, -30) + leaf(290, 196, 30) + leaf(160, 186, -12, 1.05) + leaf(242, 186, 12, 1.05)
               + leaf(200, 158, 0, 1.1) + leaf(150, 130, -18, 0.75) + leaf(252, 132, 18, 0.75))
    out.append("".join(f'<circle cx="{x}" cy="{y}" r="3.5" fill="#a82a22"/>' for x, y in
                       [(150, 120), (184, 140), (214, 130), (244, 124), (226, 176), (170, 180), (122, 186), (278, 186), (200, 196), (256, 160), (140, 160)]))
    out.append("".join(f'<rect x="{x - 5}" y="{y - 3}" width="12" height="7" rx="3" fill="#7cc36c" transform="rotate({r} {x} {y})" {THIN}/>'
                       for x, y, r in [(176, 116, 20), (232, 158, -30), (130, 172, 40), (270, 170, 10)]))
    out.append(f'<path d="M50 214 H350 Q350 330 200 340 Q50 330 50 214 Z" fill="#ffffff" {LINE}/>'
               '<path d="M60 250 Q200 266 340 250" fill="none" stroke="#5b9bd5" stroke-width="8"/>'
               '<path d="M76 284 Q200 298 324 284" fill="none" stroke="#5b9bd5" stroke-width="4" stroke-dasharray="10 10"/>'
               f'<rect x="150" y="334" width="100" height="16" rx="6" fill="#ffffff" {THIN}/>')
    return "".join(out) + face(200, 290, 0.75) + sparkle(56, 100, 0.8)


def railway_crossing():
    """平交道: a railway crossing with a black-and-yellow X sign, two flashing red lights and a lowered striped barrier arm."""
    out = [f'<path d="M20 330 H380 M20 356 H380" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
           '<path d="M20 330 H380 M20 356 H380" stroke="#b8bcc6" stroke-width="3" stroke-linecap="round"/>']
    out.append("".join(f'<rect x="{x}" y="322" width="16" height="44" rx="3" fill="#b8855a" {THIN}/>' for x in range(34, 380, 42)))
    out.append(f'<path d="M20 330 H380 M20 356 H380" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
               '<path d="M20 330 H380 M20 356 H380" stroke="#c9ccd4" stroke-width="3" stroke-linecap="round"/>')
    # post
    out.append(f'<rect x="88" y="60" width="18" height="268" rx="6" fill="#f7f9fc" {LINE}/>'
               '<path d="M88 90 H106 M88 130 H106 M88 170 H106 M88 210 H106 M88 250 H106 M88 290 H106" stroke="#5a4436" stroke-width="12" opacity=".85"/>'
               f'<rect x="88" y="60" width="18" height="268" rx="6" fill="none" {LINE}/>')
    # X sign
    for a in (32, -32):
        out.append(f'<g transform="translate(97,70) rotate({a})"><rect x="-70" y="-11" width="140" height="22" rx="4" fill="#ffd36b" {LINE}/>'
                   '<path d="M-50 -10 l-10 20 M-26 -10 l-10 20 M-2 -10 l-10 20 M22 -10 l-10 20 M46 -10 l-10 20" stroke="#5a4436" stroke-width="7"/>'
                   f'<rect x="-70" y="-11" width="140" height="22" rx="4" fill="none" {LINE}/></g>')
    # lights
    out.append(f'<rect x="38" y="128" width="118" height="20" rx="6" fill="#5f6475" {THIN}/>'
               f'<circle cx="58" cy="166" r="28" fill="#5f6475" {LINE}/><circle cx="136" cy="166" r="28" fill="#5f6475" {LINE}/>'
               '<circle cx="58" cy="166" r="18" fill="#7a3030"/><circle cx="136" cy="166" r="18" fill="#ff5b5b"/>'
               '<circle cx="136" cy="166" r="30" fill="#ff8b8b" opacity=".35"/><circle cx="130" cy="160" r="5" fill="#fff" opacity=".8"/>'
               '<path d="M172 140 l14 -8 M178 166 h16 M172 192 l14 8" stroke="#ff5b5b" stroke-width="5" stroke-linecap="round"/>')
    # barrier arm
    out.append(f'<rect x="106" y="236" width="270" height="22" rx="10" fill="#ffd36b" {LINE}/>'
               + "".join(f'<path d="M{x} 238 l-12 18" stroke="#5a4436" stroke-width="13"/>' for x in range(138, 370, 36))
               + f'<rect x="106" y="236" width="270" height="22" rx="10" fill="none" {LINE}/>'
               f'<rect x="96" y="226" width="38" height="42" rx="8" fill="#5f6475" {THIN}/>'
               '<circle cx="360" cy="247" r="6" fill="#ff5b5b"/>')
    return "".join(out) + sparkle(300, 90, 0.8) + sparkle(350, 160, 0.6, "#8fc3ea")


def palm_leaf_fan():
    """蒲扇: a round palm-leaf fan with ribs fanning out from a short handle, a breeze curling past."""
    blade = 'M200 300 C120 300 56 240 60 160 C64 86 130 40 200 40 C270 40 336 86 340 160 C344 240 280 300 200 300 Z'
    out = [shadow(200, 366, 90, 8),
           f'<defs><clipPath id="plf"><path d="{blade}"/></clipPath></defs>',
           f'<path d="{blade}" fill="#ecd39a"/>',
           '<g clip-path="url(#plf)">'
           + "".join(f'<path d="M200 300 L{200 + 300 * math.cos(math.radians(a)):.0f} {300 + 300 * math.sin(math.radians(a)):.0f}" stroke="#cfa868" stroke-width="4"/>'
                     for a in range(-176, -2, 8))
           + '<path d="M90 160 Q100 90 170 66" fill="none" stroke="#f8e8c2" stroke-width="16" stroke-linecap="round"/></g>',
           f'<path d="{blade}" fill="none" stroke="#a87444" stroke-width="14"/>',
           f'<path d="{blade}" fill="none" {LINE}/>',
           f'<path d="M188 296 L184 372 Q200 380 216 372 L212 296 Z" fill="#c99a72" {LINE}/>',
           '<path d="M186 312 H214 M186 324 H214" stroke="#a87444" stroke-width="5"/>',
           '<path d="M24 120 q20 -14 30 6 q8 16 -8 16 M30 200 q24 -12 34 4 M350 110 q-20 -14 -30 6 M344 210 q-24 -12 -34 4" fill="none" stroke="#a9cde6" stroke-width="5" stroke-linecap="round"/>']
    return "".join(out) + face(200, 168, 0.95) + sparkle(340, 290, 0.7) + sparkle(60, 290, 0.6, "#f48f9b")


ART2 = {
    "waterfall": waterfall, "piggy-bank": piggy_bank, "bumper-car": bumper_car, "bubble-gum": bubble_gum,
    "cream-puff": cream_puff, "watering-can": watering_can, "rake": rake, "century-egg": century_egg,
    "running-track": running_track, "police-station": police_station, "spray-bottle": spray_bottle,
    "grapefruit": grapefruit, "pork-ribs": pork_ribs, "tape-measure": tape_measure, "balance-beam": balance_beam,
    "kimchi": kimchi, "railway-crossing": railway_crossing, "palm-leaf-fan": palm_leaf_fan,
}

ART = {
    "popcorn": popcorn, "roly-poly-toy": roly_poly_toy, "gecko": gecko, "crosswalk": crosswalk,
    "newspaper": newspaper, "igloo": igloo, "braid": braid, "throw-pillow": throw_pillow,
    "bug-net": bug_net, "parcel": parcel, "dustpan": dustpan, "icicles": icicles,
    "convenience-store": convenience_store, "fireplace": fireplace, "glove-puppet-show": glove_puppet_show,
    "pencil-case": pencil_case, "gemstone": gemstone, "bulletin-board": bulletin_board, "cloth-sack": cloth_sack,
}
ART.update(ART2)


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
