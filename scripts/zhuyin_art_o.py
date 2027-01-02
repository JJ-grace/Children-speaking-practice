#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part o.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_o.py                  # every picture in this part
    python3 scripts/zhuyin_art_o.py crab             # one picture
    python3 scripts/zhuyin_art_o.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


# ---------- ㄊ ----------

def tangyuan():
    """湯圓: a bowl of pink and white rice balls in sweet soup, with a spoon and steam."""
    out = [shadow(200, 352, 140, 10)]
    steam = "".join(f'<path d="M{x} 128 q-14 -20 0 -40 q14 -20 0 -40" fill="none" stroke="#e8d6c6" stroke-width="7" stroke-linecap="round"/>'
                    for x in (150, 200, 250))
    out.append(steam)
    out.append(f'<path d="M48 214 Q60 340 200 344 Q340 340 352 214 Z" fill="#9fd0ee" {LINE}/>')
    out.append('<path d="M70 262 q16 10 32 0 q16 -10 32 0 q16 10 32 0 q16 -10 32 0 q16 10 32 0 q16 -10 32 0 q16 10 32 0 q16 -10 32 0" '
               'fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".85"/>')
    out.append(f'<rect x="150" y="338" width="100" height="18" rx="6" fill="#86bfe3" {THIN}/>')
    out.append(f'<ellipse cx="200" cy="214" rx="152" ry="38" fill="#f7e3c4" {LINE}/>')
    out.append('<defs><clipPath id="ty-in"><path d="M0 0 H400 V214 H352 A152 38 0 0 1 48 214 H0 Z"/></clipPath></defs>')
    balls = [(130, 196, 34, "#ffffff"), (200, 186, 36, "#f9b7c6"), (270, 196, 34, "#ffffff"),
             (160, 222, 33, "#f9b7c6"), (240, 222, 33, "#ffffff")]
    g = []
    for x, y, r, c in balls:
        g.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" {LINE}/>'
                 f'<ellipse cx="{x - r * 0.35}" cy="{y - r * 0.4}" rx="{r * 0.28}" ry="{r * 0.18}" fill="#fff" opacity=".9"/>')
    out.append('<g clip-path="url(#ty-in)">' + "".join(g) + '</g>')
    out.append(face(200, 186, 0.75))
    # spoon
    out.append(f'<g transform="translate(318,190) rotate(-32)">'
               f'<rect x="-10" y="-120" width="20" height="100" rx="10" fill="#ffffff" {LINE}/>'
               f'<path d="M-30 -24 Q-30 20 0 22 Q30 20 30 -24 Z" fill="#ffffff" {LINE}/>'
               '<path d="M-2 -110 v76" stroke="#d6ecf8" stroke-width="5" stroke-linecap="round"/></g>')
    return "".join(out) + sparkle(62, 120, 0.8, "#f9b7c6") + sparkle(344, 300, 0.7)


def jump_rope():
    """跳繩: a bunny jumping over a skipping rope it holds by two handles."""
    out = [shadow(200, 356, 80, 8)]
    out.append(f'<path d="M116 182 C40 230 60 352 200 352 C340 352 360 230 262 186" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
               '<path d="M116 182 C40 230 60 352 200 352 C340 352 360 230 262 186" fill="none" stroke="#ec5b56" stroke-width="7" stroke-linecap="round"/>')
    out.append(pet("rabbit-jump", 200, 300, 262))
    for x, y, a in [(116, 182, -30), (262, 186, 30)]:
        out.append(f'<g transform="translate({x},{y}) rotate({a})">'
                   f'<rect x="-11" y="-40" width="22" height="50" rx="10" fill="#f6c453" {LINE}/>'
                   '<path d="M-3 -32 v26" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></g>')
    out.append(f'<path d="M40 318 q-14 -10 -18 -26 M360 318 q14 -10 18 -26 M58 344 h-28 M342 344 h28" fill="none" {THIN}/>')
    return "".join(out) + sparkle(330, 80, 0.8) + sparkle(70, 90, 0.7, "#f9b7c6")


def shopping_cart():
    """推車: a supermarket shopping cart with groceries in it."""
    out = [shadow(210, 356, 140, 9)]
    # groceries behind the front of the basket
    out.append(f'<rect x="230" y="74" width="54" height="90" rx="6" fill="#ffffff" {LINE}/>'
               f'<path d="M230 74 l10 -20 h34 l10 20 Z" fill="#8fc3ea" {THIN}/>'
               f'<rect x="230" y="100" width="54" height="28" fill="#8fc3ea" {THIN}/>')
    out.append(f'<path d="M150 150 C140 90 200 78 222 110 C232 128 226 150 220 156 Z" fill="#e8b86d" {LINE}/>'
               '<path d="M168 108 l14 14 M186 98 l14 14 M204 104 l10 10" stroke="#c48a3f" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<circle cx="300" cy="140" r="26" fill="#ec5b56" {LINE}/><path d="M300 114 q2 -12 12 -16" fill="none" {THIN}/>'
               '<ellipse cx="292" cy="132" rx="6" ry="4" fill="#fff" opacity=".8"/>')
    out.append(f'<path d="M262 124 q20 -50 0 -80 q24 20 14 80 Z" fill="#7cc36c" {THIN}/>')
    # basket
    basket = 'M96 144 H344 L318 262 H130 Z'
    out.append(f'<path d="{basket}" fill="#e9f5fc" opacity=".55"/>')
    grid = "".join(f'<path d="M{96 + i * 31} 144 L{130 + i * 23.5} 262" stroke="{INK}" stroke-width="3.5"/>' for i in range(1, 8))
    grid += "".join(f'<path d="M{96 + t * 34} {144 + t * 118} H{344 - t * 26}" stroke="{INK}" stroke-width="3.5"/>' for t in (0.25, 0.5, 0.75))
    out.append(grid)
    out.append(f'<path d="{basket}" fill="none" stroke="#5b93d3" stroke-width="9" stroke-linejoin="round"/>'
               f'<path d="{basket}" fill="none" {THIN}/>')
    # handle
    out.append(f'<path d="M96 144 L66 96" stroke="#5b93d3" stroke-width="10" stroke-linecap="round"/>'
               f'<rect x="38" y="80" width="48" height="22" rx="11" fill="#ec5b56" {LINE} transform="rotate(-30 62 91)"/>')
    # frame and wheels
    out.append(f'<path d="M130 262 L120 316 H320 L318 262" fill="none" stroke="#5b93d3" stroke-width="9" stroke-linejoin="round"/>')
    for x in (138, 300):
        out.append(f'<circle cx="{x}" cy="334" r="18" fill="#5a4436" {LINE}/><circle cx="{x}" cy="334" r="6" fill="#d9d2c8"/>')
    return "".join(out) + sparkle(360, 64, 0.8)


def ostrich():
    """鴕鳥: a tall ostrich with a fluffy black body, long pink neck and long legs."""
    out = [shadow(220, 360, 110, 9)]
    for x, a in [(196, 4), (246, -4)]:
        out.append(f'<path d="M{x} 236 L{x + a} 342" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
                   f'<path d="M{x} 236 L{x + a} 342" stroke="#f3b6a8" stroke-width="12" stroke-linecap="round"/>'
                   f'<path d="M{x + a - 6} 346 q14 -12 34 0 Z" fill="#f3b6a8" {THIN}/>'
                   f'<ellipse cx="{x}" cy="270" rx="14" ry="10" fill="#f3b6a8" {THIN}/>')
    body = ('M110 190 C110 130 190 120 250 128 C320 136 350 180 336 214 C320 252 250 262 200 256 '
            'C150 252 110 230 110 190 Z')
    out.append(f'<path d="{body}" fill="#4f4249" {LINE}/>')
    out.append(f'<path d="M300 150 C340 140 362 160 352 186 C344 170 330 168 318 176 C330 196 318 214 300 206 Z" fill="#ffffff" {THIN}/>')
    out.append(f'<path d="M180 150 C220 136 290 150 312 186 C280 176 236 178 200 196 C186 186 178 168 180 150 Z" fill="#6e6470" {THIN}/>')
    out.append('<path d="M210 214 q24 -8 48 0 M150 200 q20 -8 40 0" fill="none" stroke="#6e6470" stroke-width="5" stroke-linecap="round"/>')
    # neck
    out.append(f'<path d="M126 176 C112 130 110 96 118 70" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
               f'<path d="M126 176 C112 130 110 96 118 70" fill="none" stroke="#f3c1b4" stroke-width="22" stroke-linecap="round"/>')
    # head
    out.append(f'<ellipse cx="124" cy="62" rx="30" ry="26" fill="#f3c1b4" {LINE}/>'
               f'<path d="M98 66 Q70 70 58 80 Q74 86 102 80 Z" fill="#f6c453" {THIN}/>'
               f'<path d="M110 40 q-2 -16 8 -20 M122 38 q2 -16 12 -18" fill="none" {THIN}/>'
               f'<ellipse cx="122" cy="58" rx="8.5" ry="10" fill="{EYE}"/><circle cx="125" cy="54" r="3" fill="#fff"/>'
               f'<path d="M110 46 q12 -6 22 0" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>'
               f'<ellipse cx="138" cy="74" rx="8" ry="5" fill="{BLUSH}" opacity=".8"/>')
    return "".join(out) + sparkle(330, 70, 0.8) + sparkle(56, 230, 0.7, "#f9b7c6")


