#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part B.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_b.py                  # every picture in this part
    python3 scripts/zhuyin_art_b.py drum             # one picture
    python3 scripts/zhuyin_art_b.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def stick(x1, y1, x2, y2, w, color):
    """A rod with a warm-brown outline: a wide ink line under a narrower coloured one."""
    return (f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{INK}" stroke-width="{w + 7}" stroke-linecap="round"/>'
            f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{color}" stroke-width="{w}" stroke-linecap="round"/>')


def tube(d, w, color):
    """Any path drawn as a thick outlined tube (arms, legs, stems)."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 7}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


def drum():
    """鼓: a red drum with a white head, gold rims and two drumsticks."""
    body = f'<path d="M80 170 V300 A120 40 0 0 0 320 300 V170 Z" fill="#ec5b56" {LINE}/>'
    cords = "".join(f'<path d="M{x} 186 L{x + 30} 300" stroke="#fff5dc" stroke-width="5" stroke-linecap="round"/>'
                    f'<path d="M{x + 60} 186 L{x + 30} 300" stroke="#fff5dc" stroke-width="5" stroke-linecap="round"/>'
                    for x in (96, 156, 216, 276) if x + 30 < 320)
    rim_bottom = f'<path d="M80 290 A120 40 0 0 0 320 290 V306 A120 40 0 0 1 80 306 Z" fill="#f6c453" {THIN}/>'
    rim_top = f'<path d="M80 170 A120 40 0 0 0 320 170 V188 A120 40 0 0 1 80 188 Z" fill="#f6c453" {THIN}/>'
    head = (f'<ellipse cx="200" cy="170" rx="120" ry="40" fill="#fff8ec" {LINE}/>'
            '<ellipse cx="200" cy="170" rx="92" ry="27" fill="none" stroke="#f1e2cc" stroke-width="4"/>')
    shine = '<path d="M100 214 v60" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".5"/>'
    sticks = (stick(96, 54, 196, 160, 12, "#e6b77c") + f'<circle cx="196" cy="160" r="15" fill="#fff5dc" {THIN}/>'
              + stick(320, 66, 228, 164, 12, "#e6b77c") + f'<circle cx="228" cy="164" r="15" fill="#fff5dc" {THIN}/>')
    return (shadow(200, 346, 130, 12) + body + cords + rim_bottom + rim_top + head + shine + sticks
            + sparkle(56, 120, 0.7) + sparkle(346, 140, 0.8, "#f48f9b"))


def bus():
    """公車: a long green city bus, side view, front on the right."""
    body = (f'<path d="M30 290 V136 q0 -26 26 -26 H334 q22 0 28 20 L372 180 V290 q0 10 -10 10 H40 q-10 0 -10 -10 Z" '
            f'fill="#7cc36c" {LINE}/>')
    roof = f'<rect x="300" y="94" width="58" height="18" rx="5" fill="#f6c453" {THIN}/>'
    stripe = '<rect x="32" y="222" width="338" height="16" fill="#fff5dc"/>'
    wins = "".join(f'<rect x="{x}" y="132" width="44" height="58" rx="8" fill="#cfe9fb" {THIN}/>'
                   f'<path d="M{x + 10} 146 l-0 18" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
                   for x in (46, 98, 150, 202))
    door = (f'<rect x="258" y="132" width="48" height="152" rx="6" fill="#cfe9fb" {THIN}/>'
            f'<path d="M282 132 v152" stroke="{INK}" stroke-width="3.5"/>')
    front = (f'<path d="M318 132 H344 q10 0 14 10 L366 196 H318 Z" fill="#cfe9fb" {THIN}/>'
             f'<circle cx="360" cy="262" r="9" fill="#fff4c7" {THIN}/>'
             f'<rect x="352" y="280" width="24" height="14" rx="5" fill="#d9e2ea" {THIN}/>')
    arches = "".join(f'<path d="M{x - 46} 300 A46 46 0 0 1 {x + 46} 300 Z" fill="#5aa95f"/>' for x in (96, 316))
    wheels = "".join(f'<circle cx="{x}" cy="300" r="34" fill="#5a4436" {LINE}/><circle cx="{x}" cy="300" r="14" fill="#d9e2ea" {THIN}/>'
                     for x in (96, 316))
    return shadow(200, 338, 175, 12) + body + roof + stripe + wins + door + front + arches + wheels


def pants():
    """褲子: a pair of long blue jeans."""
    legs = f'<path d="M112 86 H288 L312 356 H220 L200 168 L180 356 H88 Z" fill="#7fa7d9" {LINE}/>'
    band = f'<rect x="106" y="52" width="188" height="38" rx="6" fill="#6d95c9" {LINE}/>'
    loops = "".join(f'<rect x="{x}" y="48" width="10" height="30" rx="3" fill="#6d95c9" {THIN}/>' for x in (130, 195, 260))
    detail = (f'<circle cx="200" cy="71" r="8" fill="#f6c453" {THIN}/>'
              f'<path d="M200 92 V150 q-6 14 -20 16" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>'
              f'<path d="M122 92 q34 10 44 44 M278 92 q-34 10 -44 44" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>'
              '<path d="M118 150 L102 300 M282 150 L298 300" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".35"/>')
    cuffs = (f'<path d="M92 320 H184 L180 356 H88 Z" fill="#a9c6ea" {THIN}/>'
             f'<path d="M216 320 H308 L312 356 H220 Z" fill="#a9c6ea" {THIN}/>')
    return shadow(200, 364, 130, 10) + legs + cuffs + band + loops + detail + sparkle(334, 100, 0.8)


def truck():
    """卡車: a delivery truck: big cargo box at the back, blue cab at the front, three wheels."""
    chassis = f'<rect x="34" y="262" width="334" height="22" rx="6" fill="#8a8f9e" {THIN}/>'
    box = f'<rect x="30" y="88" width="222" height="180" rx="12" fill="#f6c453" {LINE}/>'
    box_detail = ('<path d="M46 112 V250" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".5"/>'
                  f'<rect x="102" y="138" width="80" height="70" rx="6" fill="#d9a877" {THIN}/>'
                  f'<path d="M102 160 H182 M142 138 V160" stroke="{INK}" stroke-width="3.5"/>')
    cab = f'<path d="M256 270 V152 q0 -12 12 -12 H316 q14 0 22 14 L364 206 q6 8 6 18 V270 Z" fill="#6fb3e6" {LINE}/>'
    window = (f'<path d="M272 158 H314 L338 206 H272 Z" fill="#cfe9fb" {THIN}/>'
              '<path d="M284 168 l-6 20" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'
              '<rect x="278" y="222" width="20" height="7" rx="3" fill="#8a6a55"/>'
              f'<circle cx="362" cy="238" r="9" fill="#fff4c7" {THIN}/>')
    wheels = "".join(f'<circle cx="{x}" cy="290" r="32" fill="#5a4436" {LINE}/><circle cx="{x}" cy="290" r="13" fill="#d9e2ea" {THIN}/>'
                     for x in (84, 178, 316))
    return shadow(200, 328, 176, 12) + chassis + box + box_detail + cab + window + wheels


def butterfly():
    """蝴蝶: a butterfly with pink and blue spotted wings."""
    def wings(side):
        sx = f'translate(400,0) scale(-1,1)' if side else ''
        return (f'<g transform="{sx}">'
                f'<ellipse cx="128" cy="150" rx="88" ry="72" transform="rotate(-24 128 150)" fill="#f9a8c6" {LINE}/>'
                f'<ellipse cx="146" cy="262" rx="58" ry="52" transform="rotate(24 146 262)" fill="#8fc3ea" {LINE}/>'
                f'<circle cx="112" cy="140" r="26" fill="#f6c453" {THIN}/>'
                '<circle cx="112" cy="140" r="10" fill="#fff"/>'
                '<circle cx="164" cy="104" r="10" fill="#fff" opacity=".85"/>'
                '<circle cx="74" cy="178" r="9" fill="#fff" opacity=".85"/>'
                f'<circle cx="140" cy="270" r="18" fill="#fff5dc" {THIN}/>'
                '<circle cx="110" cy="246" r="7" fill="#fff" opacity=".85"/>'
                '</g>')
    body = f'<ellipse cx="200" cy="222" rx="18" ry="86" fill="#7a5a46" {LINE}/>'
    stripes = "".join(f'<path d="M186 {y} q14 6 28 0" fill="none" stroke="#a7826a" stroke-width="4"/>' for y in (200, 226, 252))
    head = f'<circle cx="200" cy="124" r="30" fill="#7a5a46" {LINE}/>'
    eyes = ('<circle cx="190" cy="120" r="5" fill="#fff"/><circle cx="210" cy="120" r="5" fill="#fff"/>'
            '<path d="M192 134 q8 7 16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>')
    ant = (f'<path d="M190 98 q-14 -40 -42 -52" fill="none" {THIN}/><path d="M210 98 q14 -40 42 -52" fill="none" {THIN}/>'
           f'<circle cx="146" cy="46" r="9" fill="#f48f9b" {THIN}/><circle cx="254" cy="46" r="9" fill="#f48f9b" {THIN}/>')
    return wings(0) + wings(1) + ant + body + stripes + head + eyes + sparkle(60, 70, 0.8) + sparkle(346, 330, 0.7, "#f48f9b")


def flower():
    """花: one pink flower with five round petals, a yellow centre, a stem and two leaves."""
    stem = tube("M200 210 C196 270 206 310 200 360", 12, "#7cc36c")
    leaves = (f'<path d="M200 300 q-70 -4 -92 -56 q66 -6 92 56 Z" fill="#8fd07d" {LINE}/>'
              f'<path d="M202 326 q66 -6 92 -56 q-70 -2 -92 56 Z" fill="#8fd07d" {LINE}/>'
              '<path d="M196 296 q-40 -16 -64 -38 M206 320 q40 -18 64 -38" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>')
    petals = "".join(f'<circle cx="{200 + 70 * math.cos(a):.1f}" cy="{150 + 70 * math.sin(a):.1f}" r="50" fill="#f9a8c6" {LINE}/>'
                     for a in [-math.pi / 2 + i * 2 * math.pi / 5 for i in range(5)])
    centre = f'<circle cx="200" cy="150" r="44" fill="#f6c453" {LINE}/>'
    return (shadow(200, 362, 60, 8) + stem + leaves + petals + centre + face(200, 140, 0.8)
            + sparkle(70, 80, 0.8) + sparkle(336, 250, 0.7, "#f48f9b"))


def scissors():
    """剪刀: a pair of kids' scissors, open, with red and blue handles."""
    def half(angle, color, side):
        lx = 22 * side
        loop = (f'M{lx - 40} 104 a40 44 0 1 0 80 0 a40 44 0 1 0 -80 0 Z '
                f'M{lx - 22} 104 a22 28 0 1 1 44 0 a22 28 0 1 1 -44 0 Z')
        return (f'<g transform="translate(200,188) rotate({angle})">'
                f'<path d="M-16 10 L-16 -50 Q-12 -122 0 -150 Q14 -122 16 -50 L16 10 Z" fill="#d9e2ea" {LINE}/>'
                '<path d="M-5 -30 L-3 -112" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'
                f'<path d="M-12 4 Q-12 40 {lx - 16} 64 L{lx + 16} 64 Q12 40 12 4 Z" fill="{color}" {LINE}/>'
                f'<path d="{loop}" fill="{color}" fill-rule="evenodd" {LINE}/>'
                '</g>')
    pivot = f'<circle cx="200" cy="188" r="12" fill="#f6c453" {THIN}/>'
    return (shadow(200, 362, 110, 10) + half(20, "#6fb3e6", -1) + half(-20, "#ec5b56", 1) + pivot
            + sparkle(330, 70, 0.8) + sparkle(76, 92, 0.6, "#8fc3ea"))


def bicycle():
    """腳踏車: a pink bicycle, side view."""
    def wheel(cx):
        spokes = "".join(f'<path d="M{cx} 270 L{cx + 58 * math.cos(a):.1f} {270 + 58 * math.sin(a):.1f}" stroke="#c9b8a6" stroke-width="3"/>'
                         for a in [i * math.pi / 4 for i in range(8)])
        return (f'<circle cx="{cx}" cy="270" r="72" fill="#fff8ec" fill-opacity=".6" stroke="{INK}" stroke-width="16"/>'
                f'<circle cx="{cx}" cy="270" r="72" fill="none" stroke="#5a4436" stroke-width="9"/>'
                + spokes + f'<circle cx="{cx}" cy="270" r="9" fill="#d9e2ea" {THIN}/>')
    c = "#f48f9b"
    frame = (stick(108, 270, 202, 272, 12, c) + stick(108, 270, 176, 168, 12, c) + stick(202, 272, 170, 158, 12, c)
             + stick(176, 172, 276, 172, 12, c) + stick(202, 272, 280, 182, 12, c) + stick(270, 150, 292, 270, 12, c))
    bars = (stick(270, 150, 262, 116, 9, "#8a8f9e") + stick(246, 112, 278, 112, 9, "#8a8f9e")
            + f'<rect x="238" y="104" width="22" height="16" rx="6" fill="#5a4436" {THIN}/>')
    seat = stick(170, 158, 166, 140, 8, "#8a8f9e") + f'<path d="M140 132 q30 -12 54 2 q-4 12 -26 12 q-20 0 -28 -14 Z" fill="#5a4436" {THIN}/>'
    crank = (f'<circle cx="202" cy="272" r="18" fill="#f6c453" {THIN}/>' + stick(202, 272, 222, 300, 6, "#8a8f9e")
             + f'<rect x="210" y="298" width="28" height="10" rx="4" fill="#5a4436" {THIN}/>')
    lamp = f'<path d="M282 128 h22 l-4 18 h-14 z" fill="#fff4c7" {THIN}/>'
    return shadow(200, 350, 175, 10) + wheel(108) + wheel(292) + frame + crank + bars + seat + lamp


def frog():
    """青蛙: a cute green frog sitting, facing us."""
    g, dark, belly = "#8fd07d", "#6bb860", "#dcf2c4"
    back_legs = (f'<ellipse cx="98" cy="300" rx="62" ry="44" fill="{dark}" {LINE}/>'
                 f'<ellipse cx="302" cy="300" rx="62" ry="44" fill="{dark}" {LINE}/>')
    body = f'<ellipse cx="200" cy="272" rx="112" ry="80" fill="{g}" {LINE}/>'
    tummy = f'<ellipse cx="200" cy="292" rx="66" ry="50" fill="{belly}"/>'
    head = f'<ellipse cx="200" cy="186" rx="128" ry="78" fill="{g}" {LINE}/>'
    eyes = "".join(f'<circle cx="{x}" cy="116" r="44" fill="{g}" {LINE}/>'
                   f'<circle cx="{x}" cy="114" r="28" fill="#fff" {THIN}/>'
                   f'<circle cx="{x + 3}" cy="116" r="15" fill="{EYE}"/><circle cx="{x + 8}" cy="110" r="5" fill="#fff"/>'
                   for x in (136, 264))
    eye_fill = f'<ellipse cx="200" cy="150" rx="100" ry="30" fill="{g}"/>'
    mouth = (f'<path d="M130 210 q70 52 140 0" fill="none" stroke="{EYE}" stroke-width="5" stroke-linecap="round"/>'
             f'<ellipse cx="112" cy="204" rx="16" ry="10" fill="{BLUSH}" opacity=".75"/>'
             f'<ellipse cx="288" cy="204" rx="16" ry="10" fill="{BLUSH}" opacity=".75"/>'
             '<circle cx="186" cy="176" r="3.5" fill="#5aa95f"/><circle cx="214" cy="176" r="3.5" fill="#5aa95f"/>')
    feet = "".join(f'<path d="M{x - 30} 350 q6 -26 30 -40 q24 14 30 40 q-10 6 -15 -2 q-8 8 -15 0 q-7 8 -15 0 q-5 8 -15 2 Z" fill="{g}" {LINE}/>'
                   for x in (156, 244))
    return shadow(200, 356, 150, 12) + back_legs + body + tummy + head + eyes + eye_fill + mouth + feet


def pencil():
    """鉛筆: a yellow pencil with a pink eraser and a sharpened tip, lying diagonally."""
    p = (f'<g transform="translate(200,206) rotate(-36)">'
         f'<path d="M-130 -26 H104 L164 0 L104 26 H-130 Z" fill="#f6c453" {LINE}/>'
         f'<path d="M104 -26 L170 0 L104 26 Q96 13 104 0 Q96 -13 104 -26 Z" fill="#f3d9b5" {LINE}/>'
         f'<path d="M150 -8 L172 0 L150 8 Z" fill="#5a4436" stroke="#5a4436" stroke-width="3" stroke-linejoin="round"/>'
         '<path d="M-130 -9 H104 M-130 9 H104" stroke="#e0a93a" stroke-width="4"/>'
         '<path d="M-110 -18 H80" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>'
         f'<rect x="-160" y="-28" width="34" height="56" rx="3" fill="#d9e2ea" {LINE}/>'
         '<path d="M-148 -26 V26 M-138 -26 V26" stroke="#a9b3bf" stroke-width="3"/>'
         f'<path d="M-160 -26 H-186 q-14 0 -14 14 V12 q0 14 14 14 H-160 Z" fill="#f48f9b" {LINE}/>'
         '</g>')
    return shadow(200, 340, 140, 10) + p + sparkle(320, 300, 0.8) + sparkle(82, 96, 0.7, "#8fc3ea")


def banana():
    """香蕉: a bunch of three yellow bananas joined at one stem."""
    def one(rot, fill):
        return (f'<g transform="translate(322,96) rotate({rot}) translate(-136,88)">'
                f'<path d="M-150 -18 Q-10 150 132 -58 L140 -84 L124 -88 L116 -66 Q-10 70 -142 -34 Z" fill="{fill}" {LINE}/>'
                f'<path d="M-150 -18 L-142 -34 L-158 -32 Z" fill="#7a5a46" {THIN}/>'
                '<path d="M-110 4 Q-10 80 90 -24" fill="none" stroke="#e0b53a" stroke-width="4" stroke-linecap="round"/>'
                '<path d="M-90 -6 Q-30 34 30 14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>'
                '</g>')
    crown = (f'<path d="M306 104 Q318 70 340 52 L352 64 Q332 84 330 110 Z" fill="#a9c97a" {LINE}/>'
             f'<rect x="334" y="40" width="24" height="18" rx="5" fill="#7a5a46" {THIN}/>')
    return (shadow(190, 352, 140, 10) + one(4, "#f6cd45") + one(-18, "#f9d653") + one(-38, "#fbdc66") + crown
            + sparkle(70, 80, 0.8) + sparkle(346, 330, 0.6, "#8fc3ea"))


def shoes():
    """鞋子: a pair of kids' sneakers, side view."""
    def shoe(tx, ty, s, col, tone):
        lace = "".join(f'<path d="M{x} {y} l18 10 M{x} {y + 10} l18 -10" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
                       for x, y in [(-10, -40), (14, -30), (38, -20)])
        return (f'<g transform="translate({tx},{ty}) scale({s})">'
                f'<path d="M-112 40 V-24 Q-112 -70 -70 -70 H-30 Q-14 -70 -10 -52 L-4 -38 Q60 -24 104 0 Q130 14 130 40 Z" fill="{col}" {LINE}/>'
                f'<path d="M82 -8 Q122 8 128 36 H74 Q64 6 82 -8 Z" fill="{tone}" {THIN}/>'
                f'<path d="M-112 -4 H-66 Q-58 22 -82 40 H-112 Z" fill="{tone}" {THIN}/>'
                + lace +
                f'<path d="M-122 34 H134 q8 0 8 10 v6 q0 14 -14 14 H-112 q-16 0 -16 -14 v-6 q0 -10 6 -10 Z" fill="#fff8ec" {LINE}/>'
                '<path d="M-112 52 H128" stroke="#e3d5c4" stroke-width="4"/>'
                '<path d="M-92 -40 q16 -12 34 -14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>'
                '</g>')
    return (shadow(200, 352, 170, 12) + shoe(236, 226, 0.95, "#79b0dc", "#f6c453") + shoe(170, 292, 0.95, "#8fc3ea", "#f6c453")
            + sparkle(70, 110, 0.8) + sparkle(340, 120, 0.6, "#f48f9b"))


def octopus():
    """章魚: a cute pink octopus with eight curly arms."""
    col = "#f59a9a"
    arms = []
    for i in range(8):
        t = (i - 3.5) / 3.5
        th = math.radians(t * 64)
        dx, dy = math.sin(th), math.cos(th)
        px, py = dy, -dx
        sx, sy = 200 + t * 56, 196
        L = 150 - 56 * abs(dx)
        ex, ey = sx + L * dx, sy + L * dy
        c1 = (sx + 0.4 * L * dx + 18 * px, sy + 0.4 * L * dy + 18 * py)
        c2 = (sx + 0.75 * L * dx - 18 * px, sy + 0.75 * L * dy - 18 * py)
        sd = 1 if t >= 0 else -1
        path = f'M{sx:.1f} {sy:.1f} C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {ex:.1f} {ey:.1f}'
        curl = f'M{ex:.1f} {ey:.1f} q{sd * 16 + dx * 10:.1f} {12 * dy:.1f} {sd * 30:.1f} {-2:.1f} q{sd * 10:.1f} -16 {-sd * 4:.1f} -22 q{-sd * 12:.1f} -4 {-sd * 12:.1f} 8'
        path = (path, curl)
        arms.append((abs(t), path, ex, ey, dx, dy))
    out = "".join(tube(a[1][1], 13, col) + tube(a[1][0], 24, col) for a in sorted(arms, key=lambda a: -a[0]))
    suckers = "".join(f'<circle cx="{ex - 0.35 * 150 * dx * 0.5:.1f}" cy="{ey - 30 * dy:.1f}" r="5" fill="#ffd9d4"/>'
                      f'<circle cx="{ex - 0.7 * 150 * dx * 0.5:.1f}" cy="{ey - 60 * dy:.1f}" r="5" fill="#ffd9d4"/>'
                      for _, _, ex, ey, dx, dy in arms if abs(dx) < 0.6)
    head = f'<path d="M126 204 Q62 40 200 38 Q338 40 274 204 Q200 232 126 204 Z" fill="{col}" {LINE}/>'
    spots = ('<circle cx="146" cy="100" r="12" fill="#f7b9b3"/><circle cx="128" cy="138" r="7" fill="#f7b9b3"/>'
             '<path d="M152 78 q22 -20 48 -22" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>')
    return shadow(200, 362, 150, 10) + out + suckers + head + spots + face(200, 156, 1.1) + sparkle(338, 70, 0.8, "#8fc3ea")


def spider():
    """蜘蛛: a friendly lavender spider hanging from its thread, a small web in the corner."""
    rays = [math.radians(a) for a in (8, 30, 52, 74)]
    web = "".join(f'<path d="M14 14 L{14 + 160 * math.cos(a):.1f} {14 + 160 * math.sin(a):.1f}" stroke="#c9b8a6" stroke-width="3" stroke-linecap="round"/>'
                  for a in rays)
    for r in (56, 104, 150):
        pts = [(14 + r * math.cos(a), 14 + r * math.sin(a)) for a in rays]
        d = f'M{pts[0][0]:.1f} {pts[0][1]:.1f}' + "".join(
            f' Q{(pts[i][0] + pts[i + 1][0]) / 2 - r * 0.05:.1f} {(pts[i][1] + pts[i + 1][1]) / 2 - r * 0.05:.1f} {pts[i + 1][0]:.1f} {pts[i + 1][1]:.1f}'
            for i in range(3))
        web += f'<path d="{d}" fill="none" stroke="#c9b8a6" stroke-width="3" stroke-linecap="round"/>'
    thread = f'<path d="M200 10 V150" stroke="{INK}" stroke-width="3"/>'
    legs = []
    for side in (-1, 1):
        for k in range(4):
            sx, sy = 200 + side * 50, 200 + k * 22
            kx, ky = 200 + side * (112 + k * 6), 150 + k * 34
            fx, fy = 200 + side * (150 - k * 2), 214 + k * 44
            legs.append(tube(f'M{sx} {sy} L{kx} {ky} L{fx} {fy}', 12, "#9d8cc8"))
    body = f'<circle cx="200" cy="230" r="80" fill="#b9a6e0" {LINE}/>'
    shine = '<path d="M150 186 q14 -26 42 -32" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>'
    return (web + thread + "".join(legs) + body + shine + face(200, 236, 1.2) + sparkle(334, 70, 0.8)
            + sparkle(90, 340, 0.6, "#f48f9b"))


def giraffe():
    """長頸鹿: a giraffe with a long neck and spots, the whole animal standing."""
    c, spot, dark = "#f6c96a", "#d9894a", "#5a4436"
    legs = "".join(f'<rect x="{x}" y="256" width="24" height="96" rx="10" fill="{c}" {LINE}/>'
                   f'<rect x="{x}" y="336" width="24" height="18" rx="6" fill="{dark}" {THIN}/>'
                   for x in (86, 124, 196, 232))
    tail = (f'<path d="M66 214 q-22 30 -16 70" fill="none" {LINE}/>'
            f'<path d="M42 280 q8 -10 16 0 q4 16 -8 24 q-12 -8 -8 -24 Z" fill="{dark}" {THIN}/>')
    body = f'<rect x="62" y="188" width="208" height="96" rx="46" fill="{c}" {LINE}/>'
    neck = f'<path d="M206 214 L272 88 L310 104 L262 232 Z" fill="{c}" {LINE}/>'
    mane = f'<path d="M270 94 L212 206" stroke="{spot}" stroke-width="10" stroke-linecap="round"/>'
    body_cover = f'<rect x="190" y="194" width="74" height="80" rx="30" fill="{c}"/>'
    spots = "".join(f'<path d="M{x} {y} q14 -8 24 2 q6 14 -6 22 q-16 4 -22 -8 q-4 -10 4 -16 Z" fill="{spot}"/>'
                    for x, y in [(96, 210), (150, 204), (124, 246), (196, 216), (176, 252), (238, 226), (230, 180),
                                 (252, 140), (272, 110)])
    horns = (f'<path d="M282 52 l-4 -26 M308 52 l6 -24" {LINE}/>'
             f'<circle cx="277" cy="24" r="9" fill="{spot}" {THIN}/><circle cx="315" cy="26" r="9" fill="{spot}" {THIN}/>')
    ear = f'<path d="M270 66 q-30 -6 -40 6 q18 14 40 6 Z" fill="{c}" {THIN}/>'
    head = f'<path d="M262 76 q0 -30 34 -30 q26 0 34 24 l26 22 q10 14 -4 26 q-18 12 -44 4 q-46 -6 -46 -46 Z" fill="{c}" {LINE}/>'
    snout = (f'<path d="M330 92 q20 6 26 16 q-6 14 -26 12 Z" fill="#f3d9b5"/>'
             '<circle cx="344" cy="100" r="3.5" fill="#5a4436"/>'
             f'<ellipse cx="300" cy="78" rx="7.5" ry="9" fill="{EYE}"/><circle cx="302.5" cy="74.5" r="2.8" fill="#fff"/>'
             f'<ellipse cx="300" cy="100" rx="11" ry="7" fill="{BLUSH}" opacity=".75"/>'
             f'<path d="M326 116 q10 6 18 0" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>')
    return shadow(170, 356, 140, 10) + tail + legs + neck + body + body_cover + mane + spots + horns + ear + head + snout


def ship():
    """船: a little steamship with a red funnel on a thin strip of water."""
    hull = (f'<path d="M48 232 H356 L322 304 H86 Z" fill="#5f7fc4" {LINE}/>'
            '<path d="M70 280 H336" stroke="#ec5b56" stroke-width="10"/>'
            f'<path d="M48 232 H356 L322 304 H86 Z" fill="none" {LINE}/>')
    portholes = "".join(f'<circle cx="{x}" cy="256" r="9" fill="#cfe9fb" {THIN}/>' for x in (112, 152, 192, 232, 272, 312))
    cabin = (f'<rect x="110" y="170" width="170" height="64" rx="8" fill="#fff8ec" {LINE}/>'
             + "".join(f'<rect x="{x}" y="186" width="28" height="24" rx="5" fill="#cfe9fb" {THIN}/>' for x in (128, 170, 212))
             + f'<rect x="246" y="184" width="22" height="50" rx="4" fill="#f6c453" {THIN}/>')
    funnel = (f'<path d="M170 170 L176 104 H226 L232 170 Z" fill="#ec5b56" {LINE}/>'
              '<path d="M174 124 H228" stroke="#fff8ec" stroke-width="10"/>'
              f'<path d="M170 170 L176 104 H226 L232 170 Z" fill="none" {LINE}/>')
    smoke = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#c9b8a6" stroke-width="3"/>'
                    for x, y, r in [(214, 86, 14), (236, 64, 18), (266, 46, 22)])
    flag = (f'<path d="M320 232 V140" {THIN}/>'
            f'<path d="M320 142 L354 154 L320 168 Z" fill="#f6c453" {THIN}/>')
    water = ('<path d="M40 314 q20 -12 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#8fc3ea" stroke-width="7" stroke-linecap="round"/>'
             '<path d="M90 336 q20 -10 40 0 t40 0 M220 336 q20 -10 40 0 t40 0" fill="none" stroke="#bcd7f5" stroke-width="5" stroke-linecap="round"/>')
    return smoke + funnel + flag + cabin + hull + portholes + water


