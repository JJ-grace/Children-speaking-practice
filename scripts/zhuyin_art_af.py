#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part af.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_af.py                  # every picture in this part
    python3 scripts/zhuyin_art_af.py tape             # one picture
    python3 scripts/zhuyin_art_af.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _circ(cx, cy, r):
    return f"M{cx - r} {cy} a{r} {r} 0 1 0 {2 * r} 0 a{r} {r} 0 1 0 {-2 * r} 0 Z"


def _star(cx, cy, r, ri=None, n=5, rot=-90):
    ri = ri or r * 0.48
    pts = []
    for i in range(n * 2):
        rr = r if i % 2 == 0 else ri
        a = math.radians(rot + i * 180 / n)
        pts.append(f"{cx + rr * math.cos(a):.1f},{cy + rr * math.sin(a):.1f}")
    return " ".join(pts)


SEG = {"0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc",
       "7": "abc", "8": "abcdefg", "9": "abcdfg"}


def _digit(ch, x, y, w, h, color="#4a4f5e", sw=5):
    pts = {"a": (x, y, x + w, y), "b": (x + w, y, x + w, y + h / 2), "c": (x + w, y + h / 2, x + w, y + h),
           "d": (x, y + h, x + w, y + h), "e": (x, y + h / 2, x, y + h), "f": (x, y, x, y + h / 2),
           "g": (x, y + h / 2, x + w, y + h / 2)}
    d = " ".join(f"M{a} {b} L{c} {e}" for a, b, c, e in (pts[s] for s in SEG[ch]))
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{sw}" stroke-linecap="round"/>'


