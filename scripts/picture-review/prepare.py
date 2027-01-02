"""The pictures as a phone shows them: on the card's own cream white, as many dots as an iPhone uses for 104 points
(css/app.css, .zy-pic-pick .zy-pic-img). They are see-through files of 400 x 400, and what stands behind a see-through
picture is not for Claude to guess.

    python3 scripts/picture-review/prepare.py <folder for the result>
"""
import sys
from pathlib import Path

from PIL import Image

SIZE = 104 * 3
PAPER = (255, 253, 248)  # .zy-pic-pick


def prepare(source: Path, out: Path) -> int:
    out.mkdir(parents=True, exist_ok=True)
    files = sorted(source.glob("*.webp"))
    for file in files:
        picture = Image.open(file).convert("RGBA")
        page = Image.new("RGBA", picture.size, PAPER + (255,))
        page.alpha_composite(picture)
        page.convert("RGB").resize((SIZE, SIZE), Image.LANCZOS).save(out / f"{file.stem}.jpg", quality=92, subsampling=0)
    return len(files)


if __name__ == "__main__":
    print(prepare(Path(__file__).resolve().parents[2] / "img" / "zhuyin", Path(sys.argv[1])), "pictures")
