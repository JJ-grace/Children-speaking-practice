#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part w.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_w.py                  # every picture in this part
    python3 scripts/zhuyin_art_w.py whistle             # one picture
    python3 scripts/zhuyin_art_w.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


# ---------- ㄟ ----------

def microwave():
    """微波爐: a white microwave, glowing window with a bowl on the turntable, a keypad and a clock."""
    body = (f'<rect x="38" y="96" width="324" height="226" rx="22" fill="#eef2f6" {LINE}/>'
            f'<rect x="60" y="118" width="200" height="182" rx="12" fill="#5f6f80" {LINE}/>'
            '<rect x="74" y="132" width="172" height="154" rx="8" fill="#ffe7a3"/>'
            '<path d="M86 146 L120 146 L86 180 Z" fill="#fff" opacity=".55"/>')
    plate = (f'<ellipse cx="160" cy="268" rx="70" ry="12" fill="#ffffff" {THIN}/>'
             f'<path d="M116 222 H204 Q200 264 160 264 Q120 264 116 222 Z" fill="#8fc3ea" {THIN}/>'
             '<ellipse cx="160" cy="222" rx="44" ry="8" fill="#fffaf0" stroke="#8a6a55" stroke-width="3"/>'
             '<path d="M140 206 q-8 -12 0 -24 q8 -12 0 -24 M178 206 q-8 -12 0 -24 q8 -12 0 -24" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".95"/>')
    handle = f'<rect x="248" y="150" width="12" height="118" rx="6" fill="#c9d3dd" {THIN}/>'
    panel = (f'<rect x="278" y="122" width="66" height="34" rx="6" fill="#3d4a55" {THIN}/>'
             '<path d="M290 130 v18 M302 130 h10 v9 h-10 v9 h10 M320 134 v2 M320 144 v2 M328 130 h10 v18" '
             'fill="none" stroke="#9cf0b0" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>')
    keys = "".join(f'<rect x="{x}" y="{y}" width="22" height="16" rx="5" fill="#ffffff" {THIN}/>'
                   for y in (172, 196, 220) for x in (282, 314))
    start = f'<circle cx="311" cy="270" r="17" fill="#8ed3a0" {THIN}/><path d="M305 261 L320 270 L305 279 Z" fill="#fff"/>'
    feet = f'<rect x="64" y="320" width="34" height="12" rx="5" fill="#b9c4cf" {THIN}/><rect x="302" y="320" width="34" height="12" rx="5" fill="#b9c4cf" {THIN}/>'
    return (shadow(200, 334, 170, 10) + feet + body + plate + handle + panel + keys + start
            + sparkle(56, 62, 0.8) + sparkle(352, 64, 0.6, "#8fc3ea"))


def longan():
    """桂圓: a bunch of tan longans on twigs, one peeled showing the clear white flesh and dark seed."""
    stems = (f'<path d="M210 40 Q206 80 200 110 M200 110 Q170 130 150 160 M200 110 Q230 130 250 150 M200 110 Q200 150 196 186 '
             f'M150 160 Q120 180 104 214 M250 150 Q280 176 292 210" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
             '<path d="M210 40 Q206 80 200 110 M200 110 Q170 130 150 160 M200 110 Q230 130 250 150 M200 110 Q200 150 196 186 '
             'M150 160 Q120 180 104 214 M250 150 Q280 176 292 210" fill="none" stroke="#a9784f" stroke-width="3" stroke-linecap="round"/>')
    leaf = f'<path d="M212 52 Q262 20 300 46 Q256 74 212 52 Z" fill="#8fc77a" {THIN}/><path d="M218 52 Q258 44 292 46" stroke="#6aa95a" stroke-width="3" fill="none"/>'
    fruits = ""
    for x, y in [(150, 196), (240, 190), (104, 252), (196, 236), (286, 240), (150, 296), (232, 292)]:
        fruits += (f'<circle cx="{x}" cy="{y}" r="40" fill="#d8ae72" {LINE}/>'
                   f'<circle cx="{x - 12}" cy="{y - 14}" r="9" fill="#f2d4a0" opacity=".8"/>'
                   f'<circle cx="{x + 14}" cy="{y + 8}" r="2.5" fill="#b48650"/><circle cx="{x - 6}" cy="{y + 16}" r="2.5" fill="#b48650"/>'
                   f'<circle cx="{x + 4}" cy="{y - 4}" r="2.5" fill="#b48650"/>')
    peeled = (f'<path d="M262 318 q-4 34 40 38 q44 -4 40 -38 q-20 10 -40 8 q-20 2 -40 -8 Z" fill="#d8ae72" {LINE}/>'
              f'<ellipse cx="302" cy="300" rx="34" ry="38" fill="#eef0e6" {LINE}/>'
              '<ellipse cx="306" cy="306" rx="14" ry="16" fill="#b9b2a6" opacity=".35"/>'
              '<path d="M282 286 q6 -14 18 -18" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>'
              '<circle cx="320" cy="284" r="4" fill="#fff"/>')
    return (shadow(200, 350, 150, 10) + stems + leaf + fruits.replace('cx="244" cy="290"', 'cx="244" cy="290"')
            + peeled + sparkle(70, 90, 0.8) + sparkle(340, 120, 0.6, "#f9b7c6"))


def dumplings():
    """水餃: boiled dumplings with pleats on a round plate, steam, chopsticks and a dish of sauce."""
    plate = (f'<ellipse cx="200" cy="262" rx="176" ry="82" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="262" rx="140" ry="58" fill="none" stroke="#bcd7f5" stroke-width="6"/>')

    def dump(x, y, s=1.0):
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<path d="M-62 14 Q-66 -46 0 -50 Q66 -46 62 14 Q0 30 -62 14 Z" fill="#fbf7ee" {LINE}/>'
                '<path d="M-40 -30 q8 10 4 22 M-16 -44 q8 12 4 26 M10 -46 q8 12 4 26 M34 -36 q8 10 4 22" fill="none" stroke="#d8c6ae" stroke-width="3.5" stroke-linecap="round"/>'
                f'<path d="M-62 14 Q0 30 62 14" fill="none" {LINE}/>'
                '<path d="M-44 4 q-2 -20 10 -32" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>'
                '</g>')
    dumps = dump(130, 250, 0.9) + dump(250, 244, 0.9) + dump(140, 300, 0.95) + dump(266, 296, 0.95) + dump(200, 228, 0.85)
    steam = ('<path d="M150 150 q-12 -20 0 -40 q12 -20 0 -40 M200 140 q-12 -20 0 -40 q12 -20 0 -40 M250 150 q-12 -20 0 -40 q12 -20 0 -40" '
             'fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".95"/>')
    sauce = (f'<ellipse cx="338" cy="150" rx="40" ry="20" fill="#ffffff" {THIN}/>'
             '<ellipse cx="338" cy="150" rx="28" ry="12" fill="#8b4a2e"/><ellipse cx="330" cy="147" rx="8" ry="3" fill="#c07a55"/>')
    sticks = (f'<path d="M30 152 L130 108" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
              '<path d="M30 152 L130 108" stroke="#d9a877" stroke-width="7" stroke-linecap="round"/>'
              f'<path d="M36 170 L140 136" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
              '<path d="M36 170 L140 136" stroke="#d9a877" stroke-width="7" stroke-linecap="round"/>')
    return shadow(200, 342, 170, 10) + plate + sticks + dumps + steam + sauce + sparkle(354, 72, 0.7)


def black_cat():
    """黑貓: a sitting black cat with big yellow eyes, pink nose and a curled tail."""
    K = "#3d3640"
    tail = (f'<path d="M262 330 C340 330 350 270 330 230 C318 206 300 214 310 232" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/>'
            f'<path d="M262 330 C340 330 350 270 330 230 C318 206 300 214 310 232" fill="none" stroke="{K}" stroke-width="21" stroke-linecap="round"/>')
    body = f'<path d="M126 340 C110 290 128 220 200 214 C272 220 290 290 274 340 Z" fill="{K}" {LINE}/>'
    paws = "".join(f'<ellipse cx="{x}" cy="338" rx="24" ry="14" fill="{K}" {LINE}/>' for x in (168, 232))
    chest = '<path d="M184 250 q16 14 32 0 q-4 26 -16 34 q-12 -8 -16 -34 Z" fill="#5a525e"/>'
    ears = (f'<path d="M116 120 L112 40 L172 82 Z" fill="{K}" {LINE}/><path d="M124 104 L122 62 L156 86 Z" fill="#f4a3b4"/>'
            f'<path d="M284 120 L288 40 L228 82 Z" fill="{K}" {LINE}/><path d="M276 104 L278 62 L244 86 Z" fill="#f4a3b4"/>')
    head = f'<ellipse cx="200" cy="146" rx="98" ry="80" fill="{K}" {LINE}/>'
    eyes = ""
    for x in (160, 240):
        eyes += (f'<ellipse cx="{x}" cy="140" rx="22" ry="24" fill="#f6d34f" stroke="{INK}" stroke-width="3"/>'
                 f'<ellipse cx="{x}" cy="142" rx="8" ry="18" fill="#2a2228"/>'
                 f'<circle cx="{x + 7}" cy="132" r="5" fill="#fff"/>')
    nose = ('<path d="M192 172 h16 l-8 9 Z" fill="#f48f9b"/>'
            '<path d="M200 181 q-6 10 -16 6 M200 181 q6 10 16 6" fill="none" stroke="#bdb2c0" stroke-width="3.5" stroke-linecap="round"/>'
            '<ellipse cx="136" cy="182" rx="13" ry="7" fill="#f7a8a0" opacity=".6"/><ellipse cx="264" cy="182" rx="13" ry="7" fill="#f7a8a0" opacity=".6"/>')
    whisk = ('<path d="M128 170 L72 160 M128 180 L70 186 M272 170 L328 160 M272 180 L330 186" stroke="#bdb2c0" stroke-width="3" stroke-linecap="round"/>')
    shine = '<path d="M140 92 q22 -16 48 -14" stroke="#6a6270" stroke-width="7" fill="none" stroke-linecap="round"/>'
    return (shadow(210, 350, 120, 10) + tail + body + chest + paws + ears + head + shine + eyes + nose + whisk
            + sparkle(56, 70, 0.8) + sparkle(344, 110, 0.6, "#f9b7c6"))


