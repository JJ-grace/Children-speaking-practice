#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part q.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_q.py                  # every picture in this part
    python3 scripts/zhuyin_art_q.py goldfish         # one picture
    python3 scripts/zhuyin_art_q.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def stroke(d, color="#fff", w=8, op=1):
    return (f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" '
            f'stroke-linejoin="round" opacity="{op}"/>')


def wheel(x, y, r=34):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#5a4436" {LINE}/>'
            f'<circle cx="{x}" cy="{y}" r="{r * 0.45}" fill="#d9e2ea" {THIN}/>')


# ---------- ㄐ ----------

def goldfish():
    """金魚: a fancy red-orange goldfish with a big flowing double tail, and bubbles."""
    tail = (f'<path d="M250 196 C290 120 360 100 372 130 C350 150 340 180 352 200 C344 220 352 252 372 276 '
            f'C356 306 286 280 250 214 Z" fill="#ffb08a" {LINE}/>'
            + stroke("M262 200 C300 160 330 140 350 134 M262 206 C306 214 330 236 352 264", "#f37a4a", 5, .7))
    fin_top = f'<path d="M150 128 C170 70 230 70 250 120 C220 118 186 120 150 128 Z" fill="#ff9a6a" {LINE}/>'
    fin_bot = f'<path d="M168 262 C160 300 190 318 214 300 C206 288 200 274 196 262 Z" fill="#ff9a6a" {LINE}/>'
    body = f'<path d="M60 200 C60 140 120 112 180 116 C240 120 270 160 268 202 C266 250 226 280 170 282 C110 284 60 258 60 200 Z" fill="#f37a4a" {LINE}/>'
    belly = '<path d="M96 236 C130 266 200 270 238 240 C220 262 190 274 160 272 C126 270 104 256 96 236 Z" fill="#ffd9b8" opacity=".9"/>'
    scales = "".join(f'<path d="M{x} {y} q12 12 24 0" fill="none" stroke="#e0603a" stroke-width="3.5" stroke-linecap="round"/>'
                     for x, y in [(168, 170), (196, 170), (224, 176), (182, 196), (210, 200), (238, 204), (196, 224), (224, 228)])
    gill = stroke("M130 150 C142 184 142 222 128 252", INK, 4)
    pec = f'<path d="M150 228 C160 246 182 256 196 250 C186 236 170 226 150 228 Z" fill="#ffb08a" {THIN}/>'
    eye = (f'<circle cx="102" cy="180" r="20" fill="#fff" {THIN}/><circle cx="98" cy="182" r="11" fill="{EYE}"/>'
           f'<circle cx="102" cy="177" r="4" fill="#fff"/><ellipse cx="104" cy="216" rx="13" ry="8" fill="{BLUSH}" opacity=".8"/>')
    mouth = stroke("M64 206 q8 6 14 0", EYE, 4)
    shine = stroke("M150 134 q30 -8 60 2", "#fff", 7, .6)
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e9f5fc" {THIN}/><circle cx="{x - r * .35}" cy="{y - r * .35}" r="{r * .25}" fill="#fff"/>'
                      for x, y, r in [(52, 140, 12), (38, 96, 9), (62, 62, 7)])
    return (shadow(210, 350, 120, 9) + tail + fin_top + fin_bot + body + belly + scales + gill + pec + eye + mouth
            + shine + bubbles + sparkle(320, 70, 0.8))


def mirror():
    """鏡子: a pink hand mirror with a shiny glass."""
    handle = (f'<g transform="rotate(32 200 200)">'
              f'<rect x="182" y="262" width="36" height="112" rx="16" fill="#f48f9b" {LINE}/>'
              f'<rect x="172" y="256" width="56" height="22" rx="9" fill="#f6c453" {THIN}/>'
              f'<circle cx="200" cy="354" r="7" fill="#f6c453" {THIN}/>'
              '</g>')
    frame = f'<circle cx="182" cy="168" r="128" fill="#f48f9b" {LINE}/>'
    deco = "".join(f'<circle cx="{182 + 116 * math.cos(math.radians(a))}" cy="{168 + 116 * math.sin(math.radians(a))}" r="6" fill="#ffd6dd"/>'
                   for a in range(0, 360, 30))
    glass = f'<circle cx="182" cy="168" r="100" fill="#d9eefb" {THIN}/>'
    shines = (stroke("M118 150 L170 98", "#fff", 14, .95) + stroke("M128 186 L204 110", "#fff", 8, .85)
              + stroke("M220 240 L250 210", "#fff", 8, .7))
    return (shadow(220, 372, 100, 8) + handle + frame + deco + glass + shines
            + sparkle(330, 70, 1.0) + sparkle(60, 320, 0.8, "#8fc3ea") + sparkle(300, 180, 0.6, "#fff"))


def ring():
    """戒指: a gold ring with a big pink gem on top."""
    band = (f'<path d="M200 168 C120 168 70 220 70 262 C70 316 130 344 200 344 C270 344 330 316 330 262 C330 220 280 168 200 168 Z '
            f'M200 196 C258 196 298 230 298 262 C298 296 252 316 200 316 C148 316 102 296 102 262 C102 230 142 196 200 196 Z" '
            f'fill="#f6c453" fill-rule="evenodd" {LINE}/>')
    bshine = stroke("M96 248 C104 220 130 200 160 192", "#fff4c7", 8, .95) + stroke("M300 290 C290 310 270 322 250 326", "#e0a83a", 6, .8)
    prongs = f'<path d="M160 190 L176 150 H224 L240 190 Z" fill="#f6c453" {LINE}/>'
    gem = (f'<path d="M140 120 L168 82 H232 L260 120 L200 186 Z" fill="#f48fb1" {LINE}/>'
           f'<path d="M140 120 H260 M168 82 L184 120 L200 186 L216 120 L232 82 M184 120 L200 82 L216 120" fill="none" {THIN}/>'
           '<path d="M172 90 L184 112 L196 90 Z" fill="#fff" opacity=".8"/>')
    return (shadow(200, 360, 130, 10) + band + bshine + prongs + gem
            + sparkle(286, 70, 1.1) + sparkle(110, 70, 0.8, "#f9b7c6") + sparkle(336, 170, 0.7))


def clothes_pin():
    """夾子: big clothes pins clipping a towel and a sock to a line."""
    line = stroke("M16 104 C120 124 280 124 384 100", INK, 5)
    towel = (f'<path d="M86 112 L196 116 L192 300 L92 296 Z" fill="#a9dcc8" {LINE}/>'
             + stroke("M96 264 H190 M96 278 H190", "#fff", 5, .9))
    sock = (f'<path d="M238 114 H300 V230 C300 262 290 286 258 298 C228 308 204 296 202 276 C200 256 214 244 238 236 Z" fill="#f9c7d2" {LINE}/>'
            + stroke("M238 134 H300 M238 150 H300", "#f48f9b", 6))

    def pin(x, y, ang, color, dark, s=1.0):
        return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
                f'<path d="M-3 -46 L-16 -46 C-22 -20 -16 -4 -22 10 C-26 40 -30 80 -28 120 q2 12 12 10 q8 -2 8 -14 C-8 80 -6 40 -3 10 Z" fill="{color}" {LINE}/>'
                f'<path d="M3 -46 L16 -46 C22 -20 16 -4 22 10 C26 40 30 80 28 120 q-2 12 -12 10 q-8 -2 -8 -14 C8 80 6 40 3 10 Z" fill="{color}" {LINE}/>'
                f'<path d="M-20 -14 q-6 4 0 8 M20 -14 q6 4 0 8" fill="none" stroke="{dark}" stroke-width="3"/>'
                f'<rect x="-28" y="22" width="56" height="22" rx="10" fill="#d9e2ea" {THIN}/>'
                f'<path d="M-24 28 H24 M-24 38 H24" stroke="#9aa6b2" stroke-width="3"/>'
                f'<path d="M-12 -40 V-6" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>'
                '</g>')
    loose = pin(320, 322, 64, "#f6c453", "#c9962b", 0.72)
    return (shadow(200, 352, 150, 8) + line + towel + sock
            + pin(108, 136, -4, "#f48f9b", "#c96a77", 0.72) + pin(176, 138, 3, "#8fc3ea", "#5f93bf", 0.72)
            + pin(268, 136, 0, "#a5d98a", "#6aa556", 0.72) + loose + sparkle(352, 60, 0.8))


