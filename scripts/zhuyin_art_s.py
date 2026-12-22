#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part s.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_s.py                  # every picture in this part
    python3 scripts/zhuyin_art_s.py santa            # one picture
    python3 scripts/zhuyin_art_s.py --sheet out.png  # also a contact sheet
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


# ---------- ㄕ ----------

def santa():
    """聖誕老人: Santa's head and shoulders, red hat with a white pompom, big white beard."""
    coat = (f'<path d="M70 378 C74 318 130 296 200 296 C270 296 326 318 330 378 Z" fill="#e8504a" {LINE}/>'
            f'<path d="M180 300 h40 v78 h-40 Z" fill="#ffffff" {THIN}/>'
            '<circle cx="200" cy="330" r="6" fill="#5a4436"/><circle cx="200" cy="360" r="6" fill="#5a4436"/>')
    head = f'<ellipse cx="200" cy="196" rx="74" ry="72" fill="{SKIN}" {LINE}/>'
    beard = (f'<path d="M122 206 C118 270 150 330 200 336 C250 330 282 270 278 206 C262 230 244 238 230 232 '
             f'C214 246 186 246 170 232 C156 238 138 230 122 206 Z" fill="#ffffff" {LINE}/>'
             '<path d="M160 262 q8 26 0 46 M200 270 v48 M240 262 q-8 26 0 46" fill="none" stroke="#e6ddd3" stroke-width="4" stroke-linecap="round"/>')
    mous = (f'<path d="M200 222 C186 206 160 210 150 226 C168 234 188 234 200 226 Z" fill="#ffffff" {THIN}/>'
            f'<path d="M200 222 C214 206 240 210 250 226 C232 234 212 234 200 226 Z" fill="#ffffff" {THIN}/>')
    nose = f'<ellipse cx="200" cy="208" rx="14" ry="12" fill="#f4a3a0" {THIN}/>'
    mouth = '<path d="M190 240 q10 10 20 0" fill="#e97a7a" stroke="#5a4436" stroke-width="3" stroke-linejoin="round"/>'
    eyes = (f'<path d="M166 178 q10 -10 20 0 M214 178 q10 -10 20 0" fill="none" stroke="{EYE}" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M156 160 q16 -12 34 -4 M210 156 q18 -8 34 4" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>'
            f'<path d="M156 160 q16 -12 34 -4 M210 156 q18 -8 34 4" fill="none" stroke="#d8cfc5" stroke-width="2"/>'
            f'<ellipse cx="150" cy="200" rx="12" ry="8" fill="{BLUSH}" opacity=".8"/><ellipse cx="250" cy="200" rx="12" ry="8" fill="{BLUSH}" opacity=".8"/>')
    hat = (f'<path d="M126 150 C130 70 210 40 280 70 C320 90 340 130 336 170 C322 130 296 110 270 112 C270 130 274 140 274 150 Z" '
           f'fill="#e8504a" {LINE}/>'
           f'<rect x="114" y="132" width="172" height="36" rx="18" fill="#ffffff" {LINE}/>'
           f'<circle cx="336" cy="178" r="24" fill="#ffffff" {LINE}/>'
           '<path d="M170 90 q30 -24 70 -22" fill="none" stroke="#f28a84" stroke-width="8" stroke-linecap="round"/>')
    ears = (f'<ellipse cx="124" cy="196" rx="12" ry="18" fill="{SKIN}" {THIN}/>'
            f'<ellipse cx="276" cy="196" rx="12" ry="18" fill="{SKIN}" {THIN}/>')
    return (shadow(200, 380, 130, 6) + coat + ears + head + eyes + beard + mouth + mous + nose + hat
            + sparkle(60, 80, 0.9) + sparkle(80, 260, 0.6, "#8fc3ea") + sparkle(352, 270, 0.7))


# ---------- ㄖ ----------

def thermos():
    """熱水瓶: a tall old-style Taiwanese hot-water flask: flower-print body, cap with a push top, carry handle, steam."""
    steam = ('<path d="M286 96 q-14 -16 0 -30 q14 -14 0 -30 M318 108 q-12 -14 0 -26 q12 -12 0 -24" fill="none" '
             'stroke="#c9d8e6" stroke-width="7" stroke-linecap="round"/>')
    body = f'<path d="M126 132 H274 V330 q0 26 -26 26 H152 q-26 0 -26 -26 Z" fill="#f48f9b" {LINE}/>'
    band = (f'<rect x="120" y="322" width="160" height="38" rx="14" fill="#cfd8e2" {LINE}/>'
            f'<rect x="120" y="124" width="160" height="28" rx="10" fill="#cfd8e2" {LINE}/>')
    cap = (f'<path d="M134 128 C136 92 160 80 200 80 C240 80 264 92 266 128 Z" fill="#e8504a" {LINE}/>'
           f'<ellipse cx="200" cy="80" rx="30" ry="12" fill="#f6c453" {THIN}/>'
           f'<path d="M232 98 L270 84 q10 -2 8 8 L250 112 Z" fill="#cfd8e2" {THIN}/>')
    handle = _outlined("M136 112 C110 30 290 30 264 112", "#cfd8e2", 12)
    flower = []
    for cx, cy, r, col in [(176, 214, 34, "#ffffff"), (238, 262, 24, "#ffe08a"), (168, 292, 18, "#ffffff")]:
        for a in range(0, 360, 72):
            x = cx + r * 0.55 * math.cos(math.radians(a - 90))
            y = cy + r * 0.55 * math.sin(math.radians(a - 90))
            flower.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r * 0.45:.1f}" fill="{col}" {THIN}/>')
        flower.append(f'<circle cx="{cx}" cy="{cy}" r="{r * 0.28:.1f}" fill="#f6c453"/>')
    leaves = ('<path d="M206 200 q24 -14 40 6 q-22 12 -40 -6 Z M200 250 q-6 22 -28 22 q4 -20 28 -22 Z" fill="#8fd07d" '
              f'{THIN}/>')
    shine = '<path d="M144 170 V300" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".55"/>'
    return (shadow(200, 362, 110, 10) + steam + body + leaves + "".join(flower) + shine + band
            + handle + cap + sparkle(70, 90, 0.8) + sparkle(330, 300, 0.6, "#8fc3ea"))


def _gummy_bear(x, y, s, rot, col, dark):
    return (f'<g transform="translate({x},{y}) rotate({rot}) scale({s})">'
            f'<ellipse cx="-36" cy="40" rx="20" ry="16" fill="{col}" stroke="{dark}" stroke-width="5"/>'
            f'<ellipse cx="36" cy="40" rx="20" ry="16" fill="{col}" stroke="{dark}" stroke-width="5"/>'
            f'<ellipse cx="-42" cy="-6" rx="16" ry="20" fill="{col}" stroke="{dark}" stroke-width="5"/>'
            f'<ellipse cx="42" cy="-6" rx="16" ry="20" fill="{col}" stroke="{dark}" stroke-width="5"/>'
            f'<ellipse cx="0" cy="14" rx="40" ry="44" fill="{col}" stroke="{dark}" stroke-width="5"/>'
            f'<circle cx="-30" cy="-72" r="15" fill="{col}" stroke="{dark}" stroke-width="5"/>'
            f'<circle cx="30" cy="-72" r="15" fill="{col}" stroke="{dark}" stroke-width="5"/>'
            f'<ellipse cx="0" cy="-48" rx="40" ry="34" fill="{col}" stroke="{dark}" stroke-width="5"/>'
            f'<ellipse cx="0" cy="-38" rx="16" ry="11" fill="#ffffff" opacity=".35"/>'
            f'<circle cx="-14" cy="-54" r="5" fill="{dark}"/><circle cx="14" cy="-54" r="5" fill="{dark}"/>'
            f'<circle cx="0" cy="-40" r="4.5" fill="{dark}"/>'
            '<path d="M-22 -10 q-6 30 4 50" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
            '<circle cx="-24" cy="-64" r="5" fill="#fff" opacity=".7"/>'
            '</g>')


def gummy():
    """軟糖: three jelly gummy bears, red, green and yellow, shiny and see-through."""
    return (shadow(200, 352, 165, 12)
            + _gummy_bear(108, 240, 1.05, -14, "#8fd07d", "#4f9a4f")
            + _gummy_bear(292, 240, 1.05, 14, "#ffcf4a", "#d39a1e")
            + _gummy_bear(200, 236, 1.25, 0, "#f2646a", "#b8333c")
            + sparkle(60, 80, 0.9) + sparkle(340, 76, 0.7, "#f9b7c6"))


