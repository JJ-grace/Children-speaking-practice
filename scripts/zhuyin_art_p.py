#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part p.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_p.py                  # every picture in this part
    python3 scripts/zhuyin_art_p.py rocket           # one picture
    python3 scripts/zhuyin_art_p.py --sheet out.png  # also a contact sheet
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


def _bubble(x, y, r):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e6f5ff" stroke="#8fc3ea" stroke-width="3"/>'
            f'<circle cx="{x - r * 0.35:.1f}" cy="{y - r * 0.35:.1f}" r="{r * 0.25:.1f}" fill="#ffffff"/>')


def _flower(cx, cy, r, fill, center="#ffd877"):
    out = [f'<g transform="translate({cx},{cy})">']
    for a in range(0, 360, 72):
        x = r * 0.62 * math.cos(math.radians(a - 90))
        y = r * 0.62 * math.sin(math.radians(a - 90))
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r * 0.5:.1f}" fill="{fill}" {THIN}/>')
    out.append(f'<circle r="{r * 0.36:.1f}" fill="{center}" {THIN}/></g>')
    return "".join(out)


# ---------- ㄍ ----------

def jelly():
    """果凍: a wobbly fluted orange jelly with fruit inside, a cherry on top, on a plate."""
    plate = (f'<ellipse cx="200" cy="320" rx="160" ry="36" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="316" rx="120" ry="22" fill="none" stroke="#bcd7f5" stroke-width="5"/>')
    body = f'<path d="M86 314 C86 250 118 190 138 156 Q200 136 262 156 C282 190 314 250 314 314 Q200 340 86 314 Z" fill="#ffab5c" fill-opacity=".92" {LINE}/>'
    fruit = ('<g opacity=".8">'
             f'<circle cx="160" cy="270" r="16" fill="#e8504a" {THIN}/>'
             f'<path d="M226 284 a22 22 0 0 1 44 0 z" fill="#ffd36b" {THIN}/>'
             f'<circle cx="236" cy="220" r="12" fill="#8fd07d" {THIN}/>'
             f'<circle cx="130" cy="224" r="10" fill="#b688d6" {THIN}/>'
             '</g>')
    flutes = "".join(f'<path d="M{200 + k * 30} 162 Q{200 + k * 44} 240 {200 + k * 54} 320" fill="none" stroke="#e98a3a" stroke-width="4" stroke-linecap="round" opacity=".7"/>'
                     for k in (-2, -1, 0, 1, 2))
    top = f'<ellipse cx="200" cy="158" rx="62" ry="15" fill="#ffc98a" {THIN}/>'
    shine = '<path d="M112 290 C110 240 130 200 148 176" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".75"/>'
    cherry = (f'<path d="M206 138 q6 -36 30 -50" fill="none" stroke="#6aa95f" stroke-width="5" stroke-linecap="round"/>'
              f'<circle cx="202" cy="140" r="20" fill="#e8504a" {LINE}/>'
              '<circle cx="195" cy="133" r="5" fill="#ffffff" opacity=".85"/>')
    wobble = ('<path d="M62 240 q-14 30 0 60 M44 250 q-10 20 0 40 M338 240 q14 30 0 60 M356 250 q10 20 0 40" '
              f'fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" opacity=".6"/>')
    return plate + body + fruit + flutes + top + shine + face(200, 236, 1.0) + cherry + wobble


def spatula():
    """鍋鏟: a wok spatula with stir-fried greens and carrot slices on its blade."""
    g = ('<g transform="translate(206,206) rotate(35)">'
         f'<rect x="-15" y="40" width="30" height="150" rx="14" fill="#c99a72" {LINE}/>'
         '<circle cx="0" cy="170" r="7" fill="#fff" stroke="#8a6a55" stroke-width="3"/>'
         '<path d="M-6 60 v80" stroke="#e8c09a" stroke-width="5" stroke-linecap="round"/>'
         f'<rect x="-8" y="-40" width="16" height="90" rx="6" fill="#b8c3cf" {LINE}/>'
         f'<path d="M-78 -150 Q0 -176 78 -150 L62 -44 Q60 -32 48 -32 L-48 -32 Q-60 -32 -62 -44 Z" fill="#d5dde5" {LINE}/>'
         '<path d="M-58 -140 L-48 -52" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".9"/>'
         f'<path d="M-52 -60 q-12 -56 34 -62 q16 -4 24 10 l-26 44 z" fill="#7cc36c" {THIN}/>'
         '<path d="M-44 -66 l30 -40" stroke="#5aa95f" stroke-width="3"/>'
         f'<path d="M6 -134 q50 -12 56 36 l-44 10 z" fill="#8fd07d" {THIN}/>'
         f'<circle cx="30" cy="-64" r="18" fill="#f3a24b" {THIN}/><circle cx="30" cy="-64" r="7" fill="#ffc98a"/>'
         f'<circle cx="-22" cy="-126" r="15" fill="#f3a24b" {THIN}/><circle cx="-22" cy="-126" r="6" fill="#ffc98a"/>'
         f'<rect x="-8" y="-96" width="28" height="20" rx="5" fill="#fbf2e2" {THIN}/>'
         '</g>')
    steam = ('<path d="M300 70 q-12 -14 0 -28 q12 -14 0 -28 M330 90 q-12 -14 0 -28 q12 -14 0 -28" fill="none" '
             'stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>')
    return shadow(200, 366, 110, 10) + g + steam + sparkle(80, 110, 0.9)


def high_heels():
    """高跟鞋: a red high-heeled shoe, side view, toe to the left."""
    heel = f'<path d="M292 226 L334 220 L326 356 L312 356 Z" fill="#b8323a" {LINE}/>'
    tip = f'<rect x="306" y="348" width="26" height="12" rx="3" fill="#5a4436" {THIN}/>'
    sole = _outlined("M60 326 Q70 340 110 340 L172 338 Q236 330 270 270 Q296 232 338 222", "#5a4436", 6)
    upper = (f'<path d="M58 322 Q44 290 94 280 Q150 270 188 246 L222 222 Q252 164 290 136 Q322 116 340 140 '
             f'L340 220 Q300 226 268 268 Q234 328 170 332 L106 334 Q66 334 58 322 Z" fill="#e8504a" {LINE}/>')
    opening = f'<path d="M222 222 Q262 170 300 146 Q326 138 330 158 Q292 186 262 222 Q244 238 222 222 Z" fill="#f7c6c0" {THIN}/>'
    shine = '<path d="M80 300 Q120 288 170 268" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".7"/>'
    bow = (f'<path d="M150 262 q-20 -24 -4 -30 q14 0 18 22 q6 -24 22 -20 q12 8 -10 30 z" fill="#ffd1dc" {THIN}/>'
           f'<circle cx="166" cy="256" r="6" fill="#f48f9b" {THIN}/>')
    return shadow(196, 362, 150, 10) + heel + tip + upper + opening + sole + shine + bow + sparkle(90, 130, 1.0) + sparkle(250, 80, 0.7, "#f9b7c6")


