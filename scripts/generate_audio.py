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
RATE = "-3%"
# 學英文: a line keyed "en:<text>" is English, recorded in an en-US voice (TY picked Jenny,
# 2026-12-23), a little slower, at the same loudness as the Chinese lines.
ENGLISH_PREFIX = "en:"
ENGLISH_VOICE = "en-US-JennyNeural"
ENGLISH_RATE = "-15%"
# 學台語: a line keyed "tw:<漢字>" is a MOE dictionary recording (audio/taigi/), never made
# here. Its inventory row carries the file as "src", which goes into the manifest as it is.
# The licence (CC BY-ND) does not let the file be re-levelled, so the manifest's "gain" gives
# the playback volume that brings it to TARGET_LUFS instead (speech.js applies it).
TAIGI_PREFIX = "tw:"
# 小小探險家, 聽聲音: "sound:<name>" is a real sound in audio/sounds/ (docs/sounds.md), already levelled.
SOUND_PREFIX = "sound:"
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
# {~ㄅ}: a bopomofo symbol said as it is, slowly. The line is recorded as usual, the symbol
# alone is recorded at HOLD_RATE, and that slow recording takes the place of the symbol's
# syllable in the line. TY listened on 2026-12-20: each symbol said alone is right but too
# short; stretching it afterwards (1.8 times) made ㄇ and ㄈ sound broken, so the voice
# itself says it slowly (about as long as 1.8 times). Same first-or-last rule as SYLLABLES.
HOLD_RATE = "-50%"
# The hiss of ㄈ and ㄏ before the voice is faint (ㄈ 34 dB under the vowel); TY could not
# hear it clearly and picked these (2026-12-20). Raised by this many dB, easing back to
# the vowel over 30 ms.
ONSET_BOOST = {"ㄏ": 12}
# Symbols whose slow reading did not sound right to TY get another text or rate instead.
# ㄆ said slowly sounded like ㄊ; he picked 「ㄆㄜ」 at the usual rate. ㄈ is read ㄈㄜ (2026-12-20).
SLOW_SOURCE = {"ㄆ": ("ㄆㄜ", "-12%"), "ㄈ": ("ㄈㄜ", "-12%")}
# Symbols whose hiss is taken from another syllable: (text, seconds, dB). TY wanted the hiss
# of ㄈ to sound like ㄈㄨ and picked the hiss of 夫, held to 0.18 s and raised 24 dB, in front
# of the vowel of ㄈㄜ (2026-12-20).
HISS_FROM = {"ㄈ": ("夫", 0.18, 24)}
# Symbols the voice could not say right, recorded by a person instead. TY tried 33 versions of
# ㄌ made from the voice (each sounded like ㄋ or had the wrong tone), then recorded ㄌㄜ in the
# first tone himself on 2026-12-20 and picked it with the pitch moved up to 272 Hz, the pitch of
# the other symbols, keeping his own rise and fall (sample 30). The file is 24 kHz mono, trimmed,
# and as loud as the voice's own slow ㄌ, so it sits in a line like the others. The value after
# the path goes into the clip name, so raise it whenever the file changes.
RECORDED = {"ㄌ": (ROOT / "scripts" / "recorded" / "ㄌ.wav", "ty1")}
# {=龍4}: a syllable in a tone Mandarin does not use with it (ㄌㄨㄥˋ), which no character makes
# the voice say. 拼注音蓋房子 plays the four tones side by side, so the wrong ones have to exist
# too. The character is recorded as usual and its pitch is moved onto that tone's own shape:
# the median of this voice's 44, 37, 44 and 42 real clips of each tone (2026-12-25), in Hz at
# eight even points of the voiced part, and the voiced length in ms. 5 is the light tone, from the
# characters the voice says light when they stand alone (的 了 們 著). Needs praat-parselmouth.
MADE_TONE = re.compile(r"^\{=(.)([1-5])\}$")
TONE_SHAPES = {
    1: ([290, 280, 277, 276, 280, 287, 291, 293], 200),
    2: ([229, 201, 194, 190, 192, 199, 215, 229], 235),
    3: ([224, 206, 198, 185, 179, 171, 168, 172], 190),
    4: ([316, 298, 286, 271, 252, 227, 209, 212], 200),
    5: ([242, 212, 205, 200, 191, 182, 180, 180], 195),
}
TOKEN = re.compile(r"\{(~[\u3105-\u3129]|[a-z]+)\}")
# A symbol whose reading changed after its clips shipped. Every line with it gets a new clip
# name, so a phone that kept the old file fetches the new one. Raise the number on each change.
# ㄅㄆ: read through 玻坡 at first, then as the symbols themselves (TY's pick, 2026-12-20).
REREAD = {"ㄅ": 2, "ㄆ": 2}
# Words the voice reads differently from the zhuyin the app shows. The voice is given a
# character with only the shown reading in its place; the screen keeps the real word.
# 乳酪: the voice said ㄖㄨˇ ㄌㄠˋ, the app shows ㄖㄨˇ ㄌㄨㄛˋ (TY heard it, 2026-12-22); 洛 is only ㄌㄨㄛˋ.
# The other eight were found by comparing the voice with stand-in characters, checked against
# 簡編本 and 重編本, and TY chose to re-record them (重錄且改高麗菜, 2026-12-22).
# Lines with one of these get a new clip name, so a phone that kept the old file fetches the new one.
READ_AS = {
    "乳酪": "乳洛",
    "歌仔戲": "歌紫戲",  # voice said ㄗㄞˇ; ㄍㄜ ㄗˇ ㄒㄧˋ
    "彈珠": "蛋珠",  # voice said ㄊㄢˊ; ㄉㄢˋ ㄓㄨ
    "彈跳床": "談跳床",  # voice said ㄉㄢˋ (compared with 談 and 蛋 in the same line); ㄊㄢˊ ㄊㄧㄠˋ ㄔㄨㄤˊ
    "音樂盒": "音月盒",  # voice said ㄌㄜˋ; ㄧㄣ ㄩㄝˋ ㄏㄜˊ
    "耳塞": "耳腮",  # voice said ㄙㄞˋ; ㄦˇ ㄙㄞ
    "水獺": "水榻",  # voice said ㄊㄚˇ; ㄕㄨㄟˇ ㄊㄚˋ
    "浣熊": "碗熊",  # voice said ㄏㄨㄢˋ; ㄨㄢˇ ㄒㄩㄥˊ (簡編本)
    "咖哩": "咖里",  # voice said ㄌㄧ; ㄎㄚ ㄌㄧˇ
    "長毛象": "常毛象",  # voice said ㄓㄤˇ; ㄔㄤˊ ㄇㄠˊ ㄒㄧㄤˋ
    "一起數": "一起鼠",  # voice said ㄕㄨˋ (compared with 鼠 and 樹 in the same line); ㄧˋ ㄑㄧˇ ㄕㄨˇ
    "開始數": "開始鼠",  # voice said ㄕㄨˋ (as 樹 in the same line); ㄎㄞ ㄕˇ ㄕㄨˇ
    "數一數有幾格": "鼠一數有幾格",  # the first 數 was ㄕㄨˋ (as 樹 in the same line); ㄕㄨˇ ˙ㄧ ㄕㄨˇ
    "數一數格子": "鼠一數格子",
    "一模一樣": "一膜一樣",  # voice said ㄇㄨˊ (vowel measured against 膜 and 母); ㄧˋ ㄇㄛˊ ㄧˊ ㄧㄤˋ (簡編本)
    "梳頭髮用": "梳頭法用",  # voice said ㄈㄚˋ here (as 琺 in the same line); ㄊㄡˊ ㄈㄚˇ (簡編本)
    "橫的": "恆的",  # voice did not say ㄏㄥˊ (compared with 恆 and 衡 in the same line); ㄏㄥˊ ˙ㄉㄜ
    # 小小探險家, compared with 掌 and 常 in the same lines: the voice said 長 as ㄔㄤˊ here; ㄓㄤˇ
    "長在土": "掌在土",
    "先長後腳": "先掌後腳",
    "再長前腳": "再掌前腳",
    "先長出來": "先掌出來",
    "毛巾先乾": "毛巾先甘",  # voice said ㄑㄧㄢˊ (compared with 甘 and 錢); ㄍㄢ
    "先乾掉": "先甘掉",
    "慢慢乾掉": "慢慢甘掉",
    "汗乾掉": "汗甘掉",
    "家背在": "家悲在",
    "背著自己": "悲著自己",
    # TY heard it (2026-12-25): the second 寶 is ㄅㄠ˙. The voice said ㄘㄢˊ ㄅㄠˊ ㄅㄠˇ, falling to 170 Hz; with 包 the
    # first is low and the second short and light, as the voice itself reads 寶寶 in every other line (measured in all 25).
    # The dictionaries (簡編本 寶寶, 重編本 蠶寶寶) write ㄅㄠˇ ㄅㄠˇ, so the zhuyin on the screen stays.
    "蠶寶寶": "蠶寶包",
    "會長出新": "會掌出新",
    "不會再長": "不會再掌",  # voice said ㄔㄤˊ (compared with 掌 and 常); ㄓㄤˇ
    "積木倒了": "積木島了",  # voice said ㄉㄠˋ (compared with 島 and 到); ㄉㄠˇ
    "蓋的倒了": "蓋的島了",
    # stories, measured on the live clips against 島 and 到 (2026-12-25); TY: 「6 句都重錄」. 倒 for pouring stays ㄉㄠˋ.
    "沙堡倒了": "沙堡島了",
    "沙堡為什麼倒了": "沙堡為什麼島了",
    "塔倒了": "塔島了",
    "塔為什麼倒了": "塔為什麼島了",
    "倒掉的積木塔": "島掉的積木塔",
    # TY heard it on an iPhone (2026-12-29): 「語音 卡 唸成 洽」. In all five lines about the kite the voice said ㄑㄧㄚˇ
    # (a bright ㄑ hiss, the same as 洽 in the same line); ㄎㄚˇ, as in 卡車. 佧 is only ㄎㄚˇ.
    "卡在": "佧在",
    # TY heard it (2026-12-25): after 沒有 the voice said 風 as ㄈㄥˋ (260 falling to 173 Hz, the same as 諷 in the
    # same line); ㄈㄥ. With 封 it stays high and level. The other lines with 風 match 封 already (all 90 compared).
    "沒有風": "沒有封",
    # 說一說 with the 認識注音 pictures, compared with 島 and 到, 甘 and 錢 in the same lines
    "會倒掉": "會島掉",  # voice said ㄉㄠˋ; ㄉㄠˇ
    "吹乾": "吹甘",  # voice said ㄑㄧㄢˊ; ㄍㄢ
    "還回去": "環回去",  # voice said ㄏㄞˊ (compared with 環 and 孩 in the same line); ㄏㄨㄢˊ
    "不容易倒": "不容易島",  # voice said ㄉㄠˋ; ㄉㄠˇ
    "比較不會倒": "比較不會島",  # voice said ㄉㄠˋ; ㄉㄠˇ
    "怎麼種花": "怎麼眾花",  # voice said ㄓㄨㄥˇ; ㄓㄨㄥˋ ㄏㄨㄚ
    "長多高，用什麼量": "長多高，用什麼良",  # voice said ㄌㄧㄤˋ; ㄌㄧㄤˊ
    # 跟波波說 sentences, the pitch and sound compared with the stand-ins in the same line
    "彈吉他": "談吉他",  # voice said ㄉㄢˋ; ㄊㄢˊ
    "轉啊轉": "賺啊賺",  # the first was ㄓㄨㄢˇ; ㄓㄨㄢˋ
    "籃框": "籃筐",  # voice said ㄎㄨㄤˋ; ㄌㄢˊ ㄎㄨㄤ (簡編本)
    "剝了": "波了",  # voice said ㄅㄠ; ㄅㄛ (簡編本)
    "119": "一一九",  # not 一百一十九
    "110": "一一零",
    # 小小探險家, the later batches, each under its own heading so the branches do not meet
    # --- dino
    # compared with same-sounding characters in the same lines (2026-12-25)
    "哪隻恐龍": "哪之恐龍",  # voice said ㄓˇ; ㄓ
    "長著羽毛": "掌著羽毛",  # voice said ㄔㄤˊ; ㄓㄤˇ
    "鳥會長": "鳥會掌",
    "一年長一圈": "一年掌一圈",
    "長不好": "掌不好",  # voice said ㄔㄤˊ; ㄓㄤˇ
    "花瓶倒了": "花瓶島了",  # voice said ㄉㄠˋ; ㄉㄠˇ
    "剛剛倒的": "剛剛到的",  # voice said ㄉㄠˇ here; for pouring ㄉㄠˋ
    "昨天倒的": "昨天到的",
    "才倒的": "才到的",
    "剛倒的": "剛到的",
    "時候倒的": "時候到的",

    # 小小探險家, TY on an iPhone 2026-12-26: 「語音有錯 地發音發成ㄉㄜ 但要是ㄉㄧ、」. Then every line of the unit
    # was compared with stand-ins for its characters that have more than one reading.
    "下面的地": "下面的第",  # voice said ㄉㄜ˙; ㄉㄧˋ
    "地底下": "第底下",
    "都會飄": "兜會飄",  # voice said ㄉㄨ; ㄉㄡ
    "乾玉米粒": "甘玉米粒",  # voice said ㄑㄧㄢˊ; ㄍㄢ
    "再擦乾": "再擦甘",
    "數一數樹幹": "鼠一數樹幹",  # voice said ㄕㄨˋ; ㄕㄨˇ
    "每天量一量": "每天良一量",  # voice said ㄌㄧㄤˋ; ㄌㄧㄤˊ
    "小芽、長高": "小芽、掌高",  # voice said ㄔㄤˊ; ㄓㄤˇ
    "藕長在": "藕掌在",
    "捲成長長的": "捲成常常的",  # voice said ㄓㄤˇ; ㄔㄤˊ

    # --- sea
    # compared with stand-ins in the same lines (2026-12-25); readings from 簡編本 (當作, 酵母)
    "當成什麼吃掉": "蕩成什麼吃掉",  # voice said ㄉㄤ; ㄉㄤˋ
    "當成水母": "蕩成水母",
    "當馬路": "蕩馬路",
    "都會走到": "兜會走到",  # voice said ㄉㄨ; ㄉㄡ
    "酵母": "孝母",  # ㄐㄧㄠˋ and ㄒㄧㄠˋ hard to tell apart in the voice; ㄒㄧㄠˋ ㄇㄨˇ

    # --- listen
    # compared with the stand-ins in the same lines, by sound and pitch
    "沙漠很乾": "沙漠很甘",  # voice said ㄑㄧㄢˊ; ㄍㄢ
    "什麼在轉": "什麼在賺",  # the voice said ㄓㄨㄢˇ in these three; ㄓㄨㄢˋ
    "推著另一個轉": "推著另一個賺",
    "葉片轉得": "葉片賺得",
    "塞滿木": "腮滿木",  # voice said ㄙㄞˋ; ㄙㄞ
    "塞滿棉": "腮滿棉",

    # --- body
    # each compared in its own line with characters that have only one reading, and with 簡編本
    "巴會再長": "巴會再掌",  # voice said ㄔㄤˊ; ㄓㄤˇ
    "才能長大": "才能掌大",  # voice said ㄔㄤˊ; ㄓㄤˇ
    "海獺": "海榻",  # voice said ㄊㄚˇ; ㄊㄚˋ, as in 水獺
    "的，不會乾": "的，不會甘",  # voice said ㄑㄧㄢˊ; ㄍㄢ
    "聽彈回來": "聽談回來",  # voice said ㄉㄢˋ; ㄊㄢˊ
    "塞住": "腮住",  # voice said it in the fourth tone; ㄙㄞ
    "結出": "節出",  # voice said ㄐㄧㄝ; ㄐㄧㄝˊ
    "真的在轉": "真的在賺",  # voice said ㄓㄨㄢˇ; ㄓㄨㄢˋ, going round
    # then every place with a character that has more than one reading (623) was compared the same way
    "都會放屁": "兜會放屁",  # voice said ㄉㄨ; ㄉㄡ
    "放進去的數字，都會": "放進去的數字，兜會",  # voice said ㄉㄨ; ㄉㄡ
    "土裡鑽洞": "土裡鑽動",  # voice said ㄗㄨㄢˋ, the tool; ㄗㄨㄢ
    "叔叔阿姨": "孰鼠阿姨",  # voice said ㄕㄨ ㄕㄨ; ㄕㄨˊ ˙ㄕㄨ (its own light tone falls low, as in 婆婆)
    # calls of the guide: the voice said 啦 low, as in 好啦 (measured against 拉 and 喇); ㄌㄚ
    "啦啦啦": "拉拉拉",
    "喀啦喀啦": "喀拉喀拉",

    # --- ride
    # every place with a character that has more than one reading (90 of them) compared with stand-ins in the same line
    "的泥巴地，": "的泥巴第，",  # voice said ㄉㄜ˙; ㄉㄧˋ
    "身體往後倒": "身體往後島",  # voice said ㄉㄠˋ; ㄉㄠˇ
    "身體往前倒": "身體往前島",
    "上又彈回": "上又談回",  # voice said ㄉㄢˋ in these; ㄊㄢˊ
    "籃球彈起": "籃球談起",
    "彈不太": "談不太",
    "又會彈了": "又會談了",
    "會夾住輪": "會頰住輪",  # voice said ㄐㄧㄚ; ㄐㄧㄚˊ (簡編本)
    "當作自己的家": "蕩作自己的家",  # ㄉㄤˋ ㄗㄨㄛˋ (簡編本)
    "蛋當椅": "蛋蕩椅",  # voice said ㄉㄤ; ㄉㄤˋ
    "靠上面轉的": "靠上面賺的",  # going round: ㄓㄨㄢˋ, the voice did not follow 賺 here
    "後面的輪子轉": "後面的輪子賺",
    "讓馬達轉": "讓馬達賺",
    "靠會轉的": "靠會賺的",
    "越轉越慢": "越賺越慢",
    "羽毛會被": "羽毛惠被",  # voice was nearer 塊 and 回 than 惠; ㄏㄨㄟˋ

    # --- grow
    "橘子剝開": "橘子波開",  # voice said ㄅㄠ; ㄅㄛ (簡編本)
    "弓夾在": "弓頰在",  # voice said ㄐㄧㄚ; ㄐㄧㄚˊ (簡編本)
    "椰子": "爺子",  # voice said ㄧㄝ, level and high, in every line; ㄧㄝˊ (簡編本)
    "椰菜": "爺菜",
    "椰肉": "爺肉",
    "遊隼": "遊準",  # voice said ㄙㄨㄣˇ; ㄓㄨㄣˇ (教育部國語辭典)

    # --- wild
    "包吐的絲": "包土的絲",  # after 蠶寶寶 above; voice said ㄊㄨˋ; ㄊㄨˇ
    "推別隻獨": "推別之獨",  # voice said ㄓˇ; ㄓ
    "沙漠好乾": "沙漠好甘",  # voice said ㄑㄧㄢˊ; ㄍㄢ
    "雲都是好多": "雲兜是好多",  # voice said ㄉㄨ; ㄉㄡ
    "一樣轉一圈": "一樣賺一圈",  # going round: voice said ㄓㄨㄢˇ; ㄓㄨㄢˋ
    "輪子怎麼轉": "輪子怎麼賺",

    # --- daily
    "慢慢就長大": "慢慢就掌大",  # voice said ㄔㄤˊ; ㄓㄤˇ
    "前面那塊倒了": "前面那塊島了",  # voice said ㄉㄠˋ; ㄉㄠˇ
    "不倒翁推不倒": "不倒翁推不島",
    "倒水進去": "到水進去",  # voice said ㄉㄠˇ; for pouring ㄉㄠˋ
    "倒水在上面": "到水在上面",
    "有好吃的，也": "有郝吃的，也",  # voice said ㄏㄠˋ; ㄏㄠˇ
    "乾乾淨淨": "甘甘淨淨",  # the second was ㄑㄧㄢˊ; ㄍㄢ
    "眼鏡就看清楚": "眼鏡就瞰清楚",  # voice said ㄎㄢ; ㄎㄢˋ
    "計量一量": "計良一量",  # the first was ㄌㄧㄤˋ; ㄌㄧㄤˊ
    "種下去的花": "眾下去的花",  # voice said ㄓㄨㄥˇ; ㄓㄨㄥˋ
    "馬達轉一轉": "馬達賺一賺",  # going round; ㄓㄨㄢˋ
    "轉起來把空氣": "賺起來把空氣",
    "橡皮筋的": "橡皮金的",  # voice said ㄐㄧㄥ; ㄐㄧㄣ
    "擂茶": "雷茶",  # voice said ㄌㄟˋ; ㄌㄟˊ (簡編本)

    # --- 卡 was missing from the characters looked at (2026-12-29)
    # Then about 4,300 places in the whole app were compared the same way: 115 more characters with two readings, and the
    # earlier ones in the units that had not been looked at. These were wrong; readings as the screen shows them or 簡編本.
    "都會": "兜會",  # voice said ㄉㄨ, as in 大都會; ㄉㄡ
    "長在": "掌在",  # voice said ㄔㄤˊ; ㄓㄤˇ
    "長了兩": "掌了兩",
    "蝌蚪長大": "蝌蚪掌大",
    "牽著手": "牽著 手",  # voice said the word 著手, ㄓㄨㄛˊ; ㄓㄜ˙. The space keeps the two apart, it makes no pause
    "拉著手": "拉著 手",
    "看著火": "看著 火",  # voice said the word 著火, ㄓㄠˊ; ㄓㄜ˙
    "好著急": "好 著急",  # voice said ㄓㄜ˙; ㄓㄠˊ ㄐㄧˊ
    "雪地還沒": "雪地孩沒",  # voice said ㄏㄨㄢˊ; ㄏㄞˊ
    "陽台種": "陽台眾",  # voice said ㄓㄨㄥˇ, as in 種子; ㄓㄨㄥˋ
    "在種什麼": "在眾什麼",
    "在種小番茄": "在眾小番茄",
    "種一朵花": "眾一朵花",
    "小兔教小恐龍": "小兔交小恐龍",  # voice said ㄐㄧㄠˋ, as in 教室; ㄐㄧㄠ
    "熊貓教小狗": "熊貓交小狗",
    "怎麼教小狗": "怎麼交小狗",
    "量體溫": "良體溫",  # voice said ㄌㄧㄤˋ; ㄌㄧㄤˊ
    "刨冰": "抱冰",  # voice said ㄆㄠˊ; ㄅㄠˋ
    "桑葚": "桑慎",  # voice said ㄖㄣˋ; ㄕㄣˋ
    "炸雞": "閘雞",  # voice said ㄓㄚˋ, as in 炸彈; ㄓㄚˊ
    "繃帶": "崩帶",  # voice said ㄅㄥˋ; ㄅㄥ
    "簸箕": "擘箕",  # voice said ㄅㄛˇ; ㄅㄛˋ
    "夾子": "頰子",  # voice said ㄐㄧㄚ in these; ㄐㄧㄚˊ
    "什麼夾麵": "什麼頰麵",
    "筷子夾不": "筷子頰不",
    "就夾起來": "就頰起來",
    "帆布袋": "凡布袋",  # voice said ㄈㄢ; ㄈㄢˊ
    "在帆上": "在凡上",
    "相框": "相筐",  # voice said ㄎㄨㄤˋ; ㄎㄨㄤ, as in 籃框
    "假髮": "假法",  # voice said ㄈㄚˋ; ㄈㄚˇ
    "請理髮": "請理法",
    "吐司": "土司",  # voice said ㄊㄨˋ in one of them; ㄊㄨˇ
    "滴答": "滴搭",  # voice said ㄉㄚˊ; ㄉㄧ ㄉㄚ
    "悄悄話": "巧巧話",  # voice said ㄑㄧㄠ ㄑㄧㄠ; ㄑㄧㄠˇ ㄑㄧㄠˇ
    "變更大": "變 更大",  # voice said the word 變更, ㄍㄥ; ㄍㄥˋ
    "變更熱": "變 更熱",
    # 寵物開店 (js/math-till.js): a number 一 before 加 stays ㄧ; voice said ㄧˋ.
    "一加九，": "衣加九，",
    "一加二加七，": "衣加二加七，",
    "一加三加六，": "衣加三加六，",
    "一加四加五，": "衣加四加五，",
    "輕輕彈一下。": "輕輕談一下。",  # voice said ㄉㄢˋ; ㄊㄢˊ
    # going round: the voice said ㄓㄨㄢˇ, as in 轉彎; ㄓㄨㄢˋ
    "電風扇在轉": "電風扇在賺",
    "轉呀轉": "賺呀賺",
    "轉圈": "賺圈",
    "邊轉，": "邊賺，",
    "邊轉？": "邊賺？",
    "怎麼轉？": "怎麼賺？",
    "轉的方向": "賺的方向",
    "地球在轉": "地球在賺",
    "繞著土星轉": "繞著土星賺",
    "這一盤，都是紅色": "這一盤，兜是紅色",  # voice said ㄉㄨ; ㄉㄡ
    "照箭頭轉": "照箭頭賺",  # the wheel goes round: ㄓㄨㄢˋ (簡編本)
    "轉到最下面": "賺到最下面",
    "繞著誰轉": "繞著誰賺",
    "螺旋槳轉。": "螺旋槳賺。",
    "轉得好快": "賺得好快",
    "淋巴液": "淋巴葉",  # voice said ㄧˋ (compared with 葉 and 義 in the same line); ㄧㄝˋ (簡編本)
    "紅色的液體": "紅色的葉體",  # the same in the two older lines
    "黏液": "黏葉",
    "啵啵啵": "波波波",  # voice fell on every one; three level ㄅㄛ, as the straw in the milk tea sounds
    "沒有乾": "沒有甘",  # voice said ㄑㄧㄢˊ; ㄍㄢ
    # --- 寵物救援隊 (2027-01-02)
    "快點乾？": "快點甘？",  # voice said ㄑㄧㄢˊ; ㄍㄢ
    "弄乾，": "弄甘，",
    "會卡得": "會佧得",  # close to ㄑㄧㄚˇ; ㄎㄚˇ
    "怎麼樣": "怎么樣",  # voice said 「怎模樣」 (ㄇㄛˊ), only in these two words; ˙ㄇㄜ (簡編本)
    "怎麼辦": "怎么辦",
    # --- 認識注音，選聲調 (2027-01-02), the pitch of every asked character compared with the other tones in the same line
    "的帆，": "的凡，",  # voice said ㄈㄢ; ㄈㄢˊ
    "刺蝟": "刺胃",  # voice said ㄨㄟˊ, the same as 圍 in the same line; ㄨㄟˋ (簡編本)
    "的蝟，": "的胃，",  # voice said ㄨㄟˊ; ㄨㄟˋ

    # --- end
}

