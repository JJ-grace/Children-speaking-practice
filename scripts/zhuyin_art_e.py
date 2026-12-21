#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part e.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_e.py                  # every picture in this part
    python3 scripts/zhuyin_art_e.py nose             # one picture
    python3 scripts/zhuyin_art_e.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


# ---------- ㄅ ----------

def nose():
    """鼻子: a child's face with a big round nose, and a finger pointing at it."""
    face_ = f'<circle cx="200" cy="215" r="150" fill="{SKIN}" {LINE}/>'
    ears = "".join(f'<ellipse cx="{x}" cy="225" rx="22" ry="32" fill="{SKIN}" {LINE}/>' for x in (52, 348))
    hair = (f'<path d="M58 190 C50 90 130 52 200 54 C270 52 350 90 342 190 C320 140 290 128 262 118 '
            f'C240 140 200 146 170 130 C140 146 100 150 58 190 Z" fill="#7a5a44" {LINE}/>')
    eyes = "".join(f'<path d="M{x - 18} 196 q18 -18 36 0" fill="none" stroke="{EYE}" stroke-width="6" stroke-linecap="round"/>'
                   for x in (128, 272))
    blush = "".join(f'<ellipse cx="{x}" cy="258" rx="22" ry="12" fill="{BLUSH}" opacity=".75"/>' for x in (112, 288))
    nose_ = (f'<path d="M200 168 C192 200 164 226 164 252 C164 276 184 284 200 276 C216 284 236 276 236 252 '
             f'C236 226 208 200 200 168 Z" fill="#ffc7a0" {LINE}/>'
             '<ellipse cx="185" cy="266" rx="6" ry="4" fill="#b07a5c"/><ellipse cx="215" cy="266" rx="6" ry="4" fill="#b07a5c"/>'
             '<ellipse cx="208" cy="232" rx="8" ry="11" fill="#fff" opacity=".8"/>')
    mouth = f'<path d="M182 312 q18 16 36 0" fill="none" stroke="{EYE}" stroke-width="5" stroke-linecap="round"/>'
    hand = (f'<g transform="translate(318,330) rotate(36)">'
            f'<rect x="-100" y="-13" width="104" height="26" rx="13" fill="{SKIN}" {LINE}/>'
            f'<rect x="-20" y="-30" width="76" height="66" rx="26" fill="{SKIN}" {LINE}/>'
            f'<path d="M-6 14 h30 M-6 26 h26" fill="none" {THIN}/>'
            f'<path d="M-84 -4 h-2" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>'
            '</g>')
    return (shadow(200, 372, 110, 9) + ears + face_ + hair + eyes + blush + nose_ + mouth + hand
            + sparkle(258, 196, 0.7) + sparkle(60, 60, 0.8, "#f9b7c6"))


def zebra():
    """斑馬: a whole zebra standing sideways, black-and-white stripes."""
    W, K = "#ffffff", "#4a4047"
    defs = ('<defs>'
            '<clipPath id="zb-body"><ellipse cx="220" cy="210" rx="112" ry="62"/></clipPath>'
            '<clipPath id="zb-neck"><path d="M118 214 L88 140 L140 76 L200 170 Z"/></clipPath>'
            '<clipPath id="zb-head"><ellipse cx="0" cy="0" rx="34" ry="62"/></clipPath>'
            '</defs>')
    legs = ""
    for x, y0 in [(140, 240), (176, 248), (262, 248), (298, 240)]:
        legs += (f'<rect x="{x - 13}" y="{y0}" width="26" height="{336 - y0}" rx="10" fill="{W}" {LINE}/>'
                 + "".join(f'<path d="M{x - 13} {yy} h26" stroke="{K}" stroke-width="8"/>' for yy in range(y0 + 22, 326, 20))
                 + f'<rect x="{x - 15}" y="326" width="30" height="18" rx="6" fill="{K}" {THIN}/>')
    tail = (f'<path d="M328 196 C352 210 352 246 344 272" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M344 262 q-14 18 -2 36 q14 -6 14 -20 q-2 -10 -12 -16 Z" fill="{K}" {THIN}/>')
    body = f'<ellipse cx="220" cy="210" rx="112" ry="62" fill="{W}"/>'
    bstripes = ('<g clip-path="url(#zb-body)" fill="none" stroke="' + K + '" stroke-width="12" stroke-linecap="round">'
                + "".join(f'<path d="M{x} 140 q-14 40 4 74 q14 30 0 70"/>' for x in (170, 206, 242, 278, 314))
                + '<path d="M120 170 q30 10 40 40"/></g>')
    bline = f'<ellipse cx="220" cy="210" rx="112" ry="62" fill="none" {LINE}/>'
    neck = f'<path d="M118 214 L88 140 L140 76 L200 170 Z" fill="{W}"/>'
    nstripes = ('<g clip-path="url(#zb-neck)" stroke="' + K + '" stroke-width="11">'
                + "".join(f'<path d="M60 {y} l170 -40"/>' for y in (150, 180, 210, 240)) + '</g>')
    mane = (f'<path d="M136 74 L204 172" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
            f'<path d="M136 74 L204 172" stroke="{K}" stroke-width="13" stroke-linecap="round"/>')
    nline = f'<path d="M118 214 L88 140" fill="none" {LINE}/>'
    head = (f'<g transform="translate(104,120) rotate(40)">'
            f'<ellipse cx="0" cy="0" rx="34" ry="62" fill="{W}"/>'
            '<g clip-path="url(#zb-head)" stroke="' + K + '" stroke-width="9">'
            '<path d="M-40 -44 h80 M-40 -20 h80"/></g>'
            f'<ellipse cx="0" cy="38" rx="31" ry="26" fill="#6e6470"/>'
            f'<ellipse cx="0" cy="0" rx="34" ry="62" fill="none" {LINE}/>'
            f'<ellipse cx="-10" cy="46" rx="4" ry="5" fill="{K}"/><ellipse cx="10" cy="46" rx="4" ry="5" fill="{K}"/>'
            '</g>')
    ears = (f'<path d="M150 84 q8 -30 26 -36 q4 22 -14 44 Z" fill="{W}" {THIN}/>'
            f'<path d="M128 66 q-2 -30 12 -42 q14 18 4 46 Z" fill="{W}" {THIN}/>')
    eye = (f'<ellipse cx="112" cy="104" rx="7" ry="8.5" fill="{EYE}"/><circle cx="114.5" cy="100.5" r="2.6" fill="#fff"/>'
           f'<ellipse cx="128" cy="126" rx="10" ry="6" fill="{BLUSH}" opacity=".7"/>')
    return (shadow(220, 344, 150, 10) + defs + tail + legs + neck + nstripes + nline + mane + body + bstripes + bline
            + ears + head + eye + sparkle(330, 80, 0.8))