def cabinet():
    """櫃子: a wooden cupboard with two doors and two drawers."""
    crown = f'<rect x="64" y="44" width="272" height="26" rx="8" fill="#c48a58" {LINE}/>'
    body = f'<rect x="80" y="66" width="240" height="274" rx="10" fill="#d9a877" {LINE}/>'
    doors = ""
    for x in (96, 206):
        doors += (f'<rect x="{x}" y="84" width="98" height="150" rx="6" fill="#e8bd8a" {THIN}/>'
                  f'<rect x="{x + 14}" y="100" width="70" height="118" rx="5" fill="none" stroke="#c48a58" stroke-width="4"/>')
    knobs = (f'<circle cx="182" cy="164" r="7" fill="#f6c453" {THIN}/>'
             f'<circle cx="218" cy="164" r="7" fill="#f6c453" {THIN}/>')
    drawers = ""
    for y in (246, 292):
        drawers += (f'<rect x="96" y="{y}" width="208" height="38" rx="6" fill="#e8bd8a" {THIN}/>'
                    f'<rect x="176" y="{y + 14}" width="48" height="10" rx="5" fill="#f6c453" {THIN}/>')
    legs = (f'<rect x="92" y="336" width="24" height="26" rx="4" fill="#a8744a" {THIN}/>'
            f'<rect x="284" y="336" width="24" height="26" rx="4" fill="#a8744a" {THIN}/>')
    shine = '<path d="M108 96 v60" stroke="#fff4e0" stroke-width="6" stroke-linecap="round" opacity=".8"/>'
    jar = (f'<rect x="250" y="16" width="40" height="30" rx="8" fill="#bfe3fb" {THIN}/>'
           f'<rect x="246" y="10" width="48" height="10" rx="4" fill="#f48f9b" {THIN}/>')
    return shadow(200, 362, 140, 8) + legs + body + crown + doors + knobs + drawers + shine + jar


def _potsticker(x, y, ang=0, s=1.0):
    """One long pan-fried dumpling, side view: pleated ridge on top, crispy brown bottom."""
    folds = "".join(f'<path d="M{px} {-34 + abs(px) * 0.2:.0f} q4 14 -2 26" fill="none" stroke="#e0b878" stroke-width="3" stroke-linecap="round"/>'
                    for px in range(-48, 56, 16))
    def top(px):
        return -44 + (px / 80) ** 2 * 30
    ridge = f"M-64 {top(-64) + 4:.1f} " + " ".join(
        f"Q{px + 5} {top(px + 5) - 10:.1f} {px + 10} {top(px + 10) + 4:.1f}" for px in range(-64, 64, 10))
    return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
            f'<path d="M-84 6 Q-90 -8 -72 -16 Q-40 -46 0 -48 Q40 -46 72 -16 Q90 -8 84 6 Q0 22 -84 6 Z" fill="#fbe7bd" {LINE}/>'
            f'<path d="{ridge}" fill="none" stroke="#d9a66a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
            + folds +
            f'<path d="M-84 4 Q0 20 84 4 Q84 22 70 26 Q0 40 -70 26 Q-84 22 -84 4 Z" fill="#c97a36" {LINE}/>'
            '<path d="M-60 18 Q0 30 60 18" fill="none" stroke="#e39a52" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M-58 -4 Q-34 -22 -8 -26" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".8"/>'
            '</g>')


def potstickers():
    """鍋貼: a row of long pan-fried dumplings stuck together on a crispy golden lace, on a long plate."""
    plate = (f'<rect x="16" y="176" width="368" height="180" rx="64" fill="#ffffff" {LINE}/>'
             '<rect x="40" y="194" width="320" height="144" rx="50" fill="none" stroke="#bcd7f5" stroke-width="5"/>')
    lace = (f'<path d="M40 310 Q30 230 90 218 Q200 200 310 218 Q370 230 360 310 Q200 346 40 310 Z" fill="#e9b25e" {THIN}/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff1d2" opacity=".7"/>'
                      for x, y, r in [(56, 290, 7), (68, 316, 5), (344, 290, 7), (330, 318, 5), (70, 236, 5), (330, 236, 5), (200, 330, 5)]))
    dumps = (_potsticker(94, 246, -6, 0.7) + _potsticker(200, 240, 0, 0.7) + _potsticker(306, 246, 6, 0.7)
             + _potsticker(140, 306, -3, 0.82) + _potsticker(262, 306, 3, 0.82))
    steam = ('<path d="M150 170 q-10 -14 0 -26 q10 -12 0 -24 M200 160 q-10 -14 0 -26 q10 -12 0 -24 M250 170 q-10 -14 0 -26 q10 -12 0 -24" '
             'fill="none" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>')
    return shadow(200, 360, 170, 10) + plate + lace + dumps + steam + sparkle(60, 120, 0.9) + sparkle(340, 110, 0.7)


def wall_clock():
    """掛鐘: a wooden pendulum clock hanging on a nail."""
    nail = (f'<path d="M200 22 L150 92 M200 22 L250 92" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
            f'<circle cx="200" cy="22" r="8" fill="#b8c3cf" {THIN}/>')
    case = (f'<rect x="146" y="190" width="108" height="170" rx="16" fill="#c48a58" {LINE}/>'
            f'<rect x="162" y="206" width="76" height="134" rx="10" fill="#fff4e0" {THIN}/>'
            f'<circle cx="200" cy="146" r="96" fill="#c48a58" {LINE}/>'
            f'<path d="M140 360 h120 l-10 18 h-100 z" fill="#a8744a" {THIN}/>')
    pend = (f'<g transform="rotate(12 200 214)"><path d="M200 214 V300" stroke="#d9a23c" stroke-width="6" stroke-linecap="round"/>'
            f'<circle cx="200" cy="310" r="20" fill="#f6c453" {LINE}/>'
            '<circle cx="194" cy="304" r="5" fill="#ffffff" opacity=".8"/></g>')
    swing = ('<path d="M150 318 q10 18 26 24 M250 318 q-10 18 -26 24" fill="none" stroke="#a8744a" stroke-width="4" stroke-linecap="round"/>')
    dial = f'<circle cx="200" cy="146" r="72" fill="#ffffff" {LINE}/>'
    ticks = ""
    for k in range(12):
        a = math.radians(k * 30)
        r1, r2 = (56, 66) if k % 3 == 0 else (60, 65)
        w = 6 if k % 3 == 0 else 4
        ticks += (f'<path d="M{200 + r1 * math.sin(a):.1f} {146 - r1 * math.cos(a):.1f} L{200 + r2 * math.sin(a):.1f} {146 - r2 * math.cos(a):.1f}" '
                  f'stroke="{EYE}" stroke-width="{w}" stroke-linecap="round"/>')
    hands = (f'<path d="M200 146 V98 M200 146 L232 166" stroke="{EYE}" stroke-width="7" stroke-linecap="round"/>'
             f'<circle cx="200" cy="146" r="7" fill="#e8504a"/>')
    return nail + case + pend + swing + dial + ticks + hands


def olive():
    """橄欖: green olives on a branch with long silvery leaves, one dark olive."""
    branch = f'<path d="M50 330 Q150 250 220 180 Q280 120 350 80" fill="none" stroke="#9a6e4c" stroke-width="12" stroke-linecap="round"/>'
    leaves = ""
    for x, y, a in [(90, 300, -80), (140, 262, 20), (180, 220, -70), (250, 150, 40), (300, 110, -60), (330, 92, 10), (210, 196, 60)]:
        leaves += (f'<g transform="translate({x},{y}) rotate({a})">'
                   f'<path d="M0 0 Q20 -10 80 0 Q20 10 0 0 Z" fill="#9cbf8a" {THIN}/>'
                   '<path d="M6 0 H70" stroke="#c9dcbc" stroke-width="2.5"/></g>')
    olives = ""
    for x, y, c, hi in [(150, 306, "#9cc34a", "#d4ea9a"), (208, 300, "#8ab63c", "#cfe58f"), (250, 232, "#9cc34a", "#d4ea9a"),
                        (300, 186, "#5b3a5e", "#9b7aa0"), (110, 252, "#8ab63c", "#cfe58f")]:
        olives += (f'<path d="M{x} {y - 34} V{y - 52}" stroke="#7a5a3a" stroke-width="4"/>'
                   f'<ellipse cx="{x}" cy="{y}" rx="32" ry="42" fill="{c}" {LINE}/>'
                   f'<ellipse cx="{x - 11}" cy="{y - 14}" rx="7" ry="13" fill="{hi}"/>')
    return shadow(200, 356, 140, 10) + branch + leaves + olives + sparkle(80, 120, 0.9)


