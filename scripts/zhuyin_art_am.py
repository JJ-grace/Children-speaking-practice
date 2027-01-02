#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part am.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_am.py                  # every picture in this part
    python3 scripts/zhuyin_art_am.py license-plate    # one picture
    python3 scripts/zhuyin_art_am.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401

HAIR = "#5a3d2e"


def note(x, y, s=1.0, color="#8f7bc4"):
    """A small music note drawn as a path."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M6 -30 V4" stroke="{color}" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M6 -30 q14 4 16 16" fill="none" stroke="{color}" stroke-width="5" stroke-linecap="round"/>'
            f'<ellipse cx="0" cy="6" rx="9" ry="7" transform="rotate(-20)" fill="{color}"/></g>')


def wheel(x, y, r, hub="#d9dde3"):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#5f6475" {LINE}/>'
            f'<circle cx="{x}" cy="{y}" r="{r * 0.45}" fill="{hub}" {THIN}/>')


def kid_head(cx, cy, s=1.0, hair=HAIR, girl=False, mouth="smile"):
    """A round child head with short hair (or bunches), centred on cx, cy."""
    out = []
    if girl:
        for side in (-1, 1):
            out.append(f'<ellipse cx="{cx + side * 50 * s}" cy="{cy - 4 * s}" rx="{16 * s}" ry="{22 * s}" fill="{hair}" {THIN}/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{44 * s}" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M{cx - 44 * s} {cy + 2 * s} C{cx - 48 * s} {cy - 44 * s} {cx - 20 * s} {cy - 50 * s} {cx} {cy - 48 * s} '
               f'C{cx + 26 * s} {cy - 50 * s} {cx + 50 * s} {cy - 40 * s} {cx + 44 * s} {cy + 2 * s} '
               f'C{cx + 34 * s} {cy - 18 * s} {cx + 10 * s} {cy - 22 * s} {cx - 8 * s} {cy - 26 * s} '
               f'C{cx - 20 * s} {cy - 14 * s} {cx - 34 * s} {cy - 10 * s} {cx - 44 * s} {cy + 2 * s} Z" fill="{hair}" {THIN}/>')
    out.append(face(cx, cy + 6 * s, 0.62 * s, mouth=mouth, eye_gap=22))
    return "".join(out)


# glyphs in a 40 x 60 box, drawn as strokes (no <text>)
GLYPH = {
    "A": "M0 60 L20 0 L40 60 M8 38 H32",
    "B": "M2 0 V60 H24 Q40 60 40 45 Q40 30 22 30 H2 M2 0 H20 Q36 0 36 15 Q36 30 20 30",
    "C": "M40 8 Q32 0 22 0 Q0 0 0 30 Q0 60 22 60 Q32 60 40 52",
    "1": "M8 12 L22 0 V60 M8 60 H36",
    "2": "M2 14 Q4 0 20 0 Q38 0 38 16 Q38 30 2 60 H40",
    "3": "M2 6 Q10 0 20 0 Q38 0 38 15 Q38 30 18 30 Q40 30 40 45 Q40 60 20 60 Q8 60 0 54",
    "4": "M30 60 V0 L0 42 H40",
    "-": "M6 30 H34",
}


def glyphs(s, x, y, scale, color, width):
    out = []
    for i, ch in enumerate(s):
        out.append(f'<path transform="translate({x + i * 52 * scale},{y}) scale({scale})" d="{GLYPH[ch]}" fill="none" '
                   f'stroke="{color}" stroke-width="{width / scale}" stroke-linecap="round" stroke-linejoin="round"/>')
    return "".join(out)


# ---------- ㄜ ----------

def license_plate():
    """車牌: a white car number plate on its own, with dark letters and numbers and two screws."""
    plate = (f'<rect x="34" y="118" width="332" height="164" rx="22" fill="#ffffff" {LINE}/>'
             '<rect x="48" y="132" width="304" height="136" rx="14" fill="none" stroke="#3e4a63" stroke-width="5"/>'
             '<path d="M60 146 q80 -6 120 0" fill="none" stroke="#eef3f8" stroke-width="8" stroke-linecap="round"/>')
    screws = "".join(f'<circle cx="{x}" cy="146" r="7" fill="#d9dde3" stroke="#8a8f99" stroke-width="2.5"/>'
                     f'<path d="M{x - 4} 146 h8" stroke="#8a8f99" stroke-width="2"/>' for x in (120, 280))
    chars = glyphs("AB", 66, 172, 1.0, "#2f3a52", 9) + glyphs("-", 168, 172, 1.0, "#2f3a52", 9) + glyphs("1234", 210, 176, 0.68, "#2f3a52", 8)
    return (shadow(200, 300, 150, 10) + plate + screws + chars
            + sparkle(58, 82, 0.8) + sparkle(346, 320, 0.7, "#8fc3ea"))


def garbage_truck():
    """垃圾車: Taiwan's yellow garbage truck with a big open rear hopper full of bags, playing music."""
    body = (f'<path d="M140 132 H270 Q330 132 346 190 L352 286 H140 Z" fill="#f6c453" {LINE}/>'
            '<path d="M160 156 H268" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>'
            '<path d="M140 220 H290" stroke="#5b93d3" stroke-width="12"/>')
    hopper = (f'<path d="M280 168 Q372 170 376 250 L378 292 H280 Z" fill="#f2b33a" {LINE}/>'
              f'<path d="M296 196 Q356 200 358 254 L358 280 H296 Z" fill="#5a4a44" {THIN}/>'
              f'<path d="M302 278 q-4 -34 22 -34 q26 0 24 34 Z" fill="#7d8394" {THIN}/>'
              f'<path d="M318 244 l-6 -12 l12 6 Z" fill="#7d8394" {THIN}/>'
              f'<path d="M330 278 q-2 -22 14 -22 q14 2 12 22 Z" fill="#8fd07d" {THIN}/>')
    cab = (f'<path d="M40 286 V198 Q40 160 78 160 H140 V286 Z" fill="#f6c453" {LINE}/>'
           f'<path d="M58 214 V188 Q58 178 70 178 H124 V214 Z" fill="#bfe3fb" {THIN}/>'
           '<path d="M40 228 H140" stroke="#5b93d3" stroke-width="12"/>'
           f'<rect x="34" y="258" width="22" height="16" rx="5" fill="#ffd36b" {THIN}/>')
    light = f'<rect x="86" y="144" width="30" height="16" rx="6" fill="#ec8a5a" {THIN}/>'
    wheels = wheel(96, 292, 30) + wheel(250, 292, 30)
    bag = (f'<g transform="translate(336,120) rotate(18)"><path d="M-24 -10 q-6 42 24 46 q30 -4 24 -46 q-10 6 -24 0 q-14 6 -24 0 Z" fill="#7d8394" {THIN}/>'
           f'<path d="M-10 -14 l10 8 l10 -8" fill="none" {THIN}/></g>'
           f'<path d="M316 164 q-8 -6 -14 -2 M330 168 q-2 -8 4 -12" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" opacity=".6"/>')
    notes = note(180, 102, 1.15, "#8f7bc4") + note(230, 74, 0.95, "#e46b6b") + note(130, 70, 0.9, "#5b93d3")
    return (shadow(205, 326, 175, 10) + body + hopper + cab + light + wheels + bag + notes
            + sparkle(56, 100, 0.7))

def video_camera():
    """攝影機: a big video camera with a handle and a lens, standing on a tripod, red light on."""
    legs = (f'<path d="M200 236 L120 372 M200 236 L280 372 M200 236 L200 368" stroke="#5f6475" stroke-width="10" stroke-linecap="round"/>'
            f'<path d="M200 236 L120 372 M200 236 L280 372 M200 236 L200 368" stroke="#8a8f99" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="M150 300 L250 300" stroke="#5f6475" stroke-width="6" stroke-linecap="round"/>'
            f'<rect x="176" y="222" width="48" height="22" rx="6" fill="#5f6475" {THIN}/>')
    handle = (f'<path d="M126 120 V96 Q126 84 138 84 H236 Q248 84 248 96 V120" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
              f'<path d="M126 120 V96 Q126 84 138 84 H236 Q248 84 248 96 V120" fill="none" stroke="#4a4f5c" stroke-width="14" stroke-linecap="round"/>')
    body = (f'<rect x="96" y="114" width="196" height="112" rx="22" fill="#4a4f5c" {LINE}/>'
            '<path d="M114 136 h90" stroke="#7d8394" stroke-width="8" stroke-linecap="round"/>')
    lens = (f'<rect x="286" y="128" width="46" height="84" rx="10" fill="#5f6475" {LINE}/>'
            f'<ellipse cx="338" cy="170" rx="22" ry="48" fill="#3b4150" {LINE}/>'
            f'<ellipse cx="340" cy="170" rx="13" ry="32" fill="#6fa8d6"/>'
            '<ellipse cx="344" cy="156" rx="4" ry="10" fill="#fff" opacity=".8"/>')
    screen = (f'<g transform="translate(70,138) rotate(-8)"><rect x="-26" y="-4" width="56" height="44" rx="6" fill="#5f6475" {THIN}/>'
              '<rect x="-20" y="2" width="44" height="32" rx="3" fill="#bfe3fb"/>'
              '<path d="M-14 28 l12 -14 l8 8 l8 -10 l12 16 Z" fill="#8fd07d"/></g>')
    rec = '<circle cx="250" cy="146" r="10" fill="#e8504a"/><circle cx="250" cy="146" r="18" fill="#e8504a" opacity=".25"/>'
    return (shadow(200, 372, 110, 9) + legs + handle + body + lens + screen + rec
            + sparkle(330, 70, 0.8) + sparkle(56, 300, 0.7, "#f9b7c6"))


# ---------- ㄝ ----------

def night_market():
    """夜市: a row of lit food stalls under a dark night sky, red lanterns on a string."""
    sky = f'<rect x="26" y="40" width="348" height="330" rx="28" fill="#2f3a63" {LINE}/>'
    moon = '<path d="M318 70 a26 26 0 1 0 26 36 a20 20 0 1 1 -26 -36 Z" fill="#ffe8a3"/>'
    stars = "".join(sparkle(x, y, s, "#ffe8a3") for x, y, s in [(70, 76, .45), (150, 62, .35), (250, 80, .4)])
    stalls = []
    cols = [("#e46b6b", "#ffffff"), ("#f6c453", "#ec8a5a"), ("#7cc36c", "#ffffff")]
    for i, (a, b) in enumerate(cols):
        x0 = 40 + i * 110
        stalls.append(f'<rect x="{x0 + 6}" y="206" width="98" height="150" fill="#fff3d0" {THIN}/>')
        stalls.append(f'<rect x="{x0 + 6}" y="206" width="98" height="40" fill="#ffe08a" opacity=".9"/>')
        stripes = "".join(f'<path d="M{x0 + j * 22} 176 h22 v30 q-11 12 -22 0 Z" fill="{a if j % 2 == 0 else b}" {THIN}/>' for j in range(5))
        stalls.append(stripes)
        stalls.append(f'<rect x="{x0}" y="290" width="110" height="64" rx="4" fill="#c99a72" {THIN}/>')
        stalls.append(f'<path d="M{x0 + 14} 306 h82" stroke="#a8744a" stroke-width="4"/>')
    food = (f'<path d="M66 288 l14 -40 M84 288 l8 -44 M102 288 l2 -42" stroke="#c99a72" stroke-width="4"/>'
            f'<circle cx="78" cy="256" r="9" fill="#e46b6b" {THIN}/><circle cx="91" cy="250" r="9" fill="#ec8a5a" {THIN}/><circle cx="103" cy="254" r="9" fill="#e46b6b" {THIN}/>'
            f'<ellipse cx="200" cy="278" rx="38" ry="12" fill="#ffffff" {THIN}/>'
            f'<path d="M176 274 q24 -26 48 0" fill="#f2c27e" {THIN}/>'
            '<path d="M186 246 q-8 -12 0 -22 M204 244 q-8 -12 0 -22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>'
            f'<rect x="286" y="248" width="26" height="40" rx="6" fill="#f9b7c6" {THIN}/><rect x="318" y="252" width="26" height="36" rx="6" fill="#ffe08a" {THIN}/>'
            '<path d="M296 248 l6 -16 M328 252 l6 -16" stroke="#e46b6b" stroke-width="4" stroke-linecap="round"/>')
    string = f'<path d="M30 128 Q200 170 370 128" fill="none" stroke="{INK}" stroke-width="3"/>'
    lanterns = []
    for x in (70, 135, 200, 265, 330):
        y = 128 + 42 * (1 - ((x - 200) / 170) ** 2)
        lanterns.append(f'<circle cx="{x}" cy="{y + 12}" r="26" fill="#ffd36b" opacity=".35"/>'
                        f'<ellipse cx="{x}" cy="{y + 12}" rx="15" ry="13" fill="#e8504a" {THIN}/>'
                        f'<rect x="{x - 7}" y="{y - 3}" width="14" height="5" fill="#f6c453"/><rect x="{x - 7}" y="{y + 22}" width="14" height="5" fill="#f6c453"/>')
    return (sky + moon + stars + "".join(stalls) + food + string + "".join(lanterns))


