#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part v.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_v.py                  # every picture in this part
    python3 scripts/zhuyin_art_v.py crocodile        # one picture
    python3 scripts/zhuyin_art_v.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _eye(x, y, s=1.0):
    return (f'<ellipse cx="{x}" cy="{y}" rx="{7.5 * s}" ry="{9 * s}" fill="{EYE}"/>'
            f'<circle cx="{x + 2.5 * s}" cy="{y - 3.5 * s}" r="{2.8 * s}" fill="#fff"/>')


def _cheek(x, y, s=1.0):
    return f'<ellipse cx="{x}" cy="{y}" rx="{11 * s}" ry="{7 * s}" fill="{BLUSH}" opacity=".75"/>'


def _note(x, y, s=1.0, color="#8fc3ea"):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<ellipse cx="0" cy="0" rx="11" ry="8" transform="rotate(-20)" fill="{color}" {THIN}/>'
            f'<path d="M9 -3 V-44 q14 6 18 20" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/></g>')


def _star(x, y, r, fill="#f6c453", attrs=None):
    pts = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * 0.45
        a = math.radians(-90 + i * 36)
        pts.append(f"{x + rr * math.cos(a):.1f},{y + rr * math.sin(a):.1f}")
    return f'<polygon points="{" ".join(pts)}" fill="{fill}" {attrs or THIN}/>'


# ---------- ㄜ ----------

def crocodile():
    """鱷魚: a long green crocodile from the side, toothy snout, bumpy back, curling tail."""
    G, B = "#7fbf6a", "#d6edb0"
    tail = f'<path d="M296 226 C336 222 356 196 362 160 C372 214 348 268 300 280 Z" fill="{G}" {LINE}/>'
    legs = "".join(f'<path d="M{x - 16} 268 V318 q0 12 12 12 h{30 if i % 2 == 0 else 26} q6 -10 -8 -14 h-2 V268 Z" fill="{G}" {LINE}/>'
                   for i, x in enumerate((140, 176, 252, 284)))
    body = f'<ellipse cx="216" cy="248" rx="104" ry="48" fill="{G}" {LINE}/>'
    belly = f'<path d="M130 266 q86 40 172 0 q-10 26 -86 30 q-76 -4 -86 -30 Z" fill="{B}"/>'
    ridges = "".join(f'<path d="M{x - 11} {y + 4} l11 -18 l11 18 Z" fill="#5fa450" {THIN}/>'
                     for x, y in [(176, 206), (204, 201), (232, 201), (260, 206), (286, 214), (312, 212), (334, 196)])
    snout = (f'<path d="M152 214 C116 206 70 214 46 228 C36 236 40 250 56 252 L150 262 C162 248 162 226 152 214 Z" fill="{G}" {LINE}/>'
             f'<path d="M56 252 L150 262 L150 278 C120 280 70 276 54 266 C46 260 48 254 56 252 Z" fill="{B}" {LINE}/>')
    teeth = "".join(f'<path d="M{x} 254 l5 10 l5 -11 Z" fill="#fff" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/>'
                    for x in (66, 84, 102, 120, 138))
    nose = (f'<circle cx="58" cy="226" r="9" fill="{G}" {THIN}/><ellipse cx="57" cy="224" rx="3" ry="2.4" fill="{EYE}"/>')
    eyeb = f'<path d="M126 214 q4 -34 34 -30 q18 6 12 32 Z" fill="{G}" {LINE}/>' + _eye(150, 204, 1.05) + _cheek(120, 236, 0.9)
    spots = "".join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="6" fill="#6aae58"/>' for x, y in [(200, 232), (240, 240), (270, 228), (222, 258)])
    return (shadow(200, 334, 160, 10) + tail + legs + body + belly + spots + ridges + snout + teeth + nose + eyeb
            + sparkle(80, 120, 0.8) + sparkle(330, 100, 0.7, "#8fc3ea"))


def river():
    """河: a blue river winding from far hills down through green grass banks, with a fish jumping and reeds."""
    sky = '<rect x="20" y="20" width="360" height="360" rx="40" fill="#e3f3fb"/>'
    hills = (f'<path d="M20 150 Q90 80 160 130 Q230 70 300 120 Q350 96 380 118 V380 H20 Z" fill="#a9d98c" {THIN}/>'
             f'<path d="M20 190 Q120 150 220 178 Q300 196 380 170 V380 H20 Z" fill="#8fcc74" {THIN}/>')
    water = (f'<path d="M196 128 C176 160 236 176 206 206 C170 242 104 250 112 300 C118 340 150 366 168 380 '
             f'H292 C254 350 222 330 236 300 C250 268 300 250 286 212 C276 180 230 166 226 128 Z" fill="#6fb8e6" {LINE}/>')
    ripples = "".join(f'<path d="M{x} {y} q12 -8 24 0" fill="none" stroke="#e8f6ff" stroke-width="4" stroke-linecap="round"/>'
                      for x, y in [(204, 160), (192, 226), (146, 292), (200, 330), (236, 262), (170, 356)])
    fish = (f'<g transform="translate(250,236) rotate(-30)">'
            f'<ellipse cx="0" cy="0" rx="26" ry="14" fill="#f6a05a" {THIN}/>'
            f'<path d="M22 0 l18 -12 v24 Z" fill="#f6a05a" {THIN}/>'
            f'<circle cx="-12" cy="-3" r="3.5" fill="{EYE}"/></g>'
            '<path d="M226 262 q-6 -10 2 -18 M276 250 q8 -6 4 -16" fill="none" stroke="#e8f6ff" stroke-width="3" stroke-linecap="round"/>')
    reeds = "".join(f'<path d="M{x} {y} q-4 -40 4 -70" fill="none" stroke="#5c9a45" stroke-width="5" stroke-linecap="round"/>'
                    f'<ellipse cx="{x + 4}" cy="{y - 74}" rx="6" ry="16" fill="#9a6a45" {THIN}/>'
                    for x, y in [(70, 360), (90, 350), (330, 356), (348, 362)])
    grass = "".join(f'<path d="M{x} {y} l6 -16 l6 16" fill="none" stroke="#5c9a45" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
                    for x, y in [(60, 250), (110, 214), (300, 300), (330, 230), (60, 310)])
    sun = '<circle cx="320" cy="64" r="22" fill="#f6c453"/>'
    return sky + sun + hills + water + ripples + fish + reeds + grass + sparkle(80, 90, 0.6)


def beaver():
    """河狸: a round brown beaver with big front teeth and a flat criss-cross tail, holding a gnawed log."""
    tail = (f'<g transform="translate(300,300) rotate(-18)"><ellipse cx="0" cy="0" rx="62" ry="30" fill="#6e5546" {LINE}/>'
            '<path d="M-44 -14 L34 18 M-30 -24 L50 8 M-50 6 L10 26 M-36 20 L38 -22 M-10 26 L54 -6 M-54 -4 L8 -28" '
            'stroke="#584336" stroke-width="3"/></g>')
    body = f'<ellipse cx="196" cy="262" rx="104" ry="94" fill="#b07a4f" {LINE}/>'
    belly = '<ellipse cx="196" cy="282" rx="66" ry="66" fill="#d9a877"/>'
    feet = "".join(f'<ellipse cx="{x}" cy="350" rx="30" ry="14" fill="#8a5d3f" {THIN}/>' for x in (144, 248))
    head = (f'<circle cx="130" cy="96" r="18" fill="#b07a4f" {LINE}/><circle cx="262" cy="96" r="18" fill="#b07a4f" {LINE}/>'
            f'<ellipse cx="196" cy="148" rx="86" ry="74" fill="#b07a4f" {LINE}/>'
            f'<ellipse cx="196" cy="182" rx="44" ry="32" fill="#e8c39a" {THIN}/>'
            f'<ellipse cx="196" cy="164" rx="14" ry="10" fill="#5a4436"/>'
            f'<path d="M184 194 h24 v26 q-12 6 -24 0 Z" fill="#fff" {THIN}/><path d="M196 194 v24" stroke="{INK}" stroke-width="2.5"/>'
            + _eye(160, 136) + _eye(232, 136) + _cheek(140, 166) + _cheek(252, 166))
    log = (f'<g transform="translate(196,262) rotate(-8)">'
           f'<path d="M-92 -24 H70 V24 H-92 Z" fill="#d9a877" {LINE}/>'
           f'<path d="M-40 -24 q-10 24 0 48 q12 -24 0 -48 Z" fill="#f3d9b5" {THIN}/>'
           f'<ellipse cx="72" cy="0" rx="14" ry="24" fill="#f3d9b5" {LINE}/>'
           f'<ellipse cx="72" cy="0" rx="6" ry="11" fill="none" stroke="#c4935f" stroke-width="3"/>'
           f'<ellipse cx="-92" cy="0" rx="14" ry="24" fill="#f3d9b5" {LINE}/>'
           '<path d="M-70 -10 h30 M-4 8 h40" stroke="#b78855" stroke-width="3" stroke-linecap="round"/></g>')
    paws = "".join(f'<ellipse cx="{x}" cy="{y}" rx="20" ry="16" fill="#8a5d3f" {THIN}/>' for x, y in [(128, 268), (250, 252)])
    chips = "".join(f'<path d="M{x} {y} l12 -4 l-4 10 Z" fill="#f3d9b5" {THIN}/>' for x, y in [(60, 330), (80, 350), (340, 220)])
    return shadow(210, 356, 150, 10) + tail + body + belly + feet + log + paws + head + chips


