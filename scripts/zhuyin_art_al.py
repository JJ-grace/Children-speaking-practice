#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part al.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_al.py                  # every picture in this part
    python3 scripts/zhuyin_art_al.py easel            # one picture
    python3 scripts/zhuyin_art_al.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401

HAIR = "#5a3d2e"


def _outlined(d, color, width):
    """A thick brown-edged stroke: ink underneath, colour on top."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{width + 9}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>')


def _note(x, y, s=1.0, color="#8fc3ea"):
    """A small music note (♪) drawn as shapes."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<ellipse cx="0" cy="0" rx="11" ry="8" transform="rotate(-20)" fill="{color}" {THIN}/>'
            f'<path d="M9 -3 V-44 q14 6 18 20" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/></g>')


def _kid(cx, cy, s=1.0, hair=HAIR, girl=False, mouth="smile", eyes=True):
    """A child's round head (centre cx, cy; radius about 66*s) with hair and a face."""
    out = [f'<g transform="translate({cx},{cy}) scale({s})">']
    if girl:
        for side in (-1, 1):
            out.append(f'<path d="M{side * 56} -8 Q{side * 92} 10 {side * 80} 60 Q{side * 62} 40 {side * 52} 14 Z" fill="{hair}" {LINE}/>')
    out.append(f'<ellipse cx="0" cy="0" rx="66" ry="64" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M-66 8 C-78 -50 -38 -72 2 -70 C46 -70 80 -46 66 8 C60 -12 52 -24 38 -30 C18 -22 -16 -24 -36 -40 '
               f'C-46 -26 -60 -14 -66 8 Z" fill="{hair}" {LINE}/>')
    if eyes:
        out.append(face(0, 10, 0.9, mouth=mouth, eye_gap=22))
    out.append('</g>')
    return "".join(out)


def _arm(d, color=SKIN, width=18):
    return _outlined(d, color, width)


# ---------- ㄚ ----------

def easel():
    """畫架: a wooden A-frame easel holding a blank canvas, with a paint palette and brush."""
    wood, dark = "#e0b07a", "#c48d55"
    back = f'<path d="M200 46 L214 356" stroke="{INK}" stroke-width="20" stroke-linecap="round"/><path d="M200 46 L214 356" stroke="{dark}" stroke-width="12" stroke-linecap="round"/>'
    legs = (_outlined("M196 44 L94 364", wood, 16) + _outlined("M204 44 L306 364", wood, 16))
    canvas = (f'<rect x="104" y="66" width="192" height="176" rx="6" fill="#fffdf8" {LINE}/>'
              '<path d="M118 82 V226" stroke="#efe6da" stroke-width="5"/>'
              '<path d="M262 86 L282 106" stroke="#fff" stroke-width="0"/>')
    clamp = f'<rect x="184" y="52" width="32" height="22" rx="5" fill="{dark}" {THIN}/>'
    ledge = f'<rect x="84" y="240" width="232" height="20" rx="6" fill="{wood}" {LINE}/>'
    bar = _outlined("M136 296 H264", dark, 8)
    pal = ('<g transform="translate(300,312) rotate(-14)">'
           f'<path d="M-62 0 C-62 -36 -20 -50 18 -46 C58 -42 72 -10 58 14 C48 30 26 18 16 30 C6 44 22 54 -2 58 C-40 62 -62 34 -62 0 Z" fill="#f2d3a6" {LINE}/>'
           f'<circle cx="8" cy="4" r="10" fill="#fff8ef" {THIN}/>'
           + "".join(f'<circle cx="{x}" cy="{y}" r="11" fill="{c}" stroke="{INK}" stroke-width="2.5"/>'
                     for x, y, c in [(-36, -12, "#ec5b56"), (-12, -30, "#f6c453"), (20, -30, "#8fc3ea"), (42, -10, "#8fd07d"), (-36, 22, "#b9a3e8")])
           + '</g>')
    brush = ('<g transform="translate(250,330) rotate(-40)">'
             f'<rect x="-56" y="-6" width="80" height="12" rx="5" fill="#ec8a5a" {THIN}/>'
             f'<rect x="22" y="-8" width="18" height="16" rx="3" fill="#cfd8e0" {THIN}/>'
             f'<path d="M40 -8 Q66 0 40 8 Z" fill="#8fc3ea" {THIN}/></g>')
    return (shadow(200, 366, 150, 9) + back + legs + bar + clamp + canvas + ledge + brush + pal
            + sparkle(60, 90, 0.8) + sparkle(346, 110, 0.7, "#f48f9b"))


def fa_gao():
    """發糕: a puffy pink steamed cake in a pleated paper cup, its top split open into big lobes."""
    cup = f'<path d="M92 230 H308 L284 352 H116 Z" fill="#fff8ef" {LINE}/>'
    pleats = "".join(f'<path d="M{92 + i * 18} 232 L{116 + i * 14} 350" stroke="#e6d6c2" stroke-width="3"/>' for i in range(1, 12))
    band = '<path d="M100 270 H300" stroke="#f48f9b" stroke-width="7" opacity=".6"/>'
    inner = "#fff3e2"
    pk = "#f7a8bd"
    back = f'<path d="M84 236 C70 150 130 80 200 80 C270 80 330 150 316 236 Z" fill="{inner}" {LINE}/>'
    lobes = (f'<path d="M172 106 C174 72 226 72 228 106 C222 128 212 138 200 140 C188 138 178 128 172 106 Z" fill="{pk}" {LINE}/>'
             f'<path d="M76 240 C60 168 98 110 158 98 C178 104 186 126 186 152 C186 180 172 206 160 242 Z" fill="{pk}" {LINE}/>'
             f'<path d="M324 240 C340 168 302 110 242 98 C222 104 214 126 214 152 C214 180 228 206 240 242 Z" fill="{pk}" {LINE}/>'
             f'<path d="M168 244 C172 212 184 188 200 184 C216 188 228 212 232 244 Z" fill="{pk}" {LINE}/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#f3d9b5"/>' for x, y in [(200, 160), (194, 150), (206, 170), (190, 172), (210, 148)]))
    shine = ('<path d="M92 196 q2 -40 30 -64" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>'
             '<path d="M184 96 q12 -8 28 -6" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>'
             '<path d="M286 140 q20 18 24 44" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>'
             '<path d="M182 220 q4 -14 14 -20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>')
    holes = "".join(f'<circle cx="{x}" cy="{y}" r="3.5" fill="#e98aa4"/>' for x, y in [(110, 210), (130, 172), (270, 172), (290, 210), (190, 116), (212, 104), (212, 226), (188, 230)])
    return (shadow(200, 358, 120, 10) + back + lobes + holes + shine + cup + pleats + band
            + sparkle(64, 90, 0.9) + sparkle(340, 100, 0.8, "#f48f9b"))


def wig():
    """假髮: a big curly pink wig on a plain mannequin head on a stand."""
    out = [shadow(200, 362, 80, 9)]
    out.append(f'<ellipse cx="200" cy="356" rx="70" ry="14" fill="#a7adb9" {LINE}/>')
    out.append(f'<rect x="192" y="276" width="16" height="80" fill="#c7ccd6" {THIN}/>')
    out.append(f'<path d="M176 240 Q174 270 150 286 H250 Q226 270 224 240 Z" fill="#efe3d6" {LINE}/>')
    hair, hl = "#f48fb4", "#fbc3d7"
    back = [(200 + 118 * math.cos(math.radians(a)), 160 + 110 * math.sin(math.radians(a))) for a in range(180, 361, 20)]
    back += [(86, 196), (314, 196), (94, 230), (306, 230)]
    out.append(f'<path d="M86 170 C80 90 140 50 200 50 C260 50 320 90 314 170 L306 236 Q200 250 94 236 Z" fill="{hair}" {LINE}/>')
    for x, y in back:
        out.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="28" fill="{hair}" {THIN}/>')
    out.append(f'<path d="M92 170 C90 100 140 62 200 62 C260 62 310 100 308 170 L300 230 Q200 244 100 230 Z" fill="{hair}"/>')
    out.append(f'<ellipse cx="200" cy="190" rx="58" ry="74" fill="#efe3d6" {LINE}/>')
    out.append('<path d="M228 160 q10 36 0 70" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>')
    out.append(f'<path d="M168 196 q10 8 20 0 M212 196 q10 8 20 0" fill="none" stroke="#b8a898" stroke-width="4" stroke-linecap="round"/>'
               f'<path d="M200 206 q-6 16 2 20" fill="none" stroke="#d8c8b8" stroke-width="4" stroke-linecap="round"/>'
               f'<path d="M188 240 q12 6 24 0" fill="none" stroke="#d8a8a0" stroke-width="5" stroke-linecap="round"/>')
    for x, y in [(150, 118), (178, 104), (206, 102), (234, 108), (258, 124), (130, 146), (272, 150),
                 (124, 184), (278, 184), (116, 222), (286, 222)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="25" fill="{hair}" {THIN}/>'
                   f'<path d="M{x - 10} {y - 4} q8 -12 18 -4" fill="none" stroke="{hl}" stroke-width="5" stroke-linecap="round"/>')
    for x, y in [(150, 80), (200, 66), (250, 80), (112, 112), (290, 112)]:
        out.append(f'<path d="M{x - 10} {y + 2} q8 -12 18 -4" fill="none" stroke="{hl}" stroke-width="5" stroke-linecap="round"/>')
    out.append(sparkle(60, 80, 0.9) + sparkle(346, 300, 0.7, "#f48f9b"))
    return "".join(out)


def horse_hoof():
    """馬蹄: a close-up of a horse's lower leg and hoof, with a shiny horseshoe on the ground beside it."""
    coat, dk = "#b98250", "#9c6a3e"
    leg = (f'<path d="M136 24 H206 C204 90 204 140 212 180 C230 198 232 228 214 242 C208 248 206 252 204 258 H116 '
           f'C124 240 130 220 132 200 C136 160 140 100 136 24 Z" fill="{coat}" {LINE}/>'
           '<path d="M154 40 C156 100 154 150 148 196" fill="none" stroke="#d6a274" stroke-width="9" stroke-linecap="round" opacity=".8"/>'
           f'<path d="M190 60 q4 20 0 40 M182 120 q4 16 0 30" fill="none" stroke="{dk}" stroke-width="4" stroke-linecap="round"/>')
    hoof = (f'<path d="M112 256 H210 L226 336 H74 Z" fill="#6b5a50" {LINE}/>'
            '<path d="M120 276 L100 326 M144 276 L134 326" stroke="#85746a" stroke-width="5" stroke-linecap="round"/>'
            f'<rect x="68" y="332" width="164" height="14" rx="5" fill="#cfd8e0" {THIN}/>')
    tuft = (f'<path d="M102 266 C98 248 114 238 122 250 C126 234 146 234 150 250 C156 234 176 236 178 252 C186 238 208 242 210 256 '
            f'C222 254 228 266 220 276 Q160 292 102 276 Z" fill="#f3e3c8" {LINE}/>')
    shoe_d = "M272 334 C250 270 256 196 304 196 C352 196 358 270 336 334"
    shoe = (_outlined(shoe_d, "#cfd8e0", 26)
            + '<path d="M262 300 C254 254 262 214 292 206" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="4.5" fill="{INK}"/>' for x, y in [(266, 290), (262, 252), (274, 218), (342, 290), (346, 252), (334, 218)]))
    return (shadow(160, 354, 100, 9) + shadow(304, 344, 50, 7) + leg + tuft + hoof + shoe
            + sparkle(340, 150, 0.9) + sparkle(250, 120, 0.6, "#ffd36b"))


