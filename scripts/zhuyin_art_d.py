#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part d.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_d.py                  # every picture in this part
    python3 scripts/zhuyin_art_d.py crab             # one picture
    python3 scripts/zhuyin_art_d.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _clip(cid, inner, cx=200, cy=200, r=160):
    """A round picture window: inner drawn inside a circle with an outline."""
    return (f'<defs><clipPath id="{cid}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath></defs>'
            f'<g clip-path="url(#{cid})">{inner}</g>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" {LINE}/>')


def coconut():
    """椰子: a brown coconut with a straw, and a half cut open showing white."""
    whole = (f'<circle cx="230" cy="214" r="118" fill="#a8744a" {LINE}/>'
             '<path d="M150 160 q10 -20 26 -30 M136 214 q4 -24 14 -36 M290 140 q20 16 30 40 M300 230 q10 30 0 60 M170 290 q20 20 50 24" '
             'fill="none" stroke="#86593a" stroke-width="5" stroke-linecap="round"/>'
             f'<ellipse cx="236" cy="122" rx="62" ry="20" fill="#fdf7ea" {LINE}/>'
             '<ellipse cx="236" cy="124" rx="46" ry="12" fill="#e8dcc0"/>')
    straw = (f'<path d="M250 124 L290 40 L318 40" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>'
             '<path d="M250 124 L290 40 L318 40" fill="none" stroke="#f48f9b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'
             '<path d="M262 98 l5 -10 M274 72 l5 -10" stroke="#fff" stroke-width="6" stroke-linecap="round"/>')
    half = (f'<path d="M64 262 h136 q0 70 -68 70 q-68 0 -68 -70 Z" fill="#a8744a" {LINE}/>'
            f'<path d="M78 264 h108 q-4 52 -54 54 q-50 -2 -54 -54 Z" fill="#fffaf0" {THIN}/>'
            f'<ellipse cx="132" cy="262" rx="68" ry="16" fill="#fffaf0" {LINE}/>'
            '<ellipse cx="132" cy="262" rx="50" ry="9" fill="#f1ead8"/>')
    leaf = (f'<path d="M168 104 q-40 -54 -100 -40 q40 4 60 36 q-40 -8 -64 10 q44 -2 104 -6 Z" fill="#8fd07d" {LINE}/>')
    return (shadow(210, 344, 150, 12) + leaf + whole + straw + face(230, 230, 1.0) + half +
            sparkle(340, 300, 0.7))


def eggplant():
    """茄子: a curved purple eggplant with a green cap."""
    body = (f'<path d="M150 118 C96 150 96 236 140 296 C182 352 270 362 312 324 C340 296 318 262 276 246 '
            f'C238 232 226 200 222 154 C218 110 186 98 150 118 Z" fill="#9b6cc6" {LINE}/>')
    shine = '<path d="M134 176 q-6 60 28 104" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".45"/>'
    cap = (f'<path d="M126 120 q20 -40 66 -38 q30 4 40 34 q-16 -6 -22 16 q-14 -18 -30 4 q-12 -22 -30 0 q-10 -22 -24 -16 Z" '
           f'fill="#7cc36c" {LINE}/>')
    stem = f'<path d="M180 86 q-2 -30 22 -50" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>' \
           '<path d="M180 86 q-2 -30 22 -50" fill="none" stroke="#6bb25d" stroke-width="10" stroke-linecap="round"/>'
    return shadow(220, 352, 120, 12) + body + shine + stem + cap + face(206, 248, 1.0) + sparkle(330, 110, 0.8)


def chopsticks():
    """筷子: a pair of chopsticks resting on a little fish-shaped rest."""
    rest = (f'<g transform="translate(258,256) rotate(-47)">'
            f'<rect x="-78" y="-17" width="156" height="34" rx="17" fill="#f9b7c6" {LINE}/>'
            '<path d="M-56 -6 h40" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>'
            '</g>')

    def stick(x1, y1, x2, y2, w1, w2):
        dx, dy = x2 - x1, y2 - y1
        L = math.hypot(dx, dy)
        nx, ny = -dy / L, dx / L

        def quad(t0, t1):
            wa = w1 - (w1 - w2) * t0
            wb = w1 - (w1 - w2) * t1
            ax, ay = x1 + dx * t0, y1 + dy * t0
            bx, by = x1 + dx * t1, y1 + dy * t1
            pts = [(ax + nx * wa, ay + ny * wa), (bx + nx * wb, by + ny * wb), (bx - nx * wb, by - ny * wb), (ax - nx * wa, ay - ny * wa)]
            return "M" + " L".join(f"{a:.1f} {b:.1f}" for a, b in pts) + " Z"
        return (f'<path d="{quad(0, 1)}" fill="#e9b97a" {LINE}/>'
                f'<path d="{quad(0, 0.26)}" fill="#e46b6b" {LINE}/>'
                f'<path d="{quad(0.3, 0.9)}" fill="none" stroke="#fff" stroke-width="0"/>')
    s = stick(54, 112, 318, 344, 17, 9) + stick(96, 74, 356, 306, 17, 9)
    shine = '<path d="M150 182 L230 252 M190 144 L270 214" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>'
    return shadow(220, 352, 140, 12) + rest + s + shine + sparkle(330, 90, 0.9) + sparkle(80, 300, 0.6)


