#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part u.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_u.py                  # every picture in this part
    python3 scripts/zhuyin_art_u.py crab             # one picture
    python3 scripts/zhuyin_art_u.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def blob(circles, fill, dy=0, rects=()):
    """Merged circles (a cloud-like lump) in one fill, no outline."""
    g = [f'<g transform="translate(0,{dy})" fill="{fill}">']
    g += [f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x, y, r in circles]
    g += [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}"/>' for x, y, w, h, rx in rects]
    g.append('</g>')
    return "".join(g)


def blob_line(circles, rects=(), w=10):
    g = [f'<g fill="{INK}" stroke="{INK}" stroke-width="{w}">']
    g += [f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x, y, r in circles]
    g += [f'<rect x="{x}" y="{y}" width="{ww}" height="{h}" rx="{rx}"/>' for x, y, ww, h, rx in rects]
    g.append('</g>')
    return "".join(g)


def frown(cx, cy, s=1.0):
    """Shiny eyes, cheeks and a little downturned mouth."""
    out = []
    g = 24 * s
    for side in (-1, 1):
        ex = cx + side * g
        out.append(f'<ellipse cx="{ex}" cy="{cy}" rx="{7.5 * s}" ry="{9 * s}" fill="{EYE}"/>')
        out.append(f'<circle cx="{ex + 2.5 * s}" cy="{cy - 3.5 * s}" r="{2.8 * s}" fill="#fff"/>')
        out.append(f'<ellipse cx="{cx + side * (g + 16 * s)}" cy="{cy + 17 * s}" rx="{11 * s}" ry="{7 * s}" fill="{BLUSH}" opacity=".6"/>')
    out.append(f'<path d="M{cx - 9 * s} {cy + 20 * s} q{9 * s} {-10 * s} {18 * s} 0" fill="none" stroke="{EYE}" '
               f'stroke-width="{3.5 * s}" stroke-linecap="round"/>')
    return "".join(out)


# ---------- ㄨ ----------

def dark_cloud():
    """烏雲: a heavy dark-grey cloud with a grumpy face, raining hard."""
    circles = [(112, 168, 64), (194, 118, 84), (284, 140, 70), (336, 196, 40), (66, 210, 40)]
    rects = [(60, 170, 296, 76, 38)]
    rain = "".join(f'<path d="M{x} {y} C{x - 4} {y + 12} {x - 14} {y + 22} {x - 14} {y + 32} a14 14 0 0 0 28 0 '
                   f'C{x + 14} {y + 22} {x + 4} {y + 12} {x} {y} Z" fill="#7fbdee" {THIN}/>'
                   f'<path d="M{x - 6} {y + 28} v6" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>'
                   for x, y in [(104, 272), (166, 300), (226, 274), (288, 302), (340, 266), (60, 300)])
    streaks = "".join(f'<path d="M{x} {y} l-8 22" stroke="#9fcdee" stroke-width="6" stroke-linecap="round"/>'
                      for x, y in [(134, 270), (196, 330), (256, 272), (318, 330), (86, 344)])
    out = [shadow(200, 376, 120, 8), streaks, rain, blob_line(circles, rects), blob(circles, "#565b6e", 0, rects),
           blob(circles, "#737a8f", -12, rects),
           '<path d="M118 132 q14 -30 52 -42" fill="none" stroke="#8f95a8" stroke-width="12" stroke-linecap="round"/>',
           frown(200, 182, 1.1)]
    return "".join(out)