def tractor():
    """拖拉機: a red farm tractor with a huge back wheel, a little front wheel and a smoke pipe."""
    out = [shadow(200, 352, 160, 10)]
    out.append(f'<path d="M226 132 V70" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
               '<path d="M226 132 V70" stroke="#8d8790" stroke-width="10" stroke-linecap="round"/>')
    out.append(''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ece6e0" {THIN}/>' for x, y, r in [(236, 50, 12), (254, 36, 9), (270, 24, 7)]))
    # cab
    out.append(f'<path d="M80 110 H196 L210 220 H80 Z" fill="#f2f8fb" {LINE}/>'
               f'<path d="M96 126 H182 L192 200 H96 Z" fill="#bfe3f5" {THIN}/>'
               '<path d="M112 136 l-6 40" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".9"/>'
               f'<rect x="68" y="96" width="142" height="20" rx="8" fill="#ec5b56" {LINE}/>')
    # hood
    out.append(f'<path d="M196 160 H330 Q350 160 352 180 L356 262 H196 Z" fill="#ec5b56" {LINE}/>'
               '<path d="M300 180 v60 M314 180 v60 M328 180 v60" stroke="#c23f3b" stroke-width="5" stroke-linecap="round"/>'
               f'<circle cx="344" cy="198" r="9" fill="#fff6c8" {THIN}/>')
    out.append(f'<path d="M60 220 H232 V262 H60 Z" fill="#ec5b56" {LINE}/>')
    # wheels
    def wheel(cx, cy, r):
        lugs = "".join(f'<rect x="{cx - 9}" y="{cy - r - 8}" width="18" height="16" rx="4" fill="#4a4047" transform="rotate({a} {cx} {cy})"/>'
                       for a in range(0, 360, 30))
        return (lugs + f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#4a4047" {LINE}/>'
                f'<circle cx="{cx}" cy="{cy}" r="{r * 0.55}" fill="#f6c453" {LINE}/>'
                f'<circle cx="{cx}" cy="{cy}" r="{r * 0.18}" fill="#c48a3f" {THIN}/>')
    out.append(wheel(130, 272, 74))
    out.append(wheel(312, 302, 42))
    return "".join(out) + sparkle(352, 90, 0.8) + sparkle(46, 72, 0.7, "#8fc3ea")


def hair():
    """頭髮: the back of a child's head, all long shiny hair in a ponytail, being brushed."""
    out = [shadow(200, 366, 120, 9)]
    out.append(f'<path d="M96 372 C100 320 140 300 200 300 C260 300 300 320 304 372 Z" fill="#f7a6c0" {LINE}/>')
    out.append(f'<rect x="176" y="268" width="48" height="44" rx="14" fill="{SKIN}" {THIN}/>')
    for side in (-1, 1):
        out.append(f'<ellipse cx="{200 + side * 92}" cy="196" rx="18" ry="26" fill="{SKIN}" {LINE}/>')
    hairc = "#7a5034"
    out.append(f'<ellipse cx="200" cy="176" rx="96" ry="104" fill="{hairc}" {LINE}/>')
    # ponytail
    out.append(f'<path d="M188 168 C150 210 160 280 196 330 C206 344 226 344 222 322 C214 278 250 230 222 170 Z" fill="{hairc}" {LINE}/>')
    out.append('<path d="M196 200 C186 240 192 280 206 318" fill="none" stroke="#a87553" stroke-width="7" stroke-linecap="round"/>')
    out.append('<path d="M140 110 C160 82 190 74 206 74 M126 150 C130 116 150 100 170 92 M250 92 C276 108 290 140 286 176" '
               'fill="none" stroke="#a87553" stroke-width="7" stroke-linecap="round"/>')
    out.append('<path d="M150 100 C170 86 196 82 214 86" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>')
    out.append(f'<rect x="180" y="156" width="44" height="26" rx="12" fill="#f48f9b" {LINE}/>'
               '<circle cx="190" cy="169" r="4" fill="#fff" opacity=".9"/><circle cx="214" cy="169" r="4" fill="#fff" opacity=".9"/>')
    # brush
    out.append(f'<g transform="translate(300,250) rotate(-30)">'
               f'<rect x="-10" y="0" width="20" height="86" rx="10" fill="#8fc3ea" {LINE}/>'
               f'<rect x="-34" y="-58" width="68" height="62" rx="20" fill="#8fc3ea" {LINE}/>'
               + "".join(f'<path d="M{x} -58 v-14" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>' for x in (-22, -11, 0, 11, 22))
               + '</g>')
    return "".join(out) + sparkle(64, 80, 0.8) + sparkle(340, 76, 0.7, "#f9b7c6") + sparkle(250, 120, 0.5, "#ffffff")


def _flower5(cx, cy, r, petal, deep, rot=0):
    out = []
    for k in range(5):
        a = rot + k * 72
        out.append(f'<path transform="translate({cx},{cy}) rotate({a})" d="M0 0 C{-r * 0.55} {-r * 0.3} {-r * 0.6} {-r * 0.95} 0 {-r} '
                   f'C{r * 0.6} {-r * 0.95} {r * 0.55} {-r * 0.3} 0 0 Z" fill="{petal}" {THIN}/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{r * 0.28}" fill="{deep}"/>')
    for k in range(9):
        a = math.radians(k * 40 + rot)
        x2, y2 = cx + math.cos(a) * r * 0.5, cy + math.sin(a) * r * 0.5
        out.append(f'<path d="M{cx} {cy} L{x2:.1f} {y2:.1f}" stroke="#e0567a" stroke-width="2.5"/>'
                   f'<circle cx="{x2:.1f}" cy="{y2:.1f}" r="{r * 0.06 + 1.5:.1f}" fill="#f6c453"/>')
    return "".join(out)


def peach_blossom():
    """桃花: a peach branch with big deep-pink five-petal blossoms and fresh green leaves."""
    out = []
    out.append(f'<path d="M40 360 C110 300 170 250 250 190 C290 160 320 120 350 60" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
               f'<path d="M40 360 C110 300 170 250 250 190 C290 160 320 120 350 60" fill="none" stroke="#9b6a4d" stroke-width="14" stroke-linecap="round"/>'
               f'<path d="M170 252 C150 210 140 170 120 140" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
               f'<path d="M170 252 C150 210 140 170 120 140" fill="none" stroke="#9b6a4d" stroke-width="7" stroke-linecap="round"/>')
    for x, y, a in [(250, 196, -60), (300, 140, 40), (128, 150, -110), (96, 322, 30), (330, 100, -40)]:
        out.append(f'<path transform="translate({x},{y}) rotate({a})" d="M0 0 C14 -14 16 -44 0 -64 C-16 -44 -14 -14 0 0 Z" fill="#8fd07d" {THIN}/>'
                   f'<path transform="translate({x},{y}) rotate({a})" d="M0 -4 V-54" stroke="#5fa95a" stroke-width="2.5"/>')
    out.append(_flower5(196, 236, 72, "#f58fb0", "#e0567a", 10))
    out.append(_flower5(110, 120, 46, "#f7a6c2", "#e0567a", -20))
    out.append(_flower5(300, 196, 50, "#f58fb0", "#e0567a", 30))
    out.append(_flower5(330, 62, 34, "#f7a6c2", "#e0567a", 0))
    # buds
    for x, y in [(70, 330), (260, 110)]:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="12" ry="16" fill="#f06e98" {THIN}/>')
    return "".join(out) + sparkle(60, 230, 0.7) + sparkle(352, 300, 0.8, "#f9b7c6")


def chinese_checkers():
    """跳棋: a round pale board with a six-pointed star, each point and the one across from it in one colour, glass
    marbles filling three of the points, and a red marble hopping over a yellow one in the middle."""
    cx, cy, s = 200, 196, 31
    h = s * math.sqrt(3) / 2

    def at(col, row):
        """A hole: row counts down from the middle line, col is in hole widths from the middle."""
        return cx + col * s, cy + row * h

    def glass(x, y, c, dark, r=13.5):
        return (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}" stroke="{dark}" stroke-width="3.5"/>'
                f'<circle cx="{x - r * 0.32:.1f}" cy="{y - r * 0.36:.1f}" r="{r * 0.3:.1f}" fill="#fff" opacity=".95"/>')
    red, yellow, green = ("#f2564f", "#a8322e"), ("#ffc93c", "#b97a12"), ("#4fb562", "#2c7540")
    pale = {red: "#f9b4ae", yellow: "#ffe39a", green: "#b4e0b4"}
    out = [shadow(200, 378, 150, 10),
           f'<circle cx="{cx}" cy="{cy + 9}" r="184" fill="#d9a877" {LINE}/>',
           f'<circle cx="{cx}" cy="{cy}" r="184" fill="#fbe9c6" {LINE}/>',
           f'<circle cx="{cx}" cy="{cy}" r="172" fill="none" stroke="#edd09a" stroke-width="5"/>']
    # the star: a white middle and six points, drawn as turned copies of the top one
    inner, outer = 5.75 * s / math.sqrt(3), 5.75 * s
    corner = [(cx + inner * math.sin(math.radians(a)), cy - inner * math.cos(math.radians(a))) for a in range(30, 390, 60)]
    out.append('<polygon points="' + " ".join(f"{x:.1f},{y:.1f}" for x, y in corner) + f'" fill="#fffdf5" {THIN}/>')
    turn = [red, green, yellow, red, green, yellow]
    for i, a in enumerate(range(0, 360, 60)):
        (x1, y1), (x2, y2) = corner[i - 1], corner[i]
        tip = (cx + outer * math.sin(math.radians(a)), cy - outer * math.cos(math.radians(a)))
        out.append(f'<polygon points="{x1:.1f},{y1:.1f} {tip[0]:.1f},{tip[1]:.1f} {x2:.1f},{y2:.1f}" fill="{pale[turn[i]]}" {THIN}/>')

    def point(a):
        """The six holes of the point at angle a."""
        rad = math.radians(a)
        for row, n in ((6, 1), (5, 2), (4, 3)):
            for k in range(n):
                x, y = (k - (n - 1) / 2) * s, -row * h + 5
                yield cx + x * math.cos(rad) - y * math.sin(rad), cy + x * math.sin(rad) + y * math.cos(rad)
    for i, a in enumerate(range(0, 360, 60)):
        for x, y in point(a):
            out.append(glass(x, y, *turn[i]) if a in (0, 120, 240) else f'<circle cx="{x:.1f}" cy="{y:.1f}" r="7" fill="#8a6a55" opacity=".55"/>')
    # the middle: holes, and the hop
    for row in range(-3, 4):
        n = 7 - abs(row)
        for k in range(n):
            x, y = at(k - (n - 1) / 2, row)
            out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5.5" fill="#e6d6b8"/>')
    (x0, y0), (x1, y1), (x2, y2) = at(-1.6, 2), at(0, 2), at(1.6, 2)
    out.append(f'<path d="M{x0:.1f} {y0 - 6:.1f} C{x0 + 8:.1f} {y0 - 120:.1f} {x2 - 8:.1f} {y0 - 120:.1f} {x2:.1f} {y2 - 16:.1f}" fill="none" stroke="#f2564f" stroke-width="8" stroke-linecap="round"/>'
               f'<path d="M{x2 - 19:.1f} {y2 - 28:.1f} L{x2 + 1:.1f} {y2 - 8:.1f} L{x2 + 15:.1f} {y2 - 32:.1f}" fill="none" stroke="#f2564f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(glass(x1, y1, *yellow, r=16) + glass(x1, y0 - 92, *red, r=18))
    return "".join(out)


# ---------- ㄋ ----------

def bird_nest():
    """鳥巢: a round twig nest sitting in a tree fork, holding three blue speckled eggs."""
    out = []
    out.append(f'<path d="M30 300 C120 290 200 300 370 270" fill="none" stroke="{INK}" stroke-width="24" stroke-linecap="round"/>'
               f'<path d="M30 300 C120 290 200 300 370 270" fill="none" stroke="#9b6a4d" stroke-width="15" stroke-linecap="round"/>')
    for x, y, a in [(70, 290, -130), (340, 268, 60), (310, 280, 140)]:
        out.append(f'<path transform="translate({x},{y}) rotate({a})" d="M0 0 C16 -16 18 -48 0 -70 C-18 -48 -16 -16 0 0 Z" fill="#8fd07d" {THIN}/>')
    # back rim
    out.append(f'<ellipse cx="200" cy="188" rx="140" ry="40" fill="#8a5a3c" {LINE}/>')
    for x, y, c in [(156, 176, "#a9d8f0"), (244, 176, "#a9d8f0"), (200, 192, "#c4e6f5")]:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="34" ry="42" fill="{c}" {LINE}/>'
                   f'<ellipse cx="{x - 10}" cy="{y - 16}" rx="8" ry="11" fill="#fff" opacity=".85"/>'
                   + "".join(f'<circle cx="{x + dx}" cy="{y + dy}" r="3.5" fill="#6f9fbf"/>' for dx, dy in [(12, -6), (-6, 8), (14, 16), (2, -22)]))
    out.append(face(200, 192, 0.6))
    # front of nest
    out.append(f'<path d="M60 190 C66 280 130 300 200 300 C270 300 334 280 340 190 C300 230 100 230 60 190 Z" fill="#c48a5a" {LINE}/>')
    twigs = ['M70 214 C130 250 260 250 330 210', 'M86 246 C150 276 250 276 316 244', 'M110 274 C160 292 240 292 290 272',
             'M64 196 L110 236', 'M330 196 L292 240', 'M140 228 L170 290', 'M262 228 L232 292', 'M200 236 L204 296']
    out.append("".join(f'<path d="{d}" fill="none" stroke="#8a5a3c" stroke-width="6" stroke-linecap="round"/>' for d in twigs))
    out.append('<path d="M96 218 C140 240 180 244 220 242" fill="none" stroke="#e0b07e" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="M56 186 C40 170 36 160 52 156 M346 184 C366 170 368 158 352 154 M66 200 l-22 6 M336 198 l22 6" fill="none" stroke="#8a5a3c" stroke-width="6" stroke-linecap="round"/>')
    return "".join(out) + sparkle(64, 80, 0.8) + sparkle(340, 96, 0.7, "#f9b7c6")