def hook():
    """鉤子: a big shiny metal hook screwed to a wooden plate."""
    plate = (f'<rect x="146" y="36" width="108" height="64" rx="16" fill="#d9a877" {LINE}/>'
             + "".join(f'<circle cx="{x}" cy="68" r="8" fill="#e8edf2" {THIN}/><path d="M{x - 5} 68 h10" stroke="{INK}" stroke-width="3"/>'
                       for x in (170, 230)))
    d = "M200 96 V240 Q200 330 254 330 Q306 330 306 276 Q306 252 290 238"
    metal = (_outlined(d, "#b8c3cf", 30)
             + '<path d="M212 110 V236 Q212 312 254 316" fill="none" stroke="#eef3f8" stroke-width="7" stroke-linecap="round"/>')
    tip = f'<path d="M276 236 L300 216 L310 244 Z" fill="#b8c3cf" {LINE}/>'
    collar = f'<rect x="182" y="94" width="36" height="22" rx="5" fill="#8b90a0" {THIN}/>'
    return shadow(240, 372, 90, 8) + plate + metal + tip + collar + sparkle(320, 130, 1.0) + sparkle(110, 260, 0.7, "#bcd7f5")


def guzheng():
    """古箏: a long wooden zither with many strings and little white bridges."""
    g = ['<g transform="translate(200,206) rotate(-22)">']
    g.append(f'<path d="M-180 20 Q-180 -40 -150 -44 L150 -44 Q180 -40 180 20 L180 44 L-180 44 Z" fill="#a8744a" {LINE}/>')
    g.append(f'<path d="M-176 16 Q-176 -36 -150 -38 L150 -38 Q176 -36 176 16 Z" fill="#e8c08e" {THIN}/>')
    g.append(f'<rect x="-186" y="-46" width="40" height="92" rx="10" fill="#7a4e30" {LINE}/>')
    g.append(f'<rect x="146" y="-46" width="40" height="92" rx="10" fill="#7a4e30" {LINE}/>')
    for k in range(9):
        y = -30 + k * 6.4
        g.append(f'<path d="M-150 {y:.1f} H150" stroke="#fff8e6" stroke-width="2.5"/>')
    for k in range(9):
        y = -30 + k * 6.4
        bx = -60 + k * 18
        g.append(f'<path d="M{bx - 6} {y + 5:.1f} L{bx} {y - 4:.1f} L{bx + 6} {y + 5:.1f} Z" fill="#ffffff" stroke="{INK}" stroke-width="2"/>')
    g.append('<path d="M-140 -30 h40" stroke="#ffffff" stroke-width="0"/>')
    g.append(f'<path d="M-170 -2 q-8 40 6 70" fill="none" stroke="#e8504a" stroke-width="5" stroke-linecap="round"/>'
             f'<path d="M-164 66 l-6 22 l12 0 z" fill="#e8504a" {THIN}/>')
    g.append(f'<path d="M-120 44 v26 M120 44 v26" stroke="#7a4e30" stroke-width="10" stroke-linecap="round"/>')
    g.append('</g>')
    notes = (f'<g transform="translate(300,90)"><ellipse rx="11" ry="8" transform="rotate(-20)" fill="#8fc3ea" {THIN}/>'
             f'<path d="M9 -3 V-40 q14 6 18 20" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/></g>')
    return shadow(200, 330, 170, 12) + "".join(g) + notes + sparkle(80, 110, 0.9)


# ---------- ㄎ ----------

def lipstick():
    """口紅: a red lipstick in a gold case, its cap lying beside it."""
    case = (f'<rect x="132" y="216" width="96" height="142" rx="10" fill="#f6c453" {LINE}/>'
            '<path d="M150 232 v110" stroke="#fff1c0" stroke-width="8" stroke-linecap="round"/>'
            f'<rect x="140" y="196" width="80" height="26" rx="6" fill="#e0a83a" {LINE}/>')
    bullet = (f'<path d="M150 200 V120 Q150 108 162 104 L204 84 Q212 82 212 92 V200 Z" fill="#e8384f" {LINE}/>'
              '<path d="M162 190 V122" stroke="#ff8a99" stroke-width="7" stroke-linecap="round"/>')
    cap = ('<g transform="translate(296,286) rotate(-70)">'
           f'<rect x="-50" y="-42" width="100" height="84" rx="12" fill="#f6c453" {LINE}/>'
           '<path d="M-36 -28 h72" stroke="#fff1c0" stroke-width="8" stroke-linecap="round"/>'
           f'<rect x="38" y="-42" width="14" height="84" rx="4" fill="#e0a83a" {THIN}/></g>')
    return shadow(220, 362, 140, 10) + case + bullet + cap + sparkle(270, 110, 1.1, "#f9b7c6") + sparkle(90, 160, 0.8)


def coffee():
    """咖啡: a white cup of coffee with a latte heart, steam and coffee beans."""
    saucer = f'<ellipse cx="200" cy="318" rx="160" ry="34" fill="#ffffff" {LINE}/><ellipse cx="200" cy="312" rx="90" ry="16" fill="#eef3f8"/>'
    handle = f'<path d="M296 214 q60 -10 50 44 q-8 40 -66 36" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>' \
             '<path d="M296 214 q60 -10 50 44 q-8 40 -66 36" fill="none" stroke="#ffffff" stroke-width="20" stroke-linecap="round"/>'
    cup = f'<path d="M96 196 H304 V230 Q304 316 200 316 Q96 316 96 230 Z" fill="#ffffff" {LINE}/>'
    band = '<path d="M98 250 Q200 270 302 250" fill="none" stroke="#c9a07a" stroke-width="8"/>'
    top = (f'<ellipse cx="200" cy="196" rx="104" ry="28" fill="#ffffff" {LINE}/>'
           f'<ellipse cx="200" cy="198" rx="88" ry="20" fill="#8b5a3c"/>'
           '<path d="M200 214 q-30 -14 -22 -24 q10 -8 22 4 q12 -12 22 -4 q8 10 -22 24z" fill="#f2dcc0"/>')
    steam = ('<path d="M160 160 q-14 -18 0 -34 q14 -16 0 -34 M200 150 q-14 -18 0 -34 q14 -16 0 -34 M240 160 q-14 -18 0 -34 q14 -16 0 -34" '
             'fill="none" stroke="#c9b8a6" stroke-width="6" stroke-linecap="round"/>')
    beans = ""
    for x, y, a in [(60, 350, -20), (96, 366, 30), (340, 352, 20)]:
        beans += (f'<g transform="translate({x},{y}) rotate({a})"><ellipse rx="16" ry="11" fill="#7a4a2c" {THIN}/>'
                  '<path d="M-12 0 q6 -5 12 0 q6 5 12 0" fill="none" stroke="#3f2618" stroke-width="3"/></g>')
    return saucer + handle + cup + band + top + steam + beans