def cocoa():
    """可可: a pink mug of brown hot cocoa with marshmallows and steam, beside a chocolate bar and cocoa beans."""
    steam = "".join(f'<path d="M{x} 106 q-14 -20 0 -40 q14 -20 0 -40" fill="none" stroke="#e0cfc0" stroke-width="7" stroke-linecap="round"/>'
                    for x in (150, 190, 230))
    handle = f'<path d="M282 180 q60 -6 56 54 q-4 52 -64 44" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>' \
             f'<path d="M282 180 q60 -6 56 54 q-4 52 -64 44" fill="none" stroke="#f7a8b8" stroke-width="22" stroke-linecap="round"/>'
    mug = f'<path d="M96 140 H290 L276 320 q-2 22 -24 22 H134 q-22 0 -24 -22 Z" fill="#f7a8b8" {LINE}/>'
    drink = f'<ellipse cx="193" cy="142" rx="97" ry="24" fill="#8a5233" {LINE}/>'
    mallows = "".join(f'<rect x="{x}" y="{y}" width="28" height="22" rx="7" fill="{c}" {THIN} transform="rotate({r} {x + 14} {y + 11})"/>'
                      for x, y, c, r in [(140, 124, "#fff", -12), (176, 132, "#ffd6e2", 8), (212, 122, "#fff", 14), (236, 136, "#fff", -6)])
    deco = (f'<path d="M126 230 q20 -18 40 0 q-20 26 -40 0 Z M206 214 q20 -18 40 0 q-20 26 -40 0 Z" fill="#fff" opacity=".7"/>'
            '<path d="M118 172 V300" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>')
    bar = (f'<g transform="translate(70,330) rotate(-12)"><rect x="-40" y="-26" width="80" height="52" rx="6" fill="#7a4a2e" {LINE}/>'
           '<path d="M-14 -26 v52 M14 -26 v52 M-40 0 h80" stroke="#5e3722" stroke-width="3"/></g>')
    beans = "".join(f'<g transform="translate({x},{y}) rotate({r})"><ellipse rx="20" ry="12" fill="#a0603a" {THIN}/>'
                    f'<path d="M-14 0 q14 -6 28 0" fill="none" stroke="#7a4a2e" stroke-width="2.5"/></g>'
                    for x, y, r in [(330, 340, 20), (360, 314, -30)])
    return (shadow(196, 346, 120, 9) + steam + handle + mug + deco + drink + mallows + face(193, 250, 1.0) + bar + beans
            + sparkle(60, 90, 0.8) + sparkle(340, 110, 0.7, "#f9b7c6"))


def goose_feather():
    """鵝毛: a big fluffy white goose feather floating, with the white goose who lost it looking up."""
    feather = ('<g transform="translate(176,170) rotate(-34)">'
               f'<path d="M0 -150 C60 -120 72 -40 60 40 C54 80 30 110 0 126 C-30 110 -54 80 -60 40 C-72 -40 -60 -120 0 -150 Z" fill="#ffffff" {LINE}/>'
               f'<path d="M-30 -60 l-24 10 M30 -60 l24 10 M-40 0 l-26 12 M40 0 l26 12" fill="none" stroke="#d7dfe8" stroke-width="4" stroke-linecap="round"/>'
               f'<path d="M0 -140 V170" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
               '<path d="M0 -120 V120" stroke="#eef3f8" stroke-width="2"/>'
               + "".join(f'<path d="M{s * 6} {y} C{s * 20} {y + 30} {s * 34} {y + 40} {s * 48} {y + 40}" fill="none" stroke="#e1e8f0" stroke-width="3" stroke-linecap="round"/>'
                         for y in (-90, -50, -10, 30, 70) for s in (-1, 1))
               + '</g>')
    fluff = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity=".9"/>' for x, y, r in [(270, 90, 7), (290, 120, 5)])
    goose = ('<g transform="translate(296,286)">'
             f'<path d="M-62 60 C-72 20 -40 -6 0 0 C10 -10 6 -40 -2 -60 C-8 -86 24 -96 34 -72 C40 -54 30 -20 40 10 C60 40 50 70 30 76 H-40 Z" fill="#ffffff" {LINE}/>'
             f'<path d="M30 -80 l26 8 l-24 10 Z" fill="#f59a3c" {THIN}/>'
             f'<circle cx="34" cy="-73" r="8" fill="#f59a3c" {THIN}/>'
             f'<path d="M-40 30 q30 -14 60 10" fill="none" {THIN}/>'
             + _eye(16, -76, 0.8) + _cheek(10, -58, 0.7) + '</g>')
    return (shadow(270, 364, 90, 8) + feather + goose + fluff + sparkle(70, 300, 0.8, "#8fc3ea") + sparkle(340, 60, 0.7))


def checkered():
    """格子: a big square of red-and-white checks (gingham), a smaller blue checked square on top."""
    def checks(x, y, n, size, c1, c2, rot):
        cells = []
        for i in range(n):
            for j in range(n):
                c = c1 if (i + j) % 2 == 0 else c2
                cells.append(f'<rect x="{x + i * size}" y="{y + j * size}" width="{size}" height="{size}" fill="{c}"/>')
        grid = "".join(f'<path d="M{x + k * size} {y} V{y + n * size} M{x} {y + k * size} H{x + n * size}" stroke="{INK}" stroke-width="2" opacity=".35"/>'
                       for k in range(1, n))
        cx, cy = x + n * size / 2, y + n * size / 2
        return (f'<g transform="rotate({rot} {cx} {cy})">' + "".join(cells) + grid
                + f'<rect x="{x}" y="{y}" width="{n * size}" height="{n * size}" rx="6" fill="none" {LINE}/></g>')
    return (shadow(200, 366, 150, 9) + checks(46, 50, 5, 50, "#e8504a", "#fff5ee", -6)
            + checks(176, 186, 4, 42, "#6aa9dc", "#f2f9ff", 8)
            + sparkle(352, 70, 0.8) + sparkle(54, 340, 0.7, "#f9b7c6"))


def singer():
    """歌手: a singer on stage singing into a microphone, star shirt, music notes, spotlight."""
    spot = '<path d="M150 20 L250 20 L340 360 H60 Z" fill="#fff3a8" opacity=".5"/>'
    stage = f'<rect x="40" y="330" width="320" height="34" rx="8" fill="#c97b5a" {LINE}/>'
    body = (f'<path d="M120 334 C120 260 150 232 200 232 C250 232 280 260 280 334 Z" fill="#a98ee0" {LINE}/>'
            + _star(200, 286, 26, "#f6c453"))
    neck = f'<rect x="186" y="206" width="28" height="34" fill="{SKIN}" {THIN}/>'
    head = f'<circle cx="200" cy="150" r="66" fill="{SKIN}" {LINE}/>'
    hair = (f'<path d="M132 156 C120 80 170 64 200 66 C246 64 284 90 270 160 C256 124 238 110 220 104 '
            f'C200 120 168 124 150 112 C140 126 136 140 132 156 Z" fill="#e46b6b" {LINE}/>')
    eyes = (f'<path d="M160 148 q10 -10 20 0 M220 148 q10 -10 20 0" fill="none" stroke="{EYE}" stroke-width="5" stroke-linecap="round"/>'
            + _cheek(156, 172) + _cheek(244, 172))
    mouth = f'<ellipse cx="200" cy="182" rx="13" ry="15" fill="#e97a7a" stroke="{EYE}" stroke-width="3.5"/>'
    arm = f'<path d="M262 270 C300 252 288 222 244 214" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>' \
          f'<path d="M262 270 C300 252 288 222 244 214" fill="none" stroke="#a98ee0" stroke-width="20" stroke-linecap="round"/>'
    mic = (f'<g transform="translate(232,206) rotate(-40)"><rect x="-8" y="0" width="16" height="56" rx="6" fill="#5f6475" {THIN}/>'
           f'<circle cx="0" cy="-8" r="16" fill="#c9cdd8" {THIN}/>'
           '<path d="M-10 -12 h20 M-12 -4 h24" stroke="#8a8fa0" stroke-width="2"/></g>')
    hand = f'<circle cx="244" cy="222" r="14" fill="{SKIN}" {THIN}/>'
    return (spot + stage + body + neck + head + hair + eyes + mouth + arm + mic + hand
            + _note(70, 140, 1.1, "#f48f9b") + _note(320, 110, 1.0, "#8fc3ea") + _note(330, 230, 0.8, "#f6c453")
            + sparkle(80, 260, 0.7))


# ---------- ㄝ ----------