def cello():
    """大提琴: a big cello standing on its spike, taller than the child holding its bow."""
    out = [shadow(220, 368, 150, 9)]
    # child
    out.append(f'<rect x="78" y="250" width="44" height="74" rx="14" fill="#8fc3ea" {LINE}/>')
    for x in (88, 112):
        out.append(f'<rect x="{x - 8}" y="318" width="16" height="40" rx="7" fill="{SKIN}" {THIN}/>'
                   f'<path d="M{x - 13} 368 Q{x - 13} 354 {x} 354 Q{x + 13} 354 {x + 13} 368 Z" fill="#5b93d3" {THIN}/>')
    out.append(_arm("M116 266 Q132 262 142 250"))
    out.append(_kid(100, 208, 0.62))
    body = ('M240 140 C200 138 174 150 177 184 C179 210 196 220 196 238 C196 256 166 264 164 300 C162 342 202 352 240 352 '
            'C278 352 318 342 316 300 C314 264 284 256 284 238 C284 220 301 210 303 184 C306 150 280 138 240 140 Z')
    out.append(f'<path d="M240 352 V376" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<path d="{body}" fill="#d9844a" {LINE}/>')
    out.append('<path d="M190 186 C188 210 206 226 204 246 M184 300 C184 330 210 342 230 344" fill="none" stroke="#f0aa70" stroke-width="8" stroke-linecap="round" opacity=".8"/>')
    for x in (210, 270):
        out.append(f'<path d="M{x} 252 q-8 10 0 20 q8 10 0 22" fill="none" stroke="{EYE}" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<rect x="229" y="64" width="22" height="84" fill="#9c6a3e" {THIN}/>')
    out.append(f'<path d="M230 70 H250 L254 282 H226 Z" fill="#3f3633" {THIN}/>')
    out.append(f'<path d="M228 300 H252 L248 336 H232 Z" fill="#3f3633" {THIN}/>')
    out.append(f'<rect x="220" y="282" width="40" height="8" rx="3" fill="#f2d3a6" {THIN}/>')
    out.append('<path d="M235 74 V300 M239 74 V300 M243 74 V300 M247 74 V300" stroke="#e6e6e6" stroke-width="1.6"/>')
    out.append(f'<path d="M232 68 C224 40 236 28 248 34 C262 40 256 58 244 54" fill="#9c6a3e" {THIN}/>')
    out.append(f'<circle cx="224" cy="88" r="6" fill="#6b4a33" {THIN}/><circle cx="256" cy="100" r="6" fill="#6b4a33" {THIN}/>')
    # bow
    out.append(f'<path d="M140 248 L372 300" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
               '<path d="M140 248 L372 300" stroke="#b07a48" stroke-width="4" stroke-linecap="round"/>'
               '<path d="M146 256 L368 306" stroke="#f3eee6" stroke-width="3"/>'
               f'<rect x="136" y="244" width="16" height="14" rx="3" fill="#3f3633" transform="rotate(12 144 251)"/>')
    out.append(f'<circle cx="142" cy="250" r="9" fill="{SKIN}" {THIN}/>')
    out.append(_note(330, 110, 1.0, "#f7b3c6") + _note(360, 200, 0.8) + sparkle(60, 90, 0.8))
    return "".join(out)


def juicer():
    """榨汁機: an electric citrus juicer pressing half an orange, juice running from its spout into a glass."""
    out = [shadow(190, 360, 160, 10)]
    out.append(f'<path d="M66 250 Q64 230 90 228 H226 Q252 230 250 250 L240 346 Q238 356 226 356 H90 Q78 356 76 346 Z" fill="#a9dcc8" {LINE}/>')
    out.append(f'<circle cx="158" cy="306" r="16" fill="#ffffff" {THIN}/><circle cx="158" cy="306" r="6" fill="#ec5b56"/>')
    out.append('<path d="M84 262 V330" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>')
    out.append(f'<path d="M58 206 Q158 236 258 206 L250 236 Q158 260 66 236 Z" fill="#e9f5fc" {LINE}/>')
    out.append(f'<ellipse cx="158" cy="206" rx="100" ry="22" fill="#ffe7a0" {LINE}/>')
    out.append(f'<path d="M244 222 L286 240 L282 252 L240 236 Z" fill="#e9f5fc" {THIN}/>')
    # orange half pressed on cone
    out.append(f'<path d="M84 204 C86 128 230 128 232 204 Z" fill="#f7a23b" {LINE}/>')
    out.append('<path d="M108 176 C116 150 140 140 162 138" fill="none" stroke="#ffd08a" stroke-width="8" stroke-linecap="round"/>')
    out.append(''.join(f'<circle cx="{x}" cy="{y}" r="2.5" fill="#e08a2a"/>' for x, y in [(130, 186), (170, 170), (200, 186), (190, 156), (148, 160)]))
    # juice stream and glass
    out.append('<path d="M282 250 Q290 270 290 300" fill="none" stroke="#ffb347" stroke-width="8" stroke-linecap="round"/>')
    out.append(f'<path d="M260 262 H344 L336 356 H268 Z" fill="#f2fbff" {LINE}/>')
    out.append(f'<path d="M264 296 H340 L335 353 H269 Z" fill="#ffb347"/>')
    out.append('<path d="M262 296 H342" stroke="#f59a28" stroke-width="4"/>')
    out.append('<path d="M274 276 V340" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>')
    out.append(f'<path d="M260 262 H344 L336 356 H268 Z" fill="none" {LINE}/>')
    # whole orange slice on the side
    out.append(f'<circle cx="70" cy="140" r="34" fill="#f7a23b" {LINE}/><circle cx="70" cy="140" r="24" fill="#ffd08a"/>'
               + "".join(f'<path d="M70 140 L{70 + 22 * math.cos(math.radians(a)):.1f} {140 + 22 * math.sin(math.radians(a)):.1f}" stroke="#f7a23b" stroke-width="3"/>' for a in range(0, 360, 45)))
    out.append(''.join(f'<circle cx="{x}" cy="{y}" r="5" fill="#ffb347"/>' for x, y in [(300, 220), (318, 236), (260, 210)]))
    out.append(sparkle(340, 110, 0.8) + sparkle(220, 80, 0.6, "#ffd36b"))
    return "".join(out)


# ---------- ㄛ ----------

def wave():
    """波浪: one big blue ocean wave curling over with white foam."""
    out = []
    out.append(f'<path d="M30 300 Q110 270 190 300 T370 300 V352 Q200 372 30 352 Z" fill="#8fc3ea" {LINE}/>')
    body = ('M34 330 C50 230 120 96 250 72 C326 60 372 110 362 168 C354 212 304 226 280 198 C262 176 280 146 306 154 '
            'C298 126 254 126 228 160 C196 204 200 280 240 336 Z')
    out.append(f'<path d="{body}" fill="#5fa8dd" {LINE}/>')
    out.append('<path d="M70 320 C88 240 140 150 220 116" fill="none" stroke="#8fcaf0" stroke-width="16" stroke-linecap="round" opacity=".8"/>')
    out.append('<path d="M120 330 C126 270 160 210 210 180" fill="none" stroke="#8fcaf0" stroke-width="10" stroke-linecap="round" opacity=".7"/>')
    out.append('<path d="M226 168 C200 210 206 280 236 330" fill="none" stroke="#3f88c4" stroke-width="10" stroke-linecap="round" opacity=".5"/>')
    # foam along the crest
    foam = ('M196 94 C226 70 260 62 296 66 C334 70 364 100 362 150 C356 120 336 104 318 116 C320 96 300 86 288 100 '
            'C282 80 260 80 252 96 C240 82 220 84 214 100 C206 92 198 94 196 94 Z')
    out.append(f'<path d="{foam}" fill="#ffffff" {LINE}/>')
    for x, y, r in [(190, 74, 9), (166, 90, 6), (340, 60, 7), (366, 84, 5), (150, 70, 5)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" {THIN}/>')
    out.append('<path d="M60 318 q20 -12 40 0 q20 12 40 0 M250 318 q20 -12 40 0 q20 12 40 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>')
    return shadow(200, 362, 170, 8) + "".join(out) + sparkle(70, 90, 0.9) + sparkle(110, 170, 0.6, "#bfe6fb")


def neck():
    """脖子: a child's head and shoulders, the neck between them glowing, with two arrows pointing at it."""
    out = [shadow(200, 372, 140, 8)]
    out.append(f'<path d="M60 372 C60 300 110 276 170 270 H230 C290 276 340 300 340 372 Z" fill="#f6c453" {LINE}/>')
    out.append('<path d="M150 278 Q200 300 250 278" fill="none" stroke="#ec8a5a" stroke-width="8"/>')
    out.append('<ellipse cx="200" cy="236" rx="62" ry="54" fill="#fff3b0" opacity=".9"/>')
    out.append(f'<path d="M172 176 V268 Q200 290 228 268 V176 Z" fill="{SKIN}" {LINE}/>')
    out.append('<path d="M184 226 q16 8 32 0" fill="none" stroke="#e8bf9a" stroke-width="4" stroke-linecap="round"/>')
    out.append('<path d="M214 196 V256" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>')
    out.append(_kid(200, 120, 0.95))
    for side in (-1, 1):
        x0 = 200 + side * 140
        x1 = 200 + side * 52
        out.append(_outlined(f"M{x0} 232 H{x1}", "#ec5b56", 10))
        out.append(f'<path d="M{x1 + side * 22} 214 L{x1 - side * 4} 232 L{x1 + side * 22} 250 Z" fill="#ec5b56" {THIN}/>')
    out.append(sparkle(70, 80, 0.8) + sparkle(334, 70, 0.7, "#f48f9b"))
    return "".join(out)


def dragon_fruit():
    """火龍果: a whole pink dragon fruit with green-tipped scales and a cut half showing white flesh with black seeds."""
    out = [shadow(200, 360, 160, 10)]
    out.append('<g transform="rotate(-20 150 180)">')
    out.append(f'<ellipse cx="150" cy="180" rx="92" ry="118" fill="#ec5b8f" {LINE}/>')
    for i, (x, y, a) in enumerate([(150, 70, 0), (100, 110, -40), (200, 110, 40), (82, 180, -70), (218, 180, 70), (110, 250, -120),
                                   (190, 250, 120), (150, 150, 0), (150, 220, 180)]):
        out.append(f'<path transform="translate({x},{y}) rotate({a})" d="M-20 22 Q-14 -10 0 -34 Q14 -10 20 22 Q0 12 -20 22 Z" fill="#f47aa6" {THIN}/>'
                   f'<path transform="translate({x},{y}) rotate({a})" d="M-8 -16 Q0 -30 0 -34 Q2 -24 8 -16 Z" fill="#8fd07d" stroke="{INK}" stroke-width="2.5"/>')
    out.append(f'<path d="M150 62 L130 30 L150 44 L162 22 L164 50 Z" fill="#8fd07d" {THIN}/>')
    out.append('</g>')
    out.append(f'<ellipse cx="262" cy="274" rx="96" ry="76" fill="#ec5b8f" {LINE}/>')
    out.append('<ellipse cx="262" cy="274" rx="82" ry="63" fill="#fffaf4"/>')
    seeds = []
    for i in range(46):
        a = i * 2.39996
        r = 8.5 * math.sqrt(i + 0.6)
        x, y = 262 + r * math.cos(a), 274 + r * 0.77 * math.sin(a)
        seeds.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="3.2" ry="2.4" fill="#2f2a2a"/>')
    out.append("".join(seeds))
    out.append('<path d="M206 252 q20 -24 52 -28" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>')
    out.append(sparkle(344, 90, 0.9) + sparkle(56, 330, 0.7, "#f48f9b"))
    return "".join(out)


def rubiks_cube():
    """魔術方塊: a colourful 3×3 twisty puzzle cube seen from a corner."""
    L = 160
    c30, s30 = math.cos(math.radians(30)) * L, 0.5 * L
    top = (200, 46)
    R, Lv, D = (c30, s30), (-c30, s30), (0, L)
    out = [shadow(200, 366, 130, 10)]

    def pt(o, u, v, a, b):
        return (o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b)

    def face_cells(o, u, v, colors):
        cells = []
        for i in range(3):
            for j in range(3):
                g = 0.07
                a0, a1, b0, b1 = i / 3 + g / 3, (i + 1) / 3 - g / 3, j / 3 + g / 3, (j + 1) / 3 - g / 3
                ps = [pt(o, u, v, a0, b0), pt(o, u, v, a1, b0), pt(o, u, v, a1, b1), pt(o, u, v, a0, b1)]
                d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in ps) + " Z"
                cells.append(f'<path d="{d}" fill="{colors[i * 3 + j]}" stroke="#2f2a2a" stroke-width="2" stroke-linejoin="round"/>')
        return "".join(cells)

    Y, W, Rr, G, B, O = "#ffd84a", "#ffffff", "#ec5b56", "#6cc46a", "#5b93d3", "#f7a23b"
    corners = [top, pt(top, R, (0, 0), 1, 0), pt(top, R, Lv, 1, 1), pt(pt(top, R, Lv, 1, 1), D, (0, 0), 1, 0),
               pt(top, R, D, 1, 1), pt(top, Lv, D, 1, 1), pt(top, Lv, (0, 0), 1, 0)]
    body = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in [corners[0], corners[1], corners[4], corners[3], corners[5], corners[6]]) + " Z"
    out.append(f'<path d="{body}" fill="#3a3540" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>')
    out.append(face_cells(top, R, Lv, [Y, Y, B, W, Y, Y, Y, Rr, Y]))
    front = pt(top, R, Lv, 1, 1)
    out.append(face_cells(pt(top, Lv, (0, 0), 1, 0), R, D, [Rr, Rr, G, Rr, O, Rr, Rr, Rr, Y]))
    out.append(face_cells(front, (-Lv[0], -Lv[1]), D, [B, B, B, G, B, Y, B, W, B]))
    out.append(f'<path d="{body}" fill="none" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>')
    out.append(f'<path d="M{front[0]} {front[1]} V{front[1] + L}" stroke="{INK}" stroke-width="4"/>')
    out.append(sparkle(60, 80, 0.9) + sparkle(352, 80, 0.8, "#8fc3ea"))
    return "".join(out)