def police_car():
    """警車: a white-and-blue police car with red and blue lights on the roof."""
    body = (f'<path d="M40 286 V232 q0 -22 22 -26 L110 196 L152 140 q10 -14 28 -14 H258 q18 0 28 14 L326 196 q32 6 34 32 V286 Z" '
            f'fill="#ffffff" {LINE}/>')
    lower = f'<path d="M42 240 H358 V286 H42 Z" fill="#3f5f9e" {THIN}/>'
    stripe = '<path d="M44 236 H356" stroke="#3f5f9e" stroke-width="3"/>'
    windows = (f'<path d="M144 192 L178 148 H218 V192 Z" fill="#cfe9fb" {THIN}/>'
               f'<path d="M236 192 V148 H262 L296 192 Z" fill="#cfe9fb" {THIN}/>'
               + stroke("M168 156 l-10 14", "#fff", 6))
    lights = (f'<rect x="174" y="98" width="92" height="30" rx="10" fill="#d9e2ea" {LINE}/>'
              f'<path d="M184 98 h34 v30 h-34 q-10 0 -10 -10 v-10 q0 -10 10 -10 Z" fill="#e8504a" {THIN}/>'
              f'<path d="M222 98 h34 q10 0 10 10 v10 q0 10 -10 10 h-34 Z" fill="#5b8ee6" {THIN}/>'
              + stroke("M150 84 l-14 -12 M144 104 l-18 -2 M290 84 l14 -12 M296 104 l18 -2", "#f6c453", 5))
    star = ('<path transform="translate(228,222) scale(1.1)" d="M0 -16 L5 -5 L16 -4 L8 4 L10 15 L0 9 L-10 15 L-8 4 L-16 -4 L-5 -5 Z" '
            f'fill="#f6c453" {THIN}/>')
    door = f'<path d="M226 198 v84" stroke="{INK}" stroke-width="4"/>'
    lamps = (f'<circle cx="346" cy="222" r="11" fill="#fff4c7" {THIN}/>'
             f'<rect x="40" y="220" width="18" height="16" rx="4" fill="#e8504a" stroke="{INK}" stroke-width="3"/>')
    return (shadow(200, 330, 172, 12) + body + lower + stripe + windows + door + star + lamps + lights
            + wheel(112, 290, 36) + wheel(290, 290, 36))


def guitar():
    """吉他: an acoustic guitar standing at a slant."""
    g = ('<g transform="rotate(-38 200 210)">'
         f'<path d="M200 170 C150 170 140 200 150 226 C120 236 104 270 104 300 C104 352 150 380 200 380 '
         f'C250 380 296 352 296 300 C296 270 280 236 250 226 C260 200 250 170 200 170 Z" fill="#f2b765" {LINE}/>'
         '<path d="M200 186 C162 186 156 206 164 230 C136 240 120 270 120 298 C120 340 156 364 200 364" fill="none" stroke="#fff" stroke-width="6" opacity=".45" stroke-linecap="round"/>'
         f'<circle cx="200" cy="262" r="30" fill="#6b4230" {THIN}/>'
         f'<rect x="164" y="320" width="72" height="16" rx="6" fill="#8a5a3a" {THIN}/>'
         f'<rect x="186" y="20" width="28" height="248" rx="6" fill="#a8693d" {LINE}/>'
         '<path d="M186 60 h28 M186 96 h28 M186 130 h28 M186 162 h28 M186 192 h28" stroke="#e8d3b5" stroke-width="3"/>'
         f'<path d="M180 -24 H220 L226 26 H174 Z" fill="#8a5a3a" {LINE}/>'
         + "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#f6c453" {THIN}/>' for x in (168, 232) for y in (-10, 10))
         + '<path d="M194 -14 V328 M200 -14 V328 M206 -14 V328" stroke="#fffaf0" stroke-width="2"/>'
         '</g>')
    notes = (f'<path d="M318 210 v-44 l30 -8 v40" fill="none" {THIN}/><ellipse cx="310" cy="212" rx="10" ry="8" fill="#8fc3ea" {THIN}/>'
             f'<ellipse cx="340" cy="202" rx="10" ry="8" fill="#8fc3ea" {THIN}/>'
             f'<path d="M82 86 v-36" fill="none" {THIN}/><ellipse cx="74" cy="88" rx="10" ry="8" fill="#f48f9b" {THIN}/>')
    return shadow(200, 366, 120, 9) + g + notes


def parachute():
    """降落傘: a striped parachute floating down with a little friend hanging below."""
    colors = ["#e8504a", "#ffffff", "#f6c453", "#ffffff", "#8fc3ea", "#ffffff", "#a5d98a"]
    xs = [40, 86, 132, 178, 222, 268, 314, 360]
    segs = ""
    for i, c in enumerate(colors):
        a, b = xs[i], xs[i + 1]
        segs += (f'<path d="M200 36 C{a + (200 - a) * .25} 40 {a} 100 {a} 170 Q{(a + b) / 2} 152 {b} 170 '
                 f'C{b} 100 {b + (200 - b) * .25} 40 200 36 Z" fill="{c}" {THIN}/>')
    canopy = (f'<path d="M40 170 C40 70 120 34 200 34 C280 34 360 70 360 170" fill="none" {LINE}/>' + segs)
    hem = "".join(f'<path d="M{xs[i]} 170 Q{(xs[i] + xs[i + 1]) / 2} 152 {xs[i + 1]} 170" fill="none" {LINE}/>' for i in range(7))
    strings = "".join(stroke(f"M{x} 170 L{170 if x < 200 else 230} 290", INK, 2.5) for x in xs)
    friend = pet("dog-happy", 200, 372, 130)
    return (canopy + hem + strings + friend + sparkle(50, 280, 0.8, "#8fc3ea") + sparkle(350, 300, 0.9))