def sea():
    """海: blue waves to the horizon, a sun and a seagull."""
    sky = '<rect x="0" y="0" width="400" height="400" fill="#dff1fb"/>'
    sun = '<circle cx="280" cy="118" r="36" fill="#ffd36b"/>' + \
          ''.join(f'<path d="M{280 + 50 * math.cos(a):.1f} {118 + 50 * math.sin(a):.1f} L{280 + 64 * math.cos(a):.1f} {118 + 64 * math.sin(a):.1f}" stroke="#ffc94d" stroke-width="6" stroke-linecap="round"/>'
                  for a in [i * math.pi / 4 for i in range(8)])
    cloud = '<path d="M80 132 q4 -26 30 -20 q14 -24 40 -6 q26 -4 24 22 q0 10 -10 10 h-74 q-14 0 -10 -6 Z" fill="#fff"/>'

    def wave(y, color, amp=14, step=50):
        d = f"M-20 {y} " + " ".join(f"q{step / 2} {-amp * 2} {step} 0" for _ in range(10)) + " V420 H-20 Z"
        return f'<path d="{d}" fill="{color}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
    sea_ = (wave(206, "#8fc3ea", 5, 40) + wave(246, "#6fb0e0", 9, 50) + wave(290, "#5aa0d8", 12, 60) +
            wave(334, "#4a90cc", 14, 70))
    foam = ''.join(f'<path d="M{x} {y} q10 -10 20 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
                   for x, y in [(70, 262), (220, 258), (140, 304), (290, 300), (60, 348), (250, 350)])
    gull = (f'<path d="M140 176 q16 -18 30 0 q14 -18 30 0" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="M210 140 q10 -11 19 0 q9 -11 19 0" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')
    return _clip("seaclip", sky + sun + cloud + gull + sea_ + foam, 200, 205, 160)


def shell():
    """貝殼: a pink scallop shell with ridges."""
    n = 7
    cx, cy = 200, 300
    tops = []
    for i in range(n + 1):
        a = math.radians(200 + i * (140 / n))
        tops.append((cx + 170 * math.cos(a), cy + 190 * math.sin(a) + 10))
    d = f"M{cx} {cy + 20} L{tops[0][0]:.1f} {tops[0][1]:.1f} "
    for i in range(n):
        (x1, y1), (x2, y2) = tops[i], tops[i + 1]
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        ux, uy = mx - cx, my - cy
        L = math.hypot(ux, uy)
        d += f"Q{mx + ux / L * 34:.1f} {my + uy / L * 34:.1f} {x2:.1f} {y2:.1f} "
    d += "Z"
    body = f'<path d="{d}" fill="#f9c2c8" {LINE}/>'
    ridges = ''.join(f'<path d="M{cx} {cy + 14} L{x:.1f} {y:.1f}" stroke="#e78d9c" stroke-width="5" stroke-linecap="round"/>'
                     for x, y in tops[1:-1])
    stripes = ''.join(f'<path d="M{cx} {cy + 14} L{(tops[i][0] + tops[i + 1][0]) / 2:.1f} {(tops[i][1] + tops[i + 1][1]) / 2 - 20:.1f}" '
                      f'stroke="#fde3e3" stroke-width="12" stroke-linecap="round" opacity=".8"/>' for i in range(n))
    hinge = f'<path d="M150 296 L250 296 L264 346 L136 346 Z" fill="#f6aebb" {LINE}/>' \
            '<path d="M170 312 h60" stroke="#e78d9c" stroke-width="4" stroke-linecap="round"/>'
    return shadow(200, 360, 120, 12) + hinge + body + stripes + ridges + face(200, 236, 0.9) + \
        sparkle(340, 110, 0.9) + sparkle(62, 300, 0.6, "#f9b7c6")


def water():
    """水: a big cute water drop with two small drops."""
    big = f'<path d="M200 50 C240 130 300 180 300 250 C300 312 254 350 200 350 C146 350 100 312 100 250 C100 180 160 130 200 50 Z" fill="#8fc3ea" {LINE}/>'
    shine = ('<path d="M134 246 q0 -40 30 -76" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".7"/>'
             '<circle cx="134" cy="276" r="7" fill="#fff" opacity=".7"/>')

    def small(x, y, s):
        return (f'<path transform="translate({x},{y}) scale({s})" d="M0 -40 C14 -14 30 2 30 20 C30 38 16 48 0 48 C-16 48 -30 38 -30 20 C-30 2 -14 -14 0 -40 Z" '
                f'fill="#b5dcf5" stroke="{INK}" stroke-width="{5 / s:.1f}" stroke-linejoin="round"/>')
    return shadow(200, 362, 100, 10) + big + shine + face(200, 258, 1.1) + small(326, 130, 0.8) + small(70, 170, 0.6) + \
        sparkle(330, 300, 0.7, "#bfe3fb")


