(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.slow = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 「慢慢說」 of 跟波波說: the word one character at a time, then whole. A character alone gives the
  // voice no word to go by, so it takes the commonest reading: 地 was ˙ㄉㄜ in 草地, 彈 ㄉㄢˋ in 彈吉他
  // (TY, 2026-12-25: 「改」). Here the zhuyin on the screen picks the recording.

  const MARK = ["", "", "ˊ", "ˇ", "ˋ"];
  const zhuyinOf = (syl) => (syl.t === 5 ? `˙${syl.i}${syl.f}` : `${syl.i}${syl.f}${MARK[syl.t] || ""}`);

  // Characters the voice reads differently alone, and the one that is only ever read as shown. All
  // 1,340 characters of the words were recorded alone and compared with others of the same sound
  // (the voice says 弟 and 第 exactly alike), 2026-12-25.
  const INSTEAD = {
    地: { ㄉㄧˋ: "弟" }, 髮: { ㄈㄚˇ: "法" }, 炸: { ㄓㄚˊ: "閘" }, 相: { ㄒㄧㄤˋ: "像" }, 轉: { ㄓㄨㄢˋ: "賺" },
    覺: { ㄐㄧㄠˋ: "叫" }, 鑽: { ㄗㄨㄢˋ: "攥" }, 隻: { ㄓ: "知" }, 匹: { ㄆㄧ: "披" }, 種: { ㄓㄨㄥˋ: "重" },
    吐: { ㄊㄨˇ: "土" }, 漂: { ㄆㄧㄠˋ: "票" }, 興: { ㄒㄧㄥˋ: "杏" }, 蝟: { ㄨㄟˋ: "衛" }, 彈: { ㄊㄢˊ: "談" },
    教: { ㄐㄧㄠ: "交" }, 倒: { ㄉㄠˇ: "島" }, 簸: { ㄅㄛˋ: "擘" }, 薄: { ㄅㄛˋ: "擘" }, 耙: { ㄆㄚˊ: "爬" },
    夾: { ㄐㄧㄚˊ: "頰" }, 帆: { ㄈㄢˊ: "凡" }, 調: { ㄊㄧㄠˊ: "條" }, 枸: { ㄍㄡˇ: "狗" }, 卷: { ㄐㄩㄢˋ: "倦" },
    椰: { ㄧㄝˊ: "爺" }, 撢: { ㄉㄢˇ: "膽" }, 曲: { ㄑㄩ: "區" }, 馴: { ㄒㄩㄣˊ: "巡" }, 長: { ㄓㄤˇ: "掌" },
    塞: { ㄙㄞ: "腮" }, 燕: { ㄧㄢˋ: "宴" }, 浣: { ㄨㄢˇ: "碗" }, 斗: { ㄉㄡˇ: "蚪" }, 啦: { ㄌㄚ: "拉" },
    背: { ㄅㄟ: "杯" }, 獺: { ㄊㄚˋ: "踏" }, 刨: { ㄅㄠˋ: "抱" }, 差: { ㄔㄞ: "拆" }, 冠: { ㄍㄨㄢˋ: "罐" },
    行: { ㄏㄤˊ: "航" }, 參: { ㄕㄣ: "身" }, 仔: { ㄗˇ: "紫" }, 酪: { ㄌㄨㄛˋ: "落" }, 樂: { ㄩㄝˋ: "月" },
    蛤: { ㄍㄜˊ: "格" },
  };

  // Readings no character gives alone, recorded under their zhuyin: made by moving the pitch of the
  // character given here (the {=倉2} of scripts/generate_audio.py; 5 is the light tone, shaped like
  // the voice's own 的 了 們 著).
  const MADE = {
    "ㄘㄤˊ": "倉2", "ㄍㄨˊ": "姑2", "ㄓㄨㄚˇ": "抓3", "ㄙㄠˋ": "騷4",
    "˙ㄅㄚ": "巴5", "˙ㄊㄡ": "偷5", "˙ㄍㄜ": "哥5", "˙ㄇㄚ": "媽5", "˙ㄉㄧ": "低5", "˙ㄇㄟ": "妹5", "˙ㄧㄝ": "椰5",
    "˙ㄆㄛ": "坡5", "˙ㄓㄥ": "蒸5", "˙ㄌㄧㄤ": "亮5", "˙ㄏㄡ": "後5", "˙ㄐㄧㄡ": "究5", "˙ㄒㄧㄥ": "星5",
    "˙ㄆㄥ": "烹5", "˙ㄅㄛ": "波5", "˙ㄋㄧㄤ": "娘5", "˙ㄨㄚ": "蛙5", "˙ㄕ": "師5", "˙ㄚ": "阿5",
  };
  // Alone, the voice says these low and short, which is how its light tone sounds: 的 and 了 are
  // light already, and 子 奶 姐 do not differ enough from them to be made.
  const LIGHT = "的得了們著子奶姐";
  // 掃 is ㄙㄠˇ alone, 骨 ㄍㄨˇ, 藏 ㄗㄤˋ, 爪 ㄓㄠˇ: these characters take the made reading.
  const MADE_FOR = { 掃: "ㄙㄠˋ", 骨: "ㄍㄨˊ", 藏: "ㄘㄤˊ", 爪: "ㄓㄨㄚˇ" };

  function soundOf(ch, zhuyin) {
    if (INSTEAD[ch] && INSTEAD[ch][zhuyin]) return INSTEAD[ch][zhuyin];
    if (zhuyin[0] === "˙" ? !LIGHT.includes(ch) && MADE[zhuyin] : MADE_FOR[ch] === zhuyin) return zhuyin;
    return ch;
  }

  // What is played for each character of a word: the text of one recording each.
  function parts(word) {
    const syllables = word.syllables || [];
    return Array.from(word.text)
      .filter((ch) => /[\u4e00-\u9fff]/.test(ch))
      .map((ch, at) => (syllables[at] && syllables[at].ch === ch ? soundOf(ch, zhuyinOf(syllables[at])) : ch));
  }

  const lines = (word) => parts(word).concat(word.text);
  // How a made reading is recorded.
  const spokenOf = (part) => (MADE[part] ? `{=${MADE[part]}}` : part);

  return { INSTEAD, MADE, LIGHT, zhuyinOf, soundOf, parts, lines, spokenOf };
});