def thermometer():
    """溫度計: a wooden wall thermometer with a red bulb, scale marks, a sun on top and a snowflake below."""
    board = (f'<rect x="140" y="34" width="120" height="332" rx="56" fill="#f2c88f" {LINE}/>'
             '<rect x="152" y="46" width="12" height="300" rx="6" fill="#fff" opacity=".35"/>')
    ticks = "".join(f'<path d="M{186 if i % 2 else 176} {y} h-{0}" />' for i, y in enumerate([]))
    ticks = "".join(f'<path d="M{222} {y} h{18 if i % 2 == 0 else 10}" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                    for i, y in enumerate(range(100, 276, 16)))
    ticks += "".join(f'<path d="M{178} {y} h-{12 if i % 2 == 0 else 7}" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>'
                     for i, y in enumerate(range(100, 276, 16)))
    tube = (f'<rect x="186" y="84" width="28" height="220" rx="14" fill="#ffffff" {LINE}/>'
            '<rect x="194" y="160" width="12" height="150" rx="6" fill="#ee5d5d"/>'
            f'<circle cx="200" cy="312" r="28" fill="#ee5d5d" {LINE}/>'
            '<circle cx="191" cy="302" r="7" fill="#fff" opacity=".8"/>'
            '<path d="M193 96 v50" stroke="#e8f2fb" stroke-width="5" stroke-linecap="round"/>')
    sun = (f'<g transform="translate(200,60)">'
           + "".join(f'<path d="M0 -22 v-6" transform="rotate({a})" stroke="#f0a33c" stroke-width="4" stroke-linecap="round"/>' for a in range(0, 360, 45))
           + f'<circle r="15" fill="#ffd36b" {THIN}/></g>')
    snow = ('<g transform="translate(296,300)" stroke="#7fb6e3" stroke-width="5" stroke-linecap="round">'
            '<path d="M0 -20 v40 M-17 -10 l34 20 M-17 10 l34 -20"/></g>')
    return shadow(200, 372, 70, 8) + board + ticks + tube + sun + snow + sparkle(92, 120, 0.8) + sparkle(322, 170, 0.6, "#f9b7c6")


# ---------- ㄩ ----------

def _boot(x, y, color, dark, flip=False):
    t = f"translate({x},{y})" + (" scale(-1,1)" if flip else "")
    return (f'<g transform="{t}">'
            f'<path d="M-46 -190 H30 V-58 Q34 -34 66 -30 Q98 -26 98 4 V14 H-50 V-20 Q-50 -100 -46 -190 Z" fill="{color}" {LINE}/>'
            f'<path d="M-52 2 H100 V16 Q100 26 90 26 H-42 Q-52 26 -52 16 Z" fill="{dark}" {LINE}/>'
            f'<rect x="-54" y="-204" width="90" height="26" rx="10" fill="{dark}" {LINE}/>'
            f'<path d="M30 -196 q22 -2 22 18 q0 16 -22 14" fill="none" stroke="{INK}" stroke-width="5"/>'
            '<path d="M-30 -160 v110" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/>'
            '</g>')


def rain_boots():
    """雨鞋: a pair of shiny yellow rubber rain boots splashing in a puddle, with raindrops."""
    puddle = (f'<ellipse cx="200" cy="344" rx="176" ry="26" fill="#bfe0f7" {THIN}/>'
              '<path d="M60 344 q30 -10 60 0 M270 350 q30 -8 60 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
    drops = "".join(f'<path d="M{x} {y} q-9 16 0 22 q9 -6 0 -22 Z" fill="#8cc7f0" {THIN}/>'
                    for x, y in [(66, 70), (330, 96), (360, 200), (46, 190), (200, 44)])
    splash = "".join(f'<path d="M{x} {y} q{dx} -18 {dx * 2} -24" fill="none" stroke="#8cc7f0" stroke-width="5" stroke-linecap="round"/>'
                     for x, y, dx in [(70, 330, -6), (340, 330, 6), (178, 334, 2)])
    return (puddle + splash + _boot(270, 326, "#f8d24a", "#e0a92e")
            + _boot(132, 330, "#fbe06a", "#e0a92e") + drops)


def tulip():
    """鬱金香: three cup-shaped tulips (red, yellow, pink) with long leaves."""
    out = [shadow(200, 362, 120, 10)]
    stems = [(120, 150, -12, "#f26b6b", "#d94f55"), (200, 108, 0, "#ffd04f", "#efad2f"), (282, 156, 12, "#f9a3c0", "#e77fa2")]
    for x, top, ang, c, d in stems:
        out.append(f'<path d="M{x} {top + 40} Q{x + ang * 0.6} 280 200 350" fill="none" stroke="#6fb35d" stroke-width="10" stroke-linecap="round"/>')
    out.append(f'<path d="M200 352 Q110 300 92 210 Q150 250 190 330 Z" fill="#8fd07d" {LINE}/>')
    out.append(f'<path d="M200 352 Q300 300 314 220 Q250 260 212 330 Z" fill="#7cc36c" {LINE}/>')
    out.append(f'<path d="M200 352 Q186 290 200 240 Q222 300 206 350 Z" fill="#a6dc8e" {THIN}/>')
    for x, top, ang, c, d in stems:
        out.append(f'<g transform="translate({x},{top}) rotate({ang})">'
                   f'<path d="M-36 -10 Q-40 40 0 52 Q40 40 36 -10 L20 6 L0 -22 L-20 6 Z" fill="{c}" {LINE}/>'
                   f'<path d="M0 -22 L-20 6 Q-14 40 0 52 Q14 40 20 6 Z" fill="{d}" {THIN}/>'
                   '<path d="M-24 6 q0 22 10 32" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>'
                   '</g>')
    out.append(sparkle(60, 90, 0.8) + sparkle(345, 80, 0.7, "#f9b7c6"))
    return "".join(out)


def drawing_compass():
    """圓規: a drawing compass with a needle leg and a pencil leg, drawing a circle on paper."""
    paper = (f'<path d="M2 280 L300 250 L396 330 L40 386 Z" fill="#ffffff" {LINE}/>')
    circle = '<ellipse cx="146" cy="318" rx="127" ry="45" fill="none" stroke="#6aa9e0" stroke-width="5"/>'
    arc_gap = ''
    legs = (f'<path d="M190 96 L150 300" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
            '<path d="M190 96 L150 300" stroke="#c7ced8" stroke-width="11" stroke-linecap="round"/>'
            f'<path d="M151 296 L146 320" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M210 96 L240 236" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
            '<path d="M210 96 L240 236" stroke="#c7ced8" stroke-width="11" stroke-linecap="round"/>')
    pencil = (f'<g transform="translate(246,262) rotate(-15)">'
              f'<rect x="-11" y="-60" width="22" height="66" rx="3" fill="#f6c453" {THIN}/>'
              f'<path d="M-11 6 L0 34 L11 6 Z" fill="#f3d9b5" {THIN}/>'
              '<path d="M-3 26 L0 34 L3 26 Z" fill="#5a4436"/>'
              f'<rect x="-15" y="-34" width="30" height="16" rx="4" fill="#9aa3b0" {THIN}/>'
              '</g>')
    hinge = (f'<rect x="188" y="34" width="24" height="48" rx="10" fill="#f48f9b" {LINE}/>'
             f'<circle cx="200" cy="96" r="20" fill="#9aa3b0" {LINE}/>'
             '<circle cx="200" cy="96" r="6" fill="#fff"/>'
             f'<path d="M150 220 Q200 200 246 210" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" opacity=".0"/>')
    return shadow(200, 372, 150, 8) + paper + circle + arc_gap + legs + pencil + hinge + sparkle(330, 110, 0.8) + sparkle(70, 150, 0.6, "#f9b7c6")


def fishing_pole():
    """魚竿: a long segmented bamboo pole, the line pulled tight by a fish jumping out of the water."""
    water = (f'<path d="M140 334 q30 -16 60 0 t60 0 t60 0 t40 0 Q380 372 300 374 H200 Q130 372 140 334 Z" fill="#bfe0f7" {THIN}/>'
             '<path d="M190 352 q20 -8 40 0 M290 358 q20 -8 40 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
    pole = (f'<path d="M44 360 L300 60" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
            '<path d="M44 360 L300 60" stroke="#e3c27a" stroke-width="13" stroke-linecap="round"/>'
            + "".join(f'<path d="M{44 + 256 * t - 9} {360 - 300 * t - 7} l18 14" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                      for t in (0.2, 0.4, 0.6, 0.8))
            + f'<path d="M50 352 L88 306" stroke="#a5703f" stroke-width="13" stroke-linecap="round"/>')
    line = f'<path d="M300 60 Q310 150 296 214" fill="none" stroke="{INK}" stroke-width="3"/>'
    fish = (f'<g transform="translate(290,262) rotate(-70)">'
            f'<path d="M48 0 L84 -24 Q76 0 84 24 Z" fill="#f59a5b" {LINE}/>'
            f'<ellipse cx="0" cy="0" rx="56" ry="30" fill="#ffb877" {LINE}/>'
            f'<path d="M-4 -28 q14 -20 32 -10 L22 -22 Z" fill="#f59a5b" {THIN}/>'
            '<circle cx="-30" cy="-8" r="7" fill="#5a4436"/><circle cx="-28" cy="-10" r="2.5" fill="#fff"/>'
            '<path d="M-10 -14 q10 14 0 28 M8 -16 q10 16 0 32" fill="none" stroke="#f59a5b" stroke-width="4" stroke-linecap="round"/>'
            '</g>')
    hook = f'<path d="M296 212 v10 q0 8 -6 8" fill="none" stroke="{INK}" stroke-width="3"/>'
    drops = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#8cc7f0" {THIN}/>' for x, y, r in [(240, 318, 6), (348, 316, 7), (330, 290, 5)])
    return water + pole + line + hook + fish + drops + sparkle(80, 90, 0.8)


def taro():
    """芋頭: a brown ringed taro root, plus a cut half showing white flesh with purple flecks."""
    whole = (f'<g transform="translate(160,210) rotate(-14)">'
             f'<path d="M-70 10 Q-80 -90 0 -120 Q80 -90 70 10 Q60 110 0 116 Q-60 110 -70 10 Z" fill="#a9825f" {LINE}/>'
             + "".join(f'<path d="M{-w} {y} q{w} 16 {2 * w} 0" fill="none" stroke="#7a573d" stroke-width="4" stroke-linecap="round"/>'
                       for w, y in [(46, -80), (62, -44), (70, -8), (68, 28), (60, 64), (40, 94)])
             + "".join(f'<path d="M{x} {y} l-8 -4 M{x} {y} l6 -6" stroke="#7a573d" stroke-width="2.5" stroke-linecap="round"/>'
                       for x, y in [(-40, -60), (30, -30), (-20, 10), (44, 46), (-50, 50), (10, 80)])
             + f'<path d="M-8 -118 q4 -26 -10 -40 M4 -118 q8 -22 24 -30" fill="none" stroke="#c48ba8" stroke-width="8" stroke-linecap="round"/>'
             '</g>')
    half = (f'<g transform="translate(278,276)">'
            f'<ellipse cx="0" cy="0" rx="82" ry="64" fill="#a9825f" {LINE}/>'
            f'<ellipse cx="0" cy="-4" rx="70" ry="52" fill="#f6f0f6" {THIN}/>'
            + "".join(f'<path d="M{x} {y} l{dx} {dy}" stroke="#a07ac2" stroke-width="4" stroke-linecap="round"/>'
                      for x, y, dx, dy in [(-40, -20, 8, 4), (-10, -34, 6, 6), (20, -18, 8, -2), (40, 4, 4, 8),
                                            (-30, 14, 8, 2), (0, 2, 6, 6), (14, 26, 8, 0), (-52, -2, 4, 6), (46, -26, 4, 6)])
            + '</g>')
    return shadow(200, 360, 160, 12) + whole + half + sparkle(340, 110, 0.8) + sparkle(60, 80, 0.6, "#f9b7c6")


def iron():
    """熨斗: a pastel-blue clothes iron puffing steam over a folded shirt."""
    shirt = (f'<path d="M40 300 L120 286 L360 300 L370 342 L50 350 Z" fill="#ffd1dc" {LINE}/>'
             '<path d="M120 300 L200 322 L280 302" fill="none" stroke="#e7a4b6" stroke-width="4"/>')
    body = (f'<path d="M70 288 Q76 190 180 156 L300 150 Q330 150 332 180 L336 288 Z" fill="#9fd0ef" {LINE}/>'
            f'<path d="M60 286 H344 Q350 286 350 294 V302 Q350 310 342 310 H70 Q54 310 60 286 Z" fill="#d7dde5" {LINE}/>'
            f'<path d="M180 156 Q190 90 250 82 H296 Q330 82 326 116 L320 150" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
            '<path d="M180 156 Q190 90 250 82 H296 Q330 82 326 116 L320 150" fill="none" stroke="#f48f9b" stroke-width="13" stroke-linecap="round"/>'
            f'<circle cx="250" cy="226" r="26" fill="#ffffff" {THIN}/>'
            f'<path d="M250 226 l12 -14" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M110 260 Q120 210 170 186" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>')
    cord = f'<path d="M336 250 Q380 250 370 200 Q362 160 380 130" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    steam = "".join(f'<path d="M{x} 140 q-14 -18 0 -34 q14 -18 0 -36" fill="none" stroke="#c9d6e3" stroke-width="8" stroke-linecap="round"/>'
                    for x in (70, 110))
    return shadow(205, 356, 170, 10) + shirt + cord + body + steam + sparkle(150, 60, 0.7)


def fish_balls():
    """魚丸: a bowl of clear soup with round white fish balls, celery bits, a fish pattern on the bowl."""
    soup_back = f'<ellipse cx="200" cy="200" rx="160" ry="44" fill="#fff3d6" {LINE}/>'
    balls = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fbfbf6" {LINE}/>'
                    f'<ellipse cx="{x - r * 0.35}" cy="{y - r * 0.4}" rx="{r * 0.28}" ry="{r * 0.2}" fill="#fff" />'
                    f'<path d="M{x + r * 0.2} {y + r * 0.45} q{r * 0.3} -{r * 0.1} {r * 0.45} -{r * 0.45}" fill="none" stroke="#e4e0d2" stroke-width="4" stroke-linecap="round"/>'
                    for x, y, r in [(150, 176, 38), (238, 170, 40), (196, 148, 36), (290, 196, 26), (110, 202, 24)])
    celery = "".join(f'<rect x="{x}" y="{y}" width="12" height="10" rx="3" fill="#8fd07d" stroke="#5f9e4f" stroke-width="2.5"/>'
                     for x, y in [(184, 200), (266, 206), (132, 216), (226, 210), (300, 176)])
    bowl = (f'<path d="M40 200 Q48 330 200 342 Q352 330 360 200 Q340 236 200 240 Q60 236 40 200 Z" fill="#ffffff" {LINE}/>'
            '<path d="M58 226 Q200 262 342 226" fill="none" stroke="#8fbfe8" stroke-width="7"/>'
            f'<rect x="150" y="334" width="100" height="18" rx="7" fill="#ffffff" {LINE}/>')
    fish = (f'<g transform="translate(200,286)">'
            f'<ellipse cx="0" cy="0" rx="30" ry="16" fill="#8fbfe8" {THIN}/>'
            f'<path d="M26 0 L46 -14 L46 14 Z" fill="#8fbfe8" {THIN}/>'
            '<circle cx="-14" cy="-3" r="3.5" fill="#5a4436"/></g>')
    steam = "".join(f'<path d="M{x} 96 q-12 -16 0 -30 q12 -16 0 -30" fill="none" stroke="#e8d9c8" stroke-width="7" stroke-linecap="round"/>'
                    for x in (150, 250))
    return shadow(200, 360, 130, 10) + steam + soup_back + balls + celery + bowl + fish


def ballpoint():
    """原子筆: a blue click ballpoint pen with a clip, having written a blue scribble."""
    scribble = ('<path d="M60 330 q20 -40 40 -6 q20 34 40 -4 q20 -38 40 0 q14 22 30 4" fill="none" stroke="#3f7fd0" '
                'stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')
    pen = (f'<g transform="translate(250,180) rotate(42)">'
           f'<rect x="-16" y="-176" width="20" height="40" rx="6" fill="#ffffff" {LINE}/>'
           f'<rect x="-26" y="-146" width="52" height="210" rx="18" fill="#6aa9e8" {LINE}/>'
           f'<rect x="-26" y="40" width="52" height="70" rx="10" fill="#dfe9f2" {LINE}/>'
           + "".join(f'<path d="M-24 {y} h48" stroke="#b8c7d6" stroke-width="4"/>' for y in (56, 72, 88))
           + f'<path d="M-26 110 L-6 150 H6 L26 110 Z" fill="#cfd6df" {LINE}/>'
           f'<path d="M-6 150 L0 166 L6 150 Z" fill="#3f7fd0" {THIN}/>'
           f'<path d="M20 -136 H34 Q40 -136 40 -128 V-10 Q40 0 32 0 V-118 H20 Z" fill="#cfd6df" {THIN}/>'
           '<path d="M-14 -126 v120" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
           '</g>')
    return shadow(200, 360, 130, 9) + scribble + pen + sparkle(80, 100, 0.8) + sparkle(340, 300, 0.6, "#f9b7c6")


def shuttlecock():
    """羽毛球: a shuttlecock with a white feather skirt and a round cork base, flying."""
    out = [shadow(200, 368, 100, 9)]
    g = ['<g transform="translate(205,215) rotate(-35)">']
    # feather skirt: cone opening upward
    g.append(f'<path d="M-44 60 L-112 -120 Q0 -150 112 -120 L44 60 Z" fill="#ffffff" {LINE}/>')
    for x in (-74, -38, 0, 38, 74):
        g.append(f'<path d="M{x * 0.4:.0f} 60 L{x} -128" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
    for x in (-92, -56, -18, 18, 56, 92):
        g.append(f'<path d="M{x - 18} -122 q18 -22 36 0" fill="#ffffff" {THIN}/>')
    g.append(f'<path d="M-82 -40 Q0 -56 82 -40" fill="none" stroke="#f48f9b" stroke-width="7"/>')
    g.append(f'<path d="M-62 14 Q0 2 62 14" fill="none" stroke="#f48f9b" stroke-width="7"/>')
    g.append(f'<rect x="-50" y="56" width="100" height="18" rx="6" fill="#6aa9e8" {LINE}/>')
    g.append(f'<path d="M-46 72 H46 V86 Q46 136 0 136 Q-46 136 -46 86 Z" fill="#f7ecd9" {LINE}/>')
    g.append('<ellipse cx="-20" cy="96" rx="9" ry="14" fill="#fff" opacity=".8"/>')
    g.append('</g>')
    out.append("".join(g))
    out.append("".join(f'<path d="M{x} {y} l-26 -40" stroke="#c9d6e3" stroke-width="6" stroke-linecap="round"/>'
                       for x, y in [(76, 118), (100, 150), (64, 78)]))
    out.append(sparkle(340, 70, 0.7))
    return "".join(out)


# ---------- ㄚ ----------

def zipper():
    """拉鍊: a big zipper, closed at the top, slider with a pull tab, opening into a V at the bottom."""
    out = [shadow(200, 372, 110, 8)]
    # tapes
    out.append(f'<path d="M150 30 H196 V200 L120 372 H66 L150 196 Z" fill="#8fc3ea" {LINE}/>')
    out.append(f'<path d="M204 30 H250 V196 L334 372 H280 L204 200 Z" fill="#8fc3ea" {LINE}/>')
    # closed teeth (interlocking)
    for i, y in enumerate(range(40, 186, 14)):
        x = 186 if i % 2 == 0 else 194
        out.append(f'<rect x="{x}" y="{y}" width="20" height="10" rx="3" fill="#d7dde5" {THIN}/>')
    # open teeth along the V
    for t in [0.18, 0.34, 0.5, 0.66, 0.82]:
        lx, ly = 196 - 76 * t, 200 + 172 * t
        rx, ry = 204 + 76 * t, 200 + 172 * t
        out.append(f'<rect x="{lx - 8}" y="{ly - 5}" width="16" height="10" rx="3" fill="#d7dde5" {THIN}/>')
        out.append(f'<rect x="{rx - 8}" y="{ry + 4}" width="16" height="10" rx="3" fill="#d7dde5" {THIN}/>')
    # slider
    out.append(f'<path d="M166 176 H234 L226 234 H174 Z" fill="#f6c453" {LINE}/>')
    out.append(f'<rect x="188" y="186" width="24" height="26" rx="8" fill="#e0a92e" {THIN}/>')
    out.append(f'<path d="M200 206 L262 300" stroke="{INK}" stroke-width="10" stroke-linecap="round" opacity="0"/>')
    out.append(f'<g transform="translate(200,206) rotate(-28)">'
               f'<rect x="-18" y="0" width="36" height="96" rx="16" fill="#f6c453" {LINE}/>'
               f'<rect x="-8" y="58" width="16" height="26" rx="7" fill="#e0a92e" {THIN}/>'
               '</g>')
    out.append('<path d="M160 40 v120" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>')
    out.append(sparkle(96, 90, 0.8) + sparkle(320, 110, 0.6, "#f9b7c6"))
    return "".join(out)


def tower():
    """塔: a five-storey Chinese pagoda with curved roofs and a spire."""
    out = [shadow(200, 366, 120, 9)]
    out.append(f'<rect x="120" y="346" width="160" height="18" rx="4" fill="#d9c3a5" {LINE}/>')
    levels = [(346, 64, 50), (292, 56, 46), (242, 48, 42), (196, 40, 38), (154, 32, 34)]
    for i, (base, half, h) in enumerate(levels):
        top = base - h
        out.append(f'<rect x="{200 - half}" y="{top + 8}" width="{2 * half}" height="{h - 8}" fill="#f6e3c4" {LINE}/>')
        out.append(f'<rect x="{200 - 10}" y="{top + 16}" width="20" height="{h - 20}" rx="9" fill="#c46a5a" {THIN}/>')
        r = half + 30
        out.append(f'<path d="M{200 - r - 10} {top + 4} Q{200 - r + 6} {top + 12} {200 - r + 14} {top + 8} '
                   f'Q200 {top - 26} {200 + r - 14} {top + 8} Q{200 + r - 6} {top + 12} {200 + r + 10} {top + 4} '
                   f'Q{200 + r} {top + 20} {200 + r - 14} {top + 18} H{200 - r + 14} Q{200 - r} {top + 20} {200 - r - 10} {top + 4} Z" '
                   f'fill="#e46b6b" {LINE}/>')
    out.append(f'<path d="M200 82 V40" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
               '<path d="M200 82 V40" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/>'
               + "".join(f'<circle cx="200" cy="{y}" r="7" fill="#f6c453" {THIN}/>' for y in (70, 56)))
    out.append(sparkle(70, 90, 0.8) + sparkle(334, 150, 0.6, "#f9b7c6"))
    return "".join(out)


def eight():
    """八: a big puffy numeral 8 with eight dots under it."""
    num = ""
    for stroke, c in [(62, INK), (52, "#f6a45f")]:
        num += (f'<ellipse cx="200" cy="104" rx="56" ry="50" fill="none" stroke="{c}" stroke-width="{stroke}"/>'
                f'<ellipse cx="200" cy="232" rx="72" ry="64" fill="none" stroke="{c}" stroke-width="{stroke}"/>')
    # cover the join so the two loops read as one stroke
    num += f'<ellipse cx="200" cy="164" rx="36" ry="20" fill="#f6a45f"/>'
    num += '<path d="M156 90 C162 66 186 58 204 58" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".7"/>'
    num += '<path d="M138 214 C144 190 164 176 184 174" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".55"/>'
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="11" fill="#8fc3ea" {THIN}/>'
                   for y in (342, 368) for x in (146, 182, 218, 254))
    return num + dots + sparkle(336, 70, 0.8) + sparkle(64, 250, 0.6, "#f48f9b")


def guava():
    """芭樂: a whole light-green bumpy guava with a leaf, and a cut half with white flesh and a seedy centre."""
    whole = (f'<g transform="translate(150,190)">'
             f'<path d="M-96 6 Q-100 -90 -6 -100 Q90 -100 98 -6 Q104 92 4 100 Q-92 100 -96 6 Z" fill="#b8e08a" {LINE}/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="3.5" fill="#8fc067"/>' for x, y in
                       [(-50, -50), (-10, -70), (30, -40), (60, 10), (-60, 20), (-20, 40), (30, 60), (-30, -10), (10, 10), (60, -60)])
             + '<ellipse cx="-50" cy="-56" rx="22" ry="12" fill="#fff" opacity=".45" transform="rotate(-30 -50 -56)"/>'
             + f'<path d="M-6 -100 q-2 -14 4 -22" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
             + f'<path d="M-2 -118 Q40 -150 80 -122 Q40 -100 -2 -118 Z" fill="#7cc36c" {THIN}/>'
             + '<path d="M2 -118 Q40 -128 70 -122" fill="none" stroke="#5f9e4f" stroke-width="2.5"/>'
             + '</g>')
    half = (f'<g transform="translate(270,272)">'
            f'<ellipse cx="0" cy="0" rx="88" ry="78" fill="#b8e08a" {LINE}/>'
            f'<ellipse cx="0" cy="0" rx="76" ry="66" fill="#fbf8ea" {THIN}/>'
            f'<ellipse cx="0" cy="0" rx="42" ry="36" fill="#f3e6bf"/>'
            + "".join(f'<ellipse cx="{x}" cy="{y}" rx="4.5" ry="3.5" fill="#e3c37a"/>' for x, y in
                      [(-24, -12), (-8, -22), (12, -18), (26, -2), (16, 16), (-4, 20), (-22, 10), (2, 0), (-12, 6), (14, 2)])
            + '</g>')
    return shadow(205, 360, 160, 12) + whole + half + sparkle(340, 80, 0.8)


def target():
    """靶: an archery target with red and white rings on a wooden stand, arrows stuck in the middle."""
    stand = (f'<path d="M140 300 L100 366 M260 300 L300 366 M200 300 L210 366" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
             '<path d="M140 300 L100 366 M260 300 L300 366 M200 300 L210 366" stroke="#c98a5e" stroke-width="9" stroke-linecap="round"/>')
    rings = "".join(f'<circle cx="200" cy="186" r="{r}" fill="{c}" {LINE if i == 0 else THIN}/>'
                    for i, (r, c) in enumerate([(150, "#ffffff"), (120, "#f26b6b"), (90, "#ffffff"), (60, "#f26b6b"), (30, "#ffd04f")]))
    arrows = ""
    for x, y, ang in [(206, 190, -38), (236, 160, -60)]:
        arrows += (f'<g transform="translate({x},{y}) rotate({ang})">'
                   f'<path d="M0 0 H150" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
                   '<path d="M0 0 H150" stroke="#e3c27a" stroke-width="5" stroke-linecap="round"/>'
                   f'<path d="M118 0 L150 -20 L166 -20 L140 0 L166 20 L150 20 Z" fill="#8fc3ea" {THIN}/>'
                   '</g>')
    return shadow(200, 368, 120, 8) + stand + rings + arrows + sparkle(60, 60, 0.8)


def shelf():
    """架子: an open wooden shelf rack with three boards holding books, jars, a plant and a ball."""
    wood, dark = "#e0b47e", "#c4935f"
    out = [shadow(200, 370, 150, 9)]
    for x in (64, 322):
        out.append(f'<rect x="{x}" y="40" width="16" height="324" rx="6" fill="{dark}" {LINE}/>')
    items = []
    # top board items: plant + jars
    items.append(f'<path d="M100 108 H150 L144 148 H106 Z" fill="#f2a97f" {LINE}/>'
                 f'<path d="M125 108 Q100 70 110 58 Q126 76 125 108 Q130 66 150 62 Q148 92 125 108 Z" fill="#7cc36c" {THIN}/>')
    for x, c in [(180, "#ffd04f"), (232, "#f48f9b")]:
        items.append(f'<rect x="{x}" y="100" width="40" height="48" rx="10" fill="{c}" {LINE}/>'
                     f'<rect x="{x - 3}" y="92" width="46" height="14" rx="5" fill="#ffffff" {THIN}/>')
    items.append(f'<circle cx="298" cy="128" r="20" fill="#8fc3ea" {LINE}/>')
    # middle board: books
    for i, (x, w, h, c) in enumerate([(96, 26, 76, "#e46b6b"), (124, 22, 84, "#8fc3ea"), (148, 30, 70, "#ffd04f"),
                                       (180, 24, 80, "#9bd08a"), (206, 28, 66, "#c7a4e3")]):
        items.append(f'<rect x="{x}" y="{252 - h}" width="{w}" height="{h}" rx="4" fill="{c}" {THIN}/>'
                     f'<path d="M{x + 5} {252 - h + 14} h{w - 10}" stroke="#fff" stroke-width="3" opacity=".8"/>')
    items.append(f'<g transform="rotate(-14 250 252)"><rect x="250" y="178" width="28" height="74" rx="4" fill="#f2a97f" {THIN}/></g>')
    # bottom board: basket + toy box
    items.append(f'<path d="M98 300 H198 L190 344 H106 Z" fill="#e8c48f" {LINE}/>'
                 '<path d="M104 314 H192 M108 330 H188" stroke="#c4935f" stroke-width="3"/>')
    items.append(f'<rect x="218" y="290" width="88" height="54" rx="8" fill="#9bd08a" {LINE}/>'
                 f'<path d="M248 316 h28" stroke="#fff" stroke-width="7" stroke-linecap="round"/>')
    out += items
    for y in (148, 252, 344):
        out.append(f'<rect x="56" y="{y}" width="288" height="16" rx="5" fill="{wood}" {LINE}/>')
    return "".join(out) + sparkle(352, 40, 0.6)


def beach():
    """沙灘: a sunny beach scene: sea and sky, golden sand, a striped umbrella, a sand bucket and a starfish."""
    defs = '<defs><clipPath id="bch-c"><circle cx="200" cy="200" r="168"/></clipPath></defs>'
    scene = ['<g clip-path="url(#bch-c)">',
             '<rect x="0" y="0" width="400" height="400" fill="#cfe9fb"/>',
             '<circle cx="300" cy="96" r="30" fill="#ffd36b"/>',
             '<path d="M0 176 H400 V260 H0 Z" fill="#7fc3ec"/>',
             '<path d="M40 200 q20 -8 40 0 M200 210 q20 -8 40 0 M300 192 q20 -8 40 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
             '<path d="M0 248 Q100 226 200 244 T400 236 V400 H0 Z" fill="#fbe2a6"/>',
             '<path d="M0 248 Q100 226 200 244 T400 236" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/>',
             ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="#e6c07a"/>' for x, y in [(80, 300), (130, 330), (250, 320), (300, 350), (180, 360), (60, 340)]),
             '</g>',
             f'<circle cx="200" cy="200" r="168" fill="none" {LINE}/>']
    umb = (f'<path d="M150 330 L176 120" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
           '<path d="M150 330 L176 120" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
           f'<path d="M84 140 Q100 64 182 70 Q262 80 272 160 Q250 144 228 156 Q206 134 178 146 Q152 126 130 140 Q106 126 84 140 Z" fill="#f26b6b" {LINE}/>'
           '<path d="M130 140 Q136 96 172 72 M178 146 Q182 104 182 70 M228 156 Q226 110 190 72" fill="none" stroke="#fff" stroke-width="9"/>')
    bucket = (f'<path d="M230 284 H290 L282 336 H238 Z" fill="#8fc3ea" {LINE}/>'
              f'<path d="M232 288 Q260 250 288 288" fill="none" {THIN}/>')
    star = (f'<path transform="translate(110,320) rotate(10) scale(.75)" d="M0 -34 L10 -12 L34 -10 L16 6 L22 30 L0 18 L-22 30 L-16 6 L-34 -10 L-10 -12 Z" '
            f'fill="#f6a45f" {THIN}/>')
    return shadow(200, 374, 130, 8) + defs + "".join(scene) + umb + bucket + star


def cantaloupe():
    """哈密瓜: a big netted oval melon, plus a juicy orange wedge with a seedy inner edge."""
    defs = '<defs><clipPath id="cnt-c"><ellipse cx="0" cy="0" rx="124" ry="96"/></clipPath></defs>'
    net = "".join(f'<path d="M{x} -110 q-26 55 -6 110 t-4 110" fill="none" stroke="#fbf3dc" stroke-width="4"/>' for x in range(-120, 140, 24))
    net += "".join(f'<path d="M-140 {y} q70 -14 140 2 t140 -2" fill="none" stroke="#fbf3dc" stroke-width="4"/>' for y in range(-84, 100, 22))
    whole = (f'<g transform="translate(160,164) rotate(-12)">{defs}'
             f'<ellipse cx="0" cy="0" rx="124" ry="96" fill="#d4c780"/>'
             f'<g clip-path="url(#cnt-c)">{net}'
             '<ellipse cx="-50" cy="-50" rx="40" ry="20" fill="#fff" opacity=".25"/></g>'
             f'<ellipse cx="0" cy="0" rx="124" ry="96" fill="none" {LINE}/>'
             f'<path d="M-124 -4 q-14 -6 -20 4" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
             '</g>')
    slice_ = (f'<g transform="translate(250,250) rotate(-8)">'
              f'<path d="M-120 0 Q0 150 120 0 Z" fill="#f79b4f"/>'
              f'<path d="M-120 0 Q0 150 120 0" fill="none" stroke="#a6b86a" stroke-width="22" stroke-linecap="round"/>'
              f'<path d="M-112 6 Q0 132 112 6" fill="none" stroke="#e6edb6" stroke-width="6" stroke-linecap="round"/>'
              f'<path d="M-120 0 Q0 30 120 0 Z" fill="#fbc58a"/>'
              + "".join(f'<ellipse cx="{x}" cy="{8 + 6 * (1 - (x / 100) ** 2):.0f}" rx="5" ry="3" fill="#fdf1d2"/>' for x in (-70, -40, -10, 20, 50, 80))
              + f'<path d="M-120 0 Q0 150 120 0" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round" opacity="0"/>'
              + f'<path d="M-131 0 Q0 168 131 0" fill="none" {LINE}/>'
              + f'<path d="M-131 0 H131" {LINE}/>'
              + '<path d="M-60 50 Q-30 78 0 84" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>'
              + '</g>')
    return shadow(205, 362, 160, 12) + whole + slice_ + sparkle(340, 70, 0.8) + sparkle(56, 330, 0.6, "#f9b7c6")


def salad():
    """沙拉: a bowl heaped with lettuce, tomatoes, cucumber slices and corn, a drizzle of dressing and a fork."""
    out = [shadow(200, 360, 140, 10)]
    fork = (f'<g transform="translate(300,140) rotate(28)">'
            f'<rect x="-8" y="-130" width="16" height="120" rx="7" fill="#d7dde5" {THIN}/>'
            f'<path d="M-20 -150 V-120 Q-20 -104 0 -104 Q20 -104 20 -120 V-150" fill="#d7dde5" {THIN}/>'
            '<path d="M-7 -150 V-122 M7 -150 V-122" stroke="#8a6a55" stroke-width="3"/></g>')
    out.append(fork)
    for x, y, a, c in [(96, 186, -30, "#8fd07d"), (150, 150, -10, "#a6dc8e"), (220, 146, 15, "#8fd07d"),
                       (290, 178, 34, "#a6dc8e"), (186, 170, 0, "#7cc36c")]:
        out.append(f'<g transform="translate({x},{y}) rotate({a})">'
                   f'<path d="M0 40 Q-56 10 -40 -26 Q-30 -50 -8 -36 Q0 -60 18 -38 Q46 -46 44 -14 Q56 20 0 40 Z" fill="{c}" {THIN}/>'
                   '<path d="M0 34 V-30" stroke="#5f9e4f" stroke-width="3"/></g>')
    for x, y in [(130, 186), (240, 176), (300, 206)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="19" fill="#f26b6b" {THIN}/><circle cx="{x - 6}" cy="{y - 6}" r="5" fill="#fff" opacity=".7"/>')
    for x, y in [(186, 196), (92, 212)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="20" fill="#cfeab0" {THIN}/><circle cx="{x}" cy="{y}" r="13" fill="#eef8de"/>'
                   + "".join(f'<circle cx="{x + 6 * math.cos(t)}" cy="{y + 6 * math.sin(t)}" r="2" fill="#a6c98a"/>' for t in (0, 2.1, 4.2)))
    out.append("".join(f'<rect x="{x}" y="{y}" width="11" height="11" rx="3" fill="#ffd04f" stroke="#e0a92e" stroke-width="2"/>'
                       for x, y in [(212, 206), (264, 200), (150, 214), (320, 196), (118, 168)]))
    out.append('<path d="M110 196 q30 -20 60 -4 q30 16 60 -6 q30 -18 60 2" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/>')
    out.append(f'<path d="M40 210 Q48 340 200 346 Q352 340 360 210 Z" fill="#fff" {LINE}/>'
               '<path d="M56 240 Q200 274 344 240" fill="none" stroke="#9bd08a" stroke-width="7"/>'
               '<path d="M76 266 Q90 310 140 326" fill="none" stroke="#f1f1ea" stroke-width="10" stroke-linecap="round"/>')
    return "".join(out)


def tea_leaves():
    """茶葉: a fresh tea sprig (two leaves and a bud) and a little dish of dried rolled tea leaves."""
    leaf = lambda x, y, a, s, c: (f'<g transform="translate({x},{y}) rotate({a}) scale({s})">'
                                  f'<path d="M0 0 Q-44 -60 0 -150 Q44 -60 0 0 Z" fill="{c}" {LINE}/>'
                                  '<path d="M0 -8 V-136" stroke="#5f9e4f" stroke-width="4"/>'
                                  + "".join(f'<path d="M0 {-30 - 26 * i} l-18 -16 M0 {-30 - 26 * i} l18 -16" stroke="#5f9e4f" stroke-width="3"/>' for i in range(4))
                                  + '</g>')
    sprig = (f'<path d="M150 300 Q150 220 170 140" fill="none" stroke="#7a9e5a" stroke-width="10" stroke-linecap="round"/>'
             + leaf(156, 250, -55, 0.95, "#7cc36c") + leaf(162, 200, 48, 0.85, "#8fd07d") + leaf(170, 150, 8, 0.6, "#b4e39a"))
    dish = (f'<ellipse cx="282" cy="318" rx="92" ry="34" fill="#e8c48f" {LINE}/>'
            f'<ellipse cx="282" cy="308" rx="72" ry="22" fill="#f6dcae" {THIN}/>')
    dried = "".join(f'<ellipse cx="{x}" cy="{y}" rx="13" ry="9" fill="{c}" transform="rotate({a} {x} {y})" {THIN}/>'
                    for x, y, a, c in [(240, 300, 20, "#5d7d4a"), (264, 290, -20, "#6d8f55"), (290, 296, 30, "#56763f"),
                                       (316, 290, -10, "#6d8f55"), (252, 278, 10, "#56763f"), (280, 274, -30, "#5d7d4a"),
                                       (306, 270, 20, "#6d8f55"), (322, 304, 0, "#5d7d4a"), (232, 312, -10, "#6d8f55")])
    loose = "".join(f'<ellipse cx="{x}" cy="{y}" rx="10" ry="7" fill="#5d7d4a" transform="rotate({a} {x} {y})" {THIN}/>'
                    for x, y, a in [(196, 352, 20), (370, 350, -30)])
    return shadow(240, 360, 150, 10) + sprig + dish + dried + loose + sparkle(320, 80, 0.8) + sparkle(70, 120, 0.6, "#f9b7c6")


# ---------- ㄛ ----------

def ink():
    """墨水: a glass ink bottle full of dark-blue ink, a dip pen with an ink-dark nib, and an ink drop."""
    out = [shadow(200, 362, 150, 10)]
    bottle = (f'<path d="M96 180 Q96 160 116 160 H244 Q264 160 264 180 V334 Q264 352 246 352 H114 Q96 352 96 334 Z" fill="#e8f2fb" {LINE}/>'
              '<path d="M106 214 H254 V332 Q254 342 244 342 H116 Q106 342 106 332 Z" fill="#33508a"/>'
              '<path d="M106 214 Q180 202 254 214" fill="none" stroke="#5574b0" stroke-width="5"/>'
              f'<rect x="136" y="244" width="88" height="62" rx="10" fill="#fff7e8" {THIN}/>'
              '<path d="M180 256 C170 272 162 280 162 290 a18 18 0 0 0 36 0 C198 280 190 272 180 256 Z" fill="#33508a"/>'
              f'<rect x="140" y="126" width="80" height="36" rx="6" fill="#e8f2fb" {LINE}/>'
              '<path d="M116 176 v150" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/>')
    pen = (f'<g transform="translate(206,150) rotate(28)">'
           f'<rect x="-11" y="-150" width="22" height="120" rx="9" fill="#c98a5e" {LINE}/>'
           f'<rect x="-13" y="-36" width="26" height="22" rx="4" fill="#d7dde5" {THIN}/>'
           f'<path d="M-11 -14 L0 40 L11 -14 Z" fill="#c9ccd3" {THIN}/>'
           '<path d="M-6 10 L0 40 L6 10 Z" fill="#33508a"/>'
           '<path d="M0 0 V26" stroke="#5a4436" stroke-width="2"/></g>')
    drops = (f'<path d="M318 290 C312 304 302 312 302 324 a16 16 0 0 0 32 0 C334 312 324 304 318 290 Z" fill="#33508a" {THIN}/>'
             '<ellipse cx="320" cy="350" rx="40" ry="10" fill="#33508a" opacity=".85"/>')
    out += [bottle, pen, drops, sparkle(330, 90, 0.8), sparkle(62, 120, 0.6, "#f9b7c6")]
    return "".join(out)


def rag():
    """抹布: a crumpled blue-and-white checked cleaning cloth wiping up a spill on a table, with bubbles."""
    table = f'<path d="M20 230 L380 210 L392 360 L10 372 Z" fill="#e8c48f" {LINE}/>'
    grain = '<path d="M60 270 q80 -10 160 -6 M120 320 q90 -8 200 -10" fill="none" stroke="#d1a66e" stroke-width="4" stroke-linecap="round"/>'
    spill = '<path d="M60 300 q10 -26 50 -20 q30 -18 50 6 q20 22 -10 32 q-50 16 -90 -18 Z" fill="#bfe0f7" opacity=".9"/>'
    clean = '<path d="M170 290 q60 -30 150 -20" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity=".55"/>'
    defs = '<defs><clipPath id="rag-c"><path d="M150 200 Q140 120 210 112 Q260 92 300 130 Q350 150 330 210 Q334 270 270 270 Q220 290 180 262 Q140 250 150 200 Z"/></clipPath></defs>'
    cloth = ('<g clip-path="url(#rag-c)"><rect x="100" y="80" width="280" height="220" fill="#ffffff"/>'
             + "".join(f'<rect x="{x}" y="80" width="18" height="220" fill="#7fb6e3" opacity=".7"/>' for x in range(110, 380, 36))
             + "".join(f'<rect x="100" y="{y}" width="280" height="18" fill="#7fb6e3" opacity=".7"/>' for y in range(90, 300, 36))
             + '</g>'
             f'<path d="M150 200 Q140 120 210 112 Q260 92 300 130 Q350 150 330 210 Q334 270 270 270 Q220 290 180 262 Q140 250 150 200 Z" fill="none" {LINE}/>'
             f'<path d="M200 160 q30 30 20 70 M260 140 q10 40 40 60" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" fill-opacity=".6" stroke="#8cc7f0" stroke-width="3"/>'
                      f'<circle cx="{x - r * 0.35}" cy="{y - r * 0.35}" r="{r * 0.25}" fill="#fff"/>'
                      for x, y, r in [(110, 200, 16), (80, 160, 10), (350, 110, 14), (124, 140, 8), (360, 250, 10)])
    return shadow(200, 376, 170, 6) + table + grain + spill + clean + defs + cloth + bubbles + sparkle(300, 316, 0.7) + sparkle(250, 340, 0.5)


def screw():
    """螺絲釘: a big shiny screw with a cross-slot head and spiral threads, plus a little one beside it."""
    def one(x, y, a, s):
        threads = "".join(f'<path d="M-24 {yy} L24 {yy - 12}" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>' for yy in range(-40, 120, 20))
        return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})">'
                f'<path d="M-22 -60 H22 V120 L0 170 L-22 120 Z" fill="#c9cfd8" {LINE}/>'
                + threads +
                '<path d="M-12 -50 V120" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>'
                f'<path d="M-62 -60 Q-62 -110 0 -112 Q62 -110 62 -60 Z" fill="#dfe3ea" {LINE}/>'
                f'<path d="M-30 -84 H30 M0 -104 V-64" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
                '<path d="M-44 -70 Q-40 -96 -14 -102" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>'
                '</g>')
    return (shadow(200, 362, 140, 10) + one(170, 190, -24, 1.15) + one(318, 270, 18, 0.55)
            + sparkle(330, 80, 0.8) + sparkle(70, 300, 0.6, "#f9b7c6"))