def bird():
    """鳥: a small round blue songbird on a twig."""
    twig = (f'<path d="M30 318 Q200 296 372 312" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
            '<path d="M30 318 Q200 296 372 312" fill="none" stroke="#b9875d" stroke-width="11" stroke-linecap="round"/>'
            f'<path d="M318 308 q20 -30 50 -32 q-6 34 -50 32 Z" fill="#8fd07d" {THIN}/>'
            f'<path d="M70 314 q-14 30 -44 38 q4 -34 44 -38 Z" fill="#8fd07d" {THIN}/>')
    tail = f'<path d="M282 230 L352 196 L344 244 L292 262 Z" fill="#5b9fd6" {LINE}/>'
    body = f'<ellipse cx="200" cy="200" rx="108" ry="104" fill="#7fb8e8" {LINE}/>'
    belly = f'<path d="M126 240 q74 -50 148 0 q-10 56 -74 60 q-64 -4 -74 -60 Z" fill="#fff3e2"/>'
    wing = f'<path d="M270 182 q30 30 6 80 q-36 -10 -40 -50 q10 -30 34 -30 Z" fill="#5b9fd6" {LINE}/>'
    tuft = f'<path d="M190 100 q-6 -30 14 -40 q0 20 10 40" fill="#7fb8e8" {LINE}/>'
    beak = f'<path d="M184 200 L216 200 L200 222 Z" fill="#f6a65a" {THIN}/>'
    feet = '<path d="M176 298 v18 M168 318 l8 -4 l8 4 M224 298 v18 M216 318 l8 -4 l8 4" stroke="#f6a65a" stroke-width="5" stroke-linecap="round" fill="none"/>'
    return twig + feet + tail + tuft + body + belly + wing + face(200, 176, 1.0, mouth="", eye_gap=34) + beak + \
        '<path d="M92 92 l10 -12 m10 22 l14 -8" stroke="#5b9fd6" stroke-width="4" stroke-linecap="round"/>' + \
        f'<path d="M320 90 v-30 q0 -6 8 -6 h18 v26" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>' + \
        f'<ellipse cx="314" cy="92" rx="10" ry="8" fill="{INK}"/><ellipse cx="340" cy="82" rx="10" ry="8" fill="{INK}"/>'


def peach():
    """桃子: a pink peach with a pointed tip, the crease and two leaves."""
    body = (f'<path d="M200 74 C236 110 328 128 322 222 C318 302 262 352 200 352 C138 352 82 302 78 222 C72 128 164 110 200 74 Z" '
            f'fill="#ffc6c4" {LINE}/>')
    blush = ('<path d="M204 84 C250 122 314 146 310 224 C306 290 266 334 222 342 C276 296 284 200 204 84 Z" fill="#f48f9b" opacity=".7"/>'
             '')
    crease = '<path d="M200 78 C170 150 168 270 212 348" fill="none" stroke="#e07a8a" stroke-width="6" stroke-linecap="round"/>'
    shine = '<path d="M114 196 q6 -44 46 -70" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".65"/>'
    leaves = (f'<path d="M188 92 q-44 -40 -104 -24 q36 48 104 24 Z" fill="#8fd07d" {LINE}/>'
              '<path d="M178 86 q-40 -14 -80 -14" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>'
              f'<path d="M212 92 q44 -40 104 -24 q-36 48 -104 24 Z" fill="#7cc36c" {LINE}/>'
              '<path d="M222 86 q40 -14 80 -14" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>')
    return shadow(200, 362, 110, 12) + body + blush + crease + shine + leaves + sparkle(346, 150, 0.8)