def safety_pin():
    """別針: one big shiny safety pin, closed, with its round spring coil and its clasp."""
    def wire(d, c):
        return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>'
                f'<path d="{d}" fill="none" stroke="{c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>')
    g = ('<g transform="translate(200,206) rotate(-35)">'
         + wire("M-136 34 L130 10", "#c4ccd8")
         + wire("M-136 -16 A26 26 0 1 0 -136 34", "#d3dbe6")
         + wire("M-136 -16 L130 -16", "#dfe6ee")
         + f'<path d="M100 -36 H146 q30 0 30 26 V10 q0 24 -30 24 H100 V18 H140 q14 0 14 -10 V-10 q0 -10 -14 -10 H100 Z" fill="#d3dbe6" {LINE}/>'
         + '<path d="M110 -26 H146" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>'
         + '<path d="M-100 -18 H60" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>'
         + '</g>')
    return shadow(200, 334, 150, 9) + g + sparkle(110, 110, 1.0) + sparkle(300, 300, 0.8, "#8fc3ea")


def extinguisher():
    """滅火器: a red fire extinguisher with a black handle, a round gauge and a black hose."""
    hose = (f'<path d="M226 92 C300 100 320 160 300 240" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
            f'<path d="M226 92 C300 100 320 160 300 240" fill="none" stroke="#4a4047" stroke-width="13" stroke-linecap="round"/>'
            f'<path d="M286 236 h28 l6 44 h-40 Z" fill="#4a4047" {THIN}/>')
    body = f'<path d="M136 140 q0 -34 64 -34 q64 0 64 34 V336 q0 16 -16 16 H152 q-16 0 -16 -16 Z" fill="#e8504a" {LINE}/>'
    shine = '<path d="M156 160 V320" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".5"/>'
    label = f'<rect x="160" y="210" width="80" height="80" rx="10" fill="#fff5ee" {THIN}/>' \
            '<path d="M200 226 q-22 26 -10 46 q8 12 20 0 q14 -16 -10 -46 Z" fill="#f6a33c"/>' \
            '<path d="M200 248 q-8 12 -2 20 q6 4 8 -4 q2 -8 -6 -16 Z" fill="#ffd36b"/>'
    neck = f'<rect x="182" y="76" width="36" height="34" rx="4" fill="#5f6475" {THIN}/>'
    handle = (f'<path d="M150 70 H240 q8 0 6 10 l-4 6 H160 Z" fill="#4a4047" {THIN}/>'
              f'<path d="M168 60 L244 46 q10 0 6 10 L176 76 Z" fill="#4a4047" {THIN}/>')
    gauge = (f'<circle cx="132" cy="96" r="20" fill="#ffffff" {THIN}/><path d="M152 96 H182" {THIN}/>'
             '<path d="M132 96 L140 86" stroke="#e8504a" stroke-width="3" stroke-linecap="round"/>'
             '<path d="M118 100 A16 16 0 0 1 128 82" stroke="#7cc36c" stroke-width="4" fill="none"/>')
    pin = f'<circle cx="214" cy="64" r="8" fill="none" stroke="#f6c453" stroke-width="4"/>'
    return (shadow(210, 356, 100, 9) + body + shine + label + neck + handle + gauge + pin + hose
            + sparkle(70, 220, 0.8) + sparkle(340, 330, 0.6, "#f9b7c6"))


def saucer():
    """碟子: a small round dish with a blue flower rim, seen from above, on top of a short stack of small dishes."""
    stack = ""
    for i, y in enumerate((336, 316, 296)):
        stack += f'<path d="M80 {y} q120 34 240 0 l-14 16 q-106 24 -212 0 Z" fill="#ffffff" {THIN}/>' \
                 f'<path d="M86 {y + 3} q114 30 228 0" fill="none" stroke="#8fc3ea" stroke-width="4"/>'
    top = (f'<ellipse cx="200" cy="200" rx="148" ry="104" fill="#ffffff" {LINE}/>'
           f'<ellipse cx="200" cy="200" rx="100" ry="66" fill="#f4f8fc" stroke="#c9d9ea" stroke-width="3"/>')
    flowers = ""
    for k in range(10):
        a = math.radians(k * 36)
        x, y = 200 + 124 * math.cos(a), 200 + 85 * math.sin(a)
        flowers += "".join(f'<circle cx="{x + 7 * math.cos(math.radians(b)):.1f}" cy="{y + 6 * math.sin(math.radians(b)):.1f}" r="5" fill="#6aa9dc"/>'
                           for b in range(0, 360, 72)) + f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3" fill="#f6c453"/>'
    shine = '<path d="M140 168 q20 -16 46 -18" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'
    return (shadow(200, 360, 140, 9) + stack + top + flowers + shine
            + sparkle(70, 80, 0.8) + sparkle(338, 70, 0.7, "#f9b7c6"))


def tweezers():
    """鑷子: shiny metal tweezers pinching a tiny red bead, more beads on a little tray."""
    tw = ('<g transform="translate(206,196) rotate(40)">'
          f'<path d="M-30 -160 H-2 C-14 -40 -10 60 -1 122 q-6 8 -12 0 C-40 50 -46 -40 -30 -160 Z" fill="#dfe6ee" {LINE}/>'
          f'<path d="M30 -160 H2 C14 -40 10 60 1 122 q6 8 12 0 C40 50 46 -40 30 -160 Z" fill="#c4ccd8" {LINE}/>'
          f'<path d="M-28 -178 h56 v22 q-28 10 -56 0 Z" fill="#9aa3b2" {LINE}/>'
          '<path d="M-26 -120 Q-32 -20 -24 50" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>'
          '<path d="M-30 20 h-8 M-32 0 h-8 M30 20 h8 M32 0 h8" stroke="#8a93a2" stroke-width="3"/>'
          '</g>')
    bead = f'<circle cx="118" cy="302" r="15" fill="#e8504a" {THIN}/><circle cx="114" cy="298" r="4" fill="#fff" opacity=".8"/>'
    tray = (f'<ellipse cx="300" cy="320" rx="70" ry="30" fill="#fff5ee" {LINE}/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="11" fill="{c}" {THIN}/>'
                      for x, y, c in [(272, 316, "#8fc3ea"), (300, 324, "#f6c453"), (328, 312, "#7cc36c"), (300, 306, "#f48f9b")]))
    return shadow(200, 352, 150, 9) + tray + tw + bead + sparkle(80, 90, 0.8) + sparkle(330, 80, 0.6, "#8fc3ea")


def picnic():
    """野餐: a striped blanket on the grass with a picnic basket, sandwiches, an apple and juice, under a tree."""
    grass = f'<path d="M20 230 Q200 200 380 230 V370 H20 Z" fill="#bfe3a5" opacity=".7"/>'
    tree = (f'<rect x="300" y="120" width="26" height="120" rx="8" fill="#b07a4f" {THIN}/>'
            f'<circle cx="312" cy="100" r="58" fill="#8fd07d" {LINE}/><circle cx="276" cy="130" r="30" fill="#8fd07d" {THIN}/>')
    blanket = f'<path d="M80 236 H320 L370 352 H30 Z" fill="#fff5ee" {LINE}/>'
    stripes = "".join(f'<path d="M{80 + i * 40} 236 L{30 + i * 56.7:.0f} 352" stroke="#6aa9dc" stroke-width="13"/>' for i in range(1, 6, 2))
    hstripes = '<path d="M64 274 H336 M48 314 H352" stroke="#6aa9dc" stroke-width="10" opacity=".55"/>'
    bline = f'<path d="M80 236 H320 L370 352 H30 Z" fill="none" {LINE}/>'
    basket = (f'<path d="M110 180 q46 -70 92 0" fill="none" stroke="{INK}" stroke-width="14"/>'
              f'<path d="M110 180 q46 -70 92 0" fill="none" stroke="#d9a877" stroke-width="7"/>'
              f'<path d="M96 180 H216 L204 266 H108 Z" fill="#e8b86d" {LINE}/>'
              '<path d="M102 206 H210 M106 232 H206" stroke="#c4935f" stroke-width="4"/>'
              '<path d="M130 180 v86 M156 180 v86 M182 180 v86" stroke="#c4935f" stroke-width="4"/>'
              f'<path d="M94 176 q60 -16 124 0 l-6 14 q-56 -10 -112 0 Z" fill="#e8504a" {THIN}/>')
    sand = (f'<path d="M232 320 L300 320 L266 270 Z" fill="#f7e2b5" {LINE}/>'
            '<path d="M240 312 L292 312" stroke="#7cc36c" stroke-width="5"/>')
    apple = (f'<circle cx="80" cy="312" r="22" fill="#e8504a" {THIN}/>'
             f'<path d="M80 290 q2 -10 8 -14" fill="none" stroke="{INK}" stroke-width="3"/>'
             '<path d="M86 282 q12 -8 16 2 q-10 6 -16 -2 Z" fill="#7cc36c"/>')
    juice = (f'<path d="M232 222 h34 l-4 52 h-26 Z" fill="#ffb347" {THIN}/>'
             f'<path d="M256 222 l10 -28" stroke="#e46b6b" stroke-width="5" stroke-linecap="round"/>')
    return (shadow(200, 360, 170, 8) + grass + tree + blanket + stripes + hstripes + bline + juice + basket + sand + apple
            + sparkle(60, 80, 0.8) + sparkle(200, 70, 0.6, "#f9b7c6"))