def cheese():
    """乳酪: a yellow wedge of cheese with holes."""
    top = f'<path d="M60 200 L250 120 L350 176 L160 256 Z" fill="#ffe27a" {LINE}/>'
    front = f'<path d="M60 200 L160 256 V340 L60 284 Z" fill="#f6c453" {LINE}/>'
    side = f'<path d="M160 256 L350 176 V262 L160 340 Z" fill="#ffd65c" {LINE}/>'
    holes = "".join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#e8b23c" {THIN}/>'
                    for x, y, rx, ry in [(210, 272, 18, 20), (290, 240, 13, 15), (260, 300, 10, 12), (318, 280, 8, 10),
                                         (98, 258, 11, 14), (132, 300, 9, 11)])
    top_holes = "".join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#f6c453" {THIN}/>'
                        for x, y, rx, ry in [(180, 190, 18, 9), (256, 162, 12, 6), (130, 214, 9, 5)])
    shine = '<path d="M100 196 L230 142" stroke="#fff6c8" stroke-width="8" stroke-linecap="round"/>'
    return (shadow(205, 340, 160, 14) + top + front + side + holes + top_holes + shine
            + sparkle(330, 80, 0.9) + sparkle(70, 110, 0.6, "#f9b7c6"))


def bawan():
    """肉圓: a Taiwanese bawan - a big translucent dumpling in a dish with red sauce and coriander."""
    dish = (f'<ellipse cx="200" cy="282" rx="172" ry="74" fill="#ffffff" {LINE}/>'
            '<ellipse cx="200" cy="276" rx="140" ry="52" fill="#f3f7fb" stroke="#bcd7f5" stroke-width="5"/>'
            '<path d="M48 282 q152 64 304 0" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-dasharray="12 10"/>')
    bun = (f'<path d="M86 262 C86 162 150 132 200 132 C250 132 314 162 314 262 C280 290 120 290 86 262 Z" fill="#f4e6d6" {LINE}/>'
           '<path d="M120 250 C120 190 160 168 200 168 C240 168 280 190 280 250" fill="none" stroke="#e8d2bb" stroke-width="5"/>'
           '<ellipse cx="200" cy="222" rx="54" ry="28" fill="#c98a5d" opacity=".45"/>')
    sauce = (f'<path d="M110 220 C120 158 170 142 204 144 C250 146 286 168 292 222 C284 238 270 230 262 246 C250 230 236 252 220 236 '
             f'C206 254 190 234 176 248 C164 230 148 248 136 232 C126 244 112 236 110 220 Z" fill="#e8504a" {LINE}/>'
             '<path d="M150 174 q30 -20 70 -16" fill="none" stroke="#f79a8c" stroke-width="8" stroke-linecap="round"/>')
    white = '<path d="M140 210 q30 -14 60 0 t60 0" fill="none" stroke="#fff4dc" stroke-width="7" stroke-linecap="round"/>'
    cor = []
    for x, y, r in [(188, 156, -20), (220, 162, 30), (204, 146, 0)]:
        cor.append(f'<g transform="translate({x},{y}) rotate({r})">'
                   f'<circle cx="-8" cy="0" r="8" fill="#6cbf5f" {THIN}/><circle cx="8" cy="0" r="8" fill="#6cbf5f" {THIN}/>'
                   f'<circle cx="0" cy="-10" r="8" fill="#7cc36c" {THIN}/></g>')
    spoon = (f'<g transform="translate(318,248) rotate(30)">'
             f'<rect x="-8" y="-6" width="16" height="70" rx="7" fill="#ffffff" {THIN}/>'
             f'<ellipse cx="0" cy="-20" rx="20" ry="26" fill="#ffffff" {THIN}/></g>')
    steam = ('<path d="M170 110 q-12 -16 0 -30 q12 -14 0 -28 M230 112 q-12 -16 0 -30 q12 -14 0 -28" fill="none" '
             'stroke="#c9d8e6" stroke-width="6" stroke-linecap="round"/>')
    return shadow(200, 352, 170, 10) + dish + bun + sauce + white + "".join(cor) + spoon + steam


def marionette():
    """人偶: a wooden puppet hanging on strings from a cross-shaped control bar."""
    wood = "#e7b27d"
    bar = (f'<rect x="110" y="30" width="180" height="16" rx="8" fill="#a8744a" {LINE}/>'
           f'<rect x="192" y="12" width="16" height="70" rx="8" fill="#a8744a" {LINE}/>')
    strings = ('<path d="M116 40 L104 212 M284 40 L296 212 M200 78 L200 104 M140 40 L160 344 M260 40 L240 344" '
               'stroke="#9a8a7a" stroke-width="2.5"/>')
    legs = (f'<rect x="150" y="268" width="24" height="80" rx="10" fill="#4d79b8" {LINE}/>'
            f'<rect x="226" y="268" width="24" height="80" rx="10" fill="#4d79b8" {LINE}/>'
            f'<ellipse cx="160" cy="350" rx="20" ry="11" fill="#a8744a" {THIN}/>'
            f'<ellipse cx="240" cy="350" rx="20" ry="11" fill="#a8744a" {THIN}/>')
    arms = (f'<path d="M156 196 L110 210" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
            '<path d="M156 196 L110 210" stroke="#e8504a" stroke-width="14" stroke-linecap="round"/>'
            f'<path d="M244 196 L290 210" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
            '<path d="M244 196 L290 210" stroke="#e8504a" stroke-width="14" stroke-linecap="round"/>'
            f'<circle cx="104" cy="212" r="12" fill="{wood}" {THIN}/><circle cx="296" cy="212" r="12" fill="{wood}" {THIN}/>')
    body = (f'<path d="M156 178 H244 L252 278 H148 Z" fill="#e8504a" {LINE}/>'
            '<path d="M150 252 H250" stroke="#f6c453" stroke-width="8"/>'
            '<circle cx="200" cy="208" r="5" fill="#f6c453"/><circle cx="200" cy="228" r="5" fill="#f6c453"/>')
    joints = (f'<circle cx="162" cy="268" r="7" fill="{wood}" {THIN}/><circle cx="238" cy="268" r="7" fill="{wood}" {THIN}/>')
    neck = f'<rect x="190" y="160" width="20" height="22" fill="{wood}" {THIN}/>'
    head = f'<circle cx="200" cy="132" r="38" fill="{wood}" {LINE}/>'
    hat = (f'<path d="M160 120 C160 84 240 84 240 120 Z" fill="#4d79b8" {LINE}/>'
           f'<circle cx="200" cy="88" r="9" fill="#f6c453" {THIN}/>')
    nose = f'<circle cx="200" cy="140" r="6" fill="#e8504a"/>'
    return ('<g transform="translate(-16,-4) scale(1.08)">' + shadow(200, 362, 80, 8) + strings + bar + legs + arms + body + joints + neck + head + hat
            + face(200, 136, 0.65, eye_gap=18) + nose + sparkle(60, 100, 0.8) + sparkle(344, 300, 0.6, "#8fc3ea") + "</g>")


def rickshaw():
    """人力車: an old rickshaw - one big wheel, a seat with a folding black hood, long pulling shafts, a friend riding."""
    cx, cy, r = 176, 282, 70
    spokes = "".join(f'<path d="M{cx} {cy} L{cx + r * math.cos(math.radians(a)):.1f} {cy + r * math.sin(math.radians(a)):.1f}" '
                     f'stroke="{INK}" stroke-width="3"/>' for a in range(0, 360, 30))
    wheel = (f'<circle cx="{cx}" cy="{cy}" r="{r + 9}" fill="#5a4436"/>'
             f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#fff3d0" {THIN}/>' + spokes
             + f'<circle cx="{cx}" cy="{cy}" r="13" fill="#e8504a" {THIN}/>')
    shafts = _outlined("M230 236 L384 330", "#c4935f", 9) + f'<path d="M372 322 L384 352" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
    back = f'<path d="M84 120 Q70 200 96 250 H250 L262 214 H130 Q118 170 124 120 Z" fill="#e8504a" {LINE}/>'
    trim = '<path d="M100 238 H250" stroke="#f6c453" stroke-width="8"/>'
    seat = f'<path d="M124 196 H256 q12 0 12 12 v8 H124 Z" fill="#8fc3ea" {LINE}/>'
    hood = (f'<path d="M70 140 C58 60 150 26 214 78 L200 92 C150 58 100 78 100 140 Z" fill="#4a4047" {LINE}/>'
            '<path d="M82 118 C92 76 136 56 184 66" fill="none" stroke="#6e6470" stroke-width="5"/>')
    foot = f'<path d="M250 236 L300 246 L294 262 L246 254 Z" fill="#a8744a" {THIN}/>'
    rider = pet("bobo-happy", 196, 214, 120)
    return (shadow(210, 362, 170, 10) + shafts + hood + back + rider + seat + trim + foot + wheel
            + sparkle(330, 90, 0.9) + sparkle(300, 170, 0.6, "#8fc3ea"))


