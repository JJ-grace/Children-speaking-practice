#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part n.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_n.py                  # every picture in this part
    python3 scripts/zhuyin_art_n.py maze             # one picture
    python3 scripts/zhuyin_art_n.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _star(cx, cy, r, ir=None, n=5, rot=-90):
    ir = ir or r * 0.45
    pts = []
    for i in range(n * 2):
        rr = r if i % 2 == 0 else ir
        a = math.radians(rot + i * 180 / n)
        pts.append(f"{cx + rr * math.cos(a):.1f} {cy + rr * math.sin(a):.1f}")
    return "M" + " L".join(pts) + " Z"


def _arm(d, w=18):
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 8}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{SKIN}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


# ---------- ㄇ ----------

def maze():
    """迷宮: a square maze, a green start arrow in, a red flag at the way out, dotted path."""
    n, x0, y0, c = 6, 74, 70, 44
    rnd = random.Random(7)
    walls = {}
    for r in range(n):
        for k in range(n):
            walls[(k, r, "E")] = True
            walls[(k, r, "S")] = True
    seen = {(0, 0)}
    stack = [(0, 0)]
    parent = {}
    while stack:
        k, r = stack[-1]
        nb = [(k + dk, r + dr) for dk, dr in ((1, 0), (-1, 0), (0, 1), (0, -1))
              if 0 <= k + dk < n and 0 <= r + dr < n and (k + dk, r + dr) not in seen]
        if not nb:
            stack.pop()
            continue
        nk, nr = rnd.choice(nb)
        if nk > k:
            walls[(k, r, "E")] = False
        elif nk < k:
            walls[(nk, nr, "E")] = False
        elif nr > r:
            walls[(k, r, "S")] = False
        else:
            walls[(nk, nr, "S")] = False
        parent[(nk, nr)] = (k, r)
        seen.add((nk, nr))
        stack.append((nk, nr))
    path = [(n - 1, n - 1)]
    while path[-1] != (0, 0):
        path.append(parent[path[-1]])
    path.reverse()
    W = x0 + n * c
    out = [shadow(200, 352, 150, 10),
           f'<rect x="{x0 - 16}" y="{y0 - 16}" width="{n * c + 32}" height="{n * c + 32}" rx="22" fill="#fff8ec" {LINE}/>']
    pts = " L".join(f"{x0 + k * c + c / 2} {y0 + r * c + c / 2}" for k, r in path)
    out.append(f'<path d="M{x0 - 30} {y0 + c / 2} L{pts} L{W + 30} {y0 + (n - 0.5) * c}" fill="none" stroke="#f48f9b" '
               'stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 13"/>')
    segs = []
    for r in range(n):
        for k in range(n):
            x, y = x0 + k * c, y0 + r * c
            if walls[(k, r, "E")] and not (k == n - 1 and r == n - 1):
                segs.append(f"M{x + c} {y} v{c}")
            if walls[(k, r, "S")] and r < n - 1:
                segs.append(f"M{x} {y + c} h{c}")
    segs.append(f"M{x0} {y0} h{n * c}")
    segs.append(f"M{x0} {y0 + n * c} h{n * c}")
    segs.append(f"M{x0} {y0 + c} V{y0 + n * c}")
    d = " ".join(segs)
    out.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="15" stroke-linecap="round"/>')
    out.append(f'<path d="{d}" fill="none" stroke="#7cc36c" stroke-width="7" stroke-linecap="round"/>')
    # start: green arrow pointing in
    out.append(f'<path d="M22 {y0 + c / 2 - 14} h26 v-12 l26 26 l-26 26 v-12 h-26 Z" fill="#6cc0a0" {THIN}/>')
    # finish flag
    fx, fy = W + 22, y0 + (n - 1) * c - 4
    out.append(f'<path d="M{fx} {fy + 50} V{fy - 30}" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
               f'<path d="M{fx} {fy - 30} l40 13 l-40 13 Z" fill="#ec5b56" {THIN}/>')
    # a little ball friend at the start
    out.append(f'<circle cx="{x0 + c / 2}" cy="{y0 + c / 2}" r="16" fill="#f6c453" {THIN}/>' + face(x0 + c / 2, y0 + c / 2 - 2, 0.42, eye_gap=14))
    out.append(sparkle(fx + 12, fy - 52, 0.7))
    return "".join(out)


def writing_brush():
    """毛筆: a bamboo calligraphy brush with a black tip, writing an ink stroke on paper."""
    paper = (f'<path d="M40 250 L300 214 L340 330 L80 368 Z" fill="#fffaf0" {LINE}/>'
             '<path d="M100 318 C130 300 170 280 200 286 C226 292 236 310 270 300" fill="none" stroke="#2f2a2e" stroke-width="16" stroke-linecap="round"/>'
             '<circle cx="96" cy="320" r="11" fill="#2f2a2e"/>')
    brush = (f'<g transform="translate(282,252) rotate(-34)">'
             # tip
             f'<path d="M-24 -14 C-34 20 -12 60 0 90 C12 60 34 20 24 -14 Z" fill="#fbf3e2" {LINE}/>'
             f'<path d="M-20 22 C-18 46 -6 70 0 90 C6 70 18 46 20 22 Q0 32 -20 22 Z" fill="#2f2a2e" {THIN}/>'
             '<path d="M-10 -4 C-12 10 -10 20 -8 28" stroke="#e6d8c0" stroke-width="4" fill="none" stroke-linecap="round"/>'
             # ferrule
             f'<rect x="-20" y="-36" width="40" height="28" rx="6" fill="#c9a36b" {LINE}/>'
             # bamboo handle
             f'<rect x="-14" y="-240" width="28" height="210" rx="12" fill="#e9c98a" {LINE}/>'
             f'<path d="M-14 -180 h28 M-14 -112 h28" {THIN}/>'
             '<path d="M-5 -238 v50 M-5 -170 v50" stroke="#fff6dc" stroke-width="5" stroke-linecap="round"/>'
             # hanging loop
             f'<path d="M-8 -240 q8 -36 16 0" fill="none" stroke="#d65a5a" stroke-width="6" stroke-linecap="round"/>'
             '</g>')
    stone = (f'<rect x="40" y="96" width="110" height="74" rx="14" fill="#5f6475" {LINE}/>'
             f'<ellipse cx="95" cy="133" rx="38" ry="22" fill="#2f2a2e" {THIN}/>'
             '<ellipse cx="84" cy="126" rx="12" ry="5" fill="#ffffff" opacity=".35"/>')
    return shadow(200, 362, 150, 9) + stone + paper + brush + sparkle(80, 60, 0.8) + sparkle(338, 160, 0.6, "#f9b7c6")


