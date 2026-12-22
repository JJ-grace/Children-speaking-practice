#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part ap.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_ap.py                  # every picture in this part
    python3 scripts/zhuyin_art_ap.py detective        # one picture
    python3 scripts/zhuyin_art_ap.py --sheet out.png  # also a contact sheet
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


def _kid(x, y, s=1.0, shirt="#f6c453", pants="#5b93d3", girl=False, hands=((-70, -110), (70, -110)),
         hair=HAIR, shoes=None, mouth="smile", extra=""):
    """A small standing child; x, y is the bottom centre, about 300*s tall. hands are hand points
    relative to the bottom centre."""
    shoes = shoes or ("#ec5b56" if girl else "#5f6475")
    o = [f'<g transform="translate({x},{y}) scale({s})">']
    for lx in (-20, 20):
        o.append(_limb(f"M{lx} -96 V-24", 20, SKIN))
        o.append(f'<path d="M{lx - 18} -2 Q{lx - 18} -24 {lx} -24 Q{lx + 18} -24 {lx + 18} -2 Z" fill="{shoes}" {THIN}/>')
    for side, (hx, hy) in zip((-1, 1), hands):
        sx = side * 34
        cx = (sx + hx) / 2 + side * 14
        cy = (-160 + hy) / 2 + 10
        o.append(_limb(f"M{sx} -160 Q{cx} {cy} {hx} {hy}", 17, shirt))
        o.append(f'<circle cx="{hx}" cy="{hy}" r="12" fill="{SKIN}" {THIN}/>')
    if girl:
        o.append(f'<path d="M-30 -176 Q0 -184 30 -176 L60 -78 Q0 -66 -60 -78 Z" fill="{shirt}" {LINE}/>')
        o.append(f'<path d="M-30 -176 Q0 -184 30 -176 L34 -156 Q0 -148 -34 -156 Z" fill="#ffffff" opacity=".45"/>')
    else:
        o.append(f'<path d="M-38 -112 H38 L42 -78 H4 L0 -92 L-4 -78 H-42 Z" fill="{pants}" {LINE}/>')
        o.append(f'<path d="M-38 -174 Q0 -184 38 -174 L42 -106 H-42 Z" fill="{shirt}" {LINE}/>')
    o.append(f'<rect x="-13" y="-196" width="26" height="24" rx="8" fill="{SKIN}" {THIN}/>')
    if girl:
        for side in (-1, 1):
            o.append(f'<circle cx="{side * 60}" cy="-258" r="20" fill="{hair}" {THIN}/>')
    o.append(f'<ellipse cx="0" cy="-246" rx="60" ry="58" fill="{SKIN}" {LINE}/>')
    o.append(f'<path d="M-60 -240 Q-64 -306 0 -306 Q64 -306 60 -240 Q44 -270 14 -272 Q-4 -260 -30 -266 Q-50 -262 -60 -240 Z" fill="{hair}" {THIN}/>')
    o.append(face(0, -238, 0.78, mouth=mouth, eye_gap=21))
    o.append(extra)
    o.append('</g>')
    return "".join(o)


# ---------- ㄣ ----------

def detective():
    """偵探: a child detective in a checked deerstalker hat and cape, peering through a big magnifying glass at footprints."""
    out = [shadow(200, 368, 160, 10)]
    # footprints on the ground, right
    for fx, fy, r in [(262, 352, -10), (318, 330, 12), (360, 356, -8)]:
        out.append(f'<g transform="translate({fx},{fy}) rotate({r})"><ellipse cx="0" cy="0" rx="11" ry="17" fill="#c9a27e"/>'
                   + "".join(f'<circle cx="{dx}" cy="-24" r="4.5" fill="#c9a27e"/>' for dx in (-9, -2, 5, 11)) + '</g>')
    # body: cape coat
    out.append(_limb("M108 290 V346", 20, SKIN) + _limb("M144 290 V346", 20, SKIN))
    out.append(f'<ellipse cx="104" cy="356" rx="20" ry="10" fill="#5f6475" {THIN}/><ellipse cx="150" cy="356" rx="20" ry="10" fill="#5f6475" {THIN}/>')
    out.append(f'<path d="M86 196 Q126 184 166 196 L178 300 H74 Z" fill="#c9a06a" {LINE}/>')
    out.append(f'<path d="M80 196 Q126 180 172 196 L188 252 Q126 268 64 252 Z" fill="#b5895a" {LINE}/>')
    out.append('<circle cx="126" cy="276" r="4" fill="#5a4436"/><circle cx="126" cy="292" r="4" fill="#5a4436"/>')
    # arm to the glass
    out.append(_limb("M160 214 Q196 236 220 228", 18, "#c9a06a"))
    out.append(f'<circle cx="222" cy="228" r="13" fill="{SKIN}" {THIN}/>')
    # head
    out.append(f'<ellipse cx="126" cy="140" rx="56" ry="54" fill="{SKIN}" {LINE}/>')
    out.append(face(132, 146, 0.78, eye_gap=20))
    # deerstalker hat, checked, peaks front and back, ear flaps
    out.append('<defs><clipPath id="dsh"><path d="M64 126 Q58 60 126 56 Q194 60 188 126 Z"/></clipPath></defs>')
    out.append(f'<path d="M64 126 Q58 60 126 56 Q194 60 188 126 Z" fill="#d8b47e" {LINE}/>')
    out.append('<g clip-path="url(#dsh)" stroke="#a87a4a" stroke-width="5">'
               + "".join(f'<path d="M{x} 40 V140"/>' for x in range(74, 190, 20))
               + "".join(f'<path d="M50 {y} H200"/>' for y in range(70, 130, 18)) + '</g>')
    out.append(f'<path d="M64 126 Q58 60 126 56 Q194 60 188 126 Z" fill="none" {LINE}/>')
    out.append(f'<path d="M184 118 Q220 116 232 132 Q206 138 184 132 Z" fill="#c49a62" {LINE}/>')
    out.append(f'<path d="M68 118 Q34 116 22 132 Q48 138 68 132 Z" fill="#c49a62" {LINE}/>')
    out.append(f'<path d="M72 122 Q62 160 78 176 Q90 160 86 124 Z" fill="#c49a62" {THIN}/>')
    out.append(f'<path d="M110 58 Q126 40 142 58" fill="none" stroke="#8a5a3c" stroke-width="6" stroke-linecap="round"/>')
    # magnifying glass over a footprint
    out.append(f'<g transform="rotate(-30 280 250)">'
               f'<rect x="270" y="296" width="22" height="72" rx="9" fill="#8a5a3c" {LINE}/>'
               f'<rect x="274" y="282" width="14" height="18" fill="#d9a84e" {THIN}/></g>')
    out.append(f'<circle cx="270" cy="226" r="66" fill="#e6f4fc" opacity=".9"/>')
    out.append('<g transform="translate(270,232) rotate(-12) scale(1.8)"><ellipse cx="0" cy="0" rx="11" ry="17" fill="#c9a27e"/>'
               + "".join(f'<circle cx="{dx}" cy="-24" r="4.5" fill="#c9a27e"/>' for dx in (-9, -2, 5, 11)) + '</g>')
    out.append(f'<circle cx="270" cy="226" r="66" fill="none" stroke="{INK}" stroke-width="18"/>'
               '<circle cx="270" cy="226" r="66" fill="none" stroke="#e8b85a" stroke-width="10"/>'
               '<path d="M228 196 q14 -26 40 -32" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".9"/>')
    out.append(f'<circle cx="222" cy="228" r="13" fill="{SKIN}" {THIN}/>')
    return "".join(out) + sparkle(352, 90, 0.8) + sparkle(40, 220, 0.6, "#8fc3ea")


def java_sparrow():
    """文鳥: a round grey java sparrow with a black cap, big white cheek patch and a thick pink-red beak, on a branch."""
    out = [shadow(200, 360, 120, 9)]
    out.append(f'<path d="M30 300 Q200 284 372 318" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
               '<path d="M30 300 Q200 284 372 318" fill="none" stroke="#b88a5e" stroke-width="13" stroke-linecap="round"/>'
               f'<path d="M320 310 q20 -30 50 -30 q-10 30 -50 30 Z" fill="#8fd07d" {THIN}/>'
               f'<path d="M70 298 q-26 -24 -50 -18 q14 26 50 18 Z" fill="#8fd07d" {THIN}/>')
    # tail
    out.append(f'<path d="M280 250 L366 286 L350 300 L270 280 Z" fill="#4a4a52" {LINE}/>')
    # body
    out.append(f'<path d="M110 200 Q110 120 190 112 Q280 110 296 210 Q300 290 210 296 Q120 296 110 200 Z" fill="#a6adbb" {LINE}/>')
    out.append(f'<path d="M140 250 Q170 300 230 292 Q190 284 170 244 Z" fill="#f3d6d6" opacity=".9"/>')
    out.append(f'<path d="M200 170 Q270 150 292 220 Q250 240 214 220 Q196 200 200 170 Z" fill="#949bab" {THIN}/>')
    # head: black cap, white cheek
    out.append(f'<circle cx="162" cy="150" r="66" fill="#3f3f46" {LINE}/>')
    out.append(f'<path d="M110 168 Q120 214 176 214 Q218 210 222 170 Q200 192 164 188 Q130 186 110 168 Z" fill="#ffffff" {THIN}/>')
    # eye with red ring
    out.append('<circle cx="146" cy="140" r="15" fill="#f07a7a"/><circle cx="146" cy="140" r="9" fill="#1e1e22"/>'
               '<circle cx="149" cy="137" r="3.5" fill="#fff"/>')
    out.append(f'<ellipse cx="170" cy="190" rx="12" ry="7" fill="{BLUSH}" opacity=".8"/>')
    # beak
    out.append(f'<path d="M110 136 Q74 146 80 172 Q100 176 120 166 Q124 150 110 136 Z" fill="#f2566a" {LINE}/>'
               '<path d="M86 160 Q100 160 116 156" fill="none" stroke="#c83a4e" stroke-width="3"/>'
               '<path d="M92 148 q8 -6 16 -4" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>')
    # feet
    out.append(f'<path d="M180 294 v14 M168 308 h24 M224 290 v14 M212 304 h24" stroke="#f2a0a8" stroke-width="7" stroke-linecap="round"/>')
    return "".join(out) + sparkle(330, 90, 0.8) + sparkle(60, 90, 0.6, "#f48f9b")


def sports_day():
    """運動會: a school sports day: flag bunting overhead and two children racing on a track toward a red finish tape."""
    out = []
    # track
    out.append(f'<path d="M20 372 L120 230 H280 L380 372 Z" fill="#e59a72" {LINE}/>')
    out.append('<path d="M120 372 L173 230 M200 372 V230 M280 372 L227 230" stroke="#fff" stroke-width="5"/>')
    # bunting
    out.append(f'<path d="M20 58 Q200 120 380 58" fill="none" {THIN}/>')
    cols = ["#ec5b56", "#f6c453", "#5b93d3", "#8fd07d", "#f48f9b", "#b18be0", "#f39a4e", "#5b93d3"]
    for i, c in enumerate(cols):
        t = (i + 0.5) / len(cols)
        x = 20 + 360 * t
        y = 58 + 4 * 62 * t * (1 - t) * 0.98
        out.append(f'<path d="M{x - 17} {y - 2} L{x + 17} {y + 2} L{x} {y + 38} Z" fill="{c}" {THIN}/>')
    # finish posts and tape
    out.append(f'<rect x="62" y="150" width="14" height="190" rx="5" fill="#ffffff" {THIN}/>'
               f'<rect x="324" y="150" width="14" height="190" rx="5" fill="#ffffff" {THIN}/>')
    # runners
    def runner(x, y, s, shirt, girl, flip):
        sc = f"scale({-s},{s})" if flip else f"scale({s})"
        return (f'<g transform="translate({x},{y}) {sc}">' + _limb("M-6 -60 L-34 -10", 18, SKIN) + _limb("M8 -60 L30 -28 L50 -24", 18, SKIN)
                + _limb("M-24 -140 L-52 -100", 15, SKIN) + _limb("M22 -140 L52 -160", 15, SKIN)
                + f'<path d="M-28 -150 Q0 -160 28 -150 L30 -60 H-30 Z" fill="{shirt}" {LINE}/>'
                + f'<rect x="-18" y="-130" width="36" height="28" rx="4" fill="#fff" {THIN}/>'
                + f'<path d="M-30 -74 H30 L32 -52 H-32 Z" fill="#5f6475" {THIN}/>'
                + f'<ellipse cx="0" cy="-196" rx="44" ry="42" fill="{SKIN}" {LINE}/>'
                + (f'<circle cx="-44" cy="-210" r="15" fill="{HAIR}" {THIN}/><circle cx="44" cy="-210" r="15" fill="{HAIR}" {THIN}/>' if girl else '')
                + f'<path d="M-44 -192 Q-48 -242 0 -242 Q48 -242 44 -192 Q30 -216 0 -216 Q-30 -216 -44 -192 Z" fill="{HAIR}" {THIN}/>'
                + f'<path d="M-44 -212 H44" stroke="#ec5b56" stroke-width="8"/>'
                + face(4, -192, 0.58, mouth="open", eye_gap=18) + '</g>')
    out.append(runner(150, 352, 1.0, "#8fc3ea", False, False))
    out.append(runner(268, 338, 0.86, "#f9b7c6", True, False))
    out.append('<path d="M69 232 Q200 262 331 232" fill="none" stroke="#ec5b56" stroke-width="9" stroke-linecap="round"/>')
    return "".join(out) + sparkle(352, 140, 0.7) + sparkle(46, 130, 0.6, "#8fc3ea")


# ---------- ㄤ ----------

