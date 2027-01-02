(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./played.js") : root.BOBO.played, inNode ? require("./zhuyin.js") : root.BOBO.zhuyin, inNode ? require("./zy-house.js") : root.BOBO.zyHouse, inNode ? require("./zy-monster.js") : root.BOBO.zyMonster);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.zyRoad = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played, zhuyin, house, monster) {
  // 走到哪算哪: one kind of question of 認識注音 (TY, 2027-01-02: 「魔法畫筆沒什麼變化」, so every choice leads somewhere else,
  // and 「要練習什麼」; to the sketches 「123」). The child's pet stands at a fork, a word is said, and the child takes the road
  // whose sign has that word on it. Every road goes somewhere: a wrong one leads to what stands on its own sign, and from
  // there the word is asked once more. The last fork is the child's own choice. At the end there is a map of this walk.
  //   簡單  two signs with one symbol each: what does the word begin with?
  //   中等  three signs with whole words that begin with different symbols
  //   困難  three signs with whole words that begin with the same symbol (海龜, 海豚, 河馬), so the rest must be read
  // 拼注音蓋房子 puts a word together from parts; here a word, or its first symbol, is found among others that are words too.
  // js/zy-road-art.js draws it, js/zy-road-play.js runs it.

  // Where what lives or stands. Every word is one of 蓋房子's words of two characters, whose spelling was read in 簡編本.
  const PLACES = {
    yard: "風箏 風車 蝸牛 蚯蚓 乳牛 玉米",
    beach: "螃蟹 貝殼 海星 帆船 燈塔 海盜 船長",
    sea: "海豚 章魚 鯊魚 鯨魚 龍蝦 海龜",
    snow: "企鵝 雪人 雪花 山羊",
    forest: "松鼠 松果 老鷹 蝙蝠 螳螂 青蛙 烏龜 熊貓 瓢蟲 蜜蜂 蝴蝶 帳篷",
    valley: "恐龍 火山 怪獸 巨人 犀牛 大象 斑馬 河馬 駱駝",
    castle: "公主 國王 女王 巫婆 仙女 馬車 天使",
    fair: "氣球 熱狗 煙火 面具 鞦韆 玩具",
    space: "火箭 地球 流星",
    candy: "布丁 蛋糕 餅乾 冰棒 果凍 麵包 草莓",
  };
  // { word, pic, spell: ["ㄆㄤˊ", "ㄒㄧㄝˋ"], sym, place }
  const STOPS = Object.keys(PLACES).flatMap((place) => PLACES[place].split(" ").map((word) => {
    const row = house.DUO.find((one) => one.word === word) || { spell: "" };
    return { word, pic: row.pic, spell: row.spell.split(" "), sym: row.spell.charAt(0), place };
  }));
  const BY_WORD = Object.fromEntries(STOPS.map((one) => [one.word, one]));
  const stopOf = (word) => BY_WORD[word];

  const FORKS = 3; // with a word; then one of the child's own
  const START = "yard";
  const RULES = { 1: { signs: 2, whole: false }, 2: { signs: 3, whole: true }, 3: { signs: 3, whole: true, alike: true } };
  const ruleOf = (level) => RULES[Number(level)] || RULES[1];

  const LINES = {
    // Only the first time.
    how: "看路牌上的注音，選一條路走。",
    lost: "走到別的地方了。",
    here: "走這一條。",
    free: "最後一條路給你選，想走哪一條都可以！",
    map: "找到寶藏了！這些都是你走過的地方。",
  };
  const askLine = (word) => `想去看${word}，要走哪一條路？`;
  const seeLine = (word) => `看到${word}了！`;

  const close = (a, b) => monster.together(monster.TOO_CLOSE, a, b);
  // May the two stand on signs of one fork? 簡單: also nothing that is easily mixed up (ㄅ beside ㄆ).
  function besides(level, a, b) {
    if (a.word === b.word || a.pic === b.pic || zhuyin.lookAlike(a.pic, b.pic)) return false;
    if (ruleOf(level).alike) return a.sym === b.sym;
    return a.sym !== b.sym && !close(a.sym, b.sym) && (level > 1 || !monster.together(monster.PAIRS, a.sym, b.sym));
  }

  // times: when each symbol and word was last there (played.js, list "road"). syms: the symbols of this round, asked first.
  function make(level, syms, times, rng) {
    const rule = ruleOf(level);
    const order = played.order(STOPS.map((one) => one.word), times, rng).map(stopOf);
    const used = new Set();
    const take = (list, n, fits) => { const out = []; list.forEach((one) => { if (out.length < n && !used.has(one.word) && fits(one, out)) out.push(one); }); return out; };
    // Two roads of one fork go to two places.
    const apart = (one, others) => others.every((other) => other.place !== one.place && besides(level, one, other));
    const forks = [];
    let here = START;
    const wanted = order.filter((one) => (syms || []).includes(one.sym)).concat(order);
    while (forks.length < FORKS) {
      let fork = null;
      wanted.some((aim) => {
        if (used.has(aim.word) || aim.place === here || forks.some((one) => stopOf(one.word).sym === aim.sym || stopOf(one.word).place === aim.place)) return false;
        const others = take(order, rule.signs - 1, (one, out) => one.place !== here && apart(one, out.concat(aim)));
        if (others.length < rule.signs - 1) return false;
        // 簡單 has another wrong sign ready for after a wrong road; with three signs the two that are left stand there again.
        const more = rule.signs > 2 ? [] : take(order, 1, (one) => !others.includes(one) && one.place !== others[0].place && apart(one, [aim]));
        if (rule.signs < 3 && !more.length) return false;
        fork = { word: aim.word, signs: zhuyin.shuffle([aim].concat(others), rng).map((one) => one.word), more: more.map((one) => one.word) };
        return true;
      });
      if (!fork) break;
      [fork.word].concat(fork.signs, fork.more).forEach((word) => used.add(word));
      forks.push(fork);
      here = stopOf(fork.word).place;
    }
    // The last three: three places, three symbols.
    const free = take(order, 3, (one, out) => one.place !== here && out.every((other) => other.place !== one.place && other.sym !== one.sym && !zhuyin.lookAlike(one.pic, other.pic)));
    return { type: "road", sym: stopOf(forks[0].word).sym, whole: rule.whole, forks, free: free.map((one) => one.word) };
  }

  // The signs after a wrong road: what was wrong is gone.
  const signsAfter = (fork, wrong, rng) => zhuyin.shuffle(fork.signs.filter((word) => word !== wrong).concat(fork.more), rng);

  const askLines = (word, first) => [askLine(word)].concat(first ? LINES.how : []);
  const rightLines = (word) => ["你答對了！", seeLine(word)];
  // A wrong road, and what its sign says: 「走到別的地方了。看到蜜蜂了！」, at 簡單 「蜜蜂，開頭是ㄇ。」.
  const wrongLines = (word, whole) => [LINES.lost, seeLine(word)].concat(whole ? [] : [word, monster.isLine(stopOf(word).sym)]);
  const hintLines = (word, whole) => [word].concat(whole ? [] : monster.isLine(stopOf(word).sym), LINES.here);

  // Which game a round without a house has: the one that was there longest ago; one that is new to the child first.
  const TURN = "#";
  const next = (monsterTimes, roadTimes, monsterNew, roadNew) => (monsterNew || (!roadNew && played.when(monsterTimes, TURN) <= played.when(roadTimes, TURN)) ? "monster" : "road");

  // { text, spoken }: a symbol in a line is said the way TY chose.
  function lines() {
    // 「開頭是ㄨ。」 for the symbols that 挑食怪獸 never asks.
    const syms = Array.from(new Set(STOPS.map((one) => one.sym))).filter((sym) => !monster.SYMS.includes(sym)).map(monster.isLine);
    return Object.values(LINES).concat(STOPS.flatMap(({ word }) => [askLine(word), seeLine(word)]), syms).map((text) => ({ text, spoken: zhuyin.spoken(text) }));
  }

  return { PLACES, STOPS, FORKS, START, RULES, LINES, TURN, ruleOf, stopOf, besides, make, signsAfter, askLine, seeLine, askLines, rightLines, wrongLines, hintLines, next, lines };
});
