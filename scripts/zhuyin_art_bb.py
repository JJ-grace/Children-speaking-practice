#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part bb.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_bb.py                  # every picture in this part
    python3 scripts/zhuyin_art_bb.py farm             # one picture
    python3 scripts/zhuyin_art_bb.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _outlined(d, color, width):
    """A thick brown-edged stroke: ink underneath, colour on top."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{width + 9}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>')


def _blob(parts, fill, w=7):
    """A soft lumpy shape from circles (x, y, r) with one outline round the whole lump."""
    edge = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}" stroke="{INK}" stroke-width="{w}"/>' for x, y, r in parts)
    body = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"/>' for x, y, r in parts)
    return edge + body


def _cloud(cx, cy, s=1.0, fill="#ffffff"):
    return (f'<g transform="translate({cx},{cy}) scale({s})"><path d="M-40 14 q-16 -2 -12 -20 q4 -16 22 -12 q6 -22 30 -18 '
            f'q20 -14 34 6 q22 -2 20 20 q14 10 2 24 Z" fill="{fill}" {THIN}/></g>')


def _panel(inner, sky="#d6edf9", cid="bbp"):
    """A rounded scene card: sky colour, everything in `inner` clipped to the card, then the frame."""
    box = 'x="24" y="34" width="352" height="340" rx="30"'
    return (shadow(200, 376, 170, 8)
            + f'<defs><clipPath id="{cid}"><rect {box}/></clipPath></defs>'
            + f'<rect {box} fill="{sky}"/>'
            + f'<g clip-path="url(#{cid})">{inner}</g>'
            + f'<rect {box} fill="none" {LINE}/>')


def _head(cx, cy, s=1.0, hair="#5a3d2e", style="short", skin=SKIN, mouth="smile"):
    """A round smiling head with ears and hair; cx, cy is the head's centre."""
    r = 56 * s
    out = [f'<ellipse cx="{cx - r}" cy="{cy + 6 * s}" rx="{12 * s}" ry="{16 * s}" fill="{skin}" {LINE}/>',
           f'<ellipse cx="{cx + r}" cy="{cy + 6 * s}" rx="{12 * s}" ry="{16 * s}" fill="{skin}" {LINE}/>',
           f'<ellipse cx="{cx}" cy="{cy}" rx="{r}" ry="{r * 1.02}" fill="{skin}" {LINE}/>']
    if style == "short":
        out.append(f'<path d="M{cx - r * 1.02} {cy + 2 * s} C{cx - r * 1.1} {cy - r * 1.25} {cx + r * 1.1} {cy - r * 1.25} {cx + r * 1.02} {cy + 2 * s} '
                   f'C{cx + r * 0.8} {cy - r * 0.5} {cx + r * 0.2} {cy - r * 0.62} {cx - r * 0.1} {cy - r * 0.45} '
                   f'C{cx - r * 0.4} {cy - r * 0.6} {cx - r * 0.85} {cy - r * 0.45} {cx - r * 1.02} {cy + 2 * s} Z" fill="{hair}" {THIN}/>')
    out.append(face(cx, cy + 8 * s, 0.85 * s, mouth, eye_gap=22))
    return "".join(out)


def _chicken(x, y, s=1.0, flip=False):
    """A plump white hen facing right; x, y is between its feet."""
    sc = f"scale({-s},{s})" if flip else f"scale({s})"
    return (f'<g transform="translate({x},{y - 22 * s}) {sc}">'
            f'<path d="M-6 22 v12 M8 22 v12" stroke="#f0a040" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M-30 -2 L-44 -30 L-32 -22 L-38 -40 L-22 -22 Q-6 -12 10 -20 Q8 -46 26 -46 Q42 -44 38 -20 '
            f'Q46 2 30 14 Q14 26 -8 22 Q-30 18 -30 -2 Z" fill="#ffffff" {THIN}/>'
            f'<path d="M16 -44 q-2 -12 8 -10 q4 -10 12 -1 q8 1 3 9 Z" fill="#ef6b6b" {THIN}/>'
            f'<path d="M37 -36 L50 -30 L37 -25 Z" fill="#f6c453" {THIN}/>'
            f'<path d="M36 -24 q6 8 0 13 q-6 -4 0 -13 Z" fill="#ef6b6b"/>'
            f'<circle cx="28" cy="-34" r="3.6" fill="{EYE}"/>'
            f'<path d="M-10 2 q12 12 26 0" fill="none" stroke="#d9cbbb" stroke-width="4" stroke-linecap="round"/>'
            '</g>')


# ---------- places ----------

def farm():
    """農場: a red barn and silo, a white fence, rows of cabbages and carrots, and two hens in front."""
    g = []
    g.append(f'<circle cx="326" cy="84" r="26" fill="#ffd36b" {THIN}/>')
    g.append(_cloud(120, 74, 0.8))
    g.append(f'<path d="M0 214 Q90 168 200 196 Q300 220 400 176 V400 H0 Z" fill="#bfe3a0" {LINE}/>')
    # silo
    g.append(f'<path d="M222 124 Q246 96 270 124 V262 H222 Z" fill="#cfd6e2" {LINE}/>'
             '<path d="M222 160 H270 M222 196 H270 M222 230 H270" stroke="#a8b1c2" stroke-width="4"/>')
    # barn
    g.append(f'<path d="M58 158 L84 110 L142 82 L200 110 L226 158 V268 H58 Z" fill="#e8786b" {LINE}/>'
             f'<path d="M58 158 L84 110 L142 82 L200 110 L226 158" fill="none" stroke="#ffffff" stroke-width="9" stroke-linejoin="round"/>'
             f'<path d="M58 158 L84 110 L142 82 L200 110 L226 158" fill="none" {THIN}/>'
             f'<rect x="124" y="118" width="36" height="30" rx="3" fill="#fff4d6" {THIN}/>'
             '<path d="M128 140 h28 M134 132 h18" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/>'
             f'<rect x="102" y="178" width="80" height="90" fill="#c95b50" {THIN}/>'
             '<path d="M102 178 L182 268 M182 178 L102 268" stroke="#ffffff" stroke-width="8"/>'
             '<rect x="102" y="178" width="80" height="90" fill="none" stroke="#ffffff" stroke-width="8"/>'
             f'<rect x="102" y="178" width="80" height="90" fill="none" {THIN}/>')
    # fence
    for x in range(250, 390, 28):
        g.append(f'<path d="M{x} 220 l8 -10 l8 10 V272 H{x} Z" fill="#ffffff" {THIN}/>')
    g.append(f'<rect x="238" y="232" width="160" height="10" fill="#ffffff" {THIN}/>'
             f'<rect x="238" y="254" width="160" height="10" fill="#ffffff" {THIN}/>')
    # field rows
    g.append(f'<path d="M0 282 H400 V400 H0 Z" fill="#c99a6b" {THIN}/>'
             '<path d="M0 318 H400 M0 352 H400" stroke="#a97c52" stroke-width="5"/>')
    for x in range(40, 200, 36):
        g.append(f'<circle cx="{x}" cy="300" r="13" fill="#8fd07d" {THIN}/><circle cx="{x}" cy="300" r="6" fill="#cfeab0"/>')
        g.append(f'<path d="M{x - 6} 336 l-6 -16 M{x} 336 v-18 M{x + 6} 336 l6 -16" stroke="#5fae54" stroke-width="5" stroke-linecap="round"/>'
                 f'<path d="M{x - 7} 336 h14 l-7 16 Z" fill="#f59a4a" {THIN}/>')
    g.append(_chicken(262, 346, 0.95) + _chicken(338, 318, 0.75, flip=True))
    return _panel("".join(g))


def airport():
    """機場: a jet climbing away from a runway, with the control tower and the glass terminal behind."""
    g = [_cloud(236, 62, 0.65), _cloud(64, 250, 0.5)]
    # terminal
    g.append(f'<path d="M20 212 Q140 184 262 212 V284 H20 Z" fill="#eef1f6" {LINE}/>'
             f'<rect x="20" y="226" width="242" height="34" fill="#9fd0f0" {THIN}/>'
             + "".join(f'<path d="M{x} 226 V260" stroke="#ffffff" stroke-width="4"/>' for x in range(46, 262, 26)))
    # tower
    g.append(f'<path d="M296 282 L302 130 H334 L340 282 Z" fill="#e6e8ee" {LINE}/>'
             f'<path d="M282 130 L290 90 H346 L354 130 Z" fill="#7fc4d8" {LINE}/>'
             '<path d="M304 96 L300 126 M322 96 V126 M340 96 L344 126" stroke="#ffffff" stroke-width="4"/>'
             f'<path d="M280 92 Q318 70 356 92 Z" fill="#ef6b6b" {LINE}/>'
             f'<path d="M318 78 V52" {THIN}/><circle cx="318" cy="50" r="5" fill="#ef6b6b" {THIN}/>'
             + "".join(f'<rect x="312" y="{y}" width="12" height="12" rx="2" fill="#9fd0f0" {THIN}/>' for y in (160, 200, 240)))
    # runway
    g.append(f'<path d="M0 280 H400 V400 H0 Z" fill="#a9d68c" {THIN}/>'
             f'<path d="M-20 400 L150 290 H330 L420 400 Z" fill="#8d93a0" {LINE}/>'
             '<path d="M232 298 L230 312 M228 324 L225 344 M222 358 L218 386" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="4.5" fill="#ffd36b"/>' for x, y in
                       [(140, 300), (114, 318), (86, 336), (56, 356), (340, 300), (356, 318), (372, 336), (388, 356)]))
    # plane
    win = "".join(f'<circle cx="{x}" cy="-3" r="4.2" fill="#9fd0f0"/>' for x in range(-56, 60, 14))
    g.append('<path d="M30 196 Q50 190 66 180" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".85"/>'
             '<path d="M24 216 Q48 210 66 198" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".75"/>'
             '<g transform="translate(156,132) rotate(-18) scale(0.95)">'
             f'<path d="M-92 -12 L-112 -58 L-84 -58 L-54 -12 Z" fill="#ef6b6b" {LINE}/>'
             f'<path d="M-82 8 L-110 26 L-92 28 L-60 10 Z" fill="#dfe4ec" {THIN}/>'
             f'<path d="M-96 -14 L70 -14 Q104 -12 110 2 Q104 16 70 16 L-88 16 Q-102 10 -96 -14 Z" fill="#ffffff" {LINE}/>'
             '<path d="M-90 8 H96" stroke="#5fa8e0" stroke-width="5"/>'
             f'<path d="M84 -10 Q98 -8 104 0 H86 Z" fill="#5f6475"/>'
             + win +
             f'<path d="M-6 6 L-40 56 L-16 58 L36 8 Z" fill="#dfe4ec" {LINE}/>'
             f'<ellipse cx="-8" cy="32" rx="16" ry="8" fill="#cfd6e2" {THIN}/>'
             '</g>')
    return _panel("".join(g), sky="#cfe9fa")