def twins():
    """雙胞胎: two identical children with the same face, hair, striped shirt and cap, side by side, mirror images."""
    out = [shadow(200, 362, 160, 10)]
    for x, flip in ((122, -1), (278, 1)):
        stripes = (f'<path d="M-40 -150 H40 M-41 -132 H41" stroke="#ffffff" stroke-width="8" opacity=".9"/>')
        cap = (f'<path d="M-58 -262 Q-56 -318 0 -318 Q56 -318 58 -262 Z" fill="#ec5b56" {LINE}/>'
               f'<path d="M{flip * 30} -268 Q{flip * 90} -270 {flip * 96} -254 Q{flip * 60} -248 {flip * 30} -256 Z" fill="#c94440" {THIN}/>'
               '<circle cx="0" cy="-318" r="8" fill="#ec5b56" stroke="#8a6a55" stroke-width="3.5"/>')
        hands = ((-62, -112), (62, -112))
        out.append(_kid(x, 360, 0.95, shirt="#6fc2c0", pants="#5b6fb0", hands=hands, extra=stripes + cap))
    out.append(f'<circle cx="200" cy="254" r="13" fill="{SKIN}" {THIN}/>')
    # a little heart between them
    out.append(f'<path d="M200 52 c-10 -16 -32 -6 -22 12 l22 22 l22 -22 c10 -18 -12 -28 -22 -12 Z" fill="#f48f9b" {THIN}/>')
    return "".join(out) + sparkle(330, 40, 0.7) + sparkle(40, 120, 0.6, "#8fc3ea") + sparkle(362, 140, 0.6)


def double_decker_bus():
    """雙層巴士: a tall red double-decker bus with two rows of windows and a staircase-shaped front."""
    out = [shadow(200, 350, 170, 11)]
    out.append(f'<path d="M36 312 V100 Q36 72 64 72 H330 Q362 72 364 104 V312 Z" fill="#e8504a" {LINE}/>')
    out.append('<path d="M36 196 H364" stroke="#c43a36" stroke-width="10"/>'
               '<path d="M36 196 H364" stroke="#f6c453" stroke-width="5"/>')
    # upper windows
    for x in (56, 126, 196, 266):
        out.append(f'<rect x="{x}" y="96" width="58" height="72" rx="10" fill="#cfe9fb" {THIN}/>'
                   f'<path d="M{x + 10} 110 l18 -6" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<rect x="334" y="96" width="22" height="72" rx="8" fill="#cfe9fb" {THIN}/>')
    # lower windows and door
    for x in (56, 126, 196):
        out.append(f'<rect x="{x}" y="214" width="58" height="56" rx="10" fill="#cfe9fb" {THIN}/>')
    out.append(f'<rect x="268" y="214" width="46" height="94" rx="6" fill="#bfe1f5" {THIN}/>'
               '<path d="M291 216 V306" stroke="#8a6a55" stroke-width="3.5"/>')
    out.append(f'<rect x="326" y="214" width="30" height="56" rx="8" fill="#cfe9fb" {THIN}/>')
    out.append(f'<rect x="340" y="282" width="18" height="12" rx="4" fill="#fff4b0" {THIN}/>')
    out.append(f'<rect x="28" y="304" width="344" height="18" rx="8" fill="#5f6475" {THIN}/>')
    for x in (100, 300):
        out.append(f'<circle cx="{x}" cy="320" r="28" fill="#4a4047" {LINE}/><circle cx="{x}" cy="320" r="11" fill="#c9cdd6"/>')
    return "".join(out) + sparkle(372, 50, 0.7) + sparkle(30, 46, 0.6, "#8fc3ea")


def wave_splash():
    """浪花: a big blue ocean wave curling over, its crest breaking into white foam and flying spray drops."""
    out = [shadow(200, 366, 160, 9)]
    out.append(f'<path d="M30 360 C30 250 70 140 180 100 C270 70 350 110 356 180 C360 230 316 250 290 226 '
               f'C270 206 290 176 270 166 C230 150 200 210 220 270 C232 310 280 340 370 350 V362 Z" fill="#5fa8e0" {LINE}/>')
    out.append(f'<path d="M60 360 C64 270 100 190 170 150 C150 220 160 300 230 340 C270 356 330 356 370 352 V362 Z" fill="#8cc6ee"/>')
    out.append('<path d="M90 300 C100 240 130 200 170 176" fill="none" stroke="#c9e6fb" stroke-width="8" stroke-linecap="round" opacity=".9"/>')
    # foam on the crest
    out.append(f'<path d="M150 112 Q160 86 190 90 Q204 64 236 74 Q262 56 290 76 Q322 70 334 98 Q362 104 356 138 '
               f'Q368 168 340 178 Q336 200 312 196 Q300 172 306 160 Q290 146 300 130 Q270 116 250 128 Q226 106 200 124 Q180 108 150 112 Z" '
               f'fill="#ffffff" {LINE}/>')
    for x, y, r in [(110, 90, 12), (138, 60, 9), (180, 44, 8), (300, 40, 10), (350, 66, 8), (88, 128, 7), (250, 36, 6)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" {THIN}/>')
    for x, y in [(70, 330), (330, 300)]:
        out.append(f'<path d="M{x - 26} {y} q13 -12 26 0 q13 12 26 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>')
    return "".join(out)


def harbor():
    """港口: a harbour: a tall container crane on the quay loading a ship stacked with coloured containers."""
    out = []
    # water
    out.append(f'<path d="M20 290 H380 V360 Q200 372 20 360 Z" fill="#8cc6ee" {LINE}/>')
    out.append('<path d="M60 330 q15 -10 30 0 q15 10 30 0 M220 344 q15 -10 30 0 q15 10 30 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    # quay on the right
    out.append(f'<rect x="290" y="250" width="96" height="50" rx="4" fill="#c9b8a6" {LINE}/>')
    for x in (300, 330, 360):
        out.append(f'<circle cx="{x + 6}" cy="276" r="7" fill="#8a7a6a"/>')
    # crane
    out.append(f'<g fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round">'
               '<path d="M300 250 V70 M360 250 V70 M300 200 L360 140 M300 140 L360 90"/></g>'
               '<g fill="none" stroke="#f39a4e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">'
               '<path d="M300 250 V70 M360 250 V70 M300 200 L360 140 M300 140 L360 90"/></g>')
    out.append(f'<rect x="120" y="58" width="262" height="22" rx="4" fill="#f39a4e" {LINE}/>')
    out.append(f'<rect x="290" y="80" width="40" height="30" rx="5" fill="#cfe9fb" {THIN}/>')
    out.append(f'<path d="M176 80 V138" stroke="{INK}" stroke-width="4"/>'
               f'<rect x="164" y="74" width="24" height="12" rx="3" fill="#5f6475" {THIN}/>')
    out.append(f'<rect x="138" y="138" width="76" height="34" rx="3" fill="#5b93d3" {THIN}/>'
               '<path d="M152 144 V166 M166 144 V166 M180 144 V166 M194 144 V166" stroke="#3f72ad" stroke-width="3"/>')
    # ship
    out.append(f'<path d="M28 262 H286 L262 316 H54 Z" fill="#3f5c8c" {LINE}/>'
               '<path d="M40 284 H276" stroke="#ec5b56" stroke-width="7"/>')
    out.append(f'<rect x="44" y="196" width="36" height="66" rx="4" fill="#ffffff" {THIN}/>'
               f'<rect x="52" y="206" width="20" height="14" rx="3" fill="#cfe9fb" {THIN}/>')
    conts = [(90, 230, "#ec5b56"), (152, 230, "#8fd07d"), (214, 230, "#f6c453"), (90, 202, "#f6c453"), (152, 202, "#5b93d3")]
    for x, y, c in conts:
        out.append(f'<rect x="{x}" y="{y}" width="60" height="30" rx="3" fill="{c}" {THIN}/>'
                   f'<path d="M{x + 14} {y + 6} V{y + 24} M{x + 30} {y + 6} V{y + 24} M{x + 46} {y + 6} V{y + 24}" stroke="#000" stroke-opacity=".15" stroke-width="3"/>')
    return "".join(out) + sparkle(60, 90, 0.8) + sparkle(240, 110, 0.6, "#8fc3ea")


def cockroach():
    """蟑螂: a friendly shiny brown cockroach seen from above, with very long curving antennae and spiky legs."""
    out = [shadow(200, 360, 110, 10)]
    # legs
    for side in (-1, 1):
        for y, dy, dx in [(200, -30, 80), (250, 10, 96), (296, 56, 84)]:
            x0 = 200 + side * 44
            d = f"M{x0} {y} L{200 + side * dx} {y + dy * 0.4} L{200 + side * (dx + 30)} {y + dy}"
            out.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'
                       f'<path d="{d}" fill="none" stroke="#8a5a3c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')
    # antennae
    for side in (-1, 1):
        d = f"M{200 + side * 16} 116 C{200 + side * 40} 60 {200 + side * 110} 40 {200 + side * 160} 70"
        out.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
                   f'<path d="{d}" fill="none" stroke="#8a5a3c" stroke-width="4" stroke-linecap="round"/>')
    # body / wings
    out.append(f'<ellipse cx="200" cy="250" rx="72" ry="104" fill="#a8683e" {LINE}/>')
    out.append(f'<path d="M200 170 V350" stroke="{INK}" stroke-width="4"/>')
    out.append('<path d="M164 200 q-14 50 -4 100" fill="none" stroke="#e0a77a" stroke-width="9" stroke-linecap="round" opacity=".8"/>')
    out.append('<path d="M236 210 q10 40 2 80" fill="none" stroke="#c88858" stroke-width="7" stroke-linecap="round" opacity=".8"/>')
    # pronotum + head
    out.append(f'<path d="M136 172 Q138 120 200 118 Q262 120 264 172 Q200 190 136 172 Z" fill="#d9a06a" {LINE}/>')
    out.append(f'<ellipse cx="200" cy="146" rx="40" ry="30" fill="#c58a56" {THIN}/>')
    out.append(face(200, 140, 0.68, eye_gap=18))
    return "".join(out) + sparkle(330, 300, 0.7) + sparkle(70, 300, 0.6, "#8fc3ea")


def shop():
    """商店: a small shop front with a striped awning, a window full of goods and an open door."""
    out = [shadow(200, 362, 170, 9)]
    out.append(f'<rect x="44" y="120" width="312" height="234" fill="#fff1d6" {LINE}/>')
    # sign board with shopping bag pictogram
    out.append(f'<rect x="104" y="48" width="192" height="58" rx="10" fill="#8fd07d" {LINE}/>')
    out.append(f'<path d="M180 70 H220 L226 98 H174 Z" fill="#ffffff" {THIN}/><path d="M190 70 q10 -18 20 0" fill="none" {THIN}/>')
    out.append(f'<path d="M150 77 h14 M236 77 h14" stroke="#fff" stroke-width="6" stroke-linecap="round"/>')
    # awning
    for i in range(7):
        x = 34 + i * 47.4
        c = "#ec5b56" if i % 2 == 0 else "#ffffff"
        out.append(f'<path d="M{x} 110 H{x + 47.4} V160 Q{x + 23.7} 180 {x} 160 Z" fill="{c}" {THIN}/>')
    out.append(f'<path d="M34 110 H366" {LINE}/>')
    # window with goods
    out.append(f'<rect x="64" y="196" width="170" height="114" rx="6" fill="#d8eefb" {LINE}/>')
    out.append(f'<path d="M72 258 H226 M72 302 H226" stroke="{INK}" stroke-width="4"/>')
    for x, c in [(84, "#ec5b56"), (110, "#f39a4e"), (136, "#f6c453")]:
        out.append(f'<circle cx="{x}" cy="246" r="11" fill="{c}" {THIN}/>')
    out.append(f'<rect x="166" y="218" width="18" height="38" rx="5" fill="#8fc3ea" {THIN}/>'
               f'<rect x="192" y="226" width="22" height="30" rx="4" fill="#f9b7c6" {THIN}/>'
               f'<rect x="84" y="276" width="34" height="24" rx="4" fill="#f6c453" {THIN}/>'
               f'<rect x="128" y="270" width="26" height="30" rx="4" fill="#8fd07d" {THIN}/>'
               f'<path d="M170 300 q14 -40 28 0 Z" fill="#c98a5e" {THIN}/>')
    # door
    out.append(f'<rect x="254" y="196" width="84" height="158" rx="6" fill="#c98a5e" {LINE}/>'
               f'<rect x="266" y="210" width="60" height="58" rx="6" fill="#d8eefb" {THIN}/>'
               '<circle cx="324" cy="290" r="6" fill="#f6c453"/>')
    # flower pot
    out.append(f'<path d="M30 330 h34 l-5 26 h-24 Z" fill="#e59a72" {THIN}/>'
               f'<circle cx="40" cy="320" r="9" fill="#f48f9b" {THIN}/><circle cx="56" cy="316" r="9" fill="#f6c453" {THIN}/>')
    return "".join(out) + sparkle(352, 60, 0.7)


