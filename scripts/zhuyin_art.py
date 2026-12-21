#!/usr/bin/env python3
"""Draw the picture word for each symbol in 認識注音 (ㄅ 冰淇淋, ㄆ 蘋果 ...).

Same 繪本風 as scripts/word_art.py (soft pastel fills, warm-brown line); 貓咪、狗、恐龍、兔子
are the painted friends from img/pets. Writes one square WebP per picture to img/zhuyin/.
It only runs on a developer's computer. Needs what word_art.py needs.
The two more picture words of each symbol (看注音選圖片 / 看圖片選注音) are drawn by
scripts/zhuyin_art_a.py … zhuyin_art_d.py the same way.

    python3 scripts/zhuyin_art.py                    # every picture
    python3 scripts/zhuyin_art.py tiger              # one picture
    python3 scripts/zhuyin_art.py --sheet out.png    # also a contact sheet to check them
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "img", "zhuyin")
EYE = "#5a4436"
BLUSH = "#f7a8a0"


def face(cx, cy, s=1.0, mouth="smile", eye_gap=24):
    """Two shiny eyes, pink cheeks and a small mouth, centred on cx, cy."""
    g = eye_gap * s
    out = []
    for side in (-1, 1):
        ex = cx + side * g
        out.append(f'<ellipse cx="{ex}" cy="{cy}" rx="{7.5 * s}" ry="{9 * s}" fill="{EYE}"/>')
        out.append(f'<circle cx="{ex + 2.5 * s}" cy="{cy - 3.5 * s}" r="{2.8 * s}" fill="#fff"/>')
        out.append(f'<ellipse cx="{cx + side * (g + 16 * s)}" cy="{cy + 17 * s}" rx="{11 * s}" ry="{7 * s}" fill="{BLUSH}" opacity=".75"/>')
    if mouth == "smile":
        out.append(f'<path d="M{cx - 9 * s} {cy + 13 * s} q{4.5 * s} {6 * s} {9 * s} 0 q{4.5 * s} {6 * s} {9 * s} 0" '
                   f'fill="none" stroke="{EYE}" stroke-width="{3.5 * s}" stroke-linecap="round" stroke-linejoin="round"/>')
    elif mouth == "open":
        out.append(f'<path d="M{cx - 8 * s} {cy + 12 * s} q{8 * s} {14 * s} {16 * s} 0 z" fill="#e97a7a" stroke="{EYE}" stroke-width="{3 * s}" stroke-linejoin="round"/>')
    return "".join(out)


# ---------- ㄅㄆㄇㄈ ----------

def ice_cream():
    """冰淇淋: a waffle cone with a strawberry and a vanilla scoop and a cherry."""
    cone = (f'<path d="M140 210 L200 372 L260 210 Z" fill="#f2c27e" {LINE}/>'
            '<path d="M160 230 L222 316 M182 220 L236 290 M208 216 L246 260 M240 222 L178 312 M218 218 L166 274 M196 214 L154 248" '
            'stroke="#d99a55" stroke-width="4" stroke-linecap="round"/>')
    low = (f'<path d="M122 214 q-6 -56 50 -62 q30 -30 62 -4 q52 2 46 64 q-6 14 -18 6 q-10 18 -26 4 q-14 16 -30 0 '
           f'q-16 14 -30 -2 q-16 14 -28 -2 q-20 10 -26 -4 Z" fill="#fff5dc" {LINE}/>')
    top = (f'<path d="M140 150 q-2 -66 60 -70 q62 4 60 70 q-8 10 -20 2 q-12 14 -26 0 q-14 12 -28 0 q-12 12 -26 -2 q-12 8 -20 0 Z" '
           f'fill="#f9b7c6" {LINE}/>')
    shine = ('<path d="M160 120 q8 -22 30 -28" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/>'
             '<path d="M140 190 q6 -14 20 -18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/>')
    cherry = (f'<path d="M204 60 q8 -26 30 -34" fill="none" {THIN}/>'
              f'<circle cx="200" cy="70" r="18" fill="#e8504a" {LINE}/>'
              '<circle cx="194" cy="64" r="5" fill="#fff" opacity=".8"/>')
    sprinkles = "".join(f'<rect x="{x}" y="{y}" width="12" height="5" rx="2.5" fill="{c}" transform="rotate({r} {x} {y})"/>'
                        for x, y, c, r in [(170, 112, "#8fc3ea", 30), (226, 106, "#f6c453", -20), (206, 132, "#a9dcc8", 10),
                                           (180, 140, "#f6c453", -40), (236, 140, "#8fc3ea", 50)])
    return shadow(200, 378, 60, 8) + cone + low + top + shine + sprinkles + cherry + sparkle(300, 90, 0.9) + sparkle(96, 120, 0.7, "#f48f9b")


def apple():
    """蘋果: a shiny red apple with a leaf."""
    body = (f'<path d="M200 128 C150 92 72 112 76 202 C80 300 150 352 200 330 C250 352 320 300 324 202 C328 112 250 92 200 128 Z" '
            f'fill="#ec5b56" {LINE}/>')
    shine = ('<path d="M116 188 q6 -44 46 -56" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".55"/>'
             '<circle cx="114" cy="222" r="7" fill="#fff" opacity=".55"/>')
    stem = f'<path d="M200 130 q-4 -40 10 -62" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
    leaf = (f'<path d="M210 92 q40 -46 92 -28 q-30 50 -92 28 Z" fill="#8fd07d" {LINE}/>'
            '<path d="M222 88 q34 -12 62 -18" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>')
    return shadow(200, 352, 110, 12) + body + shine + stem + leaf


def cat():
    """貓咪: the painted cat."""
    return shadow(200, 352, 100, 12) + pet("cat-happy", 200, 362, 320)


def plane():
    """飛機: a little plane flying past clouds."""
    clouds = (f'<g fill="#ffffff" {THIN}><path d="M40 300 q0 -30 34 -28 q10 -26 40 -16 q24 -6 30 20 q26 4 20 30 Z"/>'
              '<path d="M262 92 q0 -24 28 -22 q8 -22 34 -14 q20 -4 24 16 q22 4 16 24 Z"/></g>')
    body = (f'<g transform="translate(205,200) rotate(-18)">'
            f'<path d="M-150 -8 q0 -34 60 -34 H120 q56 0 70 34 q-14 34 -70 34 H-90 q-60 0 -60 -34 Z" fill="#fdfdfb" {LINE}/>'
            f'<path d="M150 -26 q32 8 40 18 h-40 Z" fill="#8fc3ea" {THIN}/>'
            f'<path d="M-10 6 L-70 96 H-30 L60 6 Z" fill="#8fc3ea" {LINE}/>'
            f'<path d="M-10 -22 L-50 -86 H-22 L50 -22 Z" fill="#a9d2f1" {LINE}/>'
            f'<path d="M-128 -36 L-150 -100 H-118 L-92 -40 Z" fill="#f48f9b" {LINE}/>'
            + "".join(f'<circle cx="{x}" cy="-12" r="9" fill="#cfe9fb" stroke="{INK}" stroke-width="3.5"/>' for x in (-60, -28, 4, 36, 68, 100))
            + '<path d="M-130 16 H150" stroke="#f48f9b" stroke-width="7" stroke-linecap="round"/>'
            '</g>')
    trail = '<path d="M30 270 q40 -10 70 -24" fill="none" stroke="#bcd7f5" stroke-width="8" stroke-linecap="round" stroke-dasharray="2 18"/>'
    return clouds + trail + body + sparkle(70, 90, 0.8)


# ---------- ㄉㄊㄋㄌ ----------

def elephant():
    """大象: a round grey-blue elephant with big ears and its trunk up."""
    ears = (f'<path d="M126 120 C40 80 22 230 112 236 C132 230 140 160 126 120 Z" fill="#b9c9e0" {LINE}/>'
            f'<path d="M274 120 C360 80 378 230 288 236 C268 230 260 160 274 120 Z" fill="#b9c9e0" {LINE}/>'
            '<path d="M108 136 C70 130 64 206 108 214" fill="none" stroke="#f3c4cf" stroke-width="16" stroke-linecap="round" opacity=".8"/>'
            '<path d="M292 136 C330 130 336 206 292 214" fill="none" stroke="#f3c4cf" stroke-width="16" stroke-linecap="round" opacity=".8"/>')
    body = (f'<path d="M120 342 q-14 -110 80 -114 q94 4 80 114 Z" fill="#a9bcd8" {LINE}/>'
            f'<path d="M150 342 v-30 M250 342 v-30" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    head = f'<circle cx="200" cy="160" r="86" fill="#b9c9e0" {LINE}/>'
    trunk = (f'<path d="M184 196 q-6 60 26 80 q34 18 58 -14 q8 -12 -4 -18 q-10 -4 -16 6 q-14 16 -26 6 q-16 -14 -6 -60 Z" '
             f'fill="#b9c9e0" {LINE}/>'
             f'<path d="M196 236 q10 4 18 -2 M198 256 q10 4 18 -2" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
    tusks = '<path d="M168 214 q-4 18 8 26 q4 -14 -2 -26 Z M226 214 q8 16 -4 26 q-6 -12 0 -26 Z" fill="#fffbef" stroke="#8a6a55" stroke-width="3"/>'
    top = '<path d="M196 74 q4 -18 14 -20 M206 76 q8 -12 18 -10" fill="none" stroke="#8a6a55" stroke-width="3.5" stroke-linecap="round"/>'
    return shadow(200, 346, 110, 12) + body + ears + head + face(200, 150, 1.05, mouth="") + trunk + tusks + top


def rabbit():
    """兔子: the painted rabbit."""
    return shadow(200, 352, 90, 12) + pet("rabbit-happy", 200, 364, 320)


def milk():
    """牛奶: a milk carton with cow spots and a glass of milk."""
    carton = (f'<path d="M112 120 L162 70 L212 120 Z" fill="#dff0fb" {LINE}/>'
              f'<rect x="150" y="56" width="26" height="18" rx="3" fill="#8fc3ea" {THIN}/>'
              f'<rect x="112" y="120" width="100" height="220" rx="8" fill="#ffffff" {LINE}/>'
              f'<path d="M212 120 L262 70 L262 300 L212 340 Z" fill="#e9f5fc" {LINE}/>'
              f'<path d="M162 70 L212 70 L262 70" fill="none" {LINE}/>'
              '<path d="M126 150 q20 -12 34 6 q-6 18 -30 10 Z" fill="#5a4436"/>'
              '<path d="M168 270 q26 -14 32 12 q-14 20 -36 2 Z" fill="#5a4436"/>'
              '<path d="M128 290 q12 -8 20 4 q-6 10 -20 -4 Z" fill="#5a4436"/>'
              f'<rect x="124" y="192" width="76" height="46" rx="10" fill="#8fc3ea" {THIN}/>'
              '<path d="M140 216 h44" stroke="#fff" stroke-width="7" stroke-linecap="round"/>')
    glass = (f'<path d="M262 204 L274 344 H338 L350 204 Z" fill="#f4fbff" {LINE}/>'
             f'<path d="M266 236 L276 338 H336 L346 236 q-20 10 -40 0 q-20 -10 -40 0 Z" fill="#ffffff" stroke="#c9dcea" stroke-width="3"/>'
             '<path d="M282 250 v70" stroke="#e7f3fb" stroke-width="8" stroke-linecap="round"/>')
    return shadow(220, 350, 140, 12) + carton + glass + sparkle(330, 150, 0.8)


def tiger():
    """老虎: a little orange tiger sitting, with stripes."""
    body = (f'<path d="M126 346 q-16 -120 74 -124 q90 4 74 124 Z" fill="#f6a65a" {LINE}/>'
            f'<path d="M162 346 q-2 -70 38 -76 q40 6 38 76 Z" fill="#fff3e2" {THIN}/>'
            f'<path d="M274 320 q46 6 52 -36 q4 -22 -14 -20" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
            '<path d="M274 320 q46 6 52 -36 q4 -22 -14 -20" fill="none" stroke="#f6a65a" stroke-width="12" stroke-linecap="round"/>'
            '<path d="M140 276 l20 8 M136 300 l22 6 M262 276 l-20 8 M266 300 l-22 6" stroke="#5a4436" stroke-width="6" stroke-linecap="round"/>')
    ears = (f'<circle cx="128" cy="92" r="30" fill="#f6a65a" {LINE}/><circle cx="272" cy="92" r="30" fill="#f6a65a" {LINE}/>'
            '<circle cx="128" cy="94" r="14" fill="#fff3e2"/><circle cx="272" cy="94" r="14" fill="#fff3e2"/>')
    head = f'<ellipse cx="200" cy="160" rx="104" ry="90" fill="#f6a65a" {LINE}/>'
    stripes = ('<path d="M200 74 v26 M178 78 l6 20 M222 78 l-6 20" stroke="#5a4436" stroke-width="7" stroke-linecap="round"/>'
               '<path d="M98 150 l26 6 M100 176 l24 0 M302 150 l-26 6 M300 176 l-24 0" stroke="#5a4436" stroke-width="7" stroke-linecap="round"/>')
    muzzle = (f'<ellipse cx="200" cy="196" rx="44" ry="32" fill="#fff3e2" {THIN}/>'
              '<path d="M190 182 h20 l-10 10 Z" fill="#e97a7a" stroke="#8a6a55" stroke-width="3" stroke-linejoin="round"/>')
    return shadow(200, 350, 110, 12) + body + ears + head + stripes + muzzle + face(200, 156, 1.0, mouth="") + \
        '<path d="M190 202 q5 6 10 0 q5 6 10 0" fill="none" stroke="#5a4436" stroke-width="3.5" stroke-linecap="round"/>'


# ---------- ㄍㄎㄏ ----------

def dog():
    """狗: the painted dog."""
    return shadow(200, 352, 100, 12) + pet("dog-happy", 200, 364, 320)


def dino():
    """恐龍: the painted dinosaur."""
    return shadow(200, 352, 100, 12) + pet("dino-happy", 200, 364, 320)


def monkey():
    """猴子: a brown monkey holding a banana."""
    tail = f'<path d="M262 320 q70 0 60 -70 q-6 -30 -30 -20" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>' \
           '<path d="M262 320 q70 0 60 -70 q-6 -30 -30 -20" fill="none" stroke="#b97f52" stroke-width="10" stroke-linecap="round"/>'
    body = (f'<path d="M134 346 q-12 -110 66 -114 q78 4 66 114 Z" fill="#b97f52" {LINE}/>'
            f'<ellipse cx="200" cy="300" rx="40" ry="42" fill="#f3d4b0" {THIN}/>')
    ears = (f'<circle cx="104" cy="152" r="32" fill="#b97f52" {LINE}/><circle cx="296" cy="152" r="32" fill="#b97f52" {LINE}/>'
            '<circle cx="104" cy="152" r="17" fill="#f3d4b0"/><circle cx="296" cy="152" r="17" fill="#f3d4b0"/>')
    head = (f'<circle cx="200" cy="148" r="90" fill="#b97f52" {LINE}/>'
            f'<path d="M200 110 C170 80 120 100 130 150 C120 200 160 236 200 230 C240 236 280 200 270 150 C280 100 230 80 200 110 Z" '
            f'fill="#f3d4b0" {THIN}/>'
            '<path d="M196 58 q8 -14 20 -12" fill="none" stroke="#8a6a55" stroke-width="4" stroke-linecap="round"/>')
    hands = (f'<circle cx="150" cy="270" r="17" fill="#b97f52" {THIN}/><circle cx="252" cy="262" r="17" fill="#b97f52" {THIN}/>')
    banana = (f'<g transform="translate(200,262) rotate(-16)">'
              f'<path d="M-74 -6 q74 76 148 0 q-10 50 -74 50 q-64 0 -74 -50 Z" fill="#f6d45a" {LINE}/>'
              '<path d="M-50 12 q50 36 100 0" fill="none" stroke="#e2b93a" stroke-width="5" stroke-linecap="round"/>'
              f'<path d="M74 -6 l14 -16" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
              f'<path d="M-74 -6 l-6 -4" stroke="{INK}" stroke-width="8" stroke-linecap="round"/></g>')
    nose = '<ellipse cx="200" cy="176" rx="7" ry="5" fill="#8a6a55"/>'
    return shadow(200, 350, 100, 12) + tail + body + hands + banana + ears + head + face(200, 150, 1.0, mouth="") + nose + \
        '<path d="M184 196 q16 14 32 0" fill="none" stroke="#5a4436" stroke-width="4" stroke-linecap="round"/>'


# ---------- ㄐㄑㄒ ----------

def chicken():
    """雞: a round hen with a red comb."""
    legs = f'<path d="M180 312 v34 m-12 0 h24 M222 312 v34 m-12 0 h24" stroke="#f2a33a" stroke-width="7" stroke-linecap="round"/>'
    tail = f'<path d="M296 220 q54 -40 50 -100 q-26 20 -40 40 q-6 -30 -34 -40 q10 40 0 80 Z" fill="#fffaf0" {LINE}/>'
    body = f'<path d="M108 210 C100 120 160 82 206 86 C258 90 300 140 300 210 C300 286 252 320 200 320 C146 320 112 284 108 210 Z" fill="#fffaf0" {LINE}/>'
    comb = f'<path d="M168 92 q-6 -34 20 -30 q8 -28 30 -10 q22 -14 28 12 q16 4 8 26 Z" fill="#e8504a" {LINE}/>'
    beak = f'<path d="M108 150 L76 162 L108 176 Z" fill="#f6c453" {LINE}/>'
    wattle = f'<path d="M108 176 q-8 26 8 30 q12 -10 4 -30 Z" fill="#e8504a" {THIN}/>'
    wing = f'<path d="M176 206 q60 -26 96 16 q-8 22 -24 20 q-4 18 -22 14 q-8 16 -26 8 q-30 -14 -24 -58 Z" fill="#f4ead8" {LINE}/>'
    eye = f'<ellipse cx="146" cy="140" rx="8" ry="10" fill="{EYE}"/><circle cx="149" cy="136" r="3" fill="#fff"/>' \
          f'<ellipse cx="160" cy="166" rx="12" ry="7" fill="{BLUSH}" opacity=".75"/>'
    return shadow(210, 350, 100, 12) + legs + tail + body + comb + wattle + beak + wing + eye


def balloons():
    """氣球: three balloons on strings."""
    out = []
    for cx, cy, c, ang in [(132, 150, "#8fc3ea", -10), (268, 140, "#f6c453", 10), (200, 106, "#f48f9b", 0)]:
        out.append(f'<path d="M{cx} {cy + 80} Q{(cx + 200) / 2 + 12} 270 200 332" fill="none" stroke="{INK}" stroke-width="3"/>')
    for cx, cy, c, ang in [(132, 150, "#8fc3ea", -10), (268, 140, "#f6c453", 10), (200, 106, "#f48f9b", 0)]:
        out.append(f'<g transform="rotate({ang} {cx} {cy})">'
                   f'<ellipse cx="{cx}" cy="{cy}" rx="62" ry="72" fill="{c}" {LINE}/>'
                   f'<path d="M{cx - 8} {cy + 70} h16 l-4 10 h-8 Z" fill="{c}" {THIN}/>'
                   f'<path d="M{cx - 32} {cy - 30} q8 -24 30 -30" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>'
                   '</g>')
    knot = f'<path d="M200 330 l-14 26 h28 Z" fill="#a9dcc8" {THIN}/>'
    return "".join(out) + knot + sparkle(340, 260, 0.8) + sparkle(60, 270, 0.7, "#a9dcc8")


def watermelon():
    """西瓜: a big slice of watermelon with black seeds."""
    slice_ = (f'<g transform="translate(200,150)">'
              f'<path d="M-160 0 A160 160 0 0 0 160 0 Z" fill="#7cc36c" {LINE}/>'
              f'<path d="M-142 0 A142 142 0 0 0 142 0 Z" fill="#f3f7d8"/>'
              f'<path d="M-130 0 A130 130 0 0 0 130 0 Z" fill="#f06a6a"/>'
              f'<path d="M-160 0 H160" {LINE}/>'
              '<path d="M-110 16 q40 10 90 8" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>'
              + "".join(f'<ellipse cx="{x}" cy="{y}" rx="6" ry="10" fill="#3d2e26" transform="rotate({r} {x} {y})"/>'
                        for x, y, r in [(-80, 34, -24), (-30, 44, -8), (30, 44, 8), (80, 34, 24), (-55, 80, -16), (0, 90, 0), (55, 80, 16), (-20, 116, -6), (24, 116, 6)])
              + '</g>')
    return shadow(200, 322, 150, 12) + slice_ + sparkle(330, 90, 0.8)


# ---------- ㄓㄔㄕㄖ ----------

def pig():
    """豬: a pink pig with a round snout."""
    body = f'<path d="M110 346 q-16 -116 90 -120 q106 4 90 120 Z" fill="#f8bcc6" {LINE}/>' \
           f'<path d="M150 346 v-26 M250 346 v-26" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    ears = (f'<path d="M110 70 L104 140 L160 100 Z" fill="#f8bcc6" {LINE}/>'
            f'<path d="M290 70 L296 140 L240 100 Z" fill="#f8bcc6" {LINE}/>'
            '<path d="M116 88 L114 124 L144 104 Z M284 88 L286 124 L256 104 Z" fill="#f59cac"/>')
    head = f'<circle cx="200" cy="164" r="92" fill="#f8bcc6" {LINE}/>'
    snout = (f'<ellipse cx="200" cy="196" rx="40" ry="28" fill="#f59cac" {LINE}/>'
             '<ellipse cx="186" cy="196" rx="7" ry="10" fill="#c45f73"/><ellipse cx="214" cy="196" rx="7" ry="10" fill="#c45f73"/>')
    return shadow(200, 350, 110, 12) + body + ears + head + face(200, 150, 1.0, mouth="", eye_gap=34) + snout + \
        '<path d="M190 236 q10 8 20 0" fill="none" stroke="#5a4436" stroke-width="3.5" stroke-linecap="round"/>'


def car():
    """車: a little red car."""
    body = (f'<path d="M50 280 V226 q0 -22 22 -26 L118 190 L160 130 q10 -14 28 -14 H262 q18 0 28 14 L328 190 q30 6 30 32 V280 Z" '
            f'fill="#ec5b56" {LINE}/>'
            f'<path d="M150 186 L182 142 H222 V186 Z" fill="#cfe9fb" {THIN}/>'
            f'<path d="M240 186 V142 H268 L300 186 Z" fill="#cfe9fb" {THIN}/>'
            '<path d="M172 152 l-10 14" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M232 196 v80" stroke="{INK}" stroke-width="4"/>'
            '<rect x="248" y="210" width="22" height="7" rx="3" fill="#8a6a55"/>'
            f'<circle cx="340" cy="228" r="11" fill="#fff4c7" {THIN}/><rect x="50" y="232" width="20" height="16" rx="4" fill="#f6c453" stroke="#8a6a55" stroke-width="3"/>'
            '<path d="M80 206 q40 -6 70 -12" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>')
    wheels = "".join(f'<circle cx="{x}" cy="284" r="38" fill="#5a4436" {LINE}/><circle cx="{x}" cy="284" r="16" fill="#d9e2ea" {THIN}/>'
                     for x in (118, 286))
    return shadow(200, 326, 170, 12) + body + wheels


def lion():
    """獅子: a lion's round face in a fluffy mane."""
    mane = "".join(f'<circle cx="{200 + 116 * math.cos(a)}" cy="{176 + 112 * math.sin(a)}" r="40" fill="#d9894a" {LINE}/>'
                   for a in [i * 6.2832 / 14 for i in range(14)])
    mane_in = f'<circle cx="200" cy="176" r="120" fill="#d9894a"/>'
    ears = f'<circle cx="128" cy="98" r="24" fill="#f6c06a" {LINE}/><circle cx="272" cy="98" r="24" fill="#f6c06a" {LINE}/>'
    head = f'<circle cx="200" cy="180" r="90" fill="#f6c06a" {LINE}/>'
    muzzle = (f'<ellipse cx="200" cy="214" rx="40" ry="28" fill="#fff3e2" {THIN}/>'
              '<path d="M190 200 h20 l-10 10 Z" fill="#8a6a55" stroke="#8a6a55" stroke-width="3" stroke-linejoin="round"/>'
              '<path d="M190 220 q5 6 10 0 q5 6 10 0" fill="none" stroke="#5a4436" stroke-width="3.5" stroke-linecap="round"/>')
    return shadow(200, 352, 110, 12) + mane + mane_in + ears + head + face(200, 168, 1.0, mouth="") + muzzle