def robot():
    """機器人: a friendly boxy robot with an antenna and a screen on its chest."""
    legs = "".join(f'<rect x="{x}" y="296" width="34" height="46" rx="6" fill="#b9c9d8" {LINE}/>'
                   f'<rect x="{x - 8}" y="336" width="50" height="20" rx="8" fill="#5b8ee6" {THIN}/>' for x in (154, 212))
    arms = (f'<path d="M110 210 L70 260" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
            f'<path d="M110 210 L70 260" stroke="#b9c9d8" stroke-width="17" stroke-linecap="round"/>'
            f'<path d="M290 210 L332 166" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
            f'<path d="M290 210 L332 166" stroke="#b9c9d8" stroke-width="17" stroke-linecap="round"/>'
            f'<path d="M52 262 a18 18 0 1 1 30 14" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
            f'<path d="M52 262 a18 18 0 1 1 30 14" fill="none" stroke="#f6c453" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M332 140 a18 18 0 1 1 20 30" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
            f'<path d="M332 140 a18 18 0 1 1 20 30" fill="none" stroke="#f6c453" stroke-width="6" stroke-linecap="round"/>')
    body = f'<rect x="110" y="180" width="180" height="124" rx="20" fill="#d9e2ea" {LINE}/>'
    panel = (f'<rect x="140" y="204" width="120" height="70" rx="10" fill="#8fc3ea" {THIN}/>'
             f'<circle cx="168" cy="240" r="12" fill="#e8504a" {THIN}/><circle cx="200" cy="240" r="12" fill="#f6c453" {THIN}/>'
             f'<circle cx="232" cy="240" r="12" fill="#a5d98a" {THIN}/>')
    neck = f'<rect x="184" y="164" width="32" height="20" fill="#b9c9d8" {THIN}/>'
    head = (f'<rect x="120" y="66" width="160" height="104" rx="24" fill="#d9e2ea" {LINE}/>'
            f'<rect x="104" y="98" width="18" height="40" rx="6" fill="#5b8ee6" {THIN}/>'
            f'<rect x="278" y="98" width="18" height="40" rx="6" fill="#5b8ee6" {THIN}/>'
            f'<rect x="140" y="84" width="120" height="70" rx="16" fill="#4a5568" {THIN}/>'
            '<circle cx="174" cy="114" r="12" fill="#7fe0ff"/><circle cx="226" cy="114" r="12" fill="#7fe0ff"/>'
            '<circle cx="178" cy="110" r="4" fill="#fff"/><circle cx="230" cy="110" r="4" fill="#fff"/>'
            + stroke("M184 136 q16 10 32 0", "#7fe0ff", 5))
    ant = (stroke("M200 66 V34", INK, 5) + f'<circle cx="200" cy="30" r="11" fill="#e8504a" {THIN}/>')
    return (shadow(200, 360, 110, 9) + legs + arms + body + panel + neck + head + ant
            + sparkle(70, 80, 0.8) + sparkle(340, 290, 0.7, "#8fc3ea"))


def pyramid():
    """金字塔: big sandy pyramids in the desert under a hot sun."""
    sun = f'<circle cx="320" cy="78" r="34" fill="#ffd36b" {THIN}/>' + "".join(
        stroke(f"M{320 + 44 * math.cos(math.radians(a))} {78 + 44 * math.sin(math.radians(a))} "
               f"L{320 + 58 * math.cos(math.radians(a))} {78 + 58 * math.sin(math.radians(a))}", "#f6c453", 5)
        for a in range(0, 360, 45))
    sand = f'<path d="M14 300 C90 280 160 290 220 282 C290 274 340 284 388 292 V346 q0 14 -14 14 H28 q-14 0 -14 -14 Z" fill="#f5d590" {LINE}/>'

    def pyr(cx, base, h, w, light, dark):
        top = base - h
        rows = "".join(f'<path d="M{cx - w * (k / 6)} {top + h * (k / 6)} H{cx + w * (k / 6)}" stroke="#c99a4a" stroke-width="3"/>'
                       for k in range(1, 6))
        return (f'<path d="M{cx} {top} L{cx - w} {base} H{cx + w} Z" fill="{light}" {LINE}/>'
                f'<path d="M{cx} {top} L{cx + w} {base} H{cx + w * .25} Z" fill="{dark}" {THIN}/>' + rows
                + f'<path d="M{cx} {top} L{cx - w} {base} H{cx + w} Z" fill="none" {LINE}/>')
    return (sun + pyr(290, 300, 120, 90, "#f2c77a", "#dba858") + pyr(150, 316, 210, 140, "#f5cf84", "#dfac5c")
            + sand + pyr(150, 316, 210, 140, "#f5cf84", "#dfac5c")
            + f'<path d="M300 330 q10 -20 20 0 M60 340 q8 -14 16 0" fill="none" {THIN}/>'
            + sparkle(60, 80, 0.7))


def taxi():
    """計程車: a yellow taxi with a TAXI sign on the roof."""
    body = (f'<path d="M40 286 V232 q0 -22 22 -26 L110 196 L152 140 q10 -14 28 -14 H258 q18 0 28 14 L326 196 q32 6 34 32 V286 Z" '
            f'fill="#ffd23f" {LINE}/>')
    windows = (f'<path d="M144 192 L178 148 H218 V192 Z" fill="#cfe9fb" {THIN}/>'
               f'<path d="M236 192 V148 H262 L296 192 Z" fill="#cfe9fb" {THIN}/>'
               + stroke("M168 156 l-10 14", "#fff", 6))
    checks = "".join(f'<rect x="{x}" y="{244 + (i % 2) * 10}" width="14" height="10" fill="#4a4047"/>' for i, x in enumerate(range(44, 356, 14)))
    checks += "".join(f'<rect x="{x}" y="{244 + ((i + 1) % 2) * 10}" width="14" height="10" fill="#fff"/>' for i, x in enumerate(range(44, 356, 14)))
    sign = (f'<rect x="160" y="88" width="120" height="44" rx="10" fill="#ffffff" {LINE}/>'
            # T A X I as strokes
            + stroke("M176 100 h20 M186 100 v22", "#4a4047", 5)
            + stroke("M202 122 l9 -22 l9 22 M206 114 h10", "#4a4047", 5)
            + stroke("M228 100 l16 22 M244 100 l-16 22", "#4a4047", 5)
            + stroke("M260 100 v22", "#4a4047", 5))
    door = f'<path d="M226 198 v44 M226 264 v20" stroke="{INK}" stroke-width="4"/>'
    lamps = (f'<circle cx="346" cy="222" r="11" fill="#fff4c7" {THIN}/>'
             f'<rect x="40" y="218" width="18" height="16" rx="4" fill="#e8504a" stroke="{INK}" stroke-width="3"/>')
    shine = stroke("M70 212 q40 -6 70 -12", "#fff", 8, .6)
    return (shadow(200, 330, 172, 12) + body + checks + f'<path d="M44 244 H356 M44 264 H356" stroke="{INK}" stroke-width="3"/>'
            + windows + door + lamps + shine + sign + wheel(112, 290, 36) + wheel(290, 290, 36))


# ---------- ㄑ ----------

def racket():
    """球拍: two crossed tennis rackets with string nets."""
    def one(ang, frame, grip):
        strings = ("".join(f'<path d="M{x} 40 V250" stroke="#fffaf0" stroke-width="3"/>' for x in range(140, 262, 20))
                   + "".join(f'<path d="M100 {y} H300" stroke="#fffaf0" stroke-width="3"/>' for y in range(60, 240, 20)))
        return (f'<g transform="rotate({ang} 200 220)">'
                '<defs><clipPath id="q-rk' + str(abs(ang)) + '"><ellipse cx="200" cy="146" rx="70" ry="94"/></clipPath></defs>'
                f'<path d="M188 236 L176 286 H224 L212 236 Z" fill="{frame}" {LINE}/>'
                f'<rect x="184" y="282" width="32" height="96" rx="12" fill="{grip}" {LINE}/>'
                + stroke("M186 300 l28 -8 M186 324 l28 -8 M186 348 l28 -8", "#fff", 3, .6)
                + f'<ellipse cx="200" cy="146" rx="82" ry="106" fill="{frame}" {LINE}/>'
                f'<ellipse cx="200" cy="146" rx="70" ry="94" fill="#e9f5fc" {THIN}/>'
                f'<g clip-path="url(#q-rk{abs(ang)})">{strings}</g>'
                f'<ellipse cx="200" cy="146" rx="70" ry="94" fill="none" {THIN}/>'
                + stroke("M146 90 q14 -30 40 -38", "#fff", 6, .8)
                + '</g>')
    return (shadow(200, 360, 140, 9) + one(-26, "#f48f9b", "#5f6475") + one(26, "#8fc3ea", "#5f6475")
            + sparkle(52, 70, 0.8) + sparkle(348, 76, 0.8, "#f9b7c6"))