def eyebrows():
    """眉毛: a smiling face with very big bushy eyebrows, two arrows pointing at them."""
    head = f'<ellipse cx="200" cy="222" rx="132" ry="140" fill="{SKIN}" {LINE}/>'
    ears = "".join(f'<ellipse cx="{x}" cy="232" rx="20" ry="30" fill="{SKIN}" {LINE}/>' for x in (72, 328))
    hair = (f'<path d="M70 200 C62 110 120 74 200 76 C280 74 338 110 330 200 C318 150 300 136 280 128 '
            f'C250 128 150 128 120 128 C100 136 82 150 70 200 Z" fill="#a37b5c" {LINE}/>')
    brows = "".join(
        f'<path d="M{x - 46} 186 C{x - 40} 150 {x + 40} 146 {x + 48} 172 C{x + 30} 166 {x - 20} 168 {x - 46} 186 Z" '
        f'fill="#4a3329" stroke="#4a3329" stroke-width="9" stroke-linejoin="round" transform="scale({sx} 1) translate({0 if sx == 1 else -400} 0)"/>'
        for x, sx in ((140, 1), (140, -1)))
    eyes = "".join(f'<ellipse cx="{x}" cy="214" rx="11" ry="14" fill="{EYE}"/><circle cx="{x + 4}" cy="208" r="4" fill="#fff"/>' for x in (140, 260))
    blush = "".join(f'<ellipse cx="{x}" cy="262" rx="22" ry="12" fill="{BLUSH}" opacity=".75"/>' for x in (112, 288))
    nose = '<path d="M196 238 q8 12 -2 18" fill="none" stroke="#c89a7a" stroke-width="5" stroke-linecap="round"/>'
    mouth = f'<path d="M168 290 q32 30 64 0 z" fill="#e97a7a" stroke="{EYE}" stroke-width="5" stroke-linejoin="round"/>'
    arrows = sparkle(48, 112, 0.8) + sparkle(352, 112, 0.8)
    return shadow(200, 370, 110, 8) + ears + head + hair + brows + eyes + blush + nose + mouth + arrows


def noodles():
    """麵條: chopsticks lifting long wavy noodles off a flat plate."""
    plate = (f'<ellipse cx="200" cy="300" rx="168" ry="54" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="296" rx="124" ry="34" fill="none" stroke="#bcd7f5" stroke-width="6"/>')
    pile = f'<ellipse cx="200" cy="290" rx="112" ry="30" fill="#f6d27a" {LINE}/>'
    curls = "".join(f'<path d="M{x} {y} q16 -14 32 0 q16 14 32 0" fill="none" stroke="#e2b04f" stroke-width="5" stroke-linecap="round"/>'
                    for x, y in [(110, 286), (170, 296), (226, 282), (150, 276), (210, 300)])
    strands = ""
    for i, x in enumerate((182, 196, 210, 224)):
        d = f"M{x} 100 C{x - 26} 140 {x + 26} 170 {x - 6 + i * 4} 200 C{x - 30} 230 {x + 20} 250 {x - 10 + i * 8} 286"
        strands += (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
                    f'<path d="{d}" fill="none" stroke="#f6d27a" stroke-width="7" stroke-linecap="round"/>')
    sticks = (f'<path d="M150 40 L232 104" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
              '<path d="M150 40 L232 104" stroke="#d9a877" stroke-width="9" stroke-linecap="round"/>'
              f'<path d="M168 30 L244 98" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
              '<path d="M168 30 L244 98" stroke="#d9a877" stroke-width="9" stroke-linecap="round"/>')
    greens = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="12" ry="7" fill="#7cc36c" {THIN}/>' for x, y in [(250, 282), (136, 296)])
    steam = "".join(f'<path d="M{x} 150 q-12 -16 0 -32 q12 -16 0 -32" fill="none" stroke="#e8d6c4" stroke-width="6" stroke-linecap="round"/>'
                    for x in (110, 300))
    return shadow(200, 352, 160, 9) + plate + pile + curls + greens + strands + sticks + steam + sparkle(330, 200, 0.7)


# ---------- ㄈ ----------

def chalk():
    """粉筆: round chalk sticks in pastel colours, one drawing a star on a little slate."""
    slate = (f'<rect x="40" y="70" width="230" height="170" rx="14" fill="#c99a6a" {LINE}/>'
             f'<rect x="54" y="84" width="202" height="142" rx="8" fill="#4f7d68" {THIN}/>'
             f'<path d="{_star(130, 150, 44)}" fill="none" stroke="#ffffff" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>'
             '<path d="M190 120 q20 -20 40 0 q-20 20 0 40" fill="none" stroke="#ffd1dc" stroke-width="7" stroke-linecap="round"/>')

    def stick(cx, cy, ang, color, length=150, r=17):
        h = length / 2
        return (f'<g transform="translate({cx},{cy}) rotate({ang})">'
                f'<path d="M{-h} {-r} H{h} A{r * 0.45} {r} 0 0 1 {h} {r} H{-h} Z" fill="{color}" {LINE}/>'
                f'<ellipse cx="{-h}" cy="0" rx="{r * 0.45}" ry="{r}" fill="{color}" {LINE}/>'
                f'<ellipse cx="{-h}" cy="0" rx="{r * 0.25}" ry="{r * 0.6}" fill="#ffffff" opacity=".55"/>'
                f'<path d="M{-h + 20} {-r * 0.45} H{h - 16}" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".7"/>'
                '</g>')
    sticks = (stick(210, 300, -6, "#ffffff") + stick(236, 332, 4, "#fbd0de") + stick(196, 356, -2, "#fff0a8", 140)
              + stick(300, 224, -58, "#bfe0f7", 120))
    dust = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#d9cbbd" stroke-width="2"/>'
                   for x, y, r in [(258, 182, 6), (244, 196, 4), (272, 198, 3)])
    return shadow(220, 372, 140, 8) + slate + sticks + dust + sparkle(330, 90, 0.8) + sparkle(76, 300, 0.6, "#f9b7c6")


def beehive():
    """蜂巢: a striped beehive hanging from a branch, a round door, honey drip and two bees."""
    branch = (f'<path d="M30 60 Q200 40 370 70" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
              '<path d="M30 60 Q200 40 370 70" fill="none" stroke="#a97c55" stroke-width="14" stroke-linecap="round"/>'
              f'<path d="M300 62 q20 -30 50 -30 q-10 30 -50 30 Z" fill="#7cc36c" {THIN}/>')
    hive_d = "M200 58 C120 70 92 150 100 220 C108 300 160 340 200 340 C240 340 292 300 300 220 C308 150 280 70 200 58 Z"
    hive = (f'<defs><clipPath id="bh-c"><path d="{hive_d}"/></clipPath></defs>'
            f'<path d="{hive_d}" fill="#f6c453"/>'
            '<g clip-path="url(#bh-c)" fill="none" stroke="#e0a63a" stroke-width="14">'
            + "".join(f'<path d="M60 {y} Q200 {y + 26} 340 {y}"/>' for y in (100, 150, 200, 250, 300)) + '</g>'
            f'<path d="{hive_d}" fill="none" {LINE}/>'
            '<path d="M140 120 q-20 50 -14 100" stroke="#fff3c4" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>'
            f'<ellipse cx="200" cy="236" rx="30" ry="24" fill="#6b4a32" {LINE}/>'
            f'<path d="M244 320 q-4 34 10 44 q14 -10 6 -44 Z" fill="#f0a830" {THIN}/>')

    def bee(x, y, s, flip=1):
        return (f'<g transform="translate({x},{y}) scale({s * flip} {s})">'
                f'<ellipse cx="-4" cy="-20" rx="14" ry="18" fill="#e9f5fc" {THIN} opacity=".95"/>'
                f'<ellipse cx="10" cy="-18" rx="12" ry="16" fill="#e9f5fc" {THIN} opacity=".95"/>'
                f'<ellipse cx="0" cy="0" rx="26" ry="19" fill="#f6c453" {THIN}/>'
                '<path d="M-6 -17 v34 M8 -17 v34" stroke="#4a3d3a" stroke-width="7"/>'
                f'<ellipse cx="0" cy="0" rx="26" ry="19" fill="none" {THIN}/>'
                '<circle cx="17" cy="-4" r="3.5" fill="#4a3d3a"/></g>')
    return (shadow(200, 372, 90, 8) + branch + hive + bee(320, 180, 1.1) + bee(80, 290, 1.0, -1)
            + '<path d="M300 200 q-20 30 -50 22" fill="none" stroke="#c9b8a6" stroke-width="3" stroke-dasharray="5 7"/>'
            + sparkle(70, 140, 0.7))