def hot_dog():
    """熱狗: a sausage in a bun with a mustard zigzag."""
    bun_back = f'<path d="M56 200 q-6 -56 60 -56 H284 q66 0 60 56 Z" fill="#f2c27e" {LINE}/>'
    sausage = f'<rect x="40" y="168" width="320" height="56" rx="28" fill="#d9654f" {LINE}/>' \
              '<path d="M70 184 h60" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>'
    mustard = '<path d="M76 196 l20 -14 l20 14 l20 -14 l20 14 l20 -14 l20 14 l20 -14 l20 14 l20 -14 l20 14 l20 -14 l20 14 l20 -14" ' \
              'fill="none" stroke="#f6d45a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'
    bun_front = f'<path d="M50 212 q0 70 70 70 H280 q70 0 70 -70 q-40 24 -150 24 q-110 0 -150 -24 Z" fill="#f6d39a" {LINE}/>' \
                '<path d="M110 256 q90 12 180 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>'
    steam = '<path d="M150 120 q-14 -20 0 -40 q14 -20 0 -40 M210 116 q-14 -20 0 -40 q14 -20 0 -40" fill="none" stroke="#d9cbb9" stroke-width="7" stroke-linecap="round"/>'
    return shadow(200, 300, 160, 12) + steam + bun_back + sausage + mustard + bun_front


