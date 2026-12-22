#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part ea.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_ea.py                  # every picture in this part
    python3 scripts/zhuyin_art_ea.py crab             # one picture
    python3 scripts/zhuyin_art_ea.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


HAIR = "#5a3e2e"


def _legs(x, top, bottom, gap, color=SKIN, w=11):
    out = []
    for side in (-1, 1):
        lx = x + side * gap
        out.append(f'<rect x="{lx - w / 2}" y="{top}" width="{w}" height="{bottom - top}" rx="5" fill="{color}" {THIN}/>')
        out.append(f'<path d="M{lx - 9 + side * 3} {bottom + 2} q0 -12 10 -12 q10 0 10 12 Z" fill="#7a5a48" {THIN}/>')
    return "".join(out)


def _arms(x, top, spread, length, color, hand=True):
    out = []
    for side in (-1, 1):
        sx = x + side * spread
        ex = sx + side * 8
        out.append(f'<path d="M{sx} {top} L{ex} {top + length}" stroke="{INK}" stroke-width="17" stroke-linecap="round"/>'
                   f'<path d="M{sx} {top} L{ex} {top + length}" stroke="{color}" stroke-width="10" stroke-linecap="round"/>')
        if hand:
            out.append(f'<circle cx="{ex}" cy="{top + length + 6}" r="7" fill="{SKIN}" {THIN}/>')
    return "".join(out)


def grandma_fig(x=74):
    """Grey bun, glasses, purple cardigan, walking stick, a little stooped."""
    cane = (f'<path d="M{x - 40} 352 L{x - 40} 262 q0 -14 12 -14" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
            f'<path d="M{x - 40} 352 L{x - 40} 262 q0 -14 12 -14" fill="none" stroke="#c98a54" stroke-width="5" stroke-linecap="round"/>')
    legs = _legs(x, 318, 350, 10)
    skirt = f'<path d="M{x - 30} 322 L{x - 24} 262 H{x + 24} L{x + 30} 322 Z" fill="#8c7a6b" {THIN}/>'
    torso = (f'<path d="M{x - 30} 290 C{x - 34} 232 {x - 22} 206 {x} 206 C{x + 22} 206 {x + 34} 232 {x + 30} 290 Z" fill="#b59ad8" {LINE}/>'
             f'<path d="M{x - 10} 208 L{x} 230 L{x + 10} 208" fill="#fff" {THIN}/>'
             f'<path d="M{x} 230 V288" fill="none" {THIN}/>'
             + "".join(f'<circle cx="{x + 7}" cy="{y}" r="3.5" fill="#f9b7c6" stroke="{INK}" stroke-width="1.5"/>' for y in (246, 266)))
    arms = _arms(x, 222, 24, 50, "#b59ad8")
    bun = f'<circle cx="{x}" cy="142" r="17" fill="#d6d3d0" {LINE}/>'
    head = f'<circle cx="{x}" cy="180" r="29" fill="{SKIN}" {LINE}/>'
    hair = (f'<path d="M{x - 30} 182 C{x - 32} 152 {x - 16} 148 {x} 148 C{x + 16} 148 {x + 32} 152 {x + 30} 182 '
            f'C{x + 22} 166 {x + 10} 160 {x} 164 C{x - 10} 160 {x - 22} 166 {x - 30} 182 Z" fill="#d6d3d0" {LINE}/>')
    glasses = (f'<circle cx="{x - 11}" cy="184" r="8.5" fill="#fff" fill-opacity=".3" stroke="{INK}" stroke-width="2.8"/>'
               f'<circle cx="{x + 11}" cy="184" r="8.5" fill="#fff" fill-opacity=".3" stroke="{INK}" stroke-width="2.8"/>'
               f'<path d="M{x - 3} 183 h6" stroke="{INK}" stroke-width="2.5"/>')
    wrinkle = f'<path d="M{x - 24} 186 l-4 -2 M{x + 24} 186 l4 -2" stroke="#d9b59a" stroke-width="2.5" stroke-linecap="round"/>'
    return (shadow(x - 8, 354, 40, 6) + cane + legs + skirt + torso + arms + bun + head + hair
            + face(x, 184, 0.45, eye_gap=24) + glasses + wrinkle)