def ufo():
    """飛碟: a flying saucer with a glass dome, a little green alien and a light beam."""
    beam = '<path d="M150 230 L80 372 H320 L250 230 Z" fill="#fff3a6" opacity=".75"/>'
    dome = (f'<path d="M126 170 C126 90 274 90 274 170 Z" fill="#cdeef7" {LINE}/>'
            f'<circle cx="200" cy="142" r="30" fill="#9edb84" {THIN}/>'
            f'<path d="M186 114 l-8 -22 M214 114 l8 -22" {THIN}/><circle cx="178" cy="90" r="6" fill="#9edb84" {THIN}/>'
            f'<circle cx="222" cy="90" r="6" fill="#9edb84" {THIN}/>'
            + face(200, 140, 0.55, eye_gap=14) +
            '<path d="M150 150 q4 -34 30 -46" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>')
    disc = (f'<ellipse cx="200" cy="190" rx="168" ry="50" fill="#b7bfd6" {LINE}/>'
            f'<path d="M40 182 Q200 150 360 182" fill="none" stroke="#dfe4f0" stroke-width="9" stroke-linecap="round"/>'
            f'<ellipse cx="200" cy="222" rx="64" ry="18" fill="#8d97b2" {THIN}/>')
    lights = "".join(f'<circle cx="{x}" cy="{y}" r="11" fill="{c}" {THIN}/>'
                     for x, y, c in [(80, 200, "#f6c453"), (140, 214, "#f48f9b"), (200, 218, "#8fd07d"),
                                     (260, 214, "#8fc3ea"), (320, 200, "#f6c453")])
    return beam + dome + disc + lights + sparkle(60, 80, 0.9) + sparkle(344, 70, 0.7, "#f9b7c6") + sparkle(330, 300, 0.6, "#8fc3ea")


def wind_chime():
    """風鈴: a wind chime of hanging metal tubes swinging in the wind, with a paper strip."""
    hook = f'<path d="M200 30 v30" stroke="{INK}" stroke-width="5" stroke-linecap="round"/><circle cx="200" cy="28" r="9" fill="none" {THIN}/>'
    top = (f'<path d="M200 60 L110 96 M200 60 L290 96" {THIN}/>'
           f'<ellipse cx="200" cy="100" rx="104" ry="22" fill="#d9a877" {LINE}/>'
           '<path d="M120 96 q80 -14 160 0" stroke="#f3d6b0" stroke-width="5" fill="none" stroke-linecap="round"/>')
    tubes = ""
    cols = ["#9fc7e8", "#b6dcc6", "#f5c9d6", "#fbe29a", "#c9b9ea"]
    for i, (x, ln) in enumerate([(122, 150), (160, 190), (200, 210), (240, 180), (278, 140)]):
        sw = (i - 2) * 3 + 6
        tubes += (f'<g transform="rotate({sw} {x} 112)"><path d="M{x} 112 v14" {THIN}/>'
                  f'<rect x="{x - 10}" y="126" width="20" height="{ln}" rx="9" fill="{cols[i]}" {LINE}/>'
                  f'<path d="M{x - 3} 138 v{ln - 30}" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".8"/></g>')
    clap = (f'<path d="M200 112 V280" {THIN}/><ellipse cx="200" cy="280" rx="24" ry="9" fill="#d9a877" {THIN}/>'
            f'<g transform="rotate(14 200 284)"><path d="M200 284 V312" {THIN}/>'
            f'<path d="M184 312 h32 l-4 54 h-24 Z" fill="#f48f9b" {LINE}/>'
            '<path d="M192 322 v32" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/></g>')
    wind = "".join(f'<path d="M{x} {y} q30 -14 60 0 q20 10 34 -6" fill="none" stroke="#a9d3ea" stroke-width="6" stroke-linecap="round"/>'
                   for x, y in [(18, 200), (30, 250), (300, 330)])
    return wind + hook + top + tubes + clap + sparkle(330, 60, 0.8) + sparkle(60, 120, 0.6, "#f9b7c6")


def axe():
    """斧頭: a wood axe chopped into a tree stump, with a split log."""
    stump = (f'<path d="M80 250 V340 q120 34 240 0 V250 Z" fill="#c4935f" {LINE}/>'
             '<path d="M120 270 v60 M170 280 v56 M250 280 v56 M290 270 v60" stroke="#a97c55" stroke-width="5" stroke-linecap="round"/>'
             f'<path d="M80 340 q-24 14 -36 22 M320 340 q24 14 36 22" fill="none" {LINE}/>'
             f'<ellipse cx="200" cy="250" rx="120" ry="34" fill="#f3d6b0" {LINE}/>'
             '<ellipse cx="200" cy="250" rx="80" ry="22" fill="none" stroke="#d9a877" stroke-width="4"/>'
             '<ellipse cx="200" cy="250" rx="40" ry="11" fill="none" stroke="#d9a877" stroke-width="4"/>')
    axe_ = (f'<g transform="translate(176,244) rotate(-30)">'
            f'<rect x="-14" y="-230" width="28" height="216" rx="12" fill="#d9a877" {LINE}/>'
            '<path d="M-4 -214 v150" stroke="#f3d6b0" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M-24 -60 H24 L60 -84 Q76 -40 60 4 L24 -16 H-24 Z" fill="#c9d2dc" {LINE}/>'
            '<path d="M58 -72 q8 34 0 64" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round"/>'
            '</g>')
    cut = f'<path d="M168 236 l36 -10 l4 22 l-34 8 Z" fill="#6b4a32" opacity=".5"/>'
    log = (f'<g transform="translate(330,344)"><path d="M-40 -30 L40 -30 L40 14 L-40 14 Z" fill="#c4935f" {THIN}/>'
           f'<ellipse cx="40" cy="-8" rx="13" ry="22" fill="#f3d6b0" {THIN}/></g>')
    chips = "".join(f'<path d="M{x} {y} l14 -6 l4 8 l-14 6 Z" fill="#f3d6b0" {THIN}/>' for x, y in [(70, 364), (110, 372), (264, 210)])
    return shadow(200, 362, 170, 10) + stump + cut + axe_ + chips + sparkle(330, 90, 0.8)