# ---------- ㄠ ----------

def leopard():
    """豹: a golden leopard standing sideways, covered in dark rosette spots, long curled tail."""
    Y = "#f4c561"
    defs = '<defs><clipPath id="w-lp"><ellipse cx="214" cy="210" rx="110" ry="54"/></clipPath></defs>'
    legs = ""
    for x in (140, 178, 252, 290):
        legs += (f'<rect x="{x - 15}" y="226" width="30" height="110" rx="13" fill="{Y}" {LINE}/>'
                 f'<ellipse cx="{x}" cy="336" rx="20" ry="10" fill="{Y}" {LINE}/>'
                 f'<circle cx="{x - 4}" cy="270" r="5" fill="#6b4a32"/><circle cx="{x + 5}" cy="298" r="4" fill="#6b4a32"/>')
    tail = (f'<path d="M318 196 C360 200 372 250 350 290 C340 308 360 318 370 300" fill="none" stroke="{INK}" stroke-width="24" stroke-linecap="round"/>'
            f'<path d="M318 196 C360 200 372 250 350 290 C340 308 360 318 370 300" fill="none" stroke="{Y}" stroke-width="16" stroke-linecap="round"/>'
            '<circle cx="354" cy="236" r="4" fill="#6b4a32"/><circle cx="358" cy="268" r="4" fill="#6b4a32"/>')
    body = f'<ellipse cx="214" cy="210" rx="110" ry="54" fill="{Y}"/>'
    belly = '<g clip-path="url(#w-lp)"><ellipse cx="214" cy="266" rx="100" ry="26" fill="#fff4dc"/></g>'
    rosettes = ""
    for x, y in [(160, 190), (200, 172), (244, 186), (286, 176), (180, 226), (226, 222), (272, 216), (308, 206), (138, 222)]:
        rosettes += (f'<path d="M{x - 10} {y - 4} q4 -10 12 -8 M{x + 8} {y - 8} q8 2 8 12 M{x + 10} {y + 8} q-4 8 -12 6 M{x - 8} {y + 8} q-6 -4 -4 -12" '
                     'fill="none" stroke="#6b4a32" stroke-width="5" stroke-linecap="round"/>'
                     f'<circle cx="{x}" cy="{y}" r="5" fill="#d69a3e"/>')
    rosettes = '<g clip-path="url(#w-lp)">' + rosettes + '</g>'
    bline = f'<ellipse cx="214" cy="210" rx="110" ry="54" fill="none" {LINE}/>'
    ears = (f'<circle cx="80" cy="106" r="18" fill="{Y}" {LINE}/><circle cx="80" cy="106" r="8" fill="#f4a3b4"/>'
            f'<circle cx="150" cy="100" r="18" fill="{Y}" {LINE}/><circle cx="150" cy="100" r="8" fill="#f4a3b4"/>')
    head = (f'<ellipse cx="114" cy="150" rx="58" ry="52" fill="{Y}" {LINE}/>'
            f'<ellipse cx="112" cy="176" rx="30" ry="20" fill="#fff4dc"/>'
            '<path d="M104 168 h16 l-8 8 Z" fill="#c9745a"/>'
            '<path d="M112 176 q-6 8 -14 4 M112 176 q6 8 14 4" fill="none" stroke="#8a6a55" stroke-width="3" stroke-linecap="round"/>'
            '<circle cx="76" cy="126" r="4" fill="#6b4a32"/><circle cx="92" cy="114" r="4" fill="#6b4a32"/><circle cx="148" cy="128" r="4" fill="#6b4a32"/>'
            '<circle cx="134" cy="112" r="4" fill="#6b4a32"/>')
    eyes = "".join(f'<ellipse cx="{x}" cy="146" rx="7" ry="9" fill="#5a4436"/><circle cx="{x + 2.5}" cy="142.5" r="2.6" fill="#fff"/>'
                   for x in (92, 136))
    blush = '<ellipse cx="78" cy="166" rx="10" ry="6" fill="#f7a8a0" opacity=".7"/><ellipse cx="150" cy="166" rx="10" ry="6" fill="#f7a8a0" opacity=".7"/>'
    return (shadow(220, 344, 160, 10) + defs + tail + legs + body + belly + rosettes + bline + ears + head + eyes + blush
            + sparkle(330, 80, 0.8))


def island():
    """島: a small round island in the blue sea: sandy beach, green hill, two round trees and a lighthouse."""
    sea = (f'<ellipse cx="200" cy="292" rx="186" ry="74" fill="#8fd0ef" {LINE}/>'
           '<path d="M44 300 q14 -10 28 0 t28 0 M300 318 q14 -10 28 0 t28 0 M120 340 q14 -10 28 0 t28 0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>')
    sand = f'<ellipse cx="196" cy="270" rx="132" ry="34" fill="#f6dba0" {LINE}/>'
    hill = (f'<path d="M86 268 Q96 170 170 150 Q218 120 262 170 Q312 200 310 268 Q200 290 86 268 Z" fill="#9ad27f" {LINE}/>'
            '<path d="M120 230 q20 -40 60 -56" stroke="#c4e8a8" stroke-width="10" fill="none" stroke-linecap="round"/>')
    trees = ""
    for x, y, r in [(132, 206, 26), (164, 186, 30)]:
        trees += (f'<rect x="{x - 5}" y="{y + r - 10}" width="10" height="30" rx="4" fill="#a9784f" {THIN}/>'
                  f'<circle cx="{x}" cy="{y}" r="{r}" fill="#5fb86a" {LINE}/>')
    light = (f'<path d="M236 152 L266 152 L274 256 L228 256 Z" fill="#ffffff" {LINE}/>'
             '<path d="M232 186 L270 186 L272 210 L230 210 Z" fill="#e8504a"/>'
             '<path d="M230 232 L272 232 L274 256 L228 256 Z" fill="#e8504a"/>'
             f'<path d="M236 152 L266 152 L274 256 L228 256 Z" fill="none" {LINE}/>'
             f'<rect x="236" y="126" width="30" height="26" rx="4" fill="#ffe28a" {THIN}/>'
             f'<path d="M230 126 L251 100 L272 126 Z" fill="#e8504a" {THIN}/>'
             '<path d="M270 132 L330 112 M270 146 L330 156" stroke="#ffe28a" stroke-width="8" stroke-linecap="round" opacity=".9"/>')
    boat = (f'<path d="M60 320 h56 l-10 16 h-36 Z" fill="#f48f9b" {THIN}/><path d="M88 320 V286 L110 316 Z" fill="#ffffff" {THIN}/>')
    cloud = f'<path d="M58 104 q0 -24 26 -22 q10 -22 36 -12 q26 -6 28 18 q16 4 10 18 H64 q-14 0 -6 -2 Z" fill="#ffffff" {THIN}/>'
    return sea + sand + hill + trees + light + boat + cloud + sparkle(340, 70, 0.8)


def whistle():
    """哨子: a shiny sports whistle on a red cord, blowing sound lines."""
    cord = (f'<path d="M104 188 C40 120 70 40 160 44 C250 50 220 150 122 192" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
            '<path d="M104 188 C40 120 70 40 160 44 C250 50 220 150 122 192" fill="none" stroke="#e8504a" stroke-width="8" stroke-linecap="round"/>')
    ring = f'<circle cx="114" cy="200" r="14" fill="none" stroke="{INK}" stroke-width="10"/><circle cx="114" cy="200" r="14" fill="none" stroke="#d3dbe3" stroke-width="5"/>'
    body = (f'<path d="M120 214 H300 Q320 214 320 236 V262 H262 A82 82 0 1 1 120 214 Z" fill="#f6c453" {LINE}/>'
            '<circle cx="182" cy="286" r="58" fill="#fbd775" opacity=".6"/>'
            f'<rect x="200" y="222" width="22" height="20" rx="4" fill="#5a4436"/>'
            '<path d="M138 258 q10 -24 36 -30" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".85"/>'
            f'<rect x="296" y="214" width="56" height="48" rx="8" fill="#f6c453" {LINE}/>'
            '<path d="M306 226 h36" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>')
    lines = ('<path d="M364 186 l18 -16 M370 236 h24 M364 286 l18 16" stroke="#e8504a" stroke-width="7" stroke-linecap="round"/>')
    return shadow(200, 356, 140, 10) + cord + ring + body + lines + sparkle(300, 100, 0.8) + sparkle(54, 300, 0.6, "#8fc3ea")