def dad_fig(x=146):
    """Tallest: short dark hair, green shirt, brown trousers."""
    legs = (f'<path d="M{x - 20} 250 L{x - 18} 346 H{x - 2} L{x} 270 L{x + 2} 346 H{x + 18} L{x + 20} 250 Z" fill="#7d6a5c" {THIN}/>'
            f'<path d="M{x - 22} 352 q0 -12 12 -12 h8 v12 Z M{x + 22} 352 q0 -12 -12 -12 h-8 v12 Z" fill="#5a4436" {THIN}/>')
    torso = (f'<path d="M{x - 30} 262 C{x - 34} 186 {x - 26} 160 {x} 160 C{x + 26} 160 {x + 34} 186 {x + 30} 262 Z" fill="#7fbf95" {LINE}/>'
             f'<path d="M{x - 12} 162 L{x} 178 L{x + 12} 162" fill="#eaf6ee" {THIN}/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#fff" stroke="{INK}" stroke-width="1.5"/>' for y in (196, 220, 244)))
    arms = _arms(x, 176, 26, 62, "#7fbf95")
    head = f'<circle cx="{x}" cy="128" r="30" fill="{SKIN}" {LINE}/>'
    ears = (f'<ellipse cx="{x - 30}" cy="132" rx="6" ry="9" fill="{SKIN}" {THIN}/>'
            f'<ellipse cx="{x + 30}" cy="132" rx="6" ry="9" fill="{SKIN}" {THIN}/>')
    hair = (f'<path d="M{x - 31} 126 C{x - 34} 96 {x - 14} 92 {x} 92 C{x + 22} 92 {x + 36} 100 {x + 31} 126 '
            f'C{x + 24} 112 {x + 10} 108 {x - 4} 114 C{x - 14} 108 {x - 24} 112 {x - 31} 126 Z" fill="{HAIR}" {LINE}/>')
    brows = f'<path d="M{x - 17} 122 h10 M{x + 7} 122 h10" stroke="{HAIR}" stroke-width="3.5" stroke-linecap="round"/>'
    return shadow(x, 354, 34, 6) + legs + torso + arms + ears + head + hair + brows + face(x, 132, 0.45, eye_gap=24)


def mum_fig(x=218):
    """Long brown hair, pink dress."""
    hair_back = (f'<path d="M{x - 30} 132 C{x - 36} 96 {x - 16} 96 {x} 96 C{x + 16} 96 {x + 36} 96 {x + 30} 132 '
                 f'L{x + 36} 206 q-12 10 -22 0 L{x - 14} 206 q-10 10 -22 0 Z" fill="#9a6a4a" {LINE}/>')
    legs = _legs(x, 296, 350, 9)
    dress = (f'<path d="M{x - 44} 304 L{x - 24} 192 C{x - 22} 174 {x - 12} 168 {x} 168 C{x + 12} 168 {x + 22} 174 {x + 24} 192 '
             f'L{x + 44} 304 Q{x} 316 {x - 44} 304 Z" fill="#f6a9c0" {LINE}/>'
             f'<path d="M{x - 26} 230 Q{x} 238 {x + 26} 230" fill="none" stroke="#e17d9c" stroke-width="5" stroke-linecap="round"/>'
             f'<path d="M{x - 32} 290 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>')
    arms = _arms(x, 182, 24, 56, "#f6a9c0")
    head = f'<circle cx="{x}" cy="136" r="28" fill="{SKIN}" {LINE}/>'
    fringe = (f'<path d="M{x - 30} 140 C{x - 32} 108 {x - 14} 102 {x} 102 C{x + 16} 102 {x + 32} 108 {x + 30} 140 '
              f'C{x + 22} 124 {x + 12} 116 {x + 4} 114 C{x - 8} 126 {x - 22} 128 {x - 30} 140 Z" fill="#9a6a4a" {LINE}/>')
    clip_ = f'<circle cx="{x + 20}" cy="114" r="6" fill="#f48f9b" {THIN}/>'
    lips = ""
    return shadow(x, 354, 42, 6) + hair_back + legs + dress + arms + head + fringe + clip_ + face(x, 140, 0.45, eye_gap=24) + lips


def boy_fig(x=286):
    """Small boy: short hair, blue T-shirt, shorts."""
    legs = _legs(x, 304, 350, 8, w=10)
    shorts = f'<path d="M{x - 20} 292 L{x - 22} 314 H{x - 2} L{x} 304 L{x + 2} 314 H{x + 22} L{x + 20} 292 Z" fill="#4f6fa8" {THIN}/>'
    shirt = (f'<path d="M{x - 22} 296 L{x - 22} 270 C{x - 22} 260 {x - 14} 256 {x} 256 C{x + 14} 256 {x + 22} 260 {x + 22} 270 L{x + 22} 296 Z" fill="#6fb2ec" {LINE}/>'
             f'<path d="M{x} 266 l3 7 h7 l-6 4 l2 7 l-6 -4 l-6 4 l2 -7 l-6 -4 h7 Z" fill="#fff"/>')
    arms = _arms(x, 266, 20, 28, "#6fb2ec")
    head = f'<circle cx="{x}" cy="230" r="25" fill="{SKIN}" {LINE}/>'
    hair = (f'<path d="M{x - 26} 228 C{x - 28} 202 {x - 12} 200 {x} 200 C{x + 16} 200 {x + 30} 206 {x + 26} 228 '
            f'L{x + 18} 214 L{x + 12} 222 L{x + 4} 212 L{x - 4} 220 L{x - 12} 212 L{x - 18} 222 Z" fill="#4a3426" {LINE}/>')
    return shadow(x, 354, 26, 5) + legs + shorts + shirt + arms + head + hair + face(x, 234, 0.4, eye_gap=24)