def sweet_potato():
    """番薯: two roasted sweet potatoes, one broken open to show the yellow inside, with steam."""
    whole = (f'<g transform="translate(150,214) rotate(-18)">'
             f'<path d="M-130 0 C-110 -54 -40 -66 20 -58 C80 -50 120 -24 128 6 C112 44 40 60 -20 56 C-80 52 -126 34 -130 0 Z" fill="#b8506a" {LINE}/>'
             '<path d="M-120 2 q-14 6 -22 0" fill="none" stroke="#8a6a55" stroke-width="5" stroke-linecap="round"/>'
             '<path d="M-60 -36 q60 -14 120 -6" stroke="#d57a92" stroke-width="8" fill="none" stroke-linecap="round"/>'
             f'<path d="M-40 10 q10 6 18 0 M30 -6 q10 6 18 0 M60 26 q8 4 14 0" fill="none" {THIN}/>'
             '</g>')
    half = (f'<g transform="translate(268,286) rotate(14)">'
            f'<path d="M-70 -40 C-30 -60 40 -56 80 -30 C96 -10 92 26 70 40 C30 60 -40 56 -70 40 Z" fill="#b8506a" {LINE}/>'
            f'<ellipse cx="-62" cy="0" rx="30" ry="44" fill="#f6c453" {LINE}/>'
            '<ellipse cx="-62" cy="0" rx="18" ry="30" fill="#fbdc7a"/>'
            '<path d="M-74 -10 q8 -10 12 4 q6 -12 12 2 q-6 12 -12 2 q-6 10 -12 -8 Z" fill="#f0b24a" opacity=".6"/>'
            '</g>')
    steam = "".join(f'<path d="M{x} 170 q-14 -20 0 -40 q14 -20 0 -40" fill="none" stroke="#e8d6c4" stroke-width="7" stroke-linecap="round"/>'
                    for x in (250, 290))
    return shadow(200, 352, 170, 12) + whole + half + steam + sparkle(80, 120, 0.8) + sparkle(340, 130, 0.6, "#f9b7c6")


def darts():
    """飛鏢: a round dartboard with one dart in the middle and one flying in."""
    cx, cy = 180, 200
    rings = f'<circle cx="{cx}" cy="{cy}" r="150" fill="#4a3d3a" {LINE}/>'
    wedges = ""
    for i in range(16):
        a0 = math.radians(i * 22.5 - 11.25)
        a1 = math.radians(i * 22.5 + 11.25)
        col = "#fff3dc" if i % 2 else "#3f3a3d"
        rim = "#ec5b56" if i % 2 else "#6cc0a0"
        for r_out, r_in, f in [(128, 110, rim), (110, 70, col), (70, 52, rim), (52, 18, col)]:
            wedges += (f'<path d="M{cx + r_in * math.cos(a0):.1f} {cy + r_in * math.sin(a0):.1f} '
                       f'L{cx + r_out * math.cos(a0):.1f} {cy + r_out * math.sin(a0):.1f} '
                       f'A{r_out} {r_out} 0 0 1 {cx + r_out * math.cos(a1):.1f} {cy + r_out * math.sin(a1):.1f} '
                       f'L{cx + r_in * math.cos(a1):.1f} {cy + r_in * math.sin(a1):.1f} '
                       f'A{r_in} {r_in} 0 0 0 {cx + r_in * math.cos(a0):.1f} {cy + r_in * math.sin(a0):.1f} Z" fill="{f}"/>')
    bull = (f'<circle cx="{cx}" cy="{cy}" r="18" fill="#6cc0a0" stroke="#3f3a3d" stroke-width="3"/>'
            f'<circle cx="{cx}" cy="{cy}" r="9" fill="#ec5b56"/>'
            f'<circle cx="{cx}" cy="{cy}" r="128" fill="none" stroke="#c9b8a6" stroke-width="2"/>')

    def dart(x, y, ang, s=1.0):
        return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
                f'<path d="M0 0 L22 -4 L22 4 Z" fill="#c9d2dc" {THIN}/>'
                f'<rect x="22" y="-8" width="46" height="16" rx="6" fill="#f6c453" {THIN}/>'
                f'<path d="M68 0 H100" {THIN}/>'
                f'<path d="M92 0 L124 -26 L128 -4 Z M92 0 L124 26 L128 4 Z" fill="#f48f9b" {THIN}/>'
                '</g>')
    whoosh = "".join(f'<path d="M{x} {y} h40" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>' for x, y in [(330, 76), (344, 96)])
    return (shadow(180, 368, 120, 8) + rings + wedges + bull + dart(cx + 2, cy - 2, -20) + dart(262, 70, -30, 0.85)
            + whoosh + sparkle(350, 300, 0.8))


def soap():
    """肥皂: a pink bar of soap on a dish, with foam and big bubbles."""
    dish = (f'<ellipse cx="200" cy="300" rx="160" ry="46" fill="#bfe0f7" {LINE}/>'
            '<ellipse cx="200" cy="292" rx="128" ry="28" fill="#d9eefb"/>')
    bar = (f'<path d="M96 210 C96 176 120 166 160 164 H250 C290 166 306 180 306 214 V256 C306 280 290 290 250 290 H150 '
           f'C116 290 96 282 96 256 Z" fill="#f7a6c0" {LINE}/>'
           f'<path d="M96 214 C96 196 120 188 160 188 H250 C290 188 306 196 306 214" fill="none" {THIN}/>'
           f'<ellipse cx="200" cy="200" rx="66" ry="16" fill="#fbd0de" {THIN}/>'
           '<path d="M120 236 v28" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>')
    foam = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" {THIN}/>'
                   for x, y, r in [(270, 172, 16), (292, 160, 12), (250, 162, 10), (110, 286, 12), (92, 274, 9)])
    bubbles = ""
    for x, y, r in [(120, 110, 34), (200, 80, 22), (290, 96, 28), (340, 180, 14), (60, 190, 16)]:
        bubbles += (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e9f5fc" fill-opacity=".6" stroke="#8fc3ea" stroke-width="4"/>'
                    f'<path d="M{x - r * 0.5} {y - r * 0.2} q{r * 0.1} {-r * 0.4} {r * 0.45} {-r * 0.5}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>')
    return shadow(200, 344, 160, 9) + dish + bar + foam + bubbles + face(200, 244, 0.7)