def wallet():
    """錢包: an open wallet with a bill and gold coins spilling out."""
    bill = (f'<g transform="rotate(-10 200 130)"><rect x="110" y="70" width="190" height="96" rx="8" fill="#b9e3b0" {LINE}/>'
            f'<circle cx="205" cy="118" r="24" fill="#8fcf86" {THIN}/>'
            f'<rect x="124" y="84" width="20" height="14" rx="4" fill="#8fcf86"/><rect x="266" y="138" width="20" height="14" rx="4" fill="#8fcf86"/></g>')
    back = f'<rect x="64" y="120" width="272" height="190" rx="22" fill="#b8692f" {LINE}/>'
    front = (f'<path d="M64 170 H336 V290 q0 22 -22 22 H86 q-22 0 -22 -22 Z" fill="#d98a4a" {LINE}/>'
             + stroke("M80 186 H320", "#f2b37a", 4, .9)
             + f'<path d="M260 210 H350 q14 0 14 14 v28 q0 14 -14 14 H260 Z" fill="#b8692f" {LINE}/>'
             f'<circle cx="290" cy="238" r="10" fill="#f6c453" {THIN}/>'
             + stroke("M90 296 q40 -6 80 0", "#fff", 6, .35))

    def coin(x, y, r):
        return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f6c453" {LINE}/>'
                f'<circle cx="{x}" cy="{y}" r="{r * .65}" fill="none" stroke="#e0a83a" stroke-width="4"/>'
                + stroke(f"M{x - r * .3} {y - r * .45} q{r * .2} -{r * .1} {r * .4} 0", "#fff", 4, .9))
    coins = coin(96, 330, 30) + coin(150, 346, 24) + coin(54, 300, 20)
    return (shadow(200, 360, 160, 9) + bill + back + front + coins
            + sparkle(330, 60, 0.9) + sparkle(30, 230, 0.6))


def earthworm():
    """蚯蚓: a pink wiggly earthworm with rings, peeking from the soil."""
    soil = (f'<path d="M20 312 C80 286 150 296 200 300 C260 304 330 284 382 300 V350 q0 12 -12 12 H32 q-12 0 -12 -12 Z" fill="#a8693d" {LINE}/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="#8a5a3a"/>' for x, y in [(60, 330), (120, 344), (300, 336), (350, 322), (240, 346)]))
    hole = f'<ellipse cx="300" cy="306" rx="40" ry="12" fill="#6b4230" {THIN}/>'
    path = "M300 306 C300 240 250 210 200 236 C150 262 110 232 112 180 C114 128 170 104 212 120"
    worm = (f'<path d="{path}" fill="none" stroke="{INK}" stroke-width="62" stroke-linecap="round"/>'
            f'<path d="{path}" fill="none" stroke="#f7a3a8" stroke-width="52" stroke-linecap="round"/>')
    rings = "".join(stroke(d, "#e07f87", 4) for d in [
        "M276 262 q24 -4 46 6", "M258 238 q8 -22 22 -32", "M226 226 q4 22 -6 40", "M190 238 q2 22 -10 40",
        "M150 236 q-10 18 -28 26", "M140 180 q-18 6 -48 4"])
    band = stroke("M128 218 q20 -10 34 6", "#f48f9b", 14)
    shine = stroke("M164 140 q20 -14 44 -12", "#fff", 7, .7)
    head_face = face(220, 118, 0.75)
    grass = f'<path d="M40 302 l6 -30 l8 28 l8 -36 l8 38 M346 296 l6 -26 l8 24 l8 -30 l6 32" fill="#a5d98a" {THIN}/>'
    return (shadow(200, 372, 160, 6) + soil + hole + worm + rings + band + shine + head_face + grass
            + sparkle(320, 90, 0.8))


def soda():
    """汽水: a fizzy soda bottle with bubbles bursting out of the top."""
    bottle = (f'<path d="M172 60 H228 V100 C228 130 268 150 268 196 V334 q0 20 -20 20 H152 q-20 0 -20 -20 V196 '
              f'C132 150 172 130 172 100 Z" fill="#c9f0e3" {LINE}/>')
    drink = '<path d="M138 196 H262 V334 q0 14 -14 14 H152 q-14 0 -14 -14 Z" fill="#7fd8c0" opacity=".85"/>'
    label = (f'<rect x="132" y="226" width="136" height="64" fill="#e8504a" {THIN}/>'
             + stroke("M156 250 q22 -16 44 0 q22 16 44 0", "#fff", 7) + stroke("M160 270 H240", "#ffd6dd", 5))
    cap = f'<rect x="164" y="44" width="72" height="22" rx="6" fill="#5b8ee6" {LINE}/>'
    flying = (f'<g transform="rotate(28 300 52)"><rect x="268" y="40" width="60" height="20" rx="6" fill="#5b8ee6" {LINE}/>'
              + "".join(f'<path d="M{x} 60 v6" stroke="{INK}" stroke-width="3"/>' for x in range(276, 326, 10)) + '</g>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="#7fd8c0" stroke-width="3"/>'
                      for x, y, r in [(160, 320, 7), (200, 330, 5), (240, 312, 8), (176, 214, 6), (226, 206, 5), (200, 160, 7),
                                      (190, 120, 5), (212, 92, 6)])
    fizz = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e9fbf5" {THIN}/>'
                   for x, y, r in [(170, 30, 12), (200, 22, 15), (232, 28, 11), (148, 52, 8), (252, 44, 8), (120, 30, 6), (276, 18, 6)])
    shine = stroke("M150 210 V320", "#fff", 9, .7)
    return (shadow(200, 364, 100, 9) + bottle + drink + bubbles + label + shine + cap + fizz + flying
            + sparkle(80, 120, 0.8) + sparkle(330, 200, 0.7, "#8fc3ea"))


def pliers():
    """鉗子: a pair of pliers with blue rubber handles."""
    g = ('<g transform="rotate(-40 200 200)">'
         # handles
         f'<path d="M190 214 C176 260 168 320 170 372 q0 14 -14 12 q-14 -2 -14 -16 C140 310 152 256 178 206 Z" fill="#5b8ee6" {LINE}/>'
         f'<path d="M210 214 C224 260 232 320 230 372 q0 14 14 12 q14 -2 14 -16 C260 310 248 256 222 206 Z" fill="#5b8ee6" {LINE}/>'
         + stroke("M160 300 q4 -40 16 -70", "#fff", 6, .5) + stroke("M236 300 q-2 -30 -8 -56", "#fff", 6, .3) +
         # jaws
         f'<path d="M172 210 C160 160 168 110 192 70 L200 70 L200 210 Z" fill="#c9d3dd" {LINE}/>'
         f'<path d="M228 210 C240 160 232 110 208 70 L200 70 L200 210 Z" fill="#aab6c2" {LINE}/>'
         + stroke("M200 80 V164", INK, 4)
         + "".join(stroke(f"M188 {y} h8 M204 {y} h8", "#7d8394", 3) for y in (96, 114, 132, 150)) +
         f'<circle cx="200" cy="190" r="16" fill="#d9e2ea" {LINE}/><circle cx="200" cy="190" r="5" fill="{INK}"/>'
         + stroke("M180 150 q-2 -30 10 -56", "#fff", 5, .8) +
         '</g>')
    return shadow(200, 360, 130, 9) + g + sparkle(330, 80, 0.8) + sparkle(70, 300, 0.7, "#8fc3ea")