def banyan():
    """榕樹: a big banyan tree with a wide canopy and many aerial roots hanging down."""
    trunk = (f'<path d="M168 360 C176 300 172 240 150 200 L190 210 L200 180 L214 210 L252 196 C228 240 224 300 236 360 Z" '
             f'fill="#a8744a" {LINE}/>'
             '<path d="M190 340 C192 290 196 250 192 220 M214 340 C212 300 214 260 220 226" fill="none" stroke="#8a5e3c" stroke-width="4"/>')
    roots = []
    for x, top, bot in [(70, 170, 318), (96, 186, 346), (122, 190, 300), (286, 190, 330), (312, 180, 352), (338, 170, 300),
                        (150, 194, 260), (262, 196, 270)]:
        roots.append(f'<path d="M{x} {top} C{x - 6} {(top + bot) / 2} {x + 6} {(top + bot) / 2} {x} {bot}" fill="none" '
                     f'stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
                     f'<path d="M{x} {top} C{x - 6} {(top + bot) / 2} {x + 6} {(top + bot) / 2} {x} {bot}" fill="none" '
                     f'stroke="#c4935f" stroke-width="3" stroke-linecap="round"/>')
    canopy = (f'<path d="M30 170 C10 120 60 90 90 96 C100 50 160 40 190 60 C220 30 290 40 304 80 C350 76 390 120 368 170 '
              f'C380 200 330 210 300 196 C270 214 230 206 200 196 C170 212 130 214 100 198 C70 212 20 204 30 170 Z" '
              f'fill="#7cc36c" {LINE}/>')
    blobs = "".join(f'<path d="M{x} {y} q14 -20 30 -4 q12 -14 24 4" fill="none" stroke="#5aa95f" stroke-width="5" stroke-linecap="round"/>'
                    for x, y in [(70, 140), (140, 110), (220, 100), (290, 130), (180, 160), (110, 170), (260, 170)])
    ground = f'<path d="M20 360 q180 -20 360 0" fill="none" stroke="#8fd07d" stroke-width="8" stroke-linecap="round"/>'
    return shadow(200, 362, 175, 10) + ground + trunk + "".join(roots) + canopy + blobs + sparkle(352, 46, 0.8)


def dairy_cow():
    """乳牛: a black-and-white dairy cow side view with a big pink udder, and a pail of milk under it."""
    legs = "".join(f'<rect x="{x}" y="236" width="26" height="100" rx="10" fill="#fffaf0" {LINE}/>'
                   f'<path d="M{x} 322 h26 v6 q0 10 -10 10 h-6 q-10 0 -10 -10 Z" fill="#5a4436"/>'
                   for x in (66, 104, 236, 270))
    tail = (f'<path d="M58 150 q-34 40 -20 110" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M38 252 q-10 8 -4 24 q12 -6 12 -22 Z" fill="#5a4436" {THIN}/>')
    body = f'<path d="M56 160 C52 112 92 102 150 104 H262 C300 104 318 132 314 180 C312 236 290 256 240 256 H110 C70 256 58 220 56 160 Z" fill="#fffaf0" {LINE}/>'
    spots = ('<path d="M96 112 q40 -6 52 20 q4 34 -30 40 q-34 0 -38 -30 Z" fill="#4a4047"/>'
             '<path d="M196 106 q44 -2 50 26 q-4 30 -40 26 q-24 -10 -10 -52 Z" fill="#4a4047"/>'
             '<path d="M150 196 q30 -10 44 10 q6 30 -26 40 q-26 -4 -18 -50 Z" fill="#4a4047"/>'
             '<path d="M262 190 q26 -6 40 4 q-2 32 -30 40 q-18 -14 -10 -44 Z" fill="#4a4047"/>')
    udder = (f'<path d="M168 246 q4 44 40 44 q36 0 40 -44 Z" fill="#f8a8b8" {LINE}/>'
             f'<path d="M180 284 v14 M200 288 v16 M220 288 v16 M236 282 v14" stroke="#e98aa0" stroke-width="7" stroke-linecap="round"/>')
    drops = ('<path d="M200 312 q-6 10 0 14 q6 -4 0 -14 Z M222 314 q-5 8 0 12 q5 -4 0 -12 Z" fill="#ffffff" stroke="#c9d8e6" stroke-width="2"/>')
    pail = (f'<path d="M168 322 H246 L238 376 H176 Z" fill="#cfd8e2" {LINE}/>'
            f'<ellipse cx="207" cy="322" rx="39" ry="9" fill="#ffffff" {THIN}/>'
            f'<path d="M172 330 q35 -50 70 0" fill="none" stroke="{INK}" stroke-width="3"/>')
    ears = (f'<ellipse cx="290" cy="112" rx="26" ry="12" transform="rotate(-20 290 112)" fill="#fffaf0" {LINE}/>'
            f'<ellipse cx="378" cy="112" rx="22" ry="11" transform="rotate(20 378 112)" fill="#4a4047" {LINE}/>')
    horns = (f'<path d="M314 88 q-6 -24 8 -32 q2 16 12 28 Z" fill="#fff3d0" {THIN}/>'
             f'<path d="M352 88 q6 -24 -8 -32 q-2 16 -12 28 Z" fill="#fff3d0" {THIN}/>')
    head = f'<ellipse cx="334" cy="140" rx="48" ry="54" fill="#fffaf0" {LINE}/>'
    patch = '<path d="M340 90 q28 6 38 30 q-16 16 -32 4 q-12 -14 -6 -34 Z" fill="#4a4047"/>'
    muzzle = (f'<ellipse cx="334" cy="176" rx="40" ry="24" fill="#f8bcc6" {LINE}/>'
              '<ellipse cx="320" cy="174" rx="5" ry="7" fill="#c45f73"/><ellipse cx="348" cy="174" rx="5" ry="7" fill="#c45f73"/>')
    eyes = face(334, 136, 0.7, mouth="", eye_gap=20)
    grass = '<path d="M20 340 l8 -16 l6 14 l8 -18 l6 20 M336 344 l8 -16 l6 14 l8 -18 l6 20" fill="none" stroke="#6cbf5f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    return (shadow(200, 346, 170, 10) + tail + legs + body + spots + udder + drops + pail + ears + horns + head + patch
            + eyes + muzzle + grass)


def jerky():
    """肉乾: square slices of glossy red-brown beef jerky, fanned out, with sesame dots."""
    out = [shadow(200, 340, 160, 12)]
    for x, y, r, col in [(120, 210, -18, "#a8452f"), (200, 190, 4, "#b84e34"), (282, 214, 20, "#a34330")]:
        seeds = "".join(f'<ellipse cx="{sx}" cy="{sy}" rx="4" ry="2.4" transform="rotate({sx % 50} {sx} {sy})" fill="#fff3d0"/>'
                        for sx, sy in [(-40, -50), (20, -30), (-10, 10), (40, 40), (-46, 30), (10, 60), (50, -60), (-20, -70)])
        out.append(f'<g transform="translate({x},{y}) rotate({r})">'
                   f'<path d="M-72 -92 Q-60 -100 -30 -96 Q20 -106 66 -94 Q80 -60 74 -10 Q82 40 70 92 Q20 102 -20 96 Q-60 104 -76 90 '
                   f'Q-84 40 -76 0 Q-84 -50 -72 -92 Z" fill="{col}" {LINE}/>'
                   '<path d="M-50 -70 Q0 -80 46 -70 M-56 -30 Q0 -40 52 -30 M-54 14 Q0 4 54 14 M-52 56 Q0 46 50 56" '
                   'fill="none" stroke="#7d2f20" stroke-width="4" stroke-linecap="round" opacity=".7"/>'
                   '<path d="M-56 -76 Q-40 -82 -20 -80" stroke="#e98a6a" stroke-width="7" stroke-linecap="round" opacity=".8"/>'
                   + seeds + '</g>')
    return "".join(out) + sparkle(60, 70, 0.9) + sparkle(346, 64, 0.7, "#f9b7c6")