def student():
    """學生: a schoolchild in uniform and a yellow cap, school bag on the back, holding a book."""
    out = [shadow(200, 372, 90, 9)]
    # backpack behind
    out.append(f'<rect x="120" y="196" width="160" height="128" rx="26" fill="#e46b6b" {LINE}/>')
    # legs
    for x in (178, 222):
        out.append(f'<rect x="{x - 12}" y="296" width="24" height="56" rx="10" fill="{SKIN}" {THIN}/>')
        out.append(f'<rect x="{x - 12}" y="330" width="24" height="18" fill="#ffffff" {THIN}/>')
        out.append(f'<path d="M{x - 18} 370 Q{x - 20} 348 {x} 348 Q{x + 22} 348 {x + 22} 370 Z" fill="#3e4a63" {THIN}/>')
    # shorts + shirt
    out.append(f'<path d="M156 272 H244 L250 312 H208 L200 296 L192 312 H150 Z" fill="#3e5f9a" {LINE}/>')
    out.append(f'<path d="M160 200 Q200 190 240 200 L262 232 L246 244 L242 236 V280 H158 V236 L154 244 L138 232 Z" fill="#ffffff" {LINE}/>')
    out.append(f'<path d="M186 198 L200 218 L214 198" fill="none" {THIN}/>')
    out.append(f'<path d="M168 202 L178 280 M232 202 L222 280" stroke="#e46b6b" stroke-width="9" stroke-linecap="round"/>')
    # name badge
    out.append(f'<rect x="216" y="228" width="18" height="10" rx="2" fill="#8fc3ea" {THIN}/>')
    # arms hugging a book
    out.append(f'<path d="M156 224 Q140 260 170 266" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>')
    out.append(f'<path d="M156 224 Q140 260 170 266" fill="none" stroke="#ffffff" stroke-width="18" stroke-linecap="round"/>')
    out.append(f'<g transform="translate(206,258) rotate(-10)"><rect x="-38" y="-30" width="76" height="56" rx="6" fill="#5b93d3" {LINE}/>'
               '<rect x="-30" y="-22" width="60" height="40" rx="3" fill="#bfe3fb" opacity=".6"/>'
               f'<path d="M-14 -6 l10 -10 l10 10 l10 -10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>')
    out.append(f'<circle cx="174" cy="266" r="13" fill="{SKIN}" {THIN}/>')
    out.append(f'<path d="M244 224 Q262 250 252 272" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>')
    out.append(f'<path d="M244 224 Q262 250 252 272" fill="none" stroke="#ffffff" stroke-width="18" stroke-linecap="round"/>')
    out.append(f'<circle cx="250" cy="276" r="13" fill="{SKIN}" {THIN}/>')
    out.append(f'<rect x="186" y="178" width="28" height="24" rx="8" fill="{SKIN}" {THIN}/>')
    # head + yellow cap
    out.append(f'<ellipse cx="200" cy="124" rx="64" ry="62" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M136 120 Q140 72 172 66 L226 66 Q262 72 266 120 Q200 100 136 120 Z" fill="{HAIR}" {THIN}/>')
    out.append(f'<path d="M134 104 Q134 46 200 44 Q266 46 266 104 Z" fill="#f6c453" {LINE}/>')
    out.append(f'<path d="M126 104 H286 Q300 106 296 116 Q240 122 130 114 Q120 110 126 104 Z" fill="#f2b33a" {LINE}/>')
    out.append('<path d="M160 70 q20 -14 44 -14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>')
    out.append(face(200, 140, 0.85, eye_gap=22))
    return "".join(out) + sparkle(330, 80, 0.8) + sparkle(70, 300, 0.6, "#8fc3ea")


def eyelashes():
    """睫毛: one big eye up close with long, thick, curly black eyelashes, and a mascara brush."""
    lid = f'<path d="M56 220 Q200 90 344 220 Q200 320 56 220 Z" fill="#ffffff" {LINE}/>'
    skin = f'<path d="M40 222 Q200 40 360 222 Q200 360 40 222 Z" fill="{SKIN}" {LINE}/>'
    iris = ('<clipPath id="eyeclip"><path d="M56 220 Q200 90 344 220 Q200 320 56 220 Z"/></clipPath>'
            '<g clip-path="url(#eyeclip)"><circle cx="200" cy="214" r="62" fill="#8a5a3c"/>'
            f'<circle cx="200" cy="214" r="30" fill="{EYE}"/><circle cx="220" cy="192" r="14" fill="#fff"/><circle cx="184" cy="236" r="6" fill="#fff"/></g>')
    lid_line = f'<path d="M56 220 Q200 90 344 220" fill="none" stroke="#3a2a22" stroke-width="9" stroke-linecap="round"/>'
    lashes = []
    for i in range(9):
        t = 0.08 + i * 0.105
        # point on the lid curve
        x = (1 - t) ** 2 * 56 + 2 * (1 - t) * t * 200 + t ** 2 * 344
        y = (1 - t) ** 2 * 220 + 2 * (1 - t) * t * 90 + t ** 2 * 220
        ang = -90 + (t - 0.5) * 120
        a = math.radians(ang)
        ln = 70 - abs(t - 0.5) * 50
        ex, ey = x + ln * math.cos(a), y + ln * math.sin(a)
        cx, cy = x + ln * 0.7 * math.cos(a - 0.5 * (1 if t > 0.5 else -1)), y + ln * 0.7 * math.sin(a)
        curl = 14 if t > 0.5 else -14
        lashes.append(f'<path d="M{x:.0f} {y:.0f} Q{cx:.0f} {cy:.0f} {ex:.0f} {ey:.0f} q{curl} -4 {curl * 0.9:.0f} 12" fill="none" '
                      'stroke="#3a2a22" stroke-width="8" stroke-linecap="round"/>')
    lower = "".join(f'<path d="M{x} {y} l{dx} 14" stroke="#3a2a22" stroke-width="4" stroke-linecap="round"/>'
                    for x, y, dx in [(120, 262, -6), (160, 276, -3), (200, 280, 0), (240, 276, 3), (280, 262, 6)])
    wand = (f'<g transform="translate(330,330) rotate(-40)"><rect x="-8" y="-10" width="70" height="20" rx="8" fill="#f48f9b" {THIN}/>'
            f'<path d="M-8 0 H-50" stroke="{INK}" stroke-width="4"/>'
            '<path d="M-50 -10 V10 M-56 -10 V10 M-62 -10 V10 M-68 -10 V10 M-74 -8 V8" stroke="#3a2a22" stroke-width="4" stroke-linecap="round"/></g>')
    return skin + lid + iris + lid_line + "".join(lashes) + lower + wand + sparkle(70, 330, 0.7, "#f9b7c6")


def mrt_train():
    """捷運: a sleek modern metro train on an elevated concrete track, with a glass station roof."""
    city = "".join(f'<rect x="{x}" y="{y}" width="{w}" height="{300 - y}" rx="4" fill="#dbe7f3"/>'
                   for x, y, w in [(40, 120, 40), (88, 90, 36), (290, 100, 40), (334, 130, 32)])
    pillars = "".join(f'<path d="M{x - 18} 266 L{x - 12} 362 H{x + 12} L{x + 18} 266 Z" fill="#d8d2c8" {THIN}/>' for x in (100, 300))
    deck = (f'<rect x="20" y="248" width="360" height="24" rx="6" fill="#e8e1d6" {LINE}/>'
            '<path d="M30 262 H370" stroke="#c9bfb0" stroke-width="3"/>')
    train = (f'<path d="M30 246 V150 Q30 136 44 136 H300 Q352 136 368 196 L376 232 Q378 246 364 246 Z" fill="#ffffff" {LINE}/>'
             f'<path d="M30 214 H374" stroke="#3f7fd0" stroke-width="12"/>'
             f'<path d="M30 226 H376" stroke="#8fc3ea" stroke-width="6"/>'
             f'<path d="M318 150 Q344 152 356 196 H318 Z" fill="#3e4a63" {THIN}/>'
             '<path d="M326 160 l10 26" stroke="#8fc3ea" stroke-width="4" stroke-linecap="round" opacity=".7"/>')
    wins = "".join(f'<rect x="{x}" y="158" width="44" height="40" rx="8" fill="#bfe3fb" {THIN}/>' for x in (46, 106, 230))
    door = (f'<rect x="164" y="152" width="52" height="88" rx="6" fill="#e9eef3" {THIN}/>'
            f'<path d="M190 152 V240" stroke="{INK}" stroke-width="3"/>'
            '<rect x="170" y="160" width="16" height="36" rx="3" fill="#bfe3fb"/><rect x="194" y="160" width="16" height="36" rx="3" fill="#bfe3fb"/>')
    joint = f'<path d="M150 140 V244" stroke="#c9d3de" stroke-width="4"/>'
    light = f'<circle cx="360" cy="220" r="6" fill="#ffd36b" {THIN}/>'
    roof = (f'<path d="M24 92 Q200 40 376 92" fill="none" stroke="#a9cde6" stroke-width="14" stroke-linecap="round"/>'
            f'<path d="M24 92 Q200 40 376 92" fill="none" {THIN}/>'
            f'<path d="M60 84 V136 M340 84 V136" stroke="#a9cde6" stroke-width="8"/>')
    return (city + roof + pillars + deck + train + wins + door + joint + light
            + shadow(200, 366, 150, 8) + sparkle(200, 74, 0.6))


def slope():
    """斜坡: a ball rolling down a tilted wooden ramp, with motion lines and an arrow."""
    ground = '<ellipse cx="200" cy="350" rx="180" ry="22" fill="#bfe3a8" stroke="#9cc98a" stroke-width="4"/>'
    ramp = (f'<path d="M40 340 L360 340 L360 130 Z" fill="#f2cf9a" {LINE}/>'
            '<path d="M120 340 L360 160 M200 340 L360 220 M280 340 L360 280" stroke="#e0b47c" stroke-width="5" opacity=".8"/>'
            f'<path d="M40 340 L360 130" fill="none" stroke="#c99a72" stroke-width="10" stroke-linecap="round"/>'
            f'<path d="M40 340 L360 340 L360 130 Z" fill="none" {LINE}/>')
    ball = (f'<g transform="translate(176,222)"><circle r="40" fill="#e46b6b" {LINE}/>'
            '<path d="M-40 0 Q0 -18 40 0" fill="none" stroke="#fff" stroke-width="8"/>'
            '<path d="M-22 -22 q8 -10 18 -12" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/></g>')
    motion = (f'<path d="M248 152 l40 -26 M262 176 l34 -22 M236 132 l30 -20" stroke="{INK}" stroke-width="5" stroke-linecap="round" opacity=".55"/>')
    arrow = (f'<path d="M140 200 L84 236" stroke="#5b93d3" stroke-width="10" stroke-linecap="round"/>'
             '<path d="M78 216 L74 244 L102 244 Z" fill="#5b93d3" stroke="#5b93d3" stroke-width="6" stroke-linejoin="round"/>')
    return ground + ramp + motion + ball + face(176, 218, 0.6) + arrow + sparkle(80, 90, 0.8) + sparkle(330, 70, 0.7, "#8fc3ea")