def chocolate():
    """巧克力: a chocolate bar half out of its red wrapper and foil, one piece broken off."""
    g = '<g transform="rotate(-16 200 200)">'
    bar = f'<rect x="80" y="110" width="200" height="200" rx="10" fill="#7a4a30" {LINE}/>'
    squares = "".join(f'<rect x="{90 + c * 64}" y="{120 + r * 62}" width="54" height="52" rx="8" fill="#93593a" stroke="#5e3522" stroke-width="3"/>'
                      + stroke(f"M{98 + c * 64} {130 + r * 62} h22", "#b8784f", 5, .9)
                      for r in range(3) for c in range(3) if not (r == 0 and c == 0))
    bite = f'<rect x="84" y="114" width="64" height="62" fill="#fff8ef" opacity="0"/>'
    foil = f'<path d="M70 230 L80 214 L96 226 L112 212 L130 228 L150 214 L172 230 L194 214 L214 228 L236 212 L256 228 L276 214 L292 230 V350 H70 Z" fill="#dfe6ee" {LINE}/>'
    wrap = (f'<rect x="64" y="264" width="234" height="96" rx="8" fill="#e8504a" {LINE}/>'
            + stroke("M90 300 q40 -26 80 0 q40 26 90 -4", "#fff", 8) + stroke("M96 334 H250", "#ffd6dd", 5))
    g += foil + bar + squares + bite + wrap + '</g>'
    piece = (f'<g transform="translate(78,80) rotate(-30)"><rect x="-27" y="-26" width="54" height="52" rx="8" fill="#93593a" {LINE}/>'
             + stroke("M-18 -16 h22", "#b8784f", 5) + '</g>')
    crumbs = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#93593a" {THIN}/>' for x, y, r in [(130, 70, 5), (52, 140, 4)])
    return shadow(200, 360, 140, 9) + g + piece + crumbs + sparkle(330, 70, 0.9) + sparkle(350, 300, 0.7, "#f9b7c6")


def seesaw():
    """蹺蹺板: a seesaw on grass with two friends, one up and one down."""
    grass = f'<path d="M20 330 C100 316 300 316 380 330 V350 q0 12 -12 12 H32 q-12 0 -12 -12 Z" fill="#a5d98a" {LINE}/>'
    base = f'<path d="M200 230 L150 330 H250 Z" fill="#e8504a" {LINE}/><circle cx="200" cy="240" r="12" fill="#f6c453" {THIN}/>'
    plank = ('<g transform="rotate(-18 200 236)">'
             f'<rect x="30" y="222" width="340" height="26" rx="12" fill="#f6c453" {LINE}/>'
             + stroke("M50 230 H350", "#fff4c7", 5)
             + f'<path d="M86 222 v-34 M70 188 h32 M314 222 v-34 M298 188 h32" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
             + '</g>')
    left = pet("cat-happy", 78, 282, 130)
    right = pet("rabbit-happy", 322, 176, 130, flip=True)
    return (shadow(200, 340, 170, 8) + grass + base + plank + left + right + sparkle(330, 50, 0.8) + sparkle(60, 80, 0.7, "#f9b7c6"))


def submarine():
    """潛水艇: a yellow submarine under the sea with a periscope and portholes."""
    sea = f'<rect x="20" y="36" width="360" height="324" rx="34" fill="#bfe3f5" {LINE}/>'
    waves = stroke("M40 70 q20 -12 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0", "#fff", 6, .8)
    weed = f'<path d="M60 356 C40 320 80 300 56 270 C84 290 70 320 82 356 Z" fill="#8fd07d" {THIN}/><path d="M330 356 C316 330 346 314 330 290 C356 306 346 330 350 356 Z" fill="#8fd07d" {THIN}/>'
    tower = (f'<path d="M168 156 H246 V200 H158 Z" fill="#f6c453" {LINE}/>'
             f'<path d="M222 156 V104 H262" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>'
             f'<path d="M222 156 V104 H262" fill="none" stroke="#9aa6b2" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>')
    body = f'<path d="M80 250 C80 210 120 194 170 194 H280 C330 194 356 222 356 252 C356 286 326 306 280 306 H150 C110 306 80 290 80 250 Z" fill="#ffd23f" {LINE}/>'
    ports = "".join(f'<circle cx="{x}" cy="250" r="18" fill="#8fc3ea" {LINE}/><circle cx="{x - 5}" cy="245" r="5" fill="#fff"/>' for x in (170, 226, 282))
    prop = (f'<rect x="64" y="238" width="22" height="24" rx="4" fill="#9aa6b2" {THIN}/>'
            f'<path d="M62 250 q-14 -40 -26 -20 q0 20 26 20 q-14 40 -26 20 q0 -20 26 -20 Z" fill="#e8504a" {THIN}/>')
    shine = stroke("M120 218 q30 -12 70 -14", "#fff", 7, .7)
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e9f5fc" {THIN}/>' for x, y, r in [(46, 196, 9), (36, 160, 6), (50, 128, 5), (300, 160, 6)])
    fish = f'<path d="M300 116 q20 -18 40 0 q-20 18 -40 0 Z M300 116 l-12 -10 v20 Z" fill="#f48f9b" {THIN}/>'
    return (sea + waves + weed + tower + body + ports + prop + shine + bubbles + fish)


def green_pepper():
    """青椒: a shiny green bell pepper."""
    body = (f'<path d="M200 120 C150 96 92 112 84 178 C76 240 96 316 150 334 C172 342 188 330 200 322 '
            f'C212 330 228 342 250 334 C304 316 324 240 316 178 C308 112 250 96 200 120 Z" fill="#6cbf4f" {LINE}/>')
    lobes = stroke("M150 150 C140 210 148 280 166 326 M250 150 C260 210 252 280 234 326", "#4e9a38", 5)
    shine = stroke("M116 170 C108 210 112 250 124 280", "#fff", 12, .7) + stroke("M206 150 q14 -6 26 0", "#fff", 6, .6)
    cap = f'<path d="M160 118 C170 96 230 96 240 118 C226 132 174 132 160 118 Z" fill="#4e9a38" {LINE}/>'
    stem = f'<path d="M194 106 C192 78 206 56 230 50 q8 8 0 16 C216 70 208 86 210 108 Z" fill="#5a8a3a" {LINE}/>'
    return shadow(200, 352, 120, 10) + body + lobes + shine + cap + stem + sparkle(320, 90, 0.8) + sparkle(70, 90, 0.6)


