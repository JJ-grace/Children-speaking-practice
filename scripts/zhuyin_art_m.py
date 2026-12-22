#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part m.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_m.py                  # every picture in this part
    python3 scripts/zhuyin_art_m.py popsicle         # one picture
    python3 scripts/zhuyin_art_m.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


# ---------- ㄅ ----------

def popsicle():
    """冰棒: two ice pops on wooden sticks, one with a bite, a drip falling."""
    def pop(x, y, ang, color, light, bite=False):
        body = (f'M-46 -80 Q-46 -128 0 -128 Q46 -128 46 -80 L46 70 Q46 80 36 80 L-36 80 Q-46 80 -46 70 Z')
        if bite:
            body = ('M-46 -80 Q-46 -128 0 -128 Q18 -128 28 -122 q-10 14 2 24 q-4 16 16 18 '
                    'L46 70 Q46 80 36 80 L-36 80 Q-46 80 -46 70 Z')
        return (f'<g transform="translate({x},{y}) rotate({ang})">'
                f'<rect x="-11" y="60" width="22" height="96" rx="10" fill="#f2cf9a" {LINE}/>'
                f'<path d="{body}" fill="{color}" {LINE}/>'
                f'<path d="M-46 0 h92" stroke="{light}" stroke-width="10" opacity=".7"/>'
                f'<path d="M-46 30 h92" stroke="{light}" stroke-width="10" opacity=".7"/>'
                f'<path d="M-46 0 h92 M-46 30 h92" fill="none" stroke="none"/>'
                f'<path d="M-46 72 q14 18 26 2 q6 20 18 2" fill="{color}" {THIN}/>'
                '<path d="M-28 -96 q2 -16 16 -20" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>'
                '<path d="M-28 -70 v40" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>'
                '</g>')
    drip = (f'<path d="M262 300 q-10 16 0 24 q10 -8 0 -24 Z" fill="#f48f9b" {THIN}/>'
            f'<path d="M122 314 q-9 14 0 21 q9 -7 0 -21 Z" fill="#8fc3ea" {THIN}/>')
    return (shadow(200, 362, 130, 10) + pop(138, 190, -12, "#9fd0f2", "#d8eefc")
            + pop(262, 176, 12, "#f9a3b4", "#fde0e6", bite=True) + face(262, 168, 0.75)
            + drip + sparkle(60, 70, 0.8) + sparkle(346, 300, 0.7, "#8fc3ea"))


def firecrackers():
    """鞭炮: a string of red firecrackers hanging from a gold knot, the fuse sparking at the bottom."""
    out = [f'<path d="M200 70 V318" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>']
    for i in range(6):
        y = 104 + i * 40
        for side in (-1, 1):
            out.append(f'<g transform="translate({200 + side * 44},{y + 10}) rotate({-side * 58})">'
                       f'<rect x="-16" y="-44" width="32" height="88" rx="6" fill="#e8504a"/>'
                       '<rect x="-16" y="-44" width="32" height="13" rx="5" fill="#f6c453"/>'
                       '<rect x="-16" y="31" width="32" height="13" rx="5" fill="#f6c453"/>'
                       f'<rect x="-16" y="-44" width="32" height="88" rx="6" fill="none" {THIN}/>'
                       '<path d="M-6 -22 v44" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>'
                       '</g>')
    knot = (f'<path d="M200 70 q-40 -40 -10 -40 q10 0 10 16 q0 -16 10 -16 q30 0 -10 40 Z" fill="#e8504a" {LINE}/>'
            f'<circle cx="200" cy="62" r="13" fill="#f6c453" {LINE}/>'
            f'<path d="M190 72 l-14 34 M210 72 l14 34" stroke="#f6c453" stroke-width="7" stroke-linecap="round"/>')
    spark = (f'<path d="M200 318 q4 14 -4 26" fill="none" {THIN}/>'
             + "".join(f'<path d="M200 346 l{dx} {dy}" stroke="#f6a623" stroke-width="5" stroke-linecap="round"/>'
                       for dx, dy in [(-24, -6), (24, -6), (-18, 18), (18, 18), (0, 26)])
             + '<circle cx="200" cy="346" r="9" fill="#ffd36b"/>')
    return "".join(out) + knot + spark + sparkle(82, 300, 0.9) + sparkle(320, 290, 0.8, "#f48f9b")


def iceberg():
    """冰山: a big white iceberg poking out of the sea, the larger part showing faintly under the water."""
    under = '<path d="M90 232 L60 300 L110 360 L250 370 L330 330 L340 260 L320 232 Z" fill="#cfeaf8" opacity=".9"/>'
    sea = ('<path d="M30 232 Q200 216 370 232 L370 340 Q372 372 340 372 L60 372 Q28 372 30 340 Z" fill="#7cbde8" opacity=".75"/>')
    under2 = '<path d="M90 236 L68 300 L112 352 L246 362 L322 326 L332 262 L316 236 Z" fill="#dff1fb" opacity=".55"/>'
    top = (f'<path d="M86 236 L128 140 L156 160 L200 56 L238 130 L262 112 L320 236 Z" fill="#ffffff" {LINE}/>'
           '<path d="M200 56 L186 140 L208 236 L238 236 L238 130 Z" fill="#d8ecf8"/>'
           '<path d="M262 112 L254 180 L284 236 L320 236 Z" fill="#d8ecf8"/>'
           f'<path d="M86 236 L128 140 L156 160 L200 56 L238 130 L262 112 L320 236" fill="none" {LINE}/>'
           '<path d="M200 56 L186 140 L208 236 M262 112 L254 180 L284 236" fill="none" stroke="#a9cde6" stroke-width="4" stroke-linecap="round"/>')
    waves = (f'<path d="M30 232 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t30 0" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>'
             '<path d="M70 290 q14 -8 28 0 M260 300 q14 -8 28 0 M160 330 q14 -8 28 0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".8"/>')
    frame = f'<path d="M30 232 L30 340 Q28 372 60 372 L340 372 Q372 372 370 340 L370 232" fill="none" {THIN}/>'
    return (under + sea + under2 + top + waves + frame + face(206, 190, 0.8)
            + sparkle(110, 90, 0.9) + sparkle(330, 70, 0.8, "#8fc3ea"))


