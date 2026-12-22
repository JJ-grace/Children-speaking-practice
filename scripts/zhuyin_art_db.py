#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part db.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_db.py                  # every picture in this part
    python3 scripts/zhuyin_art_db.py three            # one picture
    python3 scripts/zhuyin_art_db.py --sheet out.png  # also a contact sheet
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


def _head(cx, cy, s=1.0, hair="#5a3d2e"):
    """A round smiling head with ears and short hair; cx, cy is the head's centre."""
    r = 56 * s
    return (f'<ellipse cx="{cx - r}" cy="{cy + 6 * s}" rx="{12 * s}" ry="{16 * s}" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="{cx + r}" cy="{cy + 6 * s}" rx="{12 * s}" ry="{16 * s}" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="{cx}" cy="{cy}" rx="{r}" ry="{r * 1.02}" fill="{SKIN}" {LINE}/>'
            f'<path d="M{cx - r * 1.02} {cy + 2 * s} C{cx - r * 1.1} {cy - r * 1.25} {cx + r * 1.1} {cy - r * 1.25} {cx + r * 1.02} {cy + 2 * s} '
            f'C{cx + r * 0.8} {cy - r * 0.5} {cx + r * 0.2} {cy - r * 0.62} {cx - r * 0.1} {cy - r * 0.45} '
            f'C{cx - r * 0.4} {cy - r * 0.6} {cx - r * 0.85} {cy - r * 0.45} {cx - r * 1.02} {cy + 2 * s} Z" fill="{hair}" {THIN}/>'
            + face(cx, cy + 8 * s, 0.85 * s, eye_gap=22))


def three():
    """三: a big puffy teal numeral 3 with three dots under it."""
    d = "M132 104 C146 62 264 56 264 124 C264 166 226 176 194 176 C230 176 274 188 274 240 C274 312 152 318 126 270"
    num = (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="66" stroke-linecap="round" stroke-linejoin="round"/>'
           f'<path d="{d}" fill="none" stroke="#7fd1c7" stroke-width="56" stroke-linecap="round" stroke-linejoin="round"/>'
           '<path d="M150 96 C164 76 196 70 222 74" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".7"/>')
    dots = "".join(f'<circle cx="{200 + (i - 1) * 50}" cy="356" r="15" fill="#f48f9b" {LINE}/>' for i in range(3))
    return shadow(200, 330, 130, 8) + num + dots + sparkle(76, 84, 0.8) + sparkle(338, 150, 0.6, "#f6c453")


def fire():
    """火: a plain bright fire of layered red, orange and yellow flames, no logs."""
    outer = ("M200 34 C214 76 236 92 246 118 C256 92 262 78 258 52 C300 92 330 150 330 214 C330 290 280 340 200 340 "
             "C120 340 70 290 70 214 C70 168 92 132 114 110 C116 138 124 152 140 160 C138 112 160 70 200 34 Z")
    mid = ("M204 102 C216 138 242 150 250 174 C256 160 260 150 262 138 C288 170 296 206 294 236 C292 292 252 318 200 318 "
           "C148 318 108 292 108 240 C108 210 120 188 136 172 C140 194 150 206 162 210 C160 170 178 132 204 102 Z")
    inner = ("M202 172 C214 200 238 216 244 244 C250 282 228 302 200 302 C172 302 152 284 156 252 C158 232 170 222 178 214 "
             "C180 228 186 236 192 238 C188 214 192 192 202 172 Z")
    core = "M200 236 C212 252 222 262 222 278 C222 292 212 298 200 298 C188 298 178 292 178 278 C178 264 190 254 200 236 Z"
    glow = '<ellipse cx="200" cy="344" rx="150" ry="22" fill="#ffc24d" opacity=".35"/>'
    embers = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>' for x, y, r, c in
                     [(110, 70, 7, "#ffc24d"), (300, 40, 6, "#f2804a"), (338, 120, 5, "#ffc24d"), (64, 140, 5, "#f2804a"), (150, 40, 4, "#ffc24d")])
    return (shadow(200, 352, 140, 9) + glow + f'<path d="{outer}" fill="#ef5d4a" {LINE}/>'
            + f'<path d="{mid}" fill="#f7944d"/>' + f'<path d="{inner}" fill="#ffc94d"/>' + f'<path d="{core}" fill="#fff3a8"/>'
            + '<path d="M104 230 q-2 -40 22 -70" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".5"/>'
            + embers)