def ball():
    """球: a bright beach ball with coloured panels."""
    cx, cy, r = 200, 200, 150
    defs = f'<defs><clipPath id="q-ball"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath></defs>'
    colors = ["#e8504a", "#ffffff", "#f6c453", "#ffffff", "#5b8ee6", "#ffffff"]
    px, py = 160, 110  # top pole, seen a little from above
    panels = ""
    for i, c in enumerate(colors):
        a0 = math.radians(i * 60 - 90)
        a1 = math.radians((i + 1) * 60 - 90)
        x0, y0 = cx + 260 * math.cos(a0), cy + 260 * math.sin(a0)
        x1, y1 = cx + 260 * math.cos(a1), cy + 260 * math.sin(a1)
        panels += f'<path d="M{px} {py} Q{(px + x0) / 2 + 20} {(py + y0) / 2 + 20} {x0} {y0} L{x1} {y1} Q{(px + x1) / 2 + 20} {(py + y1) / 2 + 20} {px} {py} Z" fill="{c}" {THIN}/>'
    cap = f'<ellipse cx="{px}" cy="{py}" rx="26" ry="20" fill="#fff" {THIN}/>'
    outline = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" {LINE}/>'
    shine = stroke("M100 230 C96 270 116 300 140 316", "#fff", 10, .6)
    return (shadow(200, 362, 120, 11) + defs + f'<g clip-path="url(#q-ball)">{panels}{cap}</g>' + outline + shine
            + sparkle(340, 60, 0.8))


# ---------- ㄒ ----------

def washing_machine():
    """洗衣機: a front-loading washing machine with clothes and suds spinning inside."""
    box = f'<rect x="76" y="44" width="248" height="306" rx="22" fill="#f4f8fb" {LINE}/>'
    top = (f'<path d="M76 110 H324" {LINE}/>'
           f'<rect x="98" y="66" width="70" height="26" rx="8" fill="#d9e2ea" {THIN}/>'
           f'<circle cx="260" cy="78" r="16" fill="#d9e2ea" {THIN}/>' + stroke("M260 78 L268 70", INK, 4)
           + f'<circle cx="296" cy="78" r="8" fill="#a5d98a" {THIN}/>')
    door = f'<circle cx="200" cy="230" r="92" fill="#d9e2ea" {LINE}/>'
    glass = f'<circle cx="200" cy="230" r="72" fill="#9fd3f2" {THIN}/>'
    defs = '<defs><clipPath id="q-wm"><circle cx="200" cy="230" r="72"/></clipPath></defs>'
    inside = ('<g clip-path="url(#q-wm)">'
              f'<path d="M120 250 q40 -20 80 0 t80 0 V320 H120 Z" fill="#5b8ee6" opacity=".55"/>'
              f'<path d="M150 230 l20 -30 l30 10 l-6 40 l-40 -4 Z" fill="#f48f9b" {THIN}/>'
              f'<path d="M210 200 h44 l-6 40 h-32 Z" fill="#f6c453" {THIN}/>'
              f'<path d="M190 262 q20 -12 50 2 l-6 24 q-20 -6 -40 0 Z" fill="#a5d98a" {THIN}/>'
              + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity=".95"/>' for x, y, r in [(150, 190, 10), (166, 176, 7), (240, 270, 9), (256, 252, 6), (182, 290, 8)])
              + stroke("M150 186 q24 -24 52 -24", "#fff", 8, .7) + '</g>')
    hinge = f'<rect x="284" y="214" width="14" height="32" rx="5" fill="#b9c9d8" {THIN}/>'
    feet = f'<rect x="96" y="348" width="30" height="12" rx="4" fill="#b9c9d8" {THIN}/><rect x="274" y="348" width="30" height="12" rx="4" fill="#b9c9d8" {THIN}/>'
    suds = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e9f5fc" {THIN}/>' for x, y, r in [(352, 150, 12), (364, 118, 8), (44, 300, 10)])
    return shadow(200, 362, 140, 8) + box + top + defs + door + glass + inside + hinge + feet + suds


def straw():
    """吸管: three striped bendy drinking straws."""
    def one(x, color, ang):
        d = f"M{x} 350 V150 q0 -30 30 -50 L{x + 70} 54"
        return (f'<g transform="rotate({ang} {x} 350)">'
                f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>'
                f'<path d="{d}" fill="none" stroke="#fff" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>'
                f'<path d="{d}" fill="none" stroke="{color}" stroke-width="24" stroke-dasharray="18 18" stroke-linejoin="round"/>'
                + "".join(stroke(f"M{x - 12} {y} h24", "#c9b8a6", 2.5) for y in (128, 140, 152))
                + '</g>')
    return (shadow(200, 366, 130, 8) + one(110, "#e8504a", -8) + one(190, "#5b8ee6", 0) + one(270, "#a5d98a", 8)
            + sparkle(340, 220, 0.8) + sparkle(60, 120, 0.7, "#f9b7c6"))


def rhino():
    """犀牛: a grey rhino standing sideways with two horns."""
    G, D = "#b9bec8", "#9aa0ad"
    legs = "".join(f'<rect x="{x}" y="240" width="40" height="96" rx="14" fill="{D if i % 2 else G}" {LINE}/>'
                   f'<path d="M{x + 8} 330 v6 M{x + 20} 330 v6 M{x + 32} 330 v6" stroke="{INK}" stroke-width="3"/>'
                   for i, x in enumerate([120, 160, 262, 296]))
    tail = stroke("M340 200 q22 14 14 44", INK, 5) + f'<path d="M352 238 q-10 12 2 22 q10 -10 -2 -22 Z" fill="{INK}"/>'
    body = f'<path d="M110 200 C110 140 170 120 240 124 C310 128 348 160 346 210 C344 260 300 280 230 282 C160 284 110 262 110 200 Z" fill="{G}" {LINE}/>'
    folds = stroke("M180 140 C170 180 172 230 184 270 M290 140 C300 180 300 230 290 270", "#9aa0ad", 5)
    head = f'<path d="M140 160 C110 140 64 150 46 190 C34 220 46 252 80 258 C120 266 150 250 164 220 Z" fill="{G}" {LINE}/>'
    horn1 = f'<path d="M56 196 C44 166 36 130 44 98 C64 124 80 160 84 196 Z" fill="#fff4e6" {LINE}/>'
    horn2 = f'<path d="M96 170 C94 152 98 136 108 126 C116 142 120 158 118 172 Z" fill="#fff4e6" {THIN}/>'
    ear = f'<path d="M140 152 C134 126 146 108 162 104 C168 124 162 142 152 158 Z" fill="{G}" {THIN}/>'
    eye = (f'<ellipse cx="118" cy="196" rx="7" ry="8.5" fill="{EYE}"/><circle cx="120" cy="193" r="2.6" fill="#fff"/>'
           f'<ellipse cx="104" cy="226" rx="12" ry="7" fill="{BLUSH}" opacity=".75"/>')
    nose = stroke("M54 236 q6 4 12 0", EYE, 4) + stroke("M60 250 q12 6 24 2", EYE, 4)
    return (shadow(220, 340, 160, 10) + tail + legs + body + folds + head + ear + horn2 + horn1 + eye + nose
            + sparkle(340, 70, 0.8))