def birdcage():
    """鳥籠: a round-topped birdcage with a hook, a swing perch and a little yellow bird inside."""
    out = [shadow(200, 362, 120, 9)]
    out.append(f'<path d="M200 42 V60" {LINE}/><circle cx="200" cy="32" r="14" fill="none" {LINE}/>')
    out.append(f'<path d="M86 330 V170 C86 70 314 70 314 170 V330 Z" fill="#fff8ec" opacity=".7"/>')
    # perch and bird
    out.append(f'<path d="M150 150 V230 M250 150 V230" stroke="{INK}" stroke-width="3"/>'
               f'<rect x="140" y="226" width="120" height="12" rx="6" fill="#c48a5a" {THIN}/>')
    out.append(f'<ellipse cx="200" cy="196" rx="38" ry="34" fill="#f6d55c" {LINE}/>'
               f'<path d="M226 196 q30 -6 40 14 q-24 6 -40 -4 Z" fill="#f6d55c" {THIN}/>'
               f'<path d="M180 200 q16 14 34 4" fill="none" {THIN}/>'
               f'<path d="M160 190 l-16 6 l16 6 Z" fill="#f39a4e" {THIN}/>'
               f'<ellipse cx="178" cy="182" rx="6" ry="7" fill="{EYE}"/><circle cx="180" cy="179" r="2.2" fill="#fff"/>'
               f'<ellipse cx="186" cy="204" rx="7" ry="4.5" fill="{BLUSH}" opacity=".8"/>'
               f'<path d="M196 230 v-6 M210 230 v-6" stroke="#f39a4e" stroke-width="4" stroke-linecap="round"/>')
    # bars
    bars = "".join(f'<path d="M{x} 330 V{170 - (1 - ((x - 200) / 114) ** 2) ** 0.5 * 80 + 8:.1f}" stroke="#d9a440" stroke-width="5" stroke-linecap="round"/>'
                   for x in (110, 134, 158, 182, 218, 242, 266, 290))
    out.append(bars)
    out.append(f'<path d="M86 330 V170 C86 70 314 70 314 170 V330" fill="none" stroke="{INK}" stroke-width="13" stroke-linejoin="round"/>'
               f'<path d="M86 330 V170 C86 70 314 70 314 170 V330" fill="none" stroke="#f2c14e" stroke-width="7" stroke-linejoin="round"/>'
               f'<path d="M200 66 V180" stroke="#d9a440" stroke-width="5"/>')
    out.append(f'<rect x="88" y="252" width="224" height="10" rx="5" fill="#f2c14e" {THIN}/>')
    out.append(f'<rect x="70" y="326" width="260" height="30" rx="10" fill="#e46b6b" {LINE}/>'
               '<path d="M90 336 h150" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>')
    return "".join(out) + sparkle(56, 80, 0.8) + sparkle(352, 110, 0.7, "#f9b7c6")


def nian_gao():
    """年糕: a glossy round brown-sugar sticky rice cake on a banana leaf, a slice lifted by chopsticks stretching sticky strands."""
    out = [shadow(200, 352, 160, 9)]
    out.append(f'<path d="M24 300 C80 250 320 250 376 300 C320 350 80 350 24 300 Z" fill="#7cc36c" {LINE}/>'
               '<path d="M40 300 H360" stroke="#5fa95a" stroke-width="4"/>'
               + "".join(f'<path d="M{x} 300 l-16 -26 M{x} 300 l-16 26" stroke="#5fa95a" stroke-width="3"/>' for x in (100, 160, 220, 280, 340)))
    # cake with a gap at the front right
    out.append(f'<path d="M66 220 V286 C66 316 286 316 300 300 L306 220 Z" fill="#8b4a2b" {LINE}/>'
               f'<ellipse cx="186" cy="220" rx="120" ry="40" fill="#a65a33" {LINE}/>'
               '<path d="M96 214 q46 -22 110 -18" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>'
               '<path d="M86 236 v40" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".35"/>')
    out.append(f'<ellipse cx="186" cy="214" rx="18" ry="12" fill="#c23f3b" {THIN}/><ellipse cx="181" cy="210" rx="5" ry="3" fill="#fff" opacity=".7"/>'
               f'<ellipse cx="136" cy="226" rx="12" ry="8" fill="#c23f3b" {THIN}/><ellipse cx="236" cy="226" rx="12" ry="8" fill="#c23f3b" {THIN}/>')
    out.append(face(186, 264, 0.85))
    # lifted slice with sticky strands
    out.append('<path d="M286 236 C292 200 300 170 300 140 M300 236 C306 200 312 172 316 146" fill="none" stroke="#a65a33" stroke-width="5" stroke-linecap="round"/>'
               '<path d="M292 238 C298 206 304 180 306 150" fill="none" stroke="#c27a4c" stroke-width="3" stroke-linecap="round"/>')
    out.append(f'<g transform="translate(310,128) rotate(-10)">'
               f'<path d="M-40 -22 H40 V16 Q40 26 30 26 H-30 Q-40 26 -40 16 Z" fill="#8b4a2b" {LINE}/>'
               f'<path d="M-40 -22 L-30 -34 H50 L40 -22 Z" fill="#a65a33" {THIN}/>'
               '<path d="M-30 -10 h34" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/></g>')
    out.append(f'<path d="M230 40 L360 150 M250 30 L372 136" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
               '<path d="M230 40 L360 150 M250 30 L372 136" stroke="#e8c095" stroke-width="6" stroke-linecap="round"/>')
    return "".join(out) + sparkle(60, 90, 0.8) + sparkle(130, 150, 0.6, "#f9b7c6")