def bat():
    """蝙蝠: a cute purple bat with its scalloped wings spread wide, a small moon behind."""
    moon = '<path d="M318 40 a40 40 0 1 0 40 56 a32 32 0 1 1 -40 -56 Z" fill="#ffe8a3"/>'
    wing = ('M0 0 C40 -60 110 -84 170 -60 C156 -40 160 -20 168 4 C146 -4 126 4 118 24 C100 8 78 14 70 36 '
            'C56 18 32 18 20 30 Z')
    wings = (f'<path transform="translate(220,200)" d="{wing}" fill="#8f7bc4" {LINE}/>'
             f'<path transform="translate(180,200) scale(-1,1)" d="{wing}" fill="#8f7bc4" {LINE}/>'
             '<path d="M232 196 L330 150 M232 200 L326 196 M232 204 L300 224" stroke="#6f5ca6" stroke-width="4" stroke-linecap="round"/>'
             '<path d="M168 196 L70 150 M168 200 L74 196 M168 204 L100 224" stroke="#6f5ca6" stroke-width="4" stroke-linecap="round"/>')
    ears = (f'<path d="M160 150 L150 88 L190 130 Z" fill="#a993d6" {LINE}/>'
            f'<path d="M240 150 L250 88 L210 130 Z" fill="#a993d6" {LINE}/>'
            '<path d="M160 136 L156 104 L176 126 Z M240 136 L244 104 L224 126 Z" fill="#f9b7c6"/>')
    body = (f'<ellipse cx="200" cy="232" rx="40" ry="50" fill="#a993d6" {LINE}/>'
            '<ellipse cx="200" cy="246" rx="24" ry="28" fill="#c9b8ea"/>'
            f'<circle cx="200" cy="168" r="52" fill="#a993d6" {LINE}/>')
    feet = f'<path d="M186 280 v14 M214 280 v14" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
    fangs = '<path d="M192 190 l3 8 l3 -8 Z M202 190 l3 8 l3 -8 Z" fill="#fff" stroke="#5a4436" stroke-width="1.5"/>'
    return (shadow(200, 340, 90, 9) + moon + wings + feet + body + ears + face(200, 166, 0.95) + fangs
            + sparkle(70, 80, 0.7, "#ffd36b") + sparkle(120, 320, 0.6, "#c9b8ea") + sparkle(300, 320, 0.6))


def bowling():
    """保齡球: a shiny bowling ball rolling toward three white pins with red stripes."""
    def pin(x, y, s=1.0):
        d = ('M0 -120 C-18 -120 -22 -100 -18 -84 C-14 -70 -12 -62 -16 -52 C-34 -20 -40 20 -30 56 '
             'C-26 72 -18 80 -14 84 L14 84 C18 80 26 72 30 56 C40 20 34 -20 16 -52 C12 -62 14 -70 18 -84 '
             'C22 -100 18 -120 0 -120 Z')
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<path d="{d}" fill="#ffffff" {LINE}/>'
                '<path d="M-15 -64 h30 M-16 -50 h32" stroke="#e8504a" stroke-width="7"/>'
                '<path d="M-20 -10 q-4 30 2 56" fill="none" stroke="#e9eef3" stroke-width="8" stroke-linecap="round"/>'
                '</g>')
    pins = pin(272, 244, 0.95) + pin(326, 254, 0.9) + pin(222, 260, 0.85)
    ball = (f'<circle cx="128" cy="268" r="86" fill="#5b7bd5" {LINE}/>'
            '<path d="M70 230 q14 -40 56 -50" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".5"/>'
            '<circle cx="128" cy="232" r="11" fill="#3b4f8a"/><circle cx="160" cy="246" r="11" fill="#3b4f8a"/>'
            '<circle cx="138" cy="270" r="12" fill="#3b4f8a"/>')
    motion = (f'<path d="M24 230 h-0 M20 260 h20 M30 290 h18" stroke="{INK}" stroke-width="5" stroke-linecap="round" opacity=".6"/>')
    return (shadow(200, 352, 170, 12) + pins + ball + motion
            + sparkle(330, 80, 0.9) + sparkle(70, 90, 0.7, "#8fc3ea"))


def vest():
    """背心: a sleeveless tank-top vest with big arm holes and thin straps."""
    d = ('M140 50 L170 50 C172 100 228 100 230 50 L260 50 C262 100 270 128 310 150 '
         'C300 220 302 290 312 352 Q200 372 88 352 C98 290 100 220 90 150 C130 128 138 100 140 50 Z')
    body = f'<path d="{d}" fill="#8fc3ea" {LINE}/>'
    trim = ('<path d="M170 54 C172 108 228 108 230 54" fill="none" stroke="#f6c453" stroke-width="9"/>'
            '<path d="M140 54 C138 104 128 132 94 152 M260 54 C262 104 272 132 306 152" fill="none" stroke="#f6c453" stroke-width="9"/>'
            f'<path d="{d}" fill="none" {LINE}/>')
    stripe = ('<path d="M96 240 Q200 256 304 240 L305 270 Q200 286 95 270 Z" fill="#ffffff" opacity=".85"/>'
              '<path d="M94 330 Q200 346 308 330" fill="none" stroke="#6fa8d6" stroke-width="6"/>')
    star = f'<path d="M200 150 l9 18 l20 3 l-15 14 l4 20 l-18 -10 l-18 10 l4 -20 l-15 -14 l20 -3 Z" fill="#f6c453" {THIN}/>'
    return (shadow(200, 362, 120, 8) + body + stripe + trim + star
            + sparkle(60, 90, 0.8) + sparkle(346, 300, 0.7, "#f9b7c6"))


def ice_cubes():
    """冰塊: three see-through ice cubes with frosty shine, cold drops and a little puddle."""
    def cube(x, y, s, ang):
        return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
                f'<path d="M-60 -30 L0 -60 L60 -30 L0 0 Z" fill="#eaf7fe" {LINE}/>'
                f'<path d="M-60 -30 L0 0 L0 70 L-60 40 Z" fill="#bfe3f7" {LINE}/>'
                f'<path d="M60 -30 L0 0 L0 70 L60 40 Z" fill="#a3d4f2" {LINE}/>'
                '<path d="M-48 -14 L-48 30" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".9"/>'
                '<path d="M-30 -36 L-4 -48" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'
                '<path d="M18 14 l20 -10 M14 30 l14 -7" stroke="#e6f5fd" stroke-width="5" stroke-linecap="round"/>'
                '<circle cx="-24" cy="24" r="5" fill="#fff" opacity=".8"/><circle cx="34" cy="40" r="4" fill="#fff" opacity=".8"/>'
                '</g>')
    puddle = '<ellipse cx="200" cy="330" rx="168" ry="28" fill="#cfeaf8" stroke="#a9cde6" stroke-width="4"/>'
    drops = "".join(f'<path d="M{x} {y} q-9 14 0 20 q9 -6 0 -20 Z" fill="#9fd0f2" {THIN}/>'
                    for x, y in [(80, 230), (330, 210), (300, 90)])
    return (puddle + cube(120, 260, 1.0, -6) + cube(286, 262, 0.95, 8) + cube(204, 150, 1.05, 3)
            + drops + face(176, 192, 0.6) + sparkle(70, 90, 0.9, "#ffffff") + sparkle(340, 150, 0.8, "#8fc3ea"))