def railway():
    """鐵軌: two railway tracks on wooden sleepers running away into the distance between green hills."""
    sky_hills = (f'<path d="M30 170 Q110 110 190 160 Q270 104 370 160 V190 H30 Z" fill="#9fd88a" {THIN}/>')
    ground = f'<path d="M30 186 H370 V360 H30 Z" fill="#cfeab0" opacity=".8"/>'
    ballast = f'<path d="M180 180 H220 L340 360 H60 Z" fill="#d8cbbb" {THIN}/>'
    sleepers = ""
    ys = [190, 202, 217, 236, 260, 290, 328]
    for y in ys:
        t = (y - 180) / 180
        half = 16 + t * 150
        th = 3 + t * 14
        sleepers += f'<rect x="{200 - half:.0f}" y="{y - th / 2:.0f}" width="{2 * half:.0f}" height="{th:.0f}" rx="3" fill="#a8744a" {THIN}/>'
    rails = ""
    for side in (-1, 1):
        d = f'M{200 + side * 8} 182 L{200 + side * 110} 362'
        rails += (f'<path d="{d}" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
                  f'<path d="{d}" stroke="#c4ccd8" stroke-width="7" stroke-linecap="round"/>')
    sun = f'<circle cx="320" cy="78" r="30" fill="#ffd36b" {THIN}/>'
    return (sun + sky_hills + ground + ballast + sleepers + rails + sparkle(80, 80, 0.8)
            + "".join(f'<path d="M{x} 340 q4 -14 8 0 q4 -14 8 0" fill="none" stroke="#7cc36c" stroke-width="4" stroke-linecap="round"/>'
                      for x in (40, 350)))


def softshell_turtle():
    """鱉: a flat, round, olive softshell turtle seen from above, with a long neck and a pointy tube nose."""
    O, L2 = "#9aa864", "#c7cf8e"
    legs = "".join(f'<g transform="translate({x},{y}) rotate({r})"><path d="M0 0 q-10 30 0 46 q18 6 26 -6 q-6 -24 -26 -40 Z" fill="{L2}" {LINE}/>'
                   f'<path d="M6 38 l2 10 M14 36 l4 8" stroke="{INK}" stroke-width="3" stroke-linecap="round"/></g>'
                   for x, y, r in [(110, 160, 140), (290, 160, -140), (120, 300, 40), (280, 300, -40)])
    tail = f'<path d="M190 328 L200 362 L210 328 Z" fill="{L2}" {THIN}/>'
    skirt = f'<ellipse cx="200" cy="236" rx="122" ry="108" fill="{L2}" {LINE}/>'
    shell = f'<ellipse cx="200" cy="232" rx="98" ry="86" fill="{O}" {THIN}/>'
    spots = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#7f8c4c"/>'
                    for x, y, r in [(170, 200, 9), (226, 196, 7), (200, 250, 10), (152, 258, 6), (244, 262, 8), (200, 170, 6)])
    neck = f'<path d="M180 140 C178 110 184 92 200 90 C216 92 222 110 220 140 Z" fill="{L2}" {LINE}/>'
    head = (f'<path d="M200 30 C226 30 234 60 230 86 C226 104 174 104 170 86 C166 60 174 30 200 30 Z" fill="{L2}" {LINE}/>'
            f'<path d="M192 34 V14 q8 -6 16 0 V34" fill="{L2}" {THIN}/>'
            '<circle cx="196" cy="16" r="2" fill="#5a4436"/><circle cx="204" cy="16" r="2" fill="#5a4436"/>'
            + _eye(184, 60, 0.7) + _eye(216, 60, 0.7))
    return (shadow(200, 352, 130, 10) + legs + tail + skirt + shell + spots + neck + head
            + sparkle(70, 70, 0.8) + sparkle(340, 70, 0.6, "#8fc3ea"))


def snowflake():
    """雪花: one big pale-blue six-armed snowflake with little branches, and tiny flakes around."""
    arm = (f'<path d="M0 0 V-150 M0 -60 l-34 -30 M0 -60 l34 -30 M0 -104 l-24 -22 M0 -104 l24 -22 M0 -30 l-18 -10 M0 -30 l18 -10"/>')
    g = "".join(f'<g transform="translate(200,200) rotate({a})">' + arm + '</g>' for a in range(0, 360, 60))
    out = (f'<g fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round">{g}</g>'
           f'<g fill="none" stroke="#bfe3fb" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">{g}</g>')
    hexc = f'<circle cx="200" cy="200" r="26" fill="#e3f3ff" {LINE}/>'
    tips = "".join(f'<circle cx="{200 + 150 * math.sin(math.radians(a)):.1f}" cy="{200 - 150 * math.cos(math.radians(a)):.1f}" r="9" fill="#e3f3ff" {THIN}/>'
                   for a in range(0, 360, 60))
    small = "".join(f'<g transform="translate({x},{y})">' + "".join(
        f'<path d="M0 0 L{9 * math.sin(math.radians(a)):.1f} {-9 * math.cos(math.radians(a)):.1f}" stroke="#8fc3ea" stroke-width="4" stroke-linecap="round"/>'
        for a in range(0, 360, 60)) + '</g>' for x, y in [(60, 60), (346, 330), (340, 70), (56, 336)])
    return out + hexc + tips + small + face(200, 196, 0.5) + sparkle(110, 330, 0.6, "#8fc3ea")


def boots():
    """靴子: a pair of tall brown winter boots with fluffy cream fur at the top."""
    def boot(x, flip):
        s = -1 if flip else 1
        return (f'<g transform="translate({x},0) scale({s},1)">'
                f'<path d="M-46 96 H34 V250 q0 14 14 20 l40 16 q20 10 20 30 V346 H-50 V96 Z" fill="#b07a4f" {LINE}/>'
                f'<path d="M-50 330 H108 V346 H-50 Z" fill="#6e4a32" {THIN}/>'
                f'<path d="M-30 120 V300" stroke="#c99269" stroke-width="9" stroke-linecap="round"/>'
                f'<path d="M-56 100 q8 -28 30 -16 q14 -22 34 -4 q18 -18 34 2 q16 -10 18 18 q-4 18 -22 12 q-18 14 -34 2 q-18 12 -32 0 q-22 10 -28 -14 Z" fill="#fff5dc" {LINE}/>'
                f'<path d="M34 200 q-30 6 -34 30 M34 230 q-24 4 -30 24" fill="none" stroke="#8a5d3f" stroke-width="4" stroke-linecap="round"/>'
                '</g>')
    return (shadow(200, 352, 170, 10) + boot(110, True) + boot(286, False)
            + sparkle(200, 70, 0.9) + sparkle(200, 200, 0.6, "#8fc3ea"))


def sled():
    """雪橇: a red wooden sled with curly runners and a pull rope, on the snow."""
    snow = f'<path d="M20 330 Q120 300 200 320 Q300 340 380 316 V372 H20 Z" fill="#eef7ff" {THIN}/>'
    runners = ""
    for dy in (0, 28):
        runners += (f'<path d="M80 {300 + dy} H300 C346 {300 + dy} 356 {256 + dy} 334 {244 + dy} C318 {236 + dy} 306 {254 + dy} 320 {262 + dy}" '
                    f'fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
                    f'<path d="M80 {300 + dy} H300 C346 {300 + dy} 356 {256 + dy} 334 {244 + dy} C318 {236 + dy} 306 {254 + dy} 320 {262 + dy}" '
                    f'fill="none" stroke="#c4ccd8" stroke-width="7" stroke-linecap="round"/>')
    posts = "".join(f'<path d="M{x} 300 V252" stroke="{INK}" stroke-width="14"/><path d="M{x} 300 V252" stroke="#a8744a" stroke-width="7"/>'
                    for x in (110, 170, 230))
    seat = f'<path d="M60 206 H280 q30 0 30 28 V256 H60 q-14 0 -14 -14 V220 q0 -14 14 -14 Z" fill="#e8504a" {LINE}/>'
    slats = '<path d="M60 230 H300" stroke="#c43c38" stroke-width="5"/>'
    shine = '<path d="M72 218 H200" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>'
    rope = (f'<path d="M306 236 C360 210 370 160 330 130" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
            f'<path d="M306 236 C360 210 370 160 330 130" fill="none" stroke="#f6c453" stroke-width="6" stroke-linecap="round"/>')
    flakes = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#bfe3fb" stroke-width="2"/>'
                     for x, y, r in [(60, 80, 8), (130, 130, 6), (220, 70, 7), (280, 150, 5), (90, 170, 5)])
    return snow + flakes + shadow(200, 340, 150, 8) + runners + posts + seat + slats + shine + rope + sparkle(350, 60, 0.7, "#8fc3ea")


# ---------- ㄞ ----------