def dress():
    """洋裝: a girl's flowery one-piece dress with puff sleeves and a full skirt, on a hanger."""
    out = [shadow(200, 372, 120, 8)]
    out.append(f'<path d="M200 46 q0 -20 16 -20 q14 0 14 14 q0 12 -14 20 L200 72" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
               f'<path d="M200 70 L96 110 Q86 118 100 120 H300 Q314 118 304 110 Z" fill="#d9b48a" {LINE}/>')
    col = "#8fc3ea"
    out.append(f'<path d="M150 104 Q128 108 106 128 Q94 158 112 170 L148 156 Z" fill="{col}" {LINE}/>'
               f'<path d="M250 104 Q272 108 294 128 Q306 158 288 170 L252 156 Z" fill="{col}" {LINE}/>')
    out.append(f'<path d="M150 104 Q200 128 250 104 L254 218 Q330 280 342 352 Q200 382 58 352 Q70 280 146 218 Z" fill="{col}" {LINE}/>')
    out.append(f'<path d="M146 214 Q200 232 254 214" fill="none" stroke="#f48f9b" stroke-width="12"/>')
    out.append(f'<path d="M190 220 l-14 -12 v24 Z M210 220 l14 -12 v24 Z" fill="#f48f9b" {THIN}/><circle cx="200" cy="220" r="7" fill="#f48f9b" {THIN}/>')
    out.append(f'<path d="M170 110 Q200 140 230 110" fill="#ffffff" {THIN}/>')
    for x, y, c in [(178, 170, "#ffffff"), (226, 164, "#f9b7c6"), (120, 300, "#ffffff"), (176, 270, "#f9b7c6"), (230, 300, "#ffffff"),
                    (280, 270, "#f6c453"), (150, 340, "#f6c453"), (270, 340, "#f9b7c6"), (110, 340, "#f9b7c6"), (210, 346, "#ffffff")]:
        out.append("".join(f'<circle cx="{x + 7 * math.cos(a)}" cy="{y + 7 * math.sin(a)}" r="6" fill="{c}"/>' for a in [i * math.pi * 2 / 5 for i in range(5)])
                   + f'<circle cx="{x}" cy="{y}" r="4" fill="#f6c453"/>')
    out.append(f'<path d="M60 352 q20 12 40 0 q20 12 40 0 q20 12 40 0 q20 12 40 0 q20 12 40 0 q20 12 40 0 q20 12 40 0" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>')
    return "".join(out) + sparkle(340, 90, 0.8) + sparkle(64, 210, 0.6, "#f48f9b")


def paddle():
    """槳: one wooden boat paddle lying diagonally, its wide blade dripping water."""
    out = [shadow(200, 360, 150, 10)]
    out.append('<g transform="rotate(38 200 200)">')
    out.append(f'<rect x="188" y="-10" width="24" height="220" rx="10" fill="#d9a06a" {LINE}/>')
    out.append(f'<rect x="168" y="-24" width="64" height="22" rx="10" fill="#c98a5e" {LINE}/>')
    out.append(f'<rect x="186" y="60" width="28" height="30" rx="6" fill="#ec5b56" {THIN}/>')
    out.append(f'<path d="M188 200 Q150 230 152 330 Q160 400 200 408 Q240 400 248 330 Q250 230 212 200 Z" fill="#e8b77c" {LINE}/>')
    out.append('<path d="M200 232 V384" stroke="#c98a5e" stroke-width="5" stroke-linecap="round"/>'
               '<path d="M170 260 Q166 320 176 370" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>'
               '<path d="M198 0 V180" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>')
    out.append('</g>')
    for x, y, s in [(90, 330, 1.0), (60, 300, 0.7), (118, 352, 0.6)]:
        out.append(f'<path transform="translate({x},{y}) scale({s})" d="M0 -16 Q10 -2 10 6 A10 10 0 0 1 -10 6 Q-10 -2 0 -16 Z" fill="#8fc3ea" {THIN}/>')
    return "".join(out) + sparkle(330, 300, 0.7) + sparkle(80, 90, 0.7, "#8fc3ea")


def medal():
    """獎牌: a gold medal hanging from a red-and-blue V ribbon, with a laurel ring and a raised star."""
    out = [shadow(200, 370, 90, 9)]
    out.append(f'<path d="M110 30 L176 220 H224 L290 30 H244 L200 160 L156 30 Z" fill="#ec5b56" {LINE}/>')
    out.append('<path d="M130 32 L184 196 M270 32 L216 196" stroke="#5b93d3" stroke-width="12"/>')
    out.append(f'<path d="M110 30 L176 220 H224 L290 30 H244 L200 160 L156 30 Z" fill="none" {LINE}/>')
    out.append(f'<rect x="170" y="206" width="60" height="26" rx="6" fill="#f6c453" {LINE}/>')
    out.append(f'<circle cx="200" cy="284" r="84" fill="#f6c453" {LINE}/>')
    out.append(f'<circle cx="200" cy="284" r="64" fill="#fbd96e" stroke="#e0a83a" stroke-width="5"/>')
    pts = []
    for i in range(10):
        r = 42 if i % 2 == 0 else 18
        a = -math.pi / 2 + i * math.pi / 5
        pts.append(f"{200 + r * math.cos(a):.1f},{286 + r * math.sin(a):.1f}")
    out.append(f'<polygon points="{" ".join(pts)}" fill="#f2b630" {THIN}/>')
    for side in (-1, 1):
        for k in range(5):
            a = math.radians(120 + k * 22) if side < 0 else math.radians(60 - k * 22)
            x = 200 + 74 * math.cos(a)
            y = 284 + 74 * math.sin(a)
            out.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="5" ry="10" transform="rotate({math.degrees(a) + 90 * side:.0f} {x:.1f} {y:.1f})" fill="#e0a83a"/>')
    out.append('<path d="M148 250 q14 -30 44 -38" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>')
    return "".join(out) + sparkle(318, 230, 0.9) + sparkle(84, 300, 0.7) + sparkle(320, 340, 0.5, "#f48f9b")