# ---------- ㄗㄘㄙ ----------

def mouth():
    """嘴巴: a big smiling mouth with teeth and a tongue."""
    lips = (f'<path d="M50 190 C90 140 150 150 200 168 C250 150 310 140 350 190 C320 280 260 320 200 320 C140 320 80 280 50 190 Z" '
            f'fill="#ec6f7a" {LINE}/>')
    inside = (f'<path d="M86 196 C130 188 170 196 200 200 C230 196 270 188 314 196 C290 262 250 288 200 288 C150 288 110 262 86 196 Z" '
              f'fill="#8a3a48" {THIN}/>')
    teeth = (f'<path d="M100 198 C140 192 170 198 200 202 C230 198 260 192 300 198 L292 222 Q200 232 108 222 Z" fill="#ffffff" {THIN}/>'
             '<path d="M150 200 v24 M200 204 v26 M250 200 v24" stroke="#d9cbb9" stroke-width="3"/>')
    tongue = f'<path d="M150 284 C150 240 250 240 250 284 C230 292 170 292 150 284 Z" fill="#f59cac" {THIN}/>' \
             '<path d="M200 252 v26" stroke="#e07a8c" stroke-width="4" stroke-linecap="round"/>'
    shine = '<path d="M120 176 q30 -14 56 -6" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>'
    return lips + inside + tongue + teeth + shine + sparkle(330, 100, 0.8) + sparkle(70, 300, 0.7, "#f48f9b")