def instruments():
    """樂器: a little group of instruments - a drum, a guitar and a trumpet - with music notes."""
    guitar = (f'<g transform="translate(120,226) rotate(-24)">'
              f'<rect x="-9" y="-170" width="18" height="120" rx="4" fill="#a8744a" {THIN}/>'
              f'<rect x="-14" y="-196" width="28" height="30" rx="6" fill="#8a5a3c" {THIN}/>'
              f'<path d="M0 -60 C-46 -60 -50 -20 -34 0 C-62 20 -56 90 0 90 C56 90 62 20 34 0 C50 -20 46 -60 0 -60 Z" fill="#f2a33a" {LINE}/>'
              f'<circle cx="0" cy="8" r="16" fill="#5a4436"/>'
              f'<rect x="-18" y="46" width="36" height="10" rx="3" fill="#8a5a3c"/>'
              '<path d="M-4 -190 V50 M4 -190 V50" stroke="#fff" stroke-width="1.6" opacity=".9"/></g>')
    drum = (f'<g transform="translate(250,286)">'
            f'<path d="M-80 -30 V40 Q0 70 80 40 V-30 Z" fill="#e46b6b" {LINE}/>'
            '<path d="M-80 -10 L-50 44 L-20 -6 L10 50 L40 -6 L70 44" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>'
            f'<ellipse cx="0" cy="-30" rx="80" ry="22" fill="#fffaf0" {LINE}/>'
            f'<path d="M-30 -80 L-6 -36 M40 -88 L14 -38" stroke="#c99a72" stroke-width="7" stroke-linecap="round"/>'
            f'<circle cx="-32" cy="-84" r="9" fill="#f2cf9a" {THIN}/><circle cx="42" cy="-92" r="9" fill="#f2cf9a" {THIN}/></g>')
    trumpet = (f'<g transform="translate(250,118) rotate(-8)">'
               f'<path d="M-90 0 H40" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
               f'<path d="M-90 0 H40" stroke="#f6c453" stroke-width="10" stroke-linecap="round"/>'
               f'<path d="M30 -6 L80 -34 Q90 0 80 34 L30 6 Z" fill="#f6c453" {LINE}/>'
               f'<ellipse cx="80" cy="0" rx="8" ry="34" fill="#f2b33a" {THIN}/>'
               f'<path d="M-50 0 V-22 M-30 0 V-22 M-10 0 V-22" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
               f'<path d="M-50 0 V-22 M-30 0 V-22 M-10 0 V-22" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/>'
               f'<path d="M-60 6 q30 26 60 0" fill="none" stroke="#f2b33a" stroke-width="8"/>'
               f'<rect x="-104" y="-8" width="16" height="16" rx="4" fill="#f2b33a" {THIN}/></g>')
    return (shadow(200, 362, 160, 10) + guitar + drum + trumpet
            + note(330, 210, 1.0, "#8f7bc4") + note(60, 90, 0.9, "#5b93d3") + sparkle(200, 50, 0.7))


def baby_walker():
    """學步車: a baby standing in a round baby walker with little wheels and a toy tray."""
    out = [shadow(200, 362, 150, 12)]
    # base ring
    out.append(f'<ellipse cx="200" cy="314" rx="150" ry="36" fill="#8fc3ea" {LINE}/>')
    out.append('<ellipse cx="200" cy="306" rx="120" ry="20" fill="#bfe3fb"/>')
    for x in (70, 150, 250, 330):
        out.append(f'<rect x="{x - 9}" y="330" width="18" height="16" rx="4" fill="#8a8f99" {THIN}/><circle cx="{x}" cy="350" r="10" fill="#5f6475" {THIN}/>')
    # frame legs
    out.append(f'<path d="M80 306 L110 220 M320 306 L290 220" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
               '<path d="M80 306 L110 220 M320 306 L290 220" stroke="#f6c453" stroke-width="10" stroke-linecap="round"/>')
    # baby legs
    for x in (182, 218):
        out.append(f'<rect x="{x - 12}" y="250" width="24" height="60" rx="10" fill="{SKIN}" {THIN}/>')
    # baby body + seat
    out.append(f'<path d="M150 176 Q200 160 250 176 L256 246 Q200 262 144 246 Z" fill="#fde7c8" {LINE}/>')
    out.append('<path d="M164 200 h72" stroke="#f9b7c6" stroke-width="8" stroke-linecap="round"/>')
    # tray ring (front)
    out.append(f'<path d="M64 214 Q200 290 336 214 Q338 196 320 190 Q200 248 80 190 Q62 196 64 214 Z" fill="#f9b7c6" {LINE}/>')
    toys = (f'<circle cx="112" cy="222" r="11" fill="#e46b6b" {THIN}/>'
            f'<circle cx="150" cy="236" r="11" fill="#7cc36c" {THIN}/>'
            f'<circle cx="290" cy="222" r="11" fill="#5b93d3" {THIN}/>'
            f'<path d="M244 226 l8 -14 l8 14 Z" fill="#f6c453" {THIN}/>')
    out.append(toys)
    # arms on tray
    out.append(f'<ellipse cx="160" cy="212" rx="16" ry="12" fill="{SKIN}" {THIN}/><ellipse cx="240" cy="212" rx="16" ry="12" fill="{SKIN}" {THIN}/>')
    # baby head
    out.append(f'<circle cx="200" cy="116" r="58" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M196 60 q-6 -16 8 -22 q-4 12 6 18" fill="{HAIR}" {THIN}/>')
    out.append(face(200, 120, 0.85, mouth="open"))
    return "".join(out) + sparkle(330, 80, 0.8) + sparkle(70, 90, 0.6, "#8fc3ea")


def insole():
    """鞋墊: a pair of cushioned shoe insoles shaped like feet, next to a sneaker."""
    sole = ('M0 -120 C40 -122 56 -80 50 -30 C46 10 34 30 36 70 C38 108 24 128 0 128 '
            'C-26 128 -38 108 -36 70 C-34 30 -50 -20 -46 -60 C-42 -100 -30 -118 0 -120 Z')
    def one(x, y, ang, flip=1):
        return (f'<g transform="translate({x},{y}) rotate({ang}) scale({flip},1)">'
                f'<path d="{sole}" fill="#9fd0f2" {LINE}/>'
                '<path d="M0 -104 C30 -104 40 -74 36 -36 C32 2 22 22 24 60 C26 92 16 110 0 110 C-18 110 -26 94 -24 60 C-22 26 -36 -16 -32 -56 C-28 -90 -20 -104 0 -104 Z" '
                'fill="none" stroke="#ffffff" stroke-width="4" stroke-dasharray="8 8"/>'
                '<ellipse cx="0" cy="84" rx="20" ry="26" fill="#f9b7c6"/>'
                '<ellipse cx="4" cy="-74" rx="28" ry="30" fill="#c9e6f8"/>'
                + "".join(f'<circle cx="{cx}" cy="{cy}" r="3.5" fill="#6fa8d6" opacity=".7"/>' for cx, cy in
                          [(-10, -84), (12, -86), (0, -66), (18, -64), (-14, -62), (-4, 70), (8, 92)])
                + '</g>')
    shoe = (f'<g transform="translate(300,300)">'
            f'<path d="M-80 30 V-10 Q-80 -40 -50 -46 L-10 -50 Q10 -20 40 -10 L70 -2 Q86 4 86 24 V30 Z" fill="#ffffff" {LINE}/>'
            f'<path d="M-84 30 H90 Q92 46 76 46 H-72 Q-88 46 -84 30 Z" fill="#e46b6b" {LINE}/>'
            '<path d="M-30 -40 l16 14 M-20 -46 l16 14 M-6 -36 l14 12" stroke="#5b93d3" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M-60 8 q40 -10 80 6" fill="none" stroke="#8fc3ea" stroke-width="7" stroke-linecap="round"/></g>')
    return (shadow(170, 340, 150, 10) + one(110, 196, -10) + one(210, 186, 10, -1) + shoe
            + sparkle(340, 70, 0.8) + sparkle(60, 340, 0.6, "#8fc3ea"))


def relay_baton():
    """接力棒: one runner's hand passing a striped relay baton into the next runner's open hand, on a running track."""
    track = ('<path d="M20 300 Q200 270 380 300 L380 372 L20 372 Z" fill="#e8846a" opacity=".85"/>'
             '<path d="M20 326 Q200 298 380 326 M20 352 Q200 326 380 352" fill="none" stroke="#fff" stroke-width="5"/>')
    left_arm = (f'<path d="M20 210 Q90 200 150 190" fill="none" stroke="{INK}" stroke-width="52" stroke-linecap="round"/>'
                f'<path d="M20 210 Q90 200 150 190" fill="none" stroke="{SKIN}" stroke-width="42" stroke-linecap="round"/>'
                f'<path d="M-10 214 Q30 208 60 204" fill="none" stroke="{INK}" stroke-width="62" stroke-linecap="round"/>'
                '<path d="M-10 214 Q30 208 60 204" fill="none" stroke="#5b93d3" stroke-width="52" stroke-linecap="round"/>')
    baton = (f'<g transform="translate(206,186) rotate(-6)"><rect x="-70" y="-15" width="140" height="30" rx="14" fill="#f6c453" {LINE}/>'
             '<rect x="-30" y="-15" width="20" height="30" fill="#e46b6b"/><rect x="12" y="-15" width="20" height="30" fill="#e46b6b"/>'
             f'<rect x="-70" y="-15" width="140" height="30" rx="14" fill="none" {LINE}/>'
             '<path d="M-56 -6 h96" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/></g>')
    fist = (f'<ellipse cx="150" cy="190" rx="30" ry="34" fill="{SKIN}" {LINE}/>'
            f'<path d="M136 168 q14 -6 28 0 M134 186 q16 -6 30 0 M136 204 q14 -6 28 0" fill="none" {THIN}/>')
    right_arm = (f'<path d="M390 224 Q340 214 300 206" fill="none" stroke="{INK}" stroke-width="52" stroke-linecap="round"/>'
                 f'<path d="M390 224 Q340 214 300 206" fill="none" stroke="{SKIN}" stroke-width="42" stroke-linecap="round"/>'
                 f'<path d="M420 230 Q390 226 364 222" fill="none" stroke="{INK}" stroke-width="62" stroke-linecap="round"/>'
                 '<path d="M420 230 Q390 226 364 222" fill="none" stroke="#e46b6b" stroke-width="52" stroke-linecap="round"/>')
    fingers = "".join(f'<rect x="{x}" y="{y}" width="{w}" height="18" rx="9" fill="{SKIN}" {THIN}/>'
                      for x, y, w in [(238, 200, 64), (234, 216, 68), (238, 232, 62), (246, 248, 52)])
    palm = (f'<path d="M276 196 Q312 190 318 222 Q318 258 284 264 Q266 262 266 236 Z" fill="{SKIN}" {LINE}/>'
            f'<path d="M276 196 Q268 170 284 164 Q296 162 298 180 L300 196" fill="{SKIN}" {LINE}/>')
    motion = (f'<path d="M90 130 h40 M70 150 h40 M100 250 h36" stroke="{INK}" stroke-width="5" stroke-linecap="round" opacity=".5"/>')
    return (track + left_arm + right_arm + fingers + palm + baton + fist + motion
            + sparkle(220, 110, 0.9) + sparkle(330, 90, 0.6, "#8fc3ea"))

def teppanyaki():
    """鐵板燒: two metal spatulas cooking shrimp, an egg, meat and vegetables on a big sizzling flat iron grill."""
    counter = f'<path d="M20 300 H380 V346 Q380 362 364 362 H36 Q20 362 20 346 Z" fill="#c99a72" {LINE}/>'
    plate = (f'<path d="M70 150 H330 L380 300 H20 Z" fill="#8a8f99" {LINE}/>'
             '<path d="M30 292 H370" stroke="#6b707a" stroke-width="12"/>'
             '<path d="M92 166 L308 166" stroke="#b6bbc4" stroke-width="6" stroke-linecap="round" opacity=".8"/>'
             '<path d="M72 230 L60 266 M330 200 L346 250" stroke="#b6bbc4" stroke-width="5" stroke-linecap="round" opacity=".6"/>')
    food = (f'<ellipse cx="110" cy="246" rx="52" ry="26" fill="#ffffff" {THIN}/><ellipse cx="114" cy="244" rx="19" ry="13" fill="#f6c453"/>'
            f'<path d="M190 270 q-14 -48 30 -52 q38 2 34 34 q-14 -12 -30 0 q-10 8 -20 20 Z" fill="#f48f7a" {LINE}/>'
            '<path d="M214 226 q8 6 2 18 M232 222 q8 8 0 18" fill="none" stroke="#fff" stroke-width="4"/>'
            f'<path d="M252 226 l20 -8" stroke="#f48f7a" stroke-width="4" stroke-linecap="round"/>'
            f'<rect x="276" y="236" width="62" height="36" rx="8" fill="#a86a4a" {THIN}/><path d="M286 248 h42 M286 260 h42" stroke="#7a4a36" stroke-width="4"/>'
            f'<path d="M150 210 q-6 -30 26 -32 q4 22 -26 32 Z" fill="#8fd07d" {THIN}/>'
            f'<path d="M250 196 q4 -26 30 -18 q-6 22 -30 18 Z" fill="#7cc36c" {THIN}/>'
            f'<circle cx="168" cy="276" r="10" fill="#f2a33a" {THIN}/><circle cx="300" cy="196" r="9" fill="#e46b6b" {THIN}/>')
    steam = "".join(f'<path d="M{x} 140 q-12 -18 0 -34 q12 -16 0 -34" fill="none" stroke="#c9d3de" stroke-width="6" stroke-linecap="round"/>'
                    for x in (120, 200, 280))
    def spat(x, y, ang):
        return (f'<g transform="translate({x},{y}) rotate({ang})">'
                f'<path d="M-30 0 H30 L26 40 H-26 Z" fill="#e9eef3" {THIN}/>'
                f'<path d="M0 0 V-60" stroke="{INK}" stroke-width="12" stroke-linecap="round"/><path d="M0 0 V-60" stroke="#e9eef3" stroke-width="6" stroke-linecap="round"/>'
                f'<rect x="-10" y="-130" width="20" height="74" rx="9" fill="#5a4436" {THIN}/></g>')
    sizzle = sparkle(56, 200, 0.6, "#ffd36b") + sparkle(350, 160, 0.6, "#ffd36b")
    return (shadow(200, 370, 170, 8) + counter + plate + food + steam
            + spat(150, 236, -36) + spat(270, 214, 30) + sizzle)