def hair_clip():
    """髮夾: two snap hair clips, each with a big ribbon bow."""
    def clip(x, y, ang, bow, rim):
        return (f'<g transform="translate({x},{y}) rotate({ang})">'
                f'<g transform="rotate(-5 -120 0)"><rect x="-120" y="-26" width="210" height="18" rx="9" fill="{rim}" {THIN}/></g>'
                f'<rect x="-120" y="2" width="210" height="18" rx="9" fill="{rim}" {THIN}/>'
                '<path d="M-100 9 H76" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".8"/>'
                f'<rect x="-128" y="-16" width="26" height="30" rx="8" fill="#c9d2dc" {THIN}/>'
                f'<g transform="translate(-30,-14) scale(.8)">'
                f'<path d="M0 0 C-30 -52 -84 -46 -80 -4 C-76 34 -26 36 0 0 Z" fill="{bow}" {LINE}/>'
                f'<path d="M0 0 C30 -52 84 -46 80 -4 C76 34 26 36 0 0 Z" fill="{bow}" {LINE}/>'
                f'<path d="M-8 8 L-30 64 L-12 56 L-4 70 L4 12 Z M8 8 L30 64 L12 56 L4 70 L-4 12 Z" fill="{bow}" {THIN}/>'
                f'<path d="M-52 -26 q-10 14 -6 30 M52 -26 q10 14 6 30" stroke="{rim}" stroke-width="5" fill="none" stroke-linecap="round"/>'
                f'<ellipse cx="0" cy="0" rx="18" ry="20" fill="{rim}" {LINE}/>'
                '</g></g>')
    return (shadow(200, 360, 150, 9) + clip(200, 140, -12, "#f48f9b", "#e46b80") + clip(220, 290, 8, "#8fc3ea", "#5f9fcf")
            + sparkle(340, 70, 0.8) + sparkle(64, 300, 0.7, "#f9b7c6")
            + "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#fff" {THIN}/>' for x, y in [(330, 200), (70, 210)]))


def ketchup():
    """番茄醬: a red squeeze bottle with a tomato label, and fries dipped in a ketchup puddle."""
    bottle = (f'<path d="M160 110 C120 120 110 150 110 190 V320 C110 344 130 356 160 356 H220 C250 356 270 344 270 320 V190 '
              f'C270 150 260 120 220 110 Z" fill="#e8504a" {LINE}/>'
              f'<path d="M160 110 V80 H220 V110 Z" fill="#ffffff" {LINE}/>'
              f'<path d="M172 80 L184 34 H196 L208 80 Z" fill="#ffffff" {LINE}/>'
              '<path d="M130 180 v100" stroke="#ff9d93" stroke-width="10" stroke-linecap="round"/>'
              f'<rect x="126" y="200" width="128" height="100" rx="18" fill="#fff8ec" {THIN}/>'
              f'<circle cx="190" cy="254" r="30" fill="#ec5b56" {THIN}/>'
              f'<path d="M178 226 l12 8 l12 -8 l-4 12 l10 4 l-18 2 l-18 -2 l10 -4 Z" fill="#7cc36c" {THIN}/>'
              '<path d="M176 250 q4 -10 12 -12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>')
    plate = (f'<ellipse cx="310" cy="336" rx="70" ry="24" fill="#ffffff" {LINE}/>'
             f'<path d="M270 332 q10 -16 40 -14 q30 0 34 14 q-8 12 -38 12 q-30 0 -36 -12 Z" fill="#d93c36" {THIN}/>')
    fries = "".join(f'<g transform="rotate({a} {x} 326)"><rect x="{x - 8}" y="250" width="16" height="80" rx="4" fill="#f6c453" {THIN}/></g>'
                    for x, a in [(296, -14), (318, 8), (340, 20)])
    drip = f'<path d="M186 34 q-6 -18 6 -22 q10 8 2 22 Z" fill="#e8504a" {THIN}/>'
    return shadow(220, 362, 160, 9) + fries + plate + bottle + drip + sparkle(80, 80, 0.8) + sparkle(330, 150, 0.6, "#f9b7c6")


# ---------- ㄉ ----------

def map_():
    """地圖: a folded treasure map with islands, a dotted path, a red X and a compass."""
    panels = [(40, 70, "#f7e3b5"), (146, 54, "#f2d79f"), (254, 70, "#f7e3b5")]
    out = [shadow(200, 360, 160, 10)]
    for i, (x, y, f) in enumerate(panels):
        y2 = 330 if i != 1 else 346
        out.append(f'<path d="M{x} {y} L{x + 106 if i < 2 else 360} {panels[i + 1][1] if i < 2 else 54} '
                   f'L{x + 106 if i < 2 else 360} {(346 if i == 0 else 330) if i < 2 else 330} L{x} {y2} Z" fill="{f}" {LINE}/>')
    out.append('<path d="M60 120 q40 -10 60 20 q10 30 -20 46 q-40 10 -44 -30 Z" fill="#a9dcc8" stroke="#6cc0a0" stroke-width="4"/>'
               '<path d="M250 230 q40 -20 70 10 q20 40 -20 56 q-50 6 -56 -30 Z" fill="#a9dcc8" stroke="#6cc0a0" stroke-width="4"/>')
    out.append(f'<path d="M84 136 l10 -20 l10 20 Z M86 150 l8 -14 l8 14 Z" fill="#7cc36c" {THIN}/>')
    out.append('<path d="M100 186 C140 250 180 150 220 200 C250 236 250 250 272 256" fill="none" stroke="#c4583c" '
               'stroke-width="7" stroke-linecap="round" stroke-dasharray="3 14"/>')
    out.append('<path d="M266 240 l26 26 M292 240 l-26 26" stroke="#e8504a" stroke-width="10" stroke-linecap="round"/>')
    # compass rose
    out.append(f'<g transform="translate(296,124)"><circle r="34" fill="#fffaf0" {THIN}/>'
               f'<path d="M0 -30 L8 0 L0 30 L-8 0 Z" fill="#e8504a" {THIN}/>'
               f'<path d="M-30 0 L0 -7 L30 0 L0 7 Z" fill="#c9b8a6" {THIN}/><circle r="5" fill="{INK}"/></g>')
    out.append('<path d="M70 290 q20 -10 40 0 t40 0" fill="none" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round"/>'
               '<path d="M170 310 q20 -10 40 0 t40 0" fill="none" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round"/>')
    out.append(sparkle(350, 30, 0.7) + sparkle(40, 40, 0.6, "#f9b7c6"))
    return "".join(out)


def light_bulb():
    """燈泡: a glowing light bulb with a filament, a screw base and light rays."""
    rays = "".join(
        f'<path d="M{200 + 132 * math.cos(math.radians(a)):.1f} {160 + 132 * math.sin(math.radians(a)):.1f} '
        f'L{200 + 168 * math.cos(math.radians(a)):.1f} {160 + 168 * math.sin(math.radians(a)):.1f}" '
        'stroke="#f6c453" stroke-width="11" stroke-linecap="round"/>'
        for a in (-180, -145, -110, -70, -35, 0))
    glow = '<circle cx="200" cy="160" r="118" fill="#fff3a6" opacity=".55"/>'
    bulb = (f'<path d="M150 262 C150 222 104 200 104 150 C104 96 148 58 200 58 C252 58 296 96 296 150 '
            f'C296 200 250 222 250 262 Z" fill="#fff6c8" {LINE}/>'
            '<path d="M140 120 q14 -36 50 -44" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/>'
            f'<path d="M180 262 V200 M220 262 V200" {THIN}/>'
            '<path d="M180 200 q5 -18 10 0 q5 18 10 0 q5 -18 10 0 q5 18 10 0" fill="none" stroke="#f0a830" stroke-width="5" stroke-linecap="round"/>')
    base = (f'<rect x="148" y="262" width="104" height="22" rx="8" fill="#c9d2dc" {LINE}/>'
            f'<rect x="152" y="284" width="96" height="20" rx="8" fill="#b7c1cc" {LINE}/>'
            f'<rect x="156" y="304" width="88" height="20" rx="8" fill="#c9d2dc" {LINE}/>'
            f'<path d="M172 324 Q200 360 228 324 Z" fill="#8a8f9a" {LINE}/>')
    return shadow(200, 362, 60, 8) + glow + rays + bulb + base + face(200, 152, 0.75)


def fishing_rod():
    """釣魚竿: a fishing rod with a reel, its line going down to a float and a hook in the water."""
    water = (f'<path d="M20 300 Q60 286 100 300 T180 300 T260 300 T340 300 T380 300 V360 Q200 380 20 360 Z" fill="#a9d3ea" {THIN}/>'
             '<path d="M60 330 q20 -8 40 0 M220 340 q20 -8 40 0" stroke="#e9f5fc" stroke-width="5" fill="none" stroke-linecap="round"/>')
    rod = (f'<path d="M40 340 L300 60" stroke="{INK}" stroke-width="15" stroke-linecap="round"/>'
           '<path d="M40 340 L300 60" stroke="#d9a877" stroke-width="8" stroke-linecap="round"/>'
           f'<path d="M40 340 L96 280" stroke="{INK}" stroke-width="24" stroke-linecap="round"/>'
           '<path d="M40 340 L96 280" stroke="#4a6fa5" stroke-width="16" stroke-linecap="round"/>'
           + "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#fff" {THIN}/>' for x, y in [(160, 210), (220, 146), (272, 90)]))
    reel = (f'<circle cx="118" cy="282" r="24" fill="#c9d2dc" {LINE}/><circle cx="118" cy="282" r="9" fill="#8a8f9a"/>'
            f'<path d="M118 282 L146 300" {THIN}/><circle cx="148" cy="302" r="7" fill="#f6c453" {THIN}/>')
    line = '<path d="M300 60 Q330 120 320 250" fill="none" stroke="#6b6b6b" stroke-width="3"/>'
    float_ = (f'<path d="M320 250 v10" stroke="#6b6b6b" stroke-width="3"/>'
              f'<path d="M320 262 a14 14 0 0 1 0 28 a14 14 0 0 1 0 -28 Z" fill="#ffffff" {THIN}/>'
              f'<path d="M306 276 a14 14 0 0 1 28 0 Z" fill="#ec5b56" {THIN}/>'
              '<path d="M310 296 q10 6 20 0" stroke="#e9f5fc" stroke-width="4" fill="none"/>')
    hook = (f'<path d="M320 290 V326" stroke="#6b6b6b" stroke-width="3"/>'
            f'<path d="M320 326 v14 a9 9 0 0 1 -18 0 l-4 -6" fill="none" stroke="#8a8f9a" stroke-width="5" stroke-linecap="round"/>')
    return shadow(120, 372, 90, 7) + water + line + float_ + hook + rod + reel + sparkle(70, 80, 0.8) + sparkle(360, 140, 0.6, "#f9b7c6")


def _glyph3(x, y, s, color):
    return (f'<path d="M{x} {y} h{12 * s} q{8 * s} 0 {8 * s} {8 * s} q0 {8 * s} {-8 * s} {8 * s} h{-8 * s} '
            f'M{x + 12 * s} {y + 16 * s} q{8 * s} 0 {8 * s} {8 * s} q0 {8 * s} {-8 * s} {8 * s} h{-12 * s}" '
            f'fill="none" stroke="{color}" stroke-width="{4 * s}" stroke-linecap="round" stroke-linejoin="round"/>')


def elevator():
    """電梯: metal elevator doors in a frame, a floor display with an up arrow, and up/down buttons."""
    wall = f'<rect x="40" y="40" width="320" height="320" rx="18" fill="#f3e6d6" {LINE}/>'
    frame = f'<rect x="70" y="100" width="210" height="260" rx="6" fill="#b7bfd6" {LINE}/>'
    doors = (f'<rect x="84" y="114" width="90" height="246" fill="#dfe4f0" {THIN}/>'
             f'<rect x="176" y="114" width="90" height="246" fill="#dfe4f0" {THIN}/>'
             '<path d="M100 130 v200 M192 130 v200" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".85"/>')
    display = (f'<rect x="120" y="56" width="110" height="36" rx="8" fill="#4a3d3a" {THIN}/>'
               '<path d="M146 82 V64 m-10 10 l10 -10 l10 10" fill="none" stroke="#7fe08a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
               + _glyph3(186, 62, 1.0, "#7fe08a"))
    panel = (f'<rect x="296" y="160" width="46" height="110" rx="10" fill="#dfe4f0" {LINE}/>'
             f'<circle cx="319" cy="192" r="15" fill="#f6c453" {THIN}/>'
             f'<path d="M311 197 l8 -10 l8 10 Z" fill="{INK}"/>'
             f'<circle cx="319" cy="238" r="15" fill="#ffffff" {THIN}/>'
             f'<path d="M311 233 l8 10 l8 -10 Z" fill="{INK}"/>'
             '<circle cx="319" cy="192" r="20" fill="none" stroke="#f6c453" stroke-width="3" opacity=".6"/>')
    return shadow(200, 372, 150, 7) + wall + frame + doors + display + panel + sparkle(330, 90, 0.6)


def battery():
    """電池: a standing battery with + and - ends and a lightning bolt, plus a small one lying down."""
    big = (f'<rect x="186" y="50" width="48" height="26" rx="6" fill="#c9d2dc" {LINE}/>'
           f'<rect x="130" y="72" width="160" height="276" rx="24" fill="#4a3d3a" {LINE}/>'
           f'<path d="M130 120 H290 V96 Q290 72 266 72 H154 Q130 72 130 96 Z" fill="#f0a830" {LINE}/>'
           f'<rect x="130" y="300" width="160" height="48" rx="0" fill="#5f6475"/>'
           f'<rect x="130" y="72" width="160" height="276" rx="24" fill="none" {LINE}/>'
           f'<path d="M218 146 L176 224 H206 L188 290 L244 202 H212 L232 146 Z" fill="#f6c453" {THIN}/>'
           '<path d="M150 140 v140" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".3"/>'
           '<path d="M196 96 h28 M210 82 v28" stroke="#4a3d3a" stroke-width="7" stroke-linecap="round"/>'
           '<path d="M196 324 h28" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>')
    small = (f'<g transform="translate(316,320) rotate(-90)">'
             f'<rect x="-12" y="-74" width="24" height="12" rx="4" fill="#c9d2dc" {THIN}/>'
             f'<rect x="-30" y="-64" width="60" height="110" rx="12" fill="#4a3d3a" {LINE}/>'
             f'<path d="M-30 -40 H30 V-52 Q30 -64 18 -64 H-18 Q-30 -64 -30 -52 Z" fill="#8fc3ea" {THIN}/>'
             '<path d="M-10 -52 h20 M0 -62 v20" stroke="#4a3d3a" stroke-width="5" stroke-linecap="round" transform="rotate(90 0 -52)"/>'
             '</g>')
    return shadow(210, 360, 110, 9) + big + sparkle(80, 100, 0.8) + sparkle(330, 120, 0.6, "#f9b7c6")


def electric_fan():
    """電風扇: a standing electric fan with a round cage, blades, a pole and a base with buttons."""
    base = (f'<ellipse cx="200" cy="344" rx="96" ry="22" fill="#bfe0f7" {LINE}/>'
            f'<rect x="188" y="218" width="24" height="124" rx="10" fill="#e9f5fc" {LINE}/>'
            + "".join(f'<rect x="{x}" y="330" width="22" height="10" rx="4" fill="{c}" {THIN}/>' for x, c in [(150, "#f48f9b"), (178, "#f6c453"), (206, "#8fd07d"), (234, "#8fc3ea")]))
    motor = f'<rect x="176" y="158" width="48" height="66" rx="20" fill="#e9f5fc" {LINE}/>'
    cx, cy = 200, 140
    blades = "".join(
        f'<path transform="rotate({a} {cx} {cy})" d="M{cx} {cy} C{cx - 40} {cy - 30} {cx - 30} {cy - 96} {cx + 4} {cy - 96} '
        f'C{cx + 30} {cy - 96} {cx + 24} {cy - 40} {cx} {cy} Z" fill="#8fc3ea" {THIN}/>' for a in (0, 120, 240))
    cage = (f'<circle cx="{cx}" cy="{cy}" r="116" fill="#ffffff" fill-opacity=".35" {LINE}/>'
            + "".join(f'<path d="M{cx} {cy} L{cx + 112 * math.cos(math.radians(a)):.1f} {cy + 112 * math.sin(math.radians(a)):.1f}" '
                      'stroke="#c9b8a6" stroke-width="2.5"/>' for a in range(0, 360, 20))
            + f'<circle cx="{cx}" cy="{cy}" r="74" fill="none" stroke="#c9b8a6" stroke-width="2.5"/>'
            f'<circle cx="{cx}" cy="{cy}" r="116" fill="none" {LINE}/>')
    hub = f'<circle cx="{cx}" cy="{cy}" r="22" fill="#f6c453" {THIN}/>'
    wind = "".join(f'<path d="M{x} {y} q16 -10 32 0 q16 10 32 0" fill="none" stroke="#a9d3ea" stroke-width="5" stroke-linecap="round"/>'
                   for x, y in [(330, 100), (338, 150), (326, 200)])
    return shadow(200, 362, 110, 8) + base + motor + blades + cage + hub + face(cx, cy - 4, 0.42, eye_gap=10) + wind


def canoe():
    """獨木舟: a wooden canoe on the water with a paddle, and a friend sitting in it."""
    water = (f'<path d="M20 290 Q60 276 100 290 T180 290 T260 290 T340 290 T380 290 V350 Q200 372 20 350 Z" fill="#a9d3ea" {THIN}/>'
             '<path d="M70 326 q20 -8 40 0 M250 330 q20 -8 40 0" stroke="#e9f5fc" stroke-width="5" fill="none" stroke-linecap="round"/>')
    friend = pet("cat-happy", 200, 262, 150)
    paddle = (f'<g transform="translate(250,210) rotate(28)">'
              f'<rect x="-6" y="-110" width="12" height="190" rx="6" fill="#d9a877" {THIN}/>'
              f'<path d="M-20 70 Q-22 120 0 136 Q22 120 20 70 Z" fill="#f0a830" {THIN}/>'
              '</g>')
    boat = (f'<path d="M30 230 Q60 238 100 240 H300 Q340 238 370 230 Q350 300 290 304 H110 Q50 300 30 230 Z" fill="#c4935f" {LINE}/>'
            f'<path d="M30 230 Q60 252 100 254 H300 Q340 252 370 230" fill="none" {THIN}/>'
            '<path d="M70 268 Q200 282 330 268" stroke="#e2b884" stroke-width="7" fill="none" stroke-linecap="round"/>'
            f'<path d="M30 230 q-6 -16 6 -24 M370 230 q6 -16 -6 -24" fill="none" {LINE}/>')
    return water + friend + boat + paddle + sparkle(70, 90, 0.8) + sparkle(340, 80, 0.6, "#f9b7c6")


def knife():
    """刀子: a kitchen knife on a cutting board next to carrot slices it just cut."""
    board = (f'<rect x="40" y="200" width="300" height="140" rx="22" fill="#e2b884" {LINE}/>'
             f'<circle cx="310" cy="230" r="10" fill="#f3e6d6" {THIN}/>'
             '<path d="M70 300 h120" stroke="#f3d6b0" stroke-width="6" stroke-linecap="round"/>')
    carrot = (f'<path d="M80 250 L170 236 Q184 250 170 268 L80 262 Q70 256 80 250 Z" fill="#f5904a" {THIN}/>'
              f'<path d="M80 248 q-18 -16 -10 -30 M80 256 q-24 -6 -30 -22" fill="none" stroke="#6fb85c" stroke-width="6" stroke-linecap="round"/>'
              + "".join(f'<ellipse cx="{x}" cy="{y}" rx="16" ry="12" fill="#f5904a" {THIN}/><circle cx="{x}" cy="{y}" r="5" fill="#fbb57a"/>'
                        for x, y in [(110, 306), (146, 316), (180, 300)]))
    knife_ = (f'<g transform="translate(250,190) rotate(-30)">'
              f'<path d="M-120 -30 H40 V20 H-90 Q-130 10 -120 -30 Z" fill="#dfe4f0" {LINE}/>'
              '<path d="M-100 -18 H30" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>'
              f'<rect x="40" y="-28" width="110" height="40" rx="12" fill="#a0714f" {LINE}/>'
              + "".join(f'<circle cx="{x}" cy="-8" r="5" fill="#dfe4f0" {THIN}/>' for x in (66, 96, 126)) +
              '</g>')
    return shadow(190, 352, 160, 9) + board + carrot + knife_ + sparkle(340, 110, 0.8) + sparkle(70, 120, 0.6, "#f9b7c6")


def shield():
    """盾牌: a knight's shield with a gold rim, a cross and a star, held up proudly."""
    d = "M200 40 C250 60 300 66 336 60 C340 190 300 300 200 360 C100 300 60 190 64 60 C100 66 150 60 200 40 Z"
    defs = f'<defs><clipPath id="sh-c"><path d="{d}"/></clipPath></defs>'
    body = (f'<path d="{d}" fill="#5b93d3"/>'
            '<g clip-path="url(#sh-c)">'
            '<rect x="0" y="0" width="200" height="190" fill="#ec5b56"/><rect x="200" y="190" width="200" height="200" fill="#ec5b56"/>'
            '<rect x="180" y="0" width="40" height="400" fill="#f6c453"/><rect x="0" y="170" width="400" height="40" fill="#f6c453"/></g>'
            f'<path d="{d}" fill="none" stroke="#e2b04f" stroke-width="22"/>'
            f'<path d="{d}" fill="none" {LINE}/>'
            '<path d="M200 56 C250 74 300 80 322 76 C322 182 290 284 200 342 C110 284 78 182 78 76 C100 80 150 74 200 56 Z" fill="none" stroke="#8a6a55" stroke-width="3"/>'
            f'<path d="{_star(200, 190, 40)}" fill="#ffffff" {THIN}/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="#fff3c4" {THIN}/>' for x, y in [(90, 76), (310, 76), (200, 50), (110, 250), (290, 250)]) +
            '<path d="M104 100 q4 60 26 110" stroke="#ffffff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".35"/>')
    return shadow(200, 370, 100, 8) + defs + body + sparkle(346, 260, 0.8) + sparkle(52, 300, 0.6, "#f9b7c6")


def monkey_bar():
    """單槓: a playground horizontal bar on two red posts, with a child hanging from it."""
    ground = f'<path d="M20 350 Q200 330 380 350 V372 H20 Z" fill="#f3d6b0" {THIN}/>'
    posts = "".join(f'<rect x="{x - 13}" y="70" width="26" height="284" rx="10" fill="#ec5b56" {LINE}/>'
                    f'<path d="M{x - 4} 90 v240" stroke="#ff9d93" stroke-width="5" stroke-linecap="round"/>' for x in (60, 340))
    bar = (f'<rect x="56" y="78" width="288" height="18" rx="9" fill="#c9d2dc" {LINE}/>'
           '<path d="M70 83 H330" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
    kid = []
    hair = "#5a3d2e"
    # legs dangling
    kid.append(f'<path d="M186 290 Q178 320 182 344" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
               f'<path d="M186 290 Q178 320 182 344" fill="none" stroke="{SKIN}" stroke-width="18" stroke-linecap="round"/>'
               f'<path d="M214 290 Q226 316 222 344" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
               f'<path d="M214 290 Q226 316 222 344" fill="none" stroke="{SKIN}" stroke-width="18" stroke-linecap="round"/>'
               f'<ellipse cx="178" cy="348" rx="16" ry="10" fill="#5b93d3" {THIN}/><ellipse cx="226" cy="348" rx="16" ry="10" fill="#5b93d3" {THIN}/>')
    kid.append(f'<path d="M172 270 H228 L232 300 H168 Z" fill="#5b93d3" {LINE}/>')
    kid.append(_arm("M176 200 L150 90"))
    kid.append(_arm("M224 200 L250 90"))
    kid.append(f'<path d="M168 194 Q200 186 232 194 L234 276 H166 Z" fill="#8fd07d" {LINE}/>')
    kid.append(f'<circle cx="150" cy="88" r="14" fill="{SKIN}" {THIN}/><circle cx="250" cy="88" r="14" fill="{SKIN}" {THIN}/>')
    kid.append(f'<ellipse cx="200" cy="150" rx="46" ry="44" fill="{SKIN}" {LINE}/>')
    kid.append(f'<path d="M154 152 C146 112 172 104 202 104 C232 104 256 116 246 152 C240 134 226 126 212 126 C196 134 172 134 154 152 Z" fill="{hair}" {LINE}/>')
    kid.append(face(200, 158, 0.65, mouth="open", eye_gap=18))
    return shadow(200, 360, 160, 6) + ground + posts + bar + "".join(kid) + sparkle(300, 160, 0.7) + sparkle(100, 200, 0.6, "#f9b7c6")


# ---------- ㄊ ----------

def bike_helmet():
    """頭盔: a sporty bicycle helmet with vents, a visor and chin straps with a buckle."""
    shell_d = "M60 240 C50 140 130 70 220 72 C300 74 360 130 352 210 C348 240 320 256 290 256 H90 C70 256 62 250 60 240 Z"
    defs = f'<defs><clipPath id="bk-c"><path d="{shell_d}"/></clipPath></defs>'
    shell = (f'<path d="{shell_d}" fill="#8fc3ea"/>'
             '<g clip-path="url(#bk-c)"><path d="M40 200 Q200 150 380 190 V270 H40 Z" fill="#f6c453"/>'
             '<path d="M40 208 Q200 160 380 198" stroke="#ffffff" stroke-width="10" fill="none"/></g>'
             f'<path d="{shell_d}" fill="none" {LINE}/>')
    vents = "".join(f'<path d="{v}" fill="#4a5f7a" {THIN}/>' for v in [
        "M120 140 C140 112 170 100 196 100 L190 124 C168 126 148 136 134 152 Z",
        "M214 98 C250 100 284 112 304 134 L290 150 C272 132 246 124 220 122 Z",
        "M150 176 C170 160 200 152 230 152 L228 172 C204 172 180 180 164 192 Z",
        "M246 154 C276 158 300 168 318 184 L304 198 C288 186 268 178 244 174 Z"])
    visor = f'<path d="M58 236 Q36 230 30 214 Q58 210 76 220 Z" fill="#4a5f7a" {THIN}/>'
    straps = (f'<path d="M110 256 L170 330 L250 256" fill="none" stroke="{INK}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>'
              '<path d="M110 256 L170 330 L250 256" fill="none" stroke="#4a3d3a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>'
              f'<rect x="156" y="316" width="30" height="24" rx="6" fill="#f48f9b" {THIN}/>')
    pad = f'<path d="M92 256 H288 Q286 270 270 270 H108 Q94 270 92 256 Z" fill="#4a3d3a" {THIN}/>'
    shine = '<path d="M110 132 q30 -40 80 -50" stroke="#ffffff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>'
    return shadow(200, 352, 150, 9) + defs + straps + pad + shell + vents + visor + shine + sparkle(350, 70, 0.8) + sparkle(56, 110, 0.6, "#f9b7c6")


def angel():
    """天使: a cute little angel child with a golden halo, white wings and a white robe."""
    out = [shadow(200, 372, 90, 9)]
    for side in (-1, 1):
        out.append(f'<g transform="translate({200 + side * 54},226) scale({side} 1)">'
                   f'<path d="M0 0 C40 -60 110 -70 140 -40 C120 -30 130 -10 110 0 C120 14 100 30 84 28 C90 46 60 60 40 48 C20 40 6 24 0 0 Z" fill="#ffffff" {LINE}/>'
                   '<path d="M40 -10 q30 -20 70 -22 M40 12 q24 -4 50 -2" fill="none" stroke="#d6dde6" stroke-width="4" stroke-linecap="round"/>'
                   '</g>')
    out.append(f'<path d="M164 200 Q200 190 236 200 L272 352 Q200 368 128 352 Z" fill="#fdfcf7" {LINE}/>')
    out.append('<path d="M150 330 Q200 344 250 330" stroke="#f6c453" stroke-width="6" fill="none" stroke-linecap="round"/>')
    out.append(f'<path d="M180 202 L200 230 L220 202" fill="none" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/>')
    out.append(_arm("M168 216 Q140 250 150 280"))
    out.append(_arm("M232 216 Q262 240 268 214"))
    out.append(f'<circle cx="150" cy="282" r="13" fill="{SKIN}" {THIN}/>')
    out.append(f'<path d="M268 220 V150" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
               f'<path d="{_star(268, 140, 22)}" fill="#f6c453" {THIN}/>'
               f'<circle cx="268" cy="214" r="13" fill="{SKIN}" {THIN}/>')
    out.append(f'<rect x="186" y="180" width="28" height="24" rx="8" fill="{SKIN}" {THIN}/>')
    out.append(f'<ellipse cx="200" cy="130" rx="62" ry="60" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M138 136 C126 86 160 64 200 64 C242 64 274 88 262 136 C258 116 250 104 236 98 '
               f'C240 112 226 112 218 100 C208 112 190 112 184 98 C172 108 160 110 154 100 C146 110 140 122 138 136 Z" fill="#f2c26a" {LINE}/>')
    out.append(face(200, 140, 0.85, eye_gap=21))
    out.append('<ellipse cx="200" cy="44" rx="58" ry="14" fill="none" stroke="#c4934a" stroke-width="16"/>'
               '<ellipse cx="200" cy="44" rx="58" ry="14" fill="none" stroke="#f6c453" stroke-width="9"/>')
    out.append(sparkle(340, 60, 0.8) + sparkle(60, 80, 0.7, "#f9b7c6") + sparkle(330, 320, 0.6))
    return "".join(out)


ART = {
    "maze": maze,
    "writing-brush": writing_brush,
    "eyebrows": eyebrows,
    "noodles": noodles,
    "chalk": chalk,
    "beehive": beehive,
    "ufo": ufo,
    "wind-chime": wind_chime,
    "axe": axe,
    "sweet-potato": sweet_potato,
    "darts": darts,
    "soap": soap,
    "hair-clip": hair_clip,
    "ketchup": ketchup,
    "map": map_,
    "light-bulb": light_bulb,
    "fishing-rod": fishing_rod,
    "elevator": elevator,
    "battery": battery,
    "electric-fan": electric_fan,
    "canoe": canoe,
    "knife": knife,
    "shield": shield,
    "monkey-bar": monkey_bar,
    "bike-helmet": bike_helmet,
    "angel": angel,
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
