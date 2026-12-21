#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part f.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_f.py                  # every picture in this part
    python3 scripts/zhuyin_art_f.py kangaroo         # one picture
    python3 scripts/zhuyin_art_f.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _smooth(pts):
    """A smooth path through the points (Catmull-Rom turned into cubic Béziers)."""
    d = [f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"]
    for i in range(len(pts) - 1):
        p0 = pts[i - 1] if i > 0 else pts[i]
        p1, p2 = pts[i], pts[i + 1]
        p3 = pts[i + 2] if i + 2 < len(pts) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d.append(f"C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}")
    return " ".join(d)


def _eye(x, y, s=1.0):
    return (f'<ellipse cx="{x}" cy="{y}" rx="{7 * s}" ry="{9 * s}" fill="{EYE}"/>'
            f'<circle cx="{x + 2.5 * s}" cy="{y - 3.5 * s}" r="{2.8 * s}" fill="#fff"/>')


def _cheek(x, y, s=1.0):
    return f'<ellipse cx="{x}" cy="{y}" rx="{11 * s}" ry="{7 * s}" fill="{BLUSH}" opacity=".75"/>'


# ---------- ㄉ ----------

def kangaroo():
    """袋鼠: a mother kangaroo standing on her tail with a joey peeking out of the pouch."""
    coat, dark, belly = "#d9a06a", "#bf8550", "#f6dcbc"
    out = [shadow(220, 352, 150, 12)]
    out.append(f'<path d="M240 300 C290 300 330 318 372 352 Q360 366 340 360 C300 344 262 340 226 338 Z" fill="{dark}" {LINE}/>')
    out.append(f'<path d="M116 352 Q112 330 140 326 L222 322 Q246 324 240 346 Q236 358 216 358 L128 360 Q116 360 116 352 Z" fill="{dark}" {LINE}/>')
    out.append(f'<path d="M178 132 C138 160 120 240 134 300 C146 346 236 352 262 312 C284 270 262 190 226 146 C212 128 192 124 178 132 Z" '
               f'fill="{coat}" {LINE}/>')
    out.append(f'<ellipse cx="216" cy="306" rx="44" ry="40" fill="{coat}" {LINE}/>')
    out.append(f'<ellipse cx="204" cy="258" rx="46" ry="76" fill="{belly}"/>')
    # joey in the pouch
    out.append(f'<path d="M182 252 L176 222 Q190 228 194 244 Z M226 252 L236 222 Q220 226 216 244 Z" fill="{coat}" {THIN}/>')
    out.append(f'<ellipse cx="206" cy="262" rx="30" ry="25" fill="{coat}" {THIN}/>')
    out.append(_eye(194, 260, 0.6) + _eye(218, 260, 0.6) + '<ellipse cx="206" cy="270" rx="4" ry="3" fill="#5a4436"/>')
    out.append(f'<path d="M158 274 Q206 300 256 272 L252 300 Q206 322 162 302 Z" fill="{belly}" {THIN}/>')
    out.append(f'<path d="M160 276 Q206 300 254 274" fill="none" {LINE}/>')
    # arms
    out.append(f'<path d="M168 198 q-34 10 -36 38 q10 6 18 -2 q4 -18 26 -22 Z" fill="{coat}" {THIN}/>')
    out.append(f'<path d="M236 196 q30 14 26 40 q-10 4 -18 -4 q0 -16 -18 -24 Z" fill="{coat}" {THIN}/>')
    # head
    out.append(f'<path d="M148 60 L138 6 Q166 20 170 56 Z" fill="{coat}" {LINE}/><path d="M150 52 L146 22 Q160 32 162 50 Z" fill="#f2b8a6"/>')
    out.append(f'<path d="M196 58 L216 8 Q230 34 210 64 Z" fill="{coat}" {LINE}/><path d="M200 56 L214 24 Q220 40 208 58 Z" fill="#f2b8a6"/>')
    out.append(f'<path d="M126 108 C120 70 150 50 180 54 C214 58 226 86 218 116 C212 140 184 150 160 146 C140 142 130 128 126 108 Z" '
               f'fill="{coat}" {LINE}/>')
    out.append(f'<path d="M130 112 C110 116 96 126 100 140 C106 154 136 152 156 140 Z" fill="{coat}" {LINE}/>')
    out.append('<ellipse cx="102" cy="132" rx="7" ry="6" fill="#5a4436"/>')
    out.append(_eye(156, 98) + _eye(194, 96) + _cheek(196, 122))
    out.append(f'<path d="M118 148 q12 6 22 -2" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>')
    return "".join(out)


def telephone():
    """電話: a classic desk phone with a rotary dial, handset and curly cord."""
    red, light = "#ec6a62", "#f6a19a"
    out = [shadow(210, 352, 140, 12)]
    base = [(96, 186), (76, 204), (64, 240), (62, 280), (72, 314), (104, 322)]
    seg = []
    for i in range(len(base) - 1):
        for k in range(12):
            t = k / 12
            seg.append((base[i][0] + (base[i + 1][0] - base[i][0]) * t, base[i][1] + (base[i + 1][1] - base[i][1]) * t))
    seg.append(base[-1])
    coil = [(x + 11 * math.cos(j * 1.1), y + 11 * math.sin(j * 1.1)) for j, (x, y) in enumerate(seg)]
    cord = _smooth(coil)
    out.append(f'<path d="{cord}" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(f'<path d="{cord}" fill="none" stroke="{red}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(f'<path d="M98 340 L126 204 Q130 186 150 186 H250 Q270 186 274 204 L302 340 Q304 352 290 352 H110 Q96 352 98 340 Z" fill="{red}" {LINE}/>')
    out.append('<path d="M128 214 L112 320" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>')
    out.append(f'<circle cx="200" cy="276" r="58" fill="#fffaf0" {LINE}/>')
    for k in range(10):
        a = math.radians(-60 + k * 27)
        out.append(f'<circle cx="{200 + 38 * math.cos(a):.1f}" cy="{276 + 38 * math.sin(a):.1f}" r="9" fill="#f3dccf" {THIN}/>')
    out.append(f'<circle cx="200" cy="276" r="16" fill="{light}" {THIN}/>')
    # cradle and handset
    out.append(f'<path d="M138 190 v-18 h30 v18 M232 190 v-18 h30 v18" fill="#d9534f" {THIN}/>')
    out.append(f'<path d="M84 166 C84 118 118 96 150 108 Q200 126 250 108 C282 96 316 118 316 166 Q316 182 300 182 H268 Q252 182 254 164 '
               f'Q256 146 236 148 Q200 154 164 148 Q144 146 146 164 Q148 182 132 182 H100 Q84 182 84 166 Z" fill="{red}" {LINE}/>')
    out.append('<path d="M110 124 q30 -14 60 -2" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".55"/>')
    out.append(sparkle(336, 90, 0.9) + sparkle(70, 80, 0.7, "#f9b7c6"))
    return "".join(out)


def lantern():
    """燈籠: a red Chinese lantern with gold caps and a gold tassel."""
    red, gold = "#e8504a", "#f6c453"
    out = [f'<path d="M200 30 V80" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>',
           f'<circle cx="200" cy="28" r="10" fill="none" stroke="{INK}" stroke-width="5"/>']
    out.append(f'<path d="M200 296 V318" stroke="{gold}" stroke-width="8"/>')
    out.append(f'<circle cx="200" cy="320" r="10" fill="{gold}" {THIN}/>')
    out.append(f'<path d="M186 326 H214 L222 384 Q200 392 178 384 Z" fill="{gold}" {THIN}/>')
    out.append('<path d="M190 340 V380 M200 340 V384 M210 340 V380" stroke="#d99a2a" stroke-width="3"/>')
    out.append(f'<ellipse cx="200" cy="188" rx="140" ry="106" fill="{red}" {LINE}/>')
    for dx in (-96, -50, 0, 50, 96):
        rx = abs(dx) or 1
        if dx == 0:
            out.append('<path d="M200 84 V292" stroke="#c43c38" stroke-width="5"/>')
        else:
            sweep = 0 if dx < 0 else 1
            out.append(f'<path d="M200 84 A{rx} 104 0 0 {sweep} 200 292" fill="none" stroke="#c43c38" stroke-width="5"/>')
    out.append('<path d="M100 140 q12 -36 52 -48" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".5"/>')
    out.append(f'<rect x="138" y="70" width="124" height="28" rx="10" fill="{gold}" {LINE}/>')
    out.append(f'<rect x="138" y="278" width="124" height="28" rx="10" fill="{gold}" {LINE}/>')
    out.append(f'<circle cx="200" cy="200" r="46" fill="#f9d77a" {THIN}/>')
    out.append(face(200, 192, 0.85))
    out.append(sparkle(70, 300, 0.8) + sparkle(340, 70, 0.9))
    return "".join(out)


def unicorn():
    """獨角獸: a white unicorn with a rainbow mane and tail and a gold horn."""
    coat, shade = "#fffdf8", "#efe6f6"
    rb = ["#f48f9b", "#f6b26b", "#f6d453", "#8fd07d", "#7fb8ea", "#b69ae0"]
    out = [shadow(214, 352, 140, 12), '<g transform="translate(14,24) scale(0.92)">']
    # rainbow tail
    for i, c in enumerate(rb):
        out.append(f'<path d="M{300 + i * 3} {196 + i * 7} C{340 + i * 4} {200 + i * 6} {360 - i * 2} {250 + i * 6} {340 - i * 4} {300 + i * 2}" '
                   f'fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>')
    for i, c in enumerate(rb):
        out.append(f'<path d="M{300 + i * 3} {196 + i * 7} C{340 + i * 4} {200 + i * 6} {360 - i * 2} {250 + i * 6} {340 - i * 4} {300 + i * 2}" '
                   f'fill="none" stroke="{c}" stroke-width="12" stroke-linecap="round"/>')
    for x, c in [(132, coat), (174, coat), (244, shade), (284, shade)]:
        out.append(f'<rect x="{x}" y="232" width="28" height="100" rx="10" fill="{c}" {LINE}/>')
        out.append(f'<rect x="{x - 2}" y="318" width="32" height="22" rx="6" fill="#c9b2ee" {THIN}/>')
    out.append(f'<ellipse cx="220" cy="214" rx="104" ry="58" fill="{coat}" {LINE}/>')
    out.append(f'<path d="M124 230 C120 170 112 140 98 112 L156 84 C176 120 190 160 200 210 Z" fill="{coat}"/>')
    out.append(f'<path d="M126 196 C120 160 112 140 98 112 M156 84 C176 120 186 150 194 176" fill="none" {LINE}/>')
    out.append(f'<path d="M92 68 C120 48 160 62 162 96 C166 120 138 132 118 150 C100 168 62 172 52 150 C42 128 70 108 80 92 Z" '
               f'fill="{coat}" {LINE}/>')
    out.append(f'<path d="M56 150 C46 128 60 116 78 116 C96 116 108 132 102 150 C96 168 64 172 56 150 Z" fill="#fbe1ea" {THIN}/>')
    out.append('<ellipse cx="70" cy="140" rx="5" ry="4" fill="#5a4436"/>')
    out.append(f'<path d="M70 158 q10 6 20 -2" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>')
    out.append(f'<path d="M134 66 L138 28 Q158 48 152 72 Z" fill="{coat}" {LINE}/>')
    # rainbow mane: puffs down the neck
    puffs = [(128, 52, 18), (150, 62, 18), (162, 86, 19), (172, 112, 19), (182, 138, 18), (192, 164, 17), (200, 188, 15)]
    for (x, y, r), c in zip(puffs, rb + rb):
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" {THIN}/>')
    out.append(f'<path d="M100 60 q10 -24 36 -16 q-8 20 -36 16 Z" fill="{rb[5]}" {THIN}/>')
    # golden horn
    out.append(f'<path d="M100 66 L92 -6 L124 58 Z" fill="#f6d453" {LINE}/>')
    out.append('<path d="M98 50 l18 -6 M96 32 l14 -5 M94 14 l9 -3" stroke="#d9a32a" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<ellipse cx="122" cy="100" rx="8" ry="10" fill="{EYE}"/><circle cx="125" cy="96" r="3" fill="#fff"/>')
    out.append('<path d="M112 88 l-6 -6 M118 86 l-2 -8 M126 86 l2 -8" stroke="#5a4436" stroke-width="3" stroke-linecap="round"/>')
    out.append(f'<ellipse cx="110" cy="124" rx="11" ry="7" fill="{BLUSH}" opacity=".75"/>')
    out.append('</g>')
    out.append(sparkle(320, 70, 1.0) + sparkle(46, 250, 0.7, "#b69ae0") + sparkle(250, 110, 0.6, "#f9b7c6"))
    return "".join(out)


# ---------- ㄊ ----------

def sun():
    """太陽: a smiling sun with rays."""
    out = []
    for k in range(12):
        a = math.radians(k * 30)
        r0, r1, w = 112, 168 if k % 2 == 0 else 150, 0.17
        pts = [(200 + r0 * math.cos(a - w), 200 + r0 * math.sin(a - w)), (200 + r1 * math.cos(a), 200 + r1 * math.sin(a)),
               (200 + r0 * math.cos(a + w), 200 + r0 * math.sin(a + w))]
        out.append(f'<path d="M{pts[0][0]:.1f} {pts[0][1]:.1f} L{pts[1][0]:.1f} {pts[1][1]:.1f} L{pts[2][0]:.1f} {pts[2][1]:.1f} Z" '
                   f'fill="#f7a945" {LINE}/>')
    out.append(f'<circle cx="200" cy="200" r="108" fill="#f8d250" {LINE}/>')
    out.append('<path d="M126 160 q14 -40 56 -54" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".6"/>')
    out.append(face(200, 200, 1.35))
    return "".join(out)


def slippers():
    """拖鞋: a pair of blue-and-white slide slippers seen from above."""
    def one(x, rot, flip):
        s = -1 if flip else 1
        sole = (f'M0 -140 C{s * 46} -140 {s * 58} -90 {s * 54} -40 C{s * 50} 20 {s * 56} 70 {s * 46} 110 '
                f'C{s * 36} 146 {-s * 36} 146 {-s * 46} 110 C{-s * 56} 70 {-s * 50} 20 {-s * 56} -40 C{-s * 60} -100 {-s * 40} -140 0 -140 Z')
        return (f'<g transform="translate({x},200) rotate({rot})">'
                f'<path d="{sole}" transform="translate(0,9)" fill="#4f86c6" {LINE}/>'
                f'<path d="{sole}" fill="#fffdf8" {LINE}/>'
                f'<ellipse cx="0" cy="96" rx="26" ry="20" fill="#e8eef6"/>'
                f'<path d="M{-s * 64} -58 C{-s * 50} -100 {s * 50} -100 {s * 64} -58 L{s * 64} 0 C{s * 30} -16 {-s * 30} -16 {-s * 64} 0 Z" '
                f'fill="#5b93d3" {LINE}/>'
                f'<path d="M-36 -64 h72 M-40 -40 h80" stroke="#8fc0f0" stroke-width="5" stroke-linecap="round"/>'
                '</g>')
    return (shadow(200, 360, 140, 10) + one(136, -10, False) + one(266, 10, True)
            + sparkle(330, 54, 0.8) + sparkle(60, 340, 0.6, "#8fc3ea"))


def donut():
    """甜甜圈: a pink frosted donut with sprinkles."""
    out = [shadow(200, 336, 150, 14)]
    out.append(f'<ellipse cx="200" cy="216" rx="160" ry="118" fill="#e2a965" {LINE}/>')
    icing = []
    n = 16
    for k in range(n + 1):
        a = 2 * math.pi * k / n
        r = 1.0 if k % 2 == 0 else 0.9
        icing.append((200 + 146 * r * math.cos(a), 204 + 104 * r * math.sin(a) + (12 if k % 2 else 0) * max(0, math.sin(a))))
    out.append(f'<path d="{_smooth(icing)} Z" fill="#f7a6c0" {LINE}/>')
    out.append(f'<ellipse cx="200" cy="200" rx="48" ry="32" fill="#e2a965" {LINE}/>')
    out.append('<path d="M156 200 a44 26 0 0 1 88 0 a44 30 0 0 0 -88 0 Z" fill="#c98d55"/>')
    out.append('<path d="M84 180 q20 -54 90 -70" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".6"/>')
    cols = ["#8fc3ea", "#f6d453", "#ffffff", "#8fd07d", "#b69ae0", "#ec5b56"]
    spr = [(108, 214, 20), (130, 150, -30), (176, 128, 60), (240, 126, -10), (284, 150, 40), (310, 206, -50), (286, 258, 20),
           (236, 272, -40), (170, 272, 30), (118, 252, -60), (262, 186, 80), (140, 196, 70), (206, 252, 0), (204, 150, 90)]
    for i, (x, y, r) in enumerate(spr):
        out.append(f'<rect x="{x - 9}" y="{y - 3.5}" width="18" height="7" rx="3.5" fill="{cols[i % len(cols)]}" '
                   f'stroke="#c47a8e" stroke-width="1.5" transform="rotate({r} {x} {y})"/>')
    out.append(sparkle(340, 80, 0.9) + sparkle(60, 90, 0.6, "#f9b7c6"))
    return "".join(out)


def swan():
    """天鵝: a white swan gliding on water with an S-shaped neck and an orange beak with a black knob."""
    out = []
    out.append(f'<ellipse cx="210" cy="334" rx="170" ry="34" fill="#bfe1f5" {THIN}/>')
    out.append('<path d="M70 336 q20 -10 40 0 q20 10 40 0 M250 344 q20 -10 40 0 q20 10 40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    neck = _smooth([(176, 300), (150, 250), (150, 196), (180, 150), (188, 108), (166, 78), (132, 80)])
    out.append(f'<path d="M110 300 C100 250 160 236 220 240 C300 244 360 240 372 196 C384 260 360 330 260 336 H150 Q110 334 110 300 Z" '
               f'fill="#fffdf8" {LINE}/>')
    out.append(f'<path d="{neck}" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/>')
    out.append(f'<path d="{neck}" fill="none" stroke="#fffdf8" stroke-width="30" stroke-linecap="round"/>')
    out.append(f'<path d="M182 290 C200 230 280 200 350 214 C340 250 314 266 290 268 C304 280 296 300 270 302 C250 316 210 316 182 290 Z" '
               f'fill="#f4efe6" {LINE}/>')
    out.append('<path d="M226 270 q30 -14 70 -20 M218 290 q30 -8 56 -8" fill="none" stroke="#d8cfc0" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<ellipse cx="150" cy="82" rx="30" ry="24" fill="#fffdf8" {LINE}/>')
    out.append(f'<path d="M128 74 Q112 70 106 80 Q118 86 128 92 Z" fill="#3f3a3a" {THIN}/>')
    out.append(f'<path d="M126 78 L72 100 Q70 108 80 108 L128 94 Z" fill="#f28c38" {LINE}/>')
    out.append(f'<circle cx="122" cy="72" r="9" fill="#3f3a3a" {THIN}/>')
    out.append(_eye(148, 76, 0.85) + _cheek(156, 96, 0.8))
    out.append(sparkle(330, 90, 0.9) + sparkle(64, 220, 0.6, "#bfe6fb"))
    return "".join(out)


def ladder():
    """梯子: a wooden ladder leaning against a wall."""
    wood, dark = "#e2b27a", "#c98d55"
    out = [shadow(200, 362, 120, 10)]
    out.append('<rect x="300" y="30" width="70" height="330" rx="8" fill="#f3e6d6" stroke="#d9c6b0" stroke-width="4"/>')
    out.append('<path d="M300 100 h70 M300 180 h70 M300 260 h70 M335 30 v70 M318 100 v80 M352 180 v80 M330 260 v100" stroke="#e3d2be" stroke-width="4"/>')
    g = ['<g transform="rotate(14 200 360)">']
    for y in range(90, 350, 50):
        g.append(f'<rect x="138" y="{y - 9}" width="124" height="18" rx="7" fill="{wood}" {THIN}/>')
    for x in (126, 256):
        g.append(f'<rect x="{x}" y="40" width="22" height="320" rx="9" fill="{dark}" {LINE}/>')
        g.append(f'<path d="M{x + 7} 60 V200" stroke="#f0c896" stroke-width="5" stroke-linecap="round"/>')
    g.append('</g>')
    out += g
    return "".join(out)


# ---------- ㄋ ----------

def alarm_clock():
    """鬧鐘: a red twin-bell alarm clock ringing."""
    red = "#ec5b56"
    out = [shadow(200, 362, 110, 10)]
    out.append(f'<path d="M128 300 L100 350 M272 300 L300 350" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>')
    out.append(f'<path d="M128 300 L100 350 M272 300 L300 350" stroke="#c9ccd6" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<path d="M200 82 V60" stroke="{INK}" stroke-width="6"/><path d="M180 58 h40" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>')
    for side in (-1, 1):
        cx = 200 + side * 88
        out.append(f'<path d="M{200 + side * 52} 120 L{cx} 96" stroke="{INK}" stroke-width="6"/>')
        out.append(f'<g transform="rotate({side * 30} {cx} 96)"><path d="M{cx - 44} 110 Q{cx - 44} 52 {cx} 52 Q{cx + 44} 52 {cx + 44} 110 Z" '
                   f'fill="#f6c453" {LINE}/><circle cx="{cx}" cy="46" r="8" fill="#f6c453" {THIN}/></g>')
    out.append(f'<circle cx="200" cy="220" r="120" fill="{red}" {LINE}/>')
    out.append(f'<circle cx="200" cy="220" r="96" fill="#fffdf8" {LINE}/>')
    for k in range(12):
        a = math.radians(k * 30)
        r0 = 74 if k % 3 == 0 else 80
        out.append(f'<path d="M{200 + r0 * math.sin(a):.1f} {220 - r0 * math.cos(a):.1f} L{200 + 88 * math.sin(a):.1f} {220 - 88 * math.cos(a):.1f}" '
                   f'stroke="{INK}" stroke-width="{6 if k % 3 == 0 else 4}" stroke-linecap="round"/>')
    out.append(f'<path d="M200 220 L200 158 M200 220 L246 238" stroke="{EYE}" stroke-width="9" stroke-linecap="round"/>')
    out.append(f'<circle cx="200" cy="220" r="9" fill="{red}" {THIN}/>')
    out.append('<path d="M110 170 q14 -40 50 -58" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/>')
    for side in (-1, 1):
        x = 200 + side * 150
        out.append(f'<path d="M{x} 150 q{side * 16} 20 0 40 M{x + side * 22} 136 q{side * 18} 34 0 68" fill="none" '
                   f'stroke="#f6a64a" stroke-width="6" stroke-linecap="round"/>')
    return "".join(out)


def baby_bottle():
    """奶瓶: a baby bottle full of milk with a rubber teat."""
    out = [shadow(200, 366, 80, 10)]
    out.append(f'<path d="M184 110 C184 80 178 62 200 40 C222 62 216 80 216 110 Z" fill="#f6d2a8" {LINE}/>')
    out.append(f'<path d="M156 126 Q156 104 176 104 H224 Q244 104 244 126 V132 H156 Z" fill="#f6d2a8" {LINE}/>')
    out.append(f'<rect x="140" y="128" width="120" height="42" rx="12" fill="#8fc3ea" {LINE}/>')
    out.append('<path d="M152 140 v18 M168 140 v18 M184 140 v18 M200 140 v18 M216 140 v18 M232 140 v18 M248 140 v18" stroke="#6aa6d6" stroke-width="3"/>')
    out.append(f'<path d="M148 170 H252 V330 Q252 358 224 358 H176 Q148 358 148 330 Z" fill="#eef7fc" {LINE}/>')
    out.append('<path d="M151 222 H249 V330 Q249 355 224 355 H176 Q151 355 151 330 Z" fill="#ffffff"/>')
    out.append(f'<path d="M150 222 H250" stroke="#d6e6f0" stroke-width="4"/>')
    out.append('<path d="M230 196 h16 M234 230 h12 M230 264 h16 M234 298 h12" stroke="#8fc3ea" stroke-width="4" stroke-linecap="round"/>')
    out.append('<path d="M166 190 V320" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".9"/>')
    out.append(f'<path d="M148 170 H252 V330 Q252 358 224 358 H176 Q148 358 148 330 Z" fill="none" {LINE}/>')
    out.append(face(196, 280, 0.75, eye_gap=22))
    out.append(sparkle(300, 90, 0.8) + sparkle(96, 220, 0.6, "#bfe6fb"))
    return "".join(out)


def _child(boy):
    out = [shadow(200, 372, 90, 9)]
    hair = "#5a3d2e"
    # legs and shoes
    for x in (176, 224):
        out.append(f'<rect x="{x - 12}" y="290" width="24" height="64" rx="10" fill="{SKIN}" {THIN}/>')
        out.append(f'<path d="M{x - 18} 368 Q{x - 20} 348 {x} 348 Q{x + 22} 348 {x + 22} 368 Z" fill="{"#5b93d3" if boy else "#ec5b56"}" {THIN}/>')
    # arms
    out.append(f'<path d="M150 214 Q122 250 126 290" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>')
    out.append(f'<path d="M150 214 Q122 250 126 290" fill="none" stroke="{SKIN}" stroke-width="18" stroke-linecap="round"/>')
    out.append(f'<path d="M250 214 Q278 250 274 290" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>')
    out.append(f'<path d="M250 214 Q278 250 274 290" fill="none" stroke="{SKIN}" stroke-width="18" stroke-linecap="round"/>')
    out.append(f'<circle cx="126" cy="292" r="14" fill="{SKIN}" {THIN}/><circle cx="274" cy="292" r="14" fill="{SKIN}" {THIN}/>')
    if boy:
        out.append(f'<path d="M156 270 H244 L250 316 H208 L200 296 L192 316 H150 Z" fill="#5b93d3" {LINE}/>')
        out.append(f'<path d="M160 200 Q200 190 240 200 L268 232 L248 246 L242 236 V280 H158 V236 L152 246 L132 232 Z" fill="#f6c453" {LINE}/>')
        out.append('<path d="M180 252 h40" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>')
        out.append('<path d="M160 222 H240" stroke="#ec8a5a" stroke-width="8"/>')
    else:
        out.append(f'<path d="M168 200 Q200 192 232 200 L270 310 Q200 326 130 310 Z" fill="#f7a6c0" {LINE}/>')
        out.append(f'<path d="M168 200 Q200 192 232 200 L240 226 Q200 236 160 226 Z" fill="#fbd0de" {THIN}/>')
        out.append(''.join(f'<circle cx="{x}" cy="{y}" r="5" fill="#fff" opacity=".9"/>' for x, y in [(176, 260), (220, 270), (198, 292), (156, 296), (244, 296)]))
    out.append(f'<rect x="186" y="180" width="28" height="24" rx="8" fill="{SKIN}" {THIN}/>')
    if not boy:
        for side in (-1, 1):
            x = 200 + side * 84
            out.append(f'<path d="M{200 + side * 60} 110 Q{x + side * 26} 120 {x + side * 6} 176 Q{x - side * 12} 150 {200 + side * 56} 132 Z" fill="{hair}" {LINE}/>')
            out.append(f'<g transform="translate({200 + side * 64},102)"><path d="M0 0 L{side * 20} -18 L{side * 24} 12 Z M0 0 L{-side * 4} -24 L{side * 18} -20 Z" '
                       f'fill="#f48f9b" {THIN}/><circle r="7" fill="#f48f9b" {THIN}/></g>')
    out.append(f'<ellipse cx="200" cy="122" rx="66" ry="64" fill="{SKIN}" {LINE}/>')
    if boy:
        out.append(f'<path d="M134 128 C122 72 160 50 202 52 C246 52 280 76 266 130 C262 110 254 96 240 90 C220 98 184 96 164 80 C154 96 140 106 134 128 Z" '
                   f'fill="{hair}" {LINE}/>')
    else:
        out.append(f'<path d="M134 130 C126 76 162 52 202 54 C244 54 278 80 266 130 C252 104 232 92 210 90 C184 102 156 108 134 130 Z" '
                   f'fill="{hair}" {LINE}/>')
    out.append(face(200, 132, 0.9, eye_gap=22))
    return "".join(out)


def girl():
    """女孩: a little girl with pigtails and a pink dress."""
    return _child(False) + sparkle(330, 80, 0.8, "#f9b7c6")


def boy():
    """男孩: a little boy with short hair, a T-shirt and shorts."""
    return _child(True) + sparkle(330, 80, 0.8)


def diaper():
    """尿布: a puffy white baby diaper with big tape tabs, ruffled leg cuffs and a duck print."""
    out = [shadow(200, 356, 120, 10)]
    shape = ('M64 120 Q64 100 84 100 H316 Q336 100 336 120 L334 170 Q296 190 280 236 Q266 290 262 324 '
             'Q200 360 138 324 Q134 290 120 236 Q104 190 66 170 Z')
    out.append(f'<path d="{shape}" fill="#fffdf8" {LINE}/>')
    # quilted padding
    out.append('<path d="M150 250 Q200 266 250 250 M144 290 Q200 306 256 290 M176 140 V330 M224 140 V330" '
               'fill="none" stroke="#efe4d2" stroke-width="4" stroke-linecap="round"/>')
    # ruffled leg cuffs
    for side in (-1, 1):
        pts = []
        for k in range(9):
            t = k / 8
            x = 200 + side * (132 - 62 * t)
            y = 176 + 150 * t
            pts.append(f"{'M' if k == 0 else 'L'}{x:.0f} {y:.0f}")
        out.append(f'<path d="{" ".join(pts)}" fill="none" stroke="#a9dcc8" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 13"/>')
    # waistband
    out.append(f'<path d="M64 120 Q64 100 84 100 H316 Q336 100 336 120 V138 H64 Z" fill="#cfe6f8" {THIN}/>')
    out.append('<path d="M92 120 h216" stroke="#9cc7ea" stroke-width="4" stroke-dasharray="10 8" stroke-linecap="round"/>')
    # big tape tabs wrapping round from the back
    for side in (-1, 1):
        x = 200 + side * 136
        out.append(f'<path d="M{x + side * 6} 112 L{x + side * 40} 106 Q{x + side * 50} 130 {x + side * 40} 160 L{x + side * 6} 166 Z" '
                   f'fill="#fffdf8" {THIN}/>')
        out.append(f'<rect x="{x - 30 if side < 0 else x - 6}" y="116" width="36" height="40" rx="9" fill="#8fc3ea" {THIN}/>')
        out.append(f'<path d="M{x - 18 if side < 0 else x + 6} 128 h12 M{x - 18 if side < 0 else x + 6} 144 h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
    # duck print
    out.append(f'<ellipse cx="208" cy="226" rx="34" ry="24" fill="#f6d453" {THIN}/>')
    out.append(f'<circle cx="182" cy="196" r="18" fill="#f6d453" {THIN}/>')
    out.append(f'<path d="M166 196 L150 202 L166 206 Z" fill="#f28c38" {THIN}/>')
    out.append(f'<circle cx="180" cy="192" r="3.5" fill="{EYE}"/>')
    out.append('<path d="M208 220 q12 10 24 0" fill="none" stroke="#e0b23a" stroke-width="4" stroke-linecap="round"/>')
    out.append(sparkle(350, 300, 0.7, "#8fc3ea") + sparkle(56, 300, 0.6))
    return "".join(out)


# ---------- ㄌ ----------

def basket():
    """籃子: a woven picnic basket with a handle and a red checked cloth."""
    wicker, dark = "#e2b27a", "#c98d55"
    out = [shadow(200, 362, 150, 12)]
    out.append(f'<path d="M96 196 C96 60 304 60 304 196" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>')
    out.append(f'<path d="M96 196 C96 60 304 60 304 196" fill="none" stroke="{wicker}" stroke-width="20" stroke-linecap="round"/>')
    out.append('<path d="M112 150 C122 112 150 98 180 94" fill="none" stroke="#f3d3a6" stroke-width="5" stroke-linecap="round"/>')
    cloth = ('M108 196 Q120 160 160 172 Q200 150 240 172 Q284 160 292 196 Z')
    out.append(f'<path d="{cloth}" fill="#ffffff" {THIN}/>')
    out.append('<path d="M130 172 v24 M160 168 v28 M190 160 v36 M220 162 v34 M250 168 v28 M276 176 v20 M110 186 h180 M118 176 h170" '
               'stroke="#ec6a62" stroke-width="7" opacity=".8"/>')
    out.append(f'<path d="{cloth}" fill="none" {THIN}/>')
    out.append(f'<path d="M64 196 H336 L312 340 Q308 356 290 356 H110 Q92 356 88 340 Z" fill="{wicker}" {LINE}/>')
    for y in (232, 270, 308):
        out.append(f'<path d="M{70 + (y - 196) * 0.09:.0f} {y} H{330 - (y - 196) * 0.09:.0f}" stroke="{dark}" stroke-width="4"/>')
    for row, y0 in enumerate((196, 232, 270, 308)):
        for i in range(8):
            x = 96 + i * 30 + (15 if row % 2 else 0)
            if x < 330 - (y0 - 196) * 0.15:
                out.append(f'<path d="M{x} {y0 + 6} q8 14 0 28" fill="none" stroke="{dark}" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<rect x="56" y="186" width="288" height="26" rx="10" fill="{dark}" {LINE}/>')
    return "".join(out)


def chili():
    """辣椒: two shiny red chili peppers with green stems."""
    def one(x, y, rot, s, col):
        return (f'<g transform="translate({x},{y}) rotate({rot}) scale({s})">'
                f'<path d="M-40 -80 C-10 -110 40 -100 46 -60 C54 0 30 80 -36 130 C-46 136 -52 128 -46 118 C-6 60 -10 0 -40 -40 '
                f'C-56 -56 -54 -72 -40 -80 Z" fill="{col}" {LINE}/>'
                '<path d="M-14 -70 C10 -76 24 -60 24 -40" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>'
                f'<path d="M-42 -80 C-30 -96 10 -100 34 -84 C20 -72 -20 -68 -42 -80 Z" fill="#7cc36c" {LINE}/>'
                f'<path d="M-4 -88 C-6 -110 4 -126 22 -134" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
                f'<path d="M-4 -88 C-6 -110 4 -126 22 -134" fill="none" stroke="#6fb35f" stroke-width="7" stroke-linecap="round"/>'
                '</g>')
    return (shadow(200, 356, 140, 12) + one(250, 206, 18, 1.0, "#e0443e") + one(150, 216, -10, 1.06, "#ec5b56")
            + sparkle(330, 70, 0.8) + sparkle(64, 120, 0.6, "#f9b7c6"))


def pear():
    """梨子: a yellow-green pear with a stem and a leaf."""
    body = ('M200 92 C164 92 150 130 152 168 C154 200 118 220 102 260 C80 320 130 364 200 364 '
            'C270 364 320 320 298 260 C282 220 246 200 248 168 C250 130 236 92 200 92 Z')
    out = [shadow(200, 366, 110, 10)]
    out.append(f'<path d="{body}" fill="#d9e57a" {LINE}/>')
    out.append('<path d="M130 268 q4 -40 34 -62" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".55"/>')
    out.append(''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="#b5c45a"/>' for x, y in [(230, 250), (254, 290), (210, 312), (180, 286), (244, 214), (196, 150)]))
    out.append(f'<path d="M200 100 q-2 -34 16 -58" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>')
    out.append(f'<path d="M210 70 q40 -42 88 -22 q-32 46 -88 22 Z" fill="#8fd07d" {LINE}/>')
    out.append('<path d="M222 66 q30 -10 56 -14" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>')
    return "".join(out)


def dragon():
    """龍: a cute red Chinese dragon with a wavy body, whiskers and little golden antlers."""
    red, belly, gold = "#e8584f", "#f9cf72", "#f6c453"
    pts = []
    for i in range(41):
        t = i / 40
        pts.append((150 + 200 * t, 236 + 64 * math.sin(2 * math.pi * (0.95 * t + 0.05)) * (1 - 0.3 * t)))
    body = _smooth(pts)
    out = [shadow(240, 356, 140, 10)]
    # spine fins
    for i in range(4, 38, 4):
        (x0, y0), (x1, y1) = pts[i - 1], pts[i + 1]
        dx, dy = x1 - x0, y1 - y0
        n = math.hypot(dx, dy)
        nx, ny = dy / n, -dx / n
        if ny > 0:
            nx, ny = -nx, -ny
        cx, cy = pts[i]
        out.append(f'<path d="M{cx - dx * 1.2:.1f} {cy - dy * 1.2:.1f} L{cx + nx * 46:.1f} {cy + ny * 46:.1f} L{cx + dx * 1.2:.1f} {cy + dy * 1.2:.1f} Z" '
                   f'fill="#f59a4d" {THIN}/>')
    # legs
    for i in (12, 30):
        x, y = pts[i]
        out.append(f'<path d="M{x - 8} {y} L{x - 4} {y + 52} M{x - 4} {y + 52} l-12 6 M{x - 4} {y + 52} l2 12 M{x - 4} {y + 52} l12 6" '
                   f'fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>')
        out.append(f'<path d="M{x - 8} {y} L{x - 4} {y + 52}" fill="none" stroke="{red}" stroke-width="10" stroke-linecap="round"/>')
        out.append(f'<path d="M{x - 4} {y + 52} l-12 6 M{x - 4} {y + 52} l2 12 M{x - 4} {y + 52} l12 6" fill="none" stroke="{gold}" stroke-width="8" stroke-linecap="round"/>')
    out.append(f'<path d="{body}" fill="none" stroke="{INK}" stroke-width="58" stroke-linecap="round"/>')
    out.append(f'<path d="{body}" fill="none" stroke="{red}" stroke-width="48" stroke-linecap="round"/>')
    below = _smooth([(x, y + 13) for x, y in pts[2:-1]])
    out.append(f'<path d="{below}" fill="none" stroke="{belly}" stroke-width="16" stroke-linecap="round"/>')
    out.append(f'<path d="{below}" fill="none" stroke="#e0a842" stroke-width="16" stroke-dasharray="2 12"/>')
    # tail tuft
    tx, ty = pts[-1]
    out.append(f'<path d="M{tx - 6} {ty - 6} q30 -40 22 -70 q20 30 6 60 q24 -14 30 -36 q8 40 -40 66 Z" fill="#f59a4d" {THIN}/>')
    # head
    hx, hy = 112, 150
    out.append(f'<path d="M{hx + 40} {hy - 50} l20 -40 l4 18 l14 -6 l-8 22 l14 -2 l-26 30 Z" fill="{gold}" {THIN}/>')
    out.append(f'<path d="M{hx - 10} {hy - 56} l-14 -40 l12 10 l6 -14 l4 20 l8 -6 l-2 30 Z" fill="{gold}" {THIN}/>')
    out.append(''.join(f'<path d="M{hx + 40 + k * 6} {hy - 20 + k * 24} q34 -4 46 {10 + k * 6} q-26 6 -46 0 Z" fill="#f59a4d" {THIN}/>' for k in range(3)))
    out.append(f'<path d="M{hx + 6} {hy + 34} q26 20 14 52 q-8 18 10 30" fill="none" stroke="{gold}" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<ellipse cx="{hx + 10}" cy="{hy}" rx="68" ry="58" fill="{red}" {LINE}/>')
    out.append(f'<path d="M{hx - 70} {hy + 30} q-36 -10 -40 20 q-2 22 18 34" fill="none" stroke="{gold}" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<path d="M{hx - 10} {hy + 4} C{hx - 50} {hy - 2} {hx - 82} {hy + 8} {hx - 84} {hy + 30} C{hx - 86} {hy + 54} {hx - 50} {hy + 64} {hx + 4} {hy + 54} Z" '
               f'fill="{red}" {LINE}/>')
    out.append(f'<path d="M{hx - 76} {hy + 34} C{hx - 60} {hy + 52} {hx - 20} {hy + 54} {hx} {hy + 50}" fill="none" stroke="{belly}" stroke-width="8" stroke-linecap="round"/>')
    out.append(f'<path d="M{hx - 70} {hy + 18} q4 -6 10 -2 M{hx - 52} {hy + 14} q4 -6 10 -2" fill="none" stroke="{EYE}" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<path d="M{hx - 46} {hy + 40} q12 8 26 0" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>')
    out.append(_eye(hx - 6, hy - 14) + _eye(hx + 36, hy - 14) + _cheek(hx + 52, hy + 6))
    return (shadow(240, 356, 140, 10) + '<g transform="translate(20,12) scale(0.92)">' + "".join(out[1:]) + "</g>"
            + sparkle(350, 70, 0.9) + sparkle(250, 100, 0.6, "#f9b7c6"))


def deer():
    """鹿: a deer with branching antlers and white spots."""
    coat, dark = "#d49a62", "#b97f4a"
    out = [shadow(220, 350, 130, 12)]
    for x, c in [(150, coat), (184, coat), (262, dark), (296, dark)]:
        out.append(f'<rect x="{x}" y="230" width="22" height="108" rx="9" fill="{c}" {LINE}/>')
        out.append(f'<rect x="{x - 1}" y="326" width="24" height="18" rx="6" fill="#6b4a36" {THIN}/>')
    out.append(f'<path d="M322 186 q30 -14 32 10 q-10 16 -30 10 Z" fill="#fffaf0" {THIN}/>')
    out.append(f'<path d="M132 220 C126 186 118 160 120 140 L166 134 C168 160 172 188 184 214 Z" fill="{coat}" {LINE}/>')
    out.append(f'<ellipse cx="230" cy="214" rx="104" ry="56" fill="{coat}" {LINE}/>')
    out.append(f'<path d="M150 250 Q230 280 310 246 Q300 268 230 272 Q170 270 150 250 Z" fill="#f6dcbc"/>')
    out.append(''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * 0.8:.1f}" fill="#fffaf0"/>'
                       for x, y, r in [(214, 182, 8), (246, 176, 7), (278, 186, 8), (232, 204, 6), (266, 210, 7), (300, 206, 6), (196, 206, 6)]))
    # antlers
    for side in (-1, 1):
        bx = 140 + side * 26
        sx = side
        out.append(f'<path d="M{bx} 82 C{bx + sx * 6} 60 {bx + sx * 20} 44 {bx + sx * 26} 22 M{bx + sx * 10} 58 L{bx + sx * 36} 50 '
                   f'M{bx + sx * 20} 40 L{bx + sx * 6} 22 M{bx + sx * 26} 22 L{bx + sx * 44} 14" '
                   f'fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>')
        out.append(f'<path d="M{bx} 82 C{bx + sx * 6} 60 {bx + sx * 20} 44 {bx + sx * 26} 22 M{bx + sx * 10} 58 L{bx + sx * 36} 50 '
                   f'M{bx + sx * 20} 40 L{bx + sx * 6} 22 M{bx + sx * 26} 22 L{bx + sx * 44} 14" '
                   f'fill="none" stroke="#f3dcb8" stroke-width="7" stroke-linecap="round"/>')
    out.append(f'<ellipse cx="82" cy="112" rx="32" ry="14" transform="rotate(-20 82 112)" fill="{coat}" {LINE}/>')
    out.append(f'<ellipse cx="198" cy="112" rx="32" ry="14" transform="rotate(20 198 112)" fill="{coat}" {LINE}/>')
    out.append('<ellipse cx="84" cy="113" rx="18" ry="6" transform="rotate(-20 84 113)" fill="#f2c0a8"/>')
    out.append('<ellipse cx="196" cy="113" rx="18" ry="6" transform="rotate(20 196 113)" fill="#f2c0a8"/>')
    out.append(f'<path d="M100 120 C100 84 120 72 140 72 C160 72 180 84 180 120 C180 152 164 178 140 180 C116 178 100 152 100 120 Z" fill="{coat}" {LINE}/>')
    out.append(f'<ellipse cx="140" cy="160" rx="24" ry="18" fill="#f6dcbc" {THIN}/>')
    out.append(f'<ellipse cx="140" cy="152" rx="9" ry="7" fill="{EYE}"/>')
    out.append(f'<path d="M132 168 q8 6 16 0" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>')
    out.append(face(140, 116, 0.75, mouth="", eye_gap=24))
    return "".join(out)


# ---------- ㄍ ----------

def pot():
    """鍋子: a cooking pot with a lid, two handles and steam."""
    col, light = "#ec7a6a", "#f6aa9c"
    out = [shadow(200, 352, 150, 12)]
    out.append(''.join(f'<path d="M{x} 104 q-16 -20 0 -40 q16 -20 0 -40" fill="none" stroke="#d9cbb9" stroke-width="8" stroke-linecap="round"/>'
                       for x in (150, 200, 250)))
    for side in (-1, 1):
        x = 200 + side * 140
        out.append(f'<rect x="{x - 26}" y="198" width="52" height="24" rx="12" fill="#5f6475" {LINE}/>')
    out.append(f'<path d="M78 180 H322 V300 Q322 344 278 344 H122 Q78 344 78 300 Z" fill="{col}" {LINE}/>')
    out.append(f'<path d="M78 180 H322 V200 H78 Z" fill="{light}" {THIN}/>')
    out.append('<path d="M102 220 V310" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".5"/>')
    out.append(f'<path d="M66 180 Q70 126 200 120 Q330 126 334 180 Z" fill="#c9ccd6" {LINE}/>')
    out.append('<path d="M110 160 q30 -22 70 -26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>')
    out.append(f'<rect x="60" y="174" width="280" height="16" rx="8" fill="#b4b8c4" {THIN}/>')
    out.append(f'<path d="M176 122 Q176 98 200 98 Q224 98 224 122 Z" fill="#5f6475" {LINE}/>')
    out.append(face(200, 254, 1.0))
    return "".join(out)


def bone():
    """骨頭: a cartoon dog bone."""
    shapes = ('<rect x="-100" y="-26" width="200" height="52" rx="10"/>'
              '<circle cx="-108" cy="-28" r="34"/><circle cx="-108" cy="28" r="34"/>'
              '<circle cx="108" cy="-28" r="34"/><circle cx="108" cy="28" r="34"/>')
    return (shadow(200, 330, 140, 12)
            + f'<g transform="translate(200,206) rotate(-28)">'
            + f'<g fill="{INK}" stroke="{INK}" stroke-width="10">{shapes}</g>'
            + f'<g fill="#fff6e6">{shapes}</g>'
            + '<path d="M-120 -44 q12 -14 28 -12 M-60 -12 H40" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".9"/>'
            + '<path d="M60 18 H100 M120 44 q10 -4 14 -16" fill="none" stroke="#ead6b8" stroke-width="7" stroke-linecap="round"/>'
            + '</g>' + sparkle(320, 80, 0.9) + sparkle(80, 320, 0.6))


def juice():
    """果汁: a glass of orange juice with a straw and an orange slice."""
    out = [shadow(200, 362, 100, 10)]
    out.append(f'<path d="M226 60 L250 40 H290" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(f'<path d="M226 60 L250 40 H290" fill="none" stroke="#7fb8ea" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(f'<path d="M226 60 L196 250" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>')
    out.append(f'<path d="M226 60 L196 250" stroke="#7fb8ea" stroke-width="12" stroke-linecap="round"/>')
    out.append('<path d="M222 86 L218 112 M214 138 L210 164" stroke="#fff" stroke-width="12"/>')
    out.append(f'<path d="M110 100 H290 L268 340 Q266 356 250 356 H150 Q134 356 132 340 Z" fill="#eef7fc" {LINE}/>')
    out.append('<path d="M120 148 H280 L264 336 Q262 350 248 350 H152 Q138 350 136 336 Z" fill="#f9a73e"/>')
    out.append('<path d="M120 148 H280 L278 170 H122 Z" fill="#fcc76a"/>')
    out.append('<path d="M150 184 V320" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".6"/>')
    out.append(f'<path d="M110 100 H290 L268 340 Q266 356 250 356 H150 Q134 356 132 340 Z" fill="none" {LINE}/>')
    # orange slice on the rim
    cx, cy, r = 288, 104, 56
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#f59a3a" {LINE}/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{r - 10}" fill="#ffd27a"/>')
    for k in range(8):
        a = math.radians(k * 45)
        out.append(f'<path d="M{cx} {cy} L{cx + (r - 12) * math.cos(a):.1f} {cy + (r - 12) * math.sin(a):.1f}" stroke="#fff3d6" stroke-width="5"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="7" fill="#fff3d6"/>')
    out.append(face(196, 260, 0.9))
    out.append(sparkle(76, 80, 0.8))
    return "".join(out)


ART = {
    "kangaroo": kangaroo,
    "telephone": telephone,
    "lantern": lantern,
    "unicorn": unicorn,
    "sun": sun,
    "slippers": slippers,
    "donut": donut,
    "swan": swan,
    "ladder": ladder,
    "alarm-clock": alarm_clock,
    "baby-bottle": baby_bottle,
    "girl": girl,
    "boy": boy,
    "diaper": diaper,
    "basket": basket,
    "chili": chili,
    "pear": pear,
    "dragon": dragon,
    "deer": deer,
    "pot": pot,
    "bone": bone,
    "juice": juice,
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
