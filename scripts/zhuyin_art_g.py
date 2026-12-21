#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part g.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_g.py                  # every picture in this part
    python3 scripts/zhuyin_art_g.py crab             # one picture
    python3 scripts/zhuyin_art_g.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _star(cx, cy, r, ir=None, n=5, rot=-90):
    ir = ir or r * 0.45
    pts = []
    for i in range(n * 2):
        a = math.radians(rot + i * 180 / n)
        rr = r if i % 2 == 0 else ir
        pts.append(f"{cx + rr * math.cos(a):.1f} {cy + rr * math.sin(a):.1f}")
    return "M" + " L".join(pts) + " Z"


# ---------- ㄍ ----------

def cabbage():
    """高麗菜: a round green cabbage head wrapped in big veined leaves."""
    head = f'<circle cx="200" cy="215" r="122" fill="#d6efb4" {LINE}/>'
    folds = (f'<path d="M150 128 C172 96 230 96 252 128 C228 118 174 118 150 128 Z" fill="#e8f7d2" {THIN}/>'
             f'<path d="M128 170 C150 120 250 120 272 170" fill="none" {THIN}/>'
             f'<path d="M150 150 C176 128 226 128 252 150" fill="none" stroke="#a8d48a" stroke-width="4" stroke-linecap="round"/>')
    left = f'<path d="M200 338 C118 342 74 286 80 206 C84 150 114 110 162 94 C150 160 150 262 200 338 Z" fill="#9fd27f" {LINE}/>'
    right = f'<path d="M200 338 C282 342 326 286 320 206 C316 150 286 110 238 94 C250 160 250 262 200 338 Z" fill="#8cc96d" {LINE}/>'
    mid = (f'<path d="M168 180 C190 160 212 160 234 180" fill="none" {THIN}/>'
           f'<path d="M164 230 C188 206 214 206 238 230" fill="none" {THIN}/>'
           f'<path d="M170 280 C190 260 212 260 232 280" fill="none" {THIN}/>')
    vein = 'fill="none" stroke="#f2fbe6" stroke-width="5" stroke-linecap="round"'
    veins = (f'<path d="M190 326 C150 270 138 200 156 110" {vein}/>'
             f'<path d="M170 250 q-36 -10 -66 -50 M160 196 q-24 -12 -40 -40 M178 296 q-40 0 -70 -32" {vein}/>'
             f'<path d="M210 326 C250 270 262 200 244 110" {vein}/>'
             f'<path d="M230 250 q36 -10 66 -50 M240 196 q24 -12 40 -40 M222 296 q40 0 70 -32" {vein}/>'
             '')
    return shadow(200, 346, 120, 11) + head + folds + left + right + mid + veins + sparkle(330, 80, 0.8)


def can():
    """罐頭: a tin can with a pull-tab lid and a fish on its blue label."""
    body = f'<path d="M115 110 V330 A85 24 0 0 0 285 330 V110 Z" fill="#d9dde3" {LINE}/>'
    ribs = '<path d="M117 312 A85 24 0 0 0 283 312" fill="none" stroke="#b8bec8" stroke-width="4"/>'
    label = f'<path d="M115 160 A85 24 0 0 0 285 160 V284 A85 24 0 0 1 115 284 Z" fill="#8fc3ea" {LINE}/>'
    stripe = '<path d="M115 172 A85 24 0 0 0 285 172" fill="none" stroke="#f6c453" stroke-width="8"/>' \
             '<path d="M115 272 A85 24 0 0 0 285 272" fill="none" stroke="#f6c453" stroke-width="8"/>'
    fish = (f'<path d="M150 228 C170 196 226 196 246 226 C226 256 170 258 150 228 Z" fill="#f59a62" {THIN}/>'
            f'<path d="M246 226 L272 206 L268 248 Z" fill="#f59a62" {THIN}/>'
            '<circle cx="172" cy="222" r="5" fill="#5a4436"/>'
            '<path d="M200 212 q8 14 0 30 M216 212 q8 14 0 30" fill="none" stroke="#e0784a" stroke-width="3.5" stroke-linecap="round"/>')
    top = (f'<ellipse cx="200" cy="110" rx="85" ry="24" fill="#eef0f3" {LINE}/>'
           '<ellipse cx="200" cy="110" rx="70" ry="17" fill="none" stroke="#b8bec8" stroke-width="4"/>'
           f'<ellipse cx="210" cy="108" rx="26" ry="9" fill="#d9dde3" {THIN}/>'
           '<ellipse cx="214" cy="108" rx="11" ry="4" fill="#9aa2ad"/>'
           f'<circle cx="190" cy="110" r="4" fill="{INK}"/>')
    shine = '<path d="M134 136 V300" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".6"/>'
    return shadow(200, 352, 105, 11) + body + ribs + label + stripe + fish + shine + top + sparkle(320, 90, 0.8)


# ---------- ㄎ ----------

def peacock():
    """孔雀: a blue peacock in front of its fanned green tail full of eye spots."""
    cx, cy = 200, 250
    fan = f'<path d="M30 262 A170 170 0 0 1 370 262 Z" fill="#bfe6cf" {LINE}/>'
    feathers = []
    for i in range(11):
        a = -175 + i * 17
        r = math.radians(a)
        fx, fy = cx + 98 * math.cos(r), cy + 98 * math.sin(r)
        ex, ey = cx + 140 * math.cos(r), cy + 140 * math.sin(r)
        feathers.append(f'<ellipse cx="{fx:.1f}" cy="{fy:.1f}" rx="66" ry="20" transform="rotate({a} {fx:.1f} {fy:.1f})" fill="#7cc8a0" {THIN}/>')
        feathers.append(f'<circle cx="{ex:.1f}" cy="{ey:.1f}" r="17" fill="#f6c453" {THIN}/>'
                        f'<circle cx="{ex:.1f}" cy="{ey:.1f}" r="10" fill="#4a8fd0"/>'
                        f'<circle cx="{ex:.1f}" cy="{ey:.1f}" r="4.5" fill="#2e4a7a"/>')
    legs = f'<path d="M186 320 v26 m-10 0 h20 M214 320 v26 m-10 0 h20" fill="none" stroke="#e0a050" stroke-width="5" stroke-linecap="round"/>'
    body = f'<path d="M200 168 C160 168 150 230 156 280 C162 320 238 320 244 280 C250 230 240 168 200 168 Z" fill="#4a86d0" {LINE}/>'
    neck = f'<path d="M180 190 C176 150 178 120 200 112 C222 120 224 150 220 190 Z" fill="#4a86d0" {LINE}/>'
    head = f'<circle cx="200" cy="120" r="36" fill="#4a86d0" {LINE}/>'
    crest = "".join(f'<path d="M200 86 L{x} 46" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
                    f'<circle cx="{x}" cy="44" r="7" fill="#4a86d0" {THIN}/>' for x in (180, 200, 220))
    eyes = (''.join(f'<ellipse cx="{200 + s * 14}" cy="116" rx="9" ry="7" fill="#fff"/>' for s in (-1, 1))
            + face(200, 116, 0.7, mouth="", eye_gap=20))
    beak = f'<path d="M192 132 L208 132 L200 146 Z" fill="#f6b34a" {THIN}/>'
    belly = '<path d="M176 230 q24 -22 48 0" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>' \
            '<path d="M172 260 q28 -22 56 0" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>'
    return (shadow(200, 350, 110, 10) + fan + "".join(feathers) + legs + body + belly + neck + crest + head + eyes + beak)