def perfume():
    """香水: a faceted pink glass perfume bottle with a squeeze bulb and tassel, scent swirls and hearts floating out."""
    out = [shadow(190, 362, 110, 10)]
    out.append(f'<path d="M112 196 Q104 186 116 180 H264 Q276 186 268 196 L286 320 Q290 352 258 354 H122 Q90 352 94 320 Z" fill="#f9c6d6" {LINE}/>')
    out.append(f'<path d="M122 226 H258 L270 320 Q272 340 252 342 H128 Q108 340 110 320 Z" fill="#f48fb0" opacity=".85"/>')
    out.append('<path d="M128 200 L118 318 M252 200 L262 318" stroke="#fff" stroke-width="4" opacity=".6"/>'
               '<path d="M136 238 Q132 290 140 326" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>')
    out.append(f'<rect x="160" y="270" width="60" height="40" rx="8" fill="#fff8f2" {THIN}/>'
               f'<path d="M190 300 c-6 -10 -20 -4 -14 6 l14 12 l14 -12 c6 -10 -8 -16 -14 -6 Z" transform="translate(0,-14)" fill="#f48f9b"/>')
    out.append(f'<rect x="166" y="150" width="48" height="32" rx="5" fill="#f6c453" {LINE}/>')
    out.append(f'<rect x="174" y="126" width="32" height="26" rx="5" fill="#e0b040" {THIN}/>')
    # tube to bulb
    out.append(f'<path d="M206 138 Q256 120 270 150" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
               '<path d="M206 138 Q256 120 270 150" fill="none" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<ellipse cx="290" cy="180" rx="30" ry="38" fill="#ec5b8a" {LINE}/>'
               '<path d="M274 166 q4 -14 16 -18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>')
    out.append(f'<path d="M290 218 V236" {THIN}/><path d="M282 236 h16 l6 40 h-28 Z" fill="#f6c453" {THIN}/>'
               '<path d="M284 246 v26 M290 246 v28 M296 246 v26" stroke="#e0a83a" stroke-width="3"/>')
    # mist from nozzle
    out.append('<path d="M172 136 q-30 -10 -40 -40 q-6 -24 20 -26 q20 4 6 22" fill="none" stroke="#b9a3e8" stroke-width="7" stroke-linecap="round"/>'
               '<path d="M120 120 q-30 0 -40 -30 q-4 -26 22 -22" fill="none" stroke="#f7b3c6" stroke-width="6" stroke-linecap="round"/>')
    for x, y, s, c in [(70, 140, 0.8, "#f48f9b"), (120, 46, 0.7, "#b9a3e8"), (60, 60, 0.6, "#f48f9b")]:
        out.append(f'<path transform="translate({x},{y}) scale({s})" d="M0 6 c-10 -16 -32 -6 -22 12 l22 22 l22 -22 c10 -18 -12 -28 -22 -12 Z" fill="{c}"/>')
    for x, y in [(160, 96), (100, 100), (140, 70)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="4" fill="#d9c8f2"/>')
    return "".join(out) + sparkle(340, 280, 0.7)


def alley():
    """巷子: a narrow lane squeezed between two rows of houses, running into the distance, with a scooter parked in it."""
    out = []
    vx, vy = 200, 150
    # lane ground
    out.append(f'<path d="M96 372 L186 190 H214 L304 372 Z" fill="#d9cfc2" {LINE}/>')
    out.append('<path d="M200 200 V214 M200 236 V256 M200 286 V316 M200 346 V372" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    # left houses (wall face receding)
    out.append(f'<path d="M20 30 L186 150 V190 L96 372 H20 Z" fill="#f6d8b8" {LINE}/>')
    out.append(f'<path d="M380 30 L214 150 V190 L304 372 H380 Z" fill="#cfe0f0" {LINE}/>')
    # house divisions + windows, left
    for x0, top, bot in [(60, 60, 290), (120, 103, 250), (160, 132, 214)]:
        out.append(f'<path d="M{x0} {top} V{bot}" stroke="{INK}" stroke-width="3.5"/>')
    out.append(f'<path d="M30 70 L50 84 V150 L30 140 Z" fill="#a9d2f1" {THIN}/><path d="M76 106 L100 122 V172 L76 158 Z" fill="#a9d2f1" {THIN}/>'
               f'<path d="M132 142 L146 152 V186 L132 178 Z" fill="#a9d2f1" {THIN}/>'
               f'<path d="M30 236 L60 250 V350 L30 350 Z" fill="#c98a5e" {THIN}/>')
    out.append(f'<path d="M370 70 L350 84 V150 L370 140 Z" fill="#a9d2f1" {THIN}/><path d="M324 106 L300 122 V172 L324 158 Z" fill="#a9d2f1" {THIN}/>'
               f'<path d="M268 142 L254 152 V186 L268 178 Z" fill="#a9d2f1" {THIN}/>'
               f'<path d="M340 60 V290 M280 103 V250 M240 132 V214" stroke="{INK}" stroke-width="3.5"/>'
               f'<path d="M370 236 L340 250 V350 L370 350 Z" fill="#8fc3ea" {THIN}/>')
    # potted plant on the left
    out.append(f'<path d="M80 330 h30 l-4 26 h-22 Z" fill="#e59a72" {THIN}/>'
               f'<path d="M95 330 q-20 -30 -6 -40 q6 18 6 40 q4 -28 22 -34 q0 26 -22 34" fill="#8fd07d" {THIN}/>')
    # laundry line high across
    out.append(f'<path d="M100 96 Q200 130 300 96" fill="none" {THIN}/>'
               f'<path d="M150 112 h26 v28 h-26 Z" fill="#f9b7c6" {THIN}/><path d="M218 114 h24 l4 24 h-32 Z" fill="#f6c453" {THIN}/>')
    # scooter (side view)
    out.append(shadow(232, 352, 60, 7))
    out.append('<g transform="translate(232,330) scale(0.9)">'
               f'<circle cx="-44" cy="12" r="18" fill="#4a4047" {LINE}/><circle cx="46" cy="12" r="18" fill="#4a4047" {LINE}/>'
               f'<path d="M-60 6 Q-64 -30 -30 -30 H10 L22 6 Z" fill="#8fd3c8" {LINE}/>'
               f'<path d="M-56 -32 Q-30 -46 -4 -34 Q-30 -24 -56 -32 Z" fill="#5a4436" {THIN}/>'
               f'<path d="M22 6 L40 -60" stroke="{INK}" stroke-width="12" stroke-linecap="round"/><path d="M22 6 L40 -60" stroke="#8fd3c8" stroke-width="6" stroke-linecap="round"/>'
               f'<path d="M28 -62 H56" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
               f'<path d="M36 -10 Q54 -12 60 6" fill="none" stroke="{INK}" stroke-width="5"/></g>')
    return "".join(out)


def deck_chair():
    """躺椅: a reclining wooden beach lounger with striped fabric, a sun umbrella above and sunglasses on the seat."""
    out = [shadow(200, 360, 170, 10)]
    # umbrella
    out.append(f'<path d="M318 70 L282 356" stroke="{INK}" stroke-width="12" stroke-linecap="round"/><path d="M318 70 L282 356" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<path d="M200 110 Q250 26 380 56 Q378 76 372 84 Q330 70 300 92 Q260 80 238 104 Q216 98 200 110 Z" fill="#f6c453" {LINE}/>'
               '<path d="M238 104 Q270 50 320 44 M300 92 Q320 60 352 52" fill="none" stroke="#ec5b56" stroke-width="12" stroke-linecap="round" opacity=".85"/>')
    # lounger frame (side view): back reclined on the left, seat, leg rest
    out.append(f'<path d="M70 340 L110 260 M330 340 L300 280 M140 290 L170 340" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
               '<path d="M70 340 L110 260 M330 340 L300 280 M140 290 L170 340" stroke="#d9a06a" stroke-width="8" stroke-linecap="round"/>')
    out.append(f'<path d="M50 150 L120 280 H310 L340 300" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>'
               '<path d="M50 150 L120 280 H310 L340 300" fill="none" stroke="#c98a5e" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>')
    # fabric
    out.append('<defs><clipPath id="dcf"><path d="M62 160 L124 270 H306 L304 254 H134 L84 150 Z"/></clipPath></defs>')
    out.append(f'<path d="M62 160 L124 270 H306 L304 254 H134 L84 150 Z" fill="#ffffff" {THIN}/>')
    out.append('<g clip-path="url(#dcf)">' + "".join(f'<rect x="{x}" y="140" width="20" height="140" fill="#5b93d3" transform="skewX(-28)"/>' for x in range(150, 480, 40)) + '</g>')
    out.append(f'<path d="M62 160 L124 270 H306 L304 254 H134 L84 150 Z" fill="none" {THIN}/>')
    out.append(f'<path d="M56 146 q8 -18 28 -6 L86 156 L62 164 Z" fill="#f48f9b" {THIN}/>')
    # sunglasses + drink
    out.append(f'<g transform="translate(220,244)"><ellipse cx="-16" cy="0" rx="14" ry="10" fill="#4a4047" {THIN}/><ellipse cx="16" cy="0" rx="14" ry="10" fill="#4a4047" {THIN}/>'
               f'<path d="M-2 -2 h4" {THIN}/></g>')
    out.append(f'<path d="M352 300 h28 l-4 50 h-20 Z" fill="#f6c453" {THIN}/><path d="M368 300 l10 -30" {THIN}/><circle cx="360" cy="300" r="8" fill="#8fd07d" {THIN}/>')
    return "".join(out) + sparkle(60, 60, 0.9) + sparkle(170, 70, 0.6, "#8fc3ea")


def potato_chips():
    """洋芋片: a torn-open puffy chip bag with a potato picture, golden wavy chips spilling out in front."""
    out = [shadow(200, 362, 160, 10)]
    out.append(f'<path d="M96 80 L108 64 L120 80 L132 64 L144 80 L156 64 L168 80 L180 64 L192 80 L204 64 L216 80 L228 64 L240 80 L252 64 L264 80 L276 64 L288 80 '
               f'Q312 200 290 330 H110 Q88 200 112 80 Z" fill="#f39a4e" {LINE}/>')
    out.append(f'<path d="M106 300 Q200 286 294 300 L290 330 H110 Z" fill="#ec5b56" opacity=".7"/>')
    out.append(f'<ellipse cx="200" cy="190" rx="70" ry="62" fill="#fff4cf" {THIN}/>')
    # potato with a smile
    out.append(f'<path d="M150 196 Q148 150 196 148 Q250 146 252 188 Q254 232 200 234 Q150 236 150 196 Z" fill="#d9a86a" {LINE}/>'
               '<circle cx="176" cy="172" r="3" fill="#a87a4a"/><circle cx="230" cy="214" r="3" fill="#a87a4a"/>')
    out.append(face(200, 186, 0.6, eye_gap=18))
    out.append('<path d="M124 110 Q120 200 132 280" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".45"/>')
    # opening
    out.append(f'<path d="M112 84 Q200 112 288 84" fill="none" stroke="#c97a30" stroke-width="6"/>')
    # spilled chips
    chips = [(70, 330, -20), (120, 350, 10), (180, 356, -8), (240, 350, 18), (300, 344, -10), (340, 320, 24), (60, 286, 30),
             (330, 270, -24), (90, 60, 12), (310, 50, -18)]
    for x, y, r in chips:
        out.append(f'<g transform="translate({x},{y}) rotate({r})"><path d="M-26 0 Q-24 -20 0 -20 Q24 -22 28 0 Q24 18 0 18 Q-26 18 -26 0 Z" fill="#fbd26e" {THIN}/>'
                   '<path d="M-14 -4 q14 6 28 0" fill="none" stroke="#e0a83a" stroke-width="3" stroke-linecap="round"/>'
                   '<circle cx="-8" cy="8" r="2" fill="#e0a83a"/><circle cx="10" cy="-10" r="2" fill="#e0a83a"/></g>')
    return "".join(out)


def certificate():
    """獎狀: an award certificate paper with a decorative border, squiggle lines for words and a gold rosette seal with ribbons."""
    out = [shadow(200, 360, 160, 10)]
    out.append(f'<rect x="34" y="64" width="332" height="270" rx="10" fill="#fffaf0" {LINE}/>')
    out.append(f'<rect x="52" y="82" width="296" height="234" rx="6" fill="none" stroke="#e8b85a" stroke-width="7"/>')
    out.append(f'<rect x="62" y="92" width="276" height="214" rx="4" fill="none" stroke="#ec5b56" stroke-width="3"/>')
    for x, y in [(52, 82), (348, 82), (52, 316), (348, 316)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="10" fill="#ec5b56" {THIN}/>')
    # title: a wide red band with a bold squiggle
    out.append('<path d="M126 124 q12 -14 24 0 t24 0 t24 0 t24 0 t24 0 t24 0" fill="none" stroke="#ec5b56" stroke-width="10" stroke-linecap="round"/>')
    for y, w in [(168, 230), (198, 230), (228, 180)]:
        out.append(f'<path d="M86 {y} q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" '
                   f'fill="none" stroke="#b8a898" stroke-width="5" stroke-linecap="round" stroke-dasharray="{w} 400"/>')
    out.append('<path d="M86 278 H170" stroke="#b8a898" stroke-width="4" stroke-linecap="round"/>')
    # rosette seal
    out.append(f'<path d="M262 290 L240 362 L262 350 L276 368 L290 300 Z" fill="#ec5b56" {THIN}/>'
               f'<path d="M294 290 L316 362 L294 350 L280 368 L266 300 Z" fill="#5b93d3" {THIN}/>')
    pts = []
    for i in range(24):
        r = 46 if i % 2 == 0 else 38
        a = i * math.pi / 12
        pts.append(f"{278 + r * math.cos(a):.1f},{266 + r * math.sin(a):.1f}")
    out.append(f'<polygon points="{" ".join(pts)}" fill="#f6c453" {THIN}/>')
    out.append(f'<circle cx="278" cy="266" r="28" fill="#fbd96e" stroke="#e0a83a" stroke-width="4"/>')
    pts = []
    for i in range(10):
        r = 18 if i % 2 == 0 else 8
        a = -math.pi / 2 + i * math.pi / 5
        pts.append(f"{278 + r * math.cos(a):.1f},{267 + r * math.sin(a):.1f}")
    out.append(f'<polygon points="{" ".join(pts)}" fill="#ec5b56"/>')
    return "".join(out) + sparkle(352, 44, 0.8) + sparkle(40, 50, 0.6, "#f48f9b")


def photo_album():
    """相簿: an open photo album, each page holding little photos with corner tabs: a family, a house, a pet, a beach."""
    out = [shadow(200, 352, 170, 10)]
    out.append(f'<path d="M22 110 Q110 92 200 116 Q290 92 378 110 V330 Q290 312 200 336 Q110 312 22 330 Z" fill="#c98a5e" {LINE}/>')
    out.append(f'<path d="M34 104 Q112 86 200 108 V322 Q112 300 34 318 Z" fill="#fff4e2" {LINE}/>'
               f'<path d="M366 104 Q288 86 200 108 V322 Q288 300 366 318 Z" fill="#fff4e2" {LINE}/>')
    out.append(f'<path d="M200 108 V322" stroke="{INK}" stroke-width="5"/>')

    def photo(x, y, r, inner):
        return (f'<g transform="translate({x},{y}) rotate({r})"><rect x="-58" y="-46" width="116" height="92" rx="4" fill="#ffffff" {THIN}/>'
                f'<g><rect x="-48" y="-36" width="96" height="66" fill="#bfe1f5"/>{inner}</g>'
                f'<rect x="-48" y="-36" width="96" height="66" fill="none" {THIN}/>'
                + "".join(f'<path d="M{cx} {cy} l{dx} 0 l{-dx} {dy} Z" fill="#5a4436"/>' for cx, cy, dx, dy in
                          [(-50, -38, 18, 18), (50, -38, -18, 18), (-50, 32, 18, -18), (50, 32, -18, -18)]) + '</g>')
    sun_house = ('<rect x="-48" y="10" width="96" height="20" fill="#a9dc8a"/><circle cx="28" cy="-18" r="10" fill="#f6c453"/>'
                 '<path d="M-30 12 V-4 L-14 -18 L2 -4 V12 Z" fill="#ec5b56"/><rect x="-20" y="0" width="10" height="12" fill="#fff"/>')
    family = ('<rect x="-48" y="14" width="96" height="16" fill="#a9dc8a"/>'
              f'<circle cx="-20" cy="-10" r="11" fill="{SKIN}"/><rect x="-30" y="2" width="20" height="26" rx="6" fill="#5b93d3"/>'
              f'<circle cx="14" cy="-4" r="9" fill="{SKIN}"/><rect x="6" y="6" width="16" height="22" rx="6" fill="#f48f9b"/>'
              '<path d="M-31 -14 q11 -14 22 0 M5 -8 q9 -12 18 0" fill="#5a4436"/>')
    beach = ('<rect x="-48" y="0" width="96" height="14" fill="#5fa8e0"/><rect x="-48" y="14" width="96" height="16" fill="#f6dca0"/>'
             '<circle cx="-22" cy="-16" r="10" fill="#f6c453"/>')
    cat = ('<rect x="-48" y="14" width="96" height="16" fill="#f9d2a6"/><ellipse cx="0" cy="8" rx="22" ry="18" fill="#f6c87e"/>'
           '<path d="M-18 -4 L-14 -22 L-4 -8 M18 -4 L14 -22 L4 -8" fill="#f6c87e"/><circle cx="-7" cy="4" r="2.5" fill="#5a4436"/><circle cx="7" cy="4" r="2.5" fill="#5a4436"/>')
    out.append(photo(112, 160, -6, family) + photo(118, 260, 4, sun_house) + photo(288, 158, 5, cat) + photo(284, 258, -4, beach))
    return "".join(out) + sparkle(352, 56, 0.8) + sparkle(40, 60, 0.6, "#f48f9b")


def incense_burner():
    """香爐: a round bronze temple incense burner on three legs, with lit incense sticks sending up curly smoke."""
    out = [shadow(200, 364, 130, 10)]
    # sticks
    for x, tilt in [(170, -10), (200, 0), (230, 10)]:
        x2 = x + tilt * 1.5
        out.append(f'<path d="M{x} 200 L{x2} 110" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
                   f'<path d="M{x} 200 L{x2} 110" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>'
                   f'<circle cx="{x2}" cy="108" r="5" fill="#f39a4e"/>')
    # smoke
    out.append('<path d="M185 100 C165 80 200 66 180 44 C166 28 186 14 196 10 M200 100 C220 80 196 64 216 46 C230 32 214 20 218 8 '
               'M245 104 C262 84 240 70 258 54" fill="none" stroke="#cfc8d6" stroke-width="7" stroke-linecap="round"/>')
    # legs
    for x, d in [(110, -1), (290, 1), (200, 0)]:
        out.append(f'<path d="M{x} 290 Q{x + d * 14} 330 {x + d * 22} 352" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
                   f'<path d="M{x} 290 Q{x + d * 14} 330 {x + d * 22} 352" fill="none" stroke="#c99a46" stroke-width="12" stroke-linecap="round"/>')
    # handles
    for side in (-1, 1):
        out.append(f'<path d="M{200 + side * 110} 204 q{side * 40} -6 {side * 36} 30 q{-side * 4} 22 {-side * 30} 22" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
                   f'<path d="M{200 + side * 110} 204 q{side * 40} -6 {side * 36} 30 q{-side * 4} 22 {-side * 30} 22" fill="none" stroke="#e0b056" stroke-width="8" stroke-linecap="round"/>')
    # pot
    out.append(f'<path d="M86 210 Q84 310 200 316 Q316 310 314 210 Z" fill="#d9a54e" {LINE}/>')
    out.append(f'<ellipse cx="200" cy="208" rx="122" ry="26" fill="#e8bd62" {LINE}/>')
    out.append(f'<ellipse cx="200" cy="208" rx="100" ry="16" fill="#a8a0a0"/>')
    out.append('<path d="M106 250 Q200 270 294 250" fill="none" stroke="#b98432" stroke-width="5"/>'
               '<path d="M110 236 q0 40 30 64" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>')
    # cloud motif
    out.append('<path d="M180 286 q0 -14 12 -10 q4 -12 16 -4 q12 -4 12 10" fill="none" stroke="#b98432" stroke-width="5" stroke-linecap="round"/>')
    return "".join(out) + sparkle(330, 90, 0.7) + sparkle(70, 130, 0.6)


def scented_sachet():
    """香包: a little embroidered Dragon Boat Festival sachet shaped like a zongzi, on a five-colour string, with a tassel."""
    out = [shadow(200, 372, 70, 8)]
    # hanging loop
    out.append(f'<path d="M200 140 L176 40 Q200 20 224 40 Z" fill="none" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>'
               '<path d="M200 140 L176 40 Q200 20 224 40 Z" fill="none" stroke="#ec5b56" stroke-width="5" stroke-linejoin="round"/>')
    # bead
    out.append(f'<circle cx="200" cy="138" r="12" fill="#f6c453" {THIN}/>')
    # pouch: triangle (zongzi) shape
    out.append(f'<path d="M200 150 Q214 150 296 268 Q304 284 286 288 H114 Q96 284 104 268 Q186 150 200 150 Z" fill="#ec5b56" {LINE}/>')
    out.append(f'<path d="M150 230 H250 L262 250 H138 Z" fill="#f6c453" {THIN}/>')
    # embroidered flower
    for k in range(6):
        a = k * math.pi / 3
        out.append(f'<ellipse cx="{200 + 14 * math.cos(a):.1f}" cy="{206 + 14 * math.sin(a):.1f}" rx="9" ry="6" transform="rotate({math.degrees(a):.0f} {200 + 14 * math.cos(a):.1f} {206 + 14 * math.sin(a):.1f})" fill="#f9b7c6"/>')
    out.append('<circle cx="200" cy="206" r="6" fill="#f6c453"/>')
    out.append('<path d="M140 270 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#8fd07d" stroke-width="4" stroke-linecap="round"/>')
    out.append('<path d="M178 172 q-20 30 -36 56" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>')
    # five-colour tassel
    out.append(f'<circle cx="200" cy="296" r="9" fill="#f6c453" {THIN}/>')
    for i, c in enumerate(["#ec5b56", "#f6c453", "#8fd07d", "#5b93d3", "#b18be0"]):
        x = 186 + i * 7
        out.append(f'<path d="M{x} 300 Q{x + (i - 2) * 3} 330 {x + (i - 2) * 6} 360" fill="none" stroke="{c}" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<rect x="184" y="300" width="32" height="12" rx="4" fill="#f6c453" {THIN}/>')
    return "".join(out) + sparkle(300, 100, 0.8) + sparkle(100, 120, 0.6, "#f48f9b") + sparkle(320, 330, 0.5, "#8fd07d")


def robe():
    """長袍: a long traditional Chinese robe on a hanger, reaching nearly to the floor, with a stand-up collar and knot buttons down the side."""
    out = [shadow(200, 374, 100, 8)]
    out.append(f'<path d="M200 40 q0 -18 14 -18 q14 0 14 14 q0 10 -14 18 L200 60" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
               f'<path d="M200 58 L104 92 Q94 100 108 102 H292 Q306 100 296 92 Z" fill="#d9b48a" {LINE}/>')
    col = "#5b80c4"
    # sleeves (long)
    out.append(f'<path d="M156 92 Q100 104 70 150 L52 232 Q70 244 92 236 L116 160 Z" fill="{col}" {LINE}/>'
               f'<path d="M244 92 Q300 104 330 150 L348 232 Q330 244 308 236 L284 160 Z" fill="{col}" {LINE}/>'
               f'<path d="M52 232 Q70 244 92 236 L96 220 Q74 228 56 218 Z" fill="#9ab4e4" {THIN}/>'
               f'<path d="M348 232 Q330 244 308 236 L304 220 Q326 228 344 218 Z" fill="#9ab4e4" {THIN}/>')
    # body to floor
    out.append(f'<path d="M156 92 Q200 106 244 92 L254 200 L274 366 H126 L146 200 Z" fill="{col}" {LINE}/>')
    # side slit
    out.append(f'<path d="M262 300 L270 366" stroke="{INK}" stroke-width="4"/>')
    # stand collar
    out.append(f'<path d="M176 86 Q200 98 224 86 L222 108 Q200 118 178 108 Z" fill="#9ab4e4" {THIN}/>')
    # diagonal front opening with frog buttons
    out.append(f'<path d="M200 112 Q228 124 246 128 L250 186" fill="none" stroke="#9ab4e4" stroke-width="10" stroke-linecap="round"/>')
    for x, y in [(214, 120), (236, 126), (250, 150), (252, 176)]:
        out.append(f'<path d="M{x - 10} {y} h20" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/><circle cx="{x}" cy="{y}" r="4" fill="#f6c453"/>')
    # cloud pattern
    for x, y in [(180, 220), (226, 270), (170, 320), (220, 340)]:
        out.append(f'<path d="M{x - 12} {y} q0 -12 10 -8 q4 -10 14 -2 q10 -2 10 8" fill="none" stroke="#9ab4e4" stroke-width="4" stroke-linecap="round"/>')
    out.append('<path d="M160 130 Q154 240 146 340" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".3"/>')
    return "".join(out) + sparkle(340, 90, 0.7) + sparkle(56, 300, 0.6, "#f48f9b")


# ---------- ㄥ ----------

def nail():
    """釘子: a shiny metal nail half hammered into a wooden plank, with two more nails lying beside it."""
    out = [shadow(200, 352, 170, 10)]
    out.append(f'<path d="M30 230 L340 200 L372 236 V300 L62 330 L30 294 Z" fill="#d9a06a" {LINE}/>')
    out.append(f'<path d="M30 230 L340 200 L372 236 L62 266 Z" fill="#e8b77c" {LINE}/>')
    out.append('<path d="M70 250 q60 -14 120 -8 t110 -12 M110 296 q60 -8 120 -4" fill="none" stroke="#c48a56" stroke-width="4" stroke-linecap="round"/>'
               f'<ellipse cx="270" cy="300" rx="14" ry="8" fill="#c48a56"/>')
    # nail standing in the plank
    out.append(f'<path d="M190 244 V120" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
               '<path d="M190 244 V120" stroke="#c7ccd6" stroke-width="12" stroke-linecap="round"/>'
               '<path d="M186 230 V128" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<ellipse cx="190" cy="112" rx="34" ry="12" fill="#b4bac6" {LINE}/>'
               f'<ellipse cx="190" cy="104" rx="34" ry="12" fill="#dfe3ea" {LINE}/>')
    out.append(f'<ellipse cx="190" cy="246" rx="16" ry="5" fill="#8a5a3c" opacity=".6"/>')
    # impact lines
    out.append('<path d="M130 92 l-22 -14 M140 66 l-10 -22 M250 92 l22 -14 M240 66 l10 -22" stroke="#f6c453" stroke-width="7" stroke-linecap="round"/>')
    # loose nails
    for x, y, r in [(110, 356, -6), (270, 352, 10)]:
        out.append(f'<g transform="translate({x},{y}) rotate({r})"><path d="M-50 0 H40 L54 0" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
                   '<path d="M-50 0 H44" stroke="#c7ccd6" stroke-width="7" stroke-linecap="round"/>'
                   f'<rect x="-62" y="-14" width="12" height="28" rx="4" fill="#dfe3ea" {THIN}/>'
                   '<path d="M44 -4 L58 0 L44 4 Z" fill="#c7ccd6"/></g>')
    return "".join(out) + sparkle(340, 90, 0.8) + sparkle(60, 140, 0.6, "#8fc3ea")


def well():
    """井: an old round stone well with a little tiled roof on two posts, a crank, and a wooden bucket on a rope."""
    out = [shadow(200, 362, 150, 11)]
    # posts
    for x in (96, 304):
        out.append(f'<rect x="{x - 10}" y="100" width="20" height="170" rx="4" fill="#c98a5e" {LINE}/>')
    # roof
    out.append(f'<path d="M50 112 L200 36 L350 112 Q200 126 50 112 Z" fill="#d9734e" {LINE}/>'
               '<path d="M110 82 L120 118 M160 58 L166 122 M240 58 L234 122 M290 82 L280 118" stroke="#b8553a" stroke-width="5" stroke-linecap="round"/>')
    # axle + crank
    out.append(f'<rect x="96" y="150" width="208" height="16" rx="6" fill="#b5895a" {THIN}/>'
               f'<path d="M304 158 h26 v28 h14" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
               '<path d="M304 158 h26 v28 h14" fill="none" stroke="#8a8f9c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(f'<rect x="150" y="146" width="40" height="24" rx="6" fill="#e8d6b0" {THIN}/>')
    # rope + bucket
    out.append(f'<path d="M170 170 V218" stroke="{INK}" stroke-width="4"/>')
    out.append(f'<path d="M146 222 H194 L188 262 H152 Z" fill="#d9a06a" {LINE}/>'
               '<path d="M148 236 H192 M150 250 H190" stroke="#8a8f9c" stroke-width="4"/>'
               f'<path d="M148 222 Q170 200 192 222" fill="none" {THIN}/>')
    # stone wall: cylinder
    out.append(f'<path d="M64 250 V336 Q200 370 336 336 V250 Z" fill="#c9cdd6" {LINE}/>')
    out.append('<path d="M64 290 Q200 318 336 290 M64 318 Q200 348 336 318" fill="none" stroke="#9aa0ad" stroke-width="4"/>'
               '<path d="M110 262 V302 M170 268 V308 M230 268 V308 M290 262 V302 M140 304 V336 M200 310 V346 M262 304 V338" stroke="#9aa0ad" stroke-width="4"/>')
    out.append(f'<ellipse cx="200" cy="250" rx="136" ry="30" fill="#dfe2e8" {LINE}/>')
    out.append(f'<ellipse cx="200" cy="252" rx="108" ry="18" fill="#3f5c8c"/>')
    out.append('<path d="M150 254 q20 -6 40 0" fill="none" stroke="#8cc6ee" stroke-width="4" stroke-linecap="round"/>')
    # bucket drawn again in front of the opening
    out.append(f'<path d="M146 212 H194 L188 252 H152 Z" fill="#d9a06a" {LINE}/>'
               '<path d="M148 226 H192 M150 240 H190" stroke="#8a8f9c" stroke-width="4"/>')
    return "".join(out) + sparkle(350, 220, 0.7) + sparkle(40, 180, 0.6, "#8fc3ea")


def shadow_pic():
    """影子: a child standing in the sunshine with a long dark shadow stretching away across the ground."""
    out = []
    # sun
    out.append(f'<circle cx="56" cy="58" r="28" fill="#f6c453" {LINE}/>')
    for k in range(8):
        a = k * math.pi / 4
        out.append(f'<path d="M{56 + 38 * math.cos(a):.0f} {58 + 38 * math.sin(a):.0f} L{56 + 50 * math.cos(a):.0f} {58 + 50 * math.sin(a):.0f}" stroke="#f6c453" stroke-width="8" stroke-linecap="round"/>')
    # ground
    out.append(f'<ellipse cx="210" cy="336" rx="176" ry="40" fill="#cfe8b4" {THIN}/>')
    # shadow: a stretched dark copy of the child lying on the ground, from the feet to the right
    out.append('<g transform="matrix(0.1 0.24 -0.62 -0.08 160 334)" opacity=".5" fill="#3c3446">'
               '<path d="M-38 0 V-96 H-42 V-176 Q0 -186 42 -176 V-96 H38 V0 H6 V-80 H-6 V0 Z"/>'
               '<rect x="-14" y="-200" width="28" height="30"/>'
               '<ellipse cx="0" cy="-248" rx="62" ry="60"/>'
               '<path d="M-36 -164 L-74 -110 M36 -164 L74 -110" stroke="#3c3446" stroke-width="24" stroke-linecap="round"/></g>')
    out.append(_kid(160, 334, 0.84, shirt="#f6c453", pants="#5b93d3"))
    return "".join(out) + sparkle(352, 100, 0.6, "#8fc3ea")


def campfire():
    """營火: a campfire of crossed logs in a ring of stones, big flames and sparks, with two marshmallows toasting on sticks."""
    out = [shadow(200, 352, 160, 12)]
    # flames
    out.append(f'<path d="M200 70 C230 120 290 140 280 230 C276 290 240 310 200 312 C160 310 124 290 120 230 C114 170 160 150 164 110 '
               f'C184 136 186 100 200 70 Z" fill="#f39a4e" {LINE}/>')
    out.append('<path d="M200 140 C222 170 250 190 244 240 C240 280 220 296 200 296 C180 296 160 280 156 244 C152 210 180 200 186 170 C194 184 198 160 200 140 Z" fill="#f6c453"/>'
               '<path d="M200 210 C212 228 222 240 218 262 C214 282 186 282 182 262 C180 244 194 236 200 210 Z" fill="#fff4b0"/>')
    # sparks
    for x, y, r in [(130, 100, 5), (280, 90, 6), (250, 52, 4), (150, 60, 4), (320, 150, 4), (86, 160, 4)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f6c453"/>')
    # logs crossed
    for a in (-18, 18):
        out.append(f'<g transform="rotate({a} 200 304)"><rect x="96" y="288" width="208" height="34" rx="17" fill="#a8683e" {LINE}/>'
                   f'<ellipse cx="290" cy="305" rx="12" ry="15" fill="#e8b77c" {THIN}/></g>')
    # stones
    for x, y, rx in [(70, 334, 26), (120, 348, 24), (176, 354, 24), (232, 354, 24), (286, 348, 24), (334, 334, 26)]:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="16" fill="#b8bcc6" {THIN}/>')
    # marshmallow sticks
    for side in (-1, 1):
        x0, y0 = 200 + side * 196, 250
        x1, y1 = 200 + side * 104, 170
        out.append(f'<path d="M{x0} {y0} L{x1} {y1}" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
                   f'<path d="M{x0} {y0} L{x1} {y1}" stroke="#c98a5e" stroke-width="5" stroke-linecap="round"/>')
        mx, my = 200 + side * 112, 176
        out.append(f'<g transform="rotate({side * 40} {mx} {my})"><rect x="{mx - 16}" y="{my - 14}" width="32" height="28" rx="10" fill="#fff8f2" {THIN}/>'
                   f'<rect x="{mx - 16}" y="{my - 14}" width="12" height="28" rx="6" fill="#e8b77c" opacity=".7"/></g>')
    return "".join(out)


def pupa():
    """蛹: a green chrysalis with gold dots hanging by a silk thread from a twig, a leaf beside it."""
    out = [shadow(200, 366, 60, 8)]
    out.append(f'<path d="M30 70 Q200 54 372 84" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
               '<path d="M30 70 Q200 54 372 84" fill="none" stroke="#b88a5e" stroke-width="13" stroke-linecap="round"/>')
    out.append(f'<path d="M286 78 q30 -60 86 -50 q-20 54 -86 50 Z" fill="#8fd07d" {LINE}/><path d="M296 74 q34 -26 66 -38" fill="none" stroke="#5aa95f" stroke-width="4"/>')
    out.append(f'<path d="M80 70 q-20 50 10 90 q30 -40 -10 -90 Z" fill="#a9dc8a" {LINE}/>')
    out.append(f'<path d="M200 62 V96" stroke="#e8e4da" stroke-width="7" stroke-linecap="round"/><path d="M200 62 V96" {THIN}/>')
    out.append(f'<path d="M200 96 C240 100 262 150 258 200 C254 250 240 290 214 326 Q200 346 186 326 C160 290 146 250 142 200 '
               f'C138 150 160 100 200 96 Z" fill="#9fdc8a" {LINE}/>')
    out.append('<path d="M150 170 Q200 190 250 170 M152 226 Q200 244 248 226 M164 276 Q200 290 236 276" fill="none" stroke="#6dbb6a" stroke-width="4" stroke-linecap="round"/>')
    out.append('<path d="M168 128 q-16 40 -12 90" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/>')
    for x, y in [(176, 182), (196, 186), (216, 186), (236, 180)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="4.5" fill="#f6c453" stroke="#c99a26" stroke-width="1.5"/>')
    out.append(face(200, 214, 0.65, eye_gap=18))
    return "".join(out) + sparkle(320, 260, 0.8) + sparkle(80, 260, 0.6, "#f48f9b")


def folding_screen():
    """屏風: a painted folding screen of four tall panels standing in a zigzag, with mountains, a pine and a moon painted across them."""
    out = [shadow(200, 352, 170, 11)]
    xs = [36, 118, 200, 282, 364]
    tops = [90, 70, 90, 70, 90]
    bots = [330, 346, 330, 346, 330]
    for i in range(4):
        x0, x1 = xs[i], xs[i + 1]
        shade = "#fff6e2" if i % 2 == 0 else "#f4e6c8"
        out.append(f'<path d="M{x0} {tops[i]} L{x1} {tops[i + 1]} L{x1} {bots[i + 1]} L{x0} {bots[i]} Z" fill="#a8483e" {LINE}/>')
        ix0, ix1 = x0 + 9, x1 - 9
        t0 = tops[i] + 12 + (tops[i + 1] - tops[i]) * 9 / 82
        t1 = tops[i + 1] + 12 - (tops[i + 1] - tops[i]) * 9 / 82
        b0 = bots[i] - 12 + (bots[i + 1] - bots[i]) * 9 / 82
        b1 = bots[i + 1] - 12 - (bots[i + 1] - bots[i]) * 9 / 82
        out.append(f'<path d="M{ix0} {t0} L{ix1} {t1} L{ix1} {b1} L{ix0} {b0} Z" fill="{shade}" {THIN}/>')
    # painting across panels: moon, mountains, pine
    out.append('<circle cx="300" cy="134" r="18" fill="#f6c453" opacity=".9"/>')
    out.append('<path d="M46 280 L100 190 L140 250 L196 160 L260 262 L300 214 L354 286" fill="none" stroke="#7fa7cf" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>')
    out.append('<path d="M86 222 l-22 34 h44 Z M86 196 l-18 30 h36 Z" fill="#6dbb6a"/><path d="M86 256 v24" stroke="#8a5a3c" stroke-width="5"/>')
    for x, y in [(230, 300), (252, 296), (160, 306)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="7" fill="#f48f9b"/>')
    out.append('<path d="M200 130 q12 -8 24 0 M214 118 q10 -6 20 0" fill="none" stroke="#5a4436" stroke-width="3" stroke-linecap="round"/>')
    # feet
    for x, y in zip(xs, bots):
        out.append(f'<rect x="{x - 10}" y="{y - 2}" width="20" height="14" rx="4" fill="#7a3830" {THIN}/>')
    return "".join(out) + sparkle(200, 40, 0.7) + sparkle(30, 50, 0.6, "#f48f9b")


def bouquet():
    """捧花: a bride's round bouquet of roses wrapped in pink paper with a big ribbon bow, held up in two hands."""
    out = [shadow(200, 372, 80, 8)]
    # wrapping cone
    out.append(f'<path d="M84 160 L200 360 L316 160 Q200 190 84 160 Z" fill="#f9c6d6" {LINE}/>')
    out.append(f'<path d="M120 170 L200 350 L170 172 Z" fill="#fbdbe5" opacity=".9"/>')
    # leaves
    for x, y, r in [(96, 150, -40), (304, 150, 40), (140, 92, -20), (260, 92, 20)]:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="16" ry="30" transform="rotate({r} {x} {y})" fill="#8fd07d" {THIN}/>')
    # roses
    def rose(x, y, r, c, d):
        return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" {LINE}/>'
                f'<path d="M{x - r * 0.5} {y} q{r * 0.5} {-r * 0.7} {r} 0 q{-r * 0.3} {r * 0.5} {-r * 0.6} {r * 0.3} M{x - r * 0.2} {y - r * 0.2} q{r * 0.3} {-r * 0.2} {r * 0.4} {r * 0.1}" '
                f'fill="none" stroke="{d}" stroke-width="4" stroke-linecap="round"/>')
    out.append(rose(130, 140, 30, "#fff4f6", "#e8b3c0") + rose(270, 140, 30, "#fff4f6", "#e8b3c0"))
    out.append(rose(164, 96, 30, "#f48fb0", "#d0608a") + rose(236, 96, 30, "#f6c453", "#d9a030"))
    out.append(rose(200, 140, 34, "#ec5b56", "#b83a36") + rose(200, 62, 26, "#fff4f6", "#e8b3c0"))
    for x, y in [(116, 104), (284, 104), (236, 168), (164, 168)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="6" fill="#ffffff" {THIN}/>')
    # hands holding the wrapping
    for x, y in [(176, 296), (226, 300)]:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="28" ry="20" fill="{SKIN}" {LINE}/>'
                   f'<path d="M{x - 14} {y - 6} h22 M{x - 14} {y + 6} h22" stroke="#e0b89a" stroke-width="3" stroke-linecap="round"/>')
    # bow
    out.append(f'<path d="M200 226 L150 202 L156 246 Z M200 226 L250 202 L244 246 Z" fill="#ec5b8a" {LINE}/>'
               f'<path d="M196 230 L178 300 L194 292 M204 230 L222 300 L206 292" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
               '<path d="M196 230 L178 300 M204 230 L222 300" stroke="#ec5b8a" stroke-width="6" stroke-linecap="round"/>'
               f'<circle cx="200" cy="226" r="11" fill="#ec5b8a" {LINE}/>')
    return "".join(out) + sparkle(340, 60, 0.8) + sparkle(56, 60, 0.7, "#f48f9b") + sparkle(352, 250, 0.5)


def chinese_knot():
    """中國結: a red Chinese decorative knot woven in a diamond lattice, hanging from a cord, with a long red tassel."""
    out = [shadow(200, 374, 50, 7)]
    out.append(f'<path d="M200 20 V70" stroke="{INK}" stroke-width="12" stroke-linecap="round"/><path d="M200 20 V70" stroke="#d93a36" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<circle cx="200" cy="76" r="12" fill="#f6c453" {THIN}/>')
    # loops at the four corners
    for ang in (0, 90, 180, 270):
        out.append(f'<g transform="rotate({ang} 200 180)"><circle cx="200" cy="74" r="16" fill="none" stroke="{INK}" stroke-width="14"/>'
                   '<circle cx="200" cy="74" r="16" fill="none" stroke="#e8504a" stroke-width="8"/></g>')
    # diamond body
    out.append(f'<path d="M200 90 L290 180 L200 270 L110 180 Z" fill="#e8504a" {LINE}/>')
    out.append('<defs><clipPath id="ckd"><path d="M200 90 L290 180 L200 270 L110 180 Z"/></clipPath></defs>')
    lines = "".join(f'<path d="M{110 + k * 22} 90 L{110 + k * 22 + 180} 270 M{290 - k * 22} 90 L{290 - k * 22 - 180} 270"/>' for k in range(-4, 9))
    out.append(f'<g clip-path="url(#ckd)" fill="none" stroke="#b8302c" stroke-width="5">{lines}</g>')
    out.append(f'<g clip-path="url(#ckd)" fill="none" stroke="#ff8a80" stroke-width="2" opacity=".8">{lines}</g>')
    out.append(f'<path d="M200 90 L290 180 L200 270 L110 180 Z" fill="none" {LINE}/>')
    # bead + tassel
    out.append(f'<path d="M200 270 V290" stroke="#d93a36" stroke-width="6"/><circle cx="200" cy="296" r="12" fill="#f6c453" {THIN}/>')
    out.append(f'<path d="M184 312 H216 L226 370 H174 Z" fill="#e8504a" {LINE}/>'
               '<path d="M188 320 L182 366 M196 320 L194 366 M204 320 L206 366 M212 320 L218 366" stroke="#b8302c" stroke-width="3"/>'
               f'<rect x="182" y="304" width="36" height="14" rx="4" fill="#f6c453" {THIN}/>')
    return "".join(out) + sparkle(320, 100, 0.8) + sparkle(84, 300, 0.6) + sparkle(330, 300, 0.5, "#f48f9b")


def vine():
    """藤蔓: a green vine with heart-shaped leaves and curly tendrils climbing up and along a wooden picket fence."""
    out = [shadow(200, 360, 170, 9)]
    for x in range(44, 370, 56):
        out.append(f'<path d="M{x} 352 V110 L{x + 20} 86 L{x + 40} 110 V352 Z" fill="#f2dcbc" {LINE}/>')
    out.append(f'<rect x="30" y="160" width="340" height="22" rx="4" fill="#e3c69e" {THIN}/><rect x="30" y="276" width="340" height="22" rx="4" fill="#e3c69e" {THIN}/>')
    stem = "M40 352 C90 300 70 240 130 220 C190 200 170 140 230 130 C290 120 300 190 350 150 C366 136 360 110 372 96"
    out.append(f'<path d="{stem}" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
               f'<path d="{stem}" fill="none" stroke="#5aa95f" stroke-width="8" stroke-linecap="round"/>')
    # tendrils
    for x, y, s in [(110, 262, 1), (196, 152, -1), (300, 160, 1), (78, 312, -1)]:
        out.append(f'<path d="M{x} {y} q{s * 20} -6 {s * 22} -24 q0 -14 {-s * 12} -12 q{-s * 10} 4 {-s * 2} 12" fill="none" stroke="#5aa95f" stroke-width="5" stroke-linecap="round"/>')
    # leaves
    for x, y, r in [(96, 300, -30), (150, 214, 20), (126, 240, -60), (210, 140, -20), (250, 134, 40), (330, 160, -40),
                    (356, 118, 10), (60, 336, 30), (284, 150, 60)]:
        out.append(f'<g transform="translate({x},{y}) rotate({r})"><path d="M0 0 c-26 -6 -30 -34 -10 -40 c6 -2 10 2 10 8 c0 -6 4 -10 10 -8 c20 6 16 34 -10 40 Z" '
                   f'fill="#8fd07d" {THIN}/><path d="M0 -2 V-28" stroke="#5aa95f" stroke-width="3"/></g>')
    return "".join(out) + sparkle(60, 60, 0.7) + sparkle(260, 60, 0.6, "#8fc3ea")


def hailstones():
    """冰雹: a grey storm cloud dropping round white ice balls that bounce on the ground and pile up."""
    out = [shadow(200, 362, 170, 9)]
    out.append(f'<path d="M80 150 Q40 150 44 114 Q50 80 88 84 Q100 40 150 46 Q180 14 226 32 Q268 18 292 56 Q340 54 350 96 Q370 140 322 150 Z" fill="#a9adba" {LINE}/>')
    out.append('<path d="M100 120 q30 -6 46 -30 M200 70 q30 -10 50 6" fill="none" stroke="#c9ccd6" stroke-width="8" stroke-linecap="round"/>')
    out.append(face(204, 112, 0.7, mouth="", eye_gap=20))
    out.append('<path d="M196 136 q8 -6 16 0" fill="none" stroke="#5a4436" stroke-width="3.5" stroke-linecap="round"/>')

    def ball(x, y, r):
        return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#eaf4fc" {THIN}/>'
                f'<circle cx="{x - r * 0.35}" cy="{y - r * 0.35}" r="{r * 0.3}" fill="#fff"/>'
                f'<path d="M{x + r * 0.1} {y + r * 0.5} q{r * 0.4} 0 {r * 0.5} {-r * 0.4}" fill="none" stroke="#bcd7f5" stroke-width="3" stroke-linecap="round"/>')
    # falling balls with motion lines
    for x, y, r in [(92, 200, 20), (172, 234, 22), (254, 196, 19), (326, 246, 21), (128, 290, 17), (284, 296, 16)]:
        out.append(f'<path d="M{x} {y - r - 8} V{y - r - 34}" stroke="#bcd7f5" stroke-width="5" stroke-linecap="round"/>' + ball(x, y, r))
    # ground with bounce arcs and piled balls
    out.append(f'<path d="M24 340 Q200 330 376 340" fill="none" {THIN}/>')
    out.append('<path d="M110 334 q14 -40 34 -8 M280 334 q12 -34 30 -6" fill="none" stroke="#bcd7f5" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 8"/>')
    for x, y, r in [(46, 330, 14), (76, 336, 11), (200, 334, 13), (226, 326, 16), (252, 334, 12), (330, 330, 15), (358, 336, 12), (150, 338, 10)]:
        out.append(ball(x, y, r))
    return "".join(out)


def water_caltrop():
    """菱角: dark purple-brown water caltrops on a plate, each a chubby body with two thick horns curving down like a bull's, one cracked open showing white flesh."""
    out = [shadow(200, 350, 170, 11)]
    out.append(f'<ellipse cx="200" cy="300" rx="180" ry="52" fill="#ffffff" {LINE}/>'
               '<ellipse cx="200" cy="300" rx="140" ry="34" fill="none" stroke="#bcd7f5" stroke-width="6"/>')

    def caltrop(x, y, s, r, opened=False):
        g = [f'<g transform="translate({x},{y}) rotate({r}) scale({s})">']
        g.append(f'<path d="M-40 -30 Q0 -52 40 -30 Q70 -24 96 -6 Q118 12 112 44 Q100 30 84 18 Q66 8 46 14 Q34 44 0 48 '
                 f'Q-34 44 -46 14 Q-66 8 -84 18 Q-100 30 -112 44 Q-118 12 -96 -6 Q-70 -24 -40 -30 Z" fill="#5c3a4a" {LINE}/>')
        g.append('<path d="M-30 -26 Q-60 -18 -84 -2" fill="none" stroke="#8a6478" stroke-width="7" stroke-linecap="round"/>'
                 '<ellipse cx="-14" cy="-20" rx="14" ry="6" fill="#8a6478"/>')
        g.append(f'<path d="M0 -44 V-58" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><path d="M0 -44 V-58" stroke="#3a2430" stroke-width="5" stroke-linecap="round"/>')
        if opened:
            g.append(f'<path d="M-34 0 Q0 -18 34 0 Q28 36 0 40 Q-28 36 -34 0 Z" fill="#fffaf0" {THIN}/>')
            g.append('<path d="M-14 10 q14 -6 28 0" fill="none" stroke="#e8dcc6" stroke-width="3" stroke-linecap="round"/>')
        g.append('</g>')
        return "".join(g)
    out.append(caltrop(116, 176, 1.0, -12))
    out.append(caltrop(286, 172, 1.0, 12))
    out.append(caltrop(200, 272, 1.3, 0, opened=True))
    return "".join(out) + sparkle(340, 90, 0.7) + sparkle(60, 100, 0.6, "#8fc3ea")


def bumper_boat():
    """碰碰船: two round inflatable bumper boats with children at the wheel, bumping into each other on a pool with splashes."""
    out = []
    out.append(f'<path d="M20 210 Q200 196 380 210 V352 Q200 370 20 352 Z" fill="#8cc6ee" {LINE}/>')
    out.append('<path d="M40 240 q15 -8 30 0 q15 8 30 0 M300 236 q15 -8 30 0 q15 8 30 0 M150 340 q15 -8 30 0 q15 8 30 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')

    def boat(x, y, ring, shirt, flip):
        g = [f'<g transform="translate({x},{y}) scale(1.12)">']
        g.append(f'<ellipse cx="0" cy="26" rx="104" ry="36" fill="#6fb2e4"/>')
        # child behind wheel
        g.append(f'<path d="M-30 -10 Q0 -22 30 -10 L32 30 H-32 Z" fill="{shirt}" {LINE}/>')
        g.append(f'<ellipse cx="0" cy="-56" rx="36" ry="34" fill="{SKIN}" {LINE}/>')
        g.append(f'<path d="M-36 -52 Q-38 -94 0 -94 Q38 -94 36 -52 Q22 -72 0 -72 Q-22 -72 -36 -52 Z" fill="{HAIR}" {THIN}/>')
        g.append(face(0, -50, 0.5, mouth="open", eye_gap=15))
        for side in (-1, 1):
            g.append(_limb(f"M{side * 24} -4 Q{side * 50} -20 {side * 54} -56", 12, shirt)
                     + f'<circle cx="{side * 54}" cy="-60" r="10" fill="{SKIN}" {THIN}/>')
        # inflatable tube (front half drawn over the child)
        g.append(f'<path d="M-104 10 Q-104 -20 -60 -26 L-56 -4 Q-80 0 -80 12 Q-80 34 0 38 Q80 34 80 12 Q80 0 56 -4 L60 -26 Q104 -20 104 10 '
                 f'Q104 64 0 66 Q-104 64 -104 10 Z" fill="{ring}" {LINE}/>')
        g.append('<path d="M-84 30 q30 22 70 26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>')
        g.append(f'<path d="M-30 52 V64 M30 52 V64" stroke="{INK}" stroke-width="3"/>')
        g.append('</g>')
        return "".join(g)
    out.append(boat(122, 236, "#f6c453", "#ec5b56", 1))
    out.append(boat(282, 262, "#f48f9b", "#5b93d3", -1))
    # bump burst between
    pts = []
    for i in range(16):
        r = 26 if i % 2 == 0 else 12
        a = i * math.pi / 8
        pts.append(f"{204 + r * math.cos(a):.1f},{226 + r * math.sin(a):.1f}")
    out.append(f'<polygon points="{" ".join(pts)}" fill="#fff4b0" {THIN}/>')
    for x, y, r in [(176, 300, 7), (226, 316, 6), (40, 290, 6), (364, 300, 6)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" {THIN}/>')
    return "".join(out) + sparkle(200, 80, 0.8) + sparkle(352, 80, 0.6, "#8fc3ea")


def apple_pie():
    """蘋果派: a golden lattice-top apple pie in a tin with one slice cut out showing apple pieces, and a red apple beside it."""
    out = [shadow(190, 344, 170, 12)]
    # dish
    out.append(f'<ellipse cx="180" cy="256" rx="160" ry="72" fill="#c9d6e6" {LINE}/>')
    out.append('<defs><clipPath id="apc"><path d="M180 240 L330 236 A150 62 0 1 1 296 198 Z"/></clipPath></defs>')
    # pie body (with slice missing toward the right-front)
    out.append(f'<path d="M180 240 L330 236 A150 62 0 1 1 296 198 Z" fill="#f2c27e" {LINE}/>')
    out.append('<g clip-path="url(#apc)" stroke="#e0a35a" stroke-width="16" stroke-linecap="round">'
               + "".join(f'<path d="M{x} 150 L{x + 60} 330"/>' for x in range(0, 380, 46))
               + "".join(f'<path d="M{x} 150 L{x - 60} 330"/>' for x in range(40, 420, 46)) + '</g>')
    out.append('<g clip-path="url(#apc)" stroke="#f9dca6" stroke-width="8" stroke-linecap="round">'
               + "".join(f'<path d="M{x} 150 L{x + 60} 330"/>' for x in range(0, 380, 46)) + '</g>')
    out.append(f'<path d="M180 240 L330 236 A150 62 0 1 1 296 198 Z" fill="none" {LINE}/>')
    # crust rim
    out.append(f'<path d="M296 198 A150 62 0 1 0 330 236" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
               '<path d="M296 198 A150 62 0 1 0 330 236" fill="none" stroke="#e8b06a" stroke-width="14" stroke-linecap="round" stroke-dasharray="2 14"/>')
    # cut faces showing apple filling
    out.append(f'<path d="M180 240 L330 236 V262 L180 268 Z" fill="#f6dc8a" {THIN}/>')
    out.append(f'<path d="M180 240 L296 198 V222 L180 268 Z" fill="#efd37a" {THIN}/>')
    for x, y in [(206, 254), (236, 252), (268, 250), (300, 250), (220, 240), (256, 226)]:
        out.append(f'<path d="M{x - 9} {y} q9 -10 18 0 q-9 6 -18 0 Z" fill="#fff4b0" stroke="#d9a040" stroke-width="2"/>')
    # the slice on a small plate, front right
    out.append(f'<ellipse cx="300" cy="320" rx="74" ry="26" fill="#ffffff" {THIN}/>')
    out.append(f'<path d="M248 310 L344 300 L334 330 L248 330 Z" fill="#f6dc8a" {THIN}/>'
               f'<path d="M248 310 L344 300 L346 290 L254 296 Z" fill="#e8b06a" {THIN}/>')
    # apple
    out.append(f'<path d="M70 104 C46 86 10 96 12 138 C14 182 46 204 70 192 C94 204 126 182 128 138 C130 96 94 86 70 104 Z" fill="#ec5b56" {LINE}/>'
               f'<path d="M70 104 q-2 -22 8 -34" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
               f'<path d="M76 84 q22 -24 50 -14 q-16 26 -50 14 Z" fill="#8fd07d" {THIN}/>'
               '<path d="M32 132 q2 -20 20 -26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>')
    return "".join(out) + sparkle(352, 80, 0.8) + sparkle(200, 60, 0.6, "#f48f9b")


def windsurf_board():
    """風浪板: a windsurfer standing on a long board on the waves, gripping the boom of a big striped triangular sail."""
    out = []
    out.append(f'<path d="M20 300 q30 -16 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V364 Q200 376 20 364 Z" fill="#8cc6ee" {LINE}/>')
    # board
    out.append(f'<path d="M40 304 Q60 284 120 284 H330 Q372 288 380 300 Q360 316 320 318 H70 Q44 316 40 304 Z" fill="#f6c453" {LINE}/>'
               '<path d="M70 300 H340" stroke="#ec5b56" stroke-width="6" stroke-linecap="round"/>')
    # mast + sail
    out.append(f'<path d="M210 290 L196 40" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>')
    out.append('<defs><clipPath id="wss"><path d="M198 46 Q330 120 344 262 L212 282 Z"/></clipPath></defs>')
    out.append(f'<path d="M198 46 Q330 120 344 262 L212 282 Z" fill="#ffffff" {LINE}/>')
    out.append('<g clip-path="url(#wss)">'
               '<path d="M190 90 L360 130 V170 L190 130 Z" fill="#ec5b56"/><path d="M190 170 L360 210 V240 L190 200 Z" fill="#5b93d3"/>'
               '<path d="M190 230 L360 270 V300 L190 260 Z" fill="#f6c453"/></g>')
    out.append(f'<path d="M198 46 Q330 120 344 262 L212 282 Z" fill="none" {LINE}/>')
    out.append(f'<path d="M210 290 L196 40" stroke="#5f6475" stroke-width="5" stroke-linecap="round"/>')
    # boom (wishbone)
    out.append(f'<path d="M204 170 Q270 150 336 210" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
               '<path d="M204 170 Q270 150 336 210" fill="none" stroke="#c7ccd6" stroke-width="6" stroke-linecap="round"/>')
    # surfer leaning back, left of the mast
    out.append(_limb("M126 222 L112 284", 18, "#5b93d3") + _limb("M146 222 L158 284", 18, "#5b93d3"))
    out.append(f'<path d="M110 140 Q136 130 160 140 L158 226 H112 Z" fill="#8fd3c8" {LINE}/>')
    out.append(_limb("M154 150 Q190 150 214 170", 13, SKIN) + _limb("M150 170 Q200 190 236 166", 13, SKIN))
    out.append(f'<circle cx="214" cy="170" r="10" fill="{SKIN}" {THIN}/><circle cx="236" cy="166" r="10" fill="{SKIN}" {THIN}/>')
    out.append(f'<ellipse cx="128" cy="104" rx="36" ry="34" fill="{SKIN}" {LINE}/>'
               f'<path d="M92 104 Q90 64 128 66 Q166 66 164 98 Q150 82 130 84 Q108 86 92 104 Z" fill="{HAIR}" {THIN}/>')
    out.append(face(134, 108, 0.52, eye_gap=15))
    for x, y in [(30, 280), (370, 276)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="6" fill="#ffffff" {THIN}/>')
    return "".join(out) + sparkle(60, 60, 0.8) + sparkle(360, 70, 0.6, "#8fc3ea")


def windsock():
    """風向袋: an orange-and-white striped windsock on a tall pole, puffed out straight by the wind."""
    out = [shadow(80, 366, 50, 8)]
    out.append(f'<rect x="64" y="40" width="18" height="320" rx="7" fill="#c7ccd6" {LINE}/>')
    out.append(f'<path d="M50 362 h46 l-6 -20 h-34 Z" fill="#9aa0ad" {THIN}/>')
    out.append(f'<circle cx="73" cy="38" r="12" fill="#ec5b56" {THIN}/>')
    # sock: tapered cone from ring at x 90 to tip x 360, slightly drooping
    out.append('<defs><clipPath id="wsk"><path d="M96 70 L350 118 Q364 132 350 146 L96 190 Z"/></clipPath></defs>')
    out.append(f'<path d="M96 70 L350 118 Q364 132 350 146 L96 190 Z" fill="#ffffff" {LINE}/>')
    out.append('<g clip-path="url(#wsk)" fill="#f39a4e">'
               + "".join(f'<rect x="{x}" y="40" width="52" height="180"/>' for x in (96, 200, 304)) + '</g>')
    out.append(f'<path d="M96 70 L350 118 Q364 132 350 146 L96 190 Z" fill="none" {LINE}/>')
    out.append('<path d="M148 80 V180 M200 90 V170 M252 100 V160 M304 108 V152" stroke="#8a6a55" stroke-width="3" opacity=".6"/>')
    out.append(f'<ellipse cx="96" cy="130" rx="16" ry="60" fill="#f6c453" {LINE}/><ellipse cx="96" cy="130" rx="7" ry="48" fill="#e0a83a"/>')
    out.append(f'<path d="M82 90 L96 76 M82 170 L96 186" {THIN}/>')
    out.append('<path d="M120 76 q60 -4 120 20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>')
    # wind lines
    for x, y, w in [(150, 240, 120), (210, 280, 140), (120, 312, 90), (250, 48, 90)]:
        out.append(f'<path d="M{x} {y} h{w} q24 0 20 -18 q-4 -14 -18 -8" fill="none" stroke="#bcd7f5" stroke-width="7" stroke-linecap="round"/>')
    return "".join(out) + sparkle(352, 330, 0.6)


def clock_tower():
    """鐘樓: a tall brick clock tower with a big round clock face near the top and a pointed roof, standing alone."""
    out = [shadow(200, 366, 110, 10)]
    out.append(f'<rect x="132" y="150" width="136" height="214" fill="#e5a882" {LINE}/>')
    out.append('<path d="M132 190 H268 M132 230 H268 M132 270 H268 M132 310 H268 M170 150 V190 M230 190 V230 M170 230 V270 M230 270 V310 M170 310 V364 M230 150 V190" stroke="#c98a6a" stroke-width="3.5"/>')
    out.append(f'<path d="M176 364 V316 Q200 290 224 316 V364 Z" fill="#8a5a3c" {LINE}/>')
    out.append(f'<rect x="176" y="236" width="48" height="40" rx="20" fill="#cfe9fb" {THIN}/>')
    # clock storey
    out.append(f'<rect x="118" y="80" width="164" height="90" rx="6" fill="#f2d9b8" {LINE}/>')
    out.append(f'<rect x="110" y="160" width="180" height="16" rx="4" fill="#d9b48a" {THIN}/>')
    # roof
    out.append(f'<path d="M108 84 L200 14 L292 84 Z" fill="#5b80c4" {LINE}/>')
    out.append(f'<path d="M200 14 V0" stroke="{INK}" stroke-width="5"/><circle cx="200" cy="14" r="6" fill="#f6c453" {THIN}/>')
    # clock face (bigger than the storey, sticking out)
    out.append(f'<circle cx="200" cy="128" r="56" fill="#fffaf0" {LINE}/>')
    out.append(f'<circle cx="200" cy="128" r="46" fill="none" stroke="#e8b85a" stroke-width="4"/>')
    for k in range(12):
        a = k * math.pi / 6
        r0, r1 = (34, 44) if k % 3 == 0 else (38, 44)
        out.append(f'<path d="M{200 + r0 * math.cos(a):.1f} {128 + r0 * math.sin(a):.1f} L{200 + r1 * math.cos(a):.1f} {128 + r1 * math.sin(a):.1f}" stroke="{INK}" stroke-width="{5 if k % 3 == 0 else 3}" stroke-linecap="round"/>')
    out.append(f'<path d="M200 128 V96 M200 128 L222 140" stroke="{INK}" stroke-width="6" stroke-linecap="round"/><circle cx="200" cy="128" r="6" fill="#ec5b56"/>')
    return "".join(out) + sparkle(334, 80, 0.8) + sparkle(64, 140, 0.6, "#8fc3ea") + sparkle(330, 260, 0.5, "#f48f9b")


def city_wall():
    """城牆: a long grey stone city wall with battlements, a big arched gate in the middle and a Chinese gate tower with a curved tiled roof on top."""
    out = [shadow(200, 360, 180, 9)]
    # wall
    out.append(f'<rect x="20" y="200" width="360" height="156" fill="#c9cdd6" {LINE}/>')
    for x in range(20, 380, 40):
        out.append(f'<rect x="{x + 6}" y="180" width="26" height="24" fill="#c9cdd6" {THIN}/>')
    out.append(f'<path d="M20 200 H380" {THIN}/>')
    for y in range(228, 356, 28):
        off = 0 if (y // 28) % 2 == 0 else 20
        out.append(f'<path d="M20 {y} H380" stroke="#a9aeba" stroke-width="3"/>')
        out.append("".join(f'<path d="M{x} {y - 28} V{y}" stroke="#a9aeba" stroke-width="3"/>' for x in range(20 + off, 380, 40)))
    # gate
    out.append(f'<path d="M150 356 V280 Q200 220 250 280 V356 Z" fill="#8a5a3c" {LINE}/>')
    out.append('<path d="M200 244 V356" stroke="#6a4430" stroke-width="4"/>'
               + "".join(f'<circle cx="{x}" cy="{y}" r="4" fill="#f6c453"/>' for x in (178, 222) for y in (290, 316, 340)))
    # gate tower
    out.append(f'<rect x="114" y="120" width="172" height="62" fill="#e8504a" {LINE}/>')
    for x in (130, 166, 202, 238):
        out.append(f'<rect x="{x}" y="132" width="26" height="40" rx="3" fill="#f6d9a0" {THIN}/>')
    out.append(f'<path d="M70 126 Q90 116 110 104 L140 70 H260 L290 104 Q310 116 330 126 Q300 124 286 118 H114 Q100 124 70 126 Z" fill="#5f7a6a" {LINE}/>')
    out.append('<path d="M150 80 V110 M180 76 V112 M210 76 V112 M240 76 V112" stroke="#46604f" stroke-width="4"/>')
    out.append(f'<path d="M140 70 Q130 58 120 56 M260 70 Q270 58 280 56" fill="none" {THIN}/>')
    out.append(f'<rect x="112" y="178" width="176" height="10" fill="#b8bcc6" {THIN}/>')
    # banner flags on the wall
    for x in (48, 352):
        out.append(f'<path d="M{x} 180 V100" stroke="{INK}" stroke-width="5"/><path d="M{x} 104 l30 10 l-30 12 Z" fill="#f6c453" {THIN}/>')
    return "".join(out) + sparkle(352, 50, 0.6, "#8fc3ea") + sparkle(50, 50, 0.6)


def passengers():
    """乘客: inside a bus: three people sitting in a row of seats, with windows behind and hand straps hanging from the rail."""
    out = []
    # bus interior wall + windows
    out.append(f'<rect x="20" y="40" width="360" height="300" rx="20" fill="#fff4dd" {LINE}/>')
    for x in (40, 160, 280):
        out.append(f'<rect x="{x}" y="76" width="100" height="84" rx="12" fill="#cfe9fb" {THIN}/>'
                   f'<path d="M{x + 14} {x and 92} l22 -10" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    # rail and straps
    out.append(f'<path d="M24 58 H376" stroke="{INK}" stroke-width="9" stroke-linecap="round"/><path d="M24 58 H376" stroke="#c7ccd6" stroke-width="4" stroke-linecap="round"/>')
    for x in (70, 150, 250, 330):
        out.append(f'<path d="M{x} 60 V84" stroke="#5b93d3" stroke-width="7"/><circle cx="{x}" cy="96" r="12" fill="none" stroke="{INK}" stroke-width="8"/>'
                   f'<circle cx="{x}" cy="96" r="12" fill="none" stroke="#f6c453" stroke-width="4"/>')
    # seat backs
    for x in (40, 160, 280):
        out.append(f'<rect x="{x}" y="176" width="100" height="120" rx="16" fill="#5b93d3" {LINE}/>')
    # people sitting
    def sitter(x, shirt, hair, girl=False, old=False):
        g = [f'<g transform="translate({x},0)">']
        g.append(_limb("M-16 296 V340", 18, "#5f6475") + _limb("M16 296 V340", 18, "#5f6475"))
        g.append(f'<ellipse cx="-18" cy="346" rx="16" ry="8" fill="#4a4047" {THIN}/><ellipse cx="18" cy="346" rx="16" ry="8" fill="#4a4047" {THIN}/>')
        g.append(f'<rect x="-36" y="276" width="72" height="30" rx="10" fill="#5f6475" {THIN}/>')
        g.append(f'<path d="M-36 220 Q0 210 36 220 L38 290 H-38 Z" fill="{shirt}" {LINE}/>')
        g.append(f'<circle cx="-26" cy="282" r="10" fill="{SKIN}" {THIN}/><circle cx="26" cy="282" r="10" fill="{SKIN}" {THIN}/>')
        g.append(f'<ellipse cx="0" cy="182" rx="36" ry="34" fill="{SKIN}" {LINE}/>')
        if girl:
            g.append(f'<path d="M-36 184 Q-42 140 0 140 Q42 140 36 184 Q38 206 30 214 Q30 168 0 162 Q-30 168 -30 214 Q-38 206 -36 184 Z" fill="{hair}" {THIN}/>')
        else:
            g.append(f'<path d="M-36 180 Q-38 142 0 142 Q38 142 36 180 Q24 160 0 162 Q-24 160 -36 180 Z" fill="{hair}" {THIN}/>')
        if old:
            g.append(f'<rect x="-28" y="176" width="22" height="16" rx="6" fill="none" {THIN}/><rect x="6" y="176" width="22" height="16" rx="6" fill="none" {THIN}/><path d="M-6 182 h12" {THIN}/>')
        g.append(face(0, 186, 0.5, eye_gap=14))
        g.append('</g>')
        return "".join(g)
    out.append(sitter(90, "#f6c453", HAIR))
    out.append(sitter(210, "#f48f9b", "#8a5a3c", girl=True))
    out.append(sitter(330, "#8fd07d", "#d8d8d8", old=True))
    out.append(f'<path d="M20 340 H380" {LINE}/>')
    return "".join(out)


def earlobe():
    """耳垂: a big ear seen from the side with its soft round lobe glowing pink, a finger gently pinching the lobe."""
    out = [shadow(190, 368, 100, 9)]
    # a bit of cheek/hair behind
    out.append(f'<path d="M20 20 H160 Q130 120 140 200 Q150 300 110 380 H20 Z" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M20 20 H170 Q150 60 120 70 Q80 60 60 90 Q40 70 20 80 Z" fill="{HAIR}" {THIN}/>')
    # ear
    out.append(f'<path d="M150 90 C170 30 300 20 312 120 C320 190 280 210 262 250 C252 272 260 300 250 326 C238 362 190 366 170 336 '
               f'C156 316 160 290 150 260 C140 220 136 140 150 90 Z" fill="#ffd8bc" {LINE}/>')
    out.append(f'<path d="M180 110 C196 70 274 64 280 130 C284 180 250 196 236 226 C226 246 230 264 214 270" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<path d="M206 140 C214 120 248 122 248 150 C248 170 228 176 222 196 C218 210 200 214 196 200" fill="#f6c0a8" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
    # the lobe, glowing
    out.append('<ellipse cx="208" cy="318" rx="44" ry="34" fill="#f7a8a0" opacity=".85"/>')
    out.append(f'<path d="M154 282 C158 300 160 320 170 336 C190 366 238 362 250 326 C254 312 254 298 256 286" fill="none" {LINE}/>')
    out.append('<ellipse cx="208" cy="318" rx="64" ry="50" fill="none" stroke="#f6c453" stroke-width="7" stroke-dasharray="14 12" stroke-linecap="round"/>')
    # finger pinching from the right
    out.append(f'<path d="M392 360 Q330 350 290 336 Q262 326 266 310 Q272 296 296 302 L392 318" fill="{SKIN}" {LINE}/>'
               f'<path d="M270 314 q8 -10 18 -6" fill="none" stroke="#e8b89a" stroke-width="3" stroke-linecap="round"/>'
               f'<path d="M392 300 Q340 296 308 290 Q284 284 290 270 Q296 258 320 264 L392 270" fill="{SKIN}" {LINE}/>')
    return "".join(out) + sparkle(330, 80, 0.9) + sparkle(260, 200, 0.6, "#f48f9b")


def kids_amusement_park():
    """兒童樂園: a children's amusement park: a small Ferris wheel behind a striped carousel with horses, flags and balloons."""
    out = [shadow(200, 360, 180, 9)]
    # ferris wheel (left, behind)
    cx, cy, R = 120, 150, 96
    out.append(f'<path d="M{cx - 50} 340 L{cx} {cy} L{cx + 50} 340" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'
               f'<path d="M{cx - 50} 340 L{cx} {cy} L{cx + 50} 340" fill="none" stroke="#c7ccd6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="{INK}" stroke-width="12"/><circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="#b18be0" stroke-width="6"/>')
    for k in range(8):
        a = k * math.pi / 4
        out.append(f'<path d="M{cx} {cy} L{cx + R * math.cos(a):.1f} {cy + R * math.sin(a):.1f}" stroke="#b18be0" stroke-width="4"/>')
    cols = ["#ec5b56", "#f6c453", "#8fd07d", "#5b93d3", "#f48f9b", "#f39a4e", "#8fd3c8", "#b18be0"]
    for k in range(8):
        a = k * math.pi / 4 + 0.39
        x, y = cx + R * math.cos(a), cy + R * math.sin(a)
        out.append(f'<path d="M{x:.1f} {y:.1f} v8" {THIN}/><path d="M{x - 15:.1f} {y + 8:.1f} h30 v14 q0 10 -10 10 h-10 q-10 0 -10 -10 Z" fill="{cols[k]}" {THIN}/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="12" fill="#f6c453" {THIN}/>')
    # carousel (right, front)
    x0 = 262
    out.append(f'<ellipse cx="{x0}" cy="334" rx="112" ry="24" fill="#e8b77c" {LINE}/>')
    for x in (180, 230, 294, 344):
        out.append(f'<path d="M{x} 330 V180" stroke="{INK}" stroke-width="9"/><path d="M{x} 330 V180" stroke="#f6c453" stroke-width="4"/>')
    # horses on poles
    for x, y, c in [(230, 262, "#ffffff"), (294, 284, "#f9b7c6")]:
        out.append(f'<g transform="translate({x},{y})"><path d="M-30 0 Q-30 -20 0 -20 Q26 -20 28 -6 L40 -30 Q50 -40 54 -24 L46 4 Q40 16 26 12 Q0 16 -30 10 Z" fill="{c}" {THIN}/>'
                   '<path d="M-24 8 L-32 30 M-8 12 L-10 32 M14 12 L20 32" stroke="#8a6a55" stroke-width="6" stroke-linecap="round"/>'
                   '<path d="M40 -30 q-10 -4 -14 8" fill="none" stroke="#f6c453" stroke-width="6" stroke-linecap="round"/>'
                   '<circle cx="42" cy="-20" r="3" fill="#5a4436"/></g>')
    # roof
    out.append(f'<path d="M150 186 L{x0} 100 L374 186 Z" fill="#ffffff" {LINE}/>')
    for i in range(4):
        out.append(f'<path d="M{x0} 100 L{150 + i * 56} 186 L{178 + i * 56} 186 Z" fill="#ec5b56"/>')
    out.append(f'<path d="M150 186 L{x0} 100 L374 186 Z" fill="none" {LINE}/>')
    out.append(f'<path d="M150 186 q14 16 28 0 q14 16 28 0 q14 16 28 0 q14 16 28 0 q14 16 28 0 q14 16 28 0 q14 16 28 0 q14 16 28 0 Z" fill="#f6c453" {THIN}/>')
    out.append(f'<path d="M{x0} 100 V70" stroke="{INK}" stroke-width="5"/><path d="M{x0} 72 l28 10 l-28 10 Z" fill="#5b93d3" {THIN}/>')
    # balloons
    for x, y, c in [(30, 70, "#ec5b56"), (52, 52, "#f6c453"), (362, 40, "#8fd07d")]:
        out.append(f'<path d="M{x} {y + 20} q6 30 -4 60" fill="none" stroke="{INK}" stroke-width="2.5"/>'
                   f'<ellipse cx="{x}" cy="{y}" rx="16" ry="20" fill="{c}" {THIN}/><circle cx="{x - 5}" cy="{y - 7}" r="4" fill="#fff" opacity=".7"/>')
    return "".join(out)


ART = {
    "detective": detective, "java-sparrow": java_sparrow, "sports-day": sports_day,
    "twins": twins, "double-decker-bus": double_decker_bus, "harbor": harbor,
    "cockroach": cockroach, "shop": shop, "dress": dress, "paddle": paddle, "medal": medal,
    "perfume": perfume, "alley": alley, "deck-chair": deck_chair, "potato-chips": potato_chips, "certificate": certificate,
    "photo-album": photo_album, "incense-burner": incense_burner, "scented-sachet": scented_sachet, "robe": robe,
    "nail": nail, "well": well, "shadow": shadow_pic,
    "campfire": campfire, "pupa": pupa, "folding-screen": folding_screen, "bouquet": bouquet, "chinese-knot": chinese_knot,
    "vine": vine, "hailstones": hailstones, "bumper-boat": bumper_boat,
    "apple-pie": apple_pie, "windsurf-board": windsurf_board, "windsock": windsock, "clock-tower": clock_tower,
    "city-wall": city_wall, "passengers": passengers, "earlobe": earlobe, "kids-amusement-park": kids_amusement_park,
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
