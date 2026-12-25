"""The shadows of 找影子 (js/math-space.js): the outline of a picture of img/zhuyin, filled with one dark colour.

Only what is solid counts, so the pale shadow on the ground goes, and only the largest piece, so the
little stars around it go too. Run: python3 scripts/make_shadows.py (needs Pillow and numpy).
"""
import json
import pathlib
import subprocess

import numpy as np
from PIL import Image, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAMES = json.loads(subprocess.run(["node", "-p", "JSON.stringify(require('./js/math-space.js').SHADOW_NAMES)"], cwd=ROOT, capture_output=True, text=True, check=True).stdout)


def largest(solid: np.ndarray) -> np.ndarray:
    seen = np.zeros(solid.shape, bool)
    best: list = []
    for start in zip(*np.nonzero(solid)):
        if seen[start]:
            continue
        seen[start] = True
        todo, piece = [start], []
        while todo:
            y, x = todo.pop()
            piece.append((y, x))
            for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= ny < solid.shape[0] and 0 <= nx < solid.shape[1] and solid[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    todo.append((ny, nx))
        if len(piece) > len(best):
            best = piece
    out = np.zeros(solid.shape, np.uint8)
    for y, x in best:
        out[y, x] = 255
    return out


for name in NAMES:
    picture = Image.open(ROOT / "img" / "zhuyin" / f"{name}.webp").convert("RGBA")
    alpha = Image.fromarray(largest(np.array(picture.split()[3]) > 150)).filter(ImageFilter.GaussianBlur(0.8))
    dark = Image.new("RGBA", picture.size, (74, 64, 58, 255))
    dark.putalpha(alpha)
    dark.save(ROOT / "img" / "shadow" / f"{name}.webp", quality=80, method=6)
print(len(NAMES), "shadows")