def fridge():
    """冰箱: a two-door fridge with magnets and a little drawing stuck on."""
    box = (f'<rect x="108" y="36" width="184" height="316" rx="24" fill="#e9f5fc" {LINE}/>'
           f'<path d="M108 136 H292" {LINE}/>'
           f'<rect x="124" y="70" width="12" height="46" rx="6" fill="#b9c9d8" {THIN}/>'
           f'<rect x="124" y="156" width="12" height="80" rx="6" fill="#b9c9d8" {THIN}/>'
           '<path d="M270 52 v70 M270 152 v180" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>')
    feet = f'<rect x="124" y="350" width="26" height="14" rx="5" fill="#b9c9d8" {THIN}/><rect x="250" y="350" width="26" height="14" rx="5" fill="#b9c9d8" {THIN}/>'
    paper = (f'<g transform="rotate(-6 200 270)"><rect x="166" y="232" width="74" height="80" rx="4" fill="#fffaf0" {THIN}/>'
             '<circle cx="190" cy="262" r="10" fill="#f6c453"/><path d="M176 300 q20 -24 52 0" fill="#a9dcc8"/></g>'
             f'<circle cx="202" cy="236" r="8" fill="#e8504a" {THIN}/>')
    star = f'<path d="M210 70 l8 16 l18 2 l-13 12 l4 18 l-17 -9 l-17 9 l4 -18 l-13 -12 l18 -2 Z" fill="#f6c453" {THIN}/>'
    heart = f'<path d="M168 180 q-16 -18 -26 -4 q-8 14 26 34 q34 -20 26 -34 q-10 -14 -26 4 Z" fill="#f48f9b" {THIN}/>'
    dot = f'<circle cx="256" cy="98" r="11" fill="#8fc3ea" {THIN}/>'
    return (shadow(200, 366, 120, 9) + box + feet + paper + star + heart + dot + face(220, 180, 0.7)
            + sparkle(66, 90, 0.9, "#8fc3ea") + sparkle(334, 260, 0.8))


def cookie():
    """餅乾: three round chocolate-chip cookies, one with a bite, and crumbs."""
    def one(cx, cy, r, bite=False):
        if bite:
            shape = (f'<path d="M{cx + r * 0.7} {cy - r * 0.71} A{r} {r} 0 1 0 {cx + r} {cy + r * 0.05} '
                     f'q-18 -4 -16 -22 q-20 0 -20 -20 q-20 -6 -14 -26 Z" fill="#e8b86d" {LINE}/>')
        else:
            shape = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#e8b86d" {LINE}/>'
        inner = f'<circle cx="{cx}" cy="{cy}" r="{r * 0.82}" fill="#f0c987" opacity=".7"/>'
        chips = "".join(f'<path d="M{cx + dx * r} {cy + dy * r} q6 -10 12 0 q-6 6 -12 0 Z" fill="#6b4230" stroke="#6b4230" stroke-width="4" stroke-linejoin="round"/>'
                        for dx, dy in [(-0.5, -0.35), (0.05, -0.55), (-0.2, 0.1), (0.35, 0.2), (-0.55, 0.35), (0.1, 0.55), (0.45, -0.25)]
                        if not (bite and dx > 0.25 and dy < 0))
        return shape + inner + chips
    crumbs = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e8b86d" {THIN}/>' for x, y, r in [(330, 150, 7), (352, 176, 5), (318, 120, 4)])
    return (shadow(200, 356, 150, 11) + one(130, 150, 82) + one(270, 150, 82, bite=True) + one(200, 262, 96)
            + crumbs + sparkle(60, 300, 0.8) + sparkle(350, 290, 0.7, "#f9b7c6"))