def _button(cx, cy, r, fill, rim):
    h = r * 0.22
    holes = "".join(f'<circle cx="{cx + dx}" cy="{cy + dy}" r="{r * 0.1:.1f}" fill="#fff8ef" {THIN}/>'
                    for dx in (-h, h) for dy in (-h, h))
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" {LINE}/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r * 0.76:.1f}" fill="none" stroke="{rim}" stroke-width="6"/>'
            + holes +
            f'<path d="M{cx - r * 0.62:.1f} {cy - r * 0.2:.1f} q{r * 0.1:.1f} {-r * 0.36:.1f} {r * 0.42:.1f} {-r * 0.46:.1f}" '
            'fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>')


def button():
    """扣子: three big round clothing buttons with four holes each, one sewn with thread."""
    pink = _button(160, 170, 92, "#f9a8b8", "#e57f96")
    h = 92 * 0.22
    thread = (f'<path d="M{160 - h} {170 - h} L{160 + h} {170 + h} M{160 + h} {170 - h} L{160 - h} {170 + h}" '
              'stroke="#e8504a" stroke-width="6" stroke-linecap="round"/>'
              f'<path d="M{160 + h} {170 + h} C220 250 250 140 330 110" fill="none" stroke="#e8504a" stroke-width="4" stroke-linecap="round"/>')
    blue = _button(282, 246, 74, "#8fc3ea", "#5f9fcf")
    yellow = _button(140, 300, 58, "#f6c453", "#d9a43a")
    return shadow(200, 360, 150, 10) + pink + blue + yellow + thread + sparkle(330, 330, 0.8)


def oven():
    """烤箱: a little toaster oven with a glowing window, toast inside and two knobs."""
    feet = f'<rect x="78" y="306" width="34" height="22" rx="6" fill="#8a6a55"/><rect x="288" y="306" width="34" height="22" rx="6" fill="#8a6a55"/>'
    box = f'<rect x="46" y="110" width="308" height="206" rx="28" fill="#f2a9a0" {LINE}/>'
    window = f'<rect x="72" y="140" width="190" height="146" rx="16" fill="#ffc46e" {LINE}/>'
    glow = '<rect x="84" y="150" width="166" height="126" rx="10" fill="#ffe2a0" opacity=".7"/>'
    coils = ('<path d="M86 162 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t20 0" fill="none" stroke="#f06a3c" stroke-width="5" stroke-linecap="round"/>'
             '<path d="M86 270 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t20 0" fill="none" stroke="#f06a3c" stroke-width="5" stroke-linecap="round"/>')
    rack = '<path d="M84 246 H250" stroke="#b8bec8" stroke-width="5" stroke-linecap="round"/>'
    toast = (f'<path d="M122 246 V206 C110 204 108 180 130 176 C140 166 186 166 196 176 C218 180 216 204 204 206 V246 Z" fill="#e8a65e" {THIN}/>'
             '<path d="M132 238 V210 C124 206 124 190 138 188 C146 180 180 180 188 188 C202 190 202 206 194 210 V238 Z" fill="#f8d7a0"/>')
    handle = f'<rect x="92" y="122" width="150" height="12" rx="6" fill="#d9dde3" {THIN}/>'
    knobs = "".join(f'<circle cx="308" cy="{y}" r="24" fill="#fff5dc" {LINE}/>'
                    f'<path d="M308 {y} l{dx} {dy}" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
                    for y, dx, dy in [(170, 12, -14), (240, -14, -10)])
    light = '<circle cx="308" cy="290" r="7" fill="#e8504a"/>'
    heat = "".join(f'<path d="M{x} 92 q-10 -14 0 -28 t0 -28" fill="none" stroke="#f4a582" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
                   for x in (150, 200, 250))
    shine = '<path d="M90 268 l40 -100" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>'
    return shadow(200, 330, 160, 9) + heat + feet + box + window + glow + coils + toast + rack + shine + handle + knobs + light


def mask():
    """口罩: a light-blue pleated face mask with ear loops."""
    loops = (f'<path d="M92 160 C28 150 26 262 86 250" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
             '<path d="M92 160 C28 150 26 262 86 250" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>'
             f'<path d="M308 160 C372 150 374 262 314 250" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
             '<path d="M308 160 C372 150 374 262 314 250" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>')
    body = f'<path d="M90 148 Q200 116 310 148 L318 252 Q200 306 82 252 Z" fill="#bfe3f5" {LINE}/>'
    pleats = "".join(f'<path d="M{88 - i * 1} {176 + i * 26} Q200 {150 + i * 34} {312 + i * 1} {176 + i * 26}" fill="none" stroke="#86bde0" stroke-width="5" stroke-linecap="round"/>'
                     for i in range(3))
    wire = '<path d="M150 136 Q200 124 250 136" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>'
    edges = f'<path d="M98 150 L92 252 M302 150 L308 252" stroke="#9fd0ec" stroke-width="10" stroke-linecap="round"/>'
    return shadow(200, 330, 120, 10) + loops + body + edges + pleats + wire + sparkle(330, 80, 0.8) + sparkle(70, 320, 0.7, "#f9b7c6")