def propeller():
    """螺旋槳: close-up of a little plane's nose with a big two-blade propeller spinning."""
    out = [shadow(250, 366, 130, 9)]
    out.append(f'<path d="M300 236 L370 330 H330 L266 250 Z" fill="#ec8a5a" {LINE}/>')
    out.append(f'<path d="M196 150 Q300 140 400 150 V262 Q300 270 196 254 Z" fill="#f6c453" {LINE}/>')
    out.append(f'<path d="M262 150 Q286 112 330 112 H400 V150 Z" fill="#bfe6fb" {LINE}/>')
    out.append('<path d="M290 136 Q300 122 320 120" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>')
    out.append('<path d="M206 220 Q300 230 400 222" fill="none" stroke="#ec5b56" stroke-width="10"/>')
    out.append('<path d="M240 166 H380" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>')
    out.append(f'<ellipse cx="196" cy="202" rx="22" ry="56" fill="#e0a43c" {LINE}/>')
    out.append('<circle cx="160" cy="202" r="150" fill="none" stroke="#cfe6f7" stroke-width="5" stroke-dasharray="40 26" opacity=".9"/>')
    out.append('<path d="M100 76 A140 140 0 0 0 40 150 M220 330 A140 140 0 0 0 290 270" fill="none" stroke="#9fc8e8" stroke-width="6" stroke-linecap="round"/>')
    blade = "M-14 0 C-22 -50 -20 -110 -4 -140 Q8 -148 14 -136 C24 -100 20 -40 14 0 Z"
    for ang in (12, 192):
        out.append(f'<g transform="translate(160,202) rotate({ang})"><path d="{blade}" fill="#8a7f86" {LINE}/>'
                   '<path d="M-6 -20 C-10 -60 -8 -100 0 -128" fill="none" stroke="#b7aeb4" stroke-width="5" stroke-linecap="round"/>'
                   f'<path d="M-8 -126 Q4 -146 13 -130 L12 -118 Q2 -128 -6 -114 Z" fill="#ec5b56" {THIN}/></g>')
    out.append(f'<path d="M190 168 Q132 168 128 202 Q132 236 190 236 Z" fill="#ec5b56" {LINE}/>')
    out.append('<path d="M150 186 Q160 178 176 178" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    out.append(sparkle(340, 60, 0.8) + sparkle(60, 300, 0.7, "#8fc3ea"))
    return "".join(out)


def bracelet():
    """鐲子: a green jade bangle around a child's wrist, a gold bangle lying beside it."""
    out = [shadow(200, 372, 150, 8)]
    # gold bangle lying on the table
    out.append(f'<ellipse cx="300" cy="320" rx="62" ry="30" fill="none" stroke="{INK}" stroke-width="22"/>'
               '<ellipse cx="300" cy="320" rx="62" ry="30" fill="none" stroke="#f6c453" stroke-width="13"/>'
               '<path d="M256 308 Q280 292 312 292" fill="none" stroke="#fff3b0" stroke-width="5" stroke-linecap="round"/>')
    jade, jd = "#8fd6a8", "#5fb884"
    # back of the bangle (behind the arm)
    out.append(f'<path d="M110 214 A66 26 0 0 1 242 214" fill="none" stroke="{INK}" stroke-width="26"/>'
               f'<path d="M110 214 A66 26 0 0 1 242 214" fill="none" stroke="{jd}" stroke-width="16"/>')
    # arm and hand
    out.append(f'<path d="M144 400 L148 200 H210 L216 400 Z" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M140 208 C130 160 132 120 146 92 L152 60 Q160 46 170 58 L172 96 L178 46 Q188 34 196 48 L194 98 L204 54 '
               f'Q214 44 220 58 L214 106 L228 80 Q240 74 240 90 L226 150 C222 180 216 196 214 210 Z" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M136 146 C118 132 100 140 106 154 C118 170 132 186 142 196" fill="{SKIN}" {LINE}/>')
    out.append('<path d="M172 96 V110 M194 98 V112" stroke="#e8bf9a" stroke-width="3.5" stroke-linecap="round"/>')
    # front of the bangle
    out.append(f'<path d="M110 214 A66 26 0 0 0 242 214" fill="none" stroke="{INK}" stroke-width="26" stroke-linecap="round"/>'
               f'<path d="M110 214 A66 26 0 0 0 242 214" fill="none" stroke="{jade}" stroke-width="16" stroke-linecap="round"/>'
               '<path d="M130 226 Q160 240 196 240" fill="none" stroke="#e6fff0" stroke-width="5" stroke-linecap="round"/>'
               '<path d="M204 236 q10 -2 18 -8" fill="none" stroke="#3f9a68" stroke-width="4" stroke-linecap="round" opacity=".7"/>')
    out.append(sparkle(270, 170, 0.9) + sparkle(70, 120, 0.7, "#a9dcc8") + sparkle(350, 250, 0.7))
    return "".join(out)


def pellet_drum():
    """撥浪鼓: a little round hand drum on a stick, two beads on strings swinging out to its sides."""
    out = [shadow(200, 372, 60, 8)]
    out.append(_outlined("M200 246 V362", "#e0b07a", 16))
    out.append(f'<rect x="188" y="236" width="24" height="18" rx="4" fill="#c48d55" {THIN}/>')
    # strings and beads
    out.append(f'<path d="M116 156 Q84 150 66 116" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
               f'<path d="M284 156 Q318 166 336 202" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<circle cx="62" cy="108" r="17" fill="#f6c453" {LINE}/><circle cx="56" cy="102" r="5" fill="#fff" opacity=".8"/>'
               f'<circle cx="340" cy="210" r="17" fill="#f6c453" {LINE}/><circle cx="334" cy="204" r="5" fill="#fff" opacity=".8"/>')
    out.append('<path d="M40 140 q-8 -20 0 -40 M86 76 q20 -8 40 0 M362 176 q10 20 0 40 M310 240 q20 10 40 2" fill="none" stroke="#c9b8a6" stroke-width="4" stroke-linecap="round"/>')
    # drum
    out.append(f'<ellipse cx="212" cy="156" rx="86" ry="90" fill="#d8453f" {LINE}/>')
    out.append(f'<ellipse cx="196" cy="156" rx="84" ry="90" fill="#ec5b56" {LINE}/>')
    out.append(f'<ellipse cx="196" cy="156" rx="68" ry="74" fill="#fff3dc" {THIN}/>')
    for a in range(0, 360, 30):
        x, y = 196 + 77 * math.cos(math.radians(a)), 156 + 82 * math.sin(math.radians(a))
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.5" fill="#f6c453"/>')
    # a flower painted on the skin
    for a in range(0, 360, 72):
        x, y = 196 + 22 * math.cos(math.radians(a - 90)), 156 + 22 * math.sin(math.radians(a - 90))
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="15" fill="#f9b7c6" {THIN}/>')
    out.append(f'<circle cx="196" cy="156" r="12" fill="#f6c453" {THIN}/>')
    out.append('<path d="M150 110 q14 -20 36 -26" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/>')
    out.append(sparkle(330, 70, 0.9) + sparkle(84, 300, 0.7, "#f48f9b"))
    return "".join(out)


def _wheel(x, y, r=22):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#4a4550" {LINE}/>'
            f'<circle cx="{x}" cy="{y}" r="{r * 0.45:.1f}" fill="#cfd8e0" {THIN}/>')


def tow_truck():
    """拖車: an orange tow truck with a crane arm, its hook lifting the front of a broken blue car behind it."""
    out = [shadow(200, 330, 175, 9)]
    # broken car, front lifted
    out.append('<g transform="rotate(-16 352 312)">')
    out.append(f'<path d="M214 286 Q214 262 236 258 L262 226 Q270 216 284 216 H326 Q340 216 346 228 L360 258 Q372 262 372 280 V300 H214 Z" fill="#8fc3ea" {LINE}/>')
    out.append(f'<path d="M270 232 H300 V258 H258 Z M310 232 H330 L342 258 H310 Z" fill="#e9f5fc" {THIN}/>')
    out.append(f'<circle cx="222" cy="276" r="7" fill="#ffe08a" {THIN}/>')
    out.append(_wheel(248, 302, 20) + _wheel(338, 302, 20))
    out.append('</g>')
    out.append('<path d="M284 170 q-10 -14 2 -26 q-8 -16 8 -22 q8 -14 22 -4" fill="none" stroke="#c9ccd4" stroke-width="8" stroke-linecap="round"/>')
    # truck
    out.append(f'<path d="M150 196 L240 150" stroke="{INK}" stroke-width="16" stroke-linecap="round"/><path d="M150 196 L240 150" stroke="#5f6475" stroke-width="8" stroke-linecap="round"/>')
    out.append(f'<path d="M238 150 V226" stroke="{INK}" stroke-width="4"/>')
    out.append(f'<path d="M238 226 v12 q0 12 -10 12 q-8 0 -8 -8" fill="none" stroke="#5f6475" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<rect x="112" y="244" width="118" height="54" rx="6" fill="#f7a23b" {LINE}/>')
    out.append(f'<path d="M30 300 V238 Q30 222 46 222 L62 186 Q66 176 78 176 H120 Q130 176 130 188 V300 Z" fill="#f7a23b" {LINE}/>')
    out.append(f'<path d="M72 190 H116 V224 H56 Z" fill="#e9f5fc" {THIN}/>')
    out.append(f'<rect x="66" y="164" width="44" height="14" rx="5" fill="#ec5b56" {THIN}/>')
    out.append(f'<rect x="20" y="268" width="22" height="16" rx="4" fill="#ffe08a" {THIN}/>')
    out.append('<path d="M120 262 H220 M120 278 H220" stroke="#e08a2a" stroke-width="5"/>')
    out.append(f'<path d="M140 244 L156 196 L176 196 L168 244 Z" fill="#5f6475" {THIN}/>')
    out.append(_wheel(74, 302, 24) + _wheel(196, 302, 24))
    out.append(sparkle(60, 100, 0.8) + sparkle(352, 100, 0.7, "#8fc3ea"))
    return "".join(out)


def stove_fire():
    """火爐: a round black iron stove on little legs, fire glowing behind its open grate, smoke pipe going up."""
    out = [shadow(200, 366, 130, 10)]
    out.append('<circle cx="200" cy="248" r="150" fill="#ffd08a" opacity=".25"/>')
    out.append(f'<rect x="224" y="30" width="34" height="118" fill="#6b7080" {LINE}/>'
               '<path d="M224 70 H258 M224 110 H258" stroke="#4a4f5e" stroke-width="4"/>')
    for x in (136, 264):
        out.append(f'<path d="M{x - 10} 320 L{x - 16} 364 H{x + 12} L{x + 8} 320 Z" fill="#4a4f5e" {THIN}/>')
    out.append(f'<path d="M120 160 H280 C330 200 336 300 290 330 H110 C64 300 70 200 120 160 Z" fill="#5a5f6e" {LINE}/>')
    out.append(f'<rect x="104" y="138" width="192" height="26" rx="8" fill="#6b7080" {LINE}/>')
    out.append(f'<rect x="96" y="318" width="208" height="20" rx="7" fill="#6b7080" {LINE}/>')
    out.append('<path d="M100 200 C92 240 96 280 110 304" fill="none" stroke="#8b90a0" stroke-width="7" stroke-linecap="round"/>')
    # fire window
    out.append(f'<path d="M144 224 Q144 196 200 196 Q256 196 256 224 V300 H144 Z" fill="#3a2a26" {LINE}/>')
    out.append('<path d="M156 300 C150 270 170 262 166 236 C186 250 186 266 196 260 C192 240 204 222 214 214 C220 240 236 248 230 268 '
               'C240 262 244 254 246 248 C254 270 248 290 244 300 Z" fill="#ff8a3d"/>')
    out.append('<path d="M176 300 C172 282 184 276 184 262 C196 274 200 286 206 276 C212 286 220 290 222 300 Z" fill="#ffd84a"/>')
    out.append(''.join(f'<path d="M{x} 204 V300" stroke="{INK}" stroke-width="5"/>' for x in (172, 200, 228)))
    out.append(f'<path d="M144 224 Q144 196 200 196 Q256 196 256 224 V300 H144 Z" fill="none" {LINE}/>')
    out.append('<path d="M241 20 q-16 -10 0 -20" fill="none" stroke="#c9ccd4" stroke-width="6" stroke-linecap="round"/>')
    out.append(sparkle(70, 120, 0.8, "#ffb347") + sparkle(340, 150, 0.9, "#ffd36b"))
    return "".join(out)