def pencil_cup():
    """筆筒: a round striped pencil cup holding colored pencils, a pen and a ruler."""
    def pencil(x, ang, color, top):
        return (f'<g transform="translate({x},200) rotate({ang})">'
                f'<rect x="-11" y="-{top}" width="22" height="{top + 40}" fill="{color}" {THIN}/>'
                f'<path d="M-11 -{top} L0 -{top + 30} L11 -{top} Z" fill="#f3d9b5" {THIN}/>'
                f'<path d="M-4 -{top + 18} L0 -{top + 30} L4 -{top + 18} Z" fill="{color}"/>'
                '</g>')
    items = (f'<g transform="translate(250,200) rotate(16)"><rect x="-14" y="-150" width="28" height="190" rx="3" fill="#f6c453" {THIN}/>'
             + "".join(f'<path d="M-14 {y} h10" stroke="{INK}" stroke-width="3"/>' for y in range(-140, 10, 14)) + '</g>'
             + pencil(154, -16, "#e8504a", 110) + pencil(186, -5, "#8fc3ea", 140) + pencil(214, 6, "#7cc36c", 120)
             + pencil(232, 14, "#b38fd6", 96))
    cup = (f'<path d="M118 190 L134 352 Q200 368 266 352 L282 190 Z" fill="#f9b7c6" {LINE}/>'
           '<path d="M122 230 L278 230 M126 270 L274 270 M130 310 L270 310" stroke="#ffffff" stroke-width="12" opacity=".8"/>'
           f'<ellipse cx="200" cy="190" rx="82" ry="20" fill="#f48f9b" {LINE}/>'
           f'<path d="M118 190 L134 352 Q200 368 266 352 L282 190" fill="none" {LINE}/>'
           '<path d="M138 214 L148 334" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>')
    return (shadow(200, 362, 110, 9) + items + cup + face(200, 270, 0.8)
            + sparkle(70, 110, 0.8) + sparkle(334, 300, 0.7, "#8fc3ea"))


def white_cloud():
    """白雲: two fluffy white clouds floating in a patch of blue sky (no face)."""
    sky = f'<rect x="34" y="44" width="332" height="312" rx="40" fill="#9fd0f2" {LINE}/>'
    def cloud(x, y, s):
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<path d="M-90 30 C-120 30 -120 -10 -86 -12 C-90 -50 -40 -62 -20 -36 C-8 -76 60 -74 64 -26 '
                f'C100 -34 112 20 84 30 Z" fill="#ffffff" {LINE}/>'
                '<path d="M-70 18 h130" stroke="#e3f1fb" stroke-width="10" stroke-linecap="round"/>'
                '</g>')
    return (sky + cloud(150, 140, 1.05) + cloud(258, 270, 0.9)
            + sparkle(320, 92, 0.8, "#ffffff") + sparkle(84, 300, 0.6, "#ffffff"))


def puppet():
    """布偶: a green sock puppet on a hand, with button eyes, yarn hair and an open red mouth."""
    arm = f'<path d="M150 372 L160 300 L248 300 L262 372 Z" fill="{SKIN}" {LINE}/>'
    sock = (f'<path d="M150 314 C140 250 130 180 150 130 C170 76 250 64 300 100 C340 130 350 170 330 186 '
            f'L250 196 C240 220 250 270 256 314 Z" fill="#8fd07d" {LINE}/>')
    cuff = (f'<path d="M146 296 L258 296 L262 334 L144 334 Z" fill="#f6c453" {LINE}/>'
            '<path d="M160 300 v30 M178 300 v30 M196 300 v30 M214 300 v30 M232 300 v30 M250 300 v30" stroke="#e0a93c" stroke-width="4"/>')
    mouth = (f'<path d="M330 186 C320 220 280 230 250 196 Z" fill="#e8504a" {LINE}/>'
             '<path d="M300 204 q10 10 22 0" fill="#f9b7c6"/>')
    spots = '<circle cx="180" cy="230" r="10" fill="#b5e3a6"/><circle cx="200" cy="268" r="8" fill="#b5e3a6"/><circle cx="168" cy="180" r="7" fill="#b5e3a6"/>'
    eyes = (f'<circle cx="236" cy="120" r="20" fill="#ffffff" {THIN}/><circle cx="282" cy="124" r="18" fill="#ffffff" {THIN}/>'
            '<circle cx="240" cy="122" r="9" fill="#5a4436"/><circle cx="285" cy="126" r="8" fill="#5a4436"/>'
            '<circle cx="243" cy="118" r="3" fill="#fff"/><circle cx="288" cy="122" r="3" fill="#fff"/>'
            f'<ellipse cx="304" cy="160" rx="10" ry="6" fill="{BLUSH}" opacity=".8"/>')
    hair = "".join(f'<path d="M{x} {y} q{dx} -30 {dx * 2} -6" fill="none" stroke="#f48f9b" stroke-width="8" stroke-linecap="round"/>'
                   for x, y, dx in [(200, 92, -10), (214, 86, 0), (228, 84, 10)])
    return (shadow(200, 374, 90, 6) + arm + sock + spots + cuff + mouth + eyes + hair
            + sparkle(80, 110, 0.9) + sparkle(340, 290, 0.7, "#f9b7c6"))


# ---------- ㄆ ----------

