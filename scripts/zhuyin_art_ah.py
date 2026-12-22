#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part ah.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_ah.py                  # every picture in this part
    python3 scripts/zhuyin_art_ah.py shop-sign        # one picture
    python3 scripts/zhuyin_art_ah.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _outlined(d, color, width):
    """A thick brown-edged stroke: ink underneath, colour on top."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{width + 10}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>')


def _note(x, y, s=1.0, color="#8fc3ea"):
    """A small music note drawn as shapes."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<ellipse cx="0" cy="0" rx="11" ry="8" transform="rotate(-20)" fill="{color}" {THIN}/>'
            f'<path d="M9 -3 V-44 q14 6 18 20" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/></g>')


def _squiggle(x, y, w, color="#fff", width=6):
    """A wavy line that stands in for writing."""
    n = max(2, int(w // 16))
    step = w / n
    d = f"M{x} {y}" + "".join(f" q{step / 2} {-7 if i % 2 == 0 else 7} {step} 0" for i in range(n))
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round"/>'


def _gear(cx, cy, r_out, r_in, teeth, rot=0.0):
    """Path for a gear outline with square-ish teeth."""
    pts = []
    for i in range(teeth):
        a0 = rot + 2 * math.pi * i / teeth
        da = 2 * math.pi / teeth
        for frac, r in ((0.0, r_in), (0.12, r_out), (0.43, r_out), (0.55, r_in)):
            a = a0 + da * frac
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + " Z"


def _hanger(cx=200, top=40):
    """A wooden clothes hanger hook and bar; the shoulders sit at y = top + 60."""
    return (f'<path d="M{cx} {top + 30} q0 -16 -12 -22 q-14 -6 -4 -18 q12 -8 22 4" fill="none" stroke="#9aa3ad" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M{cx} {top + 30} L{cx - 120} {top + 66} M{cx} {top + 30} L{cx + 120} {top + 66}" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
            f'<path d="M{cx} {top + 30} L{cx - 120} {top + 66} M{cx} {top + 30} L{cx + 120} {top + 66}" stroke="#d9a877" stroke-width="8" stroke-linecap="round"/>')


# ---------- ㄓ ----------

def shop_sign():
    """招牌: a big red signboard with a steamed-bun picture above a little bun shop."""
    shop = (f'<rect x="70" y="196" width="260" height="160" fill="#fff4e0" {LINE}/>'
            f'<path d="M60 196 H340 L326 236 H74 Z" fill="#ffffff" {LINE}/>'
            + "".join(f'<path d="M{80 + i * 40} 196 h20 l-2 40 h-20 z" fill="#f48f9b"/>' for i in range(7))
            + f'<path d="M74 236 q16 14 32 0 q16 14 32 0 q16 14 32 0 q16 14 32 0 q16 14 32 0 q16 14 32 0 q16 14 32 0 q16 14 30 0" fill="#ffffff" {THIN}/>'
            f'<rect x="96" y="262" width="96" height="94" rx="4" fill="#c99a72" {THIN}/>'
            '<circle cx="178" cy="312" r="5" fill="#f6c453"/>'
            f'<rect x="214" y="262" width="94" height="62" rx="6" fill="#bfe6f7" {THIN}/>'
            f'<path d="M226 300 q12 -20 26 -8 q14 -16 28 0 l0 10 h-54 z" fill="#ffffff" {THIN}/>'
            f'<rect x="208" y="324" width="106" height="14" rx="4" fill="#d9a877" {THIN}/>')
    posts = (f'<rect x="110" y="168" width="14" height="30" fill="#9aa3ad" {THIN}/>'
             f'<rect x="276" y="168" width="14" height="30" fill="#9aa3ad" {THIN}/>')
    board = (f'<rect x="34" y="44" width="332" height="130" rx="18" fill="#e8504a" {LINE}/>'
             '<rect x="48" y="58" width="304" height="102" rx="10" fill="none" stroke="#f6c453" stroke-width="7"/>')
    bun = (f'<path d="M80 136 q-6 -52 50 -56 q56 4 50 56 z" fill="#fffaf0" {LINE}/>'
           f'<path d="M110 92 q20 -14 40 0" fill="none" {THIN}/>'
           f'<path d="M130 82 v14 M118 100 q12 8 24 0" fill="none" {THIN}/>'
           '<rect x="74" y="132" width="112" height="12" rx="6" fill="#f6c453" stroke="#8a6a55" stroke-width="3"/>')
    words = _squiggle(204, 92, 130, "#fff4c2", 9) + _squiggle(204, 128, 100, "#fff4c2", 9)
    lights = "".join(f'<circle cx="{x}" cy="44" r="7" fill="#f6c453" {THIN}/>' for x in (80, 140, 200, 260, 320))
    return (shadow(200, 358, 150, 9) + shop + posts + board + bun + words + lights
            + sparkle(36, 200, 0.7) + sparkle(368, 210, 0.7, "#8fc3ea"))


def cutting_board():
    """砧板: a rectangular wooden chopping board with a handle hole, carrot slices on it."""
    board = (f'<g transform="rotate(-8 200 220)">'
             f'<rect x="40" y="128" width="320" height="196" rx="26" fill="#c88f5a" {LINE}/>'
             f'<rect x="40" y="110" width="320" height="196" rx="26" fill="#e9be86" {LINE}/>'
             f'<circle cx="320" cy="150" r="14" fill="#fff8ef" {THIN}/>'
             '<path d="M70 170 q80 -14 160 0 M80 230 q90 -12 190 4 M70 270 q60 -10 120 0" fill="none" stroke="#d6a26c" stroke-width="4" stroke-linecap="round"/>'
             '</g>')
    carrot = (f'<g transform="translate(150,190) rotate(-18)">'
              f'<path d="M-90 -18 Q-100 0 -90 18 L40 10 Q52 0 40 -10 Z" fill="#f59a3c" {LINE}/>'
              '<path d="M-60 -10 h14 M-30 6 h14 M0 -6 h12" stroke="#d97a22" stroke-width="4" stroke-linecap="round"/>'
              f'<path d="M-92 -8 q-30 -30 -40 -10 q20 4 40 14 q-34 2 -36 22 q22 -8 38 -18" fill="#8fd07d" {THIN}/>'
              '</g>')
    slices = "".join(
        f'<ellipse cx="{x}" cy="{y}" rx="26" ry="22" fill="#f59a3c" {THIN}/>'
        f'<ellipse cx="{x}" cy="{y}" rx="12" ry="10" fill="#ffc27a"/>'
        f'<path d="M{x - 6} {y - 15} q-8 4 -10 10" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/>'
        for x, y in [(222, 228), (268, 206), (262, 256), (310, 238), (206, 278)])
    return shadow(200, 340, 160, 10) + board + carrot + slices + sparkle(60, 80, 0.8) + sparkle(350, 70, 0.6, "#f48f9b")


def pork_knuckle():
    """豬腳: a glossy braised pig's trotter with its split hoof, on rice with greens."""
    plate = (f'<ellipse cx="200" cy="270" rx="176" ry="86" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="270" rx="140" ry="62" fill="none" stroke="#bcd7f5" stroke-width="6"/>')
    rice = (f'<path d="M80 280 q-10 -60 70 -64 q60 -30 120 0 q60 6 54 62 q-110 30 -244 2 z" fill="#fffdf6" {THIN}/>'
            + "".join(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="4" fill="#ffffff" stroke="#e7dccb" stroke-width="2"/>'
                      for x, y in [(110, 262), (140, 244), (300, 252), (320, 270), (100, 280), (270, 236)]))
    greens = (f'<path d="M262 290 q30 -60 84 -40 q-20 50 -84 40 z" fill="#7cc36c" {THIN}/>'
              '<path d="M270 286 q30 -24 66 -30" stroke="#cfeab0" stroke-width="4" fill="none"/>')
    trotter = (f'<g transform="translate(180,196) rotate(-10)">'
               # meaty shank
               f'<path d="M-120 -8 Q-124 -66 -70 -70 Q-10 -74 50 -44 Q70 -34 74 -14 L74 22 Q50 48 -10 50 Q-112 54 -120 -8 Z" fill="#9b5a2e" {LINE}/>'
               # bone end
               f'<ellipse cx="-116" cy="-10" rx="18" ry="40" fill="#f3e2c4" {LINE}/>'
               '<ellipse cx="-116" cy="-10" rx="8" ry="18" fill="#e3c79a"/>'
               # two toes of the hoof with dark nails and a clear split
               f'<path d="M66 -36 Q110 -52 150 -40 Q176 -30 166 -10 Q150 0 110 -4 Q84 -6 70 -4 Z" fill="#b06b38" {LINE}/>'
               f'<path d="M66 2 Q100 0 130 6 Q166 14 166 34 Q156 52 120 44 Q86 36 66 30 Z" fill="#b06b38" {LINE}/>'
               f'<path d="M140 -44 Q176 -36 168 -12 Q156 -6 142 -8 Q148 -26 140 -44 Z" fill="#4a2e1e" {THIN}/>'
               f'<path d="M134 8 Q166 14 166 34 Q160 46 140 46 Q146 26 134 8 Z" fill="#4a2e1e" {THIN}/>'
               # glossy shine and skin wrinkles
               '<path d="M-80 -52 Q-20 -62 30 -40" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/>'
               '<path d="M86 -30 Q110 -38 134 -34 M86 14 Q104 14 120 20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>'
               '<path d="M-30 6 q10 10 0 22 M10 0 q10 12 0 26" fill="none" stroke="#6e3b1c" stroke-width="4" stroke-linecap="round"/>'
               '</g>')
    sauce = '<path d="M90 290 q60 26 130 16 q-40 -2 -70 -14 z" fill="#8a4a22" opacity=".6"/>'
    steam = "".join(f'<path d="M{x} 96 q-12 -16 0 -30 q12 -14 0 -30" fill="none" stroke="#d9cfc4" stroke-width="5" stroke-linecap="round"/>'
                    for x in (150, 200, 250))
    return shadow(200, 352, 170, 9) + plate + rice + sauce + greens + trotter + steam + sparkle(60, 90, 0.7)


def bamboo_pole():
    """竹竿: a long green bamboo pole on two crossed stands with clothes drying on it."""
    stands = ""
    for x in (60, 340):
        stands += (f'<path d="M{x - 34} 360 L{x + 20} 110 M{x + 34} 360 L{x - 20} 110" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
                   f'<path d="M{x - 34} 360 L{x + 20} 110 M{x + 34} 360 L{x - 20} 110" fill="none" stroke="#c99a72" stroke-width="10" stroke-linecap="round"/>')
    pole = (f'<rect x="20" y="128" width="360" height="26" rx="13" fill="#8fcf6d" {LINE}/>'
            + "".join(f'<path d="M{x} 128 v26" stroke="#5f9e44" stroke-width="5"/><path d="M{x - 5} 132 v18" stroke="#c6eab0" stroke-width="3"/>'
                      for x in (90, 160, 230, 300))
            + '<path d="M34 136 H370" stroke="#d4f2c0" stroke-width="5" stroke-linecap="round" opacity=".8"/>')
    shirt = (f'<path d="M100 150 L80 172 L96 196 L106 190 V262 H164 V190 L174 196 L190 172 L170 150 Q135 164 100 150 Z" fill="#8fc3ea" {LINE}/>'
             '<path d="M120 152 q15 14 30 0" fill="none" stroke="#5a8fc0" stroke-width="4"/>')
    towel = (f'<rect x="200" y="140" width="64" height="130" rx="6" fill="#f9b7c6" {LINE}/>'
             '<path d="M200 240 h64 M200 252 h64" stroke="#ffffff" stroke-width="5"/>')
    sock = (f'<path d="M284 150 H312 V220 Q312 236 300 240 L270 248 Q256 248 256 236 Q256 226 268 222 L284 216 Z" fill="#f6c453" {LINE}/>'
            '<path d="M284 166 h28" stroke="#ffffff" stroke-width="5"/>')
    pins = "".join(f'<rect x="{x - 5}" y="128" width="10" height="34" rx="3" fill="#e8504a" {THIN}/>' for x in (112, 158, 214, 252, 298))
    return (shadow(200, 362, 180, 9) + stands + shirt + towel + sock + pole + pins
            + sparkle(200, 70, 0.9) + sparkle(120, 300, 0.6, "#8fc3ea"))


def pillar():
    """柱子: one tall round red temple pillar with gold bands on a stone base."""
    beam = (f'<rect x="60" y="30" width="280" height="40" rx="6" fill="#4f9e8a" {LINE}/>'
            '<path d="M80 50 h240" stroke="#f6c453" stroke-width="6" stroke-dasharray="20 12"/>')
    cap = f'<path d="M126 70 H274 L262 96 H138 Z" fill="#f6c453" {LINE}/>'
    col = (f'<rect x="138" y="96" width="124" height="218" fill="#d9483f" {LINE}/>'
           '<rect x="150" y="100" width="22" height="210" fill="#ef7a6c" opacity=".8"/>'
           '<rect x="234" y="100" width="18" height="210" fill="#b33a33" opacity=".6"/>'
           f'<rect x="134" y="120" width="132" height="16" rx="4" fill="#f6c453" {THIN}/>'
           f'<rect x="134" y="272" width="132" height="16" rx="4" fill="#f6c453" {THIN}/>')
    base = (f'<path d="M128 314 H272 Q290 314 296 330 L300 344 H100 L104 330 Q110 314 128 314 Z" fill="#e4dccf" {LINE}/>'
            f'<rect x="80" y="342" width="240" height="22" rx="6" fill="#cfc4b4" {LINE}/>'
            '<path d="M150 328 q50 -10 100 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>')
    return shadow(200, 366, 140, 8) + beam + cap + col + base + sparkle(80, 140, 0.9) + sparkle(330, 220, 0.7, "#f6c453")


def beads():
    """珠子: a curved string of colourful round beads with a few loose beads."""
    cols = ["#f48f9b", "#f6c453", "#8fc3ea", "#a8d88a", "#b9a3e8", "#f59a3c"]
    out = ['<path d="M50 120 Q120 330 260 290 Q350 260 350 150" fill="none" stroke="#c9b8a6" stroke-width="5"/>']
    pts = []
    for i in range(12):
        t = i / 11
        # quadratic-ish sampling along the string
        x0, y0, x1, y1, x2, y2 = 50, 120, 140, 330, 260, 290
        if t < 0.62:
            u = t / 0.62
            x = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * x1 + u * u * x2
            y = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * y1 + u * u * y2
        else:
            u = (t - 0.62) / 0.38
            x = (1 - u) ** 2 * 260 + 2 * (1 - u) * u * 350 + u * u * 350
            y = (1 - u) ** 2 * 290 + 2 * (1 - u) * u * 260 + u * u * 150
        pts.append((x, y))
    for i, (x, y) in enumerate(pts):
        c = cols[i % len(cols)]
        out.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="22" fill="{c}" {THIN}/>'
                   f'<circle cx="{x - 7:.0f}" cy="{y - 7:.0f}" r="6" fill="#fff" opacity=".8"/>')
    loose = ""
    for x, y, c in [(170, 120, "#8fc3ea"), (230, 150, "#f48f9b"), (196, 200, "#a8d88a")]:
        loose += (f'<circle cx="{x}" cy="{y}" r="24" fill="{c}" {THIN}/>'
                  f'<circle cx="{x}" cy="{y}" r="7" fill="#fff8ef" stroke="#8a6a55" stroke-width="3"/>'
                  f'<circle cx="{x - 10}" cy="{y - 10}" r="5" fill="#fff" opacity=".8"/>')
    knot = f'<circle cx="350" cy="140" r="9" fill="#c9b8a6"/><path d="M350 140 q14 -26 0 -50" fill="none" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>'
    return shadow(200, 340, 140, 9) + "".join(out) + knot + loose + sparkle(90, 60, 0.8) + sparkle(320, 330, 0.6, "#b9a3e8")


def school_uniform():
    """制服: a white school shirt with an emblem and a navy tie over navy shorts, on a hanger."""
    shorts = (f'<path d="M128 236 H272 L284 362 H212 L200 300 L188 362 H116 Z" fill="#3d5a8a" {LINE}/>'
              '<path d="M200 244 V300" stroke="#2b4470" stroke-width="4"/>')
    shirt = (f'<path d="M150 96 L80 124 L56 196 L100 212 L118 176 V262 H282 V176 L300 212 L344 196 L320 124 L250 96 Q200 120 150 96 Z" fill="#ffffff" {LINE}/>'
             f'<path d="M150 96 L184 140 L200 118 L216 140 L250 96" fill="#ffffff" {THIN}/>'
             f'<path d="M190 124 L210 124 L216 150 L200 196 L184 150 Z" fill="#3d5a8a" {THIN}/>'
             '<path d="M200 140 v50" stroke="#2b4470" stroke-width="2"/>'
             f'<path d="M226 168 h40 v18 q0 18 -20 26 q-20 -8 -20 -26 z" fill="#f6c453" {THIN}/>'
             '<path d="M246 176 l5 10 l-5 10 l-5 -10 z" fill="#e8504a"/>'
             f'<rect x="128" y="176" width="50" height="16" rx="4" fill="#bfe6f7" {THIN}/>'
             '<path d="M60 194 l36 14 M340 194 l-36 14" stroke="#3d5a8a" stroke-width="8" stroke-linecap="round"/>')
    return shadow(200, 366, 120, 8) + shorts + _hanger(200, 40) + shirt + sparkle(70, 290, 0.8) + sparkle(340, 290, 0.7, "#f48f9b")


def paper_fan():
    """紙扇: a fan folded accordion-style from a strip of patterned paper, its top edge zigzagged, taped at the bottom."""
    out = []
    n = 12
    cx, cy = 200, 328
    for i in range(n):
        a0 = math.radians(-164 + i * (148 / n))
        a1 = math.radians(-164 + (i + 1) * (148 / n))
        r0 = 246 if i % 2 == 0 else 222
        r1 = 222 if i % 2 == 0 else 246
        x0, y0 = cx + r0 * math.cos(a0), cy + r0 * math.sin(a0)
        x1, y1 = cx + r1 * math.cos(a1), cy + r1 * math.sin(a1)
        fill = "#8fc3ea" if i % 2 == 0 else "#d7ecfa"
        out.append(f'<path d="M{cx} {cy} L{x0:.1f} {y0:.1f} L{x1:.1f} {y1:.1f} Z" fill="{fill}" {THIN}/>')
        # little yellow dots printed on the paper
        for rr in (120, 170):
            am = (a0 + a1) / 2
            out.append(f'<circle cx="{cx + rr * math.cos(am):.1f}" cy="{cy + rr * math.sin(am):.1f}" r="6" fill="#f6c453"/>')
    tape = (f'<rect x="168" y="292" width="64" height="50" rx="6" fill="#f9b7c6" {THIN}/>'
            '<path d="M178 304 h44 M178 318 h44 M178 332 h44" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".8"/>')
    return shadow(200, 360, 90, 8) + "".join(out) + tape + sparkle(54, 300, 0.8) + sparkle(352, 290, 0.7, "#f48f9b")


def baton():
    """指揮棒: a conductor's hand in a black sleeve waving a thin white baton, notes flying."""
    sleeve = (f'<path d="M40 372 Q24 372 24 352 L30 306 Q70 266 130 300 L150 330 L100 372 Z" fill="#3f3a44" {LINE}/>'
              f'<path d="M126 296 L156 334 L176 318 L146 278 Z" fill="#ffffff" {LINE}/>')
    hand = (f'<path d="M150 284 Q150 246 182 236 L222 226 Q236 224 236 236 Q236 246 222 248 L206 252 Q232 256 232 272 Q232 300 196 310 Q166 316 150 284 Z" fill="{SKIN}" {LINE}/>'
            f'<path d="M196 256 q14 4 20 14 M190 278 q14 2 22 10" fill="none" {THIN}/>')
    stick = (f'<path d="M214 240 L356 76" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
             '<path d="M214 240 L356 76" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>'
             f'<ellipse cx="216" cy="238" rx="14" ry="10" transform="rotate(-50 216 238)" fill="#d9a877" {THIN}/>')
    swoosh = ('<path d="M300 40 q60 20 72 80" fill="none" stroke="#f6c453" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 14"/>'
              '<path d="M330 30 q50 30 52 70" fill="none" stroke="#f6c453" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
    notes = _note(90, 120, 1.2, "#b9a3e8") + _note(180, 80, 1.0, "#f48f9b") + _note(320, 200, 1.0, "#8fc3ea") + _note(70, 220, 0.9, "#a8d88a")
    return sleeve + swoosh + notes + stick + hand + sparkle(260, 60, 0.7)


def fingerprint():
    """指紋: a fingertip pressed in red ink beside its big swirly print under a magnifying glass."""
    paper = f'<rect x="40" y="70" width="230" height="270" rx="14" fill="#ffffff" {LINE}/>'
    loops = []
    for i, (rx, ry) in enumerate([(10, 14), (20, 27), (30, 40), (40, 53), (50, 66), (60, 79)]):
        gap = 0.28 + 0.03 * i
        a0 = math.pi * (1.5 - gap)
        a1 = math.pi * (-0.5 + gap)
        x0, y0 = 150 + rx * math.cos(a0), 200 + ry * math.sin(a0)
        x1, y1 = 150 + rx * math.cos(a1), 200 + ry * math.sin(a1)
        loops.append(f'<path d="M{x0:.1f} {y0:.1f} A{rx} {ry} 0 1 1 {x1:.1f} {y1:.1f}" fill="none" stroke="#e8504a" stroke-width="7" stroke-linecap="round"/>')
    print_ = "".join(loops)
    glass = (f'<circle cx="150" cy="200" r="104" fill="#bfe6f7" opacity=".35"/>'
             f'<circle cx="150" cy="200" r="104" fill="none" stroke="{INK}" stroke-width="20"/>'
             '<circle cx="150" cy="200" r="104" fill="none" stroke="#6fa3d9" stroke-width="12"/>'
             f'<path d="M226 276 L262 312" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
             '<path d="M226 276 L262 312" stroke="#d9a877" stroke-width="20" stroke-linecap="round"/>'
             '<path d="M90 140 q20 -30 56 -34" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>')
    finger = (f'<g transform="translate(320,210) rotate(10)">'
              f'<path d="M-36 170 V-40 Q-36 -84 0 -84 Q36 -84 36 -40 V170 Z" fill="{SKIN}" {LINE}/>'
              f'<path d="M-20 -44 Q-20 -70 0 -70 Q20 -70 20 -44 V-14 Q0 -6 -20 -14 Z" fill="#fff4ea" {THIN}/>'
              '<path d="M-36 30 q36 14 72 0 M-36 46 q36 14 72 0" fill="none" stroke="#e2b08a" stroke-width="3.5"/>'
              '<ellipse cx="0" cy="-74" rx="30" ry="12" fill="#e8504a" opacity=".85"/>'
              '</g>')
    return shadow(160, 350, 130, 8) + paper + print_ + glass + finger + sparkle(60, 50, 0.7)


def pheasant():
    """雉雞: a pheasant with a green head, red face patch, white neck ring and a long striped tail."""
    tail = (f'<path d="M150 230 Q60 210 14 132 Q40 142 70 158 Q30 110 26 80 Q90 150 170 200 Z" fill="#d9a35a" {LINE}/>'
            '<path d="M140 222 L40 148 M120 206 L60 140 M100 196 L48 112" stroke="#8a5a2e" stroke-width="5" stroke-linecap="round" stroke-dasharray="8 10"/>')
    legs = (f'<path d="M210 300 L200 352 M250 300 L262 352" stroke="#9aa3ad" stroke-width="8" stroke-linecap="round"/>'
            f'<path d="M186 356 h28 M248 356 h28" stroke="#9aa3ad" stroke-width="7" stroke-linecap="round"/>')
    body = (f'<path d="M140 220 Q150 160 230 160 Q290 160 300 210 Q306 290 230 306 Q160 306 140 220 Z" fill="#e0884a" {LINE}/>'
            + "".join(f'<path d="M{x} {y} q8 8 16 0" fill="none" stroke="#a8582a" stroke-width="4" stroke-linecap="round"/>'
                      for x, y in [(180, 220), (210, 210), (240, 230), (200, 250), (230, 266), (260, 250), (180, 270)])
            + f'<path d="M180 210 Q220 190 270 230 Q240 270 190 250 Z" fill="#c4a06a" {THIN}/>')
    neck = (f'<path d="M262 184 Q262 120 290 96 L316 100 Q300 140 300 196 Z" fill="#2f8a6e" {LINE}/>'
            '<path d="M266 178 Q282 186 302 180" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>')
    head = (f'<ellipse cx="306" cy="96" rx="30" ry="26" fill="#3f6fb0" {LINE}/>'
            f'<path d="M298 80 Q312 70 324 84 Q330 102 318 112 Q304 110 298 96 Z" fill="#e8504a" {THIN}/>'
            '<circle cx="314" cy="90" r="5" fill="#3a2b22"/><circle cx="316" cy="88" r="1.8" fill="#fff"/>'
            f'<path d="M334 96 L356 104 L334 110 Z" fill="#f3d9a5" {THIN}/>'
            f'<path d="M290 76 Q284 58 296 52 M300 72 Q302 56 314 54" fill="none" stroke="#2f8a6e" stroke-width="6" stroke-linecap="round"/>')
    return shadow(220, 358, 120, 9) + tail + legs + body + neck + head + sparkle(330, 220, 0.7) + sparkle(70, 300, 0.6, "#a8d88a")


# ---------- ㄔ ----------

def _wing(side):
    """One white wing reaching up and out; side = -1 for the left, 1 for the right."""
    g = [f'<g transform="translate(200,0) scale({side},1)">']
    root, tip = (24, 196), (150, 76)
    n = 7
    for i in reversed(range(n)):
        t = i / (n - 1)
        bx = root[0] + (tip[0] - root[0]) * t
        by = root[1] + (tip[1] - root[1]) * t + 30
        ang = 96 - 76 * t
        ln = 84 + 22 * t
        fill = "#ffffff" if i % 2 == 0 else "#f1f5fa"
        g.append(f'<g transform="translate({bx:.1f},{by:.1f}) rotate({ang - 90:.1f})">'
                 f'<path d="M-17 -10 Q-22 {ln * 0.6:.0f} 0 {ln:.0f} Q22 {ln * 0.6:.0f} 17 -10 Z" fill="{fill}" {THIN}/>'
                 f'<path d="M0 0 V{ln - 18:.0f}" stroke="#d8e2ee" stroke-width="3" stroke-linecap="round"/></g>')
    # covert feathers over the top of the wing
    g.append(f'<path d="M12 222 Q-2 160 50 128 Q110 84 160 58 Q184 52 176 78 Q166 106 136 126 Q100 160 60 200 Q40 226 12 222 Z" fill="#ffffff" {LINE}/>')
    for x, y in [(56, 166), (88, 138), (118, 114), (148, 92)]:
        g.append(f'<path d="M{x - 14} {y} q14 20 28 0" fill="none" stroke="#c9d6e4" stroke-width="4" stroke-linecap="round"/>')
    g.append('</g>')
    return "".join(g)


def wings():
    """翅膀: a pair of white feathered wings spread wide, no body."""
    glow = '<circle cx="200" cy="200" r="150" fill="#bfe6f7" opacity=".45"/>'
    return (glow + '<g transform="translate(200,210) scale(.66) translate(-200,-200)">' + _wing(-1) + _wing(1) + '</g>'
            + sparkle(200, 110, 1.0) + sparkle(60, 340, 0.7, "#8fc3ea") + sparkle(340, 340, 0.7, "#f48f9b"))


def kitchen():
    """廚房: a kitchen corner with tiles, a stove with a steaming pot, a sink with a tap and hanging utensils."""
    wall = (f'<rect x="30" y="40" width="340" height="320" rx="16" fill="#fff4e0" {LINE}/>'
            '<g stroke="#e9d9c0" stroke-width="3">'
            + "".join(f'<path d="M34 {y} H366"/>' for y in range(80, 220, 34))
            + "".join(f'<path d="M{x} 44 V214"/>' for x in range(64, 366, 34)) + '</g>')
    hood = f'<path d="M66 44 H186 V80 L206 120 H46 L66 80 Z" fill="#c9d1db" {LINE}/>'
    rail = (f'<path d="M232 72 H350" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M256 72 V140 M300 72 V128 M334 72 V150" stroke="{INK}" stroke-width="4"/>'
            f'<ellipse cx="256" cy="148" rx="14" ry="10" fill="#c9d1db" {THIN}/>'
            f'<path d="M300 128 l-10 22 h20 z" fill="#f6c453" {THIN}/>'
            f'<circle cx="334" cy="164" r="18" fill="#3f3a44" {THIN}/>')
    counter = (f'<rect x="30" y="214" width="340" height="24" rx="6" fill="#d9a877" {LINE}/>'
               f'<rect x="40" y="238" width="320" height="118" fill="#a9dcc8" {LINE}/>'
               f'<path d="M146 238 V356 M254 238 V356" stroke="{INK}" stroke-width="4"/>'
               + "".join(f'<rect x="{x}" y="276" width="26" height="8" rx="4" fill="#ffffff" {THIN}/>' for x in (80, 188, 294)))
    stove = (f'<rect x="54" y="204" width="132" height="14" rx="4" fill="#5f6475" {THIN}/>'
             f'<path d="M70 204 Q66 150 120 150 Q174 150 170 204 Z" fill="#e8504a" {LINE}/>'
             f'<rect x="64" y="142" width="112" height="14" rx="6" fill="#d9483f" {THIN}/>'
             f'<circle cx="120" cy="136" r="8" fill="#3f3a44"/>'
             '<path d="M60 176 h-14 M180 176 h14" stroke="#5f6475" stroke-width="8" stroke-linecap="round"/>'
             '<path d="M100 122 q-10 -14 0 -26 M140 122 q-10 -14 0 -26" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>')
    sink = (f'<path d="M216 214 H340 L332 232 H224 Z" fill="#c9d1db" {THIN}/>'
            f'<path d="M290 214 V180 Q290 166 304 166 H320" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
            '<path d="M290 214 V180 Q290 166 304 166 H320" fill="none" stroke="#c9d1db" stroke-width="7" stroke-linecap="round"/>'
            '<path d="M320 172 v20" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round"/>'
            f'<ellipse cx="248" cy="204" rx="22" ry="10" fill="#ffffff" {THIN}/>')
    return shadow(200, 364, 170, 6) + wall + hood + rail + counter + stove + sink + sparkle(200, 150, 0.7)


def pangolin():
    """穿山甲: a pangolin covered in overlapping brown scales with a small pointy head and long tail."""
    tail = f'<path d="M290 250 Q370 260 370 320 Q360 352 320 346 Q350 320 330 296 Q310 282 270 290 Z" fill="#b98652" {LINE}/>'
    legs = (f'<path d="M140 300 q-4 40 8 50 h26 q-6 -20 0 -46 Z" fill="#e8c9a3" {THIN}/>'
            f'<path d="M240 300 q-4 40 8 50 h26 q-6 -20 0 -46 Z" fill="#e8c9a3" {THIN}/>'
            '<path d="M150 350 l-6 6 M160 350 v8 M170 350 l6 6 M250 350 l-6 6 M260 350 v8 M270 350 l6 6" stroke="#8a6a55" stroke-width="3" stroke-linecap="round"/>')
    body = f'<path d="M110 270 Q110 150 220 150 Q310 150 310 250 Q300 310 200 314 Q120 314 110 270 Z" fill="#c79560" {LINE}/>'
    scales = []
    for row, (y, xs) in enumerate([(184, range(160, 290, 30)), (218, range(140, 310, 30)),
                                   (252, range(130, 310, 30)), (284, range(140, 300, 30))]):
        for x in xs:
            xx = x + (15 if row % 2 else 0)
            scales.append(f'<path d="M{xx - 16} {y - 10} Q{xx} {y + 22} {xx + 16} {y - 10} Q{xx} {y - 2} {xx - 16} {y - 10} Z" fill="#a8743e" {THIN}/>')
    tail_scales = "".join(f'<path d="M{x - 12} {y - 8} Q{x} {y + 14} {x + 12} {y - 8} Z" fill="#a8743e" {THIN}/>'
                          for x, y in [(304, 268), (330, 276), (350, 296)])
    head = (f'<path d="M126 200 Q80 196 40 240 Q36 252 50 254 Q90 262 130 260 Z" fill="#e8c9a3" {LINE}/>'
            '<circle cx="96" cy="226" r="6" fill="#3a2b22"/><circle cx="98" cy="224" r="2" fill="#fff"/>'
            '<circle cx="44" cy="246" r="5" fill="#8a5a3a"/>'
            f'<ellipse cx="108" cy="240" rx="9" ry="6" fill="{BLUSH}" opacity=".75"/>')
    cap = "".join(f'<path d="M{x - 14} {y - 8} Q{x} {y + 16} {x + 14} {y - 8} Z" fill="#a8743e" {THIN}/>'
                  for x, y in [(126, 212), (122, 240)])
    return shadow(210, 356, 150, 9) + tail + legs + body + "".join(scales) + tail_scales + head + cap + sparkle(80, 110, 0.8)


def ship_captain():
    """船長: a captain in a white peaked cap with a gold anchor badge, beard and navy coat, at a ship's wheel."""
    coat = (f'<path d="M80 380 Q86 270 200 262 Q314 270 320 380 Z" fill="#2f4a7a" {LINE}/>'
            '<path d="M200 262 V380" stroke="#22385e" stroke-width="4"/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#f6c453" {THIN}/>' for x, y in [(180, 300), (220, 300), (180, 336), (220, 336)])
            + '<path d="M96 330 l40 -6 M304 330 l-40 -6" stroke="#f6c453" stroke-width="6" stroke-linecap="round"/>')
    head = f'<ellipse cx="200" cy="188" rx="70" ry="74" fill="{SKIN}" {LINE}/>'
    beard = (f'<path d="M134 196 Q140 276 200 280 Q260 276 266 196 Q250 232 200 236 Q150 232 134 196 Z" fill="#ffffff" {LINE}/>'
             f'<path d="M176 230 Q200 216 224 230 Q200 240 176 230 Z" fill="#ffffff" {THIN}/>')
    eyes = ('<circle cx="176" cy="186" r="7" fill="#5a4436"/><circle cx="224" cy="186" r="7" fill="#5a4436"/>'
            '<circle cx="178" cy="183" r="2.4" fill="#fff"/><circle cx="226" cy="183" r="2.4" fill="#fff"/>'
            f'<ellipse cx="158" cy="206" rx="10" ry="6" fill="{BLUSH}" opacity=".75"/><ellipse cx="242" cy="206" rx="10" ry="6" fill="{BLUSH}" opacity=".75"/>'
            '<ellipse cx="200" cy="208" rx="8" ry="6" fill="#f4b9a0"/>')
    cap = (f'<path d="M110 130 Q120 60 200 56 Q290 60 296 130 Z" fill="#ffffff" {LINE}/>'
           f'<rect x="122" y="122" width="156" height="24" rx="8" fill="#2f4a7a" {LINE}/>'
           f'<path d="M126 146 Q200 174 274 146 Q240 160 200 162 Q160 160 126 146 Z" fill="#22385e" {THIN}/>'
           # gold anchor badge
           '<g transform="translate(200,98)" fill="none" stroke="#e0a82e" stroke-width="5" stroke-linecap="round">'
           '<circle cx="0" cy="-16" r="5"/><path d="M0 -11 V18 M-10 -4 H10 M-16 8 Q-14 20 0 20 Q14 20 16 8"/></g>')
    wheel = ['<g transform="translate(200,330)">']
    for a in range(0, 360, 45):
        r = math.radians(a)
        wheel.append(f'<path d="M0 0 L{94 * math.cos(r):.1f} {94 * math.sin(r):.1f}" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
                     f'<path d="M0 0 L{94 * math.cos(r):.1f} {94 * math.sin(r):.1f}" stroke="#c88f5a" stroke-width="9" stroke-linecap="round"/>')
    wheel.append(f'<circle r="70" fill="none" stroke="{INK}" stroke-width="22"/><circle r="70" fill="none" stroke="#d9a877" stroke-width="13"/>'
                 f'<circle r="16" fill="#f6c453" {THIN}/></g>')
    hands = (f'<ellipse cx="136" cy="290" rx="20" ry="16" fill="{SKIN}" {LINE}/>'
             f'<ellipse cx="264" cy="290" rx="20" ry="16" fill="{SKIN}" {LINE}/>')
    return coat + head + beard + eyes + cap + "".join(wheel) + hands + sparkle(60, 80, 0.8) + sparkle(344, 70, 0.6, "#8fc3ea")


def gears():
    """齒輪: two interlocking metal gears, a big blue-grey one and a smaller orange one."""
    big = (f'<path d="{_gear(160, 210, 122, 100, 12, 0.0)}" fill="#9fb3c8" {LINE}/>'
           f'<circle cx="160" cy="210" r="62" fill="#c9d6e4" {THIN}/>'
           + "".join(f'<circle cx="{160 + 40 * math.cos(math.radians(a)):.1f}" cy="{210 + 40 * math.sin(math.radians(a)):.1f}" r="12" fill="#fff8ef" {THIN}/>'
                     for a in range(0, 360, 72))
           + f'<circle cx="160" cy="210" r="18" fill="#5f6475" {THIN}/>')
    small = (f'<path d="{_gear(296, 110, 74, 58, 9, 0.22)}" fill="#f6b45a" {LINE}/>'
             f'<circle cx="296" cy="110" r="34" fill="#fcd08f" {THIN}/>'
             f'<circle cx="296" cy="110" r="12" fill="#5f6475" {THIN}/>')
    arrows = ('<path d="M44 90 q10 -40 50 -54" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>'
              '<path d="M84 26 l12 10 l-14 8" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
              '<path d="M360 190 q-6 40 -46 52" fill="none" stroke="#f48f9b" stroke-width="6" stroke-linecap="round"/>'
              '<path d="M324 250 l-14 -8 l12 -12" fill="none" stroke="#f48f9b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')
    return shadow(180, 356, 130, 9) + big + small + arrows + '<path d="M90 160 q20 -40 70 -50" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>'


def dress_shirt():
    """襯衫: a light-blue long-sleeved button-up shirt with a pointed collar, cuffs and buttons, on a hanger."""
    shirt = (f'<path d="M144 96 L94 116 Q76 124 72 150 L48 330 L88 336 L116 180 V364 H284 V180 L312 336 L352 330 L328 150 Q324 124 306 116 L256 96 Q200 112 144 96 Z" fill="#bfe0f7" {LINE}/>'
             f'<rect x="44" y="316" width="46" height="26" rx="6" transform="rotate(4 67 329)" fill="#d7ecfa" {THIN}/>'
             f'<rect x="310" y="316" width="46" height="26" rx="6" transform="rotate(-4 333 329)" fill="#d7ecfa" {THIN}/>'
             f'<path d="M200 112 V364" stroke="{INK}" stroke-width="4"/>'
             '<path d="M190 116 V362" stroke="#d7ecfa" stroke-width="8"/>'
             + "".join(f'<circle cx="200" cy="{y}" r="7" fill="#ffffff" {THIN}/>' for y in (144, 194, 244, 294, 340))
             + f'<path d="M144 96 L160 150 L200 112 L240 150 L256 96 Q200 116 144 96 Z" fill="#d7ecfa" {LINE}/>'
             f'<rect x="222" y="176" width="44" height="40" rx="5" fill="#d7ecfa" {THIN}/>'
             '<path d="M100 130 L82 250" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity=".6"/>')
    return shadow(200, 372, 110, 7) + _hanger(200, 32) + shirt + sparkle(360, 120, 0.7) + sparkle(46, 120, 0.6, "#f48f9b")


def tea_bag():
    """茶包: a paper tea bag lifted out of a cup of tea by its string, a green leaf on its tag."""
    cup = (f'<path d="M70 220 H290 L276 330 Q270 356 240 356 H120 Q90 356 84 330 Z" fill="#ffffff" {LINE}/>'
           f'<path d="M286 244 Q350 244 344 288 Q338 324 278 318" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
           '<path d="M286 244 Q350 244 344 288 Q338 324 278 318" fill="none" stroke="#ffffff" stroke-width="11" stroke-linecap="round"/>'
           f'<ellipse cx="180" cy="220" rx="110" ry="22" fill="#c98a4a" {LINE}/>'
           '<ellipse cx="150" cy="216" rx="40" ry="6" fill="#e0a86a" opacity=".8"/>'
           '<path d="M100 270 q20 10 40 0 q20 -10 40 0" fill="none" stroke="#a9dcc8" stroke-width="7" stroke-linecap="round"/>')
    drips = '<path d="M196 190 q-6 12 0 16 q6 -4 0 -16 z" fill="#c98a4a"/>'
    bag = (f'<g transform="translate(200,140) rotate(-6)">'
           f'<rect x="-40" y="-44" width="80" height="92" rx="8" fill="#f2deb8" {LINE}/>'
           f'<path d="M-40 -32 L0 -56 L40 -32" fill="#f2deb8" {THIN}/>'
           '<path d="M-28 -8 h56 M-28 12 h56 M-28 32 h56" stroke="#e2c690" stroke-width="3" stroke-dasharray="4 6"/>'
           '<path d="M-40 14 H40 V40 Q40 48 32 48 H-32 Q-40 48 -40 40 Z" fill="#c98a4a" opacity=".55"/>'
           '<circle cx="-14" cy="-14" r="4" fill="#8a5a2e"/><circle cx="10" cy="2" r="3" fill="#8a5a2e"/><circle cx="-4" cy="20" r="3.5" fill="#8a5a2e"/>'
           '</g>')
    string = f'<path d="M200 82 Q230 50 280 62" fill="none" stroke="{INK}" stroke-width="3"/>'
    tag = (f'<g transform="translate(300,66) rotate(10)"><rect x="-26" y="-24" width="52" height="48" rx="6" fill="#a8d88a" {LINE}/>'
           f'<path d="M-12 10 Q-14 -14 12 -14 Q14 10 -12 10 Z" fill="#ffffff" {THIN}/>'
           '<path d="M-12 10 L8 -10" stroke="#a8d88a" stroke-width="3"/></g>')
    return shadow(180, 362, 120, 8) + cup + drips + string + bag + tag + sparkle(70, 90, 0.8)


def daisy():
    """雛菊: three white daisies with yellow centres on green stems."""
    out = []
    stems = (f'<path d="M200 360 Q196 280 200 196 M200 330 Q150 290 112 228 M200 316 Q260 280 296 214" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
             '<path d="M200 360 Q196 280 200 196 M200 330 Q150 290 112 228 M200 316 Q260 280 296 214" fill="none" stroke="#7cc36c" stroke-width="6" stroke-linecap="round"/>'
             f'<path d="M198 300 Q160 270 150 300 Q170 316 198 300 Z" fill="#8fd07d" {THIN}/>'
             f'<path d="M204 290 Q240 254 256 284 Q236 304 204 290 Z" fill="#8fd07d" {THIN}/>')
    for cx, cy, s in [(112, 196, 0.8), (296, 186, 0.8), (200, 146, 1.0)]:
        g = [f'<g transform="translate({cx},{cy}) scale({s})">']
        for a in range(0, 360, 24):
            g.append(f'<ellipse cx="0" cy="-48" rx="13" ry="38" transform="rotate({a})" fill="#ffffff" {THIN}/>')
        g.append(f'<circle r="30" fill="#f6c453" {LINE}/>')
        g.append('<circle cx="-8" cy="-8" r="8" fill="#ffe08f"/>')
        g.append('</g>')
        out.append("".join(g))
    return shadow(200, 362, 80, 8) + stems + "".join(out) + sparkle(60, 80, 0.7) + sparkle(350, 320, 0.6, "#f48f9b")


def hoe():
    """鋤頭: a farm hoe, long wooden handle with a flat blade bent down at its end, digging soil, a sprout beside."""
    soil = (f'<path d="M30 340 Q60 300 120 306 Q200 296 270 306 Q340 300 370 340 Q200 372 30 340 Z" fill="#a8743e" {LINE}/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="#8a5a2e"/>' for x, y in [(100, 330), (170, 322), (240, 334), (330, 330)]))
    sprout = (f'<path d="M90 316 V284" stroke="#5f9e44" stroke-width="5" stroke-linecap="round"/>'
              f'<path d="M90 290 Q70 270 60 282 Q72 300 90 290 Z M90 286 Q108 262 120 274 Q108 294 90 286 Z" fill="#8fd07d" {THIN}/>')
    handle = (f'<path d="M50 70 L290 196" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
              '<path d="M50 70 L290 196" stroke="#d9a877" stroke-width="16" stroke-linecap="round"/>'
              '<path d="M66 74 L230 160" stroke="#f0c896" stroke-width="5" stroke-linecap="round"/>')
    blade = (f'<rect x="274" y="178" width="34" height="34" rx="8" fill="#5f6475" {LINE}/>'
             + _outlined("M292 206 Q300 222 296 236", "#5f6475", 10) +
             f'<path d="M266 236 H326 L344 316 Q300 326 252 316 Z" fill="#9fb3c8" {LINE}/>'
             '<path d="M280 248 L274 300" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".7"/>'
             '<path d="M246 322 q50 10 104 -6" fill="none" stroke="#8a5a2e" stroke-width="6" stroke-linecap="round"/>')
    clods = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#a8743e" {THIN}/>' for x, y, r in [(220, 296, 8), (210, 276, 6), (350, 290, 7)])
    return shadow(200, 352, 170, 8) + soil + sprout + clods + handle + blade + sparkle(330, 90, 0.8) + sparkle(160, 50, 0.6, "#a8d88a")