def rocking_chair():
    """搖椅: a wooden rocking chair with curved rockers, a cushion, and motion marks."""
    W, D = "#d29a62", "#b27a48"
    rocker = (f'<path d="M66 330 Q200 372 336 316" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
              f'<path d="M66 330 Q200 372 336 316" fill="none" stroke="{D}" stroke-width="13" stroke-linecap="round"/>')
    back_post = (f'<path d="M126 70 L148 236" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
                 f'<path d="M126 70 L148 236" stroke="{W}" stroke-width="13" stroke-linecap="round"/>')
    slats = "".join(f'<path d="M{132 + i * 2} {110 + i * 34} L{206 + i * 2} {104 + i * 34}" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
                    f'<path d="M{132 + i * 2} {110 + i * 34} L{206 + i * 2} {104 + i * 34}" stroke="{W}" stroke-width="8" stroke-linecap="round"/>' for i in range(3))
    back_post2 = (f'<path d="M198 66 L214 232" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
                  f'<path d="M198 66 L214 232" stroke="{W}" stroke-width="13" stroke-linecap="round"/>')
    top = f'<path d="M110 72 Q162 44 216 66" fill="none" stroke="{INK}" stroke-width="24" stroke-linecap="round"/><path d="M110 72 Q162 44 216 66" fill="none" stroke="{W}" stroke-width="15" stroke-linecap="round"/>'
    seat = f'<path d="M136 236 L300 222 L304 246 L140 262 Z" fill="{W}" {LINE}/>'
    cushion = f'<path d="M150 226 Q220 196 296 214 Q300 230 290 232 L150 244 Z" fill="#f48f9b" {LINE}/>'
    legs = "".join(f'<path d="M{x1} 254 L{x2} {y2}" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
                   f'<path d="M{x1} 254 L{x2} {y2}" stroke="{W}" stroke-width="11" stroke-linecap="round"/>'
                   for x1, x2, y2 in [(150, 132, 344), (288, 290, 336)])
    arm = (f'<path d="M150 170 Q230 150 306 168" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
           f'<path d="M150 170 Q230 150 306 168" fill="none" stroke="{W}" stroke-width="11" stroke-linecap="round"/>'
           f'<path d="M296 172 L296 228" stroke="{INK}" stroke-width="16" stroke-linecap="round"/><path d="M296 172 L296 228" stroke="{W}" stroke-width="8" stroke-linecap="round"/>')
    motion = ('<path d="M40 280 q-14 -30 0 -60 M360 260 q14 -30 0 -60 M24 300 q-14 -34 0 -70" fill="none" stroke="#e7b98a" stroke-width="6" stroke-linecap="round"/>')
    return shadow(204, 356, 150, 9) + motion + back_post + slats + back_post2 + top + legs + seat + cushion + arm + rocker + sparkle(330, 80, 0.7)


def cashew():
    """腰果: a pile of cream curved cashew nuts in a little bowl, plus a few on the table."""
    def nut(x, y, a, s=1.0):
        return (f'<g transform="translate({x},{y}) rotate({a}) scale({s})">'
                f'<path d="M-40 -10 C-44 -44 4 -54 26 -34 C44 -18 46 14 30 32 C20 42 8 36 12 24 C18 6 10 -14 -8 -14 C-20 -14 -22 -2 -30 4 C-38 8 -40 0 -40 -10 Z" fill="#f2d9a6" {LINE}/>'
                '<path d="M-26 -30 C-10 -42 14 -38 22 -24" fill="none" stroke="#fff6e0" stroke-width="6" stroke-linecap="round"/>'
                '</g>')
    bowl = (f'<path d="M64 214 H336 Q330 330 200 334 Q70 330 64 214 Z" fill="#8fc3ea" {LINE}/>'
            '<path d="M90 250 Q110 310 180 318" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".6"/>')
    pile = (nut(120, 196, -20) + nut(196, 188, 10) + nut(276, 196, 30) + nut(156, 150, 40) + nut(240, 146, -30)
            + nut(200, 108, 0, 0.95))
    rim = f'<ellipse cx="200" cy="214" rx="136" ry="14" fill="none" {LINE}/>'
    loose = nut(330, 334, 60, 0.75) + nut(70, 340, -110, 0.7)
    return shadow(200, 340, 150, 10) + pile + bowl + rim + loose + sparkle(330, 90, 0.8) + sparkle(64, 110, 0.6, "#f9b7c6")


def bugle():
    """號角: a shiny brass bugle with one loop of tube and a red banner hanging from it."""
    G, D = "#f4c84f", "#d9a531"
    tube = ('M86 230 H262 C312 230 312 170 262 170 H130 C92 170 92 210 130 210 H252')
    t = (f'<path d="{tube}" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>'
         f'<path d="{tube}" fill="none" stroke="{G}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>'
         '<path d="M130 166 H250" stroke="#fff3c4" stroke-width="5" stroke-linecap="round"/>')
    bell = (f'<path d="M248 222 L300 202 Q340 176 360 140 L368 300 Q344 266 300 256 L248 238 Z" fill="{G}" {LINE}/>'
            f'<ellipse cx="364" cy="220" rx="16" ry="80" fill="{D}" {LINE}/>'
            '<path d="M292 212 Q330 192 352 160" stroke="#fff3c4" stroke-width="6" fill="none" stroke-linecap="round"/>')
    mouth = f'<rect x="44" y="216" width="40" height="28" rx="10" fill="{D}" {LINE}/><rect x="36" y="212" width="14" height="36" rx="6" fill="{G}" {THIN}/>'
    banner = (f'<path d="M130 236 H250 V320 L190 296 L130 320 Z" fill="#e8504a" {LINE}/>'
              f'<path d="M190 254 l8 16 l18 2 l-13 12 l4 18 l-17 -9 l-17 9 l4 -18 l-13 -12 l18 -2 Z" fill="#f6c453" {THIN}/>'
              '<path d="M130 316 l-6 18 M150 308 l-4 18 M230 308 l4 18 M250 316 l6 18" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/>')
    notes = ('<path d="M330 70 v40" stroke="#8a6a55" stroke-width="5" stroke-linecap="round"/><ellipse cx="322" cy="112" rx="11" ry="8" fill="#8a6a55"/>'
             '<path d="M330 70 q14 6 14 20" stroke="#8a6a55" stroke-width="5" fill="none" stroke-linecap="round"/>')
    return shadow(200, 344, 160, 9) + banner + t + bell + mouth + notes + sparkle(76, 120, 0.8)


def medicine():
    """藥: a pill bottle with a green cross, capsules and round tablets spilling out."""
    bottle = (f'<rect x="96" y="120" width="140" height="222" rx="22" fill="#f6a65a" {LINE}/>'
              '<rect x="110" y="140" width="22" height="180" rx="10" fill="#fff" opacity=".35"/>'
              f'<rect x="84" y="64" width="164" height="62" rx="14" fill="#ffffff" {LINE}/>'
              '<path d="M104 80 v30 M124 80 v30 M144 80 v30 M164 80 v30 M184 80 v30 M204 80 v30 M224 80 v30" stroke="#d9dfe6" stroke-width="5" stroke-linecap="round"/>'
              f'<rect x="108" y="180" width="116" height="104" rx="10" fill="#ffffff" {THIN}/>'
              '<path d="M152 204 h28 v18 h18 v28 h-18 v18 h-28 v-18 h-18 v-28 h18 Z" fill="#6cc48a"/>')
    def capsule(x, y, a):
        return (f'<g transform="translate({x},{y}) rotate({a})">'
                f'<path d="M0 -16 H-24 A16 16 0 0 0 -24 16 H0 Z" fill="#e8504a" {THIN}/>'
                f'<path d="M0 -16 H24 A16 16 0 0 1 24 16 H0 Z" fill="#ffffff" {THIN}/>'
                '<path d="M-30 -8 h14" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/></g>')
    def tab(x, y, c):
        return (f'<circle cx="{x}" cy="{y}" r="18" fill="{c}" {THIN}/><path d="M{x - 10} {y} h20" stroke="#8a6a55" stroke-width="3" opacity=".5"/>')
    pills = (capsule(296, 220, -30) + capsule(318, 300, 20) + capsule(262, 330, -70)
             + tab(290, 270, "#ffffff") + tab(350, 250, "#8fc3ea") + tab(360, 330, "#f9d26b"))
    return shadow(220, 350, 160, 10) + bottle + pills + sparkle(310, 110, 0.8) + sparkle(56, 200, 0.6, "#8fc3ea")


def bag():
    """包包: a pink shoulder bag with a long strap, a flap and a gold clasp."""
    strap = (f'<path d="M96 196 C96 40 304 40 304 196" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
             '<path d="M96 196 C96 40 304 40 304 196" fill="none" stroke="#c76b86" stroke-width="11" stroke-linecap="round"/>')
    rings = "".join(f'<rect x="{x - 12}" y="180" width="24" height="26" rx="8" fill="#f6c453" {THIN}/>' for x in (96, 304))
    body = (f'<path d="M70 200 H330 Q346 200 344 220 L332 330 Q330 348 312 348 H88 Q70 348 68 330 L56 220 Q54 200 70 200 Z" fill="#f7a6bd" {LINE}/>'
            '<path d="M82 230 L92 326" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>')
    flap = (f'<path d="M62 202 H338 L332 250 Q200 300 68 250 Z" fill="#f48fae" {LINE}/>'
            '<path d="M80 216 H320" stroke="#c76b86" stroke-width="3" stroke-dasharray="8 8"/>')
    clasp = f'<rect x="182" y="262" width="36" height="30" rx="9" fill="#f6c453" {LINE}/><circle cx="200" cy="277" r="5" fill="#d9a531"/>'
    bow = (f'<path d="M260 250 q-26 -22 -30 4 q4 26 30 4 Z" fill="#ffffff" {THIN}/><path d="M260 250 q26 -22 30 4 q-4 26 -30 4 Z" fill="#ffffff" {THIN}/>'
           f'<circle cx="260" cy="254" r="7" fill="#ffd36b" {THIN}/>')
    return shadow(200, 354, 150, 10) + strap + rings + body + flap + clasp + sparkle(330, 80, 0.8) + sparkle(64, 120, 0.6, "#8fc3ea")