def tropical_fish():
    """熱帶魚: a tall yellow angelfish with blue stripes, among bubbles and coral."""
    coral = (f'<path d="M300 370 V320 q-20 -10 -20 -40 M300 330 q20 -6 24 -34 M300 344 q-30 -4 -40 -20" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
             '<path d="M300 370 V320 q-20 -10 -20 -40 M300 330 q20 -6 24 -34 M300 344 q-30 -4 -40 -20" fill="none" stroke="#f48f9b" stroke-width="10" stroke-linecap="round"/>')
    weed = _outlined("M70 370 q-20 -40 0 -80 q20 -40 0 -80", "#7cc36c", 10)
    body = (f'<path d="M80 196 C110 140 160 120 220 130 L250 40 L276 140 C300 156 320 176 330 196 '
            f'C320 216 300 236 276 252 L250 350 L220 262 C160 272 110 252 80 196 Z" fill="#ffd65c" {LINE}/>')
    tail = f'<path d="M326 196 L372 150 Q362 196 372 242 Z" fill="#8fc3ea" {LINE}/>'
    stripes = ('<defs><clipPath id="tf"><path d="M80 196 C110 140 160 120 220 130 L250 40 L276 140 C300 156 320 176 330 196 '
               'C320 216 300 236 276 252 L250 350 L220 262 C160 272 110 252 80 196 Z"/></clipPath></defs>'
               '<g clip-path="url(#tf)">'
               '<path d="M150 100 q-16 96 0 192" stroke="#4d79b8" stroke-width="22" fill="none"/>'
               '<path d="M220 30 q-16 166 0 340" stroke="#4d79b8" stroke-width="22" fill="none"/>'
               '<path d="M290 60 q-12 136 0 280" stroke="#4d79b8" stroke-width="18" fill="none"/>'
               '</g>')
    redo = (f'<path d="M80 196 C110 140 160 120 220 130 L250 40 L276 140 C300 156 320 176 330 196 '
            f'C320 216 300 236 276 252 L250 350 L220 262 C160 272 110 252 80 196 Z" fill="none" {LINE}/>')
    fin = f'<path d="M196 210 q20 10 30 32 q-28 0 -34 -20 Z" fill="#ffb347" {THIN}/>'
    eye = (f'<circle cx="116" cy="188" r="12" fill="#ffffff" {THIN}/><circle cx="118" cy="188" r="6.5" fill="{EYE}"/>'
           '<circle cx="120" cy="185" r="2.4" fill="#fff"/>'
           f'<path d="M84 204 q8 4 14 0" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#dff3fb" fill-opacity=".6" stroke="#8fc3ea" stroke-width="3"/>'
                      for x, y, r in [(60, 130, 12), (44, 90, 8), (70, 56, 6), (340, 80, 10)])
    return (shadow(200, 372, 150, 8) + weed + coral + tail + body + stripes + redo + fin + eye + bubbles)


# ---------- ㄗ ----------

def drill():
    """鑽頭: an electric drill with a long spiral drill bit, a few wood shavings."""
    g = ['<g transform="translate(0,10)">']
    bit = (f'<rect x="250" y="124" width="122" height="22" rx="4" fill="#cfd8e2" {LINE}/>'
           + "".join(f'<path d="M{x} 124 L{x + 14} 146" stroke="{INK}" stroke-width="3.5"/>' for x in range(262, 360, 16))
           + f'<path d="M372 124 L392 135 L372 146 Z" fill="#cfd8e2" {THIN}/>')
    chuck = (f'<path d="M226 108 H256 L262 120 V150 L256 162 H226 Z" fill="#4a4047" {LINE}/>'
             '<path d="M234 112 v46 M244 112 v46" stroke="#6e6470" stroke-width="4"/>')
    body = (f'<path d="M70 96 C70 76 86 70 106 70 H214 C228 70 236 80 236 96 V174 C236 190 226 198 210 198 H106 '
            f'C86 198 70 190 70 174 Z" fill="#ff9a3c" {LINE}/>'
            '<path d="M92 92 H200" stroke="#ffc58a" stroke-width="9" stroke-linecap="round"/>'
            + "".join(f'<path d="M{x} 120 v40" stroke="#c96a1e" stroke-width="5" stroke-linecap="round"/>' for x in (96, 112, 128)))
    grip = (f'<path d="M120 196 H186 L176 322 H114 Z" fill="#4a4047" {LINE}/>'
            '<path d="M130 220 L124 306 M150 220 L146 306 M170 220 L166 306" stroke="#6e6470" stroke-width="4"/>')
    trig = f'<path d="M186 204 q14 6 10 34 h-14 Z" fill="#e8504a" {THIN}/>'
    batt = f'<rect x="92" y="316" width="110" height="38" rx="10" fill="#ff9a3c" {LINE}/>'
    shav = ('<path d="M330 214 q12 -14 20 4 q-12 8 -20 -4 Z M360 240 q14 -10 18 8 q-12 6 -18 -8 Z M318 254 q10 -12 18 2 q-10 8 -18 -2 Z" '
            f'fill="#e7b27d" {THIN}/>')
    g += [bit, chuck, grip, trig, body, batt, '</g>']
    return shadow(170, 372, 120, 8) + "".join(g) + shav + sparkle(330, 60, 0.9)


def breakfast():
    """早餐: a breakfast plate - fried egg, toast and sausages - with a cup of milk beside it."""
    plate = (f'<ellipse cx="180" cy="250" rx="160" ry="92" fill="#ffffff" {LINE}/>'
             '<ellipse cx="180" cy="250" rx="126" ry="68" fill="none" stroke="#bcd7f5" stroke-width="5"/>')
    toast = (f'<path d="M70 250 C56 196 100 180 120 196 C140 178 184 190 170 244 L164 306 H80 Z" fill="#e3a85c" {LINE}/>'
             f'<path d="M84 250 C76 212 106 204 120 214 C134 202 162 212 154 246 L150 292 H92 Z" fill="#fde2a6"/>'
             '<path d="M104 244 h28 M100 262 h36" stroke="#f2c27e" stroke-width="4" stroke-linecap="round"/>')
    egg = (f'<path d="M180 214 C170 180 220 168 240 186 C270 176 300 196 290 226 C308 250 280 280 250 272 C226 292 186 280 186 256 '
           f'C164 248 166 226 180 214 Z" fill="#ffffff" {LINE}/>'
           f'<circle cx="236" cy="228" r="26" fill="#ffc533" {LINE}/>'
           '<circle cx="228" cy="220" r="7" fill="#fff3c0"/>')
    saus = "".join(f'<g transform="translate({x},{y}) rotate({r})"><rect x="-44" y="-12" width="88" height="24" rx="12" fill="#d9634b" {LINE}/>'
                   '<path d="M-30 -4 h50" stroke="#f29a7f" stroke-width="5" stroke-linecap="round"/></g>'
                   for x, y, r in [(210, 306, -6), (270, 296, -14)])
    cup = (f'<path d="M290 96 H360 L352 196 H298 Z" fill="#ffffff" {LINE}/>'
           '<path d="M296 130 H354 L350 192 H300 Z" fill="#fffaf0"/>'
           f'<path d="M290 96 H360 L352 196 H298 Z" fill="none" {LINE}/>'
           '<path d="M302 114 V180" stroke="#e8eef5" stroke-width="8" stroke-linecap="round"/>')
    steam = '<path d="M314 80 q-10 -14 0 -26 q10 -12 0 -24 M338 80 q-10 -14 0 -26 q10 -12 0 -24" fill="none" stroke="#c9d8e6" stroke-width="5" stroke-linecap="round"/>'
    sun = f'<circle cx="70" cy="80" r="26" fill="#ffd36b" {THIN}/>' + "".join(
        f'<path d="M{70 + 34 * math.cos(math.radians(a)):.1f} {80 + 34 * math.sin(math.radians(a)):.1f} L{70 + 46 * math.cos(math.radians(a)):.1f} {80 + 46 * math.sin(math.radians(a)):.1f}" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/>'
        for a in range(0, 360, 45))
    return shadow(190, 346, 170, 10) + sun + steam + cup + plate + toast + egg + saus