def book():
    """書: an open picture book with a picture on the left page and text on the right."""
    cover = f'<path d="M30 116 Q120 96 200 124 Q280 96 370 116 V318 Q280 300 200 330 Q120 300 30 318 Z" fill="#6fb3e6" {LINE}/>'
    left = f'<path d="M200 112 Q130 78 46 100 V298 Q130 280 200 312 Z" fill="#fffdf6" {LINE}/>'
    right = f'<path d="M200 112 Q270 78 354 100 V298 Q270 280 200 312 Z" fill="#fffdf6" {LINE}/>'
    pic = ('<path d="M70 250 Q110 200 150 236 Q166 220 184 234 V280 Q130 266 70 278 Z" fill="#a9dcc8"/>'
           f'<circle cx="104" cy="150" r="22" fill="#f6c453" {THIN}/>'
           f'<path d="M136 200 l14 -30 l14 30 Z" fill="#f9a8c6" {THIN}/>')
    lines = "".join(f'<path d="M222 {y} Q280 {y - 16} 332 {y - 8}" fill="none" stroke="#c9b8a6" stroke-width="6" stroke-linecap="round"/>'
                    for y in (140, 172, 204, 236, 268))
    ribbon = f'<path d="M206 300 V356 l10 -10 l10 10 V296" fill="#ec5b56" {THIN}/>'
    spine = f'<path d="M200 112 V312" stroke="{INK}" stroke-width="4"/>'
    return shadow(200, 340, 170, 10) + cover + ribbon + left + right + pic + lines + spine + sparkle(350, 60, 0.8) + sparkle(56, 60, 0.6, "#f48f9b")


