#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part aj.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_aj.py                  # every picture in this part
    python3 scripts/zhuyin_art_aj.py squid            # one picture
    python3 scripts/zhuyin_art_aj.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401



# ---------- helpers ----------

def tube(d, color, w, extra=""):
    """A thick line with a brown outline (arms, handles, poles)."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 8}" stroke-linecap="round" stroke-linejoin="round"{extra}/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"{extra}/>')


def bez(p0, p1, p2, p3, n=24):
    """Points along one cubic curve."""
    pts = []
    for i in range(n + 1):
        t = i / n
        a, b, c, d = (1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3
        pts.append((a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]))
    return pts


def taper(pts, widths):
    """A closed outline around a centre line, width given per point."""
    left, right = [], []
    for i, (x, y) in enumerate(pts):
        x0, y0 = pts[max(i - 1, 0)]
        x1, y1 = pts[min(i + 1, len(pts) - 1)]
        dx, dy = x1 - x0, y1 - y0
        ln = math.hypot(dx, dy) or 1
        nx, ny = -dy / ln, dx / ln
        w = widths[i] / 2
        left.append((x + nx * w, y + ny * w))
        right.append((x - nx * w, y - ny * w))
    poly = left + right[::-1]
    return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in poly) + " Z"


def person_head(cx, cy, r, hair, style="short"):
    """Ears, a round head and a hair cap; the face goes on top."""
    ears = (f'<ellipse cx="{cx - r}" cy="{cy + 6}" rx="{r * 0.2}" ry="{r * 0.28}" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="{cx + r}" cy="{cy + 6}" rx="{r * 0.2}" ry="{r * 0.28}" fill="{SKIN}" {LINE}/>')
    head = f'<ellipse cx="{cx}" cy="{cy}" rx="{r}" ry="{r * 1.04}" fill="{SKIN}" {LINE}/>'
    if style == "short":
        cap = (f'<path d="M{cx - r * 1.02} {cy + r * 0.05} C{cx - r * 1.1} {cy - r * 0.9} {cx - r * 0.5} {cy - r * 1.18} {cx} {cy - r * 1.14} '
               f'C{cx + r * 0.6} {cy - r * 1.18} {cx + r * 1.12} {cy - r * 0.85} {cx + r * 1.02} {cy + r * 0.05} '
               f'C{cx + r * 0.9} {cy - r * 0.35} {cx + r * 0.7} {cy - r * 0.5} {cx + r * 0.5} {cy - r * 0.55} '
               f'C{cx + r * 0.2} {cy - r * 0.42} {cx - r * 0.25} {cy - r * 0.6} {cx - r * 0.45} {cy - r * 0.72} '
               f'C{cx - r * 0.6} {cy - r * 0.5} {cx - r * 0.85} {cy - r * 0.35} {cx - r * 1.02} {cy + r * 0.05} Z" fill="{hair}" {LINE}/>')
    else:
        cap = ""
    return ears + head + cap


def body_top(cx, y, w, color, bottom=378):
    """Shoulders and chest of a person, cut at the bottom of the picture."""
    return (f'<path d="M{cx - w} {bottom} C{cx - w + 4} {y + 24} {cx - w * 0.55} {y} {cx} {y} '
            f'C{cx + w * 0.55} {y} {cx + w - 4} {y + 24} {cx + w} {bottom} Z" fill="{color}" {LINE}/>')


def leaf(x, y, ang, s, color="#8fd07d", vein="#5aa95f"):
    d = 'M0 0 C18 -20 60 -26 92 0 C60 26 18 20 0 0 Z'
    return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
            f'<path d="{d}" fill="{color}" {LINE}/>'
            f'<path d="M6 0 H80 M30 0 l14 -10 M30 0 l14 10 M54 0 l12 -8 M54 0 l12 8" fill="none" stroke="{vein}" stroke-width="3.5" stroke-linecap="round"/></g>')


# ---------- ㄘ ----------

def porcelain():
    """瓷器: blue-and-white porcelain: a lidded jar, a big plate standing behind and a teacup."""
    blue, pale = "#4a78c2", "#a9c3ec"
    plate = (f'<circle cx="128" cy="168" r="96" fill="#ffffff" {LINE}/>'
             f'<circle cx="128" cy="168" r="78" fill="none" stroke="{blue}" stroke-width="7"/>'
             f'<circle cx="128" cy="168" r="66" fill="none" stroke="{pale}" stroke-width="4" stroke-dasharray="10 8"/>'
             + "".join(f'<ellipse cx="{128 + 26 * math.cos(math.radians(a))}" cy="{168 + 26 * math.sin(math.radians(a))}" '
                       f'rx="17" ry="11" transform="rotate({a} {128 + 26 * math.cos(math.radians(a))} {168 + 26 * math.sin(math.radians(a))})" fill="{blue}"/>'
                       for a in range(0, 360, 60))
             + f'<circle cx="128" cy="168" r="12" fill="{pale}" stroke="{blue}" stroke-width="4"/>')
    jar_d = ('M206 130 C206 112 222 108 248 108 C274 108 290 112 290 130 C334 150 346 210 336 262 '
             'C328 310 300 344 248 344 C196 344 168 310 160 262 C150 210 162 150 206 130 Z')
    jar = (f'<path d="{jar_d}" fill="#ffffff" {LINE}/>'
           f'<path d="M172 172 Q248 192 324 172" fill="none" stroke="{blue}" stroke-width="8"/>'
           f'<path d="M166 296 Q248 316 330 296" fill="none" stroke="{blue}" stroke-width="8"/>'
           f'<path d="M196 248 q14 -36 40 -20 q22 14 4 34 q-16 16 -30 -2 M262 214 q30 -20 44 10 q10 26 -18 30 q-20 0 -18 -20" '
           f'fill="none" stroke="{blue}" stroke-width="7" stroke-linecap="round"/>'
           f'<path d="M232 270 q16 -12 32 0 q-16 12 -32 0 Z M290 274 q10 -10 20 0 q-10 10 -20 0 Z" fill="{blue}"/>'
           '<path d="M178 200 q-8 40 4 76" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".9"/>'
           f'<path d="M180 202 q-6 30 0 60" fill="none" stroke="{pale}" stroke-width="4" stroke-linecap="round" opacity=".6"/>')
    lid = (f'<path d="M206 124 C206 86 290 86 290 124 Z" fill="#ffffff" {LINE}/>'
           f'<path d="M216 112 Q248 100 280 112" fill="none" stroke="{blue}" stroke-width="6"/>'
           f'<circle cx="248" cy="84" r="12" fill="{blue}" {THIN}/>')
    cup = (f'<ellipse cx="112" cy="340" rx="74" ry="18" fill="#ffffff" {LINE}/>'
           f'<ellipse cx="112" cy="338" rx="50" ry="10" fill="none" stroke="{blue}" stroke-width="5"/>'
           f'<path d="M64 270 H160 C158 304 140 330 112 330 C84 330 66 304 64 270 Z" fill="#ffffff" {LINE}/>'
           f'<ellipse cx="112" cy="270" rx="48" ry="10" fill="#f4efe6" {THIN}/>'
           f'<path d="M72 292 H152" stroke="{blue}" stroke-width="6"/>'
           f'<path d="M96 310 q8 -8 16 0 q8 -8 16 0" fill="none" stroke="{blue}" stroke-width="5" stroke-linecap="round"/>')
    return (shadow(220, 352, 150, 10) + plate + jar + lid + cup
            + sparkle(334, 70, 0.9) + sparkle(46, 300, 0.6, "#8fc3ea"))


def referee():
    """裁判: a referee in a black-and-white striped shirt, whistle in mouth, holding up a yellow card."""
    clip = ('<clipPath id="refshirt"><path d="M70 378 C74 300 132 270 200 270 C268 270 326 300 330 378 Z"/></clipPath>')
    stripes = ('<g clip-path="url(#refshirt)"><rect x="60" y="260" width="280" height="130" fill="#ffffff"/>'
               + "".join(f'<rect x="{x}" y="260" width="20" height="130" fill="#3d3a3a"/>' for x in range(70, 340, 40)) + '</g>')
    shirt_line = f'<path d="M70 378 C74 300 132 270 200 270 C268 270 326 300 330 378" fill="none" {LINE}/>'
    collar = (f'<path d="M168 268 L200 296 L232 268 L236 284 L200 312 L164 284 Z" fill="#3d3a3a" {THIN}/>')
    neck = f'<rect x="178" y="236" width="44" height="44" rx="12" fill="{SKIN}" {LINE}/>'
    arm = tube("M290 300 Q330 240 316 156", SKIN, 26)
    sleeve = (f'<path d="M266 280 Q300 276 318 300 L306 326 Q286 318 262 322 Z" fill="#ffffff" {THIN}/>'
              '<path d="M280 280 L276 320 M300 286 L292 322" stroke="#3d3a3a" stroke-width="10"/>'
              f'<path d="M266 280 Q300 276 318 300 L306 326 Q286 318 262 322 Z" fill="none" {THIN}/>')
    card = (f'<g transform="rotate(10 320 96)"><rect x="286" y="40" width="68" height="94" rx="8" fill="#f6d34a" {LINE}/>'
            '<path d="M298 56 v40" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/></g>')
    hand = f'<circle cx="316" cy="146" r="20" fill="{SKIN}" {LINE}/>'
    head = person_head(196, 160, 74, "#3d2b22")
    whistle = (f'<path d="M206 200 q-20 34 -34 74" fill="none" stroke="#e8504a" stroke-width="4"/>'
               f'<rect x="190" y="188" width="54" height="24" rx="11" fill="#c9ccd6" {LINE}/>'
               f'<rect x="174" y="192" width="22" height="14" rx="4" fill="#9aa0ad" {THIN}/>'
               '<circle cx="232" cy="200" r="5" fill="#5f6475"/>')
    blow = ('<path d="M258 190 l26 -8 M260 204 l30 2 M256 218 l24 12" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>')
    return (shadow(200, 380, 140, 8) + clip + neck + stripes + shirt_line + collar + head
            + face(196, 158, 0.95, mouth="none") + whistle + blow + arm + sleeve + card + hand)


def bushes():
    """草叢: a thick clump of tall grass with a little bunny peeking out of it."""
    def blade(x, top, dx, w, col):
        mid = (360 + top) / 2
        return (f'<path d="M{x - w} 360 Q{x - w * 0.3 + dx * 0.4} {mid} {x + dx} {top} '
                f'Q{x + w * 0.3 + dx * 0.4} {mid} {x + w} 360 Z" fill="{col}" {THIN}/>')
    back = "".join(blade(x, t, dx, 20, "#5fae62") for x, t, dx in
                   [(60, 120, -20), (100, 70, -10), (140, 90, 8), (250, 80, -6), (290, 60, 14), (330, 110, 22), (190, 60, 0)])
    ears = (f'<path d="M172 190 C150 120 158 70 176 72 C196 74 200 130 194 190 Z" fill="#ffffff" {LINE}/>'
            f'<path d="M226 190 C226 128 236 74 254 78 C272 84 258 140 240 192 Z" fill="#ffffff" {LINE}/>'
            '<path d="M178 170 C168 124 170 92 178 92 C186 94 188 130 186 170 Z" fill="#f9c3cf"/>'
            '<path d="M234 172 C238 130 244 98 250 100 C258 106 250 140 242 174 Z" fill="#f9c3cf"/>')
    head = f'<ellipse cx="208" cy="232" rx="62" ry="54" fill="#ffffff" {LINE}/>'
    nose = '<path d="M202 244 l6 6 l6 -6 Z" fill="#f48f9b"/>'
    front = "".join(blade(x, t, dx, 22, c) for x, t, dx, c in
                    [(40, 210, -14, "#7cc36c"), (80, 170, -8, "#8fd07d"), (120, 230, 6, "#7cc36c"), (150, 200, -4, "#8fd07d"),
                     (176, 256, 10, "#7cc36c"), (206, 262, -6, "#8fd07d"), (236, 250, 6, "#7cc36c"), (268, 214, 10, "#8fd07d"),
                     (300, 180, 12, "#7cc36c"), (340, 220, 18, "#8fd07d"), (364, 260, 20, "#7cc36c")])
    flowers = "".join(f'<circle cx="{x}" cy="{y}" r="9" fill="{c}" {THIN}/><circle cx="{x}" cy="{y}" r="3" fill="#f6c453"/>'
                      for x, y, c in [(84, 170, "#f9b7c6"), (300, 182, "#ffffff"), (340, 222, "#f9b7c6")])
    return (shadow(200, 362, 175, 10) + back + ears + head + face(208, 224, 0.85, mouth="none") + nose + front + flowers
            + sparkle(60, 60, 0.7) + sparkle(352, 56, 0.6, "#f48f9b"))


def cocoon():
    """蠶繭: three white silk cocoons resting on a big mulberry leaf, a silk thread trailing."""
    leaf_d = ('M40 250 C60 160 160 90 250 96 C300 98 350 120 364 150 C340 156 352 178 330 186 C344 200 330 220 312 222 '
              'C326 246 300 262 280 262 C290 290 256 300 236 292 C230 320 190 326 172 308 C150 330 110 324 100 304 '
              'C80 316 50 300 52 280 C40 276 34 262 40 250 Z')
    lf = (f'<path d="{leaf_d}" fill="#8fd07d" {LINE}/>'
          '<path d="M44 256 C130 200 230 160 350 148 M120 214 l-10 -50 M170 186 l-6 -56 M220 170 l10 -46 M270 160 l30 -34 '
          'M140 204 l40 70 M200 180 l40 90 M260 164 l40 70" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>')

    def coc(x, y, ang, s=1.0, with_face=False):
        lines = "".join(f'<path d="M{-50 + i * 14} -30 q8 30 0 60" fill="none" stroke="#e9e1cf" stroke-width="3"/>' for i in range(8))
        cross = "".join(f'<path d="M-56 {-20 + j * 14} q56 8 112 0" fill="none" stroke="#efe8d8" stroke-width="3"/>' for j in range(4))
        clipid = f"coc{x}{y}"
        body = (f'<clipPath id="{clipid}"><ellipse rx="62" ry="38"/></clipPath>'
                f'<ellipse rx="62" ry="38" fill="#fffdf4"/>'
                f'<g clip-path="url(#{clipid})">{lines}{cross}<ellipse cx="10" cy="18" rx="62" ry="20" fill="#efe6d2" opacity=".6"/></g>'
                f'<ellipse rx="62" ry="38" fill="none" {LINE}/>'
                '<path d="M-38 -16 q14 -12 34 -14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>')
        f = face(0, -2, 0.62) if with_face else ""
        return f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">{body}{f}</g>'
    thread = '<path d="M300 222 q30 30 10 60 q-20 30 20 60" fill="none" stroke="#fffdf4" stroke-width="5" stroke-linecap="round"/>' \
             '<path d="M300 222 q30 30 10 60 q-20 30 20 60" fill="none" stroke="#d9cdb4" stroke-width="2" stroke-linecap="round"/>'
    return (shadow(200, 330, 170, 12) + lf + coc(126, 222, -14, 0.9) + coc(268, 206, 16, 0.9) + thread
            + coc(196, 262, -4, 1.08, True) + sparkle(70, 90, 0.8) + sparkle(340, 300, 0.6, "#8fc3ea"))


def brown_rice():
    """糙米: a bowl heaped with light-brown rice grains, a burlap sack spilling more beside it."""
    sack = (f'<path d="M30 340 C20 260 40 170 76 132 L74 108 C96 96 160 96 180 108 L176 132 C214 172 226 262 214 340 Z" fill="#e3c99a" {LINE}/>'
            f'<path d="M74 116 C100 124 152 124 178 116" fill="none" stroke="#c49a5e" stroke-width="10"/>'
            f'<path d="M74 116 C100 124 152 124 178 116" fill="none" {THIN}/>'
            '<path d="M60 200 h20 M90 230 h18 M150 190 h20 M70 280 h16 M170 260 h18 M120 300 h20" stroke="#cfae78" stroke-width="5" stroke-linecap="round"/>'
            f'<ellipse cx="126" cy="104" rx="50" ry="14" fill="#b9874e" {THIN}/>')

    def grain(x, y, a, c):
        return (f'<ellipse cx="{x}" cy="{y}" rx="9" ry="5.5" transform="rotate({a} {x} {y})" fill="{c}" stroke="{INK}" stroke-width="2"/>')
    import random
    rnd = random.Random(7)
    cols = ["#d9a868", "#c98f52", "#e6bf86", "#b97c45"]
    top_grains = "".join(grain(126 + rnd.uniform(-40, 40), 100 + rnd.uniform(-8, 6), rnd.uniform(0, 180), rnd.choice(cols)) for _ in range(16))
    mound = f'<path d="M150 236 C150 150 330 150 330 236 Z" fill="#dcb07a" {LINE}/>'
    pts = []
    for row in range(6):
        y = 176 + row * 11
        half = 40 + row * 16
        for i in range(int(half / 9)):
            pts.append((240 - half + i * 18 + rnd.uniform(-3, 3), y + rnd.uniform(-3, 3)))
    mound_grains = "".join(grain(x, y, rnd.uniform(-40, 40), rnd.choice(cols)) for x, y in pts)
    bowl = (f'<path d="M136 232 H344 C342 300 300 344 240 344 C180 344 138 300 136 232 Z" fill="#ffffff" {LINE}/>'
            f'<rect x="206" y="340" width="68" height="16" rx="5" fill="#ffffff" {THIN}/>'
            f'<path d="M150 264 H330" stroke="#8fc3ea" stroke-width="7"/>'
            '<path d="M162 286 q10 -10 20 0 q10 -10 20 0 M278 286 q10 -10 20 0 q10 -10 20 0" fill="none" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round"/>')
    spill = "".join(grain(x, y, a, rnd.choice(cols)) for x, y, a in
                    [(70, 352, 10), (96, 360, -20), (122, 350, 40), (60, 366, 80), (300, 362, 20), (330, 356, -30)])
    return (shadow(200, 360, 170, 10) + sack + top_grains + mound + mound_grains + bowl + spill
            + face(240, 300, 0.6) + sparkle(330, 90, 0.8) + sparkle(370, 200, 0.5, "#f48f9b"))


def embroidery():
    """刺繡: a wooden embroidery hoop with a stitched pink flower, a needle and red thread."""
    outer = (f'<circle cx="190" cy="206" r="150" fill="#d9a877" {LINE}/>'
             f'<circle cx="190" cy="206" r="134" fill="#c98f5e" {THIN}/>'
             f'<circle cx="190" cy="206" r="126" fill="#fbf4e6" {LINE}/>')
    weave = "".join(f'<path d="M{x} 86 V326" stroke="#efe5d2" stroke-width="2"/>' for x in range(80, 310, 12)) + \
        "".join(f'<path d="M70 {y} H310" stroke="#efe5d2" stroke-width="2"/>' for y in range(96, 320, 12))
    clip = '<clipPath id="hoopin"><circle cx="190" cy="206" r="124"/></clipPath>'
    screw = (f'<rect x="168" y="36" width="44" height="34" rx="6" fill="#d9a877" {LINE}/>'
             f'<rect x="182" y="18" width="16" height="26" rx="5" fill="#c9ccd6" {THIN}/>'
             f'<circle cx="190" cy="18" r="12" fill="#c9ccd6" {THIN}/>')

    def petal(a):
        r = math.radians(a)
        cx, cy = 190 + 44 * math.cos(r), 186 + 44 * math.sin(r)
        stitches = "".join(f'<path d="M{-22 + i * 6} -16 L{-16 + i * 6} 16" stroke="#e8708a" stroke-width="3" stroke-linecap="round"/>' for i in range(7))
        return (f'<g transform="translate({cx:.1f},{cy:.1f}) rotate({a + 90})">'
                f'<ellipse rx="26" ry="34" fill="#f9b7c6"/>{stitches}<ellipse rx="26" ry="34" fill="none" stroke="#e8708a" stroke-width="3"/></g>')
    flower = "".join(petal(a) for a in range(-90, 270, 72))
    center = '<circle cx="190" cy="186" r="20" fill="#f6c453" stroke="#e0a43a" stroke-width="3"/>' + \
        "".join(f'<circle cx="{190 + 9 * math.cos(math.radians(a)):.1f}" cy="{186 + 9 * math.sin(math.radians(a)):.1f}" r="3" fill="#e0a43a"/>' for a in range(0, 360, 60))
    stem = ('<path d="M190 230 Q186 270 196 310" fill="none" stroke="#5aa95f" stroke-width="5" stroke-dasharray="12 7" stroke-linecap="round"/>'
            '<path d="M192 280 q-40 -10 -52 -36 q34 -2 52 36 Z M194 296 q40 -6 54 -32 q-34 0 -54 32 Z" fill="#a8d88a" stroke="#5aa95f" stroke-width="3"/>')
    thread = ('<path d="M228 240 Q300 250 320 300 Q338 344 300 366" fill="none" stroke="#e8504a" stroke-width="5" stroke-linecap="round"/>')
    needle = (f'<g transform="translate(300,366) rotate(-150)">'
              f'<path d="M0 -6 L90 -3 Q100 0 90 3 L0 6 Q-6 0 0 -6 Z" fill="#dfe3ea" {THIN}/>'
              '<ellipse cx="10" cy="0" rx="6" ry="2.2" fill="#fbf4e6" stroke="#8a6a55" stroke-width="1.5"/></g>')
    return (shadow(190, 366, 140, 9) + screw + outer + f'<g clip-path="url(#hoopin)">{weave}</g>' + clip
            + stem + flower + center + thread + needle + sparkle(350, 70, 0.8) + sparkle(46, 60, 0.6, "#f48f9b"))


def napkin():
    """餐巾: a folded cloth napkin with a stitched border lying on a plate, fork and knife beside it."""
    plate = (f'<ellipse cx="200" cy="250" rx="138" ry="92" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="250" rx="104" ry="66" fill="none" stroke="#e6ddd0" stroke-width="5"/>')
    nap = (f'<path d="M110 262 L196 156 L300 214 L214 318 Z" fill="#9fd0f2" {LINE}/>'
           '<path d="M124 262 L198 172 L284 220 L212 302 Z" fill="none" stroke="#ffffff" stroke-width="4" stroke-dasharray="9 7"/>'
           f'<path d="M110 262 L214 318 L230 240 Z" fill="#c4e4f8" {LINE}/>'
           '<path d="M130 268 L212 306 L222 254" fill="none" stroke="#ffffff" stroke-width="4" stroke-dasharray="9 7"/>'
           '<path d="M196 156 L230 240" stroke="#7fb6dd" stroke-width="4" stroke-linecap="round"/>'
           '<path d="M240 212 l10 -10 M252 222 l10 -10 M228 202 l10 -10" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".7"/>')
    fork = (tube("M32 336 L46 176", "#dfe3ea", 10)
            + f'<path d="M36 182 L30 112 M46 184 L44 112 M56 184 L58 112 M36 184 Q46 196 58 184" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
            + '<path d="M36 182 L30 112 M46 184 L44 112 M56 184 L58 112 M36 184 Q46 196 58 184" fill="none" stroke="#dfe3ea" stroke-width="4" stroke-linecap="round"/>')
    knife = (tube("M368 336 L356 220", "#dfe3ea", 12)
             + f'<path d="M354 224 L344 120 Q370 120 372 170 L362 224 Z" fill="#eef1f5" {THIN}/>')
    return shadow(200, 346, 160, 9) + plate + nap + face(212, 236, 0.7) + fork + knife + sparkle(330, 60, 0.8) + sparkle(80, 66, 0.6, "#8fc3ea")


# ---------- ㄙ ----------

def abacus():
    """算盤: a wooden abacus: a frame, a crossbar, and rows of beads on rods."""
    frame = (f'<rect x="34" y="70" width="332" height="262" rx="18" fill="#c98f5e" {LINE}/>'
             f'<rect x="58" y="94" width="284" height="214" rx="6" fill="#fbf1e0" {THIN}/>')
    rods_x = [86 + i * 38 for i in range(7)]
    rods = "".join(f'<path d="M{x} 94 V308" stroke="#9b6a44" stroke-width="5"/>' for x in rods_x)
    bar = f'<rect x="54" y="148" width="292" height="16" rx="4" fill="#c98f5e" {THIN}/>'

    def bead(x, y, c):
        return (f'<path d="M{x - 17} {y} Q{x - 15} {y - 11} {x} {y - 11} Q{x + 15} {y - 11} {x + 17} {y} '
                f'Q{x + 15} {y + 11} {x} {y + 11} Q{x - 15} {y + 11} {x - 17} {y} Z" fill="{c}" {THIN}/>'
                f'<path d="M{x - 8} {y - 5} h8" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>')
    up = [1, 0, 1, 0, 0, 1, 0]
    down = [2, 4, 0, 3, 1, 0, 5]
    beads = []
    for i, x in enumerate(rods_x):
        c = "#e8706a" if i % 2 else "#8a5a3c"
        beads.append(bead(x, 136 if up[i] else 108, c))
        for k in range(5):
            if k < down[i]:
                y = 178 + k * 23
            else:
                y = 296 - (4 - k) * 23
            beads.append(bead(x, y, c))
    return (shadow(200, 346, 170, 10) + frame + rods + "".join(beads) + bar
            + sparkle(360, 52, 0.8) + sparkle(44, 360, 0.6, "#8fc3ea"))


def tunnel():
    """隧道: a road running into an arched tunnel through a green mountain, a car driving in."""
    sky_sun = f'<circle cx="330" cy="62" r="26" fill="#ffd36b" {THIN}/>'
    mtn = (f'<path d="M20 330 C40 180 110 70 200 70 C290 70 360 180 380 330 Z" fill="#8fd07d" {LINE}/>'
           '<path d="M70 200 C100 140 140 110 180 100" fill="none" stroke="#b6e3a4" stroke-width="10" stroke-linecap="round"/>')
    trees = "".join(f'<path d="M{x} {y} l-16 30 h32 Z" fill="#5fae62" {THIN}/><path d="M{x} {y + 30} v8" stroke="{INK}" stroke-width="4"/>'
                    for x, y in [(120, 130), (276, 124), (316, 190), (82, 230), (250, 96)])
    ring = (f'<path d="M108 330 V230 C108 160 292 160 292 230 V330 Z" fill="#c9c3bb" {LINE}/>'
            + "".join(f'<path d="M{200 + 92 * math.cos(math.radians(a)):.1f} {232 - 92 * math.sin(math.radians(a)):.1f} '
                      f'L{200 + 70 * math.cos(math.radians(a)):.1f} {232 - 70 * math.sin(math.radians(a)):.1f}" stroke="#a39b90" stroke-width="4"/>'
                      for a in range(10, 180, 22)))
    hole = f'<path d="M130 330 V236 C130 180 270 180 270 236 V330 Z" fill="#4a3f45" {LINE}/>'
    road = (f'<path d="M150 330 L250 330 L330 384 L70 384 Z" fill="#9a958f" {THIN}/>'
            '<path d="M200 334 v10 M200 354 v12 M200 374 v10" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>')
    car = (f'<rect x="150" y="262" width="100" height="56" rx="16" fill="#ec5b56" {LINE}/>'
           f'<path d="M164 262 Q170 226 200 226 Q230 226 236 262 Z" fill="#ec5b56" {LINE}/>'
           '<path d="M174 258 Q178 236 200 236 Q222 236 226 258 Z" fill="#cfeaf8"/>'
           f'<rect x="156" y="280" width="20" height="12" rx="4" fill="#ffd36b" {THIN}/><rect x="224" y="280" width="20" height="12" rx="4" fill="#ffd36b" {THIN}/>'
           f'<rect x="182" y="296" width="36" height="12" rx="3" fill="#ffffff" {THIN}/>'
           f'<rect x="156" y="312" width="22" height="20" rx="5" fill="#4a4f5e" {THIN}/><rect x="222" y="312" width="22" height="20" rx="5" fill="#4a4f5e" {THIN}/>')
    lights = '<circle cx="160" cy="206" r="6" fill="#ffd36b"/><circle cx="240" cy="206" r="6" fill="#ffd36b"/>'
    return sky_sun + mtn + trees + ring + hole + lights + road + car + sparkle(60, 80, 0.7) + sparkle(370, 120, 0.5, "#8fc3ea")


def saxophone():
    """薩克斯風: a golden saxophone: curved body, upturned bell, round keys and a black mouthpiece."""
    gold, light, dark = "#f2c14e", "#fbe29a", "#d9a336"
    pts = [(196, 112 + i * 7.5) for i in range(22)]
    pts += bez((196, 277), (196, 340), (282, 350), (288, 286), 20)[1:]
    pts += bez((288, 286), (292, 250), (300, 220), (308, 168), 14)[1:]
    n = len(pts)
    widths = [34 + 22 * (i / n) + (60 * ((i - n + 10) / 10) ** 2 if i > n - 10 else 0) for i in range(n)]
    body = f'<path d="{taper(pts, widths)}" fill="{gold}" {LINE}/>'
    bx, by = pts[-1]
    bell = (f'<ellipse cx="{bx}" cy="{by}" rx="58" ry="20" transform="rotate(10 {bx} {by})" fill="{dark}" {LINE}/>'
            f'<ellipse cx="{bx}" cy="{by + 3}" rx="42" ry="12" transform="rotate(10 {bx} {by})" fill="#a8772a"/>')
    shine = (f'<path d="M188 130 V270" stroke="{light}" stroke-width="8" stroke-linecap="round"/>'
             f'<path d="M222 330 Q262 336 274 300" fill="none" stroke="{light}" stroke-width="8" stroke-linecap="round"/>')
    neck = (tube("M196 114 C196 70 160 52 120 66", gold, 16)
            + f'<path d="M126 62 L88 78" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
            + '<path d="M126 62 L88 78" stroke="#3d3a3a" stroke-width="12" stroke-linecap="round"/>')
    keys = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{light}" {THIN}/><circle cx="{x}" cy="{y}" r="{r * 0.45}" fill="#fff8e1"/>'
                   for x, y, r in [(214, 140, 11), (216, 172, 11), (216, 204, 11), (216, 236, 11), (220, 268, 10), (262, 300, 10), (284, 262, 9)])
    rod = '<path d="M168 150 V280" stroke="#c48d2a" stroke-width="6" stroke-linecap="round"/>' \
          + "".join(f'<path d="M168 {y} H186" stroke="#c48d2a" stroke-width="5" stroke-linecap="round"/>' for y in (160, 200, 240, 272))
    notes = (f'<path d="M80 200 v-50 l30 -8 v46" fill="none" stroke="#a77fd1" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
             '<ellipse cx="72" cy="202" rx="11" ry="8" fill="#a77fd1"/><ellipse cx="102" cy="190" rx="11" ry="8" fill="#a77fd1"/>'
             '<path d="M352 300 v-40 l-2 0" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/><ellipse cx="344" cy="302" rx="11" ry="8" fill="#8fc3ea"/>')
    return (shadow(230, 362, 110, 10) + neck + body + rod + shine + keys + bell + notes
            + sparkle(330, 70, 0.8) + sparkle(60, 300, 0.6))


def green_beans():
    """四季豆: a bundle of long, slim green string beans lying side by side, tied in the middle, one loose in front."""
    def bean(x, y, ang, col, length=300):
        pts = bez((-length / 2, 0), (-length / 6, -14), (length / 6, 12), (length / 2, -4), 40)
        widths = []
        for i in range(len(pts)):
            t = i / (len(pts) - 1)
            w = 30 * min(1, t * 7 + 0.25, (1 - t) * 5 + 0.1) + 1.6 * math.sin(t * math.pi * 12)
            widths.append(max(w, 5))
        d = taper(pts, widths)
        tip = f'<path d="M{length / 2 - 2} -4 q16 -2 22 -14" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
        cap = f'<path d="M{-length / 2 + 4} -8 q-16 8 0 16 Z" fill="#5aa95f" {THIN}/>'
        hi = f'<path d="M{-length / 2 + 30} -6 C{-length / 6} -16 {length / 6} 4 {length / 2 - 40} -10" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".45"/>'
        return f'<g transform="translate({x},{y}) rotate({ang})"><path d="{d}" fill="{col}" {LINE}/>{hi}{tip}{cap}</g>'
    bundle = "".join(bean(196 + dx, 170 + dy, -24, c) for dx, dy, c in
                     [(-6, -40, "#7cc36c"), (0, -14, "#8fd07d"), (6, 12, "#6fb862"), (12, 38, "#8fd07d")])
    band = (f'<g transform="translate(196,182) rotate(-24)"><rect x="-16" y="-72" width="32" height="140" rx="10" fill="#f6c453" {THIN}/>'
            '<path d="M-6 -60 v116" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/></g>')
    loose = bean(214, 296, -8, "#8fd07d", 280)
    piece = (f'<g transform="translate(70,330) rotate(10)"><path d="M-30 -12 Q0 -16 30 -12 L30 12 Q0 16 -30 12 Z" fill="#8fd07d" {THIN}/>'
             f'<ellipse cx="30" cy="0" rx="6" ry="12" fill="#d8f0c4" {THIN}/>'
             '<circle cx="30" cy="-3" r="2.5" fill="#a8d88a"/><circle cx="30" cy="4" r="2.5" fill="#a8d88a"/></g>')
    return (shadow(200, 340, 170, 12) + bundle + band + loose + face(214, 290, 0.6) + piece
            + sparkle(330, 70, 0.8) + sparkle(64, 100, 0.6, "#8fc3ea"))


def driver():
    """司機: a driver in a peaked cap and uniform holding a big steering wheel with both hands."""
    seat = f'<rect x="90" y="150" width="220" height="230" rx="40" fill="#8fc3ea" {LINE}/>'
    body = body_top(200, 270, 118, "#dfeefa")
    tie = (f'<path d="M190 272 L210 272 L214 284 L220 340 L200 350 L180 340 L186 284 Z" fill="#3f5a8a" {THIN}/>')
    collar = (f'<path d="M168 266 L198 284 L178 308 L154 280 Z" fill="#ffffff" {THIN}/>'
              f'<path d="M232 266 L202 284 L222 308 L246 280 Z" fill="#ffffff" {THIN}/>')
    neck = f'<rect x="178" y="232" width="44" height="44" rx="12" fill="{SKIN}" {LINE}/>'
    head = person_head(200, 166, 70, "#5a3d2e")
    cap = (f'<path d="M126 132 C120 70 160 56 200 56 C240 56 280 70 274 132 Z" fill="#3f5a8a" {LINE}/>'
           f'<path d="M120 132 H280 Q290 150 274 152 Q200 164 126 152 Q110 150 120 132 Z" fill="#2b2f3a" {LINE}/>'
           f'<rect x="130" y="116" width="140" height="18" rx="4" fill="#2f4570" {THIN}/>'
           f'<circle cx="200" cy="96" r="13" fill="#f6c453" {THIN}/>')
    arms = tube("M110 378 Q100 320 136 300", "#dfeefa", 34) + tube("M290 378 Q300 320 264 300", "#dfeefa", 34)
    wheel = (f'<circle cx="200" cy="318" r="92" fill="none" stroke="{INK}" stroke-width="30"/>'
             '<circle cx="200" cy="318" r="92" fill="none" stroke="#4a4f5e" stroke-width="20"/>'
             '<path d="M150 278 q50 -20 100 0" fill="none" stroke="#7d8394" stroke-width="5" stroke-linecap="round"/>'
             f'<path d="M110 330 H290" stroke="{INK}" stroke-width="26"/><path d="M110 330 H290" stroke="#4a4f5e" stroke-width="18"/>'
             f'<circle cx="200" cy="330" r="30" fill="#5f6475" {LINE}/><circle cx="200" cy="330" r="12" fill="#f6c453"/>')
    hands = f'<circle cx="128" cy="270" r="22" fill="{SKIN}" {LINE}/><circle cx="272" cy="270" r="22" fill="{SKIN}" {LINE}/>'
    return (shadow(200, 384, 150, 8) + seat + neck + body + collar + tie + head + face(200, 178, 0.95) + cap
            + arms + wheel + hands)


def mulberry():
    """桑葚: a branch with serrated leaves and long bumpy mulberries, dark purple, red and one green."""
    branch = tube("M40 70 C140 110 230 150 360 250", "#9b6a44", 14)
    lv = (f'<path d="M110 100 C60 70 20 100 30 150 C36 186 70 210 110 200 C140 190 150 140 110 100 Z" fill="#8fd07d" {LINE}/>'
          '<path d="M110 104 C90 140 70 170 46 182 M92 132 l-30 -6 M82 160 l-34 6 M100 150 l14 26" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>'
          f'<path d="M290 214 C330 170 380 190 380 240 C380 280 350 300 320 290 C296 280 280 250 290 214 Z" fill="#7cc36c" {LINE}/>'
          '<path d="M292 218 C320 240 340 260 360 280 M320 240 l24 -20 M336 258 l30 -4" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>')

    def berry(x, y, ang, s, c, c2):
        out = [f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">',
               tube("M0 -64 V-40", "#8a7a4a", 5)]
        rows = [(1, -36), (2, -26), (3, -14), (3, -2), (3, 10), (3, 22), (2, 34), (1, 44)]
        dots = []
        for n, yy in rows:
            for i in range(n):
                xx = (i - (n - 1) / 2) * 15
                dots.append(f'<circle cx="{xx}" cy="{yy}" r="10" fill="{c}" stroke="{INK}" stroke-width="2.5"/>'
                            f'<circle cx="{xx - 3}" cy="{yy - 3}" r="3" fill="{c2}"/>')
        out.append("".join(dots) + "</g>")
        return "".join(out)
    berries = (berry(150, 190, -6, 1.15, "#5b2a5e", "#9a5aa0") + berry(214, 222, 6, 1.2, "#4a2350", "#8a4c94")
               + berry(262, 262, -10, 1.1, "#c8384f", "#f07a8a") + berry(110, 270, 10, 1.0, "#5b2a5e", "#9a5aa0")
               + berry(320, 330, 4, 0.8, "#b9d97a", "#e4f2c4"))
    return shadow(210, 372, 140, 8) + branch + lv + berries + sparkle(250, 70, 0.8) + sparkle(60, 330, 0.6, "#f48f9b")


def suona():
    """嗩吶: a Chinese suona horn: a reed, a wooden body with finger holes and a big flared brass bell."""
    g = ['<g transform="translate(205,205) rotate(-38)">']
    g.append(f'<path d="M-4 -200 L4 -200 L6 -170 L-6 -170 Z" fill="#e8d9a8" {THIN}/>')
    g.append(f'<rect x="-5" y="-172" width="10" height="22" fill="#d9a336" {THIN}/>')
    g.append(f'<ellipse cx="0" cy="-150" rx="24" ry="7" fill="#f2c14e" {THIN}/>')
    g.append(f'<path d="M-11 -146 L11 -146 L22 70 L-22 70 Z" fill="#a0522d" {LINE}/>')
    g.append('<path d="M-4 -130 L-10 60" stroke="#c97a4f" stroke-width="5" stroke-linecap="round"/>')
    g.append("".join(f'<circle cx="{1.5}" cy="{y}" r="5" fill="#3d2418"/>' for y in (-104, -78, -52, -26, 0, 26)))
    g.append(f'<path d="M-24 64 C-30 110 -70 140 -84 160 Q0 186 84 160 C70 140 30 110 24 64 Z" fill="#f2c14e" {LINE}/>')
    g.append(f'<ellipse cx="0" cy="160" rx="84" ry="18" fill="#d9a336" {LINE}/>')
    g.append('<ellipse cx="0" cy="162" rx="60" ry="10" fill="#a8772a"/>')
    g.append('<path d="M-18 84 C-24 116 -46 136 -58 148" fill="none" stroke="#fbe29a" stroke-width="8" stroke-linecap="round"/>')
    g.append(f'<rect x="-26" y="60" width="52" height="14" rx="5" fill="#d9a336" {THIN}/>')
    g.append('</g>')
    tassel = (f'<path d="M232 240 q12 30 -2 60" fill="none" stroke="#e8504a" stroke-width="5"/>'
              f'<path d="M218 296 L242 296 L250 340 L210 340 Z" fill="#e8504a" {THIN}/>'
              f'<circle cx="230" cy="294" r="9" fill="#f6c453" {THIN}/>')
    notes = (f'<path d="M330 120 v-46 l28 -8 v42" fill="none" stroke="#a77fd1" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
             '<ellipse cx="322" cy="122" rx="11" ry="8" fill="#a77fd1"/><ellipse cx="350" cy="110" rx="11" ry="8" fill="#a77fd1"/>'
             '<path d="M64 300 v-40" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/><ellipse cx="56" cy="302" rx="11" ry="8" fill="#8fc3ea"/>')
    return shadow(250, 360, 110, 10) + "".join(g) + tassel + notes + sparkle(70, 80, 0.8)


def water_truck():
    """灑水車: a street sprinkler truck with a big water tank, spraying fans of water from the back."""
    tank = (f'<rect x="112" y="150" width="170" height="104" rx="50" fill="#ffffff" {LINE}/>'
            '<path d="M128 202 H266" stroke="#8fc3ea" stroke-width="16"/>'
            '<path d="M136 176 q40 -12 80 -8" fill="none" stroke="#e9f3fb" stroke-width="8" stroke-linecap="round"/>'
            f'<rect x="178" y="134" width="40" height="20" rx="6" fill="#c9ccd6" {THIN}/>'
            '<path d="M168 220 q10 -16 20 0 q-10 10 -20 0 Z" fill="#6aa6d8"/>')
    chassis = f'<rect x="86" y="248" width="272" height="30" rx="8" fill="#5f6475" {LINE}/>'
    cab = (f'<path d="M282 160 H322 Q350 160 356 196 L362 250 H282 Z" fill="#7cc36c" {LINE}/>'
           f'<path d="M296 174 H320 Q336 174 340 200 L342 214 H296 Z" fill="#dff1fb" {THIN}/>'
           f'<rect x="346" y="232" width="18" height="14" rx="4" fill="#ffd36b" {THIN}/>'
           '<path d="M300 232 h18" stroke="#5aa95f" stroke-width="5" stroke-linecap="round"/>')
    wheels = "".join(f'<circle cx="{x}" cy="286" r="28" fill="#4a4f5e" {LINE}/><circle cx="{x}" cy="286" r="11" fill="#c9ccd6"/>'
                     for x in (130, 196, 318))
    nozzle = (f'<rect x="72" y="256" width="40" height="14" rx="5" fill="#9aa0ad" {THIN}/>'
              f'<rect x="64" y="250" width="14" height="26" rx="4" fill="#5f6475" {THIN}/>')
    spray = ('<path d="M66 262 L18 210 Q10 262 18 320 Z" fill="#8fc3ea" opacity=".45"/>'
             '<path d="M66 262 L28 340 Q60 352 92 346 Z" fill="#8fc3ea" opacity=".4"/>'
             + "".join(f'<path d="M66 262 L{x} {y}" stroke="#6aa6d8" stroke-width="4" stroke-linecap="round" stroke-dasharray="10 10"/>'
                       for x, y in [(20, 220), (14, 262), (20, 306), (40, 340), (74, 348)])
             + "".join(f'<path d="M{x} {y - 9} q-7 10 0 15 q7 -5 0 -15 Z" fill="#6aa6d8"/>'
                       for x, y in [(30, 200), (12, 240), (26, 290), (46, 360), (96, 362), (14, 330)]))
    puddle = '<ellipse cx="70" cy="368" rx="60" ry="9" fill="#8fc3ea" opacity=".5"/>'
    rainbow = ''.join(f'<path d="M20 {150 + i * 8} q40 -50 90 -36" fill="none" stroke="{c}" stroke-width="7" stroke-linecap="round" opacity=".7"/>'
                      for i, c in enumerate(["#f48f9b", "#ffd36b", "#a8d88a"]))
    return (shadow(220, 316, 150, 9) + puddle + rainbow + tank + chassis + cab + nozzle + wheels + spray
            + face(200, 196, 0.7) + sparkle(340, 70, 0.8))


def stopper():
    """塞子: a rubber sink stopper on a ball chain, lifted over the drain of a white sink full of water."""
    sink = (f'<path d="M24 230 Q24 190 64 190 H336 Q376 190 376 230 V250 Q370 360 200 366 Q30 360 24 250 Z" fill="#ffffff" {LINE}/>'
            f'<ellipse cx="200" cy="262" rx="150" ry="58" fill="#cfeaf8" {THIN}/>'
            '<path d="M80 254 q20 -10 40 0 M270 250 q20 -10 40 0 M150 290 q20 -10 40 0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>'
            f'<ellipse cx="200" cy="286" rx="34" ry="12" fill="#9aa0ad" {THIN}/>'
            '<ellipse cx="200" cy="286" rx="20" ry="6" fill="#4a4f5e"/>'
            '<path d="M188 286 h24 M200 281 v10" stroke="#9aa0ad" stroke-width="3"/>')
    tap = (f'<rect x="300" y="122" width="30" height="74" rx="8" fill="#c9ccd6" {LINE}/>'
           f'<path d="M314 132 Q314 96 280 96 L254 96 L254 118 L280 118 Q292 118 292 132 Z" fill="#c9ccd6" {LINE}/>'
           f'<rect x="296" y="110" width="38" height="12" rx="5" fill="#9aa0ad" {THIN}/>')
    chain_pts = bez((306, 196), (290, 140), (200, 60), (196, 150), 22)
    chain = "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5" fill="#dfe3ea" stroke="{INK}" stroke-width="2"/>' for x, y in chain_pts)
    plug = (f'<path d="M152 162 H248 L236 214 Q200 224 164 214 Z" fill="#4a4f5e" {LINE}/>'
            f'<ellipse cx="200" cy="162" rx="48" ry="12" fill="#6b7184" {LINE}/>'
            f'<circle cx="196" cy="150" r="10" fill="none" stroke="{INK}" stroke-width="8"/>'
            '<circle cx="196" cy="150" r="10" fill="none" stroke="#dfe3ea" stroke-width="4"/>'
            '<path d="M168 176 L174 206" stroke="#7d8394" stroke-width="6" stroke-linecap="round"/>')
    drops = "".join(f'<path d="M{x} {y - 10} q-7 10 0 15 q7 -5 0 -15 Z" fill="#8fc3ea" {THIN}/>' for x, y in [(240, 232), (156, 236)])
    return shadow(200, 372, 160, 8) + sink + tap + chain + plug + face(200, 186, 0.7) + drops + sparkle(60, 90, 0.8) + sparkle(110, 140, 0.5, "#8fc3ea")


def cheeks():
    """腮幫子: a child holding air in, both cheeks puffed up big and round, lips squeezed small."""
    hd = ('M200 64 C282 64 318 120 320 172 C354 196 364 252 340 296 C316 342 262 356 200 356 '
          'C138 356 84 342 60 296 C36 252 46 196 80 172 C82 120 118 64 200 64 Z')
    neck = f'<rect x="170" y="340" width="60" height="40" rx="10" fill="{SKIN}" {LINE}/>'
    shirt = f'<path d="M90 400 C96 372 140 362 200 362 C260 362 304 372 310 400 Z" fill="#f6c453" {LINE}/>'
    ears = (f'<ellipse cx="78" cy="176" rx="18" ry="26" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="322" cy="176" rx="18" ry="26" fill="{SKIN}" {LINE}/>')
    head = f'<path d="{hd}" fill="{SKIN}" {LINE}/>'
    puff = ('<circle cx="112" cy="266" r="58" fill="#f9b5aa" opacity=".55"/><circle cx="288" cy="266" r="58" fill="#f9b5aa" opacity=".55"/>'
            '<path d="M86 236 q14 -16 34 -14 M314 236 q-14 -16 -34 -14" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>')
    hair = (f'<path d="M78 180 C70 90 130 52 200 52 C270 52 330 90 322 180 C300 150 290 120 272 112 C250 128 220 124 200 110 '
            f'C180 124 150 128 128 112 C110 120 100 150 78 180 Z" fill="#5a3d2e" {LINE}/>')
    eyes = "".join(f'<ellipse cx="{x}" cy="196" rx="10" ry="12" fill="{EYE}"/><circle cx="{x + 3}" cy="191" r="3.5" fill="#fff"/>' for x in (160, 240))
    brows = '<path d="M146 168 q14 -8 28 0 M226 168 q14 -8 28 0" fill="none" stroke="#4a3426" stroke-width="5" stroke-linecap="round"/>'
    lips = (f'<ellipse cx="200" cy="282" rx="18" ry="14" fill="#ef8a86" stroke="{EYE}" stroke-width="4"/>'
            '<path d="M192 282 h16" stroke="#c9615e" stroke-width="3" stroke-linecap="round"/>')
    lines = ('<path d="M28 240 q-10 26 0 52 M16 226 q-14 40 0 80 M372 240 q10 26 0 52 M384 226 q14 40 0 80" fill="none" '
             'stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>')
    return neck + shirt + ears + head + puff + hair + brows + eyes + lips + lines


def sour_plum():
    """酸梅: a little dish piled with wrinkly dark dried plums, one with a sour, squinting face."""
    dish = (f'<ellipse cx="200" cy="300" rx="160" ry="52" fill="#ffffff" {LINE}/>'
            '<ellipse cx="200" cy="296" rx="124" ry="34" fill="#f6eee2"/>'
            '<ellipse cx="200" cy="300" rx="146" ry="44" fill="none" stroke="#f48f9b" stroke-width="5"/>')

    def plum(x, y, r, c="#7a2e3a", sour=False):
        wr = "".join(f'<path d="M{x - r * 0.6 + i * r * 0.4:.1f} {y - r * 0.55:.1f} q{r * 0.2:.1f} {r * 0.5:.1f} {-r * 0.05:.1f} {r:.1f}" '
                     f'fill="none" stroke="#a54b58" stroke-width="3.5" stroke-linecap="round"/>' for i in range(4))
        out = (f'<path d="M{x - r} {y} C{x - r} {y - r * 0.9} {x - r * 0.3} {y - r * 1.05} {x} {y - r * 0.92} C{x + r * 0.4} {y - r * 1.08} {x + r} {y - r * 0.8} {x + r} {y} '
               f'C{x + r} {y + r * 0.8} {x + r * 0.4} {y + r * 1.02} {x} {y + r * 0.95} C{x - r * 0.4} {y + r * 1.05} {x - r} {y + r * 0.8} {x - r} {y} Z" fill="{c}" {LINE}/>'
               + wr + f'<ellipse cx="{x - r * 0.4}" cy="{y - r * 0.45}" rx="{r * 0.2}" ry="{r * 0.12}" fill="#fff" opacity=".45"/>')
        if sour:
            out += (f'<path d="M{x - 26} {y - 8} l12 6 l-12 6 M{x + 26} {y - 8} l-12 6 l12 6" fill="none" stroke="#fff3e6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
                    f'<path d="M{x - 12} {y + 22} q6 -8 12 0 q6 8 12 0" fill="none" stroke="#fff3e6" stroke-width="4.5" stroke-linecap="round"/>')
        return out
    plums = (plum(128, 272, 44) + plum(272, 272, 44, "#6e2633") + plum(156, 214, 42, "#6e2633") + plum(244, 212, 42)
             + plum(200, 288, 50, "#82323f", sour=True))
    sweat = ('<path d="M268 130 q-8 12 0 18 q8 -6 0 -18 Z" fill="#8fc3ea"/>'
             '<path d="M120 150 l-14 -16 M140 138 l-6 -22 M262 160 l18 -10" stroke="#f6a623" stroke-width="5" stroke-linecap="round"/>')
    return shadow(200, 352, 160, 8) + dish + plums + sweat + sparkle(330, 80, 0.8) + sparkle(64, 90, 0.6, "#f48f9b")


def elastic_band():
    """鬆緊帶: two hands stretching a long white ribbed elastic band, a roll of it below."""
    band = (f'<path d="M92 166 Q200 158 308 166 L308 206 Q200 198 92 206 Z" fill="#ffffff" {LINE}/>'
            + "".join(f'<path d="M{x} {170 - 4 * math.sin((x - 82) / 236 * math.pi):.1f} V{202 - 4 * math.sin((x - 82) / 236 * math.pi):.1f}" stroke="#d8dde6" stroke-width="3"/>'
                      for x in range(94, 312, 9)))

    def fist(x, y, side):
        sx = 1 if side < 0 else -1
        fingers = "".join(f'<ellipse cx="22" cy="{yy}" rx="16" ry="11" fill="{SKIN}" {THIN}/>' for yy in (-22, -2, 18, 38))
        return (f'<g transform="translate({x},{y}) scale({sx},1)">'
                f'<path d="M-64 -14 H-30 V44 H-64 Z" fill="#8fc3ea" {LINE}/>'
                f'<path d="M-36 -18 Q-36 -36 -14 -36 H14 Q30 -36 30 -18 V36 Q30 52 14 52 H-14 Q-36 52 -36 34 Z" fill="{SKIN}" {LINE}/>'
                + fingers +
                f'<path d="M-20 -34 Q0 -48 26 -34 Q10 -24 -10 -26 Z" fill="{SKIN}" {THIN}/></g>')
    hands = fist(80, 186, -1) + fist(320, 186, 1)
    arrows = ('<path d="M150 128 H84 M96 116 l-12 12 l12 12 M250 128 H316 M304 116 l12 12 l-12 12" fill="none" stroke="#f6a623" '
              'stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>')
    roll = (f'<ellipse cx="200" cy="300" rx="70" ry="44" fill="#ffffff" {LINE}/>'
            '<ellipse cx="200" cy="300" rx="50" ry="30" fill="none" stroke="#d8dde6" stroke-width="5"/>'
            '<ellipse cx="200" cy="300" rx="30" ry="17" fill="none" stroke="#d8dde6" stroke-width="5"/>'
            f'<ellipse cx="200" cy="300" rx="14" ry="8" fill="#f2cf9a" {THIN}/>'
            f'<path d="M262 318 Q300 340 340 326 L344 346 Q300 360 256 336 Z" fill="#ffffff" {THIN}/>')
    return shadow(200, 350, 150, 8) + band + hands + arrows + roll + sparkle(200, 80, 0.8) + sparkle(350, 290, 0.6, "#8fc3ea")


def tripod():
    """三腳架: a camera standing on a tall three-legged tripod with a centre column."""
    legs = (tube("M200 196 L70 360", "#5f6475", 12) + tube("M200 196 L330 360", "#5f6475", 12)
            + tube("M200 196 L206 368", "#4a4f5e", 12)
            + "".join(f'<rect x="{x - 10}" y="{y - 6}" width="20" height="12" rx="4" fill="#2b2f3a" {THIN} transform="rotate({a} {x} {y})"/>'
                      for x, y, a in [(128, 286, 52), (272, 286, -52), (204, 290, 0)]))
    feet = "".join(f'<ellipse cx="{x}" cy="{y}" rx="14" ry="7" fill="#2b2f3a" {THIN}/>' for x, y in [(70, 362), (330, 362), (206, 370)])
    column = (f'<rect x="188" y="150" width="24" height="60" rx="5" fill="#9aa0ad" {LINE}/>'
              f'<path d="M168 196 H232 L222 214 H178 Z" fill="#4a4f5e" {LINE}/>'
              f'<path d="M232 176 l40 26" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M232 176 l40 26" stroke="#f6a623" stroke-width="7" stroke-linecap="round"/>')
    head = f'<rect x="170" y="140" width="60" height="16" rx="5" fill="#4a4f5e" {LINE}/>'
    cam = (f'<rect x="110" y="62" width="180" height="84" rx="16" fill="#3d4250" {LINE}/>'
           f'<rect x="130" y="48" width="50" height="20" rx="6" fill="#3d4250" {THIN}/>'
           f'<rect x="250" y="52" width="24" height="14" rx="4" fill="#ec5b56" {THIN}/>'
           f'<circle cx="214" cy="104" r="36" fill="#5f6475" {LINE}/>'
           '<circle cx="214" cy="104" r="22" fill="#2b2f3a"/><circle cx="206" cy="96" r="7" fill="#8fc3ea"/>'
           f'<rect x="124" y="76" width="30" height="16" rx="4" fill="#ffd36b" {THIN}/>'
           '<path d="M126 132 h40" stroke="#5f6475" stroke-width="5" stroke-linecap="round"/>')
    return shadow(200, 368, 160, 9) + legs + feet + column + head + cam + sparkle(330, 70, 0.8) + sparkle(64, 90, 0.6, "#8fc3ea")


def hot_sour_soup():
    """酸辣湯: a bowl of thick brown soup with tofu strips, egg ribbons, red chili, green onion and a porcelain spoon."""
    bowl = (f'<ellipse cx="200" cy="200" rx="168" ry="56" fill="#ffffff" {LINE}/>'
            f'<path d="M34 206 C40 300 110 350 200 350 C290 350 360 300 366 206" fill="#ffffff" {LINE}/>'
            '<path d="M60 262 Q200 300 340 262" fill="none" stroke="#e8504a" stroke-width="7"/>'
            '<path d="M90 296 q12 -10 24 0 q12 -10 24 0 M262 296 q12 -10 24 0 q12 -10 24 0" fill="none" stroke="#e8504a" stroke-width="5" stroke-linecap="round"/>'
            f'<rect x="150" y="344" width="100" height="18" rx="6" fill="#ffffff" {THIN}/>')
    soup = '<ellipse cx="200" cy="204" rx="150" ry="44" fill="#b8733a"/><ellipse cx="190" cy="198" rx="120" ry="30" fill="#c98648"/>'
    tofu = "".join(f'<rect x="{x}" y="{y}" width="40" height="10" rx="3" fill="#fff8e6" stroke="{INK}" stroke-width="2" transform="rotate({a} {x} {y})"/>'
                   for x, y, a in [(90, 196, -10), (160, 214, 12), (230, 190, -6), (280, 214, 8), (130, 222, 4)])
    egg = "".join(f'<path d="M{x} {y} q10 -10 20 0 q10 10 20 0 q10 -10 18 -2" fill="none" stroke="#f6d34a" stroke-width="7" stroke-linecap="round"/>'
                  for x, y in [(110, 184), (200, 228), (250, 176), (70, 214)])
    ear = "".join(f'<path d="M{x} {y} l34 -4" stroke="#4a3426" stroke-width="6" stroke-linecap="round"/>' for x, y in [(186, 186), (290, 196), (120, 236)])
    chili = "".join(f'<circle cx="{x}" cy="{y}" r="4" fill="#e8504a"/>' for x, y in [(150, 190), (210, 200), (270, 220), (96, 228), (320, 200), (240, 182)])
    onion = "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#a8d88a" stroke="#5aa95f" stroke-width="2.5"/>' for x, y in [(176, 204), (262, 200), (130, 206), (300, 222), (220, 216)])
    spoon = (f'<path d="M292 182 L350 92" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
             '<path d="M292 182 L350 92" stroke="#ffffff" stroke-width="14" stroke-linecap="round"/>'
             f'<ellipse cx="282" cy="198" rx="36" ry="20" transform="rotate(-30 282 198)" fill="#ffffff" {LINE}/>'
             '<ellipse cx="282" cy="198" rx="24" ry="12" transform="rotate(-30 282 198)" fill="#c98648"/>')
    steam = ('<path d="M120 140 q-12 -20 0 -38 q12 -18 0 -38 M180 130 q-12 -20 0 -38 q12 -18 0 -38 M240 140 q-12 -20 0 -38 q12 -18 0 -38" '
             'fill="none" stroke="#d6c8bb" stroke-width="6" stroke-linecap="round"/>')
    return shadow(200, 362, 150, 9) + steam + bowl + soup + tofu + egg + ear + chili + onion + spoon + face(200, 300, 0.7)


def _runner(x, y, s, shirt, hair, pants, girl=False, num_col="#ffffff"):
    """A child running to the right; x, y is the hip."""
    g = [f'<g transform="translate({x},{y}) scale({s})">']
    g.append(tube("M0 0 L-30 40 L-62 36", SKIN, 15))
    g.append(tube("M6 0 L34 36 L30 78", SKIN, 15))
    g.append(f'<ellipse cx="-66" cy="34" rx="16" ry="9" fill="#ec5b56" {THIN} transform="rotate(-20 -66 34)"/>')
    g.append(f'<ellipse cx="38" cy="80" rx="18" ry="9" fill="#ec5b56" {THIN}/>')
    g.append(f'<path d="M-20 -12 H26 L30 16 Q4 24 -24 16 Z" fill="{pants}" {LINE}/>')
    g.append(tube("M-6 -70 L-40 -44 L-58 -70", SKIN, 14))
    g.append(f'<path d="M-24 -82 Q4 -96 30 -82 L28 -6 H-22 Z" fill="{shirt}" {LINE}/>')
    g.append(f'<rect x="-12" y="-62" width="32" height="26" rx="4" fill="{num_col}" {THIN}/>')
    g.append(tube("M18 -70 L50 -50 L72 -76", SKIN, 14))
    if girl:
        g.append(f'<path d="M-30 -130 q-36 4 -46 24 q24 4 40 -10 Z" fill="{hair}" {THIN}/>')
    g.append(f'<circle cx="6" cy="-124" r="38" fill="{SKIN}" {LINE}/>')
    g.append(f'<path d="M-32 -120 C-34 -160 0 -170 20 -164 C40 -158 48 -140 44 -126 C30 -140 10 -142 -6 -150 C-14 -136 -24 -128 -32 -120 Z" fill="{hair}" {THIN}/>')
    g.append(face(16, -120, 0.62, mouth="open"))
    g.append("</g>")
    return "".join(g)


def race():
    """賽跑: two children racing, the first one breaking the red finish-line ribbon."""
    track = (f'<path d="M0 330 H400 V384 H0 Z" fill="#e98a6a" opacity=".55"/>'
             '<path d="M0 340 H400 M0 368 H400" stroke="#ffffff" stroke-width="5" stroke-dasharray="26 14"/>')
    pole = (f'<rect x="338" y="120" width="16" height="230" rx="6" fill="#ffffff" {LINE}/>'
            + "".join(f'<rect x="338" y="{y}" width="16" height="18" fill="#e8504a"/>' for y in range(140, 340, 36))
            + f'<rect x="338" y="120" width="16" height="230" rx="6" fill="none" {LINE}/>'
            f'<circle cx="346" cy="114" r="12" fill="#f6c453" {THIN}/>')
    ribbon = ('<path d="M338 214 Q300 222 262 226" fill="none" stroke="#e8504a" stroke-width="8" stroke-linecap="round"/>'
              '<path d="M226 220 Q180 240 150 286 Q140 300 120 304" fill="none" stroke="#e8504a" stroke-width="8" stroke-linecap="round"/>')
    flag = (f'<path d="M354 124 H394 V158 H354 Z" fill="#ffffff" {THIN}/>'
            '<path d="M354 124 h10 v8.5 h-10 Z M374 124 h10 v8.5 h-10 Z M364 132.5 h10 v8.5 h-10 Z M384 132.5 h10 v8.5 h-10 Z '
            'M354 141 h10 v8.5 h-10 Z M374 141 h10 v8.5 h-10 Z M364 149.5 h10 v8.5 h-10 Z M384 149.5 h10 v8.5 h-10 Z" fill="#3d3a3a"/>')
    kid2 = _runner(112, 250, 0.95, "#a8d88a", "#5a3d2e", "#5b7bd5", girl=True)
    kid1 = _runner(236, 246, 1.0, "#8fc3ea", "#3d2b22", "#f6c453")
    lines = '<path d="M150 150 h-40 M146 180 h-30 M30 170 h-24 M34 200 h-20" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>'
    return track + shadow(200, 340, 170, 8) + lines + pole + flag + kid2 + kid1 + ribbon + sparkle(300, 70, 0.8)


def fast_food():
    """速食店: a fast-food shop: striped awning, a big burger sign on top, and a counter with burger, fries and a drink in the window."""
    sign = (f'<circle cx="200" cy="74" r="48" fill="#ffd36b" {LINE}/>'
            f'<path d="M164 72 Q164 40 200 40 Q236 40 236 72 Z" fill="#f2a33a" {THIN}/>'
            '<path d="M180 54 l4 -3 M200 50 l4 -3 M216 56 l4 -3" stroke="#fff3d0" stroke-width="3" stroke-linecap="round"/>'
            f'<rect x="160" y="74" width="80" height="8" rx="3" fill="#7cc36c"/>'
            f'<rect x="162" y="82" width="76" height="12" rx="4" fill="#8a5a3c"/>'
            f'<path d="M164 96 H236 Q236 110 200 110 Q164 110 164 96 Z" fill="#f2a33a" {THIN}/>'
            f'<rect x="192" y="120" width="16" height="22" fill="#c9ccd6" {THIN}/>')
    bld = f'<rect x="44" y="160" width="312" height="196" rx="8" fill="#fff4e6" {LINE}/>'
    awning = (f'<path d="M30 140 H370 L376 190 H24 Z" fill="#ec5b56" {LINE}/>'
              + "".join(f'<path d="M{x} 140 H{x + 28} L{x + 30} 190 H{x - 2} Z" fill="#ffffff"/>' for x in range(58, 360, 56))
              + f'<path d="M30 140 H370 L376 190 H24 Z" fill="none" {LINE}/>'
              + "".join(f'<path d="M{x} 190 q14 20 28 0" fill="{c}" {THIN}/>'
                        for x, c in zip(range(24, 370, 28), ["#ec5b56", "#ffffff"] * 7)))
    win = (f'<rect x="64" y="214" width="190" height="124" rx="8" fill="#dff1fb" {LINE}/>'
           f'<rect x="64" y="300" width="190" height="38" rx="4" fill="#f2a33a" {THIN}/>')
    burger = (f'<path d="M86 290 Q86 252 120 252 Q154 252 154 290 Z" fill="#f2a33a" {THIN}/>'
              '<rect x="84" y="288" width="72" height="6" rx="3" fill="#7cc36c"/>'
              f'<rect x="86" y="292" width="68" height="10" rx="4" fill="#8a5a3c" {THIN}/>')
    fries = (''.join(f'<rect x="{x}" y="{y}" width="8" height="40" rx="3" fill="#ffd36b" stroke="{INK}" stroke-width="2"/>'
                     for x, y in [(170, 246), (180, 240), (190, 244), (200, 242)])
             + f'<path d="M166 268 H214 L208 302 H172 Z" fill="#ec5b56" {THIN}/>'
             '<path d="M182 280 q8 8 16 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>')
    drink = (f'<path d="M222 252 H248 L244 302 H226 Z" fill="#ffffff" {THIN}/>'
             f'<rect x="220" y="246" width="30" height="8" rx="3" fill="#ec5b56" {THIN}/>'
             '<path d="M238 248 L246 226" stroke="#e8504a" stroke-width="4" stroke-linecap="round"/>')
    door = (f'<rect x="272" y="214" width="66" height="142" rx="6" fill="#ffd36b" {LINE}/>'
            f'<rect x="282" y="226" width="46" height="70" rx="4" fill="#dff1fb" {THIN}/>'
            '<circle cx="326" cy="310" r="5" fill="#8a5a3c"/>')
    return shadow(200, 360, 175, 8) + bld + win + burger + fries + drink + door + awning + sign + sparkle(330, 70, 0.8) + sparkle(64, 90, 0.6, "#f48f9b")


def courtyard_house():
    """四合院: a traditional courtyard house: four grey-roofed halls closed around a square yard with a tree."""
    def roof_h(x, y, w, h):
        return (f'<path d="M{x} {y + h} Q{x + 10} {y + h * 0.4} {x + 26} {y} H{x + w - 26} Q{x + w - 10} {y + h * 0.4} {x + w} {y + h} Z" fill="#8f97a8" {LINE}/>'
                + "".join(f'<path d="M{xx} {y + 4} V{y + h - 2}" stroke="#6f7686" stroke-width="3"/>' for xx in range(int(x + 30), int(x + w - 26), 14))
                + f'<path d="M{x + 20} {y} H{x + w - 20}" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>')

    def wall(x, y, w, h, doors=3):
        out = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#f6ead8" {LINE}/>'
        for i in range(doors):
            dx = x + (i + 0.5) * w / doors - 14
            out += f'<rect x="{dx}" y="{y + 8}" width="28" height="{h - 8}" fill="#d9534f" {THIN}/>'
            out += f'<path d="M{dx + 6} {y + 16} h16 M{dx + 6} {y + 24} h16" stroke="#f6c453" stroke-width="3"/>'
        return out
    yard = f'<path d="M110 150 H290 L320 300 H80 Z" fill="#efe2c8" {LINE}/>' + \
        '<path d="M98 225 H302 M200 150 V300" stroke="#e0cfae" stroke-width="4"/>'
    back = wall(110, 110, 180, 44) + roof_h(84, 60, 232, 52)
    left = (f'<path d="M110 150 L80 300 L40 300 L70 150 Z" fill="#f6ead8" {LINE}/>'
            f'<path d="M70 140 L40 310 L14 310 L46 140 Z" fill="#8f97a8" {LINE}/>'
            + "".join(f'<path d="M{70 - i * 5.5} {140 + i * 30} l-24 0" stroke="#6f7686" stroke-width="3"/>' for i in range(1, 6))
            + f'<path d="M100 200 L92 240 L80 240 L88 200 Z M90 250 L84 280 L72 280 L78 250 Z" fill="#d9534f" {THIN}/>')
    right = (f'<path d="M290 150 L320 300 L360 300 L330 150 Z" fill="#f6ead8" {LINE}/>'
             f'<path d="M330 140 L360 310 L386 310 L354 140 Z" fill="#8f97a8" {LINE}/>'
             + "".join(f'<path d="M{330 + i * 5.5} {140 + i * 30} l24 0" stroke="#6f7686" stroke-width="3"/>' for i in range(1, 6))
             + f'<path d="M300 200 L308 240 L320 240 L312 200 Z M310 250 L316 280 L328 280 L322 250 Z" fill="#d9534f" {THIN}/>')
    front = (f'<rect x="20" y="300" width="360" height="50" fill="#d8d2c8" {LINE}/>'
             + "".join(f'<path d="M{x} 300 V350" stroke="#c4bbb0" stroke-width="3"/>' for x in range(50, 380, 30))
             + f'<path d="M10 300 H390 L380 284 H20 Z" fill="#8f97a8" {LINE}/>'
             f'<rect x="166" y="296" width="68" height="62" rx="4" fill="#d9534f" {LINE}/>'
             f'<path d="M150 296 H250 L240 274 H160 Z" fill="#8f97a8" {LINE}/>'
             '<path d="M200 300 V358" stroke="#8a6a55" stroke-width="4"/>'
             '<circle cx="190" cy="330" r="4" fill="#f6c453"/><circle cx="210" cy="330" r="4" fill="#f6c453"/>')
    tree = (f'<rect x="194" y="212" width="14" height="52" rx="4" fill="#9b6a44" {THIN}/>'
            f'<circle cx="200" cy="198" r="40" fill="#7cc36c" {LINE}/>'
            '<circle cx="186" cy="186" r="10" fill="#a8d88a"/>')
    return shadow(200, 362, 180, 8) + yard + back + left + right + tree + front + sparkle(350, 52, 0.8) + sparkle(46, 60, 0.6, "#8fc3ea")


def pine_needles():
    """松針: close-up of a pine twig with tufts of long thin needles, and a few fallen needle pairs."""
    twig = tube("M30 300 C120 250 220 200 370 110", "#9b6a44", 16)
    tufts = []
    for (x, y, base_ang, n, ln) in [(90, 268, -110, 13, 110), (170, 226, -100, 14, 120), (250, 184, -90, 14, 120),
                                    (330, 136, -70, 12, 100), (140, 246, 60, 9, 90), (230, 196, 70, 10, 90), (300, 154, 80, 8, 80)]:
        for i in range(n):
            a = math.radians(base_ang + (i - (n - 1) / 2) * 9)
            ex, ey = x + ln * math.cos(a), y + ln * math.sin(a)
            mx, my = x + ln * 0.5 * math.cos(a + 0.1), y + ln * 0.5 * math.sin(a + 0.1)
            col = "#5fae62" if i % 2 else "#7cc36c"
            tufts.append((f"M{x} {y} Q{mx:.1f} {my:.1f} {ex:.1f} {ey:.1f}", col))
    needles = "".join(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>' for d, _ in tufts) + \
        "".join(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="4" stroke-linecap="round"/>' for d, c in tufts)
    sheaths = "".join(f'<circle cx="{x}" cy="{y}" r="9" fill="#b07a4c" {THIN}/>' for x, y in [(90, 268), (170, 226), (250, 184), (330, 136), (140, 246), (230, 196), (300, 154)])
    fallen = "".join(
        f'<g transform="translate({x},{y}) rotate({a})">'
        f'<path d="M0 0 L-12 -60 M0 0 L12 -60" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
        '<path d="M0 0 L-12 -60 M0 0 L12 -60" fill="none" stroke="#a8c86a" stroke-width="4" stroke-linecap="round"/>'
        '<circle r="5" fill="#b07a4c"/></g>' for x, y, a in [(250, 364, 70), (320, 340, -60)])
    dew = '<path d="M196 82 q-10 14 0 22 q10 -8 0 -22 Z" fill="#cfeaf8" stroke="#8fc3ea" stroke-width="3"/>'
    return shadow(220, 368, 120, 7) + '<g transform="translate(24,26) scale(0.88)">' + twig + needles + sheaths + '</g>' + fallen + dew + sparkle(60, 80, 0.8) + sparkle(370, 260, 0.6, "#8fc3ea")


# ---------- ㄧ ----------

def one():
    """一: a big puffy numeral 1 with a foot, and one red apple beside it."""
    d = "M140 116 L206 70 V300 M146 304 H246"
    num = (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="62" stroke-linecap="round" stroke-linejoin="round"/>'
           f'<path d="{d}" fill="none" stroke="#f48f9b" stroke-width="52" stroke-linecap="round" stroke-linejoin="round"/>'
           '<path d="M194 104 V220" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".7"/>')
    apple = (f'<path d="M318 248 C300 226 262 232 262 270 C262 306 290 330 318 318 C346 330 374 306 374 270 C374 232 336 226 318 248 Z" fill="#ec5b56" {LINE}/>'
             f'<path d="M318 246 q-2 -18 8 -28" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
             f'<path d="M324 230 q20 -20 38 -8 q-16 18 -38 8 Z" fill="#8fd07d" {THIN}/>'
             '<path d="M280 262 q4 -14 16 -18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>')
    return shadow(220, 346, 150, 9) + num + apple + sparkle(320, 80, 0.8) + sparkle(76, 250, 0.6, "#8fc3ea")


def doctor():
    """醫生: a friendly doctor in a white coat with a head mirror and a stethoscope round the neck."""
    neck = f'<rect x="176" y="236" width="48" height="48" rx="12" fill="{SKIN}" {LINE}/>'
    shirt = body_top(200, 272, 130, "#ffffff")
    inner = f'<path d="M168 276 L200 330 L232 276 Z" fill="#8fc3ea" {THIN}/>'
    lapels = (f'<path d="M160 272 L200 340 L178 378 L136 378 L150 300 Z" fill="#f4f1ec" {THIN}/>'
              f'<path d="M240 272 L200 340 L222 378 L264 378 L250 300 Z" fill="#f4f1ec" {THIN}/>')
    pocket = (f'<rect x="96" y="320" width="50" height="40" rx="6" fill="#ffffff" {THIN}/>'
              '<path d="M112 312 v18 M124 310 v20" stroke="#ec5b56" stroke-width="6" stroke-linecap="round"/>'
              '<path d="M114 344 h16 M122 336 v16" stroke="#ec5b56" stroke-width="5" stroke-linecap="round"/>')
    head = person_head(200, 164, 72, "#3d2b22")
    steth = (f'<path d="M160 254 C150 300 170 340 206 344 C240 346 254 316 252 280" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
             '<path d="M160 254 C150 300 170 340 206 344 C240 346 254 316 252 280" fill="none" stroke="#5b7bd5" stroke-width="6" stroke-linecap="round"/>'
             f'<path d="M160 254 Q166 236 184 232 M252 280 Q252 244 226 236" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
             '<path d="M160 254 Q166 236 184 232 M252 280 Q252 244 226 236" fill="none" stroke="#c9ccd6" stroke-width="5" stroke-linecap="round"/>'
             f'<path d="M206 344 V352" stroke="{INK}" stroke-width="8"/>'
             f'<circle cx="206" cy="362" r="16" fill="#c9ccd6" {LINE}/><circle cx="206" cy="362" r="7" fill="#9aa0ad"/>')
    mirror = (f'<path d="M132 118 Q200 92 268 118" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
              '<path d="M132 118 Q200 92 268 118" fill="none" stroke="#5f6475" stroke-width="6" stroke-linecap="round"/>'
              f'<circle cx="200" cy="96" r="26" fill="#dfe3ea" {LINE}/><circle cx="200" cy="96" r="8" fill="#5f6475"/>'
              '<path d="M184 86 q6 -8 14 -10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    return (shadow(200, 380, 140, 8) + neck + shirt + inner + lapels + pocket + head
            + face(200, 178, 1.0) + mirror + steth + sparkle(330, 80, 0.8) + sparkle(64, 100, 0.6, "#8fc3ea"))


def squid():
    """魷魚: a long squid with a pointed mantle and triangle fins on top, big eyes, short arms and two long tentacles."""
    col, dark = "#f7b99a", "#e88f6e"
    fins = f'<path d="M200 34 L110 120 Q150 132 182 118 Z M200 34 L290 120 Q250 132 218 118 Z" fill="{dark}" {LINE}/>'
    mantle = f'<path d="M200 30 C240 70 256 150 252 236 Q200 254 148 236 C144 150 160 70 200 30 Z" fill="{col}" {LINE}/>'
    spots = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{dark}" opacity=".7"/>' for x, y, r in
                    [(186, 90, 6), (214, 112, 5), (176, 140, 7), (222, 158, 6), (196, 186, 5), (170, 204, 4), (232, 206, 5)])
    shine = '<path d="M176 70 Q166 120 166 170" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".55"/>'

    def arm(x, bend):
        return tube(f"M{x} 270 q{bend} 40 {bend * 0.3} 80", col, 14)
    arms = "".join(arm(x, b) for x, b in [(158, -22), (176, -12), (192, -4), (208, 4), (224, 12), (242, 22)])
    tent = (tube("M170 270 C130 320 80 300 70 350", col, 10) + tube("M230 270 C270 320 320 300 330 350", col, 10)
            + f'<ellipse cx="66" cy="352" rx="14" ry="20" fill="{col}" {LINE}/><ellipse cx="334" cy="352" rx="14" ry="20" fill="{col}" {LINE}/>')
    head = f'<path d="M150 232 Q200 252 250 232 L256 270 Q200 290 144 270 Z" fill="{col}" {LINE}/>'
    eyes = "".join(f'<circle cx="{x}" cy="252" r="15" fill="#ffffff" {THIN}/><circle cx="{x}" cy="254" r="9" fill="{EYE}"/><circle cx="{x + 3}" cy="250" r="3" fill="#fff"/>'
                   for x in (176, 224))
    blush = f'<ellipse cx="158" cy="270" rx="9" ry="5" fill="{BLUSH}"/><ellipse cx="242" cy="270" rx="9" ry="5" fill="{BLUSH}"/>'
    return shadow(200, 372, 140, 8) + tent + arms + mantle + spots + shine + fins + head + eyes + blush + sparkle(340, 60, 0.8) + sparkle(60, 80, 0.6, "#8fc3ea")


def music_box():
    """音樂盒: an open music box with a tiny ballerina twirling on top, a winding key and music notes."""
    lid = (f'<path d="M80 74 H320 L304 176 H96 Z" fill="#f9b7c6" {LINE}/>'
           f'<path d="M104 92 H296 L284 164 H116 Z" fill="#dff1fb" {THIN}/>'
           '<path d="M130 110 l20 -10 M136 130 l34 -18" stroke="#fff" stroke-width="6" stroke-linecap="round"/>')
    box = (f'<path d="M70 236 H330 V340 Q330 352 318 352 H82 Q70 352 70 340 Z" fill="#f48f9b" {LINE}/>'
           f'<path d="M70 236 L96 176 H304 L330 236 Z" fill="#c94f74" {LINE}/>'
           '<path d="M70 272 H330" stroke="#f6c453" stroke-width="7"/>'
           f'<path d="M70 236 H330 V340 Q330 352 318 352 H82 Q70 352 70 340 Z" fill="none" {LINE}/>'
           + "".join(f'<circle cx="{x}" cy="312" r="10" fill="#fde0e6" {THIN}/>' for x in (130, 200, 270)))
    key = (f'<rect x="330" y="282" width="18" height="10" fill="#f6c453" {THIN}/>'
           f'<path d="M346 266 q22 -10 22 20 q0 30 -22 20 Z" fill="#f6c453" {THIN}/>')
    base = f'<ellipse cx="200" cy="210" rx="36" ry="10" fill="#f6c453" {THIN}/>' + f'<rect x="196" y="186" width="8" height="24" fill="#c9ccd6" {THIN}/>'
    dancer = (tube("M200 186 L196 140", SKIN, 7) + tube("M202 150 L232 124", SKIN, 6)
              + f'<path d="M168 132 Q200 112 232 132 Q200 150 168 132 Z" fill="#fde0e6" {THIN}/>'
              f'<path d="M190 106 Q200 100 210 106 L206 134 H194 Z" fill="#f9b7c6" {THIN}/>'
              + tube("M192 108 Q170 88 176 64", SKIN, 6) + tube("M208 108 Q230 88 224 64", SKIN, 6)
              + f'<circle cx="200" cy="88" r="14" fill="{SKIN}" {THIN}/>'
              f'<path d="M186 84 Q200 66 214 84 Q206 76 200 78 Q194 76 186 84 Z" fill="#8a5a3c"/><circle cx="200" cy="70" r="7" fill="#8a5a3c"/>'
              f'<circle cx="195" cy="90" r="2" fill="{EYE}"/><circle cx="205" cy="90" r="2" fill="{EYE}"/>')
    notes = (f'<path d="M50 150 v-46 l26 -8 v40" fill="none" stroke="#a77fd1" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
             '<ellipse cx="42" cy="152" rx="11" ry="8" fill="#a77fd1"/><ellipse cx="68" cy="138" rx="11" ry="8" fill="#a77fd1"/>'
             '<path d="M352 110 v-40" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/><ellipse cx="344" cy="112" rx="11" ry="8" fill="#8fc3ea"/>'
             '<path d="M352 70 q12 4 14 16" fill="none" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round"/>'
             '<path d="M300 34 v-24" stroke="#f6a623" stroke-width="5" stroke-linecap="round"/><ellipse cx="294" cy="36" rx="8" ry="6" fill="#f6a623"/>')
    return shadow(200, 360, 150, 8) + lid + box + key + base + dancer + notes + sparkle(140, 40, 0.6) + sparkle(260, 200, 0.5, "#fff")


def toothpick():
    """牙籤: fruit pieces on a plate, each with a toothpick stuck in, and a little holder full of toothpicks."""
    def pick(x1, y1, x2, y2):
        return (f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
                f'<path d="M{x1} {y1} L{x2} {y2}" stroke="#f1d7a6" stroke-width="4.5" stroke-linecap="round"/>')
    holder_picks = "".join(pick(x, 160, x + dx, 46) for x, dx in [(70, -16), (84, -6), (98, 2), (112, 10), (126, 18), (92, -2), (106, 6)])
    holder = (f'<path d="M56 150 H140 L132 250 Q98 262 64 250 Z" fill="#8fc3ea" {LINE}/>'
              f'<ellipse cx="98" cy="150" rx="42" ry="12" fill="#bfe0f6" {LINE}/>'
              '<path d="M72 180 v50" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>')
    plate = (f'<ellipse cx="236" cy="300" rx="150" ry="54" fill="#ffffff" {LINE}/>'
             '<ellipse cx="236" cy="300" rx="116" ry="36" fill="none" stroke="#e6ddd0" stroke-width="5"/>')
    melon = (f'<path d="M150 296 L156 256 L200 250 L204 290 Z" fill="#a8d88a" {THIN}/>'
             f'<path d="M150 296 L204 290 L216 306 L162 314 Z" fill="#8fc36c" {THIN}/>'
             f'<path d="M204 290 L200 250 L212 264 L216 306 Z" fill="#7cb35c" {THIN}/>')
    water = (f'<path d="M232 300 L300 300 L266 246 Z" fill="#f2737a" {THIN}/>'
             f'<path d="M232 300 L300 300 L298 312 L234 312 Z" fill="#7cc36c" {THIN}/>'
             '<path d="M254 288 l3 -6 M272 284 l3 -6 M262 270 l3 -6" stroke="#3d2b22" stroke-width="4" stroke-linecap="round"/>')
    apple = (f'<path d="M300 312 Q306 270 350 274 Q360 304 340 320 Z" fill="#fff4c7" {THIN}/>'
             '<path d="M300 312 Q306 270 350 274" fill="none" stroke="#e8504a" stroke-width="6" stroke-linecap="round"/>')
    picks = pick(178, 272, 196, 176) + pick(266, 270, 270, 168) + pick(328, 290, 350, 196)
    return (shadow(236, 352, 150, 7) + holder_picks + holder + plate + melon + water + apple + picks
            + face(98, 214, 0.6) + sparkle(330, 80, 0.8) + sparkle(370, 160, 0.5, "#f48f9b"))


def dumbbell():
    """啞鈴: a pair of dumbbells with round weight plates on a ridged handle."""
    def bell(x, y, ang, col, light):
        plate = lambda px: (f'<rect x="{px - 18}" y="-58" width="36" height="116" rx="14" fill="{col}" {LINE}/>'
                            f'<path d="M{px - 6} -42 v40" stroke="{light}" stroke-width="6" stroke-linecap="round"/>')
        small = lambda px: f'<rect x="{px - 11}" y="-42" width="22" height="84" rx="9" fill="{col}" {LINE}/>'
        return (f'<g transform="translate({x},{y}) rotate({ang})">'
                f'<rect x="-120" y="-12" width="240" height="24" rx="10" fill="#c9ccd6" {LINE}/>'
                + "".join(f'<path d="M{xx} -10 v20" stroke="#9aa0ad" stroke-width="4"/>' for xx in range(-40, 44, 12))
                + small(-90) + plate(-62) + small(90) + plate(62)
                + '</g>')
    return (shadow(200, 352, 160, 10) + bell(200, 150, -14, "#8fc3ea", "#d8eefc") + bell(200, 282, 8, "#f48f9b", "#fde0e6")
            + sparkle(340, 60, 0.8) + sparkle(60, 230, 0.6))


def cherry_blossom():
    """櫻花: soft pink cherry blossoms with notched petals on a dark twig, petals drifting down."""
    twig = tube("M20 90 C100 120 160 160 220 170 M150 150 C190 120 250 90 300 40", "#6b4a3a", 12)

    def flower(cx, cy, s, rot=0, col="#fbd0dc", edge="#f48fb0"):
        petal = 'M0 0 C-34 -24 -46 -78 -22 -98 L0 -84 L22 -98 C46 -78 34 -24 0 0 Z'
        out = [f'<g transform="translate({cx},{cy}) rotate({rot}) scale({s})">']
        for a in range(0, 360, 72):
            out.append(f'<path transform="rotate({a})" d="{petal}" fill="{col}" {LINE}/>'
                       f'<path transform="rotate({a})" d="M0 -12 L0 -50" stroke="{edge}" stroke-width="4" stroke-linecap="round"/>')
        out.append('<circle r="20" fill="#f48fb0"/>')
        for a in range(0, 360, 40):
            r = math.radians(a)
            out.append(f'<path d="M0 0 L{30 * math.cos(r):.1f} {30 * math.sin(r):.1f}" stroke="#e8708a" stroke-width="3"/>'
                       f'<circle cx="{30 * math.cos(r):.1f}" cy="{30 * math.sin(r):.1f}" r="4.5" fill="#f6c453"/>')
        out.append('</g>')
        return "".join(out)

    def fall(x, y, a, s=0.5):
        return (f'<path transform="translate({x},{y}) rotate({a}) scale({s})" d="M0 0 C-34 -24 -46 -78 -22 -98 L0 -84 L22 -98 C46 -78 34 -24 0 0 Z" '
                f'fill="#fbd0dc" {LINE}/>')
    flowers = flower(110, 300, 0.62, 20, "#fde3ea") + flower(300, 210, 0.7, -12) + flower(196, 230, 1.12, 8)
    buds = (f'<path d="M300 40 q20 -10 30 6 q-6 20 -30 -6 Z" fill="#f9b7c6" {THIN}/>'
            f'<path d="M60 104 q-4 -24 14 -28 q10 18 -14 28 Z" fill="#f9b7c6" {THIN}/>')
    falling = fall(340, 330, 140) + fall(60, 200, -40) + fall(290, 370, 60, 0.4) + fall(30, 360, 20, 0.4)
    return twig + buds + flowers + falling + face(196, 224, 0.8) + sparkle(350, 110, 0.7, "#f9b7c6") + sparkle(60, 40, 0.6)


def printer():
    """印表機: an office printer with paper in the back tray and a printed picture sliding out the front."""
    tray = (f'<path d="M120 40 H280 L296 140 H104 Z" fill="#ffffff" {LINE}/>'
            '<path d="M136 64 h110 M140 84 h90 M144 104 h120" stroke="#e1e6ee" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M94 110 H306 L312 150 H88 Z" fill="#c9ccd6" {LINE}/>')
    body = (f'<rect x="50" y="140" width="300" height="140" rx="22" fill="#e9edf3" {LINE}/>'
            f'<rect x="50" y="250" width="300" height="40" rx="12" fill="#c9ccd6" {LINE}/>'
            f'<rect x="96" y="232" width="208" height="16" rx="6" fill="#4a4f5e" {THIN}/>'
            f'<rect x="250" y="162" width="78" height="36" rx="8" fill="#4a4f5e" {THIN}/>'
            '<rect x="260" y="170" width="40" height="20" rx="3" fill="#8fd0c4"/>'
            '<circle cx="312" cy="180" r="6" fill="#7cc36c"/>'
            '<path d="M70 162 q30 -8 60 -6" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>')
    paper = (f'<path d="M110 240 H290 L310 368 H90 Z" fill="#ffffff" {LINE}/>'
             f'<circle cx="250" cy="282" r="16" fill="#ffd36b" {THIN}/>'
             f'<path d="M112 350 L160 290 L196 330 L222 304 L288 350 Z" fill="#a8d88a" {THIN}/>'
             f'<path d="M130 268 q14 -10 28 0 q14 -10 28 0" fill="none" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round"/>')
    arrows = '<path d="M30 300 v40 M20 328 l10 12 l10 -12 M370 300 v40 M360 328 l10 12 l10 -12" fill="none" stroke="#f6a623" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    return shadow(200, 372, 170, 8) + tray + body + paper + face(200, 196, 0.8) + arrows + sparkle(350, 60, 0.8)


def post_office():
    """郵局: a post office building with a green sign showing a white envelope, a green-and-red post box in front."""
    bld = (f'<rect x="40" y="120" width="320" height="236" rx="6" fill="#fff4e6" {LINE}/>'
           f'<path d="M24 128 L200 50 L376 128 Z" fill="#7cc36c" {LINE}/>'
           '<path d="M70 120 L200 64 L330 120" fill="none" stroke="#a8d88a" stroke-width="6"/>')
    sign = (f'<rect x="96" y="138" width="208" height="62" rx="10" fill="#3c9a5f" {LINE}/>'
            f'<rect x="168" y="148" width="64" height="42" rx="5" fill="#ffffff" {THIN}/>'
            '<path d="M170 152 L200 174 L230 152" fill="none" stroke="#3c9a5f" stroke-width="5" stroke-linejoin="round"/>'
            '<path d="M112 160 h40 M112 176 h30 M248 160 h40 M258 176 h30" stroke="#a8e0bd" stroke-width="5" stroke-linecap="round"/>')
    door = (f'<rect x="162" y="244" width="76" height="112" rx="6" fill="#8fc3ea" {LINE}/>'
            '<path d="M200 244 V356" stroke="#8a6a55" stroke-width="4"/>')
    wins = "".join(f'<rect x="{x}" y="226" width="64" height="58" rx="6" fill="#dff1fb" {THIN}/>'
                   f'<path d="M{x + 32} 226 v58 M{x} 255 h64" stroke="#c9b8a6" stroke-width="3"/>' for x in (68, 268))
    env = (f'<g transform="translate(76,300) rotate(-8)"><rect width="56" height="38" rx="4" fill="#ffffff" {THIN}/>'
           '<path d="M2 3 L28 22 L54 3" fill="none" stroke="#8a6a55" stroke-width="3"/>'
           '<rect x="40" y="6" width="10" height="10" fill="#ec5b56"/></g>')
    box = (f'<rect x="300" y="276" width="40" height="80" rx="6" fill="#3c9a5f" {LINE}/>'
           f'<rect x="340" y="276" width="40" height="80" rx="6" fill="#e8504a" {LINE}/>'
           f'<path d="M300 288 Q340 252 380 288" fill="#3c9a5f" {THIN}/>'
           '<rect x="308" y="296" width="24" height="6" rx="3" fill="#2b5a3b"/><rect x="348" y="296" width="24" height="6" rx="3" fill="#a8322e"/>')
    return shadow(200, 360, 180, 8) + bld + sign + wins + door + env + box + sparkle(46, 60, 0.8) + sparkle(350, 60, 0.6, "#8fc3ea")


def baseball_cap():
    """鴨舌帽: a baseball cap seen from the side, its long front brim sticking out, a button on top."""
    col, dark = "#ec5b56", "#c94640"
    brim = (f'<path d="M168 236 C120 230 60 244 30 274 C60 296 140 296 214 268 Z" fill="{dark}" {LINE}/>'
            '<path d="M60 270 C100 256 150 252 196 256" fill="none" stroke="#e8807a" stroke-width="6" stroke-linecap="round"/>')
    crown = (f'<path d="M140 250 C130 150 190 96 260 100 C330 106 372 170 362 264 C300 284 200 280 140 250 Z" fill="{col}" {LINE}/>'
             f'<path d="M252 100 C230 150 226 210 238 276" fill="none" stroke="{dark}" stroke-width="4"/>'
             f'<path d="M266 102 C300 150 316 210 310 278" fill="none" stroke="{dark}" stroke-width="4"/>'
             '<path d="M170 196 C180 150 210 124 244 116" fill="none" stroke="#f48f8a" stroke-width="10" stroke-linecap="round"/>')
    band = f'<path d="M140 250 C200 280 300 284 362 264 L362 280 C300 300 196 296 140 266 Z" fill="{dark}" {THIN}/>'
    button = f'<ellipse cx="262" cy="100" rx="18" ry="9" fill="{dark}" {THIN}/>'
    holes = '<circle cx="330" cy="170" r="5" fill="#a8322e"/><circle cx="200" cy="150" r="5" fill="#a8322e"/>'
    star = f'<path d="M190 200 l8 16 l18 2 l-13 12 l4 18 l-17 -9 l-17 9 l4 -18 l-13 -12 l18 -2 Z" fill="#ffffff" {THIN}/>'
    return shadow(200, 306, 170, 12) + crown + band + brim + button + holes + star + sparkle(70, 120, 0.9) + sparkle(352, 60, 0.6, "#8fc3ea")


def wardrobe():
    """衣櫃: a tall wardrobe with both doors swung open, clothes hanging on a rail inside and drawers below."""
    cab = (f'<rect x="96" y="40" width="208" height="300" rx="10" fill="#c98f5e" {LINE}/>'
           f'<rect x="110" y="56" width="180" height="200" rx="4" fill="#f6ead8" {THIN}/>'
           f'<path d="M110 76 H290" stroke="#9aa0ad" stroke-width="7" stroke-linecap="round"/>'
           f'<rect x="110" y="266" width="180" height="32" rx="4" fill="#d9a877" {THIN}/><rect x="110" y="302" width="180" height="32" rx="4" fill="#d9a877" {THIN}/>'
           '<rect x="186" y="278" width="28" height="8" rx="4" fill="#8a5a3c"/><rect x="186" y="314" width="28" height="8" rx="4" fill="#8a5a3c"/>'
           f'<rect x="108" y="338" width="20" height="22" rx="4" fill="#9b6a44" {THIN}/><rect x="272" y="338" width="20" height="22" rx="4" fill="#9b6a44" {THIN}/>')
    doors = (f'<path d="M96 44 L30 70 V330 L96 340 Z" fill="#d9a877" {LINE}/>'
             f'<path d="M86 64 L42 82 V312 L86 322 Z" fill="none" stroke="#c4935f" stroke-width="4"/>'
             '<circle cx="80" cy="196" r="6" fill="#8a5a3c"/>'
             f'<path d="M304 44 L370 70 V330 L304 340 Z" fill="#d9a877" {LINE}/>'
             f'<path d="M314 64 L358 82 V312 L314 322 Z" fill="none" stroke="#c4935f" stroke-width="4"/>'
             '<circle cx="320" cy="196" r="6" fill="#8a5a3c"/>'
             '<path d="M330 90 L346 96 V150 L330 146 Z" fill="#dff1fb" stroke="#c9b8a6" stroke-width="3"/>')

    def hook(x):
        return f'<path d="M{x} 76 q0 -10 8 -8 M{x} 76 v8" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>' \
               f'<path d="M{x - 24} 98 L{x} 84 L{x + 24} 98" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
    shirt = (hook(144) + f'<path d="M120 98 L168 98 L180 120 L168 126 V210 H120 V126 L108 120 Z" fill="#8fc3ea" {THIN}/>'
             '<path d="M144 98 v112" stroke="#6fa8d6" stroke-width="3"/>')
    dress = (hook(200) + f'<path d="M184 98 H216 L222 130 L246 230 H154 L178 130 Z" fill="#f9b7c6" {THIN}/>'
             '<path d="M180 130 H220" stroke="#e98aa0" stroke-width="5"/>')
    coat = (hook(256) + f'<path d="M232 98 L280 98 L290 124 V240 H222 V124 Z" fill="#f6c453" {THIN}/>'
            '<path d="M256 100 V240" stroke="#d9a336" stroke-width="3"/>'
            '<circle cx="264" cy="140" r="4" fill="#8a5a3c"/><circle cx="264" cy="170" r="4" fill="#8a5a3c"/><circle cx="264" cy="200" r="4" fill="#8a5a3c"/>')
    return shadow(200, 362, 175, 8) + doors + cab + coat + dress + shirt + sparkle(44, 40, 0.8) + sparkle(372, 30, 0.6, "#8fc3ea")


def _z(x, y, s, col="#8fc3ea"):
    d = f"M{x} {y} h{20 * s} l{-20 * s} {24 * s} h{20 * s}"
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{9 * s + 4}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{7 * s}" stroke-linecap="round" stroke-linejoin="round"/>')


def sleep_mask():
    """眼罩: a soft sleep mask with sewn-on sleepy closed eyes, its elastic strap, a moon and Zzz."""
    strap = (f'<path d="M50 190 C30 110 370 110 350 190" fill="none" stroke="{INK}" stroke-width="22"/>'
             '<path d="M50 190 C30 110 370 110 350 190" fill="none" stroke="#c9b8ea" stroke-width="14"/>')
    mask_d = ('M200 196 C180 170 120 150 76 168 C40 184 36 250 70 276 C110 304 170 296 200 268 '
              'C230 296 290 304 330 276 C364 250 360 184 324 168 C280 150 220 170 200 196 Z')
    mask = (f'<path d="{mask_d}" fill="#a993d6" {LINE}/>'
            '<path d="M200 206 C180 182 126 166 84 180 C56 192 52 244 78 264 C114 290 168 284 196 256" fill="none" stroke="#ffffff" stroke-width="4" stroke-dasharray="10 7" opacity=".8"/>'
            '<path d="M204 256 C232 284 286 290 322 264 C348 244 344 192 316 180 C274 166 220 182 200 206" fill="none" stroke="#ffffff" stroke-width="4" stroke-dasharray="10 7" opacity=".8"/>')
    eyes = "".join(f'<path d="M{x - 30} 224 Q{x} 252 {x + 30} 224" fill="none" stroke="#3d2b55" stroke-width="7" stroke-linecap="round"/>'
                   f'<path d="M{x - 22} 236 l-8 12 M{x} 242 v14 M{x + 22} 236 l8 12" stroke="#3d2b55" stroke-width="5" stroke-linecap="round"/>'
                   f'<ellipse cx="{x + (-1 if x < 200 else 1) * 12}" cy="268" rx="14" ry="8" fill="{BLUSH}" opacity=".85"/>'
                   for x in (126, 274))
    moon = '<path d="M86 50 a40 40 0 1 0 44 60 a32 32 0 1 1 -44 -60 Z" fill="#ffe08a" stroke="#8a6a55" stroke-width="3.5"/>'
    zz = _z(270, 40, 1.4) + _z(320, 86, 1.0) + _z(350, 120, 0.7)
    stars = sparkle(60, 340, 0.7) + sparkle(340, 330, 0.6, "#c9b8ea") + sparkle(200, 360, 0.5)
    return shadow(200, 318, 140, 10) + strap + mask + eyes + moon + zz + stars


def screen():
    """螢幕: a flat monitor on a stand, its screen glowing bright with light rays around it."""
    rays = "".join(f'<path d="M{200 + 150 * math.cos(math.radians(a)):.1f} {170 + 120 * math.sin(math.radians(a)):.1f} '
                   f'L{200 + 186 * math.cos(math.radians(a)):.1f} {170 + 150 * math.sin(math.radians(a)):.1f}" '
                   'stroke="#ffd36b" stroke-width="8" stroke-linecap="round"/>' for a in range(-180, 1, 30))
    glow = '<rect x="20" y="30" width="360" height="270" rx="40" fill="#fff3b8" opacity=".55"/>'
    frame = f'<rect x="44" y="60" width="312" height="214" rx="16" fill="#4a4f5e" {LINE}/>'
    scr = ('<defs><linearGradient id="scrglow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9f8ff"/>'
           '<stop offset="1" stop-color="#9fd8f6"/></linearGradient></defs>'
           f'<rect x="60" y="76" width="280" height="182" rx="8" fill="url(#scrglow)" {THIN}/>'
           '<path d="M74 92 L140 92 L80 170 Z" fill="#ffffff" opacity=".7"/>'
           '<path d="M150 92 L176 92 L92 200 L80 200 Z" fill="#ffffff" opacity=".5"/>')
    stand = (f'<path d="M176 274 H224 L234 330 H166 Z" fill="#9aa0ad" {LINE}/>'
             f'<rect x="120" y="326" width="160" height="22" rx="10" fill="#c9ccd6" {LINE}/>'
             '<circle cx="200" cy="266" r="4" fill="#7cc36c"/>')
    return glow + rays + shadow(200, 352, 120, 8) + stand + frame + scr + face(212, 168, 1.0) + sparkle(340, 50, 0.9, "#ffffff") + sparkle(60, 330, 0.6)


def floss():
    """牙線: a small dental floss box with its thin thread pulled out and slipped beside a happy tooth."""
    box = (f'<rect x="40" y="190" width="140" height="130" rx="34" fill="#ffffff" {LINE}/>'
           f'<path d="M40 224 Q40 190 74 190 H146 Q180 190 180 224 V236 H40 Z" fill="#7fd1c2" {LINE}/>'
           f'<rect x="150" y="196" width="22" height="12" rx="4" fill="#c9ccd6" {THIN}/>'
           '<path d="M56 250 v40" stroke="#eef6f4" stroke-width="6" stroke-linecap="round"/>')
    tooth = (f'<path d="M250 70 C220 60 196 82 200 120 C204 160 220 170 222 210 C224 250 232 296 252 296 C268 296 266 250 284 236 '
             f'C302 250 300 296 316 296 C336 296 344 250 346 210 C348 170 364 160 368 120 C372 82 348 60 318 70 C302 76 300 80 284 80 C268 80 266 76 250 70 Z" fill="#ffffff" {LINE}/>'
             '<path d="M222 96 q8 -20 28 -18" fill="none" stroke="#e1ecf6" stroke-width="8" stroke-linecap="round"/>')
    td = "M172 202 C220 170 240 120 286 92 C300 120 290 200 290 300 C292 330 300 350 330 360"
    thread = (f'<path d="{td}" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
              f'<path d="{td}" fill="none" stroke="#e6f5ff" stroke-width="3" stroke-linecap="round"/>')
    sparkles = sparkle(360, 330, 0.7, "#8fc3ea") + sparkle(196, 330, 0.6) + sparkle(380, 60, 0.6)
    return shadow(200, 340, 170, 9) + box + tooth + face(284, 158, 0.85) + thread + face(110, 274, 0.55) + sparkles


def wool():
    """羊毛: a big fluffy pile of white wool beside a freshly sheared little sheep."""
    pile = (f'<path d="M34 330 C14 300 30 260 64 262 C60 220 104 200 132 220 C150 180 210 186 216 226 C250 220 268 260 248 290 '
            f'C270 310 254 346 224 340 C200 360 160 352 150 340 C120 358 80 356 70 340 C50 350 30 344 34 330 Z" fill="#ffffff" {LINE}/>'
            '<path d="M70 300 q14 -14 30 -4 M130 260 q14 -14 30 -4 M170 310 q14 -14 30 -4 M96 330 q10 -10 22 -4 M200 270 q12 -12 26 -2" '
            'fill="none" stroke="#e4ddd3" stroke-width="5" stroke-linecap="round"/>')
    tufts = "".join(f'<path d="M{x} {y} q-10 -14 4 -20 q14 -4 14 12 q-4 14 -18 8 Z" fill="#ffffff" {THIN}/>' for x, y in [(240, 200), (78, 214)])
    legs = "".join(f'<rect x="{x}" y="300" width="14" height="44" rx="6" fill="#5a4436" {THIN}/>' for x in (262, 284, 322, 344))
    body = (f'<ellipse cx="306" cy="280" rx="64" ry="42" fill="#fde7dc" {LINE}/>'
            '<path d="M262 270 q10 -6 20 0 M290 262 q10 -6 20 0 M318 266 q10 -6 20 0 M280 292 q10 -6 20 0 M314 296 q10 -6 20 0" '
            'fill="none" stroke="#f1c9b8" stroke-width="4" stroke-linecap="round"/>')
    head = (f'<ellipse cx="270" cy="210" rx="36" ry="40" fill="#5a4436" {LINE}/>'
            f'<ellipse cx="232" cy="200" rx="18" ry="10" fill="#5a4436" {THIN} transform="rotate(-20 232 200)"/>'
            f'<ellipse cx="308" cy="200" rx="18" ry="10" fill="#5a4436" {THIN} transform="rotate(20 308 200)"/>'
            f'<path d="M248 180 q-8 -18 8 -22 q6 -14 18 -6 q14 -8 18 8 q12 6 2 20 Z" fill="#ffffff" {THIN}/>')
    fc = (f'<ellipse cx="258" cy="212" rx="5" ry="6" fill="#fff"/><ellipse cx="282" cy="212" rx="5" ry="6" fill="#fff"/>'
          '<circle cx="258" cy="213" r="3" fill="#2b2f3a"/><circle cx="282" cy="213" r="3" fill="#2b2f3a"/>'
          f'<ellipse cx="248" cy="228" rx="7" ry="4" fill="{BLUSH}"/><ellipse cx="292" cy="228" rx="7" ry="4" fill="{BLUSH}"/>'
          '<path d="M264 232 q6 6 12 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>')
    return (shadow(200, 350, 180, 9) + pile + tufts + legs + body + head + fc
            + face(140, 288, 0.7) + sparkle(330, 80, 0.8) + sparkle(60, 120, 0.6, "#8fc3ea") + sparkle(200, 120, 0.6))


def oil_lamp():
    """油燈: an old-fashioned oil lamp: a glass chimney over a small flame, a brass base holding oil, a wire handle."""
    glow = '<circle cx="200" cy="170" r="130" fill="#ffe9a8" opacity=".5"/><circle cx="200" cy="170" r="84" fill="#fff3c4" opacity=".6"/>'
    handle = f'<path d="M126 260 C110 120 150 50 200 50 C250 50 290 120 274 260" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>' \
             '<path d="M126 260 C110 120 150 50 200 50 C250 50 290 120 274 260" fill="none" stroke="#9aa0ad" stroke-width="5" stroke-linecap="round"/>'
    cap = f'<rect x="168" y="62" width="64" height="20" rx="6" fill="#d9a336" {LINE}/>'
    glass = (f'<path d="M176 80 H224 C224 120 262 140 262 196 C262 236 236 252 236 262 H164 C164 252 138 236 138 196 C138 140 176 120 176 80 Z" '
             f'fill="#e9f6ff" fill-opacity=".75" {LINE}/>'
             '<path d="M156 186 q2 -30 22 -46" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>')
    flame = (f'<path d="M200 140 C176 180 180 216 200 222 C220 216 224 180 200 140 Z" fill="#f6a623" {THIN}/>'
             '<path d="M200 168 C190 190 192 208 200 212 C208 208 210 190 200 168 Z" fill="#ffe08a"/>'
             f'<rect x="192" y="220" width="16" height="16" rx="3" fill="#f4ead8" {THIN}/>')
    base = (f'<path d="M150 258 H250 L262 272 H138 Z" fill="#d9a336" {LINE}/>'
            f'<path d="M140 272 H260 C290 286 296 328 260 340 H140 C104 328 110 286 140 272 Z" fill="#f2c14e" {LINE}/>'
            '<path d="M132 312 Q200 330 268 312 L262 336 Q200 344 138 336 Z" fill="#e8a33a" opacity=".7"/>'
            '<path d="M150 290 q20 -6 40 -4" fill="none" stroke="#fbe29a" stroke-width="7" stroke-linecap="round"/>'
            f'<rect x="120" y="338" width="160" height="20" rx="8" fill="#d9a336" {LINE}/>'
            f'<path d="M264 300 h22" stroke="{INK}" stroke-width="12" stroke-linecap="round"/><path d="M264 300 h22" stroke="#9aa0ad" stroke-width="6" stroke-linecap="round"/>')
    return glow + shadow(200, 362, 110, 8) + handle + base + glass + flame + cap + face(200, 306, 0.6) + sparkle(334, 100, 0.8) + sparkle(64, 300, 0.6)


def shampoo():
    """洗髮精: a pump bottle of shampoo with a hair picture on the label, foamy bubbles around it."""
    pump = (f'<rect x="186" y="78" width="28" height="44" rx="5" fill="#ffffff" {LINE}/>'
            f'<path d="M168 56 H246 Q256 56 256 66 V78 H168 Z" fill="#ffffff" {LINE}/>'
            f'<path d="M246 60 H290 Q300 60 300 70" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
            '<path d="M246 60 H290 Q300 60 300 70" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>'
            f'<rect x="170" y="118" width="60" height="20" rx="6" fill="#ffffff" {LINE}/>'
            '<path d="M300 78 q-8 12 0 18 q8 -6 0 -18 Z" fill="#c9b8ea"/>')
    bottle = (f'<path d="M148 150 Q148 134 166 134 H234 Q252 134 252 150 L270 340 Q270 360 250 360 H150 Q130 360 130 340 Z" fill="#c9b8ea" {LINE}/>'
              '<path d="M150 170 L140 330" stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity=".6"/>')
    label = (f'<rect x="156" y="196" width="88" height="110" rx="12" fill="#ffffff" {THIN}/>'
             f'<circle cx="200" cy="244" r="20" fill="{SKIN}" stroke="{INK}" stroke-width="2.5"/>'
             f'<path d="M176 250 C170 214 188 206 200 206 C214 206 232 214 224 250 C224 270 236 280 232 288 C220 284 222 262 218 236 C210 230 192 230 182 236 '
             f'C178 262 180 284 168 288 C164 280 176 270 176 250 Z" fill="#8a5a3c" stroke="{INK}" stroke-width="2.5"/>'
             '<path d="M180 292 q20 -6 40 0" fill="none" stroke="#a77fd1" stroke-width="5" stroke-linecap="round"/>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" fill-opacity=".85" {THIN}/>'
                      f'<path d="M{x - r * 0.5} {y - r * 0.2} q{r * 0.2} {-r * 0.4} {r * 0.5} {-r * 0.5}" fill="none" stroke="#c9e4f6" stroke-width="3" stroke-linecap="round"/>'
                      for x, y, r in [(92, 330, 30), (66, 290, 20), (100, 260, 14), (316, 330, 32), (344, 284, 20), (310, 250, 12), (80, 200, 10), (336, 200, 12)])
    return shadow(200, 362, 160, 9) + bottle + label + pump + bubbles + face(200, 170, 0.6) + sparkle(70, 80, 0.8) + sparkle(352, 120, 0.6, "#c9b8ea")


def theater():
    """戲院: a theatre stage with red velvet curtains drawn open, a spotlight, and rows of red seats in front."""
    back = f'<rect x="30" y="30" width="340" height="230" rx="10" fill="#4a3f5e" {LINE}/>'
    spot = '<path d="M200 30 L120 230 H280 Z" fill="#fff3c4" opacity=".55"/><ellipse cx="200" cy="230" rx="80" ry="16" fill="#fff3c4" opacity=".8"/>'
    floor = (f'<path d="M20 230 H380 L370 268 H30 Z" fill="#c98f5e" {LINE}/>'
             '<path d="M90 236 L84 262 M160 236 L158 262 M240 236 L242 262 M310 236 L316 262" stroke="#b37845" stroke-width="3"/>')
    curtain_l = (f'<path d="M30 30 H160 C150 90 120 150 92 170 C110 200 110 230 104 232 H30 Z" fill="#e8504a" {LINE}/>'
                 '<path d="M60 40 C64 120 60 190 56 228 M96 40 C100 100 100 140 92 170 M130 40 C126 80 116 120 104 150" fill="none" stroke="#c43a36" stroke-width="6" stroke-linecap="round"/>')
    curtain_r = (f'<path d="M370 30 H240 C250 90 280 150 308 170 C290 200 290 230 296 232 H370 Z" fill="#e8504a" {LINE}/>'
                 '<path d="M340 40 C336 120 340 190 344 228 M304 40 C300 100 300 140 308 170 M270 40 C274 80 284 120 296 150" fill="none" stroke="#c43a36" stroke-width="6" stroke-linecap="round"/>')
    ties = f'<circle cx="96" cy="172" r="10" fill="#f6c453" {THIN}/><circle cx="304" cy="172" r="10" fill="#f6c453" {THIN}/>'
    valance = (f'<path d="M24 24 H376 V58 ' + " ".join(f"Q{376 - 22 - i * 44} 86 {376 - 44 - i * 44} 58" for i in range(8)) + f' Z" fill="#c43a36" {LINE}/>'
               '<path d="M24 34 H376" stroke="#f6c453" stroke-width="6"/>')
    star = f'<path d="M200 168 l10 20 l22 3 l-16 15 l4 22 l-20 -11 l-20 11 l4 -22 l-16 -15 l22 -3 Z" fill="#ffd36b" {THIN}/>'

    def seat(x, y, s):
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<path d="M-26 40 V-10 Q-26 -30 0 -30 Q26 -30 26 -10 V40 Z" fill="#d9534f" {LINE}/>'
                '<path d="M-14 -14 v40" stroke="#ec7a76" stroke-width="6" stroke-linecap="round"/></g>')
    seats = "".join(seat(x, 310, 0.9) for x in range(66, 360, 54)) + "".join(seat(x, 362, 1.0) for x in range(40, 380, 64))
    return back + spot + floor + star + curtain_l + curtain_r + ties + valance + seats


def prince():
    """王子: a little prince with a small gold crown, a blue tunic with a sash, and a red cape with gold trim."""
    hair = "#6b4a3a"
    cape = (f'<path d="M150 186 Q100 260 84 350 Q200 368 316 350 Q300 260 250 186 Z" fill="#d9534f" {LINE}/>'
            '<path d="M96 344 Q200 360 304 344" fill="none" stroke="#f6c453" stroke-width="8"/>')
    legs = (f'<rect x="176" y="300" width="20" height="40" fill="#ffffff" {THIN}/><rect x="204" y="300" width="20" height="40" fill="#ffffff" {THIN}/>'
            f'<path d="M168 334 H198 V354 H162 Q160 340 168 334 Z" fill="#6b4a3a" {THIN}/><path d="M232 334 H202 V354 H238 Q240 340 232 334 Z" fill="#6b4a3a" {THIN}/>')
    arms = tube("M168 200 Q148 244 156 282", "#5b7bd5", 16) + tube("M232 200 Q252 244 244 282", "#5b7bd5", 16)
    hands = f'<circle cx="156" cy="288" r="11" fill="{SKIN}" {THIN}/><circle cx="244" cy="288" r="11" fill="{SKIN}" {THIN}/>'
    tunic = (f'<path d="M168 186 H232 L242 308 H158 Z" fill="#5b7bd5" {LINE}/>'
             f'<path d="M170 190 L234 290 L226 302 L166 204 Z" fill="#f6c453" {THIN}/>'
             f'<rect x="158" y="268" width="84" height="12" rx="4" fill="#8a5a3c" {THIN}/>'
             '<circle cx="200" cy="274" r="6" fill="#f6c453"/>')
    collar = f'<path d="M166 186 Q200 206 234 186 L232 176 H168 Z" fill="#ffffff" {THIN}/>'
    neck = f'<rect x="190" y="162" width="20" height="22" fill="{SKIN}" {THIN}/>'
    head = (f'<circle cx="200" cy="122" r="46" fill="{SKIN}" {LINE}/>'
            f'<path d="M154 122 Q152 74 200 72 Q248 74 246 122 Q236 100 220 98 Q200 108 176 96 Q160 104 154 122 Z" fill="{hair}" {THIN}/>')
    crown = (f'<path d="M172 82 L170 50 L186 64 L200 44 L214 64 L230 50 L228 82 Z" fill="#f6c453" {LINE}/>'
             '<circle cx="200" cy="70" r="5" fill="#5b7bd5"/>')
    sword = (f'<path d="M262 300 L320 170" stroke="{INK}" stroke-width="12" stroke-linecap="round"/><path d="M262 300 L320 170" stroke="#dfe3ea" stroke-width="6" stroke-linecap="round"/>'
             f'<path d="M244 292 L280 308" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><path d="M244 292 L280 308" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/>')
    return (shadow(200, 360, 120, 9) + cape + legs + sword + arms + tunic + collar + hands + neck + head
            + face(200, 128, 0.7) + crown + sparkle(320, 80, 0.8) + sparkle(80, 110, 0.7, "#8fc3ea"))
ART = {
    "porcelain": porcelain,
    "referee": referee,
    "bushes": bushes,
    "cocoon": cocoon,
    "brown-rice": brown_rice,
    "embroidery": embroidery,
    "napkin": napkin,
    "abacus": abacus,
    "tunnel": tunnel,
    "saxophone": saxophone,
    "green-beans": green_beans,
    "driver": driver,
    "mulberry": mulberry,
    "suona": suona,
    "water-truck": water_truck,
    "stopper": stopper,
    "cheeks": cheeks,
    "sour-plum": sour_plum,
    "elastic-band": elastic_band,
    "tripod": tripod,
    "hot-sour-soup": hot_sour_soup,
    "race": race,
    "fast-food": fast_food,
    "courtyard-house": courtyard_house,
    "pine-needles": pine_needles,
    "one": one,
    "doctor": doctor,
    "squid": squid,
    "music-box": music_box,
    "toothpick": toothpick,
    "dumbbell": dumbbell,
    "cherry-blossom": cherry_blossom,
    "printer": printer,
    "post-office": post_office,
    "baseball-cap": baseball_cap,
    "wardrobe": wardrobe,
    "sleep-mask": sleep_mask,
    "screen": screen,
    "floss": floss,
    "wool": wool,
    "oil-lamp": oil_lamp,
    "shampoo": shampoo,
    "theater": theater,
    "prince": prince,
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