def violet():
    """紫羅蘭: a cluster of purple violet flowers with heart-shaped leaves in a little pot."""
    pot = (f'<path d="M126 290 H274 L258 370 H142 Z" fill="#e3a07a" {LINE}/>'
           f'<rect x="116" y="276" width="168" height="26" rx="8" fill="#eab08c" {LINE}/>')
    leaves = []
    for x, y, r in [(110, 250, -40), (290, 250, 40), (150, 266, -14), (250, 266, 14), (200, 254, 0)]:
        leaves.append(f'<g transform="translate({x},{y}) rotate({r})">'
                      f'<path d="M0 30 C-40 0 -40 -36 -16 -40 C-6 -42 0 -34 0 -28 C0 -34 6 -42 16 -40 C40 -36 40 0 0 30 Z" fill="#6cbf5f" {THIN}/>'
                      '<path d="M0 24 V-24" stroke="#4f9a4f" stroke-width="3"/></g>')
    flowers = []
    for cx, cy, s in [(200, 128, 1.15), (124, 170, 0.95), (276, 170, 0.95), (160, 220, 0.85), (244, 214, 0.85), (200, 64, 0.7)]:
        petals = (f'<ellipse cx="-17" cy="-15" rx="17" ry="20" transform="rotate(-30 -17 -15)" fill="#9b6fd0" {THIN}/>'
                  f'<ellipse cx="17" cy="-15" rx="17" ry="20" transform="rotate(30 17 -15)" fill="#9b6fd0" {THIN}/>'
                  f'<ellipse cx="-22" cy="10" rx="17" ry="16" fill="#b48ae0" {THIN}/>'
                  f'<ellipse cx="22" cy="10" rx="17" ry="16" fill="#b48ae0" {THIN}/>'
                  f'<ellipse cx="0" cy="24" rx="18" ry="18" fill="#b48ae0" {THIN}/>'
                  '<path d="M0 12 v12 M-8 10 l-10 6 M8 10 l10 6 M-6 -2 l-8 -12 M6 -2 l8 -12" stroke="#6a3fa0" stroke-width="2.5" stroke-linecap="round" fill="none"/>'
                  '<circle cx="0" cy="6" r="6" fill="#ffd36b"/>')
        flowers.append(f'<g transform="translate({cx},{cy}) scale({s})">{petals}</g>')
    return (shadow(200, 372, 90, 7) + "".join(leaves) + "".join(flowers) + pot
            + sparkle(60, 80, 0.8) + sparkle(346, 90, 0.7, "#f9b7c6"))