def skunk():
    """臭鼬: a black skunk with a white stripe from its head down its back into a big fluffy tail."""
    tail = (f'<path d="M250 290 Q340 280 350 180 Q356 90 290 60 Q240 50 230 100 Q270 100 284 140 Q300 200 236 250 Z" fill="#3f3a44" {LINE}/>'
            '<path d="M262 270 Q320 250 324 176 Q326 110 286 84 Q262 76 254 96 Q282 110 290 150 Q296 210 248 254 Z" fill="#ffffff"/>')
    body = (f'<path d="M80 290 Q80 200 170 196 Q250 196 262 270 Q264 330 200 336 H110 Q80 330 80 290 Z" fill="#3f3a44" {LINE}/>'
            '<path d="M120 210 Q190 196 240 240 Q250 254 236 256 Q186 222 124 230 Z" fill="#ffffff"/>')
    feet = "".join(f'<ellipse cx="{x}" cy="338" rx="20" ry="12" fill="#3f3a44" {THIN}/>' for x in (120, 210))
    head = (f'<ellipse cx="118" cy="214" rx="62" ry="56" fill="#3f3a44" {LINE}/>'
            f'<path d="M96 168 Q80 140 96 136 Q112 142 110 164 Z M140 164 Q146 140 160 144 Q166 160 150 172 Z" fill="#3f3a44" {THIN}/>'
            '<path d="M118 160 Q110 190 118 214 Q126 190 118 160 Z" fill="#ffffff"/>'
            '<ellipse cx="118" cy="236" rx="30" ry="22" fill="#5a5560"/>'
            '<ellipse cx="118" cy="230" rx="8" ry="6" fill="#f48f9b"/>'
            '<circle cx="94" cy="210" r="8" fill="#ffffff"/><circle cx="142" cy="210" r="8" fill="#ffffff"/>'
            '<circle cx="95" cy="211" r="5" fill="#1e1a22"/><circle cx="143" cy="211" r="5" fill="#1e1a22"/>'
            f'<ellipse cx="80" cy="232" rx="9" ry="6" fill="{BLUSH}" opacity=".8"/><ellipse cx="156" cy="232" rx="9" ry="6" fill="{BLUSH}" opacity=".8"/>'
            '<path d="M110 244 q8 8 16 0" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>')
    return shadow(200, 350, 150, 9) + tail + body + feet + head + sparkle(60, 100, 0.7) + sparkle(200, 120, 0.6, "#a8d88a")


