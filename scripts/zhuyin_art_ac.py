#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part ac.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_ac.py                  # every picture in this part
    python3 scripts/zhuyin_art_ac.py rice-cooker      # one picture
    python3 scripts/zhuyin_art_ac.py --sheet out.png  # also a contact sheet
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


def _smooth(pts):
    """A smooth path through the points (Catmull-Rom turned into cubic Béziers)."""
    d = [f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"]
    for i in range(len(pts) - 1):
        p0 = pts[i - 1] if i > 0 else pts[i]
        p1, p2 = pts[i], pts[i + 1]
        p3 = pts[i + 2] if i + 2 < len(pts) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d.append(f"C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}")
    return " ".join(d)


def _flower5(cx, cy, r, petal, center="#ffd36b", rot=0):
    out = []
    for i in range(5):
        a = math.radians(rot + i * 72 - 90)
        out.append(f'<circle cx="{cx + r * 0.62 * math.cos(a):.1f}" cy="{cy + r * 0.62 * math.sin(a):.1f}" r="{r * 0.5:.1f}" fill="{petal}" {THIN}/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{r * 0.26:.1f}" fill="{center}"/>')
    return "".join(out)


def _head(cx, cy, s=1.0, hair=HAIR, cap=True):
    """A round child head with a short hair cap and the usual face."""
    out = [f'<ellipse cx="{cx}" cy="{cy}" rx="{62 * s}" ry="{60 * s}" fill="{SKIN}" {LINE}/>']
    if cap:
        out.append(f'<path transform="translate({cx},{cy}) scale({s})" d="M-62 4 C-72 -52 -34 -74 2 -72 C44 -72 74 -50 62 4 '
                   f'C56 -18 46 -28 34 -32 C14 -22 -20 -24 -40 -38 C-48 -24 -56 -14 -62 4 Z" fill="{hair}" {LINE}/>')
    out.append(face(cx, cy + 10 * s, 0.85 * s, eye_gap=22))
    return "".join(out)


def _arm(d, color=SKIN, w=18):
    return _outlined(d, color, w)


# ---------- ㄉ ----------

def rice_cooker():
    """電鍋: a Taiwanese electric rice cooker, mint body, dome lid with knob, side handles, a front switch and light."""
    body = (f'<path d="M86 178 H314 V306 Q314 334 286 334 H114 Q86 334 86 306 Z" fill="#9fd8c4" {LINE}/>'
            '<path d="M104 196 V300" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".5"/>'
            f'<rect x="80" y="168" width="240" height="24" rx="10" fill="#dfe4ea" {LINE}/>')
    feet = (f'<rect x="112" y="328" width="34" height="18" rx="6" fill="#5f6475" {THIN}/>'
            f'<rect x="254" y="328" width="34" height="18" rx="6" fill="#5f6475" {THIN}/>')
    handles = (f'<path d="M80 210 Q46 212 48 236 Q50 256 84 254" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
               f'<path d="M80 210 Q46 212 48 236 Q50 256 84 254" fill="none" stroke="#5f6475" stroke-width="11" stroke-linecap="round"/>'
               f'<path d="M320 210 Q354 212 352 236 Q350 256 316 254" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
               f'<path d="M320 210 Q354 212 352 236 Q350 256 316 254" fill="none" stroke="#5f6475" stroke-width="11" stroke-linecap="round"/>')
    lid = (f'<path d="M92 172 Q96 92 200 88 Q304 92 308 172 Z" fill="#c8ecdf" {LINE}/>'
           '<path d="M128 150 Q140 112 186 104" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>'
           f'<rect x="176" y="64" width="48" height="30" rx="12" fill="#5f6475" {LINE}/>'
           f'<rect x="166" y="86" width="68" height="12" rx="5" fill="#8a8f9c" {THIN}/>')
    panel = (f'<rect x="160" y="236" width="80" height="72" rx="12" fill="#fffaf0" {THIN}/>'
             f'<rect x="184" y="250" width="32" height="34" rx="6" fill="#ec5b56" {THIN}/>'
             f'<rect x="191" y="254" width="18" height="14" rx="4" fill="#fff" opacity=".6"/>'
             '<circle cx="200" cy="296" r="6" fill="#ff9a3c" stroke="#8a6a55" stroke-width="2.5"/>'
             '<circle cx="200" cy="296" r="12" fill="#ffb86b" opacity=".35"/>')
    steam = ('<path d="M160 56 q-12 -14 0 -28 q12 -14 0 -26 M240 56 q-12 -14 0 -28 q12 -14 0 -26" fill="none" '
             'stroke="#d6c8bb" stroke-width="6" stroke-linecap="round"/>')
    return shadow(200, 346, 140, 10) + handles + body + feet + lid + panel + steam + sparkle(352, 110, 0.7)


def _palm(x, y, h, lean, flip=1):
    """A curved palm trunk from (x, y) up h px, with fronds; returns (svg, top point)."""
    tx, ty = x + lean, y - h
    trunk = (f'<path d="M{x - 13} {y} Q{x + lean * 0.2 - 10} {y - h * 0.5} {tx - 8} {ty} L{tx + 8} {ty} '
             f'Q{x + lean * 0.2 + 12} {y - h * 0.5} {x + 13} {y} Z" fill="#c99a72" {LINE}/>')
    rings = "".join(f'<path d="M{x + lean * t * t - 11 + 2 * t:.1f} {y - h * t:.1f} q11 6 22 0" fill="none" stroke="#a87a52" stroke-width="3.5"/>'
                    for t in (0.18, 0.36, 0.54, 0.72))
    fronds = []
    for ang, L in [(-160, 78), (-120, 70), (-60, 70), (-20, 78), (-90, 54)]:
        a = math.radians(ang)
        ex, ey = tx + L * math.cos(a), ty + L * math.sin(a) + 26
        mx, my = tx + L * 0.5 * math.cos(a), ty + L * 0.5 * math.sin(a) - 16
        fronds.append(f'<path d="M{tx} {ty} Q{mx - 10:.1f} {my - 6:.1f} {ex:.1f} {ey:.1f} Q{mx + 8:.1f} {my + 14:.1f} {tx} {ty} Z" fill="#7cc36c" {THIN}/>')
    nuts = (f'<circle cx="{tx - 8}" cy="{ty + 8}" r="9" fill="#a87a52" {THIN}/>'
            f'<circle cx="{tx + 9}" cy="{ty + 10}" r="9" fill="#a87a52" {THIN}/>')
    return trunk + rings + "".join(fronds) + nuts, (tx, ty)


def hammock():
    """吊床: a striped hammock sagging between two palm trees, with a pillow."""
    left, (lx, ly) = _palm(70, 356, 240, 10)
    right, (rx, ry) = _palm(330, 356, 240, -10)
    ax, ay, bx, by = 78, 150, 322, 150
    ropes = (f'<path d="M{ax} {ay} L112 200 M{ax} {ay} L112 222 M{bx} {by} L288 200 M{bx} {by} L288 222" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>')
    bed = f'<path d="M108 198 Q200 300 292 198 L292 224 Q200 318 108 224 Z" fill="#f48f9b" {LINE}/>'
    stripes = ('<path d="M120 214 Q200 296 280 214" fill="none" stroke="#ffd36b" stroke-width="8"/>'
               '<path d="M132 232 Q200 300 268 232" fill="none" stroke="#8fc3ea" stroke-width="7"/>')
    pillow = f'<ellipse cx="146" cy="222" rx="30" ry="18" transform="rotate(30 146 222)" fill="#ffffff" {THIN}/>'
    fringe = "".join(f'<path d="M{x} {y} v14" stroke="#f48f9b" stroke-width="4" stroke-linecap="round"/>'
                     for x, y in [(130, 250), (150, 266), (170, 276), (190, 280), (210, 280), (230, 276), (250, 266), (270, 250)])
    grass = '<path d="M30 360 Q200 340 370 360" fill="none" stroke="#8fd07d" stroke-width="10" stroke-linecap="round"/>'
    return shadow(200, 362, 170, 8) + grass + left + right + ropes + fringe + bed + stripes + pillow + sparkle(200, 80, 0.9)


def zoo():
    """動物園: an arched zoo gate with a paw-print sign, a giraffe and an elephant peeking over the fence behind."""
    giraffe = (f'<path d="M232 300 L244 120 Q246 100 266 100 L274 110 L260 300 Z" fill="#f6c453" {LINE}/>'
               f'<ellipse cx="276" cy="96" rx="30" ry="20" fill="#f6c453" {LINE}/>'
               '<circle cx="250" cy="160" r="7" fill="#c98a3a"/><circle cx="254" cy="200" r="8" fill="#c98a3a"/><circle cx="248" cy="240" r="7" fill="#c98a3a"/>'
               f'<path d="M260 78 V62 M274 76 V58" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
               '<circle cx="260" cy="60" r="5" fill="#c98a3a"/><circle cx="274" cy="56" r="5" fill="#c98a3a"/>'
               f'<circle cx="272" cy="92" r="4.5" fill="{EYE}"/><ellipse cx="298" cy="100" rx="5" ry="3" fill="{EYE}"/>')
    elephant = (f'<ellipse cx="300" cy="206" rx="30" ry="40" fill="#a3aec4" {LINE}/>'
                f'<ellipse cx="382" cy="206" rx="30" ry="40" fill="#a3aec4" {LINE}/>'
                f'<ellipse cx="341" cy="214" rx="46" ry="44" fill="#b9c3d6" {LINE}/>'
                f'<path d="M332 236 Q326 280 344 300 Q354 300 352 290 Q342 270 350 238 Z" fill="#b9c3d6" {LINE}/>'
                f'<ellipse cx="324" cy="206" rx="5.5" ry="7" fill="{EYE}"/><ellipse cx="358" cy="206" rx="5.5" ry="7" fill="{EYE}"/>'
                f'<ellipse cx="314" cy="228" rx="9" ry="5.5" fill="{BLUSH}" opacity=".75"/><ellipse cx="370" cy="228" rx="9" ry="5.5" fill="{BLUSH}" opacity=".75"/>')
    fence = "".join(f'<rect x="{x}" y="250" width="14" height="110" rx="4" fill="#c99a72" {THIN}/>' for x in range(236, 392, 26))
    fence += f'<rect x="230" y="276" width="170" height="12" rx="4" fill="#b5835a" {THIN}/>'
    fence_l = "".join(f'<rect x="{x}" y="250" width="14" height="110" rx="4" fill="#c99a72" {THIN}/>' for x in (6, 30))
    fence_l += f'<rect x="0" y="276" width="56" height="12" rx="4" fill="#b5835a" {THIN}/>'
    gate = (f'<rect x="50" y="140" width="40" height="224" rx="6" fill="#7cc36c" {LINE}/>'
            f'<rect x="202" y="140" width="40" height="224" rx="6" fill="#7cc36c" {LINE}/>'
            f'<path d="M40 150 Q146 40 252 150 L252 176 Q146 70 40 176 Z" fill="#f6a85b" {LINE}/>'
            f'<rect x="90" y="196" width="112" height="164" fill="none" stroke="{INK}" stroke-width="3"/>'
            + "".join(f'<path d="M{x} 198 V360" stroke="#8a6a55" stroke-width="4"/>' for x in range(108, 200, 22))
            + f'<circle cx="70" cy="132" r="14" fill="#ffd36b" {THIN}/><circle cx="222" cy="132" r="14" fill="#ffd36b" {THIN}/>')
    sign = f'<rect x="84" y="96" width="124" height="56" rx="12" fill="#fffaf0" {LINE}/>'
    paws = ""
    for px, py, c in [(112, 126, "#f6a85b"), (146, 124, "#8fc3ea"), (180, 126, "#f48f9b")]:
        paws += (f'<ellipse cx="{px}" cy="{py + 5}" rx="9" ry="8" fill="{c}"/>'
                 + "".join(f'<circle cx="{px + dx}" cy="{py + dy}" r="4" fill="{c}"/>' for dx, dy in [(-9, -6), (-3, -11), (4, -11), (10, -6)]))
    return shadow(200, 364, 190, 8) + giraffe + elephant + fence + fence_l + gate + sign + paws + sparkle(150, 40, 0.8)


def douhua():
    """豆花: a bowl of soft white tofu pudding scooped in thin curved slices, in amber syrup with peanuts and pearls."""
    bowl = (f'<path d="M40 196 Q50 322 200 340 Q350 322 360 196 Z" fill="#ffffff" {LINE}/>'
            '<path d="M64 244 Q200 278 336 244" fill="none" stroke="#5b93d3" stroke-width="7"/>'
            '<path d="M80 276 Q200 306 320 276" fill="none" stroke="#8fc3ea" stroke-width="5" stroke-dasharray="14 10"/>'
            f'<ellipse cx="200" cy="340" rx="70" ry="12" fill="#f3efe8" {THIN}/>')
    rim = f'<ellipse cx="200" cy="196" rx="160" ry="56" fill="#fdfaf4" {LINE}/>'
    syrup = '<ellipse cx="200" cy="200" rx="144" ry="46" fill="#c98444"/>'
    slices = ""
    for x, y, w, rot in [(146, 196, 74, -8), (254, 194, 74, 10), (200, 212, 84, 0), (198, 178, 72, -4)]:
        slices += (f'<g transform="rotate({rot} {x} {y})">'
                   f'<path d="M{x - w} {y + 6} Q{x - w + 6} {y - 26} {x} {y - 28} Q{x + w - 6} {y - 26} {x + w} {y + 6} Q{x} {y + 22} {x - w} {y + 6} Z" fill="#fffef8" {THIN}/>'
                   f'<path d="M{x - w + 18} {y - 6} Q{x} {y - 22} {x + w - 22} {y - 8}" fill="none" stroke="#f1ead8" stroke-width="5" stroke-linecap="round"/></g>')
    nuts = "".join(f'<ellipse cx="{x}" cy="{y}" rx="13" ry="9" transform="rotate({a} {x} {y})" fill="#e8a868" {THIN}/>'
                   + f'<path d="M{x - 4} {y - 2} q4 -3 8 0" fill="none" stroke="#c98a4a" stroke-width="2" transform="rotate({a} {x} {y})"/>'
                   for x, y, a in [(150, 176, 20), (232, 172, -30), (196, 196, 10), (262, 206, 40), (128, 208, -20)])
    pearls = "".join(f'<circle cx="{x}" cy="{y}" r="9" fill="#5a3a2a"/><circle cx="{x - 3}" cy="{y - 3}" r="2.5" fill="#fff" opacity=".6"/>'
                     for x, y in [(86, 206), (106, 224), (300, 226), (320, 206), (292, 170)])
    spoon = (f'<path d="M300 176 L364 74" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
             '<path d="M300 176 L364 74" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/>'
             f'<ellipse cx="294" cy="188" rx="28" ry="16" transform="rotate(-56 294 188)" fill="#ffffff" {LINE}/>')
    return shadow(200, 348, 140, 10) + bowl + rim + syrup + pearls + slices + nuts + spoon + sparkle(66, 104, 0.8)


def egg_crepe():
    """蛋餅: slices of a rolled Taiwanese egg crepe on a plate, spiral side up, with soy paste and chopsticks."""
    plate = (f'<ellipse cx="200" cy="246" rx="176" ry="104" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="246" rx="140" ry="78" fill="none" stroke="#bcd7f5" stroke-width="6"/>')
    slices = []
    for x, y in [(116, 236), (200, 214), (284, 236), (158, 290), (242, 290)]:
        slices.append(shadow(x, y + 30, 40, 7)
                      + f'<ellipse cx="{x}" cy="{y + 10}" rx="42" ry="30" fill="#f3d9a5" {LINE}/>'
                      + f'<ellipse cx="{x}" cy="{y}" rx="42" ry="30" fill="#fff3d0" {LINE}/>'
                      + f'<path d="M{x - 30} {y} Q{x - 30} {y - 22} {x} {y - 22} Q{x + 28} {y - 22} {x + 28} {y} Q{x + 28} {y + 18} {x} {y + 18} '
                        f'Q{x - 18} {y + 18} {x - 18} {y} Q{x - 18} {y - 10} {x} {y - 10} Q{x + 14} {y - 10} {x + 14} {y + 2}" '
                        f'fill="none" stroke="#f6c453" stroke-width="7" stroke-linecap="round"/>'
                      + f'<circle cx="{x + 6}" cy="{y + 4}" r="3" fill="#8fd07d"/>')
    sauce = '<path d="M90 214 q30 -30 60 -6 q30 24 60 -10 q30 -28 60 -2 q20 18 40 6" fill="none" stroke="#7a4a30" stroke-width="6" stroke-linecap="round" opacity=".85"/>'
    sticks = (f'<path d="M300 120 L380 46 M318 132 L388 64" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
              '<path d="M300 120 L380 46 M318 132 L388 64" stroke="#e0b07a" stroke-width="7" stroke-linecap="round"/>')
    return shadow(200, 352, 160, 8) + plate + "".join(slices) + sauce + sticks + sparkle(60, 110, 0.8)


def guide_dog():
    """導盲犬: a yellow labrador in a harness with a tall handle, leading a person in dark glasses with a white cane."""
    dog = "#f2cf8a"
    # person on the right
    person = (f'<rect x="268" y="290" width="24" height="70" rx="8" fill="#5f6475" {THIN}/><rect x="300" y="290" width="24" height="70" rx="8" fill="#5f6475" {THIN}/>'
              f'<ellipse cx="278" cy="362" rx="18" ry="8" fill="{EYE}"/><ellipse cx="312" cy="362" rx="18" ry="8" fill="{EYE}"/>'
              f'<path d="M258 170 Q296 156 334 170 L340 300 H252 Z" fill="#8fc3ea" {LINE}/>'
              f'<rect x="284" y="146" width="24" height="24" rx="8" fill="{SKIN}" {THIN}/>'
              f'<circle cx="296" cy="110" r="44" fill="{SKIN}" {LINE}/>'
              f'<path d="M252 112 Q250 62 296 62 Q344 62 340 112 Q326 88 300 88 Q272 86 252 112 Z" fill="{HAIR}" {THIN}/>'
              f'<rect x="262" y="104" width="30" height="20" rx="8" fill="#3d3a44" {THIN}/><rect x="300" y="104" width="30" height="20" rx="8" fill="#3d3a44" {THIN}/>'
              f'<path d="M292 112 h8" stroke="{INK}" stroke-width="4"/>'
              '<path d="M286 140 q10 8 20 0" fill="none" stroke="#5a4436" stroke-width="3.5" stroke-linecap="round"/>')
    cane = ('<path d="M338 236 L372 362" stroke="#8a6a55" stroke-width="14" stroke-linecap="round"/>'
            '<path d="M338 236 L372 362" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>'
            '<path d="M366 340 L372 362" stroke="#ec5b56" stroke-width="8" stroke-linecap="round"/>')
    arm_r = _arm("M334 190 Q352 214 340 238", SKIN, 16)
    arm_l = _arm("M262 192 Q236 214 214 214", "#8fc3ea", 18) + f'<circle cx="212" cy="214" r="12" fill="{SKIN}" {THIN}/>'
    # dog on the left, facing left
    legs = "".join(f'<rect x="{x}" y="296" width="24" height="64" rx="10" fill="{dog}" {THIN}/>' for x in (58, 88, 168, 196))
    body = f'<path d="M50 250 Q52 214 100 212 H190 Q232 214 230 256 Q228 300 190 304 H92 Q50 300 50 250 Z" fill="{dog}" {LINE}/>'
    tail = _outlined("M226 240 Q254 230 260 206", dog, 14)
    head = (f'<path d="M34 196 Q28 150 70 140 Q106 136 112 176 Q114 210 84 220 Q46 226 34 196 Z" fill="{dog}" {LINE}/>'
            f'<path d="M34 186 Q8 184 10 206 Q14 226 40 220" fill="{dog}" {LINE}/>'
            f'<ellipse cx="12" cy="200" rx="9" ry="8" fill="{EYE}"/>'
            f'<path d="M84 150 Q112 150 112 190 Q96 194 84 176 Z" fill="#d9a85a" {THIN}/>'
            f'<ellipse cx="58" cy="172" rx="6" ry="7" fill="{EYE}"/><circle cx="60" cy="169" r="2.2" fill="#fff"/>')
    harness = (f'<path d="M110 212 Q118 260 110 302" fill="none" stroke="{INK}" stroke-width="20"/>'
               '<path d="M110 212 Q118 260 110 302" fill="none" stroke="#ec5b56" stroke-width="13"/>'
               f'<path d="M104 236 Q150 226 196 240" fill="none" stroke="{INK}" stroke-width="18"/>'
               '<path d="M104 236 Q150 226 196 240" fill="none" stroke="#ec5b56" stroke-width="11"/>'
               f'<path d="M120 230 L170 160 L216 206" fill="none" stroke="{INK}" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>'
               '<path d="M120 230 L170 160 L216 206" fill="none" stroke="#ffd36b" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>'
               f'<rect x="130" y="244" width="40" height="22" rx="5" fill="#fffaf0" {THIN}/>'
               '<path d="M142 255 h16" stroke="#ec5b56" stroke-width="5" stroke-linecap="round"/>')
    return (shadow(150, 364, 140, 9) + tail + legs + body + head + harness + cane + person + arm_r + arm_l)


def suspension_bridge():
    """吊橋: a sagging rope-and-plank bridge between two cliffs above a river."""
    sky_cliff_l = f'<path d="M0 170 H96 Q110 250 92 370 H0 Z" fill="#c9a27a" {LINE}/>'
    sky_cliff_r = f'<path d="M400 170 H304 Q290 250 308 370 H400 Z" fill="#c9a27a" {LINE}/>'
    grass = ('<path d="M0 170 H96" stroke="#7cc36c" stroke-width="14" stroke-linecap="round"/>'
             '<path d="M304 170 H400" stroke="#7cc36c" stroke-width="14" stroke-linecap="round"/>')
    river = (f'<path d="M92 330 Q200 312 308 330 V372 H92 Z" fill="#8fc3ea" {THIN}/>'
             '<path d="M130 346 q16 -8 32 0 M210 352 q16 -8 32 0 M170 362 q12 -6 24 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    posts = "".join(f'<rect x="{x}" y="110" width="16" height="64" rx="5" fill="#a87a52" {THIN}/>' for x in (50, 84, 300, 334))
    deck_pts = [(92, 170)]
    planks = []
    for i in range(1, 16):
        t = i / 16
        x = 92 + 216 * t
        y = 170 + 70 * math.sin(math.pi * t)
        planks.append(f'<rect x="{x - 6:.1f}" y="{y - 4:.1f}" width="12" height="18" rx="3" fill="#d9a877" {THIN}/>')
        deck_pts.append((x, y))
    hand = f'M58 112 Q200 230 342 112'
    rope_lo = 'M92 172 Q200 312 308 172'
    ropes = (_outlined(hand, "#e8c48f", 5) + _outlined(rope_lo, "#e8c48f", 5))
    verticals = ""
    for i in range(1, 12):
        t = i / 12
        x = 58 + 284 * t
        yt = (1 - t) ** 2 * 112 + 2 * (1 - t) * t * 230 + t * t * 112
        xb = 92 + 216 * t
        yb = (1 - t) ** 2 * 172 + 2 * (1 - t) * t * 312 + t * t * 172
        verticals += f'<path d="M{x:.1f} {yt:.1f} L{xb:.1f} {yb / 2 + yb / 2 - 4:.1f}" stroke="{INK}" stroke-width="3"/>'
    return (sky_cliff_l + sky_cliff_r + grass + river + "".join(planks) + verticals + ropes + posts
            + sparkle(200, 70, 0.9) + sparkle(340, 60, 0.6, "#8fc3ea"))


def rug():
    """地毯: a red patterned rug with fringe at both ends, lying on a wooden floor."""
    floor = (f'<path d="M20 120 H380 L398 370 H2 Z" fill="#e8c9a0" {THIN}/>'
             + "".join(f'<path d="M{20 - i * 2.2:.0f} {120 + i * 50} H{380 + i * 2.2:.0f}" stroke="#d4b085" stroke-width="3"/>' for i in range(1, 5)))
    rug_d = "M96 150 H304 L350 330 H50 Z"
    rugs = (f'<path d="{rug_d}" fill="#e46b6b" {LINE}/>'
            '<path d="M112 166 H288 L326 314 H74 Z" fill="none" stroke="#ffd36b" stroke-width="8" stroke-linejoin="round"/>'
            '<path d="M128 182 H272 L302 298 H98 Z" fill="#f4a7a0"/>'
            f'<path d="M200 192 L262 240 L200 288 L138 240 Z" fill="#8fc3ea" {THIN}/>'
            f'<path d="M200 214 L232 240 L200 266 L168 240 Z" fill="#ffd36b" {THIN}/>'
            '<circle cx="200" cy="240" r="7" fill="#e46b6b"/>'
            + "".join(f'<path d="M{x} {y} l10 -10 l10 10 l-10 10 z" fill="#fff"/>' for x, y in [(124, 214), (258, 214), (112, 270), (270, 270)]))
    fringe_top = "".join(f'<path d="M{x} 150 V128" stroke="#f6e6c8" stroke-width="5" stroke-linecap="round"/>' for x in range(104, 300, 12))
    fringe_bot = "".join(f'<path d="M{x} 330 V354" stroke="#f6e6c8" stroke-width="5" stroke-linecap="round"/>' for x in range(58, 346, 12))
    fr_out = ("".join(f'<path d="M{x} 150 V128" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>' for x in range(104, 300, 12))
              + "".join(f'<path d="M{x} 330 V354" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>' for x in range(58, 346, 12)))
    return floor + fr_out + fringe_top + fringe_bot + rugs


def chandelier():
    """吊燈: a golden chandelier hanging by a chain from the ceiling, with glowing candle lights and crystal drops."""
    ceiling = (f'<rect x="150" y="20" width="100" height="18" rx="8" fill="#e8b84f" {LINE}/>')
    chain = "".join(f'<ellipse cx="200" cy="{y}" rx="6" ry="9" fill="none" stroke="{INK}" stroke-width="4"/>' for y in range(48, 110, 14))
    glow = "".join(f'<circle cx="{x}" cy="{y}" r="34" fill="#ffe8a3" opacity=".55"/>' for x, y in [(70, 186), (140, 168), (260, 168), (330, 186), (200, 150)])
    arms = ""
    for x, y in [(70, 210), (140, 196), (260, 196), (330, 210)]:
        arms += _outlined(f"M200 250 Q{(x + 200) / 2} {300} {x} {y + 6}", "#f6c453", 8)
    centre = (f'<path d="M184 112 H216 L226 232 Q200 262 174 232 Z" fill="#f6c453" {LINE}/>'
              f'<ellipse cx="200" cy="250" rx="58" ry="20" fill="#f6c453" {LINE}/>'
              f'<path d="M188 266 Q200 300 212 266" fill="#f6c453" {LINE}/>'
              '<path d="M192 130 V220" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>')
    candles = ""
    for x, y in [(70, 210), (140, 196), (260, 196), (330, 210), (200, 176)]:
        candles += (f'<ellipse cx="{x}" cy="{y + 6}" rx="20" ry="8" fill="#e8b84f" {THIN}/>'
                    f'<rect x="{x - 8}" y="{y - 26}" width="16" height="30" rx="4" fill="#fffaf0" {THIN}/>'
                    f'<path d="M{x} {y - 52} q12 14 0 24 q-12 -10 0 -24 Z" fill="#ffb84d" {THIN}/>'
                    f'<path d="M{x} {y - 42} q5 6 0 10 q-5 -4 0 -10 Z" fill="#fff3c4"/>')
    drops = "".join(f'<path d="M{x} {y} q8 12 0 20 q-8 -8 0 -20 Z" fill="#cfeaff" {THIN}/>'
                    + f'<path d="M{x} {y - 14} V{y}" stroke="{INK}" stroke-width="2.5"/>'
                    for x, y in [(110, 262), (160, 286), (240, 286), (290, 262), (200, 310), (80, 236), (320, 236)])
    return (ceiling + chain + glow + arms + centre + drops + candles
            + sparkle(60, 90, 0.8) + sparkle(346, 96, 0.7) + sparkle(200, 352, 0.7, "#cfeaff"))


def air_pump():
    """打氣筒: a floor bicycle pump with a T handle and gauge, its hose clipped to a bicycle tyre, with puffs of air."""
    wheel = (f'<circle cx="300" cy="250" r="96" fill="none" stroke="{INK}" stroke-width="30"/>'
             '<circle cx="300" cy="250" r="96" fill="none" stroke="#4a4f5e" stroke-width="22"/>'
             f'<circle cx="300" cy="250" r="78" fill="none" stroke="#c7ccd6" stroke-width="6"/>'
             + "".join(f'<path d="M300 250 L{300 + 78 * math.cos(math.radians(a)):.1f} {250 + 78 * math.sin(math.radians(a)):.1f}" stroke="#c7ccd6" stroke-width="3"/>' for a in range(0, 360, 30))
             + f'<circle cx="300" cy="250" r="14" fill="#c7ccd6" {THIN}/>'
             '<path d="M246 186 q16 -16 36 -18" fill="none" stroke="#7d8394" stroke-width="5" stroke-linecap="round"/>')
    hose = _outlined("M120 318 Q170 360 216 316 Q240 290 228 262", "#3d3a44", 8)
    valve = f'<rect x="216" y="236" width="24" height="34" rx="6" fill="#ffd36b" {THIN} transform="rotate(30 228 253)"/>'
    base = (f'<path d="M50 352 H186 Q190 334 170 334 H66 Q46 334 50 352 Z" fill="#5f6475" {LINE}/>')
    barrel = (f'<rect x="96" y="120" width="52" height="218" rx="16" fill="#ec5b56" {LINE}/>'
              '<path d="M108 136 V320" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>'
              f'<circle cx="122" cy="300" r="20" fill="#fffaf0" {THIN}/>'
              f'<path d="M122 300 L132 290" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>')
    rod = f'<rect x="114" y="58" width="16" height="70" rx="4" fill="#c7ccd6" {THIN}/>'
    handle = f'<rect x="56" y="40" width="132" height="26" rx="12" fill="#3d3a44" {LINE}/>'
    puffs = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#bcd7f5" stroke-width="3"/>' for x, y, r in [(214, 200, 9), (196, 180, 6), (220, 170, 5)])
    arrows = f'<path d="M190 76 v40 M180 104 l10 12 l10 -12" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    return shadow(220, 356, 170, 9) + wheel + hose + valve + base + barrel + rod + handle + arrows + puffs


def belly_button():
    """肚臍: a child lifting their T-shirt to show a round tummy, the belly button circled with sparkles."""
    shorts = f'<path d="M92 300 H308 L320 380 H80 Z" fill="#5b93d3" {LINE}/>'
    band = f'<rect x="88" y="292" width="224" height="22" rx="8" fill="#4a7fc0" {THIN}/>'
    tummy = (f'<path d="M100 130 Q78 220 96 300 H304 Q322 220 300 130 Z" fill="{SKIN}" {LINE}/>'
             '<path d="M120 170 Q108 230 122 280" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".5"/>')
    navel = (f'<circle cx="200" cy="226" r="46" fill="none" stroke="#f48f9b" stroke-width="6" stroke-dasharray="12 9"/>'
             f'<ellipse cx="200" cy="226" rx="12" ry="15" fill="#e9a184" {THIN}/>'
             '<path d="M194 222 q6 8 12 0" fill="none" stroke="#b8705a" stroke-width="3.5" stroke-linecap="round"/>')
    shirt = (f'<path d="M66 20 H334 L340 140 Q200 168 60 140 Z" fill="#f6c453" {LINE}/>'
             '<path d="M74 120 Q200 148 326 120" fill="none" stroke="#e8a93a" stroke-width="6"/>'
             '<path d="M90 96 Q200 120 310 96" fill="none" stroke="#e8a93a" stroke-width="5"/>'
             '<path d="M180 40 l12 18 l16 -16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>')

    def hand(x, side):
        fingers = "".join(f'<rect x="{x + side * (i * 13) - 7 - (side < 0) * 0}" y="{112 + i * 2}" width="14" height="40" rx="7" fill="{SKIN}" {THIN}/>'
                          for i in range(4))
        return fingers
    hands = hand(80, 1) + hand(281, 1)
    return (shorts + band + tummy + navel + shirt + hands
            + sparkle(272, 190, 0.8) + sparkle(136, 262, 0.6, "#f48f9b") + sparkle(266, 272, 0.5))


def utility_pole():
    """電線桿: a wooden utility pole with crossbars, insulators and a transformer, wires with little birds."""
    pole = (f'<rect x="184" y="40" width="32" height="326" rx="8" fill="#b88a5e" {LINE}/>'
            '<path d="M194 60 V350" stroke="#d6aa7c" stroke-width="5" stroke-linecap="round"/>')
    bars = (f'<rect x="110" y="88" width="180" height="16" rx="5" fill="#9a7048" {THIN}/>'
            f'<rect x="110" y="142" width="180" height="16" rx="5" fill="#9a7048" {THIN}/>')
    ins = "".join(f'<path d="M{x - 8} {y} h16 l-3 -16 h-10 z" fill="#ffffff" {THIN}/>' for x in (120, 160, 240, 280) for y in (88, 142))
    trans = (f'<rect x="216" y="200" width="56" height="70" rx="12" fill="#c7ccd6" {LINE}/>'
             '<path d="M228 214 h32 M228 228 h32" stroke="#a3a9b5" stroke-width="4"/>'
             f'<rect x="230" y="190" width="10" height="12" fill="#ffffff" {THIN}/><rect x="248" y="190" width="10" height="12" fill="#ffffff" {THIN}/>')
    lines = ""
    for y in (80, 134):
        lines += (f'<path d="M-10 {y + 30} Q60 {y + 46} 120 {y}" fill="none" stroke="{INK}" stroke-width="4"/>'
                  f'<path d="M160 {y} Q200 {y + 14} 240 {y}" fill="none" stroke="{INK}" stroke-width="4"/>'
                  f'<path d="M280 {y} Q340 {y + 46} 410 {y + 30}" fill="none" stroke="{INK}" stroke-width="4"/>')
    birds = ""
    for x, y, c, fl in [(50, 108, "#8fc3ea", 1), (88, 104, "#f48f9b", 1), (336, 108, "#ffd36b", -1), (60, 162, "#a9dcc8", 1), (346, 162, "#f6a85b", -1)]:
        birds += (f'<g transform="translate({x},{y}) scale({fl * 1.35},1.35)">'
                  f'<ellipse cx="0" cy="-12" rx="16" ry="13" fill="{c}" {THIN}/>'
                  f'<circle cx="10" cy="-24" r="9" fill="{c}" {THIN}/>'
                  f'<path d="M18 -25 l8 3 l-8 3 z" fill="#f6a85b"/>'
                  f'<circle cx="12" cy="-26" r="2.4" fill="{EYE}"/>'
                  f'<path d="M-14 -10 l-10 -4 l2 10 z" fill="{c}" {THIN}/></g>')
    return (shadow(200, 368, 60, 8) + lines + pole + bars + ins + trans + birds + sparkle(340, 260, 0.7))


def azalea():
    """杜鵑花: a round green azalea bush covered in pink flowers, growing in the ground."""
    bush = (f'<path d="M40 318 Q20 250 70 220 Q60 150 130 140 Q160 80 220 100 Q290 80 316 150 Q380 170 362 236 Q394 280 358 320 Z" fill="#6fb35e" {LINE}/>'
            '<path d="M90 230 q20 -14 40 -4 M240 140 q20 -10 40 4 M300 250 q20 -10 36 4" fill="none" stroke="#8fd07d" stroke-width="6" stroke-linecap="round"/>')
    flowers = ""
    spots = [(90, 260, "#f48fb1"), (140, 200, "#f7a8c8"), (200, 150, "#f48fb1"), (260, 140, "#f7a8c8"), (310, 200, "#f48fb1"),
             (330, 280, "#f7a8c8"), (240, 230, "#f48fb1"), (180, 260, "#f7a8c8"), (130, 300, "#f48fb1"), (270, 300, "#f7a8c8"),
             (80, 200, "#f7a8c8"), (200, 300, "#f48fb1"), (310, 140, "#f48fb1"), (150, 140, "#f48fb1")]
    for i, (x, y, c) in enumerate(spots):
        flowers += _flower5(x, y, 34, c, "#c94f7c", rot=i * 13)
        flowers += f'<path d="M{x} {y} l-6 -12 M{x} {y} l4 -13 M{x} {y} l10 -9" stroke="#c94f7c" stroke-width="2.5" stroke-linecap="round"/>'
    ground = f'<path d="M20 330 Q200 306 380 330 Q380 356 200 360 Q20 356 20 330 Z" fill="#c99a72" {LINE}/>'
    return shadow(200, 362, 170, 8) + ground + bush + flowers + sparkle(370, 90, 0.8, "#f48fb1")


def typewriter():
    """打字機: an old typewriter with round keys, a roller with paper sticking out, and the carriage lever."""
    paper = (f'<path d="M126 40 H274 V150 H126 Z" fill="#ffffff" {LINE}/>'
             '<path d="M146 70 H254 M146 92 H236 M146 114 H248" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>')
    roller = (f'<rect x="76" y="136" width="248" height="30" rx="14" fill="#5f6475" {LINE}/>'
              f'<circle cx="68" cy="151" r="18" fill="#3d3a44" {LINE}/><circle cx="332" cy="151" r="18" fill="#3d3a44" {LINE}/>'
              f'<path d="M86 136 L42 104" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
              '<path d="M86 136 L42 104" stroke="#c7ccd6" stroke-width="7" stroke-linecap="round"/>')
    body = (f'<path d="M70 166 H330 L362 330 Q362 346 346 346 H54 Q38 346 38 330 Z" fill="#7fb8a8" {LINE}/>'
            '<path d="M84 180 L60 320" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>'
            f'<path d="M150 170 Q200 214 250 170" fill="#3d3a44" {THIN}/>')
    keys = ""
    for row, (y, n, x0, gap) in enumerate([(232, 9, 96, 26), (264, 9, 86, 28), (296, 8, 90, 30)]):
        for i in range(n):
            x = x0 + 12 + i * gap
            keys += f'<circle cx="{x}" cy="{y}" r="11" fill="#fffaf0" {THIN}/>'
    space = f'<rect x="130" y="318" width="140" height="16" rx="8" fill="#fffaf0" {THIN}/>'
    return shadow(200, 352, 170, 8) + paper + body + roller + keys + space + sparkle(340, 70, 0.8)


def ribbon():
    """緞帶: a spool of wide shiny pink satin ribbon, the loose end unrolling in a long twisting strip."""
    sx, sy = 140, 176
    back = f'<ellipse cx="{sx + 56}" cy="{sy}" rx="26" ry="112" fill="#e0b07a" {LINE}/>'
    roll = (f'<path d="M{sx - 56} {sy - 86} H{sx + 56} V{sy + 86} H{sx - 56} Z" fill="#f48fa8" {LINE}/>'
            + "".join(f'<path d="M{sx - 56} {sy + k} H{sx + 56}" stroke="#f7a8bd" stroke-width="3"/>' for k in range(-72, 80, 16))
            + f'<path d="M{sx - 46} {sy - 74} H{sx + 46}" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".6"/>')
    front = (f'<ellipse cx="{sx - 56}" cy="{sy}" rx="26" ry="112" fill="#f0c48f" {LINE}/>'
             f'<ellipse cx="{sx - 56}" cy="{sy}" rx="9" ry="30" fill="#c99a72" {THIN}/>')
    spool = back + roll + front
    # the strip: top edge and bottom edge, with a half twist
    strip = (f'<path d="M{sx + 56} {sy + 30} C230 210 240 300 300 270 C330 254 330 230 352 236 L364 282 C340 280 336 310 300 318 '
             f'C220 340 214 250 {sx + 56} {sy + 86} Z" fill="#f48fa8" {LINE}/>'
             '<path d="M200 250 C220 300 250 310 290 296" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>'
             f'<path d="M352 236 L384 230 L374 258 L388 288 L364 282 Z" fill="#e06f8e" {LINE}/>')
    return (shadow(200, 342, 160, 10) + strip + spool + sparkle(300, 150, 0.9) + sparkle(250, 240, 0.6, "#fff")
            + sparkle(70, 330, 0.6, "#f48fa8"))


def escalator():
    """電扶梯: a moving staircase rising diagonally with metal steps, glass side and black handrail, a bunny riding up."""
    x0, y0, n, w, h = 36, 316, 7, 34, 28
    pts = [f"M{x0} {y0}"]
    x, y = x0 + 30, y0
    pts.append(f"L{x} {y}")
    for _ in range(n):
        y -= h
        pts.append(f"L{x} {y}")
        x += w
        pts.append(f"L{x} {y}")
    xt, yt = x + 30, y
    pts.append(f"L{xt} {yt} L{xt} {yt + 40} L{x0 + 60} {y0 + 40} L{x0} {y0 + 40} Z")
    body = f'<path d="{" ".join(pts)}" fill="#dfe4ea" {LINE}/>'
    side = f'<path d="M{x0} {y0 + 40} L{x0 + 60} {y0 + 40} L{xt} {yt + 40} L{xt} {yt + 64} L{x0 + 60} {y0 + 64} L{x0} {y0 + 64} Z" fill="#9aa0ad" {LINE}/>'
    treads = ""
    x, y = x0 + 30, y0
    for _ in range(n):
        y -= h
        treads += f'<path d="M{x + 4} {y + 5} H{x + w - 4}" stroke="#ffd36b" stroke-width="5" stroke-linecap="round"/>'
        x += w
    glass = f'<path d="M{x0 - 4} {y0 + 30} L{x0 - 4} {y0 - 60} L{xt - 40} {yt - 64} L{xt + 4} {yt - 64} L{xt + 4} {yt + 30} Z" fill="#cfeaff" opacity=".35" {THIN}/>'
    rail = _outlined(f"M{x0 - 14} {y0 - 50} Q{x0 - 14} {y0 - 70} {x0 + 14} {y0 - 74} L{xt - 40} {yt - 76} Q{xt} {yt - 80} {xt + 10} {yt - 64}", "#3d3a44", 12)
    bunny = pet("dog-happy", 190, 206, 110)
    arrow = (f'<g transform="translate(100,180) rotate(-40)"><path d="M-30 0 H20 M6 -16 L24 0 L6 16" fill="none" stroke="#7cc36c" '
             f'stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g>')
    return shadow(200, 380, 170, 6) + side + body + treads + glass + bunny + rail + arrow + sparkle(340, 260, 0.7)


# ---------- ㄊ ----------

def _die(x, y, s, top, front, side, rot=0):
    """An isometric die; top/front/side are lists of (u, v, red) pip positions in 0..1 face coords."""
    a, h = 70 * s, 40 * s  # half-width and top-face half-height
    H = 82 * s
    P = lambda u, v: (x - a + u * a + v * a, y - h + v * h * 2 - u * h + h)  # noqa: E731
    out = [f'<g transform="rotate({rot} {x} {y})">']
    top_d = f"M{x} {y - 2 * h} L{x + a} {y - h} L{x} {y} L{x - a} {y - h} Z"
    left_d = f"M{x - a} {y - h} L{x} {y} L{x} {y + H} L{x - a} {y + H - h} Z"
    right_d = f"M{x} {y} L{x + a} {y - h} L{x + a} {y + H - h} L{x} {y + H} Z"
    out.append(f'<path d="{left_d}" fill="#f4f1ec" {LINE}/>')
    out.append(f'<path d="{right_d}" fill="#e4ddd3" {LINE}/>')
    out.append(f'<path d="{top_d}" fill="#ffffff" {LINE}/>')
    r = 9 * s
    for u, v, red in top:  # u along +x/-y edge, v along +x/+y edge
        px = x - a + u * a + v * a
        py = y - h - u * h + v * h
        out.append(f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="{r * (1.5 if red == 2 else 1):.1f}" ry="{r * 0.6 * (1.5 if red == 2 else 1):.1f}" fill="{"#e8504a" if red else EYE}"/>')
    for u, v, red in front:  # left face: u across, v down
        px = x - a + u * a
        py = y - h + u * h + v * H
        out.append(f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="{r * 0.62:.1f}" ry="{r:.1f}" fill="{"#e8504a" if red else EYE}"/>')
    for u, v, red in side:  # right face
        px = x + u * a
        py = y - u * h + v * H
        out.append(f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="{r * 0.62:.1f}" ry="{r:.1f}" fill="{"#e8504a" if red else EYE}"/>')
    out.append("</g>")
    return "".join(out)


def dice():
    """骰子: two white dice with black pips and a big red one-pip and red four-pips, as in Taiwan."""
    c = 0.5
    one = [(c, c, 2)]
    four_r = [(0.28, 0.28, 1), (0.72, 0.28, 1), (0.28, 0.72, 1), (0.72, 0.72, 1)]
    three = [(0.25, 0.22, 0), (0.5, 0.5, 0), (0.75, 0.78, 0)]
    five = [(0.25, 0.22, 0), (0.75, 0.22, 0), (0.5, 0.5, 0), (0.25, 0.78, 0), (0.75, 0.78, 0)]
    two = [(0.27, 0.27, 0), (0.73, 0.73, 0)]
    six = [(0.28, 0.22, 0), (0.28, 0.5, 0), (0.28, 0.78, 0), (0.72, 0.22, 0), (0.72, 0.5, 0), (0.72, 0.78, 0)]
    d1 = _die(130, 200, 1.15, one, two, three)
    d2 = _die(272, 230, 1.05, four_r, five, six)
    return (shadow(130, 312, 90, 12) + shadow(272, 334, 84, 12) + d1 + d2
            + sparkle(330, 80, 0.9) + sparkle(56, 90, 0.6, "#f48f9b"))


def guinea_pig():
    """天竺鼠: a chubby tailless guinea pig with brown and white patches, nibbling a lettuce leaf."""
    body = f'<path d="M64 262 Q56 160 170 146 Q296 132 334 220 Q356 290 300 316 H104 Q66 306 64 262 Z" fill="#fff8ef" {LINE}/>'
    patch1 = '<path d="M150 150 Q230 136 270 156 Q262 220 214 236 Q170 226 150 150 Z" fill="#d9a06a"/>'
    patch2 = '<path d="M250 150 Q320 160 334 220 Q346 260 330 296 Q290 280 282 230 Q276 186 250 150 Z" fill="#7a5038"/>'
    patch3 = '<path d="M66 250 Q60 190 112 160 Q126 206 108 250 Q92 290 66 270 Z" fill="#d9a06a"/>'
    outline = f'<path d="M64 262 Q56 160 170 146 Q296 132 334 220 Q356 290 300 316 H104 Q66 306 64 262 Z" fill="none" {LINE}/>'
    feet = "".join(f'<ellipse cx="{x}" cy="318" rx="18" ry="10" fill="#f7c4b0" {THIN}/>' for x in (112, 160, 260, 300))
    ear = (f'<path d="M126 162 Q112 132 140 130 Q156 140 150 160 Z" fill="#f7c4b0" {THIN}/>'
           f'<path d="M96 178 Q72 160 88 142 Q108 140 112 164 Z" fill="#e8a888" {THIN}/>')
    face_ = (f'<ellipse cx="92" cy="210" rx="7" ry="8.5" fill="{EYE}"/><circle cx="94.5" cy="207" r="2.6" fill="#fff"/>'
             f'<ellipse cx="62" cy="244" rx="8" ry="6" fill="#e98a9a"/>'
             f'<path d="M62 250 q-2 10 -12 10 M62 250 q4 10 12 8" fill="none" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>'
             f'<ellipse cx="96" cy="240" rx="12" ry="7" fill="{BLUSH}" opacity=".75"/>'
             f'<path d="M54 236 l-22 -6 M54 242 l-24 2" stroke="{INK}" stroke-width="2.5" stroke-linecap="round"/>')
    lettuce = (f'<path d="M24 300 Q10 260 40 254 Q50 230 72 248 Q92 256 82 290 Q70 318 24 300 Z" fill="#9fd87a" {THIN}/>'
               '<path d="M34 296 Q50 276 70 258" fill="none" stroke="#e8f5d8" stroke-width="4" stroke-linecap="round"/>')
    return shadow(200, 326, 150, 10) + body + patch1 + patch2 + patch3 + outline + feet + ear + face_ + lettuce + sparkle(340, 100, 0.8)


def bulldozer():
    """推土機: a yellow bulldozer on crawler tracks pushing a pile of dirt with its big front blade."""
    dirt = (f'<path d="M4 344 Q20 270 70 262 Q100 230 118 280 L118 344 Z" fill="#b8865a" {LINE}/>'
            '<circle cx="40" cy="300" r="6" fill="#9a6a44"/><circle cx="76" cy="286" r="5" fill="#9a6a44"/><circle cx="60" cy="322" r="5" fill="#9a6a44"/>'
            f'<circle cx="30" cy="250" r="9" fill="#b8865a" {THIN}/><circle cx="96" cy="236" r="7" fill="#b8865a" {THIN}/>')
    track = (f'<rect x="150" y="286" width="228" height="70" rx="35" fill="#4a4f5e" {LINE}/>'
             + "".join(f'<circle cx="{x}" cy="321" r="20" fill="#8a8f9c" {THIN}/><circle cx="{x}" cy="321" r="7" fill="#4a4f5e"/>' for x in (186, 240, 294, 344))
             + "".join(f'<path d="M{x} 286 v-0" />' for x in ()))
    treads = "".join(f'<rect x="{x}" y="350" width="12" height="10" rx="2" fill="#3d3a44"/>' for x in range(160, 372, 20))
    body = (f'<path d="M170 290 V214 Q170 200 184 200 H360 Q374 200 374 214 V290 Z" fill="#f6c453" {LINE}/>'
            '<path d="M290 220 H354 M290 240 H354 M290 260 H354" stroke="#d9a63a" stroke-width="6" stroke-linecap="round"/>'
            f'<rect x="330" y="150" width="16" height="52" rx="4" fill="#5f6475" {THIN}/>')
    cab = (f'<path d="M196 200 V110 Q196 98 208 98 H276 Q288 98 288 110 V200 Z" fill="#f6c453" {LINE}/>'
           f'<rect x="210" y="114" width="62" height="60" rx="8" fill="#cfeaff" {THIN}/>'
           '<path d="M222 124 l18 -2" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'
           f'<rect x="196" y="88" width="92" height="16" rx="6" fill="#ec8a3a" {THIN}/>')
    arm = (f'<path d="M176 250 L120 262 M176 278 L124 300" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
           '<path d="M176 250 L120 262 M176 278 L124 300" stroke="#e8a93a" stroke-width="12" stroke-linecap="round"/>')
    blade = (f'<path d="M98 196 Q140 260 108 356 L130 356 Q160 270 124 196 Z" fill="#e8a93a" {LINE}/>'
             '<path d="M108 216 Q130 260 116 320" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>')
    return shadow(220, 362, 180, 8) + track + treads + body + cab + arm + dirt + blade + sparkle(350, 70, 0.8)


def spring():
    """彈簧: a shiny silver coiled spring bouncing, with motion lines."""
    cx = 200
    back, front = [], []
    n = 7
    top, bot = 70, 330
    step = (bot - top) / n
    for i in range(n):
        y = top + i * step
        back.append(f'M{cx + 90} {y:.1f} Q{cx} {y - 26:.1f} {cx - 90} {y + step / 2:.1f}')
        front.append(f'M{cx - 90} {y + step / 2:.1f} Q{cx} {y + step / 2 + 34:.1f} {cx + 90} {y + step:.1f}')
    out = []
    for d in back:
        out.append(_outlined(d, "#9aa0ad", 12))
    for d in front:
        out.append(_outlined(d, "#dfe4ea", 13))
        out.append(f'<path d="{d}" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".8" transform="translate(0 -3)"/>')
    caps = (f'<ellipse cx="{cx}" cy="{top - 6}" rx="98" ry="14" fill="#c7ccd6" {LINE}/>'
            f'<ellipse cx="{cx}" cy="{bot + 8}" rx="98" ry="14" fill="#c7ccd6" {LINE}/>')
    motion = (f'<path d="M64 60 q-14 -10 -28 0 M336 60 q14 -10 28 0 M50 92 h-20 M350 92 h20" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    return shadow(200, 360, 110, 9) + "".join(out) + caps + motion + sparkle(330, 220, 0.8) + sparkle(70, 300, 0.6, "#8fc3ea")


def palette():
    """調色盤: a wooden artist's palette with a thumb hole and bright paint blobs, and a paintbrush."""
    board = (f'<path d="M60 230 Q40 120 160 80 Q290 46 350 140 Q380 210 330 262 Q300 290 260 270 Q230 254 214 286 '
             f'Q196 340 130 336 Q76 330 60 230 Z" fill="#f1d3a6" {LINE}/>'
             f'<ellipse cx="250" cy="226" rx="24" ry="20" fill="#fdf6ea" {LINE}/>'
             '<path d="M90 160 Q120 110 170 100" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>')
    blobs = ""
    for x, y, c in [(112, 210, "#e8504a"), (130, 150, "#ffd36b"), (190, 120, "#7cc36c"), (256, 110, "#5b93d3"),
                    (310, 160, "#b9a3e8"), (130, 280, "#f48fb1"), (180, 228, "#ffffff")]:
        blobs += (f'<path d="M{x - 20} {y} Q{x - 22} {y - 20} {x} {y - 20} Q{x + 24} {y - 22} {x + 22} {y + 2} Q{x + 18} {y + 22} {x - 2} {y + 18} Q{x - 20} {y + 18} {x - 20} {y} Z" fill="{c}" {THIN}/>'
                  f'<circle cx="{x - 6}" cy="{y - 8}" r="4" fill="#fff" opacity=".7"/>')
    brush = (f'<g transform="translate(300,300) rotate(-50)">'
             f'<rect x="-10" y="-20" width="20" height="120" rx="8" fill="#c97a4a" {THIN}/>'
             f'<rect x="-12" y="-44" width="24" height="28" rx="3" fill="#c7ccd6" {THIN}/>'
             f'<path d="M-12 -44 Q-14 -76 0 -92 Q14 -76 12 -44 Z" fill="#5b93d3" {THIN}/></g>')
    return shadow(200, 344, 150, 9) + board + blobs + brush + sparkle(352, 60, 0.8)


def library():
    """圖書館: tall shelves full of colourful books behind a reading table where two children read open books."""
    sign = (f'<rect x="120" y="22" width="160" height="40" rx="10" fill="#8fc3ea" {LINE}/>'
            f'<path d="M150 42 q14 -10 28 0 q14 10 28 0 M216 34 h44 M216 48 h34" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    shelves = ""
    cols = ["#e8504a", "#5b93d3", "#7cc36c", "#ffd36b", "#b9a3e8", "#f48fb1", "#f6a85b", "#8fc3ea"]
    for x0 in (26, 206):
        shelves += f'<rect x="{x0}" y="70" width="168" height="230" rx="8" fill="#c99a72" {LINE}/>'
        for r in range(3):
            y0 = 84 + r * 70
            shelves += f'<rect x="{x0 + 10}" y="{y0}" width="148" height="58" fill="#8a5f3e"/>'
            x = x0 + 14
            k = 0
            while x < x0 + 150:
                w = 14 + (k * 5 + r * 3 + x0) % 9
                h = 44 + (k * 7 + r) % 12
                c = cols[(k + r * 3 + x0 // 10) % len(cols)]
                shelves += f'<rect x="{x}" y="{y0 + 58 - h}" width="{w}" height="{h}" rx="2" fill="{c}" stroke="{INK}" stroke-width="2.5"/>'
                x += w + 2
                k += 1
    table = (f'<rect x="20" y="300" width="360" height="22" rx="6" fill="#e0b07a" {LINE}/>'
             f'<rect x="44" y="320" width="16" height="50" fill="#c99a72" {THIN}/><rect x="340" y="320" width="16" height="50" fill="#c99a72" {THIN}/>')
    kids = ""
    for cx, hair, book in [(120, HAIR, "#f48fb1"), (280, "#8a5a3c", "#7cc36c")]:
        kids += (f'<path d="M{cx - 46} 300 Q{cx - 46} 256 {cx} 254 Q{cx + 46} 256 {cx + 46} 300 Z" fill="{"#f6c453" if cx < 200 else "#a9dcc8"}" {LINE}/>'
                 f'<circle cx="{cx}" cy="216" r="40" fill="{SKIN}" {LINE}/>'
                 f'<path d="M{cx - 40} 214 Q{cx - 44} 172 {cx} 172 Q{cx + 44} 172 {cx + 40} 214 Q{cx + 20} 194 {cx} 196 Q{cx - 22} 194 {cx - 40} 214 Z" fill="{hair}" {THIN}/>'
                 f'<path d="M{cx - 16} 222 q6 5 12 0 M{cx + 4} 222 q6 5 12 0" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>'
                 f'<ellipse cx="{cx - 22}" cy="236" rx="8" ry="5" fill="{BLUSH}" opacity=".75"/><ellipse cx="{cx + 22}" cy="236" rx="8" ry="5" fill="{BLUSH}" opacity=".75"/>'
                 f'<path d="M{cx - 50} 298 L{cx} 276 L{cx + 50} 298 L{cx + 50} 306 L{cx} 290 L{cx - 50} 306 Z" fill="{book}" {THIN}/>'
                 f'<path d="M{cx - 44} 294 L{cx} 272 L{cx + 44} 294 L{cx} 288 Z" fill="#ffffff" {THIN}/>')
    return shadow(200, 372, 180, 8) + shelves + sign + kids + table


def groundhog():
    """土撥鼠: a chubby brown groundhog popping up out of its burrow in the grass, paws together."""
    grass = f'<path d="M10 300 Q200 270 390 300 V372 H10 Z" fill="#9fd08a" {LINE}/>'
    tufts = '<path d="M40 300 l8 -20 l6 18 M340 296 l8 -20 l6 18 M300 330 l6 -16 l6 14 M70 340 l6 -16 l6 14" fill="none" stroke="#6fae5e" stroke-width="4" stroke-linecap="round"/>'
    hole = (f'<ellipse cx="200" cy="312" rx="120" ry="34" fill="#7a5038" {LINE}/>'
            f'<path d="M80 312 Q86 284 130 286 M270 286 Q314 284 320 312" fill="none" stroke="#b8865a" stroke-width="16" stroke-linecap="round"/>'
            '<circle cx="76" cy="300" r="10" fill="#b8865a"/><circle cx="326" cy="300" r="10" fill="#b8865a"/>')
    body = (f'<path d="M110 316 Q100 170 200 140 Q300 170 290 316 Z" fill="#b5835a" {LINE}/>'
            f'<path d="M150 316 Q150 220 200 214 Q250 220 250 316 Z" fill="#e3c29a"/>')
    head = (f'<ellipse cx="200" cy="128" rx="76" ry="64" fill="#b5835a" {LINE}/>'
            f'<circle cx="134" cy="84" r="16" fill="#b5835a" {LINE}/><circle cx="266" cy="84" r="16" fill="#b5835a" {LINE}/>'
            '<circle cx="134" cy="84" r="7" fill="#8a5f3e"/><circle cx="266" cy="84" r="7" fill="#8a5f3e"/>'
            f'<ellipse cx="200" cy="152" rx="38" ry="28" fill="#e3c29a" {THIN}/>'
            f'<ellipse cx="200" cy="138" rx="11" ry="8" fill="{EYE}"/>'
            f'<rect x="190" y="160" width="20" height="16" rx="3" fill="#ffffff" {THIN}/><path d="M200 160 v16" stroke="{INK}" stroke-width="2.5"/>'
            f'<ellipse cx="168" cy="112" rx="8" ry="9.5" fill="{EYE}"/><circle cx="171" cy="108" r="3" fill="#fff"/>'
            f'<ellipse cx="232" cy="112" rx="8" ry="9.5" fill="{EYE}"/><circle cx="235" cy="108" r="3" fill="#fff"/>'
            f'<ellipse cx="148" cy="142" rx="11" ry="7" fill="{BLUSH}" opacity=".75"/><ellipse cx="252" cy="142" rx="11" ry="7" fill="{BLUSH}" opacity=".75"/>')
    paws = (f'<ellipse cx="180" cy="234" rx="18" ry="22" fill="#8a5f3e" {THIN}/><ellipse cx="220" cy="234" rx="18" ry="22" fill="#8a5f3e" {THIN}/>')
    return grass + tufts + hole + body + paws + head + sparkle(330, 80, 0.8) + sparkle(70, 120, 0.6, "#8fc3ea")


def _bust(cx=200, shirt="#8fc3ea", hair=HAIR, cap=True):
    """Shoulders and head of a child; head centre is (cx, 170)."""
    return (f'<path d="M{cx - 120} 380 Q{cx - 116} 290 {cx} 284 Q{cx + 116} 290 {cx + 120} 380 Z" fill="{shirt}" {LINE}/>'
            f'<rect x="{cx - 22}" y="246" width="44" height="44" rx="12" fill="{SKIN}" {THIN}/>'
            f'<ellipse cx="{cx - 88}" cy="182" rx="16" ry="22" fill="{SKIN}" {LINE}/><ellipse cx="{cx + 88}" cy="182" rx="16" ry="22" fill="{SKIN}" {LINE}/>'
            + _head(cx, 170, 1.45, hair, cap))


def headscarf():
    """頭巾: a smiling child wearing a red polka-dot bandana tied at the back, its knot and tails showing."""
    tails = (f'<path d="M286 120 Q340 110 352 160 Q326 158 306 140 Z" fill="#e8504a" {LINE}/>'
             f'<path d="M286 128 Q330 150 324 206 Q300 184 296 150 Z" fill="#d9443e" {LINE}/>'
             f'<circle cx="292" cy="126" r="16" fill="#e8504a" {LINE}/>')
    bust = _bust(200, "#ffd36b", HAIR, cap=False)
    hair_side = (f'<path d="M114 172 Q108 132 126 118 L134 182 Z M286 172 Q292 132 274 118 L266 182 Z" fill="{HAIR}" {THIN}/>')
    scarf = (f'<path d="M108 150 Q104 70 200 68 Q296 70 292 150 Q260 128 200 128 Q140 128 108 150 Z" fill="#e8504a" {LINE}/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="7" fill="#ffffff"/>' for x, y in [(150, 100), (196, 88), (244, 100), (172, 120), (224, 118), (270, 124), (130, 128)]))
    return shadow(200, 380, 120, 6) + tails + bust + hair_side + scarf + sparkle(70, 80, 0.8) + sparkle(350, 250, 0.6, "#f48f9b")


def headlamp():
    """頭燈: a child with a headlamp strapped round the forehead, a bright yellow beam shining forward."""
    beam = '<path d="M224 104 L400 20 L400 200 Z" fill="#fff3a8" opacity=".85"/>'
    bust = _bust(170, "#7cc36c", HAIR, cap=True)
    strap = (f'<path d="M84 132 Q170 104 256 132" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
             '<path d="M84 132 Q170 104 256 132" fill="none" stroke="#5b93d3" stroke-width="12" stroke-linecap="round"/>')
    lamp = (f'<rect x="140" y="84" width="64" height="52" rx="14" fill="#3d3a44" {LINE}/>'
            f'<circle cx="172" cy="110" r="20" fill="#ffe8a3" {THIN}/><circle cx="172" cy="110" r="10" fill="#ffffff"/>')
    rays = (f'<path d="M226 92 L270 72 M228 112 L282 112 M226 132 L270 150" stroke="#ffd36b" stroke-width="7" stroke-linecap="round"/>')
    return beam + shadow(170, 380, 120, 6) + bust + strap + lamp + rays + sparkle(350, 110, 0.9) + sparkle(320, 260, 0.6)


def _pin(x, y, c, s=1.0, ang=0):
    return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
            f'<path d="M0 0 L0 22" stroke="#9aa0ad" stroke-width="4" stroke-linecap="round"/>'
            f'<rect x="-12" y="-12" width="24" height="14" rx="5" fill="{c}" {THIN}/>'
            f'<rect x="-7" y="-34" width="14" height="24" rx="4" fill="{c}" {THIN}/>'
            f'<ellipse cx="0" cy="-36" rx="16" ry="7" fill="{c}" {THIN}/>'
            '<path d="M-3 -30 v16" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>')


def thumbtack():
    """圖釘: a cork board with notes held by colourful push pins, and a big push pin in front."""
    board = (f'<rect x="30" y="40" width="340" height="270" rx="14" fill="#c99a72" {LINE}/>'
             f'<rect x="46" y="56" width="308" height="238" rx="6" fill="#e3b985" {THIN}/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="2.5" fill="#c4935f"/>' for x, y in [(70, 80), (120, 270), (300, 90), (330, 260), (200, 280), (90, 180), (310, 180)]))
    notes = (f'<rect x="70" y="84" width="104" height="100" fill="#fff3a8" {THIN} transform="rotate(-6 122 134)"/>'
             '<path d="M86 124 h66 M88 146 h50" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round" transform="rotate(-6 122 134)"/>'
             f'<rect x="210" y="80" width="110" height="90" fill="#cfeaff" {THIN} transform="rotate(5 265 125)"/>'
             '<circle cx="250" cy="124" r="16" fill="#ffd36b" transform="rotate(5 265 125)"/><path d="M226 158 l24 -22 l18 16 l16 -12 l20 18" fill="none" stroke="#7cc36c" stroke-width="5" transform="rotate(5 265 125)"/>'
             f'<rect x="96" y="196" width="100" height="80" fill="#ffd1dc" {THIN} transform="rotate(4 146 236)"/>'
             '<path d="M146 248 c-14 -18 -34 -2 -18 14 l18 16 l18 -16 c16 -16 -4 -32 -18 -14z" fill="#f48f9b" transform="rotate(4 146 236)"/>')
    pins = _pin(118, 96, "#e8504a", 0.9) + _pin(266, 92, "#5b93d3", 0.9) + _pin(146, 212, "#7cc36c", 0.9)
    big = _pin(296, 300, "#ffd36b", 2.0, 24)
    return shadow(200, 318, 170, 8) + board + notes + pins + shadow(290, 350, 40, 8) + big + sparkle(360, 40, 0.7)


def balance_scale():
    """天平: a two-pan balance scale tipped down on the side with three apples, a small cube on the other."""
    base = (f'<path d="M130 360 Q130 334 200 334 Q270 334 270 360 Z" fill="#e8b84f" {LINE}/>'
            f'<rect x="190" y="110" width="20" height="230" rx="6" fill="#f6c453" {LINE}/>'
            f'<circle cx="200" cy="104" r="16" fill="#f6c453" {LINE}/>')
    ang = 12
    lx, ly = 200 - 140 * math.cos(math.radians(ang)), 104 + 140 * math.sin(math.radians(ang))
    rx, ry = 200 + 140 * math.cos(math.radians(ang)), 104 - 140 * math.sin(math.radians(ang))
    beam = (f'<path d="M{lx:.1f} {ly:.1f} L{rx:.1f} {ry:.1f}" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
            f'<path d="M{lx:.1f} {ly:.1f} L{rx:.1f} {ry:.1f}" stroke="#f6c453" stroke-width="10" stroke-linecap="round"/>'
            f'<circle cx="200" cy="104" r="7" fill="#e8b84f" {THIN}/>')

    def pan(x, y, drop, items):
        py = y + drop
        return (f'<path d="M{x} {y} L{x - 54} {py} M{x} {y} L{x + 54} {py}" stroke="{INK}" stroke-width="3.5"/>'
                + items +
                f'<path d="M{x - 64} {py} Q{x} {py + 44} {x + 64} {py} Z" fill="#f6c453" {LINE}/>')
    apples = ""
    for ax, ay in [(lx - 28, ly + 98), (lx + 26, ly + 98), (lx, ly + 72)]:
        apples += (f'<path d="M{ax:.1f} {ay - 14:.1f} c-26 -12 -34 20 -20 32 c8 8 14 6 20 4 c6 2 12 4 20 -4 c14 -12 6 -44 -20 -32 z" fill="#ec5b56" {THIN}/>'
                   f'<path d="M{ax:.1f} {ay - 14:.1f} l2 -10" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
                   f'<path d="M{ax + 2:.1f} {ay - 20:.1f} q10 -6 14 0 q-8 6 -14 0z" fill="#7cc36c"/>')
    cube = f'<rect x="{rx - 18:.1f}" y="{ry + 80:.1f}" width="36" height="30" rx="4" fill="#8fc3ea" {THIN}/>'
    return (shadow(200, 364, 90, 8) + base + pan(lx, ly, 112, apples) + pan(rx, ry, 112, cube) + beam
            + sparkle(80, 60, 0.8) + sparkle(340, 330, 0.6, "#8fc3ea"))


def bathroom_scale():
    """體重計: a flat bathroom scale with a big round dial and needle, two bare feet standing on it, toes forward."""
    top = f'<path d="M78 180 L322 180 L364 318 Q364 334 348 334 H52 Q36 334 36 318 Z" fill="#cfeaff" {LINE}/>'
    side = f'<path d="M36 318 Q36 352 56 352 H344 Q364 352 364 318" fill="#9fc8ea" {LINE}/>'
    mat = '<path d="M96 192 L304 192 L326 256 H74 Z" fill="#e6f4ff"/>'
    dial = (f'<path d="M136 322 A64 54 0 0 1 264 322 Z" fill="#ffffff" {LINE}/>'
            + "".join(f'<path d="M{200 + 54 * math.cos(math.radians(a)):.1f} {322 - 46 * math.sin(math.radians(a)):.1f} L{200 + 42 * math.cos(math.radians(a)):.1f} {322 - 36 * math.sin(math.radians(a)):.1f}" stroke="{INK}" stroke-width="3"/>'
                      for a in range(20, 170, 20))
            + '<path d="M200 322 L234 288" stroke="#e8504a" stroke-width="5" stroke-linecap="round"/>'
            f'<circle cx="200" cy="322" r="6" fill="{EYE}"/>')

    def foot(x, s):
        toes = "".join(f'<ellipse cx="{x + s * dx}" cy="{252 + dy}" rx="{r}" ry="{r * 1.1:.1f}" fill="{SKIN}" {THIN}/>'
                       for dx, dy, r in [(-16, 2, 11), (2, 0, 8.5), (16, -3, 7.5), (28, -8, 6.5), (37, -15, 5.5)])
        return (f'<path d="M{x - s * 26} 150 Q{x - s * 34} 200 {x - s * 28} 236 Q{x - s * 20} 260 {x + s * 6} 256 '
                f'Q{x + s * 40} 252 {x + s * 40} 226 Q{x + s * 40} 180 {x + s * 26} 150 Z" fill="{SKIN}" {LINE}/>' + toes)
    legs = (f'<rect x="120" y="0" width="48" height="170" rx="20" fill="{SKIN}" {LINE}/>'
            f'<rect x="232" y="0" width="48" height="170" rx="20" fill="{SKIN}" {LINE}/>'
            f'<path d="M110 0 H178 V60 H110 Z M222 0 H290 V60 H222 Z" fill="#5b93d3" {THIN}/>')
    return shadow(200, 356, 176, 8) + side + top + mat + legs + foot(146, -1) + foot(254, 1) + dial


def macaroni():
    """通心粉: a bowl heaped with big curved elbow macaroni tubes, their holes showing, with a fork."""
    bowl = (f'<path d="M44 210 Q56 326 200 342 Q344 326 356 210 Z" fill="#8fc3ea" {LINE}/>'
            '<path d="M78 262 Q200 292 322 262" fill="none" stroke="#fff" stroke-width="6" opacity=".7"/>'
            f'<ellipse cx="200" cy="342" rx="70" ry="12" fill="#6fa9d8" {THIN}/>'
            f'<ellipse cx="200" cy="210" rx="156" ry="46" fill="#e6f4ff" {LINE}/>')

    def elbow(x, y, a, s=1.0):
        return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})">'
                f'<path d="M-30 0 A30 30 0 0 1 0 -30 L0 -6 A6 6 0 0 0 -6 0 Z" fill="#ffd877" {LINE}/>'
                f'<path d="M-30 0 A30 30 0 0 1 0 -30" fill="none" stroke="#fff" stroke-width="0"/>'
                f'<ellipse cx="-18" cy="0" rx="12" ry="7" fill="#ffd877" {THIN}/><ellipse cx="-18" cy="0" rx="6" ry="3.5" fill="#d99a3a"/>'
                f'<ellipse cx="0" cy="-18" rx="7" ry="12" fill="#ffd877" {THIN}/><ellipse cx="0" cy="-18" rx="3.5" ry="6" fill="#d99a3a"/>'
                '<path d="M-22 -12 q6 -8 14 -10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>'
                '<path d="M-26 -6 q2 -6 6 -10 M-14 -24 q6 -4 10 -4" fill="none" stroke="#e8b84f" stroke-width="3" stroke-linecap="round"/></g>')
    pieces = ""
    for x, y, a in [(100, 212, 20), (150, 206, -60), (214, 214, 40), (282, 210, 120), (316, 220, 200), (126, 178, 150), (184, 172, 10),
                    (248, 178, -90), (296, 176, 70), (156, 142, 80), (222, 140, 190), (190, 112, -30), (262, 130, 30)]:
        pieces += elbow(x, y, a, 1.25)
    fork = (f'<g transform="translate(330,104) rotate(36)">'
            f'<rect x="-8" y="0" width="16" height="110" rx="7" fill="#dfe4ea" {THIN}/>'
            f'<path d="M-18 -50 V-14 Q-18 6 0 6 Q18 6 18 -14 V-50" fill="#dfe4ea" {THIN}/>'
            f'<path d="M-6 -50 V-16 M6 -50 V-16" stroke="{INK}" stroke-width="3"/></g>')
    return shadow(200, 350, 140, 9) + bowl + pieces + fork + sparkle(62, 100, 0.8)


def footbridge():
    """天橋: a pedestrian overpass with stairs at both ends spanning a road with cars, a person walking across."""
    road = (f'<rect x="0" y="292" width="400" height="80" fill="#8a8f9c" {THIN}/>'
            + "".join(f'<rect x="{x}" y="328" width="34" height="8" rx="3" fill="#fff"/>' for x in range(10, 400, 60)))
    cars = ""
    for x, y, c, fl in [(70, 300, "#e8504a", 1), (250, 330, "#5b93d3", -1)]:
        cars += (f'<g transform="translate({x},{y}) scale({fl},1)">'
                 f'<path d="M-50 30 V12 Q-50 2 -40 2 H-24 L-10 -16 H22 L36 2 H44 Q52 2 52 12 V30 Z" fill="{c}" {THIN}/>'
                 '<path d="M-18 0 L-8 -12 H6 V0 Z M12 0 V-12 H20 L30 0 Z" fill="#cfeaff"/>'
                 f'<circle cx="-28" cy="32" r="10" fill="#3d3a44" {THIN}/><circle cx="30" cy="32" r="10" fill="#3d3a44" {THIN}/></g>')
    deck = (f'<rect x="90" y="150" width="220" height="30" rx="6" fill="#a9dcc8" {LINE}/>'
            f'<rect x="96" y="176" width="20" height="120" fill="#c7ccd6" {THIN}/><rect x="284" y="176" width="20" height="120" fill="#c7ccd6" {THIN}/>')
    rail = (f'<path d="M90 112 H310" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
            '<path d="M90 112 H310" stroke="#7cc36c" stroke-width="6" stroke-linecap="round"/>'
            + "".join(f'<path d="M{x} 114 V150" stroke="{INK}" stroke-width="4"/>' for x in range(100, 312, 20)))

    def stairs(x0, dirn):
        pts = [f"M{x0} 150"]
        x, y = x0, 150
        for _ in range(7):
            x += dirn * 12
            pts.append(f"L{x} {y}")
            y += 20
            pts.append(f"L{x} {y}")
        pts.append(f"L{x + dirn * 12} {y} L{x + dirn * 12} {y + 8} L{x0} 190 Z")
        rail_d = f"M{x0} 112 L{x + dirn * 12} {y - 30}"
        return (f'<path d="{" ".join(pts)}" fill="#dfe4ea" {THIN}/>'
                + _outlined(rail_d, "#7cc36c", 6))
    st = stairs(90, -1) + stairs(310, 1)
    person = (f'<g transform="translate(200,150)">'
              f'<path d="M-6 -10 L-16 0 M6 -10 L14 0" stroke="#5f6475" stroke-width="7" stroke-linecap="round"/>'
              f'<rect x="-12" y="-46" width="24" height="38" rx="8" fill="#ffd36b" {THIN}/>'
              f'<circle cx="0" cy="-60" r="14" fill="{SKIN}" {THIN}/><path d="M-14 -62 Q-12 -78 0 -76 Q14 -76 14 -62 Q4 -70 -14 -62 Z" fill="{HAIR}"/></g>')
    return road + cars + st + deck + rail + person + sparkle(350, 60, 0.8) + sparkle(50, 70, 0.6, "#8fc3ea")


def antenna():
    """天線: a rooftop TV antenna — a mast with rows of rods — on a house roof, sending signal waves."""
    house = (f'<rect x="80" y="270" width="240" height="100" fill="#fff3d0" {LINE}/>'
             f'<path d="M40 280 L200 180 L360 280 Z" fill="#ec8a5a" {LINE}/>'
             '<path d="M90 262 L200 194 L310 262" fill="none" stroke="#f6b08a" stroke-width="6"/>'
             f'<rect x="120" y="300" width="56" height="50" rx="4" fill="#cfeaff" {THIN}/><path d="M148 300 v50 M120 325 h56" stroke="{INK}" stroke-width="3"/>'
             f'<rect x="226" y="300" width="50" height="70" rx="4" fill="#c99a72" {THIN}/>')
    mast = f'<rect x="196" y="40" width="10" height="164" rx="3" fill="#9aa0ad" {THIN}/>'
    rods = ""
    for y, w in [(60, 50), (88, 76), (116, 100), (144, 120)]:
        rods += f'<rect x="{201 - w}" y="{y}" width="{2 * w}" height="9" rx="4" fill="#c7ccd6" {THIN}/>'
    boom = f'<rect x="150" y="160" width="102" height="10" rx="4" fill="#9aa0ad" {THIN}/>'
    waves = ""
    for side in (-1, 1):
        for r in (30, 54):
            x = 201 + side * (130 + r * 0.3)
            waves += f'<path d="M{x} {90 - r / 2} q{side * r * 0.5} {r / 2} 0 {r}" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>'
    return shadow(200, 372, 140, 6) + house + mast + rods + boom + waves + sparkle(60, 60, 0.8) + sparkle(352, 200, 0.6)


def pavilion():
    """亭子: a small Chinese pavilion with an upturned tiled roof, red pillars and a stone base, among trees."""
    trees = (f'<circle cx="46" cy="250" r="40" fill="#8fd07d" {THIN}/><circle cx="356" cy="246" r="42" fill="#8fd07d" {THIN}/>'
             f'<rect x="40" y="280" width="12" height="60" fill="#b5835a" {THIN}/><rect x="350" y="280" width="12" height="60" fill="#b5835a" {THIN}/>')
    base = (f'<rect x="70" y="310" width="260" height="34" rx="4" fill="#d6d0c4" {LINE}/>'
            f'<path d="M150 344 h100 v12 h-100 z M136 356 h128 v12 h-128 z" fill="#e4ddd3" {THIN}/>')
    pillars = "".join(f'<rect x="{x}" y="174" width="22" height="138" rx="4" fill="#e8504a" {LINE}/>' for x in (100, 278))
    pillars += "".join(f'<rect x="{x}" y="174" width="18" height="138" rx="4" fill="#c9403a" {THIN}/>' for x in (160, 222))
    bench = f'<rect x="100" y="260" width="200" height="14" rx="4" fill="#b5835a" {THIN}/>'
    beam = f'<rect x="88" y="160" width="224" height="24" rx="4" fill="#7cc36c" {LINE}/>'
    roof = (f'<path d="M20 150 Q60 162 100 130 Q150 86 200 50 Q250 86 300 130 Q340 162 380 150 Q360 176 320 172 H80 Q40 176 20 150 Z" fill="#3f8f7a" {LINE}/>'
            + "".join(f'<path d="M{200 + k * 24} {64 + abs(k) * 12} Q{200 + k * 34} {120 + abs(k) * 6} {200 + k * 42} 166" fill="none" stroke="#2c6f5e" stroke-width="4"/>' for k in (-4, -3, -2, -1, 0, 1, 2, 3, 4))
            + f'<circle cx="200" cy="44" r="12" fill="#f6c453" {THIN}/>')
    return shadow(200, 368, 170, 6) + trees + base + bench + pillars + beam + roof + sparkle(70, 70, 0.8) + sparkle(340, 80, 0.6)


def tempura_fishcake():
    """甜不辣: flat golden fried fishcake slabs on bamboo skewers in a paper bowl, smothered in thick sweet red-brown sauce."""
    bowl = (f'<path d="M40 226 L360 226 L326 336 Q322 346 310 346 H90 Q78 346 74 336 Z" fill="#fffaf0" {LINE}/>'
            '<path d="M64 270 H336" stroke="#e8504a" stroke-width="6" stroke-dasharray="20 12"/>'
            '<path d="M76 300 H324" stroke="#e8504a" stroke-width="6" stroke-dasharray="20 12" stroke-dashoffset="16"/>')
    items = ""
    for x0, ang, shapes in [(118, -16, ("slab", "slab", "tri")), (200, -2, ("slab", "slab", "slab")), (284, 14, ("tri", "slab", "slab"))]:
        g = (f'<g transform="translate({x0},230) rotate({ang})">'
             f'<rect x="-5" y="-214" width="10" height="230" rx="4" fill="#e0b07a" {THIN}/>')
        for i, k in enumerate(shapes):
            y = -44 - i * 56
            if k == "slab":
                g += f'<path d="M-38 {y - 18} Q-40 {y - 24} -32 {y - 24} H32 Q40 {y - 24} 38 {y - 16} L34 {y + 18} Q32 {y + 24} 26 {y + 24} H-30 Q-38 {y + 24} -36 {y + 16} Z" fill="#eab36a" {LINE}/>'
            else:
                g += f'<path d="M-34 {y + 22} L-4 {y - 28} Q0 {y - 32} 4 {y - 28} L34 {y + 22} Q0 {y + 30} -34 {y + 22} Z" fill="#f0c27a" {LINE}/>'
            g += "".join(f'<circle cx="{dx}" cy="{y + dy}" r="2.6" fill="#c98a3a"/>' for dx, dy in [(-20, 8), (14, 12), (-4, 16), (22, -4)])
            g += f'<path d="M-30 {y - 14} q14 10 30 2 q16 -8 30 4 l0 6 q-16 -6 -30 2 q-18 8 -30 -4 z" fill="#b5402f" opacity=".9"/>'
            g += f'<path d="M-18 {y - 16} q8 -3 16 -1" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>'
        items += g + '</g>'
    sauce = (f'<path d="M52 232 Q90 250 120 238 Q160 262 200 240 Q244 262 282 238 Q320 252 350 232 V226 H52 Z" fill="#b5402f" {THIN}/>'
             '<path d="M110 244 q0 14 6 18 q6 -4 4 -18 M250 246 q0 16 6 20 q6 -4 4 -20" fill="#b5402f"/>'
             '<path d="M90 238 q20 4 40 0" fill="none" stroke="#e98a7a" stroke-width="4" stroke-linecap="round"/>')
    return shadow(200, 352, 140, 9) + items + bowl + sauce + sparkle(356, 90, 0.8)


def pitcher():
    """投手: a baseball pitcher on the mound mid-throw, leg kicked up, glove forward and the ball flying."""
    mound = f'<ellipse cx="190" cy="352" rx="150" ry="24" fill="#d9a877" {LINE}/>'
    plate = f'<rect x="168" y="342" width="44" height="10" rx="2" fill="#fff" {THIN}/>'
    # back leg (standing)
    leg_back = (_outlined("M206 240 L230 300 L222 342", "#ffffff", 26)
                + f'<path d="M206 346 H246 Q252 334 236 330 H214 Z" fill="#3d3a44" {THIN}/>')
    leg_front = (_outlined("M180 240 L128 252 L110 300", "#ffffff", 26)
                 + f'<path d="M92 306 L122 296 Q124 312 110 316 L92 318 Z" fill="#3d3a44" {THIN}/>')
    socks = '<path d="M226 300 L222 334" stroke="#e8504a" stroke-width="14"/>'
    body = (f'<path d="M168 150 Q200 136 232 152 L226 250 H172 Z" fill="#ffffff" {LINE}/>'
            '<path d="M200 156 V246" stroke="#c9ccd6" stroke-width="3" stroke-dasharray="6 6"/>'
            f'<path d="M172 236 H228" stroke="#5b93d3" stroke-width="8"/>'
            f'<path d="M186 182 l8 -6 l0 22 M210 178 h14 l-10 22" fill="none" stroke="#e8504a" stroke-width="5" stroke-linecap="round"/>')
    arm_throw = _outlined("M226 166 L278 132 L320 92", "#ffffff", 22) + f'<circle cx="322" cy="88" r="13" fill="{SKIN}" {LINE}/>'
    arm_glove = (_outlined("M172 168 L120 180", "#ffffff", 22)
                 + f'<path d="M86 160 Q78 186 96 204 Q120 212 128 188 Q132 162 110 156 Z" fill="#b5835a" {LINE}/>'
                 '<path d="M98 172 q8 8 20 4" fill="none" stroke="#8a5f3e" stroke-width="3"/>')
    head = (f'<circle cx="202" cy="112" r="38" fill="{SKIN}" {LINE}/>'
            f'<path d="M164 108 Q162 68 202 68 Q242 68 240 104 Z" fill="#5b93d3" {LINE}/>'
            f'<path d="M232 100 Q266 100 268 112 Q248 114 236 108 Z" fill="#5b93d3" {LINE}/>'
            f'<ellipse cx="214" cy="116" rx="6" ry="7.5" fill="{EYE}"/><circle cx="216" cy="113" r="2.4" fill="#fff"/>'
            f'<ellipse cx="226" cy="130" rx="9" ry="5" fill="{BLUSH}" opacity=".75"/>'
            f'<path d="M212 134 q8 4 14 -2" fill="none" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>')
    ball = (f'<circle cx="356" cy="56" r="18" fill="#ffffff" {LINE}/>'
            '<path d="M346 44 q8 12 0 24 M366 44 q-8 12 0 24" fill="none" stroke="#e8504a" stroke-width="3"/>'
            f'<path d="M318 70 h-26 M322 54 h-20" stroke="{INK}" stroke-width="4" stroke-linecap="round" opacity=".5"/>')
    return mound + plate + leg_back + socks + leg_front + body + arm_glove + arm_throw + head + ball


def longhorn_beetle():
    """天牛: a glossy black beetle with white spots and very long striped antennae curving back."""
    legs = ""
    for side in (-1, 1):
        for y, dx, dy in [(196, 70, -30), (236, 78, 6), (276, 70, 44)]:
            legs += _outlined(f"M{200 + side * 34} {y} L{200 + side * dx} {y + dy * 0.4} L{200 + side * (dx + 18)} {y + dy}", "#3d3a44", 6)
    ant = ""
    for side in (-1, 1):
        pts = [(200 + side * 16, 108), (200 + side * 50, 56), (200 + side * 110, 40), (200 + side * 156, 90), (200 + side * 172, 190),
               (200 + side * 166, 290), (200 + side * 150, 370)]
        d = _smooth(pts)
        ant += (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>'
                f'<path d="{d}" fill="none" stroke="#3d3a44" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
                f'<path d="{d}" fill="none" stroke="#e6eef5" stroke-width="10" stroke-dasharray="14 18" stroke-linejoin="round"/>')
    body = (f'<path d="M200 166 Q248 170 250 230 Q252 330 200 348 Q148 330 150 230 Q152 170 200 166 Z" fill="#2f2c36" {LINE}/>'
            '<path d="M200 170 V344" stroke="#5a5664" stroke-width="3"/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f4f8ff"/>' for x, y, r in
                      [(176, 204, 7), (224, 210, 6), (170, 250, 6), (228, 248, 8), (182, 286, 7), (220, 292, 6), (190, 324, 5), (212, 318, 5)])
            + '<path d="M168 190 Q164 230 170 260" fill="none" stroke="#6a6676" stroke-width="5" stroke-linecap="round"/>')
    thorax = f'<ellipse cx="200" cy="150" rx="34" ry="26" fill="#2f2c36" {LINE}/>'
    head = (f'<ellipse cx="200" cy="118" rx="24" ry="20" fill="#2f2c36" {LINE}/>'
            '<circle cx="190" cy="114" r="5" fill="#fff"/><circle cx="210" cy="114" r="5" fill="#fff"/>'
            f'<circle cx="191" cy="115" r="2.5" fill="{EYE}"/><circle cx="211" cy="115" r="2.5" fill="{EYE}"/>')
    beetle = f'<g transform="translate(200,250) scale(1.2) translate(-200,-250)">{legs + body + thorax + head}</g>'
    return shadow(200, 366, 90, 8) + ant + beetle + sparkle(60, 50, 0.7)


# ---------- ㄋ ----------

def pacifier():
    """奶嘴: a baby's pacifier alone — butterfly-shaped shield with air holes, a ring handle and a rubber teat."""
    ring = _outlined("M200 100 m-56 0 a56 56 0 1 0 112 0 a56 56 0 1 0 -112 0", "#8fc3ea", 18)
    ring = (f'<circle cx="200" cy="106" r="62" fill="none" stroke="{INK}" stroke-width="30"/>'
            '<circle cx="200" cy="106" r="62" fill="none" stroke="#8fc3ea" stroke-width="20"/>'
            '<path d="M152 78 Q166 56 192 50" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>')
    hub = f'<rect x="176" y="158" width="48" height="40" rx="12" fill="#8fc3ea" {LINE}/>'
    shield = (f'<path d="M200 196 Q120 150 70 186 Q40 230 86 256 Q140 280 200 248 Q260 280 314 256 Q360 230 330 186 Q280 150 200 196 Z" fill="#f9b7c6" {LINE}/>'
              f'<ellipse cx="112" cy="218" rx="14" ry="10" fill="#fff" {THIN}/><ellipse cx="288" cy="218" rx="14" ry="10" fill="#fff" {THIN}/>'
              '<path d="M90 200 Q110 180 140 184" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>')
    teat = (f'<path d="M180 246 Q176 300 168 320 Q166 352 200 354 Q234 352 232 320 Q224 300 220 246 Z" fill="#fde9c8" opacity=".95" {LINE}/>'
            '<path d="M190 262 Q186 300 182 326" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>')
    return (shadow(200, 366, 120, 9) + f'<g transform="rotate(-30 200 210) translate(0 6)">{teat + shield + hub + ring}</g>'
            + sparkle(330, 70, 0.8) + sparkle(70, 316, 0.6, "#f48f9b"))


def space_heater():
    """暖爐: a small electric heater with glowing orange coils behind a grille, warm waves rising, on little feet."""
    glow = '<ellipse cx="200" cy="220" rx="170" ry="130" fill="#ffd9a8" opacity=".45"/>'
    body = (f'<rect x="70" y="100" width="260" height="230" rx="30" fill="#fffaf0" {LINE}/>'
            f'<rect x="96" y="128" width="208" height="160" rx="16" fill="#5a4436" {THIN}/>')
    coils = ""
    for y in (156, 196, 236, 270):
        d = f"M110 {y} " + " ".join(f"q8 -10 16 0" for _ in range(12))
        coils += (f'<path d="{d}" fill="none" stroke="#ff7a3c" stroke-width="9" stroke-linecap="round"/>'
                  f'<path d="{d}" fill="none" stroke="#ffd36b" stroke-width="3.5" stroke-linecap="round"/>')
    grille = "".join(f'<path d="M{x} 130 V286" stroke="#c7ccd6" stroke-width="4"/>' for x in range(116, 300, 26))
    knobs = (f'<circle cx="120" cy="308" r="10" fill="#ec5b56" {THIN}/><circle cx="280" cy="308" r="10" fill="#c7ccd6" {THIN}/>'
             f'<rect x="170" y="302" width="60" height="12" rx="6" fill="#e4ddd3" {THIN}/>')
    handle = f'<path d="M150 100 Q150 70 200 70 Q250 70 250 100" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>' \
             '<path d="M150 100 Q150 70 200 70 Q250 70 250 100" fill="none" stroke="#c7ccd6" stroke-width="8" stroke-linecap="round"/>'
    feet = f'<rect x="90" y="326" width="60" height="22" rx="8" fill="#c7ccd6" {THIN}/><rect x="250" y="326" width="60" height="22" rx="8" fill="#c7ccd6" {THIN}/>'
    waves = "".join(f'<path d="M{x} 62 q-12 -12 0 -24 q12 -12 0 -24" fill="none" stroke="#ff9a5c" stroke-width="6" stroke-linecap="round"/>' for x in (90, 310))
    waves += "".join(f'<path d="M{x} 220 q12 -12 0 -24 q-12 -12 0 -24" fill="none" stroke="#ff9a5c" stroke-width="6" stroke-linecap="round" opacity=".9"/>' for x in (40, 360))
    return glow + shadow(200, 352, 140, 8) + handle + feet + body + coils + grille + knobs + waves


def queen():
    """女王: a grown-up queen in a big gold crown and a purple robe with white fur trim, holding a sceptre, sitting on a red throne."""
    throne = (f'<path d="M82 360 V110 Q82 52 200 40 Q318 52 318 110 V360 Z" fill="#e8504a" {LINE}/>'
              f'<path d="M106 340 V120 Q106 76 200 66 Q294 76 294 120 V340 Z" fill="#c9403a" {THIN}/>'
              f'<circle cx="200" cy="52" r="12" fill="#f6c453" {THIN}/>'
              f'<rect x="60" y="250" width="40" height="110" rx="10" fill="#f6c453" {LINE}/><rect x="300" y="250" width="40" height="110" rx="10" fill="#f6c453" {LINE}/>')
    hair = "#7a4a30"
    robe = (f'<path d="M150 186 H250 L300 352 H100 Z" fill="#9b72cf" {LINE}/>'
            f'<path d="M184 190 H216 L224 352 H176 Z" fill="#c9b3ec" {THIN}/>'
            f'<path d="M100 352 H300 V364 H100 Z" fill="#ffffff" {THIN}/>'
            + "".join(f'<path d="M{x} 356 v5" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>' for x in range(116, 300, 24))
            + f'<path d="M140 188 Q200 220 260 188 L264 204 Q200 238 136 204 Z" fill="#ffffff" {THIN}/>')
    neck = f'<rect x="188" y="168" width="24" height="24" fill="{SKIN}" {THIN}/>'
    back_hair = f'<path d="M150 120 Q144 70 200 68 Q256 70 250 120 Q262 170 240 196 H160 Q138 170 150 120 Z" fill="{hair}" {LINE}/>'
    head = (f'<ellipse cx="200" cy="130" rx="42" ry="46" fill="{SKIN}" {LINE}/>'
            f'<path d="M158 126 Q162 84 200 84 Q238 84 242 126 Q232 104 200 104 Q168 104 158 126 Z" fill="{hair}" {THIN}/>'
            f'<path d="M178 132 q6 -5 12 0 M210 132 q6 -5 12 0" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>'
            f'<path d="M176 126 l-6 -4 M224 126 l6 -4" stroke="{EYE}" stroke-width="2.5" stroke-linecap="round"/>'
            f'<ellipse cx="174" cy="148" rx="9" ry="5.5" fill="{BLUSH}" opacity=".75"/><ellipse cx="226" cy="148" rx="9" ry="5.5" fill="{BLUSH}" opacity=".75"/>'
            '<path d="M192 154 q8 6 16 0" fill="#e8504a" stroke="#c9403a" stroke-width="2.5" stroke-linecap="round"/>'
            '<circle cx="158" cy="148" r="5" fill="#f6c453"/><circle cx="242" cy="148" r="5" fill="#f6c453"/>')
    crown = (f'<path d="M156 96 L150 36 L176 62 L200 22 L224 62 L250 36 L244 96 Z" fill="#f6c453" {LINE}/>'
             f'<rect x="154" y="86" width="92" height="14" rx="4" fill="#e8b84f" {THIN}/>'
             '<circle cx="200" cy="66" r="8" fill="#e8504a"/><circle cx="174" cy="78" r="5.5" fill="#5b93d3"/><circle cx="226" cy="78" r="5.5" fill="#5b93d3"/>'
             '<circle cx="150" cy="34" r="5" fill="#fff"/><circle cx="200" cy="20" r="5" fill="#fff"/><circle cx="250" cy="34" r="5" fill="#fff"/>')
    sceptre = (f'<path d="M286 320 L330 96" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
               '<path d="M286 320 L330 96" stroke="#f6c453" stroke-width="7" stroke-linecap="round"/>'
               f'<circle cx="332" cy="84" r="18" fill="#8fc3ea" {LINE}/><circle cx="326" cy="78" r="5" fill="#fff" opacity=".8"/>')
    hands = (_arm("M246 206 Q282 240 300 236", "#9b72cf", 22) + f'<circle cx="302" cy="232" r="13" fill="{SKIN}" {THIN}/>'
             + _arm("M154 206 Q130 250 170 278", "#9b72cf", 22) + f'<circle cx="174" cy="280" r="13" fill="{SKIN}" {THIN}/>')
    return (shadow(200, 366, 140, 6) + throne + back_hair + robe + neck + head + crown + sceptre + hands
            + sparkle(52, 70, 0.8) + sparkle(360, 180, 0.6))


def formula_milk():
    """奶粉: a tall tin of baby milk powder with a bottle-free label, its lid off, and a scoop of white powder on a heap."""
    tin = (f'<path d="M80 110 V330 Q80 352 170 352 Q260 352 260 330 V110 Z" fill="#cfeaff" {LINE}/>'
           f'<ellipse cx="170" cy="110" rx="90" ry="24" fill="#c7ccd6" {LINE}/>'
           f'<ellipse cx="170" cy="112" rx="74" ry="17" fill="#ffffff" {THIN}/>'
           '<path d="M104 126 Q170 96 236 124 Q200 112 170 116 Q136 114 104 126 Z" fill="#f4f1ec"/>'
           '<path d="M96 140 V320" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".55"/>'
           f'<path d="M80 168 Q170 190 260 168 V280 Q170 302 80 280 Z" fill="#ffffff" {THIN}/>')
    baby = (f'<circle cx="170" cy="222" r="34" fill="{SKIN}" {THIN}/>'
            f'<path d="M160 190 q10 -14 22 -2" fill="none" stroke="{HAIR}" stroke-width="4" stroke-linecap="round"/>'
            + face(170, 220, 0.6, eye_gap=20)
            + '<path d="M110 260 q30 10 60 0 q30 -10 60 0" fill="none" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round"/>'
            + '<path d="M112 184 h22 M206 184 h22" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>')
    lid = (f'<g transform="translate(320,150) rotate(70)"><ellipse cx="0" cy="0" rx="62" ry="20" fill="#5b93d3" {LINE}/>'
           f'<path d="M-62 0 V14 Q0 40 62 14 V0" fill="#4a7fc0" {LINE}/></g>')
    heap = (f'<path d="M222 352 Q250 300 300 304 Q350 306 372 352 Z" fill="#ffffff" {LINE}/>'
            '<circle cx="270" cy="330" r="3" fill="#e4ddd3"/><circle cx="320" cy="324" r="3" fill="#e4ddd3"/><circle cx="346" cy="340" r="3" fill="#e4ddd3"/>')
    scoop = (f'<path d="M282 300 L340 232" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
             '<path d="M282 300 L340 232" stroke="#ffd36b" stroke-width="9" stroke-linecap="round"/>'
             f'<path d="M250 296 Q252 340 290 336 Q318 330 312 296 Z" fill="#ffd36b" {LINE}/>'
             f'<path d="M248 298 Q264 276 282 284 Q300 274 314 296 Z" fill="#ffffff" {THIN}/>')
    return shadow(220, 358, 160, 8) + lid + tin + baby + heap + scoop + sparkle(54, 70, 0.8) + sparkle(360, 70, 0.6, "#8fc3ea")


ART = {
    "rice-cooker": rice_cooker,
    "hammock": hammock,
    "zoo": zoo,
    "douhua": douhua,
    "egg-crepe": egg_crepe,
    "guide-dog": guide_dog,
    "suspension-bridge": suspension_bridge,
    "rug": rug,
    "chandelier": chandelier,
    "air-pump": air_pump,
    "belly-button": belly_button,
    "utility-pole": utility_pole,
    "azalea": azalea,
    "typewriter": typewriter,
    "ribbon": ribbon,
    "escalator": escalator,
    "dice": dice,
    "guinea-pig": guinea_pig,
    "bulldozer": bulldozer,
    "spring": spring,
    "palette": palette,
    "library": library,
    "groundhog": groundhog,
    "headscarf": headscarf,
    "headlamp": headlamp,
    "thumbtack": thumbtack,
    "balance-scale": balance_scale,
    "bathroom-scale": bathroom_scale,
    "macaroni": macaroni,
    "footbridge": footbridge,
    "antenna": antenna,
    "pavilion": pavilion,
    "tempura-fishcake": tempura_fishcake,
    "pitcher": pitcher,
    "longhorn-beetle": longhorn_beetle,
    "pacifier": pacifier,
    "space-heater": space_heater,
    "queen": queen,
    "formula-milk": formula_milk,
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