def cow():
    """牛: a cute black-and-white dairy cow standing."""
    legs = ''.join(f'<rect x="{x}" y="270" width="30" height="72" rx="10" fill="#fffaf0" {LINE}/>'
                   f'<path d="M{x} 330 h30 v4 q0 12 -12 12 h-6 q-12 0 -12 -12 Z" fill="#5a4436"/>'
                   for x in (150, 192, 276, 316))
    tail = (f'<path d="M352 200 q30 30 16 90" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M368 284 q-10 6 -6 22 q12 -4 14 -18 Z" fill="#5a4436" {THIN}/>')
    body = f'<rect x="134" y="164" width="226" height="130" rx="58" fill="#fffaf0" {LINE}/>'
    spots = ('<path d="M220 168 q30 -4 50 10 q10 30 -16 44 q-34 4 -40 -20 q-6 -24 6 -34 Z" fill="#5a4436"/>'
             '<path d="M300 220 q30 -10 46 10 q6 30 -20 40 q-30 0 -32 -24 Z" fill="#5a4436"/>'
             '<path d="M186 238 q20 -6 30 8 q2 22 -18 24 q-18 -4 -12 -32 Z" fill="#5a4436"/>')
    udder = f'<path d="M250 292 q20 26 40 0" fill="#f8bcc6" {THIN}/>'
    horns = (f'<path d="M84 88 q-10 -30 8 -42 q4 20 18 34 Z" fill="#fff3d0" {THIN}/>'
             f'<path d="M176 88 q10 -30 -8 -42 q-4 20 -18 34 Z" fill="#fff3d0" {THIN}/>')
    ears = (f'<ellipse cx="54" cy="120" rx="30" ry="16" transform="rotate(-20 54 120)" fill="#fffaf0" {LINE}/>'
            f'<ellipse cx="206" cy="120" rx="30" ry="16" transform="rotate(20 206 120)" fill="#fffaf0" {LINE}/>'
            '<ellipse cx="54" cy="122" rx="16" ry="7" transform="rotate(-20 54 122)" fill="#f8bcc6"/>'
            '<ellipse cx="206" cy="122" rx="16" ry="7" transform="rotate(20 206 122)" fill="#f8bcc6"/>')
    head = f'<ellipse cx="130" cy="150" rx="74" ry="72" fill="#fffaf0" {LINE}/>'
    patch = '<path d="M150 82 q40 6 50 50 q-26 10 -46 -6 q-14 -20 -4 -44 Z" fill="#5a4436"/>'
    muzzle = (f'<ellipse cx="130" cy="190" rx="56" ry="34" fill="#f8bcc6" {LINE}/>'
              '<ellipse cx="110" cy="188" rx="7" ry="9" fill="#c45f73"/><ellipse cx="150" cy="188" rx="7" ry="9" fill="#c45f73"/>'
              '<path d="M120 206 q10 7 20 0" fill="none" stroke="#5a4436" stroke-width="3.5" stroke-linecap="round"/>')
    eyes = face(130, 140, 0.95, mouth="", eye_gap=28)
    bell = f'<circle cx="130" cy="236" r="14" fill="#ffd36b" {THIN}/><path d="M124 240 h12" stroke="{INK}" stroke-width="3"/>'
    return (shadow(240, 346, 150, 12) + tail + legs + body + spots + udder + bell + horns + ears + head + patch + eyes + muzzle)


def stairs():
    """樓梯: a wooden staircase going up, with a handrail, side view."""
    n, w, h = 5, 52, 44
    x0, y0 = 60, 350
    d = f"M{x0} {y0} "
    for i in range(n):
        d += f"V{y0 - (i + 1) * h} H{x0 + (i + 1) * w} "
    d += f"V{y0} Z"
    side = f'<path d="{d}" fill="#e9b97a" {LINE}/>'
    treads = ''.join(f'<rect x="{x0 + i * w - 6}" y="{y0 - (i + 1) * h - 6}" width="{w + 12}" height="14" rx="5" fill="#c98f55" {THIN}/>'
                     for i in range(n))
    top = f'<rect x="{x0 + n * w - 6}" y="{y0 - n * h - 6}" width="74" height="14" rx="5" fill="#c98f55" {THIN}/>' + \
          f'<rect x="{x0 + n * w}" y="{y0 - n * h + 8}" width="62" height="{n * h - 8}" fill="#e9b97a" {LINE}/>'
    posts = ''.join(f'<path d="M{x0 + i * w + w / 2} {y0 - (i + 1) * h - 6} V{y0 - (i + 1) * h - 74}" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
                    for i in range(n))
    rail_d = f"M{x0 + 14} {y0 - h - 74 + 4} L{x0 + (n - 1) * w + w / 2 + 6} {y0 - n * h - 74 - 4}"
    rail = (f'<path d="{rail_d}" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
            f'<path d="{rail_d}" stroke="#a8744a" stroke-width="10" stroke-linecap="round"/>')
    big_post = (f'<rect x="{x0 + 4}" y="{y0 - h - 84}" width="20" height="{h + 84 - 6}" rx="5" fill="#a8744a" {THIN}/>'
                f'<circle cx="{x0 + 14}" cy="{y0 - h - 88}" r="13" fill="#c98f55" {THIN}/>')
    return shadow(210, 354, 170, 10) + side + treads + top + posts + rail + big_post + sparkle(330, 70, 0.8)


def egg_path(cx, cy, rx, ry):
    return (f"M{cx} {cy - ry} C{cx + rx * 0.72} {cy - ry} {cx + rx} {cy - ry * 0.05} {cx + rx} {cy + ry * 0.36} "
            f"C{cx + rx} {cy + ry * 0.78} {cx + rx * 0.56} {cy + ry} {cx} {cy + ry} "
            f"C{cx - rx * 0.56} {cy + ry} {cx - rx} {cy + ry * 0.78} {cx - rx} {cy + ry * 0.36} "
            f"C{cx - rx} {cy - ry * 0.05} {cx - rx * 0.72} {cy - ry} {cx} {cy - ry} Z")


