#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part ba.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_ba.py                  # every picture in this part
    python3 scripts/zhuyin_art_ba.py fox              # one picture
    python3 scripts/zhuyin_art_ba.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _limb(d, w, col):
    """A thick brown-edged stroke: ink underneath, colour on top."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 7}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


def _blob(parts, fill, w=7):
    """A soft lumpy shape from circles (x, y, r) with one outline round the whole lump."""
    edge = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}" stroke="{INK}" stroke-width="{w}"/>' for x, y, r in parts)
    body = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"/>' for x, y, r in parts)
    return edge + body


def _leaf(x, y, length, width, ang, fill, vein="#ffffff", serr=0):
    """A pointed leaf whose stalk end is at x, y, pointing along ang degrees."""
    L, W = length, width
    if serr:
        n = 7
        top, bot = [], []
        for i in range(1, n + 1):
            t = i / (n + 1)
            hw = W * math.sin(math.pi * t) ** 0.8
            top.append((L * t, -hw - (serr if i % 2 else 0)))
            bot.append((L * t, hw + (serr if i % 2 else 0)))
        pts = [(0, 0)] + top + [(L, 0)] + bot[::-1]
        d = "M" + " L".join(f"{px:.1f} {py:.1f}" for px, py in pts) + " Z"
    else:
        d = f"M0 0 Q{L * 0.35} {-W * 1.3} {L} 0 Q{L * 0.35} {W * 1.3} 0 0 Z"
    veins = f'<path d="M4 0 H{L * 0.9}" stroke="{vein}" stroke-width="3" stroke-linecap="round" opacity=".7"/>'
    return f'<g transform="translate({x},{y}) rotate({ang})"><path d="{d}" fill="{fill}" {THIN}/>{veins}</g>'


# ---------- ㄛ ㄅ ----------

def glass_pane():
    """玻璃: a thick clear glass pane standing on its edge, see-through to a flower behind, shine streaks, glass marbles."""
    out = [shadow(200, 352, 150, 12)]
    # flower seen through the glass
    out.append(f'<path d="M222 340 V230" stroke="#7cc36c" stroke-width="7" stroke-linecap="round"/>'
               f'<path d="M222 290 q24 -18 40 -4 q-20 16 -40 4z" fill="#8fd07d"/>'
               + "".join(f'<circle cx="{222 + 20 * math.cos(a * math.pi / 3)}" cy="{214 + 20 * math.sin(a * math.pi / 3)}" r="14" fill="#f9b7c6"/>' for a in range(6))
               + '<circle cx="222" cy="214" r="10" fill="#ffd36b"/>')
    # the edge (thickness) of the glass on the right and top
    out.append(f'<path d="M300 66 L318 54 L318 330 L300 346 Z" fill="#9fdccb" {THIN}/>')
    out.append(f'<path d="M86 66 L104 54 L318 54 L300 66 Z" fill="#c4eee2" {THIN}/>')
    # pane face
    out.append(f'<rect x="86" y="66" width="214" height="280" rx="4" fill="#d6f2fb" fill-opacity=".55" {LINE}/>')
    # shine streaks
    out.append('<path d="M112 160 L192 80 M112 200 L212 100 M226 330 L286 270 M246 334 L290 290" stroke="#ffffff" '
               'stroke-width="9" stroke-linecap="round" opacity=".95"/>')
    # stand feet
    out.append(f'<rect x="100" y="340" width="40" height="16" rx="6" fill="#c4935f" {THIN}/>'
               f'<rect x="250" y="340" width="40" height="16" rx="6" fill="#c4935f" {THIN}/>')
    # glass marbles in front
    for x, y, c in [(76, 330, "#8fc3ea"), (340, 336, "#9fdccb"), (360, 304, "#f9b7c6")]:
        out.append(f'<circle cx="{x}" cy="{y}" r="17" fill="{c}" fill-opacity=".75" {THIN}/>'
                   f'<path d="M{x - 9} {y - 3} q3 -8 10 -9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
    out.append(sparkle(270, 110, 0.9, "#ffffff") + sparkle(60, 90, 0.7) + sparkle(350, 200, 0.6, "#8fc3ea"))
    return "".join(out)


def mint():
    """薄荷: a fresh mint sprig with pairs of bright serrated leaves and cool blue sparkles."""
    out = [shadow(200, 362, 70, 9)]
    out.append(_limb("M200 360 Q204 250 198 70", 8, "#6aa85c"))
    pairs = [(318, 100, 34, 18), (250, 92, 32, 28), (186, 78, 27, 38)]
    for y, L, W, ang in pairs:
        out.append(_leaf(200, y, L, W, 180 + ang, "#7fcf74", serr=4))
        out.append(_leaf(200, y, L, W, -ang, "#8fdc82", serr=4))
    out.append(_leaf(198, 128, 54, 18, -128, "#9be58f", serr=3))
    out.append(_leaf(198, 128, 54, 18, -52, "#9be58f", serr=3))
    out.append(_leaf(198, 126, 66, 20, -90, "#a8ec9a", serr=3))
    # cool swirls
    for x, y in [(80, 120), (320, 150), (310, 300)]:
        out.append(f'<path d="M{x - 22} {y} q12 -14 24 0 t24 0" fill="none" stroke="#8fd6ee" stroke-width="5" stroke-linecap="round"/>')
    out.append(sparkle(92, 210, 0.9, "#8fd6ee") + sparkle(330, 90, 0.8, "#bfeefc") + sparkle(96, 300, 0.6, "#8fd6ee"))
    return "".join(out)


# ---------- ㄧ ㄆ ----------

def loquat():
    """枇杷: a cluster of small oval orange loquats on a twig with long dark leaves; one halved shows a big brown seed."""
    out = [shadow(200, 362, 140, 10)]
    out.append(_limb("M90 90 Q150 100 190 150", 10, "#a77b55"))
    out.append(_leaf(120, 92, 150, 22, -18, "#3f8a55", "#8fcf9a"))
    out.append(_leaf(150, 112, 140, 20, 18, "#4b9a60", "#9fd8a8"))
    out.append(_leaf(110, 94, 80, 18, 230, "#3f8a55", "#8fcf9a"))
    out.append(_leaf(176, 134, 120, 20, -46, "#4b9a60", "#9fd8a8"))
    fruits = [(150, 230), (206, 224), (176, 280), (236, 274), (124, 280), (204, 322)]
    for x, y in fruits:
        out.append(f'<path d="M190 152 Q{(190 + x) / 2} {y - 60} {x} {y - 38}" fill="none" stroke="#a77b55" stroke-width="5" stroke-linecap="round"/>')
    for x, y in fruits:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="30" ry="38" fill="#f7a640" {LINE}/>'
                   f'<path d="M{x - 6} {y + 32} l6 6 l6 -6" fill="none" stroke="#6b4a33" stroke-width="4" stroke-linecap="round"/>'
                   f'<path d="M{x - 16} {y - 14} q4 -14 16 -18" fill="none" stroke="#ffd9a0" stroke-width="5" stroke-linecap="round"/>')
    # halved fruit with the seed
    out.append(f'<g transform="translate(316,300)"><ellipse cx="0" cy="0" rx="40" ry="48" fill="#f7a640" {LINE}/>'
               f'<ellipse cx="0" cy="2" rx="30" ry="37" fill="#ffd27a"/>'
               f'<ellipse cx="0" cy="4" rx="19" ry="23" fill="#8a5a36" {THIN}/>'
               '<path d="M-8 -8 q4 -8 10 -8" fill="none" stroke="#d9a070" stroke-width="4" stroke-linecap="round"/></g>')
    out.append(sparkle(320, 200, 0.7) + sparkle(70, 330, 0.6, "#f48f9b"))
    return "".join(out)


def pipa():
    """琵琶: an upright Chinese pipa lute: pear-shaped wooden body, frets up the neck, head bent back with pegs."""
    out = [shadow(200, 366, 100, 10)]
    g = []
    # pegs
    for y in (54, 76):
        g.append(f'<rect x="146" y="{y - 6}" width="38" height="12" rx="6" fill="#8a5a36" {THIN}/>')
        g.append(f'<rect x="216" y="{y + 4}" width="38" height="12" rx="6" fill="#8a5a36" {THIN}/>')
    # head bent back
    g.append(f'<path d="M184 100 L180 46 Q190 22 214 30 L220 100 Z" fill="#b5764a" {LINE}/>')
    g.append(f'<path d="M188 40 q12 -10 22 -4" fill="none" stroke="#e8b98d" stroke-width="4" stroke-linecap="round"/>')
    # body
    g.append(f'<path d="M184 96 L216 96 Q232 170 290 230 Q318 270 304 318 Q284 364 200 364 Q116 364 96 318 Q82 270 110 230 Q168 170 184 96 Z" fill="#d99a5e" {LINE}/>')
    g.append('<path d="M118 300 q-6 -30 14 -60" fill="none" stroke="#f2c48c" stroke-width="8" stroke-linecap="round" opacity=".9"/>')
    # frets (xiang + pin)
    for i, y in enumerate([110, 128, 146, 164, 184, 206, 232, 258]):
        hw = 16 + i * 4 if i < 4 else 30 + (i - 4) * 9
        g.append(f'<rect x="{200 - hw}" y="{y}" width="{2 * hw}" height="8" rx="3" fill="#fff4dc" {THIN}/>')
    # sound holes / decoration
    g.append(f'<path d="M150 286 q10 -12 22 0 M228 286 q10 -12 22 0" fill="none" stroke="#8a5a36" stroke-width="4" stroke-linecap="round"/>')
    # bridge
    g.append(f'<rect x="164" y="318" width="72" height="16" rx="6" fill="#8a5a36" {THIN}/>')
    # strings
    for x0, x1 in [(192, 176), (197, 192), (203, 208), (208, 224)]:
        g.append(f'<path d="M{x0} 100 L{x1} 324" stroke="#ffffff" stroke-width="2.2" opacity=".95"/>')
    # tassel
    g.append('<path d="M290 300 q24 10 30 40" fill="none" stroke="#e46b6b" stroke-width="4"/>'
             f'<path d="M314 336 l-6 26 h20 l-4 -26 z" fill="#e46b6b" {THIN}/>')
    out.append("".join(g))
    out.append(sparkle(90, 110, 0.8) + sparkle(320, 130, 0.6, "#f48f9b"))
    return "".join(out)


def bottom():
    """屁股: a toddler seen from behind in a nappy with a big round bottom and a heart patch, wiggling."""
    out = [shadow(200, 366, 110, 12)]
    # legs
    out.append(f'<rect x="150" y="300" width="38" height="56" rx="16" fill="{SKIN}" {LINE}/>'
               f'<rect x="212" y="300" width="38" height="56" rx="16" fill="{SKIN}" {LINE}/>'
               f'<ellipse cx="166" cy="358" rx="26" ry="11" fill="{SKIN}" {THIN}/><ellipse cx="234" cy="358" rx="26" ry="11" fill="{SKIN}" {THIN}/>')
    # arms
    out.append(_limb("M150 168 Q118 196 112 232", 20, SKIN) + _limb("M250 168 Q282 196 288 232", 20, SKIN))
    # shirt
    out.append(f'<path d="M140 166 Q200 140 260 166 L266 248 L134 248 Z" fill="#8fc3ea" {LINE}/>'
               '<path d="M140 200 H262 M138 226 H264" stroke="#ffffff" stroke-width="6" opacity=".8"/>')
    # nappy bottom: two round cheeks
    out.append(f'<path d="M128 240 H272 Q300 280 270 318 Q238 344 200 318 Q162 344 130 318 Q100 280 128 240 Z" fill="#ffffff" {LINE}/>'
               f'<path d="M200 262 V318" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
               '<path d="M132 252 H268" stroke="#cfe3f5" stroke-width="6"/>')
    # heart patch
    out.append('<path transform="translate(236,288) scale(1.1)" d="M0 8 C-14 -2 -14 -14 -6 -16 C-2 -17 0 -14 0 -12 C0 -14 2 -17 6 -16 C14 -14 14 -2 0 8 Z" '
               f'fill="#f48f9b" stroke="{INK}" stroke-width="3"/>')
    # head from behind
    out.append(f'<circle cx="126" cy="104" r="14" fill="{SKIN}" {THIN}/><circle cx="274" cy="104" r="14" fill="{SKIN}" {THIN}/>'
               f'<circle cx="200" cy="98" r="72" fill="#7a5238" {LINE}/>'
               '<path d="M200 32 q-10 -16 6 -24" fill="none" stroke="#7a5238" stroke-width="7" stroke-linecap="round"/>'
               '<path d="M160 70 q16 -20 40 -22" fill="none" stroke="#a0745a" stroke-width="6" stroke-linecap="round"/>')
    # wiggle lines
    for s in (-1, 1):
        x = 200 + s * 112
        out.append(f'<path d="M{x} 262 q{s * 12} 12 0 24 q{-s * 12} 12 0 24" fill="none" stroke="#f48f9b" stroke-width="5" stroke-linecap="round"/>'
                   f'<path d="M{x + s * 22} 254 q{s * 14} 18 0 36 q{-s * 14} 18 0 36" fill="none" stroke="#f48f9b" stroke-width="5" stroke-linecap="round" opacity=".6"/>')
    out.append(sparkle(70, 70, 0.6) + sparkle(334, 80, 0.7, "#f48f9b"))
    return "".join(out)


# ---------- ㄇ ㄢ ----------

def rose():
    """玫瑰: one red rose bloom of curling petals on a thorny stem with two leaves."""
    out = [shadow(200, 364, 60, 8)]
    out.append(_limb("M200 362 Q190 270 204 172", 9, "#5fa35a"))
    for x, y, s in [(197, 320, -1), (194, 268, 1), (199, 222, -1)]:
        out.append(f'<path d="M{x} {y} l{s * 14} -4 l{-s * 12} -8 z" fill="#5fa35a" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>')
    out.append(_leaf(196, 292, 80, 26, 200, "#6fbb63", serr=3))
    out.append(_leaf(200, 248, 80, 26, -24, "#7cc36c", serr=3))
    # sepals
    out.append(f'<path d="M204 176 L170 190 L190 168 Z M204 176 L238 190 L218 168 Z" fill="#5fa35a" {THIN}/>')
    # bloom
    out.append(f'<path d="M126 110 Q118 172 204 184 Q288 172 280 110 Q262 150 204 150 Q144 150 126 110 Z" fill="#d9454f" {LINE}/>')
    out.append(f'<path d="M140 90 Q130 150 204 160 Q272 150 266 90 Q252 126 204 128 Q154 126 140 90 Z" fill="#e8555f" {LINE}/>')
    out.append(f'<path d="M150 80 Q150 40 204 36 Q256 40 256 80 Q256 126 204 128 Q150 126 150 80 Z" fill="#ef6b72" {LINE}/>')
    out.append(f'<path d="M172 82 Q170 56 204 54 Q236 58 232 88 Q222 108 200 104 Q182 100 184 84 Q190 72 206 76 Q216 82 210 92" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
    out.append('<path d="M140 128 q10 22 34 30" fill="none" stroke="#ff9aa2" stroke-width="5" stroke-linecap="round"/>'
               '<path d="M164 62 q8 -14 20 -18" fill="none" stroke="#ffb3b8" stroke-width="5" stroke-linecap="round"/>')
    out.append(sparkle(300, 60, 0.8) + sparkle(96, 210, 0.6, "#f48f9b"))
    return "".join(out)


def cotton():
    """棉花: a cotton plant branch with fluffy white bolls bursting out of brown star-shaped pods."""
    out = [shadow(200, 362, 120, 10)]
    out.append(_limb("M200 362 Q196 290 200 220 Q204 160 190 110", 9, "#8a6a48"))
    out.append(_limb("M199 250 Q150 230 108 200", 7, "#8a6a48") + _limb("M201 214 Q250 196 292 168", 7, "#8a6a48"))
    # three-lobed leaves
    for x, y, a in [(150, 300, 160), (236, 290, 20)]:
        out.append(f'<g transform="translate({x},{y}) rotate({a})">'
                   f'<path d="M0 0 Q20 -26 50 -22 Q46 -6 62 0 Q46 6 50 22 Q20 26 0 0 Z" fill="#7cc36c" {THIN}/>'
                   '<path d="M4 0 H52" stroke="#fff" stroke-width="3" opacity=".7"/></g>')

    def boll(x, y, r):
        pod = "".join(f'<path transform="translate({x},{y}) rotate({a})" d="M{-r * 0.32} 0 Q{-r * 0.22} {r * 0.95} 0 {r * 1.32} Q{r * 0.22} {r * 0.95} {r * 0.32} 0 Z" '
                      f'fill="#9a6a42" {THIN}/>' for a in (-10, 62, 134, 206, 278))
        parts = [(x - r * 0.45, y - r * 0.1, r * 0.55), (x + r * 0.45, y - r * 0.1, r * 0.55), (x, y - r * 0.5, r * 0.55),
                 (x - r * 0.25, y + r * 0.3, r * 0.5), (x + r * 0.25, y + r * 0.3, r * 0.5)]
        return (pod + _blob(parts, "#ffffff", 6)
                + f'<path d="M{x - r * 0.6} {y - r * 0.3} q{r * 0.2} {-r * 0.3} {r * 0.5} {-r * 0.3}" fill="none" stroke="#e8eef5" stroke-width="4" stroke-linecap="round"/>')
    out.append(boll(108, 186, 62) + boll(296, 156, 62) + boll(190, 92, 66))
    out.append(sparkle(330, 300, 0.7) + sparkle(64, 300, 0.6, "#8fc3ea"))
    return "".join(out)


# ---------- ㄤ ㄜ ㄏ ㄨ ----------

def candied_hawthorn():
    """糖葫蘆: a bamboo skewer of glossy red hawthorn balls in a shiny clear sugar coat."""
    out = [shadow(200, 364, 90, 9)]
    out.append(f'<g transform="rotate(14 200 200)">')
    out.append(f'<rect x="193" y="20" width="14" height="356" rx="6" fill="#e8c48d" {THIN}/>')
    for i in range(5):
        y = 66 + i * 60
        out.append(f'<circle cx="200" cy="{y}" r="40" fill="#ffffff" fill-opacity=".55" stroke="#c9b8a6" stroke-width="3"/>'
                   f'<circle cx="200" cy="{y}" r="33" fill="#d9333f" {LINE}/>'
                   f'<ellipse cx="186" cy="{y - 13}" rx="11" ry="7" fill="#ffffff" opacity=".9"/>'
                   f'<circle cx="214" cy="{y + 12}" r="4" fill="#ffffff" opacity=".7"/>'
                   f'<path d="M196 {y - 33} l4 -6 l4 6" fill="none" stroke="#5a4436" stroke-width="3"/>')
        out.append(f'<path d="M{164 if i % 2 else 236} {y + 20} q2 12 -2 20" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".9"/>')
    out.append('</g>')
    out.append(sparkle(310, 90, 0.9, "#ffffff") + sparkle(320, 90, 0.6) + sparkle(84, 140, 0.7) + sparkle(96, 300, 0.6, "#f48f9b"))
    return "".join(out)


def walnut():
    """核桃: two whole wrinkly walnuts and one cracked half showing the brain-like kernel."""
    out = [shadow(200, 352, 160, 12)]

    def whole(x, y, s):
        wr = "".join(f'<path d="M{x + dx * s} {y + dy * s} q{6 * s} {-10 * s} {14 * s} {-2 * s} q{6 * s} {8 * s} {14 * s} 0" fill="none" stroke="#8a5a36" stroke-width="3.5" stroke-linecap="round"/>'
                     for dx, dy in [(-50, -30), (-46, 10), (-40, 44), (10, -40), (14, 0), (10, 40)])
        return (f'<ellipse cx="{x}" cy="{y}" rx="{70 * s}" ry="{80 * s}" fill="#c99764" {LINE}/>' + wr
                + f'<path d="M{x} {y - 80 * s} Q{x - 8 * s} {y} {x} {y + 80 * s}" fill="none" stroke="{INK}" stroke-width="5"/>'
                + f'<path d="M{x} {y - 80 * s} l0 -12" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
                + f'<path d="M{x - 50 * s} {y - 40 * s} q8 -20 26 -30" fill="none" stroke="#e8c49a" stroke-width="5" stroke-linecap="round"/>')
    out.append(whole(116, 222, 0.95) + whole(200, 120, 0.8))
    # half shell with kernel
    out.append(f'<g transform="translate(284,262)">'
               f'<ellipse cx="0" cy="0" rx="76" ry="84" fill="#c99764" {LINE}/>'
               f'<ellipse cx="0" cy="0" rx="62" ry="70" fill="#7a4f30"/>')
    lobes = [(-26, -34, 22), (26, -34, 22), (-30, 4, 24), (30, 4, 24), (-22, 40, 20), (22, 40, 20)]
    out.append(_blob([(x, y, r) for x, y, r in lobes], "#e6bd84", 5))
    out.append(f'<path d="M0 -60 V62" stroke="#7a4f30" stroke-width="7"/>'
               '<path d="M-36 -40 q8 8 0 16 M30 -12 q-8 10 0 20 M-30 20 q10 6 4 18 M26 34 q-8 6 -2 14" fill="none" stroke="#c9955c" stroke-width="3.5" stroke-linecap="round"/>'
               '</g>')
    # shell bits
    out.append(f'<path d="M66 340 l18 -10 l10 14 z" fill="#c99764" {THIN}/><path d="M346 352 l-14 -12 l-10 12 z" fill="#c99764" {THIN}/>')
    out.append(sparkle(330, 80, 0.8) + sparkle(60, 90, 0.6, "#f48f9b"))
    return "".join(out)


def gourd():
    """葫蘆: a golden bottle gourd, small top bulb and big bottom bulb, red string at its waist, hanging from a vine."""
    out = [shadow(200, 366, 100, 10)]
    out.append(f'<path d="M30 52 Q120 30 200 56 Q280 82 370 50" fill="none" stroke="#6aa85c" stroke-width="9" stroke-linecap="round"/>'
               f'<path d="M80 50 q-6 -20 10 -26 q10 6 4 16" fill="none" stroke="#6aa85c" stroke-width="4" stroke-linecap="round"/>'
               f'<path d="M318 64 q14 14 4 28 q-12 -2 -8 -14" fill="none" stroke="#6aa85c" stroke-width="4" stroke-linecap="round"/>')
    for x, y, a in [(120, 44, 160), (280, 72, 30)]:
        out.append(f'<g transform="translate({x},{y}) rotate({a})"><path d="M0 0 Q14 -40 52 -36 Q70 -10 56 14 Q30 30 0 0 Z" fill="#7cc36c" {THIN}/>'
                   '<path d="M4 0 L48 -14 M20 -6 L30 -28 M30 -8 L52 6" stroke="#fff" stroke-width="3" opacity=".7"/></g>')
    out.append(f'<path d="M200 56 V96" stroke="#6aa85c" stroke-width="8" stroke-linecap="round"/>')
    body = ('M200 92 Q240 92 244 130 Q248 160 222 178 Q300 196 304 274 Q306 352 200 360 Q94 352 96 274 Q100 196 178 178 Q152 160 156 130 Q160 92 200 92 Z')
    out.append(f'<path d="{body}" fill="#f6c453" {LINE}/>'
               '<path d="M132 230 q-18 40 -6 80" fill="none" stroke="#ffe8a3" stroke-width="10" stroke-linecap="round"/>'
               '<path d="M176 114 q-6 16 0 34" fill="none" stroke="#ffe8a3" stroke-width="7" stroke-linecap="round"/>')
    # red string with bow and tassels
    out.append(f'<path d="M176 178 Q200 188 224 178" fill="none" stroke="#e0444f" stroke-width="10" stroke-linecap="round"/>'
               f'<path d="M200 184 q-26 -18 -30 4 q10 14 30 -4 z M200 184 q26 -18 30 4 q-10 14 -30 -4 z" fill="#e0444f" {THIN}/>'
               f'<path d="M196 188 q-10 30 -20 44 M204 188 q10 30 20 44" fill="none" stroke="#e0444f" stroke-width="5" stroke-linecap="round"/>')
    out.append(sparkle(320, 200, 0.8) + sparkle(76, 160, 0.6, "#f48f9b"))
    return "".join(out)


def fox():
    """狐狸: an orange fox sitting, tall pointed ears, white cheeks and chest, a huge bushy tail with a white tip."""
    org, dark = "#f2914a", "#5a4436"
    out = [shadow(200, 360, 140, 12)]
    # tail curling round the right
    out.append(f'<path d="M232 340 Q340 352 350 260 Q356 180 300 140 Q330 210 296 262 Q270 300 232 300 Z" fill="{org}" {LINE}/>')
    out.append(f'<path d="M300 140 Q356 180 350 250 Q330 230 322 200 Q316 166 300 140 Z" fill="#ffffff" {THIN}/>')
    # body
    out.append(f'<path d="M140 350 Q118 270 160 200 L240 200 Q282 270 260 350 Z" fill="{org}" {LINE}/>')
    out.append(f'<path d="M168 210 Q200 260 232 210 Q246 280 220 340 L180 340 Q154 280 168 210 Z" fill="#ffffff"/>')
    # front legs
    for x in (172, 228):
        out.append(f'<rect x="{x - 16}" y="270" width="32" height="84" rx="14" fill="{org}" {LINE}/>'
                   f'<path d="M{x - 15} 334 h30 v6 q0 14 -15 14 q-15 0 -15 -14 z" fill="{dark}"/>')
    # ears
    for s in (-1, 1):
        out.append(f'<path d="M{200 + s * 30} 110 L{200 + s * 78} 30 L{200 + s * 92} 128 Z" fill="{org}" {LINE}/>'
                   f'<path d="M{200 + s * 48} 106 L{200 + s * 76} 52 L{200 + s * 82} 116 Z" fill="#fff1e6"/>'
                   f'<path d="M{200 + s * 70} 44 L{200 + s * 78} 30 L{200 + s * 84} 50 Z" fill="{dark}"/>')
    # head
    out.append(f'<path d="M110 128 Q120 82 200 80 Q280 82 290 128 Q290 170 250 196 L200 226 L150 196 Q110 170 110 128 Z" fill="{org}" {LINE}/>')
    out.append(f'<path d="M116 146 Q150 170 200 160 Q250 170 284 146 Q280 180 248 198 L200 226 L152 198 Q120 180 116 146 Z" fill="#ffffff"/>')
    out.append(f'<path d="M110 128 Q120 82 200 80 Q280 82 290 128 Q290 170 250 196 L200 226 L150 196 Q110 170 110 128 Z" fill="none" {LINE}/>')
    out.append(f'<ellipse cx="200" cy="214" rx="12" ry="9" fill="{dark}"/>')
    out.append(face(200, 140, 0.95, eye_gap=34))
    out.append(sparkle(70, 80, 0.7) + sparkle(80, 300, 0.6, "#f48f9b"))
    return "".join(out)


# ---------- ㄋ ㄚ ㄟ ----------

def loach():
    """泥鰍: slippery brown loaches with whiskers wriggling in a wide bucket of muddy water, one leaping out."""
    out = [shadow(200, 362, 150, 12)]
    out.append(f'<path d="M40 170 L70 344 Q200 372 330 344 L360 170 Z" fill="#a8b2c0" {LINE}/>'
               '<path d="M58 260 Q200 292 342 260 M66 310 Q200 340 334 310" fill="none" stroke="#8d97a6" stroke-width="6"/>'
               '<path d="M66 200 q8 60 16 130" fill="none" stroke="#e6ebf2" stroke-width="8" stroke-linecap="round"/>')
    out.append(f'<ellipse cx="200" cy="170" rx="162" ry="76" fill="#c7ced9" {LINE}/>'
               '<ellipse cx="200" cy="174" rx="146" ry="64" fill="#a88a5c"/>'
               '<path d="M110 150 q30 -10 60 0 M230 210 q30 -10 60 0 M90 200 q20 -8 40 0" fill="none" stroke="#c4a674" stroke-width="4" stroke-linecap="round"/>')

    def fish(x, y, ang, s=1.0):
        body = "M-76 4 Q-60 -10 -30 -12 Q10 -14 50 -14 Q74 -14 78 0 Q74 14 50 14 Q10 14 -30 10 Q-60 10 -76 4 Z"
        return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
                f'<path d="M-70 4 Q-96 -18 -104 4 Q-96 26 -70 4 Z" fill="#7a6a3c" {THIN}/>'
                f'<path d="M-40 -11 Q-20 -30 0 -13 Z" fill="#7a6a3c" {THIN}/>'
                f'<path d="{body}" fill="#8f7f4c" {LINE}/>'
                '<path d="M-60 7 Q0 14 60 8" fill="none" stroke="#d6c58e" stroke-width="6" stroke-linecap="round"/>'
                + "".join(f'<circle cx="{px}" cy="{py}" r="3.2" fill="#5f5530"/>' for px, py in [(-54, -2), (-34, -4), (-14, -6), (6, -6), (26, -6)])
                + f'<circle cx="58" cy="-4" r="5" fill="{EYE}"/><circle cx="59.6" cy="-5.6" r="1.8" fill="#fff"/>'
                f'<path d="M76 0 q14 -6 22 -18 M77 3 q18 -2 26 -4 M76 6 q16 6 22 16" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
                '<path d="M-40 -4 q20 -6 40 -4" fill="none" stroke="#b3a474" stroke-width="4" stroke-linecap="round"/>'
                '</g>')
    out.append(fish(160, 160, 8) + fish(236, 210, 172, 0.95))
    # one leaping out over the rim
    out.append(fish(246, 96, -28, 1.0))
    for x, y in [(150, 96), (320, 60), (330, 120), (190, 60)]:
        out.append(f'<path d="M{x} {y} q-7 -11 0 -20 q7 9 0 20 z" fill="#b8d8ee" {THIN}/>')
    out.append(sparkle(70, 70, 0.6))
    return "".join(out)


def chin():
    """下巴: a smiling child resting the chin on both hands; the chin is ringed with a dashed circle and an arrow."""
    out = [shadow(200, 366, 130, 10)]
    # shoulders
    out.append(f'<path d="M70 366 Q78 290 150 280 L250 280 Q322 290 330 366 Z" fill="#9fd8a8" {LINE}/>')
    # head
    out.append(f'<circle cx="118" cy="168" r="18" fill="{SKIN}" {THIN}/><circle cx="282" cy="168" r="18" fill="{SKIN}" {THIN}/>')
    out.append(f'<ellipse cx="200" cy="160" rx="88" ry="98" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M112 150 Q104 60 200 58 Q296 60 288 150 Q270 110 236 100 Q214 120 172 112 Q130 116 112 150 Z" fill="#5a4436" {THIN}/>')
    out.append(face(200, 168, 1.05))
    # hands cupping under the chin, fingers up along the cheeks
    for sd in (-1, 1):
        out.append(_limb(f"M{200 + sd * 120} 366 Q{200 + sd * 110} 320 {200 + sd * 60} 300", 30, SKIN))
        out.append(f'<g transform="translate({200 + sd * 44},298) rotate({sd * -30})">'
                   + "".join(f'<rect x="{-30 + k * 15}" y="-54" width="15" height="48" rx="7.5" fill="{SKIN}" {THIN}/>' for k in range(4))
                   + f'<ellipse cx="0" cy="0" rx="34" ry="24" fill="{SKIN}" {LINE}/></g>')
    # dashed ring and arrow
    out.append('<ellipse cx="200" cy="246" rx="48" ry="28" fill="none" stroke="#e0444f" stroke-width="6" stroke-dasharray="12 9"/>')
    out.append('<path d="M350 300 Q330 250 268 250" fill="none" stroke="#e0444f" stroke-width="8" stroke-linecap="round"/>'
               '<path d="M284 236 L262 250 L284 266" fill="none" stroke="#e0444f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(sparkle(330, 70, 0.7) + sparkle(64, 80, 0.6, "#f48f9b"))
    return "".join(out)


def tail():
    """尾巴: a puppy from the side wagging a big fluffy curled tail; the tail is ringed with a dashed circle and an arrow."""
    col, ear = "#f2d4a2", "#b98256"
    out = [shadow(180, 352, 140, 12)]
    out.append('<circle cx="300" cy="150" r="74" fill="#fff3b0" opacity=".8"/>')
    # far legs
    for x in (122, 236):
        out.append(f'<rect x="{x}" y="270" width="28" height="74" rx="12" fill="#e2bf88" {LINE}/>')
    # body
    out.append(f'<ellipse cx="190" cy="250" rx="100" ry="60" fill="{col}" {LINE}/>')
    # near legs
    for x in (96, 210):
        out.append(f'<rect x="{x}" y="276" width="32" height="76" rx="14" fill="{col}" {LINE}/>'
                   f'<ellipse cx="{x + 18}" cy="348" rx="24" ry="10" fill="#fff8ec" {THIN}/>')
    # head turned to us
    out.append(f'<circle cx="100" cy="170" r="62" fill="{col}" {LINE}/>'
               f'<path d="M48 140 Q22 160 34 222 Q60 220 64 176 Z" fill="{ear}" {LINE}/>'
               f'<path d="M152 140 Q178 160 166 222 Q140 220 136 176 Z" fill="{ear}" {LINE}/>'
               f'<ellipse cx="100" cy="196" rx="28" ry="20" fill="#fff8ec" {THIN}/>'
               f'<ellipse cx="100" cy="186" rx="10" ry="7" fill="{EYE}"/>'
               + face(100, 168, 0.8, eye_gap=30))
    # big fluffy tail curling up from the rump
    pts = []
    chain = [((282, 236), (318, 214), (316, 170)), ((316, 170), (314, 120), (280, 112)), ((280, 112), (256, 112), (262, 136))]
    for (x0, y0), (cx, cy), (x1, y1) in chain:
        for i in range(7):
            t = i / 7
            pts.append(((1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1))
    n = len(pts)
    out.append(_blob([(x, y, 26 - 12 * i / n) for i, (x, y) in enumerate(pts)], col, 6))
    out.append('<path d="M300 214 Q320 180 306 138" fill="none" stroke="#fff8ec" stroke-width="8" stroke-linecap="round"/>')
    # wag lines
    for d in ["M356 110 q16 30 0 60", "M376 96 q24 44 0 90", "M236 84 q-14 -10 -10 -30"]:
        out.append(f'<path d="{d}" fill="none" stroke="#f48f9b" stroke-width="6" stroke-linecap="round"/>')
    # dashed ring + arrow pointing at the tail
    out.append('<ellipse cx="296" cy="172" rx="66" ry="80" fill="none" stroke="#e0444f" stroke-width="6" stroke-dasharray="12 9"/>')
    out.append('<path d="M350 340 Q370 290 334 252" fill="none" stroke="#e0444f" stroke-width="8" stroke-linecap="round"/>'
               '<path d="M332 276 L330 250 L354 258" fill="none" stroke="#e0444f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(sparkle(60, 60, 0.7) + sparkle(200, 60, 0.6, "#f48f9b"))
    return "".join(out)


# ---------- ㄓ ㄔ ----------

def fingernail():
    """指甲: a hand with fingers spread and shiny pink painted nails, a nail clipper beside it."""
    out = [shadow(170, 362, 110, 10)]
    # wrist & palm (back of hand)
    out.append(f'<path d="M130 366 L136 300 Q110 260 116 220 L246 220 Q250 270 224 300 L228 366 Z" fill="{SKIN}" {LINE}/>')
    fingers = [(-56, 116, 200, -34, 22), (-14, 150, 200, -10, 24), (30, 166, 200, 6, 24), (72, 146, 202, 22, 22)]
    for dx, ln, by, ang, w in fingers:
        x = 180 + dx
        out.append(f'<g transform="translate({x},{by}) rotate({ang})">'
                   f'<rect x="{-w}" y="{-ln}" width="{2 * w}" height="{ln + 30}" rx="{w}" fill="{SKIN}" {LINE}/>'
                   f'<path d="M{-w + 7} {-ln + 34} Q{-w + 7} {-ln + 8} 0 {-ln + 8} Q{w - 7} {-ln + 8} {w - 7} {-ln + 34} Z" fill="#f48f9b" {THIN}/>'
                   f'<path d="M{-w + 12} {-ln + 28} q0 -10 6 -14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
                   '</g>')
    # thumb
    out.append(f'<g transform="translate(118,262) rotate(-62)">'
               f'<rect x="-22" y="-92" width="44" height="110" rx="22" fill="{SKIN}" {LINE}/>'
               f'<path d="M-15 -60 Q-15 -84 0 -84 Q15 -84 15 -60 Z" fill="#f48f9b" {THIN}/>'
               '<path d="M-10 -66 q0 -8 5 -12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>')
    # knuckle lines
    out.append(f'<path d="M150 240 q6 4 12 0 M188 236 q6 4 12 0 M224 240 q6 4 12 0" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round" opacity=".6"/>')
    # nail clipper
    out.append(f'<g transform="translate(316,300) rotate(-30)">'
               f'<rect x="-14" y="-60" width="28" height="104" rx="10" fill="#c7ced9" {LINE}/>'
               f'<rect x="-10" y="-46" width="20" height="86" rx="8" fill="#e6ebf2" {THIN}/>'
               f'<circle cx="0" cy="-48" r="6" fill="#8d97a6"/>'
               f'<path d="M-12 -62 h24" stroke="{INK}" stroke-width="4" stroke-linecap="round"/></g>')
    out.append(sparkle(46, 76, 0.7, "#f48f9b") + sparkle(320, 60, 0.7) + sparkle(214, 40, 0.5, "#ffffff"))
    return "".join(out)


def sesame():
    """芝麻: a bowl heaped with tiny black and white sesame seeds, a wooden scoop of seeds and an opened sesame pod."""
    out = [shadow(170, 356, 140, 12)]
    seed = 'M0 -5 Q4 0 0 6 Q-4 0 0 -5 Z'
    # heap in bowl
    out.append(f'<path d="M50 220 Q60 120 170 116 Q280 120 290 220 Z" fill="#f6ead2" {LINE}/>')
    import random
    rnd = random.Random(7)
    seeds = []
    for _ in range(150):
        x = rnd.uniform(66, 274)
        top = 220 - (100 * (1 - ((x - 170) / 106) ** 2))
        y = rnd.uniform(top + 6, 214)
        c = "#3c3633" if rnd.random() < 0.45 else "#fff8ec"
        seeds.append(f'<path transform="translate({x:.1f},{y:.1f}) rotate({rnd.randint(0, 180)}) scale(1.8)" d="{seed}" fill="{c}" stroke="#b39a80" stroke-width="0.8"/>')
    out.append("".join(seeds))
    # bowl
    out.append(f'<path d="M36 214 H304 Q300 330 170 340 Q40 330 36 214 Z" fill="#8fc3ea" {LINE}/>'
               '<path d="M60 250 Q170 270 280 250" fill="none" stroke="#ffffff" stroke-width="6" opacity=".8"/>'
               f'<rect x="130" y="334" width="80" height="18" rx="6" fill="#7ab0db" {THIN}/>')
    # scoop
    out.append(f'<g transform="translate(300,300) rotate(-24)">'
               f'<rect x="-6" y="-8" width="80" height="16" rx="7" fill="#d9a877" {THIN}/>'
               f'<path d="M-6 -22 Q-60 -22 -60 0 Q-60 22 -6 22 Z" fill="#e8c48d" {LINE}/></g>')
    for i in range(14):
        x, y = 262 + rnd.uniform(-14, 14), 320 + rnd.uniform(-8, 8)
        out.append(f'<path transform="translate({x:.1f},{y:.1f}) rotate({rnd.randint(0, 180)}) scale(1.3)" d="{seed}" fill="{"#3c3633" if i % 2 else "#fff8ec"}" stroke="#b39a80" stroke-width="0.8"/>')
    # sesame pod
    out.append(f'<g transform="translate(320,120) rotate(20)">'
               f'<path d="M0 -70 Q30 -40 26 30 Q20 64 0 70 Q-20 64 -26 30 Q-30 -40 0 -70 Z" fill="#a9cd86" {LINE}/>'
               f'<path d="M0 -60 V64" stroke="{INK}" stroke-width="3"/>'
               f'<path d="M-6 -20 Q-14 10 -4 40 H6 Q14 10 6 -20 Z" fill="#f6ead2" {THIN}/>'
               + "".join(f'<path transform="translate(0,{yy}) scale(1.3)" d="{seed}" fill="#fff8ec" stroke="#b39a80" stroke-width="0.8"/>' for yy in (-8, 8, 24))
               + f'<path d="M0 -70 v-14" stroke="#6aa85c" stroke-width="5" stroke-linecap="round"/></g>')
    out.append(sparkle(70, 80, 0.7) + sparkle(220, 60, 0.6, "#f48f9b"))
    return "".join(out)


def drawer():
    """抽屜: a small wooden chest of drawers with the top drawer pulled right out, socks and a toy ball inside."""
    out = [shadow(200, 364, 150, 12)]
    wood, dark = "#e0b07a", "#c4935f"
    # chest
    out.append(f'<rect x="70" y="120" width="260" height="230" rx="10" fill="{wood}" {LINE}/>'
               f'<rect x="60" y="108" width="280" height="22" rx="8" fill="{dark}" {LINE}/>'
               f'<rect x="84" y="350" width="22" height="14" rx="3" fill="{dark}" {THIN}/><rect x="294" y="350" width="22" height="14" rx="3" fill="{dark}" {THIN}/>')
    # empty hole where the top drawer was
    out.append(f'<rect x="88" y="142" width="224" height="60" rx="4" fill="#7a5238" {THIN}/>')
    for y in (214, 282):
        out.append(f'<rect x="88" y="{y}" width="224" height="58" rx="6" fill="#ecc28e" {THIN}/>'
                   f'<rect x="178" y="{y + 22}" width="44" height="14" rx="7" fill="#8a5a36" {THIN}/>')
    # pulled-out drawer (sticks out toward the viewer, lower and bigger)
    out.append(f'<path d="M80 150 L320 150 L346 196 L54 196 Z" fill="#c4935f" {LINE}/>')
    # contents
    out.append(f'<path d="M96 184 q4 -40 20 -44 h14 v20 q14 0 16 14 v10 z" fill="#f48f9b" {THIN}/>'
               '<path d="M118 152 h12" stroke="#ffffff" stroke-width="5"/>'
               f'<path d="M150 186 q2 -44 18 -46 h14 v24 q16 0 18 14 v8 z" fill="#8fc3ea" {THIN}/>'
               '<path d="M168 152 h14 M168 160 h14" stroke="#ffffff" stroke-width="4"/>'
               f'<circle cx="256" cy="160" r="30" fill="#f6c453" {LINE}/>'
               '<path d="M228 154 q28 14 56 0 M256 130 q-10 30 0 60" fill="none" stroke="#ef6b6b" stroke-width="5"/>'
               f'<rect x="292" y="146" width="28" height="40" rx="6" fill="#9fd8a8" {THIN}/>')
    out.append(f'<path d="M54 196 L346 196 L340 250 L60 250 Z" fill="{wood}" {LINE}/>'
               f'<rect x="174" y="214" width="52" height="16" rx="8" fill="#8a5a36" {THIN}/>')
    # cover lower drawers partly hidden by the front
    out.append(sparkle(340, 80, 0.8) + sparkle(60, 70, 0.6, "#f48f9b"))
    return "".join(out)


def stinky_tofu():
    """臭豆腐: crispy golden fried tofu cubes on a plate with pickled cabbage and chilli, wavy green smell lines rising."""
    out = [shadow(200, 344, 170, 12)]
    out.append(f'<ellipse cx="200" cy="280" rx="176" ry="72" fill="#ffffff" {LINE}/>'
               '<ellipse cx="200" cy="280" rx="140" ry="52" fill="none" stroke="#bcd7f5" stroke-width="6"/>')

    def cube(x, y, s=1.0):
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<path d="M-40 -20 L-16 -44 H48 L24 -20 Z" fill="#f2b04a" {THIN}/>'
                f'<path d="M24 -20 L48 -44 V12 L24 36 Z" fill="#c9792e" {THIN}/>'
                f'<rect x="-40" y="-20" width="64" height="56" rx="4" fill="#e0952f" {THIN}/>'
                + "".join(f'<circle cx="{px}" cy="{py}" r="3" fill="#a85f22"/>' for px, py in [(-28, -6), (-10, 6), (8, -8), (-22, 22), (12, 20), (0, -32), (20, -34), (36, -2)])
                + '</g>')
    out.append(cube(150, 260) + cube(232, 252) + cube(190, 300, 1.05))
    # pickled cabbage pile with chilli
    parts = [(296, 286, 24), (320, 270, 20), (316, 300, 20), (280, 306, 16)]
    out.append(_blob(parts, "#e7f0c6", 5))
    out.append('<path d="M282 282 q14 -8 30 0 M290 300 q12 -6 26 2 M304 266 q10 -6 22 0" fill="none" stroke="#b5cf7a" stroke-width="4" stroke-linecap="round"/>')
    out.append(''.join(f'<rect x="{x}" y="{y}" width="10" height="5" rx="2" fill="#e0444f" transform="rotate(30 {x} {y})"/>' for x, y in [(300, 280), (318, 296), (288, 296)]))
    # toothpick
    out.append(f'<path d="M232 230 L268 170" stroke="#e8c48d" stroke-width="6" stroke-linecap="round"/>')
    # smell lines
    for x in (120, 190, 260):
        out.append(f'<path d="M{x} 200 q-18 -22 0 -44 q18 -22 0 -44 q-18 -22 0 -44" fill="none" stroke="#9ccc65" stroke-width="8" stroke-linecap="round"/>')
    out.append(f'<path d="M330 140 q-10 -14 0 -28 q10 -14 0 -28" fill="none" stroke="#9ccc65" stroke-width="6" stroke-linecap="round" opacity=".7"/>'
               f'<path d="M70 150 q-10 -14 0 -28 q10 -14 0 -28" fill="none" stroke="#9ccc65" stroke-width="6" stroke-linecap="round" opacity=".7"/>')
    return "".join(out)


# ---------- ㄕ ㄣ ----------

def shumai():
    """燒賣: open-topped shumai in yellow frilly wrappers with an orange dot on top, sitting in a round bamboo steamer."""
    out = [shadow(200, 360, 170, 12)]
    # steamer back rim
    out.append(f'<ellipse cx="200" cy="200" rx="170" ry="56" fill="#d9b27a" {LINE}/>'
               f'<ellipse cx="200" cy="206" rx="152" ry="44" fill="#f1e3bf"/>'
               '<path d="M60 206 H340 M80 222 H320" stroke="#e1cf9f" stroke-width="4"/>')

    def shu(x, y, s=1.0):
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<path d="M-36 -40 Q-44 10 -30 34 Q0 46 30 34 Q44 10 36 -40 Z" fill="#f6d36b" {LINE}/>'
                '<path d="M-28 -10 q4 20 0 40 M-10 -6 q2 22 0 40 M10 -6 q-2 22 0 40 M28 -10 q-4 20 0 40" fill="none" stroke="#e0b04a" stroke-width="3"/>'
                f'<path d="M-40 -40 q8 -8 14 0 q8 -8 14 0 q8 -8 14 0 q8 -8 14 0 q8 -8 14 0 q8 -8 14 0" fill="#f6d36b" {THIN}/>'
                f'<ellipse cx="0" cy="-42" rx="32" ry="12" fill="#e9b6a0" {THIN}/>'
                '<circle cx="0" cy="-46" r="8" fill="#ff8a3d"/><circle cx="-3" cy="-49" r="2.5" fill="#ffd0a8"/>'
                '<circle cx="-16" cy="-40" r="2.6" fill="#7cc36c"/><circle cx="16" cy="-42" r="2.6" fill="#7cc36c"/>'
                '</g>')
    out.append(shu(140, 196, 0.95) + shu(260, 196, 0.95) + shu(200, 236, 1.05))
    out.append(shu(110, 250, 0.9) + shu(290, 250, 0.9))
    # steamer front band
    out.append(f'<path d="M30 200 Q30 300 200 304 Q370 300 370 200 L370 270 Q370 352 200 356 Q30 352 30 270 Z" fill="#d9b27a" {LINE}/>'
               '<path d="M36 290 Q200 340 364 290" fill="none" stroke="#b98a52" stroke-width="5"/>'
               + "".join(f'<path d="M{x} {300 + abs(x - 200) * -0.25 + 20} v28" stroke="#b98a52" stroke-width="4"/>' for x in range(60, 360, 30)))
    # steam
    for x in (150, 250):
        out.append(f'<path d="M{x} 120 q-14 -16 0 -32 q14 -16 0 -32" fill="none" stroke="#c9d6e3" stroke-width="7" stroke-linecap="round"/>')
    return "".join(out)


def wonton():
    """餛飩: a bowl of clear soup with floppy silky wontons trailing thin wrapper tails, green onion and a spoon."""
    out = [shadow(200, 360, 160, 12)]
    out.append(f'<ellipse cx="200" cy="200" rx="166" ry="58" fill="#ffffff" {LINE}/>'
               '<ellipse cx="200" cy="204" rx="146" ry="46" fill="#efc77e"/>')

    def wt(x, y, a, s=1.0):
        wrap = ("M-14 -20 Q-4 -34 8 -22 Q24 -30 30 -12 Q52 -10 58 8 Q66 26 48 30 Q40 20 30 24 Q14 34 -2 26 "
                "Q-20 36 -34 24 Q-50 32 -64 22 Q-58 4 -40 0 Q-40 -18 -14 -20 Z")
        return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})">'
                f'<path d="{wrap}" fill="#fdf6ea" fill-opacity=".92" {THIN}/>'
                '<path d="M-30 18 q10 -6 18 2 M20 20 q10 -8 22 -2 M-50 18 q6 -6 14 -4" fill="none" stroke="#e8dcc6" stroke-width="3" stroke-linecap="round"/>'
                '<ellipse cx="-4" cy="-2" rx="15" ry="11" fill="#f0a896" opacity=".55"/>'
                '<path d="M-10 -22 q8 6 2 14 M6 -22 q-6 6 0 14" fill="none" stroke="#e8dcc6" stroke-width="3" stroke-linecap="round"/>'
                '<path d="M-28 -6 q6 -10 16 -12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
                '</g>')
    out.append(wt(128, 190, -10) + wt(266, 190, 14, 0.95) + wt(196, 222, 2, 1.05))
    out.append(''.join(f'<circle cx="{x}" cy="{y}" r="6" fill="#7cc36c" stroke="#5fa35a" stroke-width="2"/><circle cx="{x}" cy="{y}" r="2.4" fill="#e7f6d6"/>'
                       for x, y in [(98, 214), (172, 172), (300, 214), (228, 170), (282, 172), (150, 236), (246, 238)]))
    out.append(''.join(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="3" fill="#ffe8a3"/>' for x, y in [(86, 196), (318, 196), (200, 180)]))
    # bowl body
    out.append(f'<path d="M34 200 Q40 330 200 340 Q360 330 366 200 Q300 254 200 256 Q100 254 34 200 Z" fill="#f4f0e8" {LINE}/>'
               '<path d="M60 250 Q200 300 340 250" fill="none" stroke="#8fc3ea" stroke-width="7"/>'
               '<path d="M70 270 Q200 318 330 270" fill="none" stroke="#8fc3ea" stroke-width="3"/>'
               f'<rect x="150" y="334" width="100" height="18" rx="6" fill="#e6dfd2" {THIN}/>')
    # spoon
    out.append(f'<g transform="translate(320,150) rotate(-40)"><rect x="-8" y="-100" width="16" height="90" rx="8" fill="#ffffff" {THIN}/>'
               f'<ellipse cx="0" cy="0" rx="26" ry="20" fill="#ffffff" {LINE}/></g>')
    for x in (160, 240):
        out.append(f'<path d="M{x} 120 q-14 -16 0 -32 q14 -16 0 -32" fill="none" stroke="#c9d6e3" stroke-width="7" stroke-linecap="round"/>')
    return "".join(out)


# ---------- ㄨ ㄥ ----------

def ranch():
    """牧場: a green pasture with a wooden fence, a cow and a sheep grazing in front and more of the herd on the hill."""
    out = [f'<defs><clipPath id="rnc"><rect x="24" y="40" width="352" height="320" rx="30"/></clipPath></defs>',
           '<g clip-path="url(#rnc)">',
           '<rect x="24" y="40" width="352" height="320" fill="#cfeafb"/>',
           '<circle cx="320" cy="92" r="26" fill="#ffd36b"/>',
           '<path d="M24 190 Q120 140 220 170 Q300 190 376 160 V360 H24 Z" fill="#a8dc8c"/>',
           '<path d="M24 230 Q160 200 376 230 V360 H24 Z" fill="#8fd07d"/>']
    # more of the herd grazing on the far hill
    for x, y in [(250, 168), (300, 176), (340, 164)]:
        out.append(_blob([(x - 8, y, 10), (x + 4, y - 4, 11), (x + 12, y + 2, 9)], "#fffaf0", 4)
                   + f'<rect x="{x - 8}" y="{y + 8}" width="5" height="10" fill="#5a4436"/><rect x="{x + 8}" y="{y + 8}" width="5" height="10" fill="#5a4436"/>'
                   + f'<ellipse cx="{x + 22}" cy="{y + 6}" rx="6" ry="8" fill="#5a4436"/>')
    out.append(f'<g transform="translate(90,186) scale(.5)"><rect x="-40" y="-24" width="80" height="48" rx="20" fill="#ffffff" {LINE}/>'
               '<path d="M-14 -24 q12 16 -2 32 q-16 -4 -16 -20 z" fill="#5a4436"/>'
               f'<ellipse cx="-50" cy="6" rx="18" ry="20" fill="#ffffff" {LINE}/>'
               + "".join(f'<rect x="{x}" y="18" width="12" height="26" rx="4" fill="#ffffff" {THIN}/>' for x in (-30, 20)) + '</g>')
    # cow
    out.append(f'<g transform="translate(150,236)">'
               f'<rect x="-56" y="-30" width="112" height="60" rx="26" fill="#ffffff" {LINE}/>'
               '<path d="M-30 -30 q14 20 -4 40 q-20 -4 -20 -24 z M20 -10 q20 -8 26 10 q-12 14 -26 4 z" fill="#5a4436"/>'
               + "".join(f'<rect x="{x}" y="22" width="14" height="34" rx="5" fill="#ffffff" {THIN}/>' for x in (-44, -20, 14, 34))
               + f'<path d="M56 -12 q14 14 8 34" fill="none" {THIN}/>'
               f'<ellipse cx="-70" cy="10" rx="24" ry="28" fill="#ffffff" {LINE}/>'
               f'<ellipse cx="-74" cy="28" rx="20" ry="13" fill="#f9b7c6" {THIN}/>'
               f'<path d="M-86 -14 l-16 -6 M-56 -14 l14 -8" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
               f'<circle cx="-80" cy="4" r="3.5" fill="{EYE}"/><circle cx="-62" cy="4" r="3.5" fill="{EYE}"/>'
               '</g>')
    # sheep grazing (head down)
    out.append(f'<g transform="translate(276,264)">'
               + _blob([(-22, -6, 22), (0, -14, 24), (22, -6, 22), (0, 8, 22), (-26, 10, 16), (26, 10, 16)], "#fffaf0", 5)
               + "".join(f'<rect x="{x}" y="18" width="10" height="26" rx="4" fill="#5a4436"/>' for x in (-24, -6, 10, 22))
               + f'<ellipse cx="48" cy="20" rx="14" ry="18" fill="#5a4436" transform="rotate(-30 48 20)"/>'
               '<circle cx="52" cy="14" r="2.5" fill="#fff"/></g>')
    # fence in front
    out.append(f'<path d="M24 310 H376 M24 336 H376" stroke="{INK}" stroke-width="14"/>'
               '<path d="M24 310 H376 M24 336 H376" stroke="#e8c48d" stroke-width="8"/>')
    for x in range(44, 376, 56):
        out.append(f'<path d="M{x - 9} 366 V296 L{x} 286 L{x + 9} 296 V366 Z" fill="#d9a877" {THIN}/>')
    out.append('</g>')
    out.append(f'<rect x="24" y="40" width="352" height="320" rx="30" fill="none" {LINE}/>')
    return "".join(out)


def parking_lot():
    """停車場: a car park from above: rows of coloured cars in painted bays and a big blue P sign."""
    out = [f'<rect x="24" y="60" width="352" height="300" rx="26" fill="#a3aab6" {LINE}/>']
    # bay lines
    for y0, y1 in [(70, 160), (260, 350)]:
        for x in range(40, 372, 66):
            out.append(f'<path d="M{x} {y0} V{y1}" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>')
    out.append('<path d="M40 210 H360" stroke="#ffffff" stroke-width="5" stroke-dasharray="22 16"/>'
               '<path d="M300 210 l-16 -10 M300 210 l-16 10" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')

    def car(x, y, col, flip=False):
        r = 180 if flip else 0
        return (f'<g transform="translate({x},{y}) rotate({r})">'
                f'<rect x="-25" y="-40" width="50" height="80" rx="16" fill="{col}" {THIN}/>'
                f'<path d="M-18 -18 Q0 -28 18 -18 L16 -4 H-16 Z" fill="#cfe9fb" {THIN}/>'
                f'<path d="M-16 18 H16 L18 28 Q0 34 -18 28 Z" fill="#cfe9fb" {THIN}/>'
                '<rect x="-14" y="0" width="28" height="14" rx="4" fill="#ffffff" opacity=".35"/>'
                '<circle cx="-15" cy="-36" r="4" fill="#fff3b0"/><circle cx="15" cy="-36" r="4" fill="#fff3b0"/>'
                '</g>')
    cols = ["#ef6b6b", "#8fc3ea", None, "#f6c453", "#9fd8a8"]
    for i, c in enumerate(cols):
        if c:
            out.append(car(73 + i * 66, 116, c, flip=True))
    for i, c in enumerate(["#f9b7c6", None, "#b9a2e3", "#f2914a", None]):
        if c:
            out.append(car(73 + i * 66, 304, c))
    # P sign on a pole
    out.append(f'<path d="M330 380 V150" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
               '<path d="M330 380 V150" stroke="#c7ced9" stroke-width="7" stroke-linecap="round"/>'
               f'<rect x="268" y="24" width="124" height="124" rx="22" fill="#2f78d6" {LINE}/>'
               '<rect x="280" y="36" width="100" height="100" rx="14" fill="none" stroke="#ffffff" stroke-width="4"/>'
               '<path d="M308 124 V52 H340 Q366 52 366 76 Q366 100 340 100 H308" fill="none" stroke="#ffffff" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>')
    return "".join(out)


ART = {
    "glass-pane": glass_pane,
    "mint": mint,
    "loquat": loquat,
    
    "bottom": bottom,
    "rose": rose,
    "cotton": cotton,
    "candied-hawthorn": candied_hawthorn,
    "walnut": walnut,
    "gourd": gourd,
    "fox": fox,
    "loach": loach,
    "chin": chin,
    "tail": tail,
    "fingernail": fingernail,
    "sesame": sesame,
    "drawer": drawer,
    "stinky-tofu": stinky_tofu,
    "shumai": shumai,
    "wonton": wonton,
    "ranch": ranch,
    "parking-lot": parking_lot,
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
