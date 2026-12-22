#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part ca.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_ca.py                  # every picture in this part
    python3 scripts/zhuyin_art_ca.py gold-bars        # one picture
    python3 scripts/zhuyin_art_ca.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401

HAIR = "#5a4436"


def _limb(d, w, col):
    """A thick brown-edged stroke: ink underneath, colour on top."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 8}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


def _head(cx, cy, r=56, hair=HAIR, mouth="smile", girl=False, ears=True):
    """A round child's head with hair; cx, cy is the centre."""
    s = r / 56
    o = []
    if girl:
        for side in (-1, 1):
            o.append(f'<circle cx="{cx + side * r * 1.05}" cy="{cy - r * 0.2}" r="{r * 0.34}" fill="{hair}" {THIN}/>')
    if ears:
        for side in (-1, 1):
            o.append(f'<ellipse cx="{cx + side * r}" cy="{cy + 6 * s}" rx="{11 * s}" ry="{15 * s}" fill="{SKIN}" {LINE}/>')
    o.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{r}" ry="{r * 0.97}" fill="{SKIN}" {LINE}/>')
    o.append(f'<path d="M{cx - r} {cy + 4 * s} Q{cx - r * 1.08} {cy - r * 1.12} {cx} {cy - r * 1.08} '
             f'Q{cx + r * 1.08} {cy - r * 1.12} {cx + r} {cy + 4 * s} Q{cx + r * 0.78} {cy - r * 0.48} {cx + r * 0.25} {cy - r * 0.5} '
             f'Q{cx - r * 0.05} {cy - r * 0.32} {cx - r * 0.5} {cy - r * 0.46} Q{cx - r * 0.86} {cy - r * 0.42} {cx - r} {cy + 4 * s} Z" fill="{hair}" {THIN}/>')
    o.append(face(cx, cy + 6 * s, 0.8 * s, mouth=mouth, eye_gap=21))
    return "".join(o)


def _digit(n, x, y, s=1.0, col="#ffffff"):
    """The digits 1, 2, 3 as thick round strokes centred on x, y (about 40*s tall)."""
    d = {1: "M-6 -14 L4 -20 V20",
         2: "M-12 -10 Q-10 -22 0 -22 Q13 -22 12 -9 Q11 2 -12 20 H13",
         3: "M-12 -16 Q-4 -24 6 -21 Q14 -18 12 -9 Q9 -1 -2 -1 Q14 0 13 10 Q11 22 -2 21 Q-10 20 -13 14"}[n]
    return (f'<path transform="translate({x},{y}) scale({s})" d="{d}" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path transform="translate({x},{y}) scale({s})" d="{d}" fill="none" stroke="{col}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')


# ---------- 奔跑 ----------