def pudding():
    """布丁: a wobbly caramel custard pudding on a plate."""
    plate = (f'<ellipse cx="200" cy="320" rx="170" ry="40" fill="#e9f5fc" {LINE}/>'
             '<ellipse cx="200" cy="316" rx="130" ry="26" fill="none" stroke="#bcd7f5" stroke-width="5"/>')
    body = (f'<path d="M118 316 C112 260 136 176 150 140 C190 128 210 128 250 140 C264 176 288 260 282 316 '
            f'C240 332 160 332 118 316 Z" fill="#ffe08a" {LINE}/>')
    top = (f'<path d="M150 140 C160 108 240 108 250 140 C256 162 248 178 240 170 C236 196 222 200 218 176 '
           f'C212 196 196 196 192 172 C184 190 168 190 166 168 C156 178 146 166 150 140 Z" fill="#b8692f" {LINE}/>'
           '<ellipse cx="190" cy="124" rx="18" ry="6" fill="#fff" opacity=".55"/>')
    shine = '<path d="M140 220 q-6 40 -4 70" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>'
    wobble = (f'<path d="M96 200 q-12 20 0 40 M304 200 q12 20 0 40 M80 214 q-8 12 0 24 M320 214 q8 12 0 24" fill="none" {THIN}/>')
    cherry = (f'<path d="M204 108 q6 -30 30 -42" fill="none" {THIN}/>'
              f'<circle cx="200" cy="106" r="16" fill="#e8504a" {LINE}/><circle cx="195" cy="101" r="4.5" fill="#fff" opacity=".8"/>')
    return (shadow(200, 362, 150, 8) + plate + body + top + shine + wobble + cherry + face(200, 250, 1.0)
            + sparkle(70, 110, 0.8) + sparkle(338, 100, 0.8, "#f9b7c6"))


# ---------- ㄆ ----------

def _sector(cx, cy, r, a0, a1):
    x0, y0 = cx + r * math.cos(math.radians(a0)), cy + r * math.sin(math.radians(a0))
    x1, y1 = cx + r * math.cos(math.radians(a1)), cy + r * math.sin(math.radians(a1))
    return f'M{cx} {cy} L{x0:.1f} {y0:.1f} A{r} {r} 0 0 1 {x1:.1f} {y1:.1f} Z'


def pizza():
    """披薩: a whole pepperoni pizza with one slice pulled out and cheese stretching."""
    cx, cy, R = 184, 190, 146
    out = [shadow(200, 356, 160, 10)]
    tops = [(0.45, 20), (0.7, 70), (0.4, 115), (0.72, 165), (0.45, 210), (0.72, 255), (0.5, 300), (0.75, 340), (0.2, 80), (0.2, 250)]
    for i in range(8):
        a0, a1 = i * 45 - 5, i * 45 + 40
        dx, dy = (0, 0)
        if i == 0:
            dx, dy = 36, 26
        g = [f'<g transform="translate({dx},{dy})">',
             f'<path d="{_sector(cx, cy, R, a0, a1)}" fill="#e3a85c" {LINE}/>',
             f'<path d="{_sector(cx, cy, R - 20, a0 + 1, a1 - 1)}" fill="#ffd65c" stroke="#f2b84b" stroke-width="3" stroke-linejoin="round"/>']
        for f, ang in tops:
            if a0 + 6 < ang < a1 - 6:
                px, py = cx + f * (R - 20) * math.cos(math.radians(ang)), cy + f * (R - 20) * math.sin(math.radians(ang))
                g.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="17" fill="#e05a4f" {THIN}/>'
                         f'<circle cx="{px - 5:.1f}" cy="{py - 5:.1f}" r="3.5" fill="#f29a90"/>')
        mid = (a0 + a1) / 2
        lx, ly = cx + 0.55 * (R - 20) * math.cos(math.radians(mid + 14)), cy + 0.55 * (R - 20) * math.sin(math.radians(mid + 14))
        g.append(f'<path d="M{lx:.1f} {ly:.1f} q8 -6 14 2" fill="none" stroke="#5aa95f" stroke-width="5" stroke-linecap="round"/>')
        g.append('</g>')
        out.append("".join(g))
    strings = ('<path d="M290 214 q20 12 36 6 M276 186 q30 4 44 -4" fill="none" stroke="#ffd65c" stroke-width="6" stroke-linecap="round"/>')
    return "".join(out) + strings + sparkle(340, 70, 0.9) + sparkle(52, 340, 0.7, "#f9b7c6")


def ladybug():
    """瓢蟲: a red ladybug with black spots, sitting on a green leaf."""
    leaf = (f'<path d="M40 330 C60 220 180 170 340 190 C320 300 200 360 40 330 Z" fill="#8fd07d" {LINE}/>'
            '<path d="M60 320 C140 290 230 250 320 200" fill="none" stroke="#5aa95f" stroke-width="5" stroke-linecap="round"/>')
    g = ['<g transform="translate(200,196) rotate(-18)">',
         f'<path d="M-30 -96 q-24 -40 -44 -44 M30 -96 q24 -40 44 -44" fill="none" {LINE}/>',
         f'<circle cx="-76" cy="-142" r="9" fill="#4a4047" {THIN}/><circle cx="76" cy="-142" r="9" fill="#4a4047" {THIN}/>',
         f'<path d="M-96 -10 l-30 -10 M-100 30 l-32 6 M-86 66 l-26 20 M96 -10 l30 -10 M100 30 l32 6 M86 66 l26 20" fill="none" stroke="#4a4047" stroke-width="7" stroke-linecap="round"/>',
         f'<ellipse cx="0" cy="-74" rx="62" ry="46" fill="#4a4047" {LINE}/>',
         f'<ellipse cx="0" cy="20" rx="104" ry="108" fill="#e8504a" {LINE}/>',
         f'<path d="M0 -86 V126" {LINE}/>']
    for x, y, r in [(-46, -26, 17), (46, -26, 17), (-62, 34, 19), (62, 34, 19), (-34, 86, 15), (34, 86, 15)]:
        g.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#4a4047"/>')
    g.append('<path d="M-70 -40 q10 -26 34 -34" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".6"/>')
    g.append('<circle cx="-22" cy="-80" r="11" fill="#fff"/><circle cx="22" cy="-80" r="11" fill="#fff"/>'
             f'<circle cx="-20" cy="-79" r="6" fill="{EYE}"/><circle cx="24" cy="-79" r="6" fill="{EYE}"/>'
             '<circle cx="-18" cy="-82" r="2" fill="#fff"/><circle cx="26" cy="-82" r="2" fill="#fff"/>'
             '<path d="M-10 -58 q10 8 20 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>')
    g.append('</g>')
    return shadow(200, 360, 140, 8) + leaf + "".join(g) + sparkle(340, 70, 0.8) + sparkle(64, 92, 0.7, "#f9b7c6")