def woolly_mammoth():
    """長毛象: a shaggy brown mammoth with a domed head, long curling ivory tusks and a trunk, in the snow."""
    legs = "".join(f'<path d="M{x} 280 V340 Q{x} 352 {x + 14} 352 H{x + 30} Q{x + 44} 352 {x + 44} 340 V280 Z" fill="#8a5a33" {LINE}/>'
                   for x in (126, 176, 252, 300))
    body = f'<path d="M100 250 Q90 150 190 130 Q270 116 330 160 Q370 200 360 270 Q350 310 290 310 H150 Q102 306 100 250 Z" fill="#a46a3c" {LINE}/>'
    fur = "".join(f'<path d="M{x} {y} q-6 20 4 34" fill="none" stroke="#7a4a26" stroke-width="5" stroke-linecap="round"/>'
                  for x, y in [(160, 170), (200, 160), (240, 160), (280, 170), (316, 190), (180, 240), (220, 230), (260, 250), (320, 250)])
    fringe = (f'<path d="M110 290 l14 20 l12 -18 l14 20 l12 -18 l14 20 l12 -18 l14 20 l12 -18 l14 20 l12 -18 l14 20 l12 -18 l14 20 l12 -18 l14 20 l12 -18 l14 20 L350 290 Z" fill="#a46a3c" {THIN}/>')
    tail = f'<path d="M356 200 q24 20 16 60" fill="none" stroke="#7a4a26" stroke-width="7" stroke-linecap="round"/>'
    head = (f'<path d="M66 196 Q50 100 120 74 Q178 62 186 130 Q192 200 140 226 Q90 246 66 196 Z" fill="#a46a3c" {LINE}/>'
            f'<path d="M92 84 Q118 50 150 70 Q130 80 120 96 Z" fill="#7a4a26" {THIN}/>'
            f'<path d="M150 120 Q190 130 186 180 Q170 196 156 170 Z" fill="#8a5a33" {THIN}/>')
    tusk_back = _outlined("M120 216 C110 290 40 300 40 236", "#efe3c6", 16)
    trunk = f'<path d="M92 200 Q70 270 88 330 Q96 346 112 338 Q98 290 118 220 Z" fill="#a46a3c" {LINE}/>'
    tusk = _outlined("M104 212 C96 310 10 300 26 222", "#fff6e0", 20)
    eye = ('<circle cx="128" cy="144" r="7" fill="#3a2b22"/><circle cx="130" cy="141" r="2.4" fill="#fff"/>'
           f'<ellipse cx="144" cy="170" rx="10" ry="6" fill="{BLUSH}" opacity=".7"/>')
    snow = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#bcd7f5" stroke-width="2"/>'
                   for x, y, r in [(230, 60, 7), (310, 80, 6), (360, 120, 5), (40, 60, 5), (270, 40, 4)])
    return shadow(220, 356, 160, 9) + tail + legs + body + fur + fringe + tusk_back + head + trunk + tusk + eye + snow