def instant_noodles():
    """泡麵: a cup of instant noodles with the lid peeled back, steam and a fork."""
    cup = (f'<path d="M100 170 L128 356 Q200 372 272 356 L300 170 Z" fill="#fff4e0" {LINE}/>'
           '<path d="M108 226 L292 226 L284 286 L116 286 Z" fill="#e8504a"/>'
           '<path d="M150 250 q10 -12 20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'
           f'<path d="M100 170 L128 356 Q200 372 272 356 L300 170" fill="none" {LINE}/>')
    noodles = (f'<ellipse cx="200" cy="170" rx="100" ry="24" fill="#f6d98a" {LINE}/>'
               '<path d="M120 168 q10 -12 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 M134 178 q10 -10 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" '
               'fill="none" stroke="#e0b452" stroke-width="5" stroke-linecap="round"/>'
               '<circle cx="250" cy="164" r="9" fill="#7cc36c"/><rect x="146" y="156" width="18" height="12" rx="3" fill="#f48f9b"/>')
    lid = (f'<path d="M110 160 C90 110 120 76 170 70 L300 152 C250 128 160 120 110 160 Z" fill="#f6c453" {LINE}/>'
           '<path d="M150 96 l40 24" stroke="#e8504a" stroke-width="8" stroke-linecap="round"/>')
    fork = (f'<g transform="translate(276,140) rotate(24)">'
            f'<rect x="-6" y="-120" width="12" height="120" rx="6" fill="#d5dde6" {THIN}/>'
            f'<path d="M-16 -110 v-34 M-5 -110 v-36 M5 -110 v-36 M16 -110 v-34 M-16 -112 q16 12 32 0" fill="none" {THIN}/>'
            '</g>')
    steam = (f'<path d="M180 120 q-14 -20 0 -40 t0 -40 M220 116 q-14 -20 0 -40 t0 -40" fill="none" stroke="#c7b8a8" '
             'stroke-width="6" stroke-linecap="round" opacity=".7"/>')
    return (shadow(200, 364, 110, 9) + steam + noodles + fork + lid + cup
            + sparkle(66, 120, 0.8) + sparkle(340, 300, 0.7, "#f9b7c6"))


def handbag():
    """皮包: a brown leather handbag with a top handle, a flap and a gold clasp."""
    handle = f'<path d="M140 160 C140 60 260 60 260 160" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>' \
             '<path d="M140 160 C140 60 260 60 260 160" fill="none" stroke="#b77a4e" stroke-width="16" stroke-linecap="round"/>'
    body = (f'<path d="M96 160 L304 160 L330 330 Q330 350 310 350 L90 350 Q70 350 70 330 Z" fill="#c98a5a" {LINE}/>'
            '<path d="M84 320 L316 320" stroke="#b77a4e" stroke-width="5" stroke-dasharray="10 8"/>')
    flap = (f'<path d="M96 160 L304 160 L312 220 Q200 270 88 220 Z" fill="#a86b42" {LINE}/>'
            '<path d="M100 176 L300 176" stroke="#c98a5a" stroke-width="4" stroke-dasharray="10 8"/>')
    clasp = (f'<rect x="182" y="228" width="36" height="30" rx="8" fill="#f6c453" {LINE}/>'
             '<circle cx="200" cy="243" r="5" fill="#c99a2e"/>')
    shine = '<path d="M108 250 q-4 40 0 60" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".45"/>'
    return (shadow(200, 360, 140, 10) + handle + body + flap + clasp + shine
            + sparkle(330, 90, 0.9) + sparkle(64, 100, 0.7, "#f9b7c6"))


def belt():
    """皮帶: a brown leather belt fastened in a loop, with a silver buckle and holes."""
    back = f'<path d="M50 200 C50 120 350 120 350 200 L350 160 C350 80 50 80 50 160 Z" fill="#8a5a3a" {LINE}/>'
    front = (f'<path d="M50 160 C50 250 350 250 350 160 L350 210 C350 300 50 300 50 210 Z" fill="#b77a4e" {LINE}/>'
             '<path d="M60 194 C80 252 320 252 340 194" fill="none" stroke="#d9a877" stroke-width="4" stroke-dasharray="10 8"/>')
    holes = "".join(f'<ellipse cx="{x}" cy="{y}" rx="6" ry="7" fill="#5a3a26"/>' for x, y in [(262, 236), (286, 230), (310, 220)])
    tail = (f'<path d="M222 210 L256 214 C286 216 300 260 300 300 L300 330 Q290 352 276 330 L276 300 C276 270 260 250 222 252 Z" fill="#b77a4e" {LINE}/>'
            '<ellipse cx="288" cy="296" rx="5" ry="6" fill="#5a3a26"/><ellipse cx="288" cy="276" rx="5" ry="6" fill="#5a3a26"/>')
    buckle = (f'<rect x="150" y="190" width="90" height="74" rx="14" fill="#dfe6ee" {LINE}/>'
              f'<rect x="168" y="206" width="54" height="42" rx="6" fill="#b77a4e" {THIN}/>'
              f'<path d="M168 227 H230" stroke="#9aa6b4" stroke-width="8" stroke-linecap="round"/>'
              '<path d="M160 200 q10 -4 30 -4" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>')
    return (shadow(200, 330, 160, 12) + back + front + holes + tail + buckle
            + sparkle(60, 80, 0.8) + sparkle(340, 70, 0.7, "#8fc3ea"))


def bottle():
    """瓶子: an empty clear glass bottle with a cork."""
    d = ('M176 70 L224 70 L224 130 C224 150 290 170 290 230 L290 330 Q290 356 264 356 L136 356 '
         'Q110 356 110 330 L110 230 C110 170 176 150 176 130 Z')
    glass = f'<path d="{d}" fill="#d8f0ec" fill-opacity=".85" {LINE}/>'
    inner = '<path d="M128 240 L128 330 Q128 340 140 340 L170 340" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".85"/>' \
            '<path d="M190 84 L190 126" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/>' \
            '<path d="M268 240 L268 320" stroke="#b5e0d8" stroke-width="10" stroke-linecap="round"/>'
    lip = f'<rect x="170" y="70" width="60" height="16" rx="6" fill="#c3e8e0" {THIN}/>'
    cork = (f'<path d="M180 72 L182 30 Q200 22 218 30 L220 72 Z" fill="#d9a877" {LINE}/>'
            '<circle cx="194" cy="44" r="3" fill="#a87a50"/><circle cx="208" cy="58" r="3" fill="#a87a50"/>')
    base = '<path d="M120 346 Q200 362 280 346" fill="none" stroke="#a9d8cf" stroke-width="5"/>'
    return (shadow(200, 362, 110, 10) + glass + inner + base + lip + cork
            + sparkle(300, 110, 0.9) + sparkle(80, 160, 0.7, "#8fc3ea") + sparkle(320, 300, 0.6))