def cushion():
    """坐墊: a square tufted seat cushion with ties, sitting on a wooden stool."""
    stool = (f'<path d="M110 270 L90 372 M290 270 L310 372 M150 276 L140 360 M250 276 L260 360" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
             '<path d="M110 270 L90 372 M290 270 L310 372 M150 276 L140 360 M250 276 L260 360" stroke="#c4935f" stroke-width="12" stroke-linecap="round"/>'
             f'<path d="M100 324 H300" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M100 324 H300" stroke="#c4935f" stroke-width="7"/>'
             f'<path d="M60 240 H340 L330 282 H70 Z" fill="#d9a877" {LINE}/>')
    cush = (f'<path d="M64 196 C60 148 90 120 140 124 C180 108 220 108 260 124 C310 120 340 148 336 196 '
            f'C344 236 312 262 260 256 C220 270 180 270 140 256 C88 262 56 236 64 196 Z" fill="#f48f9b" {LINE}/>'
            '<path d="M84 196 C82 160 104 146 140 148 C180 136 220 136 260 148 C296 146 318 160 316 196" fill="none" stroke="#f9b7c6" stroke-width="8" stroke-linecap="round"/>'
            '<path d="M200 190 L130 150 M200 190 L270 150 M200 190 L130 236 M200 190 L270 236" stroke="#d96b7c" stroke-width="4" stroke-linecap="round"/>'
            f'<circle cx="200" cy="190" r="11" fill="#ffd36b" {THIN}/>')
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="#ffffff" opacity=".8"/>' for x, y in [(110, 190), (290, 190), (170, 146), (230, 146), (170, 236), (230, 236)])
    ties = (f'<path d="M66 226 q-24 10 -24 36 M66 226 q-6 26 -26 40" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M334 226 q24 10 24 36 M334 226 q6 26 26 40" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    return shadow(200, 374, 130, 8) + stool + ties + cush + dots + sparkle(60, 80, 0.9) + sparkle(340, 76, 0.7, "#8fc3ea")


def mechanical_pencil():
    """自動鉛筆: a mechanical pencil on the diagonal - clear barrel with lead inside, clip, rubber grip, metal tip, click top."""
    g = ['<g transform="translate(200,200) rotate(-40)">',
         f'<rect x="-150" y="-20" width="236" height="40" rx="10" fill="#bfe3fb" {LINE}/>',
         '<path d="M-150 -2 H86" stroke="#4a4047" stroke-width="3"/>',
         '<path d="M-130 -12 H70" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".8"/>',
         f'<rect x="-178" y="-16" width="34" height="32" rx="6" fill="#cfd8e2" {LINE}/>',
         f'<rect x="-196" y="-12" width="22" height="24" rx="8" fill="#ffffff" {THIN}/>',
         f'<path d="M-140 -20 V-34 H-30 q10 0 10 8 V-20" fill="#cfd8e2" {THIN}/>',
         f'<rect x="10" y="-22" width="70" height="44" rx="10" fill="#4d79b8" {LINE}/>',
         ''.join(f'<path d="M{x} -18 v36" stroke="#3a5e94" stroke-width="4"/>' for x in range(22, 76, 10)),
         f'<path d="M80 -18 L130 -6 V6 L80 18 Z" fill="#cfd8e2" {LINE}/>',
         f'<rect x="130" y="-4" width="26" height="8" fill="#9aa6b5" {THIN}/>',
         '<path d="M156 0 H178" stroke="#4a4047" stroke-width="4" stroke-linecap="round"/>',
         '</g>']
    leads = ('<g transform="translate(300,300) rotate(-10)">'
             '<path d="M-60 0 H40 M-60 12 H30 M-56 24 H44" stroke="#4a4047" stroke-width="4" stroke-linecap="round"/></g>')
    line = ''
    return shadow(200, 356, 140, 8) + leads + line + "".join(g) + sparkle(70, 110, 0.8)


def brown_bear():
    """棕熊: a big wild brown bear walking on all fours, side view, with a shoulder hump, near pine trees."""
    pines = "".join(f'<path d="M{x} {y} l-34 60 h20 l-28 50 h84 l-28 -50 h20 Z" fill="#8fd07d" {THIN}/>'
                    f'<rect x="{x - 6}" y="{y + 110}" width="12" height="20" fill="#a8744a"/>'
                    for x, y in [(60, 90), (340, 70)])
    c = "#9a6440"
    legs = "".join(f'<path d="M{x} 230 V330 q0 12 14 12 h26 q12 0 8 -12 L{x + 40} 230 Z" fill="{d}" {LINE}/>'
                   f'<path d="M{x + 14} 340 v-8 M{x + 24} 340 v-8 M{x + 34} 340 v-8" stroke="#f3e2c8" stroke-width="3" stroke-linecap="round"/>'
                   for x, d in [(90, "#87553a"), (250, "#87553a"), (120, c), (280, c)])
    body = f'<path d="M84 210 C70 150 120 120 180 130 C210 100 250 104 270 130 C320 134 330 180 320 230 C316 270 280 284 240 280 H130 C96 280 84 250 84 210 Z" fill="{c}" {LINE}/>'
    fur = ('<path d="M180 140 q30 -18 60 -6 M120 180 q20 -10 40 -4 M200 200 q20 -10 40 -4 M140 240 q20 -10 40 -4" fill="none" '
           'stroke="#b5835e" stroke-width="5" stroke-linecap="round"/>')
    head = (f'<path d="M290 150 C300 120 340 112 362 132 C384 152 392 186 370 200 C356 210 334 208 318 200 C296 194 284 174 290 150 Z" fill="{c}" {LINE}/>'
            f'<circle cx="306" cy="128" r="14" fill="{c}" {LINE}/><circle cx="306" cy="128" r="6" fill="#6e4430"/>'
            f'<path d="M352 170 C366 164 384 170 386 184 C384 198 366 200 352 196 Z" fill="#d9b08a" {THIN}/>'
            '<ellipse cx="382" cy="178" rx="7" ry="6" fill="#3a2a22"/>'
            f'<circle cx="334" cy="156" r="6" fill="{EYE}"/><circle cx="336" cy="154" r="2" fill="#fff"/>'
            f'<path d="M366 196 q8 4 14 0" fill="none" stroke="#3a2a22" stroke-width="3" stroke-linecap="round"/>')
    tail = f'<circle cx="84" cy="200" r="12" fill="{c}" {THIN}/>'
    return shadow(210, 346, 160, 10) + pines + tail + legs + body + fur + head


def bike():
    """自行車: a blue city bicycle with a front basket and a bell, side view."""
    def wheel(cx):
        spokes = "".join(f'<path d="M{cx} 280 L{cx + 58 * math.cos(math.radians(a)):.1f} {280 + 58 * math.sin(math.radians(a)):.1f}" stroke="#9aa6b5" stroke-width="2.5"/>'
                         for a in range(0, 360, 30))
        return (f'<circle cx="{cx}" cy="280" r="68" fill="none" stroke="{INK}" stroke-width="16"/>'
                f'<circle cx="{cx}" cy="280" r="68" fill="none" stroke="#4a4047" stroke-width="10"/>'
                f'<circle cx="{cx}" cy="280" r="58" fill="none" {THIN}/>' + spokes
                + f'<circle cx="{cx}" cy="280" r="9" fill="#cfd8e2" {THIN}/>')
    frame = (_outlined("M100 280 L170 284 L286 196 L150 196 L100 280", "#4d79b8", 11)
             + _outlined("M150 196 L170 284", "#4d79b8", 11)
             + _outlined("M300 280 L280 160", "#4d79b8", 11))
    bars = _outlined("M280 160 L262 140 M280 160 Q296 150 310 148", "#9aa6b5", 7)
    seat = (_outlined("M150 196 L142 166", "#9aa6b5", 7)
            + f'<path d="M116 160 C120 148 168 148 172 160 C170 170 124 172 116 160 Z" fill="#a8744a" {THIN}/>')
    pedal = (f'<circle cx="170" cy="284" r="16" fill="#cfd8e2" {THIN}/>'
             f'<path d="M170 284 L186 310" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
             f'<rect x="176" y="306" width="24" height="9" rx="3" fill="#4a4047"/>')
    basket = (f'<path d="M296 148 H366 L358 206 H306 Z" fill="#f2c27e" {LINE}/>'
              '<path d="M306 168 H360 M308 188 H358 M318 150 L316 204 M336 150 V204 M352 150 L348 204" stroke="#c4935f" stroke-width="3"/>'
              f'<circle cx="326" cy="140" r="14" fill="#e8504a" {THIN}/><path d="M326 126 q4 -8 10 -8" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>')
    bell = f'<circle cx="262" cy="138" r="8" fill="#ffd36b" {THIN}/>'
    fender = '<path d="M36 266 A66 66 0 0 1 100 212" fill="none" stroke="#4d79b8" stroke-width="6" stroke-linecap="round"/>'
    return (shadow(200, 356, 175, 8) + wheel(100) + wheel(300) + fender + frame + pedal + seat + bars + bell + basket
            + sparkle(70, 80, 0.9) + sparkle(210, 70, 0.6, "#8fc3ea"))


def footprints():
    """足跡: a trail of bare footprints walking across the sand, from front-left to back-right."""
    sand = f'<path d="M20 330 C40 250 120 200 220 180 C300 164 360 120 384 60 V360 H20 Z" fill="#f8e3b8" opacity=".0"/>'
    out = [sand]
    steps = []
    for k in range(7):
        t = k / 6
        bx, by = 78 + t * 250, 328 - t * 262
        side = -1 if k % 2 == 0 else 1
        steps.append((bx + side * 20 * 0.707, by + side * 20 * 0.707, 1.0 - t * 0.45, side))
    for x, y, sc, side in steps:
        toes = "".join(f'<ellipse cx="{tx * side}" cy="{ty}" rx="{tr}" ry="{tr * 1.2:.1f}" fill="#c48a5c" {THIN}/>'
                       for tx, ty, tr in [(-20, -52, 9), (-4, -58, 7.5), (9, -56, 6.5), (20, -50, 5.5), (28, -41, 5)])
        out.append(f'<g transform="translate({x},{y}) rotate(45) scale({sc * 0.9:.2f})">'
                   f'<path d="M{-4 * side} -40 C{-30 * side} -40 {-30 * side} -8 {-22 * side} 10 C{-14 * side} 30 {-24 * side} 44 {-10 * side} 52 '
                   f'C{6 * side} 60 {20 * side} 44 {16 * side} 20 C{14 * side} 0 {30 * side} -14 {24 * side} -30 C{20 * side} -42 {6 * side} -42 {-4 * side} -40 Z" '
                   f'fill="#c48a5c" {THIN}/>' + toes + '</g>')
    shell = ''
    return "".join(out) + shell + sparkle(80, 60, 0.8) + sparkle(250, 340, 0.6, "#8fc3ea")


def seaweed():
    """紫菜: a stack of dark dried seaweed sheets with a crinkly texture."""
    out = [shadow(200, 340, 160, 12)]
    for x, y, r, col in [(200, 236, 10, "#2f4a35"), (190, 214, -6, "#355a3e"), (206, 190, 4, "#3e6447")]:
        tex = "".join(f'<path d="M{-110 + i * 30} -100 q10 50 -4 100 t4 100" fill="none" stroke="#5c8a63" stroke-width="3" opacity=".7"/>'
                      for i in range(8))
        out.append(f'<g transform="translate({x},{y}) rotate({r})">'
                   f'<defs><clipPath id="sw{abs(r)}"><rect x="-130" y="-110" width="260" height="220" rx="8"/></clipPath></defs>'
                   f'<rect x="-130" y="-110" width="260" height="220" rx="8" fill="{col}"/>'
                   f'<g clip-path="url(#sw{abs(r)})">{tex}'
                   '<circle cx="-60" cy="-40" r="14" fill="#5c8a63" opacity=".5"/><circle cx="50" cy="30" r="18" fill="#5c8a63" opacity=".4"/>'
                   '<circle cx="80" cy="-70" r="10" fill="#5c8a63" opacity=".5"/><circle cx="-30" cy="60" r="12" fill="#5c8a63" opacity=".4"/></g>'
                   f'<rect x="-130" y="-110" width="260" height="220" rx="8" fill="none" {LINE}/>'
                   '<path d="M-110 -92 H-20" stroke="#8fb894" stroke-width="7" stroke-linecap="round" opacity=".7"/>'
                   '</g>')
    return "".join(out) + sparkle(56, 60, 0.9) + sparkle(352, 330, 0.7, "#8fc3ea")


def _horse(x, y, s, flip=1):
    """A running-horse silhouette for the lantern."""
    return (f'<g transform="translate({x},{y}) scale({s * flip},{s})" fill="#8a4a2e" stroke="#8a4a2e" stroke-linecap="round" stroke-linejoin="round">'
            '<ellipse cx="0" cy="0" rx="22" ry="11" stroke="none"/>'
            '<path d="M14 -4 L28 -22 L38 -20 L36 -14 L28 -12 L20 4 Z" stroke-width="2"/>'
            '<path d="M-14 6 L-26 20 M-8 8 L-6 24 M10 8 L22 20 M16 6 L18 24" fill="none" stroke-width="5"/>'
            '<path d="M-20 -4 Q-34 -6 -38 6" fill="none" stroke-width="5"/>'
            '<path d="M24 -18 L18 -24" fill="none" stroke-width="4"/>'
            '</g>')


def carousel_lamp():
    """走馬燈: a revolving paper lantern - glowing drum with running horses, red top and base, tassel, motion arrows."""
    hook = f'<path d="M200 40 V76" stroke="{INK}" stroke-width="5" stroke-linecap="round"/><circle cx="200" cy="36" r="8" fill="none" {THIN}/>'
    top = (f'<path d="M110 100 Q200 60 290 100 L290 116 H110 Z" fill="#e8504a" {LINE}/>'
           f'<rect x="96" y="108" width="208" height="22" rx="8" fill="#f6c453" {LINE}/>')
    glow = '<ellipse cx="200" cy="208" rx="150" ry="110" fill="#ffe9a8" opacity=".45"/>'
    drum = (f'<path d="M110 128 H290 C306 170 306 248 290 290 H110 C94 248 94 170 110 128 Z" fill="#fff6d6" {LINE}/>'
            '<path d="M150 130 C140 170 140 248 150 288 M250 130 C260 170 260 248 250 288" fill="none" stroke="#f3dfa8" stroke-width="4"/>'
            '<circle cx="200" cy="246" r="22" fill="#ffd36b" opacity=".55"/>')
    horses = _horse(150, 176, 1.15) + _horse(250, 196, 1.0) + _horse(196, 244, 1.1)
    base = (f'<rect x="96" y="286" width="208" height="22" rx="8" fill="#f6c453" {LINE}/>'
            f'<path d="M110 306 H290 L276 326 H124 Z" fill="#e8504a" {LINE}/>')
    tassel = (f'<path d="M200 326 V344" stroke="#e8504a" stroke-width="5"/>'
              f'<circle cx="200" cy="346" r="7" fill="#f6c453" {THIN}/>'
              f'<path d="M192 352 L186 382 M200 352 V384 M208 352 L214 382" stroke="#e8504a" stroke-width="5" stroke-linecap="round"/>')
    arrows = (f'<path d="M64 166 C44 200 46 236 70 266" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
              f'<path d="M58 254 L70 268 L82 254" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
              f'<path d="M336 266 C356 232 354 196 330 166" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
              f'<path d="M318 178 L330 164 L342 178" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')
    return glow + hook + drum + horses + top + base + tassel + arrows + sparkle(340, 60, 0.8) + sparkle(60, 330, 0.6)


# ---------- ㄘ ----------

def cleaver():
    """菜刀: a Chinese cleaver with a wide shiny blade and wooden handle, on a chopping board with cut carrots."""
    board = (f'<ellipse cx="200" cy="300" rx="176" ry="56" fill="#c4935f" {LINE}/>'
             f'<ellipse cx="200" cy="288" rx="176" ry="56" fill="#e7b27d" {LINE}/>'
             '<path d="M70 280 q60 -18 120 -10 M210 300 q60 -10 110 4" fill="none" stroke="#d9a070" stroke-width="4" stroke-linecap="round"/>')
    carrots = "".join(f'<ellipse cx="{x}" cy="{y}" rx="16" ry="10" fill="#ff9a3c" {THIN}/><ellipse cx="{x}" cy="{y - 2}" rx="8" ry="4" fill="#ffc58a"/>'
                      for x, y in [(90, 296), (120, 312), (100, 270), (134, 284)])
    g = ['<g transform="translate(240,180) rotate(-24)">',
         f'<path d="M-120 -80 H70 V60 Q0 70 -120 60 Z" fill="#dfe6ee" {LINE}/>',
         '<path d="M-120 44 Q0 54 70 44" fill="none" stroke="#ffffff" stroke-width="8"/>',
         '<path d="M-100 -60 L-30 -60" stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity=".9"/>',
         f'<circle cx="-92" cy="-48" r="9" fill="#f7efe4" {THIN}/>',
         f'<rect x="64" y="-70" width="20" height="40" rx="4" fill="#9aa6b5" {THIN}/>',
         f'<rect x="80" y="-66" width="100" height="32" rx="14" fill="#8a5e3c" {LINE}/>',
         '<circle cx="110" cy="-50" r="4" fill="#cfd8e2"/><circle cx="146" cy="-50" r="4" fill="#cfd8e2"/>',
         '</g>']
    return shadow(200, 356, 170, 6) + board + carrots + "".join(g) + sparkle(110, 90, 0.9) + sparkle(360, 70, 0.6, "#8fc3ea")


def silkworm():
    """蠶寶寶: a plump white silkworm on a green mulberry leaf with a bite out of it."""
    leaf = (f'<path d="M30 300 C40 180 150 110 330 120 C352 220 300 320 140 346 L120 330 q-20 10 -30 -8 q-16 14 -32 -6 Q40 320 30 300 Z" '
            f'fill="#7cc36c" {LINE}/>'
            '<path d="M60 318 C140 270 230 200 320 130 M140 268 l-30 -60 M200 222 l-10 -70 M250 184 l10 -50 M180 248 l50 50 M240 200 l60 30" '
            'fill="none" stroke="#5aa95f" stroke-width="5" stroke-linecap="round"/>')
    body = (f'<path d="M64 250 C60 214 90 196 130 200 C170 184 240 182 290 204 C320 214 330 260 300 270 '
            f'C240 284 160 282 100 276 C76 274 66 264 64 250 Z" fill="#fbf7ef" {LINE}/>')
    segs = "".join(f'<path d="M{x} {y0} q-8 {(276 - y0) / 2:.0f} 0 {276 - y0 - 4}" fill="none" stroke="#e6ddd3" stroke-width="4" stroke-linecap="round"/>'
                   for x, y0 in [(108, 202), (148, 194), (188, 188), (228, 190), (266, 198)])
    legs = "".join(f'<ellipse cx="{x}" cy="280" rx="9" ry="6" fill="#efe3d0" {THIN}/>' for x in (96, 136, 176, 216, 256))
    marks = '<path d="M160 214 q6 -8 12 0 q6 -8 12 0" fill="none" stroke="#c9b8a6" stroke-width="3.5" stroke-linecap="round"/>'
    shine = '<path d="M100 214 q40 -14 80 -16" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>'
    head = f'<circle cx="320" cy="238" r="36" fill="#fbf7ef" {LINE}/>'
    horn = f'<path d="M72 224 q-14 -18 -2 -30" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
    return (shadow(190, 352, 160, 8) + leaf + horn + legs + body + segs + marks + shine + head + face(322, 234, 0.8, eye_gap=16)
            + sparkle(340, 80, 0.9) + sparkle(70, 100, 0.6, "#f9b7c6"))


def restroom():
    """廁所: two restroom doors side by side, a blue door with a man sign and a pink door with a woman sign."""
    wall = f'<rect x="30" y="60" width="340" height="300" rx="14" fill="#eef4f8" {LINE}/>'
    tiles = "".join(f'<path d="M34 {y} H366" stroke="#d7e3ec" stroke-width="3"/>' for y in range(100, 360, 40))
    out = [shadow(200, 366, 175, 8), wall, tiles]
    for x, col, dark, kind in [(56, "#8fc3ea", "#4d79b8", "man"), (214, "#f9b7c6", "#e46b8b", "woman")]:
        out.append(f'<rect x="{x}" y="100" width="130" height="260" rx="8" fill="{col}" {LINE}/>'
                   f'<circle cx="{x + 110}" cy="240" r="7" fill="#ffd36b" {THIN}/>'
                   f'<rect x="{x + 25}" y="120" width="80" height="96" rx="12" fill="#ffffff" {THIN}/>')
        cx = x + 65
        head = f'<circle cx="{cx}" cy="140" r="11" fill="{dark}"/>'
        if kind == "man":
            body = (f'<path d="M{cx - 20} 186 V164 q0 -10 10 -10 H{cx + 10} q10 0 10 10 V186 Z" fill="{dark}"/>'
                    f'<path d="M{cx - 13} 180 V204 M{cx + 13} 180 V204" stroke="{dark}" stroke-width="10" stroke-linecap="round"/>')
        else:
            body = (f'<path d="M{cx} 154 L{cx + 24} 190 H{cx - 24} Z" fill="{dark}" stroke="{dark}" stroke-width="6" stroke-linejoin="round"/>'
                    f'<path d="M{cx - 9} 190 V206 M{cx + 9} 190 V206" stroke="{dark}" stroke-width="8" stroke-linecap="round"/>')
        out.append(head + body)
    paper = (f'<circle cx="352" cy="60" r="0" fill="none"/>')
    return "".join(out) + paper + sparkle(370, 40, 0.7)


def straw_hat():
    """草帽: a woven straw farmer's hat with a wide brim and a red band, frayed straw at the edge."""
    brim = (f'<ellipse cx="200" cy="246" rx="182" ry="80" fill="#f2cf7a" {LINE}/>'
            '<ellipse cx="200" cy="246" rx="150" ry="60" fill="none" stroke="#dcae4c" stroke-width="4"/>'
            '<ellipse cx="200" cy="246" rx="120" ry="46" fill="none" stroke="#dcae4c" stroke-width="4"/>')
    weave = ('<defs><clipPath id="sh"><ellipse cx="200" cy="246" rx="182" ry="80"/></clipPath></defs><g clip-path="url(#sh)" stroke="#dcae4c" stroke-width="3">'
             + "".join(f'<path d="M{x} 160 L{x + 40} 340"/><path d="M{x + 40} 160 L{x} 340"/>' for x in range(10, 400, 26)) + '</g>')
    fray = "".join(f'<path d="M{200 + 182 * math.cos(math.radians(a)):.1f} {246 + 80 * math.sin(math.radians(a)):.1f} '
                   f'l{10 * math.cos(math.radians(a)):.1f} {10 * math.sin(math.radians(a)):.1f}" stroke="#c99a3e" stroke-width="3" stroke-linecap="round"/>'
                   for a in range(0, 360, 14))
    crown = (f'<path d="M110 236 C104 150 140 104 200 104 C260 104 296 150 290 236 C260 256 140 256 110 236 Z" fill="#f6d98a" {LINE}/>'
             '<defs><clipPath id="sc"><path d="M110 236 C104 150 140 104 200 104 C260 104 296 150 290 236 C260 256 140 256 110 236 Z"/></clipPath></defs>'
             '<g clip-path="url(#sc)" fill="none" stroke="#dcae4c" stroke-width="3">'
             + "".join(f'<path d="M100 {y} Q200 {y - 22} 300 {y}"/>' for y in range(126, 250, 16))
             + "".join(f'<path d="M{x} 100 V250"/>' for x in range(124, 300, 22)) + '</g>'
             f'<path d="M110 236 C104 150 140 104 200 104 C260 104 296 150 290 236" fill="none" {LINE}/>')
    band = (f'<path d="M112 196 C150 214 250 214 288 196 L290 226 C250 246 150 246 110 226 Z" fill="#e8504a" {LINE}/>'
            f'<path d="M262 222 q30 26 20 70 M274 220 q46 10 50 56" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
            f'<path d="M262 222 q30 26 20 70 M274 220 q46 10 50 56" fill="none" stroke="#e8504a" stroke-width="7" stroke-linecap="round"/>')
    return shadow(200, 330, 175, 12) + fray + brim + weave + f'<ellipse cx="200" cy="246" rx="182" ry="80" fill="none" {LINE}/>' + crown + band + sparkle(60, 90, 0.9) + sparkle(340, 80, 0.7)


def scallion_pancake():
    """蔥油餅: a golden round scallion pancake with flaky spiral layers and green onion bits, one wedge cut, on a plate."""
    plate = (f'<ellipse cx="200" cy="250" rx="180" ry="96" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="250" rx="150" ry="76" fill="none" stroke="#bcd7f5" stroke-width="5"/>')
    cx, cy, rx, ry = 190, 222, 140, 84
    cake = (f'<ellipse cx="{cx}" cy="{cy + 12}" rx="{rx}" ry="{ry}" fill="#d99a4a" {LINE}/>'
            f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#f4c86a" {LINE}/>')
    spiral = []
    for k in range(1, 5):
        spiral.append(f'<ellipse cx="{cx + k * 2}" cy="{cy}" rx="{rx * k / 5:.1f}" ry="{ry * k / 5:.1f}" fill="none" stroke="#e3a54a" stroke-width="4" stroke-dasharray="40 14"/>')
    browns = "".join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * 0.6:.1f}" fill="#e09a3a" opacity=".7"/>'
                     for x, y, r in [(120, 200, 16), (240, 250, 20), (210, 180, 12), (150, 262, 14), (280, 210, 10)])
    bits = "".join(f'<path d="M{x} {y} q6 -6 12 0 q-6 6 -12 0 Z" fill="#5aa95f" stroke="#3f7f45" stroke-width="2"/>'
                   for x, y in [(100, 222), (140, 180), (180, 236), (230, 200), (260, 236), (200, 266), (150, 246), (290, 226),
                                (220, 160), (120, 254), (176, 196), (246, 270)])
    cuts = f'<path d="M{cx} {cy} L{cx - 120} {cy - 44} M{cx} {cy} L{cx + 40} {cy + 82} M{cx} {cy} L{cx + 130} {cy - 34}" stroke="#c9873a" stroke-width="4" stroke-linecap="round"/>'
    wedge = (f'<g transform="translate(64,20)">'
             f'<path d="M{cx} {cy} L{cx + 130} {cy - 34} Q{cx + 150} {cy + 30} {cx + 40} {cy + 82} Z" fill="#f4c86a" {LINE}/>'
             f'<path d="M{cx + 40} {cy + 82} Q{cx + 150} {cy + 30} {cx + 130} {cy - 34} L{cx + 132} {cy - 22} Q{cx + 152} {cy + 42} {cx + 42} {cy + 94} Z" fill="#d99a4a" {THIN}/>'
             f'<path d="M{cx + 70} {cy + 10} q6 -6 12 0 q-6 6 -12 0 Z M{cx + 100} {cy + 30} q6 -6 12 0 q-6 6 -12 0 Z" fill="#5aa95f" stroke="#3f7f45" stroke-width="2"/>'
             '</g>')
    steam = '<path d="M160 120 q-12 -16 0 -30 q12 -14 0 -28 M220 116 q-12 -16 0 -30 q12 -14 0 -28" fill="none" stroke="#c9d8e6" stroke-width="6" stroke-linecap="round"/>'
    return shadow(200, 352, 175, 8) + plate + cake + "".join(spiral) + browns + bits + cuts + wedge + steam