def vinyl_record():
    """唱片: a shiny black vinyl record with grooves and a red centre label, half out of its sleeve."""
    sleeve = (f'<rect x="30" y="90" width="220" height="220" rx="10" fill="#8fc3ea" {LINE}/>'
              '<circle cx="110" cy="190" r="50" fill="#f6c453" opacity=".9"/>'
              f'<path d="M60 270 q30 -30 60 0 t60 0" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>')
    disc = (f'<circle cx="236" cy="200" r="140" fill="#2b2830" {LINE}/>'
            + "".join(f'<circle cx="236" cy="200" r="{r}" fill="none" stroke="#4a4652" stroke-width="3"/>' for r in range(56, 136, 12))
            + '<path d="M140 120 A130 130 0 0 1 236 72" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".35"/>'
            '<path d="M320 290 A120 120 0 0 1 280 314" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".25"/>'
            f'<circle cx="236" cy="200" r="46" fill="#e8504a" {THIN}/>'
            '<path d="M206 186 q15 -10 30 0 t30 0" fill="none" stroke="#fff4c2" stroke-width="5" stroke-linecap="round"/>'
            f'<circle cx="236" cy="200" r="8" fill="#fff8ef" {THIN}/>')
    return shadow(200, 352, 150, 9) + sleeve + disc + _note(60, 70, 0.9, "#f48f9b") + _note(350, 360, 0.8, "#a8d88a") + sparkle(360, 60, 0.7)