def gong():
    """鑼: a round brass gong hanging in a red wooden frame, a mallet, and sound waves."""
    frame = (f'<rect x="56" y="70" width="22" height="290" rx="6" fill="#c4554e" {LINE}/>'
             f'<rect x="322" y="70" width="22" height="290" rx="6" fill="#c4554e" {LINE}/>'
             f'<path d="M36 58 Q200 30 364 58 V80 Q200 56 36 80 Z" fill="#e46b6b" {LINE}/>'
             f'<rect x="40" y="350" width="56" height="16" rx="5" fill="#a5703f" {THIN}/><rect x="304" y="350" width="56" height="16" rx="5" fill="#a5703f" {THIN}/>')
    ropes = f'<path d="M140 74 L160 118 M260 74 L240 118" stroke="{INK}" stroke-width="4"/>'
    disk = (f'<circle cx="200" cy="210" r="104" fill="#f2c25a" {LINE}/>'
            '<circle cx="200" cy="210" r="84" fill="none" stroke="#e0a32e" stroke-width="6"/>'
            f'<circle cx="200" cy="210" r="34" fill="#f8d77e" {THIN}/>'
            '<path d="M132 168 Q150 132 196 124" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>')
    mallet = (f'<g transform="translate(300,300) rotate(-38)">'
              f'<rect x="-6" y="-10" width="12" height="96" rx="5" fill="#c98a5e" {THIN}/>'
              f'<ellipse cx="0" cy="-26" rx="26" ry="22" fill="#f48f9b" {LINE}/></g>')
    waves = "".join(f'<path d="M{x} 180 q{d} 30 0 60" fill="none" stroke="#f0a33c" stroke-width="5" stroke-linecap="round"/>'
                    for x, d in [(104, -14), (90, -20)])
    return shadow(200, 370, 170, 8) + frame + ropes + disk + waves + mallet


