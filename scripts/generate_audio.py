#!/usr/bin/env python3
"""Generate Taiwan Mandarin clips for the practice app.

Uses edge-tts voice zh-TW-HsiaoChenNeural at a slightly slower rate.
Every clip is brought to the same loudness (TARGET_LUFS), so short words and long
sentences play at one level. Runtime never calls this script. After adding words, run:

    node scripts/inventory.js > /tmp/bobo-lines.json
    python3 scripts/generate_audio.py /tmp/bobo-lines.json

Add --renormalize to also re-record existing clips whose loudness is more than
TOLERANCE_LU away from the target.
"""

import asyncio
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

import edge_tts

VOICE = "zh-TW-HsiaoChenNeural"
RATE = "-12%"
ROOT = Path(__file__).resolve().parents[1]
CLIP_DIR = ROOT / "audio" / "clips"
MANIFEST = ROOT / "audio" / "manifest.json"
CONCURRENCY = 4
TARGET_LUFS = -19.5
TOLERANCE_LU = 0.3


def clip_name(text: str) -> str:
    digest = hashlib.sha1(text.encode("utf-8")).hexdigest()[:12]
    return f"{digest}.mp3"


def loudness(path: Path) -> float:
    """Integrated loudness (EBU R128, LUFS) of an audio file, measured by ffmpeg."""
    out = subprocess.run(
        ["ffmpeg", "-nostats", "-hide_banner", "-i", str(path), "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
        check=True,
        capture_output=True,
        text=True,
    ).stderr
    found = re.findall(r"I:\s+(-?[0-9.]+) LUFS", out)
    if not found:
        raise RuntimeError(f"no loudness reading for {path}")
    return float(found[-1])


async def synthesize(text: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    raw = dest.with_suffix(".raw.mp3")
    last_error = None
    for attempt in range(4):
        try:
            communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
            await communicate.save(str(raw))
            gain = TARGET_LUFS - loudness(raw)
            # Encoding to 32 kbps shifts loudness a little, so measure the result and
            # correct the gain until the clip lands within 0.2 LU of the target.
            for _ in range(3):
                subprocess.run(
                    [
                        "ffmpeg", "-y", "-i", str(raw),
                        "-af", f"volume={gain:.2f}dB",
                        "-ac", "1", "-ar", "24000", "-b:a", "32k",
                        str(dest),
                    ],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                off = TARGET_LUFS - loudness(dest)
                if abs(off) <= 0.2:
                    break
                gain += off
            raw.unlink(missing_ok=True)
            return
        except Exception as exc:  # noqa: BLE001 - retry transient voice errors
            last_error = exc
            await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"failed to synthesize {text!r}: {last_error}")


async def main() -> None:
    args = [arg for arg in sys.argv[1:] if not arg.startswith("--")]
    renormalize = "--renormalize" in sys.argv[1:]
    source = Path(args[0]) if args else None
    if source is None:
        raise SystemExit("pass the inventory json from scripts/inventory.js")
    rows = json.loads(source.read_text(encoding="utf-8"))
    CLIP_DIR.mkdir(parents=True, exist_ok=True)
    by_text = {}
    pending = []
    for row in rows:
        text = row["text"]
        spoken = row.get("spoken") or text
        name = clip_name(text)
        dest = CLIP_DIR / name
        by_text[text] = f"audio/clips/{name}"
        if dest.exists() and dest.stat().st_size > 400:
            if not renormalize or abs(loudness(dest) - TARGET_LUFS) <= TOLERANCE_LU:
                continue
        pending.append((spoken, dest))

    print(f"{len(rows)} lines, {len(pending)} to generate", flush=True)
    sem = asyncio.Semaphore(CONCURRENCY)

    async def one(spoken: str, dest: Path) -> None:
        async with sem:
            await synthesize(spoken, dest)
            print(dest.name, flush=True)

    await asyncio.gather(*(one(spoken, dest) for spoken, dest in pending))
    manifest = {
        "voice": VOICE,
        "rate": RATE,
        "byText": by_text,
    }
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"wrote {MANIFEST} ({len(by_text)} clips)", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