def fountain():
    """噴水池: a round park fountain, water spraying from the top and falling into the pool."""
    pool = (f'<ellipse cx="200" cy="320" rx="176" ry="44" fill="#d9cfc4" {LINE}/>'
            f'<ellipse cx="200" cy="306" rx="176" ry="40" fill="#e8e0d6" {LINE}/>'
            '<ellipse cx="200" cy="306" rx="150" ry="28" fill="#8fc8ee"/>'
            '<path d="M90 306 q14 -8 28 0 M270 312 q14 -8 28 0 M180 322 q14 -8 28 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    stem = (f'<path d="M184 300 L190 200 L210 200 L216 300 Z" fill="#e8e0d6" {LINE}/>'
            f'<ellipse cx="200" cy="200" rx="80" ry="20" fill="#e8e0d6" {LINE}/>'
            '<ellipse cx="200" cy="196" rx="64" ry="12" fill="#8fc8ee"/>'
            f'<path d="M192 196 L194 130 L206 130 L208 196 Z" fill="#e8e0d6" {LINE}/>'
            f'<ellipse cx="200" cy="130" rx="40" ry="11" fill="#e8e0d6" {LINE}/>')
    water = ('<g fill="none" stroke="#7cbde8" stroke-width="9" stroke-linecap="round">'
             '<path d="M200 124 C200 60 140 60 126 120"/><path d="M200 124 C200 60 260 60 274 120"/>'
             '<path d="M200 124 V48"/>'
             '<path d="M124 202 C100 210 92 250 90 296"/><path d="M276 202 C300 210 308 250 310 296"/></g>'
             '<g fill="none" stroke="#dff1fb" stroke-width="4" stroke-linecap="round">'
             '<path d="M200 118 C200 70 150 66 134 112"/><path d="M200 118 C200 70 250 66 266 112"/></g>')
    drops = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#9fd0f2" {THIN}/>'
                    for x, y, r in [(200, 40, 8), (180, 52, 5), (220, 52, 5), (78, 286, 6), (322, 286, 6), (120, 140, 5), (280, 140, 5)])
    return (shadow(200, 358, 170, 8) + pool + stem + water + drops
            + sparkle(60, 80, 0.8) + sparkle(340, 90, 0.8, "#8fc3ea"))


def _piece(S, tabs):
    """A jigsaw piece path, top-left at 0,0. tabs: (top, right, bottom, left), +1 knob out, -1 knob in, 0 flat."""
    corners = [(0, 0), (S, 0), (S, S), (0, S)]
    normals = [(0, -1), (1, 0), (0, 1), (-1, 0)]
    p = [f'M0 0']
    for i in range(4):
        (x0, y0), (x1, y1) = corners[i], corners[(i + 1) % 4]
        dx, dy = (x1 - x0) / S, (y1 - y0) / S
        nx, ny = normals[i]
        k = tabs[i]
        if k == 0:
            p.append(f'L{x1} {y1}')
            continue
        ax, ay = x0 + dx * S * 0.36, y0 + dy * S * 0.36
        bx, by = x0 + dx * S * 0.64, y0 + dy * S * 0.64
        h, w = S * 0.34 * k, S * 0.16
        p.append(f'L{ax:.1f} {ay:.1f}')
        p.append(f'C{ax + nx * h - dx * w:.1f} {ay + ny * h - dy * w:.1f} {bx + nx * h + dx * w:.1f} {by + ny * h + dy * w:.1f} {bx:.1f} {by:.1f}')
        p.append(f'L{x1} {y1}')
    p.append('Z')
    return " ".join(p)


def jigsaw():
    """拼圖: four jigsaw pieces, three fitted together and one lifted out beside its gap."""
    S = 112
    x0, y0 = 90, 120
    pieces = [((0, 0), (0, 1, -1, 0), "#f48f9b"), ((1, 0), (0, 0, 1, -1), "#8fc3ea"),
              ((0, 1), (1, -1, 0, 0), "#f6c453"), ((1, 1), (-1, 0, 0, 1), "#8fd07d")]
    out = []
    for (cx, cy), tabs, col in pieces[:3]:
        out.append(f'<path transform="translate({x0 + cx * S},{y0 + cy * S})" d="{_piece(S, tabs)}" fill="{col}" {LINE}/>')
    gap = f'<path transform="translate({x0 + S},{y0 + S})" d="{_piece(S, pieces[3][1])}" fill="#f3e6d6" stroke="#c9b8a6" stroke-width="4" stroke-dasharray="10 8"/>'
    lifted = (f'<g transform="translate(266,212) rotate(16)">'
              + shadow(56, 130, 60, 8)
              + f'<path d="{_piece(S, pieces[3][1])}" fill="#8fd07d" {LINE}/>'
              '<path d="M18 30 q4 -12 16 -14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/></g>')
    deco = ('<circle cx="146" cy="176" r="16" fill="#fff" opacity=".6"/>'
            '<circle cx="256" cy="170" r="10" fill="#fff" opacity=".6"/>'
            '<path d="M120 300 q20 -20 40 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>')
    return (shadow(170, 362, 130, 9) + gap + "".join(out) + deco + lifted
            + sparkle(330, 80, 0.9) + sparkle(64, 80, 0.7, "#f9b7c6"))


def ping_pong():
    """乒乓球: a red and a blue table-tennis paddle crossed, with a white ball bouncing above."""
    def paddle(x, y, ang, color):
        return (f'<g transform="translate({x},{y}) rotate({ang})">'
                f'<rect x="-15" y="40" width="30" height="100" rx="12" fill="#e0b07a" {LINE}/>'
                '<path d="M-15 70 h30 M-15 100 h30" stroke="#c48f5a" stroke-width="4"/>'
                f'<ellipse cx="0" cy="-30" rx="78" ry="84" fill="#e8d2b0" {LINE}/>'
                f'<ellipse cx="0" cy="-34" rx="70" ry="76" fill="{color}"/>'
                '<path d="M-44 -70 q12 -30 40 -38" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".5"/>'
                '</g>')
    ball = (f'<circle cx="200" cy="78" r="30" fill="#ffffff" {LINE}/>'
            '<path d="M186 66 q6 -10 16 -10" fill="none" stroke="#e3edf6" stroke-width="6" stroke-linecap="round"/>')
    motion = (f'<path d="M160 120 q-8 -20 4 -36 M240 120 q8 -20 -4 -36" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" opacity=".55"/>')
    return (shadow(200, 360, 140, 10) + paddle(270, 220, 28, "#e8504a") + paddle(130, 220, -28, "#4f6fc4")
            + ball + motion + sparkle(60, 80, 0.8) + sparkle(340, 70, 0.8, "#f9b7c6"))