def rice_plant():
    """稻子: a clump of rice plants in a paddy, golden grain heads bending over."""
    water = (f'<ellipse cx="200" cy="330" rx="170" ry="34" fill="#a9d8e6" {LINE}/>'
             '<path d="M70 336 q12 -8 24 0 t24 0 M270 340 q12 -8 24 0 t24 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
    leaves = ""
    for d in ["M196 330 C188 250 150 190 96 150", "M200 330 C206 240 250 190 300 170", "M192 330 C170 270 120 250 70 250",
              "M206 330 C230 280 290 262 340 270", "M200 330 C196 260 200 180 210 110"]:
        leaves += (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="15" stroke-linecap="round"/>'
                   f'<path d="{d}" fill="none" stroke="#7cc36c" stroke-width="8" stroke-linecap="round"/>')
    heads = ""
    for path, pts in [("M210 110 C240 60 290 60 316 100", [(232, 80), (252, 70), (272, 70), (290, 76), (304, 86), (314, 100)]),
                      ("M200 200 C170 130 120 110 90 130", [(180, 160), (164, 140), (146, 126), (128, 120), (110, 120), (94, 128)]),
                      ("M206 220 C230 170 300 150 330 180", [(236, 182), (256, 170), (276, 164), (296, 164), (314, 170), (328, 180)])]:
        heads += f'<path d="{path}" fill="none" stroke="#c99a3a" stroke-width="5" stroke-linecap="round"/>'
        for i, (x, y) in enumerate(pts):
            heads += (f'<ellipse cx="{x}" cy="{y + 12}" rx="9" ry="14" fill="#f4cf5e" {THIN}/>')
    stalks = (f'<path d="M200 330 C200 280 202 240 206 220" fill="none" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
              f'<path d="M200 330 C200 280 202 240 206 220" fill="none" stroke="#a7c95a" stroke-width="5" stroke-linecap="round"/>'
              f'<path d="M198 330 C196 270 198 230 200 200" fill="none" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
              f'<path d="M198 330 C196 270 198 230 200 200" fill="none" stroke="#a7c95a" stroke-width="5" stroke-linecap="round"/>')
    return water + leaves + stalks + heads + sparkle(64, 70, 0.8) + sparkle(350, 250, 0.6, "#f9b7c6")


def lamb():
    """羔羊: a tiny fluffy baby lamb with a bell, drinking from a milk bottle; small next to the big frame."""
    wool = "#fbf8f2"
    legs = "".join(f'<rect x="{x - 10}" y="250" width="20" height="74" rx="9" fill="#5e514f" {THIN}/>' for x in (150, 182, 238, 270))
    body = ""
    for x, y, r in [(150, 220, 44), (196, 204, 48), (246, 214, 46), (278, 236, 36), (200, 250, 50), (148, 252, 38), (250, 256, 40)]:
        body += f'<circle cx="{x}" cy="{y}" r="{r}" fill="{wool}" {LINE}/>'
    body += '<ellipse cx="208" cy="232" rx="82" ry="40" fill="' + wool + '"/>'
    tail = f'<circle cx="310" cy="212" r="16" fill="{wool}" {LINE}/>'
    ears = (f'<ellipse cx="76" cy="150" rx="30" ry="13" fill="#f2c9c4" transform="rotate(-26 76 150)" {THIN}/>'
            f'<ellipse cx="160" cy="146" rx="30" ry="13" fill="#f2c9c4" transform="rotate(26 160 146)" {THIN}/>')
    head = (f'<ellipse cx="118" cy="168" rx="48" ry="46" fill="#fff1ea" {LINE}/>'
            f'<circle cx="96" cy="124" r="16" fill="{wool}" {THIN}/><circle cx="118" cy="116" r="18" fill="{wool}" {THIN}/>'
            f'<circle cx="140" cy="124" r="16" fill="{wool}" {THIN}/>')
    bell = (f'<path d="M98 212 Q118 226 142 210" fill="none" stroke="#e8504a" stroke-width="8" stroke-linecap="round"/>'
            f'<circle cx="120" cy="226" r="12" fill="#f6c453" {THIN}/><circle cx="120" cy="230" r="3" fill="#8a6a55"/>')
    bottle = (f'<g transform="translate(40,196) rotate(-30)">'
              f'<rect x="-22" y="-10" width="44" height="72" rx="12" fill="#ffffff" {LINE}/>'
              '<rect x="-16" y="20" width="32" height="38" rx="8" fill="#fff6dc"/>'
              f'<rect x="-26" y="-22" width="52" height="16" rx="6" fill="#8fc3ea" {THIN}/>'
              f'<path d="M-10 -22 Q-10 -46 0 -48 Q10 -46 10 -22 Z" fill="#f4c89a" {THIN}/>'
              '<path d="M-14 4 h14 M-14 18 h10" stroke="#bcd7f5" stroke-width="3"/>'
              '</g>')
    eyes = face(118, 168, 0.75, "smile", 20)
    return (shadow(200, 326, 130, 9) + legs + tail + body + ears + head + eyes + bell + bottle
            + sparkle(330, 100, 0.8) + sparkle(250, 70, 0.6, "#f9b7c6"))


# ---------- ㄡ ----------

def funnel():
    """漏斗: a blue funnel pouring water into a bottle, drops falling."""
    bottle = (f'<path d="M150 360 V250 Q150 226 174 214 V188 H226 V214 Q250 226 250 250 V360 Z" fill="#e9f5fc" {LINE}/>'
              '<path d="M152 300 H248 V358 H152 Z" fill="#8fd0ef" opacity=".9"/>'
              f'<path d="M150 360 V250 Q150 226 174 214 V188 H226 V214 Q250 226 250 250 V360 Z" fill="none" {LINE}/>'
              '<path d="M166 260 V340" stroke="#fff" stroke-width="7" stroke-linecap="round"/>')
    stream = '<path d="M200 170 V300" stroke="#8fd0ef" stroke-width="10" stroke-linecap="round"/>'
    cone = (f'<path d="M84 62 H316 L214 156 H186 Z" fill="#7bb8e8" {LINE}/>'
            f'<ellipse cx="200" cy="62" rx="116" ry="20" fill="#5fa0d6" {LINE}/>'
            '<ellipse cx="200" cy="62" rx="96" ry="12" fill="#a9dcf5"/>'
            f'<rect x="184" y="150" width="32" height="54" rx="6" fill="#7bb8e8" {LINE}/>'
            '<path d="M120 80 L180 134" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>'
            f'<path d="M316 62 q30 0 30 30 q0 26 -30 28" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
            '<path d="M316 62 q30 0 30 30 q0 26 -30 28" fill="none" stroke="#5fa0d6" stroke-width="6" stroke-linecap="round"/>')
    drops = "".join(f'<path d="M{x} {y} q-8 12 0 16 q8 -4 0 -16 Z" fill="#8fd0ef" {THIN}/>' for x, y in [(70, 160), (330, 200), (100, 240)])
    return shadow(200, 362, 80, 8) + bottle + stream + cone + drops + sparkle(64, 300, 0.7) + sparkle(334, 300, 0.7, "#f9b7c6")


def soy_milk():
    """豆漿: a glass of creamy soy milk next to a bowl of yellow soybeans and an open green pod."""
    glass = (f'<path d="M108 90 H252 L238 340 Q236 352 224 352 H136 Q124 352 122 340 Z" fill="#f3fbff" {LINE}/>'
             '<path d="M114 130 H246 L238 338 Q236 346 226 346 H134 Q124 346 122 338 Z" fill="#f6e8c8"/>'
             '<ellipse cx="180" cy="130" rx="66" ry="10" fill="#fbf1d8" stroke="#e0cca4" stroke-width="3"/>'
             f'<path d="M108 90 H252 L238 340 Q236 352 224 352 H136 Q124 352 122 340 Z" fill="none" {LINE}/>'
             '<path d="M130 150 L140 320" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>')
    bowl = (f'<path d="M232 280 H372 Q366 350 302 352 Q238 350 232 280 Z" fill="#ffffff" {LINE}/>')
    beans = "".join(f'<ellipse cx="{x}" cy="{y}" rx="13" ry="11" fill="#f2cf6a" {THIN}/><path d="M{x - 3} {y - 2} q3 -4 6 0" stroke="#d9a531" stroke-width="2.5" fill="none"/>'
                    for x, y in [(258, 274), (282, 266), (306, 270), (332, 266), (354, 276), (270, 252), (296, 246), (322, 250), (344, 256), (308, 230)])
    pod = (f'<path d="M260 380 q-40 0 -60 -16" fill="none" stroke="none"/>'
           f'<g transform="translate(70,330) rotate(-20)"><path d="M-48 0 Q-40 -26 0 -26 Q44 -26 52 0 Q44 18 0 16 Q-40 18 -48 0 Z" fill="#9ccf6e" {LINE}/>'
           + "".join(f'<circle cx="{x}" cy="-4" r="10" fill="#f2cf6a" {THIN}/>' for x in (-24, 0, 24)) + '</g>')
    return shadow(240, 356, 150, 9) + glass + bowl + beans + pod + sparkle(330, 90, 0.8) + sparkle(60, 120, 0.6, "#8fc3ea")


def lotus_root():
    """藕: a plump lotus root of two segments, its cut end and a slice showing the ring of holes."""
    C, D = "#f4dcc6", "#d9b393"
    def holes(cx, cy, sx, sy):
        out = f'<ellipse cx="{cx}" cy="{cy}" rx="{11 * sx}" ry="{11 * sy}" fill="#c9a688" {THIN}/>'
        for i in range(8):
            a = i * math.pi / 4
            out += f'<ellipse cx="{cx + 38 * sx * math.cos(a):.1f}" cy="{cy + 38 * sy * math.sin(a):.1f}" rx="{12 * sx}" ry="{11 * sy}" fill="#c9a688" {THIN}/>'
        return out
    root = (f'<path d="M150 158 Q150 174 166 174 L184 174 Q200 174 200 158 Z" fill="{D}" {LINE}/>'
            f'<ellipse cx="100" cy="148" rx="80" ry="58" fill="{C}" {LINE}/>'
            f'<ellipse cx="250" cy="148" rx="80" ry="64" fill="{C}" {LINE}/>'
            f'<rect x="160" y="122" width="30" height="48" rx="10" fill="{D}" {LINE}/>'
            '<path d="M50 120 q30 -22 70 -20 M206 112 q30 -24 70 -18" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".8"/>'
            '<circle cx="80" cy="176" r="3" fill="#b48a6a"/><circle cx="120" cy="164" r="3" fill="#b48a6a"/><circle cx="230" cy="184" r="3" fill="#b48a6a"/>'
            f'<ellipse cx="318" cy="148" rx="30" ry="62" fill="#fbeee0" {LINE}/>'
            + holes(318, 148, 0.55, 1.15))
    slice_ = (f'<ellipse cx="200" cy="290" rx="104" ry="64" fill="#fbeee0" {LINE}/>'
              f'<ellipse cx="200" cy="290" rx="90" ry="52" fill="none" stroke="{D}" stroke-width="3"/>'
              + holes(200, 290, 1.55, 0.95))
    return shadow(200, 356, 160, 10) + root + slice_ + sparkle(56, 260, 0.8) + sparkle(350, 290, 0.6, "#f9b7c6")


def pomelo():
    """柚子: a big pomelo with a short blunt top, and one cut open: very thick white peel around pale yellow segments, one segment taken out."""
    fruit = (f'<path d="M150 66 C112 64 100 92 84 130 C58 160 32 196 32 244 C32 312 86 346 148 346 C212 346 264 312 264 244 C264 196 240 160 214 130 C200 92 190 64 150 66 Z" fill="#cfdc5e" {LINE}/>'
             '<path d="M58 250 C58 214 78 190 98 162" fill="none" stroke="#f0f5b4" stroke-width="13" stroke-linecap="round"/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#a5b240"/>' for x, y in [(150, 100), (126, 130), (176, 146), (110, 186), (200, 190), (96, 306), (150, 322), (80, 276)]))
    stem = (f'<path d="M150 68 V46" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
            f'<path d="M150 54 Q188 10 242 34 Q208 76 150 54 Z" fill="#6cb85e" {THIN}/>'
            f'<path d="M148 56 Q116 20 72 42 Q102 76 148 56 Z" fill="#8fcf72" {THIN}/>')
    cx, cy = 284, 250
    segs = "".join(f'<path transform="translate({cx},{cy}) rotate({a})" d="M0 -6 L-25 -58 Q0 -76 25 -58 Z" fill="#fbeaa4" stroke="#fffbe8" stroke-width="4" stroke-linejoin="round"/>'
                   f'<path transform="translate({cx},{cy}) rotate({a})" d="M0 -24 V-46 M-8 -38 V-48 M8 -38 V-48" stroke="#ecd272" stroke-width="3.5" stroke-linecap="round"/>' for a in range(0, 360, 45))
    half = (f'<circle cx="{cx}" cy="{cy}" r="102" fill="#cfdc5e" {LINE}/><circle cx="{cx}" cy="{cy}" r="90" fill="#fffdf3"/>'
            f'<circle cx="{cx}" cy="{cy}" r="72" fill="#fffbe8" stroke="#e6cf8e" stroke-width="3"/>' + segs)
    piece = (f'<g transform="translate(150,330) rotate(-10)"><path d="M-62 -8 Q0 -40 62 -8 Q44 34 0 36 Q-44 34 -62 -8 Z" fill="#fbeaa4" {LINE}/>'
             '<path d="M-40 -6 Q0 -24 40 -6" fill="none" stroke="#fffdf3" stroke-width="7" stroke-linecap="round"/>'
             '<path d="M-22 10 l6 12 M0 8 v14 M22 10 l-6 12" stroke="#ecd272" stroke-width="4" stroke-linecap="round"/></g>')
    return shadow(206, 368, 170, 9) + fruit + stem + half + piece + sparkle(330, 96, 0.8) + sparkle(36, 130, 0.6, "#f9b7c6")