def running_fast():
    """奔跑: a child sprinting, leaning forward, arms pumping, with speed lines and dust puffs behind."""
    out = [shadow(220, 362, 110, 9)]
    # speed lines
    for y, x0, x1 in [(120, 30, 120), (160, 16, 110), (210, 36, 116), (256, 20, 104)]:
        out.append(f'<path d="M{x0} {y} H{x1}" stroke="#bcd7f5" stroke-width="9" stroke-linecap="round"/>')
    # dust puffs at the back foot
    for x, y, r in [(92, 338, 22), (60, 326, 16), (120, 352, 14), (36, 340, 11), (70, 352, 12)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#efe3d2" stroke="#c9b8a6" stroke-width="3"/>')
    # back arm (behind body)
    out.append(_limb("M238 172 Q206 196 176 176", 18, "#e8504a"))
    out.append(f'<circle cx="172" cy="172" r="12" fill="{SKIN}" {THIN}/>')
    # back leg: kicked up behind
    out.append(_limb("M214 262 Q178 286 150 312", 22, "#5b93d3"))
    out.append(_limb("M150 312 L128 300", 16, SKIN))
    out.append(f'<path d="M104 282 Q96 300 112 312 L136 318 Q140 300 128 290 Z" fill="#5f6475" {THIN}/>')
    # front leg: knee up, foot down
    out.append(_limb("M232 262 Q282 262 290 290", 22, "#5b93d3"))
    out.append(_limb("M290 290 L276 330", 16, SKIN))
    out.append(f'<path d="M262 326 Q262 346 282 346 L312 346 Q314 330 296 326 Z" fill="#5f6475" {THIN}/>')
    # body leaning forward
    out.append(f'<path d="M226 160 Q262 156 276 172 L252 270 Q222 282 200 266 Z" fill="#e8504a" {LINE}/>')
    out.append(f'<path d="M204 252 Q228 266 254 258 L248 282 Q222 290 200 276 Z" fill="#5b93d3" {LINE}/>')
    # front arm: bent forward/up
    out.append(_limb("M262 178 Q300 206 316 176", 18, "#e8504a"))
    out.append(f'<circle cx="318" cy="170" r="12" fill="{SKIN}" {THIN}/>')
    # head tilted forward
    out.append(f'<g transform="rotate(12 272 110)">' + _head(272, 110, 50, mouth="open") + '</g>')
    # sweat drop + motion arcs
    out.append(f'<path d="M336 80 q8 12 0 18 q-8 -6 0 -18 Z" fill="#bfe3fb" {THIN}/>')
    return "".join(out) + sparkle(352, 250, 0.7)


# ---------- 唇膏 ----------

def lip_balm():
    """唇膏: a white-and-mint lip balm stick with a pale clear balm tip, its cap beside it, and glossy pink lips."""
    out = [shadow(200, 364, 150, 10)]
    # soft pink lips at the top with a shine
    out.append(f'<path d="M110 96 Q140 58 176 72 Q200 80 224 72 Q260 58 290 96 Q260 104 200 104 Q140 104 110 96 Z" fill="#f59ab0" {LINE}/>'
               f'<path d="M110 96 Q140 104 200 104 Q260 104 290 96 Q262 150 200 150 Q138 150 110 96 Z" fill="#f7aec0" {LINE}/>'
               '<path d="M150 124 q20 10 44 8" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>'
               '<path d="M150 82 q10 -8 20 -4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>')
    out.append(sparkle(230, 126, 0.55, "#ffffff"))
    # the stick: tube standing up, open
    out.append(f'<path d="M136 214 Q136 176 166 172 Q196 176 196 214 Z" fill="#fff6c9" fill-opacity=".85" {LINE}/>'
               '<path d="M150 200 q2 -14 12 -18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<rect x="128" y="210" width="76" height="42" rx="6" fill="#ffffff" {LINE}/>')
    out.append(f'<rect x="124" y="250" width="84" height="104" rx="10" fill="#9fe0c8" {LINE}/>')
    # twist base ridges
    out.append(f'<rect x="124" y="326" width="84" height="28" rx="8" fill="#7fcfb2" {THIN}/>'
               + "".join(f'<path d="M{x} 330 v20" stroke="#5fae93" stroke-width="3"/>' for x in range(134, 204, 10)))
    # label: a mint leaf
    out.append(f'<path d="M150 296 Q166 268 190 276 Q178 304 150 296 Z" fill="#6fbf6a" {THIN}/>'
               '<path d="M154 292 L184 278" stroke="#c9f0c0" stroke-width="3" stroke-linecap="round"/>'
               '<path d="M134 262 v52" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>')
    # cap lying on its side
    out.append(f'<g transform="translate(276,326) rotate(-78)">'
               f'<rect x="-38" y="-46" width="76" height="92" rx="12" fill="#9fe0c8" {LINE}/>'
               f'<rect x="-38" y="-46" width="76" height="22" rx="10" fill="#7fcfb2" {THIN}/>'
               '<path d="M-26 -14 v44" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/></g>')
    return "".join(out) + sparkle(326, 210, 0.8, "#9fe0c8") + sparkle(76, 230, 0.6)


# ---------- 冠軍 ----------

def champion():
    """冠軍: a happy child on the top step of a 1-2-3 podium holding a gold trophy up high, confetti."""
    out = [shadow(200, 372, 180, 8)]
    # podium
    out.append(f'<rect x="36" y="290" width="110" height="78" rx="6" fill="#bcd7f5" {LINE}/>'
               f'<rect x="254" y="310" width="110" height="58" rx="6" fill="#f9c6a8" {LINE}/>'
               f'<rect x="140" y="250" width="120" height="118" rx="6" fill="#ffd36b" {LINE}/>')
    out.append(_digit(2, 91, 330, 1.0) + _digit(1, 200, 312, 1.2) + _digit(3, 309, 340, 0.9))
    # child standing on top
    for lx in (186, 214):
        out.append(_limb(f"M{lx} 200 V236", 18, SKIN))
        out.append(f'<path d="M{lx - 16} 252 Q{lx - 16} 234 {lx} 234 Q{lx + 16} 234 {lx + 16} 252 Z" fill="#ec5b56" {THIN}/>')
    out.append(f'<path d="M172 186 H228 L232 214 H204 L200 204 L196 214 H168 Z" fill="#5b93d3" {LINE}/>')
    # arms raised holding trophy
    out.append(_limb("M178 138 Q150 110 172 70", 16, "#e8504a") + _limb("M222 138 Q250 110 228 70", 16, "#e8504a"))
    out.append(f'<path d="M172 130 Q200 122 228 130 L232 192 H168 Z" fill="#e8504a" {LINE}/>')
    # medal ribbon
    out.append('<path d="M188 132 L200 158 L212 132" fill="none" stroke="#5b93d3" stroke-width="6"/>'
               f'<circle cx="200" cy="164" r="9" fill="#ffd36b" {THIN}/>')
    out.append(_head(200, 104, 36, mouth="open"))
    # trophy above head
    out.append(f'<path d="M176 30 Q150 30 154 50 Q158 66 180 66" fill="none" stroke="{INK}" stroke-width="11"/>'
               '<path d="M176 30 Q150 30 154 50 Q158 66 180 66" fill="none" stroke="#f6c453" stroke-width="5"/>'
               f'<path d="M224 30 Q250 30 246 50 Q242 66 220 66" fill="none" stroke="{INK}" stroke-width="11"/>'
               '<path d="M224 30 Q250 30 246 50 Q242 66 220 66" fill="none" stroke="#f6c453" stroke-width="5"/>'
               f'<path d="M170 20 H230 Q230 70 200 74 Q170 70 170 20 Z" fill="#f6c453" {LINE}/>'
               f'<rect x="194" y="72" width="12" height="6" fill="#e0a93a"/>'
               '<path d="M182 30 q0 22 10 32" fill="none" stroke="#fff3c0" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<circle cx="172" cy="70" r="11" fill="{SKIN}" {THIN}/><circle cx="228" cy="70" r="11" fill="{SKIN}" {THIN}/>')
    # confetti
    conf = [(60, 70, "#f48f9b", 20), (100, 140, "#8fc3ea", -30), (300, 60, "#7cc36c", 40), (340, 140, "#ffd36b", -10),
            (60, 200, "#b9a2e8", 60), (330, 220, "#f48f9b", 15), (120, 40, "#ffd36b", -50), (270, 120, "#b9a2e8", 25)]
    for x, y, c, a in conf:
        out.append(f'<rect x="{x - 8}" y="{y - 4}" width="16" height="8" rx="2" fill="{c}" transform="rotate({a} {x} {y})"/>')
    return "".join(out) + sparkle(266, 28, 0.8) + sparkle(130, 96, 0.6)


# ---------- 灰塵 ----------

def dust():
    """灰塵: a dusty shelf top with a finger wiping a clean line through the grey dust, dust clouds puffing up, and dust bunnies below."""
    out = []
    # table top in perspective
    out.append(f'<path d="M40 150 L360 150 L384 260 L16 260 Z" fill="#d9a877" {LINE}/>')
    out.append(f'<rect x="16" y="258" width="368" height="26" rx="4" fill="#c4935f" {LINE}/>')
    out.append(f'<rect x="40" y="282" width="22" height="80" fill="#c4935f" {THIN}/><rect x="338" y="282" width="22" height="80" fill="#c4935f" {THIN}/>')
    # dust layer
    out.append('<path d="M46 156 L354 156 L376 254 L24 254 Z" fill="#b8b4b0" opacity=".85"/>')
    for x, y in [(80, 180), (130, 230), (300, 176), (330, 236), (220, 170), (100, 244), (270, 240)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="4" fill="#9a9590"/>')
    # wiped clean line
    out.append('<path d="M96 214 Q190 200 246 206" fill="none" stroke="#e3b483" stroke-width="26" stroke-linecap="round"/>')
    # hand: index finger pointing down-left, tip at the end of the wipe
    out.append('<g transform="translate(256,210) rotate(38)">'
               f'<path d="M-8 -150 L56 -150 L60 -214 L-12 -214 Z" fill="#8fc3ea" {LINE}/>'
               f'<rect x="-14" y="-160" width="76" height="20" rx="8" fill="#6fa8dc" {THIN}/>'
               f'<path d="M-14 -138 Q-16 -150 0 -150 H50 Q64 -150 62 -132 L58 -84 Q56 -66 36 -64 H14 Z" fill="{SKIN}" {LINE}/>'
               + "".join(f'<path d="M{x} -100 q8 -2 10 8 q2 14 -10 14" fill="{SKIN}" {THIN}/>' for x in (24, 38))
               + f'<rect x="-14" y="-104" width="30" height="108" rx="15" fill="{SKIN}" {LINE}/>'
               '<path d="M-12 -8 Q1 10 14 -8 V2 Q1 16 -12 2 Z" fill="#8f8a86"/>'
               f'<path d="M-14 -136 Q-34 -120 -22 -104 Q-10 -96 -2 -110" fill="{SKIN}" {LINE}/>'
               '</g>')
    # puffing dust clouds
    for cx, cy, s in [(70, 120, 1.0), (150, 112, 0.7)]:
        out.append(f'<g transform="translate({cx},{cy}) scale({s})" opacity=".9">'
                   + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#a9a49f"/>' for x, y, r in [(-22, 4, 20), (0, -8, 24), (24, 4, 18), (2, 10, 18)])
                   + "".join(f'<circle cx="{x}" cy="{y}" r="{r - 3}" fill="#d9d5d1"/>' for x, y, r in [(-22, 4, 20), (0, -8, 24), (24, 4, 18), (2, 10, 18)])
                   + '</g>')
    # fluffy dust bunnies on the floor
    for cx, cy, r in [(160, 336, 34), (256, 346, 24)]:
        lumps = [(math.cos(i * 0.785) * r * 0.75, math.sin(i * 0.785) * r * 0.55, r * 0.45) for i in range(8)] + [(0, 0, r * 0.6)]
        out.append("".join(f'<circle cx="{cx + x:.1f}" cy="{cy + y:.1f}" r="{rr + 3:.1f}" fill="#8f8a86"/>' for x, y, rr in lumps))
        out.append("".join(f'<circle cx="{cx + x:.1f}" cy="{cy + y:.1f}" r="{rr:.1f}" fill="#c9c5c1"/>' for x, y, rr in lumps))
        for k in range(10):
            ang = k * 0.63
            out.append(f'<path d="M{cx + math.cos(ang) * r * 1.1:.1f} {cy + math.sin(ang) * r * 0.85:.1f} l{math.cos(ang) * 8:.1f} {math.sin(ang) * 8:.1f}" stroke="#8f8a86" stroke-width="3" stroke-linecap="round"/>')
        out.append(f'<circle cx="{cx - r * 0.3}" cy="{cy - 2}" r="3.5" fill="{EYE}"/><circle cx="{cx + r * 0.3}" cy="{cy - 2}" r="3.5" fill="{EYE}"/>')
    out.append(shadow(200, 366, 160, 6))
    return "".join(out)


# ---------- 人參 ----------

def ginseng():
    """人參: a pale ginseng root shaped like a little person, root arms and legs with hair roots, leafy top with red berries."""
    out = [shadow(200, 368, 110, 10)]
    root = "#f3dcb0"
    # stem and leaves
    out.append(_limb("M200 120 Q198 90 200 66", 7, "#7cc36c"))
    for ang in (-150, -100, -40, 10):
        a = math.radians(ang)
        ex, ey = 200 + 70 * math.cos(a), 66 + 70 * math.sin(a)
        out.append(f'<path d="M200 66 L{ex:.0f} {ey:.0f}" stroke="#6aa85c" stroke-width="5" stroke-linecap="round"/>')
        for k, (L, off) in enumerate([(40, -30), (48, 0), (40, 30)]):
            b = a + math.radians(off)
            out.append(f'<g transform="translate({ex:.0f},{ey:.0f}) rotate({math.degrees(b):.0f})">'
                       f'<path d="M0 0 Q{L * 0.4} -14 {L} 0 Q{L * 0.4} 14 0 0 Z" fill="#8fd07d" {THIN}/></g>')
    for x, y in [(192, 52), (206, 48), (200, 38), (212, 58), (188, 40)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="8" fill="#e8504a" {THIN}/>')
    # legs (roots)
    out.append(_limb("M182 272 Q166 316 150 352", 22, root) + _limb("M218 272 Q236 316 250 352", 22, root))
    # arms
    out.append(_limb("M160 196 Q120 210 96 252", 18, root) + _limb("M240 196 Q280 210 304 252", 18, root))
    # body
    out.append(f'<path d="M200 116 Q260 118 256 200 Q252 290 200 292 Q148 290 144 200 Q140 118 200 116 Z" fill="{root}" {LINE}/>')
    # ring wrinkles on the neck
    for y in (134, 146):
        out.append(f'<path d="M176 {y} Q200 {y + 6} 224 {y}" fill="none" stroke="#c9a77a" stroke-width="3.5" stroke-linecap="round"/>')
    out.append('<path d="M162 230 q6 30 22 44 M238 236 q-6 20 -16 32" fill="none" stroke="#c9a77a" stroke-width="3.5" stroke-linecap="round"/>')
    # hair roots on arms/legs
    for x, y, dx, dy in [(96, 252, -14, 20), (96, 252, 4, 24), (304, 252, 14, 20), (304, 252, -4, 24),
                         (150, 352, -20, 8), (150, 352, -6, 16), (250, 352, 20, 8), (250, 352, 6, 16),
                         (120, 222, -16, -4), (280, 222, 16, -4)]:
        out.append(f'<path d="M{x} {y} q{dx / 2} {dy / 3} {dx} {dy}" fill="none" stroke="#c9a77a" stroke-width="3" stroke-linecap="round"/>')
    out.append(face(200, 190, 0.85))
    return "".join(out) + sparkle(320, 110, 0.8) + sparkle(80, 140, 0.6, "#f48f9b")


# ---------- 寄信 ----------

def mailing_letter():
    """寄信: a child pushing an envelope into the slot of a green post box, with an arrow showing it going in."""
    out = [shadow(220, 368, 170, 9)]
    # post box (green, Taiwan style) on the right
    out.append(f'<rect x="246" y="330" width="56" height="36" rx="4" fill="#4f8a5c" {LINE}/>')
    out.append(f'<path d="M216 120 Q216 70 274 70 Q332 70 332 120 V336 H216 Z" fill="#4caf6a" {LINE}/>')
    out.append(f'<rect x="236" y="140" width="76" height="16" rx="8" fill="#2f5e3d" {THIN}/>')
    out.append('<path d="M228 120 V320" stroke="#7fd394" stroke-width="10" stroke-linecap="round" opacity=".8"/>')
    # small envelope icon on the box (no letters)
    out.append(f'<rect x="248" y="200" width="54" height="38" rx="4" fill="#ffffff" {THIN}/>'
               '<path d="M250 202 L275 222 L300 202" fill="none" stroke="#8a6a55" stroke-width="3" stroke-linejoin="round"/>')
    out.append(f'<rect x="238" y="270" width="72" height="12" rx="6" fill="#3d7a4e"/>')
    # envelope going into the slot
    out.append(f'<g transform="translate(240,148) rotate(-10)">'
               f'<rect x="-70" y="-26" width="74" height="48" rx="4" fill="#fff4d6" {LINE}/>'
               '<path d="M-68 -24 L-33 2 L2 -24" fill="none" stroke="#8a6a55" stroke-width="3.5" stroke-linejoin="round"/>'
               f'<rect x="-22" y="-20" width="16" height="16" rx="2" fill="#f48f9b" {THIN}/></g>')
    # arrow into the slot
    out.append(f'<path d="M244 96 Q262 104 266 128" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
               '<path d="M244 96 Q262 104 266 128" fill="none" stroke="#ffd36b" stroke-width="7" stroke-linecap="round"/>'
               f'<path d="M252 124 L268 144 L280 120 Z" fill="#ffd36b" {THIN}/>')
    # child on the left reaching up
    for lx in (98, 130):
        out.append(_limb(f"M{lx} 296 V346", 18, SKIN))
        out.append(f'<path d="M{lx - 18} 364 Q{lx - 18} 344 {lx} 344 Q{lx + 18} 344 {lx + 18} 364 Z" fill="#5f6475" {THIN}/>')
    out.append(f'<path d="M80 286 H148 L152 312 H118 L114 300 L110 312 H76 Z" fill="#5b93d3" {LINE}/>')
    out.append(_limb("M88 230 Q70 262 86 286", 16, "#f6c453"))
    out.append(f'<path d="M82 222 Q114 212 146 222 L150 292 H78 Z" fill="#f6c453" {LINE}/>')
    out.append(_limb("M142 230 Q168 196 168 160", 16, "#f6c453"))
    out.append(f'<circle cx="168" cy="156" r="13" fill="{SKIN}" {THIN}/>')
    out.append(_head(114, 168, 48))
    return "".join(out) + sparkle(340, 60, 0.8) + sparkle(40, 110, 0.6, "#8fc3ea")


# ---------- 細菌 ----------

def _germ_ball(cx, cy, r, fill, edge):
    out = []
    for i in range(14):
        a = i * 2 * math.pi / 14
        x0, y0 = cx + r * math.cos(a), cy + r * math.sin(a)
        x1, y1 = cx + (r + 12) * math.cos(a), cy + (r + 12) * math.sin(a)
        out.append(f'<path d="M{x0:.1f} {y0:.1f} L{x1:.1f} {y1:.1f}" stroke="{edge}" stroke-width="4" stroke-linecap="round"/>')
    pts = []
    for i in range(24):
        a = i * 2 * math.pi / 24
        rr = r * (1 + 0.06 * math.sin(i * 1.7))
        pts.append(f"{cx + rr * math.cos(a):.1f} {cy + rr * math.sin(a):.1f}")
    out.append(f'<path d="M{" L".join(pts)} Z" fill="{fill}" stroke="{edge}" stroke-width="4" stroke-linejoin="round"/>')
    return "".join(out)


def _grumpy(cx, cy, s):
    """Small grumpy face: slanted brows, dot eyes, frown."""
    return (f'<path d="M{cx - 18 * s} {cy - 14 * s} L{cx - 6 * s} {cy - 8 * s} M{cx + 18 * s} {cy - 14 * s} L{cx + 6 * s} {cy - 8 * s}" '
            f'stroke="{EYE}" stroke-width="{4 * s}" stroke-linecap="round"/>'
            f'<circle cx="{cx - 11 * s}" cy="{cy}" r="{5 * s}" fill="{EYE}"/><circle cx="{cx + 11 * s}" cy="{cy}" r="{5 * s}" fill="{EYE}"/>'
            f'<path d="M{cx - 9 * s} {cy + 16 * s} Q{cx} {cy + 8 * s} {cx + 9 * s} {cy + 16 * s}" fill="none" stroke="{EYE}" stroke-width="{3.5 * s}" stroke-linecap="round"/>')


def germs():
    """細菌: a round microscope-style view full of grumpy little germs: a hairy green blob, a purple rod, an orange chain."""
    out = [shadow(200, 372, 140, 9)]
    out.append('<defs><clipPath id="lensca"><circle cx="200" cy="200" r="158"/></clipPath></defs>')
    out.append('<circle cx="200" cy="200" r="158" fill="#e9f6fb"/>')
    g = ['<g clip-path="url(#lensca)">']
    # little background dots
    for x, y in [(90, 120), (300, 110), (120, 300), (320, 280), (210, 70), (60, 210), (340, 200)]:
        g.append(f'<circle cx="{x}" cy="{y}" r="6" fill="#cfe9f2"/>')
    # green hairy germ
    g.append(_germ_ball(142, 150, 56, "#9fdc7e", "#5e9a4a"))
    g.append(_grumpy(142, 152, 1.15))
    # purple rod germ with flagella
    g.append('<g transform="rotate(-30 272 246)">'
             '<path d="M326 246 q20 -10 30 6 q10 16 28 6" fill="none" stroke="#7b5fb8" stroke-width="4" stroke-linecap="round"/>'
             '<rect x="206" y="214" width="124" height="64" rx="32" fill="#c3a8ef" stroke="#7b5fb8" stroke-width="4"/>'
             + _grumpy(262, 246, 1.0) + '</g>')
    # orange chain (cocci)
    for i, (x, y) in enumerate([(98, 292), (136, 306), (174, 312)]):
        g.append(f'<circle cx="{x}" cy="{y}" r="22" fill="#ffc48a" stroke="#d1813e" stroke-width="4"/>')
    g.append(_grumpy(136, 306, 0.7))
    # pink small spiky one
    g.append(_germ_ball(284, 112, 28, "#f9b7c6", "#c66f86"))
    g.append(_grumpy(284, 114, 0.7))
    g.append('</g>')
    out.extend(g)
    # lens rim
    out.append(f'<circle cx="200" cy="200" r="158" fill="none" stroke="{INK}" stroke-width="24"/>'
               '<circle cx="200" cy="200" r="158" fill="none" stroke="#9aa3b2" stroke-width="15"/>'
               '<path d="M86 108 q30 -46 84 -62" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity=".85"/>')
    return "".join(out)


# ---------- 打針 ----------

def injection():
    """打針: a nurse in a white cap with a red cross giving a child a shot in the upper arm; the child is brave, a bandage is ready."""
    out = [shadow(200, 374, 180, 8)]
    # nurse (right), behind
    out.append(f'<path d="M262 376 C264 300 296 250 340 250 C384 250 400 300 400 376 Z" fill="#f9c6d6" {LINE}/>')
    out.append(f'<rect x="318" y="208" width="40" height="44" rx="12" fill="{SKIN}" {LINE}/>')
    out.append(f'<ellipse cx="338" cy="160" rx="52" ry="54" fill="{SKIN}" {LINE}/>'
               f'<path d="M286 168 Q280 104 338 102 Q396 104 390 168 Q376 132 338 130 Q300 132 286 168 Z" fill="#5a3d2e" {THIN}/>'
               + face(330, 168, 0.8, eye_gap=19))
    out.append(f'<path d="M296 110 Q338 82 380 110 L372 134 Q338 120 304 134 Z" fill="#ffffff" {LINE}/>'
               '<path d="M338 98 v26 M325 111 h26" stroke="#e8504a" stroke-width="7" stroke-linecap="round"/>')
    # child (left)
    out.append(f'<path d="M20 376 C22 300 62 262 118 262 C174 262 196 300 200 376 Z" fill="#8fc3ea" {LINE}/>')
    out.append(f'<rect x="98" y="226" width="40" height="40" rx="12" fill="{SKIN}" {LINE}/>')
    # bare upper arm hanging at the child's side, sleeve rolled up
    out.append(_limb("M184 292 Q206 330 204 372", 34, SKIN))
    out.append(f'<path d="M160 278 Q192 268 204 296 Q196 312 172 306 Z" fill="#6fa8dc" {LINE}/>')
    out.append(_head(116, 170, 54, mouth="smile"))
    out.append(f'<path d="M58 140 q6 10 0 16 q-6 -6 0 -16 Z" fill="#bfe3fb" {THIN}/>')
    # syringe: needle tip on the child's upper arm, held by the nurse
    out.append('<g transform="translate(204,322) rotate(-32) scale(1.25)">'
               '<path d="M0 0 H26" stroke="#8a95a8" stroke-width="3.5" stroke-linecap="round"/>'
               f'<path d="M26 -5 L34 -9 V9 L26 5 Z" fill="#d7dbe3" {THIN}/>'
               f'<rect x="34" y="-13" width="76" height="26" rx="4" fill="#e6f4fc" {THIN}/>'
               '<rect x="38" y="-8" width="40" height="16" rx="2" fill="#8fd6ee"/>'
               + "".join(f'<path d="M{x} -13 v8" stroke="#8a6a55" stroke-width="2.5"/>' for x in (48, 60, 72, 84, 96)) +
               f'<rect x="108" y="-20" width="9" height="40" rx="3" fill="#ffffff" {THIN}/>'
               f'<rect x="117" y="-5" width="26" height="10" fill="#c7ccd6" {THIN}/>'
               f'<rect x="141" y="-15" width="10" height="30" rx="3" fill="#ffffff" {THIN}/>'
               '</g>')
    out.append(_limb("M318 300 Q296 296 290 278", 22, "#f9c6d6"))
    out.append(f'<circle cx="288" cy="272" r="14" fill="{SKIN}" {LINE}/>')
    # bandage ready in the nurse's other hand / on the side
    out.append('<g transform="translate(70,82) rotate(-20)">'
               f'<rect x="-44" y="-14" width="88" height="28" rx="14" fill="#f6d3a8" {LINE}/>'
               f'<rect x="-14" y="-14" width="28" height="28" fill="#fbe7cf" {THIN}/>'
               '<circle cx="-30" cy="-4" r="2.5" fill="#d9a877"/><circle cx="-30" cy="5" r="2.5" fill="#d9a877"/>'
               '<circle cx="30" cy="-4" r="2.5" fill="#d9a877"/><circle cx="30" cy="5" r="2.5" fill="#d9a877"/></g>')
    return "".join(out) + sparkle(220, 60, 0.7, "#f48f9b")


# ---------- 黃金 ----------

def _bar(x, y, w=110, h=40, d=26):
    """One gold bar: trapezoid front face with x, y at its bottom-left, plus a top face."""
    top = (f'<path d="M{x + 14} {y - h} L{x + w - 14} {y - h} L{x + w - 26} {y - h - d * 0.55} L{x + 26} {y - h - d * 0.55} Z" '
           f'fill="#ffe38a" {THIN}/>')
    front = f'<path d="M{x} {y} L{x + w} {y} L{x + w - 14} {y - h} L{x + 14} {y - h} Z" fill="#f6c443" {LINE}/>'
    shine = (f'<path d="M{x + 24} {y - 12} L{x + 30} {y - h + 8}" stroke="#fff3c0" stroke-width="6" stroke-linecap="round"/>'
             f'<rect x="{x + w / 2 - 20}" y="{y - h / 2 - 6}" width="40" height="12" rx="3" fill="#e0a93a" opacity=".8"/>')
    return top + front + shine


def gold_bars():
    """黃金: a shiny pyramid of stacked gold bars (3, 2, 1) with sparkles."""
    out = ['<circle cx="200" cy="230" r="150" fill="#fff3c0" opacity=".55"/>', shadow(200, 352, 180, 12)]
    w, h = 112, 44
    for x in (34, 144, 254):
        out.append(_bar(x, 346, w, h))
    for x in (89, 199):
        out.append(_bar(x, 346 - h - 8, w, h))
    out.append(_bar(144, 346 - 2 * (h + 8), w, h))
    out.append(sparkle(200, 150, 1.3, "#ffffff") + sparkle(96, 196, 1.0) + sparkle(318, 186, 1.1)
               + sparkle(60, 120, 0.7) + sparkle(346, 96, 0.8) + sparkle(250, 280, 0.6, "#ffffff"))
    return "".join(out)


ART = {
    "running-fast": running_fast,
    "lip-balm": lip_balm,
    "champion": champion,
    "dust": dust,
    "ginseng": ginseng,
    "mailing-letter": mailing_letter,
    "germs": germs,
    "injection": injection,
    "gold-bars": gold_bars,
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