def strawberry():
    """草莓: a red strawberry with seeds and green leaves."""
    body = (f'<path d="M200 352 C120 330 72 250 84 180 C96 126 150 118 200 132 C250 118 304 126 316 180 C328 250 280 330 200 352 Z" '
            f'fill="#ec5b56" {LINE}/>')
    seeds = "".join(f'<ellipse cx="{x}" cy="{y}" rx="4" ry="7" fill="#f6d45a"/>'
                    for x, y in [(130, 190), (170, 180), (230, 180), (270, 190), (116, 236), (156, 226), (200, 220), (244, 226),
                                 (284, 236), (140, 274), (182, 268), (222, 268), (262, 274), (170, 310), (210, 314), (240, 300)])
    leaves = (f'<path d="M200 140 L150 118 L170 100 L140 80 L184 88 L200 60 L216 88 L260 80 L230 100 L250 118 Z" fill="#7cc36c" {LINE}/>'
              f'<path d="M200 70 q2 -26 14 -36" fill="none" stroke="#5aa95f" stroke-width="7" stroke-linecap="round"/>')
    shine = '<path d="M110 210 q4 -40 34 -58" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".5"/>'
    return shadow(200, 358, 90, 10) + body + seeds + shine + leaves


def umbrella():
    """傘: an open umbrella in the rain."""
    canopy = (f'<path d="M40 214 C40 120 120 64 200 64 C280 64 360 120 360 214 '
              f'Q333 192 307 214 Q280 192 253 214 Q227 192 200 214 Q173 192 147 214 Q120 192 93 214 Q67 192 40 214 Z" fill="#8fc3ea" {LINE}/>'
              f'<path d="M147 214 C147 140 170 84 200 64 C230 84 253 140 253 214 Q227 192 200 214 Q173 192 147 214 Z" fill="#f6c453" {LINE}/>'
              '<path d="M92 150 q20 -40 54 -60" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".6"/>')
    tip = f'<path d="M200 64 v-24" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
    handle = f'<path d="M200 214 V316 q0 26 -24 26 q-22 0 -22 -22" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>' \
             '<path d="M200 214 V316 q0 26 -24 26 q-22 0 -22 -22" fill="none" stroke="#c99a72" stroke-width="7" stroke-linecap="round"/>'
    drops = "".join(f'<path d="M{x} {y} q-9 15 0 20 q9 -5 0 -20z" fill="#bfe0f7" stroke="#6aa6d8" stroke-width="2.5"/>'
                    for x, y in [(60, 40), (110, 20), (300, 26), (350, 56), (60, 270), (330, 270), (100, 330), (290, 336)])
    return drops + handle + canopy + tip