def _fruit_tree(x, y, s):
    fr = "".join(f'<circle cx="{x + dx * s:.1f}" cy="{y + dy * s:.1f}" r="{9 * s:.1f}" fill="#ec5b56" stroke="{INK}" stroke-width="2.5"/>'
                 for dx, dy in [(-30, -50), (10, -64), (34, -30), (-40, -10), (0, -22), (26, 4), (-14, 10)])
    return (f'<rect x="{x - 9 * s:.1f}" y="{y:.1f}" width="{18 * s:.1f}" height="{56 * s:.1f}" rx="4" fill="#b07a48" {THIN}/>'
            f'<path d="M{x - 62 * s:.1f} {y + 6 * s:.1f} C{x - 84 * s:.1f} {y - 40 * s:.1f} {x - 56 * s:.1f} {y - 100 * s:.1f} {x:.1f} {y - 98 * s:.1f} '
            f'C{x + 60 * s:.1f} {y - 100 * s:.1f} {x + 86 * s:.1f} {y - 40 * s:.1f} {x + 62 * s:.1f} {y + 6 * s:.1f} Q{x:.1f} {y + 26 * s:.1f} {x - 62 * s:.1f} {y + 6 * s:.1f} Z" '
            f'fill="#8fd07d" {LINE}/>' + fr)


def orchard():
    """果園: two rows of fruit trees full of red apples on green grass, a basket of picked apples in front."""
    out = [f'<path d="M20 214 Q200 166 380 214 Q394 330 330 366 H70 Q6 330 20 214 Z" fill="#cfeab0" {LINE}/>']
    for x in (90, 200, 310):
        out.append(_fruit_tree(x, 176, 0.72))
    out.append('<path d="M40 236 H360 M40 258 H360" stroke="#d9b48a" stroke-width="5"/>'
               + "".join(f'<path d="M{x} 226 V266" stroke="#c48d55" stroke-width="6" stroke-linecap="round"/>' for x in range(50, 360, 40)))
    for x in (110, 290):
        out.append(_fruit_tree(x, 262, 1.0))
    # basket
    out.append(f'<path d="M150 318 H250 L240 368 H160 Z" fill="#e0b07a" {LINE}/>'
               '<path d="M154 336 H246 M158 352 H242" stroke="#c48d55" stroke-width="4"/>')
    out.append(''.join(f'<circle cx="{x}" cy="{y}" r="15" fill="#ec5b56" {THIN}/>' for x, y in [(170, 312), (198, 304), (226, 312), (184, 292), (212, 290)]))
    out.append(f'<path d="M154 318 Q200 250 246 318" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
               '<path d="M154 318 Q200 250 246 318" fill="none" stroke="#e0b07a" stroke-width="6" stroke-linecap="round"/>')
    out.append(sparkle(60, 60, 0.8) + sparkle(340, 60, 0.8) + f'<circle cx="200" cy="50" r="18" fill="#ffd36b" {THIN}/>')
    return "".join(out)


def mars():
    """火星: a big red-orange planet with craters, a little rover driving on top, stars all around."""
    out = []
    for x, y, s in [(50, 60, 0.7), (350, 70, 0.9), (40, 300, 0.6), (360, 320, 0.7), (90, 170, 0.5), (320, 200, 0.5)]:
        out.append(sparkle(x, y, s * 1.3, "#ffc94a"))
    out.append(f'<circle cx="200" cy="230" r="140" fill="#e8734a" {LINE}/>')
    out.append('<path d="M70 200 Q140 180 200 206 T330 200 M76 270 Q150 250 210 278 T326 270" fill="none" stroke="#d65f3a" stroke-width="12" stroke-linecap="round" opacity=".6"/>')
    for x, y, r in [(130, 170, 22), (250, 250, 30), (170, 300, 16), (290, 180, 14), (110, 260, 12), (220, 150, 10)]:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#c9553a" {THIN}/><path d="M{x - r * 0.6:.0f} {y - r * 0.3:.0f} q{r * 0.6:.0f} -{r * 0.5:.0f} {r * 1.2:.0f} 0" fill="none" stroke="#f29a72" stroke-width="3"/>')
    out.append('<path d="M110 130 Q150 104 196 100" fill="none" stroke="#f9b08a" stroke-width="10" stroke-linecap="round" opacity=".8"/>')
    # rover on top of the planet
    out.append('<g transform="translate(200,94)">'
               f'<rect x="-40" y="-40" width="80" height="28" rx="6" fill="#e9eef4" {LINE}/>'
               f'<rect x="-50" y="-52" width="44" height="12" fill="#5b93d3" {THIN}/>'
               f'<path d="M14 -40 V-64" stroke="{INK}" stroke-width="4"/><circle cx="14" cy="-68" r="8" fill="#e9eef4" {THIN}/>'
               f'<circle cx="26" cy="-28" r="6" fill="#5a4436"/>'
               + "".join(f'<circle cx="{x}" cy="-6" r="10" fill="#4a4550" {THIN}/>' for x in (-30, 0, 30)) +
               '</g>')
    return "".join(out)


def shipping_container():
    """貨櫃: colourful ridged shipping containers stacked at a port, a crane hook lifting one more."""
    out = [f'<path d="M20 344 Q110 330 200 344 T380 344 V372 H20 Z" fill="#8fc3ea" {THIN}/>',
           shadow(200, 340, 170, 8)]

    def box(x, y, w, h, col, dark):
        ribs = "".join(f'<path d="M{x + i} {y + 8} V{y + h - 8}" stroke="{dark}" stroke-width="4"/>' for i in range(14, w - 6, 14))
        return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="{col}" {LINE}/>' + ribs
                + f'<rect x="{x + w - 30}" y="{y + 8}" width="22" height="{h - 16}" fill="{col}" stroke="{dark}" stroke-width="3"/>')

    out.append(box(40, 272, 160, 66, "#ec5b56", "#c9443f"))
    out.append(box(200, 272, 160, 66, "#5b93d3", "#477bb8"))
    out.append(box(70, 206, 160, 66, "#f6c453", "#ddaa36"))
    out.append(box(230, 206, 120, 66, "#7cc36c", "#5ea54f"))
    out.append(box(120, 140, 160, 66, "#f7a23b", "#d98a2a"))
    # hook lifting a container
    out.append(f'<path d="M298 20 V48 M268 50 L298 48 L328 50" fill="none" stroke="{INK}" stroke-width="4"/>')
    out.append(f'<path d="M260 20 H340" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M260 20 H340" stroke="#f6c453" stroke-width="8" stroke-linecap="round"/>')
    out.append(f'<path d="M268 50 L250 74 M328 50 L346 74" stroke="{INK}" stroke-width="4"/>')
    out.append(box(240, 74, 116, 52, "#b9a3e8", "#9a85cc"))
    out.append(sparkle(60, 80, 0.8) + sparkle(160, 60, 0.6, "#8fc3ea"))
    return "".join(out)


def oval():
    """橢圓形: a big flat lying-down oval shape with a happy face."""
    sh = (f'<ellipse cx="200" cy="200" rx="164" ry="104" fill="#b9a3e8" {LINE}/>'
          '<ellipse cx="200" cy="200" rx="146" ry="88" fill="none" stroke="#d8cbf5" stroke-width="5"/>'
          '<path d="M72 170 Q96 122 150 110" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>')
    return (shadow(200, 330, 150, 9) + sh + face(200, 200, 1.2)
            + sparkle(70, 80, 0.9) + sparkle(334, 330, 0.8, "#8fc3ea"))


def museum():
    """博物館: a stone building with columns and steps, a dinosaur skeleton standing inside its big open hall."""
    out = [shadow(200, 364, 175, 9)]
    out.append(f'<rect x="56" y="150" width="288" height="164" fill="#5d6a86" {LINE}/>')
    # dinosaur skeleton inside
    bone = "#fffaf0"
    sk = ('<g transform="translate(200,240)">'
          + _outlined("M-60 30 C-40 0 0 -6 30 0 C50 4 60 -20 62 -56", bone, 7)
          + _outlined("M-60 30 Q-76 50 -78 66", bone, 5)
          + "".join(_outlined(f"M{x} {y} q4 {h} 0 {h + 6}", bone, 4) for x, y, h in [(-34, 14, 18), (-18, 6, 24), (-2, 2, 26), (14, 0, 24)])
          + _outlined("M-26 20 L-32 70 M-10 14 L-4 70 M20 8 L18 70 M34 6 L42 70", bone, 6)
          + f'<path d="M56 -62 Q60 -78 78 -74 Q90 -70 86 -60 Q72 -54 58 -56 Z" fill="{bone}" {THIN}/>'
          '<circle cx="74" cy="-68" r="3" fill="#5d6a86"/>'
          '</g>')
    out.append(sk)
    for x in (66, 108, 292, 334):
        out.append(f'<rect x="{x - 14}" y="152" width="28" height="160" fill="#f3ead9" {LINE}/>'
                   f'<path d="M{x - 4} 160 V304 M{x + 6} 160 V304" stroke="#ddd0ba" stroke-width="3"/>')
    out.append(f'<path d="M36 126 L200 50 L364 126 Z" fill="#f3ead9" {LINE}/>'
               f'<circle cx="200" cy="100" r="16" fill="#f6c453" {THIN}/>')
    out.append(f'<rect x="40" y="126" width="320" height="26" fill="#e9dcc4" {LINE}/>')
    out.append(f'<rect x="40" y="312" width="320" height="18" fill="#e9dcc4" {LINE}/>'
               f'<rect x="26" y="330" width="348" height="18" fill="#ddd0ba" {LINE}/>'
               f'<rect x="12" y="348" width="376" height="16" fill="#e9dcc4" {LINE}/>')
    return "".join(out)


def _hands_over_eyes(cx, cy, s):
    out = []
    for side in (-1, 1):
        x = cx + side * 24 * s
        g = [f'<g transform="translate({x:.1f},{cy:.1f}) rotate({side * 10}) scale({s})">']
        for i in range(4):
            fx = (i - 1.5) * 11
            h = 36 - abs(i - 1.5) * 5
            g.append(f'<rect x="{fx - 5.5:.1f}" y="{-6 - h:.1f}" width="11" height="{h + 10:.1f}" rx="5.5" fill="{SKIN}" {THIN}/>')
        g.append(f'<rect x="-25" y="-12" width="50" height="40" rx="16" fill="{SKIN}" {THIN}/>')
        g.append('</g>')
        out.append("".join(g))
    return "".join(out)