def human_pyramid():
    """疊羅漢: six children stacked in a human pyramid - three on hands and knees at the bottom, two kneeling on their backs, one on top - on a blue mat."""
    mat = f'<path d="M20 340 H380 L366 370 H34 Z" fill="#8fc3ea" {LINE}/>'
    shirts = ["#e46b6b", "#f6c453", "#7cc36c", "#5b93d3", "#f9b7c6", "#8f7bc4"]
    hairs = [HAIR, "#3a2a22", HAIR, "#6b4a3a", HAIR, "#3a2a22"]
    out = [mat]
    rows = [(342, [88, 200, 312]), (252, [144, 256]), (162, [200])]
    k = 0
    for base, xs in rows:
        for x in xs:
            c = shirts[k]
            # back seen from the front, flat on top, arms straight down to the floor, head tucked between the arms
            out.append(f'<rect x="{x - 54}" y="{base - 92}" width="108" height="34" rx="14" fill="{c}" {LINE}/>')
            for side in (-1, 1):
                ax = x + side * 38
                out.append(f'<path d="M{ax} {base - 66} V{base - 8}" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>')
                out.append(f'<path d="M{ax} {base - 66} V{base - 8}" stroke="{c}" stroke-width="14" stroke-linecap="round"/>')
                out.append(f'<path d="M{ax} {base - 30} V{base - 8}" stroke="{SKIN}" stroke-width="14" stroke-linecap="round"/>')
                out.append(f'<ellipse cx="{ax}" cy="{base - 4}" rx="13" ry="8" fill="{SKIN}" {THIN}/>')
            out.append(kid_head(x, base - 40, 0.56, hairs[k], girl=(k % 2 == 1), mouth="open" if k == 5 else "smile"))
            k += 1
    return "".join(out) + sparkle(70, 120, 0.8) + sparkle(330, 110, 0.8, "#f9b7c6")

def freckles():
    """雀斑: a smiling girl's face with lots of little brown freckles across her nose and cheeks."""
    hair = "#d9783a"
    back = f'<path d="M96 196 C84 96 140 52 200 52 C262 52 318 96 304 196 C300 250 290 290 270 316 L130 316 C110 290 100 250 96 196 Z" fill="{hair}" {LINE}/>'
    braids = "".join(f'<g transform="translate({200 + side * 112},250)">'
                     + "".join(f'<ellipse cx="0" cy="{j * 30}" rx="20" ry="18" fill="{hair}" {THIN}/>' for j in range(4))
                     + f'<path d="M-14 112 h28 l-6 14 h-16 Z" fill="#7cc36c" {THIN}/></g>' for side in (-1, 1))
    neck = f'<rect x="178" y="282" width="44" height="40" rx="12" fill="{SKIN}" {LINE}/>'
    shirt = f'<path d="M110 376 C114 330 154 312 200 312 C246 312 286 330 290 376 Z" fill="#a9dcc8" {LINE}/>'
    head = f'<ellipse cx="200" cy="196" rx="94" ry="98" fill="{SKIN}" {LINE}/>'
    fringe = f'<path d="M108 170 C112 104 156 84 200 86 C248 86 290 108 292 170 C270 140 246 124 220 120 C196 134 150 150 108 170 Z" fill="{hair}" {LINE}/>'
    eyes = face(200, 196, 1.15, eye_gap=34).replace(BLUSH, "#f7c0b4")
    nose = f'<path d="M196 222 q6 8 0 12" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
    spots = []
    for x, y in [(140, 226), (152, 240), (128, 242), (162, 226), (144, 256), (172, 240), (118, 228),
                 (260, 226), (248, 240), (272, 242), (238, 226), (256, 256), (228, 240), (282, 228),
                 (186, 214), (200, 210), (214, 214), (192, 228), (208, 228)]:
        spots.append(f'<circle cx="{x}" cy="{y}" r="4.6" fill="#b8754e"/>')
    return (shadow(200, 378, 110, 8) + back + braids + neck + shirt + head + fringe + eyes
            + "".join(spots) + nose + sparkle(330, 80, 0.8) + sparkle(64, 100, 0.6, "#f9b7c6"))


def snowfield():
    """雪地: a wide white snowy field with a trail of boot footprints and snowy pine trees, snow falling."""
    sky = '<path d="M30 60 Q30 40 50 40 H350 Q370 40 370 60 V200 H30 Z" fill="#dcecf8"/>'
    hills = (f'<path d="M20 210 Q110 150 210 196 Q300 150 380 196 V350 Q380 370 360 370 H40 Q20 370 20 350 Z" fill="#ffffff" {LINE}/>'
             '<path d="M40 250 Q140 230 210 258 Q300 236 360 254" fill="none" stroke="#dcecf8" stroke-width="8" stroke-linecap="round"/>')
    def pine(x, y, s):
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<rect x="-8" y="-10" width="16" height="24" fill="#a8744a" {THIN}/>'
                f'<path d="M0 -110 L44 -10 H-44 Z" fill="#7cc36c" {LINE}/>'
                f'<path d="M0 -110 L22 -60 Q10 -50 0 -62 Q-10 -50 -22 -60 Z" fill="#ffffff" {THIN}/>'
                f'<path d="M-40 -14 Q-20 -26 0 -16 Q20 -26 40 -14" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/></g>')
    trees = pine(80, 210, 0.9) + pine(318, 200, 1.0) + pine(270, 196, 0.65)
    prints = []
    pts = [(206, 356, -8), (184, 334, -4), (210, 312, -12), (190, 292, -6), (214, 274, -14), (198, 256, -8), (220, 242, -16)]
    for i, (x, y, a) in enumerate(pts):
        s = 1 - i * 0.09
        prints.append(f'<g transform="translate({x},{y}) rotate({a}) scale({s})">'
                      '<ellipse cx="0" cy="-6" rx="9" ry="12" fill="#bcd3e8"/><ellipse cx="0" cy="10" rx="7" ry="7" fill="#bcd3e8"/></g>')
    flakes = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" {THIN}/>'
                     for x, y, r in [(70, 80, 6), (150, 60, 5), (210, 100, 7), (290, 70, 5), (340, 110, 6), (120, 130, 5), (250, 140, 5)])
    return sky + hills + trees + "".join(prints) + flakes + shadow(200, 372, 170, 6)


def tandem_bike():
    """協力車: a long two-seat tandem bicycle with two children riding it, one behind the other."""
    out = [shadow(200, 344, 170, 10)]
    wheels = "".join(f'<circle cx="{x}" cy="290" r="54" fill="none" stroke="{INK}" stroke-width="12"/>'
                     f'<circle cx="{x}" cy="290" r="54" fill="none" stroke="#5f6475" stroke-width="6"/>'
                     + "".join(f'<path d="M{x} 290 l{50 * math.cos(math.radians(a)):.0f} {50 * math.sin(math.radians(a)):.0f}" stroke="#c9d3de" stroke-width="2.5"/>' for a in range(0, 360, 45))
                     + f'<circle cx="{x}" cy="290" r="8" fill="#d9dde3" {THIN}/>' for x in (84, 316))
    out.append(wheels)
    frame = ('M84 290 L150 214 L250 214 L316 290 M150 214 L170 290 L84 290 M250 214 L230 290 L170 290 M230 290 L316 290 '
             'M150 214 L140 186 M250 214 L240 186 M316 290 L296 196')
    out.append(f'<path d="{frame}" fill="none" stroke="{INK}" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>')
    out.append(f'<path d="{frame}" fill="none" stroke="#3fb5a6" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>')
    out.append(f'<path d="M286 192 h28 M190 190 q14 -6 22 4" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>')
    out.append(f'<circle cx="170" cy="290" r="12" fill="#d9dde3" {THIN}/><circle cx="230" cy="290" r="12" fill="#d9dde3" {THIN}/>')
    # riders: back (left) and front (right)
    def rider(x, shirt, hair, girl, reach):
        r = []
        r.append(f'<path d="M{x - 6} 196 L{x + 20} 240 L{x + 26} 284" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>')
        r.append(f'<path d="M{x - 6} 196 L{x + 20} 240 L{x + 26} 284" fill="none" stroke="#3e5f9a" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>')
        r.append(f'<ellipse cx="{x + 30}" cy="288" rx="14" ry="8" fill="#e46b6b" {THIN}/>')
        r.append(f'<rect x="{x - 24}" y="176" width="40" height="20" rx="8" fill="#5a4436"/>')
        r.append(f'<path d="M{x - 20} 190 Q{x - 24} 140 {x} 126 Q{x + 24} 126 {x + 22} 186 Z" fill="{shirt}" {LINE}/>')
        r.append(f'<path d="M{x + 6} 140 L{x + reach} 182" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>')
        r.append(f'<path d="M{x + 6} 140 L{x + reach} 182" stroke="{SKIN}" stroke-width="10" stroke-linecap="round"/>')
        r.append(kid_head(x + 4, 96, 0.72, hair, girl=girl))
        return "".join(r)
    out.append(rider(140, "#f6c453", HAIR, True, 54))
    out.append(rider(250, "#e46b6b", "#3a2a22", False, 50))
    return "".join(out) + sparkle(56, 90, 0.7) + sparkle(352, 80, 0.7, "#8fc3ea")


def ginger_lily():
    """野薑花: a stalk of white ginger lily flowers, like small white butterflies, on a green cone with long leaves."""
    stem = f'<path d="M200 372 Q196 260 200 170" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M200 372 Q196 260 200 170" fill="none" stroke="#7cc36c" stroke-width="7" stroke-linecap="round"/>'
    leaves = (f'<path d="M198 330 Q110 300 46 220 Q120 236 200 300 Z" fill="#8fd07d" {LINE}/>'
              f'<path d="M202 280 Q300 250 362 166 Q280 190 200 250 Z" fill="#7cc36c" {LINE}/>'
              '<path d="M190 312 Q120 270 70 230 M210 262 Q290 220 340 180" fill="none" stroke="#c3e6b4" stroke-width="3"/>')
    cone = f'<path d="M200 140 q-34 30 -24 70 q24 12 48 0 q10 -40 -24 -70 Z" fill="#a7d69a" {LINE}/><path d="M184 176 q16 -6 32 0 M180 196 q20 -6 40 0" fill="none" {THIN}/>'
    def flower(x, y, ang, s=1.0):
        return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
                f'<path d="M0 30 L0 -6" stroke="#c3e6b4" stroke-width="6" stroke-linecap="round"/>'
                f'<path d="M0 -6 C-46 -30 -54 -76 -16 -70 C-4 -60 -2 -30 0 -6 Z" fill="#ffffff" {THIN}/>'
                f'<path d="M0 -6 C46 -30 54 -76 16 -70 C4 -60 2 -30 0 -6 Z" fill="#ffffff" {THIN}/>'
                f'<path d="M0 -6 C-20 -40 -14 -76 0 -84 C14 -76 20 -40 0 -6 Z" fill="#fffdf2" {THIN}/>'
                '<path d="M0 -14 C-4 -34 -2 -56 0 -64" fill="none" stroke="#ffe8a3" stroke-width="5" stroke-linecap="round"/>'
                f'<path d="M0 -10 l6 -44" stroke="#f6c453" stroke-width="3"/><circle cx="6" cy="-56" r="4" fill="#f2b33a"/></g>')
    flowers = flower(140, 150, -40) + flower(262, 146, 40) + flower(200, 112, 0, 1.1) + flower(160, 202, -70, 0.85) + flower(244, 200, 70, 0.85)
    return shadow(200, 374, 80, 8) + leaves + stem + cone + flowers + sparkle(70, 80, 0.8) + sparkle(340, 80, 0.7, "#f9b7c6")


