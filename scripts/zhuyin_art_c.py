#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part c.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_c.py                  # every picture in this part
    python3 scripts/zhuyin_art_c.py moon             # one picture
    python3 scripts/zhuyin_art_c.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _pts(pts):
    return " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)


def zongzi():
    """肉粽: two bamboo-leaf zongzi tied with string."""
    def one(dx, dy, s, light, dark, with_face):
        g = [f'<g transform="translate({dx},{dy}) scale({s})">']
        # left and right faces of the pyramid
        g.append(f'<path d="M0 -130 Q-8 -126 -12 -116 L-112 78 Q-116 92 -100 94 L18 104 Z" fill="{light}" {LINE}/>')
        g.append(f'<path d="M0 -130 Q10 -126 14 -116 L108 64 Q114 80 98 84 L18 104 Z" fill="{dark}" {LINE}/>')
        # leaf veins
        g.append('<path d="M-6 -96 L-80 72 M4 -90 L-34 84 M10 -100 L80 60" fill="none" stroke="#5f9a52" '
                 'stroke-width="3" stroke-linecap="round" opacity=".7"/>')
        # string around the middle and over the top
        g.append('<path d="M-66 -6 Q-20 14 14 10 Q50 4 74 -14" fill="none" stroke="#f3e4c4" stroke-width="9" stroke-linecap="round"/>')
        g.append(f'<path d="M-66 -6 Q-20 14 14 10 Q50 4 74 -14" fill="none" stroke="{INK}" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>')
        g.append('<path d="M2 -128 Q8 -60 14 10" fill="none" stroke="#f3e4c4" stroke-width="8" stroke-linecap="round"/>')
        if with_face:
            g.append(face(-26, 40, 0.8))
        g.append('</g>')
        return "".join(g)
    return (shadow(200, 352, 160, 12) + one(278, 230, 0.86, "#8cc97a", "#6faf62", False)
            + one(166, 244, 1.12, "#9fd68b", "#7cbf6c", True) + sparkle(330, 300, 0.7))


def _digit_path(d, x, y, w, h):
    """A simple stroked digit inside the box x, y, w, h."""
    r = w / 2
    if d == "1":
        return f'M{x + w * 0.25} {y + h * 0.2} L{x + w * 0.6} {y} V{y + h}'
    if d == "2":
        return (f'M{x} {y + r} A{r} {r} 0 1 1 {x + w * 0.9} {y + r * 1.4} '
                f'L{x} {y + h} H{x + w}')
    if d == "8":
        return (f'M{x + r} {y} a{r * 0.85} {h * 0.25} 0 1 0 0.1 0 Z '
                f'M{x + r} {y + h * 0.5} a{r} {h * 0.25} 0 1 0 0.1 0 Z')
    return ""


def calendar():
    """日曆: a tear-off calendar with a red top band and a big 12."""
    back = (f'<rect x="78" y="78" width="250" height="276" rx="18" fill="#efe3d0" {LINE}/>')
    page = (f'<path d="M70 92 H316 Q330 92 330 106 V326 Q330 340 316 340 H120 Q92 330 70 340 Z" fill="#ffffff" {LINE}/>'
            '<path d="M70 340 Q96 312 126 340" fill="#f1ebe3" stroke="#8a6a55" stroke-width="3.5" stroke-linejoin="round"/>')
    band = (f'<path d="M70 106 Q70 78 98 78 H302 Q330 78 330 106 V150 H70 Z" fill="#ec5b56" {LINE}/>'
            '<path d="M150 114 h100" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/>')
    rings = "".join(f'<rect x="{x - 8}" y="58" width="16" height="40" rx="8" fill="#c9ccd6" {THIN}/>' for x in (130, 270))
    num = "".join(
        f'<path d="{_digit_path(d, x, 180, 62, 110)}" fill="none" stroke="#5a4436" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>'
        for d, x in (("1", 118), ("2", 204)))
    dots = "".join(f'<circle cx="{x}" cy="318" r="5" fill="#f4b0a8"/>' for x in (170, 200, 230))
    return shadow(200, 360, 140, 10) + back + page + band + rings + num + dots + sparkle(346, 70, 0.8)