def card():
    """卡片: a folded greeting card standing up, a flower and hearts on its front."""
    back = f'<path d="M262 84 L334 118 L328 322 L272 334 Z" fill="#f48f9b" {LINE}/>'
    front = f'<path d="M84 102 L262 84 L272 334 L96 348 Z" fill="#fff5dc" {LINE}/>'
    border = '<path d="M104 120 L246 106 L254 316 L114 328 Z" fill="none" stroke="#f9b7c6" stroke-width="6" stroke-dasharray="14 9" stroke-linecap="round"/>'
    fx, fy = 176, 196
    petals = "".join(f'<circle cx="{fx + 30 * math.cos(math.radians(a)):.1f}" cy="{fy + 30 * math.sin(math.radians(a)):.1f}" r="22" fill="#f9a8b8" {THIN}/>'
                     for a in range(-90, 270, 60))
    flower = (f'<path d="M{fx} {fy + 40} q-6 50 4 84" fill="none" stroke="#7cc36c" stroke-width="7" stroke-linecap="round"/>'
              f'<path d="M{fx} 280 q-36 -20 -40 -2 q24 14 40 2 Z" fill="#8fd07d" {THIN}/>'
              + petals + f'<circle cx="{fx}" cy="{fy}" r="18" fill="#f6c453" {THIN}/>')
    heart = lambda x, y, s, c: (f'<path transform="translate({x},{y}) scale({s})" d="M0 8 C-14 -6 -6 -20 0 -10 C6 -20 14 -6 0 8 Z" fill="{c}"/>')
    hearts = heart(232, 150, 1.4, "#e8504a") + heart(132, 290, 1.1, "#f48f9b") + heart(232, 282, 1.2, "#f48f9b")
    return shadow(210, 350, 140, 10) + back + front + border + flower + hearts + sparkle(346, 70, 0.9) + sparkle(56, 70, 0.7, "#a9dcc8")


# ---------- ㄏ ----------

def hippo():
    """河馬: a round purple-grey hippo with a wide snout, side view facing left."""
    c, dark, light = "#b9a7cf", "#a08cba", "#d8cbe6"
    back_legs = "".join(f'<rect x="{x}" y="270" width="44" height="76" rx="18" fill="{dark}" {LINE}/>' for x in (190, 300))
    tail = f'<path d="M344 214 q26 -6 24 18" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
    body = f'<ellipse cx="232" cy="234" rx="124" ry="86" fill="{c}" {LINE}/>'
    belly = f'<path d="M150 300 Q230 330 320 290" fill="none" stroke="{light}" stroke-width="12" stroke-linecap="round"/>'
    front_legs = "".join(f'<rect x="{x}" y="276" width="46" height="74" rx="18" fill="{c}" {LINE}/>' for x in (140, 252))
    toes = "".join(f'<path d="M{x + 12} 344 v-10 M{x + 23} 344 v-10 M{x + 34} 344 v-10" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>' for x in (140, 252))
    ears = (f'<ellipse cx="114" cy="132" rx="14" ry="18" fill="{c}" {LINE}/><ellipse cx="114" cy="134" rx="6" ry="9" fill="#f4a6b8"/>'
            f'<ellipse cx="164" cy="140" rx="14" ry="18" fill="{c}" {LINE}/><ellipse cx="164" cy="142" rx="6" ry="9" fill="#f4a6b8"/>')
    head = f'<ellipse cx="136" cy="196" rx="74" ry="62" fill="{c}" {LINE}/>'
    snout = f'<ellipse cx="108" cy="252" rx="84" ry="54" fill="{light}" {LINE}/>'
    nostrils = f'<ellipse cx="76" cy="230" rx="8" ry="6" fill="{INK}"/><ellipse cx="116" cy="226" rx="8" ry="6" fill="{INK}"/>'
    mouth = (f'<path d="M44 268 Q108 300 172 266" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>'
             f'<rect x="82" y="276" width="12" height="13" rx="3" fill="#fff" {THIN}/><rect x="124" y="276" width="12" height="13" rx="3" fill="#fff" {THIN}/>')
    eyes = face(140, 178, 0.85, mouth="", eye_gap=26)
    return (shadow(220, 350, 150, 11) + back_legs + tail + body + belly + front_legs + toes + ears + head
            + eyes + snout + nostrils + mouth + sparkle(330, 90, 0.8))


def carrot():
    """紅蘿蔔: an orange carrot with a leafy green top."""
    leaves = (f'<path d="M0 -96 C-30 -150 -66 -170 -70 -200 C-40 -196 -12 -160 -6 -100 Z" fill="#7cc36c" {LINE}/>'
              f'<path d="M0 -98 C6 -160 -6 -200 8 -226 C30 -200 22 -150 8 -98 Z" fill="#8fd07d" {LINE}/>'
              f'<path d="M4 -96 C40 -150 76 -160 92 -186 C96 -150 50 -116 10 -94 Z" fill="#7cc36c" {LINE}/>')
    body = f'<path d="M-56 -100 Q0 -122 56 -100 Q52 30 0 150 Q-52 30 -56 -100 Z" fill="#f59a3e" {LINE}/>'
    lines = ('<path d="M-46 -50 h22 M20 -30 h26 M-40 20 h20 M14 60 h20 M-24 100 h14" stroke="#d9772a" stroke-width="5" stroke-linecap="round"/>'
             '<path d="M-30 -86 q-6 50 2 100" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".5"/>')
    return shadow(200, 352, 90, 9) + f'<g transform="translate(188,214) rotate(28)">' + leaves + body + lines + '</g>' + sparkle(320, 300, 0.8)