def _numeral(d, color):
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="66" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="56" stroke-linecap="round" stroke-linejoin="round"/>')


def nine():
    """九: a big puffy numeral 9 with nine little dots under it."""
    d = "M266 144 A64 64 0 1 0 266 146 V170 C266 250 236 290 152 300"
    num = _numeral(d, "#a6dba0") + '<path d="M152 104 C162 88 186 80 208 84" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".7"/>'
    dots = "".join(f'<circle cx="{88 + i * 28}" cy="356" r="10" fill="#f48f9b" {THIN}/>' for i in range(9))
    return shadow(200, 336, 120, 7) + num + dots + sparkle(340, 70, 0.8) + sparkle(64, 220, 0.6, "#8fc3ea")


# ---------- ㄡ (more) ----------

def congee():
    """粥: a bowl of smooth white rice porridge with green onion and a pickle, a ceramic spoon and steam."""
    spoon = (f'<g transform="translate(270,186) rotate(30)">'
             f'<rect x="-11" y="-120" width="22" height="110" rx="10" fill="#ffffff" {LINE}/>'
             '<rect x="-4" y="-112" width="7" height="60" rx="3" fill="#8fc3ea"/></g>')
    bowl = (f'<path d="M50 200 H350 Q344 330 200 336 Q56 330 50 200 Z" fill="#ffffff" {LINE}/>'
            '<path d="M70 246 Q130 264 200 254 Q270 264 330 246" fill="none" stroke="#8fc3ea" stroke-width="7"/>'
            '<path d="M84 280 Q100 296 120 284 Q140 300 160 288" fill="none" stroke="#8fc3ea" stroke-width="4"/>'
            f'<rect x="150" y="330" width="100" height="18" rx="6" fill="#ffffff" {THIN}/>')
    top = (f'<ellipse cx="200" cy="200" rx="150" ry="30" fill="#fbf8ee" {LINE}/>'
           + "".join(f'<ellipse cx="{x}" cy="{y}" rx="6" ry="3" fill="#ffffff" stroke="#e8decb" stroke-width="2"/>'
                     for x, y in [(110, 198), (150, 210), (190, 190), (236, 212), (280, 196), (170, 184), (300, 210), (130, 186)])
           + "".join(f'<rect x="{x}" y="{y}" width="11" height="7" rx="3" fill="#7cc36c"/>' for x, y in [(160, 196), (206, 204), (250, 188), (120, 206)])
           + f'<ellipse cx="222" cy="194" rx="16" ry="7" fill="#e7b64e" {THIN}/>')
    steam = ('<path d="M140 150 q-14 -22 0 -44 q14 -22 0 -44 M196 140 q-14 -22 0 -44 q14 -22 0 -44" '
             'fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/>')
    return shadow(200, 350, 150, 9) + steam + bowl + top + spoon + face(200, 280, 0.7) + sparkle(340, 70, 0.8)


def sleeve():
    """袖子: a long-sleeve sweater whose one striped sleeve is stretched out and tugged by a hand at the cuff, glowing."""
    glow = '<path d="M196 104 L344 168 L322 236 L186 196 Z" fill="#fff3a6" opacity=".9" stroke="#ffe066" stroke-width="16" stroke-linejoin="round"/>'
    left = (f'<path d="M86 110 L30 250 L68 266 L112 170 Z" fill="#8fc3ea" {LINE}/>'
            f'<rect x="20" y="246" width="50" height="26" rx="8" fill="#5fa0d6" transform="rotate(22 45 259)" {THIN}/>')
    body = (f'<path d="M86 108 Q130 92 150 96 Q170 92 214 108 L210 330 H90 Z" fill="#8fc3ea" {LINE}/>'
            f'<path d="M124 98 Q150 128 176 98" fill="#ffffff" {LINE}/>'
            f'<rect x="88" y="320" width="124" height="22" rx="8" fill="#5fa0d6" {THIN}/>'
            '<path d="M150 150 l8 16 l18 2 l-13 12 l4 18 l-17 -9 l-17 9 l4 -18 l-13 -12 l18 -2 Z" fill="#f6c453"/>')
    sl = (f'<path d="M206 108 L330 168 L310 224 L206 178 Z" fill="#8fc3ea" {LINE}/>'
          '<path d="M240 124 L228 194 M272 140 L258 208 M300 154 L286 218" stroke="#f6c453" stroke-width="12"/>'
          f'<path d="M206 108 L330 168 L310 224 L206 178 Z" fill="none" {LINE}/>'
          f'<path d="M326 164 L352 176 L332 234 L306 222 Z" fill="#5fa0d6" {LINE}/>')
    hand = (f'<path d="M344 236 L372 330 L392 322 L368 228 Z" fill="{SKIN}" {LINE}/>'
            f'<rect x="318" y="196" width="54" height="56" rx="22" fill="{SKIN}" transform="rotate(-20 345 224)" {LINE}/>'
            '<path d="M330 214 q10 -4 18 2 M334 230 q10 -4 18 2" fill="none" stroke="#c9a080" stroke-width="3" stroke-linecap="round"/>'
            f'<path d="M318 206 q-10 -16 6 -24 q14 -4 18 12" fill="{SKIN}" {LINE}/>')
    return (shadow(170, 350, 150, 8) + glow + left + body + sl + hand + sparkle(320, 84, 0.9) + sparkle(370, 130, 0.6, "#f9b7c6"))


