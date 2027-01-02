(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./played.js") : root.BOBO.played, inNode ? require("./zhuyin.js") : root.BOBO.zhuyin, inNode ? require("./zy-house.js") : root.BOBO.zyHouse);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zyTone = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played, zhuyin, house) {
  // 選聲調: one kind of question of 認識注音 (TY, 2027-01-02: 「注音 加練習聲調的題型，例如 獅子的獅 ㄕˉㄕˊㄕˇㄕˋ4個選項這種」).
  // 「獅子的獅，是哪一個聲音？」, the picture, and the syllable in its four tones, always in the order of the tones. A card says
  // itself when it is tapped, the green ✓ answers, as the tone circles of 蓋房子 do, so the four can be compared first.
  //   簡單  the first character of a word, one or two symbols; the four are said once after the question
  //   中等  also the last character
  //   困難  the last character, or one with ㄧㄨㄩ in the middle; the child taps the cards to hear them
  // js/zy-tone-play.js draws and runs it.

  const TONES = house.TONES; // "", "ˊ", "ˇ", "ˋ": 簡編本 does not write the first tone, and neither do the cards

  // A character that the voice reads in each tone of the syllable. Only syllables that have a real character in all four:
  // the tones of 蓋房子 that are made by moving the pitch ("~") are not used here, not even as a wrong choice.
  const FOUR = {};
  `ㄕ獅十使是 ㄓ知直紙至 ㄔ吃池尺翅 ㄧ衣姨椅意 ㄨ烏無五霧 ㄩ迂魚雨玉
    ㄅㄞ掰白擺拜 ㄅㄠ包雹寶豹 ㄅㄧ逼鼻筆閉 ㄆㄧ披皮匹屁 ㄆㄨ撲葡普瀑 ㄇㄚ媽麻馬罵 ㄇㄠ貓毛卯帽 ㄇㄧ瞇迷米蜜 ㄈㄟ飛肥匪費 ㄈㄢ翻煩反飯
    ㄈㄣ芬墳粉憤 ㄈㄤ方房紡放 ㄈㄨ夫福斧父 ㄉㄧ低笛底弟 ㄊㄠ掏桃討套 ㄊㄢ攤談毯探 ㄊㄤ湯糖躺燙 ㄊㄧ梯題體替 ㄊㄨ禿圖土兔 ㄎㄜ科殼渴客
    ㄏㄞ嗨孩海害 ㄏㄢ憨寒喊漢 ㄏㄨ呼湖虎護 ㄐㄧ雞急擠記 ㄐㄩ居菊舉句 ㄑㄧ七旗起氣 ㄒㄧ西席洗細 ㄓㄨ豬竹煮住 ㄔㄤ昌腸廠唱
    ㄔㄨ出廚楚觸 ㄕㄜ奢蛇捨射 ㄕㄡ收熟手瘦 ㄕㄥ生繩省剩 ㄕㄨ書孰鼠樹 ㄘㄞ猜才踩菜 ㄘㄢ餐蠶慘燦 ㄧㄝ噎爺野葉 ㄧㄡ優油有右 ㄧㄢ煙鹽眼厭
    ㄧㄣ音銀引印 ㄧㄤ央羊癢樣 ㄧㄥ鷹營影硬 ㄨㄟ威圍尾胃 ㄨㄢ彎丸碗萬 ㄨㄣ溫蚊吻問 ㄨㄤ汪王網忘 ㄩㄢ冤圓遠願
    ㄆㄧㄠ飄瓢瞟票 ㄊㄧㄠ挑條窕跳 ㄊㄨㄛ拖駝妥拓 ㄊㄨㄟ推頹腿退 ㄊㄨㄥ通銅桶痛 ㄌㄧㄡ溜流柳六 ㄍㄨㄛ鍋國果過 ㄎㄨㄟ盔葵傀愧 ㄏㄨㄟ灰回毀會
    ㄏㄨㄤ慌黃謊晃 ㄐㄧㄝ街節姐借 ㄑㄧㄠ敲橋巧翹 ㄑㄧㄢ千錢淺欠 ㄑㄧㄤ槍牆搶嗆 ㄑㄩㄢ圈全犬勸 ㄒㄧㄝ些鞋寫謝 ㄒㄧㄢ仙鹹險線 ㄒㄧㄤ香祥想象
    ㄒㄧㄥ星形醒姓 ㄒㄩㄝ靴學雪穴 ㄔㄨㄢ穿船喘串 ㄔㄨㄤ窗床闖創`.trim().split(/\s+/).forEach((row) => {
    const [, base, chars] = row.match(/^([ㄅ-ㄩ]+)(.{4})$/);
    FOUR[base] = Array.from(chars);
  });

  // The word, then the character that is asked. Picture words of 認識注音; the word and the character were read in 簡編本 on
  // 2027-01-02. Left out: characters with a second reading there, the light tone (so 獅子 asks only 獅), two third tones in a
  // row, 一 and 不, and 企鵝, whose 企 many families say in the third tone. A character is asked in one word only, and a word about one character.
  const WORDS = {};
  const ASKED = `
    獅子獅 飛機飛 西瓜西 吸管吸 書包書 醫生醫 巫婆巫 櫻桃櫻 煙火煙 披薩披 蝌蚪蝌 蜘蛛蜘 豬腳豬 溫泉溫 屋頂屋 積木積 梳子梳 貓咪貓 烏龜烏 包子包 梯子梯 餐廳餐
    白菜白 鼻子鼻 皮球皮 肥皂肥 葡萄葡 蝴蝶蝴 鬍子鬍 橘子橘 竹子竹 廚師廚 舌頭舌 蚊子蚊 圓形圓 圍巾圍 油條油 銀行銀 螢火蟲螢 笛子笛 帆船帆 丸子丸 旗子旗 菊花菊 糖果糖 房子房 池塘池 繩子繩 圖釘圖 桃子桃 毛巾毛 魚缸魚
    寶石寶 斧頭斧 指紋指 眼鏡眼 影子影 羽毛羽 尾巴尾 野餐野 粉圓粉 喜鵲喜 彩虹彩 齒輪齒 椅子椅 網球網 馬車馬 海豚海 紙箱紙 筆袋筆
    兔子兔 抱枕抱 屁股屁 護士護 柱子柱 翅膀翅 柿子柿 氣球氣 汽水汽 鋸子鋸 巨人巨 浴室浴 柚子柚 院子院 夜市夜 萬花筒萬 漢堡漢 瀑布瀑 印章印 課本課 芋頭芋 帽子帽 蜜蜂蜜 報紙報 飯糰飯 獸醫獸 樹枝樹 菜刀菜
    手機機 咖啡啡 沙灘灘 果汁汁 小雞雞 老師師 老鷹鷹 花生生 蝙蝠蝠 女孩孩 太陽陽 公園園 水壺壺
    地毯毯 玉米米 農場場 工廠廠 豆腐腐 公主主 天使使 城堡堡 歌手手 袋鼠鼠 電視視 教室室 禮物物 蓮霧霧 樂器器 刺蝟蝟 手套套 面具具
    窗戶窗 拖鞋拖 仙女仙 靴子靴 鞦韆韆 頭盔盔 鉛筆鉛 推車推 徽章徽 灰塵灰 水槍槍 香蕉香 鍋子鍋 海星星 箱子箱
    薯條條 牆壁牆 黃瓜黃 流星流 陀螺陀 駱駝駝 國王國 錢包錢 拳頭拳 睫毛睫 瓢蟲瓢 吊床床 海葵葵 吊橋橋 鞋子鞋 船長船 學校學
    寫字寫 垃圾桶桶 巧克力巧 音響響 柳丁柳 雪人雪 郵筒筒 蘋果果
    螃蟹蟹 項鍊項 巷子巷 雕像像 向日葵向 橡皮擦橡 郵票票 大象象 毛線線 跳繩跳`.trim().split(/\s+/).map((text) => {
    const word = text.slice(0, -1);
    const ch = text.slice(-1);
    const entry = zhuyin.WORDS.find((one) => one.word === word);
    const at = word.indexOf(ch);
    const said = entry.spell.split(" ")[at];
    const tone = TONES.slice(1).includes(said.slice(-1)) ? said.slice(-1) : "";
    const base = tone ? said.slice(0, -1) : said;
    const row = { word, ch, at, pic: entry.pic, spell: entry.spell, base, tone, sym: base[0] };
    WORDS[word] = row;
    return row;
  });

  const long = (row) => row.base.length > 2;
  const fits = (row, level) => (level === 3 ? long(row) || row.at > 0 : !long(row) && (level === 2 || row.at === 0));
  const wordsOf = (level) => ASKED.filter((row) => fits(row, Number(level) || 1));

  const LINES = {
    // Only the first time.
    how: "點卡片聽聽看，選好按勾勾。",
    right: "你答對了！",
    show: "是這一個，聽聽看。",
  };
  const askLine = (step) => `${step.word}的${step.ch}，是哪一個聲音？`;
  // The recording of a card. One symbol alone is the slow one that TY picked for 認識注音, longer than its other tones, so
  // the first tone of ㄕ has a name of its own here.
  const toneLine = (base, tone) => (base.length === 1 && !tone ? `${base}ˉ` : base + tone);
  const fourLines = (step) => TONES.map((tone) => toneLine(step.base, tone));
  const readOut = (level) => Number(level) !== 3;
  // What is said, and which card lights up with each line (-1: none).
  function askLines(step, level, first) {
    const four = readOut(level) ? fourLines(step) : [];
    const how = first ? [LINES.how] : [];
    return { lines: [askLine(step)].concat(four, how), lit: [-1].concat(four.map((_, i) => i), how.map(() => -1)) };
  }
  const tell = (step, lead) => [lead, toneLine(step.base, step.tone), step.word];
  const rightLines = (step) => tell(step, LINES.right);
  const showLines = (step) => tell(step, LINES.show);

  const TRIES = 2; // a miss is taken away and the question comes again; a second one shows the answer

  // times: when each word was last asked (played.js, list "tone"). n different tones, so a round never asks the same one twice.
  function make(level, n, times, rng) {
    const order = played.order(wordsOf(level).map((row) => row.word), times, rng).map((word) => WORDS[word]);
    const out = [];
    order.forEach((row) => { if (out.length < n && out.every((one) => one.tone !== row.tone && one.base !== row.base)) out.push(row); });
    return out.map((row) => ({ type: "tone", ...row }));
  }

  // How many a round has: 中等 and 困難 two, one of them in the place of a 描注音. 簡單 has one in every second round or so (EASY), in
  // the place of its 選字卡 or 看注音選圖片: that is the only one left there beside 找一樣的積木 (must, js/zy-look.js) and the game. A
  // round with a house has one in the place of a question before the house; at 簡單, where two symbols are met there, only the
  // very first one.
  const MANY = { 1: 1, 2: 2, 3: 2 };
  const EASY = 0.5;
  function into(steps, level, times, rng, fresh) {
    if (level === 1 && !fresh && (rng || Math.random)() >= EASY) return steps;
    const tones = make(level, MANY[level] || 1, times, rng);
    const all = (test) => steps.map((one, i) => i).filter((i) => test(steps[i]));
    const traces = all((one) => one.type === "trace");
    const plain = all((one) => ["find", "sym2pic"].includes(one.type) && !one.must);
    const gone = level === 1 ? (plain.length ? plain[plain.length - 1] : -1) : traces.length > 1 ? traces[traces.length - 1] : -1;
    let out = steps.filter((_, i) => i !== gone);
    tones.forEach((step, i) => {
      const from = out.findIndex((one) => one.type !== "meet");
      const to = out.findIndex((one) => one.type === "say");
      // New to the child: the first question of all. Otherwise spread over the round, never first (a new game may stand there)
      // and never two in a row.
      const spots = [];
      for (let at = from + 1; at <= to; at += 1) if ([out[at - 1], out[at]].every((one) => one.type !== "tone")) spots.push(at);
      const at = fresh && i === 0 ? from : zhuyin.shuffle(spots, rng)[0];
      out = out.slice(0, at).concat(step, out.slice(at));
    });
    return out;
  }
  function beforeHouse(steps, level, times, rng, fresh) {
    const [step] = make(level, 1, times, rng);
    if (level === 1) return fresh ? steps.concat(step) : steps;
    return fresh ? [step].concat(steps.slice(1)) : steps.slice(0, -1).concat(step);
  }

  // { text, spoken } for the recordings. What 蓋房子 has already is not made again.
  function lines() {
    const out = Object.values(LINES).map((text) => ({ text }));
    ASKED.forEach((row) => out.push({ text: askLine(row) }));
    Array.from(new Set(ASKED.map((row) => row.base))).forEach((base) => TONES.forEach((tone, i) => out.push({ text: toneLine(base, tone), spoken: FOUR[base][i] })));
    return out;
  }

  return { TONES, FOUR, ASKED, WORDS, LINES, TRIES, MANY, EASY, wordsOf, askLine, toneLine, fourLines, readOut, askLines, rightLines, showLines, make, into, beforeHouse, lines };
});