def cape():
    """披風: a red superhero cape billowing in the wind, with a high collar and a gold star clasp."""
    body = (f'<path d="M160 96 C130 160 80 230 50 340 C90 324 110 356 150 334 C180 360 210 330 240 350 '
            f'C270 326 300 352 340 330 C320 250 290 200 266 150 C254 126 244 106 240 96 Z" fill="#e8504a" {LINE}/>')
    folds = ('<path d="M180 120 C160 200 130 270 120 336 M216 120 C214 200 200 280 196 336 M240 124 C254 200 270 270 290 338" '
             'fill="none" stroke="#c93c3a" stroke-width="7" stroke-linecap="round"/>'
             '<path d="M168 130 C150 180 120 230 100 290" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".35"/>')
    lining = (f'<path d="M50 340 C90 324 110 356 150 334 C140 320 120 316 104 318 C80 320 64 330 50 340 Z" fill="#f6c453" {THIN}/>')
    collar = (f'<path d="M150 100 C140 60 170 44 200 70 C230 44 260 60 250 100 C230 88 216 92 200 104 C184 92 170 88 150 100 Z" '
              f'fill="#c93c3a" {LINE}/>')
    clasp = (f'<circle cx="200" cy="104" r="20" fill="#f6c453" {LINE}/>'
             '<path d="M200 92 l4 8 l9 1 l-7 6 l2 9 l-8 -5 l-8 5 l2 -9 l-7 -6 l9 -1 Z" fill="#fff6d6"/>')
    wind = (f'<path d="M300 90 h50 M320 120 h40 M28 200 h30" stroke="{INK}" stroke-width="5" stroke-linecap="round" opacity=".5"/>')
    return (shadow(200, 362, 150, 8) + body + folds + lining + collar + clasp + wind
            + sparkle(340, 200, 0.9) + sparkle(70, 110, 0.8, "#f9b7c6"))


def dandelion():
    """蒲公英: a dandelion seed puff on a stem, a few seeds floating away, leaves at the base."""
    stem = f'<path d="M180 360 C182 300 186 240 196 170" fill="none" stroke="#7cc36c" stroke-width="10" stroke-linecap="round"/>'
    leaves = (f'<path d="M180 360 C150 330 110 340 70 300 q30 0 28 -16 q22 10 30 -6 q20 26 52 82 Z" fill="#8fd07d" {LINE}/>'
              f'<path d="M184 360 C210 330 250 330 300 296 q-26 -2 -24 -18 q-24 8 -30 -10 q-24 30 -62 92 Z" fill="#7cc36c" {LINE}/>')
    cx, cy, R = 198, 150, 96
    puff = [f'<circle cx="{cx}" cy="{cy}" r="{R + 6}" fill="#ffffff" opacity=".5"/>']
    for i in range(28):
        a = math.radians(i * 360 / 28)
        x1, y1 = cx + R * math.cos(a), cy + R * math.sin(a)
        puff.append(f'<path d="M{cx} {cy} L{x1:.1f} {y1:.1f}" stroke="#d8cfc4" stroke-width="3"/>')
        puff.append(f'<circle cx="{x1:.1f}" cy="{y1:.1f}" r="9" fill="#ffffff" stroke="#c9bcae" stroke-width="2.5"/>')
    puff.append(f'<circle cx="{cx}" cy="{cy}" r="14" fill="#c9a77a" {THIN}/>')
    seeds = ""
    for x, y, ang in [(318, 70, 20), (350, 130, 40), (290, 40, 0), (60, 110, -30)]:
        seeds += (f'<g transform="translate({x},{y}) rotate({ang})">'
                  f'<path d="M0 0 v22" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
                  f'<ellipse cx="0" cy="25" rx="3" ry="5" fill="#c9a77a"/>'
                  '<path d="M0 0 l-12 -10 M0 0 l-6 -14 M0 0 l0 -15 M0 0 l6 -14 M0 0 l12 -10" stroke="#c9bcae" stroke-width="3" stroke-linecap="round"/>'
                  '</g>')
    return (shadow(184, 364, 110, 8) + leaves + stem + "".join(puff) + seeds
            + sparkle(80, 220, 0.7) + sparkle(330, 220, 0.7, "#f9b7c6"))


def frying_pan():
    """平底鍋: a black frying pan seen from above with a fried egg sizzling in it."""
    handle = (f'<path d="M250 220 L372 132" stroke="{INK}" stroke-width="34" stroke-linecap="round"/>'
              '<path d="M250 220 L372 132" stroke="#c48f5a" stroke-width="24" stroke-linecap="round"/>'
              '<path d="M300 186 L360 142" stroke="#d9a877" stroke-width="6" stroke-linecap="round"/>'
              '<circle cx="362" cy="140" r="5" fill="#5a4436"/>')
    pan = (f'<ellipse cx="168" cy="238" rx="146" ry="114" fill="#5f6475" {LINE}/>'
           '<ellipse cx="168" cy="240" rx="120" ry="92" fill="#4a4f5e"/>'
           '<path d="M70 200 q20 -60 90 -70" fill="none" stroke="#7d8394" stroke-width="8" stroke-linecap="round"/>')
    egg = (f'<path d="M100 250 C80 200 130 170 170 186 C210 160 262 200 240 250 C254 290 200 320 160 300 C110 320 80 286 100 250 Z" '
           f'fill="#ffffff" {THIN}/>'
           f'<circle cx="170" cy="242" r="34" fill="#f6b73c" {THIN}/>'
           '<circle cx="160" cy="232" r="9" fill="#ffe08a"/>')
    sizzle = (f'<path d="M110 110 q-10 -16 0 -30 M150 100 q-10 -16 0 -30 M190 108 q-10 -16 0 -30" fill="none" stroke="#c7b8a8" '
              'stroke-width="5" stroke-linecap="round" opacity=".8"/>')
    return (shadow(180, 358, 150, 10) + handle + pan + egg + sizzle
            + sparkle(330, 300, 0.8) + sparkle(56, 80, 0.7, "#f9b7c6"))


# ---------- ㄇ ----------

def toilet():
    """馬桶: a white toilet with the lid up, tank and flush handle."""
    tank = (f'<rect x="110" y="50" width="180" height="110" rx="18" fill="#ffffff" {LINE}/>'
            f'<rect x="102" y="44" width="196" height="24" rx="10" fill="#eef4f9" {LINE}/>'
            f'<rect x="124" y="86" width="34" height="12" rx="6" fill="#cfd8e2" {THIN}/>')
    lid = (f'<path d="M126 236 C110 90 290 90 274 236 Z" fill="#eef4f9" {LINE}/>'
           '<path d="M150 210 C142 130 258 130 250 210" fill="none" stroke="#dfe8f0" stroke-width="8"/>')
    base = f'<path d="M150 290 C150 330 140 350 130 356 L270 356 C260 350 250 330 250 290 Z" fill="#ffffff" {LINE}/>'
    bowl = (f'<path d="M80 236 C80 320 320 320 320 236 Z" fill="#ffffff" {LINE}/>'
            f'<ellipse cx="200" cy="236" rx="120" ry="34" fill="#f4f8fb" {LINE}/>'
            '<ellipse cx="200" cy="240" rx="88" ry="20" fill="#bfe3f7"/>'
            '<path d="M100 260 q30 34 80 40" fill="none" stroke="#e6eef5" stroke-width="9" stroke-linecap="round"/>')
    shine = '<path d="M268 70 v70" stroke="#e6eef5" stroke-width="9" stroke-linecap="round"/>'
    return (shadow(200, 360, 110, 8) + tank + shine + lid + base + bowl + face(200, 276, 0.7)
            + sparkle(60, 90, 0.8, "#8fc3ea") + sparkle(340, 280, 0.7))