def astronaut():
    """太空人: an astronaut in a white space suit and round helmet, floating among stars with a ringed planet."""
    planet = (f'<circle cx="320" cy="84" r="34" fill="#f6a35c" {LINE}/>'
              f'<ellipse cx="320" cy="84" rx="56" ry="14" fill="none" stroke="{INK}" stroke-width="9" transform="rotate(-20 320 84)"/>'
              f'<ellipse cx="320" cy="84" rx="56" ry="14" fill="none" stroke="#ffd36b" stroke-width="4" transform="rotate(-20 320 84)"/>')
    pack = f'<rect x="112" y="190" width="176" height="130" rx="22" fill="#c9cdd8" {LINE}/>'
    legs = "".join(f'<path d="M{x - 26} 290 V346 q0 12 12 12 h28 q12 0 12 -12 V290 Z" fill="#ffffff" {LINE}/>'
                   f'<rect x="{x - 28}" y="334" width="56" height="20" rx="8" fill="#8fc3ea" {THIN}/>' for x in (166, 234))
    body = f'<rect x="132" y="200" width="136" height="110" rx="34" fill="#ffffff" {LINE}/>'
    panel = (f'<rect x="168" y="228" width="64" height="42" rx="8" fill="#e3f3ff" {THIN}/>'
             '<circle cx="184" cy="249" r="7" fill="#e8504a"/><circle cx="204" cy="249" r="7" fill="#f6c453"/><circle cx="222" cy="249" r="5" fill="#7cc36c"/>')
    arms = (f'<path d="M140 222 C100 214 84 190 82 160" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/>'
            f'<path d="M140 222 C100 214 84 190 82 160" fill="none" stroke="#ffffff" stroke-width="29" stroke-linecap="round"/>'
            f'<path d="M260 222 C300 232 316 250 322 280" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/>'
            f'<path d="M260 222 C300 232 316 250 322 280" fill="none" stroke="#ffffff" stroke-width="29" stroke-linecap="round"/>'
            f'<circle cx="80" cy="150" r="20" fill="#8fc3ea" {LINE}/><circle cx="324" cy="290" r="20" fill="#8fc3ea" {LINE}/>')
    helmet = (f'<circle cx="200" cy="140" r="84" fill="#ffffff" {LINE}/>'
              f'<rect x="130" y="92" width="140" height="104" rx="50" fill="#3f5677" {LINE}/>'
              f'<rect x="146" y="106" width="108" height="78" rx="38" fill="{SKIN}"/>'
              + face(200, 140, 0.9) +
              '<path d="M146 118 q10 -14 26 -14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>'
              f'<rect x="190" y="44" width="20" height="16" rx="4" fill="#c9cdd8" {THIN}/>')
    stars = _star(60, 70, 16) + _star(70, 290, 12, "#fff3a8") + _star(350, 200, 12)
    return stars + planet + pack + legs + body + panel + arms + helmet + sparkle(270, 40, 0.6)


def whiteboard():
    """白板: a white board on a stand with wheels, colourful marker doodles and markers on the tray."""
    legs = (f'<path d="M110 300 L80 352 M290 300 L320 352" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
            f'<path d="M110 300 L80 352 M290 300 L320 352" stroke="#c9cdd8" stroke-width="7" stroke-linecap="round"/>'
            + "".join(f'<circle cx="{x}" cy="356" r="9" fill="#5f6475" {THIN}/>' for x in (80, 320)))
    board = (f'<rect x="40" y="56" width="320" height="236" rx="12" fill="#c9cdd8" {LINE}/>'
             f'<rect x="54" y="70" width="292" height="208" rx="6" fill="#ffffff" {THIN}/>'
             '<path d="M300 84 L330 114 M310 84 L330 104" stroke="#e3ecf5" stroke-width="6" stroke-linecap="round"/>')
    doodles = ('<path d="M84 180 L124 140 L164 180 V236 H84 Z" fill="none" stroke="#4f86c6" stroke-width="6" stroke-linejoin="round"/>'
               '<path d="M112 236 V206 h24 v30" fill="none" stroke="#4f86c6" stroke-width="6" stroke-linejoin="round"/>'
               '<circle cx="230" cy="122" r="22" fill="none" stroke="#f59a3c" stroke-width="6"/>'
               + "".join(f'<path d="M{230 + 30 * math.cos(math.radians(a)):.0f} {122 + 30 * math.sin(math.radians(a)):.0f} l{10 * math.cos(math.radians(a)):.0f} {10 * math.sin(math.radians(a)):.0f}" stroke="#f59a3c" stroke-width="5" stroke-linecap="round"/>'
                         for a in range(0, 360, 45))
               + '<path d="M266 228 q-20 -22 -34 -6 q-10 16 34 40 q44 -24 34 -40 q-14 -16 -34 6 Z" fill="none" stroke="#e8504a" stroke-width="6" stroke-linejoin="round"/>'
               '<path d="M190 200 q14 -16 28 0 t28 0" fill="none" stroke="#56b36a" stroke-width="6" stroke-linecap="round"/>')
    tray = f'<rect x="90" y="288" width="220" height="14" rx="5" fill="#b9c2cf" {THIN}/>'
    markers = "".join(f'<rect x="{x}" y="276" width="44" height="12" rx="5" fill="#ffffff" {THIN}/><rect x="{x}" y="276" width="14" height="12" rx="4" fill="{c}" {THIN}/>'
                      for x, c in [(110, "#4f86c6"), (170, "#e8504a"), (230, "#56b36a")])
    return shadow(200, 362, 150, 7) + legs + board + doodles + tray + markers + sparkle(370, 40, 0.6)


def passion_fruit():
    """百香果: a whole wrinkly purple passion fruit and a cut half full of yellow pulp and black seeds."""
    whole = (f'<circle cx="130" cy="170" r="92" fill="#7d4a8f" {LINE}/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="3.5" fill="#a678b5"/>' for x, y in [(100, 130), (150, 120), (90, 190), (170, 200), (130, 230), (120, 160), (180, 150)])
             + '<ellipse cx="94" cy="130" rx="18" ry="26" fill="#fff" opacity=".25" transform="rotate(30 94 130)"/>'
             + f'<path d="M130 78 q4 -20 18 -28" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
             + '<path d="M146 52 q30 -20 46 4 q-24 18 -46 -4 Z" fill="#7cc36c" stroke="#8a6a55" stroke-width="3.5" stroke-linejoin="round"/>')
    half = (f'<ellipse cx="256" cy="262" rx="104" ry="94" fill="#7d4a8f" {LINE}/>'
            f'<ellipse cx="256" cy="258" rx="90" ry="80" fill="#fff5dc" {THIN}/>'
            '<ellipse cx="256" cy="260" rx="74" ry="64" fill="#f7c331"/>'
            '<ellipse cx="240" cy="244" rx="40" ry="26" fill="#ffe27a" opacity=".8"/>')
    seeds = "".join(f'<ellipse cx="{256 + r * math.cos(math.radians(a)):.0f}" cy="{260 + r * 0.86 * math.sin(math.radians(a)):.0f}" rx="6" ry="8" fill="#3d2b24"/>'
                    f'<circle cx="{256 + r * math.cos(math.radians(a)) + 4:.0f}" cy="{260 + r * 0.86 * math.sin(math.radians(a)) + 4:.0f}" r="6" fill="#f2b21f" opacity=".7"/>'
                    for r, step, off in [(54, 30, 0), (30, 45, 20), (0, 360, 0)] for a in range(off, 360 + off, step))
    return shadow(210, 358, 160, 10) + whole + half + seeds + sparkle(340, 90, 0.8) + sparkle(56, 320, 0.7, "#f9b7c6")


def cane():
    """拐杖: a wooden walking cane with a curved handle, an old person's hand holding it, standing on the ground."""
    d = "M210 352 L218 120 C220 60 170 50 150 74 C136 92 146 112 158 116"
    stick = (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
             f'<path d="{d}" fill="none" stroke="#b07a4f" stroke-width="20" stroke-linecap="round"/>'
             '<path d="M210 330 L216 150" stroke="#d1a274" stroke-width="5" stroke-linecap="round"/>')
    tip = f'<rect x="196" y="330" width="28" height="26" rx="6" fill="#4a4047" {THIN}/>'
    sleeve = (f'<path d="M370 120 L280 108 L272 160 L370 172 Z" fill="#9aa8c4" {LINE}/>'
              f'<path d="M282 104 q8 30 -8 60" fill="none" stroke="{INK}" stroke-width="4"/>')
    hand = (f'<path d="M282 112 C250 96 208 92 196 108 C186 122 196 146 214 150 C240 156 266 156 282 156 Z" fill="{SKIN}" {LINE}/>'
            f'<path d="M206 128 q10 2 16 -6 M212 142 q10 2 16 -6" fill="none" {THIN}/>'
            '<path d="M240 104 q10 -4 18 2" fill="none" stroke="#e2b894" stroke-width="3" stroke-linecap="round"/>')
    ground = '<path d="M60 356 H340" stroke="#d8cbbb" stroke-width="6" stroke-linecap="round"/>'
    return (shadow(212, 358, 70, 8) + ground + stick + tip + sleeve + hand
            + sparkle(90, 200, 0.8) + sparkle(320, 280, 0.7, "#f9b7c6"))