def steak():
    """牛排: a sizzling steak on a black hot plate on a wooden board, with a fried egg and noodles."""
    out = [shadow(200, 340, 170, 10)]
    out.append(f'<ellipse cx="200" cy="268" rx="180" ry="76" fill="#d9a877" {LINE}/>')
    out.append(f'<ellipse cx="200" cy="250" rx="160" ry="74" fill="#4a4047" {LINE}/>'
               '<ellipse cx="200" cy="246" rx="140" ry="60" fill="#5d545b"/>')
    # noodles
    out.append("".join(f'<path d="M{70 + i * 9} 230 q10 18 -2 36 q-10 18 4 34" fill="none" stroke="#f4d27a" stroke-width="6" stroke-linecap="round"/>'
                       for i in range(6)))
    # steak
    out.append(f'<path d="M140 212 C150 170 230 160 276 186 C316 206 318 254 290 276 C250 300 180 300 150 278 C128 262 132 236 140 212 Z" fill="#a0522d" {LINE}/>'
               '<path d="M160 214 C170 190 220 182 260 196" fill="none" stroke="#f3d9b5" stroke-width="7" stroke-linecap="round"/>'
               + "".join(f'<path d="M{x} 210 l40 60" stroke="#6b3418" stroke-width="7" stroke-linecap="round"/>' for x in (176, 210, 244)))
    # egg
    out.append(f'<path d="M262 250 C258 226 290 214 316 222 C346 230 352 262 330 276 C310 292 268 284 262 250 Z" fill="#ffffff" {LINE}/>'
               f'<circle cx="306" cy="252" r="18" fill="#f6b73c" {THIN}/><circle cx="300" cy="246" r="5" fill="#fff" opacity=".8"/>')
    # broccoli
    out.append(f'<rect x="96" y="250" width="14" height="30" rx="5" fill="#9ccf7c" {THIN}/>'
               f'<path d="M80 254 C70 234 92 220 104 230 C114 218 136 230 126 252 Z" fill="#5fae52" {THIN}/>')
    # sizzle steam
    out.append("".join(f'<path d="M{x} 150 q-14 -22 0 -44 q14 -22 0 -44" fill="none" stroke="#e8d6c6" stroke-width="7" stroke-linecap="round"/>'
                       for x in (150, 210, 270)))
    out.append(f'<path d="M64 200 l-20 -10 M60 222 l-24 2 M340 196 l20 -12 M344 220 l24 0" fill="none" {THIN}/>')
    return "".join(out) + sparkle(340, 70, 0.8)


def clay():
    """黏土: colourful modelling clay: rolled snakes, balls, a star cut-out and an open tub."""
    out = [shadow(200, 352, 160, 10)]
    # tub
    out.append(f'<path d="M50 140 L62 250 Q100 266 138 250 L150 140 Z" fill="#8fc3ea" {LINE}/>'
               f'<ellipse cx="100" cy="140" rx="50" ry="16" fill="#f58fb0" {LINE}/>'
               '<path d="M68 136 q14 -14 34 -8 q18 -10 30 6" fill="#f9b7c6" stroke="#8a6a55" stroke-width="3"/>'
               '<path d="M74 170 v56" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>')
    out.append(f'<ellipse cx="128" cy="92" rx="48" ry="14" fill="#5b93d3" {LINE} transform="rotate(-24 128 92)"/>')
    # big lump with a star pressed in
    out.append(f'<path d="M176 230 C170 168 240 146 296 164 C346 180 352 240 324 262 C290 284 196 280 176 230 Z" fill="#f6d55c" {LINE}/>'
               '<path d="M206 196 q20 -24 60 -20" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>'
               f'<path d="M262 196 l8 16 l18 2 l-13 12 l4 18 l-17 -9 l-17 9 l4 -18 l-13 -12 l18 -2 Z" fill="#e8bd3c" {THIN}/>')
    out.append(face(222, 232, 0.7))
    # snakes
    for d, c in [('M60 300 C110 270 150 330 200 300 C240 276 270 320 300 300', "#7cc36c"),
                 ('M110 336 C150 316 190 350 240 330 C270 318 300 340 330 330', "#ec5b56")]:
        out.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
                   f'<path d="{d}" fill="none" stroke="{c}" stroke-width="18" stroke-linecap="round"/>')
    # balls
    for x, y, r, c in [(340, 120, 22, "#b18be0"), (300, 96, 16, "#f39a4e"), (360, 300, 18, "#5b93d3")]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" {LINE}/><circle cx="{x - r * 0.35}" cy="{y - r * 0.35}" r="{r * 0.25}" fill="#fff" opacity=".8"/>')
    return "".join(out) + sparkle(220, 70, 0.8)


def farmer():
    """農夫: a smiling farmer in a woven bamboo hat with a towel round his neck, holding a hoe by his vegetables."""
    out = [shadow(190, 368, 100, 9)]
    # hoe behind
    out.append(f'<path d="M300 60 L276 360" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
               '<path d="M300 60 L276 360" stroke="#c48a5a" stroke-width="9" stroke-linecap="round"/>'
               f'<path d="M290 54 L344 62 L340 100 L296 84 Z" fill="#b9c9d8" {LINE}/>')
    # legs
    for x in (166, 214):
        out.append(f'<rect x="{x - 15}" y="286" width="30" height="64" rx="8" fill="#5b93d3" {THIN}/>'
                   f'<rect x="{x - 15}" y="330" width="30" height="16" fill="{SKIN}" {THIN}/>'
                   f'<path d="M{x - 20} 366 Q{x - 20} 346 {x} 346 Q{x + 20} 346 {x + 20} 366 Z" fill="#4a4047" {THIN}/>')
    # body
    out.append(f'<path d="M140 200 Q190 188 240 200 L250 294 H130 Z" fill="#7cb5d8" {LINE}/>'
               '<path d="M190 206 V290" stroke="#5b93d3" stroke-width="4"/>'
               f'<circle cx="190" cy="230" r="4" fill="#fff"/><circle cx="190" cy="258" r="4" fill="#fff"/>')
    # arms: right hand on hoe
    out.append(f'<path d="M150 210 Q118 250 126 288" fill="none" stroke="{INK}" stroke-width="28" stroke-linecap="round"/>'
               '<path d="M150 210 Q118 250 126 288" fill="none" stroke="#7cb5d8" stroke-width="20" stroke-linecap="round"/>'
               f'<circle cx="126" cy="292" r="14" fill="{SKIN}" {THIN}/>')
    out.append(f'<path d="M232 210 Q268 220 284 196" fill="none" stroke="{INK}" stroke-width="28" stroke-linecap="round"/>'
               '<path d="M232 210 Q268 220 284 196" fill="none" stroke="#7cb5d8" stroke-width="20" stroke-linecap="round"/>'
               f'<circle cx="288" cy="190" r="15" fill="{SKIN}" {THIN}/>')
    # towel
    out.append(f'<path d="M156 196 Q190 222 224 196 L230 206 Q190 238 150 206 Z" fill="#ffffff" {THIN}/>'
               f'<path d="M214 210 L222 262 L240 258 L228 204 Z" fill="#ffffff" {THIN}/>')
    # head
    out.append(f'<rect x="176" y="172" width="28" height="26" rx="8" fill="{SKIN}" {THIN}/>')
    out.append(f'<ellipse cx="190" cy="140" rx="54" ry="50" fill="{SKIN}" {LINE}/>')
    out.append(face(190, 148, 0.85, eye_gap=21))
    # conical hat
    out.append(f'<path d="M76 118 L190 40 L304 118 Q190 136 76 118 Z" fill="#f2d48c" {LINE}/>'
               '<path d="M190 40 L150 124 M190 40 L230 124 M190 40 L112 120 M190 40 L268 120 M190 40 V128" stroke="#d9b060" stroke-width="3.5"/>')
    # vegetables
    for x in (56, 92):
        out.append(f'<path d="M{x} 352 q-18 -40 -6 -60 q14 20 6 60 M{x} 352 q18 -40 6 -64 q-14 20 -6 64" fill="#7cc36c" {THIN}/>'
                   f'<ellipse cx="{x}" cy="352" rx="20" ry="7" fill="#a8683f" {THIN}/>')
    return "".join(out) + sparkle(352, 180, 0.7) + sparkle(48, 70, 0.8, "#f9b7c6")


