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
# A fill-in blank (「晚安，____。」) is shown to the child but must never reach the voice:
# edge-tts reads underscores as 「底線底線」. The line is recorded in parts around the blank,
# with BLANK_PAUSE seconds of quiet where the blank was.
BLANK = re.compile(r"[_＿]+")
BLANK_PAUSE = 0.7
ONLY_PUNCT = re.compile(r"^[，。！？、：；\s]*$")
# A syllable the voice cannot say with the right sound and tone is written {name} in the
# spoken text. The whole line is recorded with a stand-in character in its place, then that
# syllable alone is pitch-shifted (formants kept) to the pitch that a reference character
# has at the same place in the same line. ㄈ is read ㄈㄛ in the first tone, but edge-tts reads
# 「ㄈ」 as fə and has no first-tone character for fo, so the line is recorded with 佛 (fó)
# and tuned to the pitch of 玻 (bō) there. Only the first or last syllable of a line can be
# one of these. Needs numpy.
SYLLABLES = {"fo": ("佛", "玻")}
# A symbol said as it is but held longer: {name} is recorded as the symbol and only that
# syllable is time-stretched (pitch and formants kept) by the factor. TY found ㄇ and ㄈ
# too short when said alone (2026-12-20). Same first-or-last rule as SYLLABLES.
STRETCHED = {"mm": ("ㄇ", 1.5), "ff": ("ㄈ", 1.5)}
TOKEN = re.compile(r"\{([a-z]+)\}")
# A symbol whose reading changed after its clips shipped. Every line with it gets a new clip
# name, so a phone that kept the old file fetches the new one. Raise the number on each change.
# ㄅㄆ: read through 玻坡 at first, then as the symbols themselves (TY's pick, 2026-12-20).
REREAD = {"ㄅ": 2, "ㄆ": 2}


def clip_name(text: str, spoken: str = "") -> str:
    # Lines with a blank get their own name, so a clip recorded the old way (blank read
    # aloud) can never be picked up again, and browsers fetch the new file. The same goes
    # for lines with a retuned syllable.
    key = f"blank-pause:{text}" if BLANK.search(text) else text
    reread = "".join(f"{ch}{rev}" for ch, rev in sorted(REREAD.items()) if ch in text)
    if reread:
        key = f"reread-{reread}:{key}"
    if TOKEN.search(spoken or ""):
        key = f"syllable-v1:{text}"
    digest = hashlib.sha1(key.encode("utf-8")).hexdigest()[:12]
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


def spoken_parts(text: str) -> list:
    """The pieces of a line that are said aloud, split at each fill-in blank."""
    if not BLANK.search(text):
        return [text]
    parts = [part.strip() for part in BLANK.split(text)]
    return [part for part in parts if not ONLY_PUNCT.match(part)]