def rocking_horse():
    """木馬: a wooden rocking horse with a red saddle and a yarn mane on curved rockers."""
    W, D = "#f2cf9a", "#d9a877"
    rocker = (f'<path d="M40 300 Q200 386 360 300" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
              f'<path d="M40 300 Q200 386 360 300" fill="none" stroke="#c48f5a" stroke-width="16" stroke-linecap="round"/>')
    legs = "".join(f'<path d="M{x0} {y0} L{x1} {y1}" stroke="{INK}" stroke-width="24" stroke-linecap="round"/>'
                   f'<path d="M{x0} {y0} L{x1} {y1}" stroke="{D}" stroke-width="14" stroke-linecap="round"/>'
                   for x0, y0, x1, y1 in [(120, 220, 86, 318), (150, 224, 160, 336), (250, 224, 240, 336), (282, 218, 318, 318)])
    tail = f'<path d="M318 178 C350 180 360 220 346 252 C340 224 330 210 314 206 Z" fill="#f48f9b" {THIN}/>'
    body = f'<ellipse cx="200" cy="196" rx="124" ry="42" fill="{W}" {LINE}/>'
    neck = f'<path d="M100 190 L112 120 L158 100 L168 186 Z" fill="{W}" {LINE}/>'
    head = (f'<path d="M156 76 C136 50 96 54 84 80 L50 116 C36 132 44 154 66 154 C88 154 106 142 126 134 L160 122 Z" fill="{W}" {LINE}/>'
            '<ellipse cx="60" cy="134" rx="4" ry="5" fill="#5a4436"/>'
            f'<path d="M58 150 q14 6 26 -2" fill="none" {THIN}/>'
            f'<path d="M126 62 L136 28 L152 68 Z" fill="{W}" {THIN}/>')
    mane = "".join(f'<circle cx="{x}" cy="{y}" r="12" fill="#f48f9b" {THIN}/>' for x, y in [(152, 64), (160, 88), (164, 112), (166, 138), (166, 162)])
    eye = f'<ellipse cx="104" cy="92" rx="6" ry="8" fill="{EYE}"/><circle cx="106" cy="89" r="2.4" fill="#fff"/><ellipse cx="90" cy="118" rx="9" ry="5" fill="{BLUSH}" opacity=".8"/>'
    saddle = (f'<path d="M180 156 Q216 140 252 156 L258 200 Q216 214 176 200 Z" fill="#e8504a" {LINE}/>'
              f'<path d="M214 204 v34" stroke="{INK}" stroke-width="4"/><rect x="204" y="236" width="20" height="12" rx="3" fill="#f6c453" {THIN}/>')
    handle = f'<path d="M112 150 h56" stroke="{INK}" stroke-width="12" stroke-linecap="round"/><path d="M112 150 h56" stroke="#f6c453" stroke-width="6" stroke-linecap="round"/>'
    dots = '<circle cx="280" cy="190" r="7" fill="#8fc3ea"/><circle cx="296" cy="208" r="5" fill="#8fc3ea"/><circle cx="160" cy="210" r="6" fill="#8fc3ea"/>'
    return (shadow(200, 362, 150, 8) + rocker + legs + tail + body + dots + neck + head + mane + eye + handle + saddle
            + sparkle(330, 80, 0.9) + sparkle(230, 60, 0.6, "#f9b7c6"))