def tray():
    """托盤: a wooden serving tray with handles, carrying a glass of juice and a cupcake."""
    out = [shadow(200, 352, 176, 12), '<g transform="translate(200,196) scale(1.06) translate(-200,-190)">']
    out.append(f'<path d="M30 250 L370 250 L346 316 H54 Z" fill="#e0b47e" {LINE}/>')
    out.append(f'<path d="M30 250 H370 V262 H30 Z" fill="#c4935f" {THIN}/>')
    out.append(f'<path d="M48 276 h18 M334 276 h18" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>')
    out.append(f'<path d="M48 276 h18 M334 276 h18" stroke="#fff3d6" stroke-width="4" stroke-linecap="round"/>')
    # juice glass
    out.append(f'<path d="M110 120 H178 L170 252 H118 Z" fill="#e8f2fb" {LINE}/>'
               '<path d="M114 156 H174 L170 246 H118 Z" fill="#f6a45f"/>'
               f'<circle cx="176" cy="126" r="20" fill="#ffd04f" {THIN}/><path d="M176 108 V144 M158 126 H194" stroke="#f6a45f" stroke-width="3"/>'
               f'<path d="M150 150 L136 64" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><path d="M150 150 L136 64" stroke="#f48f9b" stroke-width="5" stroke-linecap="round"/>'
               '<path d="M124 166 V236" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>')
    # cupcake
    out.append(f'<path d="M216 190 H296 L286 252 H226 Z" fill="#8fc3ea" {LINE}/>'
               '<path d="M236 194 L240 250 M256 194 V250 M276 194 L272 250" stroke="#6aa0cc" stroke-width="3"/>'
               f'<path d="M206 194 Q200 150 236 150 Q244 116 270 130 Q306 134 304 194 Z" fill="#ffd1dc" {LINE}/>'
               f'<circle cx="262" cy="118" r="12" fill="#e46b6b" {THIN}/>'
               + "".join(f'<rect x="{x}" y="{y}" width="8" height="4" rx="2" fill="{c}"/>' for x, y, c in
                         [(226, 170, "#8fc3ea"), (252, 158, "#ffd04f"), (276, 172, "#9bd08a"), (244, 180, "#c7a4e3")]))
    out.append('</g>' + sparkle(352, 70, 0.8) + sparkle(50, 110, 0.6, "#f9b7c6"))
    return "".join(out)