def egg():
    """蛋: two cream chicken eggs, one standing with a face."""
    big = f'<path d="{egg_path(168, 206, 100, 134)}" fill="#fff6e4" {LINE}/>'
    big_shine = '<path d="M106 200 q4 -50 36 -86" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".9"/>'
    small = (f'<g transform="rotate(64 296 296)"><path d="{egg_path(296, 296, 54, 72)}" fill="#f6dfc0" {LINE}/></g>'
             '<path d="M270 270 q16 -12 36 -10" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>')
    spots = ''
    return (shadow(210, 352, 150, 12) + big + big_shine + face(170, 236, 1.0) + small + spots +
            sparkle(320, 110, 0.9) + sparkle(70, 90, 0.6))


def one_egg():
    """一顆蛋: one egg by itself, for counting (the 蛋 picture has two)."""
    big = f'<path d="{egg_path(200, 206, 104, 138)}" fill="#fff6e4" {LINE}/>'
    shine = '<path d="M136 200 q4 -52 38 -90" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".9"/>'
    return shadow(200, 354, 110, 12) + big + shine + face(200, 238, 1.05)


def mountain():
    """山: three mountain peaks, the middle one with a snow cap, and a sun."""
    sun = '<circle cx="306" cy="96" r="34" fill="#ffd36b"/>' + sparkle(84, 90, 0.8)
    cloud = '<path d="M60 150 q4 -24 28 -18 q12 -22 36 -6 q24 -2 22 20 q0 8 -8 8 h-70 q-12 0 -8 -4 Z" fill="#fff" stroke="#d9e6f0" stroke-width="3"/>'
    back = f'<path d="M190 330 L290 150 L392 330 Z" fill="#8fc3ea" {LINE}/>'
    back_l = f'<path d="M8 330 L110 170 L210 330 Z" fill="#9fd3a0" {LINE}/>'
    main = f'<path d="M70 330 L200 86 L330 330 Z" fill="#7cc36c" {LINE}/>'
    snow = f'<path d="M166 150 L200 86 L234 150 q-10 14 -18 4 q-8 14 -16 2 q-8 14 -16 0 q-10 12 -18 -6 Z" fill="#fff" {THIN}/>'
    snow2 = f'<path d="M272 186 L290 150 L308 186 q-6 8 -12 2 q-6 8 -12 0 q-6 6 -12 -2 Z" fill="#fff" {THIN}/>'
    shade = '<path d="M200 160 L214 170 L300 330 L240 330 Z" fill="#5aa95f" opacity=".45"/>'
    ground = f'<path d="M20 330 H380" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    trees = ''.join(f'<path d="M{x} 330 l-14 0 l14 -34 l14 34 Z" fill="#5aa95f" {THIN}/>' for x in (108, 132, 300))
    return shadow(200, 340, 180, 10) + sun + cloud + back + back_l + main + shade + snow + snow2 + trees + ground


def pillow():
    """枕頭: a soft puffy pillow with a sleepy face."""
    d = ("M70 130 Q60 100 92 104 Q200 120 308 104 Q340 100 330 130 Q316 210 330 290 Q340 320 308 316 "
         "Q200 300 92 316 Q60 320 70 290 Q84 210 70 130 Z")
    body = f'<path d="{d}" fill="#c9e4f6" {LINE}/>'
    seam = '<path d="M98 132 Q200 146 302 132 Q290 210 302 288 Q200 274 98 288 Q110 210 98 132 Z" fill="none" stroke="#9cc8e8" stroke-width="4" stroke-dasharray="10 10"/>'
    dots = ''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="#fff" opacity=".8"/>' for x, y in
                   [(130, 160), (270, 160), (126, 262), (276, 262), (200, 150), (200, 284)])
    sleepy = ('<path d="M162 212 q14 10 28 0 M210 212 q14 10 28 0" fill="none" stroke="#5a4436" stroke-width="5" stroke-linecap="round"/>'
              f'<ellipse cx="160" cy="232" rx="13" ry="8" fill="{BLUSH}" opacity=".75"/><ellipse cx="240" cy="232" rx="13" ry="8" fill="{BLUSH}" opacity=".75"/>'
              '<path d="M192 238 q8 8 16 0" fill="none" stroke="#5a4436" stroke-width="3.5" stroke-linecap="round"/>')
    zz = ('<text x="318" y="96" font-family="sans-serif" font-weight="bold" font-size="40" fill="#8fc3ea">z</text>'
          '<text x="346" y="66" font-family="sans-serif" font-weight="bold" font-size="28" fill="#8fc3ea">z</text>')
    return shadow(200, 344, 150, 12) + body + seam + dots + sleepy + zz