def bitter_melon():
    """苦瓜: a pale green bumpy bitter melon and a slice showing the seeds."""
    g = ['<g transform="translate(180,190) rotate(-32)">']
    g.append(f'<path d="M-168 0 Q-140 -62 0 -64 Q140 -62 168 0 Q140 62 0 64 Q-140 62 -168 0 Z" fill="#cbe8a2" {LINE}/>')
    for row, yy in enumerate((-40, -20, 0, 20, 40)):
        half = 120 - abs(yy) * 1.4
        n = int(half * 2 / 26)
        for k in range(n + 1):
            x = -half + k * (2 * half / max(n, 1)) + (13 if row % 2 else 0)
            if abs(x) > half:
                continue
            g.append(f'<ellipse cx="{x:.1f}" cy="{yy}" rx="11" ry="7" fill="#e2f3c6" stroke="#8fbf62" stroke-width="2.5"/>')
    g.append(f'<path d="M168 0 q14 -4 22 -18" fill="none" stroke="#6aa95f" stroke-width="8" stroke-linecap="round"/>')
    g.append('</g>')
    sl = (f'<g transform="translate(300,300)">'
          f'<circle r="54" fill="#bfe09a" {LINE}/>'
          '<circle r="42" fill="#f8fbef"/>'
          '<circle r="24" fill="#f1e6c4" stroke="#e0cfa0" stroke-width="3"/>'
          + "".join(f'<ellipse cx="{18 * math.cos(math.radians(a)):.1f}" cy="{18 * math.sin(math.radians(a)):.1f}" rx="6" ry="4" '
                    f'transform="rotate({a} {18 * math.cos(math.radians(a)):.1f} {18 * math.sin(math.radians(a)):.1f})" fill="#e8504a" stroke="#b8323a" stroke-width="1.5"/>'
                    for a in range(0, 360, 60))
          + '</g>')
    return shadow(190, 350, 160, 10) + "".join(g) + sl


def bbq():
    """烤肉: meat skewers sizzling on a little charcoal grill."""
    legs = (f'<path d="M110 300 L86 370 M290 300 L314 370" stroke="#5f6475" stroke-width="10" stroke-linecap="round"/>')
    grill = (f'<path d="M64 236 H336 L310 306 Q200 322 90 306 Z" fill="#5f6475" {LINE}/>'
             f'<rect x="58" y="226" width="284" height="18" rx="6" fill="#8b90a0" {LINE}/>')
    coals = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
                    for x, y, r, c in [(110, 242, 14, "#f25c54"), (150, 246, 12, "#ff9a3c"), (196, 242, 14, "#f25c54"),
                                       (240, 246, 12, "#ff9a3c"), (284, 242, 14, "#f25c54")])
    flames = "".join(f'<path d="M{x} 232 q-14 -26 2 -46 q2 18 14 20 q8 14 -4 26 z" fill="#ffb347" stroke="#f07b3c" stroke-width="2.5"/>'
                     for x in (100, 176, 262))
    grate = "".join(f'<path d="M66 {y} H334" stroke="#3b3f4a" stroke-width="4"/>' for y in (226,)) + \
        "".join(f'<path d="M{x} 224 v6" stroke="#3b3f4a" stroke-width="4"/>' for x in range(80, 330, 24))

    def skewer(y, ang):
        out = [f'<g transform="translate(200,{y}) rotate({ang})">',
               f'<path d="M-170 0 H160" stroke="#d9a877" stroke-width="7" stroke-linecap="round"/>',
               f'<path d="M-170 0 H160" stroke="{INK}" stroke-width="2" opacity=".4"/>']
        items = [(-110, "meat"), (-62, "pepper"), (-16, "meat"), (30, "onion"), (76, "meat"), (120, "pepper")]
        for x, kind in items:
            if kind == "meat":
                out.append(f'<rect x="{x - 22}" y="-20" width="44" height="40" rx="10" fill="#b3653c" {THIN}/>'
                           f'<path d="M{x - 14} -8 l10 8 M{x + 2} -10 l10 8 M{x - 10} 6 l10 8" stroke="#6b3a22" stroke-width="4" stroke-linecap="round"/>')
            elif kind == "pepper":
                out.append(f'<rect x="{x - 14}" y="-18" width="28" height="36" rx="8" fill="#6cc35a" {THIN}/>')
            else:
                out.append(f'<rect x="{x - 14}" y="-18" width="28" height="36" rx="8" fill="#fbf2e2" {THIN}/>'
                           f'<path d="M{x - 6} -12 v24 M{x + 4} -12 v24" stroke="#e3c7ee" stroke-width="3"/>')
        out.append('</g>')
        return "".join(out)
    smoke = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#eef1f4" stroke="#c9cfd6" stroke-width="3"/>'
                    for x, y, r in [(150, 110, 18), (180, 84, 22), (220, 60, 26), (250, 100, 16)])
    return (legs + grill + coals + flames + grate + skewer(196, -4) + skewer(150, 4) + smoke + sparkle(330, 120, 0.9))


def pocket():
    """口袋: a big jeans pocket with a pencil and a lollipop peeking out."""
    cloth = (f'<rect x="40" y="40" width="320" height="330" rx="22" fill="#7aa0d0" {LINE}/>'
             '<path d="M40 92 H360" stroke="#5d86ba" stroke-width="4"/>'
             f'<rect x="90" y="30" width="26" height="62" rx="6" fill="#7aa0d0" {THIN}/>'
             f'<rect x="284" y="30" width="26" height="62" rx="6" fill="#7aa0d0" {THIN}/>'
             '<path d="M56 108 H344" stroke="#f6c453" stroke-width="3" stroke-dasharray="8 6"/>')
    pencil = ('<g transform="translate(170,120) rotate(-12)">'
              f'<rect x="-13" y="-10" width="26" height="110" fill="#f6c453" {THIN}/>'
              f'<path d="M-13 -10 L0 -44 L13 -10 Z" fill="#f3d9b5" {THIN}/>'
              '<path d="M-5 -30 L0 -44 L5 -30 Z" fill="#5a4436"/></g>')
    lolly = (f'<path d="M248 220 L240 120" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>'
             f'<path d="M248 220 L240 120" stroke="{INK}" stroke-width="2" opacity=".4"/>'
             f'<circle cx="238" cy="104" r="34" fill="#f48fb1" {LINE}/>'
             '<path d="M238 104 m-20 0 a20 20 0 1 1 20 20 a12 12 0 1 1 12 -12" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>')
    pk = (f'<path d="M100 170 H300 V300 Q300 326 270 334 L200 352 L130 334 Q100 326 100 300 Z" fill="#5d86ba" {LINE}/>'
          '<path d="M116 184 H284 V296 Q284 314 262 320 L200 336 L138 320 Q116 314 116 296 Z" fill="none" stroke="#f6c453" stroke-width="3.5" stroke-dasharray="9 7"/>'
          f'<circle cx="112" cy="182" r="6" fill="#e0a83a" {THIN}/><circle cx="288" cy="182" r="6" fill="#e0a83a" {THIN}/>'
          '<path d="M132 200 Q200 214 268 200" fill="none" stroke="#4a6f9e" stroke-width="4" stroke-linecap="round"/>')
    return cloth + pencil + lolly + pk


def water_bottle():
    """礦泉水: a clear plastic bottle of mineral water with a blue cap and label."""
    cap = (f'<rect x="168" y="30" width="64" height="38" rx="8" fill="#3f86d6" {LINE}/>'
           + "".join(f'<path d="M{x} 36 v26" stroke="#2f6bb0" stroke-width="3"/>' for x in range(178, 228, 9))
           + f'<rect x="164" y="66" width="72" height="12" rx="4" fill="#3f86d6" {THIN}/>')
    body = (f'<path d="M176 78 Q176 110 140 130 Q120 142 120 170 V342 Q120 366 146 366 H254 Q280 366 280 342 V170 '
            f'Q280 142 260 130 Q224 110 224 78 Z" fill="#e6f5ff" fill-opacity=".85" {LINE}/>')
    water = ('<path d="M123 150 Q200 164 277 150 V342 Q277 363 254 363 H146 Q123 363 123 342 Z" fill="#9fd4f5" opacity=".55"/>')
    rings = "".join(f'<path d="M124 {y} Q200 {y + 12} 276 {y}" fill="none" stroke="#8fc3ea" stroke-width="4"/>' for y in (178, 300, 330))
    label = (f'<rect x="120" y="200" width="160" height="80" fill="#3f86d6" {LINE}/>'
             f'<path d="M140 262 L176 218 L196 240 L212 222 L262 262 Z" fill="#ffffff"/>'
             '<path d="M186 230 l-10 -12 l-10 12" fill="#bfe3fb"/>'
             '<path d="M138 270 q16 -8 32 0 t32 0 t32 0 t32 0" fill="none" stroke="#bfe3fb" stroke-width="4" stroke-linecap="round"/>')
    shine = '<path d="M140 190 V330" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".8"/>'
    bubbles = _bubble(250, 316, 6) + _bubble(240, 150, 5) + _bubble(160, 166, 4)
    return shadow(200, 372, 100, 8) + body + water + rings + label + shine + cap + bubbles + sparkle(320, 100, 0.9, "#8fc3ea")