def mop():
    """拖把: a string mop with a long handle beside a blue mop bucket, on a shiny wet floor."""
    floor = ('<ellipse cx="200" cy="350" rx="176" ry="22" fill="#cfe7f7"/>'
             '<path d="M70 352 h50 M260 356 h60" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    bucket = (f'<path d="M210 220 H350 L336 346 H224 Z" fill="#7fb6e3" {LINE}/>'
              f'<rect x="204" y="210" width="152" height="20" rx="8" fill="#9fc9ec" {LINE}/>'
              f'<path d="M218 220 Q280 140 342 220" fill="none" {THIN}/>'
              '<path d="M236 236 v90" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>')
    handle = (f'<path d="M170 40 L140 270" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
              '<path d="M170 40 L140 270" stroke="#f48f9b" stroke-width="8" stroke-linecap="round"/>'
              f'<rect x="114" y="262" width="56" height="20" rx="6" fill="#d7dde5" {THIN}/>')
    strings = ""
    for i in range(13):
        t = i / 12
        sx = 120 + 44 * t
        ex = 60 + 170 * t + (8 if i % 2 else -8)
        ey = 344 + (6 if i % 3 == 0 else 0)
        mx = (sx + ex) / 2 + (14 if i % 2 else -14)
        d = f"M{sx:.0f} 282 Q{mx:.0f} 316 {ex:.0f} {ey} q8 6 {(-14 if ex < 150 else 14)} 6"
        strings += (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>'
                    f'<path d="{d}" fill="none" stroke="#fbfaf2" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>')
    drops = "".join(f'<path d="M{x} {y} q-7 12 0 17 q7 -5 0 -17 Z" fill="#8cc7f0" {THIN}/>' for x, y in [(60, 300), (240, 300), (90, 270)])
    return floor + bucket + handle + strings + drops + sparkle(320, 90, 0.8)