# ---------- ㄧㄨㄩ ----------

def shirt():
    """衣服: a yellow T-shirt with a star."""
    body = (f'<path d="M150 74 Q200 104 250 74 L336 112 L366 192 L312 214 L300 192 V344 H100 V192 L88 214 L34 192 L64 112 Z" '
            f'fill="#f6d45a" {LINE}/>'
            f'<path d="M150 74 Q200 120 250 74" fill="none" stroke="#e9b93a" stroke-width="10"/>'
            f'<path d="M150 74 Q200 104 250 74" fill="none" {LINE}/>'
            '<path d="M100 192 L88 214 M300 192 L312 214" stroke="#8a6a55" stroke-width="5"/>'
            '<path d="M60 150 L320 150" stroke="#8fc3ea" stroke-width="0"/>')
    star = (f'<path d="M200 176 l17 34 37 5 -27 26 7 37 -34 -18 -34 18 7 -37 -27 -26 37 -5z" fill="#f48f9b" {LINE}/>')
    stripes = '<path d="M100 312 H300 M100 326 H300" stroke="#8fc3ea" stroke-width="8"/>'
    return shadow(200, 352, 120, 10) + body + stripes + star


def turtle():
    """烏龜: a green turtle with a patterned shell."""
    legs = "".join(f'<ellipse cx="{x}" cy="{y}" rx="26" ry="20" fill="#a9dc8f" {LINE}/>' for x, y in [(112, 300), (282, 300), (140, 314), (252, 314)])
    tail = f'<path d="M64 262 l-30 10 l28 14 Z" fill="#a9dc8f" {LINE}/>'
    head = f'<circle cx="324" cy="228" r="50" fill="#a9dc8f" {LINE}/>'
    eyes = (f'<ellipse cx="316" cy="218" rx="7" ry="9" fill="{EYE}"/><circle cx="318" cy="214" r="2.8" fill="#fff"/>'
            f'<ellipse cx="346" cy="218" rx="7" ry="9" fill="{EYE}"/><circle cx="348" cy="214" r="2.8" fill="#fff"/>'
            f'<ellipse cx="300" cy="240" rx="10" ry="6" fill="{BLUSH}" opacity=".75"/><ellipse cx="358" cy="240" rx="8" ry="6" fill="{BLUSH}" opacity=".75"/>'
            '<path d="M322 242 q8 8 16 0" fill="none" stroke="#5a4436" stroke-width="3.5" stroke-linecap="round"/>')
    shell = (f'<path d="M60 286 C60 160 140 118 196 118 C252 118 330 160 330 286 Z" fill="#6fb36a" {LINE}/>'
             f'<path d="M50 282 H340 q10 0 10 10 q0 12 -12 12 H52 q-12 0 -12 -12 q0 -10 10 -10 Z" fill="#c9e6a8" {LINE}/>'
             f'<path d="M196 150 l36 22 v40 l-36 22 l-36 -22 v-40 Z" fill="#8fcf7a" {THIN}/>'
             f'<path d="M160 212 l-40 26 V280 M232 212 l40 26 V280 M160 172 l-50 -10 M232 172 l50 -10 M196 150 V120" fill="none" {THIN}/>'
             '<path d="M100 200 q20 -40 56 -60" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>')
    return shadow(200, 336, 160, 12) + tail + legs + shell + head + eyes


