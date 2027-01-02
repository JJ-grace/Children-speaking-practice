(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.judge = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  try {
    if (typeof require === "function") { require("./patterns.js"); require("./char-sounds.js"); }
  } catch (err) { /* browser script already loaded them */ }
  const patternApi = (typeof globalThis !== "undefined" && globalThis.BOBO && globalThis.BOBO.patterns) || { patternCue() { return ""; } };

  const S2T = {
    苹: "蘋", 面: "麵", 猫: "貓", 鸟: "鳥", 伞: "傘", 锁: "鎖", 裤: "褲",
    车: "車", 书: "書", 红: "紅", 鸡: "雞", 气: "氣", 猪: "豬", 虫: "蟲",
    脚: "腳", 计: "計", 铃: "鈴", 马: "馬",
    鱼: "魚", 云: "雲", 阳: "陽", 后: "後", 说: "說", 听: "聽", 这: "這",
    凤: "鳳",
    个: "個", 门: "門", 东: "東", 为: "為", 会: "會", 来: "來", 对: "對",
    还: "還", 让: "讓", 们: "們", 从: "從", 与: "與", 语: "語", 练: "練",
    习: "習", 识: "識", 网: "網", 络: "絡", 记: "記", 录: "錄", 妈: "媽",
    头: "頭", 风: "風", 电: "電", 灯: "燈", 飞: "飛", 见: "見", 开: "開",
    关: "關", 机: "機", 麦: "麥", 国: "國", 万: "萬", 发: "發", 只: "只",
  };

  // Heard-character readings. "-" means an empty initial or final. The last ones are what the phone
  // may write for a character of a sentence (折紙 for 摺紙, 盪秋千, 3歲).
  const PHONE_TEXT = `
冰 ㄅ ㄧㄥ 1
兵 ㄅ ㄧㄥ 1
餅 ㄅ ㄧㄥ 3
并 ㄅ ㄧㄥ 4
並 ㄅ ㄧㄥ 4
病 ㄅ ㄧㄥ 4
杯 ㄅ ㄟ 1
背 ㄅ ㄟ 4
包 ㄅ ㄠ 1
寶 ㄅ ㄠ 3
報 ㄅ ㄠ 4
爸 ㄅ ㄚ 4
巴 ㄅ ㄚ 1
把 ㄅ ㄚ 3
八 ㄅ ㄚ 1
蘋 ㄆ ㄧㄥ 2
平 ㄆ ㄧㄥ 2
瓶 ㄆ ㄧㄥ 2
葡 ㄆ ㄨ 2
泡 ㄆ ㄠ 4
拋 ㄆ ㄠ 1
跑 ㄆ ㄠ 3
爬 ㄆ ㄚ 2
貓 ㄇ ㄠ 1
毛 ㄇ ㄠ 2
帽 ㄇ ㄠ 4
冒 ㄇ ㄠ 4
媽 ㄇ ㄚ 1
馬 ㄇ ㄚ 3
罵 ㄇ ㄚ 4
麵 ㄇ ㄧㄢ 4
面 ㄇ ㄧㄢ 4
米 ㄇ ㄧ 3
蜜 ㄇ ㄧ 4
燈 ㄉ ㄥ 1
等 ㄉ ㄥ 3
蛋 ㄉ ㄢ 4
但 ㄉ ㄢ 4
淡 ㄉ ㄢ 4
單 ㄉ ㄢ 1
刀 ㄉ ㄠ 1
到 ㄉ ㄠ 4
糖 ㄊ ㄤ 2
湯 ㄊ ㄤ 1
躺 ㄊ ㄤ 3
燙 ㄊ ㄤ 4
堂 ㄊ ㄤ 2
兔 ㄊ ㄨ 4
圖 ㄊ ㄨ 2
土 ㄊ ㄨ 3
吐 ㄊ ㄨ 4
萄 ㄊ ㄠ 2
桃 ㄊ ㄠ 2
逃 ㄊ ㄠ 2
套 ㄊ ㄠ 4
太 ㄊ ㄞ 4
台 ㄊ ㄞ 2
鳥 ㄋ ㄧㄠ 3
尿 ㄋ ㄧㄠ 4
牛 ㄋ ㄧㄡ 2
扭 ㄋ ㄧㄡ 3
奶 ㄋ ㄞ 3
梨 ㄌ ㄧ 2
離 ㄌ ㄧ 2
李 ㄌ ㄧ 3
力 ㄌ ㄧ 4
老 ㄌ ㄠ 3
亮 ㄌ ㄧㄤ 4
兩 ㄌ ㄧㄤ 3
綠 ㄌ ㄩ 4
藍 ㄌ ㄢ 2
狗 ㄍ ㄡ 3
勾 ㄍ ㄡ 1
溝 ㄍ ㄡ 1
夠 ㄍ ㄡ 4
鼓 ㄍ ㄨ 3
古 ㄍ ㄨ 3
姑 ㄍ ㄨ 1
故 ㄍ ㄨ 4
果 ㄍ ㄨㄛ 3
裹 ㄍ ㄨㄛ 3
過 ㄍ ㄨㄛ 4
國 ㄍ ㄨㄛ 2
瓜 ㄍ ㄨㄚ 1
高 ㄍ ㄠ 1
糕 ㄍ ㄠ 1
告 ㄍ ㄠ 4
口 ㄎ ㄡ 3
扣 ㄎ ㄡ 4
哭 ㄎ ㄨ 1
苦 ㄎ ㄨ 3
褲 ㄎ ㄨ 4
庫 ㄎ ㄨ 4
花 ㄏ ㄨㄚ 1
華 ㄏ ㄨㄚ 2
畫 ㄏ ㄨㄚ 4
河 ㄏ ㄜ 2
何 ㄏ ㄜ 2
喝 ㄏ ㄜ 1
合 ㄏ ㄜ 2
火 ㄏ ㄨㄛ 3
伙 ㄏ ㄨㄛ 3
貨 ㄏ ㄨㄛ 4
猴 ㄏ ㄡ 2
侯 ㄏ ㄡ 2
後 ㄏ ㄡ 4
虎 ㄏ ㄨ 3
呼 ㄏ ㄨ 1
湖 ㄏ ㄨ 2
紅 ㄏ ㄨㄥ 2
洪 ㄏ ㄨㄥ 2
黃 ㄏ ㄨㄤ 2
黑 ㄏ ㄟ 1
雞 ㄐ ㄧ 1
幾 ㄐ ㄧ 3
寄 ㄐ ㄧ 4
機 ㄐ ㄧ 1
蕉 ㄐ ㄧㄠ 1
焦 ㄐ ㄧㄠ 1
交 ㄐ ㄧㄠ 1
腳 ㄐ ㄧㄠ 3
叫 ㄐ ㄧㄠ 4
球 ㄑ ㄧㄡ 2
求 ㄑ ㄧㄡ 2
秋 ㄑ ㄧㄡ 1
氣 ㄑ ㄧ 4
七 ㄑ ㄧ 1
西 ㄒ ㄧ 1
洗 ㄒ ㄧ 3
細 ㄒ ㄧ 4
香 ㄒ ㄧㄤ 1
想 ㄒ ㄧㄤ 3
象 ㄒ ㄧㄤ 4
星 ㄒ ㄧㄥ 1
醒 ㄒ ㄧㄥ 3
心 ㄒ ㄧㄣ 1
新 ㄒ ㄧㄣ 1
熊 ㄒ ㄩㄥ 2
雄 ㄒ ㄩㄥ 2
兄 ㄒ ㄩㄥ 1
鞋 ㄒ ㄧㄝ 2
寫 ㄒ ㄧㄝ 3
謝 ㄒ ㄧㄝ 4
些 ㄒ ㄧㄝ 1
蟹 ㄒ ㄧㄝ 4
豬 ㄓ ㄨ 1
珠 ㄓ ㄨ 1
煮 ㄓ ㄨ 3
住 ㄓ ㄨ 4
知 ㄓ - 1
紙 ㄓ - 3
只 ㄓ - 3
車 ㄔ ㄜ 1
扯 ㄔ ㄜ 3
吃 ㄔ - 1
出 ㄔ ㄨ 1
蟲 ㄔ ㄨㄥ 2
充 ㄔ ㄨㄥ 1
沖 ㄔ ㄨㄥ 1
超 ㄔ ㄠ 1
炒 ㄔ ㄠ 3
書 ㄕ ㄨ 1
樹 ㄕ ㄨ 4
鼠 ㄕ ㄨ 3
輸 ㄕ ㄨ 1
舒 ㄕ ㄨ 1
師 ㄕ - 1
是 ㄕ - 4
十 ㄕ - 2
水 ㄕ ㄨㄟ 3
誰 ㄕ ㄨㄟ 2
睡 ㄕ ㄨㄟ 4
上 ㄕ ㄤ 4
尚 ㄕ ㄤ 4
山 ㄕ ㄢ 1
人 ㄖ ㄣ 2
仁 ㄖ ㄣ 2
忍 ㄖ ㄣ 3
認 ㄖ ㄣ 4
肉 ㄖ ㄡ 4
入 ㄖ ㄨ 4
日 ㄖ - 4
早 ㄗ ㄠ 3
字 ㄗ - 4
紫 ㄗ - 3
資 ㄗ - 1
子 ㄗ - 3
租 ㄗ ㄨ 1
草 ㄘ ㄠ 3
曹 ㄘ ㄠ 2
操 ㄘ ㄠ 1
菜 ㄘ ㄞ 4
蔡 ㄘ ㄞ 4
才 ㄘ ㄞ 2
彩 ㄘ ㄞ 3
次 ㄘ - 4
測 ㄘ ㄜ 4
冊 ㄘ ㄜ 4
三 ㄙ ㄢ 1
傘 ㄙ ㄢ 3
散 ㄙ ㄢ 4
四 ㄙ - 4
死 ㄙ - 3
司 ㄙ - 1
思 ㄙ - 1
絲 ㄙ - 1
蘇 ㄙ ㄨ 1
色 ㄙ ㄜ 4
鳳 ㄈ ㄥ 4
飛 ㄈ ㄟ 1
非 ㄈ ㄟ 1
肥 ㄈ ㄟ 2
雨 - ㄩ 3
魚 - ㄩ 2
玉 - ㄩ 4
月 - ㄩㄝ 4
陽 - ㄧㄤ 2
羊 - ㄧㄤ 2
五 - ㄨ 3
白 ㄅ ㄞ 2
百 ㄅ ㄞ 3
踏 ㄊ ㄚ 4
塔 ㄊ ㄚ 3
鈴 ㄌ ㄧㄥ 2
零 ㄌ ㄧㄥ 2
薯 ㄕ ㄨ 3
計 ㄐ ㄧ 4
記 ㄐ ㄧ 4
程 ㄔ ㄥ 2
成 ㄔ ㄥ 2
城 ㄔ ㄥ 2
垃 ㄌ ㄜ 4
樂 ㄌ ㄜ 4
樂 - ㄩㄝ 4
圾 ㄙ ㄜ 4
拉 ㄌ ㄚ 1
基 ㄐ ㄧ 1
租 ㄗ ㄨ 1
蘇 ㄙ ㄨ 1
此 ㄘ 3
分 ㄈ ㄣ 1
登 ㄉ ㄥ 1
等 ㄉ ㄥ 3
冷 ㄌ ㄥ 3
門 ㄇ ㄣ 2
本 ㄅ ㄣ 3
林 ㄌ ㄧㄣ 2
路 ㄌ ㄨ 4
怒 ㄋ ㄨ 4
折 ㄓ ㄜ 2
支 ㄓ - 1
枝 ㄓ - 1
只 ㄓ - 1
菸 - ㄧㄢ 1
溼 ㄕ - 1
撒 ㄙ ㄚ 3
姊 ㄐ ㄧㄝ 3
桔 ㄐ ㄩ 2
蕩 ㄉ ㄤ 4
當 ㄉ ㄤ 1
千 ㄑ ㄧㄢ 1
瞇 ㄇ ㄧ 1
利 ㄌ ㄧ 4
粘 ㄋ ㄧㄢ 2
灣 - ㄨㄢ 1
踩 ㄘ ㄞ 3
采 ㄘ ㄞ 3
根 ㄍ ㄣ 1
勝 ㄕ ㄥ 4
筐 ㄎ ㄨㄤ 1
1 - ㄧ 1
2 - ㄦ 4
2 ㄌ ㄧㄤ 3
3 ㄙ ㄢ 1
4 ㄙ - 4
5 - ㄨ 3
6 ㄌ ㄧㄡ 4
7 ㄑ ㄧ 1
8 ㄅ ㄚ 1
9 ㄐ ㄧㄡ 3
`;

  const PHONES = {};
  PHONE_TEXT.trim().split("\n").forEach((line) => {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 4) return;
    const [ch, i, f, t] = parts;
    const reading = { i: i === "-" ? "" : i, f: f === "-" ? "" : f, t: Number(t) };
    if (!PHONES[ch]) PHONES[ch] = [];
    PHONES[ch].push(reading);
  });

  // PHONES and the sounds of the other everyday characters (js/char-sounds.js): what the phone may have
  // written for the right words. Only for judging; PHONES alone is also where new sentences get their zhuyin.
  const SOUNDS = {};
  function addSound(ch, reading) {
    const have = SOUNDS[ch] || (SOUNDS[ch] = []);
    if (!have.some((one) => one.i === reading.i && one.f === reading.f && one.t === reading.t)) have.push(reading);
  }
  Object.keys(PHONES).forEach((ch) => PHONES[ch].forEach((reading) => addSound(ch, reading)));
  String((typeof globalThis !== "undefined" && globalThis.BOBO && globalThis.BOBO.charSounds) || "").split("\n").forEach((row) => {
    const parts = row.match(/^(.)(.*?)([1-5])(.+)$/);
    if (!parts) return;
    const reading = { i: parts[1] === "-" ? "" : parts[1], f: parts[2] === "-" ? "" : parts[2], t: Number(parts[3]) };
    Array.from(parts[4]).forEach((ch) => addSound(ch, reading));
  });

  const PRAISE = ["你說得好棒！", "哇，說得真好！", "你說得真清楚！"];
  const TONE_NAME = { 1: "一聲", 2: "二聲", 3: "三聲", 4: "四聲", 5: "輕聲" };
  const TONE_MARK = { 1: "", 2: "ˊ", 3: "ˇ", 4: "ˋ", 5: "˙" };
  const TONE_CUE = {
    1: "這個聲音平平的。",
    2: "聲音往上揚，像在問問題。",
    3: "聲音彎彎的，先下來再上去。",
    4: "聲音往下降。",
    5: "最後輕一點、短一點。",
  };
  const PLACE_CUE = {
    "ㄅ": "嘴巴先閉上，再打開。",
    "ㄆ": "嘴巴閉上，吐一點氣。",
    "ㄇ": "嘴唇閉起來。",
    "ㄈ": "上牙輕輕咬下唇。",
    "ㄉ": "舌頭頂一下牙齒後面。",
    "ㄊ": "舌頭頂牙齒後面，吐一點氣。",
    "ㄋ": "舌頭頂一下，用鼻子出氣。",
    "ㄌ": "舌頭輕輕彈一下。",
    "ㄍ": "嘴巴打開，聲音在後面。",
    "ㄎ": "聲音在後面，再吐一點氣。",
    "ㄏ": "嘴巴打開，像在哈氣。",
    "ㄐ": "嘴巴扁扁的。",
    "ㄑ": "嘴巴扁扁的，吐一點氣。",
    "ㄒ": "嘴巴扁扁的，像在笑。",
    "ㄓ": "舌頭捲起來一點。",
    "ㄔ": "舌頭捲起來，吐一點氣。",
    "ㄕ": "舌頭捲起來。",
    "ㄖ": "舌頭捲起來，軟軟的。",
    "ㄗ": "牙齒輕輕碰上。",
    "ㄘ": "牙齒碰上，吐一點氣。",
    "ㄙ": "牙齒合上，讓氣出來。",
  };
  const PAIR = {
    "ㄅ": "ㄆ", "ㄆ": "ㄅ", "ㄉ": "ㄊ", "ㄊ": "ㄉ", "ㄍ": "ㄎ", "ㄎ": "ㄍ",
    "ㄐ": "ㄑ", "ㄑ": "ㄐ", "ㄓ": "ㄔ", "ㄔ": "ㄓ", "ㄗ": "ㄘ", "ㄘ": "ㄗ",
    "ㄕ": "ㄙ", "ㄙ": "ㄕ",
  };
  const ASPIRATED = new Set(["ㄆ", "ㄊ", "ㄎ", "ㄑ", "ㄔ", "ㄘ"]);
  const RANK = { "got-it": 3, close: 2, try: 1, none: 0 };

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function normalizeHeard(raw) {
    let text = String(raw || "").normalize("NFKC").trim().toLowerCase();
    text = text.replace(/[，。！？、,.!?\s~～「」"'“”‘’（）()・…—\-]/g, "");
    text = text.replace(/^(嗯|啊|喔|呃|那個|就是)+/, "");
    return Array.from(text).map((ch) => S2T[ch] || ch).join("");
  }

  function formatZhuyin(syl) {
    if (!syl) return "";
    if (syl.t === 5) return `˙${syl.i}${syl.f}`;
    return `${syl.i}${syl.f}${TONE_MARK[syl.t] || ""}`;
  }

  function wordZhuyin(word) {
    return (word.syllables || []).map(formatZhuyin).join("　");
  }

  function readingsOf(ch) {
    return PHONES[ch] || [];
  }

  // Characters that sound exactly the same: the recognizer writes either one (他/牠, 在/再).
  const SAME_SOUND = ["他她它牠", "在再", "的得", "做作", "裡里"];
  const sameSound = (a, b) => SAME_SOUND.some((group) => group.includes(a) && group.includes(b));

  function scoreReading(target, heardChar) {
    if (heardChar === target.ch) return { score: 100, reading: target, exact: true };
    if (sameSound(heardChar, target.ch)) return { score: 100, reading: target, exact: false };
    let best = { score: 0, reading: null, exact: false };
    readingsOf(heardChar).forEach((reading) => {
      const toneOk = target.t === reading.t || (target.t === 5 && (reading.t === 5 || reading.t === 3));
      const sameI = target.i === reading.i;
      const sameF = target.f === reading.f;
      let score = 0;
      if (sameI && sameF && toneOk) score = 90;
      else if (sameI && sameF) score = 72;
      else if (sameI && toneOk) score = 48;
      else if (sameI) score = 44;
      else if (sameF && toneOk) score = 36;
      else if (sameF) score = 32;
      if (score > best.score) best = { score, reading, exact: false };
    });
    return best;
  }

  function align(targets, heardChars) {
    const n = targets.length;
    const m = heardChars.length;
    const neg = -1e9;
    const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(neg));
    const choice = Array.from({ length: n + 1 }, () => Array(m + 1).fill(null));
    dp[0][0] = 0;
    for (let i = 0; i <= n; i += 1) {
      for (let j = 0; j <= m; j += 1) {
        if (dp[i][j] < -1e8) continue;
        if (j < m && dp[i][j] - 5 > dp[i][j + 1]) {
          dp[i][j + 1] = dp[i][j] - 5;
          choice[i][j + 1] = { pi: i, pj: j, type: "skip" };
        }
        if (i < n && j < m) {
          const scored = scoreReading(targets[i], heardChars[j]);
          const next = dp[i][j] + scored.score;
          if (next > dp[i + 1][j + 1]) {
            dp[i + 1][j + 1] = next;
            choice[i + 1][j + 1] = { pi: i, pj: j, type: "match", score: scored.score, reading: scored.reading, heard: heardChars[j] };
          }
        }
        if (i < n && dp[i][j] - 25 > dp[i + 1][j]) {
          dp[i + 1][j] = dp[i][j] - 25;
          choice[i + 1][j] = { pi: i, pj: j, type: "miss" };
        }
      }
    }
    const parts = new Array(n);
    let i = n;
    let j = m;
    while (i > 0 || j > 0) {
      const step = choice[i][j];
      if (!step) break;
      if (step.type === "match") {
        parts[i - 1] = {
          score: step.score,
          reading: step.reading,
          heard: step.heard,
          target: targets[i - 1],
          index: i - 1,
        };
      } else if (step.type === "miss") {
        parts[i - 1] = { score: 0, reading: null, heard: "", target: targets[i - 1], index: i - 1 };
      }
      i = step.pi;
      j = step.pj;
    }
    for (let k = 0; k < n; k += 1) {
      if (!parts[k]) parts[k] = { score: 0, reading: null, heard: "", target: targets[k], index: k };
    }
    return parts;
  }

  function whereLabel(index, total) {
    if (total <= 1) return "這個音";
    if (index === 0) return "前面的音";
    return "後面的音";
  }

  function otherWord(heard, targetText, lexicon) {
    const target = normalizeHeard(targetText);
    let best = null;
    (lexicon || []).forEach((item) => {
      const text = normalizeHeard(item);
      if (!text || text === target) return;
      const hit = heard === text || heard.endsWith(text) || (text.length >= 2 && heard.includes(text));
      if (hit && (!best || text.length > best.length)) best = text;
    });
    return best;
  }

  function praise(word) {
    return PRAISE[hashString(word.text) % PRAISE.length];
  }

  function noneResult(word) {
    return {
      level: "none",
      child: "波波還沒聽到，再按一次說給我聽！",
      parentHint: word
        ? `沒有收到「${word.text}」的聲音。可以再靠近一點，或由你聽完再按下面的按鈕。`
        : "沒有收到聲音。可以再靠近一點，或由你在旁邊聽。",
      heard: "",
      score: 0,
    };
  }

  // The sound each practice focus is about, so a whole sentence never lets a slip on it pass.
  const FOCUS_INITIAL = {
    zh: "ㄓ", ch: "ㄔ", sh: "ㄕ", r: "ㄖ", z: "ㄗ", c: "ㄘ", s: "ㄙ", g: "ㄍ", k: "ㄎ", h: "ㄏ",
    j: "ㄐ", q: "ㄑ", x: "ㄒ", f: "ㄈ", l: "ㄌ", n: "ㄋ", b: "ㄅ", p: "ㄆ", m: "ㄇ", d: "ㄉ", t: "ㄊ",
  };

  // One or two whole sentences (8 or more syllables): the phone's recognizer often swaps or drops
  // a small word in long speech (他/她, 了), and a four-year-old saying two sentences should not
  // have to be letter-perfect. One slip in eight still counts, if it is not on the sound being
  // practised and the syllable was heard as something close. A dropped 了 or 的 is fine too.
  function nearlyAll(word, parts) {
    if (!word.sentence || parts.length < 8) return false;
    const focusI = FOCUS_INITIAL[word.focus] || "";
    const slips = parts.filter((part) => part.score < 90);
    if (slips.length > Math.floor(parts.length / 8)) return false;
    return slips.every((part) => part.target.t === 5 || (part.score >= 32 && (!focusI || part.target.i !== focusI)));
  }

  function judgeOne(word, heard, lexicon) {
    const targetText = word.text;
    // Said as one recording: a word's 「老虎。」, a sentence with its own 。 or ？ at the end.
    const line = /[。！？]$/.test(targetText || "") ? targetText : `${targetText || ""}。`;
    if (!heard) return noneResult(word);
    if (heard.includes(String(targetText || "").replace(/[，。！？、,.!?\s]/g, ""))) {
      return {
        level: "got-it",
        child: praise(word),
        parentHint: `辨識結果和「${targetText}」一樣。可以稱讚孩子，然後玩下一個。`,
        heard,
        score: 100,
      };
    }

    const parts = align(word.syllables, Array.from(heard));
    const perfect = parts.every((part) => part.score >= 90) || nearlyAll(word, parts);
    const similar = parts.some((part) => part.score >= 32);
    const totalScore = parts.reduce((sum, part) => sum + part.score, 0);
    const said = otherWord(heard, targetText, lexicon);

    if (perfect) {
      return {
        level: "got-it",
        child: praise(word),
        parentHint: `聲音和「${targetText}」一樣，手機寫成了同音字「${heard}」。可以稱讚孩子。`,
        heard,
        score: totalScore,
        parts,
      };
    }

    if (said && heard === said) {
      return {
        level: "try",
        child: `你說的好像是${said}。我們再聽一次：${line}`,
        parentHint: `辨識到的是另一個詞「${said}」。目標是「${targetText}」（${wordZhuyin(word)}）。可以再聽模範，或由你判斷。`,
        heard,
        score: totalScore,
        parts,
      };
    }

    if (similar) {
      const weak = parts.find((part) => part.score < 90) || parts[0];
      const where = whereLabel(weak.index, parts.length);
      let cue = "再聽一次。";
      let parent = `和「${targetText}」有一點像。可以再慢速聽一次：${wordZhuyin(word)}。`;
      const patterned = patternApi.patternCue(word, weak);
      if (weak.score >= 72 && weak.reading) {
        cue = TONE_CUE[weak.target.t] || "再聽一次聲調。";
        parent = `「${targetText}」的${where}是${TONE_NAME[weak.target.t]}（${formatZhuyin(weak.target)}）。這次比較像${TONE_NAME[weak.reading.t] || "另一個聲調"}。可以把手跟著聲音比一下，再說一次。`;
      } else if (patterned) {
        cue = patterned;
        const spec = patternApi.cues[word.pattern] || {};
        parent = `「${targetText}」這裡想聽的是${spec.target || ""}。剛剛比較像${spec.heard || "另一個音"}。可以再聽一次，讓孩子跟著做。`;
      } else if (weak.score >= 32 && weak.reading && weak.target.i !== weak.reading.i) {
        const pair = PAIR[weak.target.i] === weak.reading.i;
        if (pair && ASPIRATED.has(weak.target.i)) cue = "再吐一點氣。";
        else if (pair) cue = "氣少一點點。";
        else cue = PLACE_CUE[weak.target.i] || "再聽一次。";
        parent = `「${targetText}」的${where}是 ${formatZhuyin(weak.target)}。這次的聲母比較像${weak.reading.i || "另一個音"}。可以再聽一次，讓孩子跟著做。`;
      } else if (weak.score >= 44) {
        cue = "再聽一次完整的。";
        parent = `「${targetText}」的聲母接近了，後面的韻母還可以再聽一次（${formatZhuyin(weak.target)}）。`;
      } else if (weak.score === 0) {
        cue = parts.length > 1 && weak.index > 0 ? "再聽一次後面的聲音。" : "我們再聽一次。";
        parent = `「${targetText}」還有一個音可以再聽（${wordZhuyin(word)}）。慢速再說一次就好。`;
      }
      const child = weak.score >= 72 || weak.score >= 32
        ? `快要說對了！${cue}聽我說：${line}`
        : `快要說對了！${cue}聽我說：${line}`;
      return { level: "close", child, parentHint: parent, heard, score: totalScore, parts };
    }

    if (said) {
      return {
        level: "try",
        child: `你說的好像是${said}。我們再聽一次：${line}`,
        parentHint: `辨識到「${heard}」，裡面有「${said}」。目標是「${targetText}」。可以再聽一次，或由你判斷。`,
        heard,
        score: totalScore,
        parts,
      };
    }

    return {
      level: "try",
      child: `你很勇敢喔，我們再聽一次：${line}`,
      parentHint: `這次辨識到「${heard}」，和「${targetText}」（${wordZhuyin(word)}）不一樣。可以再聽模範，或由你在旁邊判斷。`,
      heard,
      score: totalScore,
      parts,
    };
  }

  function better(a, b) {
    if (RANK[a.level] !== RANK[b.level]) return RANK[a.level] - RANK[b.level];
    return (a.score || 0) - (b.score || 0);
  }

  function judgeWord(word, transcript, options) {
    const settings = options || {};
    const candidates = [transcript].concat(settings.alternatives || []).map(normalizeHeard).filter(Boolean);
    const unique = [];
    candidates.forEach((item) => {
      if (!unique.includes(item)) unique.push(item);
    });
    if (!unique.length) return noneResult(word);
    let best = null;
    unique.forEach((heard) => {
      const result = judgeOne(word, heard, settings.lexicon || []);
      if (!best || better(result, best) > 0) best = result;
    });
    return best;
  }

  // For 「會怎麼樣？」 questions marked plain: the word counts, but not right after a 不 or 沒有
  // (「破掉」, not 「不會破掉」). Words that have the 不 in them (「飛不起來」, 「不會亮」) count as they are.
  function saysSo(heard, answer) {
    for (let at = heard.indexOf(answer); at !== -1; at = heard.indexOf(answer, at + 1)) {
      if (!DENIED.test(heard.slice(0, at))) return true;
    }
    return false;
  }

  // ---------- 說一說 and 找出來: was the right thing said, in whatever words ----------
  // What is said counts there, not how clearly: the phone writes a word with any characters of its sound
  // (「張朋」 for 帳篷), and a small child's ㄓ and ㄗ, ㄋ and ㄌ, ㄥ and ㄣ, ㄨㄛ and ㄡ (「蘋狗」) are close.
  const NEAR = { "ㄓ": "ㄗ", "ㄔ": "ㄘ", "ㄕ": "ㄙ", "ㄋ": "ㄌ", "ㄖ": "ㄌ", "ㄥ": "ㄣ", "ㄧㄥ": "ㄧㄣ", "ㄨㄛ": "ㄡ" };
  const near = (part) => NEAR[part] || part;
  const pairOf = (a, b, same) => (SOUNDS[a] || []).some((x) => (SOUNDS[b] || []).some((y) => same(x, y)));
  const alike = (a, b) => a === b || pairOf(a, b, (x, y) => near(x.i) === near(y.i) && near(x.f) === near(y.f));
  const sameTone = (a, b) => a === b || pairOf(a, b, (x, y) => x.i === y.i && x.f === y.f && x.t === y.t);
  const halfAlike = (a, b) => pairOf(a, b, (x, y) => (x.i && near(x.i) === near(y.i)) || near(x.f) === near(y.f));
  const DENIED = /(?:^|[^才就])(不|不是|不會|不用|不能|不要|沒|沒有)$/; // 「才不會感冒」 is a reason, not a no
  // The words of our own pictures: 貨車 is 貨車 and not a slip of 火車.
  const KNOWN = new Set("一直 一起 一下 一點 什麼 為什麼 怎麼 知道 這個 那個 這裡 那裡 哪裡 我們 他們 可以 東西 好像 因為 所以 然後 還有 有的 已經 就是 不是".split(" "));
  // Which characters of what was heard belong to one of those words as they stand.
  function taken(got) {
    const on = got.map(() => false);
    for (let long = 2; long <= 6; long += 1) {
      for (let at = 0; at + long <= got.length; at += 1) {
        if (KNOWN.has(got.slice(at, at + long).join(""))) on.fill(true, at, at + long);
      }
    }
    return on;
  }

  // All that is left of 「這是一朵紅色的花啊」 is 花.
  function bare(heard) {
    return heard
      .replace(/(啊|喔|哦|耶|欸|啦|呢|吧|嗎|了)+$/, "")
      .replace(/^(嗯|那|因為|就是|我覺得|我看到|我知道)+/, "")
      .replace(/^(這|那|它|他|牠|我)?(個|隻|些)?(好像|應該)?(是|叫|有)(在)?/, "")
      .replace(/^我(?=.)/, "")
      .replace(/^(一|兩|三|好多|很多|好幾)(個|隻|顆|朵|台|條|把|本|件|雙|棵|張|杯|碗|塊|片|根|支|枝|輛|艘|座|頂|匹|頭)?(?=.)/, "")
      .replace(/^(用|要|要用|會|在|去|好|很|太)(?=.)/, "")
      .replace(/^.{1,4}的(?=.{1,2}$)/, "")
      .replace(/^(小|大)(?=.$)/, "");
  }

  // 「草帽」 for 帽子, 「書架」 for 架子. Not 冰箱 for 箱子.
  const KIND_OF = /^[帽桌架杯盒褲裙襪瓶盤籃繩網旗棍]子$/;

  // 「=回家」 in a list of answers: right only as the whole answer (「回家」, 「回家啊」), not inside another sentence
  // (「我要回家」). For short words that children also say about something else.
  function wholeAnswer(heard, answer) {
    const said = Array.from(heard.replace(/^(嗯|那|因為|就是)+/, "").replace(/(啊|喔|哦|耶|欸|啦|呢|吧|了)+$/, ""));
    const want = Array.from(answer);
    return said.length === want.length && want.every((ch, k) => alike(ch, said[k]));
  }

  // Is the answer in what was heard? alone: the word of the picture, which may be heard half right when it is long.
  function heardAnswer(heard, answer, alone) {
    if (answer[0] === "=") return wholeAnswer(heard, answer.slice(1));
    const want = Array.from(answer);
    if (want.length === 1) {
      const said = bare(heard);
      if (said === answer || said === answer + answer) return true;
      const last = Array.from(heard).pop();
      if (Array.from(said).length === 1) return !KNOWN.has(said) && (alone ? alike(said, answer) : sameTone(said, answer));
      return Boolean(alone) && heard.length <= 3 && !KNOWN.has(heard) && !DENIED.test(heard.slice(0, -1)) && sameTone(last, answer); // 「打古」 for 打鼓
    }
    if (alone && KIND_OF.test(answer) && (bare(heard).endsWith(want[0]) || (heard.length <= 4 && !KNOWN.has(heard) && sameTone(Array.from(heard).pop(), want[0])))) return true;
    const got = Array.from(heard);
    const real = taken(got);
    for (let at = 0; at + want.length <= got.length; at += 1) {
      const piece = got.slice(at, at + want.length);
      let ok = piece.join("") === answer;
      if (!ok && want.every((ch, k) => ch === piece[k] || !real[at + k])) {
        const off = want.filter((ch, k) => !alike(ch, piece[k]));
        ok = !off.length || (Boolean(alone) && want.length > 2 && off.length === 1 && want.every((ch, k) => alike(ch, piece[k]) || halfAlike(ch, piece[k])));
      }
      if (ok && !DENIED.test(got.slice(0, at).join(""))) return true;
    }
    return false;
  }

  // 「不知道」, and the question given back (「為什麼要帶傘」), say nothing.
  const NOT_KNOWING = /^(我|我也|嗯)?(不知道|不曉得|不會|忘記了?|忘了|不要|不想(說|講)?)(了|啦|耶|欸|說|講)*$/;
  function saysNothing(heard, question) {
    const text = heard.replace(/(啊|呢|嗎)+$/, "");
    return NOT_KNOWING.test(heard) || ((text.length > 2 || /什麼|誰|哪/.test(text)) && normalizeHeard(question).includes(text));
  }

  // 「我的車車壞掉了」, 「爸爸去上班了」: about the child's own day, where one word in common is a chance.
  const ASIDE = /^(媽媽|爸爸|阿嬤|阿公|老師|哥哥|姊姊|弟弟|妹妹)?(我(要|想|不|的|有|肚子|昨天|今天|還)|你|(去|在|說|打)).{3,}/;

  // alternatives: what else the phone may have heard (speech.listen).
  function judgeExpression(item, transcript, alternatives) {
    const clean = (text) => normalizeHeard(text).replace(/([裡上下外前後])麵/g, "$1面"); // 「裡面」 is not noodles
    const all = [transcript].concat(alternatives || []).map(clean).filter(Boolean);
    const heard = all[0] || "";
    if (!heard) {
      return {
        level: "none",
        child: "波波還沒聽到，再按一次說給我聽！",
        parentHint: "沒有收到聲音。會再說一次，讓孩子再試。",
        heard: "",
        score: 0,
      };
    }
    const keyword = clean(item.keyword || "");
    const accepted = [keyword].concat((item.accept || []).map(clean)).filter(Boolean);
    const asked = clean(item.speak);
    const naming = item.picture || /^(這是什麼|你看到什麼)/.test(item.speak); // one word is the whole answer
    const long = (word) => Array.from(word).length > 1;
    const also = (item.also || []).map(clean).filter((word) => word && (!long(word) || !asked.includes(word)));
    const hit = all.some((text) => !saysNothing(text, item.speak) && (
      accepted.some((answer) => (item.plain || item.picture ? saysSo(text, answer) : text.includes(answer)))
      || ((!naming || !ASIDE.test(text)) && (accepted.some((answer) => !(long(answer) && asked.includes(answer)) && heardAnswer(text, answer, naming))
        || also.some((answer) => heardAnswer(text, answer))))
    ));
    if (hit) {
      return {
        level: "got-it",
        child: "你說得好棒！",
        parentHint: `孩子說到和圖片有關的話了。辨識到「${heard}」。若願意，可以再示範一次完整的句子。`,
        heard,
        score: 100,
      };
    }
    return {
      level: "try",
      child: "我聽到你說話囉！",
      parentHint: `聽到「${heard}」。辨識有時會聽錯，可以在紀錄裡改成「做到了」。`,
      heard,
      score: 1,
    };
  }

  function missPattern(word, heard) {
    const targetZhuyin = word ? wordZhuyin(word) : "";
    const text = normalizeHeard(heard);
    if (!word || !word.syllables || !word.syllables.length || !text) {
      return { targetZhuyin, heardZhuyin: "", pattern: "" };
    }
    const parts = align(word.syllables, Array.from(text));
    const heardZhuyin = parts.map((part) => (part.reading ? formatZhuyin(part.reading) : "")).filter(Boolean).join("　");
    const weak = parts.find((part) => part.score < 90 && part.target && part.reading) || null;
    let pattern = "";
    if (weak && weak.target.i && weak.reading.i && weak.target.i !== weak.reading.i) {
      pattern = `${weak.target.i}→${weak.reading.i}`;
    } else if (weak && weak.reading && weak.target.t !== weak.reading.t) {
      pattern = `${formatZhuyin(weak.target)}→${formatZhuyin(weak.reading)}`;
    }
    return { targetZhuyin, heardZhuyin, pattern };
  }

  function absorbWords(list) {
    (list || []).forEach((word) => {
      if (word.text) KNOWN.add(word.text);
      (word.syllables || []).forEach((syl) => {
        if (!syl || !syl.ch) return;
        const reading = { i: syl.i || "", f: syl.f || "", t: Number(syl.t) || 1 };
        addSound(syl.ch, reading);
        const have = PHONES[syl.ch] || [];
        const exists = have.some((item) => item.i === reading.i && item.f === reading.f && item.t === reading.t);
        if (!exists) {
          if (!PHONES[syl.ch]) PHONES[syl.ch] = [];
          PHONES[syl.ch].push(reading);
        }
      });
    });
  }

  return {
    normalizeHeard,
    judgeWord,
    judgeExpression,
    heardAnswer,
    saysNothing,
    formatZhuyin,
    wordZhuyin,
    missPattern,
    absorbWords,
    PHONES,
    SOUNDS,
  };
});