def _zhuyin_glyphs(color, w):
    """ㄅ ㄆ ㄇ as strokes in a 150 x 44 box."""
    s = f'fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'
    b = f'<path d="M14 4 L4 22 M9 12 H36 Q38 14 36 18 L24 42 L18 37" {s}/>'
    p = f'<g transform="translate(56,0)"><path d="M14 4 L4 20 M9 12 H36 L18 32 M14 24 L38 42" {s}/></g>'
    m = f'<g transform="translate(112,0)"><path d="M4 8 V42 M4 8 H34 V38 Q34 42 28 40" {s}/></g>'
    return b + p + m


def textbook():
    """課本: a school textbook with ㄅㄆㄇ on its cover, a pencil and ruler beside it."""
    g = ['<g transform="translate(196,196) rotate(-8)">']
    g.append(f'<rect x="-118" y="-148" width="244" height="300" rx="12" fill="#fffaf0" {LINE}/>')
    g.append('<path d="M120 -138 V144 M114 -138 V144" stroke="#e8dccb" stroke-width="3"/>')
    g.append(f'<rect x="-128" y="-158" width="240" height="300" rx="12" fill="#8fd07d" {LINE}/>')
    g.append(f'<rect x="-128" y="-158" width="34" height="300" rx="10" fill="#6cb35e" {THIN}/>')
    g.append(f'<rect x="-76" y="-128" width="170" height="74" rx="10" fill="#ffffff" {THIN}/>')
    g.append('<g transform="translate(-64,-114)">' + _zhuyin_glyphs("#e8504a", 7) + '</g>')
    # a sun and a little house picture on the cover
    g.append(f'<circle cx="54" cy="0" r="20" fill="#ffd36b" {THIN}/>')
    g.append(f'<path d="M-60 84 V40 L-30 14 L0 40 V84 Z" fill="#fff3d0" {THIN}/>'
             f'<path d="M-66 44 L-30 10 L6 44" fill="none" stroke="#e46b6b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
             f'<rect x="-38" y="58" width="16" height="26" rx="3" fill="#c99a72" {THIN}/>')
    g.append('<path d="M-84 96 Q10 70 104 96 V112 H-84 Z" fill="#6cb35e"/>')
    g.append('</g>')
    pencil = ('<g transform="translate(300,330) rotate(-60)">'
              f'<rect x="-50" y="-10" width="96" height="20" rx="3" fill="#f6c453" {THIN}/>'
              f'<path d="M46 -10 L70 0 L46 10 Z" fill="#f3d9b5" {THIN}/>'
              '<path d="M62 -3 L70 0 L62 3 Z" fill="#5a4436"/>'
              f'<rect x="-64" y="-10" width="16" height="20" rx="3" fill="#f48f9b" {THIN}/></g>')
    return shadow(200, 362, 140, 10) + "".join(g) + pencil


def sky_lantern():
    """孔明燈: a glowing paper sky lantern rising into the night sky."""
    sky = '<circle cx="200" cy="200" r="174" fill="#3d4a7a" stroke="#8a6a55" stroke-width="5"/>'
    stars = "".join(sparkle(x, y, s, "#fff3b0") for x, y, s in [(90, 110, 0.6), (300, 80, 0.5), (320, 260, 0.6), (80, 270, 0.5), (130, 60, 0.4)])
    moon = '<path d="M300 130 a26 26 0 1 1 -10 -40 a20 20 0 1 0 10 40z" fill="#fff3b0"/>'
    glow = '<circle cx="200" cy="196" r="110" fill="#ffd36b" opacity=".22"/>'
    far = ""
    for x, y, s in [(92, 190, 0.32), (306, 200, 0.26), (120, 300, 0.22)]:
        far += (f'<g transform="translate({x},{y}) scale({s})"><path d="M-60 -90 Q0 -104 60 -90 L48 90 Q0 100 -48 90 Z" fill="#ffd98a"/>'
                '<ellipse cx="0" cy="96" rx="22" ry="10" fill="#ff8a3c"/></g>')
    lantern = (f'<path d="M134 92 Q200 72 266 92 L246 286 Q200 300 154 286 Z" fill="#fff0c4" {LINE}/>'
               '<path d="M150 110 Q200 98 250 110 L242 200 Q200 210 158 200 Z" fill="#ffe08a" opacity=".7"/>'
               '<path d="M200 82 V292 M166 88 L176 290 M234 88 L224 290" stroke="#e8b04a" stroke-width="3"/>'
               f'<path d="M154 240 Q200 252 246 240" fill="none" stroke="#e8504a" stroke-width="10"/>'
               f'<path d="M150 140 Q200 150 250 140" fill="none" stroke="#e8504a" stroke-width="6"/>')
    fire = (f'<path d="M154 286 L200 316 L246 286" fill="none" stroke="{INK}" stroke-width="3"/>'
            '<path d="M200 330 q-20 -18 -6 -40 q4 14 10 10 q4 -16 12 -20 q12 24 -16 50z" fill="#ff8a3c" stroke="#e8504a" stroke-width="3"/>'
            '<path d="M200 322 q-8 -10 0 -20 q8 10 0 20z" fill="#fff3b0"/>')
    return sky + stars + moon + glow + far + lantern + fire


def _pistachio(x, y, ang, s=1.0, smile=False):
    """A pistachio in its shell, split open at the top to show the green nut."""
    out = [f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">',
           f'<path d="M-6 -46 Q-38 -46 -40 4 Q-38 52 0 54 Q38 52 40 4 Q38 -46 6 -46 Q20 -10 0 -6 Q-20 -10 -6 -46 Z" fill="#f1dfba" {LINE}/>',
           f'<path d="M-6 -46 Q-20 -10 0 -6 Q20 -10 6 -46 Q0 -62 -6 -46 Z" fill="#9fcf5c" {THIN}/>',
           '<path d="M-4 -40 Q-10 -24 -2 -16" fill="none" stroke="#b05a6a" stroke-width="4" stroke-linecap="round"/>',
           '<path d="M-26 -18 Q-30 10 -22 34" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".8"/>',
           '<path d="M12 10 Q22 30 14 44" fill="none" stroke="#e0c995" stroke-width="3" stroke-linecap="round"/>']
    if smile:
        out.append(face(0, 18, 0.6, eye_gap=22))
    out.append('</g>')
    return "".join(out)


def pistachio():
    """開心果: a pile of opened pistachios, the front one smiling, loose green nuts beside."""
    pile = (_pistachio(110, 214, -34) + _pistachio(290, 210, 30) + _pistachio(200, 170, 0, 0.95)
            + _pistachio(140, 290, -14, 1.05) + _pistachio(270, 292, 18, 1.05) + _pistachio(206, 262, 0, 1.3, smile=True))
    nuts = "".join(f'<g transform="translate({x},{y}) rotate({a})"><ellipse rx="16" ry="11" fill="#9fcf5c" {THIN}/>'
                   '<path d="M-8 -4 q6 -6 14 -2" fill="none" stroke="#b05a6a" stroke-width="4" stroke-linecap="round"/></g>'
                   for x, y, a in [(64, 344, -20), (340, 346, 20)])
    return shadow(200, 360, 160, 12) + pile + nuts + sparkle(70, 110, 1.0) + sparkle(334, 100, 0.8, "#a9dcc8")