def fish():
    """魚: an orange fish with a smile and bubbles."""
    tail = f'<path d="M282 200 L362 132 Q350 200 362 268 Z" fill="#f6a65a" {LINE}/>'
    body = f'<path d="M40 200 C80 110 220 100 296 200 C220 300 80 290 40 200 Z" fill="#f8b46a" {LINE}/>'
    belly = '<path d="M80 220 C130 270 220 262 266 222 C210 240 140 242 80 220 Z" fill="#fde3bf"/>'
    fins = (f'<path d="M150 132 q30 -46 80 -26 q-14 22 -30 32 Z" fill="#f6a65a" {LINE}/>'
            f'<path d="M170 214 q20 34 60 30 q-10 -24 -30 -34 Z" fill="#f6a65a" {THIN}/>')
    scales = '<path d="M190 170 q16 16 0 32 M220 166 q16 18 0 36 M250 172 q14 14 0 28" fill="none" stroke="#e0894a" stroke-width="4" stroke-linecap="round"/>'
    eye = (f'<ellipse cx="104" cy="184" rx="10" ry="12" fill="{EYE}"/><circle cx="108" cy="179" r="3.5" fill="#fff"/>'
           f'<ellipse cx="116" cy="214" rx="12" ry="7" fill="{BLUSH}" opacity=".75"/>'
           '<path d="M62 210 q10 8 20 0" fill="none" stroke="#5a4436" stroke-width="3.5" stroke-linecap="round"/>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e9f6ff" stroke="#8fc3ea" stroke-width="3.5"/>'
                      for x, y, r in [(70, 110, 14), (96, 74, 9), (60, 50, 6)])
    waves = '<path d="M40 340 q30 -16 60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke="#bcd7f5" stroke-width="7" stroke-linecap="round"/>'
    return waves + tail + fins + body + belly + scales + eye + bubbles


# ---------- 韻母 ㄚㄛㄜㄝ ㄞㄟㄠㄡ ㄢㄣㄤㄥ ㄦ ----------

def auntie():
    """阿姨: a smiling young woman with a ponytail and a flower clip."""
    hair_back = f'<path d="M108 196 C96 100 150 62 200 62 C254 62 306 100 292 196 C290 250 280 292 262 310 L138 310 C120 292 110 250 108 196 Z" fill="#6b4a3a" {LINE}/>'
    tail = f'<path d="M290 150 C350 150 362 240 318 300 C314 250 300 210 280 196 Z" fill="#6b4a3a" {LINE}/>'
    neck = f'<rect x="178" y="270" width="44" height="40" rx="12" fill="{SKIN}" {LINE}/>'
    shirt = f'<path d="M100 372 C104 316 150 298 200 298 C250 298 296 316 300 372 Z" fill="#a9dcc8" {LINE}/>'
    head = f'<ellipse cx="200" cy="190" rx="84" ry="92" fill="{SKIN}" {LINE}/>'
    fringe = f'<path d="M116 176 C120 110 160 92 200 94 C246 94 284 116 286 176 C262 150 236 132 206 128 C176 140 146 156 116 176 Z" fill="#6b4a3a" {LINE}/>'
    clip = (f'<g transform="translate(262 118)">' + "".join(
        f'<circle cx="{14 * __import__("math").cos(a / 57.3)}" cy="{14 * __import__("math").sin(a / 57.3)}" r="11" fill="#f9b7c6" {THIN}/>'
        for a in range(0, 360, 72)) + '<circle r="7" fill="#f6c453"/></g>')
    return shadow(200, 376, 110, 10) + hair_back + tail + neck + shirt + head + fringe + face(200, 196, 1.15) + clip


def rooster():
    """喔喔: a rooster crowing, beak open, with sound lines."""
    legs = '<path d="M190 316 v36 m-12 0 h24 M230 316 v36 m-12 0 h24" stroke="#f2a33a" stroke-width="7" stroke-linecap="round"/>'
    tail = (f'<path d="M286 230 q70 -60 50 -150 q-30 30 -40 64 q-10 -40 -44 -54 q20 50 6 110 Z" fill="#3fa58f" {LINE}/>'
            f'<path d="M290 240 q60 -10 70 -80 q-30 16 -50 40 Z" fill="#f2a33a" {LINE}/>')
    body = f'<path d="M140 200 C130 140 170 110 214 112 C266 116 304 160 300 222 C296 290 256 326 210 324 C160 322 146 270 140 200 Z" fill="#f2a33a" {LINE}/>'
    neck = f'<path d="M132 210 C120 160 130 110 160 96 C196 84 214 120 210 170 Z" fill="#e8504a" {LINE}/>'
    comb = f'<path d="M140 96 q-10 -40 18 -34 q6 -30 30 -12 q20 -14 26 14 q16 6 6 26 Z" fill="#e8504a" {LINE}/>'
    beak = (f'<path d="M136 120 L96 104 L132 136 Z" fill="#f6c453" {LINE}/>'
            f'<path d="M134 142 L98 150 L136 152 Z" fill="#f6c453" {THIN}/>')
    wing = f'<path d="M196 214 q60 -20 90 22 q-8 20 -24 18 q-6 18 -24 12 q-10 14 -26 4 q-24 -16 -16 -56 Z" fill="#f6c453" {LINE}/>'
    eye = f'<ellipse cx="164" cy="116" rx="7" ry="9" fill="{EYE}"/><circle cx="166" cy="112" r="3" fill="#fff"/>'
    sound = ''.join(f'<path d="M{78 - 18 * i} {98 - 26 * i} q-10 30 0 60" fill="none" stroke="#8fc3ea" stroke-width="7" stroke-linecap="round" transform="rotate(-20 {78 - 18 * i} {128 - 26 * i})"/>' for i in range(2))
    return shadow(214, 356, 100, 12) + legs + tail + body + wing + neck + comb + beak + eye + sound