def cricket():
    """蟋蟀: a brown cricket with long feelers and big jumping legs, chirping music notes."""
    antenna = stroke("M108 176 C80 120 90 70 140 40 M116 170 C120 110 160 80 210 74", INK, 4)
    back_leg = (f'<path d="M206 236 C220 170 290 120 330 128 C346 134 342 154 326 160 C290 170 250 210 236 250 Z" fill="#a8693d" {LINE}/>'
                + stroke("M318 154 C326 200 340 260 356 306 M356 306 h22", INK, 7)
                + stroke("M240 214 l14 -8 M262 186 l14 -8 M286 162 l14 -6", "#6b4230", 4))
    legs = stroke("M150 250 L130 300 L110 304 M190 256 L196 306 L178 314", INK, 6)
    body = f'<path d="M110 210 C110 170 170 160 230 170 C290 180 330 210 316 244 C300 274 230 276 170 266 C130 260 110 240 110 210 Z" fill="#8a5a3a" {LINE}/>'
    wing = (f'<path d="M160 180 C210 160 290 176 318 222 C280 236 210 236 166 224 Z" fill="#b8784f" {THIN}/>'
            + stroke("M178 200 C220 196 270 204 306 222 M200 186 l10 40 M240 186 l6 44 M276 196 l4 34", "#6b4230", 3))
    head = f'<circle cx="114" cy="206" r="38" fill="#a8693d" {LINE}/>'
    eye = (f'<ellipse cx="104" cy="198" rx="9" ry="11" fill="{EYE}"/><circle cx="107" cy="194" r="3.2" fill="#fff"/>'
           f'<ellipse cx="96" cy="226" rx="10" ry="6" fill="{BLUSH}" opacity=".75"/>')
    mouth = stroke("M80 220 q6 6 12 0", EYE, 3.5)
    notes = (f'<path d="M268 120 v-50 l40 -10 v46" fill="none" {LINE}/>'
             f'<ellipse cx="258" cy="122" rx="13" ry="10" fill="#f6c453" {THIN}/><ellipse cx="298" cy="108" rx="13" ry="10" fill="#f6c453" {THIN}/>'
             f'<path d="M350 70 v-36" fill="none" {THIN}/><ellipse cx="342" cy="72" rx="10" ry="8" fill="#f48f9b" {THIN}/>')
    leaf = f'<path d="M50 326 C120 300 260 300 360 318 C280 340 140 344 50 326 Z" fill="#a5d98a" {THIN}/>'
    return (shadow(210, 330, 150, 8) + leaf + antenna + legs + body + wing + back_leg + head + eye + mouth + notes)


def clown():
    """小丑: a clown with a red nose, rainbow hair, white face paint and a big smile."""
    collar = "".join(f'<path d="M{200 + 80 * math.cos(math.radians(a))} {336 + 30 * math.sin(math.radians(a))} '
                     f'q{30 * math.cos(math.radians(a + 25))} {14} {50 * math.cos(math.radians(a + 40))} 0" fill="none" {THIN}/>'
                     for a in [])
    body = f'<path d="M110 380 C110 320 150 300 200 300 C250 300 290 320 290 380 Z" fill="#a5d98a" {LINE}/>'
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="9" fill="#f6c453" {THIN}/>' for x, y in [(150, 352), (250, 352), (200, 370)])
    ruff = "".join(f'<circle cx="{x}" cy="{y}" r="22" fill="{c}" {LINE}/>'
                   for x, y, c in [(130, 300, "#f48f9b"), (164, 312, "#8fc3ea"), (200, 316, "#f6c453"), (236, 312, "#8fc3ea"), (270, 300, "#f48f9b")])
    hair = (f'<circle cx="94" cy="170" r="46" fill="#e8504a" {LINE}/><circle cx="306" cy="170" r="46" fill="#e8504a" {LINE}/>'
            f'<circle cx="92" cy="224" r="36" fill="#f6a33a" {LINE}/><circle cx="308" cy="224" r="36" fill="#f6a33a" {LINE}/>')
    head = f'<circle cx="200" cy="190" r="100" fill="#fffaf5" {LINE}/>'
    hat = (f'<path d="M150 104 L208 20 L252 104 Z" fill="#5b8ee6" {LINE}/>'
           f'<circle cx="208" cy="22" r="14" fill="#f6c453" {THIN}/>'
           f'<circle cx="190" cy="76" r="7" fill="#fff"/><circle cx="222" cy="58" r="6" fill="#fff"/>')
    eyes = "".join(f'<path d="M{x} 136 l-12 18 l12 18 l12 -18 Z" fill="#8fc3ea" opacity=".85"/>'
                   f'<ellipse cx="{x}" cy="160" rx="8" ry="10" fill="{EYE}"/><circle cx="{x + 3}" cy="156" r="3" fill="#fff"/>'
                   for x in (160, 240))
    mouth = (f'<path d="M134 214 C150 270 250 270 266 214 C240 232 160 232 134 214 Z" fill="#e8504a" {LINE}/>'
             f'<path d="M152 226 C170 250 230 250 248 226" fill="#fff" opacity=".0"/>')
    nose = f'<circle cx="200" cy="198" r="24" fill="#e8504a" {LINE}/><circle cx="192" cy="190" r="7" fill="#fff" opacity=".8"/>'
    cheeks = f'<ellipse cx="128" cy="204" rx="14" ry="9" fill="{BLUSH}"/><ellipse cx="272" cy="204" rx="14" ry="9" fill="{BLUSH}"/>'
    return (shadow(200, 382, 120, 6) + collar + body + dots + hair + head + hat + eyes + cheeks + mouth + nose + ruff
            + sparkle(340, 60, 0.8) + sparkle(56, 70, 0.7, "#f9b7c6"))


def xiangqi():
    """象棋: round wooden Chinese chess pieces 車, 卒 and 兵 on a board."""
    board = (f'<path d="M30 220 L370 220 L390 350 L10 350 Z" fill="#f2d39a" {LINE}/>'
             + stroke("M60 240 L46 340 M140 240 L136 340 M220 240 L226 340 M300 240 L316 340 M24 270 H376 M18 306 H382", "#c99a4a", 3))

    def disc(x, y, r, ink, chars):
        return (f'<ellipse cx="{x}" cy="{y + 14}" rx="{r}" ry="{r * .92}" fill="#d9a86a" {LINE}/>'
                f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f8dfb0" {LINE}/>'
                f'<circle cx="{x}" cy="{y}" r="{r * .8}" fill="none" stroke="{ink}" stroke-width="4"/>'
                f'<g transform="translate({x},{y}) scale({r / 70})">{chars(ink)}</g>')

    def che(c):  # 車
        return stroke("M-34 -42 H34 M-26 -24 H26 V18 H-26 Z M-26 -3 H26 M0 -54 V52 M-38 34 H38", c, 9)

    def zu(c):  # 卒
        return stroke("M0 -56 V-46 M-36 -40 H36 M-14 -34 L-30 -10 M-14 -34 L-4 -18 M18 -34 L4 -10 M18 -34 L30 -18 "
                      "M-40 6 H40 M0 -6 V56", c, 8)

    def bing(c):  # 兵
        return stroke("M24 -58 Q0 -48 -24 -44 M-24 -44 V4 M-24 -20 H28 M8 -44 V4 M-46 6 H46 M-14 22 L-34 50 M14 22 L34 50", c, 8)
    return (board + disc(120, 186, 72, "#d0453f", che) + disc(282, 150, 62, "#3f3a40", zu)
            + disc(236, 278, 64, "#d0453f", bing) + sparkle(50, 70, 0.8) + sparkle(356, 60, 0.7))


def sausage():
    """香腸: two glossy Taiwanese grilled sausages on sticks with a garlic clove."""
    def one(ang, x):
        return (f'<g transform="rotate({ang} {x} 230)">'
                f'<rect x="{x - 6}" y="230" width="12" height="150" rx="5" fill="#e8c38f" {THIN}/>'
                f'<path d="M{x - 34} 70 C{x - 40} 40 {x + 40} 40 {x + 34} 70 L{x + 34} 250 C{x + 40} 280 {x - 40} 280 {x - 34} 250 Z" fill="#d0453f" {LINE}/>'
                + "".join(stroke(f"M{x - 26} {y} l52 -14", "#8f2a24", 6, .8) for y in (110, 160, 210))
                + stroke(f"M{x - 18} 70 V230", "#fff", 8, .55)
                + f'<path d="M{x - 6} 40 q6 -16 12 0" fill="none" {THIN}/>'
                + '</g>')
    garlic = (f'<path d="M320 340 C290 340 286 300 318 288 L324 272 L330 288 C362 300 356 340 320 340 Z" fill="#fffaf0" {LINE}/>'
              + stroke("M322 296 q-8 20 -2 40", "#e8d8c0", 4))
    steam = stroke("M60 120 q-14 -20 0 -40 q14 -20 0 -40 M340 140 q-14 -20 0 -40 q14 -20 0 -40", "#e8d8c0", 6, .8)
    return shadow(200, 362, 140, 9) + steam + one(-12, 160) + one(12, 240) + garlic + sparkle(320, 220, 0.7)