def _thick(d, w, color, outline=INK):
    return (f'<path d="{d}" fill="none" stroke="{outline}" stroke-width="{w + 7}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


# ---------- ㄏ ----------

def _bean(x, y, rot=0, s=1.0):
    return (f'<g transform="translate({x},{y}) rotate({rot}) scale({s})">'
            f'<path d="M-15 1 C-15 -10 -4 -11 0 -9 C4 -11 15 -10 15 1 C15 10 6 11 0 9 C-6 11 -15 10 -15 1 Z" fill="#b8323f" {THIN}/>'
            '<ellipse cx="-5" cy="-4" rx="4" ry="2" fill="#fff" opacity=".6"/>'
            '<path d="M-3 7 h6" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g>')


def red_beans():
    """紅豆: a wooden bowl heaped with small shiny red beans, a few spilled in front."""
    back = f'<ellipse cx="200" cy="222" rx="142" ry="26" fill="#a9784f" {LINE}/>'
    beans = []
    rows = 6
    for r in range(rows - 1, -1, -1):
        y = 224 - r * 16
        half = 136 * math.sqrt(max(0.0, 1 - (r / rows) ** 2))
        n = max(1, int(half * 2 / 27))
        for i in range(n + 1):
            x = 200 - half + i * (2 * half / max(n, 1)) + (6 if r % 2 else -4)
            beans.append(_bean(round(x), y, (i * 37 + r * 23) % 60 - 30))
    bowl = (f'<path d="M58 222 Q200 254 342 222 Q334 338 200 344 Q66 338 58 222 Z" fill="#d9a877" {LINE}/>'
            '<path d="M86 262 Q200 286 314 262 M100 298 Q200 318 300 298" fill="none" stroke="#c4935f" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M84 244 q8 30 30 52" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>')
    spill = "".join(_bean(x, y, r, 1.0) for x, y, r in [(58, 352, 20), (90, 364, -30), (318, 358, 10), (350, 346, -20), (290, 370, 40)])
    return shadow(200, 352, 150, 9) + back + "".join(beans) + bowl + spill + sparkle(338, 110, 0.8) + sparkle(62, 140, 0.6, "#f48f9b")


def locust():
    """蝗蟲: a green locust seen from the side with big striped hind legs and long feelers."""
    g = ['<g transform="translate(-14,34)">']
    g.append(_thick("M138 226 L118 270 L98 290", 6, "#8fb456"))
    g.append(_thick("M180 230 L192 272 L176 296", 6, "#8fb456"))
    g.append(_thick("M300 150 L352 300 L378 300", 8, "#7da348"))
    g.append(f'<ellipse cx="262" cy="176" rx="66" ry="20" fill="#8fb456" transform="rotate(-48 262 176)" {LINE}/>')
    g.append(f'<path d="M98 200 Q104 166 160 166 L300 170 Q352 176 354 200 Q350 226 300 230 L160 234 Q104 238 98 200 Z" fill="#b5d277" {LINE}/>')
    g.append('<path d="M220 182 v42 M250 180 v46 M280 182 v44 M310 184 v40" stroke="#8fb456" stroke-width="4" stroke-linecap="round"/>')
    g.append(f'<path d="M150 178 Q250 146 352 188 Q262 192 150 196 Z" fill="#cdb57e" {LINE}/>')
    g.append('<path d="M180 184 Q260 170 330 186 M200 190 Q250 182 300 186" fill="none" stroke="#a88f5c" stroke-width="3"/>')
    g.append(_thick("M324 104 L372 286 L396 288", 9, "#a9c46a"))
    g.append(f'<ellipse cx="282" cy="168" rx="70" ry="23" fill="#a9c46a" transform="rotate(-50 282 168)" {LINE}/>')
    g.append('<path d="M262 196 l16 -14 M276 176 l16 -14 M290 156 l14 -14" stroke="#7da348" stroke-width="5" stroke-linecap="round"/>')
    g.append('<path d="M346 190 l10 -4 M352 214 l10 -4 M358 238 l10 -4 M364 262 l10 -4" stroke="#8a6a55" stroke-width="3" stroke-linecap="round"/>')
    g.append(f'<path d="M96 164 Q60 110 30 56 M110 160 Q100 100 104 40" fill="none" {THIN}/>')
    g.append(f'<ellipse cx="96" cy="204" rx="44" ry="46" fill="#c3dc88" {LINE}/>')
    g.append(f'<ellipse cx="84" cy="194" rx="14" ry="17" fill="{EYE}"/><circle cx="88" cy="188" r="5" fill="#fff"/>')
    g.append(f'<ellipse cx="80" cy="222" rx="10" ry="6" fill="{BLUSH}" opacity=".75"/>')
    g.append(f'<path d="M62 232 q8 8 16 2" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>')
    g.append('</g>')
    return shadow(220, 336, 150, 8) + "".join(g) + sparkle(340, 70, 0.7)


def _button_badge(cx, cy, r, rim, inner, motif):
    return (f'<circle cx="{cx + r * 0.07}" cy="{cy + r * 0.09}" r="{r}" fill="#000" opacity=".12"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{rim}" {LINE}/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r * 0.78}" fill="{inner}" {THIN}/>'
            + motif +
            f'<path d="M{cx - r * 0.62} {cy - r * 0.25} A{r * 0.68} {r * 0.68} 0 0 1 {cx - r * 0.2} {cy - r * 0.64}" fill="none" stroke="#fff" stroke-width="{max(4, r * 0.09):.0f}" stroke-linecap="round" opacity=".75"/>')


def badge():
    """徽章: round pin badges on the flap of a canvas bag: a big star badge, a heart badge and a smile badge."""
    bag = (f'<rect x="30" y="40" width="340" height="320" rx="34" fill="#c9dcc0" {LINE}/>'
           '<rect x="46" y="56" width="308" height="288" rx="24" fill="none" stroke="#9ab98f" stroke-width="4" stroke-dasharray="10 9"/>')
    star = (f'<polygon points="{_star(232, 214, 72)}" fill="#f6c453" {LINE}/>' + face(232, 218, 0.7))
    big = _button_badge(232, 214, 116, "#e8504a", "#fff6e4", star)
    heart = ('<path d="M100 110 C86 92 60 102 66 124 C70 140 100 156 100 156 C100 156 130 140 134 124 C140 102 114 92 100 110 Z" '
             f'fill="#f48f9b" {THIN}/>')
    small1 = _button_badge(100, 124, 54, "#8fc3ea", "#ffffff", heart)
    smile = (f'<circle cx="94" cy="290" r="26" fill="#f6c453" {THIN}/>'
             f'<circle cx="86" cy="284" r="3.5" fill="{EYE}"/><circle cx="102" cy="284" r="3.5" fill="{EYE}"/>'
             f'<path d="M84 296 q10 10 20 0" fill="none" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>')
    small2 = _button_badge(94, 290, 48, "#a6dba0", "#ffffff", smile)
    return shadow(200, 366, 160, 8) + bag + small1 + small2 + big + sparkle(346, 76, 0.8, "#ffffff") + sparkle(340, 340, 0.6)


def hang_glider():
    """滑翔翼: a big striped triangle wing in the sky with a smiling person hanging under it, holding the bar."""
    clouds = (f'<g fill="#ffffff" {THIN}><path d="M26 314 q0 -26 30 -24 q10 -22 36 -12 q22 -4 26 18 q22 4 16 24 Z"/>'
              '<path d="M286 300 q0 -22 26 -20 q8 -20 32 -12 q18 -4 22 16 q20 4 14 22 Z"/></g>')
    nose = (200, 44)
    xs = [28, 85, 142, 200, 258, 315, 372]
    yf = lambda x: 180 + 14 * (abs(x - 200) / 172) ** 1.4
    cols = ["#f48f9b", "#f6c453", "#8fc3ea", "#8fc3ea", "#f6c453", "#f48f9b"]
    wedges = "".join(f'<polygon points="{nose[0]},{nose[1]} {xs[i]},{yf(xs[i]):.0f} {xs[i + 1]},{yf(xs[i + 1]):.0f}" fill="{cols[i]}"/>'
                     for i in range(6))
    edge = " ".join(f"L{x} {yf(x):.0f}" for x in range(372, 27, -4))
    wing = wedges + f'<path d="M200 44 L372 {yf(372):.0f} {edge} Z" fill="none" {LINE}/>'
    frame = (f'<path d="M200 180 L158 256 M200 180 L242 256" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
             f'<path d="M146 256 H254" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
             '<path d="M146 256 H254" stroke="#c9ccd6" stroke-width="4" stroke-linecap="round"/>')
    arms = (_thick("M184 312 L166 258", 14, "#f7b267") + _thick("M216 312 L234 258", 14, "#f7b267")
            + f'<circle cx="166" cy="256" r="11" fill="{SKIN}" {THIN}/><circle cx="234" cy="256" r="11" fill="{SKIN}" {THIN}/>')
    body = (f'<path d="M176 306 Q200 296 224 306 L228 350 H172 Z" fill="#f7b267" {LINE}/>'
            f'<path d="M180 350 L176 376 M220 350 L224 376" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
            '<path d="M180 350 L176 374 M220 350 L224 374" stroke="#5f6f9e" stroke-width="9" stroke-linecap="round"/>'
            f'<path d="M200 180 V300" stroke="{INK}" stroke-width="3"/>')
    head = (f'<circle cx="200" cy="282" r="26" fill="{SKIN}" {LINE}/>'
            f'<path d="M174 280 Q174 252 200 252 Q226 252 226 280 Q214 268 200 270 Q186 268 174 280 Z" fill="#e8504a" {THIN}/>'
            + face(200, 288, 0.5))
    return clouds + wing + frame + arms + body + head + sparkle(60, 90, 0.8) + sparkle(346, 90, 0.6, "#ffffff")


def flower_garland():
    """花環: a ring of pink, yellow and white flowers with leaves and a ribbon bow."""
    cx, cy, R = 200, 196, 122
    leaves, flowers = [], []
    cols = ["#f48f9b", "#f6c453", "#ffffff", "#f7b267", "#c9a7ea"]
    n = 13
    for i in range(n):
        a = math.radians(i * 360 / n + 12)
        x, y = cx + R * math.cos(a), cy + R * math.sin(a)
        la = math.degrees(a) + 90
        leaves.append(f'<path transform="translate({x + 22 * math.cos(a + 0.22):.0f},{y + 22 * math.sin(a + 0.22):.0f}) rotate({la:.0f})" '
                      f'd="M0 0 q14 -16 30 0 q-16 14 -30 0 Z" fill="#8fd07d" {THIN}/>')
        c = cols[i % len(cols)]
        pet_ = "".join(f'<circle cx="{x + 16 * math.cos(math.radians(k * 72 + i * 11)):.1f}" cy="{y + 16 * math.sin(math.radians(k * 72 + i * 11)):.1f}" r="17" fill="{c}" {THIN}/>'
                       for k in range(5))
        flowers.append(pet_ + f'<circle cx="{x:.1f}" cy="{y:.1f}" r="8" fill="#f2b93b" {THIN}/>')
    bow = (f'<path d="M200 330 L150 300 Q132 330 150 356 Z" fill="#f48f9b" {LINE}/>'
           f'<path d="M200 330 L250 300 Q268 330 250 356 Z" fill="#f48f9b" {LINE}/>'
           f'<path d="M192 336 L170 382 L184 376 L190 388 L200 340 Z" fill="#ec7f8c" {THIN}/>'
           f'<path d="M208 336 L230 382 L216 376 L210 388 L200 340 Z" fill="#ec7f8c" {THIN}/>'
           f'<circle cx="200" cy="330" r="14" fill="#ec7f8c" {LINE}/>')
    return "".join(leaves) + "".join(flowers) + bow + sparkle(200, 196, 1.1) + sparkle(352, 60, 0.6, "#f48f9b")


def dish_dryer():
    """烘碗機: a tall white kitchen cabinet with glass doors, bowls and plates drying inside and warm orange heat waves."""
    box = (f'<rect x="72" y="36" width="256" height="320" rx="20" fill="#f7f4ee" {LINE}/>'
           f'<rect x="72" y="36" width="256" height="40" rx="18" fill="#e9e4da" {THIN}/>'
           + "".join(f'<rect x="{x}" y="50" width="22" height="7" rx="3" fill="#c9bfb2"/>' for x in (100, 132, 164, 196, 228, 260, 290)))
    upper_in = (f'<rect x="92" y="88" width="216" height="118" rx="10" fill="#fff4dc" {THIN}/>'
                + "".join(f'<path d="M{x - 30} 186 Q{x - 30} 140 {x} 140 Q{x + 30} 140 {x + 30} 186 Z" fill="{c}" {THIN}/>'
                          f'<path d="M{x - 30} 170 H{x + 30}" stroke="#8fc3ea" stroke-width="4"/>'
                          for x, c in [(134, "#ffffff"), (200, "#ffffff"), (266, "#ffffff")])
                + '<path d="M96 192 H304" stroke="#b9b0a4" stroke-width="5"/>')
    lower_in = (f'<rect x="92" y="216" width="216" height="104" rx="10" fill="#fff4dc" {THIN}/>'
                + "".join(f'<ellipse cx="{x}" cy="262" rx="14" ry="38" fill="#ffffff" {THIN}/>'
                          f'<ellipse cx="{x}" cy="262" rx="7" ry="22" fill="none" stroke="#f48f9b" stroke-width="3"/>'
                          for x in (118, 150, 182, 214))
                + f'<rect x="246" y="250" width="42" height="56" rx="8" fill="#a6dba0" {THIN}/>'
                + f'<path d="M256 252 L250 212 M266 252 L266 210 M276 252 L284 214" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
                + '<path d="M256 252 L250 214 M266 252 L266 212 M276 252 L284 216" stroke="#e7b64e" stroke-width="4" stroke-linecap="round"/>'
                + '<path d="M96 306 H304" stroke="#b9b0a4" stroke-width="5"/>')
    heat = "".join(f'<path d="M{x} {y} q-7 -8 0 -16 q7 -8 0 -16" fill="none" stroke="#f7a24b" stroke-width="4" stroke-linecap="round" opacity=".9"/>'
                   for x, y in [(112, 132), (298, 132), (110, 252), (300, 246), (236, 236)])
    glass = (f'<rect x="92" y="88" width="216" height="118" rx="10" fill="#cfe7f7" opacity=".35" {THIN}/>'
             f'<rect x="92" y="216" width="216" height="104" rx="10" fill="#cfe7f7" opacity=".35" {THIN}/>'
             '<path d="M108 98 L140 98 L104 150 Z M108 226 L136 226 L104 268 Z" fill="#fff" opacity=".6"/>')
    panel = (f'<circle cx="290" cy="338" r="10" fill="#c9ccd6" {THIN}/>'
             '<circle cx="110" cy="338" r="6" fill="#ec5b56"/><circle cx="130" cy="338" r="6" fill="#7cc36c"/>'
             f'<rect x="170" y="332" width="60" height="12" rx="6" fill="#e0d8cb" {THIN}/>')
    rising = "".join(f'<path d="M{x} 30 q-8 -8 0 -16 q8 -8 0 -16" fill="none" stroke="#f7a24b" stroke-width="5" stroke-linecap="round"/>'
                     for x in (40, 360))
    return shadow(200, 362, 140, 8) + box + upper_in + lower_in + heat + glass + panel + rising + sparkle(352, 120, 0.6)


# ---------- ㄐ ----------

def tape():
    """膠帶: a roll of clear tape on its cardboard core with a strip pulled out flat."""
    fx, bx, cy, R, r = 150, 214, 176, 112, 58
    strip = (f'<path d="M{fx} {cy + R} H{bx} L376 318 L368 330 L358 322 L350 336 L340 328 L332 342 L322 334 L314 346 Z" '
             f'fill="#f6dc8f" opacity=".85" {LINE}/>'
             '<path d="M226 300 L330 318" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
    side = (f'<path d="M{fx} {cy - R} H{bx} A{R} {R} 0 0 1 {bx} {cy + R} H{fx} Z" fill="#e8c46c" {LINE}/>'
            '<path d="M180 80 H240 M184 284 H236" stroke="#fff" stroke-width="4" opacity=".5"/>')
    front = (f'<path d="{_circ(fx, cy, R)} {_circ(fx, cy, r)}" fill="#f6dc8f" fill-rule="evenodd" {LINE}/>'
             f'<circle cx="{fx}" cy="{cy}" r="{R - 18}" fill="none" stroke="#e8c46c" stroke-width="3"/>'
             f'<circle cx="{fx}" cy="{cy}" r="{R - 36}" fill="none" stroke="#e8c46c" stroke-width="3"/>'
             f'<circle cx="{fx}" cy="{cy}" r="{r}" fill="#d9a877" {THIN}/>'
             f'<circle cx="{fx}" cy="{cy}" r="{r - 14}" fill="#a9784f" {THIN}/>'
             f'<path d="M{fx - r + 14} {cy} A{r - 14} {r - 14} 0 0 1 {fx + r - 14} {cy}" fill="#8a6a55" opacity=".35"/>'
             f'<path d="M{fx - 90} {cy - 30} A94 94 0 0 1 {fx - 40} {cy - 84}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>')
    return shadow(220, 344, 150, 9) + side + strip + front + sparkle(340, 90, 0.9) + sparkle(60, 340, 0.6, "#8fc3ea")


def trophy():
    """獎杯: a shiny golden cup trophy with two handles and a star, on a wooden base."""
    handles = (_thick("M116 100 Q52 96 58 146 Q66 196 132 190", 12, "#f6c453")
               + _thick("M284 100 Q348 96 342 146 Q334 196 268 190", 12, "#f6c453"))
    cup = (f'<path d="M108 76 H292 Q296 206 200 226 Q104 206 108 76 Z" fill="#f6c453" {LINE}/>'
           f'<ellipse cx="200" cy="76" rx="92" ry="16" fill="#fde39a" {LINE}/>'
           '<path d="M132 100 Q132 176 168 206" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>'
           f'<polygon points="{_star(204, 146, 40)}" fill="#fff6d0" {THIN}/>')
    stem = (f'<path d="M186 222 H214 L218 268 H182 Z" fill="#e7b64e" {LINE}/>'
            f'<ellipse cx="200" cy="246" rx="22" ry="10" fill="#f6c453" {THIN}/>'
            f'<rect x="150" y="266" width="100" height="22" rx="8" fill="#f6c453" {LINE}/>')
    base = (f'<path d="M128 290 H272 L286 352 H114 Z" fill="#a9784f" {LINE}/>'
            f'<rect x="160" y="306" width="80" height="30" rx="5" fill="#fde39a" {THIN}/>')
    return shadow(200, 356, 120, 9) + handles + cup + stem + base + sparkle(334, 60, 1.0) + sparkle(70, 250, 0.7) + sparkle(330, 270, 0.6, "#ffffff")


def police_officer():
    """警察: a smiling police officer in a light-blue shirt, navy cap with a gold badge, saluting."""
    neck = f'<rect x="174" y="262" width="52" height="46" rx="14" fill="{SKIN}" {LINE}/>'
    coat = f'<path d="M56 380 C60 320 124 296 200 296 C276 296 340 320 344 380 Z" fill="#9cc3ea" {LINE}/>'
    collar = (f'<path d="M168 294 L200 326 L184 340 L156 304 Z" fill="#b8d5f2" {THIN}/>'
              f'<path d="M232 294 L200 326 L216 340 L244 304 Z" fill="#b8d5f2" {THIN}/>'
              f'<path d="M200 322 L190 336 L196 378 H204 L210 336 Z" fill="#2f4a7d" {THIN}/>')
    straps = (f'<rect x="86" y="304" width="52" height="14" rx="5" fill="#2f4a7d" transform="rotate(14 112 311)" {THIN}/>')
    chest = (f'<polygon points="{_star(138, 348, 14)}" fill="#f6c453" {THIN}/>'
             f'<rect x="242" y="338" width="44" height="12" rx="3" fill="#2f4a7d" {THIN}/>')
    arm = _thick("M300 330 Q356 280 330 216 Q318 188 286 174", 30, "#9cc3ea")
    ears = (f'<ellipse cx="130" cy="214" rx="15" ry="20" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="270" cy="214" rx="15" ry="20" fill="{SKIN}" {LINE}/>')
    head = (f'<path d="M130 204 C130 160 160 146 200 146 C240 146 270 160 270 204 C270 256 242 284 200 284 '
            f'C158 284 130 256 130 204 Z" fill="{SKIN}" {LINE}/>'
            f'<path d="M132 190 Q140 168 160 166 L240 166 Q262 168 268 190 Q250 176 200 178 Q150 176 132 190 Z" fill="#3b2a20"/>')
    cap = (f'<path d="M120 150 Q118 82 200 76 Q282 82 280 150 Z" fill="#2f4a7d" {LINE}/>'
           f'<rect x="132" y="140" width="136" height="24" rx="6" fill="#22365c" {THIN}/>'
           f'<path d="M132 162 Q200 196 268 162 L262 176 Q200 206 138 176 Z" fill="#1f2a3c" {LINE}/>'
           f'<circle cx="200" cy="118" r="19" fill="#f6c453" {THIN}/>'
           f'<polygon points="{_star(200, 118, 12)}" fill="#e7b64e"/>'
           '<path d="M148 110 q10 -20 32 -24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>')
    hand = (f'<g transform="rotate(-28 276 168)"><rect x="240" y="152" width="72" height="30" rx="14" fill="{SKIN}" {LINE}/>'
            '<path d="M256 160 v16 M270 158 v18 M284 158 v18" stroke="#e8c3a2" stroke-width="3" stroke-linecap="round"/></g>')
    return (shadow(200, 382, 140, 7) + neck + coat + collar + straps + chest + arm + ears + head
            + face(200, 222, 0.95) + cap + hand)


def glue():
    """膠水: a white school-glue bottle with an orange tip and a glue drop, sticking paper shapes together."""
    papers = (f'<rect x="54" y="270" width="96" height="80" rx="6" fill="#bfe0f5" transform="rotate(-10 102 310)" {THIN}/>'
              f'<rect x="80" y="246" width="70" height="62" rx="6" fill="#f9b7c6" transform="rotate(12 115 277)" {THIN}/>'
              '<ellipse cx="114" cy="282" rx="22" ry="8" fill="#ffffff" stroke="#e0dad0" stroke-width="2"/>')
    bottle = (f'<path d="M160 120 Q160 104 176 104 H244 Q260 104 260 120 L278 150 Q290 160 290 184 V334 Q290 356 268 356 H152 Q130 356 130 334 V184 Q130 160 142 150 Z" fill="#fbfbf7" {LINE}/>'
              f'<rect x="146" y="200" width="128" height="104" rx="14" fill="#8fc3ea" {THIN}/>'
              '<path d="M210 220 C196 240 188 252 188 262 A22 22 0 0 0 232 262 C232 252 224 240 210 220 Z" fill="#ffffff"/>'
              '<path d="M150 170 V320" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/>')
    cap = (f'<rect x="168" y="84" width="84" height="26" rx="8" fill="#f7a24b" {LINE}/>'
           f'<path d="M184 86 L204 30 Q210 22 216 30 L236 86 Z" fill="#f7a24b" {LINE}/>')
    drop = (f'<path d="M212 26 Q240 22 240 50 Q242 70 236 80 Q230 92 226 80 Q222 64 214 56 Q200 40 212 26 Z" fill="#ffffff" {THIN}/>'
            f'<path d="M248 108 C240 122 236 130 236 136 A12 12 0 0 0 260 136 C260 130 256 122 248 108 Z" fill="#ffffff" {THIN}/>')
    return shadow(210, 360, 130, 8) + papers + bottle + cap + drop + sparkle(330, 80, 0.8) + sparkle(330, 260, 0.6, "#f48f9b")


def beetle():
    """甲蟲: a shiny brown rhinoceros beetle from the side with a big forked horn."""
    legs = (_thick("M132 256 L108 300 L86 324", 6, "#4a2c1b") + _thick("M196 262 L202 306 L182 332", 6, "#4a2c1b")
            + _thick("M262 262 L294 302 L326 320", 6, "#4a2c1b"))
    shell = (f'<path d="M148 256 Q156 128 270 128 Q356 136 356 244 Q300 274 148 256 Z" fill="#7a4a2e" {LINE}/>'
             '<path d="M176 210 Q200 150 262 144" fill="none" stroke="#c98a5a" stroke-width="12" stroke-linecap="round"/>'
             '<path d="M196 164 q8 -8 20 -10" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>'
             f'<path d="M188 252 Q250 188 350 200" fill="none" stroke="#5a3420" stroke-width="4"/>')
    thorax = (f'<ellipse cx="142" cy="228" rx="46" ry="40" fill="#6a3f27" {LINE}/>'
              '<path d="M118 206 q10 -10 26 -10" fill="none" stroke="#c98a5a" stroke-width="7" stroke-linecap="round"/>')
    small_horn = f'<path d="M126 196 Q118 160 92 150 Q130 150 156 192 Z" fill="#6a3f27" {LINE}/>'
    head = f'<ellipse cx="96" cy="252" rx="34" ry="28" fill="#5d3622" {LINE}/>'
    horn = (f'<path d="M72 248 Q30 190 50 92 L34 70 Q52 72 58 86 L70 64 Q76 84 66 104 Q58 176 112 236 Z" fill="#5d3622" {LINE}/>'
            '<path d="M60 116 Q52 160 70 200" fill="none" stroke="#c98a5a" stroke-width="6" stroke-linecap="round"/>')
    eye = (f'<circle cx="96" cy="250" r="7" fill="#2b1a10"/><circle cx="98" cy="247" r="2.5" fill="#fff"/>'
           f'<ellipse cx="108" cy="264" rx="7" ry="4" fill="{BLUSH}" opacity=".7"/>')
    return shadow(210, 336, 150, 8) + legs + shell + thorax + small_horn + head + horn + eye + sparkle(330, 90, 0.9) + sparkle(300, 330, 0.5, "#ffffff")


def calculator():
    """計算機: a handheld calculator with a screen showing numbers and rows of number and plus/minus keys."""
    body = (f'<rect x="98" y="34" width="204" height="330" rx="28" fill="#8fc3ea" {LINE}/>'
            f'<rect x="120" y="58" width="160" height="72" rx="10" fill="#d4e6c4" {THIN}/>'
            + _digit("1", 176, 74, 20, 40) + _digit("2", 206, 74, 20, 40) + _digit("3", 236, 74, 20, 40))
    keys = []
    xs = [120, 162, 204, 246]
    rows = [["C", "7", "8", "9"], ["-", "4", "5", "6"], ["+", "1", "2", "3"], ["=", "0", "0", "x"]]
    for ri, row in enumerate(rows):
        y = 148 + ri * 52
        for ci, k in enumerate(row):
            x = xs[ci]
            col = "#ffffff" if k.isdigit() else ("#ec5b56" if k == "C" else ("#7cc36c" if k == "=" else "#f7a24b"))
            keys.append(f'<rect x="{x}" y="{y}" width="34" height="40" rx="9" fill="{col}" {THIN}/>')
            mx, my = x + 17, y + 20
            if k.isdigit():
                keys.append(_digit(k, mx - 6, my - 10, 12, 20, "#5a4436", 3.5))
            else:
                d = {"-": f"M{mx - 8} {my} H{mx + 8}", "+": f"M{mx - 8} {my} H{mx + 8} M{mx} {my - 8} V{my + 8}",
                     "=": f"M{mx - 8} {my - 4} H{mx + 8} M{mx - 8} {my + 4} H{mx + 8}",
                     "x": f"M{mx - 6} {my - 6} L{mx + 6} {my + 6} M{mx + 6} {my - 6} L{mx - 6} {my + 6}",
                     "C": f"M{mx + 6} {my - 6} A9 9 0 1 0 {mx + 6} {my + 6}"}[k]
                keys.append(f'<path d="{d}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
    return shadow(200, 368, 110, 8) + body + "".join(keys) + sparkle(334, 70, 0.8) + sparkle(64, 300, 0.6, "#f48f9b")


def keyboard():
    """鍵盤: a computer keyboard on its own with rows of keys, a long space bar and a curly cable."""
    out = [f'<g transform="rotate(-6 200 220)">']
    out.append(_thick("M200 150 C200 110 250 116 246 82 C242 50 290 44 300 60", 6, "#9aa0b0"))
    out.append(f'<rect x="28" y="146" width="344" height="164" rx="18" fill="#e8ebf2" {LINE}/>')
    w, gap = 24, 4.5
    for r in range(4):
        y = 162 + r * 30
        x0 = 44 + (0, 8, 14, 22)[r]
        n = 11 - (r == 3)
        for i in range(n):
            x = x0 + i * (w + gap)
            col = "#ffffff"
            if r == 0 and i == 0:
                col = "#f48f9b"
            if r == 1 and i == n - 1:
                col = "#a6dba0"
            out.append(f'<rect x="{x:.1f}" y="{y}" width="{w}" height="24" rx="5" fill="{col}" stroke="{INK}" stroke-width="2.5"/>')
            if (i + r) % 3 == 0:
                out.append(f'<path d="M{x + 8:.1f} {y + 9} h8" stroke="#b9bfcc" stroke-width="2.5" stroke-linecap="round"/>')
    out.append(f'<rect x="120" y="282" width="160" height="20" rx="6" fill="#ffffff" stroke="{INK}" stroke-width="2.5"/>')
    for x in (60, 92, 296, 328):
        out.append(f'<rect x="{x}" y="282" width="26" height="20" rx="5" fill="#ffffff" stroke="{INK}" stroke-width="2.5"/>')
    out.append('</g>')
    return shadow(200, 332, 170, 9) + "".join(out) + sparkle(340, 90, 0.8) + sparkle(64, 110, 0.6, "#8fc3ea")

def gold_medal():
    """金牌: a gold medal with a big number 1 and laurel leaves, hanging on a red and blue ribbon."""
    ribbon = (f'<path d="M104 24 H160 L222 196 L180 212 Z" fill="#e8504a" {LINE}/>'
              '<path d="M128 26 L196 206" stroke="#fff" stroke-width="8" opacity=".8"/>'
              f'<path d="M296 24 H240 L178 196 L220 212 Z" fill="#5f8fd6" {LINE}/>'
              '<path d="M272 26 L204 206" stroke="#fff" stroke-width="8" opacity=".8"/>')
    ring = f'<rect x="176" y="182" width="48" height="26" rx="10" fill="#e7b64e" {LINE}/>'
    medal = (f'<circle cx="200" cy="282" r="88" fill="#f6c453" {LINE}/>'
             f'<circle cx="200" cy="282" r="66" fill="#fbd977" {THIN}/>')
    laurel = ""
    for side in (-1, 1):
        for k in range(5):
            a = math.radians(130 - k * 22) if side < 0 else math.radians(50 + k * 22)
            x, y = 200 + 56 * math.cos(a), 282 + 56 * math.sin(a)
            laurel += (f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="11" ry="5" fill="#e7b64e" '
                       f'transform="rotate({math.degrees(a) + 90 * side:.0f} {x:.1f} {y:.1f})"/>')
    one = _thick("M184 256 L206 238 V320", 14, "#e09a2e", INK) + '<path d="M180 322 H232" stroke="#8a6a55" stroke-width="7" stroke-linecap="round"/>'
    shine = '<path d="M140 240 A70 70 0 0 1 176 208" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>'
    return shadow(200, 376, 90, 7) + ribbon + ring + medal + laurel + one + shine + sparkle(320, 220, 1.0) + sparkle(76, 300, 0.7) + sparkle(310, 350, 0.5, "#ffffff")


def _wheel(x, y, r=34, hub="#c9ccd6"):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#4a4f5e" {LINE}/>'
            f'<circle cx="{x}" cy="{y}" r="{r * 0.45:.0f}" fill="{hub}" {THIN}/>')


def fire_truck():
    """救火車: a red fire truck with a long ladder on top, a rolled-up hose and a white stripe."""
    body = (f'<rect x="34" y="160" width="236" height="134" rx="12" fill="#ec5b56" {LINE}/>'
            f'<path d="M270 300 V182 Q270 168 284 168 H318 Q336 168 344 186 L366 236 V300 Z" fill="#ec5b56" {LINE}/>'
            f'<path d="M286 182 H316 Q326 182 332 194 L348 232 H286 Z" fill="#cfe7f7" {THIN}/>'
            '<path d="M296 188 L312 188 L296 214 Z" fill="#fff" opacity=".7"/>'
            '<rect x="34" y="246" width="332" height="16" fill="#ffffff" opacity=".9"/>'
            f'<path d="M34 246 H366 M34 262 H366" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="300" y="160" width="34" height="12" rx="5" fill="#f6c453" {THIN}/>'
            f'<rect x="354" y="270" width="20" height="26" rx="5" fill="#c9ccd6" {THIN}/>'
            f'<circle cx="356" cy="246" r="9" fill="#fff6c0" {THIN}/>')
    lockers = "".join(f'<rect x="{x}" y="176" width="44" height="60" rx="6" fill="#e04a46" {THIN}/>'
                      f'<path d="M{x + 34} 200 v12" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>' for x in (48, 100))
    hose = (f'<circle cx="212" cy="208" r="36" fill="#ffffff" {LINE}/>'
            '<circle cx="212" cy="208" r="26" fill="none" stroke="#f6c453" stroke-width="5"/>'
            '<circle cx="212" cy="208" r="16" fill="none" stroke="#f6c453" stroke-width="5"/>'
            f'<circle cx="212" cy="208" r="7" fill="#c9ccd6" {THIN}/>'
            + _thick("M246 220 Q260 250 246 280", 6, "#f6c453"))
    ladder = (f'<path d="M30 120 L300 96 M34 148 L304 124" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
              '<path d="M30 120 L300 96 M34 148 L304 124" stroke="#dfe3ea" stroke-width="6" stroke-linecap="round"/>'
              + "".join(f'<path d="M{x} {120 - (x - 30) * 0.089:.0f} L{x + 4} {148 - (x - 30) * 0.089:.0f}" stroke="{INK}" stroke-width="5"/>'
                        for x in range(56, 300, 32))
              + f'<path d="M120 150 V160 M240 140 V160" stroke="{INK}" stroke-width="8"/>')
    return (shadow(200, 340, 175, 9) + ladder + body + lockers + hose + _wheel(96, 300) + _wheel(214, 300) + _wheel(314, 300)
            + sparkle(352, 70, 0.8) + sparkle(60, 60, 0.6, "#f6c453"))


def gas_station():
    """加油站: a red fuel pump with a hose and nozzle filling a little car, under a striped station roof."""
    roof = (f'<rect x="24" y="36" width="352" height="46" rx="10" fill="#ffffff" {LINE}/>'
            '<rect x="28" y="58" width="344" height="14" fill="#ec5b56"/>'
            f'<rect x="24" y="36" width="352" height="46" rx="10" fill="none" {LINE}/>'
            f'<rect x="54" y="82" width="16" height="270" fill="#dfe3ea" {THIN}/><rect x="330" y="82" width="16" height="270" fill="#dfe3ea" {THIN}/>')
    island = f'<rect x="84" y="330" width="134" height="22" rx="6" fill="#c9ccd6" {LINE}/>'
    pump = (f'<rect x="100" y="118" width="102" height="214" rx="16" fill="#ec5b56" {LINE}/>'
            f'<rect x="116" y="136" width="70" height="46" rx="6" fill="#d4e6c4" {THIN}/>'
            + _digit("8", 126, 146, 12, 24, "#4a4f5e", 4) + _digit("8", 150, 146, 12, 24, "#4a4f5e", 4)
            + f'<rect x="116" y="198" width="70" height="66" rx="8" fill="#ffffff" {THIN}/>'
            '<path d="M151 210 C140 226 134 236 134 244 A17 17 0 0 0 168 244 C168 236 162 226 151 210 Z" fill="#f6c453"/>'
            f'<rect x="200" y="200" width="16" height="40" rx="5" fill="#4a4f5e" {THIN}/>')
    car = (f'<path d="M232 318 V280 Q232 262 252 260 L270 230 Q276 220 290 220 H334 Q346 220 352 232 L364 260 Q376 264 376 282 V318 Z" fill="#8fc3ea" {LINE}/>'
           f'<path d="M276 258 L288 234 H310 V258 Z M318 258 V234 H334 Q340 234 344 242 L350 258 Z" fill="#e8f4fb" {THIN}/>'
           + _wheel(268, 322, 22) + _wheel(346, 322, 22)
           + f'<rect x="236" y="272" width="16" height="16" rx="4" fill="#5f8fd6" {THIN}/>')
    hose = (_thick("M208 236 Q236 236 232 196 Q228 160 250 160 Q270 162 262 200 L250 268", 6, "#4a4f5e")
            + f'<path d="M242 262 L262 262 L258 290 L246 290 Z" fill="#4a4f5e" {LINE}/>')
    return shadow(200, 356, 180, 8) + roof + island + pump + car + hose + sparkle(350, 120, 0.7) + sparkle(80, 110, 0.6, "#f6c453")


def jeep():
    """吉普車: a green open-top off-road jeep with big knobbly tyres, a roll bar and a spare tyre on the back."""
    spare = (f'<rect x="22" y="176" width="34" height="88" rx="16" fill="#4a4f5e" {LINE}/>'
             f'<rect x="30" y="196" width="18" height="48" rx="8" fill="#c9ccd6" {THIN}/>')
    roll = _thick("M120 208 L132 128 H218 L232 208", 8, "#5d6b52")
    seats = f'<path d="M136 210 V170 Q136 160 148 160 H166 Q176 160 176 172 V210 Z" fill="#a9784f" {THIN}/>'
    body = (f'<path d="M50 206 H246 L256 144 H274 L284 206 H350 Q364 206 364 222 V272 H50 Z" fill="#7fae6a" {LINE}/>'
            '<path d="M256 150 L266 150 L274 200 H262 Z" fill="#cfe7f7"/>'
            '<path d="M60 220 H350" stroke="#9cc685" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M64 272 Q70 226 110 226 Q150 226 156 272 Z M252 272 Q258 226 298 226 Q338 226 344 272 Z" fill="#5d8a4c" {THIN}/>'
            f'<circle cx="348" cy="232" r="12" fill="#fff6c0" {THIN}/>'
            + "".join(f'<rect x="{x}" y="244" width="6" height="18" rx="3" fill="#4d7340"/>' for x in (322, 334))
            + f'<rect x="196" y="226" width="22" height="7" rx="3" fill="#4d7340"/>'
            f'<rect x="346" y="262" width="26" height="14" rx="5" fill="#4a4f5e" {THIN}/>')

    def tyre(x):
        knobs = "".join(f'<rect x="{x - 6 + 44 * math.cos(math.radians(a)):.1f}" y="{290 - 6 + 44 * math.sin(math.radians(a)):.1f}" width="12" height="12" rx="3" fill="#3a3e4a" '
                        f'transform="rotate({a} {x + 44 * math.cos(math.radians(a)):.1f} {290 + 44 * math.sin(math.radians(a)):.1f})"/>' for a in range(0, 360, 30))
        return knobs + _wheel(x, 290, 42, "#a6dba0")
    return shadow(200, 340, 170, 9) + spare + roll + seats + body + tyre(110) + tyre(298) + sparkle(340, 90, 0.8) + sparkle(60, 100, 0.6, "#f6c453")


def feather_duster():
    """雞毛撢子: a feather duster with a long wooden handle and a big fluffy bunch of brown, orange and green rooster feathers."""
    cols = ["#c97a4a", "#f7a24b", "#7a4a2e", "#6aa58a", "#e8b06a"]
    feathers = []
    k = 0
    for row in range(7):
        y = 40 + row * 26
        spread = [30, 52, 62, 64, 58, 44, 26][row]
        for j in range(-2, 3):
            ang = j * 16
            x = 200 + j * spread / 2.4
            c = cols[k % len(cols)]
            k += 1
            feathers.append(f'<g transform="translate({x:.0f},{y}) rotate({ang})">'
                            f'<path d="M0 -50 Q26 -18 0 54 Q-26 -18 0 -50 Z" fill="{c}" {THIN}/>'
                            '<path d="M0 -40 V50" stroke="#fff3e0" stroke-width="2.5" opacity=".8"/></g>')
    g = (f'<g transform="rotate(24 200 210)">'
         f'<rect x="190" y="210" width="20" height="170" rx="9" fill="#c99a72" {LINE}/>'
         '<path d="M196 230 V360" stroke="#fff" stroke-width="4" opacity=".5"/>'
         f'<rect x="186" y="352" width="28" height="22" rx="6" fill="#a9784f" {THIN}/>'
         + "".join(feathers) +
         f'<rect x="180" y="204" width="40" height="24" rx="8" fill="#e8504a" {LINE}/>'
         '</g>')
    dust = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e6ddd2" opacity=".9"/>' for x, y, r in [(330, 60, 10), (350, 84, 7), (318, 92, 6), (362, 48, 5)])
    return shadow(240, 370, 60, 7) + g + dust + sparkle(70, 300, 0.8) + sparkle(84, 80, 0.6, "#f48f9b")


def church():
    """教堂: a church with a tall pointed steeple, a bell, a round coloured window and an arched door."""
    grass = '<ellipse cx="200" cy="352" rx="186" ry="20" fill="#bfe3a8" stroke="#9cc98a" stroke-width="4"/>'
    wings = (f'<path d="M64 352 V206 L118 166 L172 206 V352 Z" fill="#fbf3e4" {LINE}/>'
             f'<path d="M228 352 V206 L282 166 L336 206 V352 Z" fill="#fbf3e4" {LINE}/>'
             f'<path d="M56 212 L118 160 L180 212" fill="none" stroke="#8fa9d6" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'
             f'<path d="M220 212 L282 160 L344 212" fill="none" stroke="#8fa9d6" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>')
    wins = ""
    for x in (98, 138, 262, 302):
        wins += (f'<path d="M{x - 12} 300 V256 A12 12 0 0 1 {x + 12} 256 V300 Z" fill="#bfe0f5" {THIN}/>'
                 f'<path d="M{x - 12} 278 H{x + 12} M{x} 246 V300" stroke="{INK}" stroke-width="2"/>'
                 f'<path d="M{x - 11} 268 L{x} 246 L{x + 11} 268 Z" fill="#f9b7c6" opacity=".8"/>')
    tower = (f'<rect x="154" y="110" width="92" height="242" fill="#fff8ec" {LINE}/>'
             f'<path d="M144 112 L200 22 L256 112 Z" fill="#8fa9d6" {LINE}/>'
             '<path d="M186 104 L200 60" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>'
             f'<path d="M200 22 V4 M193 11 H207" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
             f'<path d="M178 178 V146 A22 22 0 0 1 222 146 V178 Z" fill="#6b5446" {THIN}/>'
             f'<path d="M186 168 Q186 142 200 140 Q214 142 214 168 Z" fill="#f6c453" {THIN}/><circle cx="200" cy="172" r="5" fill="#e7b64e"/>')
    rose = (f'<circle cx="200" cy="222" r="26" fill="#ffffff" {THIN}/>'
            + "".join(f'<path d="M200 222 L{200 + 24 * math.cos(math.radians(a)):.1f} {222 + 24 * math.sin(math.radians(a)):.1f} '
                      f'A24 24 0 0 1 {200 + 24 * math.cos(math.radians(a + 45)):.1f} {222 + 24 * math.sin(math.radians(a + 45)):.1f} Z" fill="{c}"/>'
                      for a, c in zip(range(0, 360, 45), ["#f48f9b", "#8fc3ea", "#f6c453", "#a6dba0"] * 2))
            + f'<circle cx="200" cy="222" r="26" fill="none" {THIN}/><circle cx="200" cy="222" r="7" fill="#ffffff" {THIN}/>')
    door = (f'<path d="M174 352 V290 A26 26 0 0 1 226 290 V352 Z" fill="#b37845" {LINE}/>'
            '<path d="M200 266 V352" stroke="#8a6a55" stroke-width="3"/><circle cx="192" cy="316" r="3.5" fill="#f6c453"/><circle cx="208" cy="316" r="3.5" fill="#f6c453"/>')
    return grass + wings + wins + tower + rose + door + sparkle(336, 70, 0.8) + sparkle(64, 100, 0.6, "#f9b7c6")


def classroom():
    """教室: inside a classroom: a green chalkboard on the wall, a clock, and rows of little desks and chairs."""
    room = (f'<rect x="20" y="30" width="360" height="340" rx="18" fill="#fdf1dc" {LINE}/>'
            f'<path d="M22 226 H378 V352 Q378 368 362 368 H38 Q22 368 22 352 Z" fill="#e8c69a" {THIN}/>'
            '<path d="M22 264 H378 M22 310 H378" stroke="#d9ae7c" stroke-width="3"/>')
    board = (f'<rect x="80" y="58" width="240" height="124" rx="8" fill="#c99a72" {LINE}/>'
             f'<rect x="92" y="70" width="216" height="100" rx="4" fill="#5f9a7e" {THIN}/>'
             '<path d="M112 106 q14 -22 28 0 t28 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
             '<path d="M112 140 h60 M112 154 h40" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>'
             '<circle cx="250" cy="104" r="16" fill="none" stroke="#f6c453" stroke-width="4"/>'
             + "".join(f'<path d="M{250 + 22 * math.cos(math.radians(a)):.0f} {104 + 22 * math.sin(math.radians(a)):.0f} L{250 + 30 * math.cos(math.radians(a)):.0f} {104 + 30 * math.sin(math.radians(a)):.0f}" stroke="#f6c453" stroke-width="4" stroke-linecap="round"/>' for a in range(0, 360, 60))
             + '<path d="M226 150 l12 -12 l12 12 l12 -12 l12 12" fill="none" stroke="#f9b7c6" stroke-width="4" stroke-linecap="round"/>'
             f'<rect x="150" y="178" width="100" height="8" rx="3" fill="#b37845" {THIN}/>')
    clock = (f'<circle cx="346" cy="74" r="20" fill="#ffffff" {THIN}/>'
             f'<path d="M346 74 V62 M346 74 L356 78" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
    window = (f'<rect x="34" y="70" width="34" height="100" rx="4" fill="#cfe7f7" {THIN}/><path d="M51 70 V170 M34 120 H68" stroke="{INK}" stroke-width="2.5"/>')

    def desk(x, y, s, chair):
        w = 70 * s
        return (f'<path d="M{x - w / 2 + 6 * s} {y} V{y + 40 * s} M{x + w / 2 - 6 * s} {y} V{y + 40 * s}" stroke="{INK}" stroke-width="{4 * s}" stroke-linecap="round"/>'
                f'<rect x="{x - w / 2}" y="{y - 10 * s}" width="{w}" height="{14 * s}" rx="{4 * s}" fill="#f6dcb0" stroke="{INK}" stroke-width="{3 * s}"/>'
                f'<path d="M{x - 18 * s} {y + 30 * s} V{y + 54 * s} M{x + 18 * s} {y + 30 * s} V{y + 54 * s}" stroke="{INK}" stroke-width="{3.5 * s}" stroke-linecap="round"/>'
                f'<rect x="{x - 24 * s}" y="{y + 4 * s}" width="{48 * s}" height="{30 * s}" rx="{6 * s}" fill="{chair}" stroke="{INK}" stroke-width="{3 * s}"/>')
    desks = "".join(desk(x, 244, 0.8, c) for x, c in [(110, "#8fc3ea"), (200, "#f9b7c6"), (290, "#a6dba0")])
    desks += "".join(desk(x, 300, 1.05, c) for x, c in [(84, "#f6c453"), (200, "#8fc3ea"), (316, "#f9b7c6")])
    return shadow(200, 372, 170, 7) + room + window + board + clock + desks


def toes():
    """腳趾: a close-up of a bare foot from above, five wiggling toes with painted toenails."""
    foot = (f'<path d="M116 392 Q90 290 96 206 Q102 156 150 152 H300 Q354 162 354 214 Q350 300 312 392 Z" fill="{SKIN}" {LINE}/>'
            '<path d="M120 300 q20 -40 50 -50" fill="none" stroke="#f2c9a6" stroke-width="8" stroke-linecap="round"/>')
    toes_ = [(140, 132, 42, 52, "#f48f9b"), (214, 106, 29, 37, "#f6c453"), (268, 114, 26, 32, "#8fc3ea"),
             (312, 138, 22, 27, "#a6dba0"), (344, 176, 17, 21, "#c9a7ea")]
    out = []
    for x, y, rx, ry, c in toes_:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{SKIN}" {LINE}/>')
        out.append(f'<ellipse cx="{x}" cy="{y - ry * 0.32:.0f}" rx="{rx * 0.6:.0f}" ry="{ry * 0.42:.0f}" fill="{c}" {THIN}/>')
        out.append(f'<ellipse cx="{x - rx * 0.2:.0f}" cy="{y - ry * 0.45:.0f}" rx="{rx * 0.16:.0f}" ry="{ry * 0.12:.0f}" fill="#fff" opacity=".8"/>')
    wig = ('<path d="M86 108 q-14 12 0 24 M70 98 q-20 20 0 40 M352 110 q14 12 0 24 M368 98 q16 20 0 40 M126 64 q12 -14 24 0 M202 50 q12 -14 24 0 M262 60 q12 -14 24 0" '
           'fill="none" stroke="#f7a24b" stroke-width="5" stroke-linecap="round"/>')
    return foot + "".join(out) + wig + sparkle(60, 230, 0.8) + sparkle(350, 250, 0.7, "#f48f9b")


def lifeguard():
    """救生員: a lifeguard in red with a whistle and a red rescue float, sitting on a tall white chair beside the pool."""
    pool = (f'<path d="M14 262 H232 V380 H14 Z" fill="#8fc3ea"/>'
            '<path d="M24 296 q16 -10 32 0 t32 0 t32 0 t32 0 t32 0 M24 340 q16 -10 32 0 t32 0 t32 0 t32 0 t32 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
            f'<rect x="8" y="250" width="234" height="16" rx="6" fill="#f4f1ec" {THIN}/>'
            + "".join(f'<ellipse cx="{x}" cy="318" rx="9" ry="7" fill="{"#ec5b56" if i % 2 else "#ffffff"}" {THIN}/>' for i, x in enumerate(range(30, 232, 18))))
    chair = (f'<path d="M234 382 L262 206 M366 382 L338 206" stroke="{INK}" stroke-width="15" stroke-linecap="round"/>'
             '<path d="M234 382 L262 206 M366 382 L338 206" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/>'
             + "".join(f'<path d="M{248 - (y - 250) * 0.16:.0f} {y} H{352 + (y - 250) * 0.16:.0f}" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
                       f'<path d="M{248 - (y - 250) * 0.16:.0f} {y} H{352 + (y - 250) * 0.16:.0f}" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>' for y in (260, 316))
             + f'<rect x="246" y="196" width="108" height="16" rx="6" fill="#ffffff" {LINE}/>')
    legs = (f'<path d="M282 204 L276 262 M314 204 L318 262" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
            f'<path d="M282 204 L276 260 M314 204 L318 260" stroke="{SKIN}" stroke-width="15" stroke-linecap="round"/>'
            f'<rect x="270" y="188" width="56" height="26" rx="10" fill="#2f4a7d" {THIN}/>')
    body = (f'<path d="M266 196 Q264 132 300 128 Q336 132 334 196 Z" fill="#ec5b56" {LINE}/>'
            f'<path d="M290 136 L300 166 L310 136" fill="none" stroke="#fff" stroke-width="4"/>'
            f'<circle cx="300" cy="170" r="7" fill="#f6c453" {THIN}/>')
    head = (f'<circle cx="300" cy="96" r="32" fill="{SKIN}" {LINE}/>'
            f'<path d="M268 90 Q270 58 300 58 Q330 58 332 90 Z" fill="#ec5b56" {THIN}/>'
            f'<path d="M262 90 H334 Q334 98 326 98 H270 Q262 98 262 90 Z" fill="#d94a46" {THIN}/>' + face(300, 106, 0.6))
    tube = (f'<rect x="226" y="150" width="128" height="30" rx="14" fill="#ec5b56" transform="rotate(-18 290 165)" {LINE}/>'
            '<path d="M248 166 L332 138" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6" transform="translate(0,4)"/>'
            f'<circle cx="250" cy="176" r="12" fill="{SKIN}" {THIN}/><circle cx="334" cy="150" r="12" fill="{SKIN}" {THIN}/>')
    return shadow(300, 384, 80, 6) + pool + chair + legs + body + head + tube + sparkle(60, 80, 1.0) + sparkle(150, 160, 0.6, "#ffffff")


def giant():
    """巨人: a friendly giant standing taller than the clouds, with tiny houses and trees at his feet."""
    legs = (f'<rect x="150" y="270" width="40" height="92" rx="12" fill="#8a6a55" {LINE}/>'
            f'<rect x="210" y="270" width="40" height="92" rx="12" fill="#8a6a55" {LINE}/>'
            f'<path d="M138 372 Q138 352 168 352 H192 V374 Z M262 372 Q262 352 232 352 H208 V374 Z" fill="#5f4a3e" {LINE}/>')
    arms = (f'<rect x="98" y="136" width="34" height="122" rx="16" fill="#7cc36c" transform="rotate(10 115 136)" {LINE}/>'
            f'<rect x="268" y="136" width="34" height="122" rx="16" fill="#7cc36c" transform="rotate(-10 285 136)" {LINE}/>'
            f'<circle cx="96" cy="264" r="22" fill="{SKIN}" {LINE}/><circle cx="304" cy="264" r="22" fill="{SKIN}" {LINE}/>')
    body = (f'<path d="M126 140 Q200 120 274 140 L264 290 H136 Z" fill="#8fd07d" {LINE}/>'
            f'<rect x="134" y="236" width="132" height="20" rx="6" fill="#a9784f" {THIN}/><rect x="188" y="232" width="24" height="28" rx="4" fill="#f6c453" {THIN}/>')
    head = (f'<circle cx="200" cy="86" r="56" fill="{SKIN}" {LINE}/>'
            f'<path d="M144 82 Q140 30 200 28 Q262 30 256 82 Q246 58 226 62 Q212 46 196 58 Q176 48 164 64 Q150 62 144 82 Z" fill="#c9733e" {THIN}/>'
            + face(200, 92, 1.0))
    clouds = (f'<g fill="#ffffff" {THIN}><path d="M56 206 q0 -22 26 -20 q8 -20 32 -12 q20 -4 24 16 q20 4 14 22 Z"/>'
              '<path d="M252 186 q0 -20 24 -18 q8 -18 30 -10 q18 -4 22 14 q18 4 12 20 Z"/></g>')

    def house(x, c, roof):
        return (f'<rect x="{x}" y="336" width="34" height="30" fill="{c}" {THIN}/>'
                f'<path d="M{x - 6} 338 L{x + 17} 316 L{x + 40} 338 Z" fill="{roof}" {THIN}/>'
                f'<rect x="{x + 12}" y="350" width="10" height="16" fill="#a9784f"/>')
    town = (house(30, "#fff3dc", "#ec5b56") + house(78, "#dcefff", "#8fa9d6") + house(296, "#ffe6ee", "#f7a24b") + house(344, "#fff3dc", "#7cc36c")
            + f'<circle cx="124" cy="346" r="11" fill="#7cc36c" {THIN}/><circle cx="282" cy="350" r="9" fill="#7cc36c" {THIN}/>')
    return shadow(200, 374, 180, 7) + legs + arms + body + head + clouds + town


def sedan_chair():
    """轎子: a red traditional sedan chair with a curved golden roof, carried on long poles by two people."""
    def carrier(x, flip):
        d = -1 if flip else 1
        body = (f'<path d="M{x - 10} 300 L{x - 16 - 8 * d} 372 M{x + 10} 300 L{x + 18 + 6 * d} 372" stroke="{INK}" stroke-width="15" stroke-linecap="round"/>'
                f'<path d="M{x - 10} 300 L{x - 16 - 8 * d} 370 M{x + 10} 300 L{x + 18 + 6 * d} 370" stroke="#5f6f9e" stroke-width="8" stroke-linecap="round"/>'
                f'<rect x="{x - 26}" y="236" width="52" height="72" rx="16" fill="#8fc3ea" {LINE}/>')
        head = (f'<circle cx="{x}" cy="206" r="24" fill="{SKIN}" {LINE}/>'
                f'<path d="M{x - 26} 200 Q{x} 180 {x + 26} 200 Q{x} 190 {x - 26} 200 Z" fill="#3b2a20" {THIN}/>'
                + face(x, 210, 0.45)
                + f'<circle cx="{x - 22 * d}" cy="242" r="10" fill="{SKIN}" {THIN}/>')
        return body, head
    (b1, h1), (b2, h2) = carrier(56, False), carrier(344, True)
    poles = (f'<path d="M22 240 H378" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
             '<path d="M22 240 H378" stroke="#b37845" stroke-width="9" stroke-linecap="round"/>')
    cabin = (f'<rect x="132" y="120" width="136" height="186" rx="8" fill="#e8504a" {LINE}/>'
             f'<rect x="154" y="146" width="92" height="88" rx="8" fill="#f6c453" {THIN}/>'
             '<path d="M154 160 Q200 186 246 160" fill="none" stroke="#e7a92e" stroke-width="5"/>'
             '<path d="M178 170 V232 M200 174 V232 M222 170 V232" stroke="#e7a92e" stroke-width="3"/>'
             f'<rect x="132" y="282" width="136" height="24" rx="6" fill="#c63f3b" {THIN}/>'
             + "".join(f'<circle cx="{x}" cy="294" r="5" fill="#f6c453"/>' for x in (156, 184, 216, 244)))
    roof = (f'<path d="M104 128 Q130 112 150 92 H250 Q270 112 296 128 Q284 132 268 126 H132 Q116 132 104 128 Z" fill="#f6c453" {LINE}/>'
            f'<path d="M150 92 Q200 64 250 92 Z" fill="#e7b64e" {LINE}/>'
            f'<circle cx="200" cy="62" r="12" fill="#e8504a" {LINE}/>'
            f'<path d="M108 128 V150 M292 128 V150" stroke="#e8504a" stroke-width="6" stroke-linecap="round"/>'
            '<circle cx="108" cy="156" r="6" fill="#e8504a"/><circle cx="292" cy="156" r="6" fill="#e8504a"/>')
    return shadow(200, 376, 180, 7) + b1 + b2 + cabin + roof + poles + h1 + h2 + sparkle(360, 80, 0.7) + sparkle(46, 90, 0.6, "#f9b7c6")


def _mum(cx, cy, R, cols):
    out = []
    layers = 5
    for L in range(layers):
        r = R * (1 - L / layers)
        n = max(8, int(30 * (1 - L / (layers + 1))))
        ln = R * 0.42 * (1 - L / (layers * 1.6))
        for i in range(n):
            a = i * 360 / n + L * 9
            x = cx + (r - ln * 0.55) * math.cos(math.radians(a))
            y = cy + (r - ln * 0.55) * math.sin(math.radians(a))
            out.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{ln * 0.55:.1f}" ry="{ln * 0.17:.1f}" fill="{cols[L % len(cols)]}" '
                       f'stroke="{INK}" stroke-width="2.2" transform="rotate({a:.0f} {x:.1f} {y:.1f})"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{R * 0.12:.1f}" fill="{cols[-1]}" stroke="{INK}" stroke-width="2.2"/>')
    return "".join(out)


def chrysanthemum():
    """菊花: a big yellow chrysanthemum pom-pom of many thin petals, a small one beside it, on stems with jagged leaves."""
    stems = (f'<path d="M190 230 Q196 300 196 372" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
             '<path d="M190 230 Q196 300 196 372" fill="none" stroke="#6fb35f" stroke-width="7" stroke-linecap="round"/>'
             f'<path d="M300 262 Q284 320 204 350" fill="none" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
             '<path d="M300 262 Q284 320 204 350" fill="none" stroke="#6fb35f" stroke-width="5" stroke-linecap="round"/>')
    leaf = ('M0 0 Q10 -20 30 -18 Q30 -30 50 -26 Q56 -38 74 -30 Q78 -20 92 -14 Q80 0 92 12 Q74 20 70 30 Q54 34 48 22 Q30 30 28 16 Q10 18 0 0 Z')
    leaves = (f'<path transform="translate(196,300) rotate(200) scale(.9)" d="{leaf}" fill="#7cc36c" {THIN}/>'
              f'<path transform="translate(198,330) rotate(-20) scale(.75)" d="{leaf}" fill="#8fd07d" {THIN}/>')
    big = _mum(190, 140, 112, ["#f6c453", "#f8cf5e", "#fbd977", "#fde39a", "#fbe8a6"])
    small = _mum(304, 254, 52, ["#f7b267", "#f9c27e", "#fbd59a", "#fde3b8"])
    return shadow(198, 376, 70, 6) + stems + leaves + big + small + sparkle(340, 70, 0.8) + sparkle(48, 300, 0.6, "#f48f9b")


def kiwi_fruit():
    """奇異果: a brown fuzzy kiwi and a cut half with bright green flesh, a white middle and a ring of black seeds."""
    whole = (f'<ellipse cx="140" cy="176" rx="92" ry="118" fill="#b5875a" transform="rotate(-24 140 176)" {LINE}/>'
             + "".join(f'<path d="M{x} {y} l5 -4" stroke="#8a6440" stroke-width="2.5" stroke-linecap="round"/>'
                       for x, y in [(96, 110), (130, 90), (170, 112), (110, 160), (150, 150), (190, 170), (100, 210), (140, 230), (178, 214), (120, 262), (80, 140), (160, 70)])
             + '<path d="M84 120 q10 -36 40 -52" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".35"/>'
             f'<circle cx="190" cy="74" r="7" fill="#7a5638" {THIN}/>' + face(130, 186, 0.8))
    cx, cy = 260, 262
    half = (f'<ellipse cx="{cx}" cy="{cy}" rx="104" ry="94" fill="#b5875a" {LINE}/>'
            f'<ellipse cx="{cx}" cy="{cy}" rx="92" ry="82" fill="#8ccf5e"/>'
            f'<ellipse cx="{cx}" cy="{cy}" rx="62" ry="54" fill="#b8e37f"/>'
            + "".join(f'<path d="M{cx} {cy} L{cx + 88 * math.cos(math.radians(a)):.1f} {cy + 78 * math.sin(math.radians(a)):.1f}" stroke="#a6db72" stroke-width="3"/>' for a in range(0, 360, 20))
            + f'<ellipse cx="{cx}" cy="{cy}" rx="34" ry="24" fill="#fbf6d8"/>')
    seeds = ""
    for i in range(18):
        a = math.radians(i * 20)
        x, y = cx + 46 * math.cos(a), cy + 36 * math.sin(a)
        seeds += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="5" ry="2.8" fill="#2b2420" transform="rotate({math.degrees(a):.0f} {x:.1f} {y:.1f})"/>'
    return shadow(220, 360, 160, 9) + whole + half + seeds + sparkle(352, 120, 0.8) + sparkle(56, 330, 0.6, "#a6dba0")


# ---------- ㄑ ----------

def fist():
    """拳頭: one clenched fist seen from the front, four curled fingers in a row and the thumb folded across."""
    sleeve = f'<path d="M134 392 L144 300 H262 L272 392 Z" fill="#8fc3ea" {LINE}/>'
    cuff = f'<rect x="138" y="288" width="130" height="24" rx="10" fill="#5fa0d6" {LINE}/>'
    palm = f'<path d="M108 170 Q104 108 156 96 H262 Q312 104 310 170 L304 250 Q298 300 244 300 H164 Q114 296 110 250 Z" fill="{SKIN}" {LINE}/>'
    fingers = ""
    for i, x in enumerate((118, 166, 214, 262)):
        h = [92, 100, 98, 86][i]
        y = 96 + (100 - h) / 2
        fingers += (f'<rect x="{x}" y="{y:.0f}" width="46" height="{h}" rx="22" fill="{SKIN}" {LINE}/>'
                    f'<path d="M{x + 12} {y + 30:.0f} q11 6 22 0" fill="none" stroke="#e8b996" stroke-width="3.5" stroke-linecap="round"/>'
                    f'<ellipse cx="{x + 18}" cy="{y + 14:.0f}" rx="8" ry="4" fill="#fff" opacity=".5"/>')
    thumb = (f'<path d="M108 200 Q100 238 140 246 H236 Q262 244 260 222 Q258 202 232 202 H150 Q124 200 108 200 Z" fill="{SKIN}" {LINE}/>'
             f'<path d="M228 208 Q248 210 250 222" fill="none" stroke="#e8b996" stroke-width="3.5" stroke-linecap="round"/>'
             f'<ellipse cx="236" cy="224" rx="14" ry="10" fill="#f7d5c4" {THIN}/>')
    return shadow(200, 394, 90, 6) + sleeve + palm + fingers + thumb + cuff + sparkle(340, 90, 0.9) + sparkle(60, 120, 0.7, "#f48f9b")


def soccer_goal():
    """球門: an empty white soccer goal with its net, standing on green grass with white field lines."""
    grass = (f'<path d="M10 250 H390 V370 Q390 382 378 382 H22 Q10 382 10 370 Z" fill="#a6dba0"/>'
             + "".join(f'<path d="M{x} 250 H{x + 38} L{x + 30} 382 H{x - 30} Z" fill="#94cf8d"/>' for x in (30, 130, 230, 330))
             + '<path d="M40 336 L360 336 M74 336 L104 268 H296 L326 336" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>')
    net_back = '<path d="M84 86 L120 60 H280 L316 86 M120 60 V240 M280 60 V240" fill="none" stroke="#dfe3ea" stroke-width="4"/>'
    net = ""
    for x in range(84, 320, 18):
        net += f'<path d="M{x} 86 L{120 + (x - 84) * 160 / 232:.0f} 60" stroke="#e6e9ef" stroke-width="2"/>'
        net += f'<path d="M{x} 86 V266" stroke="#e6e9ef" stroke-width="2.5"/>'
    for y in range(100, 268, 18):
        net += f'<path d="M84 {y} H316" stroke="#e6e9ef" stroke-width="2.5"/>'
    net = f'<rect x="84" y="86" width="232" height="180" fill="#ffffff" opacity=".35"/>' + net
    frame = (f'<path d="M72 270 V80 H328 V270" fill="none" stroke="{INK}" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/>'
             '<path d="M72 270 V80 H328 V270" fill="none" stroke="#ffffff" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>')
    return grass + net_back + net + frame + sparkle(352, 50, 0.8) + sparkle(46, 60, 0.6, "#f6c453")


def construction_crane():
    """起重機: a tall yellow tower crane with a cab and a long arm lifting an orange steel beam over a half-built building."""
    building = (f'<rect x="196" y="262" width="150" height="106" fill="#e8e1d6" {LINE}/>'
                + "".join(f'<rect x="{x}" y="{y}" width="26" height="22" rx="3" fill="#cfe3f5" {THIN}/>' for x in (212, 256, 300) for y in (280, 322))
                + f'<path d="M196 262 V214 M346 262 V214 M196 214 H346 M246 262 V214 M296 262 V214" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
                + '<path d="M196 262 V214 M346 262 V214 M196 214 H346 M246 262 V214 M296 262 V214" stroke="#a9b0bf" stroke-width="2.5" stroke-linecap="round"/>')
    mast = (f'<rect x="84" y="90" width="40" height="282" fill="#f6c453" {LINE}/>'
            + "".join(f'<path d="M86 {y} L122 {y + 30} M122 {y} L86 {y + 30}" stroke="{INK}" stroke-width="3"/>' for y in range(96, 362, 30))
            + f'<rect x="66" y="360" width="76" height="16" rx="4" fill="#a9b0bf" {THIN}/>')
    jib = (f'<path d="M40 88 H360 V110 H40 Z" fill="#f6c453" {LINE}/>'
           + "".join(f'<path d="M{x} 90 L{x + 12} 108 L{x + 24} 90" fill="none" stroke="{INK}" stroke-width="2.5"/>' for x in range(52, 350, 24))
           + f'<path d="M104 30 L40 88 M104 30 L300 88" stroke="{INK}" stroke-width="3.5"/>'
           + f'<path d="M92 30 H116 L110 88 H98 Z" fill="#f6c453" {THIN}/>'
           + f'<rect x="28" y="110" width="44" height="34" rx="4" fill="#a9b0bf" {THIN}/>')
    cab = (f'<rect x="124" y="110" width="40" height="36" rx="6" fill="#f7a24b" {THIN}/>'
           f'<rect x="132" y="118" width="24" height="18" rx="3" fill="#cfe7f7" {THIN}/>')
    hook = (f'<rect x="262" y="104" width="28" height="14" rx="3" fill="#5f6475" {THIN}/>'
            f'<path d="M276 118 V170" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M276 170 L236 196 M276 170 L316 196" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="196" y="194" width="160" height="16" rx="3" fill="#f7a24b" {LINE}/>'
            f'<path d="M270 162 h12 v10 q-6 10 -12 0 Z" fill="#5f6475" {THIN}/>')
    return shadow(210, 376, 170, 7) + building + mast + jib + cab + hook + sparkle(350, 40, 0.8) + sparkle(36, 230, 0.6, "#8fc3ea")


def seven():
    """七: a big puffy numeral 7 with seven little dots under it."""
    d = "M118 76 H278 Q266 160 194 290"
    num = _numeral(d, "#c9a7ea") + '<path d="M134 64 H200" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".7"/>'
    dots = "".join(f'<circle cx="{116 + i * 28}" cy="358" r="10" fill="#f6c453" {THIN}/>' for i in range(7))
    return shadow(200, 338, 110, 7) + num + dots + sparkle(332, 90, 0.8) + sparkle(70, 220, 0.6, "#f48f9b")


def _numeral(d, color):
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="66" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="56" stroke-linecap="round" stroke-linejoin="round"/>')


def scuba_diver():
    """潛水員: a diver in a wetsuit with a yellow air tank, mask and flippers swimming under water among bubbles."""
    sea = (f'<path d="M14 300 Q60 286 100 300 T200 300 T300 300 T390 300 V372 Q390 384 378 384 H26 Q14 384 14 372 Z" fill="#f2dca8"/>'
           f'<path d="M40 376 Q30 330 50 300 Q60 330 52 376 M330 378 Q350 320 330 276 Q316 320 340 378" fill="#7cc36c" {THIN}/>')
    g = ['<g transform="rotate(-10 200 190)">']
    g.append(f'<path d="M262 186 L340 168 L376 132 Q384 170 360 196 L268 214 Z" fill="#5fa0d6" {LINE}/>')
    g.append(f'<path d="M262 206 L336 214 L380 200 Q376 236 344 240 L262 230 Z" fill="#4a8ac4" {LINE}/>')
    g.append(f'<path d="M110 196 Q120 164 170 162 L272 172 Q286 196 272 222 L170 226 Q120 226 110 196 Z" fill="#3e4a6b" {LINE}/>')
    g.append(f'<rect x="150" y="130" width="112" height="38" rx="18" fill="#f6c453" {LINE}/>')
    g.append('<path d="M166 140 H240" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>')
    g.append(_thick("M150 150 Q120 140 112 170", 5, "#5f6475"))
    g.append(_thick("M150 210 L110 250", 13, "#3e4a6b") + f'<circle cx="106" cy="254" r="12" fill="{SKIN}" {THIN}/>')
    g.append(f'<circle cx="96" cy="190" r="36" fill="{SKIN}" {LINE}/>')
    g.append(f'<path d="M60 186 Q60 150 96 150 Q132 150 132 186 Q120 168 96 168 Q72 168 60 186 Z" fill="#3e4a6b" {THIN}/>')
    g.append(f'<rect x="62" y="174" width="56" height="32" rx="14" fill="#bfe8f5" stroke="#ec5b56" stroke-width="7"/>')
    g.append(f'<circle cx="80" cy="190" r="4.5" fill="{EYE}"/><circle cx="100" cy="190" r="4.5" fill="{EYE}"/>')
    g.append('<path d="M70 180 l10 -2" stroke="#fff" stroke-width="3" stroke-linecap="round"/>')
    g.append(f'<rect x="76" y="210" width="20" height="14" rx="5" fill="#5f6475" {THIN}/>')
    g.append('</g>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" fill-opacity=".5" stroke="#ffffff" stroke-width="3"/>'
                      for x, y, r in [(70, 150, 8), (56, 116, 11), (70, 76, 14), (48, 40, 9), (180, 70, 7), (300, 60, 10)])
    fish = (f'<path d="M300 100 q20 -18 40 0 q-20 18 -40 0 Z M300 100 l-12 -10 v20 Z" fill="#f7a24b" {THIN}/>'
            f'<circle cx="330" cy="98" r="2.5" fill="{EYE}"/>')
    return sea + "".join(g) + bubbles + fish


def brick_wall():
    """牆壁: a wide, tall wall built of many red bricks in offset rows, with a little grass at its foot."""
    out = [f'<rect x="24" y="40" width="352" height="320" rx="8" fill="#e8ddd0" {LINE}/>']
    cols = ["#d9654f", "#e07a5f", "#cf5c48", "#e3866a"]
    bw, bh = 66, 34
    for r in range(9):
        y = 46 + r * (bh + 1.5)
        off = 0 if r % 2 == 0 else -bw / 2
        x = 30 + off
        k = 0
        while x < 370:
            x0, x1 = max(x, 30), min(x + bw - 4, 370)
            if x1 - x0 > 10:
                c = cols[(r * 3 + k) % 4]
                out.append(f'<rect x="{x0:.0f}" y="{y:.0f}" width="{x1 - x0:.0f}" height="{bh - 4}" rx="4" fill="{c}" stroke="{INK}" stroke-width="2.5"/>')
                out.append(f'<path d="M{x0 + 8:.0f} {y + 8:.0f} h{min(20, x1 - x0 - 16):.0f}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>')
            x += bw
            k += 1
    out.append(f'<rect x="24" y="40" width="352" height="320" rx="8" fill="none" {LINE}/>')
    grass = "".join(f'<path d="M{x} 366 q4 -22 10 -30 q2 14 4 30 q6 -18 12 -24 q-2 14 0 24 Z" fill="#7cc36c" {THIN}/>' for x in (34, 110, 250, 330))
    return shadow(200, 366, 186, 7) + "".join(out) + grass + sparkle(350, 30, 0.6)


def qipao():
    """旗袍: a red qipao dress on a hanger, with a stand-up collar, a curved front opening with knot buttons and side slits."""
    hanger = (f'<path d="M200 54 Q200 34 214 34 Q228 36 224 50" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
              f'<path d="M200 56 L108 100 H292 Z" fill="none" stroke="#b37845" stroke-width="9" stroke-linejoin="round"/>')
    dress = (f'<path d="M168 82 Q140 86 116 100 L92 156 L126 168 L138 150 Q134 210 150 240 Q138 300 132 372 H268 Q262 300 250 240 Q266 210 262 150 L274 168 L308 156 L284 100 Q260 86 232 82 Z" fill="#e8504a" {LINE}/>'
             '<path d="M150 240 Q200 256 250 240" fill="none" stroke="#c63f3b" stroke-width="3"/>')
    slits = (f'<path d="M146 372 L152 316 M254 372 L248 316" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
    flowers = "".join(f'<g transform="translate({x},{y})">' + "".join(f'<circle cx="{7 * math.cos(math.radians(a)):.1f}" cy="{7 * math.sin(math.radians(a)):.1f}" r="6" fill="#f6c453"/>' for a in range(0, 360, 72))
                      + '<circle r="4" fill="#fff6d0"/></g>' for x, y in [(160, 210), (236, 286), (176, 336), (228, 196), (150, 290), (206, 250)])
    collar = (f'<path d="M168 82 Q200 92 232 82 L230 64 Q200 72 170 64 Z" fill="#f6c453" {LINE}/>')
    opening = f'<path d="M200 84 Q206 110 250 122" fill="none" stroke="#f6c453" stroke-width="6" stroke-linecap="round"/>'
    knots = "".join(f'<path d="M{x - 10} {y} h20" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/><circle cx="{x}" cy="{y}" r="5" fill="#fde39a" {THIN}/>'
                    for x, y in [(212, 104), (234, 118), (256, 148), (258, 180)])
    trim = f'<path d="M92 156 L126 168 M308 156 L274 168" stroke="#f6c453" stroke-width="6" stroke-linecap="round"/>'
    return shadow(200, 378, 80, 6) + hanger + dress + flowers + slits + collar + opening + knots + trim + sparkle(340, 70, 0.8) + sparkle(64, 260, 0.6, "#f9b7c6")


def celery():
    """芹菜: a bunch of long pale-green celery stalks with ridges and leafy tops, and a cut stalk piece."""
    out = []
    for ang, dx, h in [(-12, -18, 250), (10, 18, 240), (-3, -4, 270), (4, 8, 262)]:
        g = [f'<g transform="translate({200 + dx},360) rotate({ang})">']
        for lx, ly, s in [(-6, -h, 1.0), (-28, -h + 14, 0.8), (18, -h + 10, 0.85), (-10, -h - 26, 0.75)]:
            g.append(f'<path transform="translate({lx},{ly}) scale({s})" d="M0 20 Q-24 0 -20 -24 Q-6 -16 -4 -30 Q8 -18 14 -32 Q22 -12 30 -20 Q32 6 14 20 Z" fill="#6fb35f" {THIN}/>')
        g.append(f'<path d="M-4 -{h - 20} L-4 -{h - 40}" stroke="#6fb35f" stroke-width="6"/>')
        g.append(f'<path d="M-15 0 Q-17 -{h * 0.6:.0f} -8 -{h - 16} H8 Q17 -{h * 0.6:.0f} 15 0 Q0 8 -15 0 Z" fill="#c8e6a0" {LINE}/>')
        g.append(f'<path d="M-6 -6 Q-8 -{h * 0.5:.0f} -3 -{h - 24} M5 -6 Q7 -{h * 0.5:.0f} 3 -{h - 24}" fill="none" stroke="#9fcf7a" stroke-width="3"/>')
        g.append('</g>')
        out.append("".join(g))
    band = f'<path d="M168 300 Q200 316 236 300" fill="none" stroke="#8fc3ea" stroke-width="10" stroke-linecap="round"/>'
    cut = (f'<g transform="translate(316,342)"><path d="M-30 4 Q-34 -22 0 -24 Q34 -22 30 4 Q20 -6 0 -6 Q-20 -6 -30 4 Z" fill="#c8e6a0" {LINE}/>'
           '<path d="M-20 -6 q4 -8 0 -12 M0 -10 v-10 M20 -6 q-4 -8 0 -12" stroke="#9fcf7a" stroke-width="3" fill="none"/></g>')
    return shadow(200, 368, 90, 7) + "".join(out) + band + cut + sparkle(70, 90, 0.8) + sparkle(340, 120, 0.6, "#f9b7c6")


def morning_glory():
    """牽牛花: purple trumpet-shaped morning glories on a curling vine climbing a little wooden fence, with heart leaves."""
    fence = "".join(f'<path d="M{x} 372 V150 L{x + 16} 130 L{x + 32} 150 V372 Z" fill="#f2dcb8" {LINE}/>' for x in (44, 124, 204, 284))
    fence += (f'<rect x="30" y="196" width="340" height="20" rx="5" fill="#e8c69a" {THIN}/>'
              f'<rect x="30" y="300" width="340" height="20" rx="5" fill="#e8c69a" {THIN}/>')
    vine = f'<path d="M30 360 C90 320 60 260 120 240 S180 200 200 160 S260 120 300 140 S360 110 370 70" fill="none" stroke="#5aa95f" stroke-width="6" stroke-linecap="round"/>'
    curls = '<path d="M150 230 q14 -14 4 -24 q-10 -4 -8 8 M330 118 q14 -10 6 -22 q-10 -2 -8 8" fill="none" stroke="#5aa95f" stroke-width="3.5" stroke-linecap="round"/>'
    heart = "M0 0 C-4 -10 -22 -10 -22 4 C-22 16 0 30 0 30 C0 30 22 16 22 4 C22 -10 4 -10 0 0 Z"
    leaves = "".join(f'<path transform="translate({x},{y}) rotate({r})" d="{heart}" fill="#7cc36c" {THIN}/>'
                     for x, y, r in [(88, 300, 200), (160, 200, -30), (240, 150, 170), (340, 100, 30), (60, 330, 40)])

    def bloom(cx, cy, R, col, inner):
        star = "".join(f'<path d="M{cx} {cy} L{cx + R * 0.9 * math.cos(math.radians(a)):.1f} {cy + R * 0.9 * math.sin(math.radians(a)):.1f}" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".85"/>'
                       for a in range(-90, 270, 72))
        return (f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="{col}" {LINE}/>'
                f'<circle cx="{cx}" cy="{cy}" r="{R * 0.55:.0f}" fill="{inner}"/>' + star
                + f'<circle cx="{cx}" cy="{cy}" r="{R * 0.2:.0f}" fill="#fff6d0" {THIN}/>')
    side = (f'<g transform="translate(270,252) rotate(-30)"><path d="M0 0 L-10 -60 Q-40 -96 0 -96 Q40 -96 10 -60 Z" fill="#9a6fd6" {LINE}/>'
            f'<ellipse cx="0" cy="-92" rx="30" ry="10" fill="#c9a7ea" {THIN}/><path d="M0 0 l-12 10 l12 -2 l12 2 Z" fill="#7cc36c" {THIN}/></g>')
    flowers = bloom(118, 160, 46, "#9a6fd6", "#c9a7ea") + bloom(222, 96, 40, "#7f8be0", "#b8c0f5") + bloom(178, 290, 42, "#c06fc9", "#e0a7e6") + side
    return shadow(200, 376, 180, 6) + fence + vine + curls + leaves + flowers + sparkle(348, 230, 0.8) + sparkle(56, 70, 0.6, "#f6c453")


def swordfish():
    """旗魚: a blue fish with a long pointed sword nose and a tall sail fin leaping out of the sea."""
    sea = (f'<path d="M14 300 Q50 284 86 300 T158 300 T230 300 T302 300 T390 300 V376 Q390 386 378 386 H24 Q14 386 14 376 Z" fill="#8fc3ea"/>'
           '<path d="M40 336 q16 -10 32 0 t32 0 M250 344 q16 -10 32 0 t32 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>')
    g = ['<g transform="rotate(-24 200 200)">']
    g.append(f'<path d="M110 160 Q140 30 270 120 Q220 140 180 150 Z" fill="#5f8fd6" {LINE}/>')
    g.append('<path d="M150 146 L160 80 M180 146 L196 72 M210 140 L230 92" stroke="#3e6fb8" stroke-width="3" stroke-linecap="round"/>')
    g.append(f'<path d="M318 190 L370 140 Q356 186 372 236 Z" fill="#4a7cc4" {LINE}/>')
    g.append(f'<path d="M84 196 Q120 146 220 150 Q300 156 324 190 Q300 226 220 230 Q120 236 84 196 Z" fill="#6fa0e0" {LINE}/>')
    g.append(f'<path d="M100 210 Q170 228 300 206 Q260 226 210 228 Q140 230 100 210 Z" fill="#e8f2fb"/>')
    g.append(f'<path d="M86 190 L8 176 L86 202 Z" fill="#4a7cc4" {LINE}/>')
    g.append(f'<path d="M200 214 l20 30 l12 -24 Z" fill="#4a7cc4" {THIN}/>')
    g.append('<path d="M160 168 q40 -8 80 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>')
    g.append(f'<circle cx="110" cy="190" r="10" fill="#fff" {THIN}/><circle cx="112" cy="190" r="5.5" fill="{EYE}"/>')
    g.append('</g>')
    splash = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#8fc3ea" stroke-width="3"/>' for x, y, r in [(250, 296, 12), (282, 282, 9), (226, 278, 7), (300, 300, 8), (322, 270, 6)])
    return sea + "".join(g) + splash + sparkle(60, 80, 0.8)


def qilin():
    """麒麟: a Chinese qilin, a deer-like beast with golden scales, one horn, a flowing orange mane and a curly tail, standing on a cloud."""
    cloud = (f'<path d="M40 340 Q30 306 66 304 Q80 280 112 292 Q140 272 168 292 Q200 276 228 294 Q262 280 284 302 Q328 298 344 326 Q360 352 330 360 H62 Q34 358 40 340 Z" fill="#ffffff" {LINE}/>'
             '<path d="M96 330 q14 -14 28 0 M226 326 q14 -14 28 0" fill="none" stroke="#bcd7f5" stroke-width="4" stroke-linecap="round"/>')
    legs = ""
    for x, b in [(130, 0), (160, 10), (250, 0), (282, 10)]:
        c = "#e9b04f" if b else "#f6c453"
        legs += _thick(f"M{x} 230 L{x - 4 + b} 284 L{x + b} 312", 14, c) + f'<path d="M{x - 10 + b} 304 h22 v12 h-22 Z" fill="#5f4a3e" {THIN}/>'
    tail = (f'<path d="M296 196 Q352 170 344 122 Q340 96 316 106 Q340 120 322 140 Q300 160 290 180 Z" fill="#f7a24b" {LINE}/>'
            '<path d="M330 120 q-6 14 -16 20" fill="none" stroke="#fde3b8" stroke-width="4" stroke-linecap="round"/>')
    body = (f'<path d="M110 214 Q112 164 170 160 H270 Q312 164 310 212 Q304 248 262 248 H150 Q112 248 110 214 Z" fill="#f6c453" {LINE}/>')
    scales = "".join(f'<path d="M{x - 12} {y} q12 14 24 0" fill="none" stroke="#d9952e" stroke-width="3" stroke-linecap="round"/>'
                     for x in range(150, 290, 22) for y in (186, 210, 232) if not (x > 270 and y > 220))
    belly = '<path d="M140 244 Q200 258 270 244" fill="none" stroke="#fde39a" stroke-width="6" stroke-linecap="round"/>'
    neck = f'<path d="M116 210 Q96 160 112 116 L150 124 Q150 168 166 196 Z" fill="#f6c453" {LINE}/>'
    mane = "".join(f'<path d="M{x} {y} q34 -4 44 -34 q-14 8 -24 2 q12 -12 8 -30 q-14 16 -30 14 q-4 26 2 48 Z" fill="{c}" {THIN}/>'
                   for x, y, c in [(150, 204, "#f7a24b"), (146, 172, "#f28c3a"), (140, 140, "#f7a24b"), (134, 110, "#f28c3a"), (190, 166, "#f7a24b"), (230, 164, "#f28c3a")])
    head = (f'<path d="M64 120 Q70 82 112 80 Q150 82 152 116 Q150 146 116 150 H82 Q56 146 64 120 Z" fill="#f8cf5e" {LINE}/>'
            f'<ellipse cx="70" cy="134" rx="16" ry="12" fill="#fde39a" {THIN}/>'
            f'<circle cx="64" cy="130" r="2.5" fill="{EYE}"/>'
            f'<path d="M120 86 Q132 50 150 40 Q146 66 134 92 Z" fill="#e8504a" {THIN}/>'
            f'<path d="M136 92 Q156 84 168 94 Q156 104 140 104 Z" fill="#f8cf5e" {THIN}/>'
            f'<ellipse cx="102" cy="112" rx="7" ry="8" fill="{EYE}"/><circle cx="104" cy="109" r="2.5" fill="#fff"/>'
            f'<ellipse cx="98" cy="132" rx="9" ry="5" fill="{BLUSH}" opacity=".75"/>'
            f'<path d="M58 146 q-16 10 -24 30 M70 148 q-8 14 -6 30" fill="none" stroke="#f7a24b" stroke-width="5" stroke-linecap="round"/>')
    flames = "".join(f'<path d="M{x} 250 q-4 14 6 22 q-2 -10 6 -14 Z" fill="#f7a24b" {THIN}/>' for x in (136, 266))
    return cloud + tail + legs + body + scales + belly + flames + mane + neck + head + sparkle(350, 60, 0.9) + sparkle(220, 60, 0.6, "#f48f9b")


def tangram():
    """七巧板: the seven coloured tangram pieces fitted into a square: two big, one middle and two small triangles, a square and a slanted piece."""
    u, ox, oy = 70, 60, 52
    pieces = [([(0, 0), (4, 0), (2, 2)], "#f48f9b"), ([(0, 0), (2, 2), (0, 4)], "#8fc3ea"), ([(2, 4), (4, 4), (4, 2)], "#f6c453"),
              ([(4, 0), (4, 2), (3, 1)], "#a6dba0"), ([(3, 1), (4, 2), (3, 3), (2, 2)], "#c9a7ea"),
              ([(2, 2), (3, 3), (1, 3)], "#f7a24b"), ([(0, 4), (1, 3), (3, 3), (2, 4)], "#7fd0c4")]
    out = [f'<rect x="{ox - 14}" y="{oy - 14}" width="{4 * u + 28}" height="{4 * u + 28}" rx="16" fill="#e8c69a" {LINE}/>']
    for pts, c in pieces:
        cx = sum(p[0] for p in pts) / len(pts)
        cy = sum(p[1] for p in pts) / len(pts)
        sh = [(cx + (x - cx) * 0.9, cy + (y - cy) * 0.9) for x, y in pts]
        if c == "#f6c453":
            sh = [(x + 0.18, y + 0.3) for x, y in sh]
        ptxt = " ".join(f"{ox + x * u:.1f},{oy + y * u:.1f}" for x, y in sh)
        out.append(f'<polygon points="{ptxt}" fill="{c}" {LINE}/>')
    out.append(face(ox + 2 * u, oy + 0.9 * u, 0.8))
    return shadow(200, 362, 160, 8) + "".join(out) + sparkle(356, 40, 0.8) + sparkle(40, 370, 0.6, "#f48f9b")


def field_hockey():
    """曲棍球: two crossed hockey sticks with curved hook ends and a small white ball on the grass."""
    grass = (f'<ellipse cx="200" cy="330" rx="186" ry="44" fill="#a6dba0" stroke="#8cc786" stroke-width="4"/>'
             + "".join(f'<path d="M{x} 330 l4 -14 l4 14" fill="none" stroke="#7cc36c" stroke-width="3" stroke-linecap="round"/>' for x in (60, 120, 280, 340)))

    def stick(flip, col):
        sx = -1 if flip else 1
        t = f'translate(400,0) scale(-1,1)' if flip else ''
        return (f'<g transform="{t}">'
                + _thick("M110 40 L226 290", 18, col)
                + f'<path d="M226 290 Q234 312 262 314 Q292 314 296 296 Q298 284 284 286 Q272 300 256 294 Q240 288 234 270 Z" fill="{col}" {LINE}/>'
                + _thick("M110 40 L140 104", 18, "#5f6475")
                + "".join(f'<path d="M{114 + k * 7} {54 + k * 15} l14 -6" stroke="#8a90a0" stroke-width="3"/>' for k in range(4))
                + '</g>')
    ball = (f'<circle cx="200" cy="330" r="22" fill="#ffffff" {LINE}/>'
            '<circle cx="193" cy="323" r="3" fill="#e0dad0"/><circle cx="206" cy="336" r="3" fill="#e0dad0"/><circle cx="208" cy="322" r="3" fill="#e0dad0"/>'
            '<path d="M188 318 q4 -6 10 -6" fill="none" stroke="#fff" stroke-width="3"/>')
    return grass + stick(False, "#f7a24b") + stick(True, "#5fa0d6") + ball + sparkle(200, 60, 0.9) + sparkle(350, 200, 0.6, "#f48f9b")



ART = {
    "red-beans": red_beans,
    "locust": locust,
    "badge": badge,
    "hang-glider": hang_glider,
    "flower-garland": flower_garland,
    "dish-dryer": dish_dryer,
    "tape": tape,
    "trophy": trophy,
    "police-officer": police_officer,
    "glue": glue,
    "beetle": beetle,
    "calculator": calculator,
    "keyboard": keyboard,
    "gold-medal": gold_medal,
    "fire-truck": fire_truck,
    "gas-station": gas_station,
    "jeep": jeep,
    "feather-duster": feather_duster,
    "church": church,
    "classroom": classroom,
    "toes": toes,
    "lifeguard": lifeguard,
    "giant": giant,
    "sedan-chair": sedan_chair,
    "chrysanthemum": chrysanthemum,
    "kiwi-fruit": kiwi_fruit,
    "fist": fist,
    "soccer-goal": soccer_goal,
    "construction-crane": construction_crane,
    "seven": seven,
    "scuba-diver": scuba_diver,
    "brick-wall": brick_wall,
    "qipao": qipao,
    "celery": celery,
    "morning-glory": morning_glory,
    "swordfish": swordfish,
    "qilin": qilin,
    "tangram": tangram,
    "field-hockey": field_hockey,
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