def train():
    """火車: a red steam locomotive pulling one blue carriage, side view."""
    track = (f'<path d="M20 334 H380" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
             + "".join(f'<rect x="{x}" y="334" width="22" height="10" rx="3" fill="#c99a72"/>' for x in range(30, 380, 44)))
    smoke = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" {THIN}/>' for x, y, r in [(332, 112, 18), (306, 80, 24), (262, 58, 28)])
    car = (f'<rect x="30" y="196" width="140" height="102" rx="14" fill="#8fc3ea" {LINE}/>'
           f'<path d="M22 196 Q100 168 178 196 Z" fill="#f6c453" {LINE}/>'
           + "".join(f'<rect x="{x}" y="216" width="44" height="40" rx="8" fill="#fff8ef" {THIN}/>' for x in (46, 110))
           + '<path d="M36 270 H164" stroke="#5f9fcf" stroke-width="6"/>')
    coupler = f'<path d="M168 290 H186" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
    chimney = f'<path d="M308 186 V150 H298 L294 134 H346 L342 150 H332 V186 Z" fill="#5a4436" {LINE}/>'
    boiler = f'<rect x="236" y="184" width="124" height="96" rx="30" fill="#e8504a" {LINE}/>'
    bands = '<path d="M270 186 V278 M310 186 V278" stroke="#f6c453" stroke-width="6"/>'
    dome = f'<path d="M262 186 q0 -24 18 -24 q18 0 18 24 Z" fill="#f6c453" {THIN}/>'
    cab = (f'<rect x="184" y="140" width="72" height="150" rx="8" fill="#e8504a" {LINE}/>'
           f'<rect x="174" y="128" width="92" height="18" rx="6" fill="#5a4436" {LINE}/>'
           f'<rect x="198" y="162" width="44" height="44" rx="8" fill="#fff8ef" {THIN}/>')
    front = (f'<path d="M358 268 L380 306 H352 Z" fill="#f6c453" {LINE}/>'
             f'<circle cx="364" cy="214" r="11" fill="#fff5a6" {THIN}/>')
    base = f'<rect x="180" y="276" width="180" height="20" rx="6" fill="#5a4436" {THIN}/>'
    wheel = lambda x, r, c: (f'<circle cx="{x}" cy="{320 - r + 8}" r="{r}" fill="{c}" {LINE}/>'
                             f'<circle cx="{x}" cy="{320 - r + 8}" r="{r * 0.35:.1f}" fill="#fff8ef" {THIN}/>')
    wheels = wheel(64, 20, "#5a4436") + wheel(136, 20, "#5a4436") + wheel(220, 32, "#5a4436") + wheel(296, 22, "#5a4436") + wheel(342, 22, "#5a4436")
    rod = f'<path d="M220 312 H342" stroke="#d9dde3" stroke-width="7" stroke-linecap="round"/>'
    return track + smoke + car + coupler + chimney + boiler + bands + dome + front + cab + base + wheels + rod


def dolphin():
    """海豚: a blue dolphin leaping out of the waves."""
    blue, light = "#7fb8e6", "#e3f3ff"
    fin_back = f'<path d="M168 186 Q168 128 216 140 Q196 158 204 176 Z" fill="#5f9fcf" {LINE}/>'
    tail = f'<path d="M104 298 Q62 296 46 330 Q80 324 100 312 Q96 342 116 362 Q126 330 118 298 Z" fill="#5f9fcf" {LINE}/>'
    body = (f'<path d="M80 352 C100 200 200 118 300 108 C330 106 352 114 362 124 C350 132 330 136 312 140 '
            f'C222 156 156 232 128 352 Z" fill="{blue}" {LINE}/>')
    belly = f'<path d="M312 140 C222 156 156 232 128 352 C140 250 196 178 300 130 C322 128 340 128 356 126 Z" fill="{light}"/>'
    mouth = f'<path d="M334 128 q14 4 24 -2" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>'
    eye = (f'<ellipse cx="304" cy="120" rx="7" ry="8" fill="{EYE}"/><circle cx="306" cy="117" r="2.6" fill="#fff"/>'
           f'<ellipse cx="318" cy="136" rx="9" ry="5" fill="{BLUSH}" opacity=".8"/>')
    flipper = f'<path d="M248 150 Q256 196 226 206 Q228 176 232 154 Z" fill="#5f9fcf" {LINE}/>'
    shine = '<path d="M196 158 q30 -30 70 -36" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
    water = (f'<path d="M20 340 q30 -20 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V380 H20 Z" fill="#bcd7f5" {THIN}/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#bcd7f5" {THIN}/>' for x, y, r in [(150, 316, 8), (176, 296, 6), (50, 300, 7), (40, 326, 5), (196, 322, 5)]))
    return fin_back + body + belly + flipper + shine + eye + mouth + water + sparkle(330, 60, 0.9) + sparkle(60, 120, 0.7, "#f9b7c6")


def hamburger():
    """漢堡: a hamburger with a sesame bun, lettuce, tomato, cheese and a patty."""
    bottom = f'<path d="M78 296 H322 Q322 342 284 342 H116 Q78 342 78 296 Z" fill="#f2c27e" {LINE}/>'
    patty = f'<rect x="66" y="250" width="268" height="52" rx="24" fill="#9a5f3e" {LINE}/>'
    grill = '<path d="M110 268 h30 M170 280 h30 M240 268 h30" stroke="#7a4a30" stroke-width="5" stroke-linecap="round"/>'
    cheese = f'<path d="M70 240 H330 L318 258 L290 288 L266 258 L210 258 L180 292 L152 258 L84 258 Z" fill="#f6c453" {LINE}/>'
    tomato = f'<rect x="84" y="222" width="232" height="26" rx="12" fill="#e8504a" {LINE}/>'
    lettuce = f'<path d="M60 222 q20 -18 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 l-6 14 q-20 14 -40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-34 0 Z" fill="#8fd07d" {LINE}/>'
    top = f'<path d="M66 214 C66 112 138 76 200 76 C262 76 334 112 334 214 Z" fill="#f2b66e" {LINE}/>'
    shine = '<path d="M108 158 q18 -50 68 -62" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".5"/>'
    seeds = "".join(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="4" transform="rotate({r} {x} {y})" fill="#fff8ef" stroke="#d9a060" stroke-width="2"/>'
                    for x, y, r in [(150, 130, -20), (200, 110, 10), (250, 132, 30), (176, 168, -10), (230, 170, 20), (120, 180, 40), (282, 176, -30), (210, 142, -40)])
    return shadow(200, 352, 140, 10) + bottom + patty + grill + cheese + tomato + lettuce + top + shine + seeds + sparkle(340, 70, 0.8)