def matches():
    """火柴: an open matchbox full of red-tipped matches, and one lit match with a flame."""
    box = (f'<path d="M50 260 L220 220 L340 262 L170 306 Z" fill="#fbe8b5" {LINE}/>'
           f'<path d="M50 260 L170 306 V350 L50 304 Z" fill="#f2c25a" {LINE}/>'
           f'<path d="M170 306 L340 262 V306 L170 350 Z" fill="#e46b6b" {LINE}/>'
           '<path d="M186 318 L326 282" stroke="#8a6a55" stroke-width="6" stroke-dasharray="3 5" opacity=".6"/>')
    sticks = ""
    for i in range(6):
        x0, y0 = 88 + i * 24, 262 - i * 6
        sticks += (f'<path d="M{x0} {y0} L{x0 + 120} {y0 + 30}" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
                   f'<path d="M{x0} {y0} L{x0 + 120} {y0 + 30}" stroke="#f3d9b5" stroke-width="5" stroke-linecap="round"/>'
                   f'<ellipse cx="{x0}" cy="{y0}" rx="10" ry="8" fill="#e04848" {THIN}/>')
    lit = (f'<g transform="translate(300,170) rotate(-30)">'
           f'<rect x="-6" y="0" width="12" height="130" rx="5" fill="#f3d9b5" {THIN}/>'
           f'<ellipse cx="0" cy="-2" rx="10" ry="9" fill="#5a4436" {THIN}/>'
           f'<path d="M0 -80 C24 -50 26 -20 12 -6 Q0 4 -12 -6 C-26 -20 -18 -50 0 -80 Z" fill="#ffb04a" {THIN}/>'
           '<path d="M0 -50 C12 -34 12 -18 4 -10 Q0 -6 -4 -10 C-12 -18 -8 -34 0 -50 Z" fill="#ffe27a"/>'
           '</g>')
    return shadow(195, 352, 160, 10) + box + sticks + lit + sparkle(80, 110, 0.8) + sparkle(220, 70, 0.5)