def water_spinach():
    """空心菜: a bunch of water spinach with arrow-shaped leaves, and a cut stem showing it is hollow."""
    stems = []
    leaves = []
    tops = [(100, 110), (140, 80), (180, 66), (222, 70), (262, 88), (300, 118)]
    for i, (tx, ty) in enumerate(tops):
        bx = 176 + i * 8
        stems.append(_outlined(f"M{bx} 350 Q{(bx + tx) / 2:.0f} 230 {tx} {ty + 40}", "#b9e08a", 10))
        ang = (tx - 200) * 0.35
        leaves.append(f'<g transform="translate({tx},{ty + 40}) rotate({ang:.0f})">'
                      f'<path d="M0 0 Q-16 2 -24 12 Q-18 -30 0 -90 Q18 -30 24 12 Q16 2 0 0 Z" fill="#7cc36c" {THIN}/>'
                      '<path d="M0 -4 V-70" stroke="#5aa95f" stroke-width="3"/></g>')
        if i in (1, 4):
            leaves.append(f'<g transform="translate({(bx + tx) / 2 + (8 if i % 2 else -8):.0f},230) rotate({ang * 1.6:.0f})">'
                          f'<path d="M0 0 Q-12 2 -16 8 Q-12 -18 0 -54 Q12 -18 16 8 Q12 2 0 0 Z" fill="#8fd07d" {THIN}/></g>')
    band = f'<path d="M168 300 Q200 314 232 300" fill="none" stroke="#e8504a" stroke-width="12" stroke-linecap="round"/>'
    cut = (f'<g transform="translate(316,300)"><circle r="44" fill="#a9d67c" {LINE}/>'
           '<circle r="30" fill="#ffffff" stroke="#6aa95f" stroke-width="4"/></g>'
           f'<path d="M282 282 l-30 -14" stroke="{INK}" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 6"/>')
    return shadow(200, 358, 120, 8) + "".join(stems) + "".join(leaves) + band + cut + sparkle(358, 232, 0.8)


# ---------- ㄏ ----------

def rocket():
    """火箭: a red-and-white rocket blasting off with flames and stars."""
    stars = sparkle(70, 90, 0.9) + sparkle(330, 300, 0.8) + sparkle(110, 200, 0.6, "#bcd7f5") + sparkle(320, 70, 0.6, "#f9b7c6")
    smoke = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#eef1f4" stroke="#c9cfd6" stroke-width="3"/>'
                    for x, y, r in [(70, 350, 26), (112, 336, 22), (60, 310, 18), (140, 362, 16)])
    g = ['<g transform="translate(214,192) rotate(38)">']
    g.append('<path d="M-26 92 Q-30 150 0 180 Q30 150 26 92 Z" fill="#ffb347" stroke="#f07b3c" stroke-width="4"/>'
             '<path d="M-12 92 Q-14 130 0 150 Q14 130 12 92 Z" fill="#fff3b0"/>')
    g.append(f'<path d="M-46 30 L-80 96 L-40 86 Z" fill="#e8504a" {LINE}/>'
             f'<path d="M46 30 L80 96 L40 86 Z" fill="#e8504a" {LINE}/>')
    g.append(f'<rect x="-30" y="76" width="60" height="24" rx="6" fill="#8b90a0" {LINE}/>')
    g.append(f'<path d="M0 -156 Q52 -110 48 10 L44 84 L-44 84 L-48 10 Q-52 -110 0 -156 Z" fill="#ffffff" {LINE}/>')
    g.append(f'<path d="M0 -156 Q30 -128 40 -90 Q0 -78 -40 -90 Q-30 -128 0 -156 Z" fill="#e8504a" {LINE}/>')
    g.append(f'<circle cx="0" cy="-26" r="24" fill="#8fc3ea" {LINE}/><circle cx="-7" cy="-33" r="7" fill="#ffffff"/>')
    g.append(f'<path d="M0 30 V84" stroke="#e8504a" stroke-width="10"/>')
    g.append('<path d="M-30 -60 Q-34 0 -30 60" fill="none" stroke="#eef3f8" stroke-width="7" stroke-linecap="round"/>')
    g.append('</g>')
    return stars + smoke + "".join(g)


def volcano():
    """火山: a brown volcano erupting red lava and smoke."""
    smoke = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#c9c4c0" stroke="#9a908a" stroke-width="3"/>'
                    for x, y, r in [(170, 70, 30), (210, 52, 36), (252, 76, 28), (230, 100, 24), (180, 100, 22)])
    blobs = "".join(f'<path d="M{x} {y} q-10 14 0 22 q10 -8 0 -22z" fill="#f25c54" stroke="#c0392b" stroke-width="2.5" transform="rotate({a} {x} {y + 10})"/>'
                    for x, y, a in [(110, 120, -40), (300, 110, 40), (140, 80, -20), (276, 150, 30), (90, 170, -50)])
    burst = '<path d="M150 150 Q160 100 200 120 Q236 96 252 150 Z" fill="#ff9a3c" stroke="#e8504a" stroke-width="4"/>'
    cone = f'<path d="M30 352 L146 152 Q200 136 256 152 L370 352 Z" fill="#b98a6a" {LINE}/>'
    shade = '<path d="M210 150 L256 152 L370 352 L250 352 Z" fill="#a17556" opacity=".6"/>'
    crater = f'<ellipse cx="200" cy="152" rx="56" ry="12" fill="#e8504a" {THIN}/>'
    lava = (f'<path d="M150 152 Q160 200 140 230 Q130 256 150 262 Q170 262 168 236 Q176 200 196 196 Q210 230 206 280 '
            f'Q206 300 222 298 Q236 290 230 260 Q226 214 246 196 Q252 170 254 152 Z" fill="#f25c54" {THIN}/>'
            '<path d="M170 160 Q176 190 162 220" fill="none" stroke="#ffb347" stroke-width="6" stroke-linecap="round"/>')
    rocks = "".join(f'<path d="M{x} {y} l14 -10 l14 6 l-2 12 l-18 4 z" fill="#8a6a55"/>' for x, y in [(80, 330), (300, 320), (180, 330)])
    ground = '<ellipse cx="200" cy="352" rx="190" ry="18" fill="#c9b08f" opacity=".7"/>'
    return ground + smoke + blobs + burst + cone + shade + lava + crater + rocks


def _peanut_shell():
    return ("M-74 0 C-74 -42 -32 -48 -10 -28 Q0 -22 10 -28 C32 -48 74 -42 74 0 "
            "C74 42 32 48 10 28 Q0 22 -10 28 C-32 48 -74 42 -74 0 Z")