def butter():
    """奶油: a pale-yellow block of butter on a dish, a curl of butter on a knife and its paper wrapper."""
    out = [shadow(200, 330, 170, 9)]
    out.append(f'<path d="M40 240 C60 310 340 310 360 240 Z" fill="#e9f5fc" {LINE}/>'
               f'<ellipse cx="200" cy="240" rx="160" ry="44" fill="#f4fbff" {LINE}/>')
    # wrapper
    out.append(f'<path d="M70 236 L120 196 L330 196 L350 236 Q300 262 220 266 Q120 262 70 236 Z" fill="#ffffff" {THIN}/>'
               '<path d="M90 236 h220" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round" stroke-dasharray="14 10"/>')
    # block
    out.append(f'<path d="M100 170 L150 130 H300 L260 170 Z" fill="#fff3b0" {LINE}/>'
               f'<path d="M100 170 H260 V236 H100 Z" fill="#ffe680" {LINE}/>'
               f'<path d="M260 170 L300 130 V196 L260 236 Z" fill="#f6d55c" {LINE}/>'
               '<path d="M118 186 h70" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>')
    out.append(face(180, 202, 0.8))
    # knife with a curl
    out.append(f'<g transform="translate(300,110) rotate(-28)">'
               f'<rect x="-90" y="-12" width="70" height="24" rx="10" fill="#c48a5a" {LINE}/>'
               f'<path d="M-22 -10 H70 Q90 -8 92 4 Q60 12 -22 10 Z" fill="#dfe6ee" {LINE}/>'
               f'<path d="M20 -10 C14 -40 60 -44 58 -14 C46 -30 30 -26 34 -12 Z" fill="#ffe680" {THIN}/>'
               '</g>')
    return "".join(out) + sparkle(60, 100, 0.8) + sparkle(352, 300, 0.7, "#f9b7c6")


def horn():
    """牛角: two big curved cream horns with dark tips on top of a brown cow's head (close up)."""
    out = [shadow(200, 366, 130, 9)]
    for side in (-1, 1):
        def X(v):
            return 200 + side * v
        d = (f'M{X(36)} 258 C{X(70)} 230 {X(150)} 230 {X(160)} 150 C{X(164)} 110 {X(150)} 76 {X(130)} 56 '
             f'C{X(126)} 96 {X(120)} 150 {X(96)} 176 C{X(80)} 192 {X(40)} 200 {X(10)} 236 Z')
        out.append(f'<path d="{d}" fill="#fbefd6" {LINE}/>')
        out.append(f'<path d="M{X(160)} 150 C{X(164)} 110 {X(150)} 76 {X(130)} 56 C{X(128)} 80 {X(126)} 110 {X(122)} 130 Z" fill="#8a6a55"/>')
        out.append(f'<path d="M{X(160)} 150 C{X(164)} 110 {X(150)} 76 {X(130)} 56" fill="none" {LINE}/>')
        for k, (a, b) in enumerate([(52, 236), (84, 222), (112, 204)]):
            out.append(f'<path d="M{X(a - 10)} {b - 8} q{side * 10} 6 {side * 18} 22" fill="none" stroke="#e4cfa8" stroke-width="5" stroke-linecap="round"/>')
        out.append(f'<path d="M{X(120)} 196 q{side * 26} -20 {side * 30} -64" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".85"/>')
    # head
    out.append(f'<ellipse cx="92" cy="282" rx="42" ry="20" fill="#c48a5a" {LINE} transform="rotate(24 92 282)"/>'
               f'<ellipse cx="308" cy="282" rx="42" ry="20" fill="#c48a5a" {LINE} transform="rotate(-24 308 282)"/>')
    out.append(f'<path d="M110 372 C100 300 130 236 200 236 C270 236 300 300 290 372 Z" fill="#c48a5a" {LINE}/>'
               '<path d="M170 250 q30 -14 60 0 q-14 20 -30 12 q-16 8 -30 -12 Z" fill="#f2efe8"/>')
    out.append(f'<ellipse cx="166" cy="316" rx="8" ry="10" fill="{EYE}"/><ellipse cx="234" cy="316" rx="8" ry="10" fill="{EYE}"/>'
               '<circle cx="169" cy="312" r="3" fill="#fff"/><circle cx="237" cy="312" r="3" fill="#fff"/>'
               f'<ellipse cx="148" cy="340" rx="11" ry="6" fill="{BLUSH}" opacity=".7"/><ellipse cx="252" cy="340" rx="11" ry="6" fill="{BLUSH}" opacity=".7"/>')
    return "".join(out) + sparkle(200, 110, 1.1) + sparkle(200, 190, 0.6, "#f9b7c6")


def mud():
    """泥巴: a flat wet mud puddle in the grass, splashing outwards, and two muddy shoe prints walking away from it."""
    out = [f'<path d="M10 250 Q14 176 130 166 Q260 146 350 182 Q398 206 390 284 Q380 372 200 376 Q12 372 10 250 Z" fill="#b7dea0" stroke="#8fc27a" stroke-width="5"/>']
    for x, y, s in [(56, 190, 0.9), (334, 196, 0.9), (60, 340, 0.9), (352, 336, 0.8)]:
        out.append(f'<path transform="translate({x},{y}) scale({s})" d="M-24 10 Q-22 -14 -32 -26 Q-12 -18 -8 2 Q-8 -24 2 -38 Q8 -18 8 2 Q14 -16 30 -22 Q20 -8 22 10 Z" fill="#7cc36c" {THIN}/>')
    out.append(f'<path d="M36 236 C30 206 84 206 112 198 C150 182 214 190 242 196 C290 192 342 208 332 234 C342 256 296 262 268 262 C232 280 176 268 146 272 C98 280 32 266 36 236 Z" fill="#7d4f34" {LINE}/>'
               '<path d="M66 232 C80 216 110 222 132 212" fill="none" stroke="#a87553" stroke-width="8" stroke-linecap="round"/>'
               '<path d="M96 250 C130 262 180 248 214 252 M224 222 C250 214 286 216 304 228" fill="none" stroke="#5c3523" stroke-width="7" stroke-linecap="round"/>')
    # one ring where something plopped in, and the splash flying away from it
    out.append(f'<ellipse cx="182" cy="226" rx="46" ry="14" fill="none" stroke="#a87553" stroke-width="6"/>')
    out.append(f'<path d="M150 222 C146 196 132 176 112 162 C138 162 156 176 166 194 C166 164 162 142 152 120 C178 136 190 160 192 190 C202 164 216 146 238 134 C230 156 222 176 220 196 C232 184 246 178 262 176 '
               f'C244 192 228 206 216 224 C198 234 168 234 150 222 Z" fill="#8f5e40" {LINE}/>')
    for x, y, a, r in [(84, 148, -48, 13), (136, 96, -18, 12), (196, 78, 4, 14), (256, 108, 26, 12), (296, 152, 52, 12)]:
        out.append(f'<path transform="translate({x},{y}) rotate({a + 180})" d="M0 {-r * 1.9} C{r} {-r * 0.4} {r} {r} 0 {r} C{-r} {r} {-r} {-r * 0.4} 0 {-r * 1.9} Z" fill="#8f5e40" {THIN}/>')
    for x, y, a in [(150, 326, 78), (254, 306, 70)]:
        out.append(f'<g transform="translate({x},{y}) rotate({a}) scale(.8)" fill="#8f5e40">'
                   f'<path d="M-24 -14 C-26 -44 26 -44 24 -14 C24 0 20 10 17 16 H-17 C-20 10 -24 0 -24 -14 Z M-16 26 H16 C18 52 -18 52 -16 26 Z"/>'
                   '<path d="M-16 -18 H16 M-18 -4 H18 M-10 38 H10" stroke="#b7dea0" stroke-width="6" stroke-linecap="round"/></g>')
    return "".join(out)


def milk_tea():
    """奶茶: a glass mug of creamy milk tea with milk swirling in, ice cubes and a jug pouring milk."""
    out = [shadow(190, 360, 120, 9)]
    # jug pouring
    out.append(f'<g transform="translate(296,92) rotate(-38)">'
               f'<path d="M-36 -50 H36 V40 Q36 56 20 56 H-20 Q-36 56 -36 40 Z" fill="#ffffff" {LINE}/>'
               f'<path d="M36 -30 q30 0 30 30 q0 30 -30 30" fill="none" {LINE}/>'
               f'<path d="M-36 -50 L-52 -62 L-30 -54 Z" fill="#ffffff" {LINE}/>'
               '<path d="M-20 -30 v50" stroke="#e9f5fc" stroke-width="7" stroke-linecap="round"/></g>')
    out.append('<path d="M238 66 C220 90 214 120 214 150" fill="none" stroke="#ffffff" stroke-width="14" stroke-linecap="round"/>'
               f'<path d="M238 66 C220 90 214 120 214 150" fill="none" stroke="{INK}" stroke-width="3" stroke-dasharray="0" opacity=".0"/>')
    # glass mug
    out.append(f'<path d="M264 196 q50 0 50 50 q0 50 -50 50" fill="none" stroke="{INK}" stroke-width="22"/>'
               '<path d="M264 196 q50 0 50 50 q0 50 -50 50" fill="none" stroke="#eef7fb" stroke-width="13"/>')
    out.append(f'<path d="M96 140 L110 336 Q112 352 128 352 H252 Q268 352 270 336 L284 140 Z" fill="#eef7fb" {LINE}/>')
    out.append(f'<path d="M104 166 L116 332 Q118 344 130 344 H250 Q262 344 264 332 L276 166 Z" fill="#d9a877"/>')
    out.append('<path d="M104 166 C150 150 240 180 276 166" fill="#e8c39c"/>'
               '<path d="M130 220 C170 200 210 250 250 226 M140 270 C180 250 210 300 246 276" fill="none" stroke="#f3dfc6" stroke-width="10" stroke-linecap="round"/>'
               '<path d="M214 150 C214 180 200 196 196 220" fill="none" stroke="#f3dfc6" stroke-width="10" stroke-linecap="round"/>')
    out.append(''.join(f'<rect x="{x}" y="{y}" width="36" height="34" rx="7" fill="#ffffff" opacity=".55" stroke="#ffffff" stroke-width="3" transform="rotate({a} {x + 18} {y + 17})"/>'
                       for x, y, a in [(126, 172, -12), (178, 178, 10)]))
    out.append('<path d="M118 180 L128 320" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>')
    out.append(f'<path d="M96 140 L110 336 Q112 352 128 352 H252 Q268 352 270 336 L284 140" fill="none" {LINE}/>')
    out.append(face(190, 290, 0.8))
    return "".join(out) + sparkle(64, 100, 0.8) + sparkle(352, 330, 0.7, "#f9b7c6")