def wild_boar():
    """野豬: a brown hairy wild boar with a bristly mane, a long snout and two little white tusks, in the forest grass."""
    grass = f'<path d="M30 352 q10 -30 20 0 q10 -36 22 0 q10 -26 20 0 M300 352 q10 -34 20 0 q10 -26 20 0 q10 -30 22 0" fill="#8fd07d" {THIN}/>'
    legs = "".join(f'<rect x="{x}" y="270" width="28" height="76" rx="10" fill="#6b4a3a" {LINE}/>'
                   f'<path d="M{x} 336 h28" stroke="#3a2a22" stroke-width="10"/>' for x in (106, 150, 240, 280))
    body = f'<path d="M80 220 C80 150 150 120 230 126 C300 132 330 180 320 236 C312 290 250 300 180 298 C110 296 80 276 80 220 Z" fill="#8a5a3c" {LINE}/>'
    belly = '<path d="M120 276 Q200 296 290 270" fill="none" stroke="#a87456" stroke-width="12" stroke-linecap="round"/>'
    mane = "".join(f'<path d="M{x} {y} l{dx} -26 l10 22" fill="#5a3d2e" {THIN}/>'
                   for x, y, dx in [(120, 152, -4), (146, 138, -2), (174, 130, 0), (202, 126, 2), (230, 128, 4), (258, 134, 6)])
    hair = "".join(f'<path d="M{x} {y} q6 10 0 18" fill="none" stroke="#6b4a3a" stroke-width="4" stroke-linecap="round"/>'
                   for x, y in [(150, 190), (190, 176), (230, 186), (270, 200), (170, 236), (220, 230), (260, 248), (130, 230)])
    tail = f'<path d="M318 200 q30 -10 26 20 q-4 -14 -20 -6" fill="none" {LINE}/>'
    head = (f'<path d="M40 238 C30 200 60 160 104 156 C140 154 156 186 154 222 C150 262 120 280 84 278 C60 276 46 262 40 238 Z" fill="#8a5a3c" {LINE}/>'
            f'<path d="M100 160 L92 120 L126 156 Z" fill="#6b4a3a" {LINE}/>'
            f'<ellipse cx="40" cy="250" rx="26" ry="22" fill="#c99a8a" {LINE}/>'
            '<ellipse cx="32" cy="248" rx="4" ry="6" fill="#5a3d2e"/><ellipse cx="48" cy="248" rx="4" ry="6" fill="#5a3d2e"/>'
            f'<path d="M62 270 q-10 -18 -2 -34 q4 18 12 28 Z" fill="#ffffff" {THIN}/>'
            f'<ellipse cx="92" cy="206" rx="7" ry="8.5" fill="{EYE}"/><circle cx="94.5" cy="202.5" r="2.6" fill="#fff"/>'
            '<ellipse cx="104" cy="232" rx="12" ry="7" fill="#f7a8a0" opacity=".6"/>')
    return (shadow(200, 350, 150, 10) + grass + legs + body + belly + hair + mane + tail + head
            + sparkle(340, 80, 0.7) + sparkle(60, 100, 0.6, "#a9dcc8"))


def spaceship():
    """太空船: a rounded spaceship with wings and round windows flying through space past a ringed planet and stars."""
    planet = (f'<circle cx="320" cy="300" r="40" fill="#f9b7c6" {THIN}/>'
              '<ellipse cx="320" cy="300" rx="66" ry="14" fill="none" stroke="#f6c453" stroke-width="7" transform="rotate(-16 320 300)"/>')
    stars = "".join(sparkle(x, y, s, c) for x, y, s, c in [(70, 70, .7, "#ffd36b"), (340, 70, .6, "#8fc3ea"), (60, 300, .5, "#ffd36b"), (230, 340, .5, "#f9b7c6")])
    flame = (f'<g transform="translate(200,200) rotate(-30)">'
             f'<path d="M-150 -16 Q-200 0 -150 16 Z" fill="#ffd36b" {THIN}/>'
             f'<path d="M-142 -26 Q-230 0 -142 26 Z" fill="#f6a623" opacity=".8"/>'
             f'<path d="M-130 -12 Q-180 0 -130 12 Z" fill="#fff3c4"/>'
             f'<path d="M-40 -30 L-110 -96 Q-118 -104 -104 -104 L-30 -60 Z" fill="#e46b6b" {LINE}/>'
             f'<path d="M-40 30 L-110 96 Q-118 104 -104 104 L-30 60 Z" fill="#e46b6b" {LINE}/>'
             f'<path d="M-140 -40 H60 Q150 -40 160 0 Q150 40 60 40 H-140 Q-150 40 -150 30 V-30 Q-150 -40 -140 -40 Z" fill="#eef3f8" {LINE}/>'
             f'<path d="M80 -38 Q150 -36 160 0 Q150 36 80 38 Z" fill="#8fc3ea" {LINE}/>'
             '<path d="M100 -24 q30 4 40 18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'
             + "".join(f'<circle cx="{x}" cy="-4" r="14" fill="#bfe3fb" {THIN}/>' for x in (-80, -36, 8))
             + f'<path d="M-150 22 H60" stroke="#e46b6b" stroke-width="8"/>'
             + f'<path d="M-140 -40 H60 Q150 -40 160 0 Q150 40 60 40 H-140 Q-150 40 -150 30 V-30 Q-150 -40 -140 -40 Z" fill="none" {LINE}/>'
             + '</g>')
    return planet + stars + flame


def lid():
    """蓋子: a round red lid lifted up off a glass jar of candies, with little lift lines."""
    jar = (f'<path d="M110 200 H290 V196 Q306 210 306 250 V330 Q306 360 276 360 H124 Q94 360 94 330 V250 Q94 210 110 196 Z" fill="#e7f4fb" {LINE}/>'
           f'<rect x="110" y="184" width="180" height="26" rx="8" fill="#d6ecf8" {THIN}/>')
    candy = "".join(f'<circle cx="{x}" cy="{y}" r="18" fill="{c}" {THIN}/>' for x, y, c in
                    [(140, 334, "#f9b7c6"), (180, 340, "#ffd36b"), (222, 336, "#a9dcc8"), (262, 332, "#c9b8ea"),
                     (160, 306, "#8fc3ea"), (204, 304, "#f48f9b"), (246, 302, "#ffd36b"), (186, 276, "#a9dcc8"), (226, 274, "#f9b7c6")])
    shine = '<path d="M116 260 V320" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".85"/>'
    lid_ = (f'<g transform="translate(210,112) rotate(-12)">'
            f'<rect x="-104" y="-10" width="208" height="40" rx="14" fill="#e8504a" {LINE}/>'
            f'<path d="M-96 -10 Q-96 -36 0 -38 Q96 -36 96 -10 Z" fill="#f06a62" {LINE}/>'
            f'<rect x="-22" y="-56" width="44" height="22" rx="10" fill="#e8504a" {LINE}/>'
            '<path d="M-90 10 h180" stroke="#c43c38" stroke-width="4" stroke-dasharray="10 8"/>'
            '<path d="M-70 -18 q30 -12 60 -12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/></g>')
    lines = (f'<path d="M76 140 l-16 -12 M70 172 l-22 0 M334 98 l18 -12 M340 130 l22 0" stroke="{INK}" stroke-width="5" stroke-linecap="round" opacity=".55"/>'
             '<path d="M200 168 V150" stroke="#5b93d3" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 10"/>')
    return shadow(200, 362, 120, 9) + jar + candy + shine + lines + lid_ + sparkle(330, 220, 0.7) + sparkle(60, 300, 0.6, "#f9b7c6")


# ---------- ㄞ ----------

def sea_lion():
    """海獅: a dark brown sea lion sitting up on a rock, balancing a striped ball on its nose, little ear flaps."""
    rock = f'<path d="M80 360 Q70 310 120 300 H290 Q336 304 326 360 Z" fill="#c9c2b8" {LINE}/>'
    body = f'<path d="M150 320 C120 260 140 180 200 150 C230 136 262 150 262 190 C262 240 270 290 256 320 Z" fill="#7a5a48" {LINE}/>'
    belly = '<path d="M190 300 C176 250 190 200 222 184 C240 200 238 260 238 300 Z" fill="#9c7a64"/>'
    flippers = (f'<path d="M150 300 Q110 316 104 338 Q134 340 168 322 Z" fill="#6b4a3a" {LINE}/>'
                f'<path d="M248 296 Q290 306 300 334 Q270 336 240 318 Z" fill="#6b4a3a" {LINE}/>'
                f'<path d="M160 330 Q140 346 150 358 Q190 352 200 330 Z" fill="#6b4a3a" {THIN}/>')
    head = (f'<path d="M180 180 C160 140 170 96 214 86 C246 80 290 90 300 110 C304 124 290 132 272 132 C262 160 240 186 212 190 Z" fill="#7a5a48" {LINE}/>'
            f'<ellipse cx="292" cy="112" rx="14" ry="11" fill="#5a3d2e"/>'
            f'<path d="M194 104 q-12 -2 -14 10 q8 4 14 -2" fill="#6b4a3a" {THIN}/>'
            '<ellipse cx="226" cy="112" rx="7" ry="8.5" fill="#2a1d16"/><circle cx="228.5" cy="108.5" r="2.6" fill="#fff"/>'
            '<path d="M276 126 l24 4 M276 132 l22 10" stroke="#3a2a22" stroke-width="2.5" stroke-linecap="round"/>'
            f'<ellipse cx="246" cy="134" rx="10" ry="6" fill="{BLUSH}" opacity=".7"/>')
    ball = (f'<g transform="translate(300,58)"><circle r="40" fill="#ffffff" {LINE}/>'
            '<path d="M-40 0 A40 40 0 0 1 0 -40 V0 Z" fill="#e46b6b"/><path d="M40 0 A40 40 0 0 1 0 40 V0 Z" fill="#5b93d3"/>'
            '<path d="M0 -40 A40 40 0 0 1 40 0 H0 Z" fill="#f6c453"/>'
            f'<circle r="40" fill="none" {LINE}/></g>')
    return (shadow(200, 364, 140, 8) + rock + body + belly + flippers + head + ball
            + sparkle(80, 120, 0.8) + sparkle(110, 220, 0.6, "#8fc3ea"))


def rice_bowl():
    """白飯: a bowl heaped high with fluffy white rice, the grains showing, steam rising and chopsticks on top."""
    rice = f'<path d="M80 214 Q70 160 120 140 Q140 92 200 92 Q262 92 280 140 Q332 160 320 214 Z" fill="#ffffff" {LINE}/>'
    grains = "".join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="5" transform="rotate({a} {x} {y})" fill="#f2efe6" stroke="#d8d0c0" stroke-width="2"/>'
                     for x, y, a in [(130, 170, 20), (160, 150, -30), (190, 124, 10), (224, 132, -20), (256, 156, 30), (290, 186, -10),
                                     (110, 196, -20), (150, 196, 40), (200, 172, 0), (240, 190, -40), (180, 200, 20), (270, 204, 10),
                                     (214, 108, 30), (180, 104, -10)])
    bowl = (f'<path d="M66 212 H334 Q330 300 250 326 H150 Q70 300 66 212 Z" fill="#e8746a" {LINE}/>'
            '<path d="M84 236 H316" stroke="#fff" stroke-width="7" opacity=".9"/>'
            + "".join(f'<path d="M{x - 12} 274 q12 -16 24 0 q-12 16 -24 0 Z" fill="#ffe8a3"/>' for x in (130, 200, 270))
            + '<path d="M96 262 q10 30 40 46" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>'
            + f'<path d="M150 326 L146 348 H254 L250 326 Z" fill="#c95a52" {LINE}/>')
    chop = (f'<path d="M110 70 L330 120" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M110 70 L330 120" stroke="#e8c48c" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M100 92 L326 132" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M100 92 L326 132" stroke="#e8c48c" stroke-width="7" stroke-linecap="round"/>')
    steam = "".join(f'<path d="M{x} 70 q-12 -16 0 -30 q12 -14 0 -28" fill="none" stroke="#c9d3de" stroke-width="6" stroke-linecap="round"/>' for x in (150, 250))
    return shadow(200, 352, 120, 9) + steam + rice + grains + bowl + chop + sparkle(352, 220, 0.7) + sparkle(50, 300, 0.6, "#8fc3ea")