def six():
    """六: a big puffy numeral 6 with six little dots under it."""
    d = "M254 74 C176 84 138 160 138 226 A64 64 0 1 0 140 222"
    num = _numeral(d, "#f7b267") + '<path d="M164 150 C176 122 196 104 222 96" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".7"/>'
    dots = "".join(f'<circle cx="{130 + i * 28}" cy="358" r="10" fill="#8fc3ea" {THIN}/>' for i in range(6))
    return shadow(200, 338, 110, 7) + num + dots + sparkle(330, 90, 0.8) + sparkle(70, 120, 0.6, "#f48f9b")


def building():
    """樓房: a tall apartment building with rows of windows, little balconies with plants, and a front door."""
    main = (f'<rect x="110" y="40" width="180" height="316" rx="8" fill="#f6dcc0" {LINE}/>'
            f'<rect x="100" y="30" width="200" height="20" rx="6" fill="#e0a98a" {LINE}/>')
    side = (f'<rect x="290" y="140" width="80" height="216" rx="6" fill="#cfe3f5" {LINE}/>'
            + "".join(f'<rect x="306" y="{y}" width="48" height="26" rx="4" fill="#fff8d6" {THIN}/>' for y in (162, 212, 262)))
    left = (f'<rect x="30" y="180" width="80" height="176" rx="6" fill="#dcefd0" {LINE}/>'
            + "".join(f'<rect x="46" y="{y}" width="48" height="26" rx="4" fill="#fff8d6" {THIN}/>' for y in (200, 250)))
    wins = ""
    for row, y in enumerate((70, 124, 178, 232)):
        for x in (130, 214):
            lit = "#fff3b0" if (row + x) % 3 else "#bfe0f5"
            wins += (f'<rect x="{x}" y="{y}" width="56" height="36" rx="4" fill="{lit}" {THIN}/>'
                     f'<path d="M{x + 28} {y} v36" stroke="{INK}" stroke-width="3"/>')
        wins += f'<rect x="122" y="{y + 34}" width="156" height="10" rx="3" fill="#e0a98a" {THIN}/>'
    plants = (f'<circle cx="140" cy="{104}" r="9" fill="#7cc36c"/><circle cx="258" cy="212" r="9" fill="#f48f9b"/>'
              f'<circle cx="150" cy="266" r="9" fill="#7cc36c"/>')
    door = (f'<rect x="170" y="290" width="60" height="66" rx="6" fill="#a9784f" {LINE}/>'
            '<path d="M200 292 v62" stroke="#8a6a55" stroke-width="3"/>'
            '<circle cx="192" cy="326" r="3" fill="#f6c453"/><circle cx="208" cy="326" r="3" fill="#f6c453"/>'
            f'<path d="M160 290 H240 L232 278 H168 Z" fill="#e8504a" {THIN}/>')
    return shadow(200, 360, 180, 8) + left + side + main + wins + plants + door + sparkle(348, 70, 0.8) + sparkle(54, 110, 0.6, "#8fc3ea")


def bamboo_hat():
    """斗笠: a pointed conical woven bamboo hat with a chin strap."""
    strap = (f'<path d="M100 250 Q200 380 300 250" fill="none" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
             '<path d="M100 250 Q200 380 300 250" fill="none" stroke="#e8504a" stroke-width="5" stroke-linecap="round"/>')
    cone = (f'<path d="M200 48 L370 250 Q200 290 30 250 Z" fill="#f2d28c" {LINE}/>'
            '<path d="M200 48 L370 250 Q200 290 30 250 Z" fill="none"/>')
    weave = ""
    for i in range(1, 6):
        t = i / 6
        x1, y1 = 200 - 170 * t, 48 + 202 * t
        x2, y2 = 200 + 170 * t, 48 + 202 * t
        weave += f'<path d="M{x1:.0f} {y1:.0f} Q200 {y1 + 40 * t:.0f} {x2:.0f} {y2:.0f}" fill="none" stroke="#c99a52" stroke-width="3.5"/>'
    for dx in (-120, -70, -24, 24, 70, 120):
        weave += f'<path d="M200 52 L{200 + dx} {264 + (-abs(dx) / 12):.0f}" stroke="#d9b06a" stroke-width="2.5"/>'
    rim = f'<path d="M30 250 Q200 290 370 250" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/><path d="M30 250 Q200 290 370 250" fill="none" stroke="#c99a52" stroke-width="6" stroke-linecap="round"/>'
    top = f'<circle cx="200" cy="50" r="10" fill="#c99a52" {THIN}/>'
    shine = '<path d="M180 80 L110 200" stroke="#fff6d8" stroke-width="10" stroke-linecap="round" opacity=".8"/>'
    return shadow(200, 344, 140, 9) + strap + cone + weave + shine + rim + top + sparkle(330, 90, 0.8) + sparkle(70, 110, 0.6, "#f9b7c6")


# ---------- ㄢ ----------

def bento():
    """便當: an open bento box: rice with a red plum, a chicken drumstick, a fried egg, broccoli, and chopsticks."""
    box = (f'<rect x="40" y="96" width="320" height="236" rx="22" fill="#e8504a" {LINE}/>'
           f'<rect x="58" y="114" width="284" height="200" rx="14" fill="#fff8ee" {THIN}/>'
           f'<path d="M200 114 V314 M200 214 H342" stroke="#e8504a" stroke-width="8"/>')
    rice = ("".join(f'<circle cx="{x}" cy="{y}" r="22" fill="#ffffff" stroke="#eadfcf" stroke-width="3"/>'
                    for x in (86, 128, 170) for y in (148, 196, 244, 284))
            + f'<circle cx="128" cy="210" r="18" fill="#e8504a" {THIN}/><circle cx="122" cy="204" r="5" fill="#fff" opacity=".7"/>'
            + '<path d="M78 300 h40" stroke="#5a8f4a" stroke-width="6" stroke-linecap="round"/>')
    leg = (f'<path d="M226 176 Q214 130 258 126 Q306 124 306 160 Q304 192 262 186 L240 194 Z" fill="#c9773f" {LINE}/>'
           f'<path d="M238 190 L312 196" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M238 190 L312 196" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/>'
           f'<circle cx="318" cy="190" r="10" fill="#fffaf0" {THIN}/><circle cx="318" cy="204" r="10" fill="#fffaf0" {THIN}/>'
           '<path d="M240 144 q14 -10 30 -8" stroke="#e6a56c" stroke-width="6" fill="none" stroke-linecap="round"/>')
    egg = (f'<path d="M218 250 q10 -26 40 -20 q30 -6 34 20 q8 30 -30 36 q-48 4 -44 -36 Z" fill="#ffffff" {THIN}/>'
           f'<circle cx="254" cy="258" r="16" fill="#f6c453" {THIN}/>')
    broc = (f'<rect x="306" y="268" width="12" height="30" rx="5" fill="#9ccf6e" {THIN}/>'
            f'<circle cx="300" cy="256" r="14" fill="#5fb86a" {THIN}/><circle cx="322" cy="250" r="14" fill="#5fb86a" {THIN}/><circle cx="314" cy="268" r="13" fill="#6cc476" {THIN}/>')
    sticks = (f'<path d="M66 354 L340 346" stroke="{INK}" stroke-width="13" stroke-linecap="round"/><path d="M66 354 L340 346" stroke="#d9a877" stroke-width="7" stroke-linecap="round"/>'
              f'<path d="M66 370 L340 362" stroke="{INK}" stroke-width="13" stroke-linecap="round"/><path d="M66 370 L340 362" stroke="#d9a877" stroke-width="7" stroke-linecap="round"/>')
    return shadow(200, 334, 170, 9) + box + rice + leg + egg + broc + sticks + sparkle(56, 60, 0.8) + sparkle(346, 64, 0.6, "#8fc3ea")


def bench():
    """板凳: a long low wooden bench (a plank on four splayed legs), seen slightly from above."""
    W, D = "#d9a46c", "#b27a48"
    back_legs = "".join(f'<path d="M{x} 198 L{x + dx} 300" stroke="{INK}" stroke-width="24" stroke-linecap="round"/>'
                        f'<path d="M{x} 198 L{x + dx} 300" stroke="{D}" stroke-width="14" stroke-linecap="round"/>' for x, dx in [(100, -10), (306, 10)])
    top = (f'<path d="M40 192 L330 150 L370 178 L80 222 Z" fill="#e8b47c" {LINE}/>'
           f'<path d="M80 222 L370 178 L370 196 L80 242 Z" fill="{D}" {LINE}/>'
           '<path d="M90 196 L300 166 M110 206 L330 172" stroke="#c98d55" stroke-width="3" stroke-linecap="round"/>'
           '<path d="M70 194 L180 178" stroke="#fff3dc" stroke-width="6" stroke-linecap="round" opacity=".8"/>')
    front_legs = "".join(f'<path d="M{x} 230 L{x + dx} 338" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
                         f'<path d="M{x} 230 L{x + dx} 338" stroke="{W}" stroke-width="16" stroke-linecap="round"/>' for x, dx in [(116, -14), (334, 12)])
    bar = (f'<path d="M110 300 L340 270" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
           f'<path d="M110 300 L340 270" stroke="{D}" stroke-width="8" stroke-linecap="round"/>')
    return (shadow(220, 344, 170, 10) + back_legs + bar + top + front_legs
            + sparkle(70, 90, 0.8) + sparkle(330, 80, 0.6, "#f9b7c6"))