# ---------- ㄌ ----------

def wheelchair():
    """輪椅: a blue wheelchair seen from the side: big spoked wheel, little front wheel, seat, back and handles."""
    out = [shadow(200, 352, 150, 9)]
    # frame
    out.append(f'<path d="M120 100 V236 H270 L300 300 H330" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>'
               '<path d="M120 100 V236 H270 L300 300 H330" fill="none" stroke="#5b93d3" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'
               f'<path d="M100 100 H128" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
               '<path d="M100 100 H128" stroke="#4a4047" stroke-width="12" stroke-linecap="round"/>'
               f'<path d="M270 236 L286 320" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
               '<path d="M270 236 L286 320" stroke="#5b93d3" stroke-width="7" stroke-linecap="round"/>')
    # back cushion and seat
    out.append(f'<rect x="124" y="110" width="30" height="120" rx="10" fill="#4a4047" {LINE}/>'
               f'<rect x="124" y="212" width="160" height="28" rx="10" fill="#4a4047" {LINE}/>'
               f'<path d="M150 170 H250" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
               '<path d="M150 170 H250" stroke="#5b93d3" stroke-width="7" stroke-linecap="round"/>'
               f'<rect x="200" y="160" width="60" height="18" rx="8" fill="#4a4047" {THIN}/>'
               f'<rect x="312" y="292" width="40" height="14" rx="5" fill="#4a4047" {THIN}/>')
    # big wheel
    spokes = "".join(f'<path d="M{170 + 84 * math.cos(math.radians(a)):.1f} {262 + 84 * math.sin(math.radians(a)):.1f} L{170 - 84 * math.cos(math.radians(a)):.1f} {262 - 84 * math.sin(math.radians(a)):.1f}" stroke="#b9c9d8" stroke-width="4"/>'
                     for a in range(0, 180, 30))
    out.append(f'<circle cx="170" cy="262" r="92" fill="none" stroke="{INK}" stroke-width="22"/>'
               '<circle cx="170" cy="262" r="92" fill="none" stroke="#4a4047" stroke-width="14"/>'
               + spokes +
               f'<circle cx="170" cy="262" r="74" fill="none" stroke="{INK}" stroke-width="8"/>'
               '<circle cx="170" cy="262" r="74" fill="none" stroke="#c9d6e2" stroke-width="4"/>'
               f'<circle cx="170" cy="262" r="16" fill="#5b93d3" {THIN}/>')
    out.append(f'<circle cx="290" cy="330" r="20" fill="#4a4047" {LINE}/><circle cx="290" cy="330" r="6" fill="#d9d2c8"/>')
    return "".join(out) + sparkle(330, 90, 0.8) + sparkle(56, 70, 0.7, "#8fc3ea")


def eagle():
    """老鷹: a proud eagle with wide brown wings, a white head and a yellow hooked beak, gripping a branch."""
    out = []
    out.append(f'<path d="M40 330 C140 320 260 330 360 316" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
               '<path d="M40 330 C140 320 260 330 360 316" fill="none" stroke="#9b6a4d" stroke-width="13" stroke-linecap="round"/>')
    # wings
    for side in (-1, 1):
        sx = side
        d = (f'M200 190 C{200 + sx * 60} 140 {200 + sx * 110} 110 {200 + sx * 170} 76 '
             f'C{200 + sx * 172} 110 {200 + sx * 166} 130 {200 + sx * 150} 146 '
             f'C{200 + sx * 160} 160 {200 + sx * 156} 176 {200 + sx * 140} 186 '
             f'C{200 + sx * 144} 204 {200 + sx * 134} 220 {200 + sx * 116} 226 '
             f'C{200 + sx * 110} 244 {200 + sx * 90} 252 {200 + sx * 60} 246 Z')
        out.append(f'<path d="{d}" fill="#8a5a3c" {LINE}/>')
        out.append(f'<path d="M{200 + sx * 70} 180 L{200 + sx * 150} 146 M{200 + sx * 70} 200 L{200 + sx * 140} 186 M{200 + sx * 66} 220 L{200 + sx * 116} 226" '
                   'stroke="#6b4230" stroke-width="5" stroke-linecap="round"/>')
    # tail
    out.append(f'<path d="M176 290 L164 346 H236 L224 290 Z" fill="#ffffff" {LINE}/>'
               '<path d="M188 300 v40 M200 300 v42 M212 300 v40" stroke="#e4ddd6" stroke-width="3.5"/>')
    # body
    out.append(f'<path d="M150 200 C146 150 254 150 250 200 C254 260 230 304 200 306 C170 304 146 260 150 200 Z" fill="#8a5a3c" {LINE}/>'
               '<path d="M174 220 q8 10 16 0 M210 220 q8 10 16 0 M190 250 q8 10 16 0 M176 274 q8 10 16 0 M210 274 q8 10 16 0" fill="none" stroke="#6b4230" stroke-width="4" stroke-linecap="round"/>')
    # feet
    for x in (180, 220):
        out.append(f'<path d="M{x} 300 V318" stroke="#f6c453" stroke-width="12" stroke-linecap="round"/>'
                   f'<path d="M{x - 14} 330 q2 -14 14 -14 q12 0 14 14 M{x} 316 v16" fill="none" stroke="#f6c453" stroke-width="8" stroke-linecap="round"/>')
    # head
    out.append(f'<path d="M150 170 C140 110 170 80 200 80 C236 80 262 110 250 170 C230 186 170 186 150 170 Z" fill="#ffffff" {LINE}/>')
    out.append(f'<path d="M184 132 C186 110 226 108 236 126 C246 140 240 162 226 172 C230 152 218 146 206 150 C196 150 186 144 184 132 Z" fill="#f6c453" {LINE}/>'
               f'<path d="M226 172 C232 160 230 152 222 150" fill="none" {THIN}/>')
    out.append(f'<ellipse cx="174" cy="122" rx="7" ry="8.5" fill="{EYE}"/><circle cx="176.5" cy="118.5" r="2.6" fill="#fff"/>'
               f'<path d="M158 108 q14 -10 28 2" fill="none" stroke="{EYE}" stroke-width="4" stroke-linecap="round"/>'
               f'<ellipse cx="166" cy="146" rx="9" ry="5.5" fill="{BLUSH}" opacity=".75"/>')
    return "".join(out) + sparkle(56, 280, 0.7) + sparkle(340, 260, 0.7, "#f9b7c6")


def washbasin():
    """臉盆: a round pink washbasin of water with a face towel hung over the rim and a bar of soap with bubbles."""
    out = [shadow(200, 340, 170, 10)]
    out.append(f'<path d="M34 196 L70 316 Q200 352 330 316 L366 196 Z" fill="#f7a6c0" {LINE}/>'
               '<path d="M70 230 L90 300" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>'
               '<path d="M110 286 q90 22 180 0" fill="none" stroke="#e78aa8" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<ellipse cx="200" cy="196" rx="168" ry="50" fill="#f7a6c0" {LINE}/>'
               '<ellipse cx="200" cy="200" rx="148" ry="38" fill="#a9dcf5"/>'
               '<path d="M110 196 q20 -10 40 0 q20 10 40 0 M220 212 q20 -10 40 0 q20 10 40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    # towel hanging over the front-right rim
    out.append(f'<path d="M226 168 H306 L314 236 L296 300 H246 L232 236 Z" fill="#8fc3ea" {LINE}/>'
               '<path d="M238 266 H302 M236 280 H300" stroke="#ffffff" stroke-width="6"/>'
               f'<path d="M246 300 v12 M262 300 v12 M278 300 v12 M294 300 v12" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>')
    # soap + bubbles floating
    out.append(f'<rect x="110" y="176" width="60" height="34" rx="14" fill="#fff3b0" {LINE}/>'
               '<path d="M122 186 h24" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    out.append(''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity=".7" stroke="#bcd7f5" stroke-width="3"/>'
                       for x, y, r in [(110, 140, 16), (146, 110, 12), (180, 140, 10), (90, 96, 9), (200, 96, 14)]))
    return "".join(out) + sparkle(340, 90, 0.8)