def tree():
    """樹: a round leafy tree with a brown trunk."""
    trunk = (f'<path d="M178 230 L172 334 q-6 14 -26 20 H254 q-20 -6 -26 -20 L222 230 Z" fill="#c4935f" {LINE}/>'
             f'<path d="M200 270 q-14 -10 -30 -16 M206 300 q10 -8 20 -10" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>')
    blobs = [(200, 80, 56), (132, 112, 54), (268, 112, 54), (98, 176, 52), (302, 176, 52), (140, 232, 50), (260, 232, 50), (200, 244, 48)]
    canopy = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#7cc36c" {LINE}/>' for x, y, r in blobs)
    fill = '<ellipse cx="200" cy="166" rx="118" ry="96" fill="#7cc36c"/>'
    light = ('<circle cx="150" cy="130" r="34" fill="#9bd68a"/><circle cx="236" cy="120" r="24" fill="#9bd68a"/>'
             '<circle cx="190" cy="200" r="20" fill="#9bd68a"/>'
             '<path d="M118 120 q10 -30 40 -40" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".5"/>')
    return shadow(200, 356, 130, 12) + trunk + canopy + fill + light + sparkle(340, 60, 0.8)


ART = {
    "drum": drum,
    "bus": bus,
    "pants": pants,
    "truck": truck,
    "butterfly": butterfly,
    "flower": flower,
    "scissors": scissors,
    "bicycle": bicycle,
    "frog": frog,
    "pencil": pencil,
    "banana": banana,
    "shoes": shoes,
    "octopus": octopus,
    "spider": spider,
    "giraffe": giraffe,
    "ship": ship,
    "book": book,
    "tree": tree,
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