def shorts():
    """短褲: a pair of bright short pants with a drawstring waistband and turned-up hems."""
    C = "#f7b267"
    pants = (f'<path d="M70 110 H330 L360 300 H222 L200 196 L178 300 H40 Z" fill="{C}" {LINE}/>'
             f'<rect x="64" y="80" width="272" height="40" rx="10" fill="#f6dc8a" {LINE}/>'
             '<path d="M84 92 q16 10 32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0" fill="none" stroke="#d9b45a" stroke-width="3"/>')
    hems = (f'<path d="M44 278 H180 L176 300 H40 Z" fill="#e8964a" {LINE}/><path d="M220 278 H356 L360 300 H224 Z" fill="#e8964a" {LINE}/>')
    string = (f'<path d="M190 120 q-10 40 -30 56 M210 120 q10 40 30 56" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>'
              f'<circle cx="160" cy="178" r="6" fill="#ffffff" {THIN}/><circle cx="240" cy="178" r="6" fill="#ffffff" {THIN}/>')
    pocket = (f'<path d="M96 130 Q110 170 150 132" fill="none" {THIN}/><path d="M304 130 Q290 170 250 132" fill="none" {THIN}/>'
              f'<path d="M200 120 V196" {THIN}/>')
    star = '<path d="M290 220 l6 12 l14 2 l-10 9 l3 14 l-13 -7 l-13 7 l3 -14 l-10 -9 l14 -2 Z" fill="#ffffff"/>'
    return shadow(200, 312, 160, 8) + pants + hems + pocket + string + star + sparkle(60, 60, 0.8) + sparkle(350, 70, 0.6, "#8fc3ea")


def sword():
    """劍: a shining knight's sword: long silver blade, gold crossguard, wrapped handle and a gem pommel."""
    g = (f'<g transform="rotate(45 200 200)">'
         f'<path d="M184 260 V60 L200 16 L216 60 V260 Z" fill="#e6edf3" {LINE}/>'
         '<path d="M200 30 V256" stroke="#b9c6d2" stroke-width="4"/>'
         '<path d="M190 70 V240" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
         f'<rect x="136" y="256" width="128" height="22" rx="10" fill="#f6c453" {LINE}/>'
         f'<circle cx="200" cy="267" r="8" fill="#e8504a" {THIN}/>'
         f'<rect x="188" y="276" width="24" height="70" rx="6" fill="#8a5a3c" {LINE}/>'
         '<path d="M188 290 l24 10 M188 306 l24 10 M188 322 l24 10" stroke="#c98a5e" stroke-width="4"/>'
         f'<circle cx="200" cy="356" r="15" fill="#f6c453" {LINE}/><circle cx="200" cy="356" r="6" fill="#8fc3ea"/>'
         '</g>')
    return shadow(200, 360, 120, 8) + g + sparkle(330, 80, 1.1) + sparkle(250, 120, 0.6, "#ffffff") + sparkle(70, 290, 0.7, "#8fc3ea")


def salt():
    """鹽: a glass salt shaker full of white salt, shaking little white crystals onto a small pile."""
    g = (f'<g transform="rotate(-24 200 190)">'
         f'<path d="M140 120 H260 L270 300 Q270 316 254 316 H146 Q130 316 130 300 Z" fill="#eef7fd" {LINE}/>'
         '<path d="M136 170 H264 L270 300 Q270 312 256 312 H144 Q130 312 130 300 Z" fill="#ffffff"/>'
         + "".join(f'<rect x="{x}" y="{y}" width="7" height="7" fill="#e3e8ee" transform="rotate(20 {x} {y})"/>' for x, y in [(160, 200), (196, 230), (230, 196), (176, 270), (220, 280), (244, 250), (150, 300)])
         + f'<path d="M140 120 H260 L270 300 Q270 316 254 316 H146 Q130 316 130 300 Z" fill="none" {LINE}/>'
         '<path d="M150 180 L152 296" stroke="#d6ecf9" stroke-width="8" stroke-linecap="round"/>'
         f'<path d="M136 122 Q136 64 200 60 Q264 64 264 122 Z" fill="#c9d3dd" {LINE}/>'
         + "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="#5f6f80"/>' for x, y in [(176, 90), (200, 80), (224, 90), (188, 104), (212, 104)])
         + '<path d="M150 106 Q156 80 180 72" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>'
         '</g>')
    crystals = "".join(f'<rect x="{x}" y="{y}" width="9" height="9" rx="1" fill="#ffffff" stroke="#b9c6d2" stroke-width="2" transform="rotate({a} {x} {y})"/>'
                       for x, y, a in [(70, 120, 20), (88, 156, 40), (60, 186, 10), (96, 206, 30), (74, 236, 50)])
    pile = f'<path d="M30 348 Q90 300 150 348 Z" fill="#ffffff" {LINE}/>' + "".join(
        f'<rect x="{x}" y="{y}" width="8" height="8" fill="#e3e8ee" transform="rotate(30 {x} {y})"/>' for x, y in [(70, 334), (96, 328), (118, 338)])
    return shadow(220, 352, 150, 9) + g + crystals + pile + sparkle(340, 80, 0.8, "#8fc3ea") + sparkle(330, 330, 0.6)


def railing():
    """欄杆: a green metal railing in perspective along a riverside walk: thick top rail, thin bars, posts, water beyond."""
    G, D = "#6cbf8f", "#4e9c72"
    def top_y(x):
        return 186 - (x - 20) * 0.36
    def bot_y(x):
        return 352 - (x - 20) * 0.32
    bars = ""
    x = 34.0
    gap = 26.0
    while x < 372:
        bars += f'<path d="M{x:.0f} {top_y(x):.0f} V{bot_y(x):.0f}" stroke="{INK}" stroke-width="9" stroke-linecap="round"/><path d="M{x:.0f} {top_y(x):.0f} V{bot_y(x):.0f}" stroke="{G}" stroke-width="4" stroke-linecap="round"/>'
        x += gap
        gap *= 0.93
    posts = ""
    for x in (40, 200, 330):
        posts += (f'<rect x="{x - 11}" y="{top_y(x) - 10:.0f}" width="22" height="{bot_y(x) - top_y(x) + 14:.0f}" rx="6" fill="{D}" {LINE}/>'
                  f'<circle cx="{x}" cy="{top_y(x) - 12:.0f}" r="13" fill="{D}" {LINE}/>')
    walk = (f'<path d="M14 {bot_y(14) - 6:.0f} L386 {bot_y(386) - 6:.0f} L386 {bot_y(386) + 22:.0f} L14 {bot_y(14) + 22:.0f} Z" fill="#d9c2a6" {LINE}/>')
    rails = (f'<path d="M20 {top_y(20):.0f} L380 {top_y(380):.0f}" stroke="{INK}" stroke-width="24" stroke-linecap="round"/>'
             f'<path d="M20 {top_y(20):.0f} L380 {top_y(380):.0f}" stroke="{G}" stroke-width="15" stroke-linecap="round"/>'
             f'<path d="M30 {top_y(30) - 3:.0f} L370 {top_y(370) - 3:.0f}" stroke="#bfe8cf" stroke-width="4" stroke-linecap="round"/>'
             f'<path d="M20 {bot_y(20) - 22:.0f} L380 {bot_y(380) - 22:.0f}" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
             f'<path d="M20 {bot_y(20) - 22:.0f} L380 {bot_y(380) - 22:.0f}" stroke="{G}" stroke-width="7" stroke-linecap="round"/>')
    bird = (f'<ellipse cx="262" cy="{top_y(262) - 22:.0f}" rx="18" ry="14" fill="#f6c453" {THIN}/>'
            f'<circle cx="276" cy="{top_y(276) - 34:.0f}" r="10" fill="#f6c453" {THIN}/>'
            f'<path d="M285 {top_y(285) - 36:.0f} l9 3 l-9 3 Z" fill="#f7a14a"/>'
            f'<circle cx="279" cy="{top_y(279) - 37:.0f}" r="2.5" fill="{EYE}"/>')
    sky = f'<path d="M60 70 q0 -20 22 -18 q10 -18 30 -8 q20 -4 22 14 q12 4 8 16 H66 q-12 0 -6 -4 Z" fill="#ffffff" {THIN}/>'
    return sky + bars + walk + rails + posts + bird + sparkle(340, 60, 0.7)