def hotpot():
    """火鍋: a wide pot of bubbling soup with meatballs, tofu, shrimp, cabbage and mushroom on a little burner."""
    out = [shadow(200, 370, 140, 9)]
    out.append(f'<path d="M120 300 H280 L296 360 H104 Z" fill="#9aa3b0" {LINE}/>'
               f'<rect x="150" y="320" width="100" height="22" rx="8" fill="#5f6475" {THIN}/>'
               '<circle cx="230" cy="331" r="6" fill="#ffd04f"/>')
    out.append("".join(f'<path d="M{x} 300 q-8 -14 0 -26 q8 12 0 26 Z" fill="#7fb6e3"/>' for x in (150, 180, 210, 240)))
    out.append(f'<ellipse cx="200" cy="176" rx="170" ry="50" fill="#d7dde5" {LINE}/>')
    out.append(f'<ellipse cx="200" cy="180" rx="150" ry="38" fill="#f6b46a"/>')
    # ingredients
    out.append("".join(f'<circle cx="{x}" cy="{y}" r="14" fill="#c98a5e" {THIN}/><circle cx="{x - 4}" cy="{y - 4}" r="4" fill="#e3b28a"/>'
                       for x, y in [(110, 176), (250, 196), (300, 170)]))
    out.append("".join(f'<rect x="{x}" y="{y}" width="30" height="24" rx="4" fill="#fffaf0" {THIN}/>' for x, y in [(150, 184), (210, 156)]))
    out.append(f'<path d="M262 154 q30 -16 42 8 q-14 -6 -24 4 q8 10 -4 18 q-22 -8 -14 -30 Z" fill="#f6886b" {THIN}/>')
    out.append(f'<path d="M120 150 q34 -20 60 4 q-30 14 -60 -4 Z" fill="#a6dc8e" {THIN}/>'
               f'<path d="M196 200 q20 -24 46 -6 q-22 22 -46 6 Z" fill="#8fd07d" {THIN}/>')
    out.append(f'<path d="M314 186 q0 -22 22 -22 q20 0 18 20 Z" fill="#a5703f" {THIN}/><rect x="326" y="184" width="12" height="16" rx="4" fill="#f3e4c4" {THIN}/>')
    out.append("".join(f'<circle cx="{x}" cy="{y}" r="5" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>' for x, y in [(180, 170), (230, 186), (140, 196), (286, 196)]))
    # pot body
    out.append(f'<path d="M30 180 Q40 300 200 306 Q360 300 370 180 Q352 226 200 228 Q48 226 30 180 Z" fill="#e46b6b" {LINE}/>')
    out.append(f'<rect x="8" y="190" width="40" height="20" rx="9" fill="#c4554e" {THIN}/><rect x="352" y="190" width="40" height="20" rx="9" fill="#c4554e" {THIN}/>')
    out.append('<path d="M70 236 Q120 274 180 282" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".5"/>')
    out.append("".join(f'<path d="M{x} 110 q-14 -18 0 -34 q14 -18 0 -36" fill="none" stroke="#e8d9c8" stroke-width="7" stroke-linecap="round"/>'
                       for x in (140, 200, 260)))
    return "".join(out)


def jam():
    """果醬: a glass jar of red strawberry jam with a gingham cloth lid, a spoon dripping jam, and a strawberry."""
    out = [shadow(200, 360, 150, 10)]
    out.append(f'<path d="M110 140 H270 Q290 140 290 164 V320 Q290 350 260 350 H120 Q90 350 90 320 V164 Q90 140 110 140 Z" fill="#e8f2fb" {LINE}/>')
    out.append('<path d="M100 170 H280 V320 Q280 340 258 340 H122 Q100 340 100 320 Z" fill="#d9374a"/>')
    out.append('<path d="M100 170 Q190 158 280 170" fill="none" stroke="#ef6476" stroke-width="5"/>')
    out.append("".join(f'<circle cx="{x}" cy="{y}" r="5" fill="#f4a1aa"/>' for x, y in [(130, 200), (250, 214), (140, 300), (262, 310), (200, 324)]))
    out.append(f'<rect x="134" y="226" width="112" height="70" rx="12" fill="#fff7e8" {THIN}/>')
    out.append(f'<g transform="translate(190,262)"><path d="M-22 -14 Q0 -24 22 -14 Q22 14 0 26 Q-22 14 -22 -14 Z" fill="#f26b6b" {THIN}/>'
               '<path d="M-14 -16 L0 -6 L14 -16 L0 -24 Z" fill="#7cc36c"/>'
               + "".join(f'<circle cx="{x}" cy="{y}" r="2" fill="#ffe27a"/>' for x, y in [(-10, -2), (6, -4), (-4, 10), (10, 8)]) + '</g>')
    out.append('<path d="M112 176 V320" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".55"/>')
    # gingham cloth lid
    defs = '<defs><clipPath id="jam-c"><path d="M74 140 Q80 96 190 96 Q300 96 306 140 L318 160 Q280 150 262 166 Q236 150 212 166 Q190 150 168 166 Q144 150 120 166 Q100 150 62 160 Z"/></clipPath></defs>'
    out.append(defs + '<g clip-path="url(#jam-c)"><rect x="50" y="80" width="280" height="100" fill="#ffffff"/>'
               + "".join(f'<rect x="{x}" y="80" width="14" height="100" fill="#f48f9b" opacity=".6"/>' for x in range(56, 330, 28))
               + "".join(f'<rect x="50" y="{y}" width="280" height="14" fill="#f48f9b" opacity=".6"/>' for y in range(88, 180, 28))
               + '</g>'
               f'<path d="M74 140 Q80 96 190 96 Q300 96 306 140 L318 160 Q280 150 262 166 Q236 150 212 166 Q190 150 168 166 Q144 150 120 166 Q100 150 62 160 Z" fill="none" {LINE}/>')
    out.append(f'<path d="M84 140 Q190 126 296 140" fill="none" stroke="#e46b6b" stroke-width="8" stroke-linecap="round"/>')
    # spoon
    out.append(f'<g transform="translate(318,250) rotate(16)">'
               f'<rect x="-7" y="-150" width="14" height="110" rx="6" fill="#d7dde5" {THIN}/>'
               f'<ellipse cx="0" cy="-30" rx="22" ry="30" fill="#d7dde5" {THIN}/>'
               '<ellipse cx="0" cy="-22" rx="16" ry="18" fill="#d9374a"/>'
               '<path d="M0 0 q-8 18 0 26 q8 -8 0 -26 Z" fill="#d9374a"/></g>')
    out.append(sparkle(70, 80, 0.8))
    return "".join(out)