# A line that was in READ_AS already and got one more stand-in: its clip needs a third name.
READ_AS_AGAIN = {"滴答響": 2, "怎麼樣": 2, "怎麼辦": 2}


def read_as(spoken: str) -> str:
    for word, said in READ_AS.items():
        spoken = spoken.replace(word, said)
    return spoken


def clip_name(text: str, spoken: str = "") -> str:
    if text.startswith(ENGLISH_PREFIX):
        digest = hashlib.sha1(f"en-jenny-v1:{text}".encode("utf-8")).hexdigest()[:12]
        return f"{digest}.mp3"
    # Lines with a blank get their own name, so a clip recorded the old way (blank read
    # aloud) can never be picked up again, and browsers fetch the new file. The same goes
    # for lines with a retuned syllable.
    key = f"blank-pause:{text}" if BLANK.search(text) else text
    reread = "".join(f"{ch}{rev}" for ch, rev in sorted(REREAD.items()) if ch in text)
    if reread:
        key = f"reread-{reread}:{key}"
    if any(word in text for word in READ_AS):
        again = max((rev for word, rev in READ_AS_AGAIN.items() if word in text), default=1)
        key = f"read-as-v{again}:{key}"
    if MADE_TONE.match(spoken or ""):
        key = f"made-tone-v1:{key}"
    if TOKEN.search(spoken or ""):
        key = f"held-slow-v1:{text}" if "{~" in spoken else f"syllable-v1:{text}"
        # v2: cut by the voice's word timings, not voiced stretches (see word_spans). A line
        # that is only the symbol was never cut, so it keeps its name.
        if "{~" in spoken and not TOKEN.fullmatch(spoken.strip("，。！？、：；")):
            key = key.replace("held-slow-v1", "held-slow-v2", 1)
        recorded = "".join(f"{sym}{rev}" for sym, (_, rev) in sorted(RECORDED.items()) if f"{{~{sym}}}" in spoken)
        if recorded:
            key = f"recorded-{recorded}:{key}"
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