def envelope():
    """信封: a letter envelope with a red heart seal."""
    body = f'<rect x="56" y="110" width="288" height="200" rx="16" fill="#fff6e4" {LINE}/>'
    lower = f'<path d="M62 302 L200 206 L338 302" fill="none" {THIN}/>'
    flap = f'<path d="M58 118 L200 226 L342 118" fill="#f8e3c4" {LINE}/>'
    seal = (f'<path transform="translate(200,222) scale(0.34)" d="M0 100 C-80 40 -140 -10 -140 -80 C-140 -136 -96 -170 -52 -166 '
            f'C-24 -164 -8 -148 0 -130 C8 -148 24 -164 52 -166 C96 -170 140 -136 140 -80 C140 -10 80 40 0 100 Z" '
            f'fill="#e85d6a" stroke="{INK}" stroke-width="14" stroke-linejoin="round"/>'
            '<path d="M180 184 q2 -10 10 -14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>')
    stamp = (f'<rect x="276" y="130" width="46" height="52" rx="4" fill="#bfe3c4" stroke="{INK}" stroke-width="3" stroke-dasharray="5 4"/>')
    return shadow(200, 336, 150, 12) + body + lower + flap + seal + sparkle(352, 82, 0.9) + sparkle(48, 330, 0.6, "#f9b7c6")