# ---------- ㄐ ----------

def mandarin():
    """橘子: an orange mandarin with a leaf, and two peeled segments beside it."""
    body = f'<path d="M180 126 C100 120 58 170 60 230 C62 300 120 336 180 336 C240 336 298 300 300 230 C302 170 260 120 180 126 Z" fill="#f7a23e" {LINE}/>'
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#e0862a"/>' for x, y in
                   [(110, 200), (140, 260), (210, 290), (250, 220), (170, 230), (240, 300), (100, 270), (270, 170), (200, 180), (130, 310)])
    shine = '<path d="M96 210 q8 -50 54 -66" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".55"/>'
    stem = f'<path d="M180 132 q-2 -16 6 -26" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
    top = '<circle cx="180" cy="134" r="10" fill="#7cc36c"/>'
    leaf = (f'<path d="M186 108 q30 -54 96 -44 q-26 56 -96 44 Z" fill="#7cc36c" {LINE}/>'
            '<path d="M198 104 q36 -22 72 -32" fill="none" stroke="#4f9a54" stroke-width="4" stroke-linecap="round"/>')
    seg = lambda x, y, r: (f'<g transform="translate({x},{y}) rotate({r})">'
                           f'<path d="M-40 0 C-40 -36 40 -36 40 0 C20 10 -20 10 -40 0 Z" fill="#ffc36b" {LINE}/>'
                           '<path d="M-26 -8 q26 -16 52 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>')
    return shadow(200, 352, 150, 11) + body + dots + shine + top + stem + leaf + seg(322, 316, -10) + seg(318, 272, 14)


def _cube(x, y, s, front, top, side, d=20):
    return (f'<path d="M{x} {y} L{x + d} {y - d} L{x + s + d} {y - d} L{x + s} {y} Z" fill="{top}" {LINE}/>'
            f'<path d="M{x + s} {y} L{x + s + d} {y - d} L{x + s + d} {y + s - d} L{x + s} {y + s} Z" fill="{side}" {LINE}/>'
            f'<rect x="{x}" y="{y}" width="{s}" height="{s}" fill="{front}" {LINE}/>')


def blocks():
    """積木: a stack of colourful toy blocks — cubes, a triangle roof and a cylinder."""
    red = _cube(62, 238, 100, "#f48f8f", "#f9b7b7", "#e06e6e") + f'<circle cx="112" cy="288" r="22" fill="#fff8ef" {THIN}/>'
    blue = _cube(166, 238, 100, "#8fc3ea", "#bcdcf4", "#6aa6d6") + f'<path d="{_star(216, 290, 28)}" fill="#fff8ef" {THIN}/>'
    yellow = _cube(114, 138, 100, "#f6c453", "#fbdc8c", "#dca638") + f'<path d="M140 210 L164 166 L188 210 Z" fill="#fff8ef" {THIN}/>'
    x, y, s, d = 114, 38, 100, 20
    tri = (f'<path d="M{x + s} {y + s} L{x + s / 2} {y} L{x + s / 2 + d} {y - d} L{x + s + d} {y + s - d} Z" fill="#6fb46a" {LINE}/>'
           f'<path d="M{x} {y + s} L{x + s / 2} {y} L{x + s} {y + s} Z" fill="#8fd07d" {LINE}/>')
    cyl = (f'<path d="M290 236 V330 A32 12 0 0 0 354 330 V236 Z" fill="#c0a0e0" {LINE}/>'
           f'<ellipse cx="322" cy="236" rx="32" ry="12" fill="#dcc8f0" {LINE}/>'
           '<path d="M300 250 V320" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>')
    return shadow(210, 346, 160, 10) + cyl + red + blue + yellow + tri + sparkle(320, 110, 0.9)


def whale():
    """鯨魚: a big round blue whale spouting water, tail up."""
    blue, light = "#7fa9e0", "#dcebfb"
    spout = (f'<path d="M140 128 C138 100 136 80 140 62" fill="none" stroke="#8fc3ea" stroke-width="10" stroke-linecap="round"/>'
             '<path d="M140 64 C120 40 96 40 84 58 M140 64 C160 40 186 40 198 58" fill="none" stroke="#8fc3ea" stroke-width="9" stroke-linecap="round"/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#bcdcf4" {THIN}/>' for x, y, r in [(80, 74, 8), (202, 74, 8), (112, 40, 6), (170, 38, 6)]))
    flukes = (f'<path d="M318 160 C298 118 310 80 344 76 C338 104 344 126 330 156 Z" fill="{blue}" {LINE}/>'
              f'<path d="M326 156 C344 124 370 116 388 128 C366 140 352 152 334 164 Z" fill="{blue}" {LINE}/>')
    body = (f'<path d="M50 232 C48 146 160 116 244 150 C282 166 300 176 318 154 L332 156 '
            f'C330 206 304 276 222 298 C140 318 54 304 50 232 Z" fill="{blue}" {LINE}/>')
    belly = f'<path d="M62 262 C100 306 186 312 256 284 C196 300 112 296 62 262 Z" fill="{light}" {THIN}/>'
    grooves = '<path d="M100 284 q60 16 120 6 M120 296 q50 8 90 2" fill="none" stroke="#a9c6ec" stroke-width="4" stroke-linecap="round"/>'
    fin = f'<path d="M180 270 Q200 318 240 316 Q226 290 206 266 Z" fill="#6a94cf" {LINE}/>'
    shine = '<path d="M104 166 q40 -28 96 -20" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/>'
    eyes = face(118, 222, 0.9, mouth="smile", eye_gap=26)
    water = f'<path d="M24 340 q30 -18 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V376 H24 Z" fill="#bcd7f5" {THIN}/>'
    return flukes + body + belly + grooves + fin + shine + eyes + spout + water