def desk_lamp():
    """檯燈: a bendy desk lamp with a jointed arm shining warm light down onto an open book on the desk."""
    desk = f'<rect x="30" y="330" width="340" height="24" rx="8" fill="#d9a877" {LINE}/>'
    beam = '<path d="M262 150 L320 150 L370 330 H190 Z" fill="#fff3a8" opacity=".7"/>'
    book = (f'<path d="M196 322 q50 -22 90 0 q40 -22 84 0 V330 H196 Z" fill="#ffffff" {THIN}/>'
            '<path d="M286 300 V326" stroke="#c9b8a6" stroke-width="3"/>'
            '<path d="M214 312 h50 M302 312 h50" stroke="#cfe3f5" stroke-width="4"/>')
    base = f'<ellipse cx="96" cy="324" rx="58" ry="16" fill="#6aa9dc" {LINE}/>'
    arm = (f'<path d="M96 316 L150 200 L250 120" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>'
           f'<path d="M96 316 L150 200 L250 120" fill="none" stroke="#8fc3ea" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
           f'<circle cx="150" cy="200" r="14" fill="#f6c453" {THIN}/><circle cx="96" cy="312" r="12" fill="#f6c453" {THIN}/>'
           '<path d="M110 290 L160 186 M124 290 L170 196" stroke="#6aa9dc" stroke-width="3" opacity=".0"/>')
    shade = ('<g transform="translate(270,130) rotate(30)">'
             f'<path d="M-30 -30 H30 L58 40 H-58 Z" fill="#6aa9dc" {LINE}/>'
             f'<circle cx="0" cy="-36" r="14" fill="#f6c453" {THIN}/>'
             f'<ellipse cx="0" cy="40" rx="58" ry="12" fill="#fff6b0" {THIN}/>'
             '<path d="M-18 -18 L-32 24" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>'
             '</g>')
    return beam + desk + book + base + arm + shade + sparkle(340, 60, 0.8) + sparkle(60, 120, 0.6, "#f9b7c6")


def typhoon():
    """颱風: a dark storm cloud, driving rain and strong wind; a palm tree bent right over and an umbrella blown inside out."""
    cloud = (f'<path d="M62 128 C22 126 20 74 62 72 C66 30 126 18 152 46 C178 12 246 18 254 56 C292 34 342 62 326 100 C346 122 322 142 298 134 Z" fill="#7f8ba3" {LINE}/>'
             '<path d="M84 74 C92 54 116 48 132 56 M186 54 C200 42 222 42 232 54" fill="none" stroke="#aab4c8" stroke-width="8" stroke-linecap="round"/>')
    rain = "".join(f'<path d="M{x} {y} l-26 20" stroke="#5b9fd8" stroke-width="6" stroke-linecap="round"/>' for x, y in
                   [(70, 160), (124, 152), (180, 158), (92, 206), (40, 236), (310, 162), (366, 150), (350, 300), (136, 250), (60, 300), (376, 226)])
    wind = "".join(f'<path d="M{x} {y} h-{w} q-26 0 -20 -20 q6 -15 20 -7" fill="none" stroke="#8fb9dc" stroke-width="7" stroke-linecap="round"/>' for x, y, w in [(372, 190, 92), (236, 226, 90), (378, 264, 70)])
    d = "M318 364 C326 276 286 206 212 208"
    trunk = f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="27" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#b07a4f" stroke-width="18" stroke-linecap="round"/>'
    leaves = "".join(f'<path transform="translate(214,207) rotate({a})" d="M0 0 Q-50 -34 -{w} -6 Q-60 16 0 0 Z" fill="{c}" {THIN}/>' for a, w, c in
                     [(-56, 104, "#6cb85e"), (-38, 124, "#6cb85e"), (2, 150, "#8fcf72"), (-20, 142, "#7cc36c"), (-9, 158, "#8fcf72")])
    brolly = ('<g transform="translate(94,330) rotate(-52)">'
              f'<path d="M0 -20 V62 q0 14 -14 14 q-12 0 -12 -12" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
              f'<path d="M0 -4 C-26 -10 -56 -34 -62 -66 L-36 -50 L-18 -74 L0 -52 L18 -74 L36 -50 L62 -66 C56 -34 26 -10 0 -4 Z" fill="#ec5b56" {LINE}/>'
              f'<path d="M0 -6 L-18 -72 M0 -6 L18 -72 M0 -6 V-50" {THIN} fill="none"/></g>')
    ground = f'<path d="M232 372 Q312 342 388 372 Z" fill="#a9cd86" {LINE}/>'
    return rain + wind + cloud + ground + trunk + leaves + brolly