def kelp():
    """海帶: wide dark-green strips of kelp, each tied in one knot, a big one in front and a small one behind, on a plate."""
    def knot(x, y, a, s, c, d):
        return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})">'
                # the loop behind
                f'<path d="M-34 6 C-70 -38 -50 -96 4 -98 C58 -96 74 -40 40 4 L8 -6 C26 -30 22 -56 2 -58 C-18 -56 -22 -30 -2 -6 Z" fill="{d}" {LINE}/>'
                # two tails, wide and rippled at the ends
                f'<path d="M-4 -26 C-44 -24 -84 -14 -116 -24 Q-122 -4 -134 2 Q-122 14 -126 34 C-86 38 -40 44 2 30 Z" fill="{c}" {LINE}/>'
                f'<path d="M4 -24 C44 -18 82 -22 118 -40 Q122 -20 136 -14 Q126 2 132 20 C90 36 42 44 -2 32 Z" fill="{c}" {LINE}/>'
                '<path d="M-108 4 C-80 12 -54 12 -34 8 M110 -12 C82 4 56 8 36 6" fill="none" stroke="#5f9f78" stroke-width="6" stroke-linecap="round"/>'
                # the strip that goes round the middle
                f'<path d="M-30 -30 C-10 -42 16 -42 34 -28 C40 -6 38 22 28 42 C10 50 -12 50 -28 40 C-38 20 -38 -8 -30 -30 Z" fill="{c}" {LINE}/>'
                '<path d="M-14 -22 C-20 -4 -20 14 -14 30" fill="none" stroke="#8cc4a0" stroke-width="8" stroke-linecap="round"/></g>')
    plate = (f'<ellipse cx="200" cy="284" rx="186" ry="76" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="280" rx="150" ry="52" fill="none" stroke="#bcd7f5" stroke-width="5"/>')
    return (shadow(200, 364, 160, 8) + plate + knot(132, 200, -16, 0.72, "#356f4e", "#2a5a40") + knot(286, 206, 18, 0.72, "#356f4e", "#2a5a40")
            + knot(202, 280, 0, 1.0, "#2c6244", "#234f37") + sparkle(48, 90, 0.8) + sparkle(350, 84, 0.7, "#a9dcc8"))


def sea_urchin():
    """海膽: a round purple sea urchin covered in long spikes, sitting on a rock under the sea."""
    water = '<path d="M30 70 Q30 40 60 40 H340 Q370 40 370 70 V330 H30 Z" fill="#d6ecf8" opacity=".7"/>'
    rock = f'<path d="M40 360 Q40 300 110 296 Q170 280 220 296 Q320 290 360 330 Q366 360 340 364 H60 Q40 364 40 360 Z" fill="#c9c2b8" {LINE}/>'
    spikes = []
    for i in range(36):
        a = math.radians(i * 10)
        if math.sin(a) > 0.55:
            continue
        r1, r2 = 76, 136 if i % 2 == 0 else 118
        x1, y1 = 200 + r1 * math.cos(a), 210 + r1 * 0.9 * math.sin(a)
        x2, y2 = 200 + r2 * math.cos(a), 210 + r2 * 0.9 * math.sin(a)
        spikes.append(f'<path d="M{x1:.0f} {y1:.0f} L{x2:.0f} {y2:.0f}" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
                      f'<path d="M{x1:.0f} {y1:.0f} L{x2:.0f} {y2:.0f}" stroke="#7a5aa8" stroke-width="5" stroke-linecap="round"/>')
    body = (f'<ellipse cx="200" cy="216" rx="86" ry="76" fill="#8f6bbf" {LINE}/>'
            '<path d="M140 180 q20 -30 56 -34" fill="none" stroke="#c9b8ea" stroke-width="9" stroke-linecap="round"/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="4" fill="#6f4ea0"/>' for x, y in [(160, 220), (190, 254), (240, 240), (250, 196), (220, 176)]))
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity=".8" {THIN}/>' for x, y, r in [(320, 90, 10), (338, 60, 6), (70, 110, 8)])
    return water + rock + "".join(spikes) + body + face(200, 222, 0.8) + bubbles


def sea_anemone():
    """海葵: a big pink sea anemone with many wavy tentacles on a rock, a small clownfish peeking in."""
    water = '<path d="M30 70 Q30 40 60 40 H340 Q370 40 370 70 V330 H30 Z" fill="#d6ecf8" opacity=".7"/>'
    rock = f'<path d="M50 362 Q50 320 110 314 H290 Q350 320 350 362 Z" fill="#c9c2b8" {LINE}/>'
    stalk = f'<path d="M130 330 Q120 260 150 220 H250 Q280 260 270 330 Z" fill="#f48f9b" {LINE}/>'
    stalk_l = '<path d="M150 300 Q146 260 164 236 M200 310 V236 M250 300 Q254 260 236 236" fill="none" stroke="#f9b7c6" stroke-width="6" stroke-linecap="round"/>'
    tents = []
    for i in range(13):
        x = 100 + i * 16.7
        h = 130 - abs(i - 6) * 9
        lean = (i - 6) * 7
        tents.append(f'<path d="M{x:.0f} 226 C{x - 14:.0f} {226 - h * 0.4:.0f} {x + lean + 14:.0f} {226 - h * 0.7:.0f} {x + lean:.0f} {226 - h:.0f}" '
                     f'fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
                     f'<path d="M{x:.0f} 226 C{x - 14:.0f} {226 - h * 0.4:.0f} {x + lean + 14:.0f} {226 - h * 0.7:.0f} {x + lean:.0f} {226 - h:.0f}" '
                     f'fill="none" stroke="{"#f9a3b4" if i % 2 else "#f7b98a"}" stroke-width="12" stroke-linecap="round"/>'
                     f'<circle cx="{x + lean:.0f}" cy="{226 - h:.0f}" r="7" fill="#fde0e6"/>')
    rim = f'<ellipse cx="200" cy="226" rx="104" ry="16" fill="#f48f9b" {THIN}/>'
    fish = (f'<g transform="translate(310,150) scale(0.62)">'
            f'<path d="M40 0 L72 -26 Q66 0 72 26 Z" fill="#f2a33a" {LINE}/>'
            f'<ellipse cx="0" cy="0" rx="48" ry="32" fill="#f2a33a" {LINE}/>'
            '<path d="M-14 -30 Q-22 0 -14 30 M16 -30 Q24 0 16 30" stroke="#ffffff" stroke-width="10"/>'
            f'<ellipse cx="0" cy="0" rx="48" ry="32" fill="none" {LINE}/>'
            f'<circle cx="-28" cy="-6" r="6" fill="{EYE}"/></g>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity=".8" {THIN}/>' for x, y, r in [(70, 90, 9), (86, 62, 5), (290, 76, 6)])
    return water + rock + stalk + stalk_l + "".join(tents) + rim + fish + bubbles


def streamers():
    """彩帶: a party popper bursting out curly colourful paper streamers and confetti."""
    popper = (f'<g transform="translate(110,300) rotate(40)">'
              f'<path d="M-40 -70 L40 -70 L10 70 H-10 Z" fill="#f6c453" {LINE}/>'
              '<path d="M-30 -30 L30 -46 M-22 10 L22 -2 M-14 44 L14 36" stroke="#e46b6b" stroke-width="9"/>'
              f'<path d="M-40 -70 L40 -70 L10 70 H-10 Z" fill="none" {LINE}/>'
              f'<ellipse cx="0" cy="-70" rx="40" ry="10" fill="#e8b23a" {THIN}/>'
              f'<path d="M0 70 q6 16 -4 26" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/></g>')
    curls = []
    for d, c in [("M150 230 C170 180 130 150 170 120 C210 90 180 60 220 40", "#e46b6b"),
                 ("M160 240 C210 220 220 170 260 170 C300 170 300 120 340 110", "#5b93d3"),
                 ("M166 250 C220 260 240 230 280 250 C320 270 330 240 360 230", "#7cc36c"),
                 ("M146 222 C140 170 90 160 80 110 C72 76 100 56 120 66", "#8f7bc4"),
                 ("M156 236 C200 200 190 150 240 120 C270 100 280 70 300 60", "#f48f9b")]:
        curls.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
                     f'<path d="{d}" fill="none" stroke="{c}" stroke-width="9" stroke-linecap="round"/>')
    conf = "".join(f'<rect x="{x}" y="{y}" width="14" height="8" rx="2" transform="rotate({a} {x} {y})" fill="{c}"/>'
                   for x, y, a, c in [(110, 40, 20, "#f6c453"), (250, 40, -30, "#7cc36c"), (330, 170, 40, "#e46b6b"), (60, 170, -20, "#5b93d3"),
                                      (290, 300, 10, "#f48f9b"), (210, 300, -40, "#f6c453"), (350, 300, 30, "#8f7bc4"), (190, 80, 60, "#5b93d3")])
    return shadow(120, 368, 70, 8) + "".join(curls) + popper + conf + sparkle(330, 50, 0.8) + sparkle(60, 250, 0.6, "#f9b7c6")


def maltose_candy():
    """麥芽糖: golden sticky maltose twirled on two wooden sticks, stretching in a gooey string, with a jar of it."""
    jar = (f'<path d="M50 230 H170 V340 Q170 366 144 366 H76 Q50 366 50 340 Z" fill="#fff8ea" {LINE}/>'
           '<path d="M56 260 H164 V340 Q164 360 144 360 H76 Q56 360 56 340 Z" fill="#f2a83a" opacity=".85"/>'
           '<path d="M70 280 V330" stroke="#ffe0a0" stroke-width="8" stroke-linecap="round"/>'
           f'<rect x="42" y="212" width="136" height="26" rx="8" fill="#e8c48c" {THIN}/>'
           f'<path d="M60 232 q20 16 12 34" fill="none" stroke="#f2a83a" stroke-width="10" stroke-linecap="round"/>')
    sticks = (f'<path d="M262 372 L214 120" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M262 372 L214 120" stroke="#e8c48c" stroke-width="7" stroke-linecap="round"/>'
              f'<path d="M270 372 L330 126" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M270 372 L330 126" stroke="#e8c48c" stroke-width="7" stroke-linecap="round"/>')
    goo = (f'<path d="M222 132 C226 176 250 196 272 198 C296 196 318 176 322 136 C300 160 246 160 222 132 Z" fill="#f2a83a" opacity=".85" {THIN}/>'
           f'<path d="M188 120 C184 84 216 66 238 82 C250 104 246 140 226 156 C206 162 190 146 188 120 Z" fill="#f2a83a" {LINE}/>'
           f'<path d="M306 126 C302 92 334 72 356 90 C366 112 360 148 338 160 C318 164 306 150 306 126 Z" fill="#f2a83a" {LINE}/>'
           '<path d="M202 112 q10 -24 30 -16 M196 132 q18 -8 40 0 M320 116 q12 -22 30 -12 M316 138 q18 -8 38 0" fill="none" stroke="#ffe0a0" stroke-width="5" stroke-linecap="round"/>'
           f'<path d="M268 198 q-6 16 4 30 q8 -14 -4 -30 Z" fill="#f2a83a" {THIN}/>'
           '<path d="M244 176 q26 12 52 0" fill="none" stroke="#ffe0a0" stroke-width="4" stroke-linecap="round"/>')
    return shadow(200, 368, 160, 8) + jar + sticks + goo + sparkle(270, 60, 0.8) + sparkle(120, 170, 0.7, "#ffd36b")


def daikon():
    """白蘿蔔: a big long white daikon radish with a pale green top and leafy greens."""
    leaves = (f'<path d="M190 124 C150 90 120 50 130 30 C160 30 180 70 196 116 Z" fill="#7cc36c" {LINE}/>'
              f'<path d="M206 120 C230 70 270 40 290 48 C290 80 250 104 214 126 Z" fill="#8fd07d" {LINE}/>'
              f'<path d="M198 118 C196 70 200 40 210 26 C226 50 216 90 206 120 Z" fill="#6fb35e" {LINE}/>'
              '<path d="M150 50 q20 30 40 66 M270 60 q-30 30 -56 60" fill="none" stroke="#c3e6b4" stroke-width="3"/>')
    root = (f'<path d="M150 140 C150 116 250 116 250 140 C256 220 240 300 210 352 Q200 368 190 352 C160 300 144 220 150 140 Z" fill="#fbfaf2" {LINE}/>'
            '<path d="M152 140 C156 124 244 124 248 140 C250 160 248 176 246 186 C220 176 180 176 154 186 C152 170 150 156 152 140 Z" fill="#d5ecb8"/>'
            f'<path d="M150 140 C150 116 250 116 250 140 C256 220 240 300 210 352 Q200 368 190 352 C160 300 144 220 150 140 Z" fill="none" {LINE}/>'
            '<path d="M170 210 h14 M218 240 h14 M180 280 h12 M206 312 h10" stroke="#e0dccb" stroke-width="4" stroke-linecap="round"/>'
            '<path d="M168 160 q-4 60 10 110" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".9"/>'
            f'<path d="M200 360 q2 10 -4 16" fill="none" {THIN}/>')
    return shadow(200, 372, 70, 8) + leaves + root + face(204, 214, 0.8) + sparkle(90, 200, 0.8) + sparkle(310, 240, 0.7, "#a9dcc8")