def sugarcane():
    """甘蔗: three tall dark-purple sugarcane stalks with knobby joints and long leaves, plus peeled chunks."""
    P, D = "#8a4c7a", "#6a3560"
    out = ""
    for x, top, a in [(130, 70, -8), (190, 40, 0), (250, 64, 8)]:
        out += f'<g transform="rotate({a} {x} 330)">'
        out += f'<rect x="{x - 17}" y="{top}" width="34" height="{330 - top}" rx="12" fill="{P}" {LINE}/>'
        for y in range(top + 50, 320, 56):
            out += (f'<rect x="{x - 21}" y="{y - 6}" width="42" height="12" rx="6" fill="{D}" {THIN}/>'
                    f'<path d="M{x - 9} {y - 40} V{y - 14}" stroke="#b77aa8" stroke-width="5" stroke-linecap="round"/>')
        out += (f'<path d="M{x} {top + 6} Q{x - 50} {top - 20} {x - 70} {top + 30}" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
                f'<path d="M{x} {top + 6} Q{x - 50} {top - 20} {x - 70} {top + 30}" fill="none" stroke="#8fcf72" stroke-width="6" stroke-linecap="round"/>'
                f'<path d="M{x} {top + 6} Q{x + 44} {top - 26} {x + 64} {top + 20}" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
                f'<path d="M{x} {top + 6} Q{x + 44} {top - 26} {x + 64} {top + 20}" fill="none" stroke="#7cc36c" stroke-width="6" stroke-linecap="round"/>'
                '</g>')
    chunks = "".join(f'<g transform="translate({x},{y}) rotate({a})"><rect x="-30" y="-14" width="60" height="28" rx="6" fill="#f7f0c8" {LINE}/>'
                     '<path d="M-20 -4 h40 M-20 6 h40" stroke="#e2d69a" stroke-width="3"/></g>'
                     for x, y, a in [(320, 320, -10), (340, 290, 14)])
    return shadow(200, 346, 160, 10) + out + chunks + sparkle(340, 80, 0.8) + sparkle(56, 200, 0.6, "#f9b7c6")


def computer():
    """電腦: a desktop computer: monitor with a sunny picture on screen, keyboard and mouse."""
    mon = (f'<rect x="54" y="44" width="292" height="196" rx="18" fill="#d9e3ec" {LINE}/>'
           f'<rect x="72" y="62" width="256" height="156" rx="8" fill="#a9dcf5" {THIN}/>'
           '<path d="M72 190 Q140 140 200 180 Q260 150 328 182 V218 H72 Z" fill="#9ad27f"/>'
           '<circle cx="280" cy="104" r="20" fill="#f6c453"/>'
           f'<path d="M110 92 q0 -14 16 -12 q8 -12 22 -4 q14 0 12 14 Z" fill="#fff"/>'
           f'<path d="M180 240 H220 L230 286 H170 Z" fill="#c9d3dd" {LINE}/>'
           f'<rect x="140" y="282" width="120" height="14" rx="6" fill="#b9c4cf" {LINE}/>'
           '<circle cx="200" cy="230" r="4" fill="#8fd0a0"/>')
    kb = (f'<path d="M60 314 H290 L304 356 H46 Z" fill="#eef2f6" {LINE}/>'
          + "".join(f'<rect x="{68 + i * 22 + r * 4}" y="{320 + r * 11}" width="16" height="7" rx="2" fill="#c9d3dd"/>' for r in range(3) for i in range(10)))
    mouse = (f'<path d="M318 340 q0 -30 22 -30 q22 0 22 30 q0 20 -22 20 q-22 0 -22 -20 Z" fill="#eef2f6" {LINE}/>'
             '<path d="M340 310 v18" stroke="#8a6a55" stroke-width="3"/>'
             f'<path d="M340 310 Q342 290 320 290 Q300 290 298 310" fill="none" {THIN}/>')
    return shadow(200, 360, 170, 8) + mon + kb + mouse + sparkle(370, 60, 0.7) + sparkle(30, 270, 0.6, "#8fc3ea")


def lightning():
    """閃電: a dark grey storm cloud with a big bright yellow zigzag bolt striking down, and raindrops."""
    cloud = (f'<path d="M70 170 Q40 170 42 138 Q44 104 82 106 Q90 56 146 60 Q180 30 226 52 Q284 40 300 92 Q350 92 354 132 Q356 170 316 172 Z" '
             f'fill="#8f98a6" {LINE}/>'
             '<path d="M90 110 Q100 76 140 76" stroke="#b3bcc8" stroke-width="10" fill="none" stroke-linecap="round"/>')
    bolt = (f'<path d="M206 150 L150 262 H198 L164 372 L274 222 H222 L262 150 Z" fill="#ffd84a" {LINE}/>'
            '<path d="M214 162 L176 246" stroke="#fff6b8" stroke-width="7" stroke-linecap="round"/>')
    glow = '<path d="M120 240 l-30 10 M290 240 l30 -6 M110 300 l-26 18 M300 300 l26 14" stroke="#ffd84a" stroke-width="7" stroke-linecap="round"/>'
    rain = "".join(f'<path d="M{x} {y} q-8 12 0 16 q8 -4 0 -16 Z" fill="#8fc3ea" {THIN}/>' for x, y in [(86, 200), (118, 250), (310, 200), (340, 260), (70, 290)])
    return cloud + glow + rain + bolt


def orchid():
    """蘭花: a moth orchid in a pot: two wide leaves, an arching stem with pink-purple flowers with a yellow-red lip."""
    pot = (f'<path d="M120 270 H280 L264 356 H136 Z" fill="#ffffff" {LINE}/>'
           '<path d="M126 296 H274" stroke="#8fc3ea" stroke-width="7"/>'
           f'<rect x="112" y="260" width="176" height="20" rx="8" fill="#ffffff" {LINE}/>')
    leaves = (f'<path d="M196 266 Q120 250 92 210 Q150 206 204 260 Z" fill="#5fb86a" {LINE}/>'
              f'<path d="M204 266 Q290 254 316 220 Q250 212 196 262 Z" fill="#6cc476" {LINE}/>')
    stem = (f'<path d="M200 262 Q200 140 250 90 Q290 60 320 80" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
            '<path d="M200 262 Q200 140 250 90 Q290 60 320 80" fill="none" stroke="#7a9a55" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="M200 262 L196 240" stroke="#8a6a55" stroke-width="3"/>')

    def flower(x, y, s):
        out = f'<g transform="translate({x},{y}) scale({s})">'
        for a in (-60, 60):
            out += f'<ellipse cx="0" cy="-30" rx="16" ry="30" fill="#e7a3d8" transform="rotate({a})" {THIN}/>'
        out += f'<ellipse cx="0" cy="-30" rx="14" ry="28" fill="#e7a3d8" {THIN}/>'
        for a in (-110, 110):
            out += f'<ellipse cx="0" cy="-34" rx="28" ry="32" fill="#f3c2e8" transform="rotate({a})" {THIN}/>'
        out += (f'<path d="M-14 6 Q0 34 14 6 Q0 -4 -14 6 Z" fill="#e05a8a" {THIN}/>'
                f'<circle cx="0" cy="0" r="7" fill="#f6c453" {THIN}/></g>')
        return out
    flowers = flower(176, 170, 0.85) + flower(222, 110, 0.9) + flower(282, 84, 0.8)
    bud = f'<ellipse cx="322" cy="84" rx="9" ry="12" fill="#cfe9a6" {THIN}/>'
    stake = '<path d="M210 260 V140" stroke="#c9a06a" stroke-width="4"/>'
    return shadow(200, 358, 110, 8) + stake + stem + leaves + pot + flowers + bud + sparkle(70, 90, 0.8) + sparkle(84, 180, 0.6, "#f9b7c6")


# ---------- ㄣ ----------

def gold_coin():
    """金幣: a big shiny gold coin with a star stamped in it, standing on a little stack of coins."""
    stack = ""
    for i, y in enumerate((330, 312, 294)):
        stack += (f'<ellipse cx="{120 + i * 4}" cy="{y + 12}" rx="70" ry="18" fill="#d9a531" {LINE}/>'
                  f'<ellipse cx="{120 + i * 4}" cy="{y}" rx="70" ry="18" fill="#f6c453" {LINE}/>')
    big = (f'<circle cx="236" cy="190" r="128" fill="#d9a531" {LINE}/>'
           f'<circle cx="226" cy="184" r="124" fill="#f6c453" {LINE}/>'
           '<circle cx="226" cy="184" r="96" fill="none" stroke="#e5b23a" stroke-width="10"/>'
           f'<path d="M226 120 l18 38 l42 5 l-31 29 l8 42 l-37 -21 l-37 21 l8 -42 l-31 -29 l42 -5 Z" fill="#ffe17a" {LINE}/>'
           '<path d="M130 150 Q150 92 210 76" stroke="#fff6c8" stroke-width="12" fill="none" stroke-linecap="round"/>')
    return shadow(200, 352, 160, 9) + stack + big + sparkle(342, 70, 1.0, "#ffffff") + sparkle(70, 90, 0.8) + sparkle(360, 300, 0.6)

ART = {
    "microwave": microwave,
    "longan": longan,
    "dumplings": dumplings,
    "black-cat": black_cat,
    "leopard": leopard,
    "island": island,
    "whistle": whistle,
    "rocking-chair": rocking_chair,
    "cashew": cashew,
    "bugle": bugle,
    "medicine": medicine,
    "bag": bag,
    "rice-plant": rice_plant,
    "lamb": lamb,
    "funnel": funnel,
    "soy-milk": soy_milk,
    "lotus-root": lotus_root,
    "pomelo": pomelo,
    "nine": nine,
    "congee": congee,
    "sleeve": sleeve,
    "six": six,
    "building": building,
    "bamboo-hat": bamboo_hat,
    "bento": bento,
    "bench": bench,
    "shorts": shorts,
    "sword": sword,
    "salt": salt,
    "railing": railing,
    "sugarcane": sugarcane,
    "computer": computer,
    "lightning": lightning,
    "orchid": orchid,
    "gold-coin": gold_coin,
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