# A line that ends in 「，」 (the numbers of 小小探險家's cards, 「一，」) runs straight on into the next
# recording: of the second of quiet the voice leaves after it, RUN_ON seconds stay.
RUN_ON = 0.2
CUT_TAIL = f"areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence={RUN_ON},areverse,"


def level(raw: Path, dest: Path, run_on: bool = False) -> None:
    """Encode raw to dest at TARGET_LUFS."""
    gain = TARGET_LUFS - loudness(raw)
    # Encoding to 32 kbps shifts loudness a little, so measure the result and
    # correct the gain until the clip lands within 0.2 LU of the target.
    for _ in range(3):
        subprocess.run(
            [
                "ffmpeg", "-y", "-i", str(raw),
                "-af", f"{CUT_TAIL if run_on else ''}volume={gain:.2f}dB",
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


async def synthesize_english(text: str, dest: Path) -> None:
    raw = dest.with_suffix(".raw.mp3")
    last_error = None
    for attempt in range(4):
        try:
            await edge_tts.Communicate(text, ENGLISH_VOICE, rate=ENGLISH_RATE).save(str(raw))
            level(raw, dest)
            raw.unlink(missing_ok=True)
            return
        except Exception as exc:  # noqa: BLE001 - retry transient voice errors
            last_error = exc
            await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"failed to synthesize {text!r}: {last_error}")


def on_tone(x, tone: int, rate: int = 24000):
    """One recorded syllable with its pitch moved onto TONE_SHAPES[tone] (Praat overlap-add:
    the mouth's sound stays, only the pitch and a little of the length change)."""
    import numpy as np
    import parselmouth
    from parselmouth.praat import call
    regions = voiced_regions(x, rate)
    if not regions:
        raise RuntimeError("no voiced syllable")
    start = regions[0][0] / rate
    end = regions[-1][1] / rate
    shape, length = TONE_SHAPES[tone]
    sound = parselmouth.Sound(x / 32768, rate)
    work = call(sound, "To Manipulation", 0.005, 110, 420)
    tier = call(work, "Extract pitch tier")
    call(tier, "Remove points between", 0, sound.duration)
    for index, hz in enumerate(shape):
        call(tier, "Add point", start + (end - start) * index / (len(shape) - 1), hz)
    call([tier, work], "Replace pitch tier")
    # Not longer or shorter than a third, so the consonant next to the voice is not smeared.
    ratio = min(1.33, max(0.75, (length + 40) / 1000 / (end - start)))
    timing = call("Create DurationTier", "length", 0, sound.duration)
    for at, value in [(start, 1), (start + 0.001, ratio), (end - 0.001, ratio), (end, 1)]:
        call(timing, "Add point", at, value)
    call([timing, work], "Replace duration tier")
    out = call(work, "Get resynthesis (overlap-add)")
    return np.asarray(out.values[0]) * 32768


async def synthesize_made_tone(char: str, tone: int, dest: Path) -> None:
    import numpy as np
    last_error = None
    for attempt in range(4):
        try:
            source = dest.with_suffix(".source.mp3")
            await edge_tts.Communicate(char, VOICE, rate=RATE).save(str(source))
            x = on_tone(decode(source), tone)
            raw = dest.with_suffix(".raw.wav")
            subprocess.run(
                ["ffmpeg", "-y", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-", str(raw)],
                input=np.clip(x, -32768, 32767).astype(np.int16).tobytes(),
                check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
            source.unlink(missing_ok=True)
            level(raw, dest)
            raw.unlink(missing_ok=True)
            return
        except Exception as exc:  # noqa: BLE001 - retry transient voice errors
            last_error = exc
            await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"failed to make tone {tone} of {char!r}: {last_error}")


async def synthesize(text: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    made = MADE_TONE.match(text)
    if made:
        await synthesize_made_tone(made.group(1), int(made.group(2)), dest)
        return
    if text.startswith(ENGLISH_PREFIX):
        await synthesize_english(text[len(ENGLISH_PREFIX):], dest)
        return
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
            level(raw, dest, text.endswith("，"))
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
        if not before and len(regions) == 1:
            spans.append((match.group(1), 0, len(x)))
        elif not before:
            first, second = regions[0], regions[1]
            spans.append((match.group(1), 0, min(second[0], first[1] + 480)))
        elif bare.rstrip("，。！？、：；").endswith("@") and match.end() >= len(text.rstrip("，。！？、：；")):
            prev, last = regions[-2], regions[-1]
            spans.append((match.group(1), prev[1], len(x)))
        else:
            raise ValueError(f"{{{match.group(1)}}} must be the first or last syllable: {text!r}")
    return spans


async def save_with_words(text: str, dest: Path) -> list:
    """Record text and return its words as (text, start s, end s) from the voice's own word
    timings."""
    words = []
    with open(dest, "wb") as out:
        async for chunk in edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary").stream():
            if chunk["type"] == "audio":
                out.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 1e7
                words.append((chunk["text"], start, start + chunk["duration"] / 1e7))
    return words


def dip(x, around: float, before: float = 0.06, after: float = 0.03, rate: int = 24000) -> int:
    """The quietest 10 ms near `around` seconds: where one syllable ends and the next begins."""
    import numpy as np
    hop = int(rate * 0.005)
    lo = max(0, int((around - before) * rate))
    hi = min(len(x) - hop * 2, int((around + after) * rate))
    if hi <= lo:
        return min(max(int(around * rate), 0), len(x))
    starts = list(range(lo, hi, hop))
    energy = [np.sqrt(np.mean(x[i:i + hop * 2] ** 2)) for i in starts]
    return starts[int(np.argmin(energy))] + hop


def word_spans(text: str, x, words, rate: int = 24000):
    """Sample spans of the {~ㄅ} syllables, found from the voice's word timings.

    Voiced stretches alone merged a symbol with its neighbour when no voiceless sound came
    between them (是ㄌ, 虎的ㄌ, 找ㄇ, ㄔ在), so the splice took the neighbour with it: TY heard
    「ㄌ，老虎的ㄌ。」 with 老虎 gone (2026-12-20). The word timings run a fixed lead ahead of the
    audio, taken from where the sound starts; each cut then goes to the quietest point near
    the timed boundary."""
    import numpy as np
    stand = TOKEN.sub(lambda m: m.group(1)[1:], text)
    if not words:
        raise RuntimeError(f"no word timings for {stand!r}")
    hop = int(rate * 0.005)
    energy = np.array([np.sqrt(np.mean(x[i:i + hop * 2] ** 2)) for i in range(0, len(x) - hop * 2, hop)])
    lead = int(np.argmax(energy > energy.max() * 0.02)) * hop / rate - words[0][1]
    core = stand.strip("，。！？、：；")
    spans = []
    for match in TOKEN.finditer(text):
        sym = match.group(1)[1:]
        before = TOKEN.sub("@", text[:match.start()]).strip("，。！？、：；")
        after = TOKEN.sub("@", text[match.end():]).strip("，。！？、：；")
        if not before:
            index = 0
        elif not after:
            index = len(words) - 1
        else:
            raise ValueError(f"{{{match.group(1)}}} must be the first or last syllable: {text!r}")
        if words[index][0] != sym:
            raise RuntimeError(f"word timings of {stand!r} do not have {sym} alone: {words}")
        if len(words) == 1:
            spans.append((match.group(1), 0, len(x)))
        elif index == 0:
            spans.append((match.group(1), 0, dip(x, words[1][1] + lead)))
        else:
            spans.append((match.group(1), dip(x, words[index][1] + lead), len(x)))
    return spans


def boost_onset(seg, db: float, rate: int = 24000):
    """Raise the sound before the voice starts by db; the vowel keeps its level."""
    import numpy as np
    regions = voiced_regions(seg, rate)
    if not regions or not db:
        return seg
    at = regions[0][0]
    gain = np.ones(len(seg))
    ramp = min(int(rate * 0.03), at)
    gain[:at] = 10 ** (db / 20)
    if ramp:
        gain[at - ramp:at] = np.linspace(10 ** (db / 20), 1, ramp)
    return seg * gain


def hiss_join(hiss_src, held: float, db: float, vowel_src, work: Path, rate: int = 24000):
    """The sound before the voice in hiss_src, held to `held` seconds (time-stretched) and
    raised db, joined over 12 ms to the voiced part of vowel_src."""
    import numpy as np
    at = voiced_regions(hiss_src, rate)[0][0]
    hiss = hiss_src[:at]
    seg_in = work.with_suffix(".hiss.wav")
    seg_out = work.with_suffix(".hiss2.wav")
    subprocess.run(
        ["ffmpeg", "-y", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "-", str(seg_in)],
        input=np.clip(hiss, -32768, 32767).astype(np.int16).tobytes(),
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(seg_in), "-af", f"rubberband=tempo={len(hiss) / (held * rate):.4f}", str(seg_out)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    hiss = decode(seg_out, rate) * 10 ** (db / 20)
    seg_in.unlink(missing_ok=True)
    seg_out.unlink(missing_ok=True)
    vowel = vowel_src[voiced_regions(vowel_src, rate)[0][0]:].copy()
    fade = int(rate * 0.012)
    hiss[-fade:] *= np.linspace(1, 0, fade)
    vowel[:fade] *= np.linspace(0, 1, fade)
    return np.concatenate([hiss[:-fade], hiss[-fade:] + vowel[:fade], vowel[fade:]])


def splice(x, start: int, end: int, seg, rate: int = 24000):
    """Put seg in place of x[start:end], joined with 10 ms fades."""
    import numpy as np
    seg = seg.copy()
    fade = min(int(rate * 0.01), len(seg) // 4)
    head = x[:start].copy()
    if fade and len(head) > fade:
        seg[:fade] *= np.linspace(0, 1, fade)
        head[-fade:] *= np.linspace(1, 0, fade)
    tail = x[end:].copy()
    if fade and len(tail) > fade:
        seg[-fade:] *= np.linspace(1, 0, fade)
        tail[:fade] *= np.linspace(0, 1, fade)
    return np.concatenate([head, seg, tail])


def syllable_only(x, rate: int = 24000):
    """A one-syllable recording without the quiet around it: from where the sound starts (the
    puff of ㄆ and the hiss of ㄏ ㄑ come well before the voice, up to 260 ms) to 40 ms after
    the voice ends."""
    import numpy as np
    regions = voiced_regions(x, rate)
    if not regions:
        raise RuntimeError("no voiced syllable")
    hop, win = int(rate * 0.01), int(rate * 0.02)
    energy = np.array([np.sqrt(np.mean(x[i:i + win] ** 2)) for i in range(0, max(1, len(x) - win), hop)])
    onset = int(np.argmax(energy > energy.max() * 0.006)) * hop
    a = max(0, min(onset, regions[0][0]) - int(rate * 0.02))
    b = min(len(x), regions[-1][1] + int(rate * 0.04))
    return x[a:b]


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
    """Record a line with {~ㄅ} symbols: the line as usual, then each symbol said slowly on its
    own, put in place of that symbol's syllable."""
    import numpy as np
    stand = TOKEN.sub(lambda m: m.group(1)[1:], text)
    last_error = None
    for attempt in range(4):
        try:
            a_path = dest.with_suffix(".stand.mp3")
            words = await save_with_words(stand, a_path)
            x = decode(a_path)
            slow = {}
            for sym in sorted({name[1:] for name in TOKEN.findall(text)}):
                if sym in RECORDED:
                    slow[sym] = decode(RECORDED[sym][0])
                    continue
                s_path = dest.with_suffix(".slow.mp3")
                src, src_rate = SLOW_SOURCE.get(sym, (sym, HOLD_RATE))
                await edge_tts.Communicate(src, VOICE, rate=src_rate).save(str(s_path))
                slow[sym] = boost_onset(syllable_only(decode(s_path)), ONSET_BOOST.get(sym, 0))
                if sym in HISS_FROM:
                    h_text, held, db = HISS_FROM[sym]
                    await edge_tts.Communicate(h_text, VOICE, rate=RATE).save(str(s_path))
                    slow[sym] = hiss_join(syllable_only(decode(s_path)), held, db, slow[sym], dest)
                s_path.unlink(missing_ok=True)
            whole = TOKEN.fullmatch(text.strip("，。！？、：；"))
            if whole:
                # A line that is just the symbol keeps a little quiet around it, as the voice
                # does; loudness cannot be measured on less than 0.4 s either.
                pad = np.zeros(int(24000 * 0.25))
                x = np.concatenate([pad, slow[whole.group(1)[1:]], pad])
            else:
                regions = voiced_regions(x)
                spans = []
                for name, s0, s1 in word_spans(text, x, words):
                    inside = [(r0, r1) for r0, r1, _ in regions if r1 > s0 and r0 < s1]
                    if not inside:
                        raise RuntimeError(f"no voiced {name} found in {text!r}")
                    # From the quiet before the syllable (or the line's start), so the old
                    # syllable's puff or hiss does not stay in front of the new one; a symbol
                    # at the end keeps the quiet after its voice.
                    spans.append((name, s0, s1 if s1 < len(x) else min(s1, inside[-1][1] + 960)))
                # Last span first, so the earlier span's sample numbers stay right.
                for name, s0, s1 in sorted(spans, key=lambda span: -span[1]):
                    x = splice(x, s0, s1, slow[name[1:]])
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
    if all(name.startswith("~") for name in TOKEN.findall(text)):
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
    old = json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.exists() else {}
    by_text = {}
    gains = {}
    pending = []
    for row in rows:
        text = row["text"]
        if text.startswith(SOUND_PREFIX):
            if not (ROOT / row["src"]).exists():
                raise SystemExit(f"missing sound for {text}: {row['src']}")
            by_text[text] = row["src"]
            continue
        # A story told by a voice of its own (docs/voices.md) is never recorded here.
        if row.get("voice"):
            told = old.get("voices", {}).get(row["voice"], {}).get(text)
            if told:
                by_text[text] = told
            else:
                print(f"not recorded yet by {row['voice']}: {text}", flush=True)
            continue
        if text.startswith(TAIGI_PREFIX):
            if not row.get("src") or not (ROOT / row["src"]).exists():
                raise SystemExit(f"missing 台語 recording for {text}: {row.get('src')}")
            by_text[text] = row["src"]
            gains[row["src"]] = round(10 ** ((TARGET_LUFS - loudness(ROOT / row["src"])) / 20), 3)
            continue
        spoken = text if text.startswith(ENGLISH_PREFIX) else read_as(row.get("spoken") or text)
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
        "gain": gains,
        "voices": old.get("voices", {}),
    }
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"wrote {MANIFEST} ({len(by_text)} clips)", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
