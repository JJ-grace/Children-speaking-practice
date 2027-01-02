(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./played.js") : root.BOBO.played, inNode ? require("./zhuyin.js") : root.BOBO.zhuyin);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zyMonster = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played, zhuyin) {
  // 挑食怪獸: one kind of question of 認識注音 (TY, 2027-01-02: 「四個都畫」, then 「123」 to build the first three). Things come
  // by on a belt, each is said as it stands in the middle, and the monster only eats what begins with the symbol on its
  // bib. Fed wrong, it spits the thing onto the head of the child's pet. Full, it floats up like a balloon and burps
  // everything out again, each said once more.
  //   簡單  one monster, the symbol is said, the other things begin with nothing like it
  //   中等  one monster, the symbol only stands on the bib, a little faster
  //   困難  two monsters whose symbols are easily mixed up; everything is for one of them, and nothing moves on by itself
  // js/zy-monster-art.js draws it, js/zy-monster-play.js runs it.

  // What the belt brings: things a child names just this way (words of 認識注音, every picture looked at again on 2027-01-02).
  // Left out: animals and people, also in a corner of the picture, body parts, whatever a child must not put in its mouth
  // (batteries, coins, beads, marbles, balloons, medicine, soap, glue, stickers, blades), things with two common names that
  // begin with another sound (乒乓球/桌球, 桃子/水蜜桃, 蛋/雞蛋, 傘/雨傘). ㄗ and ㄘ have too few left.
  const FOOD = {
    ㄅ: "布丁 冰箱 餅乾 冰棒 冰淇淋 包子 杯子 報紙 棒球 爆米花 便當 芭樂",
    ㄆ: "葡萄 泡麵 皮帶 蘋果 披薩 盤子 瓶子 泡芙 蘋果派 噴水池",
    ㄇ: "麵包 帽子 毛巾 芒果 棉花糖 馬桶 木瓜 門 麥克風 摩天輪",
    ㄈ: "飛機 鳳梨 風箏 番茄 飛盤 飯糰 蜂蜜 風車 飛碟 風鈴",
    ㄉ: "蛋糕 地球 地圖 豆花 地毯 豆腐 電腦 電視 電話 蛋餅 電風扇",
    ㄊ: "糖果 湯匙 吐司 湯圓 拖鞋 太陽 甜甜圈 陀螺 梯子 糖葫蘆",
    ㄋ: "奶瓶 南瓜 鬧鐘 奶茶 牛奶 檸檬 牛排 尿布 奶嘴 奶油",
    ㄌ: "禮物 荔枝 蓮霧 喇叭 拉麵 籃球 輪胎 辣椒 籃子 梨子 榴槤 路燈",
    ㄍ: "鍋子 鼓 鋼琴 果醬 果汁 公車 罐頭 高麗菜 骨頭 果凍",
    ㄎ: "卡車 烤箱 口罩 卡片 苦瓜 咖哩 可樂 褲子 咖啡 口琴 筷子",
    ㄏ: "漢堡 火車 火箭 紅包 滑板 花瓶 火鍋 紅蘿蔔 紅綠燈 哈密瓜 火龍果 花 黑板",
    ㄐ: "警車 吉他 腳踏車 橘子 救護車 鏡子 機器人 獎杯 計算機 金字塔",
    ㄑ: "汽水 青椒 鞦韆 裙子 旗子 橋 巧克力 潛水艇 奇異果 球拍",
    ㄒ: "鞋子 西瓜 香蕉 香腸 雪人 小提琴 洗衣機 香菇 小籠包 吸塵器 雪花",
    ㄓ: "帳篷 照片 竹子 桌子 珍珠奶茶 竹蜻蜓 直升機 枕頭 指南針 蒸籠 紙箱",
    ㄔ: "船 床 城堡 炒飯 茶壺 窗戶 春捲 吹風機 窗簾 臭豆腐 炒麵 尺",
    ㄕ: "書 樹 沙發 書包 手機 壽司 薯條 沙拉 睡衣 手套 水壺 手錶 水桶 聖誕樹 手電筒 水餃",
    ㄖ: "肉 熱狗 肉粽 日曆 熱氣球 肉圓 軟糖 肉乾",
    ㄙ: "三明治 掃把 三輪車 絲瓜 三角鐵 賽車 松果 鎖",
  };
  const BY_WORD = {};
  zhuyin.WORDS.forEach((entry) => { if (!BY_WORD[entry.word]) BY_WORD[entry.word] = entry; });
  // In the order of the alphabet: { word, pic, spell, sym }.
  const THINGS = Object.keys(FOOD).flatMap((sym) => FOOD[sym].split(" ").map((word) => ({ word, sym, pic: (BY_WORD[word] || {}).pic, spell: (BY_WORD[word] || {}).spell })));
  const SYMS = Object.keys(FOOD);
  const thingsOf = (sym) => THINGS.filter((one) => one.sym === sym);

  // Many people in Taiwan say these alike, so a child who listens well could be wrong: never in one game.
  const TOO_CLOSE = ["ㄓㄗ", "ㄔㄘ", "ㄕㄙ", "ㄖㄌ", "ㄋㄌ", "ㄈㄏ", "ㄖㄙ", "ㄐㄓ", "ㄑㄔ", "ㄒㄕ"];
  // Easily mixed up, but told apart by everybody who speaks: the two monsters of 困難. At 簡單 never together.
  const PAIRS = ["ㄅㄆ", "ㄉㄊ", "ㄍㄎ", "ㄐㄑ", "ㄓㄔ", "ㄅㄉ", "ㄆㄊ", "ㄍㄉ", "ㄎㄊ", "ㄎㄏ", "ㄇㄋ", "ㄇㄈ", "ㄑㄒ", "ㄐㄒ", "ㄔㄕ", "ㄕㄖ", "ㄅㄇ", "ㄍㄏ", "ㄈㄙ", "ㄉㄌ", "ㄊㄌ"];
  const together = (list, a, b) => a !== b && list.some((pair) => pair.includes(a) && pair.includes(b));

  // good: how many it eats; other: how many go by uneaten; stay: how long a thing waits after its word.
  const RULES = {
    1: { good: 5, other: 4, stay: 3200 },
    2: { good: 6, other: 5, stay: 2300 },
    3: { good: 4, other: 4, stay: 0 }, // good: for each of the two
  };
  // Right for the score (and 自動) with one slip at most, a coin with two. A slip is a thing fed wrong, or one it likes that went by. Whoever
  // taps everything, or nothing, has far more.
  const OWN = 1;
  const COIN = 2;
  const ruleOf = (level) => RULES[level] || RULES[1];

  const LINES = {
    bib: "圍兜上的注音開頭的，都餵給怪獸吃。",
    two: "兩隻怪獸都餓了，看圍兜，要給誰吃？",
    // Only the first time.
    how: "聽到對的，就點一下。",
    howTwo: "點一隻怪獸，牠就會吃掉。",
    back: "等一下還會再來。",
    full: "吃飽了，胖到飄起來了！",
    thanks: "謝謝你，都好好吃！",
  };
  const askLine = (sym) => `${sym}開頭的，都餵給怪獸吃。`;
  const notLine = (sym) => `開頭不是${sym}。`;
  const isLine = (sym) => `開頭是${sym}。`;

  const shuffled = zhuyin.shuffle;
  // So that the same kind never comes more than twice in a row. fresh: the first one can be eaten.
  function mix(good, other, rng, fresh) {
    for (let i = 0; i < 200; i += 1) {
      const out = fresh ? [good[0]].concat(shuffled(good.slice(1).concat(other), rng)) : shuffled(good.concat(other), rng);
      if (!out.some((one, k) => k > 1 && (one.sym === good[0].sym) === (out[k - 1].sym === good[0].sym) && (one.sym === good[0].sym) === (out[k - 2].sym === good[0].sym))) return out;
    }
    return good.flatMap((one, i) => [one].concat(other[i] || []));
  }
  // times: when each symbol and each word was last there (played.js, list "monster").
  function take(list, count, times, rng, out = []) {
    const have = out.slice();
    played.order(list.map((one) => one.word), times, rng).forEach((word) => {
      const one = list.find((row) => row.word === word);
      if (have.length < out.length + count && !have.some((other) => other.pic === one.pic || zhuyin.lookAlike(other.pic, one.pic))) have.push(one);
    });
    return have.slice(out.length);
  }

  // syms: the symbols of the round, one of them is asked when there are words for it.
  function make(level, syms, times, rng, fresh) {
    const rule = ruleOf(level);
    const order = played.order(SYMS, times, rng);
    const sym = order.find((one) => (syms || []).includes(one)) || order[0];
    if (level === 3) {
      const other = order.find((one) => together(PAIRS, sym, one)) || order.find((one) => one !== sym && !together(TOO_CLOSE, sym, one));
      const mine = take(thingsOf(sym).filter((one) => !one.spell.includes(other)), rule.good, times, rng);
      const theirs = take(thingsOf(other).filter((one) => !one.spell.includes(sym)), rule.other, times, rng, mine);
      const two = shuffled([sym, other], rng);
      return { type: "monster", sym, syms: two, things: mix(mine, theirs, rng, fresh) };
    }
    const good = take(thingsOf(sym), rule.good, times, rng);
    // The symbol is nowhere in the other words, so nobody hears it in the middle of one.
    const pool = THINGS.filter((one) => one.sym !== sym && !one.spell.includes(sym) && !together(TOO_CLOSE, sym, one.sym) && (level > 1 || !together(PAIRS, sym, one.sym)));
    return { type: "monster", sym, syms: [sym], things: mix(good, take(pool, rule.other, times, rng, good), rng, fresh) };
  }

  const wants = (step, thing) => step.syms.indexOf(thing.sym); // which monster, -1: none
  function askLines(step, level, first) {
    if (step.syms.length > 1) return [LINES.two].concat(first ? LINES.howTwo : []);
    return [level === 1 ? askLine(step.sym) : LINES.bib].concat(first ? LINES.how : []);
  }

  // Who comes to 認識注音 for the first time has the plain questions first.
  const ready = (meta) => ((meta && meta.zhuyinWords) || []).length >= 4;

  // A round of 認識注音 with the monster: it takes the place of two questions, the traced symbol stays. New to the child: it comes first.
  // At 簡單 only three are asked, and one of them is about what a symbol looks like (must, js/zy-look.js): that one stays, and only one goes.
  function into(steps, step, fresh, rng) {
    const asked = steps.map((one, i) => i).filter((i) => !["meet", "say", "trace"].includes(steps[i].type));
    const extra = asked.filter((i) => steps[i].extra);
    const gone = (extra.length ? extra : shuffled(asked.filter((i) => !steps[i].must), rng)).slice(0, steps.some((one) => one.must) ? 1 : 2);
    const left = steps.filter((_, i) => !gone.includes(i));
    const from = left.findIndex((one) => one.type !== "meet");
    const to = left.findIndex((one) => one.type === "say");
    const rand = typeof rng === "function" ? rng : Math.random;
    const at = fresh ? from : from + 1 + Math.floor(rand() * Math.max(1, to - from));
    return left.slice(0, at).concat(step, left.slice(at));
  }

  // { text, spoken }: a symbol in a line is said the way TY chose.
  function lines() {
    return Object.values(LINES).concat(SYMS.flatMap((sym) => [askLine(sym), notLine(sym), isLine(sym)])).map((text) => ({ text, spoken: zhuyin.spoken(text) }));
  }

  return { FOOD, THINGS, SYMS, TOO_CLOSE, PAIRS, RULES, OWN, COIN, LINES, ruleOf, thingsOf, askLine, notLine, isLine, together, make, wants, askLines, ready, into, lines };
});