def egret():
    """白鷺鷥: a slender white egret with an S-shaped neck, yellow pointed beak and long black legs, standing in a pond."""
    pond = (f'<ellipse cx="200" cy="336" rx="170" ry="30" fill="#bfe3fb" {THIN}/>'
            '<path d="M80 336 q20 -8 40 0 M240 344 q20 -8 40 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
    reeds = "".join(f'<path d="M{x} 340 q{b} -80 {b * 2} -150" fill="none" stroke="#7cc36c" stroke-width="7" stroke-linecap="round"/>'
                    f'<ellipse cx="{x + b * 2}" cy="186" rx="7" ry="20" fill="#b07a4f" {THIN}/>' for x, b in [(330, 6), (350, -4)])
    legs = (f'<path d="M190 250 L184 332 M214 250 L230 330" stroke="#3d3a40" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M184 332 l-16 4 M230 330 l14 4" stroke="#3d3a40" stroke-width="5" stroke-linecap="round"/>')
    body = f'<path d="M140 200 C150 160 220 150 260 180 C290 200 310 236 330 250 C290 252 250 262 210 260 C170 258 136 236 140 200 Z" fill="#ffffff" {LINE}/>'
    wing = '<path d="M196 190 C230 180 270 204 300 240" fill="none" stroke="#e3ecf5" stroke-width="8" stroke-linecap="round"/>'
    neck = (f'<path d="M152 196 C120 170 120 140 150 120 C176 104 176 82 150 70" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
            f'<path d="M152 196 C120 170 120 140 150 120 C176 104 176 82 150 70" fill="none" stroke="#ffffff" stroke-width="20" stroke-linecap="round"/>')
    head = (f'<ellipse cx="146" cy="66" rx="24" ry="20" fill="#ffffff" {LINE}/>'
            f'<path d="M126 60 L48 72 L126 76 Z" fill="#f6c453" {THIN}/>' + _eye(146, 62, 0.75)
            + f'<path d="M160 56 q20 -6 34 4" fill="none" stroke="#e3ecf5" stroke-width="3"/>')
    return pond + reeds + legs + body + wing + neck + head + sparkle(300, 70, 0.8) + sparkle(60, 200, 0.6, "#8fc3ea")


def cereal():
    """麥片: a bowl of milk full of colourful cereal rings with a spoon, and the cereal box behind it."""
    box = (f'<rect x="196" y="40" width="150" height="220" rx="8" fill="#f6c453" {LINE}/>'
           f'<rect x="212" y="58" width="118" height="40" rx="6" fill="#e8504a" {THIN}/>'
           f'<ellipse cx="271" cy="160" rx="48" ry="30" fill="#ffffff" {THIN}/>'
           + "".join(f'<circle cx="{x}" cy="{y}" r="9" fill="none" stroke="{c}" stroke-width="6"/>'
                     for x, y, c in [(254, 152, "#e8504a"), (276, 166, "#7cc36c"), (292, 150, "#8fc3ea")])
           + '<path d="M228 72 h80 M228 86 h50" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    spoon = (f'<path d="M206 196 L276 120" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
             f'<path d="M206 196 L276 120" stroke="#d3dbe6" stroke-width="8" stroke-linecap="round"/>')
    bowl = f'<path d="M50 220 H330 C330 300 280 350 190 350 C100 350 50 300 50 220 Z" fill="#8fc3ea" {LINE}/>'
    milk = f'<ellipse cx="190" cy="220" rx="140" ry="34" fill="#ffffff" {LINE}/>'
    rings = "".join(f'<circle cx="{x}" cy="{y}" r="12" fill="{c}" {THIN}/><circle cx="{x}" cy="{y}" r="4.5" fill="#ffffff"/>'
                    for x, y, c in [(100, 216, "#e8504a"), (128, 204, "#f6c453"), (156, 222, "#7cc36c"), (186, 206, "#f48f9b"),
                                    (214, 226, "#f6a33c"), (244, 210, "#a98ee0"), (272, 222, "#e8504a"), (130, 232, "#8fc3ea"), (290, 206, "#7cc36c")])
    deco = '<path d="M80 270 q110 40 220 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
    return shadow(196, 356, 150, 9) + box + bowl + deco + milk + rings + spoon + sparkle(60, 90, 0.9) + sparkle(140, 60, 0.6, "#f9b7c6")


def seagull():
    """海鷗: a white seagull with grey black-tipped wings and a yellow beak, flying over blue waves."""
    sea = (f'<path d="M20 300 q30 -20 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V370 H20 Z" fill="#8fc3ea" {THIN}/>'
           '<path d="M50 330 q20 -10 40 0 M200 340 q20 -10 40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    sun = f'<circle cx="330" cy="70" r="28" fill="#ffd36b" {THIN}/>'
    wings = (f'<path d="M180 170 C150 110 100 80 40 90 C70 110 90 140 110 180 Z" fill="#c9d1dc" {LINE}/>'
             f'<path d="M40 90 C56 100 66 108 76 120 L92 100 C76 92 60 88 40 90 Z" fill="#4a4047" {THIN}/>'
             f'<path d="M230 168 C260 104 310 80 364 96 C330 114 312 140 296 180 Z" fill="#c9d1dc" {LINE}/>'
             f'<path d="M364 96 C346 104 336 112 326 124 L314 104 C330 96 346 92 364 96 Z" fill="#4a4047" {THIN}/>')
    body = f'<path d="M104 196 C120 160 220 150 280 176 C300 184 312 196 320 206 L290 210 C260 224 190 232 150 222 C126 216 110 210 104 196 Z" fill="#ffffff" {LINE}/>'
    tail = f'<path d="M300 196 L346 184 L340 220 Z" fill="#ffffff" {LINE}/>'
    head = (f'<circle cx="118" cy="186" r="30" fill="#ffffff" {LINE}/>'
            f'<path d="M92 190 L58 198 L92 204 Z" fill="#f6c453" {THIN}/><circle cx="68" cy="200" r="3.5" fill="#e8504a"/>'
            + _eye(112, 180, 0.75) + _cheek(124, 202, 0.6))
    return sea + sun + shadow(200, 264, 100, 8) + wings + tail + body + head + sparkle(220, 60, 0.7)


def monster():
    """怪獸: a friendly purple furry monster with one big eye, two horns, a toothy grin and waving arms."""
    P = "#a98ee0"
    feet = "".join(f'<ellipse cx="{x}" cy="342" rx="40" ry="20" fill="#8f72c9" {LINE}/>' for x in (150, 250))
    horns = (f'<path d="M136 96 L118 34 L166 84 Z" fill="#f6c453" {LINE}/>'
             f'<path d="M264 96 L282 34 L234 84 Z" fill="#f6c453" {LINE}/>')
    arms = (f'<path d="M100 220 C70 200 56 170 60 140" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>'
            f'<path d="M100 220 C70 200 56 170 60 140" fill="none" stroke="{P}" stroke-width="23" stroke-linecap="round"/>'
            f'<path d="M300 220 C330 230 340 256 338 280" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>'
            f'<path d="M300 220 C330 230 340 256 338 280" fill="none" stroke="{P}" stroke-width="23" stroke-linecap="round"/>'
            + "".join(f'<path d="M{x} {y} l{dx} {dy}" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
                      for x, y, dx, dy in [(52, 130, -6, -14), (62, 126, 0, -16), (72, 130, 6, -14), (328, 290, -6, 14), (340, 292, 2, 16), (350, 288, 8, 12)]))
    body = (f'<path d="M110 330 C80 260 90 150 130 100 C160 70 240 70 270 100 C310 150 320 260 290 330 '
            f'q-15 10 -30 0 q-15 10 -30 0 q-15 10 -30 0 q-15 10 -30 0 q-15 10 -30 0 q-15 10 -30 0 Z" fill="{P}" {LINE}/>')
    fuzz = "".join(f'<path d="M{x} {y} q6 -8 12 0" fill="none" stroke="#8f72c9" stroke-width="4" stroke-linecap="round"/>'
                   for x, y in [(140, 140), (250, 150), (120, 230), (270, 250), (200, 300), (160, 280)])
    eye = (f'<circle cx="200" cy="164" r="44" fill="#ffffff" {LINE}/><circle cx="206" cy="170" r="22" fill="{EYE}"/>'
           '<circle cx="214" cy="160" r="8" fill="#fff"/>')
    mouth = (f'<path d="M150 228 q50 46 100 0 Z" fill="#e97a7a" {THIN}/>'
             f'<path d="M168 230 l8 14 l8 -14 Z M216 230 l8 14 l8 -14 Z" fill="#fff" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>')
    cheeks = _cheek(138, 222) + _cheek(262, 222)
    belly = '<ellipse cx="200" cy="292" rx="44" ry="24" fill="#c3b0ef"/>'
    return (shadow(200, 352, 140, 9) + feet + arms + horns + body + belly + fuzz + eye + mouth + cheeks
            + sparkle(330, 70, 0.8) + sparkle(70, 300, 0.7, "#f9b7c6"))


# ---------- ㄟ ----------

def quilt():
    """被子: a big puffy flowered quilt with stitched squares, tucked over a child sleeping on a pillow."""
    pillow = f'<rect x="40" y="70" width="150" height="92" rx="38" fill="#ffffff" {LINE}/>'
    head = (f'<circle cx="116" cy="126" r="48" fill="{SKIN}" {LINE}/>'
            f'<path d="M70 122 C66 80 100 72 118 76 C146 76 168 94 162 126 C150 104 134 98 116 96 C100 104 84 108 70 122 Z" fill="#7a5a44" {LINE}/>'
            f'<path d="M92 132 q10 8 20 0 M126 132 q10 8 20 0" fill="none" stroke="{EYE}" stroke-width="4.5" stroke-linecap="round"/>'
            + _cheek(92, 150, 0.8) + _cheek(146, 150, 0.8))
    quilt_ = (f'<path d="M40 176 C80 150 330 140 366 170 C380 230 376 300 360 350 C260 366 140 366 40 350 C26 300 26 220 40 176 Z" fill="#f7b5c4" {LINE}/>')
    stitches = ('<path d="M124 160 C120 220 122 300 126 362 M208 154 C206 220 206 300 210 364 M292 152 C294 220 294 300 292 360 '
                'M34 240 C140 230 260 230 376 236 M30 300 C140 296 260 296 372 302" fill="none" stroke="#e48fa4" stroke-width="4" stroke-dasharray="10 8"/>')
    flowers = "".join(f'<g transform="translate({x},{y})">' + "".join(
        f'<circle cx="{9 * math.cos(math.radians(a)):.1f}" cy="{9 * math.sin(math.radians(a)):.1f}" r="7" fill="#ffffff"/>' for a in range(0, 360, 72))
        + '<circle r="5" fill="#f6c453"/></g>' for x, y in [(82, 206), (166, 270), (250, 200), (330, 270), (82, 330), (250, 330)])
    fold = f'<path d="M40 176 C80 150 330 140 366 170 C360 190 330 196 300 190 C220 178 120 184 50 200 Z" fill="#fde0e7" {THIN}/>'
    zzz = (f'<path d="M236 60 h22 l-22 24 h22 M280 32 h16 l-16 18 h16 M312 10 h12 l-12 14 h12" fill="none" stroke="#8fc3ea" stroke-width="5" '
           'stroke-linecap="round" stroke-linejoin="round"/>')
    return shadow(200, 366, 170, 6) + pillow + head + quilt_ + stitches + flowers + fold + zzz


def thunder():
    """雷: a dark grey storm cloud with a big yellow lightning bolt and rain drops."""
    bolt = f'<path d="M206 200 L150 290 H196 L166 376 L270 256 H220 L256 200 Z" fill="#ffd84a" {LINE}/>'
    glow = '<circle cx="210" cy="280" r="80" fill="#fff3a8" opacity=".45"/>'
    cloud = (f'<path d="M80 210 C40 210 34 150 76 140 C74 96 130 80 154 104 C170 56 250 50 268 100 C310 82 356 116 340 156 '
             f'C376 170 366 216 326 214 Z" fill="#8a94a6" {LINE}/>'
             '<path d="M100 140 C110 120 130 116 146 124" fill="none" stroke="#b6bdca" stroke-width="7" stroke-linecap="round"/>')
    eyes = (f'<path d="M168 156 q10 8 20 0 M232 156 q10 8 20 0" fill="none" stroke="{EYE}" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M196 182 q14 -8 28 0" fill="none" stroke="{EYE}" stroke-width="4.5" stroke-linecap="round"/>'
            + _cheek(160, 178, 0.8) + _cheek(260, 178, 0.8))
    rain = "".join(f'<path d="M{x} {y} q-8 14 0 20 q8 -6 0 -20 Z" fill="#8fc3ea" {THIN}/>'
                   for x, y in [(90, 250), (120, 300), (300, 250), (330, 300), (280, 330), (70, 330)])
    return glow + rain + bolt + cloud + eyes + sparkle(60, 60, 0.6, "#ffd84a")


def faucet():
    """水龍頭: a shiny tap on the wall with a cross handle, water pouring down into a sink."""
    wall = f'<rect x="40" y="60" width="56" height="110" rx="10" fill="#c9cdd8" {LINE}/>'
    pipe = f'<path d="M92 100 H200 C260 100 290 130 290 190 V206" fill="none" stroke="{INK}" stroke-width="50" stroke-linejoin="round"/>' \
           f'<path d="M92 100 H200 C260 100 290 130 290 190 V206" fill="none" stroke="#d3dbe6" stroke-width="38" stroke-linejoin="round"/>' \
           '<path d="M100 90 H196 C236 90 262 106 272 130" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>'
    mouth = f'<rect x="262" y="200" width="56" height="18" rx="6" fill="#b9c2cf" {LINE}/>'
    handle = (f'<rect x="146" y="50" width="20" height="30" fill="#b9c2cf" {THIN}/>'
              f'<rect x="106" y="36" width="100" height="20" rx="10" fill="#d3dbe6" {LINE}/>'
              f'<circle cx="156" cy="46" r="13" fill="#6aa9dc" {THIN}/>')
    water = ('<path d="M272 218 C270 260 272 300 268 330 H312 C308 300 310 260 308 218 Z" fill="#8fc3ea" opacity=".85"/>'
             '<path d="M282 230 V320" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    sink = f'<path d="M150 320 H370 C370 352 340 368 300 368 H220 C180 368 150 352 150 320 Z" fill="#ffffff" {LINE}/>' \
           '<ellipse cx="290" cy="330" rx="40" ry="8" fill="#bfe3fb"/>'
    drops = "".join(f'<path d="M{x} {y} q-8 12 0 18 q8 -6 0 -18 Z" fill="#8fc3ea" {THIN}/>' for x, y in [(240, 290), (342, 286), (230, 250)])
    return wall + pipe + mouth + handle + sink + water + drops + sparkle(80, 260, 0.9) + sparkle(340, 60, 0.7, "#8fc3ea")


def hose():
    """水管: a coiled green garden hose with a spray nozzle watering flowers."""
    coils = "".join(f'<ellipse cx="130" cy="{300 - i * 14}" rx="{96 - i * 4}" ry="{36 - i}" fill="none" stroke="{INK}" stroke-width="22"/>'
                    f'<ellipse cx="130" cy="{300 - i * 14}" rx="{96 - i * 4}" ry="{36 - i}" fill="none" stroke="#7cc36c" stroke-width="12"/>'
                    for i in range(4))
    lead = (f'<path d="M210 250 C250 220 230 160 250 130" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
            f'<path d="M210 250 C250 220 230 160 250 130" fill="none" stroke="#7cc36c" stroke-width="12" stroke-linecap="round"/>')
    nozzle = ('<g transform="translate(252,126) rotate(-50)">'
              f'<rect x="-14" y="-10" width="60" height="22" rx="6" fill="#f6c453" {LINE}/>'
              f'<rect x="44" y="-14" width="14" height="30" rx="4" fill="#e8504a" {THIN}/></g>')
    spray = "".join(f'<path d="M296 92 q{dx} {dy} {ex} {ey}" fill="none" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 10"/>'
                    for dx, dy, ex, ey in [(40, -20, 60, 60), (30, -10, 40, 90), (50, -30, 70, 30)])
    drops = "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="#8fc3ea"/>' for x, y in [(336, 170), (350, 130), (320, 200)])
    flower = (f'<path d="M330 340 V250" stroke="#56b36a" stroke-width="6" stroke-linecap="round"/>'
              f'<path d="M330 300 q-26 -12 -30 -32 q24 4 30 32 Z" fill="#7cc36c" {THIN}/>'
              + "".join(f'<circle cx="{330 + 16 * math.cos(math.radians(a)):.1f}" cy="{240 + 16 * math.sin(math.radians(a)):.1f}" r="12" fill="#f48f9b" {THIN}/>' for a in range(0, 360, 72))
              + f'<circle cx="330" cy="240" r="9" fill="#f6c453" {THIN}/>')
    grass = '<path d="M20 344 H380" stroke="#bfe3a5" stroke-width="10" stroke-linecap="round"/>'
    return shadow(150, 340, 120, 10) + grass + coils + lead + nozzle + spray + drops + flower + sparkle(60, 80, 0.8)


def pajamas():
    """睡衣: a matching light-blue pyjama top and trousers with moons and stars, and a sleepy nightcap."""
    B = "#bcd9f5"
    pants = (f'<path d="M126 220 H274 L286 360 H214 L200 270 L186 360 H114 Z" fill="{B}" {LINE}/>'
             f'<path d="M120 342 H186 M214 342 H282" stroke="#9cc3ea" stroke-width="6"/>')
    top = (f'<path d="M140 50 L100 66 L44 140 L84 172 L116 132 V246 H284 V132 L316 172 L356 140 L300 66 L260 50 Q200 80 140 50 Z" fill="{B}" {LINE}/>'
           f'<path d="M140 50 L172 98 L200 70 L228 98 L260 50" fill="#ffffff" {THIN}/>'
           f'<path d="M200 80 V246" stroke="{INK}" stroke-width="3.5"/>'
           + "".join(f'<circle cx="208" cy="{y}" r="6" fill="#f6c453" {THIN}/>' for y in (118, 158, 198))
           + f'<path d="M56 150 L90 176 M344 150 L310 176" stroke="#ffffff" stroke-width="6"/>')
    def moon(x, y, s):
        return f'<path transform="translate({x},{y}) scale({s})" d="M6 -14 A15 15 0 1 0 14 8 A11 11 0 1 1 6 -14 Z" fill="#f6c453"/>'
    prints = (moon(150, 140, 1) + moon(260, 196, 0.9) + moon(160, 300, 0.9) + moon(246, 320, 0.8)
              + _star(250, 120, 9, "#ffffff", 'stroke="none"') + _star(150, 206, 8, "#ffffff", 'stroke="none"')
              + _star(232, 260, 7, "#ffffff", 'stroke="none"') + _star(140, 260, 7, "#ffffff", 'stroke="none"'))
    zzz = (f'<path d="M310 220 h18 l-18 20 h18 M340 196 h14 l-14 16 h14" fill="none" stroke="#a98ee0" stroke-width="5" '
           'stroke-linecap="round" stroke-linejoin="round"/>')
    return shadow(200, 366, 120, 7) + pants + top + prints + zzz + sparkle(64, 70, 0.8)


def toilet_paper():
    """衛生紙: a white toilet paper roll on a wall holder with a sheet hanging down, and a spare roll."""
    holder = (f'<rect x="70" y="90" width="20" height="60" rx="6" fill="#c9cdd8" {THIN}/>'
              f'<path d="M80 120 H230" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
              f'<path d="M80 120 H230" stroke="#d3dbe6" stroke-width="6" stroke-linecap="round"/>')
    roll = (f'<path d="M110 70 H210 V170 H110 Z" fill="#ffffff" {LINE}/>'
            f'<ellipse cx="210" cy="120" rx="26" ry="50" fill="#ffffff" {LINE}/>'
            f'<ellipse cx="210" cy="120" rx="10" ry="20" fill="#d9a877" {THIN}/>'
            f'<ellipse cx="110" cy="120" rx="26" ry="50" fill="#f4f8fc" {LINE}/>')
    sheet_ = (f'<path d="M84 140 V300 q24 12 50 0 q26 -12 52 0 V160 Z" fill="#ffffff" {LINE}/>'
              '<path d="M86 200 H184 M86 250 H184" stroke="#c9b8a6" stroke-width="3" stroke-dasharray="6 6"/>'
              '<path d="M100 170 v110" stroke="#eef3f8" stroke-width="6" stroke-linecap="round"/>'
              + "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="#bfe3fb"/>' for x, y in [(116, 180), (150, 226), (120, 276), (168, 186)]))
    spare = (f'<rect x="240" y="236" width="110" height="110" rx="14" fill="#ffffff" {LINE}/>'
             f'<ellipse cx="295" cy="236" rx="55" ry="18" fill="#ffffff" {LINE}/>'
             f'<ellipse cx="295" cy="236" rx="20" ry="7" fill="#d9a877" {THIN}/>'
             '<path d="M256 260 V330" stroke="#eef3f8" stroke-width="8" stroke-linecap="round"/>')
    return (shadow(295, 348, 70, 8) + holder + sheet_ + roll + spare + face(295, 290, 0.8)
            + sparkle(330, 90, 0.8) + sparkle(50, 320, 0.7, "#8fc3ea"))


ART = {
    "crocodile": crocodile,
    "river": river,
    "beaver": beaver,
    "cocoa": cocoa,
    "goose-feather": goose_feather,
    "checkered": checkered,
    "singer": singer,
    "safety-pin": safety_pin,
    "extinguisher": extinguisher,
    "saucer": saucer,
    "tweezers": tweezers,
    "picnic": picnic,
    "railway": railway,
    "softshell-turtle": softshell_turtle,
    "snowflake": snowflake,
    "boots": boots,
    "sled": sled,
    "astronaut": astronaut,
    "whiteboard": whiteboard,
    "passion-fruit": passion_fruit,
    "cane": cane,
    "desk-lamp": desk_lamp,
    "typhoon": typhoon,
    "egret": egret,
    "cereal": cereal,
    "seagull": seagull,
    "monster": monster,
    "quilt": quilt,
    "thunder": thunder,
    "faucet": faucet,
    "hose": hose,
    "pajamas": pajamas,
    "toilet-paper": toilet_paper,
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