def plate():
    """盤子: an empty flat round plate seen at an angle, with a blue rim pattern."""
    edge = f'<ellipse cx="200" cy="232" rx="172" ry="92" fill="#dfe8f0" {LINE}/>'
    top = f'<ellipse cx="200" cy="220" rx="172" ry="90" fill="#ffffff" {LINE}/>'
    well = '<ellipse cx="200" cy="226" rx="112" ry="54" fill="#f6f9fc" stroke="#c9d8e6" stroke-width="5"/>'
    rim = '<ellipse cx="200" cy="220" rx="150" ry="76" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-dasharray="14 12"/>'
    shine = '<path d="M90 186 q30 -40 100 -50" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/>'
    shine2 = '<path d="M150 210 q20 -16 50 -20" fill="none" stroke="#e3edf6" stroke-width="7" stroke-linecap="round"/>'
    return (shadow(200, 330, 170, 14) + edge + top + well + rim + shine2 + face(200, 226, 0.8)
            + sparkle(330, 110, 1.0) + sparkle(76, 110, 0.7, "#8fc3ea") + sparkle(320, 330, 0.6))


def bubbles():
    """泡泡: soap bubbles floating up from a bubble wand."""
    wand = (f'<path d="M80 370 L170 250" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
            '<path d="M80 370 L170 250" stroke="#f48f9b" stroke-width="9" stroke-linecap="round"/>'
            f'<circle cx="192" cy="222" r="36" fill="#dff3fb" fill-opacity=".6" stroke="#f48f9b" stroke-width="10"/>'
            f'<circle cx="192" cy="222" r="41" fill="none" {THIN}/><circle cx="192" cy="222" r="31" fill="none" {THIN}/>')
    out = []
    for x, y, r in [(270, 130, 62), (140, 96, 40), (316, 254, 34), (220, 52, 22), (84, 180, 24), (350, 60, 16), (264, 330, 16)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#dff3fb" fill-opacity=".55" stroke="#9fb6e8" stroke-width="4"/>'
                   f'<path d="M{x - r * 0.62} {y - r * 0.1} A{r * 0.65} {r * 0.65} 0 0 1 {x - r * 0.1} {y - r * 0.62}" fill="none" '
                   f'stroke="#fff" stroke-width="{max(3, r * 0.14):.1f}" stroke-linecap="round"/>'
                   f'<path d="M{x + r * 0.5} {y + r * 0.4} A{r * 0.65} {r * 0.65} 0 0 1 {x + r * 0.1} {y + r * 0.62}" fill="none" '
                   f'stroke="#f9b7c6" stroke-width="{max(2.5, r * 0.1):.1f}" stroke-linecap="round" opacity=".9"/>')
    return shadow(110, 372, 60, 7) + "".join(out) + wand + face(270, 132, 0.8) + sparkle(360, 170, 0.7) + sparkle(56, 290, 0.6, "#8fc3ea")


def rubber_ball():
    """皮球: a red rubber playground ball with a white band, bouncing."""
    defs = '<defs><clipPath id="rb"><circle cx="200" cy="180" r="130"/></clipPath></defs>'
    ball = '<circle cx="200" cy="180" r="130" fill="#ec5b56"/>'
    band = ('<g clip-path="url(#rb)">'
            '<path d="M60 150 C120 196 280 196 340 150 L340 196 C280 246 120 246 60 196 Z" fill="#ffffff"/>'
            f'<path d="M60 150 C120 196 280 196 340 150 M340 196 C280 246 120 246 60 196" fill="none" {THIN}/>'
            '<path d="M60 130 C120 176 280 176 340 130" fill="none" stroke="#f6c453" stroke-width="10"/>'
            '<path d="M60 216 C120 262 280 262 340 216" fill="none" stroke="#f6c453" stroke-width="10"/>'
            '</g>')
    out = f'<circle cx="200" cy="180" r="130" fill="none" {LINE}/>'
    shine = ('<path d="M110 120 q20 -50 70 -62" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity=".6"/>'
             '<circle cx="106" cy="150" r="7" fill="#fff" opacity=".6"/>')
    motion = (f'<path d="M120 340 q-14 10 -30 6 M280 340 q14 10 30 6 M200 352 v14" fill="none" stroke="{INK}" '
              'stroke-width="4" stroke-linecap="round" opacity=".6"/>')
    return (shadow(200, 352, 90, 10) + defs + ball + band + out + shine + motion
            + sparkle(342, 70, 0.9) + sparkle(56, 70, 0.7, "#8fc3ea"))


# ---------- ㄇ ----------