def market():
    """市場: two striped market stalls, one heaped with vegetables and fruit, one with fish on ice, and a shopping basket."""
    out = [shadow(200, 364, 176, 10)]

    def awning(x0, x1, c1, c2):
        n = 5
        w = (x1 - x0) / n
        a = [f'<rect x="{x0 - 6}" y="62" width="{x1 - x0 + 12}" height="14" rx="6" fill="{c1}" {THIN}/>']
        for i in range(n):
            x = x0 + i * w
            col = c1 if i % 2 == 0 else c2
            a.append(f'<path d="M{x} 74 H{x + w} V112 a{w / 2} {w / 2 * 0.7} 0 0 1 {-w} 0 Z" fill="{col}" {THIN}/>')
        return "".join(a)
    # poles
    for x in (36, 192, 208, 364):
        out.append(f'<rect x="{x - 5}" y="100" width="10" height="250" rx="4" fill="#c4935f" {THIN}/>')
    out.append(awning(28, 196, "#ef6b6b", "#ffffff") + awning(204, 372, "#6fb7e6", "#ffffff"))
    # hanging banana bunch
    out.append(f'<path d="M80 112 v16" {THIN}/>'
               + "".join(f'<path d="M80 130 Q{80 + dx} 146 {80 + dx * 1.6} 176 Q{80 + dx * 1.6 + 8} 170 {80 + dx * 0.5 + 6} 132 Z" fill="#ffd96b" {THIN}/>'
                         for dx in (-16, -6, 6)))
    # tables
    for x0 in (28, 204):
        out.append(f'<rect x="{x0}" y="262" width="168" height="78" rx="6" fill="#d9a877" {LINE}/>'
                   f'<path d="M{x0 + 10} 290 H{x0 + 158} M{x0 + 10} 314 H{x0 + 158}" stroke="#c4935f" stroke-width="4"/>')
    # vegetables & fruit crates
    out.append(f'<rect x="40" y="226" width="70" height="40" rx="4" fill="#e7c08e" {THIN}/>'
               f'<rect x="116" y="226" width="70" height="40" rx="4" fill="#e7c08e" {THIN}/>')
    for x, y in [(52, 222), (74, 214), (96, 222), (62, 204), (86, 202)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="14" fill="#ef6b6b" {THIN}/>'
                   f'<path d="M{x - 5} {y - 13} l5 4 l5 -4" stroke="#5fae54" stroke-width="4" fill="none" stroke-linecap="round"/>')
    for x, y in [(134, 216), (166, 216), (150, 196)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="19" fill="#9fd67f" {THIN}/>'
                   f'<path d="M{x - 10} {y + 2} q10 -14 20 0 M{x} {y - 8} v18" fill="none" stroke="#6bb35a" stroke-width="3.5" stroke-linecap="round"/>')
    # fish on ice
    out.append(f'<rect x="214" y="234" width="150" height="32" rx="8" fill="#e3f3fc" {THIN}/>'
               + "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#ffffff" stroke="#bfe0f5" stroke-width="2"/>' for x, y in
                         [(226, 240), (246, 236), (300, 238), (350, 240), (330, 236)]))
    for y, col in [(232, "#9fb8d6"), (210, "#f4a6a0")]:
        out.append(f'<g transform="translate(288,{y})">'
                   f'<path d="M-58 0 Q-20 -24 34 -4 L58 -20 L52 0 L58 20 L34 4 Q-20 24 -58 0 Z" fill="{col}" {THIN}/>'
                   f'<circle cx="-38" cy="-4" r="5" fill="#ffffff" {THIN}/><circle cx="-38" cy="-4" r="2" fill="{EYE}"/>'
                   '<path d="M-26 -10 q6 10 0 20" fill="none" stroke="#8a6a55" stroke-width="3" stroke-linecap="round"/></g>')
    # basket in front
    out.append(f'<path d="M150 312 Q200 262 250 312" fill="none" stroke="#b5835a" stroke-width="12" stroke-linecap="round"/>'
               f'<path d="M150 312 Q200 262 250 312" fill="none" {THIN}/>'
               f'<path d="M226 316 L246 268 L256 272 L240 318 Z" fill="#8fd07d" {THIN}/>'
               f'<path d="M140 312 H260 L248 364 H152 Z" fill="#e7b77c" {LINE}/>'
               '<path d="M146 330 H254 M150 348 H250" stroke="#c4935f" stroke-width="4"/>'
               '<path d="M174 316 V362 M200 316 V362 M226 316 V362" stroke="#c4935f" stroke-width="3"/>')
    return "".join(out) + sparkle(374, 40, 0.6)


def _runner(x, y, s=1.0, shirt="#6fb7e6", hair="#5a3d2e", flip=False):
    """A small child running; x, y is the ground under them."""
    sc = f"scale({-s},{s})" if flip else f"scale({s})"
    return (f'<g transform="translate({x},{y}) {sc}">'
            + _outlined("M-2 -40 L-18 -20 L-30 -4", "#5a6fa0", 9) + _outlined("M2 -40 L14 -22 L30 -24", "#5a6fa0", 9)
            + _outlined("M-6 -66 L-26 -54 L-34 -66", SKIN, 8) + _outlined("M6 -68 L24 -58 L34 -70", SKIN, 8)
            + f'<path d="M-14 -76 Q0 -84 14 -76 L12 -38 H-12 Z" fill="{shirt}" {THIN}/>'
            f'<circle cx="2" cy="-98" r="20" fill="{SKIN}" {THIN}/>'
            f'<path d="M-18 -100 Q-16 -122 4 -120 Q22 -118 22 -98 Q10 -108 -18 -100 Z" fill="{hair}" {THIN}/>'
            f'<circle cx="10" cy="-96" r="2.8" fill="{EYE}"/><path d="M6 -88 q5 4 10 0" fill="none" stroke="{EYE}" stroke-width="2.5" stroke-linecap="round"/>'
            f'<ellipse cx="14" cy="-90" rx="4" ry="2.6" fill="{BLUSH}"/>'
            '</g>')


def playground():
    """操場: a school sports ground with a flagpole, the school building behind and children running on the red track."""
    g = [_cloud(330, 62, 0.6)]
    # school building
    g.append(f'<rect x="140" y="96" width="236" height="110" fill="#fff1d2" {LINE}/>'
             f'<path d="M132 98 H384 L376 82 H140 Z" fill="#ef8f7a" {THIN}/>')
    for row in (112, 156):
        for x in range(156, 376, 34):
            g.append(f'<rect x="{x}" y="{row}" width="22" height="28" rx="3" fill="#9fd0f0" {THIN}/>')
    # flagpole
    g.append(f'<rect x="60" y="64" width="8" height="160" fill="#cfd6e2" {THIN}/><circle cx="64" cy="62" r="7" fill="#ffd36b" {THIN}/>'
             f'<path d="M68 72 Q96 62 122 74 Q114 88 122 104 Q96 92 68 102 Z" fill="#ef6b6b" {THIN}/>'
             f'<path d="M46 222 H82 L86 236 H42 Z" fill="#e6e8ee" {THIN}/>')
    # field + track
    g.append(f'<path d="M0 200 H400 V400 H0 Z" fill="#a9d68c" {THIN}/>'
             f'<ellipse cx="210" cy="304" rx="216" ry="84" fill="#e8806b" {LINE}/>'
             '<ellipse cx="210" cy="304" rx="190" ry="68" fill="none" stroke="#ffffff" stroke-width="3.5"/>'
             '<ellipse cx="210" cy="304" rx="166" ry="54" fill="none" stroke="#ffffff" stroke-width="3.5"/>'
             f'<ellipse cx="210" cy="304" rx="142" ry="40" fill="#8fd07d" {THIN}/>'
             '<path d="M210 266 V342" stroke="#ffffff" stroke-width="3.5"/><ellipse cx="210" cy="304" rx="22" ry="9" fill="none" stroke="#ffffff" stroke-width="3.5"/>')
    g.append(_runner(96, 362, 0.95, "#ffd36b") + _runner(306, 380, 1.0, "#6fb7e6", "#3d2a20"))
    g.append(f'<path d="M150 352 q-14 2 -26 -2 M154 364 q-16 2 -30 -2" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>')
    return _panel("".join(g))


def _pigeon(x, y, s=1.0, flip=False):
    sc = f"scale({-s},{s})" if flip else f"scale({s})"
    return (f'<g transform="translate({x},{y}) {sc}">'
            f'<path d="M-4 0 v6 M6 0 v6" stroke="#ef8f7a" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="M-28 -12 L-40 -18 L-38 -8 Q-20 4 4 0 Q22 -2 22 -20 Q22 -34 12 -34 Q2 -34 2 -22 Q-14 -24 -28 -12 Z" fill="#b8bfcc" {THIN}/>'
            '<path d="M4 -18 q6 6 14 2" fill="none" stroke="#8fd0b8" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="M22 -28 L30 -25 L22 -22 Z" fill="#f6c453"/><circle cx="14" cy="-27" r="2.6" fill="{EYE}"/>'
            '<path d="M-24 -10 q14 -10 24 -4" fill="none" stroke="#8d93a0" stroke-width="3.5" stroke-linecap="round"/>'
            '</g>')