def suit():
    """西裝: a dark blue suit jacket with a white shirt and red tie."""
    jacket = (f'<path d="M140 52 L80 84 C60 94 54 110 54 130 V352 H346 V130 C346 110 340 94 320 84 L260 52 Z" fill="#3f5f9e" {LINE}/>')
    shirt = f'<path d="M150 52 H250 L234 240 H166 Z" fill="#ffffff" {THIN}/>'
    collar = f'<path d="M150 52 L176 104 L200 66 L224 104 L250 52 Z" fill="#ffffff" {THIN}/>'
    tie = (f'<path d="M188 72 H212 L206 96 H194 Z" fill="#e8504a" {THIN}/>'
           f'<path d="M194 96 H206 L222 236 L200 262 L178 236 Z" fill="#e8504a" {THIN}/>'
           + stroke("M190 130 L212 116 M186 170 L216 150 M184 210 L218 186", "#f48f9b", 5, .8))
    lapels = (f'<path d="M140 52 L150 52 L196 270 L160 220 L118 150 L150 130 L120 104 Z" fill="#33508a" {LINE}/>'
              f'<path d="M260 52 L250 52 L204 270 L240 220 L282 150 L250 130 L280 104 Z" fill="#33508a" {LINE}/>')
    buttons = f'<circle cx="200" cy="292" r="8" fill="#f6c453" {THIN}/><circle cx="200" cy="326" r="8" fill="#f6c453" {THIN}/>'
    pocket = (f'<path d="M262 200 H318" stroke="{INK}" stroke-width="4"/>'
              f'<path d="M272 200 l8 -20 l8 14 l8 -18 l8 24 Z" fill="#f6c453" {THIN}/>'
              f'<path d="M84 286 H136 M264 286 H316" stroke="{INK}" stroke-width="4"/>')
    sleeves = stroke("M72 140 V352 M328 140 V352", "#33508a", 5, .7)
    return (shadow(200, 366, 150, 8) + jacket + sleeves + shirt + collar + tie + lapels + buttons + pocket
            + sparkle(360, 60, 0.7) + sparkle(40, 60, 0.7, "#f9b7c6"))


def chick():
    """小雞: a fluffy yellow baby chick standing in a cracked eggshell."""
    feet = stroke("M180 306 v22 m-12 6 l12 -6 l12 6 M222 306 v22 m-12 6 l12 -6 l12 6", "#f2a33a", 6)
    body = f'<path d="M110 220 C110 140 150 92 200 92 C250 92 290 140 290 220 C290 290 250 316 200 316 C150 316 110 290 110 220 Z" fill="#ffe066" {LINE}/>'
    tuft = f'<path d="M190 96 C180 70 196 56 204 74 C210 56 230 62 214 94 Z" fill="#ffe066" {LINE}/>'
    wings = (f'<path d="M114 222 C90 210 82 240 96 252 C104 260 116 258 122 250 Z" fill="#ffd23f" {LINE}/>'
             f'<path d="M286 222 C310 210 318 240 304 252 C296 260 284 258 278 250 Z" fill="#ffd23f" {LINE}/>')
    beak = f'<path d="M188 176 L212 176 L200 194 Z" fill="#f2a33a" {THIN}/>'
    eyes = "".join(f'<ellipse cx="{x}" cy="158" rx="9" ry="11" fill="{EYE}"/><circle cx="{x + 3}" cy="154" r="3.2" fill="#fff"/>' for x in (168, 232))
    blush = f'<ellipse cx="146" cy="190" rx="14" ry="8" fill="{BLUSH}" opacity=".8"/><ellipse cx="254" cy="190" rx="14" ry="8" fill="{BLUSH}" opacity=".8"/>'
    shell = (f'<path d="M96 262 L126 236 L150 262 L176 232 L200 260 L226 232 L250 262 L276 236 L304 262 '
             f'C306 320 266 350 200 350 C134 350 94 320 96 262 Z" fill="#fffaf0" {LINE}/>'
             + stroke("M120 300 q30 20 60 10", "#efe3d0", 6))
    top_shell = f'<path d="M286 70 C300 40 350 40 356 76 L344 66 L330 80 L316 66 L300 82 Z" fill="#fffaf0" {LINE}/>'
    shine = stroke("M140 140 q14 -26 40 -34", "#fff", 7, .7)
    return (shadow(200, 360, 120, 9) + body + tuft + wings + shine + beak + eyes + blush + shell + top_shell
            + sparkle(60, 80, 0.8) + feet[:0])


def shiitake():
    """香菇: brown shiitake mushrooms with pale cracks on the caps."""
    def one(x, y, s, flip=False):
        sc = f"scale({-s},{s})" if flip else f"scale({s})"
        return (f'<g transform="translate({x},{y}) {sc}">'
                f'<path d="M-24 -10 C-30 40 -28 90 -20 110 H20 C28 90 30 40 24 -10 Z" fill="#f6ead6" {LINE}/>'
                + stroke("M-10 10 V96", "#e0cdb0", 5) +
                f'<path d="M-110 0 C-110 -70 -60 -104 0 -104 C60 -104 110 -70 110 0 C80 12 -80 12 -110 0 Z" fill="#8a5232" {LINE}/>'
                f'<path d="M-104 0 C-80 14 80 14 104 0 C80 26 -80 26 -104 0 Z" fill="#f3dfc0" {THIN}/>'
                + stroke("M-60 -60 l20 6 l-6 16 M10 -86 l-8 18 l18 4 M50 -46 l18 8 l-4 16 M-30 -30 l14 -2", "#f3dfc0", 5)
                + stroke("M-80 -40 q20 -40 60 -52", "#a8693d", 8, .8)
                + '</g>')
    return (shadow(200, 352, 150, 10) + one(260, 196, 0.85, True) + one(150, 232, 1.0)
            + sparkle(60, 70, 0.8) + sparkle(350, 60, 0.7, "#f9b7c6"))


ART = {
    "goldfish": goldfish,
    "mirror": mirror,
    "ring": ring,
    "clothes-pin": clothes_pin,
    "police-car": police_car,
    "guitar": guitar,
    "parachute": parachute,
    "robot": robot,
    "pyramid": pyramid,
    "taxi": taxi,
    "racket": racket,
    "wallet": wallet,
    "earthworm": earthworm,
    "soda": soda,
    "pliers": pliers,
    "chocolate": chocolate,
    "seesaw": seesaw,
    "submarine": submarine,
    "green-pepper": green_pepper,
    "ball": ball,
    "washing-machine": washing_machine,
    "straw": straw,
    "rhino": rhino,
    "cricket": cricket,
    "clown": clown,
    "xiangqi": xiangqi,
    "sausage": sausage,
    "suit": suit,
    "chick": chick,
    "shiitake": shiitake,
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