def microphone():
    """麥克風: a handheld microphone with music notes around it."""
    g = ['<g transform="translate(200,206) rotate(28)">',
         f'<path d="M-30 30 L-20 170 Q0 186 20 170 L30 30 Z" fill="#4f5566" {LINE}/>',
         '<path d="M-16 50 L-10 150" stroke="#7d8394" stroke-width="7" stroke-linecap="round"/>',
         f'<rect x="-8" y="70" width="16" height="26" rx="6" fill="#f48f9b" {THIN}/>',
         f'<rect x="-42" y="14" width="84" height="26" rx="10" fill="#f6c453" {LINE}/>',
         '<defs><clipPath id="mic"><circle cx="0" cy="-48" r="74"/></clipPath></defs>',
         '<circle cx="0" cy="-48" r="74" fill="#cfd8e2"/>',
         '<g clip-path="url(#mic)" stroke="#9fadbc" stroke-width="4">'
         + "".join(f'<path d="M{v} -130 V40 M-80 {v - 48} H80"/>' for v in range(-64, 80, 16)) + '</g>',
         f'<circle cx="0" cy="-48" r="74" fill="none" {LINE}/>',
         '<path d="M-48 -78 q14 -30 46 -38" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".85"/>',
         '</g>']
    notes = "".join(
        f'<g transform="translate({x},{y}) scale({s})"><ellipse cx="0" cy="0" rx="13" ry="10" fill="{c}" {THIN} transform="rotate(-20)"/>'
        f'<path d="M11 -3 V-50 q14 4 20 20" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/></g>'
        for x, y, s, c in [(74, 120, 1.1, "#8fc3ea"), (330, 210, 1.0, "#f48f9b"), (96, 280, 0.9, "#a9dcc8")])
    return shadow(250, 366, 70, 8) + "".join(g) + notes + sparkle(320, 80, 0.9) + sparkle(60, 200, 0.6)


def towel():
    """毛巾: a striped towel hanging over a bathroom rail."""
    rail = (f'<rect x="40" y="70" width="320" height="18" rx="9" fill="#dfe8f0" {LINE}/>'
            f'<rect x="30" y="56" width="22" height="46" rx="8" fill="#b9c9d8" {THIN}/>'
            f'<rect x="348" y="56" width="22" height="46" rx="8" fill="#b9c9d8" {THIN}/>')
    back = f'<path d="M104 80 Q200 64 296 80 L300 280 Q200 290 100 280 Z" fill="#7fb8e0" {LINE}/>'
    front = (f'<path d="M96 78 Q200 58 304 78 L312 346 Q200 362 88 346 Z" fill="#a8d4f2" {LINE}/>'
             '<path d="M90 290 Q200 306 310 290 L311 316 Q200 332 89 316 Z" fill="#ffffff"/>'
             '<path d="M90 300 Q200 316 310 300" fill="none" stroke="#f48f9b" stroke-width="8"/>'
             f'<path d="M89 290 Q200 306 311 290 M89 316 Q200 332 311 316" fill="none" {THIN}/>'
             '<path d="M126 110 V260" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>')
    fringe = "".join(f'<path d="M{x} {350 + 6 * math.sin((x - 88) / 224 * math.pi)} v16" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>'
                     for x in range(100, 306, 14))
    fold = f'<path d="M96 78 Q200 96 304 78" fill="none" stroke="#7fb8e0" stroke-width="6"/>'
    fluff = "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#fff" opacity=".7"/>' for x, y in
                    [(170, 150), (220, 180), (260, 140), (180, 230), (240, 250), (150, 200), (280, 220)])
    return back + rail + front + fold + fluff + fringe + face(200, 196, 0.9) + sparkle(352, 180, 0.8) + sparkle(46, 200, 0.7, "#8fc3ea")


def bread():
    """麵包: a golden loaf of bread with scored cuts, and a baguette behind it."""
    baguette = (f'<g transform="translate(230,150) rotate(-32)">'
                f'<rect x="-150" y="-34" width="300" height="68" rx="34" fill="#e0a45a" {LINE}/>'
                + "".join(f'<path d="M{x} -20 q14 18 30 26" fill="none" stroke="#fbe2b4" stroke-width="8" stroke-linecap="round"/>'
                          for x in (-110, -60, -10, 40, 90)) + '</g>')
    loaf = (f'<path d="M60 300 C50 210 120 170 200 170 C280 170 350 210 340 300 C336 334 64 334 60 300 Z" fill="#e8b067" {LINE}/>'
            '<path d="M80 296 C76 230 130 200 200 198" fill="none" stroke="#f6d39a" stroke-width="12" stroke-linecap="round" opacity=".8"/>'
            + "".join(f'<path d="M{x} {y} q30 -16 60 -12" fill="none" stroke="#fbe2b4" stroke-width="10" stroke-linecap="round"/>'
                      f'<path d="M{x} {y} q30 -16 60 -12" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round" opacity=".5"/>'
                      for x, y in [(110, 230), (170, 214), (232, 214)]))
    return (shadow(200, 330, 160, 11) + baguette + loaf + face(200, 266, 0.9)
            + sparkle(70, 120, 0.8) + sparkle(352, 150, 0.7, "#f9b7c6"))