def ant():
    """螞蟻: a cute ant with three body parts, six legs and antennae, carrying a crumb."""
    C = "#7a5a52"
    legs = "".join(f'<path d="M{x} 236 q{dx} 30 {dx * 1.6} 90" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
                   for x, dx in [(190, -24), (206, 2), (222, 26)])
    antennae = (f'<path d="M110 128 q-20 -60 -2 -84 M140 120 q6 -64 36 -78" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
                f'<circle cx="108" cy="44" r="9" fill="{C}" {THIN}/><circle cx="176" cy="42" r="9" fill="{C}" {THIN}/>')
    abd = f'<ellipse cx="300" cy="232" rx="68" ry="58" fill="{C}" {LINE}/><path d="M276 196 q10 40 0 74 M310 182 q12 50 0 100" fill="none" stroke="#5f4540" stroke-width="5"/>'
    thorax = f'<ellipse cx="208" cy="228" rx="40" ry="32" fill="{C}" {LINE}/>'
    head = f'<circle cx="126" cy="176" r="66" fill="{C}" {LINE}/>'
    shine = ('<path d="M290 196 q14 -10 32 -6" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>'
             '<path d="M90 140 q10 -18 28 -22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>')
    eyes = ('<circle cx="104" cy="176" r="16" fill="#fff"/><circle cx="148" cy="176" r="16" fill="#fff"/>'
            f'<circle cx="106" cy="178" r="9" fill="{EYE}"/><circle cx="150" cy="178" r="9" fill="{EYE}"/>'
            '<circle cx="109" cy="174" r="3" fill="#fff"/><circle cx="153" cy="174" r="3" fill="#fff"/>'
            f'<ellipse cx="84" cy="204" rx="11" ry="7" fill="{BLUSH}" opacity=".85"/><ellipse cx="168" cy="204" rx="11" ry="7" fill="{BLUSH}" opacity=".85"/>'
            '<path d="M116 206 q10 10 20 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
    crumb = f'<path d="M200 120 l40 -16 l30 20 l-6 36 l-48 8 l-24 -20 Z" fill="#f2cf9a" {LINE}/><circle cx="230" cy="130" r="4" fill="#d9a877"/><circle cx="250" cy="144" r="3" fill="#d9a877"/>'
    arm = f'<path d="M174 210 q10 -40 34 -52" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
    return (shadow(210, 334, 150, 9) + legs + abd + thorax + crumb + arm + head + antennae + shine + eyes
            + sparkle(330, 90, 0.8) + sparkle(60, 300, 0.6, "#f9b7c6"))


def mango():
    """芒果: a ripe yellow-orange mango with a red blush and a leaf, beside a cut half with cubes."""
    whole = (f'<path d="M150 90 C230 60 310 110 316 200 C322 290 250 350 180 340 C120 332 120 280 140 240 '
             f'C160 200 100 180 100 140 C100 110 120 98 150 90 Z" fill="#ffc94d" {LINE}/>'
             '<path d="M240 110 C300 140 314 230 290 290 C320 230 316 150 240 110 Z" fill="#f59a4a" opacity=".8"/>'
             '<path d="M250 130 C290 160 300 220 286 270" fill="none" stroke="#ef7d4a" stroke-width="14" stroke-linecap="round" opacity=".55"/>'
             '<path d="M130 120 q20 -20 50 -20" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>')
    stem = (f'<path d="M140 96 q-6 -20 4 -32" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
            f'<path d="M146 68 q40 -40 90 -20 q-36 40 -90 20 Z" fill="#8fd07d" {LINE}/>'
            '<path d="M156 66 q30 -12 64 -16" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>')
    return (shadow(210, 352, 130, 10) + whole + stem + face(200, 230, 0.95)
            + sparkle(330, 80, 0.9) + sparkle(70, 300, 0.7, "#f9b7c6"))


def sparrow():
    """麻雀: a round little brown sparrow with a chestnut cap and black bib, pecking at rice grains."""
    tail = f'<path d="M290 214 L364 180 L370 210 L300 246 Z" fill="#8a6248" {LINE}/>'
    legs = f'<path d="M180 300 v40 l-14 8 M180 340 l12 8 M216 300 v40 l-14 8 M216 340 l12 8" fill="none" stroke="#d99a55" stroke-width="6" stroke-linecap="round"/>'
    body = (f'<ellipse cx="210" cy="240" rx="104" ry="80" fill="#f4e6d2" {LINE}/>')
    wing = (f'<path d="M210 200 C270 186 320 210 310 260 C290 290 230 290 210 260 Z" fill="#b98a62" {LINE}/>'
            '<path d="M236 226 q30 -8 56 6 M232 248 q30 -6 60 6" fill="none" stroke="#7a5640" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M246 212 l8 6 M270 210 l6 8 M292 216 l4 8" stroke="#f4e6d2" stroke-width="5" stroke-linecap="round"/>')
    head = (f'<circle cx="130" cy="170" r="66" fill="#f4e6d2" {LINE}/>'
            f'<path d="M66 160 C70 100 180 90 194 150 C170 140 120 136 66 160 Z" fill="#a8683e" {THIN}/>'
            '<ellipse cx="146" cy="190" rx="14" ry="10" fill="#4a4047"/>'
            f'<path d="M100 214 q20 26 44 4 q-8 22 -24 24 q-14 -6 -20 -28 Z" fill="#4a4047"/>')
    eye = f'<ellipse cx="110" cy="168" rx="8" ry="10" fill="{EYE}"/><circle cx="113" cy="164" r="3" fill="#fff"/><ellipse cx="96" cy="196" rx="9" ry="6" fill="{BLUSH}" opacity=".8"/>'
    beak = f'<path d="M66 178 L38 190 L66 198 Z" fill="#f6b73c" {THIN}/>'
    grains = "".join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="5" transform="rotate({r} {x} {y})" fill="#fffaf0" {THIN}/>'
                     for x, y, r in [(52, 236, 20), (76, 256, -10), (40, 268, 40), (96, 340, 10), (60, 330, -30)])
    return (shadow(210, 348, 140, 9) + tail + legs + body + wing + head + eye + beak + grains
            + sparkle(330, 90, 0.8) + sparkle(220, 70, 0.6, "#f9b7c6"))


def sweater():
    """毛衣: a cozy knitted long-sleeve sweater with ribbed cuffs and a knit pattern."""
    d = ('M150 56 C170 76 230 76 250 56 L310 80 C340 92 350 120 358 160 L372 300 L322 306 L306 180 '
         'L306 334 L94 334 L94 180 L78 306 L28 300 L42 160 C50 120 60 92 90 80 Z')
    body = f'<path d="{d}" fill="#b9a2e0" {LINE}/>'
    knit = ""
    for row in range(5):
        y = 120 + row * 40
        for col in range(5):
            x = 132 + col * 34
            knit += f'<path d="M{x - 10} {y - 8} l10 14 l10 -14" fill="none" stroke="#9c84c9" stroke-width="4" stroke-linecap="round"/>'
    band = ('<path d="M94 196 H306 V222 H94 Z" fill="#f9b7c6"/>'
            + "".join(f'<path d="M{x} 204 l8 10 l8 -10" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>' for x in range(104, 300, 24)))
    hem = (f'<rect x="90" y="306" width="220" height="34" rx="8" fill="#a68fd4" {LINE}/>'
           + "".join(f'<path d="M{x} 312 v22" stroke="#8c74bd" stroke-width="4"/>' for x in range(104, 300, 14)))
    cuffs = (f'<path d="M28 296 L78 302 L76 334 L26 328 Z" fill="#a68fd4" {LINE}/>'
             f'<path d="M372 296 L322 302 L324 334 L374 328 Z" fill="#a68fd4" {LINE}/>')
    collar = (f'<path d="M146 54 C166 90 234 90 254 54" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
              '<path d="M146 54 C166 90 234 90 254 54" fill="none" stroke="#a68fd4" stroke-width="14" stroke-linecap="round"/>')
    return (shadow(200, 352, 150, 8) + body + knit + band + hem + cuffs + collar
            + sparkle(56, 80, 0.8) + sparkle(346, 80, 0.7, "#f9b7c6"))


ART = {
    "popsicle": popsicle,
    "firecrackers": firecrackers,
    "iceberg": iceberg,
    "bat": bat,
    "bowling": bowling,
    "vest": vest,
    "ice-cubes": ice_cubes,
    "pencil-cup": pencil_cup,
    "white-cloud": white_cloud,
    "puppet": puppet,
    "instant-noodles": instant_noodles,
    "handbag": handbag,
    "belt": belt,
    "bottle": bottle,
    "fountain": fountain,
    "jigsaw": jigsaw,
    "ping-pong": ping_pong,
    "cape": cape,
    "dandelion": dandelion,
    "frying-pan": frying_pan,
    "toilet": toilet,
    "rocking-horse": rocking_horse,
    "ant": ant,
    "mango": mango,
    "sparrow": sparrow,
    "sweater": sweater,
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