def tambourine():
    """鈴鼓: a round tambourine with a drum skin, shiny metal jingles round the rim and ribbons."""
    out = [shadow(200, 352, 130, 9)]
    cx, cy, r = 200, 190, 136
    out.append(f'<path d="M320 270 q30 40 10 80 M300 290 q10 40 -14 66" fill="none" stroke="#f48f9b" stroke-width="10" stroke-linecap="round"/>'
               f'<path d="M330 280 q36 34 30 76" fill="none" stroke="#8fc3ea" stroke-width="10" stroke-linecap="round"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#ec5b56" {LINE}/>'
               f'<circle cx="{cx}" cy="{cy}" r="{r - 26}" fill="#fff8ec" {LINE}/>'
               f'<path d="M{cx - 70} {cy - 40} q30 -40 80 -46" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>')
    for k in range(5):
        a = math.radians(k * 72 - 90 + 36)
        x, y = cx + math.cos(a) * (r - 13), cy + math.sin(a) * (r - 13)
        deg = k * 72 + 36
        out.append(f'<g transform="translate({x:.1f},{y:.1f}) rotate({deg})">'
                   f'<rect x="-30" y="-12" width="60" height="24" rx="6" fill="#4a4047" {THIN}/>'
                   f'<ellipse cx="-12" cy="0" rx="11" ry="16" fill="#f6d55c" {THIN}/>'
                   f'<ellipse cx="12" cy="0" rx="11" ry="16" fill="#f6d55c" {THIN}/>'
                   '<circle cx="-12" cy="0" r="3" fill="#c48a3f"/><circle cx="12" cy="0" r="3" fill="#c48a3f"/></g>')
    out.append(f'<path d="M{cx - 40} {cy + 40} l20 -10 M{cx} {cy + 54} l24 -8" stroke="#e4d6c4" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="M50 70 q-14 14 -6 34 M36 60 q-22 22 -10 52 M350 60 q14 14 6 34 M364 50 q22 22 10 52" fill="none" {THIN}/>')
    return "".join(out) + sparkle(352, 180, 0.7)


def _wax_apple(x, y, s=1.0, rot=0):
    return (f'<g transform="translate({x},{y}) rotate({rot}) scale({s})">'
            '<path d="M0 -74 C-16 -74 -22 -56 -26 -36 C-32 -6 -52 22 -58 46 Q-62 66 -44 70 Q-34 60 -24 72 Q-12 62 0 74 Q12 62 24 72 Q34 60 44 70 '
            f'Q62 66 58 46 C52 22 32 -6 26 -36 C22 -56 16 -74 0 -74 Z" fill="#ec4f5f" {LINE}/>'
            '<path d="M-14 -44 C-20 -10 -36 20 -40 46" fill="none" stroke="#f58a96" stroke-width="9" stroke-linecap="round"/>'
            '<path d="M-8 -60 q-4 6 -6 12" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/>'
            '<path d="M10 -40 C16 -6 30 20 34 50" fill="none" stroke="#c23f4b" stroke-width="4" stroke-linecap="round" opacity=".6"/>'
            '<path d="M-30 62 Q0 52 30 62" fill="none" stroke="#b8323f" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="M-2 -74 q2 -12 10 -16" fill="none" stroke="#6b8f3c" stroke-width="6" stroke-linecap="round"/></g>')


def wax_apple():
    """蓮霧: three shiny red bell-shaped wax apples with frilly bottoms, and a leaf."""
    out = [shadow(200, 352, 150, 10)]
    out.append(f'<path transform="translate(276,96) rotate(30)" d="M0 0 C24 -20 30 -66 0 -96 C-30 -66 -24 -20 0 0 Z" fill="#8fd07d" {LINE}/>'
               f'<path transform="translate(276,96) rotate(30)" d="M0 -6 V-84" stroke="#5fa95a" stroke-width="3"/>')
    out.append(_wax_apple(118, 250, 1.15, -14))
    out.append(_wax_apple(284, 250, 1.15, 14))
    out.append(_wax_apple(200, 246, 1.4, 0))
    out.append(face(200, 268, 0.85))
    return "".join(out) + sparkle(64, 90, 0.8) + sparkle(352, 320, 0.7, "#f9b7c6")


def lychee():
    """荔枝: a bunch of bumpy red lychees on a twig with leaves, one peeled to show white flesh."""
    out = [shadow(200, 356, 150, 10)]
    out.append(f'<path d="M200 40 C200 80 190 110 170 140 M200 80 C230 110 270 130 290 160 M196 100 C150 130 120 150 104 176" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
               '<path d="M200 40 C200 80 190 110 170 140 M200 80 C230 110 270 130 290 160 M196 100 C150 130 120 150 104 176" fill="none" stroke="#9b6a4d" stroke-width="5" stroke-linecap="round"/>')
    for x, y, a in [(206, 50, 70), (196, 56, -60)]:
        out.append(f'<path transform="translate({x},{y}) rotate({a})" d="M0 0 C16 -14 20 -52 0 -76 C-20 -52 -16 -14 0 0 Z" fill="#7cc36c" {THIN}/>')

    def fruit(cx, cy, r):
        bumps = "".join(f'<path d="M{cx + dx * r:.1f} {cy + dy * r:.1f} l6 -8 l6 8" fill="none" stroke="#a8323a" stroke-width="3" stroke-linejoin="round"/>'
                        for dx, dy in [(-0.6, -0.2), (-0.2, -0.5), (0.2, -0.3), (-0.3, 0.2), (0.25, 0.25), (-0.05, 0.55), (0.45, -0.05), (-0.65, 0.35)])
        return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#e14b57" {LINE}/>' + bumps +
                f'<ellipse cx="{cx - r * 0.4}" cy="{cy - r * 0.45}" rx="{r * 0.2}" ry="{r * 0.13}" fill="#fff" opacity=".7"/>')
    out.append(fruit(170, 186, 54))
    out.append(fruit(290, 206, 54))
    out.append(fruit(104, 228, 50))
    # peeled one in front
    out.append(f'<path d="M200 330 C150 330 140 300 150 270 L170 284 L184 262 L200 282 L216 262 L230 284 L250 270 C260 300 250 330 200 330 Z" fill="#e14b57" {LINE}/>'
               f'<ellipse cx="200" cy="248" rx="50" ry="56" fill="#fbf8f1" {LINE}/>'
               '<ellipse cx="184" cy="226" rx="14" ry="20" fill="#ffffff"/>'
               '<path d="M220 220 q10 20 4 46" fill="none" stroke="#e8e2d6" stroke-width="5" stroke-linecap="round"/>')
    out.append(face(200, 256, 0.75))
    return "".join(out) + sparkle(340, 90, 0.8) + sparkle(56, 90, 0.7, "#f9b7c6")


def durian():
    """榴槤: a big green spiky durian, with an opened one showing soft yellow flesh."""
    out = [shadow(200, 352, 160, 10)]
    cx, cy, rx, ry = 160, 200, 116, 130
    spikes = []
    for k in range(22):
        a = math.radians(k * (360 / 22))
        x1, y1 = cx + math.cos(a) * rx * 0.94, cy + math.sin(a) * ry * 0.94
        x2, y2 = cx + math.cos(a) * (rx + 26), cy + math.sin(a) * (ry + 26)
        pa, pb = math.radians(k * (360 / 22) - 7), math.radians(k * (360 / 22) + 7)
        spikes.append(f'<path d="M{cx + math.cos(pa) * rx:.1f} {cy + math.sin(pa) * ry:.1f} L{x2:.1f} {y2:.1f} L{cx + math.cos(pb) * rx:.1f} {cy + math.sin(pb) * ry:.1f} Z" fill="#9cc25a" {THIN}/>')
    out.append("".join(spikes))
    out.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#a9cd62" {LINE}/>')
    for (x, y) in [(110, 130), (160, 110), (210, 140), (100, 190), (150, 170), (200, 200), (120, 250), (170, 240), (220, 260), (150, 300)]:
        out.append(f'<path d="M{x - 9} {y + 7} L{x} {y - 10} L{x + 9} {y + 7} Z" fill="#8bb24a" {THIN}/>')
    out.append(f'<path d="M{cx} {cy - ry} q-4 -24 8 -34" fill="none" stroke="#6b5230" stroke-width="10" stroke-linecap="round"/>')
    # opened piece
    out.append(f'<path d="M226 262 C226 330 350 340 360 270 Z" fill="#a9cd62" {LINE}/>'
               '<path d="M240 270 C250 314 340 318 348 272" fill="#fff8e1"/>'
               f'<path d="M232 266 C240 220 350 220 356 266 C330 278 260 280 232 266 Z" fill="#f8d65a" {LINE}/>'
               f'<path d="M262 252 q12 -18 30 -4 q18 -16 30 4" fill="none" stroke="#e5b93a" stroke-width="5" stroke-linecap="round"/>')
    out.append(face(160, 214, 0.9))
    return "".join(out) + sparkle(330, 90, 0.8) + sparkle(340, 190, 0.6, "#f9b7c6")