def poster():
    """海報: a big poster taped to a wall at its corners, showing a picture of a whale, a sun and squiggle lines instead of words."""
    wall = ('<rect x="20" y="30" width="360" height="340" rx="24" fill="#f3e6d4"/>'
            + "".join(f'<path d="M20 {y} H380" stroke="#e8d6bf" stroke-width="3"/>' for y in (100, 170, 240, 310)))
    paper = (f'<g transform="rotate(-3 200 200)"><rect x="80" y="54" width="240" height="300" rx="6" fill="#ffffff" {LINE}/>'
             '<rect x="98" y="72" width="204" height="170" rx="4" fill="#bfe3fb"/>'
             '<path d="M98 200 Q150 186 200 200 T302 200 V242 H98 Z" fill="#7cbde8"/>'
             '<circle cx="262" cy="110" r="22" fill="#ffd36b"/>'
             f'<path d="M130 196 Q130 150 190 152 Q240 156 236 192 Q252 186 262 170 Q262 196 240 208 Q190 222 150 214 Q130 210 130 196 Z" fill="#5b93d3" {THIN}/>'
             '<circle cx="160" cy="180" r="4" fill="#2a1d16"/>'
             '<path d="M180 150 q-6 -20 4 -26 M186 150 q6 -20 16 -22" fill="none" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round"/>'
             '<path d="M108 262 q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0" fill="none" stroke="#e46b6b" stroke-width="8" stroke-linecap="round"/>'
             '<path d="M108 296 H270 M108 322 H230" stroke="#c9d3de" stroke-width="8" stroke-linecap="round"/>'
             f'<rect x="80" y="54" width="240" height="300" rx="6" fill="none" {LINE}/></g>')
    tape = "".join(f'<rect x="{x - 26}" y="{y - 10}" width="52" height="20" rx="3" transform="rotate({a} {x} {y})" fill="#fff3c4" opacity=".9" {THIN}/>'
                   for x, y, a in [(86, 64, -40), (316, 50, 36), (98, 354, 36), (334, 340, -40)])
    return wall + shadow(200, 366, 130, 6) + paper + tape


def sieve():
    """篩子: a round kitchen sieve with a wire mesh and a handle, white flour falling through into a bowl below."""
    bowl = (f'<path d="M80 290 H320 Q316 350 250 362 H150 Q84 350 80 290 Z" fill="#a9dcc8" {LINE}/>'
            f'<ellipse cx="200" cy="290" rx="120" ry="20" fill="#ffffff" {LINE}/>'
            '<path d="M140 290 q60 -24 120 0" fill="#fbf7ee"/>')
    fall = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#e0d6c4" stroke-width="1.5"/>'
                   for x, y, r in [(150, 200, 4), (170, 226, 5), (196, 210, 4), (218, 240, 5), (240, 206, 4), (184, 256, 4),
                                   (230, 266, 4), (160, 270, 3.5), (206, 280, 4), (250, 236, 3.5), (140, 240, 3.5), (260, 260, 3)])
    handle = (f'<path d="M300 130 L372 92" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
              f'<path d="M300 130 L372 92" stroke="#c99a72" stroke-width="12" stroke-linecap="round"/>')
    mesh = ('<clipPath id="meshclip"><ellipse cx="200" cy="164" rx="104" ry="34"/></clipPath>'
            '<g clip-path="url(#meshclip)"><rect x="90" y="120" width="220" height="90" fill="#e9eef3"/>'
            + "".join(f'<path d="M{x} 120 V210" stroke="#a7b0bd" stroke-width="2"/>' for x in range(96, 310, 10))
            + "".join(f'<path d="M90 {y} H310" stroke="#a7b0bd" stroke-width="2"/>' for y in range(126, 210, 8))
            + '<path d="M120 170 q40 -26 80 -20 q40 -6 80 20 q-80 30 -160 0 Z" fill="#ffffff"/></g>')
    rim = (f'<path d="M96 150 V170 Q96 206 200 206 Q304 206 304 170 V150" fill="#d9a877" {LINE}/>'
           f'<ellipse cx="200" cy="150" rx="104" ry="34" fill="none" stroke="{INK}" stroke-width="16"/>'
           '<ellipse cx="200" cy="150" rx="104" ry="34" fill="none" stroke="#e8c48c" stroke-width="9"/>')
    return (shadow(200, 366, 130, 8) + bowl + fall + handle
            + f'<path d="M96 150 V170 Q96 206 200 206 Q304 206 304 170 V150" fill="#d9a877" {LINE}/>'
            + mesh + rim + sparkle(70, 80, 0.8) + sparkle(330, 220, 0.6, "#ffd36b"))


def lily():
    """百合: two big white trumpet-shaped lily flowers with orange stamens on a green stem with narrow leaves, and a bud."""
    stem = (f'<path d="M200 372 Q206 260 210 176" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
            '<path d="M200 372 Q206 260 210 176" fill="none" stroke="#7cc36c" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M206 236 Q160 210 128 208" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/><path d="M206 236 Q160 210 128 208" fill="none" stroke="#7cc36c" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M210 200 Q250 170 290 176" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><path d="M210 200 Q250 170 290 176" fill="none" stroke="#7cc36c" stroke-width="5" stroke-linecap="round"/>')
    leaves = "".join(f'<path transform="translate(204,{y}) rotate({a})" d="M0 0 Q36 -16 84 -6 Q40 8 0 0 Z" fill="#8fd07d" {THIN}/>'
                     for y, a in [(340, -20), (310, 200), (280, -30), (262, 206)])
    bud = (f'<g transform="translate(292,176) rotate(70)"><path d="M0 0 C-14 -20 -12 -56 0 -70 C12 -56 14 -20 0 0 Z" fill="#eef6e0" {THIN}/>'
           f'<path d="M0 -4 V-60" stroke="#c3e6b4" stroke-width="3"/></g>')
    def flower(x, y, ang, s):
        petals = []
        for pa in (-56, -20, 20, 56):
            petals.append(f'<path transform="rotate({pa})" d="M0 0 C-26 -40 -30 -92 0 -118 C30 -92 26 -40 0 0 Z" fill="#ffffff" {THIN}/>'
                          f'<path transform="rotate({pa})" d="M0 -10 V-92" stroke="#f3e7c8" stroke-width="5"/>'
                          f'<path transform="rotate({pa})" d="M0 -104 q-10 -10 -18 -2" fill="none" stroke="#ffffff" stroke-width="2"/>')
        return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
                + "".join(petals)
                + f'<path d="M-20 8 Q0 44 20 8 Q0 -6 -20 8 Z" fill="#c3e6b4" {THIN}/>'
                + "".join(f'<path d="M0 0 L{dx} -74" stroke="#a7d69a" stroke-width="3"/><ellipse cx="{dx}" cy="-76" rx="5" ry="9" fill="#e8843a"/>' for dx in (-16, -5, 6, 17))
                + '</g>')
    return (shadow(200, 374, 70, 8) + stem + leaves + bud
            + flower(122, 208, -40, 1.05) + flower(216, 170, 10, 1.25)
            + sparkle(330, 80, 0.8) + sparkle(330, 300, 0.6, "#f9b7c6"))

def window_blinds():
    """百葉窗: a window with horizontal slat blinds pulled half way up, blue sky showing below, a pull cord at the side."""
    frame = f'<rect x="56" y="40" width="288" height="314" rx="10" fill="#ffffff" {LINE}/>'
    glass = ('<rect x="76" y="60" width="248" height="274" fill="#bfe3fb"/>'
             '<circle cx="270" cy="290" r="20" fill="#ffe08a"/>'
             '<path d="M100 300 q14 -18 30 -6 q14 -14 28 0 q10 6 0 14 H100 Z" fill="#ffffff"/>'
             f'<path d="M200 60 V334 M76 197 H324" stroke="{INK}" stroke-width="5"/>')
    box = f'<rect x="60" y="44" width="280" height="22" rx="5" fill="#e8dccb" {THIN}/>'
    slats = "".join(f'<rect x="70" y="{y}" width="260" height="16" rx="5" fill="#f6efe2" {THIN}/>'
                    f'<path d="M80 {y + 5} H320" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
                    for y in range(68, 226, 18))
    bottom = f'<rect x="64" y="226" width="272" height="16" rx="5" fill="#d9c7ae" {THIN}/>'
    strings = f'<path d="M120 66 V228 M280 66 V228" stroke="#c9b8a6" stroke-width="2.5"/>'
    cord = (f'<path d="M330 66 V280" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M330 280 l-8 18 h16 Z" fill="#c99a72" {THIN}/>')
    sill = f'<rect x="40" y="350" width="320" height="18" rx="6" fill="#e8dccb" {LINE}/>'
    return shadow(200, 370, 160, 6) + frame + glass + box + slats + strings + bottom + cord + sill + sparkle(40, 120, 0.7)


def department_store():
    """百貨公司: a tall shop building with many floors of windows showing clothes, flags on top, a big glass entrance and shopping bags in front."""
    out = []
    out.append(f'<rect x="70" y="70" width="260" height="276" rx="8" fill="#ffe7d0" {LINE}/>')
    out.append(f'<rect x="60" y="62" width="280" height="22" rx="6" fill="#e46b6b" {LINE}/>')
    for x, c in [(110, "#5b93d3"), (200, "#f6c453"), (290, "#7cc36c")]:
        out.append(f'<path d="M{x} 62 V22" stroke="{INK}" stroke-width="4"/><path d="M{x + 2} 24 l28 8 l-28 10 Z" fill="{c}" {THIN}/>')
    # sign shape with a bag pictogram
    out.append(f'<rect x="150" y="92" width="100" height="36" rx="10" fill="#ffffff" {THIN}/>')
    out.append(f'<path d="M184 104 h32 l4 20 h-40 Z" fill="#f48f9b" {THIN}/><path d="M192 104 q8 -12 16 0" fill="none" {THIN}/>')
    # floors with display windows
    items = ["dress", "shirt", "bag", "shirt", "dress", "bag"]
    k = 0
    for y in (140, 200):
        for x in (88, 162, 236):
            out.append(f'<rect x="{x}" y="{y}" width="76" height="48" rx="5" fill="#bfe3fb" {THIN}/>')
            it = items[k % len(items)]
            cx, cy = x + 38, y + 26
            if it == "dress":
                out.append(f'<path d="M{cx - 8} {cy - 14} h16 l10 28 h-36 Z" fill="#f9b7c6" {THIN}/>')
            elif it == "shirt":
                out.append(f'<path d="M{cx - 10} {cy - 14} h20 l10 8 l-6 6 l-4 -2 v18 h-20 v-18 l-4 2 l-6 -6 Z" fill="#f6c453" {THIN}/>')
            else:
                out.append(f'<path d="M{cx - 14} {cy - 6} h28 l4 22 h-36 Z" fill="#a9dcc8" {THIN}/><path d="M{cx - 7} {cy - 6} q7 -14 14 0" fill="none" {THIN}/>')
            k += 1
    out.append(f'<path d="M70 256 H330" stroke="#e46b6b" stroke-width="8"/>')
    out.append(''.join(f'<path d="M{x} 260 h26 v14 q-13 10 -26 0 Z" fill="{"#e46b6b" if i % 2 == 0 else "#ffffff"}" {THIN}/>' for i, x in enumerate(range(72, 330, 26))))
    out.append(f'<rect x="150" y="282" width="100" height="64" rx="6" fill="#d6ecf8" {LINE}/><path d="M200 282 V346" stroke="{INK}" stroke-width="3.5"/>')
    out.append(f'<rect x="84" y="286" width="50" height="40" rx="4" fill="#bfe3fb" {THIN}/><rect x="266" y="286" width="50" height="40" rx="4" fill="#bfe3fb" {THIN}/>')
    bags = (f'<path d="M36 300 h48 l6 64 h-60 Z" fill="#f48f9b" {LINE}/><path d="M48 300 q12 -22 24 0" fill="none" {THIN}/>'
            f'<path d="M310 310 h48 l6 54 h-60 Z" fill="#8f7bc4" {LINE}/><path d="M322 310 q12 -22 24 0" fill="none" {THIN}/>'
            '<path d="M48 330 l10 10 l16 -18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    return shadow(200, 360, 180, 8) + "".join(out) + bags


def drain_ditch():
    """排水溝: a cut-away view of a roadside drain - a metal grate on top, a concrete channel underneath with water running, rain water flowing in from the road."""
    road = f'<path d="M20 170 H220 L200 232 H20 Z" fill="#9aa2ad" {LINE}/>'
    lane = '<path d="M50 200 H110" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>'
    walk = (f'<path d="M290 150 H380 V232 H270 Z" fill="#e8e1d6" {LINE}/>'
            f'<path d="M290 150 L270 232 M330 150 L316 232" stroke="#cfc6b8" stroke-width="3"/>')
    front = (f'<path d="M20 232 H380 V352 Q380 370 362 370 H38 Q20 370 20 352 Z" fill="#c9c2b8" {LINE}/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="4" fill="#b2a99c"/>' for x, y in [(50, 270), (80, 330), (120, 300), (330, 280), (350, 340), (300, 330)]))
    channel = (f'<path d="M180 232 V320 Q180 344 204 344 H266 Q290 344 290 320 V232 Z" fill="#6b707a" {LINE}/>'
               '<path d="M192 290 H278 V318 Q278 332 264 332 H206 Q192 332 192 318 Z" fill="#7cbde8"/>'
               '<path d="M204 304 q10 -6 20 0 t20 0 t20 0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>')
    grate = (f'<path d="M218 168 H296 L284 232 H196 Z" fill="#7d8394" {LINE}/>'
             + "".join(f'<path d="M{216 + k * 14} 176 L{206 + k * 14} 226" stroke="#3e4250" stroke-width="7" stroke-linecap="round"/>' for k in range(6)))
    flow = ('<path d="M40 184 Q120 186 200 196" fill="none" stroke="#bfe3fb" stroke-width="8" stroke-linecap="round"/>'
            '<path d="M60 216 Q130 214 196 212" fill="none" stroke="#bfe3fb" stroke-width="7" stroke-linecap="round"/>'
            '<path d="M190 188 l12 8 l-14 6" fill="none" stroke="#5b93d3" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
            '<path d="M236 240 v30 M252 240 v36" stroke="#7cbde8" stroke-width="6" stroke-linecap="round" stroke-dasharray="6 8"/>')
    drops = "".join(f'<path d="M{x} {y} q-7 12 0 16 q7 -4 0 -16 Z" fill="#7cbde8"/>' for x, y in [(60, 60), (120, 110), (180, 50), (250, 100), (320, 60), (350, 120), (80, 140)])
    leaf = f'<path d="M130 196 q18 -18 32 0 q-14 14 -32 0 Z" fill="#8fd07d" {THIN}/>'
    return road + lane + walk + front + channel + grate + flow + leaf + drops + shadow(200, 374, 170, 5)