def _mannequin(x, dress):
    """A shop dummy on a stand wearing a dress (True) or a shirt and trousers (False)."""
    g = [f'<g transform="translate({x},0)">']
    g.append(f'<path d="M0 300 V336 M-22 340 H22" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>')
    g.append(f'<circle cx="0" cy="112" r="20" fill="#f3e2c4" {THIN}/>')
    if dress:
        g.append(f'<path d="M-26 140 Q0 130 26 140 L22 200 L50 300 H-50 L-22 200 Z" fill="#f48f9b" {LINE}/>'
                 '<path d="M-22 200 H22" stroke="#ffffff" stroke-width="6"/>'
                 + "".join(f'<circle cx="{px}" cy="{py}" r="5" fill="#ffffff"/>' for px, py in [(-20, 250), (10, 240), (24, 280), (-30, 284), (0, 270)]))
    else:
        g.append(f'<path d="M-20 214 H20 L24 300 H4 L0 240 L-4 300 H-24 Z" fill="#3d5a8a" {THIN}/>'
                 f'<path d="M-30 142 Q0 132 30 142 L34 216 H-34 Z" fill="#f6c453" {LINE}/>'
                 '<path d="M-10 136 L0 154 L10 136" fill="none" stroke="#8a6a55" stroke-width="3"/>')
    g.append('</g>')
    return "".join(g)


def shop_window():
    """櫥窗: a shop's big glass display window with two dressed mannequins, price tags and shine."""
    front = (f'<rect x="24" y="60" width="352" height="300" rx="10" fill="#e9be86" {LINE}/>'
             f'<path d="M24 60 H376 L360 104 H40 Z" fill="#a8d88a" {LINE}/>'
             + "".join(f'<path d="M{48 + i * 44} 60 h22 l-2 44 h-22 z" fill="#ffffff"/>' for i in range(8)))
    glass = (f'<rect x="50" y="114" width="300" height="228" rx="6" fill="#dff1fb" {LINE}/>'
             '<rect x="50" y="300" width="300" height="42" fill="#f3e2c4"/>'
             f'<path d="M50 300 H350" stroke="{INK}" stroke-width="3"/>')
    dummies = _mannequin(140, True) + _mannequin(260, False)
    tags = (f'<rect x="176" y="282" width="34" height="20" rx="4" fill="#ffffff" {THIN}/>'
            '<path d="M184 292 h18" stroke="#e8504a" stroke-width="4" stroke-linecap="round"/>'
            f'<rect x="292" y="282" width="34" height="20" rx="4" fill="#ffffff" {THIN}/>'
            '<path d="M300 292 h18" stroke="#e8504a" stroke-width="4" stroke-linecap="round"/>')
    shine = ('<path d="M70 200 L120 130 M84 214 L134 144" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".75"/>'
             '<path d="M300 300 L336 250" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".6"/>')
    return shadow(200, 364, 180, 6) + front + glass + dummies + tags + shine + sparkle(200, 150, 0.7)


