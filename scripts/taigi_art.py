#!/usr/bin/env python3
"""Pictures for 學台語 that 認識注音 did not have yet.

Same 繪本風 as scripts/zhuyin_art.py. 家人 in 學台語 is four head-and-shoulders portraits
(阿公 grandpa, 阿媽 granny, 阿爸 dad, 阿母 mom), so a child picks by who it is, not by the
style of the picture. grandpa, granny and dad were drawn before; mom is drawn here.

    python3 scripts/taigi_art.py                  # every picture in this part
    python3 scripts/taigi_art.py --sheet out.png  # also a contact sheet
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import LINE, SKIN, THIN, rasterize, shadow, sheet, svg_doc  # noqa: E402
from zhuyin_art import OUT, face  # noqa: E402


def mom():
    """媽媽: a smiling mom with a wavy bob, small earrings and a pink top with a heart."""
    hair_back = (f'<path d="M104 210 C92 112 146 66 200 66 C256 66 310 112 296 210 '
                 f'C300 244 290 270 270 282 C252 272 246 250 248 232 L152 232 C154 250 148 272 130 282 '
                 f'C110 270 100 244 104 210 Z" fill="#7a4e36" {LINE}/>')
    neck = f'<rect x="178" y="270" width="44" height="40" rx="12" fill="{SKIN}" {LINE}/>'
    top = f'<path d="M96 376 C100 318 148 298 200 298 C252 298 300 318 304 376 Z" fill="#f6a9b9" {LINE}/>'
    collar = f'<path d="M168 300 C178 318 222 318 232 300" fill="none" {THIN}/>'
    heart = ('<path transform="translate(200 344)" d="M0 12 C-22 -2 -16 -20 0 -10 C16 -20 22 -2 0 12 Z" '
             f'fill="#fffdf8" {THIN}/>')
    ears = (f'<ellipse cx="118" cy="206" rx="16" ry="22" fill="{SKIN}" {LINE}/>'
            f'<ellipse cx="282" cy="206" rx="16" ry="22" fill="{SKIN}" {LINE}/>'
            f'<circle cx="118" cy="232" r="7" fill="#f6c453" {THIN}/><circle cx="282" cy="232" r="7" fill="#f6c453" {THIN}/>')
    head = f'<ellipse cx="200" cy="192" rx="84" ry="92" fill="{SKIN}" {LINE}/>'
    fringe = (f'<path d="M114 190 C110 120 152 90 200 90 C250 90 292 120 286 190 '
              f'C270 162 250 150 232 132 C218 152 186 160 164 150 C150 166 132 178 114 190 Z" fill="#7a4e36" {LINE}/>')
    shine = '<path d="M160 112 q22 -14 48 -12" fill="none" stroke="#a6765a" stroke-width="7" stroke-linecap="round"/>'
    return (shadow(200, 380, 110, 8) + hair_back + neck + top + collar + heart + ears + head + fringe + shine
            + face(200, 200, 1.1))


ART = {"mom": mom}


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