def goose():
    """鵝: a white goose with an orange beak and knob."""
    feet = '<path d="M178 330 l-24 22 h48 Z M232 330 l-24 22 h48 Z" fill="#f2a33a" stroke="#d98a2a" stroke-width="4" stroke-linejoin="round"/>'
    body = f'<path d="M120 270 C110 200 170 180 230 186 C300 192 340 230 330 278 C320 320 270 336 210 334 C150 332 124 306 120 270 Z" fill="#fffdf8" {LINE}/>'
    tail = f'<path d="M318 230 L360 196 L346 254 Z" fill="#fffdf8" {LINE}/>'
    neck = f'<path d="M150 220 C130 160 120 120 136 90 C152 62 196 64 204 98 C210 126 186 150 184 190 Z" fill="#fffdf8" {LINE}/>'
    knob = f'<circle cx="118" cy="86" r="14" fill="#f2a33a" {THIN}/>'
    beak = f'<path d="M134 92 L76 110 L136 120 Z" fill="#f2a33a" {LINE}/>'
    wing = f'<path d="M196 230 q70 -20 110 24 q-10 24 -30 20 q-8 18 -30 12 q-14 14 -32 2 q-24 -18 -18 -58 Z" fill="#f4ead8" {LINE}/>'
    eye = f'<ellipse cx="166" cy="90" rx="7" ry="9" fill="{EYE}"/><circle cx="168" cy="86" r="3" fill="#fff"/>' \
          f'<ellipse cx="178" cy="112" rx="10" ry="6" fill="{BLUSH}" opacity=".75"/>'
    return shadow(220, 356, 120, 12) + feet + tail + body + wing + neck + knob + beak + eye


def leaf_big():
    """葉子: one big green leaf with veins."""
    blade = f'<path d="M84 324 C70 200 150 90 320 70 C330 220 250 320 84 324 Z" fill="#8fd07d" {LINE}/>'
    vein = f'<path d="M84 324 C160 250 230 170 300 92" fill="none" {LINE}/>'
    side = ''.join(f'<path d="M{x} {y} q{dx} {dy} {ex} {ey}" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>'
                   for x, y, dx, dy, ex, ey in [(140, 268, 10, -40, 0, -70), (180, 228, 16, -40, 10, -76), (222, 182, 14, -34, 14, -60),
                                                 (140, 268, 40, 4, 70, 6), (180, 228, 44, 8, 78, 12), (222, 182, 38, 8, 64, 14)])
    stem = f'<path d="M84 324 L58 350" {LINE}/>'
    shine = '<path d="M150 150 q30 -40 80 -56" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
    return stem + blade + vein + side + shine + sparkle(320, 300, 0.8)


def heart():
    """愛心: a big pink heart with a face."""
    shape = f'<path d="M200 340 C120 280 60 230 60 160 C60 104 104 70 148 74 C176 76 192 92 200 110 C208 92 224 76 252 74 C296 70 340 104 340 160 C340 230 280 280 200 340 Z" fill="#f48f9b" {LINE}/>'
    shine = '<path d="M100 150 q4 -40 44 -50" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>'
    return shadow(200, 362, 80, 10) + shape + shine + face(200, 186, 1.0) + sparkle(340, 70, 0.9) + sparkle(56, 290, 0.7, "#f9b7c6")


def cup():
    """杯子: a mug with a handle and steam."""
    handle = f'<path d="M282 170 C340 166 350 260 284 266" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>' \
             '<path d="M282 170 C340 166 350 260 284 266" fill="none" stroke="#8fc3ea" stroke-width="16" stroke-linecap="round"/>'
    body = f'<path d="M110 130 H290 L276 320 C274 340 258 350 240 350 H160 C142 350 126 340 124 320 Z" fill="#8fc3ea" {LINE}/>'
    rim = f'<ellipse cx="200" cy="130" rx="90" ry="18" fill="#c9e4f6" {LINE}/>'
    steam = ''.join(f'<path d="M{x} 100 q-14 -20 0 -40 q14 -20 0 -40" fill="none" stroke="#d9cbb9" stroke-width="7" stroke-linecap="round"/>' for x in (164, 204, 244))
    return shadow(200, 362, 100, 10) + handle + body + rim + steam + face(200, 236, 1.0)


def bun():
    """包子: a steamed bun with pleats on a little plate."""
    plate = f'<ellipse cx="200" cy="320" rx="150" ry="30" fill="#f4ead8" {LINE}/>'
    body = f'<path d="M70 300 C60 200 130 120 200 118 C270 120 340 200 330 300 C270 316 130 316 70 300 Z" fill="#fffaf0" {LINE}/>'
    pleats = ''.join(f'<path d="M200 128 q{dx} 30 {ex} 60" fill="none" stroke="#d9cbb9" stroke-width="5" stroke-linecap="round"/>' for dx, ex in [(-30, -50), (-12, -22), (12, 22), (30, 50)])
    top = f'<circle cx="200" cy="124" r="10" fill="#fffaf0" {THIN}/>'
    return shadow(200, 352, 150, 10) + plate + body + pleats + top + face(200, 236, 1.0) + sparkle(330, 120, 0.8)