def peanut():
    """花生: peanuts in their wrinkly shells, one split open showing two red-skinned nuts."""
    def whole(x, y, a, s=1.0):
        tex = "".join(f'<path d="M{px} -26 L{px + 10} 26" stroke="#d7ac6c" stroke-width="3"/>' for px in (-58, -40, 20, 40))
        tex += '<path d="M-66 -10 H-20 M-66 12 H-20 M20 -10 H66 M20 12 H66" stroke="#d7ac6c" stroke-width="3"/>'
        return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})">'
                f'<path d="{_peanut_shell()}" fill="#ecc98e" {LINE}/>' + tex + '</g>')
    open_half = ('<g transform="translate(220,260) rotate(-10)">'
                 f'<path d="M-90 0 C-90 -44 -40 -56 -10 -36 Q0 -30 10 -36 C40 -56 90 -44 90 0 '
                 f'C90 30 40 40 10 24 Q0 20 -10 24 C-40 40 -90 30 -90 0 Z" fill="#ecc98e" {LINE}/>'
                 '<path d="M-78 -2 C-78 -34 -40 -40 -14 -24 Q0 -18 14 -24 C40 -40 78 -34 78 -2 C78 20 40 28 14 14 Q0 10 -14 14 C-40 28 -78 20 -78 -2 Z" fill="#fff4dc"/>'
                 f'<ellipse cx="-38" cy="-6" rx="32" ry="24" fill="#c4574a" {THIN}/>'
                 f'<ellipse cx="38" cy="-6" rx="32" ry="24" fill="#c4574a" {THIN}/>'
                 '<path d="M-52 -16 q10 -8 22 -6 M24 -16 q10 -8 22 -6" fill="none" stroke="#e8968a" stroke-width="5" stroke-linecap="round"/>'
                 '</g>')
    loose = (f'<ellipse cx="320" cy="330" rx="24" ry="18" fill="#c4574a" {THIN}/>'
             f'<ellipse cx="90" cy="340" rx="22" ry="16" fill="#f3e2c0" {THIN}/><path d="M90 326 v28" stroke="#d7ac6c" stroke-width="3"/>')
    return (shadow(200, 352, 160, 10) + whole(140, 130, -20, 1.15) + whole(290, 150, 24, 1.0) + open_half + loose
            + sparkle(70, 230, 0.8) + sparkle(340, 70, 0.7))


def traffic_light():
    """紅綠燈: a traffic light with red, yellow and green lamps, red one shining."""
    pole = (f'<rect x="186" y="310" width="28" height="56" fill="#9aa3ad" {LINE}/>'
            f'<ellipse cx="200" cy="366" rx="50" ry="12" fill="#8b90a0" {LINE}/>')
    box = f'<rect x="126" y="34" width="148" height="290" rx="34" fill="#4a5160" {LINE}/>'
    rays = "".join(f'<path d="M{200 + 64 * math.cos(math.radians(a)):.1f} {90 + 64 * math.sin(math.radians(a)):.1f} '
                   f'L{200 + 84 * math.cos(math.radians(a)):.1f} {90 + 84 * math.sin(math.radians(a)):.1f}" '
                   'stroke="#ff8a80" stroke-width="7" stroke-linecap="round"/>' for a in (150, 180, 210, -30, 0, 30))
    lamps = ""
    for y, c, dim in [(90, "#f25c54", False), (180, "#f6c453", True), (270, "#5cc46a", True)]:
        lamps += (f'<circle cx="200" cy="{y}" r="38" fill="#2f343f"/>'
                  f'<circle cx="200" cy="{y}" r="32" fill="{c}" opacity="{".45" if dim else "1"}" {THIN}/>'
                  f'<circle cx="188" cy="{y - 12}" r="8" fill="#ffffff" opacity="{".35" if dim else ".85"}"/>'
                  f'<path d="M156 {y - 30} Q200 {y - 62} 244 {y - 30}" fill="none" stroke="#3a404c" stroke-width="10" stroke-linecap="round"/>')
    return shadow(200, 370, 70, 8) + pole + rays + box + lamps


def red_envelope():
    """紅包: two red envelopes with gold patterns and gold coins."""
    def env(x, y, a):
        return (f'<g transform="translate({x},{y}) rotate({a})">'
                f'<rect x="-84" y="-124" width="168" height="248" rx="12" fill="#e8443a" {LINE}/>'
                f'<path d="M-84 -112 Q-84 -124 -72 -124 H72 Q84 -124 84 -112 V-70 Q0 -26 -84 -70 Z" fill="#c9302c" {THIN}/>'
                '<path d="M-68 104 H68 M-68 -100 H68" stroke="#f6c453" stroke-width="4" stroke-dasharray="10 6"/>'
                f'<circle cx="0" cy="-36" r="26" fill="#f6c453" {THIN}/>'
                '<rect x="-8" y="-44" width="16" height="16" rx="2" fill="#c9302c"/>'
                f'<circle cx="0" cy="46" r="40" fill="none" stroke="#f6c453" stroke-width="6"/>'
                '<path d="M0 16 l9 20 l22 2 l-16 15 l5 22 l-20 -11 l-20 11 l5 -22 l-16 -15 l22 -2 z" fill="#f6c453"/>'
                '</g>')
    coins = "".join(f'<ellipse cx="{x}" cy="{y}" rx="24" ry="16" fill="#f6c453" {THIN}/><rect x="{x - 6}" y="{y - 5}" width="12" height="10" rx="2" fill="#e0a83a"/>'
                    for x, y in [(86, 350), (318, 356), (290, 340)])
    return shadow(200, 362, 140, 10) + env(150, 196, -12) + env(244, 210, 8) + coins + sparkle(340, 80, 1.0) + sparkle(70, 90, 0.8)


def skateboard():
    """滑板: a skateboard with star stickers, wheels underneath."""
    g = ['<g transform="translate(200,206) rotate(-16)">']
    for x in (-112, 112):
        g.append(f'<rect x="{x - 26}" y="34" width="52" height="16" rx="5" fill="#9aa3ad" {THIN}/>')
        for dx in (-26, 26):
            g.append(f'<ellipse cx="{x + dx}" cy="60" rx="18" ry="22" fill="#f6c453" {LINE}/>'
                     f'<circle cx="{x + dx}" cy="60" r="6" fill="#e0a83a"/>')
    g.append(f'<path d="M-180 -4 Q-182 30 -150 34 H150 Q182 30 180 -4" fill="#5d86ba" {LINE}/>')
    g.append(f'<path d="M-150 -46 H150 Q196 -46 196 -10 Q196 20 150 20 H-150 Q-196 20 -196 -10 Q-196 -46 -150 -46 Z" fill="#8fc3ea" {LINE}/>')
    g.append('<path d="M-150 -30 H120" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity=".7"/>')
    for sx, c in [(-90, "#f6c453"), (0, "#f48f9b"), (90, "#ffffff")]:
        g.append(f'<path transform="translate({sx},-12) scale(0.9)" d="M0 -20 l6 13 l14 1 l-11 9 l4 14 l-13 -8 l-13 8 l4 -14 l-11 -9 l14 -1 z" fill="{c}" {THIN}/>')
    g.append('</g>')
    return shadow(200, 300, 170, 14) + "".join(g) + sparkle(80, 100, 0.9) + sparkle(330, 110, 0.7, "#f9b7c6")


def seahorse():
    """海馬: an orange seahorse with a curled tail, among bubbles and seaweed."""
    weed = (_outlined("M330 372 Q300 320 336 270 Q366 226 334 180", "#7cc36c", 14)
            + _outlined("M60 372 Q84 320 60 280", "#8fd07d", 12))
    tail = _outlined("M232 250 Q250 330 196 340 Q156 344 158 308 Q162 282 192 290", "#f6a85a", 30)
    fin = (f'<path d="M262 160 Q306 172 300 222 Q284 214 264 210 Z" fill="#ffe08a" {THIN}/>'
           '<path d="M268 172 L292 190 M266 186 L294 206" stroke="#e8b04a" stroke-width="3"/>')
    body = f'<path d="M186 120 Q144 170 160 222 Q176 270 230 262 Q274 252 268 190 Q262 140 236 116 Z" fill="#f6a85a" {LINE}/>'
    belly = "".join(f'<path d="M{168 + i * 3} {170 + i * 18} q14 6 28 0" fill="none" stroke="#ffd1a0" stroke-width="5" stroke-linecap="round"/>' for i in range(4))
    snout = f'<path d="M180 96 L110 104 Q100 106 102 118 Q104 128 114 126 L184 120 Z" fill="#f6a85a" {LINE}/>'
    head = f'<circle cx="210" cy="100" r="42" fill="#f6a85a" {LINE}/>'
    crown = f'<path d="M196 62 l6 -22 l10 18 l10 -20 l6 26 Z" fill="#f6a85a" {THIN}/>'
    spines = "".join(f'<path d="M{x} {y} l12 -4 l-4 12 z" fill="#e98a3a"/>' for x, y in [(252, 136), (266, 168), (270, 202), (262, 236)])
    eye = (f'<circle cx="214" cy="94" r="10" fill="{EYE}"/><circle cx="217" cy="90" r="3.5" fill="#fff"/>'
           f'<ellipse cx="200" cy="116" rx="10" ry="6" fill="{BLUSH}" opacity=".8"/>')
    bubbles = _bubble(90, 90, 12) + _bubble(70, 140, 8) + _bubble(110, 180, 6) + _bubble(330, 80, 9)
    return weed + tail + fin + body + belly + snout + head + crown + spines + eye + bubbles