def hide_and_seek():
    """捉迷藏: a child covering their eyes by a tree, while friends peek out from behind the tree and a bush."""
    out = [f'<path d="M20 330 Q200 300 380 330 V368 Q200 380 20 368 Z" fill="#cfeab0" {THIN}/>']
    # friend behind the tree
    out.append(_kid(64, 214, 0.5, hair="#8a5a3c"))
    out.append(f'<ellipse cx="96" cy="240" rx="11" ry="10" fill="{SKIN}" {THIN}/>')
    out.append(f'<path d="M86 136 C92 200 90 300 80 352 H150 C140 300 138 200 142 136 Z" fill="#b07a48" {LINE}/>')
    out.append(f'<ellipse cx="96" cy="240" rx="11" ry="10" fill="{SKIN}" {THIN}/>')
    out.append(f'<path d="M30 110 C10 60 60 20 110 34 C150 10 210 30 206 80 C230 110 200 150 160 140 C130 160 90 156 70 140 C40 146 22 130 30 110 Z" fill="#8fd07d" {LINE}/>')
    # the seeker, hands over eyes
    out.append(f'<path d="M150 290 Q150 262 186 258 H214 Q250 262 250 290 V340 H150 Z" fill="#f6c453" {LINE}/>')
    for x in (182, 218):
        out.append(f'<path d="M{x - 16} 368 Q{x - 16} 344 {x} 344 Q{x + 16} 344 {x + 16} 368 Z" fill="#5b93d3" {THIN}/>')
    out.append(f'<rect x="150" y="326" width="100" height="26" rx="6" fill="#5b93d3" {THIN}/>')
    out.append(_outlined("M160 272 Q150 244 172 222", SKIN, 16) + _outlined("M240 272 Q250 244 228 222", SKIN, 16))
    out.append(_kid(200, 200, 0.75, eyes=False))
    out.append(f'<path d="M193 222 q7 7 14 0" fill="none" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>')
    out.append(_hands_over_eyes(200, 206, 0.92))
    # friend in the bush
    out.append(_kid(318, 270, 0.48, hair="#3f2c22", girl=True))
    out.append(f'<path d="M250 362 C230 340 240 300 270 302 C276 284 300 284 310 296 C326 280 356 288 356 310 C380 314 382 348 364 362 Z" fill="#7cc36c" {LINE}/>')
    out.append('<path d="M276 330 q10 -8 20 0 M322 322 q10 -8 20 0" fill="none" stroke="#5ea54f" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<ellipse cx="296" cy="300" rx="9" ry="8" fill="{SKIN}" {THIN}/>')
    out.append(sparkle(250, 80, 0.8) + sparkle(352, 150, 0.7, "#f48f9b"))
    return "".join(out)


def jasmine():
    """茉莉花: a sprig of small white star-shaped jasmine flowers with buds and shiny green leaves."""
    out = [_outlined("M70 360 C120 300 170 240 230 120", "#6aa04e", 6),
           _outlined("M150 260 C200 250 250 260 300 230", "#6aa04e", 5),
           _outlined("M120 300 C90 250 80 210 90 160", "#6aa04e", 5)]
    for x, y, a in [(110, 320, -30), (170, 230, 40), (250, 250, -20), (90, 220, 70), (200, 180, -50), (280, 210, 20)]:
        out.append(f'<path transform="translate({x},{y}) rotate({a})" d="M0 0 C14 -20 46 -22 62 0 C46 22 14 20 0 0 Z" fill="#7cc36c" {THIN}/>'
                   f'<path transform="translate({x},{y}) rotate({a})" d="M6 0 H54" stroke="#5ea54f" stroke-width="3"/>')

    def flower(cx, cy, s, rot):
        petals = "".join(f'<path transform="translate({cx},{cy}) rotate({rot + a}) scale({s})" d="M0 -6 C-14 -20 -12 -42 0 -48 C12 -42 14 -20 0 -6 Z" fill="#ffffff" {THIN}/>'
                         for a in range(0, 360, 60))
        return petals + f'<circle cx="{cx}" cy="{cy}" r="{9 * s:.1f}" fill="#ffe7a0" {THIN}/>'

    for cx, cy, s, r in [(232, 110, 1.0, 0), (300, 160, 0.9, 20), (160, 150, 0.85, 10), (92, 150, 0.8, 30), (318, 236, 0.8, 0), (200, 300, 0.75, 15)]:
        out.append(flower(cx, cy, s, r))
    for x, y, a in [(270, 70, 30), (130, 100, -20), (340, 110, 40)]:
        out.append(f'<path transform="translate({x},{y}) rotate({a})" d="M0 18 C-12 6 -10 -14 0 -22 C10 -14 12 6 0 18 Z" fill="#fff4f6" {THIN}/>')
    out.append(sparkle(60, 70, 0.8) + sparkle(350, 330, 0.7, "#a9dcc8"))
    return shadow(200, 368, 120, 7) + "".join(out)


def tablecloth():
    """桌布: a red-and-white checked cloth spread over a table, its corners hanging down in points."""
    pat = ('<defs><pattern id="ging" width="36" height="36" patternUnits="userSpaceOnUse">'
           '<rect width="36" height="36" fill="#ffffff"/><rect width="18" height="36" fill="#f5a3a0" opacity=".75"/>'
           '<rect width="36" height="18" fill="#f5a3a0" opacity=".75"/><rect width="18" height="18" fill="#e8504a"/></pattern></defs>')
    out = [pat, shadow(200, 368, 150, 8)]
    for x in (84, 316):
        out.append(f'<rect x="{x - 9}" y="290" width="18" height="74" rx="4" fill="#c48d55" {THIN}/>')
    top = "M84 130 H316 L370 200 H30 Z"
    drape = "M30 200 L22 318 Q110 286 200 300 Q290 286 378 318 L370 200 Z"
    out.append(f'<path d="{drape}" fill="url(#ging)" {LINE}/>')
    out.append('<path d="M110 206 Q104 256 110 296 M200 206 V298 M290 206 Q296 256 290 296" fill="none" stroke="#b8433f" stroke-width="3" opacity=".35"/>')
    out.append(f'<path d="{top}" fill="url(#ging)" {LINE}/>')
    out.append(f'<path d="M30 200 H370" {THIN} fill="none"/>')
    out.append(''.join(f'<path d="M{x} 318 l-6 12 l12 0 z" fill="#fffaf0" {THIN}/>' for x in (22, 378)))
    # small vase of flowers
    out.append(f'<path d="M186 166 Q178 140 190 126 H210 Q222 140 214 166 Z" fill="#8fc3ea" {LINE}/>'
               f'<path d="M200 126 V96 M200 120 L184 100 M200 120 L218 102" stroke="#6aa04e" stroke-width="4" stroke-linecap="round"/>'
               f'<circle cx="200" cy="90" r="11" fill="#f6c453" {THIN}/><circle cx="182" cy="98" r="9" fill="#f9b7c6" {THIN}/><circle cx="220" cy="100" r="9" fill="#f9b7c6" {THIN}/>')
    out.append(sparkle(60, 80, 0.8) + sparkle(346, 80, 0.7, "#f48f9b"))
    return "".join(out)


def file_tool():
    """銼刀: a metal file with a rough cross-hatched face and a red handle, rasping the edge of a wooden block."""
    out = [shadow(200, 360, 160, 9)]
    out.append(f'<path d="M30 270 L230 270 L230 346 L30 346 Z" fill="#e0b07a" {LINE}/>'
               f'<path d="M30 270 L60 248 H256 L230 270 Z" fill="#f0c995" {LINE}/>'
               f'<path d="M230 270 L256 248 V322 L230 346 Z" fill="#c48d55" {LINE}/>'
               '<path d="M50 296 Q120 288 200 300 M60 322 Q130 314 210 326" fill="none" stroke="#c48d55" stroke-width="4" stroke-linecap="round"/>')
    out.append(''.join(f'<path d="M{x} {y} q4 -6 8 0 q-4 5 -8 0z" fill="#f0c995" stroke="{INK}" stroke-width="2"/>' for x, y in [(120, 236), (150, 226), (100, 224), (176, 240), (136, 212)]))
    out.append('<g transform="translate(220,170) rotate(-32)">')
    out.append(f'<path d="M-120 -16 H70 V16 H-120 Q-140 0 -120 -16 Z" fill="#b9c2cc" {LINE}/>')
    hatch = "".join(f'<path d="M{x} -12 L{x + 10} 12 M{x + 10} -12 L{x} 12" stroke="#8a939e" stroke-width="2.4"/>' for x in range(-116, 64, 10))
    out.append(hatch)
    out.append('<path d="M-110 -9 H60" stroke="#e8edf2" stroke-width="4" stroke-linecap="round" opacity=".8"/>')
    out.append(f'<path d="M70 -8 H92 V8 H70 Z" fill="#9aa3ae" {THIN}/>')
    out.append(f'<rect x="90" y="-20" width="92" height="40" rx="18" fill="#ec5b56" {LINE}/>'
               '<path d="M104 -8 H168" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>'
               f'<rect x="88" y="-22" width="12" height="44" rx="4" fill="#cfd8e0" {THIN}/>')
    out.append('</g>')
    out.append('<path d="M70 210 l-12 -10 M84 196 l-6 -16 M52 232 l-18 -4" stroke="#c9b8a6" stroke-width="4" stroke-linecap="round"/>')
    out.append(sparkle(340, 90, 0.8) + sparkle(330, 330, 0.6, "#ffd36b"))
    return "".join(out)