def great_wall():
    """長城: the Great Wall with square watchtowers winding over green hills."""
    hills = (f'<path d="M20 250 Q90 170 170 226 Q260 140 380 196 V340 Q380 370 350 370 H50 Q20 370 20 340 Z" fill="#a8d88a" {LINE}/>'
             f'<path d="M22 320 Q120 270 220 316 Q300 280 378 296 V340 Q378 368 350 368 H50 Q22 368 22 340 Z" fill="#8fcf6d" {THIN}/>')
    path_d = "M40 350 Q110 300 150 250 Q190 200 250 210 Q320 220 350 150 Q362 120 380 112"
    wall = (f'<path d="{path_d}" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{path_d}" fill="none" stroke="#e4cfa8" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{path_d}" fill="none" stroke="#c9a978" stroke-width="12" stroke-dasharray="10 10" transform="translate(0,-14)"/>')
    def tower(x, y, s):
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<rect x="-28" y="-60" width="56" height="62" fill="#e4cfa8" {LINE}/>'
                f'<path d="M-32 -60 v-16 h12 v8 h10 v-8 h12 v8 h10 v-8 h12 v16 Z" fill="#d6bb8e" {THIN}/>'
                f'<path d="M-8 2 v-22 q8 -10 16 0 v22 Z" fill="#7a5a40"/>'
                f'<rect x="-18" y="-46" width="10" height="12" fill="#7a5a40"/><rect x="8" y="-46" width="10" height="12" fill="#7a5a40"/></g>')
    sun = f'<circle cx="80" cy="80" r="34" fill="#f6c453" {THIN}/>'
    cloud = f'<path d="M230 80 q0 -24 26 -22 q10 -20 32 -8 q24 -4 24 20 q14 8 0 18 h-76 q-14 -6 -6 -8 z" fill="#ffffff" {THIN}/>'
    return sun + cloud + hills + wall + tower(150, 262, 1.0) + tower(340, 166, 0.85) + tower(70, 350, 1.0)


def change():
    """嫦娥: the moon lady in flowing pink robes with hair buns, holding a white rabbit, flying up to the moon."""
    moon = f'<circle cx="300" cy="92" r="70" fill="#fff1a8" {LINE}/><circle cx="276" cy="70" r="10" fill="#f3dc80"/><circle cx="320" cy="110" r="14" fill="#f3dc80"/>'
    ribbon = (f'<path d="M120 200 Q40 220 30 300 Q60 260 110 250" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
              '<path d="M120 200 Q40 220 30 300 Q60 260 110 250" fill="none" stroke="#a9dcc8" stroke-width="9" stroke-linecap="round"/>'
              f'<path d="M232 210 Q320 230 340 320" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
              '<path d="M232 210 Q320 230 340 320" fill="none" stroke="#a9dcc8" stroke-width="9" stroke-linecap="round"/>')
    robe = (f'<path d="M150 190 Q176 176 206 190 L246 300 Q260 340 230 360 Q180 330 150 366 Q140 320 118 300 Z" fill="#f9b7c6" {LINE}/>'
            '<path d="M160 250 Q190 270 230 260" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".8"/>'
            f'<path d="M150 190 L178 230 L206 190" fill="#ffffff" {THIN}/>'
            f'<path d="M148 200 Q116 220 120 260 L150 250 Z" fill="#f48f9b" {THIN}/>')
    head = (f'<circle cx="178" cy="140" r="44" fill="{SKIN}" {LINE}/>'
            f'<path d="M134 140 Q130 90 178 92 Q226 90 222 140 Q206 112 178 114 Q150 112 134 140 Z" fill="#3a2b22" {LINE}/>'
            f'<circle cx="148" cy="88" r="20" fill="#3a2b22" {THIN}/><circle cx="208" cy="88" r="20" fill="#3a2b22" {THIN}/>'
            f'<circle cx="208" cy="70" r="7" fill="#f48f9b"/>'
            + face(178, 146, 0.75))
    bunny = (f'<g transform="translate(206,236)">'
             f'<ellipse cx="0" cy="0" rx="28" ry="24" fill="#ffffff" {LINE}/>'
             f'<ellipse cx="-10" cy="-34" rx="7" ry="20" fill="#ffffff" {THIN}/><ellipse cx="8" cy="-34" rx="7" ry="20" fill="#ffffff" {THIN}/>'
             '<ellipse cx="-10" cy="-34" rx="3" ry="12" fill="#f9b7c6"/><ellipse cx="8" cy="-34" rx="3" ry="12" fill="#f9b7c6"/>'
             '<circle cx="-8" cy="-4" r="3" fill="#3a2b22"/><circle cx="8" cy="-4" r="3" fill="#3a2b22"/><circle cx="0" cy="4" r="3" fill="#f48f9b"/></g>')
    arm = f'<ellipse cx="180" cy="240" rx="14" ry="11" fill="{SKIN}" {THIN}/>'
    clouds = (f'<path d="M100 360 q0 -24 26 -22 q10 -20 32 -8 q24 -4 24 20 q14 8 0 18 h-76 q-14 -6 -6 -8 z" fill="#ffffff" {THIN}/>')
    stars = sparkle(60, 80, 0.8) + sparkle(110, 40, 0.5) + sparkle(360, 220, 0.6, "#f6c453")
    return moon + stars + ribbon + robe + head + bunny + arm + clouds


def antennae():
    """觸角: a big ladybug-like beetle head with two long antennae glowing at their tips."""
    glow = '<circle cx="112" cy="70" r="40" fill="#fff1a8" opacity=".7"/><circle cx="292" cy="62" r="40" fill="#fff1a8" opacity=".7"/>'
    ants = (f'<path d="M160 210 Q130 140 112 74" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
            f'<path d="M240 210 Q270 140 292 66" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
            '<path d="M160 210 Q130 140 112 74" fill="none" stroke="#f48f9b" stroke-width="4" stroke-linecap="round"/>'
            '<path d="M240 210 Q270 140 292 66" fill="none" stroke="#f48f9b" stroke-width="4" stroke-linecap="round"/>'
            f'<circle cx="112" cy="70" r="16" fill="#f48f9b" {LINE}/><circle cx="292" cy="62" r="16" fill="#f48f9b" {LINE}/>'
            '<circle cx="107" cy="65" r="5" fill="#fff"/><circle cx="287" cy="57" r="5" fill="#fff"/>')
    body = (f'<path d="M64 352 Q60 296 200 296 Q340 296 336 352 Q330 372 300 372 H100 Q70 372 64 352 Z" fill="#e8504a" {LINE}/>'
            '<path d="M200 300 V372" stroke="#8a6a55" stroke-width="5"/>'
            '<circle cx="124" cy="346" r="13" fill="#3f3a44"/><circle cx="276" cy="346" r="13" fill="#3f3a44"/>')
    head = (f'<ellipse cx="200" cy="262" rx="96" ry="72" fill="#3f3a44" {LINE}/>'
            '<circle cx="164" cy="254" r="22" fill="#ffffff"/><circle cx="236" cy="254" r="22" fill="#ffffff"/>'
            '<circle cx="168" cy="258" r="12" fill="#1e1a22"/><circle cx="232" cy="258" r="12" fill="#1e1a22"/>'
            '<circle cx="172" cy="252" r="4" fill="#fff"/><circle cx="236" cy="252" r="4" fill="#fff"/>'
            f'<ellipse cx="136" cy="290" rx="14" ry="8" fill="{BLUSH}" opacity=".85"/><ellipse cx="264" cy="290" rx="14" ry="8" fill="{BLUSH}" opacity=".85"/>'
            '<path d="M188 296 q12 10 24 0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>')
    marks = ('<path d="M72 120 l-18 -10 M76 90 l-20 4 M330 110 l18 -10 M328 80 l20 4" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/>')
    return glow + ants + marks + body + head


def oar():
    """船槳: one long wooden oar, its wide blade dipping into the water with a splash."""
    water = (f'<path d="M30 300 q28 -16 56 0 t56 0 t56 0 t56 0 t56 0 t56 0 V346 Q370 370 340 370 H60 Q30 370 30 346 Z" fill="#8fc3ea" {LINE}/>'
             '<path d="M50 340 q20 -10 40 0 M250 350 q20 -10 40 0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')
    shaft = (f'<path d="M70 50 L250 270" stroke="{INK}" stroke-width="24" stroke-linecap="round"/>'
             '<path d="M70 50 L250 270" stroke="#d9a877" stroke-width="14" stroke-linecap="round"/>'
             f'<path d="M58 36 L96 82" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
             '<path d="M58 36 L96 82" stroke="#a8743e" stroke-width="20" stroke-linecap="round"/>')
    blade = (f'<g transform="translate(286,306) rotate(-40)">'
             f'<path d="M0 -70 Q30 -64 34 -20 Q36 40 0 76 Q-36 40 -34 -20 Q-30 -64 0 -70 Z" fill="#e9be86" {LINE}/>'
             '<path d="M0 -60 V60" stroke="#d6a26c" stroke-width="5"/>'
             '<path d="M-18 -40 Q-22 0 -12 30" fill="none" stroke="#fff4e0" stroke-width="6" stroke-linecap="round"/></g>')
    over = '<path d="M244 330 q22 -12 44 0 t44 0 V362 H244 Z" fill="#8fc3ea" opacity=".8"/>'
    splash = "".join(f'<path d="M{x} {y} q-4 -14 4 -20 q8 6 4 20 z" fill="#bfe6f7" {THIN}/>'
                     for x, y in [(236, 288), (330, 280), (350, 300), (220, 300)])
    return water + shaft + blade + over + splash + sparkle(300, 80, 0.8) + sparkle(150, 220, 0.6, "#8fc3ea")


def convertible():
    """敞篷車: a red car with no roof, a driver with sunglasses whose scarf blows back in the wind."""
    driver = (f'<path d="M210 210 Q210 170 238 170 Q266 170 266 210 Z" fill="#8fc3ea" {LINE}/>'
              f'<circle cx="238" cy="146" r="28" fill="{SKIN}" {LINE}/>'
              f'<path d="M210 142 Q212 112 240 114 Q262 116 266 136 Q240 128 210 142 Z" fill="#f6c453" {THIN}/>'
              f'<path d="M212 136 Q170 120 140 136 Q170 140 212 150 Z" fill="#f6c453" {THIN}/>'
              f'<rect x="232" y="138" width="34" height="12" rx="5" fill="#3f3a44"/>'
              f'<path d="M226 168 Q170 160 120 182 Q170 176 230 178 Z" fill="#f48f9b" {THIN}/>'
              '<path d="M244 162 q6 4 12 0" fill="none" stroke="#5a4436" stroke-width="3" stroke-linecap="round"/>')
    car = (f'<path d="M30 270 Q30 226 70 220 L300 214 L326 220 Q370 228 372 270 V292 Q372 302 362 302 H40 Q30 302 30 292 Z" fill="#e8504a" {LINE}/>'
           '<path d="M50 236 H350" stroke="#f48f9b" stroke-width="6" stroke-linecap="round" opacity=".7"/>'
           f'<path d="M280 214 L306 160" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
           f'<path d="M286 216 L310 164 L322 166 L300 218 Z" fill="#dff1fb" {THIN}/>'
           f'<rect x="352" y="244" width="20" height="16" rx="5" fill="#fff1a8" {THIN}/>'
           f'<rect x="30" y="248" width="16" height="16" rx="5" fill="#f6c453" {THIN}/>'
           f'<path d="M150 226 V292" stroke="#b33a33" stroke-width="4"/>'
           f'<rect x="170" y="240" width="22" height="8" rx="4" fill="#ffffff" {THIN}/>')
    wheels = "".join(f'<circle cx="{x}" cy="302" r="36" fill="#3f3a44" {LINE}/><circle cx="{x}" cy="302" r="15" fill="#c9d1db" {THIN}/>'
                     for x in (100, 300))
    wind = ''.join(f'<path d="M{x} {y} h-50" stroke="#bcd7f5" stroke-width="6" stroke-linecap="round"/>' for x, y in [(100, 110), (80, 150), (120, 80)])
    return shadow(200, 340, 180, 9) + wind + driver + car + wheels + sparkle(330, 80, 0.8)