def join_with_pauses(pieces: list, dest: Path) -> None:
    """Join recorded pieces, trimming the quiet around each blank to one BLANK_PAUSE gap."""
    trim_end = "areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
    trim_start = "silenceremove=start_periods=1:start_threshold=-45dB"
    inputs = []
    chains = []
    labels = []
    last = len(pieces) - 1
    stream = 0
    for index, piece in enumerate(pieces):
        inputs += ["-i", str(piece)]
        steps = ["aresample=24000", "aformat=channel_layouts=mono"]
        if index > 0:
            steps.append(trim_start)
        if index < last:
            steps.append(trim_end)
        chains.append(f"[{stream}:a]{','.join(steps)}[p{index}]")
        labels.append(f"[p{index}]")
        stream += 1
        if index < last:
            labels.append(f"[{stream}:a]")
            inputs += ["-f", "lavfi", "-t", str(BLANK_PAUSE), "-i", "anullsrc=r=24000:cl=mono"]
            stream += 1
    graph = ";".join(chains) + f";{''.join(labels)}concat=n={len(labels)}:v=0:a=1[out]"
    subprocess.run(
        ["ffmpeg", "-y", *inputs, "-filter_complex", graph, "-map", "[out]", str(dest)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def level(raw: Path, dest: Path) -> None:
    """Encode raw to dest at TARGET_LUFS."""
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


async def synthesize(text: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if TOKEN.search(text):
        await synthesize_joined(text, dest)
        return
    parts = spoken_parts(text)
    if not parts or any(BLANK.search(part) for part in parts):
        raise ValueError(f"nothing sayable in {text!r}")
    raw = dest.with_suffix(".raw.wav" if len(parts) > 1 else ".raw.mp3")
    last_error = None
    for attempt in range(4):
        try:
            if len(parts) == 1:
                await edge_tts.Communicate(parts[0], VOICE, rate=RATE).save(str(raw))
            else:
                pieces = [dest.with_suffix(f".part{index}.mp3") for index in range(len(parts))]
                for part, piece in zip(parts, pieces):
                    await edge_tts.Communicate(part, VOICE, rate=RATE).save(str(piece))
                join_with_pauses(pieces, raw)
                for piece in pieces:
                    piece.unlink(missing_ok=True)
            level(raw, dest)
            raw.unlink(missing_ok=True)
            return
        except Exception as exc:  # noqa: BLE001 - retry transient voice errors
            last_error = exc
            await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"failed to synthesize {text!r}: {last_error}")


def decode(path: Path, rate: int = 24000):
    import numpy as np
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(rate), "-f", "s16le", "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, np.int16).astype(float)


def voiced_regions(x, rate: int = 24000):
    """(start, end, median pitch) of each voiced stretch, in samples, by autocorrelation."""
    import numpy as np
    win = int(rate * 0.03)
    hop = int(rate * 0.005)
    lo, hi = int(rate / 450), int(rate / 120)
    loud = max(1.0, float(np.sqrt(np.mean(x ** 2))))
    frames = []
    for start in range(0, len(x) - win, hop):
        seg = x[start:start + win] - np.mean(x[start:start + win])
        if np.sqrt(np.mean(seg ** 2)) < 0.25 * loud:
            frames.append(None)
            continue
        ac = np.correlate(seg, seg, "full")[win - 1:]
        lag = lo + int(np.argmax(ac[lo:hi]))
        frames.append(rate / lag if ac[lag] > 0.35 * ac[0] else None)
    regions = []
    run = []
    gap = 0
    for index, f0 in enumerate(frames + [None] * 4):
        if f0:
            run.append((index, f0))
            gap = 0
            continue
        gap += 1
        if run and gap > 3:
            if len(run) >= 6:
                pitches = sorted(p for _, p in run)
                regions.append((run[0][0] * hop, run[-1][0] * hop + win, pitches[len(pitches) // 2]))
            run = []
    return regions


def token_spans(text: str, x, regions):
    """Sample spans of the {name} syllables: the first or the last voiced stretch."""
    spans = []
    bare = TOKEN.sub("@", text)
    core = bare.strip("，。！？、：；")
    for match in TOKEN.finditer(text):
        before = TOKEN.sub("@", text[:match.start()]).strip("，。！？、：；")
        if not before:
            first, second = regions[0], regions[1]
            spans.append((match.group(1), 0, min(second[0], first[1] + 480)))
        elif bare.rstrip("，。！？、：；").endswith("@") and match.end() >= len(text.rstrip("，。！？、：；")):
            prev, last = regions[-2], regions[-1]
            spans.append((match.group(1), prev[1], len(x)))
        else:
            raise ValueError(f"{{{match.group(1)}}} must be the first or last syllable: {text!r}")
    return spans


def stretch(x, start: int, end: int, factor: float, work: Path, rate: int = 24000):
    """Make x[start:end] factor times longer, pitch and formants kept, joined with short fades."""
    import numpy as np
    seg_in = work.with_suffix(".seg.wav")
    seg_out = work.with_suffix(".long.wav")
    subprocess.run(
        ["ffmpeg", "-y", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "-", str(seg_in)],
        input=np.clip(x[start:end], -32768, 32767).astype(np.int16).tobytes(),
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(seg_in), "-af", f"rubberband=tempo={1 / factor:.4f}:formant=preserved:pitchq=quality", str(seg_out)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    long = decode(seg_out, rate)
    seg_in.unlink(missing_ok=True)
    seg_out.unlink(missing_ok=True)
    fade = min(int(rate * 0.01), len(long) // 4)
    if fade and start > 0:
        long[:fade] *= np.linspace(0, 1, fade)
        head = x[:start].copy()
        head[-fade:] *= np.linspace(1, 0, fade)
        head[-fade:] += long[:fade]
        long = long[fade:]
    else:
        head = x[:start]
    tail = x[end:].copy()
    if fade and len(tail) > fade:
        tail[:fade] *= np.linspace(0, 1, fade)
        tail[:fade] += long[-fade:] * np.linspace(1, 0, fade)
        long = long[:-fade]
    return np.concatenate([head, long, tail])


def retune(x, start: int, end: int, ratio: float, work: Path, rate: int = 24000):
    import numpy as np
    seg_in = work.with_suffix(".seg.wav")
    seg_out = work.with_suffix(".tuned.wav")
    pad = int(rate * 0.04)
    a, b = max(0, start - pad), min(len(x), end + pad)
    subprocess.run(
        ["ffmpeg", "-y", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "-", str(seg_in)],
        input=np.clip(x[a:b], -32768, 32767).astype(np.int16).tobytes(),
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(seg_in), "-af", f"rubberband=pitch={ratio:.4f}:formant=preserved", str(seg_out)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    tuned = decode(seg_out, rate)
    seg_in.unlink(missing_ok=True)
    seg_out.unlink(missing_ok=True)
    tuned = np.pad(tuned, (0, max(0, (b - a) - len(tuned))))[: b - a]
    out = x.copy()
    fade = np.ones(b - a)
    ramp = np.linspace(0, 1, pad)
    if a > 0:
        fade[:pad] = ramp
    if b < len(x):
        fade[-pad:] = ramp[::-1]
    out[a:b] = x[a:b] * (1 - fade) + tuned * fade
    return out


async def synthesize_stretched(text: str, dest: Path) -> None:
    """Record a line with {name} symbols said as they are, then hold each one longer."""
    import numpy as np
    stand = TOKEN.sub(lambda m: STRETCHED[m.group(1)][0], text)
    last_error = None
    for attempt in range(4):
        try:
            a_path = dest.with_suffix(".stand.mp3")
            await edge_tts.Communicate(stand, VOICE, rate=RATE).save(str(a_path))
            x = decode(a_path)
            regions = voiced_regions(x)
            spans = []
            for name, s0, s1 in token_spans(text, x, regions):
                # Only the syllable itself, not the quiet around it: from a little before its
                # voicing (the ㄈ hiss comes first) to just after it.
                inside = [(r0, r1) for r0, r1, _ in regions if r0 >= s0 - 240 and r1 <= s1 + 240]
                if not inside:
                    raise RuntimeError(f"no voiced {name} found in {text!r}")
                spans.append((name, max(s0, inside[0][0] - 1920), min(s1, inside[-1][1] + 480)))
            # Last span first, so the earlier span's sample numbers stay right.
            for name, s0, s1 in sorted(spans, key=lambda span: -span[1]):
                if s1 - s0 < 2400:
                    raise RuntimeError(f"no voiced {name} found in {text!r}")
                x = stretch(x, s0, s1, STRETCHED[name][1], dest)
            raw = dest.with_suffix(".raw.wav")
            subprocess.run(
                ["ffmpeg", "-y", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-", str(raw)],
                input=np.clip(x, -32768, 32767).astype(np.int16).tobytes(),
                check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
            a_path.unlink(missing_ok=True)
            level(raw, dest)
            raw.unlink(missing_ok=True)
            return
        except Exception as exc:  # noqa: BLE001 - retry transient voice errors
            last_error = exc
            await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"failed to synthesize {text!r}: {last_error}")


async def synthesize_joined(text: str, dest: Path) -> None:
    """Record a line with {name} syllables: the stand-in line, a reference line for pitch,
    then retune each syllable to the reference pitch."""
    import numpy as np
    if BLANK.search(text):
        raise ValueError(f"a line cannot have both a blank and a syllable: {text!r}")
    if all(name in STRETCHED for name in TOKEN.findall(text)):
        await synthesize_stretched(text, dest)
        return
    stand = TOKEN.sub(lambda m: SYLLABLES[m.group(1)][0], text)
    ref = TOKEN.sub(lambda m: SYLLABLES[m.group(1)][1], text)
    last_error = None
    for attempt in range(4):
        try:
            a_path = dest.with_suffix(".stand.mp3")
            r_path = dest.with_suffix(".ref.mp3")
            await edge_tts.Communicate(stand, VOICE, rate=RATE).save(str(a_path))
            await edge_tts.Communicate(ref, VOICE, rate=RATE).save(str(r_path))
            x = decode(a_path)
            ref_x = decode(r_path)
            spans = token_spans(text, x, voiced_regions(x))
            ref_spans = token_spans(text, ref_x, voiced_regions(ref_x))
            for (name, s0, s1), (_, r0, r1) in zip(spans, ref_spans):
                mine = [p for p0, p1, p in voiced_regions(x[s0:s1])]
                theirs = [p for p0, p1, p in voiced_regions(ref_x[r0:r1])]
                if not mine or not theirs:
                    raise RuntimeError(f"no voiced {name} found in {text!r}")
                x = retune(x, s0, s1, theirs[-1] / mine[-1], dest)
            raw = dest.with_suffix(".raw.wav")
            subprocess.run(
                ["ffmpeg", "-y", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-", str(raw)],
                input=np.clip(x, -32768, 32767).astype(np.int16).tobytes(),
                check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
            a_path.unlink(missing_ok=True)
            r_path.unlink(missing_ok=True)
            level(raw, dest)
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
        name = clip_name(text, spoken)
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