def wheat_ear():
    """麥穗: a bundle of golden wheat ears with long whiskers, tied with a red ribbon."""
    out = [shadow(200, 372, 70, 8)]
    for ang in (-26, -13, 0, 13, 26):
        g = [f'<g transform="translate(200,360) rotate({ang})">',
             f'<path d="M0 0 V-190" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><path d="M0 0 V-190" stroke="#e8c070" stroke-width="5" stroke-linecap="round"/>']
        for j in range(6):
            y = -196 - j * 22
            for side in (-1, 1):
                g.append(f'<g transform="translate({side * 9},{y}) rotate({side * 24})">'
                         f'<path d="M0 0 L{side * 4} -46" stroke="#e8c070" stroke-width="2.5"/>'
                         f'<ellipse cx="0" cy="0" rx="10" ry="16" fill="#f2c25a" {THIN}/></g>')
        g.append(f'<ellipse cx="0" cy="-326" rx="8" ry="14" fill="#f2c25a" {THIN}/><path d="M0 -338 V-370" stroke="#e8c070" stroke-width="2.5"/>')
        g.append('</g>')
        out.append("".join(g))
    out.append(f'<path d="M168 300 Q200 316 232 300 V318 Q200 334 168 318 Z" fill="#e46b6b" {THIN}/>')
    out.append(f'<path d="M200 312 q-34 -20 -40 6 q20 12 40 -6 Z M200 312 q34 -20 40 6 q-20 12 -40 -6 Z" fill="#e8504a" {THIN}/>'
               f'<circle cx="200" cy="312" r="8" fill="#e8504a" {THIN}/>')
    return "".join(out) + sparkle(70, 90, 0.8) + sparkle(330, 120, 0.7, "#ffd36b")


def sun_cake():
    """太陽餅: a flat round flaky pastry with a red stamp in the middle, one cut piece showing its layers and filling, a smiling sun above."""
    sun = (f'<g transform="translate(316,78)">' + "".join(
        f'<path transform="rotate({a})" d="M0 -40 L6 -54 L-6 -54 Z" fill="#f6a623"/>' for a in range(0, 360, 36))
        + f'<circle r="34" fill="#ffd36b" {THIN}/></g>' + face(316, 78, 0.55))
    cake = (f'<ellipse cx="180" cy="270" rx="150" ry="56" fill="#f2d39a" {LINE}/>'
            f'<ellipse cx="180" cy="248" rx="150" ry="56" fill="#fbf1dc" {LINE}/>'
            '<path d="M60 236 q10 -14 26 -4 M100 208 q12 -10 26 -2 M250 210 q14 -8 26 2 M280 250 q14 -6 22 6 M130 286 q12 -6 24 2" '
            'fill="none" stroke="#e8cfa0" stroke-width="4" stroke-linecap="round"/>'
            + "".join(f'<path d="M{x} {y} l6 -3 l2 6 Z" fill="#f6e2b8"/>' for x, y in [(80, 260), (150, 214), (220, 280), (270, 230), (120, 250)]))
    stamp = (f'<circle cx="180" cy="248" r="30" fill="none" stroke="#e8504a" stroke-width="5"/>'
             '<path d="M166 236 H194 M180 226 V270 M166 252 H194 M170 262 L190 262" stroke="#e8504a" stroke-width="5" stroke-linecap="round"/>')
    piece = (f'<g transform="translate(318,318)">'
             f'<path d="M-56 0 L0 -26 L40 -4 L-16 22 Z" fill="#fbf1dc" {LINE}/>'
             f'<path d="M-56 0 L-16 22 L-16 44 L-56 22 Z" fill="#f2d39a" {LINE}/>'
             f'<path d="M-16 22 L40 -4 L40 18 L-16 44 Z" fill="#f2d39a" {LINE}/>'
             '<path d="M-12 30 L36 8" stroke="#e8a85a" stroke-width="7"/>'
             '<path d="M-54 8 L-18 28 M-54 16 L-18 36" stroke="#e8cfa0" stroke-width="2.5"/></g>')
    crumbs = "".join(f'<circle cx="{x}" cy="{y}" r="4" fill="#f6e2b8" stroke="#e8cfa0" stroke-width="1.5"/>' for x, y in [(60, 330), (90, 340), (250, 350)])
    return shadow(190, 336, 170, 10) + sun + cake + stamp + piece + crumbs + sparkle(60, 120, 0.8)


# ---------- ㄟ ----------

def fruit_basket():
    """水果: a basket full of fruit - an apple, a banana, a bunch of grapes, an orange and a pear."""
    back = f'<path d="M60 220 Q200 190 340 220" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/><path d="M60 220 Q200 190 340 220" fill="none" stroke="#d9a877" stroke-width="10" stroke-linecap="round"/>'
    grapes = "".join(f'<circle cx="{x}" cy="{y}" r="17" fill="#9b7bd0" {THIN}/>' for x, y in
                     [(110, 150), (140, 150), (96, 178), (126, 180), (156, 178), (112, 206), (142, 206)])
    grapes += f'<path d="M126 134 q4 -20 16 -24" fill="none" stroke="#7cc36c" stroke-width="6" stroke-linecap="round"/>'
    banana = (f'<path d="M170 110 C220 150 290 150 330 100 C340 110 336 130 322 140 C280 180 210 176 166 130 Z" fill="#f6d55c" {LINE}/>'
              f'<path d="M164 114 l-10 -10" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>')
    pear = (f'<path d="M290 220 C270 210 266 180 282 166 C284 140 310 136 316 160 C336 176 334 212 310 222 Z" fill="#c8de6a" {LINE}/>'
            f'<path d="M300 140 v-14" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    apple = (f'<path d="M200 230 C150 236 150 160 196 170 C206 174 212 174 222 170 C268 160 268 236 218 230 Z" fill="#e8504a" {LINE}/>'
             f'<path d="M208 172 q0 -18 8 -24" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
             f'<path d="M214 156 q16 -12 30 -4 q-14 14 -30 4 Z" fill="#7cc36c" {THIN}/>'
             '<path d="M176 192 q4 -10 14 -12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>')
    orange = (f'<circle cx="262" cy="214" r="34" fill="#f6a623" {LINE}/><circle cx="262" cy="186" r="4" fill="#7cc36c"/>'
              '<path d="M244 204 q4 -10 14 -12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
    basket = (f'<path d="M40 226 H360 L330 350 Q326 362 312 362 H88 Q74 362 70 350 Z" fill="#d9a877" {LINE}/>'
              + "".join(f'<path d="M{50 + j * 4} {250 + j * 26} H{350 - j * 4}" stroke="#c4935f" stroke-width="5"/>' for j in range(4))
              + "".join(f'<path d="M{x} 228 L{x + (200 - x) * 0.1:.0f} 360" stroke="#c4935f" stroke-width="5"/>' for x in range(80, 340, 40))
              + f'<path d="M40 226 H360 L330 350 Q326 362 312 362 H88 Q74 362 70 350 Z" fill="none" {LINE}/>'
              + f'<rect x="32" y="214" width="336" height="24" rx="12" fill="#e8bd86" {LINE}/>')
    return shadow(200, 366, 160, 9) + back + banana + grapes + pear + orange + apple + basket + sparkle(60, 80, 0.8) + sparkle(350, 60, 0.7, "#f9b7c6")


def watercolors():
    """水彩: an open watercolour paint box with round colour pans, a paintbrush dipped in blue, a cup of water and a painted splash."""
    splash = ('<path d="M44 120 q40 -40 80 -10 t80 -6" fill="none" stroke="#f48f9b" stroke-width="16" stroke-linecap="round" opacity=".75"/>'
              '<path d="M50 150 q40 -30 80 -4 t70 -4" fill="none" stroke="#9fd0f2" stroke-width="16" stroke-linecap="round" opacity=".8"/>'
              '<circle cx="216" cy="110" r="9" fill="#f6d55c" opacity=".8"/>')
    box = (f'<rect x="40" y="196" width="280" height="150" rx="16" fill="#ffffff" {LINE}/>'
           f'<path d="M40 196 L60 150 H300 L320 196 Z" fill="#f2f6fb" {LINE}/>')
    cols = ["#e8504a", "#f6a623", "#f6d55c", "#7cc36c", "#3fb5a6", "#5b93d3", "#8f7bc4", "#f48f9b"]
    pans = "".join(f'<rect x="{62 + (i % 4) * 62}" y="{212 + (i // 4) * 64}" width="52" height="52" rx="12" fill="#f4efe8" {THIN}/>'
                   f'<ellipse cx="{88 + (i % 4) * 62}" cy="{238 + (i // 4) * 64}" rx="18" ry="16" fill="{c}"/>'
                   f'<ellipse cx="{82 + (i % 4) * 62}" cy="{232 + (i // 4) * 64}" rx="6" ry="4" fill="#fff" opacity=".6"/>' for i, c in enumerate(cols))
    cup = (f'<path d="M290 120 H370 L362 210 Q360 222 348 222 H312 Q300 222 298 210 Z" fill="#e7f4fb" {LINE}/>'
           '<path d="M294 150 H366 L362 210 Q360 218 348 218 H312 Q300 218 298 210 Z" fill="#9fd0f2" opacity=".8"/>')
    brush = (f'<g transform="translate(250,110) rotate(40)">'
             f'<rect x="-8" y="-130" width="16" height="110" rx="7" fill="#e46b6b" {THIN}/>'
             f'<rect x="-9" y="-24" width="18" height="24" rx="3" fill="#d9dde3" {THIN}/>'
             f'<path d="M-9 0 Q-14 30 0 46 Q14 30 9 0 Z" fill="#5b93d3" {THIN}/></g>')
    return shadow(190, 352, 170, 9) + splash + box + pans + cup + brush + sparkle(330, 280, 0.8) + sparkle(200, 60, 0.6, "#f9b7c6")


ART = {
    "license-plate": license_plate,
    "garbage-truck": garbage_truck,
    "video-camera": video_camera,
    "night-market": night_market,
    "student": student,
    "eyelashes": eyelashes,
    "mrt-train": mrt_train,
    "slope": slope,
    "instruments": instruments,
    "baby-walker": baby_walker,
    "insole": insole,
    "relay-baton": relay_baton,
    "teppanyaki": teppanyaki,
    "human-pyramid": human_pyramid,
    "freckles": freckles,
    "snowfield": snowfield,
    "tandem-bike": tandem_bike,
    "ginger-lily": ginger_lily,
    "wild-boar": wild_boar,
    "spaceship": spaceship,
    "lid": lid,
    "sea-lion": sea_lion,
    "rice-bowl": rice_bowl,
    "kelp": kelp,
    "sea-urchin": sea_urchin,
    "sea-anemone": sea_anemone,
    "streamers": streamers,
    "maltose-candy": maltose_candy,
    "daikon": daikon,
    "poster": poster,
    "sieve": sieve,
    "lily": lily,
    "window-blinds": window_blinds,
    "department-store": department_store,
    "drain-ditch": drain_ditch,
    "wheat-ear": wheat_ear,
    "sun-cake": sun_cake,
    "fruit-basket": fruit_basket,
    "watercolors": watercolors,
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