def caterpillar():
    """毛毛蟲: a green fuzzy caterpillar crawling on a leaf with a bite out of it."""
    leaf = (f'<path d="M30 300 C80 200 250 180 370 250 C340 300 300 300 290 286 C276 300 260 300 254 290 C200 340 90 350 30 300 Z" '
            f'fill="#a9dcc8" {LINE}/>'
            '<path d="M50 298 C140 270 240 254 330 252" fill="none" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>')
    segs = [(80, 238, 32), (124, 222, 34), (170, 232, 36), (216, 214, 37), (262, 226, 38)]
    body = ""
    for i, (x, y, r) in enumerate(segs):
        c = "#9edb6e" if i % 2 else "#b7e889"
        body += (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" {LINE}/>'
                 + "".join(f'<path d="M{x + dx} {y - r + 2} l{dx / 3:.0f} -12" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
                           for dx in (-12, 0, 12))
                 + f'<circle cx="{x - r * 0.35:.0f}" cy="{y - r * 0.35:.0f}" r="{r * 0.18:.0f}" fill="#fff" opacity=".6"/>'
                 + f'<path d="M{x - 8} {y + r - 2} v12 M{x + 8} {y + r - 2} v12" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    hx, hy = 306, 176
    head = (f'<path d="M{hx - 14} {hy - 40} q-12 -36 -30 -40 M{hx + 14} {hy - 40} q8 -38 28 -44" fill="none" {THIN}/>'
            f'<circle cx="{hx - 44}" cy="{hy - 80}" r="8" fill="#f6c453" {THIN}/><circle cx="{hx + 42}" cy="{hy - 84}" r="8" fill="#f6c453" {THIN}/>'
            f'<circle cx="{hx}" cy="{hy}" r="50" fill="#b7e889" {LINE}/>' + face(hx, hy - 4, 0.85))
    return shadow(200, 350, 160, 9) + leaf + body + head + sparkle(60, 90, 0.9) + sparkle(200, 80, 0.6, "#f9b7c6")


def cotton_candy():
    """棉花糖: a big pink cotton candy cloud on a paper stick."""
    stick = (f'<path d="M188 250 L196 372 L204 372 L212 250 Z" fill="#fffaf0" {LINE}/>'
             '<path d="M192 280 l18 -10 M193 310 l18 -10 M194 340 l16 -10" stroke="#8fc3ea" stroke-width="5"/>')
    puffs = [(200, 150, 92), (130, 170, 64), (270, 170, 64), (150, 104, 58), (252, 100, 60), (200, 70, 54),
             (110, 220, 44), (290, 220, 44), (200, 238, 54), (152, 236, 46), (248, 236, 46)]
    under = "".join(f'<circle cx="{x}" cy="{y}" r="{r + 5}" fill="{INK}"/>' for x, y, r in puffs)
    fill = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f9b7c6"/>' for x, y, r in puffs)
    swirls = "".join(f'<path d="M{x} {y} q14 -12 28 0 q-10 10 -20 2" fill="none" stroke="#fde1e8" stroke-width="6" stroke-linecap="round"/>'
                     for x, y in [(120, 150), (230, 70), (250, 210), (150, 214), (270, 140)])
    tint = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f48fb0" opacity=".35"/>' for x, y, r in [(290, 220, 30), (248, 244, 30), (200, 250, 30)])
    return (shadow(200, 374, 40, 6) + stick + under + fill + tint + swirls + face(200, 160, 1.0)
            + sparkle(60, 80, 0.9) + sparkle(350, 300, 0.8, "#8fc3ea"))


# ---------- ㄈ ----------

def tomato():
    """番茄: a round red tomato with a green star-shaped top, and a cut half showing its seeds."""
    whole = (f'<path d="M180 108 C100 100 50 160 56 230 C62 310 130 350 180 344 C240 352 310 310 314 230 C318 160 260 100 180 108 Z" '
             f'fill="#e8504a" {LINE}/>'
             '<path d="M180 120 C170 200 170 280 182 336" fill="none" stroke="#d13f3a" stroke-width="5" opacity=".6"/>'
             '<path d="M90 200 q10 -50 54 -66" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".55"/>')
    calyx = ""
    for k in range(6):
        a = k * 60 - 90
        calyx += (f'<g transform="translate(182,112) rotate({a + 90})">'
                  '<path d="M0 0 C10 -10 12 -40 0 -54 C-12 -40 -10 -10 0 0 Z" fill="#7cc36c" stroke="#8a6a55" stroke-width="3.5" stroke-linejoin="round"/></g>')
    calyx = f'<g transform="translate(182,112) scale(1,0.55) translate(-182,-112)">{calyx}</g>'
    stem = f'<path d="M182 112 q2 -30 16 -46" fill="none" stroke="#5aa95f" stroke-width="10" stroke-linecap="round"/>'
    half = (f'<g transform="translate(300,300)">'
            f'<circle cx="0" cy="0" r="60" fill="#e8504a" {LINE}/>'
            '<circle cx="0" cy="0" r="48" fill="#f47c6e"/>'
            '<circle cx="0" cy="0" r="12" fill="#f9b0a3"/>'
            + "".join(f'<g transform="rotate({k * 90 + 45})"><path d="M0 -14 L-10 -40 Q0 -48 10 -40 Z" fill="#f9b0a3" stroke="#e8504a" stroke-width="3"/>'
                      '<ellipse cx="-3" cy="-30" rx="2.5" ry="4" fill="#fff6d6"/><ellipse cx="4" cy="-26" rx="2.5" ry="4" fill="#fff6d6"/></g>'
                      for k in range(4))
            + '</g>')
    return (shadow(190, 352, 130, 10) + whole + calyx + stem + face(182, 228, 1.0) + half
            + sparkle(330, 90, 0.9) + sparkle(56, 80, 0.7, "#f9b7c6"))


def honey():
    """蜂蜜: a jar of golden honey with a honey dipper dripping, and a little bee."""
    jar = (f'<path d="M96 150 C80 200 80 320 120 352 C160 366 240 366 280 352 C320 320 320 200 304 150 Z" fill="#fbe7a6" {LINE}/>'
           '<path d="M100 196 C96 250 98 310 126 340 C162 354 238 354 274 340 C302 310 304 250 300 196 Z" fill="#f2b33d"/>'
           '<path d="M118 210 C114 260 116 300 130 326" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".6"/>')
    lid = (f'<path d="M86 132 C120 112 280 112 314 132 L306 168 C270 154 130 154 94 168 Z" fill="#f48f9b" {LINE}/>'
           '<path d="M100 152 q20 8 40 0 q20 8 40 0 q20 8 40 0 q20 8 40 0 q20 8 40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
           f'<path d="M96 160 C130 150 270 150 304 160" fill="none" stroke="#e46b6b" stroke-width="8"/>')
    label = (f'<rect x="138" y="228" width="124" height="86" rx="16" fill="#fffaf0" {THIN}/>'
             + "".join(f'<path d="M{x} {y} l12 -7 l12 7 v14 l-12 7 l-12 -7 Z" fill="#f6c453" stroke="#d99a55" stroke-width="2.5"/>'
                       for x, y in [(164, 252), (188, 252), (212, 252), (176, 273), (200, 273)]))
    dipper = (f'<g transform="translate(278,96) rotate(30)">'
              f'<rect x="-6" y="-90" width="12" height="96" rx="6" fill="#c98b52" {THIN}/>'
              f'<ellipse cx="0" cy="22" rx="24" ry="30" fill="#e0a45a" {LINE}/>'
              '<path d="M-22 10 h44 M-22 26 h44" stroke="#c98b52" stroke-width="4"/>'
              '</g>')
    drip = (f'<path d="M256 136 C252 160 262 180 252 200 C246 212 262 214 262 200 C264 180 268 160 270 132 Z" fill="#f2b33d" {THIN}/>')
    bee = (f'<g transform="translate(70,86)">'
           f'<ellipse cx="-6" cy="-20" rx="14" ry="10" fill="#e9f5fc" {THIN}/><ellipse cx="10" cy="-22" rx="14" ry="10" fill="#e9f5fc" {THIN}/>'
           f'<ellipse cx="0" cy="0" rx="26" ry="20" fill="#f6c453" {THIN}/>'
           '<path d="M-4 -19 v38 M10 -16 v32" stroke="#5a4436" stroke-width="6"/>'
           f'<circle cx="-14" cy="-3" r="3.5" fill="{EYE}"/></g>'
           f'<path d="M100 100 q20 10 30 -4 q10 -14 26 -2" fill="none" stroke="{INK}" stroke-width="3" stroke-dasharray="4 8" stroke-linecap="round"/>')
    return shadow(200, 362, 120, 9) + jar + label + lid + drip + dipper + bee + sparkle(350, 250, 0.8) + sparkle(340, 60, 0.6, "#f9b7c6")


def rice_ball():
    """飯糰: a triangle rice ball with a seaweed band, face and sesame."""
    rice = (f'<path d="M200 48 C226 48 340 250 336 290 C332 334 300 344 200 344 C100 344 68 334 64 290 C60 250 174 48 200 48 Z" '
            f'fill="#ffffff" {LINE}/>')
    grains = "".join(f'<ellipse cx="{x}" cy="{y}" rx="6" ry="3.5" fill="#eef1f4" transform="rotate({r} {x} {y})"/>'
                     for x, y, r in [(190, 100, 20), (214, 128, -30), (170, 150, 60), (240, 170, 10), (150, 200, -20), (260, 208, 40), (120, 250, 0)])
    nori = (f'<path d="M136 236 L264 236 L280 344 C240 346 160 346 120 344 Z" fill="#3d4a40" {LINE}/>'
            '<path d="M150 260 h100 M146 290 h108 M140 320 h120" stroke="#56665a" stroke-width="4" opacity=".8"/>')
    sesame = "".join(f'<ellipse cx="{x}" cy="{y}" rx="2.5" ry="4.5" fill="#d9b98a" transform="rotate({r} {x} {y})"/>'
                     for x, y, r in [(184, 84, 30), (226, 110, -20), (200, 130, 10), (250, 150, 40), (156, 170, -30)])
    shine = '<path d="M150 136 q16 -40 36 -60" fill="none" stroke="#eef4f9" stroke-width="8" stroke-linecap="round"/>'
    return (shadow(200, 352, 140, 9) + rice + grains + sesame + shine + nori + face(200, 186, 0.9)
            + sparkle(330, 100, 0.9) + sparkle(64, 120, 0.7, "#8fc3ea"))


def windmill():
    """風車: a colourful paper pinwheel on a stick, spinning in the wind."""
    cx, cy = 196, 150
    stick = (f'<rect x="{cx - 8}" y="{cy}" width="16" height="{372 - cy}" rx="7" fill="#e0a45a" {LINE}/>'
             f'<path d="M{cx - 2} {cy + 30} v180" stroke="#f6d39a" stroke-width="4" stroke-linecap="round"/>')
    blades = ""
    cols = [("#f48f9b", "#e46b6b"), ("#8fc3ea", "#5f9fd0"), ("#f6c453", "#e0a13a"), ("#a9dcc8", "#6fbf9e")]
    for k, (c1, c2) in enumerate(cols):
        blades += (f'<g transform="translate({cx},{cy}) rotate({k * 90 + 15})">'
                   f'<path d="M0 0 L0 -120 C50 -116 92 -78 104 -22 Z" fill="{c1}" {LINE}/>'
                   f'<path d="M0 0 L0 -120 C30 -86 54 -46 104 -22 Z" fill="{c2}" {THIN}/>'
                   '</g>')
    pin = f'<circle cx="{cx}" cy="{cy}" r="14" fill="#fffaf0" {LINE}/><circle cx="{cx}" cy="{cy}" r="5" fill="{INK}"/>'
    wind = (f'<path d="M318 250 q30 -6 40 -26 q6 -16 -8 -18 M300 290 q36 -2 56 8 M310 120 q24 -10 40 4" fill="none" '
            f'stroke="#9fb6e8" stroke-width="6" stroke-linecap="round"/>')
    spin = f'<path d="M70 80 q-20 40 -4 80" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" opacity=".5"/>'
    return shadow(196, 372, 40, 6) + stick + blades + pin + wind + spin + sparkle(330, 60, 0.9) + sparkle(60, 300, 0.7, "#f9b7c6")


def frisbee():
    """飛盤: a flying disc zooming through the air, with motion lines and its dotted path."""
    path = '<path d="M40 340 C90 220 170 190 230 180" fill="none" stroke="#c9b8a6" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/>'
    motion = "".join(f'<path d="M{x} {y} h{-w}" stroke="#9fb6e8" stroke-width="8" stroke-linecap="round"/>'
                     for x, y, w in [(110, 140, 60), (96, 180, 46), (120, 220, 50)])
    disc = ('<g transform="translate(244,170) rotate(-14)">'
            f'<ellipse cx="0" cy="16" rx="128" ry="50" fill="#e46b6b" {LINE}/>'
            f'<ellipse cx="0" cy="0" rx="128" ry="48" fill="#f48f9b" {LINE}/>'
            '<ellipse cx="0" cy="0" rx="100" ry="34" fill="none" stroke="#fde1e8" stroke-width="5"/>'
            '<ellipse cx="0" cy="0" rx="66" ry="20" fill="none" stroke="#fde1e8" stroke-width="5"/>'
            f'<path d="M0 -15 l6 10 l11 1 l-8 7 l3 11 l-12 -6 l-12 6 l3 -11 l-8 -7 l11 -1 Z" fill="#f6c453" stroke="#d99a55" stroke-width="2.5"/>'
            '<path d="M-90 -18 q40 -26 110 -28" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>'
            '</g>')
    grass = (f'<path d="M30 372 q6 -24 12 0 q6 -30 12 0 q6 -22 12 0 M330 372 q6 -24 12 0 q6 -30 12 0" fill="none" {THIN}/>')
    return (shadow(244, 340, 100, 10) + path + motion + disc + grass
            + sparkle(350, 70, 0.9) + sparkle(200, 300, 0.7, "#8fc3ea"))


# ---------- ㄉ ----------

def tv():
    """電視: a cute television on a little stand, with a sunny picture on the screen."""
    ant = (f'<path d="M200 96 L150 40 M200 96 L262 34" fill="none" {LINE}/>'
           f'<circle cx="150" cy="40" r="10" fill="#f48f9b" {THIN}/><circle cx="262" cy="34" r="10" fill="#8fc3ea" {THIN}/>'
           f'<path d="M176 98 q24 -26 48 0 Z" fill="#b9c9d8" {THIN}/>')
    body = f'<rect x="48" y="96" width="304" height="216" rx="34" fill="#f6c453" {LINE}/>'
    screen_clip = '<defs><clipPath id="tvs"><rect x="74" y="120" width="210" height="168" rx="22"/></clipPath></defs>'
    screen = ('<rect x="74" y="120" width="210" height="168" rx="22" fill="#bfe3f7"/>'
              '<g clip-path="url(#tvs)">'
              '<path d="M60 250 C120 200 170 210 220 240 C250 220 280 216 300 226 V300 H60 Z" fill="#8fd07d"/>'
              f'<circle cx="236" cy="166" r="22" fill="#ffd65c"/>'
              f'<path d="M90 170 q0 -14 16 -12 q6 -12 20 -6 q14 -2 14 10 q12 2 8 12 Z" fill="#fff"/>'
              '<path d="M80 140 L120 280" stroke="#fff" stroke-width="18" opacity=".25"/>'
              '</g>'
              f'<rect x="74" y="120" width="210" height="168" rx="22" fill="none" {LINE}/>')
    knobs = (f'<circle cx="318" cy="150" r="14" fill="#fffaf0" {THIN}/><path d="M318 140 v10" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
             f'<circle cx="318" cy="194" r="14" fill="#fffaf0" {THIN}/><path d="M311 190 l7 4" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
             + "".join(f'<path d="M306 {y} h24" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>' for y in (234, 248, 262)))
    legs = (f'<path d="M100 310 L84 358 M300 310 L316 358" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
            '<path d="M100 310 L84 358 M300 310 L316 358" fill="none" stroke="#e0a45a" stroke-width="5" stroke-linecap="round"/>')
    return (shadow(200, 362, 150, 9) + ant + legs + body + screen_clip + screen + knobs
            + sparkle(36, 60, 0.8) + sparkle(370, 72, 0.7, "#f9b7c6"))


ART = {
    "nose": nose, "zebra": zebra, "fridge": fridge, "cookie": cookie, "pudding": pudding,
    "pizza": pizza, "ladybug": ladybug, "plate": plate, "bubbles": bubbles, "rubber-ball": rubber_ball,
    "microphone": microphone, "towel": towel, "bread": bread, "caterpillar": caterpillar, "cotton-candy": cotton_candy,
    "tomato": tomato, "honey": honey, "rice-ball": rice_ball, "windmill": windmill, "frisbee": frisbee,
    "tv": tv,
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
