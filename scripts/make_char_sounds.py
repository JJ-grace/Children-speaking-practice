#!/usr/bin/env python3
"""Writes js/char-sounds.js: how the 5,401 everyday characters (Big5 level 1) sound.

The phone writes what a child says with any character of that sound (飽 as 保, 帳篷 as 張朋), so the judging
needs the sound of characters that are in none of our words. Only for matching: the zhuyin on the screen
and for the recordings comes from the 簡編本, never from here.

    python3 -m pip install pypinyin
    python3 scripts/make_char_sounds.py
"""
import re
from collections import defaultdict
from pathlib import Path

from pypinyin import Style, pinyin

# Everyday characters with a second reading that is heard often.
MORE = """
長ㄔㄤˊ 長ㄓㄤˇ 樂ㄌㄜˋ 樂ㄩㄝˋ 覺ㄐㄩㄝˊ 覺ㄐㄧㄠˋ 還ㄏㄞˊ 還ㄏㄨㄢˊ 著ㄓㄜ˙ 著ㄓㄠˊ 著ㄓㄨˋ 得ㄉㄜˊ 得ㄉㄜ˙ 得ㄉㄟˇ 地ㄉㄧˋ 地ㄉㄜ˙
的ㄉㄜ˙ 的ㄉㄧˋ 了ㄌㄜ˙ 了ㄌㄧㄠˇ 種ㄓㄨㄥˇ 種ㄓㄨㄥˋ 數ㄕㄨˋ 數ㄕㄨˇ 乾ㄍㄢ 倒ㄉㄠˇ 倒ㄉㄠˋ 重ㄓㄨㄥˋ 重ㄔㄨㄥˊ 好ㄏㄠˇ 好ㄏㄠˋ
彈ㄊㄢˊ 彈ㄉㄢˋ 轉ㄓㄨㄢˇ 轉ㄓㄨㄢˋ 為ㄨㄟˊ 為ㄨㄟˋ 背ㄅㄟ 背ㄅㄟˋ 空ㄎㄨㄥ 空ㄎㄨㄥˋ 看ㄎㄢˋ 看ㄎㄢ 教ㄐㄧㄠ 教ㄐㄧㄠˋ 行ㄒㄧㄥˊ 行ㄏㄤˊ
中ㄓㄨㄥ 中ㄓㄨㄥˋ 分ㄈㄣ 分ㄈㄣˋ 相ㄒㄧㄤ 相ㄒㄧㄤˋ 卡ㄎㄚˇ 都ㄉㄡ 都ㄉㄨ 和ㄏㄜˊ 和ㄏㄢˋ 假ㄐㄧㄚˇ 假ㄐㄧㄚˋ 藏ㄘㄤˊ 藏ㄗㄤˋ 便ㄅㄧㄢˋ 便ㄆㄧㄢˊ
髮ㄈㄚˇ 量ㄌㄧㄤˊ 量ㄌㄧㄤˋ 應ㄧㄥ 應ㄧㄥˋ 悶ㄇㄣ 悶ㄇㄣˋ 沒ㄇㄟˊ 沒ㄇㄛˋ 大ㄉㄚˋ 車ㄔㄜ 說ㄕㄨㄛ 會ㄏㄨㄟˋ 兒ㄦˊ 圈ㄑㄩㄢ 泡ㄆㄠˋ 抹ㄇㄛˇ 抹ㄇㄚ
期ㄑㄧˊ 危ㄨㄟˊ 微ㄨㄟˊ 識ㄕˋ 息ㄒㄧˊ 擊ㄐㄧˊ 惜ㄒㄧˊ 液ㄧㄝˋ 叔ㄕㄨˊ 熟ㄕㄡˊ 熟ㄕㄨˊ 跌ㄉㄧㄝˊ 質ㄓˊ 突ㄊㄨˊ 帆ㄈㄢˊ 椰ㄧㄝˊ 暫ㄓㄢˋ 攜ㄒㄧ
究ㄐㄧㄡˋ 垃ㄌㄜˋ 圾ㄙㄜˋ 夕ㄒㄧˋ 企ㄑㄧˋ 波ㄅㄛ 貓ㄇㄠ 摸ㄇㄛ 糊ㄏㄨˊ 蝸ㄍㄨㄚ 蝸ㄨㄛ 崖ㄧㄞˊ 崖ㄧㄚˊ 巴ㄅㄚ 吧ㄅㄚ˙ 嗎ㄇㄚ˙ 呢ㄋㄜ˙ 啦ㄌㄚ
""".split()
INITIALS = "ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙ"
TONES = {"ˊ": 2, "ˇ": 3, "ˋ": 4, "˙": 5}


def split(zhuyin):
    tone = next((TONES[c] for c in zhuyin if c in TONES), 1)
    body = re.sub("[ˊˇˋ˙]", "", zhuyin)
    return (body[0], body[1:], tone) if body[0] in INITIALS else ("", body, tone)


def everyday():
    for high in range(0xA4, 0xC7):
        for low in list(range(0x40, 0x7F)) + list(range(0xA1, 0xFF)):
            try:
                ch = bytes([high, low]).decode("big5")
            except UnicodeDecodeError:
                continue
            if "\u4e00" <= ch <= "\u9fff":
                yield ch


def main():
    hand = defaultdict(list)
    for item in MORE:
        hand[item[0]].append(item[1:])
    by_sound = defaultdict(str)
    for ch in everyday():
        found = pinyin(ch, style=Style.BOPOMOFO, heteronym=True)[0]
        # Most second readings in the list are old or rare: only the first, and those written above.
        for zhuyin in dict.fromkeys([found[0]] + hand[ch]):
            if re.fullmatch("[ㄅ-ㄩˊˇˋ˙]+", zhuyin):
                by_sound[split(zhuyin)] += ch
    rows = [f"{i or '-'}{f or '-'}{t}{chars}" for (i, f, t), chars in sorted(by_sound.items())]
    text = (
        "// Made by scripts/make_char_sounds.py. Each row: 聲母, 韻母, tone, the characters that sound so.\n"
        "// Only for what the phone heard (js/judge.js, SOUNDS), never for zhuyin on the screen.\n"
        "(function (root) {\n  root.BOBO = root.BOBO || {};\n  root.BOBO.charSounds = `\n"
        + "\n".join(rows)
        + "\n`;\n})(typeof globalThis !== \"undefined\" ? globalThis : this);\n"
    )
    Path(__file__).resolve().parent.parent.joinpath("js", "char-sounds.js").write_text(text, encoding="utf-8")
    print(len(rows), "sounds,", sum(map(len, by_sound.values())), "readings,", len(text.encode()), "bytes")


if __name__ == "__main__":
    main()