def foot():
    """腳: a bare foot seen from the sole, five toes."""
    sole = (f'<path d="M206 362 C156 364 134 326 138 276 C142 228 122 196 128 156 C134 112 174 102 212 108 '
            f'C262 114 284 144 278 192 C272 240 258 270 258 304 C258 340 244 362 206 362 Z" fill="{SKIN}" {LINE}/>')
    toes = "".join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" transform="rotate({r} {x} {y})" fill="{SKIN}" {LINE}/>'
                   for x, y, rx, ry, r in [(168, 76, 28, 34, -8), (216, 64, 19, 24, 4), (250, 76, 16, 21, 14), (276, 98, 14, 18, 24), (292, 126, 12, 15, 34)])
    nails = "".join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#ffd0c8"/>'
                    for x, y, rx, ry in [(168, 66, 14, 12), (216, 56, 9, 8), (251, 70, 7, 7), (277, 93, 6, 6), (293, 122, 5, 5)])
    pads = ('<ellipse cx="206" cy="160" rx="56" ry="30" fill="#f7b3a8" opacity=".55"/>'
            '<ellipse cx="208" cy="316" rx="38" ry="30" fill="#f7b3a8" opacity=".55"/>'
            '<path d="M160 208 q10 40 0 78" fill="none" stroke="#e9c0a8" stroke-width="5" stroke-linecap="round"/>')
    return shadow(206, 368, 70, 8) + f'<g transform="rotate(-8 206 220)">' + toes + sole + nails + pads + '</g>' + sparkle(90, 120, 0.8) + sparkle(330, 290, 0.7, "#f9b7c6")