def bedroom():
    """臥室: a cosy room with a bed, a bedside lamp, a night window with curtains and a rug."""
    out = [f'<path d="M30 40 H370 V270 H30 Z" fill="#fbe2d0" {LINE}/>',
           f'<path d="M30 270 H370 L388 372 H12 Z" fill="#e8c9a0" {LINE}/>',
           '<path d="M70 300 H330 M50 336 H350" stroke="#d9b48a" stroke-width="3"/>']
    # window
    out.append(f'<rect x="58" y="74" width="104" height="104" rx="6" fill="#4c5d8c" {LINE}/>'
               f'<path d="M110 74 V178 M58 126 H162" stroke="{INK}" stroke-width="5"/>'
               '<path d="M134 92 a16 16 0 1 0 14 22 a12 12 0 1 1 -14 -22 Z" fill="#ffe08a"/>'
               + sparkle(80, 98, 0.4, "#ffe08a") + sparkle(84, 152, 0.35, "#ffe08a"))
    out.append(f'<path d="M48 66 Q64 130 54 196 H76 Q70 130 82 66 Z M172 66 Q156 130 166 196 H144 Q150 130 138 66 Z" fill="#f7a6c0" {THIN}/>'
               f'<rect x="40" y="60" width="140" height="10" rx="5" fill="#c48d55" {THIN}/>')
    # bedside table and lamp
    out.append(f'<rect x="62" y="228" width="74" height="70" rx="6" fill="#e0b07a" {LINE}/>'
               '<path d="M72 262 H126" stroke="#c48d55" stroke-width="4"/>'
               f'<circle cx="99" cy="280" r="4" fill="{INK}"/>'
               f'<path d="M99 228 V200" stroke="{INK}" stroke-width="5"/>'
               f'<path d="M76 204 L86 168 H112 L122 204 Z" fill="#ffe08a" {LINE}/>'
               f'<rect x="86" y="222" width="26" height="8" rx="3" fill="#c48d55" {THIN}/>')
    # bed
    out.append(f'<path d="M190 268 V140 Q190 124 206 124 H340 Q356 124 356 140 V268 Z" fill="#c48d55" {LINE}/>'
               f'<path d="M206 136 H340 V200 H206 Z" fill="#e0b07a" {THIN}/>')
    out.append(f'<path d="M170 230 H372 L384 330 H158 Z" fill="#ffffff" {LINE}/>')
    out.append(f'<rect x="208" y="196" width="128" height="46" rx="20" fill="#fffaf0" {LINE}/>')
    out.append(f'<path d="M168 252 H374 L386 334 H156 Z" fill="#8fc3ea" {LINE}/>'
               '<path d="M168 266 H374" stroke="#fff" stroke-width="6" opacity=".7"/>'
               + "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#fff" opacity=".8"/>' for x, y in [(200, 296), (250, 312), (300, 292), (346, 314), (226, 322)]))
    out.append(f'<rect x="160" y="332" width="14" height="30" fill="#c48d55" {THIN}/><rect x="370" y="332" width="14" height="30" fill="#c48d55" {THIN}/>')
    out.append(f'<ellipse cx="100" cy="340" rx="66" ry="18" fill="#f9b7c6" {THIN}/>')
    return "".join(out)


# ---------- ㄜ ----------

def diabolo():
    """扯鈴: a child holding two sticks up high, a two-cupped diabolo spinning on the string between them."""
    out = [shadow(200, 372, 90, 7)]
    out.append(f'<path d="M130 372 Q130 320 180 314 H220 Q270 320 270 372 Z" fill="#8fc3ea" {LINE}/>')
    out.append(_outlined("M146 340 Q114 300 112 252", SKIN, 16) + _outlined("M254 340 Q286 300 288 252", SKIN, 16))
    out.append(_kid(200, 268, 0.62, mouth="open"))
    out.append(_outlined("M112 252 L64 104", "#e8504a", 8) + _outlined("M288 252 L336 104", "#e8504a", 8))
    out.append(f'<circle cx="112" cy="252" r="12" fill="{SKIN}" {THIN}/><circle cx="288" cy="252" r="12" fill="{SKIN}" {THIN}/>')
    out.append(f'<path d="M64 104 Q140 176 200 182 Q260 176 336 104" fill="none" stroke="#f6f0e6" stroke-width="3"/>'
               f'<path d="M64 104 Q140 176 200 182 Q260 176 336 104" fill="none" stroke="{INK}" stroke-width="1.5" stroke-dasharray="1 0"/>')
    # diabolo
    out.append(f'<path d="M196 170 L144 124 Q128 148 144 216 Z" fill="#5b93d3" {LINE}/>'
               f'<ellipse cx="140" cy="170" rx="16" ry="48" fill="#8fc3ea" {LINE}/>'
               f'<path d="M204 170 L256 124 Q272 148 256 216 Z" fill="#5b93d3" {LINE}/>'
               f'<ellipse cx="260" cy="170" rx="16" ry="48" fill="#8fc3ea" {LINE}/>'
               f'<rect x="188" y="162" width="24" height="16" rx="6" fill="#f6c453" {THIN}/>'
               '<path d="M166 146 L186 162 M234 146 L214 162" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
    out.append('<path d="M110 110 A100 70 0 0 1 200 92 M290 110 A100 70 0 0 0 200 92 M120 236 A90 60 0 0 0 200 250" fill="none" stroke="#c9b8a6" stroke-width="4" stroke-linecap="round" stroke-dasharray="14 10"/>')
    out.append(sparkle(200, 60, 0.8) + sparkle(352, 220, 0.7, "#8fc3ea"))
    return "".join(out)


def forehead():
    """額頭: a big friendly face with the hair pulled back, a gold star sticker in the middle of the forehead and a finger pointing to it."""
    out = [shadow(200, 372, 120, 8)]
    out.append(f'<ellipse cx="88" cy="230" rx="18" ry="26" fill="{SKIN}" {LINE}/><ellipse cx="312" cy="230" rx="18" ry="26" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M186 320 H214 V368 H186 Z" fill="{SKIN}" {LINE}/>')
    out.append(f'<ellipse cx="200" cy="214" rx="114" ry="130" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M86 196 C76 120 120 72 200 76 C280 72 324 120 314 196 C306 140 290 112 270 100 C250 92 150 92 130 100 C110 112 94 140 86 196 Z" fill="{HAIR}" {LINE}/>')
    out.append('<ellipse cx="200" cy="150" rx="78" ry="42" fill="#fff3b0" opacity=".85"/>')
    out.append(f'<path d="M200 118 l10 21 l23 3 l-17 16 l5 23 l-21 -12 l-21 12 l5 -23 l-17 -16 l23 -3 z" fill="#ffd36b" {THIN}/>')
    out.append('<path d="M194 134 l4 -6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
    out.append(f'<path d="M150 200 q14 -8 28 0 M222 200 q14 -8 28 0" fill="none" stroke="{HAIR}" stroke-width="5" stroke-linecap="round"/>')
    out.append(face(200, 236, 1.15, mouth="smile", eye_gap=36))
    # pointing hand
    out.append(_outlined("M400 40 L330 86", "#8fc3ea", 30))
    out.append(_outlined("M300 108 L262 126", SKIN, 13))
    out.append(f'<circle cx="318" cy="100" r="25" fill="{SKIN}" {LINE}/>')
    out.append('<path d="M306 116 q8 6 18 2 M300 104 q4 6 10 6" fill="none" stroke="#e8bf9a" stroke-width="3.5" stroke-linecap="round"/>')
    out.append(sparkle(60, 70, 0.8) + sparkle(250, 50, 0.6, "#f48f9b"))
    return "".join(out)


def fried_egg():
    """荷包蛋: one big sunny-side-up egg with a crispy golden edge and a round yolk, on a plate."""
    out = [shadow(200, 352, 170, 10)]
    out.append(f'<ellipse cx="200" cy="230" rx="176" ry="118" fill="#ffffff" {LINE}/>'
               '<ellipse cx="200" cy="230" rx="150" ry="96" fill="none" stroke="#bcd7f5" stroke-width="6"/>')
    white = ('M70 220 C60 160 120 120 180 132 C220 104 300 116 316 168 C346 196 330 262 290 270 C270 318 180 320 150 296 '
             'C100 306 60 270 70 220 Z')
    out.append(f'<path d="{white}" fill="#e7b96a" {LINE}/>')
    out.append('<path d="M80 220 C74 168 126 136 182 146 C222 120 294 130 304 174 C330 200 318 254 282 258 C264 302 184 304 156 284 '
               'C108 292 76 262 80 220 Z" fill="#fffdf6"/>')
    out.append(f'<circle cx="206" cy="208" r="56" fill="#ffb02e" {LINE}/>')
    out.append('<path d="M172 186 q10 -20 32 -24" fill="none" stroke="#ffe08a" stroke-width="8" stroke-linecap="round"/>')
    out.append(face(206, 212, 0.85))
    out.append('<path d="M110 240 q20 10 40 4 M250 266 q16 4 30 -6" fill="none" stroke="#f0e6d0" stroke-width="5" stroke-linecap="round"/>')
    out.append(sparkle(60, 70, 0.9) + sparkle(344, 80, 0.7, "#ffd36b"))
    return "".join(out)


def crane_bird():
    """鶴: a red-crowned crane standing on one leg, white body, black neck and black tail plumes."""
    out = [f'<ellipse cx="214" cy="356" rx="110" ry="14" fill="#bfe3fb" {THIN}/>',
           '<path d="M150 356 q14 -30 6 -56 M170 356 q4 -20 16 -38 M270 356 q-4 -26 8 -44" fill="none" stroke="#6aa04e" stroke-width="5" stroke-linecap="round"/>']
    out.append(f'<path d="M222 236 L218 300 L208 352" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
               '<path d="M222 236 L218 300 L208 352" fill="none" stroke="#8a8f99" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(f'<path d="M190 352 H232" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="M238 236 L262 280 L236 300" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
               '<path d="M238 236 L262 280 L236 300" fill="none" stroke="#8a8f99" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append(f'<path d="M258 186 C300 186 340 210 356 250 C330 246 320 236 312 244 C300 236 286 232 276 240 Z" fill="#3a3540" {LINE}/>')
    out.append(f'<path d="M140 176 C150 140 200 134 250 146 C300 160 320 200 300 228 C276 252 200 254 170 236 C146 222 134 200 140 176 Z" fill="#ffffff" {LINE}/>')
    out.append('<path d="M180 170 C210 160 250 166 280 190" fill="none" stroke="#e6edf2" stroke-width="8" stroke-linecap="round"/>')
    out.append(f'<path d="M158 166 C130 140 126 104 132 80 L150 80 C150 110 156 136 180 156 Z" fill="#3a3540" {LINE}/>')
    out.append(f'<ellipse cx="140" cy="72" rx="26" ry="22" fill="#3a3540" {LINE}/>')
    out.append(f'<path d="M150 62 C156 70 160 84 152 96 L140 92 C146 84 146 72 140 66 Z" fill="#ffffff"/>')
    out.append(f'<path d="M126 52 Q140 40 156 54 Q142 60 126 52 Z" fill="#e8504a" {THIN}/>')
    out.append(f'<path d="M118 70 L50 86 L118 80 Z" fill="#c9b47a" {THIN}/>')
    out.append(f'<circle cx="132" cy="68" r="4.5" fill="#fff"/><circle cx="132" cy="68" r="2.5" fill="{EYE}"/>')
    out.append(sparkle(340, 80, 0.8) + sparkle(60, 200, 0.7, "#8fc3ea"))
    return shadow(214, 360, 100, 6) + "".join(out)


def trash_can():
    """垃圾桶: a green pedal bin with its lid popped open, crumpled paper and a banana peel inside, a paper ball on the floor."""
    out = [shadow(200, 362, 130, 10)]
    out.append(f'<path d="M150 122 C140 96 170 86 184 104 C196 80 230 90 222 116 Z" fill="#ffffff" {THIN}/>')
    out.append(f'<path d="M196 122 C208 80 250 74 262 96 C254 106 240 108 236 124 Z" fill="#ffe08a" {THIN}/>'
               f'<path d="M248 92 L270 64" stroke="#8a6a55" stroke-width="5" stroke-linecap="round"/>')
    out.append(f'<path d="M226 124 C230 100 262 104 262 126 Z" fill="#f2eee6" {THIN}/>')
    out.append(f'<path d="M110 130 H290 L272 352 H128 Z" fill="#7cc36c" {LINE}/>')
    out.append('<path d="M146 160 L156 330 M200 160 V330 M254 160 L244 330" stroke="#5ea54f" stroke-width="6" stroke-linecap="round"/>')
    out.append('<path d="M124 150 L136 300" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>')
    out.append(f'<rect x="102" y="118" width="196" height="20" rx="8" fill="#5ea54f" {LINE}/>')
    out.append('<g transform="rotate(-38 108 122)">'
               f'<path d="M106 122 Q106 92 140 88 H258 Q292 92 292 122 Z" fill="#8fd07d" {LINE}/>'
               f'<rect x="180" y="76" width="40" height="14" rx="6" fill="#5ea54f" {THIN}/></g>')
    out.append(f'<rect x="168" y="344" width="64" height="18" rx="6" fill="#5f6475" {THIN}/>')
    out.append(f'<path d="M296 346 C284 330 300 312 316 318 C332 306 352 322 344 338 C354 352 330 366 314 358 C300 366 286 358 296 346 Z" fill="#ffffff" {THIN}/>'
               '<path d="M306 336 l12 6 M322 326 l6 14" stroke="#c9b8a6" stroke-width="3" stroke-linecap="round"/>')
    out.append('<path d="M100 70 q-6 -10 4 -18 M70 96 q-12 -4 -10 -16" fill="none" stroke="#c9b8a6" stroke-width="4" stroke-linecap="round"/>')
    return "".join(out)


def garage():
    """車庫: a little garage with its roll-up door half open, a car's front peeking out from inside."""
    out = [f'<path d="M60 350 L20 376 H380 L340 350 Z" fill="#d9d2c8" {THIN}/>', shadow(200, 352, 170, 6)]
    out.append(f'<rect x="44" y="124" width="312" height="228" fill="#f3ead9" {LINE}/>')
    out.append(f'<path d="M24 136 L200 46 L376 136 Z" fill="#ec8a5a" {LINE}/>'
               '<path d="M70 120 L200 60 M330 120 L200 60" stroke="#f7a97a" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<circle cx="200" cy="104" r="16" fill="#bfe6fb" {THIN}/>')
    out.append(f'<rect x="84" y="166" width="232" height="186" fill="#4a4550" {LINE}/>')
    # car inside
    out.append(f'<path d="M110 352 V300 Q110 282 128 278 L150 250 H250 L272 278 Q290 282 290 300 V352 Z" fill="#ec5b56" {LINE}/>'
               f'<path d="M160 258 H240 L256 280 H144 Z" fill="#bfe6fb" {THIN}/>'
               f'<circle cx="134" cy="306" r="13" fill="#ffe08a" {THIN}/><circle cx="266" cy="306" r="13" fill="#ffe08a" {THIN}/>'
               f'<rect x="166" y="298" width="68" height="22" rx="5" fill="#d8453f" {THIN}/>'
               '<path d="M176 304 V314 M188 304 V314 M200 304 V314 M212 304 V314 M224 304 V314" stroke="#a83a35" stroke-width="3"/>'
               f'<rect x="112" y="330" width="176" height="14" rx="5" fill="#cfd8e0" {THIN}/>')
    # roll-up door
    out.append(f'<rect x="84" y="166" width="232" height="88" fill="#cfd8e0" {LINE}/>')
    out.append(''.join(f'<path d="M86 {y} H314" stroke="#a7adb9" stroke-width="3"/>' for y in range(180, 254, 14)))
    out.append(f'<rect x="180" y="242" width="40" height="10" rx="4" fill="#5f6475" {THIN}/>')
    out.append(f'<rect x="76" y="156" width="248" height="14" rx="5" fill="#a7adb9" {THIN}/>')
    out.append(sparkle(60, 70, 0.8) + sparkle(346, 70, 0.7, "#8fc3ea"))
    return "".join(out)


def kimono():
    """和服: a girl in a pink flower-print kimono with wide sleeves and a red obi sash, hair in a bun with a flower pin."""
    out = [shadow(200, 372, 90, 8)]
    pink, dk = "#f7a6c0", "#e98aa8"
    # geta
    for x in (180, 220):
        out.append(f'<rect x="{x - 16}" y="352" width="32" height="10" rx="3" fill="#c48d55" {THIN}/>'
                   f'<path d="M{x - 10} 352 Q{x} 336 {x + 10} 352" fill="#fffaf0" {THIN}/>')
    # sleeves
    out.append(f'<path d="M146 200 L78 230 Q66 236 70 250 V318 Q72 330 86 330 H144 Z" fill="{pink}" {LINE}/>'
               f'<path d="M254 200 L322 230 Q334 236 330 250 V318 Q328 330 314 330 H256 Z" fill="{pink}" {LINE}/>')
    out.append(f'<path d="M150 196 Q200 186 250 196 L262 352 H138 Z" fill="{pink}" {LINE}/>')
    out.append(f'<path d="M180 196 L222 300 L236 352" fill="none" stroke="{dk}" stroke-width="4"/>')
    out.append(f'<path d="M176 194 L200 236 L224 194" fill="#fffaf0" {THIN}/><path d="M184 194 L200 222 L216 194" fill="none" stroke="#ec5b56" stroke-width="4"/>')
    for x, y, s in [(110, 300, 0.8), (296, 290, 0.8), (170, 320, 0.7), (240, 330, 0.6), (96, 256, 0.6), (306, 248, 0.6)]:
        out.append("".join(f'<circle cx="{x + 7 * s * math.cos(math.radians(a)):.1f}" cy="{y + 7 * s * math.sin(math.radians(a)):.1f}" r="{6 * s:.1f}" fill="#fff4f6"/>' for a in range(0, 360, 72))
                   + f'<circle cx="{x}" cy="{y}" r="{3.5 * s:.1f}" fill="#ffd36b"/>')
    out.append(f'<rect x="144" y="236" width="112" height="44" rx="4" fill="#e8504a" {LINE}/>'
               '<path d="M146 258 H254" stroke="#ffd36b" stroke-width="5"/>'
               f'<path d="M200 258 l-18 -12 v24 z M200 258 l18 -12 v24 z" fill="#ffd36b" {THIN}/>')
    # hands
    out.append(f'<circle cx="150" cy="300" r="12" fill="{SKIN}" {THIN}/><circle cx="250" cy="300" r="12" fill="{SKIN}" {THIN}/>')
    # head with bun
    out.append(f'<circle cx="200" cy="58" r="30" fill="#2f2a2a" {LINE}/>')
    out.append(f'<rect x="186" y="170" width="28" height="26" rx="8" fill="{SKIN}" {THIN}/>')
    out.append(f'<ellipse cx="200" cy="122" rx="62" ry="60" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M138 132 C128 76 166 58 200 60 C236 58 274 76 262 132 C256 110 240 98 220 96 C200 104 172 104 156 96 C146 104 140 116 138 132 Z" fill="#2f2a2a" {LINE}/>')
    out.append(face(200, 134, 0.85, eye_gap=21))
    out.append("".join(f'<circle cx="{244 + 10 * math.cos(math.radians(a)):.1f}" cy="{66 + 10 * math.sin(math.radians(a)):.1f}" r="9" fill="#f9b7c6" {THIN}/>' for a in range(0, 360, 72))
               + f'<circle cx="244" cy="66" r="6" fill="#ffd36b"/>'
               '<path d="M236 80 l-6 24 M246 82 l2 22" stroke="#ec5b56" stroke-width="3" stroke-linecap="round"/>')
    out.append(sparkle(60, 80, 0.8, "#f48f9b") + sparkle(344, 110, 0.7))
    return "".join(out)


def attic():
    """閣樓: a cut-open house showing the small room under its sloping roof, with boxes, a round window and a ladder up from below."""
    out = [shadow(200, 368, 170, 7)]
    out.append(f'<rect x="56" y="196" width="288" height="168" fill="#fbe2d0" {LINE}/>')
    out.append(f'<rect x="90" y="250" width="70" height="60" rx="4" fill="#bfe6fb" {THIN}/><path d="M125 250 V310 M90 280 H160" stroke="{INK}" stroke-width="3"/>')
    out.append(f'<rect x="250" y="290" width="70" height="74" fill="#e0b07a" {THIN}/>')
    # attic interior
    out.append(f'<path d="M60 196 L200 72 L340 196 Z" fill="#fff0c8" {LINE}/>')
    out.append('<path d="M110 152 L200 72 L290 152" fill="none" stroke="#f0d8a0" stroke-width="5"/>')
    out.append('<path d="M200 72 V120" stroke="#c48d55" stroke-width="5"/>'
               '<circle cx="200" cy="128" r="9" fill="#ffe08a" stroke="#8a6a55" stroke-width="3"/>'
               '<circle cx="200" cy="128" r="30" fill="#ffe08a" opacity=".35"/>')
    out.append(f'<circle cx="200" cy="96" r="0" fill="none"/>')
    out.append(f'<rect x="96" y="160" width="46" height="36" rx="3" fill="#e0b07a" {THIN}/><path d="M96 172 H142 M119 160 V172" stroke="#c48d55" stroke-width="3"/>'
               f'<rect x="108" y="132" width="34" height="28" rx="3" fill="#f0c995" {THIN}/>'
               f'<rect x="250" y="166" width="40" height="30" rx="3" fill="#e0b07a" {THIN}/><path d="M250 176 H290" stroke="#c48d55" stroke-width="3"/>')
    out.append(f'<circle cx="168" cy="178" r="12" fill="#c48d55" {THIN}/><circle cx="168" cy="160" r="10" fill="#c48d55" {THIN}/>'
               '<circle cx="160" cy="152" r="4" fill="#c48d55"/><circle cx="176" cy="152" r="4" fill="#c48d55"/>')
    # round window in the gable
    out.append(f'<circle cx="236" cy="140" r="18" fill="#bfe6fb" {THIN}/><path d="M236 122 V158 M218 140 H254" stroke="{INK}" stroke-width="3"/>')
    out.append(f'<rect x="56" y="194" width="288" height="10" fill="#c48d55" {THIN}/>')
    # ladder through the hatch
    out.append(f'<rect x="190" y="194" width="50" height="10" fill="#5a4436"/>')
    out.append(f'<path d="M194 186 L182 364 M236 186 L248 364" stroke="#b07a48" stroke-width="8" stroke-linecap="round"/>'
               + "".join(f'<path d="M{193 - (y - 186) * 0.067:.1f} {y} H{237 + (y - 186) * 0.067:.1f}" stroke="#b07a48" stroke-width="6" stroke-linecap="round"/>' for y in range(220, 360, 34)))
    # roof
    out.append(f'<path d="M30 206 L200 52 L370 206" fill="none" stroke="{INK}" stroke-width="30" stroke-linejoin="round" stroke-linecap="round"/>'
               '<path d="M30 206 L200 52 L370 206" fill="none" stroke="#ec8a5a" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/>')
    out.append(f'<rect x="282" y="66" width="30" height="60" fill="#d8746a" {LINE}/>')
    out.append(sparkle(60, 80, 0.8) + sparkle(350, 280, 0.7, "#ffd36b"))
    return "".join(out)


def choir():
    """合唱團: two rows of children in matching blue robes with white collars, singing together from red folders."""
    out = [shadow(200, 372, 170, 7)]
    robe, col = "#6f8fd6", "#ffffff"

    def singer(x, y, s, hair, girl):
        g = [f'<path d="M{x - 52 * s} {y + 170 * s} Q{x - 54 * s} {y + 70 * s} {x - 20 * s} {y + 56 * s} H{x + 20 * s} '
             f'Q{x + 54 * s} {y + 70 * s} {x + 52 * s} {y + 170 * s} Z" fill="{robe}" {LINE}/>',
             f'<path d="M{x - 26 * s} {y + 56 * s} Q{x} {y + 92 * s} {x + 26 * s} {y + 56 * s} Z" fill="{col}" {THIN}/>',
             _kid(x, y, s * 0.82, hair=hair, girl=girl, mouth="open")]
        return "".join(g)

    for x, h, gl in [(110, "#3f2c22", True), (200, "#5a3d2e", False), (290, "#8a5a3c", True)]:
        out.append(singer(x, 100, 0.78, h, gl))
    for x, h, gl in [(70, "#5a3d2e", False), (155, "#3f2c22", True), (245, "#8a5a3c", False), (330, "#3f2c22", True)]:
        out.append(singer(x, 220, 0.8, h, gl))
        out.append(f'<path d="M{x - 30} 288 L{x} 296 L{x + 30} 288 L{x + 30} 322 L{x} 330 L{x - 30} 322 Z" fill="#e8504a" {THIN}/>'
                   f'<path d="M{x} 296 V330" stroke="{INK}" stroke-width="2.5"/>'
                   f'<circle cx="{x - 30}" cy="308" r="8" fill="{SKIN}" {THIN}/><circle cx="{x + 30}" cy="308" r="8" fill="{SKIN}" {THIN}/>')
    out.append(_note(40, 70, 0.9, "#f7b3c6") + _note(360, 60, 0.9, "#ffd36b") + _note(370, 170, 0.7, "#a9dcc8") + _note(34, 170, 0.7))
    return "".join(out)


def train_ticket():
    """車票: a small orange train ticket with a train symbol, a from-to arrow, made-up print lines and a punched hole."""
    out = [shadow(200, 320, 160, 10)]
    out.append('<g transform="rotate(-8 200 200)">')
    out.append(f'<path d="M40 110 H360 V290 H40 Z" fill="#ffd9a0" {LINE}/>')
    out.append(f'<path d="M290 112 V288" stroke="{INK}" stroke-width="3" stroke-dasharray="8 8"/>')
    # train symbol
    out.append(f'<rect x="64" y="138" width="78" height="62" rx="14" fill="#5b93d3" {THIN}/>'
               f'<rect x="76" y="150" width="54" height="22" rx="4" fill="#e9f5fc" {THIN}/>'
               '<circle cx="82" cy="186" r="5" fill="#ffe08a"/><circle cx="124" cy="186" r="5" fill="#ffe08a"/>'
               f'<path d="M78 200 L68 214 M128 200 L138 214" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
    # from -> to
    out.append(f'<circle cx="166" cy="168" r="10" fill="#e8504a" {THIN}/><circle cx="266" cy="168" r="10" fill="#7cc36c" {THIN}/>'
               f'<path d="M180 168 H244" stroke="{INK}" stroke-width="5" stroke-linecap="round"/><path d="M236 158 L250 168 L236 178" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')
    out.append('<path d="M64 236 h70 M156 236 h110 M64 262 h120 M200 262 h66" stroke="#c48d55" stroke-width="7" stroke-linecap="round"/>')
    out.append('<path d="M310 140 h30 M310 160 h22 M310 230 h30 M310 250 h18" stroke="#c48d55" stroke-width="6" stroke-linecap="round"/>')
    out.append(f'<circle cx="324" cy="196" r="13" fill="#fdf3e4" {THIN}/>')
    out.append('</g>')
    out.append(sparkle(70, 80, 0.8) + sparkle(340, 340, 0.7, "#8fc3ea"))
    return "".join(out)


def train_station():
    """車站: a train platform under a canopy roof, with a hanging clock, a sign board, a bench, rails and people waiting."""
    out = []
    out.append(f'<rect x="20" y="300" width="360" height="22" fill="#a7adb9" {THIN}/>'
               f'<rect x="20" y="322" width="360" height="40" fill="#d9d2c8" {THIN}/>'
               '<path d="M20 340 H380 M20 356 H380" stroke="#8a6a55" stroke-width="5"/>'
               + "".join(f'<rect x="{x}" y="334" width="10" height="28" fill="#b07a48"/>' for x in range(30, 380, 34)))
    out.append(f'<rect x="20" y="270" width="360" height="32" fill="#e9e1d4" {LINE}/>'
               '<path d="M24 278 H376" stroke="#f6c453" stroke-width="6" stroke-dasharray="14 8"/>')
    for x in (70, 330):
        out.append(f'<rect x="{x - 8}" y="94" width="16" height="178" fill="#7a8498" {THIN}/>')
    out.append(f'<path d="M20 96 L50 60 H350 L380 96 Z" fill="#5b93d3" {LINE}/>'
               f'<rect x="20" y="94" width="360" height="12" fill="#477bb8" {THIN}/>')
    # sign board
    out.append(f'<path d="M150 106 V118 M250 106 V118" stroke="{INK}" stroke-width="4"/>'
               f'<rect x="126" y="118" width="148" height="44" rx="6" fill="#ffffff" {LINE}/>'
               f'<rect x="136" y="128" width="30" height="24" rx="6" fill="#5b93d3"/>'
               '<rect x="141" y="132" width="20" height="8" rx="2" fill="#e9f5fc"/>'
               '<path d="M178 134 H260 M178 148 H236" stroke="#8a939e" stroke-width="5" stroke-linecap="round"/>')
    # clock
    out.append(f'<path d="M96 106 V122" stroke="{INK}" stroke-width="4"/><circle cx="96" cy="142" r="22" fill="#ffffff" {LINE}/>'
               f'<path d="M96 142 V128 M96 142 L106 148" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
    # bench
    out.append(f'<rect x="224" y="226" width="110" height="14" rx="5" fill="#e0b07a" {THIN}/>'
               f'<rect x="224" y="206" width="110" height="12" rx="5" fill="#e0b07a" {THIN}/>'
               f'<path d="M236 240 V270 M322 240 V270" stroke="{INK}" stroke-width="5"/>')
    # people waiting
    out.append(f'<path d="M118 270 V228 Q118 210 140 210 Q162 210 162 228 V270 Z" fill="#f6c453" {LINE}/>'
               + _kid(140, 186, 0.4))
    out.append(f'<rect x="166" y="240" width="30" height="34" rx="5" fill="#ec8a5a" {THIN}/><path d="M174 240 V230 H188 V240" fill="none" stroke="{INK}" stroke-width="3"/>')
    out.append(f'<path d="M262 236 V214 Q262 196 282 196 Q302 196 302 214 V236 Z" fill="#f7a6c0" {LINE}/>'
               + _kid(282, 176, 0.36, girl=True, hair="#3f2c22"))
    out.append(sparkle(60, 40, 0.7) + sparkle(340, 36, 0.7, "#8fc3ea"))
    return "".join(out)


def taiwanese_opera():
    """歌仔戲: a Taiwanese opera performer on a stage with red curtains, rosy eye make-up, a sparkly headdress and long white water sleeves."""
    out = [f'<rect x="20" y="330" width="360" height="40" fill="#c48d55" {LINE}/>',
           '<path d="M20 344 H380" stroke="#a87444" stroke-width="4"/>']
    # curtains
    out.append(f'<path d="M20 30 H380 V70 Q340 84 300 70 Q260 84 200 70 Q140 84 100 70 Q60 84 20 70 Z" fill="#d8453f" {LINE}/>'
               f'<path d="M20 70 Q70 150 60 330 H20 Z M380 70 Q330 150 340 330 H380 Z" fill="#e8504a" {LINE}/>'
               '<path d="M24 76 H376" stroke="#f6c453" stroke-width="6"/>')
    # costume
    out.append(f'<path d="M140 210 Q200 196 260 210 L286 330 H114 Z" fill="#f7a6c0" {LINE}/>'
               f'<path d="M150 230 H250 L256 262 H144 Z" fill="#f6c453" {THIN}/>'
               + "".join(f'<circle cx="{x}" cy="246" r="5" fill="#e8504a"/>' for x in (164, 184, 204, 224, 244))
               + '<path d="M200 270 V330" stroke="#e98aa8" stroke-width="4"/>')
    # water sleeves
    out.append(f'<path d="M146 214 Q100 220 84 260 Q60 300 90 340 Q110 320 112 290 Q120 254 150 246 Z" fill="#ffffff" {LINE}/>'
               f'<path d="M254 214 Q310 200 330 160 Q350 120 326 96 Q312 120 304 140 Q290 176 252 190 Z" fill="#ffffff" {LINE}/>'
               '<path d="M96 300 q10 -20 6 -40 M316 140 q-6 -16 2 -30" fill="none" stroke="#e6edf2" stroke-width="4" stroke-linecap="round"/>')
    # head
    out.append(f'<rect x="186" y="184" width="28" height="26" rx="8" fill="#fff4ec" {THIN}/>')
    out.append(f'<ellipse cx="200" cy="146" rx="48" ry="52" fill="#fff4ec" {LINE}/>')
    for side in (-1, 1):
        ex = 200 + side * 20
        out.append(f'<ellipse cx="{ex}" cy="148" rx="20" ry="16" fill="#f47a8c" opacity=".75"/>')
        out.append(f'<path d="M{ex - side * 12} 130 Q{ex + side * 2} 120 {ex + side * 18} 126" fill="none" stroke="#2f2a2a" stroke-width="4.5" stroke-linecap="round"/>')
        out.append(f'<ellipse cx="{ex}" cy="148" rx="6.5" ry="8" fill="{EYE}"/><circle cx="{ex + 2}" cy="145" r="2.4" fill="#fff"/>')
    out.append(f'<path d="M190 170 Q200 182 210 170 Z" fill="#e8504a" stroke="#c9443f" stroke-width="2.5" stroke-linejoin="round"/>')
    out.append(f'<path d="M150 140 C146 98 176 86 200 88 C224 86 254 98 250 140 C240 116 226 106 200 106 C174 106 160 116 150 140 Z" fill="#2f2a2a" {LINE}/>')
    # headdress
    out.append(f'<path d="M148 108 Q200 60 252 108 Q200 92 148 108 Z" fill="#f6c453" {LINE}/>')
    for x, y, c in [(152, 100, "#e8504a"), (176, 82, "#5b93d3"), (200, 74, "#e8504a"), (224, 82, "#5b93d3"), (248, 100, "#e8504a")]:
        out.append(f'<circle cx="{x}" cy="{y}" r="9" fill="{c}" {THIN}/><circle cx="{x - 2}" cy="{y - 3}" r="2.5" fill="#fff"/>')
    out.append(f'<circle cx="200" cy="52" r="14" fill="#f9b7c6" {THIN}/>')
    for side in (-1, 1):
        x = 200 + side * 54
        out.append(f'<path d="M{x} 108 V176" stroke="#f6c453" stroke-width="3"/>'
                   + "".join(f'<circle cx="{x}" cy="{y}" r="4" fill="#fff8ef" stroke="{INK}" stroke-width="1.5"/>' for y in (122, 138, 154, 170)))
    out.append(sparkle(120, 104, 0.6) + sparkle(290, 230, 0.6, "#ffd36b"))
    return "".join(out)


def train_carriage():
    """車廂: looking down the aisle inside a train car, rows of blue seats, windows along both sides and hanging hand straps."""
    out = []
    vb = (150, 120, 250, 236)

    def lerp(a, b, t):
        return a + (b - a) * t

    def wall_x(t, side):
        return lerp(20, vb[0], t) if side < 0 else lerp(380, vb[2], t)

    def top_y(t):
        return lerp(30, vb[1], t)

    def bot_y(t):
        return lerp(380, vb[3], t)

    out.append(f'<rect x="{vb[0]}" y="{vb[1]}" width="{vb[2] - vb[0]}" height="{vb[3] - vb[1]}" fill="#e9e1d4" {THIN}/>'
               f'<rect x="176" y="136" width="48" height="100" rx="4" fill="#cfd8e0" {THIN}/><rect x="184" y="146" width="32" height="40" rx="3" fill="#bfe6fb" {THIN}/>')
    out.append(f'<path d="M20 30 L150 120 V236 L20 380 Z" fill="#f3ead9" {LINE}/>'
               f'<path d="M380 30 L250 120 V236 L380 380 Z" fill="#f3ead9" {LINE}/>'
               f'<path d="M20 30 H380 L250 120 H150 Z" fill="#fffaf0" {LINE}/>'
               f'<path d="M20 380 L150 236 H250 L380 380 Z" fill="#c9b8a6" {LINE}/>'
               '<path d="M110 380 L180 236 M290 380 L220 236" stroke="#b5a28e" stroke-width="3"/>')
    out.append('<path d="M120 50 L170 110 M280 50 L230 110" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".9"/>')
    # windows
    for t0, t1 in [(0.05, 0.32), (0.42, 0.62), (0.7, 0.84)]:
        for side in (-1, 1):
            pts = [(wall_x(t0, side), lerp(top_y(t0), bot_y(t0), 0.18)), (wall_x(t1, side), lerp(top_y(t1), bot_y(t1), 0.18)),
                   (wall_x(t1, side), lerp(top_y(t1), bot_y(t1), 0.46)), (wall_x(t0, side), lerp(top_y(t0), bot_y(t0), 0.46))]
            d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + " Z"
            out.append(f'<path d="{d}" fill="#bfe6fb" {THIN}/>')
    # luggage racks
    for side in (-1, 1):
        out.append(f'<path d="M{wall_x(0.02, side):.1f} {lerp(top_y(0.02), bot_y(0.02), 0.12):.1f} L{wall_x(0.95, side):.1f} {lerp(top_y(0.95), bot_y(0.95), 0.12):.1f}" '
                   f'stroke="#a7adb9" stroke-width="6" stroke-linecap="round"/>')
    # seats, far to near
    for t in (0.88, 0.74, 0.56, 0.32, 0.04):
        k = 1 - t * 0.72
        fy = bot_y(t)
        for side in (-1, 1):
            xw = wall_x(t, side)
            xa = lerp(150, 182, t) if side < 0 else lerp(250, 218, t)
            x0, x1 = (min(xw, xa), max(xw, xa))
            top = fy - 118 * k
            out.append(f'<rect x="{x0:.1f}" y="{top:.1f}" width="{x1 - x0:.1f}" height="{100 * k:.1f}" rx="{14 * k:.1f}" fill="#5b93d3" stroke="{INK}" stroke-width="{max(2.5, 5 * k):.1f}"/>'
                       f'<rect x="{x0 + 8 * k:.1f}" y="{top + 6 * k:.1f}" width="{x1 - x0 - 16 * k:.1f}" height="{22 * k:.1f}" rx="{8 * k:.1f}" fill="#fffaf0" stroke="{INK}" stroke-width="{max(2, 3 * k):.1f}"/>')
    # hand straps
    for t in (0.2, 0.5, 0.75):
        for side in (-1, 1):
            x = lerp(150, 186, t) if side < 0 else lerp(250, 214, t)
            y0 = top_y(t) + 6
            k = 1 - t * 0.7
            out.append(f'<path d="M{x:.1f} {y0:.1f} V{y0 + 34 * k:.1f}" stroke="#a7adb9" stroke-width="{4 * k:.1f}"/>'
                       f'<circle cx="{x:.1f}" cy="{y0 + 44 * k:.1f}" r="{10 * k:.1f}" fill="none" stroke="#f6c453" stroke-width="{5 * k:.1f}"/>')
    return "".join(out)


ART = {
    "easel": easel,
    "fa-gao": fa_gao,
    "wig": wig,
    "horse-hoof": horse_hoof,
    "cello": cello,
    "juicer": juicer,
    "wave": wave,
    "neck": neck,
    "dragon-fruit": dragon_fruit,
    "rubiks-cube": rubiks_cube,
    "propeller": propeller,
    "bracelet": bracelet,
    "pellet-drum": pellet_drum,
    "tow-truck": tow_truck,
    "stove-fire": stove_fire,
    "orchard": orchard,
    "mars": mars,
    "shipping-container": shipping_container,
    "oval": oval,
    "museum": museum,
    "hide-and-seek": hide_and_seek,
    "jasmine": jasmine,
    "tablecloth": tablecloth,
    "file-tool": file_tool,
    "bedroom": bedroom,
    "diabolo": diabolo,
    "forehead": forehead,
    "fried-egg": fried_egg,
    "crane-bird": crane_bird,
    "trash-can": trash_can,
    "garage": garage,
    "kimono": kimono,
    "attic": attic,
    "choir": choir,
    "train-ticket": train_ticket,
    "train-station": train_station,
    "taiwanese-opera": taiwanese_opera,
    "train-carriage": train_carriage,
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