def dining_table():
    """餐桌: a dining table with a checked cloth, rice bowls with chopsticks, a fish dish and greens, chairs on both sides."""
    def chair(x, flip):
        return (f'<g transform="translate({x},0) scale({flip},1)">'
                f'<path d="M0 150 V360 M44 230 V360" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
                '<path d="M0 150 V360 M44 230 V360" stroke="#c4935f" stroke-width="9" stroke-linecap="round"/>'
                f'<rect x="-10" y="140" width="22" height="110" rx="8" fill="#d9a877" {THIN}/>'
                f'<rect x="-8" y="240" width="64" height="20" rx="6" fill="#d9a877" {THIN}/></g>')
    legs = (f'<path d="M80 250 V360 M320 250 V360 M110 250 V340 M290 250 V340" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
            '<path d="M80 250 V360 M320 250 V360 M110 250 V340 M290 250 V340" stroke="#a8744a" stroke-width="11" stroke-linecap="round"/>')
    top = f'<path d="M90 150 H310 L370 230 H30 Z" fill="#fff" {LINE}/>'
    cloth = (f'<path d="M90 150 H310 L370 230 L364 262 H36 L30 230 Z" fill="#ffffff" {LINE}/>'
             '<defs><clipPath id="dt"><path d="M90 150 H310 L370 230 L364 262 H36 L30 230 Z"/></clipPath></defs>'
             '<g clip-path="url(#dt)" stroke="#f9b7c6" stroke-width="10" opacity=".8">'
             + "".join(f'<path d="M{200 + k * 40} 140 L{200 + k * 58} 270"/>' for k in range(-5, 6))
             + "".join(f'<path d="M0 {y} H400"/>' for y in (170, 200, 232, 252)) + '</g>'
             f'<path d="M30 230 H370" stroke="{INK}" stroke-width="3.5"/>')
    fish = (f'<ellipse cx="200" cy="188" rx="58" ry="22" fill="#ffffff" {THIN}/>'
            f'<path d="M160 188 q30 -20 64 0 q-30 20 -64 0 Z" fill="#f2a46a" {THIN}/>'
            f'<path d="M222 188 l16 -10 v20 Z" fill="#f2a46a" {THIN}/><circle cx="172" cy="185" r="3" fill="{EYE}"/>')
    greens = (f'<ellipse cx="124" cy="176" rx="34" ry="14" fill="#ffffff" {THIN}/>'
              '<path d="M104 174 q10 -14 20 0 q10 -14 20 0" fill="#6cbf5f" stroke="#4f9a4f" stroke-width="2.5"/>')
    soup = (f'<ellipse cx="282" cy="176" rx="34" ry="14" fill="#ffffff" {THIN}/>'
            '<ellipse cx="282" cy="174" rx="24" ry="8" fill="#f6c453"/>')
    bowls = ""
    for x in (108, 292):
        bowls += (f'<path d="M{x - 30} 210 q30 40 60 0 Z" fill="#8fc3ea" {THIN}/>'
                  f'<ellipse cx="{x}" cy="210" rx="30" ry="9" fill="#ffffff" {THIN}/>'
                  f'<path d="M{x + 34} 224 L{x + 54} 198 M{x + 40} 226 L{x + 60} 200" stroke="#a8744a" stroke-width="4" stroke-linecap="round"/>')
    steam = '<path d="M190 150 q-10 -14 0 -26 q10 -12 0 -24 M212 150 q-10 -14 0 -26 q10 -12 0 -24" fill="none" stroke="#c9d8e6" stroke-width="5" stroke-linecap="round"/>'
    return (shadow(200, 362, 180, 8) + chair(30, 1) + chair(370, -1) + legs + cloth + fish + greens + soup + bowls + steam)


ART = {
    "santa": santa,
    "thermos": thermos,
    "gummy": gummy,
    "cheese": cheese,
    "bawan": bawan,
    "marionette": marionette,
    "rickshaw": rickshaw,
    "banyan": banyan,
    "dairy-cow": dairy_cow,
    "jerky": jerky,
    "tropical-fish": tropical_fish,
    "drill": drill,
    "breakfast": breakfast,
    "violet": violet,
    "cushion": cushion,
    "mechanical-pencil": mechanical_pencil,
    "brown-bear": brown_bear,
    "bike": bike,
    "footprints": footprints,
    "seaweed": seaweed,
    "carousel-lamp": carousel_lamp,
    "cleaver": cleaver,
    "silkworm": silkworm,
    "restroom": restroom,
    "straw-hat": straw_hat,
    "scallion-pancake": scallion_pancake,
    "dining-table": dining_table,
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