def pufferfish():
    """河豚: a round puffed-up pufferfish with spikes."""
    spikes = ""
    for a in range(0, 360, 24):
        r = math.radians(a)
        cx, cy = 186 + 118 * math.cos(r), 206 + 112 * math.sin(r)
        tx, ty = 186 + 146 * math.cos(r), 206 + 140 * math.sin(r)
        px, py = -math.sin(r) * 10, math.cos(r) * 10
        spikes += f'<path d="M{cx + px:.1f} {cy + py:.1f} L{tx:.1f} {ty:.1f} L{cx - px:.1f} {cy - py:.1f} Z" fill="#f2e2a6" {THIN}/>'
    tail = f'<path d="M296 206 L352 160 Q366 206 352 252 Z" fill="#f6c453" {LINE}/>'
    body = f'<ellipse cx="186" cy="206" rx="124" ry="118" fill="#f6d36b" {LINE}/>'
    belly = '<path d="M76 240 Q90 320 186 322 Q282 320 298 240 Q186 280 76 240 Z" fill="#fff6dc"/>'
    spots = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#c9a04a" opacity=".6"/>' for x, y, r in [(150, 120, 9), (210, 108, 7), (250, 140, 8), (120, 160, 6), (270, 190, 6)])
    fin = f'<path d="M232 226 q40 -6 42 30 q-30 4 -42 -30 z" fill="#f6c453" {THIN}/>'
    eyes = (f'<circle cx="112" cy="186" r="22" fill="#ffffff" {THIN}/><circle cx="106" cy="188" r="12" fill="{EYE}"/><circle cx="103" cy="183" r="4" fill="#fff"/>'
            f'<circle cx="182" cy="182" r="22" fill="#ffffff" {THIN}/><circle cx="176" cy="184" r="12" fill="{EYE}"/><circle cx="173" cy="179" r="4" fill="#fff"/>'
            f'<ellipse cx="96" cy="222" rx="12" ry="7" fill="{BLUSH}"/><ellipse cx="200" cy="218" rx="12" ry="7" fill="{BLUSH}"/>')
    mouth = f'<ellipse cx="140" cy="236" rx="12" ry="10" fill="#e97a7a" stroke="{EYE}" stroke-width="3.5"/>'
    bubbles = _bubble(70, 70, 10) + _bubble(96, 40, 6) + _bubble(340, 320, 9)
    return spikes + tail + body + belly + spots + fin + eyes + mouth + bubbles


def vase():
    """花瓶: a round blue-and-white porcelain vase with a few flowers in it."""
    stems = ('<path d="M200 130 Q190 80 150 58 M200 130 Q204 70 210 44 M200 130 Q220 86 262 66" fill="none" '
             'stroke="#6aa95f" stroke-width="6" stroke-linecap="round"/>'
             f'<path d="M174 92 q-30 -4 -34 16 q22 6 34 -16z" fill="#8fd07d" {THIN}/>'
             f'<path d="M226 96 q30 -8 36 12 q-22 8 -36 -12z" fill="#8fd07d" {THIN}/>')
    flowers = _flower(150, 58, 34, "#f48f9b") + _flower(210, 40, 30, "#ffd36b", "#f6a85a") + _flower(264, 66, 32, "#bcaef0")
    body = (f'<path d="M168 132 Q168 170 130 200 Q92 236 100 290 Q112 356 200 360 Q288 356 300 290 Q308 236 270 200 '
            f'Q232 170 232 132 Z" fill="#f4f8ff" {LINE}/>')
    rim = f'<ellipse cx="200" cy="132" rx="40" ry="12" fill="#dfe9f7" {LINE}/>'
    pattern = ('<path d="M134 214 Q200 236 266 214" fill="none" stroke="#3f6fb8" stroke-width="6"/>'
               '<path d="M108 320 Q200 346 292 320" fill="none" stroke="#3f6fb8" stroke-width="6"/>'
               '<path d="M118 334 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" fill="none" stroke="#3f6fb8" stroke-width="3.5"/>'
               + _flower(200, 270, 40, "#6f9ee0", "#3f6fb8")
               + '<path d="M140 270 q14 -16 28 0 M232 270 q14 -16 28 0" fill="none" stroke="#3f6fb8" stroke-width="4" stroke-linecap="round"/>'
               '<path d="M120 250 Q112 290 128 320" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".9"/>')
    return shadow(200, 362, 110, 10) + stems + flowers + body + pattern + rim


def bow():
    """蝴蝶結: a big pink ribbon bow with two tails."""
    tails = (f'<path d="M186 214 L122 340 L150 330 L164 360 L210 226 Z" fill="#f27aa6" {LINE}/>'
             f'<path d="M214 214 L278 340 L250 330 L236 360 L190 226 Z" fill="#f27aa6" {LINE}/>')
    loops = (f'<path d="M190 190 Q120 100 66 120 Q30 140 40 200 Q50 260 110 260 Q160 252 190 210 Z" fill="#f48fb1" {LINE}/>'
             f'<path d="M210 190 Q280 100 334 120 Q370 140 360 200 Q350 260 290 260 Q240 252 210 210 Z" fill="#f48fb1" {LINE}/>'
             '<path d="M180 196 Q120 150 80 168 M220 196 Q280 150 320 168" fill="none" stroke="#e0628f" stroke-width="5" stroke-linecap="round"/>'
             '<path d="M64 150 Q56 180 70 210 M336 150 Q344 180 330 210" fill="none" stroke="#ffd1e2" stroke-width="7" stroke-linecap="round"/>')
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#ffffff" opacity=".85"/>' for x, y in [(100, 160), (130, 220), (80, 220), (300, 160), (270, 220), (320, 220), (150, 300), (250, 300)])
    knot = (f'<rect x="174" y="176" width="52" height="56" rx="16" fill="#e0628f" {LINE}/>'
            '<path d="M186 190 v26" stroke="#ffb3cf" stroke-width="5" stroke-linecap="round"/>')
    return shadow(200, 366, 100, 8) + tails + loops + dots + knot + sparkle(70, 80, 0.9) + sparkle(330, 320, 0.8, "#f9b7c6")


ART = {
    "jelly": jelly,
    "spatula": spatula,
    "high-heels": high_heels,
    "cabinet": cabinet,
    "potstickers": potstickers,
    "wall-clock": wall_clock,
    "olive": olive,
    "hook": hook,
    "guzheng": guzheng,
    "lipstick": lipstick,
    "coffee": coffee,
    "bitter-melon": bitter_melon,
    "bbq": bbq,
    "pocket": pocket,
    "water-bottle": water_bottle,
    "textbook": textbook,
    "sky-lantern": sky_lantern,
    "pistachio": pistachio,
    "water-spinach": water_spinach,
    "rocket": rocket,
    "volcano": volcano,
    "peanut": peanut,
    "traffic-light": traffic_light,
    "red-envelope": red_envelope,
    "skateboard": skateboard,
    "seahorse": seahorse,
    "pufferfish": pufferfish,
    "vase": vase,
    "bow": bow,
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
