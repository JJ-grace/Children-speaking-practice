#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part l.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_l.py                  # every picture in this part
    python3 scripts/zhuyin_art_l.py shovel           # one picture
    python3 scripts/zhuyin_art_l.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def tube(d, w, color):
    """Any path drawn as a thick outlined tube (arms, legs, stems, rope)."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 7}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


def fluff(cx, cy, r, bumps=14, depth=0.1):
    """A path for a fluffy, scalloped circle."""
    pts = []
    for i in range(bumps):
        a0 = 2 * math.pi * i / bumps
        a1 = 2 * math.pi * (i + 1) / bumps
        am = (a0 + a1) / 2
        x0, y0 = cx + r * math.cos(a0), cy + r * math.sin(a0)
        x1, y1 = cx + r * math.cos(a1), cy + r * math.sin(a1)
        xm, ym = cx + r * (1 + depth * 2) * math.cos(am), cy + r * (1 + depth * 2) * math.sin(am)
        if i == 0:
            pts.append(f"M{x0:.1f} {y0:.1f}")
        pts.append(f"Q{xm:.1f} {ym:.1f} {x1:.1f} {y1:.1f}")
    return " ".join(pts) + " Z"


# ---------- ㄢ ----------

def shovel():
    """鏟子: a toy sand shovel stuck in a little pile of sand."""
    sand = (f'<path d="M50 352 Q70 280 140 270 Q200 262 236 300 Q262 330 270 352 Z" fill="#f6dca0" {LINE}/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="4" fill="#d9b46a"/>'
                      for x, y in [(96, 320), (130, 300), (170, 322), (210, 308), (150, 340), (236, 336), (110, 344)]))
    g = ['<g transform="translate(222,206) rotate(32) scale(.92)">']
    # D grip
    g.append(f'<path d="M-34 -190 H34 Q50 -190 50 -174 V-150 Q50 -134 34 -134 H-34 Q-50 -134 -50 -150 V-174 Q-50 -190 -34 -190 Z" '
             f'fill="#f6c453" {LINE}/>')
    g.append(f'<rect x="-28" y="-174" width="56" height="22" rx="10" fill="#fff8ec" {THIN}/>')
    # shaft
    g.append(f'<rect x="-13" y="-140" width="26" height="160" rx="8" fill="#f6c453" {LINE}/>')
    g.append('<path d="M-4 -126 V4" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
    # blade
    g.append(f'<path d="M-62 14 H62 V70 Q62 140 0 168 Q-62 140 -62 70 Z" fill="#6fb3e6" {LINE}/>')
    g.append('<path d="M0 30 V140" stroke="#4f93c8" stroke-width="6" stroke-linecap="round"/>')
    g.append('<path d="M-42 36 V82" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>')
    g.append('</g>')
    front = f'<path d="M96 352 Q130 318 176 316 Q220 316 250 352 Z" fill="#f6dca0" {THIN}/>'
    return shadow(170, 356, 140, 10) + sand + "".join(g) + front + sparkle(330, 300, 0.8) + sparkle(80, 120, 0.6, "#8fc3ea")


def blanket():
    """毯子: a soft folded blanket, plaid on top, rolled folds at the front, fringes at the sides."""
    top = (f'<path d="M96 118 H304 Q320 118 330 132 L352 176 H48 L70 132 Q80 118 96 118 Z" fill="#f9b7c6" {LINE}/>')
    plaid = ('<defs><clipPath id="blkclip"><path d="M96 118 H304 Q320 118 330 132 L352 176 H48 L70 132 Q80 118 96 118 Z"/></clipPath></defs>'
             '<g clip-path="url(#blkclip)">'
             + "".join(f'<path d="M{x} 110 L{x + (x - 200) * 0.25} 180" stroke="#fff" stroke-width="12" opacity=".55"/>' for x in (120, 200, 280))
             + '<path d="M40 146 H360" stroke="#fff" stroke-width="10" opacity=".55"/>'
             + "".join(f'<path d="M{x} 110 L{x + (x - 200) * 0.25} 180" stroke="#e98aa0" stroke-width="4" opacity=".7"/>' for x in (160, 240))
             + '</g>')
    folds = []
    cols = ["#f7a9bb", "#f9b7c6", "#f4a0b4"]
    for i, y in enumerate((176, 226, 276)):
        folds.append(f'<path d="M70 {y} H330 Q358 {y} 358 {y + 25} Q358 {y + 50} 330 {y + 50} H70 Q42 {y + 50} 42 {y + 25} Q42 {y} 70 {y} Z" '
                     f'fill="{cols[i]}" {LINE}/>')
        folds.append(f'<path d="M80 {y + 14} H300" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/>')
        folds.append(f'<path d="M140 {y + 4} V{y + 46} M260 {y + 4} V{y + 46}" stroke="#e98aa0" stroke-width="4" opacity=".6"/>')
    fringe = "".join(f'<path d="M{x} {y} l{d * 16} 4" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                     for y in (190, 206, 240, 256, 290, 306) for x, d in ((40, -1), (360, 1)))
    return shadow(200, 340, 160, 10) + top + plaid + "".join(folds) + fringe + sparkle(340, 86, 0.8) + sparkle(70, 80, 0.6, "#8fc3ea")


def sailboat():
    """帆船: a little sailboat with two big white sails on a wave."""
    sea = ('<path d="M40 316 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 Q370 336 340 346 H70 Q30 336 40 316 Z" fill="#9fd3f2" opacity=".9"/>'
           '<path d="M40 316 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#5fa7d6" stroke-width="5" stroke-linecap="round"/>')
    hull = (f'<path d="M70 262 H340 Q326 314 290 320 H118 Q86 314 70 262 Z" fill="#ec7a5c" {LINE}/>'
            '<path d="M84 282 H326" stroke="#fff5dc" stroke-width="8"/>'
            '<circle cx="146" cy="298" r="7" fill="#fff5dc" stroke="#8a6a55" stroke-width="3"/>'
            '<circle cx="250" cy="298" r="7" fill="#fff5dc" stroke="#8a6a55" stroke-width="3"/>')
    mast = f'<rect x="196" y="58" width="12" height="206" rx="5" fill="#c9935f" {THIN}/>'
    main = (f'<path d="M214 72 Q300 150 330 244 H214 Z" fill="#ffffff" {LINE}/>'
            '<path d="M214 150 Q262 160 296 168 M214 200 Q270 206 316 208" stroke="#bcd7f5" stroke-width="6" fill="none" stroke-linecap="round"/>')
    jib = (f'<path d="M190 90 Q120 170 86 244 H190 Z" fill="#fff5dc" {LINE}/>'
           '<path d="M190 170 Q150 176 122 186" stroke="#f9b7c6" stroke-width="6" fill="none" stroke-linecap="round"/>')
    flag = f'<path d="M208 46 L252 58 L208 70 Z" fill="#ec5b56" {THIN}/>'
    return hull + mast + main + jib + flag + sea + sparkle(330, 80, 0.8) + sparkle(76, 120, 0.6, "#8fc3ea")


def basketball():
    """籃球: an orange basketball with black seams."""
    cx, cy, R = 200, 196, 140
    seam = 'fill="none" stroke="#5a4436" stroke-width="7" stroke-linecap="round"'
    ball = (f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="#f28c3e"/>'
            '<defs><clipPath id="bbclip"><circle cx="200" cy="196" r="140"/></clipPath></defs>'
            '<g clip-path="url(#bbclip)">'
            '<path d="M260 336 A140 140 0 0 0 340 196 L400 400 Z" fill="#d9692a" opacity=".35"/>'
            f'<path d="M200 56 V336" {seam}/>'
            f'<path d="M60 196 H340" {seam}/>'
            f'<path d="M104 94 Q160 196 104 298" {seam}/>'
            f'<path d="M296 94 Q240 196 296 298" {seam}/>'
            '</g>'
            f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" {LINE}/>'
            '<path d="M106 150 q16 -44 56 -66" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".55"/>')
    return shadow(200, 352, 120, 12) + ball + sparkle(344, 70, 0.8)


# ---------- ㄣ ----------

def _leaf(x, y, ang, L, w, color="#7cc36c"):
    return (f'<g transform="translate({x},{y}) rotate({ang})">'
            f'<path d="M0 0 Q{w} {-L * 0.45} 0 {-L} Q{-w} {-L * 0.45} 0 0 Z" fill="{color}" {LINE}/>'
            f'<path d="M0 -8 V{-L * 0.85}" stroke="#5aa95f" stroke-width="4" stroke-linecap="round"/>'
            '</g>')


def potted_plant():
    """盆栽: a terracotta pot with a leafy green plant."""
    leaves = "".join(_leaf(200, 236, a, L, w, c) for a, L, w, c in [
        (-62, 150, 46, "#8fd07d"), (62, 150, 46, "#8fd07d"), (-34, 176, 48, "#7cc36c"),
        (34, 176, 48, "#7cc36c"), (-8, 196, 50, "#6fb862"), (12, 120, 36, "#9fdc8b")])
    pot = (f'<path d="M126 268 H274 L256 360 H144 Z" fill="#e0895c" {LINE}/>'
           f'<rect x="112" y="236" width="176" height="38" rx="10" fill="#ee9c6e" {LINE}/>'
           '<path d="M130 250 H200" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>'
           '<path d="M150 290 L160 344" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/>')
    soil = f'<ellipse cx="200" cy="240" rx="80" ry="8" fill="#8a6a55"/>'
    return shadow(200, 362, 90, 9) + soil + leaves + pot + face(200, 310, 0.75) + sparkle(334, 86, 0.8)


def mosquito():
    """蚊子: a striped mosquito with a long sharp nose, thin legs and clear wings."""
    legs = "".join(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' for d in [
        "M170 214 L128 262 L92 340", "M182 218 L170 276 L150 346", "M194 214 L232 270 L238 344",
        "M204 210 L272 258 L318 336"])
    wings = (f'<ellipse cx="232" cy="118" rx="70" ry="26" transform="rotate(-38 232 118)" fill="#dff1ff" opacity=".9" {THIN}/>'
             f'<ellipse cx="258" cy="134" rx="62" ry="22" transform="rotate(-20 258 134)" fill="#eef8ff" opacity=".9" {THIN}/>'
             '<path d="M200 168 L262 88 M210 170 L300 120" stroke="#bcd7f5" stroke-width="3" stroke-linecap="round"/>')
    ab = ('<g transform="rotate(-18 278 196)">'
          f'<ellipse cx="278" cy="196" rx="84" ry="27" fill="#6b6f80" {LINE}/>'
          + "".join(f'<path d="M{x} 172 V220" stroke="#ffffff" stroke-width="8" opacity=".9"/>' for x in (240, 270, 300, 330))
          + f'<ellipse cx="278" cy="196" rx="84" ry="27" fill="none" {LINE}/>'
          '</g>')
    thorax = f'<ellipse cx="186" cy="192" rx="34" ry="30" fill="#7a7e90" {LINE}/>'
    head = (f'<circle cx="134" cy="196" r="28" fill="#8a8ea0" {LINE}/>'
            '<circle cx="126" cy="190" r="13" fill="#fff"/><circle cx="123" cy="191" r="8" fill="#5a4436"/>'
            '<circle cx="120" cy="187" r="3" fill="#fff"/>')
    nose = (f'<path d="M110 210 L44 270" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
            '<path d="M110 210 L44 270" stroke="#c9ccd6" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="M124 170 q-10 -26 -30 -34 M134 168 q-2 -28 -16 -42" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>')
    return shadow(200, 350, 120, 9) + legs + wings + ab + thorax + nose + head + sparkle(340, 300, 0.6, "#f48f9b")


def needle():
    """針: a shiny sewing needle on the diagonal with red thread through its eye."""
    g = ('<g transform="translate(196,204) rotate(-45)">'
         f'<path d="M-170 0 L120 -12 Q150 -12 150 0 Q150 12 120 12 Z" fill="#dfe3ec" {LINE}/>'
         '<rect x="108" y="-5" width="30" height="10" rx="5" fill="#fff8ec" stroke="#8a6a55" stroke-width="3"/>'
         '<path d="M-110 -2 L90 -8" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
         '</g>')
    # eye centre in page coordinates: rotate (123, 0) by -45 deg around (196, 204)
    ex, ey = 196 + 123 * 0.7071, 204 - 123 * 0.7071
    back = f'<path d="M{ex:.0f} {ey:.0f} Q{ex + 30:.0f} {ey - 40:.0f} {ex + 60:.0f} {ey - 30:.0f}" fill="none" stroke="#e8504a" stroke-width="7" stroke-linecap="round"/>'
    front = (f'<path d="M{ex:.0f} {ey:.0f} C{ex + 50:.0f} {ey + 10:.0f} 366 180 330 206 S270 232 300 262" '
             'fill="none" stroke="#e8504a" stroke-width="7" stroke-linecap="round"/>')
    spool = (f'<rect x="262" y="320" width="76" height="20" rx="6" fill="#e3b989" {THIN}/>'
             f'<rect x="270" y="278" width="60" height="44" fill="#e8504a" {THIN}/>'
             '<path d="M276 290 H324 M276 304 H324" stroke="#f9a19c" stroke-width="4"/>'
             f'<rect x="262" y="260" width="76" height="20" rx="6" fill="#e3b989" {THIN}/>')
    return shadow(200, 342, 140, 8) + spool + back + g + front + sparkle(340, 70, 0.8) + sparkle(80, 120, 0.6, "#8fc3ea")


def tire():
    """輪胎: a black car tyre with chunky tread and a silver wheel."""
    cx, cy = 200, 196
    tread = []
    for i in range(24):
        a = 360 / 24 * i
        tread.append(f'<rect x="-12" y="-152" width="24" height="22" rx="4" fill="#3a3a42" stroke="{INK}" stroke-width="3" '
                     f'transform="translate({cx},{cy}) rotate({a})"/>')
    body = (f'<circle cx="{cx}" cy="{cy}" r="140" fill="#55565f" {LINE}/>'
            f'<circle cx="{cx}" cy="{cy}" r="112" fill="none" stroke="#6e707a" stroke-width="6"/>'
            f'<circle cx="{cx}" cy="{cy}" r="80" fill="#d9dde6" {LINE}/>'
            f'<circle cx="{cx}" cy="{cy}" r="62" fill="#c4c9d4" {THIN}/>'
            f'<circle cx="{cx}" cy="{cy}" r="22" fill="#eef0f5" {THIN}/>')
    bolts = "".join(f'<circle cx="{cx + 40 * math.cos(math.radians(72 * i - 90)):.1f}" cy="{cy + 40 * math.sin(math.radians(72 * i - 90)):.1f}" '
                    f'r="7" fill="#9aa0b0" stroke="{INK}" stroke-width="2.5"/>' for i in range(5))
    shine = ('<path d="M100 150 q20 -50 70 -72" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".35"/>'
             '<path d="M160 160 q14 -16 34 -20" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>')
    return shadow(200, 360, 130, 10) + "".join(tread) + body + bolts + shine + sparkle(350, 70, 0.8)


def couplets():
    """春聯: a red diamond 斗方 with a gold 春 and a gold border."""
    gold = "#f6c453"
    st = f'fill="none" stroke="{gold}" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"'
    paper = (f'<polygon points="200,34 366,200 200,366 34,200" fill="#e8463f" {LINE}/>'
             f'<polygon points="200,58 342,200 200,342 58,200" fill="none" stroke="{gold}" stroke-width="5"/>')
    chun = (f'<path d="M156 112 H244 M148 142 H252 M114 174 H286" {st}/>'
            f'<path d="M200 86 C198 150 170 198 112 230" {st}/>'
            f'<path d="M214 182 C240 206 262 220 292 230" {st}/>'
            f'<path d="M168 212 V292 M168 212 H232 V292 M168 252 H232 M168 292 H232" {st}/>')
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="{gold}" opacity=".8"/>' for x, y in [(110, 200), (290, 200), (200, 330)])
    return shadow(200, 372, 90, 8) + paper + chun + dots + sparkle(346, 74, 0.8) + sparkle(64, 330, 0.6)


# ---------- ㄤ ----------

def piano():
    """鋼琴: an upright piano with a keyboard and sheet music."""
    wood = "#c98a5e"
    body = (f'<rect x="64" y="80" width="272" height="250" rx="14" fill="{wood}" {LINE}/>'
            f'<rect x="54" y="70" width="292" height="26" rx="10" fill="#b8784e" {LINE}/>'
            f'<rect x="86" y="256" width="228" height="64" rx="8" fill="#d79c70" {THIN}/>')
    music = (f'<path d="M150 108 H250 V176 H150 Z" fill="#fffaf0" {THIN}/>'
             '<path d="M160 126 H240 M160 140 H240 M160 154 H240" stroke="#c9b8a6" stroke-width="2.5"/>'
             f'<ellipse cx="184" cy="152" rx="8" ry="6" fill="{EYE}"/><path d="M191 152 V122" stroke="{EYE}" stroke-width="3.5"/>'
             f'<ellipse cx="216" cy="146" rx="8" ry="6" fill="{EYE}"/><path d="M223 146 V118 L232 124" fill="none" stroke="{EYE}" stroke-width="3.5"/>')
    shelf = f'<rect x="56" y="192" width="288" height="18" rx="6" fill="#b8784e" {LINE}/>'
    keys = [f'<rect x="74" y="206" width="252" height="48" rx="4" fill="#ffffff" {LINE}/>']
    for i in range(1, 14):
        x = 74 + 252 / 14 * i
        keys.append(f'<path d="M{x:.1f} 210 V250" stroke="#c9b8a6" stroke-width="2.5"/>')
    for i in range(14):
        if i % 7 in (0, 1, 3, 4, 5):
            x = 74 + 252 / 14 * (i + 1)
            keys.append(f'<rect x="{x - 6:.1f}" y="208" width="12" height="28" rx="2" fill="#4a4a52"/>')
    legs = (f'<rect x="76" y="326" width="22" height="34" rx="6" fill="#b8784e" {THIN}/>'
            f'<rect x="302" y="326" width="22" height="34" rx="6" fill="#b8784e" {THIN}/>'
            f'<rect x="180" y="322" width="16" height="16" rx="4" fill="#f6c453" {THIN}/>'
            f'<rect x="204" y="322" width="16" height="16" rx="4" fill="#f6c453" {THIN}/>')
    shine = '<path d="M82 110 V176" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".35"/>'
    return shadow(200, 362, 150, 9) + legs + body + shine + music + shelf + "".join(keys) + sparkle(350, 60, 0.7) + sparkle(46, 150, 0.6, "#8fc3ea")


def mantis():
    """螳螂: a green praying mantis, triangle head, folded front legs raised."""
    g1, g2 = "#8fd07d", "#6fb862"
    legs = "".join(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
                   f'<path d="{d}" fill="none" stroke="{g2}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' for d in [
                       "M214 262 L196 310 L176 350", "M226 266 L250 312 L258 352",
                       "M240 262 L296 300 L330 348", "M206 256 L150 300 L120 344"])
    abdomen = f'<path d="M206 252 Q260 220 340 238 Q372 248 352 270 Q300 300 222 286 Q196 278 206 252 Z" fill="{g1}" {LINE}/>'
    stripes = "".join(f'<path d="M{x} {y} q6 14 0 30" fill="none" stroke="{g2}" stroke-width="4" stroke-linecap="round"/>'
                      for x, y in [(262, 242), (292, 244), (320, 248)])
    wing = (f'<path d="M210 250 Q270 214 344 236 Q290 250 222 270 Z" fill="#c9eeb2" opacity=".95" {THIN}/>')
    neck = tube("M214 262 L172 160", 26, g1)
    head = (f'<path d="M120 112 Q150 96 196 106 Q190 140 162 162 Q138 140 120 112 Z" fill="{g1}" {LINE}/>'
            f'<circle cx="126" cy="112" r="15" fill="#b8e3a5" {THIN}/><circle cx="190" cy="106" r="15" fill="#b8e3a5" {THIN}/>'
            f'<circle cx="124" cy="112" r="7" fill="{EYE}"/><circle cx="188" cy="106" r="7" fill="{EYE}"/>'
            '<circle cx="126" cy="109" r="2.5" fill="#fff"/><circle cx="190" cy="103" r="2.5" fill="#fff"/>'
            f'<path d="M150 140 q8 6 16 0" fill="none" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>'
            f'<path d="M140 100 Q120 60 86 46 M170 98 Q176 56 206 36" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>')
    arm_back = (tube("M182 186 L132 214", 14, g2) + tube("M132 214 L118 172", 11, g2))
    arm_front = (tube("M178 196 L118 232", 16, g1) + tube("M118 232 L100 186", 12, g1)
                 + '<path d="M112 222 l-10 -4 M108 208 l-10 -4 M104 196 l-10 -4" stroke="#5aa95f" stroke-width="3" stroke-linecap="round"/>')
    return (shadow(220, 352, 130, 9) + legs + abdomen + stripes + wing + arm_back + neck + head + arm_front
            + sparkle(330, 90, 0.8) + sparkle(64, 300, 0.6, "#f48f9b"))


def wolf():
    """狼: a grey wolf sitting and howling up at a full moon."""
    grey, dark, light = "#a3a9ba", "#868ca0", "#eceef4"
    moon = ('<circle cx="62" cy="56" r="36" fill="#fff1b8"/>'
            '<circle cx="52" cy="48" r="7" fill="#f6e08a" opacity=".8"/><circle cx="72" cy="68" r="5" fill="#f6e08a" opacity=".8"/>')
    tail = f'<path d="M296 338 Q360 336 372 280 Q376 246 352 232 Q354 292 300 304 Z" fill="{dark}" {LINE}/>'
    body = (f'<path d="M154 190 Q134 260 146 352 H306 Q330 290 300 236 Q280 190 236 172 Z" fill="{grey}" {LINE}/>'
            f'<path d="M160 210 Q148 270 160 330 Q194 296 196 228 Z" fill="{light}"/>')
    back_leg = f'<path d="M250 274 Q306 270 310 330 Q310 354 284 354 H236 Q224 342 240 332 Q232 296 250 274 Z" fill="{dark}" {LINE}/>'
    front_legs = (f'<rect x="160" y="266" width="30" height="90" rx="13" fill="{grey}" {LINE}/>'
                  f'<rect x="194" y="272" width="30" height="84" rx="13" fill="{dark}" {LINE}/>')
    head = ('<g transform="translate(196,150) rotate(40)">'
            f'<path d="M14 -40 L34 -100 L58 -30 Z" fill="{grey}" {LINE}/>'
            '<path d="M28 -44 L36 -80 L48 -40 Z" fill="#f4b9b9"/>'
            f'<path d="M-10 -44 Q40 -56 58 -10 Q66 34 26 50 Q-10 58 -40 34 L-112 14 Q-124 10 -118 -4 Q-110 -14 -96 -16 Z" fill="{grey}" {LINE}/>'
            f'<path d="M-40 34 Q-6 52 30 44 Q4 30 -10 14 L-100 10 Z" fill="{light}"/>'
            f'<path d="M-98 6 Q-70 22 -50 18 L-56 30 Q-80 30 -98 12 Z" fill="#e97a7a" stroke="{EYE}" stroke-width="3" stroke-linejoin="round"/>'
            f'<ellipse cx="-116" cy="-6" rx="10" ry="8" fill="{EYE}"/>'
            f'<path d="M-30 -20 q10 8 22 2" fill="none" stroke="{EYE}" stroke-width="4.5" stroke-linecap="round"/>'
            f'<ellipse cx="-4" cy="10" rx="11" ry="7" fill="{BLUSH}" opacity=".75"/>'
            '</g>')
    howl = ('<path d="M96 132 q-22 6 -32 26 M90 154 q-30 12 -40 40" fill="none" stroke="#8fc3ea" stroke-width="5" stroke-linecap="round"/>')
    return (shadow(236, 358, 136, 9) + moon + tail + body + back_leg + front_legs + head + howl
            + sparkle(330, 80, 0.7) + sparkle(360, 160, 0.5))


def cucumber():
    """黃瓜: a long green bumpy cucumber with a yellow flower tip, and a slice."""
    g = ['<g transform="translate(196,196) rotate(-34)">']
    g.append(f'<path d="M-160 -8 Q-160 -40 -120 -42 H130 Q170 -40 170 0 Q170 40 130 42 H-120 Q-160 40 -160 8 Z" fill="#6fae5a" {LINE}/>')
    g.append('<path d="M-130 -18 H140 M-130 16 H140" stroke="#9fd68b" stroke-width="7" stroke-linecap="round" opacity=".8"/>')
    g.append('<path d="M-120 -28 H40" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/>')
    for x, y in [(-100, -4), (-60, 24), (-30, -10), (10, 28), (40, -2), (80, 22), (110, -14), (-80, -30), (60, -30)]:
        g.append(f'<circle cx="{x}" cy="{y}" r="5" fill="#4f8f43"/><circle cx="{x - 1.5}" cy="{y - 1.5}" r="1.6" fill="#e6f5d8"/>')
    g.append(f'<path d="M170 0 l18 -16 l2 16 l-2 16 Z" fill="#f6c453" {THIN}/>')
    g.append(f'<path d="M-160 0 q-14 -4 -22 -14" fill="none" stroke="#5aa95f" stroke-width="6" stroke-linecap="round"/>')
    g.append('</g>')
    slc = (f'<circle cx="290" cy="300" r="52" fill="#6fae5a" {LINE}/>'
           '<circle cx="290" cy="300" r="42" fill="#dff3c8"/>'
           '<circle cx="290" cy="300" r="24" fill="#c6e8a8"/>'
           + "".join(f'<ellipse cx="{290 + 15 * math.cos(math.radians(a)):.1f}" cy="{300 + 15 * math.sin(math.radians(a)):.1f}" rx="3" ry="5" '
                     f'transform="rotate({a + 90} {290 + 15 * math.cos(math.radians(a)):.1f} {300 + 15 * math.sin(math.radians(a)):.1f})" fill="#fff8ec" stroke="#a3c98f" stroke-width="1.5"/>'
                     for a in range(0, 360, 60)))
    return shadow(200, 356, 150, 9) + "".join(g) + slc + sparkle(340, 90, 0.8)


def suitcase():
    """箱子: a rolling travel suitcase with a pull-up handle, wheels and stickers."""
    handle = (f'<rect x="164" y="54" width="12" height="90" fill="#c9ccd6" {THIN}/>'
              f'<rect x="224" y="54" width="12" height="90" fill="#c9ccd6" {THIN}/>'
              f'<rect x="152" y="40" width="96" height="26" rx="12" fill="#5f6475" {LINE}/>')
    body = (f'<rect x="96" y="128" width="208" height="206" rx="26" fill="#8fd3c8" {LINE}/>'
            '<path d="M140 146 V316 M200 146 V316 M260 146 V316" stroke="#6fbcb0" stroke-width="7" stroke-linecap="round"/>'
            f'<rect x="96" y="214" width="208" height="16" fill="#f6c453" {THIN}/>'
            '<path d="M114 156 V200" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>')
    wheels = "".join(f'<circle cx="{x}" cy="348" r="14" fill="#5f6475" {THIN}/><circle cx="{x}" cy="348" r="4" fill="#c9ccd6"/>'
                     for x in (126, 274))
    star = ('<path transform="translate(256,272) scale(1.1)" d="M0 -20 L6 -7 L20 -6 L9 3 L13 17 L0 9 L-13 17 L-9 3 L-20 -6 L-6 -7 Z" '
            f'fill="#f48f9b" {THIN}/>')
    sticker = f'<rect x="124" y="252" width="56" height="40" rx="8" fill="#fff5dc" transform="rotate(-10 152 272)" {THIN}/>'
    sticker += '<path d="M138 276 q10 -16 22 -4 q8 -12 16 2" fill="none" stroke="#8fc3ea" stroke-width="4" stroke-linecap="round" transform="rotate(-10 152 272)"/>'
    return shadow(200, 362, 120, 9) + handle + wheels + body + sticker + star + sparkle(330, 90, 0.8) + sparkle(70, 150, 0.6, "#8fc3ea")


# ---------- ㄥ ----------

def bell():
    """鈴鐺: a golden bell with a red bow, ringing."""
    body = (f'<path d="M200 112 Q120 112 112 210 L96 280 H304 L288 210 Q280 112 200 112 Z" fill="#f6c453" {LINE}/>'
            f'<rect x="82" y="276" width="236" height="26" rx="13" fill="#eeb23a" {LINE}/>'
            f'<circle cx="200" cy="322" r="20" fill="#eeb23a" {LINE}/>'
            '<path d="M138 250 Q138 170 176 136" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>'
            '<path d="M122 286 H200" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>')
    bow = (f'<path d="M200 104 Q150 60 134 90 Q126 122 200 110 Z" fill="#ec5b56" {LINE}/>'
           f'<path d="M200 104 Q250 60 266 90 Q274 122 200 110 Z" fill="#ec5b56" {LINE}/>'
           f'<path d="M192 110 L170 160 L186 156 L196 170 Z" fill="#e8463f" {THIN}/>'
           f'<path d="M208 110 L230 160 L214 156 L204 170 Z" fill="#e8463f" {THIN}/>'
           f'<circle cx="200" cy="106" r="13" fill="#f47a72" {LINE}/>')
    ring = ('<path d="M58 180 q-14 30 0 60 M38 168 q-22 42 0 84" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>'
            '<path d="M342 180 q14 30 0 60 M362 168 q22 42 0 84" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>')
    return shadow(200, 352, 110, 9) + body + bow + face(200, 210, 0.8) + ring + sparkle(330, 90, 0.8) + sparkle(70, 90, 0.6)


def dragonfly():
    """蜻蜓: a blue dragonfly from above: big eyes, four long wings and a long body."""
    g = ['<g transform="rotate(-24 200 200)">']
    for sy, w, L in ((136, 34, 160), (176, 30, 150)):
        for side in (-1, 1):
            cx = 200 + side * (L / 2 + 10)
            g.append(f'<ellipse cx="{cx}" cy="{sy}" rx="{L / 2}" ry="{w / 2 + 6}" transform="rotate({side * (8 if sy < 150 else -8)} {200 + side * 10} {sy})" '
                     f'fill="#dff1ff" opacity=".92" {THIN}/>')
            g.append(f'<path d="M{200 + side * 18} {sy} H{200 + side * (L - 10)}" transform="rotate({side * (8 if sy < 150 else -8)} {200 + side * 10} {sy})" '
                     'stroke="#bcd7f5" stroke-width="3" stroke-linecap="round"/>')
    for i in range(8):
        y = 196 + i * 21
        g.append(f'<rect x="{189 + i * 0.6}" y="{y}" width="{22 - i * 1.2}" height="24" rx="8" fill="{"#5aa6de" if i % 2 else "#7cc0ee"}" {THIN}/>')
    g.append(f'<ellipse cx="200" cy="160" rx="22" ry="36" fill="#5aa6de" {LINE}/>')
    g.append(f'<circle cx="182" cy="104" r="22" fill="#7cc0ee" {LINE}/><circle cx="218" cy="104" r="22" fill="#7cc0ee" {LINE}/>')
    g.append(f'<circle cx="182" cy="102" r="10" fill="{EYE}"/><circle cx="218" cy="102" r="10" fill="{EYE}"/>'
             '<circle cx="185" cy="98" r="3.5" fill="#fff"/><circle cx="221" cy="98" r="3.5" fill="#fff"/>')
    g.append(f'<path d="M192 124 q8 6 16 0" fill="none" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>')
    g.append('</g>')
    return shadow(200, 362, 90, 8) + "".join(g) + sparkle(330, 320, 0.7, "#f48f9b") + sparkle(70, 300, 0.6)


def princess():
    """公主: a little princess with a gold crown and a pink ball gown."""
    hair = "#8a5a3c"
    back_hair = f'<path d="M150 118 Q144 60 200 58 Q256 60 250 118 Q262 180 244 210 H156 Q138 180 150 118 Z" fill="{hair}" {LINE}/>'
    arms = (f'<path d="M164 196 Q140 230 150 262" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
            f'<path d="M164 196 Q140 230 150 262" fill="none" stroke="{SKIN}" stroke-width="13" stroke-linecap="round"/>'
            f'<path d="M236 196 Q260 230 250 262" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
            f'<path d="M236 196 Q260 230 250 262" fill="none" stroke="{SKIN}" stroke-width="13" stroke-linecap="round"/>')
    legs = (f'<rect x="174" y="326" width="18" height="26" fill="{SKIN}" {THIN}/><rect x="208" y="326" width="18" height="26" fill="{SKIN}" {THIN}/>'
            f'<ellipse cx="180" cy="356" rx="18" ry="9" fill="#f48f9b" {THIN}/><ellipse cx="220" cy="356" rx="18" ry="9" fill="#f48f9b" {THIN}/>')
    dress = (f'<path d="M172 186 H228 L236 236 Q290 280 304 334 Q200 350 96 334 Q110 280 164 236 Z" fill="#f9b7c6" {LINE}/>'
             '<path d="M104 330 q16 -12 32 0 q16 -12 32 0 q16 -12 32 0 q16 -12 32 0 q16 -12 32 0 q16 -12 32 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>'
             f'<path d="M164 236 Q200 250 236 236" fill="none" stroke="#e98aa0" stroke-width="6" stroke-linecap="round"/>'
             '<circle cx="200" cy="210" r="7" fill="#fff5dc" stroke="#e98aa0" stroke-width="3"/>'
             '<path d="M150 270 L140 310" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>')
    neck = f'<rect x="191" y="168" width="18" height="22" fill="{SKIN}" {THIN}/>'
    head = (f'<circle cx="200" cy="128" r="46" fill="{SKIN}" {LINE}/>'
            f'<path d="M154 124 Q160 80 200 80 Q240 80 246 124 Q226 100 206 106 Q186 96 168 112 Q160 116 154 124 Z" fill="{hair}" {THIN}/>')
    crown = (f'<path d="M162 86 L166 46 L184 66 L200 38 L216 66 L234 46 L238 86 Z" fill="#f6c453" {LINE}/>'
             '<circle cx="200" cy="72" r="6" fill="#ec5b56"/><circle cx="176" cy="78" r="4.5" fill="#8fc3ea"/><circle cx="224" cy="78" r="4.5" fill="#8fc3ea"/>')
    return (shadow(200, 360, 110, 9) + back_hair + arms + legs + dress + neck + head + face(200, 134, 0.7) + crown
            + sparkle(318, 92, 0.8) + sparkle(84, 120, 0.7, "#f48f9b") + sparkle(326, 250, 0.5))


def _rope_ticks(pts, w, gap=13):
    """Short slanted marks along a path of points so it reads as twisted rope."""
    ticks, acc = [], 0.0
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        acc += math.hypot(x1 - x0, y1 - y0)
        if acc >= gap:
            acc = 0.0
            ang = math.atan2(y1 - y0, x1 - x0) + math.radians(60)
            hx, hy = math.cos(ang) * w * 0.46, math.sin(ang) * w * 0.46
            ticks.append(f"M{x1 - hx:.1f} {y1 - hy:.1f} L{x1 + hx:.1f} {y1 + hy:.1f}")
    return f'<path d="{" ".join(ticks)}" stroke="#c4914f" stroke-width="4" stroke-linecap="round"/>'


def rope():
    """繩子: a coiled rope lying on the floor, its loose end with a frayed tip."""
    w = 30
    cx, cy, k = 186, 196, 0.74
    out = [shadow(200, 330, 160, 14)]
    for rx in (146, 104, 62):
        pts = [(cx + rx * math.cos(2 * math.pi * i / 120), cy + k * rx * math.sin(2 * math.pi * i / 120)) for i in range(121)]
        d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + " Z"
        out.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 8}"/>'
                   f'<path d="{d}" fill="none" stroke="#ecc98e" stroke-width="{w}"/>')
        out.append(_rope_ticks(pts, w))
    # loose end leaves the outer ring at the lower right
    a0 = math.radians(40)
    sx, sy = cx + 146 * math.cos(a0), cy + k * 146 * math.sin(a0)
    tail = [(sx + 7 * j + 12 * math.sin(j / 3), sy + 7 * j) for j in range(0, 11)]
    d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in tail)
    out.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 8}" stroke-linecap="round"/>'
               f'<path d="{d}" fill="none" stroke="#ecc98e" stroke-width="{w}" stroke-linecap="round"/>')
    out.append(_rope_ticks(tail, w, 12))
    ex, ey = tail[-1]
    out.append(f'<rect x="{ex - 18:.0f}" y="{ey - 12:.0f}" width="36" height="14" rx="5" fill="#ec5b56" {THIN}/>')
    out.append("".join(f'<path d="M{ex:.0f} {ey + 4:.0f} l{dx} {dy}" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
                       f'<path d="M{ex:.0f} {ey + 4:.0f} l{dx} {dy}" stroke="#ecc98e" stroke-width="3.5" stroke-linecap="round"/>'
                       for dx, dy in [(-12, 18), (0, 22), (12, 18)]))
    out.append(sparkle(340, 70, 0.8) + sparkle(60, 80, 0.6, "#8fc3ea"))
    return "".join(out)


def earmuffs():
    """耳罩: winter earmuffs: a thin band and two big fluffy pom-pom pads."""
    band = (f'<path d="M104 226 C104 110 150 70 200 70 C250 70 296 110 296 226" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
            '<path d="M104 226 C104 110 150 70 200 70 C250 70 296 110 296 226" fill="none" stroke="#b39ddb" stroke-width="12" stroke-linecap="round"/>')
    pads = []
    for cx in (98, 302):
        pads.append(f'<path d="{fluff(cx, 246, 66, 16, 0.09)}" fill="#fde3ea" {LINE}/>')
        pads.append(f'<path d="{fluff(cx, 246, 40, 11, 0.1)}" fill="#fff6f8" stroke="#f4b6c6" stroke-width="3"/>')
        pads.append(f'<circle cx="{cx - 18}" cy="226" r="8" fill="#fff" opacity=".9"/>')
    flakes = "".join(f'<g transform="translate({x},{y})" stroke="#8fc3ea" stroke-width="4" stroke-linecap="round">'
                     '<path d="M0 -12 V12 M-10 -6 L10 6 M-10 6 L10 -6"/></g>'
                     for x, y in [(200, 170), (60, 90), (340, 100), (200, 330)])
    return shadow(200, 340, 160, 9) + flakes + band + "".join(pads)


def two():
    """二: a big puffy numeral 2 with two dots under it."""
    d = "M126 134 C126 58 284 52 284 132 C284 192 206 222 126 284 H286"
    num = (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="66" stroke-linecap="round" stroke-linejoin="round"/>'
           f'<path d="{d}" fill="none" stroke="#8fc3ea" stroke-width="56" stroke-linecap="round" stroke-linejoin="round"/>'
           '<path d="M140 120 C146 90 180 80 206 82" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".7"/>')
    dots = "".join(f'<circle cx="{x}" cy="352" r="16" fill="#f48f9b" {LINE}/>' for x in (168, 232))
    return shadow(200, 330, 130, 8) + num + dots + sparkle(340, 70, 0.8) + sparkle(64, 250, 0.6, "#f48f9b")


def erhu():
    """二胡: an erhu: long neck, two tuning pegs, a small drum body and a bow."""
    neck = (f'<rect x="200" y="52" width="16" height="250" rx="6" fill="#a0603a" {LINE}/>'
            f'<path d="M208 52 Q206 30 224 26 Q238 28 232 42" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
            f'<path d="M208 52 Q206 30 224 26 Q238 28 232 42" fill="none" stroke="#a0603a" stroke-width="6" stroke-linecap="round"/>')
    pegs = "".join(f'<rect x="166" y="{y}" width="40" height="12" rx="5" fill="#c98a5e" {THIN}/>'
                   f'<ellipse cx="164" cy="{y + 6}" rx="8" ry="12" fill="#c98a5e" {THIN}/>' for y in (84, 118))
    strings = '<path d="M204 92 L214 296 M210 124 L222 296" stroke="#fff8ec" stroke-width="2.5"/>'
    drum = ('<g transform="translate(215,312) scale(1.25) translate(-215,-312)">' + f'<path d="M176 280 H254 L262 300 L254 344 H176 L168 300 Z" fill="#a0603a" {LINE}/>'
            f'<rect x="246" y="282" width="18" height="60" rx="6" fill="#e8dcc6" {THIN}/>'
            '<path d="M250 292 h10 M250 306 h10 M250 320 h10 M250 334 h10" stroke="#8a7a64" stroke-width="2"/>'
            f'<rect x="210" y="288" width="12" height="10" fill="#f3e4c4" {THIN}/>'
            '<path d="M184 296 V330" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/></g>')
    bow = (f'<path d="M56 240 Q200 228 350 262" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
           '<path d="M56 240 Q200 228 350 262" fill="none" stroke="#c98a5e" stroke-width="6" stroke-linecap="round"/>'
           '<path d="M66 252 Q200 246 336 270" fill="none" stroke="#fff8ec" stroke-width="4" stroke-linecap="round"/>'
           f'<rect x="318" y="254" width="26" height="16" rx="4" fill="#5f6475" transform="rotate(12 331 262)" {THIN}/>')
    return shadow(214, 352, 90, 8) + bow + neck + pegs + strings + drum + sparkle(320, 90, 0.8) + sparkle(84, 120, 0.6, "#8fc3ea")


def children():
    """兒童: a boy and a girl standing side by side, holding hands."""
    def limb(d, w, col):
        return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 7}" stroke-linecap="round"/>'
                f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round"/>')
    out = [shadow(200, 360, 150, 10), '<g transform="translate(200,358) scale(1.12) translate(-200,-358)">']
    # boy (left)
    bx = 132
    out.append(limb(f"M{bx - 16} 282 V340", 18, SKIN) + limb(f"M{bx + 16} 282 V340", 18, SKIN))
    out.append(f'<ellipse cx="{bx - 18}" cy="350" rx="18" ry="9" fill="#5f6475" {THIN}/><ellipse cx="{bx + 18}" cy="350" rx="18" ry="9" fill="#5f6475" {THIN}/>')
    out.append(limb(f"M{bx - 38} 206 Q{bx - 56} 240 {bx - 48} 270", 16, SKIN))
    out.append(limb(f"M{bx + 38} 206 Q{bx + 56} 230 200 246", 16, SKIN))
    out.append(f'<path d="M{bx - 40} 270 H{bx + 40} L{bx + 42} 300 H{bx - 42} Z" fill="#6fa2d8" {LINE}/>')
    out.append(f'<path d="M{bx - 44} 196 Q{bx} 180 {bx + 44} 196 L{bx + 40} 276 H{bx - 40} Z" fill="#8fd3c8" {LINE}/>')
    out.append(f'<path d="M{bx - 40} 228 H{bx + 40}" stroke="#fff5dc" stroke-width="9"/>')
    out.append(f'<circle cx="{bx}" cy="138" r="44" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M{bx - 44} 132 Q{bx - 46} 88 {bx} 90 Q{bx + 46} 88 {bx + 44} 132 Q{bx + 20} 112 {bx - 6} 118 Q{bx - 26} 112 {bx - 44} 132 Z" fill="#5a4436" {THIN}/>')
    out.append(face(bx, 146, 0.62))
    # girl (right)
    gx = 268
    out.append(f'<circle cx="{gx - 48}" cy="128" r="18" fill="#8a5a3c" {THIN}/><circle cx="{gx + 48}" cy="128" r="18" fill="#8a5a3c" {THIN}/>')
    out.append(limb(f"M{gx - 14} 290 V340", 18, SKIN) + limb(f"M{gx + 14} 290 V340", 18, SKIN))
    out.append(f'<ellipse cx="{gx - 16}" cy="350" rx="18" ry="9" fill="#f48f9b" {THIN}/><ellipse cx="{gx + 16}" cy="350" rx="18" ry="9" fill="#f48f9b" {THIN}/>')
    out.append(limb(f"M{gx + 34} 206 Q{gx + 52} 240 {gx + 44} 270", 16, SKIN))
    out.append(limb(f"M{gx - 34} 206 Q{gx - 52} 230 200 246", 16, SKIN))
    out.append(f'<path d="M{gx - 34} 192 Q{gx} 180 {gx + 34} 192 L{gx + 58} 298 Q{gx} 308 {gx - 58} 298 Z" fill="#f9b7c6" {LINE}/>')
    out.append(f'<path d="M{gx - 50} 290 q12 -10 24 0 q12 -10 24 0 q12 -10 24 0 q12 -10 24 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>')
    out.append(f'<circle cx="{gx}" cy="138" r="44" fill="{SKIN}" {LINE}/>')
    out.append(f'<path d="M{gx - 44} 136 Q{gx - 46} 90 {gx} 90 Q{gx + 46} 90 {gx + 44} 136 Q{gx + 30} 108 {gx} 112 Q{gx - 30} 108 {gx - 44} 136 Z" fill="#8a5a3c" {THIN}/>')
    out.append(f'<path d="M{gx + 22} 96 l14 -12 l4 16 Z" fill="#f48f9b" {THIN}/>')
    out.append(face(gx, 146, 0.62))
    # joined hands
    out.append(f'<circle cx="200" cy="246" r="12" fill="{SKIN}" {THIN}/>')
    out.append('</g>')
    out.append(sparkle(200, 80, 0.8) + sparkle(352, 250, 0.6, "#f48f9b") + sparkle(50, 250, 0.6, "#8fc3ea"))
    return "".join(out)


ART = {
    "shovel": shovel, "blanket": blanket, "sailboat": sailboat, "basketball": basketball,
    "potted-plant": potted_plant, "mosquito": mosquito, "needle": needle, "tire": tire, "couplets": couplets,
    "piano": piano, "mantis": mantis, "wolf": wolf, "cucumber": cucumber, "suitcase": suitcase,
    "bell": bell, "dragonfly": dragonfly, "princess": princess, "rope": rope,
    "earmuffs": earmuffs, "two": two, "erhu": erhu, "children": children,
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