def city():
    """城市: a skyline of many tall buildings of different heights with lit windows."""
    out = [f'<circle cx="320" cy="76" r="30" fill="#f6c453" {THIN}/>']
    blds = [(30, 190, 60, "#bfe0f7"), (84, 120, 56, "#f9c6d0"), (134, 70, 64, "#c4b5ec"), (192, 150, 54, "#ffe08f"),
            (240, 100, 62, "#a9dcc8"), (296, 170, 70, "#f6b45a")]
    for x, top, w, c in blds:
        out.append(f'<rect x="{x}" y="{top}" width="{w}" height="{350 - top}" rx="4" fill="{c}" {LINE}/>')
        for wy in range(top + 18, 330, 30):
            for wx in range(x + 10, x + w - 14, 18):
                lit = (wx + wy) % 3 != 0
                out.append(f'<rect x="{wx}" y="{wy}" width="10" height="14" rx="2" fill="{"#fff8d6" if lit else "#8a9bb0"}"/>')
    out.append(f'<path d="M166 70 V40 M166 40 l10 6" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<rect x="20" y="346" width="360" height="16" rx="6" fill="#c9d1db" {THIN}/>')
    return shadow(200, 366, 180, 6) + "".join(out) + sparkle(60, 80, 0.8)


# ---------- ㄕ ----------

def ten():
    """十: a big puffy numeral 10 with ten dots in two rows under it."""
    one = "M92 104 L134 74 V262"
    zero = "M262 70 C200 70 186 130 186 168 C186 206 200 266 262 266 C324 266 338 206 338 168 C338 130 324 70 262 70 Z"
    num = ""
    for d, c in ((one, "#8fc3ea"), (zero, "#f48f9b")):
        num += (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="62" stroke-linecap="round" stroke-linejoin="round"/>'
                f'<path d="{d}" fill="none" stroke="{c}" stroke-width="52" stroke-linecap="round" stroke-linejoin="round"/>')
    shine = ('<path d="M130 104 V180" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".7"/>'
             '<path d="M216 120 Q226 96 250 90" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".7"/>')
    dots = "".join(f'<circle cx="{200 + (i - 2) * 46}" cy="{322 + row * 38}" r="15" fill="#f6c453" {LINE}/>'
                   for row in range(2) for i in range(5))
    return shadow(200, 296, 140, 8) + num + shine + dots + sparkle(56, 260, 0.7) + sparkle(356, 50, 0.6, "#a8d88a")


def persimmon():
    """柿子: two orange persimmons, squat rounded-square fruit, each with a flat four-leaf green cap on top."""
    def fruit(x, y, s):
        cap = "".join(f'<ellipse cx="0" cy="-30" rx="18" ry="34" transform="scale(1,.5) rotate({a})" fill="#6fae5a" {THIN}/>'
                      for a in (45, 135, 225, 315))
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<path d="M-100 -4 Q-104 -64 -50 -70 Q0 -74 50 -70 Q104 -64 100 -4 Q98 66 0 72 Q-98 66 -100 -4 Z" fill="#f5892e" {LINE}/>'
                '<path d="M-72 -24 Q-76 -48 -50 -54" fill="none" stroke="#ffd1a0" stroke-width="10" stroke-linecap="round"/>'
                f'<g transform="translate(0,-62)">{cap}<circle r="9" fill="#7cc36c" {THIN}/>'
                f'<rect x="-4" y="-22" width="8" height="18" rx="3" fill="#8a5a33" {THIN}/></g></g>')
    return (shadow(200, 352, 160, 9) + fruit(282, 270, 0.7) + fruit(160, 226, 1.06)
            + sparkle(330, 90, 0.8) + sparkle(60, 340, 0.6, "#a8d88a"))


def pomegranate():
    """石榴: a red pomegranate with its little crown, and a half split open full of shiny red seeds."""
    whole = (f'<g transform="translate(130,190)">'
             f'<circle r="96" fill="#d9483f" {LINE}/>'
             f'<path d="M-24 -86 L-30 -120 L-12 -104 L0 -126 L12 -104 L30 -120 L24 -86 Z" fill="#c23a33" {LINE}/>'
             '<path d="M-60 -40 Q-60 -66 -34 -74" fill="none" stroke="#f48f9b" stroke-width="12" stroke-linecap="round"/></g>')
    half = (f'<g transform="translate(262,262)">'
            f'<ellipse rx="98" ry="88" fill="#d9483f" {LINE}/>'
            f'<ellipse rx="80" ry="70" fill="#fbe7cf" {THIN}/>'
            '<path d="M0 -70 V70 M-80 0 H80" stroke="#f3d3b0" stroke-width="6"/>')
    seeds = []
    for x in range(-64, 70, 18):
        for y in range(-56, 60, 18):
            if (x / 76) ** 2 + (y / 64) ** 2 < 0.9 and abs(x) > 6 and abs(y) > 6:
                seeds.append(f'<ellipse cx="{x}" cy="{y}" rx="8" ry="9" fill="#e8384a" stroke="#a82230" stroke-width="2"/>'
                             f'<circle cx="{x - 2}" cy="{y - 3}" r="2.5" fill="#fff" opacity=".85"/>')
    half += "".join(seeds) + '</g>'
    loose = "".join(f'<ellipse cx="{x}" cy="{y}" rx="8" ry="9" fill="#e8384a" stroke="#a82230" stroke-width="2"/>' for x, y in [(90, 330), (118, 344), (66, 312)])
    return shadow(200, 352, 160, 9) + whole + half + loose + sparkle(330, 90, 0.8) + sparkle(50, 70, 0.6, "#f48f9b")


def sushi():
    """壽司: salmon and egg nigiri in front and two seaweed rolls behind, on a wooden sushi board with wasabi."""
    board = (f'<rect x="24" y="262" width="352" height="42" rx="10" fill="#c88f5a" {LINE}/>'
             f'<path d="M24 262 L60 196 H340 L376 262 Z" fill="#e9be86" {LINE}/>'
             f'<rect x="60" y="300" width="40" height="24" rx="4" fill="#a8743e" {THIN}/>'
             f'<rect x="300" y="300" width="40" height="24" rx="4" fill="#a8743e" {THIN}/>')
    def nigiri(x, top, color, stripe, band):
        g = (f'<path d="M{x - 56} 270 Q{x - 60} 216 {x} 216 Q{x + 60} 216 {x + 56} 270 Z" fill="#ffffff" {LINE}/>'
             + "".join(f'<ellipse cx="{x + dx}" cy="{y}" rx="6" ry="3.5" fill="#f3ede4"/>' for dx, y in [(-30, 256), (0, 260), (28, 252)])
             + f'<path d="M{x - 66} 230 Q{x - 60} {top} {x} {top - 4} Q{x + 66} {top} {x + 66} 230 Q{x} 216 {x - 66} 230 Z" fill="{color}" {LINE}/>')
        if stripe:
            g += "".join(f'<path d="M{x + dx} {top + 2} q8 12 4 24" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
                         for dx in (-36, -12, 12, 36))
        if band:
            g += f'<rect x="{x - 14}" y="{top - 8}" width="28" height="62" rx="4" fill="#2f4a3a" {THIN}/>'
        return g
    def roll(x, y):
        return (f'<rect x="{x - 38}" y="{y}" width="76" height="40" fill="#2f4a3a" {LINE}/>'
                f'<ellipse cx="{x}" cy="{y}" rx="38" ry="26" fill="#2f4a3a" {LINE}/>'
                f'<ellipse cx="{x}" cy="{y}" rx="28" ry="18" fill="#ffffff"/>'
                f'<ellipse cx="{x - 6}" cy="{y - 2}" rx="9" ry="6" fill="#f5892e"/><rect x="{x + 2}" y="{y - 4}" width="12" height="8" rx="2" fill="#8fd07d"/>')
    wasabi = f'<path d="M314 250 Q316 222 334 220 Q354 222 354 250 Z" fill="#a8d88a" {THIN}/>'
    return (shadow(200, 330, 170, 8) + '<g transform="translate(0,-14)">' + board + roll(150, 170) + roll(250, 170)
            + nigiri(110, 196, "#f9925a", True, False) + nigiri(236, 200, "#f6d061", False, True)
            + wasabi + '</g>' + sparkle(60, 90, 0.8) + sparkle(340, 110, 0.6, "#f48f9b"))


def french_fries():
    """薯條: a red carton overflowing with golden French fries."""
    fries = []
    for x, top, ang in [(124, 120, -14), (150, 92, -6), (178, 70, -2), (206, 84, 4), (232, 66, 8), (258, 100, 12),
                        (282, 126, 16), (140, 140, -10), (196, 110, 0), (246, 124, 6)]:
        fries.append(f'<g transform="rotate({ang} {x} 240)"><rect x="{x - 11}" y="{top}" width="22" height="{240 - top}" rx="5" fill="#f9d25a" {THIN}/>'
                     f'<rect x="{x - 6}" y="{top + 6}" width="5" height="{200 - top}" rx="2" fill="#fff2b0"/></g>')
    carton = (f'<path d="M90 180 Q200 214 310 180 L282 360 Q200 376 118 360 Z" fill="#e8504a" {LINE}/>'
              f'<path d="M90 180 Q120 220 150 196 Q176 230 200 200 Q224 230 250 196 Q280 220 310 180" fill="none" {LINE}/>'
              '<path d="M118 220 L132 340" stroke="#f48f9b" stroke-width="10" stroke-linecap="round" opacity=".8"/>'
              + face(200, 280, 1.1))
    return shadow(200, 366, 110, 8) + "".join(fries) + carton + sparkle(70, 100, 0.8) + sparkle(340, 130, 0.7, "#f48f9b")


def cave():
    """山洞: a rocky grey hill with a big dark arched cave opening, rocks and grass at its mouth."""
    hill = (f'<path d="M24 350 Q30 200 110 130 Q170 70 240 90 Q330 110 360 220 Q380 290 376 350 Z" fill="#b8b0a6" {LINE}/>'
            '<path d="M120 140 Q170 96 230 104" fill="none" stroke="#d6d0c8" stroke-width="12" stroke-linecap="round"/>'
            '<path d="M70 240 l30 -10 M290 170 l24 14 M320 260 l26 -6" stroke="#948a80" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M150 80 Q180 40 220 70 Q250 50 270 96 Q200 80 150 80 Z" fill="#a8d88a" {THIN}/>')
    mouth = (f'<path d="M106 350 Q104 210 200 200 Q300 210 296 350 Z" fill="#4a4044" {LINE}/>'
             '<path d="M140 350 Q140 250 200 244 Q262 250 262 350 Z" fill="#2c2528"/>'
             '<path d="M150 214 l8 22 l8 -18 l10 24 l8 -26 l10 20 l8 -22 l10 18 l8 -20" fill="#b8b0a6" stroke="#8a6a55" stroke-width="3" stroke-linejoin="round"/>'
             '<circle cx="186" cy="300" r="7" fill="#f6c453"/><circle cx="214" cy="300" r="7" fill="#f6c453"/>')
    rocks = (f'<ellipse cx="86" cy="344" rx="32" ry="20" fill="#cfc8bf" {THIN}/>'
             f'<ellipse cx="322" cy="342" rx="40" ry="24" fill="#cfc8bf" {THIN}/>'
             '<path d="M40 352 q6 -20 12 0 q6 -24 12 0 M346 352 q6 -20 12 0 q6 -24 12 0" fill="#8fd07d" stroke="#5f9e44" stroke-width="3"/>')
    return shadow(200, 356, 180, 8) + hill + mouth + rocks + sparkle(70, 80, 0.8)