def hand():
    """手: an open hand waving."""
    finger = lambda x, y, ang, ln: (f'<g transform="translate({x},{y}) rotate({ang})"><rect x="-17" y="-{ln}" width="34" height="{ln + 20}" rx="17" fill="{SKIN}" {LINE}/></g>')
    palm = f'<rect x="124" y="170" width="150" height="150" rx="56" fill="{SKIN}" {LINE}/>'
    fingers = finger(148, 186, -12, 90) + finger(186, 176, -3, 112) + finger(224, 178, 6, 108) + finger(258, 192, 16, 86)
    thumb = finger(130, 262, -58, 78)
    wrist = f'<rect x="150" y="300" width="96" height="60" rx="20" fill="#a9dcc8" {LINE}/>'
    wave = ''.join(f'<path d="M{x} {y} q-16 22 0 44" fill="none" stroke="#f6c453" stroke-width="7" stroke-linecap="round"/>' for x, y in [(84, 120), (58, 150)])
    return wrist + fingers + thumb + palm + f'<ellipse cx="200" cy="262" rx="22" ry="12" fill="{BLUSH}" opacity=".6"/>' + wave


def helmet():
    """安全帽: a yellow hard hat."""
    brim = f'<path d="M54 290 C60 270 340 270 350 290 C352 312 50 312 54 290 Z" fill="#f2b33a" {LINE}/>'
    dome = f'<path d="M90 284 C84 170 140 110 200 108 C262 108 318 170 312 284 Z" fill="#f6c453" {LINE}/>'
    ridge = f'<path d="M176 112 C170 160 170 230 174 284 H226 C230 230 230 160 224 112 Z" fill="#f2b33a" {LINE}/>'
    shine = '<path d="M120 220 q4 -60 50 -86" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>'
    badge = f'<path d="M244 214 l14 -26 l14 26 Z" fill="#3fa58f" {THIN}/>'
    return shadow(200, 330, 150, 12) + dome + ridge + brim + shine + badge + sparkle(340, 110, 0.8)


def door():
    """門: a wooden door with a round knob and a little window."""
    frame = f'<rect x="100" y="40" width="200" height="320" rx="14" fill="#c98f5e" {LINE}/>'
    leaf = f'<rect x="120" y="60" width="160" height="300" rx="8" fill="#e4b07c" {LINE}/>'
    win = f'<rect x="150" y="90" width="100" height="70" rx="12" fill="#c9e4f6" {THIN}/><path d="M200 90 v70 M150 125 h100" stroke="{INK}" stroke-width="3.5"/>'
    panels = f'<rect x="150" y="190" width="100" height="60" rx="8" fill="none" {THIN}/><rect x="150" y="270" width="100" height="60" rx="8" fill="none" {THIN}/>'
    knob = f'<circle cx="256" cy="230" r="12" fill="#f6c453" {THIN}/>'
    mat = f'<rect x="90" y="354" width="220" height="16" rx="8" fill="#a9dcc8" {THIN}/>'
    return frame + leaf + win + panels + knob + mat


def candy():
    """糖果: a wrapped candy with twisted ends."""
    left = f'<path d="M126 200 L56 150 L70 200 L56 250 Z" fill="#f9b7c6" {LINE}/>'
    right = f'<path d="M274 200 L344 150 L330 200 L344 250 Z" fill="#f9b7c6" {LINE}/>'
    body = f'<ellipse cx="200" cy="200" rx="84" ry="66" fill="#f48f9b" {LINE}/>'
    stripes = '<path d="M150 146 q-26 54 4 108 M200 134 q-26 66 0 132 M250 146 q-26 54 4 108" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".75"/>'
    return shadow(200, 300, 110, 10) + left + right + body + stripes + sparkle(320, 90, 0.9) + sparkle(80, 300, 0.7, "#8fc3ea")


def lamp():
    """燈: a bedside lamp with a glowing shade."""
    glow = '<circle cx="200" cy="170" r="150" fill="#fff1b8" opacity=".55"/>'
    shade = f'<path d="M130 90 H270 L320 220 H80 Z" fill="#f6c453" {LINE}/>'
    bulb = f'<ellipse cx="200" cy="226" rx="34" ry="20" fill="#fffaf0" {THIN}/>'
    pole = f'<rect x="188" y="220" width="24" height="110" rx="10" fill="#c98f5e" {LINE}/>'
    base = f'<ellipse cx="200" cy="336" rx="84" ry="22" fill="#a9dcc8" {LINE}/>'
    rays = ''.join(f'<path d="M{x1} {y1} L{x2} {y2}" stroke="#f2b33a" stroke-width="7" stroke-linecap="round"/>' for x1, y1, x2, y2 in [(62, 250, 34, 270), (338, 250, 366, 270), (200, 60, 200, 30)])
    return glow + rays + pole + base + shade + bulb


def ear():
    """耳朵: a big friendly ear."""
    outer = f'<path d="M150 90 C220 40 330 80 320 190 C312 260 260 270 244 320 C232 360 170 368 150 330 C134 300 170 286 176 250 C120 236 100 140 150 90 Z" fill="{SKIN}" {LINE}/>'
    inner = f'<path d="M180 130 C230 100 290 130 280 190 C274 230 240 236 226 270" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>' \
            f'<path d="M200 170 C230 160 250 180 238 210" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    blush = f'<ellipse cx="222" cy="300" rx="22" ry="12" fill="{BLUSH}" opacity=".7"/>'
    notes = ''.join(f'<path d="M{x} {y} q-14 20 0 40" fill="none" stroke="#8fc3ea" stroke-width="7" stroke-linecap="round"/>' for x, y in [(86, 160), (62, 190)])
    return shadow(220, 366, 80, 10) + outer + inner + blush + notes


ART = {
    "ice-cream": ice_cream, "apple": apple, "cat": cat, "plane": plane,
    "elephant": elephant, "rabbit": rabbit, "milk": milk, "tiger": tiger,
    "dog": dog, "dino": dino, "monkey": monkey,
    "chicken": chicken, "balloons": balloons, "watermelon": watermelon,
    "pig": pig, "car": car, "lion": lion, "hot-dog": hot_dog,
    "mouth": mouth, "strawberry": strawberry, "umbrella": umbrella,
    "shirt": shirt, "turtle": turtle, "fish": fish,
    "auntie": auntie, "rooster": rooster, "goose": goose, "leaf": leaf_big,
    "heart": heart, "cup": cup, "bun": bun, "hand": hand,
    "helmet": helmet, "door": door, "candy": candy, "lamp": lamp, "ear": ear,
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
    names = args or list(ART)
    done = []
    for n in names:
        p, img = render(n)
        done.append((n, img))
        print(p, os.path.getsize(p), "bytes")
    if sheet_path:
        sheet(done, sheet_path, {})