def soccer_ball():
    """足球: a black-and-white football on a tuft of grass."""
    cx, cy, R = 200, 190, 136
    blk = "#4a4a52"
    out = [shadow(200, 344, 120, 12)]
    grass = "".join(f'<path d="M{x} 340 q{d * 6} -30 {d * 18} -40 q-4 22 6 40 Z" fill="#8fd07d" {THIN}/>'
                    for x, d in [(90, 1), (120, -1), (270, 1), (300, -1), (320, 1)])
    out.append('<defs><clipPath id="ballclip"><circle cx="200" cy="190" r="136"/></clipPath></defs>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="#ffffff"/>')
    g = ['<g clip-path="url(#ballclip)">']
    pr = 40
    centre = [(cx + pr * math.sin(math.radians(72 * i)), cy - pr * math.cos(math.radians(72 * i))) for i in range(5)]
    outers = []
    for i in range(5):
        a = math.radians(72 * i)
        ox, oy = cx + 128 * math.sin(a), cy - 128 * math.cos(a)
        pts = [(ox + 40 * math.sin(a + math.pi + math.radians(72 * k)), oy - 40 * math.cos(a + math.pi + math.radians(72 * k)))
               for k in range(5)]
        outers.append(pts)
    seams = []
    for i in range(5):
        seams.append((centre[i], outers[i][0]))
        nxt = outers[(i + 1) % 5]
        seams.append((outers[i][4], nxt[1]))
    for (x1, y1), (x2, y2) in seams:
        g.append(f'<path d="M{x1:.1f} {y1:.1f} L{x2:.1f} {y2:.1f}" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
    for pts in outers:
        g.append(f'<polygon points="{_pts(pts)}" fill="{blk}" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>')
    g.append(f'<polygon points="{_pts(centre)}" fill="{blk}" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>')
    g.append(f'<path d="M{cx + 40} {cy + 128} A{R} {R} 0 0 0 {cx + 128} {cy + 40} L400 400 Z" fill="#cfd8e6" opacity=".35"/>')
    g.append('</g>')
    out += g
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" {LINE}/>')
    out.append('<path d="M110 130 q20 -40 62 -58" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>')
    out.append(grass)
    return "".join(out)


def diamond():
    """鑽石: a sparkling cut diamond."""
    T = [(140, 110), (260, 110)]
    G = [(60, 170), (340, 170)]
    C = (200, 350)
    out = [shadow(200, 362, 70, 8)]
    # pavilion (lower part)
    out.append(f'<polygon points="60,170 340,170 200,350" fill="#9fd3f2" {LINE}/>')
    out.append('<polygon points="130,170 200,350 60,170" fill="#c6e8fb"/>')
    out.append('<polygon points="200,170 270,170 200,350" fill="#7fc1ea"/>')
    out.append(f'<path d="M130 170 L200 350 L270 170 M200 170 V350" fill="none" {THIN}/>')
    # crown (upper part)
    out.append(f'<polygon points="140,110 260,110 340,170 60,170" fill="#d8f1fd" {LINE}/>')
    out.append('<polygon points="140,110 60,170 130,170" fill="#b4e0f8"/>')
    out.append('<polygon points="260,110 340,170 270,170" fill="#9fd3f2"/>')
    out.append('<polygon points="200,110 260,110 200,170" fill="#eefaff"/>')
    out.append(f'<path d="M140 110 L130 170 L200 110 L270 170 L260 110 M140 110 L200 170 L260 110" fill="none" {THIN}/>')
    out.append(f'<polygon points="140,110 260,110 340,170 340,170 200,350 60,170" fill="none" {LINE}/>')
    out.append('<path d="M96 190 l40 60" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>')
    out += [sparkle(80, 80, 1.1, "#ffffff"), sparkle(80, 80, 0.7, "#bfe6fb"), sparkle(320, 70, 1.0),
            sparkle(340, 260, 0.8, "#bfe6fb"), sparkle(214, 136, 0.6, "#ffffff")]
    return "".join(out)


def rainbow():
    """彩虹: a six-colour rainbow arc."""
    cols = ["#ec5b56", "#f59a4d", "#f6d453", "#8fd07d", "#7fb8ea", "#b69ae0"]
    cx, cy = 200, 318
    out = [shadow(60, 318, 30, 8), shadow(340, 318, 30, 8)]
    w = 24
    r0 = 180
    for i, c in enumerate(cols):
        ro, ri = r0 - i * w, r0 - (i + 1) * w
        out.append(f'<path d="M{cx - ro} {cy} A{ro} {ro} 0 0 1 {cx + ro} {cy} H{cx + ri} A{ri} {ri} 0 0 0 {cx - ri} {cy} Z" '
                   f'fill="{c}" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>')
    ri = r0 - len(cols) * w
    out.append(f'<path d="M{cx - r0} {cy} A{r0} {r0} 0 0 1 {cx + r0} {cy} H{cx + ri} A{ri} {ri} 0 0 0 {cx - ri} {cy} Z" fill="none" {LINE}/>')
    out.append(f'<path d="M{cx - 150} {cy - 40} A150 150 0 0 1 {cx - 70} {cy - 132}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>')
    out += [sparkle(200, 70, 1.0), sparkle(330, 100, 0.8, "#f48f9b"), sparkle(70, 110, 0.7, "#8fc3ea"), sparkle(200, 250, 0.6)]
    return "".join(out)


def magnet():
    """磁鐵: a red horseshoe magnet pulling a paperclip."""
    cx, cy, Ro, Ri, bot = 200, 150, 112, 52, 262
    body = (f'<path d="M{cx - Ro} {bot} V{cy} A{Ro} {Ro} 0 0 1 {cx + Ro} {cy} V{bot} H{cx + Ri} V{cy} '
            f'A{Ri} {Ri} 0 0 0 {cx - Ri} {cy} V{bot} Z" fill="#ec5b56" {LINE}/>')
    tips = "".join(f'<rect x="{x}" y="{bot - 52}" width="{Ro - Ri}" height="52" fill="#d9dde6" {LINE}/>'
                   for x in (cx - Ro, cx + Ri))
    shine = (f'<path d="M{cx - 92} 200 V150 A92 92 0 0 1 {cx - 40} 68" fill="none" stroke="#fff" stroke-width="9" '
             'stroke-linecap="round" opacity=".55"/>'
             f'<path d="M{cx - 96} {bot - 40} v26" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>')
    lines = "".join(f'<path d="M{x} {y} q{d} 8 0 16" fill="none" stroke="#f48f9b" stroke-width="5" stroke-linecap="round"/>'
                    for x, y, d in [(118, 280, -8), (146, 284, 6), (254, 284, -6), (282, 280, 8)])
    clip = (f'<g transform="translate(200,330) rotate(-8)">'
            f'<path d="M-70 -8 H50 A16 16 0 0 1 50 24 H-56 A11 11 0 0 1 -56 2 H40" fill="none" stroke="{INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="M-70 -8 H50 A16 16 0 0 1 50 24 H-56 A11 11 0 0 1 -56 2 H40" fill="none" stroke="#b8c8e8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
            '</g>')
    return shadow(200, 362, 90, 8) + body + tips + shine + lines + clip + sparkle(330, 70, 0.8)


def squirrel():
    """松鼠: a brown squirrel with a big curly tail holding an acorn."""
    fur, dark, light = "#d08f58", "#a96b3d", "#f7dfc4"
    tail = (f'<path d="M226 322 C306 344 376 300 366 218 C358 160 312 148 312 112 C312 88 336 80 346 98 '
            f'C360 66 330 30 290 38 C244 48 232 100 244 142 C256 188 292 214 284 258 C278 288 256 298 226 296 Z" fill="{fur}" {LINE}/>'
            f'<path d="M262 306 C320 300 346 256 336 214 C326 172 284 150 282 110 C280 82 300 66 318 66" fill="none" stroke="{light}" stroke-width="12" stroke-linecap="round" opacity=".7"/>'
            )
    body = (f'<path d="M140 340 C110 300 120 220 170 200 C230 180 262 250 252 300 C246 334 220 344 190 344 Z" fill="{fur}" {LINE}/>'
            f'<path d="M156 330 C140 290 150 236 186 226 C216 222 230 270 222 310 C218 332 196 336 176 336 Z" fill="{light}"/>')
    feet = "".join(f'<ellipse cx="{x}" cy="342" rx="26" ry="12" fill="{fur}" {THIN}/>' for x in (150, 226))
    ears = (f'<path d="M122 112 L112 54 Q140 70 150 100 Z" fill="{fur}" {LINE}/>'
            f'<path d="M196 100 L216 44 Q234 80 220 112 Z" fill="{fur}" {LINE}/>'
            f'<path d="M126 100 L120 70 Q136 80 142 98 Z" fill="#f4b0a8"/>'
            f'<path d="M204 98 L214 66 Q224 88 216 104 Z" fill="#f4b0a8"/>')
    head = (f'<ellipse cx="168" cy="152" rx="66" ry="60" fill="{fur}" {LINE}/>'
            f'<ellipse cx="160" cy="178" rx="38" ry="26" fill="{light}"/>')
    nose = ('<ellipse cx="160" cy="164" rx="7" ry="5" fill="#5a4436"/>'
            f'<path d="M152 174 q4 6 8 0 q4 6 8 0" fill="none" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>')
    acorn = (f'<g transform="translate(182,250)">'
             f'<path d="M-24 -4 Q-24 34 0 42 Q24 34 24 -4 Z" fill="#c98a4b" {LINE}/>'
             f'<path d="M-30 -2 Q-30 -26 0 -26 Q30 -26 30 -2 Z" fill="#8a5a3c" {LINE}/>'
             '<path d="M-20 -12 h40 M-14 -20 h28" stroke="#6b432b" stroke-width="3" stroke-linecap="round"/>'
             f'<path d="M0 -26 q2 -12 10 -16" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
             '<path d="M-12 8 q0 16 8 22" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>'
             '</g>')
    paws = "".join(f'<ellipse cx="{x}" cy="{y}" rx="14" ry="11" fill="{fur}" {THIN}/>' for x, y in ((154, 252), (210, 252)))
    return (shadow(220, 350, 130, 12) + tail + body + feet + head + ears + face(160, 142, 0.85, mouth="none") + nose + acorn + paws)


def sandwich():
    """三明治: a triangle sandwich showing its layers."""
    out = [shadow(200, 352, 150, 12)]
    # top bread face (triangle seen from above)
    out.append(f'<path d="M56 206 L226 70 Q240 60 252 72 L344 206 Z" fill="#f5c983" {LINE}/>')
    out.append(f'<path d="M84 200 L228 86 Q238 80 246 88 L322 200 Z" fill="#fff6e2" stroke="none"/>')
    # front cut face with layers
    x0, x1 = 56, 344
    layers = [(206, 232, "#fff6e2"), (232, 250, "#8fd07d"), (250, 272, "#f8d76a"),
              (272, 288, "#f7b2b6"), (288, 302, "#ec5b56"), (302, 330, "#fff6e2")]
    for y0, y1, c in layers:
        out.append(f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" fill="{c}"/>')
    # egg yolk dots and lettuce frill
    out.append("".join(f'<circle cx="{x}" cy="261" r="7" fill="#f3a93b"/>' for x in (110, 190, 270)))
    frill = "M50 242 " + " ".join(f"q6 -10 12 0" for _ in range(25))
    out.append(f'<path d="{frill}" fill="none" stroke="#5fae56" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<rect x="{x0}" y="206" width="{x1 - x0}" height="124" rx="6" fill="none" {LINE}/>')
    out.append(f'<path d="M{x0} 232 H{x1} M{x0} 302 H{x1}" stroke="#d9a45e" stroke-width="3"/>')
    # crust on the cut face edges
    out.append(f'<path d="M{x0 + 2} 208 V328 M{x1 - 2} 208 V328" stroke="#f5c983" stroke-width="8"/>')
    out.append(f'<rect x="{x0}" y="206" width="{x1 - x0}" height="124" rx="6" fill="none" {LINE}/>')
    out.append('<path d="M140 150 q30 -26 60 -44" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>')
    return "".join(out)


def chair():
    """椅子: a wooden chair seen from the side and a little above."""
    wood, dark = "#e2ab6e", "#c68a4f"
    out = [shadow(205, 350, 130, 12)]
    leg = lambda x, y0, y1, c: f'<rect x="{x}" y="{y0}" width="18" height="{y1 - y0}" rx="5" fill="{c}" {THIN}/>'
    out.append(leg(150, 200, 322, dark))
    out.append(leg(286, 196, 318, dark))
    # back posts and rest
    out.append(f'<path d="M150 210 V70 Q150 58 162 58 H286 Q298 58 298 70 V206" fill="none" stroke="{INK}" stroke-width="22" stroke-linejoin="round"/>')
    out.append(f'<path d="M150 210 V70 Q150 58 162 58 H286 Q298 58 298 70 V206" fill="none" stroke="{wood}" stroke-width="13" stroke-linejoin="round"/>')
    out.append(f'<rect x="150" y="58" width="148" height="44" rx="10" fill="{wood}" {LINE}/>')
    for x in (190, 224, 258):
        out.append(f'<rect x="{x - 6}" y="102" width="12" height="96" rx="4" fill="{dark}" {THIN}/>')
    out.append('<path d="M164 72 h80" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/>')
    # seat
    out.append(f'<path d="M100 236 L150 196 H304 L262 236 Z" fill="{wood}" {LINE}/>')
    out.append(f'<path d="M100 236 H262 V256 H100 Z" fill="{dark}" {LINE}/>')
    out.append(f'<path d="M262 236 L304 196 V214 L262 256 Z" fill="{dark}" {LINE}/>')
    out.append('<path d="M140 226 h70" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/>')
    out.append(leg(106, 254, 346, wood))
    out.append(leg(240, 254, 346, wood))
    return "".join(out)


def glasses():
    """眼鏡: a pair of round glasses."""
    frame = "#e46b6b"
    out = [shadow(200, 300, 150, 10)]
    for cx in (122, 278):
        out.append(f'<circle cx="{cx}" cy="190" r="72" fill="#d6ecfb" opacity=".8"/>')
        out.append(f'<path d="M{cx - 40} {170} q10 -30 40 -38" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/>')
        out.append(f'<path d="M{cx + 28} {226} q12 -8 18 -22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>')
    for w, c in ((22, INK), (13, frame)):
        for cx in (122, 278):
            out.append(f'<circle cx="{cx}" cy="190" r="72" fill="none" stroke="{c}" stroke-width="{w}"/>')
        out.append(f'<path d="M184 166 Q200 146 216 166" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>')
        out.append(f'<path d="M52 172 L26 138 M348 172 L374 138" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>')
    out += [sparkle(200, 90, 0.8), sparkle(340, 290, 0.6, "#8fc3ea")]
    return "".join(out)


def bowl():
    """碗: a rice bowl heaped with rice."""
    out = [shadow(200, 346, 120, 12)]
    rice = (f'<path d="M80 200 Q70 150 112 144 Q120 104 162 112 Q186 80 222 100 Q262 90 276 124 Q320 128 318 168 Q330 184 320 200 Z" '
            f'fill="#ffffff" {LINE}/>')
    grains = "".join(f'<ellipse cx="{x}" cy="{y}" rx="8" ry="4.5" transform="rotate({r} {x} {y})" fill="none" stroke="#d9cbb8" stroke-width="2.5"/>'
                     for x, y, r in [(120, 160, 20), (160, 136, -30), (200, 120, 10), (240, 130, 40), (280, 150, -10),
                                     (140, 184, -20), (196, 162, 30), (252, 176, 0), (296, 182, 25), (220, 146, -40)])
    body = (f'<path d="M56 196 H344 Q340 300 240 318 H160 Q60 300 56 196 Z" fill="#fdfbf6" {LINE}/>'
            '<path d="M70 236 Q200 262 330 236" fill="none" stroke="#7fb8ea" stroke-width="10"/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#7fb8ea"/>' for x, y in [(110, 262), (160, 278), (240, 278), (290, 262)])
            + f'<path d="M150 318 L156 342 H244 L250 318" fill="#fdfbf6" {LINE}/>'
            '<path d="M90 218 q10 40 40 64" fill="none" stroke="#fff" stroke-width="0"/>')
    rim = f'<path d="M56 196 H344" {LINE}/>'
    shine = '<path d="M84 214 q14 44 54 70" fill="none" stroke="#e8eef6" stroke-width="9" stroke-linecap="round"/>'
    return out[0] + rice + grains + body + shine + rim + face(200, 286, 0.6) + sparkle(340, 90, 0.8)


def socks():
    """襪子: a pair of striped socks."""
    sock = ('M0 0 H74 V150 Q74 166 92 170 H142 Q178 172 178 206 Q178 240 142 240 H44 Q0 240 0 196 Z')
    out = ['<defs>',
           f'<clipPath id="sk"><path d="{sock}"/></clipPath>',
           '</defs>', shadow(200, 352, 150, 12)]

    def one(tx, ty, rot, base, stripe, toe):
        g = [f'<g transform="translate({tx},{ty}) rotate({rot})">', f'<path d="{sock}" fill="{base}"/>',
             '<g clip-path="url(#sk)">']
        for y in range(34, 160, 30):
            g.append(f'<rect x="-10" y="{y}" width="100" height="14" fill="{stripe}"/>')
        g.append(f'<rect x="132" y="160" width="60" height="90" fill="{toe}"/>')
        g.append(f'<circle cx="18" cy="220" r="34" fill="{toe}"/>')
        g.append(f'<rect x="-4" y="-4" width="84" height="30" fill="#ffffff"/>')
        g.append('<path d="M14 2 v20 M28 2 v20 M42 2 v20 M56 2 v20" stroke="#d9cbb8" stroke-width="3"/>')
        g.append('</g>')
        g.append(f'<path d="M132 172 Q126 206 134 240 M0 188 Q30 186 52 222 Q56 236 48 240 M0 26 H74" fill="none" {THIN}/>')
        g.append(f'<path d="{sock}" fill="none" {LINE}/>')
        g.append('</g>')
        return "".join(g)
    out.append(one(178, 78, 8, "#fdfbf6", "#8fc3ea", "#f6c453"))
    out.append(one(80, 98, -6, "#fdfbf6", "#f48f9b", "#8fd07d"))
    return "".join(out)


def _circle_x(c1, r1, c2, r2):
    (x1, y1), (x2, y2) = c1, c2
    d = math.hypot(x2 - x1, y2 - y1)
    a = (r1 * r1 - r2 * r2 + d * d) / (2 * d)
    h = math.sqrt(r1 * r1 - a * a)
    mx, my = x1 + a * (x2 - x1) / d, y1 + a * (y2 - y1) / d
    return ((mx + h * (y2 - y1) / d, my - h * (x2 - x1) / d), (mx - h * (y2 - y1) / d, my + h * (x2 - x1) / d))


def moon():
    """月亮: a fat crescent moon with a sleepy face."""
    C1, R1, C2, R2 = (200, 200), 140, (282, 168), 120
    p, q = _circle_x(C1, R1, C2, R2)
    a, b = (p, q) if p[1] < q[1] else (q, p)
    path = (f'M{a[0]:.1f} {a[1]:.1f} A{R1} {R1} 0 1 0 {b[0]:.1f} {b[1]:.1f} '
            f'A{R2} {R2} 0 0 1 {a[0]:.1f} {a[1]:.1f} Z')
    out = [shadow(190, 366, 90, 9), f'<path d="{path}" fill="#fbe38a" {LINE}/>']
    out.append('<path d="M96 150 q12 -40 46 -64" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>')
    for x, y, r in [(110, 260, 9), (150, 300, 6), (92, 210, 5)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f2cf63"/>')
    # sleepy face looking to the right
    out.append(f'<path d="M132 196 q12 12 26 0" fill="none" stroke="{EYE}" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<ellipse cx="136" cy="222" rx="13" ry="8" fill="{BLUSH}" opacity=".75"/>')
    out.append(f'<path d="M158 236 q8 8 16 0" fill="none" stroke="{EYE}" stroke-width="4" stroke-linecap="round"/>')
    z = ('<text x="{}" y="{}" font-family="DejaVu Sans, sans-serif" font-weight="bold" font-size="{}" fill="#8fb3e0">z</text>')
    out.append(z.format(276, 120, 44) + z.format(316, 82, 32))
    out += [f'<circle cx="{x}" cy="{y}" r="4" fill="#f6c453"/>' for x, y in [(330, 250), (300, 310), (60, 70)]]
    return "".join(out)


def cloud():
    """雲: one fluffy white cloud with a cute face."""
    circles = [(120, 210, 62), (190, 168, 78), (270, 186, 66), (318, 236, 44), (82, 252, 40)]
    base = (80, 222, 240, 70)

    def shape(fill, dy, stroke=None):
        s = f' stroke="{INK}" stroke-width="{stroke}"' if stroke else ""
        g = [f'<g transform="translate(0,{dy})" fill="{fill}"{s}>']
        g += [f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x, y, r in circles]
        g.append(f'<rect x="{base[0]}" y="{base[1]}" width="{base[2]}" height="{base[3]}" rx="35"/>')
        g.append('</g>')
        return "".join(g)
    out = [shadow(200, 340, 140, 12), shape("#000", 0, 10), shape("#d7e9fa", 0), shape("#ffffff", -12)]
    out.append('<path d="M140 168 q14 -30 46 -40" fill="none" stroke="#eaf3fc" stroke-width="10" stroke-linecap="round"/>')
    out.append(face(200, 226, 1.0))
    return "".join(out).replace('fill="#000" stroke', f'fill="{INK}" stroke')


def horse():
    """馬: a cute standing horse with a mane and tail."""
    coat, dark, mane = "#e3ae78", "#c98d55", "#8a5a3c"
    out = [shadow(210, 344, 140, 12)]
    out.append(f'<path d="M300 190 C346 196 360 250 340 300 C330 270 320 240 296 222 Z" fill="{mane}" {LINE}/>')
    legs = [(132, coat), (174, coat), (244, dark), (284, dark)]
    for x, c in legs:
        out.append(f'<rect x="{x}" y="232" width="28" height="100" rx="10" fill="{c}" {LINE}/>')
        out.append(f'<rect x="{x - 2}" y="318" width="32" height="22" rx="6" fill="#6b4a36" {THIN}/>')
    out.append(f'<ellipse cx="220" cy="214" rx="104" ry="58" fill="{coat}" {LINE}/>')
    # neck and head
    out.append(f'<path d="M124 230 C120 170 112 140 98 112 L156 84 C176 120 190 160 200 210 Z" fill="{coat}"/>')
    out.append(f'<path d="M126 196 C120 160 112 140 98 112 M156 84 C176 120 186 150 194 176" fill="none" {LINE}/>')
    out.append(f'<path d="M92 68 C120 48 160 62 162 96 C166 120 138 132 118 150 C100 168 62 172 52 150 C42 128 70 108 80 92 Z" '
               f'fill="{coat}" {LINE}/>')
    out.append(f'<path d="M56 150 C46 128 60 116 78 116 C96 116 108 132 102 150 C96 168 64 172 56 150 Z" fill="#f6d2b0" {THIN}/>')
    out.append('<ellipse cx="70" cy="140" rx="5" ry="4" fill="#5a4436"/>')
    out.append(f'<path d="M70 158 q10 6 20 -2" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>')
    # ears
    out.append(f'<path d="M110 70 L104 30 Q128 44 130 66 Z" fill="{coat}" {LINE}/>')
    out.append(f'<path d="M134 66 L138 28 Q158 48 152 72 Z" fill="{coat}" {LINE}/>')
    # mane along the neck
    out.append(f'<path d="M120 60 C150 50 166 80 172 110 C180 140 196 170 204 196 C184 180 176 150 162 128 '
               f'C152 108 146 88 120 60 Z" fill="{mane}" {LINE}/>')
    out.append(f'<path d="M100 58 q14 -22 34 -14 q-6 18 -34 14 Z" fill="{mane}" {THIN}/>')
    # eye and cheek
    out.append(f'<ellipse cx="124" cy="100" rx="8" ry="10" fill="{EYE}"/><circle cx="127" cy="96" r="3" fill="#fff"/>')
    out.append(f'<ellipse cx="112" cy="124" rx="11" ry="7" fill="{BLUSH}" opacity=".75"/>')
    out.append('<path d="M250 180 q30 -6 52 10" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".5"/>')
    return "".join(out)


def trumpet():
    """喇叭: a golden trumpet with music notes."""
    gold, deep = "#f6c453", "#e0a53a"
    out = [shadow(200, 300, 150, 10)]
    tube = lambda d, w: (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 9}" stroke-linecap="round" stroke-linejoin="round"/>'
                         f'<path d="{d}" fill="none" stroke="{gold}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(tube("M120 200 V248 Q120 266 138 266 H238 Q256 266 256 248 V214", 16))
    out.append(tube("M74 200 H262", 18))
    for x in (150, 182, 214):
        out.append(f'<rect x="{x - 11}" y="146" width="22" height="66" rx="5" fill="{deep}" {THIN}/>')
        out.append(f'<rect x="{x - 15}" y="134" width="30" height="16" rx="6" fill="{gold}" {THIN}/>')
        out.append(f'<ellipse cx="{x}" cy="128" rx="13" ry="7" fill="#fff3c4" {THIN}/>')
    out.append(f'<path d="M256 190 Q300 186 342 130 V270 Q300 214 256 210 Z" fill="{gold}" {LINE}/>')
    out.append(f'<ellipse cx="342" cy="200" rx="18" ry="70" fill="{deep}" {LINE}/>')
    out.append('<ellipse cx="342" cy="200" rx="8" ry="44" fill="#c98a2a" opacity=".6"/>')
    out.append(f'<path d="M48 190 H76 V210 H48 Q40 200 48 190 Z" fill="{deep}" {THIN}/>')
    out.append('<path d="M96 196 H240 M290 186 q20 -14 34 -38" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>')

    def note(x, y, s, c):
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<path d="M12 0 V-56 Q28 -48 40 -36" fill="none" stroke="{c}" stroke-width="7" stroke-linecap="round"/>'
                f'<ellipse cx="2" cy="2" rx="14" ry="10" transform="rotate(-20 2 2)" fill="{c}"/></g>')
    out.append(note(300, 96, 1.0, "#f48f9b") + note(232, 70, 0.8, "#8fc3ea") + note(354, 340, 0.7, "#b69ae0"))
    return "".join(out)


def mushroom():
    """蘑菇: a red-capped mushroom with white dots and a little one beside it."""
    def one(cx, base, s, face_on):
        g = [f'<g transform="translate({cx},{base}) scale({s})">']
        g.append(f'<path d="M-46 0 Q-52 -70 -38 -110 H38 Q52 -70 46 0 Q0 12 -46 0 Z" fill="#fdf3e3" {LINE}/>')
        g.append(f'<path d="M-130 -100 Q-134 -230 0 -236 Q134 -230 130 -100 Q0 -70 -130 -100 Z" fill="#ec5b56" {LINE}/>')
        g.append("".join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * 0.85}" fill="#ffffff"/>'
                         for x, y, r in [(-70, -150, 20), (0, -200, 18), (62, -160, 22), (-10, -126, 13), (100, -118, 10), (-108, -112, 9)]))
        g.append('<path d="M-100 -150 q14 -50 56 -70" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".5"/>')
        if face_on:
            g.append(face(0, -50, 0.85))
        g.append('</g>')
        return "".join(g)
    grass = "".join(f'<path d="M{x} 344 q{d * 6} -24 {d * 16} -32 q-4 18 6 32 Z" fill="#8fd07d" {THIN}/>'
                    for x, d in [(60, 1), (346, -1), (240, 1)])
    return shadow(200, 346, 150, 12) + one(306, 342, 0.42, False) + one(170, 344, 1.0, True) + grass