def coral():
    """珊瑚: pink and orange branching coral under the sea with little fish and bubbles."""
    sea = '<circle cx="200" cy="200" r="168" fill="#bfe6f7" opacity=".7"/>'
    sand = f'<path d="M50 330 Q200 300 350 330 Q340 362 200 366 Q60 362 50 330 Z" fill="#f3e2c4" {THIN}/>'
    big = ("M200 330 V230 M200 260 Q160 240 150 180 M150 210 Q120 200 110 160 M200 230 Q210 170 190 120 "
           "M200 250 Q250 230 260 170 M260 200 Q290 190 296 150 M196 160 Q176 140 176 110")
    small = "M300 334 V290 M300 300 Q330 280 330 250 M300 300 Q276 280 280 256"
    small2 = "M96 334 V280 M96 300 Q70 280 74 250 M96 290 Q120 270 116 240"
    corals = _outlined(big, "#f48f9b", 20) + _outlined(small, "#f59a3c", 16) + _outlined(small2, "#b9a3e8", 16)
    fish = ""
    for x, y, c, f in [(300, 130, "#f6c453", 1), (90, 150, "#8fc3ea", -1)]:
        fish += (f'<g transform="translate({x},{y}) scale({f},1)"><path d="M-24 0 Q0 -22 24 0 Q0 22 -24 0 Z" fill="{c}" {THIN}/>'
                 f'<path d="M-22 0 L-40 -14 V14 Z" fill="{c}" {THIN}/><circle cx="10" cy="-3" r="3.5" fill="#3a2b22"/></g>')
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="#8fc3ea" stroke-width="2.5" opacity=".9"/>'
                      for x, y, r in [(230, 70, 9), (244, 48, 6), (160, 80, 7), (330, 200, 6)])
    return sea + sand + corals + fish + bubbles


def desert():
    """沙漠: rolling golden sand dunes under a hot sun, with a small cactus and wind lines."""
    sky_sun = (f'<circle cx="290" cy="96" r="50" fill="#f6c453" {LINE}/>'
               + "".join(f'<path d="M{290 + 64 * math.cos(math.radians(a)):.0f} {96 + 64 * math.sin(math.radians(a)):.0f} '
                         f'L{290 + 84 * math.cos(math.radians(a)):.0f} {96 + 84 * math.sin(math.radians(a)):.0f}" stroke="#f59a3c" stroke-width="7" stroke-linecap="round"/>'
                         for a in range(0, 360, 45)))
    back = f'<path d="M24 230 Q120 150 220 214 Q300 170 376 210 V300 H24 Z" fill="#f2c77a" {LINE}/>'
    front = (f'<path d="M24 290 Q140 210 260 280 Q320 250 376 268 V340 Q376 366 350 366 H50 Q24 366 24 340 Z" fill="#f6d58f" {LINE}/>'
             '<path d="M60 300 q30 -16 60 -4 M220 320 q30 -16 60 -4 M120 340 q30 -12 60 -2" fill="none" stroke="#e0b060" stroke-width="5" stroke-linecap="round"/>')
    cactus = (f'<g transform="translate(110,250) scale(.55)">'
              f'<rect x="-22" y="-110" width="44" height="130" rx="22" fill="#7cc36c" {LINE}/>'
              f'<path d="M-22 -40 H-50 Q-60 -40 -60 -50 V-80" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
              '<path d="M-22 -40 H-50 Q-60 -40 -60 -50 V-80" fill="none" stroke="#7cc36c" stroke-width="20" stroke-linecap="round"/></g>')
    heat = "".join(f'<path d="M{x} 150 q8 -10 0 -20 q-8 -10 0 -20" fill="none" stroke="#f59a3c" stroke-width="4" stroke-linecap="round" opacity=".6"/>'
                   for x in (90, 130, 170))
    return sky_sun + heat + back + cactus + front


def bookshelf():
    """書架: a tall wooden bookcase with three shelves packed full of colourful books."""
    case = (f'<rect x="64" y="34" width="272" height="326" rx="10" fill="#c99a72" {LINE}/>'
            f'<rect x="80" y="50" width="240" height="294" rx="4" fill="#8a5a3a" {THIN}/>')
    out = []
    colors = ["#e8504a", "#8fc3ea", "#f6c453", "#a8d88a", "#b9a3e8", "#f48f9b", "#f59a3c", "#a9dcc8"]
    for si, sy in enumerate((140, 240, 340)):
        x = 86
        k = si * 3
        while x < 300:
            w = 22 + (k * 7) % 14
            h = 70 + (k * 13) % 22
            c = colors[k % len(colors)]
            if k % 7 == 5 and x < 290:
                # one leaning book
                out.append(f'<rect x="{x + 4}" y="{sy - h}" width="{w}" height="{h}" rx="3" transform="rotate(14 {x + 4} {sy})" fill="{c}" {THIN}/>')
                x += w + 18
            else:
                out.append(f'<rect x="{x}" y="{sy - h}" width="{w}" height="{h}" rx="3" fill="{c}" {THIN}/>'
                           f'<path d="M{x + 5} {sy - h + 14} h{w - 10} M{x + 5} {sy - 16} h{w - 10}" stroke="#ffffff" stroke-width="3" opacity=".8"/>')
                x += w + 2
            k += 1
        out.append(f'<rect x="80" y="{sy}" width="240" height="12" fill="#c99a72" {THIN}/>')
    return shadow(200, 362, 150, 8) + case + "".join(out) + sparkle(360, 80, 0.8) + sparkle(40, 300, 0.6, "#f48f9b")


def cash_register():
    """收銀機: a shop cash register with a display, number buttons and its drawer open full of notes and coins."""
    display = (f'<path d="M150 70 H260 V120 H150 Z" fill="#a9dcc8" {LINE}/>'
               f'<rect x="164" y="82" width="82" height="26" rx="4" fill="#2f4a3a"/>'
               '<path d="M180 90 l4 -3 V104 M200 87 h8 v17 h-8 z M222 87 h8 v17 h-8 z" fill="none" stroke="#a8f0a0" stroke-width="3" stroke-linejoin="round"/>'
               f'<rect x="196" y="120" width="18" height="30" fill="#8fa0b0" {THIN}/>')
    body = (f'<path d="M70 150 H330 L350 268 H50 Z" fill="#8fc3ea" {LINE}/>'
            + "".join(f'<rect x="{x}" y="{y}" width="30" height="20" rx="5" fill="{c}" {THIN}/>'
                      for y in (170, 200, 230) for x, c in [(110, "#ffffff"), (150, "#ffffff"), (190, "#ffffff"), (230, "#ffffff")]
                      for _ in [0])
            + f'<rect x="270" y="172" width="40" height="76" rx="8" fill="#a8d88a" {THIN}/>')
    base = f'<rect x="44" y="266" width="312" height="44" rx="8" fill="#5f8fc0" {LINE}/>'
    drawer = (f'<path d="M70 306 H330 L340 360 H60 Z" fill="#e4dccf" {LINE}/>'
              f'<path d="M80 314 H320 L326 348 H74 Z" fill="#c9bfae" {THIN}/>'
              f'<rect x="88" y="300" width="60" height="30" rx="3" fill="#a8d88a" {THIN}/><circle cx="118" cy="315" r="8" fill="#ffffff" opacity=".8"/>'
              f'<rect x="152" y="298" width="60" height="30" rx="3" fill="#a8d88a" {THIN}/><circle cx="182" cy="313" r="8" fill="#ffffff" opacity=".8"/>'
              f'<rect x="218" y="302" width="56" height="28" rx="3" fill="#f9b7c6" {THIN}/>'
              + "".join(f'<circle cx="{x}" cy="{y}" r="11" fill="#f6c453" {THIN}/>' for x, y in [(290, 334), (310, 330), (300, 342)])
              + f'<rect x="170" y="348" width="60" height="10" rx="4" fill="#9aa3ad" {THIN}/>')
    flying = (f'<circle cx="60" cy="110" r="16" fill="#f6c453" {THIN}/><circle cx="346" cy="96" r="13" fill="#f6c453" {THIN}/>')
    return shadow(200, 366, 160, 7) + display + body + base + drawer + flying + sparkle(100, 60, 0.7) + sparkle(320, 50, 0.6)


def lettuce():
    """生菜: a loose round head of light-green lettuce with frilly ruffled leaf edges."""
    def leaf(cx, cy, rx, ry, fill, rot):
        pts = []
        n = 26
        for i in range(n + 1):
            a = 2 * math.pi * i / n
            k = 1 + (0.08 if i % 2 else -0.04)
            pts.append((cx + rx * k * math.cos(a), cy + ry * k * math.sin(a)))
        d = "M" + " ".join(f"Q{(pts[i][0] + pts[i + 1][0]) / 2 + 3:.1f} {(pts[i][1] + pts[i + 1][1]) / 2 - 3:.1f} {pts[i + 1][0]:.1f} {pts[i + 1][1]:.1f}" for i in range(n))
        d = f"M{pts[0][0]:.1f} {pts[0][1]:.1f} " + d[1:] + " Z"
        return f'<path d="{d}" transform="rotate({rot} {cx} {cy})" fill="{fill}" {LINE}/>'
    out = [leaf(200, 236, 160, 118, "#7cc36c", 0),
           leaf(130, 210, 90, 80, "#a8d88a", -20), leaf(270, 210, 90, 80, "#a8d88a", 20),
           leaf(200, 190, 96, 84, "#c6eaa0", 0), leaf(200, 176, 52, 46, "#e2f5c6", 0)]
    veins = ('<path d="M200 300 V200 M200 260 Q160 230 140 200 M200 260 Q240 230 262 200 M200 290 Q140 280 100 250 M200 290 Q260 280 300 250" '
             'fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".75"/>')
    return shadow(200, 356, 160, 10) + "".join(out) + veins + sparkle(70, 80, 0.8) + sparkle(340, 70, 0.6, "#a8d88a")


ART = {
    "shop-sign": shop_sign, "cutting-board": cutting_board, "pork-knuckle": pork_knuckle,
    "bamboo-pole": bamboo_pole, "pillar": pillar, "beads": beads, "school-uniform": school_uniform,
    "paper-fan": paper_fan, "baton": baton, "fingerprint": fingerprint, "pheasant": pheasant,
    "wings": wings, "kitchen": kitchen, "pangolin": pangolin, "ship-captain": ship_captain, "gears": gears,
    "dress-shirt": dress_shirt, "tea-bag": tea_bag, "daisy": daisy, "hoe": hoe, "skunk": skunk,
    "woolly-mammoth": woolly_mammoth, "vinyl-record": vinyl_record, "shop-window": shop_window,
    "great-wall": great_wall, "change": change, "antennae": antennae, 
    "convertible": convertible, "city": city,
    "ten": ten, "persimmon": persimmon, "pomegranate": pomegranate, "sushi": sushi,
    "french-fries": french_fries, "cave": cave, "coral": coral, "desert": desert,
    "bookshelf": bookshelf, "cash-register": cash_register, "lettuce": lettuce,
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