def plaza():
    """廣場: a wide paved town square with a clock tower and buildings around it, benches, lamp posts and pigeons."""
    g = []
    # buildings around
    g.append(f'<rect x="10" y="120" width="90" height="100" fill="#f6d9b8" {LINE}/>'
             f'<rect x="300" y="110" width="100" height="110" fill="#d8e3f2" {LINE}/>'
             f'<rect x="230" y="140" width="74" height="80" fill="#f9e3a8" {LINE}/>'
             f'<rect x="96" y="140" width="74" height="80" fill="#e3f0d4" {LINE}/>')
    for bx, by, bw, rows in [(10, 120, 90, 3), (300, 110, 100, 3), (230, 140, 74, 2), (96, 140, 74, 2)]:
        for r in range(rows):
            for c in range(int(bw // 30)):
                g.append(f'<rect x="{bx + 10 + c * 30}" y="{by + 14 + r * 28}" width="16" height="18" rx="2" fill="#9fd0f0" {THIN}/>')
    # clock tower
    g.append(f'<rect x="166" y="84" width="68" height="136" fill="#fff4e0" {LINE}/>'
             f'<path d="M158 88 L200 46 L242 88 Z" fill="#ef8f7a" {LINE}/>'
             f'<circle cx="200" cy="122" r="22" fill="#ffffff" {LINE}/>'
             f'<path d="M200 122 V108 M200 122 H212" stroke="{EYE}" stroke-width="4" stroke-linecap="round"/>'
             f'<path d="M184 220 V180 Q200 164 216 180 V220 Z" fill="#c4935f" {THIN}/>')
    # pavement with perspective tiles
    g.append(f'<path d="M0 216 H400 V400 H0 Z" fill="#f1e2cc" {LINE}/>')
    lines = "".join(f'<path d="M200 150 L{x} 420" stroke="#ddc7a8" stroke-width="3"/>' for x in range(-400, 820, 60))
    lines += "".join(f'<path d="M0 {y} H400" stroke="#ddc7a8" stroke-width="3"/>' for y in (236, 262, 296, 340))
    g.append('<defs><clipPath id="bbpave"><rect x="0" y="219" width="400" height="200"/></clipPath></defs>'
             f'<g clip-path="url(#bbpave)">{lines}</g>')
    # lamp posts
    for x in (70, 330):
        g.append(f'<rect x="{x - 4}" y="196" width="8" height="110" fill="#5f6475" {THIN}/>'
                 f'<path d="M{x - 14} 182 H{x + 14} L{x + 10} 200 H{x - 10} Z" fill="#ffe8a3" {THIN}/>'
                 f'<path d="M{x - 16} 182 L{x} 170 L{x + 16} 182 Z" fill="#5f6475" {THIN}/>'
                 f'<rect x="{x - 12}" y="302" width="24" height="8" rx="3" fill="#5f6475" {THIN}/>')
    # benches
    for x in (106, 294):
        g.append(f'<rect x="{x - 40}" y="262" width="80" height="10" rx="3" fill="#d9a877" {THIN}/>'
                 f'<rect x="{x - 40}" y="276" width="80" height="12" rx="3" fill="#d9a877" {THIN}/>'
                 f'<path d="M{x - 32} 288 v18 M{x + 32} 288 v18" stroke="#5f6475" stroke-width="6" stroke-linecap="round"/>')
    g.append(_pigeon(150, 330, 0.9) + _pigeon(212, 352, 1.0, flip=True) + _pigeon(262, 322, 0.8)
             + _pigeon(176, 364, 0.8, flip=True))
    g.append('<g transform="translate(300,64)">'
             f'<path d="M-18 4 Q-10 -18 2 -2 Q14 -20 24 0 Q6 10 -18 4 Z" fill="#b8bfcc" {THIN}/></g>')
    return _panel("".join(g))


def sports_field():
    """運動場: a stadium seen from above: crowded stands ringing a red track and a green football pitch, with floodlights."""
    g = []
    # floodlights
    for x in (58, 342):
        g.append(f'<path d="M{x} 210 V86" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
                 f'<path d="M{x} 210 V86" stroke="#c9ccd6" stroke-width="6" stroke-linecap="round"/>'
                 f'<rect x="{x - 30}" y="48" width="60" height="40" rx="6" fill="#5f6475" {LINE}/>'
                 + "".join(f'<circle cx="{x - 18 + c * 18}" cy="{60 + r * 16}" r="6" fill="#fff3b0"/>' for c in range(3) for r in range(2)))
    g.append('<path d="M20 72 l-14 -6 M380 72 l14 -6 M18 92 l-16 2 M382 92 l16 2" stroke="#ffd36b" stroke-width="5" stroke-linecap="round"/>')
    # stands
    g.append(f'<ellipse cx="200" cy="268" rx="214" ry="136" fill="#7aa9d8" {LINE}/>')
    import random
    rnd = random.Random(7)
    cols = ["#ef6b6b", "#ffd36b", "#ffffff", "#f7a8a0", "#8fd07d", "#5f6475"]
    for k, (rx, ry) in enumerate([(200, 122), (182, 108), (164, 94)]):
        g.append(f'<ellipse cx="200" cy="268" rx="{rx + 6}" ry="{ry + 6}" fill="none" stroke="#5f88b8" stroke-width="3"/>')
        n = 46 - k * 6
        for i in range(n):
            a = math.pi + (i + 0.5) * math.pi * 2 / n
            px, py = 200 + rx * math.cos(a), 268 + ry * math.sin(a)
            if py > 360:
                continue
            g.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="5.5" fill="{rnd.choice(cols)}"/>')
    # track and pitch
    g.append(f'<ellipse cx="200" cy="268" rx="146" ry="78" fill="#e8806b" {LINE}/>'
             '<ellipse cx="200" cy="268" rx="130" ry="68" fill="none" stroke="#ffffff" stroke-width="3"/>'
             '<ellipse cx="200" cy="268" rx="116" ry="58" fill="none" stroke="#ffffff" stroke-width="3"/>'
             f'<rect x="106" y="224" width="188" height="88" rx="10" fill="#8fd07d" {THIN}/>'
             '<path d="M130 224 V312 M162 224 V312 M238 224 V312 M270 224 V312" stroke="#a6dc92" stroke-width="16"/>'
             '<rect x="114" y="232" width="172" height="72" fill="none" stroke="#ffffff" stroke-width="3.5"/>'
             '<path d="M200 232 V304" stroke="#ffffff" stroke-width="3.5"/><circle cx="200" cy="268" r="14" fill="none" stroke="#ffffff" stroke-width="3.5"/>'
             '<rect x="114" y="252" width="20" height="32" fill="none" stroke="#ffffff" stroke-width="3.5"/>'
             '<rect x="266" y="252" width="20" height="32" fill="none" stroke="#ffffff" stroke-width="3.5"/>')
    # flags on the rim
    for x, y, c in [(110, 150, "#ef6b6b"), (200, 136, "#ffd36b"), (290, 150, "#8fd07d")]:
        g.append(f'<path d="M{x} {y} V{y - 34}" {THIN}/><path d="M{x} {y - 34} l24 7 l-24 7 Z" fill="{c}" {THIN}/>')
    return _panel("".join(g), sky="#cfe9fa")


# ---------- things ----------

def jeans():
    """牛仔褲: dark blue denim jeans seen from the back: orange stitching, back pockets, rivets, leather tag, rolled cuffs."""
    den, dark, st = "#4a78b8", "#3b6299", "#f2a54a"
    out = [shadow(200, 362, 120, 10)]
    legs = "M116 84 L284 84 L304 344 L214 344 L200 168 L186 344 L96 344 Z"
    out.append(f'<path d="{legs}" fill="{den}" {LINE}/>')
    out.append('<path d="M136 200 Q140 260 128 330 M266 200 Q260 260 272 330" fill="none" stroke="#6f9bd6" stroke-width="16" stroke-linecap="round" opacity=".55"/>')
    # twill
    out.append("".join(f'<path d="M{x} 210 l-14 14" stroke="#3f6aa6" stroke-width="2.5" stroke-linecap="round"/>' for x in (140, 170, 252, 278)))
    # seams
    out.append(f'<path d="M106 200 L100 336 M294 200 L300 336 M192 180 L182 336 M208 180 L218 336" fill="none" stroke="{st}" stroke-width="3" stroke-dasharray="6 5"/>')
    out.append(f'<path d="M118 118 Q200 146 282 118" fill="none" stroke="{dark}" stroke-width="4"/>'
               f'<path d="M118 126 Q200 154 282 126" fill="none" stroke="{st}" stroke-width="3" stroke-dasharray="6 5"/>'
               f'<path d="M200 84 V168" stroke="{dark}" stroke-width="4"/><path d="M206 92 V164" stroke="{st}" stroke-width="3" stroke-dasharray="6 5"/>')
    # back pockets
    for cx in (152, 248):
        p = f"M{cx - 34} 150 L{cx + 32} 146 L{cx + 32} 214 L{cx} 230 L{cx - 34} 216 Z"
        out.append(f'<path d="{p}" fill="#5587c8" {LINE}/>'
                   f'<path d="M{cx - 28} 157 L{cx + 26} 154" stroke="{st}" stroke-width="3" stroke-dasharray="6 5"/>'
                   f'<path d="M{cx - 24} 186 Q{cx - 12} 202 {cx} 186 Q{cx + 12} 202 {cx + 24} 186" fill="none" stroke="{st}" stroke-width="4" stroke-linecap="round"/>'
                   f'<circle cx="{cx - 32}" cy="152" r="4" fill="#d9a05a" {THIN}/><circle cx="{cx + 30}" cy="148" r="4" fill="#d9a05a" {THIN}/>')
    # waistband, loops, tag
    out.append(f'<rect x="112" y="60" width="176" height="30" rx="5" fill="{den}" {LINE}/>'
               f'<path d="M118 82 H282" stroke="{st}" stroke-width="3" stroke-dasharray="6 5"/>')
    for x in (130, 176, 224, 270):
        out.append(f'<rect x="{x - 6}" y="54" width="12" height="40" rx="4" fill="#5587c8" {THIN}/>')
    out.append(f'<rect x="230" y="64" width="34" height="22" rx="3" fill="#c98d5a" {THIN}/>'
               '<path d="M236 72 q5 -5 10 0 t10 0 M236 79 h22" fill="none" stroke="#8a5a36" stroke-width="2.5" stroke-linecap="round"/>')
    # rolled cuffs
    for x0, x1 in ((94, 188), (212, 306)):
        out.append(f'<path d="M{x0} 326 H{x1} L{x1 + 2} 354 H{x0 - 2} Z" fill="#9cc0ea" {LINE}/>'
                   f'<path d="M{x0 + 4} 340 H{x1 - 2}" stroke="{st}" stroke-width="3" stroke-dasharray="6 5"/>')
    return "".join(out) + sparkle(334, 92, 0.7) + sparkle(66, 150, 0.55, "#8fc3ea")


def knight():
    """騎士: a smiling knight in shining armour riding a white horse in a blue cloth, lance with a pennant and a shield."""
    out = [shadow(196, 356, 150, 10)]
    horse, horse2, mane = "#fbf6f0", "#eae1d6", "#c9a27a"
    # tail
    out.append(f'<path d="M98 230 Q58 236 56 306 Q74 296 82 280 Q86 300 100 296 Q104 266 110 248 Z" fill="{mane}" {LINE}/>')
    # far legs
    for x in (124, 238):
        out.append(f'<rect x="{x}" y="262" width="22" height="82" rx="8" fill="{horse2}" {LINE}/>'
                   f'<rect x="{x - 2}" y="332" width="26" height="16" rx="5" fill="#8a6a55" {THIN}/>')
    # body
    out.append(f'<ellipse cx="180" cy="246" rx="94" ry="48" fill="{horse}" {LINE}/>')
    # near legs
    for x in (146, 258):
        out.append(f'<rect x="{x}" y="266" width="24" height="84" rx="8" fill="{horse}" {LINE}/>'
                   f'<rect x="{x - 2}" y="338" width="28" height="18" rx="5" fill="#8a6a55" {THIN}/>')
    # neck & head
    out.append(f'<path d="M232 230 L256 154 Q270 128 296 138 L314 176 Q292 196 278 240 Z" fill="{horse}" {LINE}/>'
               f'<path d="M270 128 L276 104 L290 128 Z" fill="{horse}" {LINE}/>'
               f'<path d="M262 140 Q290 112 316 132 L352 178 Q360 196 342 202 Q326 206 314 192 L280 172 Z" fill="{horse}" {LINE}/>'
               f'<circle cx="300" cy="154" r="5" fill="{EYE}"/><circle cx="302" cy="152" r="1.8" fill="#fff"/>'
               f'<ellipse cx="342" cy="186" rx="4" ry="3" fill="{INK}"/>'
               f'<ellipse cx="318" cy="176" rx="8" ry="5" fill="{BLUSH}" opacity=".7"/>'
               f'<path d="M262 134 Q248 150 252 168 Q238 182 242 198 Q230 212 234 228 L246 222 Q258 180 270 148 Z" fill="{mane}" {THIN}/>'
               '<path d="M288 140 L316 176 L340 196" fill="none" stroke="#ef6b6b" stroke-width="5" stroke-linecap="round"/>')
    # cloth
    sc = "".join(f" q-11 14 -22 0" for _ in range(7))
    out.append(f'<path d="M100 226 Q180 204 262 226 L268 282{sc} L108 282 Z" fill="#6fa0e0" {LINE}/>'
               f'<path d="M106 270 H266" stroke="#ffd36b" stroke-width="6"/>')
    # knight: leg, body, head
    out.append(f'<path d="M186 226 L190 290" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
               f'<path d="M186 226 L190 290" stroke="#d9dee8" stroke-width="21" stroke-linecap="round"/>'
               f'<path d="M176 290 H208 Q214 304 200 306 H176 Z" fill="#6b7080" {THIN}/>'
               f'<path d="M150 214 Q148 150 188 144 Q226 150 224 214 Z" fill="#d9dee8" {LINE}/>'
               f'<path d="M154 196 H220" stroke="#b8bfcc" stroke-width="5"/>'
               '<path d="M166 164 q8 -8 18 -8" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>'
               f'<path d="M180 78 Q170 40 200 34 Q190 50 214 56 Q192 60 194 80 Z" fill="#ef6b6b" {THIN}/>'
               f'<circle cx="188" cy="110" r="40" fill="#d9dee8" {LINE}/>'
               f'<rect x="160" y="94" width="56" height="44" rx="18" fill="{SKIN}" {THIN}/>'
               + face(188, 110, 0.6, eye_gap=18) +
               f'<path d="M156 92 Q188 70 220 92" fill="none" stroke="#b8bfcc" stroke-width="7" stroke-linecap="round"/>'
               '<path d="M162 84 q12 -14 30 -16" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')
    # lance
    out.append(_outlined("M138 252 L330 66", "#f6c453", 12)
               + '<path d="M182 210 L198 194 M226 168 L242 152 M270 125 L286 110" stroke="#ef6b6b" stroke-width="10"/>'
               f'<path d="M322 56 L362 32 L340 74 Z" fill="#d9dee8" {LINE}/>'
               f'<path d="M300 94 L346 98 L322 108 L344 120 L292 112 Z" fill="#ffd36b" {THIN}/>')
    # arm + gauntlet holding lance
    out.append(_outlined("M212 166 L232 186", "#d9dee8", 18)
               + f'<circle cx="234" cy="184" r="13" fill="#b8bfcc" {LINE}/>')
    # shield
    out.append(f'<path d="M126 176 H190 V214 Q190 250 158 266 Q126 250 126 214 Z" fill="#ef6b6b" {LINE}/>'
               '<path d="M158 184 V256 M132 210 H184" stroke="#ffd36b" stroke-width="10"/>'
               f'<path d="M126 176 H190 V214 Q190 250 158 266 Q126 250 126 214 Z" fill="none" {LINE}/>')
    return "".join(out) + sparkle(70, 120, 0.8) + sparkle(352, 250, 0.6, "#8fc3ea")


def saw():
    """鋸子: a hand saw with a wooden handle and a toothed steel blade cutting into a plank, sawdust falling."""
    out = [shadow(200, 352, 170, 10)]
    # plank
    out.append(f'<path d="M40 262 L74 236 H362 L330 262 Z" fill="#f2cf9a" {LINE}/>'
               f'<path d="M40 262 H330 V306 H40 Z" fill="#e2b077" {LINE}/>'
               f'<path d="M330 262 L362 236 V280 L330 306 Z" fill="#c99560" {LINE}/>'
               '<path d="M60 278 q40 -6 80 2 t90 -2 M70 294 q50 -6 100 0 t120 2" fill="none" stroke="#c99560" stroke-width="3.5" stroke-linecap="round"/>'
               '<ellipse cx="270" cy="250" rx="16" ry="6" fill="none" stroke="#d9a877" stroke-width="3.5"/>')
    # kerf
    out.append('<path d="M126 262 L132 306 L140 306 L136 262 Z M126 262 L144 248 L152 248 L136 262 Z" fill="#8a6a55"/>')
    # saw (blade points down-left; teeth face down)
    teeth = []
    n = 16
    for i in range(n):
        x0 = i * 240 / n
        x1 = (i + 1) * 240 / n
        y0 = -64 + 30 * x0 / 240
        y1 = -64 + 30 * x1 / 240
        teeth.append(f"L{(x0 + x1) / 2:.1f} {(y0 + y1) / 2 - 9:.1f} L{x1:.1f} {y1:.1f} ")
    blade = f'M0 -64 {"".join(teeth)}L240 0 L0 0 Z'
    out.append('<g transform="translate(296,118) rotate(-38) scale(-0.86,0.86)">'
               f'<path d="{blade}" fill="#dfe4ec" {LINE}/>'
               '<path d="M20 -14 H200" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>'
               f'<circle cx="8" cy="-46" r="5" fill="#b8bfcc" {THIN}/><circle cx="8" cy="-16" r="5" fill="#b8bfcc" {THIN}/>'
               f'<path d="M6 -78 Q-40 -92 -78 -66 Q-96 -30 -78 6 Q-40 22 6 10 Z" fill="#d9884f" {LINE}/>'
               f'<path d="M-18 -56 Q-56 -62 -64 -32 Q-58 -6 -18 -8 Z" fill="#fff8ef" {LINE}/>'
               '<path d="M-6 -70 q-30 -8 -56 6" fill="none" stroke="#f2b07a" stroke-width="6" stroke-linecap="round"/>'
               '</g>')
    # sawdust
    for x, y, r in [(116, 318, 5), (150, 326, 4), (128, 336, 6), (160, 342, 4), (106, 340, 4), (138, 350, 5)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f2cf9a" {THIN}/>')
    out.append(f'<path d="M96 356 q40 -18 80 0 Z" fill="#f2cf9a" {THIN}/>')
    return "".join(out) + sparkle(80, 110, 0.7) + sparkle(340, 330, 0.55, "#8fc3ea")


def _star_path(cx, cy, r, ri, n=5, rot=-90):
    pts = []
    for i in range(n * 2):
        a = math.radians(rot + i * 180 / n)
        rr = r if i % 2 == 0 else ri
        pts.append(f"{cx + rr * math.cos(a):.1f} {cy + rr * math.sin(a):.1f}")
    return "M" + " L".join(pts) + " Z"


def _heart_path(x, y, s):
    return (f"M{x} {y + 10 * s} C{x - 26 * s} {y - 6 * s} {x - 14 * s} {y - 26 * s} {x} {y - 12 * s} "
            f"C{x + 14 * s} {y - 26 * s} {x + 26 * s} {y - 6 * s} {x} {y + 10 * s} Z")


def spinner():
    """轉盤: a colourful prize wheel on a stand with pegs round the rim and a red arrow pointer at the top, spinning."""
    cx, cy, R = 200, 194, 128
    out = [shadow(200, 362, 110, 10)]
    out.append(f'<path d="M184 300 H216 L222 336 H178 Z" fill="#c4935f" {LINE}/>'
               f'<rect x="120" y="332" width="160" height="26" rx="10" fill="#d9a877" {LINE}/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{R + 14}" fill="#f6c453" {LINE}/>')
    cols = ["#ef6b6b", "#ffd96b", "#6fb7e6", "#8fd07d", "#c59be6", "#ffa86b", "#f7a8c4", "#7fd6c9"]
    n = len(cols)
    for i, c in enumerate(cols):
        a0 = math.radians(-90 + i * 360 / n - 180 / n + 10)
        a1 = math.radians(-90 + (i + 1) * 360 / n - 180 / n + 10)
        x0, y0 = cx + R * math.cos(a0), cy + R * math.sin(a0)
        x1, y1 = cx + R * math.cos(a1), cy + R * math.sin(a1)
        out.append(f'<path d="M{cx} {cy} L{x0:.1f} {y0:.1f} A{R} {R} 0 0 1 {x1:.1f} {y1:.1f} Z" fill="{c}" {THIN}/>')
        am = (a0 + a1) / 2
        ix, iy = cx + R * 0.64 * math.cos(am), cy + R * 0.64 * math.sin(am)
        if i % 2 == 0:
            out.append(f'<path d="{_star_path(ix, iy, 17, 7.5)}" fill="#ffffff" {THIN}/>')
        else:
            out.append(f'<path d="{_heart_path(ix, iy, 0.9)}" fill="#ffffff" {THIN}/>')
    for i in range(n):
        a = math.radians(-90 + i * 360 / n - 180 / n + 10)
        out.append(f'<circle cx="{cx + (R + 7) * math.cos(a):.1f}" cy="{cy + (R + 7) * math.sin(a):.1f}" r="6" fill="#ffffff" {THIN}/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" {LINE}/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="26" fill="#ffffff" {LINE}/>' + face(cx, cy - 4, 0.5, eye_gap=12))
    # pointer
    out.append(f'<path d="M176 30 H224 Q228 30 226 36 L200 84 L174 36 Q172 30 176 30 Z" fill="#ef6b6b" {LINE}/>'
               '<circle cx="200" cy="44" r="6" fill="#ffffff"/>')
    # motion arcs
    out.append('<path d="M48 120 Q30 190 52 262 M26 140 Q14 194 30 246" fill="none" stroke="#f48f9b" stroke-width="6" stroke-linecap="round"/>'
               '<path d="M352 120 Q370 190 348 262 M374 140 Q386 194 370 246" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>'
               '<path d="M40 128 l8 -12 l6 14 Z M360 256 l-8 12 l-6 -14 Z" fill="#f48f9b"/>')
    return "".join(out)


def cinderella():
    """灰姑娘: a blonde girl in a pale-blue ball gown holding up one sparkling glass slipper, a pumpkin carriage beside her."""
    out = [shadow(190, 364, 150, 10)]
    # pumpkin carriage (small, behind right)
    out.append('<g transform="translate(318,300)">'
               f'<circle cx="-30" cy="44" r="18" fill="#ffd96b" {LINE}/><circle cx="30" cy="44" r="18" fill="#ffd96b" {LINE}/>'
               f'<path d="M-48 10 Q-50 -40 0 -42 Q50 -40 48 10 Q46 40 0 42 Q-46 40 -48 10 Z" fill="#f59a4a" {LINE}/>'
               '<path d="M-20 -38 Q-30 0 -20 40 M20 -38 Q30 0 20 40" fill="none" stroke="#d9772f" stroke-width="4"/>'
               f'<rect x="-14" y="-18" width="28" height="30" rx="12" fill="#bfe3fb" {THIN}/>'
               f'<path d="M0 -42 q-2 -14 8 -20" fill="none" stroke="#5fae54" stroke-width="6" stroke-linecap="round"/>'
               f'<circle cx="-30" cy="44" r="5" fill="#c4935f"/><circle cx="30" cy="44" r="5" fill="#c4935f"/>'
               '</g>')
    hair = "#f6d27a"
    # hair back
    out.append(f'<path d="M118 112 Q114 60 170 56 Q226 60 222 112 Q226 150 214 168 H126 Q114 150 118 112 Z" fill="{hair}" {LINE}/>')
    # gown
    out.append(f'<path d="M144 210 Q110 280 60 350 Q170 378 280 350 Q232 280 196 210 Z" fill="#a9d4f5" {LINE}/>'
               '<path d="M86 340 Q102 300 128 276 M244 340 Q236 300 214 276 M170 300 V356" fill="none" stroke="#d6ecfb" stroke-width="8" stroke-linecap="round"/>'
               f'<path d="M64 348 q18 -12 36 0 t36 0 t36 0 t36 0 t36 0 t32 0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="M148 160 H192 L198 214 H142 Z" fill="#8fc3ea" {LINE}/>'
               f'<path d="M140 206 H200" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>')
    # puff sleeves
    out.append(f'<ellipse cx="138" cy="170" rx="20" ry="16" fill="#d6ecfb" {LINE}/>')
    # left arm down holding skirt
    out.append(_outlined("M132 180 Q118 210 130 236", SKIN, 13))
    # neck & head
    out.append(f'<rect x="160" y="140" width="20" height="22" fill="{SKIN}" {THIN}/>')
    out.append(f'<circle cx="170" cy="112" r="42" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M128 110 Q128 66 170 66 Q212 66 212 110 Q196 86 166 88 Q146 92 128 110 Z" fill="{hair}" {THIN}/>'
               f'<circle cx="170" cy="56" r="22" fill="{hair}" {LINE}/>'
               '<path d="M136 92 Q170 70 204 92" fill="none" stroke="#6fb7e6" stroke-width="7" stroke-linecap="round"/>')
    out.append(face(170, 120, 0.7, eye_gap=18))
    # right arm raised holding slipper
    out.append(f'<ellipse cx="202" cy="170" rx="20" ry="16" fill="#d6ecfb" {LINE}/>'
               + _outlined("M208 166 Q232 150 240 118", SKIN, 13)
               + f'<circle cx="242" cy="112" r="10" fill="{SKIN}" {THIN}/>')
    # glass slipper: a high-heeled shoe, toe to the right
    shoe = ("M-46 -24 Q-52 -4 -42 4 L-40 38 H-31 L-29 8 Q-6 14 16 32 Q40 42 54 30 Q58 18 40 12 "
            "Q18 6 -2 -2 Q-24 -12 -30 -24 Q-38 -28 -46 -24 Z")
    out.append('<g transform="translate(286,84) rotate(-14) scale(1.05)">'
               f'<path d="{shoe}" fill="#dff4ff" fill-opacity=".92" {LINE}/>'
               '<path d="M-42 -20 Q-34 -8 -24 -16" fill="none" stroke="#a9d4f5" stroke-width="5" stroke-linecap="round"/>'
               '<path d="M-36 0 Q-10 6 14 22" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>'
               '<path d="M26 16 q10 2 18 8" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>'
               '</g>')
    return "".join(out) + sparkle(318, 52, 0.8, "#8fc3ea") + sparkle(240, 50, 0.55) + sparkle(318, 130, 0.5, "#ffffff") + sparkle(70, 120, 0.6, "#f48f9b")


def son():
    """兒子: a mum hugging her little boy, a big heart above; the boy stands in front in a warm glow."""
    out = [f'<circle cx="236" cy="244" r="116" fill="#fff1b8" opacity=".8"/>', shadow(200, 366, 150, 10)]
    # mum hair back
    out.append(f'<path d="M86 126 Q84 56 150 54 Q216 58 212 128 Q216 210 196 236 H104 Q82 200 86 126 Z" fill="#6b4a36" {LINE}/>')
    # mum body
    out.append(f'<path d="M78 370 Q76 250 150 226 Q224 250 222 370 Z" fill="#f4a6b8" {LINE}/>')
    # mum arm behind boy
    out.append(_outlined("M196 262 Q240 230 290 254", SKIN, 18))
    # boy body
    out.append(f'<path d="M188 370 Q186 290 240 280 Q294 290 292 370 Z" fill="#6fb7e6" {LINE}/>'
               '<path d="M212 330 H268" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".8"/>')
    # boy arm round mum
    out.append(_outlined("M206 304 Q176 318 160 334", SKIN, 15) + f'<circle cx="158" cy="336" r="10" fill="{SKIN}" {THIN}/>')
    # mum hand on boy shoulder
    out.append(f'<ellipse cx="290" cy="262" rx="15" ry="12" fill="{SKIN}" {LINE}/>')
    # mum head
    out.append(f'<rect x="138" y="192" width="24" height="34" fill="{SKIN}" {THIN}/>'
               f'<circle cx="150" cy="148" r="48" fill="{SKIN}" {LINE}/>'
               f'<path d="M102 150 Q98 94 150 96 Q202 94 198 150 Q186 120 160 118 Q130 120 102 150 Z" fill="#6b4a36" {THIN}/>'
               + face(156, 156, 0.72, eye_gap=19))
    # boy head
    out.append(_head(240, 228, 0.78, "#3d2a20", mouth="open"))
    # heart
    out.append(f'<path d="{_heart_path(214, 74, 1.9)}" fill="#ef6b6b" {LINE}/>'
               '<path d="M188 60 q4 -10 14 -10" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')
    return "".join(out) + sparkle(330, 150, 0.8) + sparkle(346, 330, 0.6) + sparkle(296, 92, 0.5, "#f48f9b")


def _brick(x, y, w=118, h=44, d=30, holes=False):
    top = f"M{x} {y} L{x + d} {y - d * 0.6} H{x + w + d} L{x + w} {y} Z"
    side = f"M{x + w} {y} L{x + w + d} {y - d * 0.6} V{y + h - d * 0.6} L{x + w} {y + h} Z"
    out = [f'<path d="{top}" fill="#ee9a80" {LINE}/>', f'<path d="{side}" fill="#b85a45" {LINE}/>',
           f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#d9725a" {LINE}/>']
    for dx, dy in [(18, 14), (48, 28), (86, 16), (100, 32), (30, 34)]:
        if dx < w:
            out.append(f'<circle cx="{x + dx}" cy="{y + dy}" r="2.6" fill="#b85a45"/>')
    out.append(f'<path d="M{x + 10} {y + 10} h{w * 0.4}" stroke="#f0a08a" stroke-width="5" stroke-linecap="round"/>')
    if holes:
        for k in range(3):
            hx = x + d * 0.5 + w * (0.22 + k * 0.28)
            out.append(f'<ellipse cx="{hx}" cy="{y - d * 0.3}" rx="12" ry="5" fill="#8f4334"/>')
    return "".join(out)


def brick():
    """磚頭: a little stack of red bricks and one loose brick with three holes lying in front."""
    out = [shadow(196, 352, 168, 12)]
    out.append(_brick(50, 252) + _brick(174, 252))
    out.append(_brick(50, 208) + _brick(174, 208))
    out.append(_brick(112, 164))
    out.append('<g transform="translate(-10,8)">' + _brick(190, 306, 128, 40, 34, holes=True) + '</g>')
    out.append(face(171, 186, 0.5, eye_gap=16))
    return "".join(out) + sparkle(84, 120, 0.8) + sparkle(328, 128, 0.6, "#8fc3ea")


def vinegar():
    """醋: a tall glass bottle of reddish-brown vinegar with a sour, puckered face on its label, and a dish of dumplings dipped in vinegar."""
    out = [shadow(196, 356, 160, 10)]
    # sour wiggles
    out.append('<path d="M60 128 q-10 10 0 20 t0 20 M48 196 q-10 10 0 20 t0 20 M262 96 q10 10 0 20 t0 20" fill="none" stroke="#c9dc6a" stroke-width="6" stroke-linecap="round"/>')
    # bottle
    body = "M104 170 Q104 140 132 128 V70 H176 V128 Q204 140 204 170 V336 Q204 350 190 350 H118 Q104 350 104 336 Z"
    out.append(f'<path d="{body}" fill="#f3f7fb" {LINE}/>')
    out.append(f'<path d="M110 186 H198 V332 Q198 344 186 344 H122 Q110 344 110 332 Z" fill="#a8452e"/>'
               '<path d="M110 186 q22 -8 44 0 t44 0" fill="none" stroke="#c96a50" stroke-width="5"/>')
    out.append(f'<path d="{body}" fill="none" {LINE}/>')
    out.append('<path d="M120 200 V320" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity=".55"/>'
               '<path d="M140 80 V122" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".8"/>')
    out.append(f'<rect x="126" y="44" width="56" height="34" rx="8" fill="#ffd36b" {LINE}/>'
               '<path d="M136 52 V70 M148 52 V70 M160 52 V70 M172 52 V70" stroke="#e8b23e" stroke-width="3"/>')
    # label with a sour face
    out.append(f'<rect x="116" y="214" width="76" height="92" rx="10" fill="#fff6d8" {LINE}/>'
               f'<rect x="116" y="214" width="76" height="16" rx="6" fill="#ef6b6b" {THIN}/>'
               f'<path d="M132 252 l10 6 l-10 6 M176 252 l-10 6 l10 6" fill="none" stroke="{EYE}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
               f'<path d="M144 286 q5 -6 10 0 t10 0" fill="none" stroke="{EYE}" stroke-width="4" stroke-linecap="round"/>'
               f'<ellipse cx="132" cy="274" rx="7" ry="4" fill="{BLUSH}"/><ellipse cx="176" cy="274" rx="7" ry="4" fill="{BLUSH}"/>'
               f'<path d="M186 238 q6 8 0 12 q-6 -4 0 -12 Z" fill="#8fc3ea" {THIN}/>')
    # dish with vinegar and dumplings
    out.append(f'<ellipse cx="288" cy="318" rx="82" ry="30" fill="#ffffff" {LINE}/>'
               f'<ellipse cx="288" cy="314" rx="60" ry="18" fill="#a8452e"/>'
               '<path d="M250 310 q14 -6 30 -2" fill="none" stroke="#c96a50" stroke-width="4" stroke-linecap="round"/>')
    for x, y in [(268, 300), (314, 304)]:
        out.append(f'<path d="M{x - 28} {y + 4} Q{x - 26} {y - 30} {x} {y - 32} Q{x + 26} {y - 30} {x + 28} {y + 4} Q{x} {y + 14} {x - 28} {y + 4} Z" fill="#fff8ec" {LINE}/>'
                   f'<path d="M{x - 14} {y - 24} q6 6 4 12 M{x} {y - 30} q4 8 0 14 M{x + 14} {y - 24} q-4 6 -2 12" fill="none" stroke="#e7d6c2" stroke-width="3" stroke-linecap="round"/>')
    return "".join(out) + sparkle(250, 200, 0.6) + sparkle(352, 230, 0.7, "#8fc3ea")


def magpie():
    """喜鵲: a black-and-white magpie with blue-sheened wings and a long tail, perched on a plum-blossom branch."""
    out = [shadow(206, 362, 120, 8)]
    blk, blue, blue2 = "#3a3f4e", "#3e5f9a", "#7aa0de"
    # tail (behind)
    out.append(f'<path d="M150 228 L52 330 Q44 344 60 346 L82 340 L170 250 Z" fill="{blue}" {LINE}/>'
               f'<path d="M150 236 L62 330" stroke="{blue2}" stroke-width="5" stroke-linecap="round"/>')
    # branch with plum blossoms
    out.append(_outlined("M30 296 Q140 272 220 268 Q300 262 372 236", "#9c6b4a", 14)
               + _outlined("M300 258 Q320 284 346 292", "#9c6b4a", 9))
    for x, y, r in [(62, 280, 15), (346, 290, 13), (366, 230, 12), (110, 300, 11)]:
        petals = "".join(f'<circle cx="{x + r * 0.7 * math.cos(math.radians(a)):.1f}" cy="{y + r * 0.7 * math.sin(math.radians(a)):.1f}" r="{r * 0.62:.1f}" fill="#f9b7c6" {THIN}/>'
                         for a in range(-90, 270, 72))
        out.append(petals + f'<circle cx="{x}" cy="{y}" r="{r * 0.35:.1f}" fill="#ffd36b"/>')
    # feet
    out.append(f'<path d="M206 250 L202 272 M226 246 L226 268" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>')
    # body
    out.append(f'<path d="M248 104 Q300 98 306 140 Q308 176 282 204 Q252 244 204 254 Q166 260 140 240 Q152 204 192 176 Q222 156 228 128 Q232 108 248 104 Z" fill="{blk}" {LINE}/>')
    out.append(f'<path d="M284 172 Q284 208 254 234 Q228 254 194 254 Q228 230 246 206 Q264 184 284 172 Z" fill="#ffffff" {THIN}/>')
    # wing
    out.append(f'<path d="M236 150 Q184 160 140 236 Q196 232 240 198 Q256 176 236 150 Z" fill="{blue}" {LINE}/>'
               f'<path d="M232 158 Q216 168 204 188 Q222 184 238 176 Z" fill="#ffffff" {THIN}/>'
               f'<path d="M200 200 Q176 214 160 230" fill="none" stroke="{blue2}" stroke-width="5" stroke-linecap="round"/>')
    # head details
    out.append(f'<path d="M300 126 L330 136 L300 146 Z" fill="#5f6475" {THIN}/>'
               '<circle cx="276" cy="128" r="9" fill="#ffffff"/><circle cx="278" cy="128" r="5.5" fill="#1f2230"/>'
               '<circle cx="280" cy="126" r="2" fill="#ffffff"/>'
               f'<ellipse cx="282" cy="150" rx="9" ry="5" fill="{BLUSH}" opacity=".8"/>')
    return "".join(out) + sparkle(318, 66, 0.8) + sparkle(96, 120, 0.6, "#f48f9b")


def desk():
    """書桌: a study desk with a drawer pedestal, a bending desk lamp shining down, a pile of books and a pencil cup."""
    out = [shadow(200, 356, 170, 10)]
    wood, wood2, wood3 = "#e8bf88", "#d9a877", "#c4935f"
    # back legs / top
    out.append(f'<path d="M34 196 L64 168 H372 L346 196 Z" fill="{wood}" {LINE}/>'
               f'<rect x="34" y="196" width="312" height="20" fill="{wood2}" {LINE}/>'
               f'<path d="M346 196 L372 168 V188 L346 216 Z" fill="{wood3}" {LINE}/>')
    # left legs
    out.append(f'<rect x="46" y="214" width="20" height="134" rx="4" fill="{wood2}" {LINE}/>')
    # drawers
    out.append(f'<rect x="218" y="214" width="128" height="134" fill="{wood2}" {LINE}/>'
               f'<path d="M346 216 L372 188 V320 L346 348 Z" fill="{wood3}" {LINE}/>')
    for y in (226, 268, 310):
        out.append(f'<rect x="228" y="{y}" width="108" height="32" rx="4" fill="{wood}" {THIN}/>'
                   f'<rect x="268" y="{y + 12}" width="28" height="8" rx="4" fill="#8a6a55"/>')
    # lamp
    out.append(f'<ellipse cx="88" cy="182" rx="32" ry="9" fill="#6fb7e6" {LINE}/>'
               + _outlined("M88 178 L72 106 L134 70", "#6fb7e6", 8)
               + f'<circle cx="72" cy="106" r="8" fill="#ffffff" {THIN}/>'
               '<path d="M136 72 L176 168 Q138 170 114 160 Z" fill="#fff3b0" opacity=".75"/>'
               f'<path d="M116 56 L164 66 L152 104 Q130 104 110 92 Z" fill="#6fb7e6" {LINE}/>'
               f'<ellipse cx="132" cy="98" rx="20" ry="7" fill="#fff3b0" {THIN}/>')
    # books
    for y, w, c in [(166, 96, "#ef6b6b"), (148, 86, "#8fd07d"), (132, 92, "#ffd36b")]:
        out.append(f'<rect x="{150 + (96 - w) / 2}" y="{y}" width="{w}" height="18" rx="3" fill="{c}" {THIN}/>'
                   f'<path d="M{150 + (96 - w) / 2 + w - 10} {y + 3} V{y + 15}" stroke="#ffffff" stroke-width="4"/>')
    out.append(f'<rect x="214" y="112" width="18" height="72" rx="3" fill="#c59be6" {THIN}/>')
    # pencil cup
    for x, c, h in [(296, "#ef6b6b", 108), (310, "#ffd36b", 98), (324, "#6fb7e6", 112)]:
        out.append(f'<path d="M{x - 4} 160 V{184 - h + 10} L{x} {184 - h} L{x + 4} {184 - h + 10} V160 Z" fill="{c}" {THIN}/>')
    out.append(f'<path d="M284 136 H336 L332 184 H288 Z" fill="#a9d4f5" {LINE}/>'
               '<path d="M294 150 V176" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')
    return "".join(out) + sparkle(200, 70, 0.7) + sparkle(350, 70, 0.6, "#f48f9b")


def _goat(x, y, s=1.0):
    """A small white goat facing right; x, y is under its front feet."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M-44 -6 V-30 M-30 -6 V-30 M6 -6 V-30 M18 -6 V-30" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
            f'<path d="M-44 -6 V-30 M-30 -6 V-30 M6 -6 V-30 M18 -6 V-30" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M-60 -50 l-8 -8" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
            f'<ellipse cx="-14" cy="-44" rx="46" ry="22" fill="#ffffff" {THIN}/>'
            f'<path d="M18 -64 Q20 -84 34 -88 Q30 -76 30 -66 Z" fill="#d9c4a6" {THIN}/>'
            f'<ellipse cx="34" cy="-60" rx="18" ry="16" fill="#ffffff" {THIN}/>'
            f'<path d="M22 -70 l-14 -4" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M22 -70 l-14 -4" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>'
            f'<path d="M40 -46 q2 10 -4 14 q-4 -6 0 -14 Z" fill="#ffffff" {THIN}/>'
            f'<circle cx="38" cy="-64" r="3" fill="{EYE}"/>'
            f'<ellipse cx="44" cy="-56" rx="4" ry="2.6" fill="{BLUSH}"/>'
            '</g>')


def cliff():
    """山崖: a tall rocky cliff dropping straight down into the sea, a little goat standing at the very edge."""
    g = [f'<circle cx="330" cy="86" r="24" fill="#ffd36b" {THIN}/>', _cloud(270, 140, 0.55)]
    # sea
    g.append(f'<path d="M0 272 H400 V400 H0 Z" fill="#7fbfe8" {LINE}/>'
             '<path d="M260 300 q14 -8 28 0 t28 0 M300 336 q14 -8 28 0 t28 0 M230 352 q14 -8 28 0 t28 0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')
    # cliff
    g.append(f'<path d="M-10 112 H180 Q206 112 210 130 L222 196 L212 236 L226 300 L232 400 H-10 Z" fill="#b59a83" {LINE}/>'
             f'<path d="M150 112 Q190 110 200 130 L212 196 L202 236 L214 300 L218 400 H196 L192 300 L180 240 L190 196 L178 140 Q170 122 150 112 Z" fill="#9c826c"/>'
             '<path d="M30 170 q40 -10 80 4 M20 230 q50 -12 100 6 M40 290 q50 -10 110 4 M60 344 q40 -8 90 4" fill="none" stroke="#9c826c" stroke-width="6" stroke-linecap="round"/>'
             f'<path d="M-10 112 H180 Q206 112 210 130 L222 196 L212 236 L226 300 L232 400" fill="none" {LINE}/>'
             f'<path d="M-10 100 Q90 88 196 106 Q206 116 186 120 H-10 Z" fill="#8fd07d" {THIN}/>')
    # foam at the base
    g.append(_blob([(232, 300, 14), (252, 292, 12), (246, 310, 12), (270, 304, 9)], "#ffffff", 5))
    g.append(_goat(150, 106, 0.9))
    g.append('<path d="M300 200 q10 -10 20 0 q10 -10 20 0 M250 72 q8 -8 16 0 q8 -8 16 0" fill="none" stroke="#5f6475" stroke-width="4" stroke-linecap="round"/>')
    return _panel("".join(g), sky="#d6edf9")


DIGIT_PATHS = {"1": "M6 6 L12 0 V30", "0": "M10 0 Q0 0 0 15 Q0 30 10 30 Q20 30 20 15 Q20 0 10 0 Z"}


def banknotes():
    """鈔票: a hand holding a fan of paper money notes in different colours, each with a round emblem and the number 100."""
    out = [shadow(200, 362, 130, 10)]
    notes = [(-30, "#bfe3a0", "#8fc77a"), (-10, "#a9d4f5", "#6fa8d8"), (10, "#f9c6d4", "#e892aa"), (30, "#ffe0a3", "#efb85a")]
    for ang, light, dark in notes:
        digits = "".join(f'<path transform="translate({18 + i * 26},-16)" d="{DIGIT_PATHS[ch]}" fill="none" stroke="{dark}" '
                         'stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' for i, ch in enumerate("100"))
        out.append(f'<g transform="translate(200,334) rotate({ang}) translate(0,-136) scale(0.8)">'
                   f'<rect x="-112" y="-56" width="224" height="112" rx="10" fill="{light}" {LINE}/>'
                   f'<rect x="-100" y="-44" width="200" height="88" rx="6" fill="none" stroke="{dark}" stroke-width="4"/>'
                   f'<circle cx="-54" cy="0" r="28" fill="#ffffff" stroke="{dark}" stroke-width="4"/>'
                   f'<path d="{_star_path(-54, 2, 16, 7)}" fill="{dark}"/>'
                   + digits +
                   f'<circle cx="-86" cy="-30" r="5" fill="{dark}"/><circle cx="86" cy="30" r="5" fill="{dark}"/>'
                   '</g>')
    # hand gripping the fan
    out.append(f'<path d="M230 400 L248 330 L300 344 L286 400 Z" fill="#8fc3ea" {LINE}/>'
               f'<path d="M168 312 Q160 276 196 270 L228 272 Q262 280 260 318 Q258 350 226 356 L190 354 Q168 346 168 312 Z" fill="{SKIN}" {LINE}/>'
               '<path d="M196 298 H236 M194 318 H238 M198 338 H234" fill="none" stroke="#e8b89a" stroke-width="4" stroke-linecap="round"/>'
               f'<path d="M176 300 Q150 280 160 258 Q170 248 184 262 L200 290 Z" fill="{SKIN}" {LINE}/>')
    return "".join(out) + sparkle(60, 90, 0.8) + sparkle(344, 84, 0.7, "#8fc3ea") + sparkle(354, 300, 0.55)


def raccoon():
    """浣熊: a grey raccoon with a black eye mask and a ringed tail, washing a red apple in a pond."""
    out = [shadow(170, 352, 130, 10)]
    grey, light, dark = "#a9adb8", "#e3e5ea", "#454a58"
    # pond
    out.append(f'<ellipse cx="282" cy="330" rx="104" ry="34" fill="#8fc3ea" {LINE}/>'
               '<path d="M220 330 q14 -6 28 0 M300 342 q14 -6 28 0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>')
    # ringed tail
    tail = "M118 334 Q44 330 38 250 Q34 176 70 148 Q102 132 110 160 Q114 180 100 200 Q84 250 136 300 Z"
    bands = "".join(f'<path d="M10 {y} L160 {y - 30}" stroke="{dark}" stroke-width="22"/>' for y in (196, 246, 296))
    out.append(f'<defs><clipPath id="bbtail"><path d="{tail}"/></clipPath></defs>'
               f'<path d="{tail}" fill="{grey}"/>'
               f'<g clip-path="url(#bbtail)">{bands}<circle cx="82" cy="148" r="26" fill="{dark}"/></g>'
               f'<path d="{tail}" fill="none" {LINE}/>')
    # body
    out.append(f'<path d="M110 346 Q96 240 170 220 Q244 240 232 346 Z" fill="{grey}" {LINE}/>'
               f'<path d="M136 342 Q132 270 172 262 Q210 270 206 342 Z" fill="{light}"/>'
               f'<ellipse cx="128" cy="348" rx="26" ry="12" fill="{dark}" {THIN}/><ellipse cx="214" cy="348" rx="26" ry="12" fill="{dark}" {THIN}/>')
    # arms reaching to apple at water
    out.append(_outlined("M200 262 Q236 270 252 300", grey, 20) + _outlined("M154 268 Q190 296 232 306", grey, 20))
    out.append(f'<circle cx="262" cy="302" r="26" fill="#ef6b6b" {LINE}/>'
               f'<path d="M262 278 q2 -12 10 -16" fill="none" stroke="#8a6a55" stroke-width="5" stroke-linecap="round"/>'
               f'<path d="M266 274 q16 -12 26 -2 q-14 10 -26 2 Z" fill="#8fd07d" {THIN}/>'
               '<path d="M248 292 q6 -8 14 -8" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>'
               f'<ellipse cx="252" cy="302" rx="12" ry="10" fill="{dark}" {THIN}/><ellipse cx="232" cy="308" rx="12" ry="10" fill="{dark}" {THIN}/>')
    for x, y in [(300, 280), (314, 296), (236, 272), (290, 262)]:
        out.append(f'<path d="M{x} {y - 8} q6 8 0 12 q-6 -4 0 -12 Z" fill="#bfe3fb" {THIN}/>')
    # head
    out.append(f'<path d="M110 122 L104 72 Q120 66 146 92 Z" fill="{grey}" {LINE}/><path d="M232 122 L238 72 Q222 66 196 92 Z" fill="{grey}" {LINE}/>'
               '<path d="M114 104 L112 82 L130 96 Z M228 104 L230 82 L212 96 Z" fill="#454a58"/>'
               f'<path d="M98 160 Q92 96 171 90 Q250 96 244 160 Q238 214 171 222 Q104 214 98 160 Z" fill="{grey}" {LINE}/>'
               f'<path d="M110 136 Q140 120 171 140 Q202 120 232 136 Q226 116 171 118 Q116 116 110 136 Z" fill="#ffffff"/>'
               f'<path d="M102 164 Q110 136 148 140 Q166 146 171 160 Q176 146 194 140 Q232 136 240 164 Q232 186 200 182 Q182 180 171 170 Q160 180 142 182 Q110 186 102 164 Z" fill="{dark}"/>'
               f'<path d="M140 190 Q171 172 202 190 Q204 218 171 220 Q138 218 140 190 Z" fill="#ffffff"/>'
               '<circle cx="142" cy="162" r="9" fill="#1f2230"/><circle cx="145" cy="158" r="3.4" fill="#fff"/>'
               '<circle cx="200" cy="162" r="9" fill="#1f2230"/><circle cx="203" cy="158" r="3.4" fill="#fff"/>'
               f'<ellipse cx="171" cy="190" rx="10" ry="7" fill="#1f2230"/>'
               f'<path d="M162 204 q4 6 9 0 q5 6 9 0" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>'
               f'<ellipse cx="126" cy="196" rx="10" ry="6" fill="{BLUSH}" opacity=".8"/><ellipse cx="216" cy="196" rx="10" ry="6" fill="{BLUSH}" opacity=".8"/>')
    return "".join(out) + sparkle(330, 100, 0.8) + sparkle(290, 200, 0.55, "#8fc3ea")


def mudskipper():
    """彈塗魚: a mudskipper with bulging eyes on top of its head, propped up on its front fins on a wet mud flat."""
    out = []
    # mud
    out.append(f'<path d="M20 300 Q100 276 200 286 Q300 276 384 298 Q396 340 360 360 Q200 380 40 360 Q8 340 20 300 Z" fill="#a9856a" {LINE}/>'
               '<ellipse cx="96" cy="330" rx="40" ry="10" fill="#bfe0f5" opacity=".9"/><ellipse cx="300" cy="340" rx="44" ry="10" fill="#bfe0f5" opacity=".9"/>'
               '<path d="M76 328 h20 M286 338 h24" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>'
               '<ellipse cx="200" cy="350" rx="8" ry="4" fill="#7d5f48"/><ellipse cx="360" cy="312" rx="7" ry="3.5" fill="#7d5f48"/>')
    col, dark = "#b9a77e", "#8f7f5c"
    # tail fin
    out.append(f'<path d="M80 252 L36 218 Q28 252 40 290 Z" fill="{col}" {LINE}/>'
               '<path d="M44 236 L76 254 M42 270 L76 260" stroke="#8f7f5c" stroke-width="3"/>')
    # dorsal sail
    out.append(f'<path d="M140 232 Q150 150 196 140 Q230 150 238 214 Z" fill="#9cc7e8" {LINE}/>'
               '<path d="M160 222 L170 170 M184 220 L194 154 M210 214 L216 162" stroke="#6fa0d0" stroke-width="3.5"/>'
               + "".join(f'<circle cx="{x}" cy="{y}" r="4.5" fill="#ffffff"/>' for x, y in [(176, 196), (202, 184), (220, 200), (160, 210)]))
    # body
    out.append(f'<path d="M76 248 Q150 226 250 200 Q340 184 350 240 Q352 282 300 292 Q200 296 78 268 Q66 258 76 248 Z" fill="{col}" {LINE}/>'
               f'<path d="M110 268 Q200 286 300 284" fill="none" stroke="#e8dcc0" stroke-width="10" stroke-linecap="round"/>'
               + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{dark}"/>' for x, y, r in
                         [(120, 250, 4), (150, 242, 5), (186, 236, 4), (226, 228, 5), (260, 222, 4), (140, 258, 3), (204, 250, 4)]))
    # pectoral fin "arm"
    out.append(f'<path d="M262 268 Q270 300 252 318 Q276 326 302 316 Q296 292 284 266 Z" fill="{dark}" {LINE}/>')
    # bulging eyes on top
    for x in (284, 318):
        out.append(f'<circle cx="{x}" cy="190" r="20" fill="{col}" {LINE}/>'
                   f'<circle cx="{x}" cy="186" r="13" fill="#ffffff" {THIN}/><circle cx="{x + 2}" cy="186" r="7.5" fill="#1f2230"/>'
                   f'<circle cx="{x + 4}" cy="183" r="2.6" fill="#ffffff"/>')
    out.append(f'<path d="M328 250 Q340 260 352 252" fill="none" stroke="{EYE}" stroke-width="4" stroke-linecap="round"/>'
               f'<ellipse cx="310" cy="242" rx="10" ry="6" fill="{BLUSH}" opacity=".8"/>')
    return "".join(out) + sparkle(84, 140, 0.8) + sparkle(344, 120, 0.6, "#8fc3ea")


def _river(points):
    """A widening river polygon from centreline points (x, y, half-width)."""
    left = [f"{x - w:.1f} {y:.1f}" for x, y, w in points]
    right = [f"{x + w:.1f} {y:.1f}" for x, y, w in reversed(points)]
    return "M" + " L".join(left + right) + " Z"


def _pine(x, y, s=1.0, c="#5fae54"):
    return (f'<g transform="translate({x},{y}) scale({s})"><rect x="-4" y="-6" width="8" height="12" fill="#9c6b4a"/>'
            f'<path d="M0 -50 L20 -4 H-20 Z" fill="{c}" {THIN}/></g>')


def valley():
    """山谷: two big mountains with a green valley between them and a river winding down through the bottom."""
    g = [f'<circle cx="200" cy="120" r="30" fill="#ffd36b" {THIN}/>', _cloud(110, 70, 0.6), _cloud(300, 66, 0.5)]
    g.append(f'<path d="M-20 400 V160 L76 64 Q90 52 104 66 L170 140 L230 240 V400 Z" fill="#7fb98a" {LINE}/>'
             f'<path d="M76 64 Q90 52 104 66 L128 92 L112 100 L98 88 L84 100 L66 84 Z" fill="#ffffff" {THIN}/>'
             f'<path d="M420 400 V150 L318 58 Q304 46 290 60 L232 130 L170 240 V400 Z" fill="#94c79a" {LINE}/>'
             f'<path d="M318 58 Q304 46 290 60 L268 86 L284 96 L298 82 L312 96 L332 78 Z" fill="#ffffff" {THIN}/>'
             '<path d="M40 180 l30 -20 M300 170 l30 18 M70 240 l40 -14" stroke="#6aa676" stroke-width="5" stroke-linecap="round"/>')
    # valley floor
    g.append(f'<path d="M-10 400 V300 Q60 250 150 232 Q200 226 250 232 Q340 250 410 300 V400 Z" fill="#bfe3a0" {LINE}/>')
    pts = [(200, 232, 4), (186, 248, 7), (198, 266, 11), (228, 284, 15), (220, 308, 20), (176, 330, 26), (170, 360, 32), (196, 392, 40), (210, 410, 44)]
    g.append(f'<path d="{_river(pts)}" fill="#8fc3ea" {THIN}/>'
             '<path d="M196 268 q8 6 18 8 M180 334 q10 -6 20 -4 M190 372 q12 -4 22 0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>')
    g.append(_pine(80, 318, 1.0) + _pine(110, 300, 0.8, "#6bbd5c") + _pine(54, 296, 0.75)
             + _pine(300, 316, 1.0, "#6bbd5c") + _pine(336, 300, 0.8) + _pine(272, 290, 0.7)
             + _pine(126, 360, 0.9) + _pine(292, 362, 0.9))
    g.append('<path d="M236 166 q8 -8 16 0 q8 -8 16 0 M150 176 q6 -6 12 0 q6 -6 12 0" fill="none" stroke="#5f6475" stroke-width="4" stroke-linecap="round"/>')
    return _panel("".join(g), sky="#d6edf9")


ART = {
    "farm": farm,
    "airport": airport,
    "market": market,
    "playground": playground,
    "plaza": plaza,
    "sports-field": sports_field,
    "jeans": jeans,
    "knight": knight,
    "saw": saw,
    "spinner": spinner,
    "cinderella": cinderella,
    "son": son,
    "brick": brick,
    "vinegar": vinegar,
    "magpie": magpie,
    "desk": desk,
    "cliff": cliff,
    "banknotes": banknotes,
    "raccoon": raccoon,
    "mudskipper": mudskipper,
    "valley": valley,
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