def carp():
    """鯉魚: a white-and-orange koi carp with whiskers swimming in a pond by a lily pad."""
    out = []
    out.append(f'<ellipse cx="200" cy="210" rx="180" ry="150" fill="#bfe3f5" {LINE}/>'
               '<path d="M70 300 q20 -10 40 0 q20 10 40 0 M250 110 q20 -10 40 0 q20 10 40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="M260 300 C250 260 320 250 340 280 L310 296 Z" fill="#8fd07d" {LINE}/>'
               f'<path d="M310 266 l18 -36" stroke="#f58fb0" stroke-width="0"/>')
    # tail
    out.append(f'<path d="M100 200 C70 160 40 150 30 160 C50 190 50 220 30 250 C44 262 74 246 100 210 Z" fill="#f39a4e" {LINE}/>'
               '<path d="M44 172 q24 16 40 30 M44 240 q24 -16 40 -30" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/>')
    # fins
    out.append(f'<path d="M180 150 C200 110 250 110 260 140 Z" fill="#f39a4e" {LINE}/>'
               f'<path d="M230 250 C230 290 270 300 280 276 Z" fill="#f8f3ee" {LINE}/>')
    # body
    out.append(f'<path d="M96 206 C130 150 240 132 300 160 C340 176 356 200 352 214 C348 232 320 254 270 260 C200 268 130 250 96 206 Z" fill="#fbf7f2" {LINE}/>')
    out.append('<path d="M150 180 C170 150 220 150 230 180 C220 210 170 214 150 180 Z" fill="#ec6a3c"/>'
               '<path d="M250 164 C280 160 310 170 320 186 C300 196 270 190 250 164 Z" fill="#ec6a3c"/>'
               '<path d="M196 236 C220 222 250 230 254 250 C230 258 206 254 196 236 Z" fill="#ec6a3c"/>'
               '<circle cx="128" cy="214" r="10" fill="#4a4047" opacity=".8"/>')
    out.append(''.join(f'<path d="M{x} {y} q8 8 0 16" fill="none" stroke="#e8d9cc" stroke-width="3"/>' for x, y in [(160, 214), (184, 224), (208, 208), (232, 216), (270, 214)]))
    out.append(f'<path d="M340 212 q16 4 26 24 M336 220 q10 12 12 32" fill="none" {THIN}/>')
    out.append(f'<ellipse cx="318" cy="196" rx="7.5" ry="9" fill="{EYE}"/><circle cx="320.5" cy="192.5" r="2.8" fill="#fff"/>'
               f'<ellipse cx="320" cy="222" rx="9" ry="5.5" fill="{BLUSH}" opacity=".75"/>')
    out.append(''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity=".8" stroke="#8fc3ea" stroke-width="2.5"/>' for x, y, r in [(366, 170, 8), (360, 140, 5), (372, 118, 4)]))
    return "".join(out)


def gift():
    """禮物: a wrapped present with a big ribbon bow and a little gift tag."""
    out = [shadow(200, 352, 140, 10)]
    out.append(f'<rect x="80" y="180" width="240" height="166" rx="12" fill="#8fc3ea" {LINE}/>')
    out.append(''.join(f'<circle cx="{x}" cy="{y}" r="9" fill="#ffffff" opacity=".8"/>' for x, y in [(110, 220), (140, 300), (270, 220), (290, 310), (250, 280), (120, 260)]))
    out.append(f'<rect x="64" y="136" width="272" height="56" rx="10" fill="#a9d3f0" {LINE}/>')
    out.append(f'<rect x="178" y="136" width="44" height="210" fill="#ec5b56" {LINE}/>'
               f'<rect x="64" y="150" width="272" height="0" fill="none"/>')
    # bow
    out.append(f'<path d="M200 134 C160 70 100 80 112 116 C120 140 170 140 200 134 Z" fill="#ec5b56" {LINE}/>'
               f'<path d="M200 134 C240 70 300 80 288 116 C280 140 230 140 200 134 Z" fill="#ec5b56" {LINE}/>'
               f'<path d="M190 136 L160 186 L178 180 L186 198 L200 140 Z M210 136 L240 186 L222 180 L214 198 L200 140 Z" fill="#d9463f" {THIN}/>'
               f'<ellipse cx="200" cy="134" rx="20" ry="16" fill="#f26d66" {LINE}/>'
               '<path d="M136 104 q20 -12 40 6 M264 104 q-20 -12 -40 6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
    # tag
    out.append(f'<path d="M232 200 L276 230" stroke="{INK}" stroke-width="3"/>'
               f'<g transform="translate(286,240) rotate(20)"><path d="M-18 -14 H24 V22 H-18 L-30 4 Z" fill="#fff3b0" {THIN}/>'
               '<circle cx="-16" cy="4" r="3.5" fill="#8a6a55"/>'
               f'<path d="M4 -2 q-8 -10 -14 -2 q-4 8 14 18 q18 -10 14 -18 q-6 -8 -14 2 Z" fill="#f48f9b"/></g>')
    return "".join(out) + sparkle(60, 90, 0.9) + sparkle(340, 70, 0.8, "#f9b7c6") + sparkle(46, 300, 0.6)


def lobster():
    """龍蝦: a red lobster seen from above with two huge claws, long feelers and a fan tail."""
    out = [shadow(200, 366, 100, 8)]
    R, D = "#e8504a", "#c23f3b"
    # feelers
    out.append(f'<path d="M184 120 C150 60 90 40 40 50 M216 120 C250 60 310 40 360 50" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
               f'<path d="M184 120 C150 60 90 40 40 50 M216 120 C250 60 310 40 360 50" fill="none" stroke="{R}" stroke-width="3" stroke-linecap="round"/>')
    # claws
    for side in (-1, 1):
        out.append(f'<path d="M{200 + side * 30} 156 C{200 + side * 70} 160 {200 + side * 96} 150 {200 + side * 110} 130" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
                   f'<path d="M{200 + side * 30} 156 C{200 + side * 70} 160 {200 + side * 96} 150 {200 + side * 110} 130" fill="none" stroke="{R}" stroke-width="14" stroke-linecap="round"/>')
        out.append(f'<g transform="translate({200 + side * 120},{100}) scale({side},1)">'
                   f'<path d="M-20 40 C-50 10 -40 -50 0 -70 C10 -40 4 -20 10 -10 C30 -30 40 -60 30 -80 C70 -60 70 0 30 30 C14 44 -6 50 -20 40 Z" fill="{R}" {LINE}/>'
                   '<path d="M-20 0 q4 -30 14 -44" fill="none" stroke="#f48f8a" stroke-width="7" stroke-linecap="round"/></g>')
    # legs
    for side in (-1, 1):
        for k in range(3):
            y = 190 + k * 18
            out.append(f'<path d="M{200 + side * 30} {y} l{side * 40} {10 + k * 4} l{side * 10} 16" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')
    # body / head
    out.append(f'<path d="M168 130 C168 106 232 106 232 130 L238 230 C238 246 162 246 162 230 Z" fill="{R}" {LINE}/>'
               '<path d="M176 140 q-2 40 2 80" fill="none" stroke="#f48f8a" stroke-width="8" stroke-linecap="round"/>')
    # tail segments
    for k, w in enumerate([36, 32, 28, 24]):
        y = 240 + k * 22
        out.append(f'<path d="M{200 - w} {y} H{200 + w} L{200 + w - 4} {y + 24} H{200 - w + 4} Z" fill="{R if k % 2 == 0 else D}" {THIN}/>')
    out.append(f'<path d="M200 330 L160 360 Q180 372 200 362 Q220 372 240 360 Z" fill="{R}" {LINE}/>'
               f'<path d="M200 330 L176 366 M200 330 V364 M200 330 L224 366" stroke="{D}" stroke-width="3"/>')
    out.append(face(200, 150, 0.75, eye_gap=18))
    return "".join(out) + sparkle(56, 200, 0.7) + sparkle(346, 220, 0.7, "#f9b7c6")


# ---------- ㄍ ----------

def doghouse():
    """狗屋: a little wooden doghouse with a red roof, a bone sign over the round door, a food bowl and a puppy peeking out."""
    out = [shadow(200, 352, 170, 10)]
    out.append(f'<path d="M90 170 H310 V340 H90 Z" fill="#e8b86d" {LINE}/>'
               + "".join(f'<path d="M90 {y} H310" stroke="#d29a52" stroke-width="4"/>' for y in (210, 250, 290)))
    out.append(f'<path d="M136 340 V270 C136 200 264 200 264 270 V340 Z" fill="#5a4436" {LINE}/>')
    out.append('<defs><clipPath id="dh-door"><path d="M136 340 V270 C136 200 264 200 264 270 V340 Z"/></clipPath></defs>'
               '<g clip-path="url(#dh-door)">' + pet("dog-happy", 200, 400, 200) + '</g>'
               f'<path d="M136 340 V270 C136 200 264 200 264 270 V340" fill="none" {LINE}/>')
    out.append(f'<path d="M60 180 L200 70 L340 180 L320 194 L200 100 L80 194 Z" fill="#ec5b56" {LINE}/>'
               f'<path d="M80 194 L200 100 L320 194 Z" fill="#e8b86d" {THIN}/>')
    # bone sign
    out.append(f'<g transform="translate(200,160)">'
               f'<path d="M-30 -8 H30 A12 12 0 1 1 34 6 A12 12 0 1 1 30 8 H-30 A12 12 0 1 1 -34 -6 A12 12 0 1 1 -30 -8 Z" fill="#ffffff" {THIN}/></g>')
    # bowl
    out.append(f'<path d="M290 320 L300 352 H364 L374 320 Z" fill="#5b93d3" {LINE}/>'
               f'<ellipse cx="332" cy="320" rx="42" ry="10" fill="#c48a5a" {THIN}/>')
    return "".join(out) + sparkle(64, 80, 0.8) + sparkle(352, 90, 0.7, "#f9b7c6")


ART = {
    "tangyuan": tangyuan,
    "jump-rope": jump_rope,
    "shopping-cart": shopping_cart,
    "ostrich": ostrich,
    "tractor": tractor,
    "hair": hair,
    "peach-blossom": peach_blossom,
    "chinese-checkers": chinese_checkers,
    "bird-nest": bird_nest,
    "birdcage": birdcage,
    "nian-gao": nian_gao,
    "steak": steak,
    "clay": clay,
    "farmer": farmer,
    "butter": butter,
    "horn": horn,
    "mud": mud,
    "milk-tea": milk_tea,
    "wheelchair": wheelchair,
    "eagle": eagle,
    "washbasin": washbasin,
    "tambourine": tambourine,
    "wax-apple": wax_apple,
    "lychee": lychee,
    "durian": durian,
    "carp": carp,
    "gift": gift,
    "lobster": lobster,
    "doghouse": doghouse,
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