def sheep():
    """羊: a fluffy white sheep."""
    legs = ''.join(f'<rect x="{x}" y="272" width="24" height="66" rx="10" fill="#7a5c4a" {THIN}/>' for x in (136, 176, 238, 276))
    puffs = [(130, 210, 46), (170, 168, 50), (226, 160, 52), (282, 186, 48), (308, 236, 42), (270, 280, 44), (210, 290, 48),
             (148, 268, 44), (200, 220, 70)]
    wool_line = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fffaf0" stroke="{INK}" stroke-width="10"/>' for x, y, r in puffs)
    wool_fill = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fffaf0"/>' for x, y, r in puffs)
    curls = ''.join(f'<path d="M{x} {y} q8 -10 16 0" fill="none" stroke="#e8dcc6" stroke-width="4" stroke-linecap="round"/>'
                    for x, y in [(230, 190), (270, 230), (220, 262), (178, 250), (276, 180), (196, 170)])
    tail = f'<circle cx="348" cy="214" r="20" fill="#fffaf0" {THIN}/>'
    ears = (f'<ellipse cx="62" cy="160" rx="26" ry="13" transform="rotate(-24 62 160)" fill="#f2d4b8" {LINE}/>'
            f'<ellipse cx="166" cy="160" rx="26" ry="13" transform="rotate(24 166 160)" fill="#f2d4b8" {LINE}/>')
    head = f'<ellipse cx="114" cy="190" rx="54" ry="62" fill="#f2d4b8" {LINE}/>'
    tuft = (''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fffaf0" stroke="{INK}" stroke-width="8"/>' for x, y, r in [(92, 128, 20), (116, 120, 22), (138, 130, 19)]) +
            ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fffaf0"/>' for x, y, r in [(92, 128, 20), (116, 120, 22), (138, 130, 19)]))
    nose = '<path d="M106 222 q8 6 16 0" fill="none" stroke="#5a4436" stroke-width="3.5" stroke-linecap="round"/>'
    return (shadow(220, 342, 140, 12) + legs + tail + wool_line + wool_fill + curls + ears + head + tuft +
            face(114, 192, 0.85, mouth="", eye_gap=22) + nose)


def house():
    """房子: a small house with a roof, door, window and chimney."""
    chimney = f'<rect x="258" y="70" width="38" height="70" rx="4" fill="#d98c6a" {LINE}/>' \
              f'<rect x="252" y="62" width="50" height="16" rx="4" fill="#c4775a" {THIN}/>'
    smoke = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#efe6da" stroke="#d9cbb9" stroke-width="3"/>' for x, y, r in [(282, 46, 12), (304, 28, 9), (322, 14, 7)])
    walls = f'<rect x="88" y="180" width="224" height="160" rx="6" fill="#fff3d0" {LINE}/>'
    roof = f'<path d="M58 194 L200 76 L342 194 Q346 206 334 206 H66 Q54 206 58 194 Z" fill="#e46b6b" {LINE}/>'
    roof_lines = '<path d="M130 170 h140 M164 136 h72" stroke="#c9504f" stroke-width="5" stroke-linecap="round"/>'
    door = (f'<path d="M168 340 V262 q0 -32 32 -32 q32 0 32 32 V340 Z" fill="#a8744a" {LINE}/>'
            '<circle cx="218" cy="292" r="5" fill="#ffd36b"/>')
    win = (f'<rect x="250" y="234" width="46" height="46" rx="6" fill="#bfe3fb" {THIN}/>'
           f'<path d="M273 236 v42 M252 257 h42" stroke="{INK}" stroke-width="3.5"/>'
           f'<rect x="104" y="234" width="46" height="46" rx="6" fill="#bfe3fb" {THIN}/>'
           f'<path d="M127 236 v42 M106 257 h42" stroke="{INK}" stroke-width="3.5"/>')
    roundw = f'<circle cx="200" cy="150" r="20" fill="#bfe3fb" {THIN}/>'
    bush = (f'<path d="M60 342 q-6 -34 26 -36 q14 -22 36 -2 q20 4 14 38 Z" fill="#8fd07d" {THIN}/>'
            f'<path d="M272 342 q-4 -30 24 -30 q16 -20 34 0 q20 4 12 30 Z" fill="#8fd07d" {THIN}/>')
    path = '<path d="M174 342 L160 372 H240 L226 342 Z" fill="#f2ddb8"/>'
    return (shadow(200, 346, 170, 10) + chimney + smoke + walls + roof + roof_lines + roundw + door + win + bush)


def _star(cx, cy, R, r, rot=-90):
    pts = []
    for i in range(10):
        a = math.radians(rot + i * 36)
        rr = R if i % 2 == 0 else r
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    # rounded corners via quadratic smoothing
    d = ""
    n = len(pts)
    for i in range(n):
        p0 = pts[i - 1]
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        a = (p1[0] + (p0[0] - p1[0]) * 0.12, p1[1] + (p0[1] - p1[1]) * 0.12)
        b = (p1[0] + (p2[0] - p1[0]) * 0.12, p1[1] + (p2[1] - p1[1]) * 0.12)
        d += ("M" if i == 0 else "L") + f"{a[0]:.1f} {a[1]:.1f} Q{p1[0]:.1f} {p1[1]:.1f} {b[0]:.1f} {b[1]:.1f} "
    return d + "Z"


def stars():
    """星星: three yellow stars of different sizes with faces."""
    big = f'<path d="{_star(180, 226, 128, 58)}" fill="#ffd36b" {LINE}/>'
    big_shine = '<path d="M140 200 q6 -20 22 -30" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/>'
    s1 = f'<path d="{_star(316, 108, 54, 25, -80)}" fill="#ffe08a" {LINE}/>'
    s2 = f'<path d="{_star(322, 286, 40, 18, -100)}" fill="#ffe08a" {LINE}/>'
    return (shadow(180, 362, 100, 10) + big + big_shine + face(180, 236, 1.0) + s1 + face(316, 114, 0.5, eye_gap=22) + s2 +
            face(322, 290, 0.38, eye_gap=22) + sparkle(64, 80, 0.8) + sparkle(370, 200, 0.6) + sparkle(220, 50, 0.5))


def one_star():
    """一顆星星: one star by itself, for 學英文's star (the 星星 picture has three)."""
    big = f'<path d="{_star(200, 206, 150, 68)}" fill="#ffd36b" {LINE}/>'
    shine = '<path d="M152 176 q8 -24 26 -36" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".75"/>'
    return (shadow(200, 366, 110, 10) + big + shine + face(200, 218, 1.15) + sparkle(60, 96, 0.8) + sparkle(344, 84, 0.7) +
            sparkle(352, 330, 0.5))


def bear():
    """熊: a brown bear sitting."""
    legs = (f'<ellipse cx="146" cy="330" rx="40" ry="26" fill="#b07a4f" {LINE}/>'
            f'<ellipse cx="254" cy="330" rx="40" ry="26" fill="#b07a4f" {LINE}/>'
            '<ellipse cx="142" cy="332" rx="20" ry="14" fill="#f2d4b8"/><ellipse cx="258" cy="332" rx="20" ry="14" fill="#f2d4b8"/>')
    body = f'<path d="M116 330 q-24 -124 84 -128 q108 4 84 128 Z" fill="#b07a4f" {LINE}/>'
    belly = f'<ellipse cx="200" cy="282" rx="50" ry="44" fill="#f2d4b8"/>'
    arms = (f'<path d="M130 236 q-30 30 -10 66" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/>'
            '<path d="M130 236 q-30 30 -10 66" fill="none" stroke="#b07a4f" stroke-width="30" stroke-linecap="round"/>'
            f'<path d="M270 236 q30 30 10 66" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/>'
            '<path d="M270 236 q30 30 10 66" fill="none" stroke="#b07a4f" stroke-width="30" stroke-linecap="round"/>')
    ears = (f'<circle cx="122" cy="88" r="34" fill="#b07a4f" {LINE}/><circle cx="278" cy="88" r="34" fill="#b07a4f" {LINE}/>'
            '<circle cx="122" cy="90" r="17" fill="#e7b58f"/><circle cx="278" cy="90" r="17" fill="#e7b58f"/>')
    head = f'<ellipse cx="200" cy="160" rx="102" ry="88" fill="#b07a4f" {LINE}/>'
    muzzle = (f'<ellipse cx="200" cy="196" rx="40" ry="30" fill="#f2d4b8" {THIN}/>'
              '<ellipse cx="200" cy="184" rx="14" ry="10" fill="#5a4436"/>'
              '<path d="M190 204 q5 6 10 0 q5 6 10 0" fill="none" stroke="#5a4436" stroke-width="3.5" stroke-linecap="round"/>')
    return (shadow(200, 352, 120, 12) + body + belly + arms + legs + ears + head + face(200, 150, 1.0, mouth="", eye_gap=32) + muzzle)


def headphones():
    """耳機: a pair of colourful over-ear headphones."""
    band = (f'<path d="M92 236 V190 C92 110 140 64 200 64 C260 64 308 110 308 190 V236" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/>'
            '<path d="M92 236 V190 C92 110 140 64 200 64 C260 64 308 110 308 190 V236" fill="none" stroke="#f48f9b" stroke-width="30" stroke-linecap="round"/>'
            '<path d="M128 120 C150 92 176 84 200 84" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>')
    cups = ''
    for side in (-1, 1):
        x = 200 + side * 118
        cups += (f'<rect x="{x - 40}" y="206" width="80" height="128" rx="36" fill="#7fc8c0" {LINE}/>'
                 f'<rect x="{x - 40 + (34 if side == -1 else 0)}" y="216" width="46" height="108" rx="20" '
                 f'fill="#f6f0e4" {THIN}/>' if False else
                 f'<rect x="{x - 40}" y="206" width="80" height="128" rx="36" fill="#7fc8c0" {LINE}/>'
                 f'<rect x="{x - side * 30 - 14}" y="222" width="28" height="96" rx="14" fill="#5aa6a0" {THIN}/>'
                 f'<circle cx="{x + side * 4}" cy="270" r="12" fill="#fff" opacity=".85"/>')
    notes = (f'<path d="M180 252 v-50 l34 -10 v50" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
             f'<ellipse cx="172" cy="254" rx="11" ry="9" fill="#9b6cc6" {THIN}/><ellipse cx="206" cy="244" rx="11" ry="9" fill="#9b6cc6" {THIN}/>'
             f'<path d="M190 316 v-34" stroke="{INK}" stroke-width="5" stroke-linecap="round"/><ellipse cx="182" cy="318" rx="11" ry="9" fill="#ffd36b" {THIN}/>')
    return shadow(200, 352, 150, 12) + band + cups + notes + sparkle(350, 90, 0.8) + sparkle(50, 90, 0.6)


def earrings():
    """耳環: a pair of drop earrings: gold hook, a pearl bead and a pink teardrop gem."""
    def one(x, tilt):
        drop = (f"M{x} 196 C{x + 34} 232 {x + 54} 268 {x + 54} 294 C{x + 54} 330 {x + 28} 346 {x} 346 "
                f"C{x - 28} 346 {x - 54} 330 {x - 54} 294 C{x - 54} 268 {x - 34} 232 {x} 196 Z")
        return (f'<g transform="rotate({tilt} {x} 60)">'
                f'<path d="M{x} 118 V96 q0 -36 -30 -36 q-26 0 -26 26" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
                f'<path d="M{x} 118 V96 q0 -36 -30 -36 q-26 0 -26 26" fill="none" stroke="#f2c14e" stroke-width="6" stroke-linecap="round"/>'
                f'<circle cx="{x}" cy="130" r="14" fill="#f6c453" {LINE}/>'
                f'<circle cx="{x}" cy="166" r="22" fill="#fdf6ee" {LINE}/>'
                f'<circle cx="{x - 7}" cy="159" r="6" fill="#fff"/>'
                f'<path d="{drop}" fill="#f59ab8" {LINE}/>'
                f'<path d="M{x + 50} 286 C{x + 54} 322 {x + 30} 340 {x + 2} 340 C{x + 30} 326 {x + 44} 308 {x + 50} 286 Z" fill="#e07399"/>'
                f'<path d="M{x - 30} 300 q0 -34 20 -66" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/>'
                f'<circle cx="{x - 28}" cy="320" r="5.5" fill="#fff" opacity=".9"/>'
                f'<path d="M{x - 13} 186 h26 l-5 14 h-16 Z" fill="#f6c453" {THIN}/>'
                '</g>')
    return (shadow(200, 360, 150, 12) + one(120, 5) + one(280, -5) + sparkle(200, 110, 0.9) +
            sparkle(360, 130, 0.6) + sparkle(40, 150, 0.6, "#f9b7c6"))


ART = {
    "coconut": coconut,
    "eggplant": eggplant,
    "chopsticks": chopsticks,
    "sea": sea,
    "shell": shell,
    "water": water,
    "bird": bird,
    "peach": peach,
    "cow": cow,
    "stairs": stairs,
    "egg": egg,
    "one-egg": one_egg,
    "mountain": mountain,
    "pillow": pillow,
    "envelope": envelope,
    "sheep": sheep,
    "house": house,
    "stars": stars,
    "one-star": one_star,
    "bear": bear,
    "headphones": headphones,
    "earrings": earrings,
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