def high_jump():
    """跳高: a child leaping over a high-jump bar between two stands, a blue landing mat below."""
    out = [shadow(200, 356, 168, 9)]
    # landing mat
    out.append(f'<path d="M36 300 L60 268 H340 L364 300 Z" fill="#bcdcf5" {LINE}/>'
               f'<rect x="36" y="300" width="328" height="50" rx="10" fill="#6fa8dc" {LINE}/>'
               '<path d="M60 318 H340" stroke="#9cc6ea" stroke-width="6" stroke-linecap="round"/>')
    # stands
    for x in (64, 336):
        out.append(f'<rect x="{x - 7}" y="186" width="14" height="160" rx="5" fill="#e8e3da" {THIN}/>'
                   + "".join(f'<path d="M{x - 7} {y} h14" stroke="#e46b6b" stroke-width="8"/>' for y in (204, 244, 284))
                   + f'<rect x="{x - 26}" y="338" width="52" height="14" rx="6" fill="#8a8f9c" {THIN}/>')
    # bar
    out.append(f'<rect x="56" y="214" width="288" height="14" rx="7" fill="#ffffff" {THIN}/>'
               + "".join(f'<rect x="{x}" y="216" width="22" height="10" fill="#f6c453"/>' for x in range(90, 330, 44)))
    # child flying over (horizontal, head forward to the right)
    g = []
    g.append(_outlined("M168 138 Q138 112 104 124", SKIN, 18) + _outlined("M168 146 Q136 166 102 152", SKIN, 18))
    g.append(f'<ellipse cx="98" cy="124" rx="16" ry="10" fill="#ec6b6b" {THIN}/><ellipse cx="96" cy="152" rx="16" ry="10" fill="#ec6b6b" {THIN}/>')
    g.append(f'<path d="M150 124 Q178 118 196 124 L194 158 Q170 164 148 156 Z" fill="#4a6fae" {LINE}/>')
    g.append(_outlined("M238 128 Q258 96 250 72", SKIN, 16) + f'<circle cx="250" cy="70" r="11" fill="{SKIN}" {THIN}/>')
    g.append(f'<path d="M190 120 Q230 106 262 116 Q272 140 258 162 Q226 170 190 160 Z" fill="#f6c453" {LINE}/>'
             f'<rect x="210" y="124" width="28" height="24" rx="4" fill="#ffffff" {THIN}/>'
             '<path d="M218 130 v12 M230 130 v12" stroke="#8fc3ea" stroke-width="4" stroke-linecap="round"/>')
    g.append(_outlined("M246 148 Q280 164 312 150", SKIN, 16) + f'<circle cx="314" cy="150" r="11" fill="{SKIN}" {THIN}/>')
    g.append(_head(300, 104, 0.62))
    out.append('<g transform="translate(206,132) rotate(-8) scale(1.2) translate(-206,-130)">' + "".join(g) + '</g>')
    # speed lines
    out.append('<path d="M24 120 h30 M18 146 h34 M28 172 h24" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>')
    return "".join(out) + sparkle(372, 170, 0.8) + sparkle(130, 48, 0.6, "#f48f9b")


def drawing():
    """畫畫: a child on the floor drawing a sun and a house with crayons on a big sheet of paper."""
    out = [shadow(200, 360, 172, 9)]
    # child body behind the paper
    out.append(f'<path d="M108 268 C110 206 148 182 200 182 C252 182 290 206 292 268 Z" fill="#a8d88a" {LINE}/>'
               '<path d="M176 186 L200 214 L224 186" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>')
    out.append(_head(200, 118, 0.95, "#6b4a35"))
    # paper on the floor
    out.append(f'<path d="M78 236 H322 L356 356 H44 Z" fill="#ffffff" {LINE}/>')
    # crayon drawing: sun, house, grass
    out.append('<circle cx="116" cy="272" r="18" fill="#ffd36b" stroke="#f2a93b" stroke-width="5"/>'
               + "".join(f'<path d="M{116 + 26 * math.cos(math.radians(a)):.1f} {272 + 26 * math.sin(math.radians(a)):.1f} '
                         f'L{116 + 38 * math.cos(math.radians(a)):.1f} {272 + 38 * math.sin(math.radians(a)):.1f}" stroke="#f2a93b" stroke-width="5" stroke-linecap="round"/>'
                         for a in range(0, 360, 45))
               + '<path d="M180 296 L224 262 L268 296 Z" fill="#f48f9b" stroke="#e8504a" stroke-width="5" stroke-linejoin="round"/>'
               '<rect x="190" y="296" width="68" height="44" fill="#ffe7a8" stroke="#e0a83a" stroke-width="5" stroke-linejoin="round"/>'
               '<rect x="214" y="314" width="18" height="26" fill="#c98a5e" stroke="#a0603a" stroke-width="4"/>'
               '<path d="M70 344 q12 -10 24 0 t24 0 t24 0 t24 0 M270 342 q12 -10 24 0 t24 0" fill="none" stroke="#7cc36c" stroke-width="5" stroke-linecap="round"/>')
    # arm holding a blue crayon on the paper
    out.append(_outlined("M262 214 Q296 248 286 284", "#a8d88a", 24))
    out.append(f'<g transform="translate(282,300) rotate(24)">'
               f'<rect x="-8" y="-40" width="16" height="38" rx="3" fill="#4a90d8" {THIN}/>'
               f'<path d="M-8 -2 L0 14 L8 -2 Z" fill="#4a90d8" {THIN}/>'
               '<path d="M-8 -30 h16" stroke="#ffffff" stroke-width="3"/></g>'
               f'<circle cx="284" cy="284" r="15" fill="{SKIN}" {LINE}/>')
    # loose crayons beside the paper
    for x, y, a, c in [(56, 214, -30, "#e8504a"), (344, 206, 28, "#f6c453"), (364, 246, 64, "#7cc36c")]:
        out.append(f'<g transform="translate({x},{y}) rotate({a})">'
                   f'<rect x="-8" y="-26" width="16" height="44" rx="3" fill="{c}" {THIN}/>'
                   f'<path d="M-8 18 L0 34 L8 18 Z" fill="{c}" {THIN}/>'
                   '<path d="M-8 -14 h16" stroke="#ffffff" stroke-width="3"/></g>')
    return "".join(out) + sparkle(64, 92, 0.8) + sparkle(338, 100, 0.6, "#f48f9b")


ART = {
    "three": three,
    "fire": fire,
    "high-jump": high_jump,
    "drawing": drawing,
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