def ambulance():
    """救護車: a white ambulance with a red cross, red stripe and a siren on the roof."""
    siren = (f'<rect x="186" y="104" width="56" height="22" rx="6" fill="#d9dde3" {THIN}/>'
             f'<path d="M190 106 q0 -26 12 -26 h8 v26 Z" fill="#e8504a" {THIN}/>'
             f'<path d="M238 106 q0 -26 -12 -26 h-8 v26 Z" fill="#5f9fe0" {THIN}/>'
             '<path d="M180 76 l-14 -12 M248 76 l14 -12 M214 66 v-16" stroke="#f6c453" stroke-width="6" stroke-linecap="round"/>')
    body = (f'<path d="M50 300 V218 Q50 192 76 186 L112 138 Q120 124 138 124 H342 Q356 124 356 140 V300 Z" fill="#ffffff" {LINE}/>')
    window = (f'<path d="M86 190 L118 146 H166 V190 Z" fill="#bcdcf4" {THIN}/>'
              '<path d="M104 182 l20 -26" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    stripe = '<rect x="52" y="236" width="302" height="18" fill="#e8504a"/>'
    cross = f'<path d="M244 150 h28 v28 h28 v28 h-28 v28 h-28 v-28 h-28 v-28 h28 Z" fill="#e8504a" {THIN}/>'
    door = f'<path d="M176 140 V296 M336 150 V290" stroke="#c9b8a6" stroke-width="4"/>'
    light = f'<rect x="50" y="262" width="22" height="16" rx="5" fill="#fff5a6" {THIN}/>'
    bumper = f'<rect x="40" y="288" width="324" height="20" rx="8" fill="#9aa2ad" {LINE}/>'
    wheel = lambda x: (f'<circle cx="{x}" cy="310" r="34" fill="#5a4436" {LINE}/>'
                       f'<circle cx="{x}" cy="310" r="14" fill="#d9dde3" {THIN}/>')
    return shadow(200, 346, 170, 10) + siren + body + window + door + stripe + cross + light + bumper + wheel(110) + wheel(290)


# ---------- ㄑ ----------

def penguin():
    """企鵝: a round navy penguin with a white tummy, orange beak and feet."""
    navy = "#4b5a7a"
    feet = (f'<ellipse cx="166" cy="354" rx="30" ry="13" fill="#f6b34a" {LINE}/>'
            f'<ellipse cx="234" cy="354" rx="30" ry="13" fill="#f6b34a" {LINE}/>')
    flippers = (f'<path d="M110 190 Q60 250 76 300 Q110 270 124 230 Z" fill="{navy}" {LINE}/>'
                f'<path d="M290 190 Q340 250 324 300 Q290 270 276 230 Z" fill="{navy}" {LINE}/>')
    body = f'<path d="M200 60 C120 60 100 150 104 230 C108 310 150 350 200 350 C250 350 292 310 296 230 C300 150 280 60 200 60 Z" fill="{navy}" {LINE}/>'
    tummy = (f'<path d="M200 170 C142 170 136 230 140 270 C146 320 174 338 200 338 C226 338 254 320 260 270 C264 230 258 170 200 170 Z" fill="#ffffff" {THIN}/>'
             f'<path d="M200 182 C180 150 132 130 136 172 C138 200 160 210 200 206 C240 210 262 200 264 172 C268 130 220 150 200 182 Z" fill="#ffffff" {THIN}/>')
    beak = f'<path d="M184 156 L216 156 L200 178 Z" fill="#f6b34a" {THIN}/>'
    eyes = face(200, 140, 0.9, mouth="", eye_gap=30)
    shine = '<path d="M140 120 q14 -34 40 -44" fill="none" stroke="#7d8db0" stroke-width="8" stroke-linecap="round"/>'
    return shadow(200, 360, 110, 10) + feet + flippers + body + shine + tummy + eyes + beak + sparkle(330, 80, 0.8, "#bcdcf4") + sparkle(70, 100, 0.7, "#bcdcf4")


def skirt():
    """裙子: a pink pleated skirt with a waistband and a bow."""
    body = f'<path d="M130 112 L60 314 L84 326 L108 316 L132 330 L156 318 L180 332 L200 320 L220 332 L244 318 L268 330 L292 316 L316 326 L340 314 L270 112 Z" fill="#f9b7c6" {LINE}/>'
    pleats = "".join(f'<path d="M{wx} 116 L{hx} {hy}" stroke="#e98aa2" stroke-width="5" stroke-linecap="round"/>'
                     for wx, hx, hy in [(150, 108, 314), (170, 156, 316), (190, 200, 318), (210, 244, 316), (230, 292, 314), (250, 316, 318)])
    hem = '<path d="M72 296 L328 296" stroke="#ffffff" stroke-width="6" stroke-dasharray="2 14" stroke-linecap="round"/>'
    band = f'<rect x="120" y="84" width="160" height="36" rx="10" fill="#e8708a" {LINE}/>'
    bow = (f'<path d="M232 102 L268 80 L270 124 Z" fill="#f6c453" {THIN}/>'
           f'<path d="M232 102 L196 80 L194 124 Z" fill="#f6c453" {THIN}/>'
           f'<circle cx="232" cy="102" r="9" fill="#f6c453" {THIN}/>')
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#fff" opacity=".8"/>' for x, y in [(140, 180), (200, 160), (250, 210), (120, 250), (186, 240), (270, 270), (230, 290)])
    return shadow(200, 346, 140, 10) + body + pleats + dots + band + bow + sparkle(340, 90, 0.8) + sparkle(64, 110, 0.7, "#a9dcc8")


def flag():
    """旗子: a red triangular pennant with a yellow star, waving on a pole."""
    mound = f'<path d="M50 352 Q110 300 170 352 Z" fill="#a7d69a" {LINE}/>'
    pole = (f'<rect x="102" y="62" width="14" height="292" rx="6" fill="#d9a877" {LINE}/>'
            f'<circle cx="109" cy="56" r="15" fill="#f6c453" {LINE}/>')
    pennant = f'<path d="M116 78 Q228 92 346 140 Q228 164 116 206 Z" fill="#f48f8f" {LINE}/>'
    stripe = '<path d="M116 78 Q140 80 150 82 L150 192 Q136 198 116 206 Z" fill="#8fc3ea"/>'
    wave = '<path d="M170 100 q20 40 0 80 M250 120 q14 20 0 40" fill="none" stroke="#e06e6e" stroke-width="5" stroke-linecap="round"/>'
    star = f'<path d="{_star(206, 140, 28)}" fill="#f6c453" {THIN}/>'
    outline = f'<path d="M116 78 Q228 92 346 140 Q228 164 116 206 Z" fill="none" {LINE}/>'
    return shadow(110, 354, 70, 8) + mound + pennant + stripe + wave + star + outline + pole + sparkle(320, 260, 0.9) + sparkle(250, 300, 0.6, "#f9b7c6")


def swing():
    """鞦韆: a playground swing set — an A-frame with one swing seat."""
    ground = '<ellipse cx="200" cy="346" rx="186" ry="26" fill="#bfe3a8" stroke="#9cc98a" stroke-width="4"/>'
    legs = "".join(f'<path d="M{a} 346 L{t} 76" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
                   f'<path d="M{a} 346 L{t} 76" stroke="{c}" stroke-width="13" stroke-linecap="round"/>'
                   for a, t, c in [(56, 96, "#f48f8f"), (136, 96, "#f48f8f"), (264, 304, "#f48f8f"), (344, 304, "#f48f8f")])
    bar = (f'<path d="M80 76 H320" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
           '<path d="M80 76 H320" stroke="#8fc3ea" stroke-width="16" stroke-linecap="round"/>')
    ropes = "".join(f'<path d="M{x} 84 L{x + 8} 262" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
                    f'<path d="M{x} 84 L{x + 8} 262" stroke="#f6e0b0" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 6"/>'
                    for x in (158, 234))
    hooks = "".join(f'<circle cx="{x}" cy="86" r="8" fill="#d9dde3" {THIN}/>' for x in (158, 234))
    seat = f'<rect x="146" y="258" width="116" height="22" rx="8" fill="#f6c453" {LINE}/>'
    return shadow(204, 300, 60, 8) + ground + legs + bar + ropes + hooks + seat + sparkle(200, 150, 0.8) + sparkle(360, 140, 0.7, "#f9b7c6")


def bridge():
    """橋: a red arched bridge with a railing over a little blue stream."""
    water = (f'<path d="M100 300 Q200 286 300 300 L330 372 Q200 384 70 372 Z" fill="#bcd7f5" {THIN}/>'
             '<path d="M130 330 q16 -8 32 0 M210 346 q16 -8 32 0 M170 360 q16 -8 32 0 M250 322 q12 -6 24 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    banks = (f'<path d="M14 380 L14 236 Q60 250 110 300 L80 380 Z" fill="#a7d69a" {LINE}/>'
             f'<path d="M386 380 L386 236 Q340 250 290 300 L320 380 Z" fill="#a7d69a" {LINE}/>')
    body = f'<path d="M24 224 Q200 110 376 224 V262 H310 Q300 196 200 194 Q100 196 90 262 H24 Z" fill="#f48f8f" {LINE}/>'
    stones = '<path d="M60 218 l10 30 M330 214 l-10 30 M110 190 l6 22 M290 190 l-6 22" stroke="#e06e6e" stroke-width="4" stroke-linecap="round"/>'
    deck = '<path d="M24 224 Q200 110 376 224" fill="none" stroke="#f6c453" stroke-width="10" stroke-linecap="round"/>'
    rail_top = f'<path d="M30 176 Q200 62 370 176" fill="none" {LINE}/>'
    posts = []
    for i in range(9):
        t = i / 8
        x = (1 - t) ** 2 * 24 + 2 * (1 - t) * t * 200 + t * t * 376
        y = (1 - t) ** 2 * 224 + 2 * (1 - t) * t * 110 + t * t * 224
        posts.append(f'<path d="M{x:.1f} {y - 4:.1f} V{y - 48:.1f}" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
                     f'<path d="M{x:.1f} {y - 4:.1f} V{y - 48:.1f}" stroke="#e8504a" stroke-width="6" stroke-linecap="round"/>')
    rail = ('<path d="M30 176 Q200 62 370 176" fill="none" stroke="#e8504a" stroke-width="7" stroke-linecap="round"/>')
    grass = "".join(f'<path d="M{x} {y} l-4 -14 M{x} {y} l4 -16" stroke="#6fb46a" stroke-width="4" stroke-linecap="round"/>' for x, y in [(40, 300), (60, 340), (350, 310), (330, 350)])
    return water + banks + grass + body + stones + deck + "".join(posts) + rail_top + rail + sparkle(200, 60, 0.8)


# ---------- ㄒ ----------

def shrimp():
    """蝦子: a curled pink shrimp with a fan tail and long feelers."""
    cx, cy, R = 214, 200, 100
    pink, dark = "#f9a38c", "#e9806a"

    def pt(t, off):
        a = math.radians(-130 + 236 * t)
        w = (92 - 52 * t) / 2
        r = R + off * w
        return cx + r * math.cos(a), cy + r * math.sin(a)

    n = 40
    outer = [pt(i / n, 1) for i in range(n + 1)]
    inner = [pt(i / n, -1) for i in range(n, -1, -1)]
    d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in outer + inner) + " Z"
    legs = "".join(
        f'<path d="M{pt(t, -0.8)[0]:.1f} {pt(t, -0.8)[1]:.1f} L{(pt(t, -1)[0] * 3 + cx) / 4:.1f} {(pt(t, -1)[1] * 3 + cy) / 4:.1f}" '
        f'stroke="{INK}" stroke-width="5" stroke-linecap="round"/>' for t in (0.12, 0.25, 0.38, 0.5, 0.62))
    tail_x, tail_y = pt(1, 0)
    a = math.radians(-130 + 236)
    tail = (f'<g transform="translate({tail_x:.1f},{tail_y:.1f}) rotate({math.degrees(a) + 90:.1f})">'
            f'<path d="M0 0 C-30 10 -46 30 -40 44 C-20 40 -6 26 0 8 Z" fill="{pink}" {LINE}/>'
            f'<path d="M0 0 C30 10 46 30 40 44 C20 40 6 26 0 8 Z" fill="{pink}" {LINE}/>'
            f'<path d="M0 0 C-10 20 -8 40 0 52 C8 40 10 20 0 0 Z" fill="{pink}" {LINE}/></g>')
    segs = "".join(f'<path d="M{pt(t, -1)[0]:.1f} {pt(t, -1)[1]:.1f} L{pt(t, 1)[0]:.1f} {pt(t, 1)[1]:.1f}" stroke="{dark}" stroke-width="4" stroke-linecap="round"/>'
                   for t in (0.18, 0.32, 0.46, 0.6, 0.74, 0.86))
    shine = f'<path d="M{pt(0.3, 0.55)[0]:.1f} {pt(0.3, 0.55)[1]:.1f} Q{pt(0.42, 0.75)[0]:.1f} {pt(0.42, 0.75)[1]:.1f} {pt(0.55, 0.55)[0]:.1f} {pt(0.55, 0.55)[1]:.1f}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
    hx, hy = pt(0.02, 0)
    head = (f'<g transform="translate({hx:.1f},{hy:.1f}) rotate(140)">'
            f'<path d="M-6 -46 C40 -50 70 -20 76 0 C70 22 40 48 -6 46 Z" fill="{pink}" {LINE}/>'
            f'<path d="M66 -10 L112 -2 L70 8 Z" fill="{pink}" {THIN}/>'
            f'<path d="M20 -42 C30 -20 30 20 20 42" fill="none" stroke="{dark}" stroke-width="4" stroke-linecap="round"/>'
            f'<circle cx="44" cy="20" r="11" fill="#fff" {THIN}/><circle cx="46" cy="22" r="6" fill="{EYE}"/>'
            f'<circle cx="48" cy="19" r="2" fill="#fff"/>'
            '</g>')
    feelers = (f'<path d="M108 150 C70 120 56 76 82 40" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
               f'<path d="M104 160 C58 146 36 110 42 70" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
    eye = ""
    return shadow(210, 352, 120, 10) + legs + tail + f'<path d="{d}" fill="{pink}" {LINE}/>' + segs + shine + head + feelers + eye


def snowman():
    """雪人: a snowman with a top hat, red scarf, carrot nose and twig arms."""
    arms = (f'<path d="M126 250 L52 196 M78 214 l-14 -24" fill="none" stroke="#8a6a55" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M274 250 L348 196 M322 214 l14 -24" fill="none" stroke="#8a6a55" stroke-width="7" stroke-linecap="round"/>')
    bottom = f'<circle cx="200" cy="276" r="86" fill="#ffffff" {LINE}/>'
    shade = '<path d="M140 330 q60 30 120 0" fill="none" stroke="#dbe8f5" stroke-width="12" stroke-linecap="round"/>'
    buttons = "".join(f'<circle cx="200" cy="{y}" r="8" fill="#5a4436"/>' for y in (242, 276, 310))
    head = f'<circle cx="200" cy="152" r="62" fill="#ffffff" {LINE}/>'
    eyes = face(200, 140, 0.85, mouth="smile", eye_gap=24)
    nose = f'<path d="M198 152 L244 160 L198 166 Z" fill="#f59a3e" {THIN}/>'
    scarf = (f'<path d="M140 196 Q200 222 260 196 L262 218 Q200 246 138 218 Z" fill="#e8504a" {LINE}/>'
             f'<path d="M228 214 L250 280 L224 284 L210 222 Z" fill="#e8504a" {LINE}/>'
             '<path d="M232 272 l-2 10 M242 270 l0 12" stroke="#fff" stroke-width="3"/>'
             '<path d="M160 206 l-6 18 M190 214 l-4 18 M250 202 l2 16" stroke="#f9b7c6" stroke-width="4" stroke-linecap="round"/>')
    hat = (f'<rect x="150" y="90" width="100" height="16" rx="6" fill="#5a4436" {LINE}/>'
           f'<rect x="166" y="38" width="68" height="58" rx="6" fill="#5a4436" {LINE}/>'
           '<rect x="166" y="78" width="68" height="10" fill="#8fc3ea"/>')
    flakes = "".join(f'<path d="M{x - 8} {y} h16 M{x} {y - 8} v16 M{x - 6} {y - 6} l12 12 M{x + 6} {y - 6} l-12 12" stroke="#a9cdee" stroke-width="3" stroke-linecap="round"/>'
                     for x, y in [(60, 90), (340, 80), (330, 320), (70, 320)])
    return shadow(200, 360, 100, 10) + flakes + arms + bottom + shade + buttons + head + eyes + nose + scarf + hat


ART = {
    "cabbage": cabbage, "can": can, "peacock": peacock, "button": button, "oven": oven, "mask": mask, "card": card,
    "hippo": hippo, "carrot": carrot, "train": train, "dolphin": dolphin, "hamburger": hamburger,
    "mandarin": mandarin, "blocks": blocks, "whale": whale, "foot": foot, "ambulance": ambulance,
    "penguin": penguin, "skirt": skirt, "flag": flag, "swing": swing, "bridge": bridge,
    "shrimp": shrimp, "snowman": snowman,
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