def _star(cx, cy, ro, ri, rot=0):
    pts = []
    for i in range(10):
        r = ro if i % 2 == 0 else ri
        a = math.radians(rot + 36 * i)
        pts.append((cx + r * math.sin(a), cy - r * math.cos(a)))
    return pts


def wand():
    """魔法棒: a magic wand with a star on top and sparkles."""
    out = [shadow(170, 356, 80, 8)]
    stick = "M96 346 L232 156"
    out.append(f'<path d="{stick}" stroke="{INK}" stroke-width="27" stroke-linecap="round"/>')
    out.append(f'<path d="{stick}" stroke="#b69ae0" stroke-width="18" stroke-linecap="round"/>')
    out.append('<path d="M108 318 L220 162" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>')
    out.append(f'<path d="M96 346 L118 315" stroke="#fff3c4" stroke-width="18" stroke-linecap="round"/>')
    out.append(f'<path d="M86 360 L128 302" stroke="{INK}" stroke-width="0"/>')
    # ribbon bow under the star
    out.append(f'<path d="M222 172 q-40 -6 -52 18 q30 14 52 -18 Z" fill="#f48f9b" {THIN}/>'
               f'<path d="M222 172 q8 40 34 44 q4 -30 -34 -44 Z" fill="#f48f9b" {THIN}/>')
    star = _star(258, 124, 82, 38, 12)
    out.append(f'<polygon points="{_pts(star)}" fill="#f8d55a" {LINE}/>')
    out.append(face(256, 128, 0.7))
    out.append('<path d="M224 92 q8 -20 24 -30" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>')
    out += [sparkle(110, 120, 1.1, "#f48f9b"), sparkle(360, 240, 0.9, "#8fc3ea"), sparkle(150, 220, 0.6),
            sparkle(320, 300, 0.6, "#f6c453"), sparkle(80, 210, 0.5, "#b69ae0")]
    return "".join(out)


ART = {
    "zongzi": zongzi, "calendar": calendar, "soccer-ball": soccer_ball, "diamond": diamond,
    "rainbow": rainbow, "magnet": magnet, "squirrel": squirrel, "sandwich": sandwich,
    "chair": chair, "glasses": glasses, "bowl": bowl, "socks": socks,
    "moon": moon, "cloud": cloud, "horse": horse, "trumpet": trumpet,
    "mushroom": mushroom, "wand": wand,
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