def ham():
    """火腿: a pink ham roll with a round cut face, and thin round ham slices fanned out on a plate."""
    plate = f'<ellipse cx="236" cy="284" rx="150" ry="70" fill="#ffffff" {LINE}/><ellipse cx="236" cy="284" rx="118" ry="50" fill="none" stroke="#e7eef6" stroke-width="6"/>'
    slices = ""
    for x, y in [(160, 270), (212, 262), (264, 256), (316, 264)]:
        slices += (f'<ellipse cx="{x}" cy="{y}" rx="44" ry="38" fill="#f5a3ad" {LINE}/>'
                   f'<ellipse cx="{x}" cy="{y}" rx="36" ry="30" fill="#f8b9c1"/>'
                   + "".join(f'<ellipse cx="{x + dx}" cy="{y + dy}" rx="6" ry="4" fill="#fde0e3"/>' for dx, dy in [(-14, -8), (10, 4), (-4, 14), (16, -14)]))
    roll = (f'<g transform="translate(120,170) rotate(-16) scale(1.15)">'
            f'<rect x="-30" y="-56" width="104" height="112" rx="22" fill="#f08c98" {LINE}/>'
            f'<path d="M-4 -40 H66 M-4 -12 H70 M-4 16 H70 M-4 42 H66" stroke="#ffd6dc" stroke-width="5" stroke-linecap="round" opacity=".7"/>'
            f'<ellipse cx="-30" cy="0" rx="40" ry="56" fill="#f8b9c1" {LINE}/>'
            f'<ellipse cx="-30" cy="0" rx="30" ry="44" fill="#fbc8cf"/>'
            + "".join(f'<ellipse cx="{-30 + dx}" cy="{dy}" rx="5" ry="7" fill="#fde0e3"/>' for dx, dy in [(-10, -18), (8, 6), (-6, 24), (10, -26)])
            + '</g>')
    return shadow(236, 352, 150, 8) + plate + slices + roll + sparkle(340, 90, 0.8) + sparkle(60, 320, 0.6)


# ---------- ㄜ ----------

def lotus():
    """荷花: a pink lotus flower rising from a pond with round lotus leaves."""
    out = [f'<ellipse cx="200" cy="330" rx="180" ry="44" fill="#bfe0f7" {THIN}/>',
           '<path d="M60 336 q20 -8 40 0 M280 344 q20 -8 40 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>']
    for cx, cy, rx, ry in [(92, 316, 76, 28), (310, 312, 72, 26)]:
        out.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#7cc36c" {LINE}/>'
                   f'<path d="M{cx} {cy} L{cx + rx - 6} {cy - 8} L{cx + rx - 4} {cy + 8} Z" fill="#bfe0f7" {THIN}/>'
                   + "".join(f'<path d="M{cx} {cy} L{cx + rx * 0.8 * math.cos(t):.0f} {cy + ry * 0.8 * math.sin(t):.0f}" stroke="#5f9e4f" stroke-width="3"/>'
                             for t in (1.2, 2.2, 3.1, 4.0, 5.0)))
    out.append(f'<path d="M200 330 V230" stroke="#6fb35d" stroke-width="10" stroke-linecap="round"/>')
    out.append('<g transform="translate(200,236) scale(1.55) translate(-200,-236)">')
    petals = []
    for ang, c, rx, ry in [(-62, "#f7a8c4", 26, 70), (62, "#f7a8c4", 26, 70), (-32, "#f9b8cf", 28, 80), (32, "#f9b8cf", 28, 80)]:
        petals.append(f'<g transform="translate(200,232) rotate({ang})"><path d="M0 0 Q-{rx * 1.2} -{ry * 0.6} 0 -{ry} Q{rx * 1.2} -{ry * 0.6} 0 0 Z" fill="{c}" {LINE}/>'
                      f'<path d="M0 -10 V-{ry - 16}" stroke="#ef86a9" stroke-width="3"/></g>')
    petals.append(f'<path d="M200 236 Q164 170 200 112 Q236 170 200 236 Z" fill="#fbcadb" {LINE}/>'
                  '<path d="M200 226 V128" stroke="#ef86a9" stroke-width="3"/>')
    petals.append(f'<path d="M200 236 Q150 222 140 196 Q172 196 200 220 Q228 196 260 196 Q250 222 200 236 Z" fill="#f48fb3" {THIN}/>')
    out += petals
    out.append(f'<ellipse cx="200" cy="214" rx="16" ry="9" fill="#ffd36b" {THIN}/></g>')
    out.append(sparkle(70, 90, 0.8) + sparkle(330, 120, 0.7, "#f9b7c6"))
    return "".join(out)


def clam():
    """蛤蜊: three plump clams with growth rings and zigzag patterns, resting on the sand."""
    sand = f'<path d="M20 334 Q200 300 380 334 Q380 370 200 372 Q20 370 20 334 Z" fill="#fbe2a6" {THIN}/>'
    outline = "M0 -72 Q-50 -70 -84 -20 Q-104 16 -78 44 Q-40 74 0 74 Q40 74 78 44 Q104 16 84 -20 Q50 -70 0 -72 Z"

    def shell(x, y, s, a, c, stripe, zig):
        out = [f'<g transform="translate({x},{y}) rotate({a}) scale({s})">',
               f'<path d="{outline}" fill="{c}" {LINE}/>']
        for k in (0.78, 0.56, 0.34):
            out.append(f'<path d="{outline}" fill="none" stroke="{stripe}" stroke-width="{4 / k:.1f}" '
                       f'transform="translate(0,-72) scale({k}) translate(0,72)" opacity=".7"/>')
        if zig:
            out.append(f'<path d="M-70 20 l14 -14 l14 14 l14 -14 l14 14 l14 -14 l14 14 l14 -14 l14 14 l14 -14 l14 14" '
                       f'fill="none" stroke="{stripe}" stroke-width="5" stroke-linejoin="round"/>')
        out.append('<path d="M-56 -34 Q-40 -56 -16 -60" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>')
        out.append(f'<path d="M-14 -70 Q0 -84 14 -70" fill="{c}" {THIN}/>')
        out.append('</g>')
        return "".join(out)
    out = [sand, shell(110, 290, 0.78, -14, "#e3d3bf", "#8f7a66", True), shell(298, 292, 0.74, 12, "#d9cde6", "#8d76a8", False),
           shell(204, 214, 1.18, 0, "#f3dcb6", "#b98a62", True),
           '<circle cx="320" cy="170" r="14" fill="#fff" fill-opacity=".5" stroke="#8cc7f0" stroke-width="3"/>',
           '<circle cx="340" cy="134" r="9" fill="#fff" fill-opacity=".5" stroke="#8cc7f0" stroke-width="3"/>',
           sparkle(70, 120, 0.8)]
    return "".join(out)


def lawn_mower():
    """割草機: a red push lawn mower with a long handle, cutting grass with clippings flying."""
    out = [shadow(200, 360, 170, 9)]
    out.append(f'<ellipse cx="200" cy="346" rx="186" ry="28" fill="#9bd08a" {THIN}/>')
    # tall uncut grass on the right
    out.append("".join(f'<path d="M{x} 346 q4 -40 10 -56 q2 30 8 56 Z" fill="#7cc36c" {THIN}/>' for x in range(296, 380, 18)))
    # handle
    out.append(f'<path d="M150 250 L64 80 M50 84 H100" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
               '<path d="M150 250 L64 80" stroke="#9aa3b0" stroke-width="8" stroke-linecap="round"/>'
               '<path d="M50 84 H100" stroke="#5f6475" stroke-width="9" stroke-linecap="round"/>')
    # body
    out.append(f'<path d="M110 300 Q110 220 190 220 H264 Q300 220 300 260 V300 Z" fill="#e46b6b" {LINE}/>')
    out.append(f'<rect x="100" y="292" width="210" height="22" rx="8" fill="#c4554e" {LINE}/>')
    out.append(f'<rect x="196" y="188" width="54" height="40" rx="8" fill="#5f6475" {LINE}/>'
               f'<rect x="206" y="176" width="16" height="14" rx="3" fill="#ffd04f" {THIN}/>')
    out.append('<path d="M128 280 Q134 240 180 234" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".55"/>')
    # wheels
    for x in (132, 280):
        out.append(f'<circle cx="{x}" cy="320" r="28" fill="#5f6475" {LINE}/><circle cx="{x}" cy="320" r="11" fill="#d7dde5"/>')
    # clippings
    out.append("".join(f'<path d="M{x} {y} l10 -6" stroke="#6fb35d" stroke-width="5" stroke-linecap="round"/>'
                       for x, y in [(320, 230), (340, 210), (350, 250), (310, 196), (362, 224), (330, 176)]))
    out.append(sparkle(250, 80, 0.8) + sparkle(350, 100, 0.6, "#f9b7c6"))
    return "".join(out)


ART = {
    "dark-cloud": dark_cloud,
    "thermometer": thermometer,
    "rain-boots": rain_boots,
    "tulip": tulip,
    "drawing-compass": drawing_compass,
    "fishing-pole": fishing_pole,
    "taro": taro,
    "iron": iron,
    "fish-balls": fish_balls,
    "ballpoint": ballpoint,
    "shuttlecock": shuttlecock,
    "zipper": zipper,
    "tower": tower,
    "eight": eight,
    "guava": guava,
    "target": target,
    "shelf": shelf,
    "beach": beach,
    "cantaloupe": cantaloupe,
    "salad": salad,
    "tea-leaves": tea_leaves,
    "ink": ink,
    "rag": rag,
    "screw": screw,
    "gong": gong,
    "tray": tray,
    "mop": mop,
    "matches": matches,
    "hotpot": hotpot,
    "jam": jam,
    "ham": ham,
    "lotus": lotus,
    "clam": clam,
    "lawn-mower": lawn_mower,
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