def girl_fig(x=340):
    """Small girl: two pigtails with bows, yellow dress."""
    tails = (f'<path d="M{x - 22} 226 q-20 4 -18 30 q10 -4 18 -16 Z" fill="#4a3426" {THIN}/>'
             f'<path d="M{x + 22} 226 q20 4 18 30 q-10 -4 -18 -16 Z" fill="#4a3426" {THIN}/>'
             f'<path d="M{x - 30} 222 l-8 -6 v12 Z M{x - 30} 222 l8 -6 v12 Z" fill="#f48f9b" {THIN}/>'
             f'<path d="M{x + 30} 222 l-8 -6 v12 Z M{x + 30} 222 l8 -6 v12 Z" fill="#f48f9b" {THIN}/>')
    legs = _legs(x, 304, 350, 7, w=9)
    dress = (f'<path d="M{x - 26} 312 L{x - 16} 268 C{x - 14} 260 {x - 8} 258 {x} 258 C{x + 8} 258 {x + 14} 260 {x + 16} 268 '
             f'L{x + 26} 312 Q{x} 318 {x - 26} 312 Z" fill="#f8d65c" {LINE}/>'
             f'<circle cx="{x}" cy="284" r="4" fill="#fff" stroke="{INK}" stroke-width="1.5"/>')
    arms = _arms(x, 268, 16, 26, "#f8d65c")
    head = f'<circle cx="{x}" cy="234" r="23" fill="{SKIN}" {LINE}/>'
    hair = (f'<path d="M{x - 24} 236 C{x - 26} 208 {x - 10} 206 {x} 206 C{x + 10} 206 {x + 26} 208 {x + 24} 236 '
            f'C{x + 18} 224 {x + 8} 220 {x} 216 C{x - 8} 220 {x - 18} 224 {x - 24} 236 Z" fill="#4a3426" {LINE}/>')
    return shadow(x, 354, 24, 5) + tails + legs + dress + arms + head + hair + face(x, 238, 0.38, eye_gap=24)


# who: (draw, x, glow centre y, glow rx, glow ry, arrow tip y)
PEOPLE = {
    "grandma": (grandma_fig, 68, 240, 60, 124, 118),
    "dad": (dad_fig, 146, 220, 58, 146, 84),
    "mum": (mum_fig, 218, 222, 62, 142, 88),
    "boy": (boy_fig, 286, 278, 50, 88, 192),
    "girl": (girl_fig, 340, 280, 50, 86, 196),
}


def family(pick):
    """The same family of five in front of a house; one person glows with a red arrow over them."""
    house = ('<path d="M56 200 L200 92 L344 200 Z" fill="#f7e0c8" stroke="#ecd0b2" stroke-width="6" stroke-linejoin="round"/>'
             '<rect x="250" y="104" width="26" height="50" fill="#f7e0c8" stroke="#ecd0b2" stroke-width="5"/>'
             '<rect x="84" y="198" width="232" height="154" fill="#fdf3e4" stroke="#ecd0b2" stroke-width="6"/>')
    ground = '<path d="M30 354 H370" stroke="#cfe6b8" stroke-width="10" stroke-linecap="round"/>'
    fn, x, gy, rx, ry, tip = PEOPLE[pick]
    glow = (f'<ellipse cx="{x}" cy="{gy}" rx="{rx + 10}" ry="{ry + 10}" fill="#fff3a8" opacity=".7"/>'
            f'<ellipse cx="{x}" cy="{gy}" rx="{rx}" ry="{ry}" fill="#fff6c4" stroke="#f6b93b" stroke-width="7"/>')
    people = "".join(
        f'<g opacity="{1 if k == pick else .4}">{v[0]()}</g>' for k, v in PEOPLE.items() if k != pick)
    star = fn()
    a = tip
    arrow = (f'<path d="M{x} {a} L{x - 24} {a - 28} H{x - 10} V{a - 64} H{x + 10} V{a - 28} H{x + 24} Z" '
             f'fill="#e8504a" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
             f'<path d="M{x - 3} {a - 58} V{a - 34}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>')
    sp = sparkle(max(22, x - rx - 4), gy - ry + 30, 0.6) + sparkle(min(378, x + rx + 2), gy - ry + 60, 0.5)
    return house + ground + glow + people + star + sp + arrow


def family_mom():
    """媽媽: the family portrait with mum picked out."""
    return family("mum")


def family_little_brother():
    """弟弟: the family portrait with the little boy picked out."""
    return family("boy")


def family_little_sister():
    """妹妹: the family portrait with the little girl picked out."""
    return family("girl")


def family_grandma():
    """奶奶: the family portrait with grandma picked out."""
    return family("grandma")


ART = {
    "family-mom": family_mom,
    "family-little-brother": family_little_brother,
    "family-little-sister": family_little_sister,
    "family-grandma": family_grandma,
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
