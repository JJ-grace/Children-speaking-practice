#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part h.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_h.py                  # every picture in this part
    python3 scripts/zhuyin_art_h.py cactus           # one picture
    python3 scripts/zhuyin_art_h.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _tube(d, w, fill):
    """A rounded tube along path d: brown outline first, then the fill."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 10}" stroke-linecap="round" stroke-linejoin="round"/>',
            f'<path d="{d}" fill="none" stroke="{fill}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


def _tubes(items):
    outs, fills = [], []
    for d, w, fill in items:
        o, f = _tube(d, w, fill)
        outs.append(o)
        fills.append(f)
    return "".join(outs) + "".join(fills)


# ---------- ㄒ ----------

def cactus():
    """仙人掌: a green cactus with two arms and a pink flower, in a clay pot."""
    green = "#8fd07d"
    body = _tubes([("M200 272 V124", 84, green), ("M172 226 H118 V168", 42, green), ("M228 196 H282 V142", 42, green)])
    ribs = ('<path d="M184 140 V262 M216 140 V262 M118 172 V214 M282 146 V184" fill="none" stroke="#6fb862" '
            'stroke-width="4" stroke-linecap="round"/>')
    spines = "".join(f'<path d="M{x} {y} l-8 -5 M{x} {y} l8 -5" fill="none" stroke="#f6f0d8" stroke-width="3" stroke-linecap="round"/>'
                     for x, y in [(174, 150), (226, 164), (178, 250), (232, 240), (104, 190), (132, 214), (296, 160), (270, 186)])
    shine = '<path d="M176 126 q-4 30 0 60" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>'
    petals = "".join(f'<ellipse cx="{200 + 16 * math.cos(math.radians(a)):.1f}" cy="{80 + 16 * math.sin(math.radians(a)):.1f}" '
                     f'rx="14" ry="10" transform="rotate({a} {200 + 16 * math.cos(math.radians(a)):.1f} {80 + 16 * math.sin(math.radians(a)):.1f})" '
                     f'fill="#f48fb1" {THIN}/>' for a in range(-90, 270, 72))
    flower = petals + '<circle cx="200" cy="80" r="9" fill="#f6d453" stroke="#8a6a55" stroke-width="3"/>'
    pot = (f'<path d="M126 290 H274 L258 368 Q256 374 248 374 H152 Q144 374 142 368 Z" fill="#e9a27a" {LINE}/>'
           f'<rect x="112" y="266" width="176" height="34" rx="10" fill="#f0b48c" {LINE}/>'
           '<path d="M150 320 q50 12 100 0" fill="none" stroke="#d48760" stroke-width="5" stroke-linecap="round"/>')
    return (shadow(200, 376, 90, 8) + body + ribs + spines + shine + face(200, 200, 0.85) + flower + pot
            + sparkle(330, 90, 0.8) + sparkle(76, 110, 0.6, "#f48fb1"))


def violin():
    """小提琴: a brown violin with strings, and its bow crossing it."""
    v = ['<g transform="translate(206,194) rotate(-30) scale(0.9) translate(0,45)">']
    body = ('M0 -60 C64 -60 70 -8 52 12 C38 28 38 46 52 62 C82 94 76 164 0 164 '
            'C-76 164 -82 94 -52 62 C-38 46 -38 28 -52 12 C-70 -8 -64 -60 0 -60 Z')
    v.append(f'<path d="{body}" fill="#dd8f4e" {LINE}/>')
    v.append('<path d="M-30 -30 q-20 30 -6 60" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>')
    for s in (-1, 1):
        x = 30 * s
        v.append(f'<path d="M{x - 4 * s} 70 q{10 * s} 22 0 44 q-{10 * s} 22 0 44" fill="none" stroke="#5a3d2e" '
                 'stroke-width="5" stroke-linecap="round"/>')
    v.append(f'<path d="M-10 -190 H10 V40 H-10 Z" fill="#4a3a32" {THIN}/>')
    v.append(f'<path d="M-14 -228 H14 V-186 H-14 Z" fill="#c9783c" {THIN}/>')
    v.append(f'<circle cx="0" cy="-240" r="17" fill="#c9783c" {THIN}/>'
             '<path d="M0 -240 m-7 0 a7 7 0 1 1 7 7" fill="none" stroke="#8a6a55" stroke-width="3" stroke-linecap="round"/>')
    v.append(f'<path d="M-26 -218 h-10 M26 -218 h10 M-26 -198 h-10 M26 -198 h10" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>')
    v.append(f'<path d="M-16 106 H16 L12 150 H-12 Z" fill="#4a3a32" {THIN}/>')
    v.append(f'<path d="M-22 86 H22 L18 76 H-18 Z" fill="#f2d4a8" {THIN}/>')
    v.append('<path d="M-7 -220 V108 M-2.5 -220 V108 M2.5 -220 V108 M7 -220 V108" stroke="#f6eedd" stroke-width="1.8"/>')
    v.append('</g>')
    bow = ['<g transform="translate(196,202) rotate(-42) scale(0.95)">',
           f'<path d="M-178 -8 L172 -8" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>',
           '<path d="M-178 -8 L172 -8" stroke="#a0603a" stroke-width="5" stroke-linecap="round"/>',
           '<path d="M-160 6 L168 6" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/>',
           f'<path d="M-160 6 L168 6" stroke="{INK}" stroke-width="1.5" stroke-linecap="round" opacity=".5"/>',
           f'<rect x="-172" y="-12" width="30" height="24" rx="5" fill="#4a3a32" {THIN}/>',
           f'<path d="M166 -10 L180 -14 L178 8 L166 8 Z" fill="#4a3a32" {THIN}/>',
           '</g>']
    return shadow(200, 372, 120, 8) + "".join(v) + "".join(bow) + sparkle(84, 90, 0.8) + sparkle(330, 320, 0.7, "#f48f9b")


def necklace():
    """項鍊: a string of pearls with a pink heart pendant."""
    cx, cy, rx, ry = 200, 96, 124, 190
    chain = (f'<path d="M{cx + rx} {cy} C{cx + rx} 26 {cx - rx} 26 {cx - rx} {cy}" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
             f'<path d="M{cx + rx} {cy} C{cx + rx} 26 {cx - rx} 26 {cx - rx} {cy}" fill="none" stroke="#f6d453" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 6"/>')
    beads = []
    n = 19
    for i in range(n):
        a = math.radians(4 + i * (172 / (n - 1)))
        x, y = cx + rx * math.cos(a), cy + ry * math.sin(a)
        if abs(x - 200) < 20 and y > 260:
            continue
        r = 15 if i % 2 == 0 else 12
        col = "#fffaf3" if i % 2 == 0 else "#f9c6d3"
        beads.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{col}" {THIN}/>'
                     f'<circle cx="{x - 4:.1f}" cy="{y - 5:.1f}" r="4" fill="#fff"/>')
    bail = f'<circle cx="200" cy="292" r="9" fill="none" stroke="{INK}" stroke-width="7"/><circle cx="200" cy="292" r="9" fill="none" stroke="#f6d453" stroke-width="3"/>'
    heart = (f'<path d="M200 372 C150 340 140 316 152 302 C164 290 186 292 200 310 C214 292 236 290 248 302 C260 316 250 340 200 372 Z" '
             f'fill="#f48fb1" {LINE}/>'
             '<path d="M166 308 q8 -6 16 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>')
    return chain + "".join(beads) + bail + heart + sparkle(300, 320, 0.9) + sparkle(90, 300, 0.6, "#ffffff")


# ---------- ㄓ ----------

def bamboo():
    """竹子: three green bamboo stalks with nodes and leaves."""
    out = [shadow(200, 362, 130, 9)]
    leaves = []
    for x, top, w, col in [(128, 96, 34, "#9fd68b"), (286, 128, 32, "#8fd07d"), (206, 44, 40, "#7cc36c")]:
        out.append(f'<rect x="{x - w / 2}" y="{top}" width="{w}" height="{360 - top}" rx="{w / 2.4}" fill="{col}" {LINE}/>')
        y = top + 70
        while y < 350:
            out.append(f'<path d="M{x - w / 2} {y} h{w}" stroke="{INK}" stroke-width="4"/>'
                       f'<path d="M{x - w / 2 + 3} {y + 6} h{w - 6}" stroke="#5f9a52" stroke-width="3" opacity=".6"/>')
            y += 72
        out.append(f'<path d="M{x - w / 4} {top + 14} V{top + 60}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>')
        side = 1 if x < 260 else -1
        for k, ly in enumerate((top + 70, top + 142)):
            if ly > 300:
                continue
            s = side if k % 2 == 0 else -side
            bx = x + s * w / 2
            leaves.append(f'<path d="M{bx} {ly} q{s * 20} -14 {s * 34} -34" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
            for ang in (-30, 10):
                ex, ey = bx + s * 34, ly - 34
                leaves.append(f'<path d="M{ex} {ey} q{s * 24} {ang - 18} {s * 56} {ang} q{-s * 30} 16 {-s * 56} {-ang}" fill="#8fd07d" {THIN}/>')
    grass = "".join(f'<path d="M{x} 362 q{d * 6} -26 {d * 18} -34 q-4 20 6 34 Z" fill="#a9dc8f" {THIN}/>'
                    for x, d in [(70, 1), (98, -1), (160, 1), (250, -1), (320, 1), (344, -1)])
    return "".join(out) + "".join(leaves) + grass


def camera():
    """照相機: a camera with a big lens, a flash and a shutter button."""
    body = (f'<rect x="146" y="84" width="112" height="56" rx="14" fill="#7fb0dd" {LINE}/>'
            '<rect x="174" y="96" width="56" height="26" rx="6" fill="#3c4a66"/>'
            '<rect x="180" y="100" width="18" height="10" rx="3" fill="#8fa9d0"/>'
            f'<rect x="272" y="96" width="44" height="22" rx="8" fill="#ec5b56" {THIN}/>'
            f'<rect x="56" y="122" width="288" height="210" rx="32" fill="#8fc3ea" {LINE}/>'
            '<rect x="58" y="200" width="284" height="60" fill="#6fa6d6"/>'
            f'<rect x="56" y="122" width="288" height="210" rx="32" fill="none" {LINE}/>'
            f'<rect x="78" y="140" width="56" height="32" rx="6" fill="#fff8dc" {THIN}/>'
            '<path d="M86 148 h40 M86 156 h40 M86 164 h40" stroke="#f6d453" stroke-width="3"/>')
    lens = (f'<circle cx="208" cy="232" r="88" fill="#e9eef5" {LINE}/>'
            f'<circle cx="208" cy="232" r="66" fill="#5f6475" {THIN}/>'
            '<circle cx="208" cy="232" r="46" fill="#2f3b55"/>'
            '<circle cx="208" cy="232" r="26" fill="#43557a"/>'
            '<circle cx="190" cy="212" r="12" fill="#fff" opacity=".75"/>'
            '<circle cx="226" cy="252" r="6" fill="#fff" opacity=".45"/>')
    return (shadow(200, 344, 140, 10) + body + lens + sparkle(70, 90, 1.1) + sparkle(104, 66, 0.6, "#ffffff")
            + sparkle(330, 300, 0.6, "#f48f9b"))


def table():
    """桌子: a wooden table with four legs."""
    wood, dark = "#e9b37a", "#c98a50"
    back_legs = (f'<rect x="104" y="196" width="22" height="118" rx="5" fill="#b37845" {THIN}/>'
                 f'<rect x="274" y="196" width="22" height="118" rx="5" fill="#b37845" {THIN}/>')
    top = (f'<path d="M96 134 H304 L354 190 H46 Z" fill="{wood}" {LINE}/>'
           '<path d="M120 150 q60 -6 120 4 M90 172 q90 -6 200 2" fill="none" stroke="#d19a62" stroke-width="4" stroke-linecap="round"/>'
           '<path d="M112 142 h50" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>')
    edge = f'<rect x="46" y="190" width="308" height="26" rx="6" fill="{dark}" {LINE}/>'
    apron = f'<rect x="80" y="214" width="240" height="20" rx="4" fill="#d39a5e" {THIN}/>'
    legs = (f'<path d="M62 214 H92 L88 352 Q88 358 82 358 H72 Q66 358 66 352 Z" fill="{dark}" {LINE}/>'
            f'<path d="M308 214 H338 L334 352 Q334 358 328 358 H318 Q312 358 312 352 Z" fill="{dark}" {LINE}/>')
    return shadow(200, 360, 170, 10) + back_legs + top + apron + edge + legs + sparkle(330, 90, 0.8)


def bubble_tea():
    """珍珠奶茶: a cup of milk tea with black tapioca pearls and a fat straw."""
    cup = 'M116 124 L284 124 L262 360 Q260 372 248 372 H152 Q140 372 138 360 Z'
    inside = ('<defs><clipPath id="bteac"><path d="' + cup + '"/></clipPath></defs>'
              '<g clip-path="url(#bteac)">'
              '<rect x="100" y="110" width="200" height="270" fill="#eacda6"/>'
              '<rect x="100" y="110" width="200" height="30" fill="#f6e7d2"/>'
              '<path d="M232 120 L206 352" stroke="#e46b8a" stroke-width="30" opacity=".35"/>')
    pearls = "".join(f'<circle cx="{x}" cy="{y}" r="13" fill="#4a3226"/><circle cx="{x - 4}" cy="{y - 4}" r="3.5" fill="#fff" opacity=".6"/>'
                     for x, y in [(160, 352), (188, 356), (216, 354), (244, 350), (150, 328), (176, 332), (204, 330), (232, 328),
                                  (258, 326), (166, 306), (196, 308), (226, 306), (250, 302)])
    inside += pearls + '</g>'
    outline = (f'<path d="{cup}" fill="none" {LINE}/>'
               '<path d="M136 150 L152 330" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/>')
    lid = (f'<ellipse cx="200" cy="124" rx="90" ry="18" fill="#fffaf0" {LINE}/>'
           '<ellipse cx="200" cy="122" rx="70" ry="10" fill="#f9d6e0" opacity=".8"/>')
    straw = (f'<g transform="rotate(10 232 120)"><rect x="216" y="22" width="32" height="104" rx="6" fill="#f48fb1" {LINE}/>'
             '<path d="M226 34 v70" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/></g>')
    return (shadow(200, 376, 80, 8) + inside + outline + face(200, 208, 0.95) + lid + straw
            + sparkle(318, 110, 0.8) + sparkle(84, 200, 0.6, "#f48f9b"))


def tent():
    """帳篷: an orange camping tent with its blue door flap open."""
    out = [shadow(200, 340, 170, 10)]
    out.append('<path d="M40 336 L360 336" stroke="#a9dc8f" stroke-width="10" stroke-linecap="round"/>')
    ropes = (f'<path d="M80 250 L34 334 M320 250 L366 334" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
             f'<path d="M30 326 l8 16 M370 326 l-8 16" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>')
    pole = (f'<path d="M200 72 V36" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M202 36 L240 46 L202 58 Z" fill="#ec5b56" {THIN}/>')
    body = (f'<path d="M200 70 L356 334 H44 Z" fill="#f59a4d" {LINE}/>'
            '<path d="M200 70 L100 334 M200 70 L300 334" stroke="#e5823a" stroke-width="5"/>')
    door = f'<path d="M200 120 L262 334 H138 Z" fill="#5a4436" {THIN}/>'
    inside = '<path d="M200 170 L240 334 H160 Z" fill="#7a5e4c"/>'
    flap_l = (f'<path d="M200 118 C176 200 150 280 132 334 H112 C130 260 160 190 200 118 Z" fill="#7fb8ea" {THIN}/>'
              f'<path d="M200 118 C190 200 190 260 214 334 H262 L200 118 Z" fill="#8fc3ea" {THIN}/>')
    tie = f'<path d="M196 230 q-10 14 4 24" fill="none" stroke="#f6d453" stroke-width="6" stroke-linecap="round"/>'
    zip_ = f'<path d="M200 70 V118" stroke="{INK}" stroke-width="4" stroke-dasharray="4 5"/>'
    grass = "".join(f'<path d="M{x} 336 q{d * 5} -22 {d * 15} -28 q-3 18 5 28 Z" fill="#8fd07d" {THIN}/>'
                    for x, d in [(26, 1), (54, -1), (346, 1), (374, -1)])
    return "".join(out) + ropes + body + door + inside + flap_l + zip_ + pole + grass + sparkle(330, 90, 0.9) + sparkle(80, 120, 0.6)


# ---------- ㄔ ----------

def castle():
    """城堡: a fairy-tale castle with three towers, pointed roofs and flags."""
    wall, wall2, roof = "#f9d0dc", "#f4bccb", "#9b8fe0"

    def crenel(x0, x1, y, n):
        w = (x1 - x0) / (2 * n - 1)
        d = f"M{x0} {y + 22} "
        for i in range(n):
            xa = x0 + 2 * i * w
            d += f"V{y} H{xa + w} V{y + 22} "
            if i < n - 1:
                d += f"H{xa + 2 * w} "
        return d

    def tower(x, w, top, bottom, rtop):
        return (f'<rect x="{x - w / 2}" y="{top}" width="{w}" height="{bottom - top}" fill="{wall2}" {LINE}/>'
                f'<path d="M{x - w / 2 - 12} {top + 2} L{x} {rtop} L{x + w / 2 + 12} {top + 2} Z" fill="{roof}" {LINE}/>'
                f'<path d="M{x} {rtop} V{rtop - 30}" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
                f'<path d="M{x + 2} {rtop - 30} L{x + 34} {rtop - 22} L{x + 2} {rtop - 12} Z" fill="#f6d453" {THIN}/>'
                f'<path d="M{x - 10} {top + 50} v-8 a10 10 0 0 1 20 0 v18 h-20 Z" fill="#5a4436"/>')
    out = [shadow(200, 360, 170, 10)]
    out.append(tower(78, 64, 150, 356, 70))
    out.append(tower(322, 64, 150, 356, 70))
    out.append(f'<path d="{crenel(110, 290, 196, 5)}V356 H110 Z" fill="{wall}" {LINE}/>')
    out.append(tower(200, 84, 112, 220, 28))
    out.append(f'<rect x="110" y="218" width="180" height="138" fill="{wall}"/>')
    out.append(f'<path d="M110 218 V356 H290 V218" fill="none" {LINE}/>')
    out.append(f'<path d="M168 356 V292 a32 32 0 0 1 64 0 V356 Z" fill="#b07a52" {LINE}/>'
               '<path d="M200 262 V356 M176 300 h48 M176 326 h48" stroke="#8a5e3e" stroke-width="3"/>')
    out.append(''.join(f'<path d="M{x - 10} 262 v-8 a10 10 0 0 1 20 0 v18 h-20 Z" fill="#5a4436"/>' for x in (140, 260)))
    out.append('<path d="M124 236 h20 M250 330 h22 M128 316 h18 M66 230 h18 M314 290 h18" stroke="#e7a2b5" stroke-width="4" stroke-linecap="round"/>')
    return "".join(out) + sparkle(46, 60, 0.8) + sparkle(356, 120, 0.7, "#f48f9b")


def bed():
    """床: a bed seen from the side, with a pillow and a blanket."""
    wood, dark = "#e9b37a", "#c98a50"
    head = f'<path d="M44 356 V150 Q44 110 84 110 Q100 110 100 140 V356 Z" fill="{wood}" {LINE}/>'
    foot = f'<path d="M318 356 V214 Q318 192 338 192 Q360 192 360 214 V356 Z" fill="{wood}" {LINE}/>'
    frame = f'<rect x="88" y="272" width="240" height="36" rx="6" fill="{dark}" {LINE}/>'
    legs = (f'<rect x="54" y="340" width="30" height="24" rx="5" fill="{dark}" {THIN}/>'
            f'<rect x="326" y="340" width="28" height="24" rx="5" fill="{dark}" {THIN}/>')
    mattress = f'<rect x="96" y="232" width="230" height="44" rx="12" fill="#ffffff" {LINE}/>'
    pillow = (f'<path d="M106 230 C100 196 112 184 140 186 L176 188 C196 190 198 220 190 232 Z" fill="#fff8e6" {LINE}/>'
              '<path d="M120 200 q20 -6 40 0" fill="none" stroke="#f6d453" stroke-width="4" stroke-linecap="round"/>')
    blanket = (f'<path d="M184 214 Q250 204 330 214 L332 292 Q330 300 320 300 H192 Q182 300 180 290 Z" fill="#8fc3ea" {LINE}/>'
               f'<path d="M184 214 Q250 204 330 214 L330 236 Q250 226 184 236 Z" fill="#ffffff" {THIN}/>')
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#fff" opacity=".8"/>'
                   for x, y in [(216, 258), (256, 272), (296, 256), (236, 286), (310, 284), (276, 250)])
    shine = '<path d="M60 150 v60" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>'
    return (shadow(200, 366, 170, 9) + head + shine + foot + frame + legs + mattress + pillow + blanket + dots
            + sparkle(300, 110, 0.9) + sparkle(220, 150, 0.6, "#f48f9b"))


def window():
    """窗戶: an open window with sky inside, sashes swung out and curtains."""
    frame = "#ffffff"
    sky = (f'<rect x="96" y="92" width="208" height="210" fill="#bfe3f7"/>'
           '<circle cx="256" cy="140" r="22" fill="#ffd36b"/>'
           '<path d="M118 196 q4 -22 26 -18 q12 -20 34 -6 q22 -2 20 18 q0 8 -8 8 h-64 q-12 0 -8 -2 Z" fill="#fff"/>')
    border = (f'<rect x="84" y="80" width="232" height="234" rx="8" fill="none" stroke="{INK}" stroke-width="5"/>'
              f'<rect x="90" y="86" width="220" height="222" rx="4" fill="none" stroke="{frame}" stroke-width="12"/>'
              f'<rect x="96" y="92" width="208" height="210" fill="none" {THIN}/>')
    sash_l = (f'<path d="M84 86 L36 118 V282 L84 308 Z" fill="#ffffff" {LINE}/>'
              '<path d="M74 104 L46 124 V276 L74 292 Z" fill="#d6effb"/>'
              f'<path d="M60 112 V286 M46 200 L74 200" stroke="{INK}" stroke-width="3.5"/>')
    sash_r = (f'<path d="M316 86 L364 118 V282 L316 308 Z" fill="#ffffff" {LINE}/>'
              '<path d="M326 104 L354 124 V276 L326 292 Z" fill="#d6effb"/>'
              f'<path d="M340 112 V286 M326 200 L354 200" stroke="{INK}" stroke-width="3.5"/>')
    curt = (f'<path d="M96 92 H150 C140 140 128 170 140 230 C120 230 104 236 96 250 Z" fill="#f9b7c6" {THIN}/>'
            f'<path d="M304 92 H250 C260 140 272 170 260 230 C280 230 296 236 304 250 Z" fill="#f9b7c6" {THIN}/>'
            '<path d="M128 214 l14 8 M272 214 l-14 8" stroke="#f6d453" stroke-width="7" stroke-linecap="round"/>')
    valance = (f'<path d="M80 74 H320 V96 q-20 16 -40 0 q-20 16 -40 0 q-20 16 -40 0 q-20 16 -40 0 q-20 16 -40 0 q-20 16 -40 0 Z" '
               f'fill="#f48fb1" {THIN}/>')
    sill = f'<rect x="64" y="306" width="272" height="22" rx="6" fill="#f2e6d6" {LINE}/>'
    pot = (f'<path d="M178 306 L184 270 H216 L222 306 Z" fill="#e9a27a" {THIN}/>'
           f'<path d="M200 270 V248" stroke="#5aa95f" stroke-width="4"/>'
           f'<circle cx="200" cy="242" r="9" fill="#f6d453" {THIN}/>'
           '<ellipse cx="190" cy="262" rx="9" ry="5" fill="#8fd07d"/><ellipse cx="210" cy="260" rx="9" ry="5" fill="#8fd07d"/>')
    return shadow(200, 340, 140, 8) + sky + curt + border + sash_l + sash_r + valance + sill + pot


def _digit(d, x, y, h):
    w = h * 0.6
    if d == "0":
        return f'M{x + w / 2} {y} a{w / 2} {h / 2} 0 1 0 0.1 0 Z'
    if d == "1":
        return f'M{x + w * 0.2} {y + h * 0.22} L{x + w * 0.55} {y} V{y + h}'
    if d == "2":
        return f'M{x} {y + h * 0.28} A{w / 2} {h * 0.28} 0 1 1 {x + w * 0.9} {y + h * 0.42} L{x} {y + h} H{x + w}'
    if d == "3":
        return (f'M{x} {y + h * 0.18} Q{x + w * 0.5} {y - h * 0.1} {x + w} {y + h * 0.22} Q{x + w} {y + h * 0.48} {x + w * 0.4} {y + h * 0.48} '
                f'Q{x + w * 1.05} {y + h * 0.5} {x + w} {y + h * 0.78} Q{x + w * 0.5} {y + h * 1.1} {x} {y + h * 0.84}')
    return ""


def ruler():
    """尺: a straight wooden ruler with tick marks and numbers."""
    g = ['<g transform="translate(200,206) rotate(-14)">']
    g.append(shadow(0, 64, 160, 9))
    g.append(f'<rect x="-174" y="-48" width="348" height="96" rx="12" fill="#f6d98a" {LINE}/>')
    g.append('<rect x="-168" y="22" width="336" height="20" rx="6" fill="#efc96e"/>')
    ticks = []
    for i in range(31):
        x = -150 + i * 10
        ln = 34 if i % 10 == 0 else (24 if i % 5 == 0 else 14)
        ticks.append(f'M{x} -48 v{ln}')
    g.append(f'<path d="{" ".join(ticks)}" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>')
    for i, d in enumerate("0123"):
        x = -150 + i * 100
        g.append(f'<path d="{_digit(d, x - 7, -4, 24)}" fill="none" stroke="#5a4436" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>')
    g.append(f'<circle cx="158" cy="20" r="7" fill="#fff8ef" {THIN}/>')
    g.append('<path d="M-160 30 h80" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>')
    g.append('</g>')
    return "".join(g) + sparkle(320, 100, 0.9) + sparkle(80, 300, 0.6, "#f48f9b")


def chef():
    """廚師: a smiling chef with a tall white hat, holding a frying pan with an egg."""
    neck = f'<rect x="172" y="262" width="56" height="50" rx="14" fill="{SKIN}" {LINE}/>'
    coat = f'<path d="M58 378 C62 318 126 294 200 294 C274 294 338 318 342 378 Z" fill="#ffffff" {LINE}/>'
    flap = f'<path d="M200 300 L246 304 C252 330 248 356 244 378 H200 Z" fill="#f4f1ec" {THIN}/>'
    buttons = "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#c9ccd6" {THIN}/>' for x in (180, 226) for y in (328, 358))
    scarf = (f'<path d="M166 292 Q200 316 234 292 L230 306 Q200 330 170 306 Z" fill="#ec5b56" {THIN}/>'
             f'<path d="M190 312 L210 312 L204 340 L196 340 Z" fill="#ec5b56" {THIN}/>')
    ears = (f'<ellipse cx="128" cy="210" rx="16" ry="22" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="272" cy="210" rx="16" ry="22" fill="{SKIN}" {LINE}/>')
    head = (f'<path d="M128 200 C128 150 160 130 200 130 C240 130 272 150 272 200 C272 254 242 284 200 284 '
            f'C158 284 128 254 128 200 Z" fill="{SKIN}" {LINE}/>')
    hair = (f'<path d="M132 190 C130 160 150 146 200 146 C250 146 270 160 268 190 C258 172 246 166 236 168 '
            f'C226 160 214 166 200 162 C186 166 174 160 164 168 C154 166 142 172 132 190 Z" fill="#5a3d2e" {THIN}/>')
    hat = (f'<path d="M146 136 C96 132 92 58 146 62 C150 18 250 18 254 62 C308 58 304 132 254 136 Z" fill="#ffffff" {LINE}/>'
           '<path d="M170 128 q-6 -30 6 -50 M230 128 q6 -30 -6 -50" fill="none" stroke="#e4ddd3" stroke-width="5" stroke-linecap="round"/>'
           f'<rect x="138" y="120" width="124" height="34" rx="10" fill="#f8f5f0" {LINE}/>')
    pan = (f'<path d="M262 330 L330 298" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
           '<path d="M262 330 L330 298" stroke="#5f6475" stroke-width="9" stroke-linecap="round"/>'
           f'<ellipse cx="318" cy="262" rx="62" ry="30" fill="#4a4f5e" {LINE} transform="rotate(-12 318 262)"/>'
           '<ellipse cx="318" cy="258" rx="50" ry="21" fill="#6b7184" transform="rotate(-12 318 258)"/>'
           '<path d="M288 262 q-6 -16 16 -18 q8 -12 26 -4 q22 0 16 16 q-4 14 -28 14 q-24 4 -30 -8 Z" fill="#fffdf6"/>'
           '<circle cx="318" cy="254" r="10" fill="#f6c453"/><circle cx="314" cy="250" r="3" fill="#fff"/>')
    hand = f'<circle cx="258" cy="334" r="17" fill="{SKIN}" {LINE}/>'
    steam = '<path d="M300 214 q-8 -12 0 -22 q8 -10 0 -22 M330 210 q-8 -12 0 -22 q8 -10 0 -22" fill="none" stroke="#d6c8bb" stroke-width="5" stroke-linecap="round"/>'
    return (shadow(200, 380, 130, 8) + neck + coat + flap + buttons + scarf + ears + head + hair
            + face(200, 214, 1.0) + hat + steam + pan + hand)


# ---------- ㄕ ----------

def sofa():
    """沙發: a soft three-seat sofa with cushions and a little pillow."""
    col, light, dark = "#f2a08f", "#f7b9aa", "#e48874"
    back = f'<rect x="78" y="112" width="244" height="150" rx="34" fill="{col}" {LINE}/>'
    seams = '<path d="M159 128 V238 M241 128 V238" stroke="#e48874" stroke-width="5" stroke-linecap="round"/>'
    base = f'<rect x="56" y="262" width="288" height="56" rx="14" fill="{dark}" {LINE}/>'
    seats = "".join(f'<rect x="{x}" y="226" width="84" height="48" rx="14" fill="{light}" {LINE}/>' for x in (98, 158, 218))
    arms = (f'<rect x="36" y="180" width="70" height="138" rx="32" fill="{col}" {LINE}/>'
            f'<rect x="294" y="180" width="70" height="138" rx="32" fill="{col}" {LINE}/>')
    legs = (f'<rect x="64" y="316" width="20" height="30" rx="5" fill="#b37845" {THIN}/>'
            f'<rect x="316" y="316" width="20" height="30" rx="5" fill="#b37845" {THIN}/>')
    pillow = (f'<g transform="rotate(-12 140 196)"><rect x="104" y="160" width="74" height="70" rx="18" fill="#f6d453" {LINE}/>'
              '<circle cx="141" cy="195" r="8" fill="#f2b93b"/></g>')
    shine = '<path d="M100 140 q30 -14 60 -12" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>'
    return shadow(200, 350, 170, 9) + legs + back + seams + shine + base + seats + arms + pillow + sparkle(336, 90, 0.9)


def watch():
    """手錶: a wristwatch with a strap, a round face and two hands."""
    strap = "#8fc3ea"
    top = (f'<rect x="160" y="26" width="80" height="120" rx="18" fill="{strap}" {LINE}/>'
           f'<rect x="152" y="40" width="96" height="24" rx="6" fill="none" stroke="{INK}" stroke-width="8"/>'
           '<rect x="152" y="40" width="96" height="24" rx="6" fill="none" stroke="#c9ccd6" stroke-width="4"/>')
    bottom = (f'<rect x="160" y="252" width="80" height="122" rx="18" fill="{strap}" {LINE}/>'
              + "".join(f'<circle cx="200" cy="{y}" r="6" fill="#5f8fbf"/>' for y in (300, 326, 352)))
    case = (f'<circle cx="200" cy="200" r="94" fill="#f6d98a" {LINE}/>'
            f'<rect x="290" y="186" width="22" height="28" rx="6" fill="#f6d98a" {THIN}/>'
            f'<circle cx="200" cy="200" r="74" fill="#ffffff" {THIN}/>')
    ticks = []
    for i in range(12):
        a = math.radians(i * 30)
        r1 = 56 if i % 3 else 50
        ticks.append(f'M{200 + r1 * math.sin(a):.1f} {200 - r1 * math.cos(a):.1f} L{200 + 64 * math.sin(a):.1f} {200 - 64 * math.cos(a):.1f}')
    tick = f'<path d="{" ".join(ticks)}" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    hands = (f'<path d="M200 200 L{200 + 34 * math.sin(math.radians(-60)):.1f} {200 - 34 * math.cos(math.radians(-60)):.1f}" stroke="#5a4436" stroke-width="9" stroke-linecap="round"/>'
             f'<path d="M200 200 L{200 + 50 * math.sin(math.radians(60)):.1f} {200 - 50 * math.cos(math.radians(60)):.1f}" stroke="#5a4436" stroke-width="6" stroke-linecap="round"/>'
             '<circle cx="200" cy="200" r="7" fill="#ec5b56"/>')
    shine = '<path d="M146 168 q10 -26 34 -36" fill="none" stroke="#bfe3f7" stroke-width="8" stroke-linecap="round" opacity=".8"/>'
    return shadow(200, 378, 60, 7) + top + bottom + case + tick + shine + hands + sparkle(316, 90, 0.9) + sparkle(90, 300, 0.6)


def rock():
    """石頭: a pile of smooth grey stones."""
    def stone(d, fill, spots):
        s = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#8f949f" opacity=".5"/>' for x, y, r in spots)
        return f'<path d="{d}" fill="{fill}" {LINE}/>' + s
    big = stone('M60 320 C46 270 80 226 140 222 C200 216 250 246 252 292 C254 336 210 354 150 354 C96 354 68 346 60 320 Z',
                "#b9bec8", [(90, 300, 5), (226, 320, 4), (210, 270, 3)])
    right = stone('M232 330 C226 290 262 262 304 266 C344 270 362 300 356 330 C350 354 320 360 290 360 C256 360 236 352 232 330 Z',
                  "#a7adb9", [(330, 296, 4), (262, 336, 3)])
    top = stone('M150 234 C140 190 176 150 226 156 C272 162 290 196 278 232 C266 262 230 268 196 264 C170 262 154 254 150 234 Z',
                "#cfd3da", [(250, 186, 4), (176, 240, 3)])
    pebble = stone('M40 360 C36 344 52 336 70 338 C86 340 92 354 84 364 C76 372 46 372 40 360 Z', "#d9dce2", [])
    shine = ('<path d="M100 252 q20 -14 44 -14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
             '<path d="M186 176 q16 -12 34 -12" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>'
             '<path d="M266 284 q14 -8 30 -8" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>')
    return shadow(200, 362, 170, 9) + big + right + top + pebble + shine + face(156, 296, 0.8) + sparkle(320, 120, 0.7)


def shark():
    """鯊魚: a friendly grey shark with a tall back fin, over the waves."""
    body = ('M44 214 C66 160 150 140 232 158 C270 166 298 182 318 198 L352 140 Q364 132 366 148 L350 212 '
            'L372 266 Q374 280 360 274 L318 232 C290 252 250 266 196 266 C124 266 64 252 44 214 Z')
    belly = ('<defs><clipPath id="sharkc"><path d="' + body + '"/></clipPath></defs>'
             '<g clip-path="url(#sharkc)"><path d="M30 220 C90 236 200 238 330 214 L330 300 H30 Z" fill="#f5f7fa"/></g>')
    fin = f'<path d="M164 152 L204 76 Q212 66 218 80 L246 166 Z" fill="#8ea6bd" {LINE}/>'
    out = [f'<path d="{body}" fill="#9fb6cc" {LINE}/>', belly, f'<path d="{body}" fill="none" {LINE}/>']
    pec = f'<path d="M168 246 L134 304 Q130 314 142 310 L208 262 Z" fill="#8ea6bd" {LINE}/>'
    gills = '<path d="M142 190 q-6 18 0 34 M156 188 q-6 18 0 34 M170 188 q-6 18 0 34" fill="none" stroke="#7a90a8" stroke-width="4" stroke-linecap="round"/>'
    eye = (f'<ellipse cx="96" cy="194" rx="9" ry="11" fill="{EYE}"/><circle cx="99" cy="190" r="3.4" fill="#fff"/>'
           f'<ellipse cx="102" cy="216" rx="12" ry="7" fill="{BLUSH}" opacity=".75"/>')
    mouth = (f'<path d="M58 222 Q80 238 108 228" fill="none" stroke="{EYE}" stroke-width="4" stroke-linecap="round"/>'
             '<path d="M70 230 l5 7 l4 -5 M86 233 l5 6 l4 -6" fill="#fff" stroke="#8a6a55" stroke-width="2" stroke-linejoin="round"/>')
    shine = '<path d="M120 168 q40 -14 80 -10" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'

    def wave(y, col):
        d = f"M20 {y} " + " ".join("q20 -16 40 0" for _ in range(9)) + f" V{y + 30} H20 Z"
        return f'<path d="{d}" fill="{col}" {THIN}/>'
    sea = wave(320, "#8fc3ea") + wave(346, "#6fb0e0")
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#dff1fb" {THIN}/>' for x, y, r in [(40, 150, 9), (62, 118, 6), (36, 96, 4)])
    return fin + "".join(out) + pec + gills + shine + eye + mouth + sea + bubbles


def bucket():
    """水桶: a blue bucket full of water, with a handle and splashing drops."""
    handle = (f'<path d="M98 146 C96 34 304 34 302 146" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
              '<path d="M98 146 C96 34 304 34 302 146" fill="none" stroke="#c9ccd6" stroke-width="7" stroke-linecap="round"/>'
              f'<rect x="180" y="52" width="40" height="18" rx="8" fill="#f6d453" {THIN}/>')
    body = (f'<path d="M98 140 L302 140 L276 350 Q274 364 260 364 H140 Q126 364 124 350 Z" fill="#7fb8ea" {LINE}/>'
            '<path d="M110 220 Q200 236 290 220 M118 290 Q200 304 282 290" fill="none" stroke="#5f9fd6" stroke-width="6" stroke-linecap="round"/>'
            '<path d="M128 170 L146 330" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".5"/>')
    rim = (f'<ellipse cx="200" cy="140" rx="104" ry="24" fill="#5f9fd6" {LINE}/>'
           '<ellipse cx="200" cy="144" rx="88" ry="16" fill="#cdeefc"/>'
           '<path d="M150 144 q24 -8 48 0 q24 8 48 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    ears = (f'<circle cx="100" cy="148" r="9" fill="#c9ccd6" {THIN}/><circle cx="300" cy="148" r="9" fill="#c9ccd6" {THIN}/>')
    drops = "".join(f'<path transform="translate({x},{y}) scale({s}) rotate({r})" d="M0 -18 C8 -6 12 2 12 8 A12 12 0 0 1 -12 8 C-12 2 -8 -6 0 -18 Z" '
                    f'fill="#bfe6fb" {THIN}/>' for x, y, s, r in [(80, 100, 1.0, -30), (330, 96, 0.9, 30), (56, 150, 0.7, -40), (350, 160, 0.7, 40)])
    return shadow(200, 366, 100, 9) + handle + body + ears + rim + drops + face(200, 256, 0.9)


# ---------- ㄖ ----------

def hot_air_balloon():
    """熱氣球: a striped hot-air balloon with ropes and a wicker basket."""
    env = ('M200 34 C304 34 334 116 314 176 C298 222 254 246 238 270 H162 C146 246 102 222 86 176 '
           'C66 116 96 34 200 34 Z')
    out = ['<defs><clipPath id="habc"><path d="' + env + '"/></clipPath></defs>']
    out.append(f'<path d="{env}" fill="#ec5b56"/>')
    out.append('<g clip-path="url(#habc)">'
               '<path d="M200 34 C128 60 122 220 168 272 H232 C278 220 272 60 200 34 Z" fill="#f6d453"/>'
               '<path d="M200 34 C166 62 164 220 186 272 H214 C236 220 234 62 200 34 Z" fill="#7fb8ea"/>'
               '<path d="M60 196 Q200 236 340 196" fill="none" stroke="#fff" stroke-width="14" opacity=".55"/>'
               '</g>')
    out.append(f'<path d="M200 34 C128 60 122 220 168 272 M200 34 C272 60 278 220 232 272 '
               f'M200 34 C166 62 164 220 186 272 M200 34 C234 62 236 220 214 272" fill="none" {THIN}/>')
    out.append(f'<path d="{env}" fill="none" {LINE}/>')
    out.append('<path d="M118 110 q14 -40 50 -56" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".6"/>')
    out.append(f'<path d="M162 270 H238 L230 288 H170 Z" fill="#e48874" {THIN}/>')
    out.append(f'<path d="M172 288 L170 320 M228 288 L230 320 M192 288 V320 M208 288 V320" stroke="{INK}" stroke-width="3"/>')
    out.append(f'<path d="M160 318 H240 L232 364 Q230 370 222 370 H178 Q170 370 168 364 Z" fill="#d9a066" {LINE}/>'
               '<path d="M166 334 H234 M168 350 H232 M186 320 V368 M214 320 V368" stroke="#b37845" stroke-width="3"/>')
    clouds = ('<path d="M30 300 q4 -24 28 -18 q12 -22 36 -6 q24 -2 22 20 q0 10 -10 10 h-66 q-12 0 -10 -6 Z" fill="#fff" stroke="#e5d8cb" stroke-width="3"/>'
              '<path d="M290 330 q4 -20 24 -16 q10 -18 30 -4 q20 -2 18 16 q0 8 -8 8 h-56 q-10 0 -8 -4 Z" fill="#fff" stroke="#e5d8cb" stroke-width="3"/>')
    return "".join(out) + clouds + sparkle(340, 60, 0.8) + sparkle(56, 70, 0.6, "#f48f9b")


def meat():
    """肉: a big cartoon roast meat on the bone."""
    g = ['<g transform="translate(200,206) rotate(-28)">']
    g.append(f'<rect x="-168" y="-14" width="336" height="28" rx="12" fill="#fffaf0" {LINE}/>')
    for x in (-168, 168):
        g.append(f'<circle cx="{x}" cy="-16" r="20" fill="#fffaf0" {LINE}/><circle cx="{x}" cy="16" r="20" fill="#fffaf0" {LINE}/>')
        g.append(f'<rect x="{x - 14 if x < 0 else x - 6}" y="-14" width="20" height="28" fill="#fffaf0"/>')
    g.append(f'<path d="M-124 0 C-130 -86 -40 -104 10 -98 C90 -92 136 -60 126 0 C136 60 80 100 0 98 C-70 96 -120 70 -124 0 Z" '
             f'fill="#c9703f" {LINE}/>')
    g.append('<path d="M-104 -6 C-104 -70 -34 -84 10 -80 C70 -74 106 -50 104 -8 C60 -30 -50 -34 -104 -6 Z" fill="#df8c58"/>')
    g.append('<path d="M-70 -56 q30 -16 70 -14 M30 -64 q24 4 40 14" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".6"/>')
    g.append('<path d="M-60 40 q20 10 40 6 M20 56 q24 -2 44 -14" fill="none" stroke="#a75a30" stroke-width="5" stroke-linecap="round"/>')
    g.append('</g>')
    return shadow(200, 340, 140, 10) + "".join(g) + sparkle(320, 70, 1.0) + sparkle(70, 330, 0.7)


def mermaid():
    """人魚: a cute mermaid with a teal tail, sitting on a rock in the sea."""
    rockp = f'<path d="M96 350 C80 300 120 262 196 262 C270 260 320 290 316 340 C314 360 280 364 200 364 C130 364 104 362 96 350 Z" fill="#b9bec8" {LINE}/>'
    rshine = '<path d="M130 290 q30 -16 66 -14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
    hair_back = f'<path d="M134 128 C120 60 170 46 200 46 C238 46 286 64 270 132 C282 190 290 226 262 252 C244 230 238 200 236 170 H164 C162 200 156 232 138 252 C110 226 120 190 134 128 Z" fill="#f59a4d" {LINE}/>'
    torso = f'<path d="M172 168 H228 C236 200 238 232 236 262 H164 C162 232 164 200 172 168 Z" fill="{SKIN}" {LINE}/>'
    arms = (f'<path d="M174 186 C150 210 146 240 160 268" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
            f'<path d="M174 186 C150 210 146 240 160 268" fill="none" stroke="{SKIN}" stroke-width="13" stroke-linecap="round"/>'
            f'<path d="M226 186 C250 210 254 240 240 268" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
            f'<path d="M226 186 C250 210 254 240 240 268" fill="none" stroke="{SKIN}" stroke-width="13" stroke-linecap="round"/>')
    shells = (f'<path d="M178 206 a14 13 0 0 1 28 0 Z" fill="#f48fb1" {THIN}/>'
              f'<path d="M196 206 a14 13 0 0 1 28 0 Z" fill="#f48fb1" {THIN}/>')
    tail = (f'<path d="M164 252 H236 C250 290 240 320 200 332 C160 342 122 336 96 320 C122 318 150 306 164 252 Z" fill="#6fcfc0" {LINE}/>')
    scales = "".join(f'<path d="M{x} {y} q8 8 16 0" fill="none" stroke="#4fb3a4" stroke-width="3.5" stroke-linecap="round"/>'
                     for x, y in [(176, 272), (200, 272), (186, 290), (210, 290), (168, 306), (192, 308), (216, 304), (146, 318)])
    fin = (f'<path d="M100 320 C70 300 54 270 66 260 C84 266 100 290 108 312 Z" fill="#8fe0d2" {LINE}/>'
           f'<path d="M100 322 C72 330 50 350 56 360 C80 358 98 342 108 326 Z" fill="#8fe0d2" {LINE}/>')
    head = f'<circle cx="200" cy="118" r="56" fill="{SKIN}" {LINE}/>'
    bangs = f'<path d="M144 112 C146 64 182 52 204 56 C240 58 262 80 256 112 C240 96 220 84 202 80 C190 96 168 108 144 112 Z" fill="#f59a4d" {LINE}/>'
    star = f'<path transform="translate(244,74) scale(.9)" d="M0 -14 L4 -4 L14 -4 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -4 L-4 -4 Z" fill="#f6d453" {THIN}/>'

    def wave(y, col):
        d = f"M20 {y} " + " ".join("q20 -14 40 0" for _ in range(9)) + f" V{y + 26} H20 Z"
        return f'<path d="{d}" fill="{col}" {THIN}/>'
    return (hair_back + rockp + rshine + torso + shells + tail + scales + fin + arms + head + bangs + face(200, 130, 0.8)
            + star + wave(354, "#8fc3ea") + sparkle(330, 80, 0.8) + sparkle(70, 120, 0.6, "#f48f9b"))


def sunrise():
    """日出: a big sun half-risen over the sea at dawn, with rays."""
    hz = 236
    out = ['<defs><clipPath id="srclip"><rect x="36" y="54" width="328" height="300" rx="30"/></clipPath>'
           '<linearGradient id="srsky" x1="0" y1="0" x2="0" y2="1">'
           '<stop offset="0" stop-color="#f7b6c8"/><stop offset=".6" stop-color="#ffc99a"/><stop offset="1" stop-color="#ffe7a8"/>'
           '</linearGradient></defs>']
    g = ['<g clip-path="url(#srclip)">', f'<rect x="0" y="0" width="400" height="{hz}" fill="url(#srsky)"/>']
    rays = []
    for i in range(9):
        a = math.radians(180 + 22.5 * i)
        rays.append(f'M{200 + 104 * math.cos(a):.1f} {hz + 104 * math.sin(a):.1f} L{200 + 146 * math.cos(a):.1f} {hz + 146 * math.sin(a):.1f}')
    g.append(f'<path d="{" ".join(rays)}" stroke="#ffb547" stroke-width="12" stroke-linecap="round"/>')
    g.append(f'<path d="M110 {hz} A90 90 0 0 1 290 {hz} Z" fill="#ffb547" {LINE}/>')
    g.append(face(200, hz - 40, 0.9))
    g.append(f'<rect x="0" y="{hz}" width="400" height="200" fill="#6fa6d6"/>')
    g.append(f'<path d="M0 {hz} H400" stroke="{INK}" stroke-width="4"/>')
    for y, w in [(hz + 20, 150), (hz + 44, 116), (hz + 68, 84), (hz + 92, 54)]:
        g.append(f'<path d="M{200 - w / 2} {y} H{200 + w / 2}" stroke="#ffd27a" stroke-width="9" stroke-linecap="round"/>')
    g.append('<path d="M60 290 q14 -10 28 0 M300 300 q14 -10 28 0 M80 330 q14 -10 28 0 M290 336 q14 -10 28 0" fill="none" stroke="#dff1fb" stroke-width="5" stroke-linecap="round"/>')
    g.append('<path d="M60 110 q4 -20 26 -16 q12 -18 32 -4 q20 -2 18 16 q0 8 -8 8 h-60 q-10 0 -8 -4 Z" fill="#fff" opacity=".85"/>')
    g.append(f'<path d="M286 96 q10 -11 19 0 q9 -11 19 0 M318 128 q8 -9 15 0 q7 -9 15 0" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>')
    g.append('</g>')
    frame = f'<rect x="36" y="54" width="328" height="300" rx="30" fill="none" {LINE}/>'
    return "".join(out) + "".join(g) + frame


def ninja():
    """忍者: a cute little ninja in a navy suit with a red headband, hands together."""
    navy, navy2 = "#4f5f8f", "#42507c"
    legs = (f'<rect x="160" y="300" width="34" height="56" rx="12" fill="{navy2}" {LINE}/>'
            f'<rect x="206" y="300" width="34" height="56" rx="12" fill="{navy2}" {LINE}/>'
            f'<ellipse cx="172" cy="360" rx="24" ry="12" fill="#3a3a48" {THIN}/>'
            f'<ellipse cx="228" cy="360" rx="24" ry="12" fill="#3a3a48" {THIN}/>')
    body = f'<path d="M140 312 C136 262 156 226 200 226 C244 226 264 262 260 312 Z" fill="{navy}" {LINE}/>'
    belt = (f'<rect x="140" y="284" width="120" height="16" rx="6" fill="#ec5b56" {THIN}/>'
            '<path d="M150 236 L200 270 L250 236" fill="none" stroke="#6b7bab" stroke-width="5" stroke-linecap="round"/>')
    arms = (f'<path d="M156 246 C140 268 166 282 196 270" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
            f'<path d="M244 246 C260 268 234 282 204 270" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
            f'<path d="M156 246 C140 268 166 282 196 270" fill="none" stroke="{navy}" stroke-width="20" stroke-linecap="round"/>'
            f'<path d="M244 246 C260 268 234 282 204 270" fill="none" stroke="{navy}" stroke-width="20" stroke-linecap="round"/>')
    hands = (f'<path d="M188 278 V238 Q188 228 196 228 H204 Q212 228 212 238 V278 Z" fill="{SKIN}" {THIN}/>'
             '<path d="M200 232 V276" stroke="#8a6a55" stroke-width="2.5"/>')
    tails = (f'<path d="M268 108 C300 96 324 80 346 92 C330 104 306 116 276 122 Z" fill="#ec5b56" {THIN}/>'
             f'<path d="M270 118 C300 124 330 130 342 150 C322 150 296 140 268 130 Z" fill="#e2483f" {THIN}/>')
    head = f'<circle cx="200" cy="148" r="84" fill="{navy}" {LINE}/>'
    slot = f'<rect x="136" y="128" width="128" height="46" rx="23" fill="{SKIN}" {THIN}/>'
    band = (f'<path d="M122 112 Q200 88 278 112 L276 132 Q200 110 124 132 Z" fill="#ec5b56" {THIN}/>'
            f'<rect x="186" y="99" width="28" height="20" rx="4" fill="#c9ccd6" {THIN}/>')
    eyes = "".join(f'<ellipse cx="{x}" cy="151" rx="7.5" ry="9" fill="{EYE}"/><circle cx="{x + 2.5}" cy="147.5" r="2.8" fill="#fff"/>'
                   for x in (176, 224))
    cheeks = "".join(f'<ellipse cx="{x}" cy="164" rx="9" ry="5" fill="{BLUSH}" opacity=".75"/>' for x in (154, 246))
    shine = '<path d="M140 98 q14 -24 40 -32" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".4"/>'
    return (shadow(200, 366, 90, 8) + legs + body + belt + arms + hands + tails + head + shine + slot + eyes + cheeks
            + band + sparkle(80, 90, 0.8) + sparkle(330, 240, 0.6, "#f6d453"))


ART = {
    "cactus": cactus,
    "violin": violin,
    "necklace": necklace,
    "bamboo": bamboo,
    "camera": camera,
    "table": table,
    "bubble-tea": bubble_tea,
    "tent": tent,
    "castle": castle,
    "bed": bed,
    "window": window,
    "ruler": ruler,
    "chef": chef,
    "sofa": sofa,
    "watch": watch,
    "rock": rock,
    "shark": shark,
    "bucket": bucket,
    "hot-air-balloon": hot_air_balloon,
    "meat": meat,
    "mermaid": mermaid,
    "sunrise": sunrise,
    "ninja": ninja,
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
