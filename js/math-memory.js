(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-games.js") : root.BOBO.mathGames);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathMemory = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base) {
  // js/math-games.js with two more games for working memory, beside its 亮燈順序 (TY, 2026-12-31: 「1 和 2」 of the ideas he was shown):
  //   follow  聽指令做: 「先點小狗，再點紅色的球。」 is said once, then the things are tapped in that order
  //   shop    幫忙買東西: a pet says what it needs while the shop is shut; then the door opens and the child takes it
  //           from the shelves, in any order
  // What was said is never on the screen while the child remembers it. The three (MEMORY_KEYS) take turns and a round has
  // at most one of them (js/math.js). js/math-memory-art.js draws them, js/app.js mtRecall plays all three.
  const { pickOne } = base;
  const IDEAS = [
    { key: "follow", name: "聽指令做", deck: "fit", once: true },
    { key: "shop", name: "幫忙買東西", deck: "row", once: true },
  ];
  const KEYS = IDEAS.map((idea) => idea.key);
  const MEMORY_KEYS = ["wake"].concat(KEYS);
  // By level: 簡單, 中等, 困難. wait: the quiet between the last word and the child's turn (ms).
  const RULES = {
    // n: how many steps; animals, and toys: how many colors of each kind of toy there are. With the same colors on
    // several toys, both the color and the thing have to be remembered.
    follow: { 1: { n: 2, animals: 4, toys: [2], wait: 500 }, 2: { n: 3, animals: 4, toys: [3, 2], wait: 500 }, 3: { n: 4, animals: 3, toys: [2, 2, 2], wait: 500 } },
    // n: how many things to buy; shelf: how many there are.
    shop: { 1: { n: 2, shelf: 6, wait: 500 }, 2: { n: 3, shelf: 9, wait: 900 }, 3: { n: 4, shelf: 12, wait: 1300 } },
  };

  const ANIMALS = { dog: "小狗", cat: "小貓", rabbit: "兔子", frog: "青蛙", duck: "小鴨", elephant: "大象", pig: "小豬", monkey: "猴子" };
  const TOYS = { ball: "球", car: "車子", hat: "帽子" };
  // Three that are never taken for each other, also not by a child who sees red and green alike.
  const COLORS = { red: "紅色", yellow: "黃色", blue: "藍色" };
  const FOODS = {
    apple: "蘋果", banana: "香蕉", strawberry: "草莓", grapes: "葡萄", watermelon: "西瓜", pineapple: "鳳梨", fish: "魚", milk: "牛奶",
    egg: "雞蛋", bread: "麵包", cookie: "餅乾", donut: "甜甜圈", carrot: "紅蘿蔔", corn: "玉米", pumpkin: "南瓜", pudding: "布丁",
  };
  const nameOf = (thing) => (thing.toy ? `${COLORS[thing.color]}的${TOYS[thing.toy]}` : ANIMALS[thing.pic] || FOODS[thing.pic]);

  const LINES = {
    followIs: "就是照這個順序點。",
    shopAsk: "記住要買什麼，先拿哪一個都可以。",
    shopTurn: "開門了，幫我拿。",
    shopIs: "要買的就是這些。",
    again: "再聽一次。",
  };
  // The parts of an instruction, by how many steps it has. Each part is a recording of its own.
  const FIRST = { 2: ["先", "再"], 3: ["先", "再", "最後"], 4: ["先", "再", "然後", "最後"] };
  const stepLine = (name, i, n) => `${FIRST[n][i]}點${name}${i === n - 1 ? "。" : "，"}`;
  const buyLine = (name, i, n) => (i === 0 ? `請幫我買${name}，` : i === n - 1 ? `和${name}。` : `${name}，`);
  const parts = (step) => step.order.map((at, i) => (step.key === "shop" ? buyLine : stepLine)(nameOf(step.things[at]), i, step.n));

  function makeFollow(m, level, teach) {
    const rule = RULES.follow[teach ? 1 : level.id];
    const all = Object.keys(ANIMALS);
    const first = teach ? { row: "dog", name: "follow:dog" } : pickOne(m, all, (one) => `follow:${one}`);
    const animals = [first.row].concat(m.shuffle(all.filter((one) => one !== first.row)).slice(0, rule.animals - 1)).map((pic) => ({ pic }));
    const colors = m.shuffle(Object.keys(COLORS));
    const toys = m.shuffle(Object.keys(TOYS)).slice(0, rule.toys.length).flatMap((toy, i) => colors.slice(0, rule.toys[i]).map((color) => ({ toy, color })));
    const things = m.shuffle(animals.concat(toys));
    // Half of the steps, or one more, are toys, so that the color always counts; the animal picked first is one of them.
    const asked = m.shuffle(toys).slice(0, Math.ceil(rule.n / 2)).concat(animals.slice(0, Math.floor(rule.n / 2)));
    return { type: "follow", key: "follow", things, order: m.shuffle(asked).map((one) => things.indexOf(one)), n: rule.n, wait: rule.wait, note: first.name, right: "yes" };
  }

  function makeShop(m, level, teach) {
    const rule = RULES.shop[teach ? 1 : level.id];
    const all = Object.keys(FOODS);
    const first = teach ? { row: "apple", name: "shop:apple" } : pickOne(m, all, (one) => `shop:${one}`);
    const shelf = [first.row].concat(m.shuffle(all.filter((one) => one !== first.row)).slice(0, rule.shelf - 1));
    const things = m.shuffle(shelf).map((pic) => ({ pic }));
    const order = m.shuffle(shelf.slice(0, rule.n)).map((pic) => things.findIndex((one) => one.pic === pic));
    return { type: "shop", key: "shop", pet: m.shuffle(base.GAME_PETS)[0], things, order, any: true, n: rule.n, wait: rule.wait, note: first.name, right: "yes" };
  }

  // ---------- all kinds ----------
  const MAKERS = { follow: makeFollow, shop: makeShop };
  const mine = (step) => Boolean(step && MAKERS[step.type]);
  const isGame = (step) => mine(step) || base.isGame(step);
  const isMemory = (step) => Boolean(step && MEMORY_KEYS.includes(step.type));
  function make(key, m, level, teach, which) {
    if (!MAKERS[key]) return base.make(key, m, level, teach, which);
    const step = MAKERS[key](m, level, teach);
    if (teach) step.teach = true;
    return step;
  }
  const ask = (step) => (mine(step) ? (step.key === "shop" ? [LINES.shopAsk] : []).concat(parts(step)) : base.ask(step));
  const prompt = ask;
  // Never what has to be remembered.
  const askText = (step) => (step.key === "follow" ? "仔細聽要點什麼。" : step.key === "shop" ? "仔細聽要買什麼。" : base.askText(step));
  const turnLine = (step) => (step.key === "shop" ? LINES.shopTurn : base.GAME_LINES.wakeTurn);
  // Before the second try, after the first miss (js/app.js mtSecondTry).
  const againLines = (step) => (mine(step) ? [LINES.again].concat(parts(step)) : [base.GAME_LINES.wakeWatch]);
  const watchLine = (step) => (mine(step) ? parts(step)[0] : base.watchLine(step));
  const answer = (step) => (mine(step) ? [LINES[`${step.key}Is`]] : base.answer(step));
  const miss = (step) => (mine(step) ? ask(step) : base.miss(step));
  // On the page that explains it all is said again, part by part.
  const show = (step) => (mine(step) ? parts(step) : base.show(step));
  // Whether the next tap, on the thing or window `at`, is right when those of `taps` were tapped already.
  const fits = (step, taps, at) => (step.any ? step.order.includes(at) : step.order[taps.length] === at);

  function lines() {
    const out = base.lines().concat(Object.values(LINES));
    const things = Object.keys(ANIMALS).map((pic) => ({ pic })).concat(Object.keys(TOYS).flatMap((toy) => Object.keys(COLORS).map((color) => ({ toy, color }))));
    [2, 3, 4].forEach((n) => {
      for (let i = 0; i < n; i += 1) {
        things.forEach((thing) => out.push(stepLine(nameOf(thing), i, n)));
        Object.values(FOODS).forEach((name) => out.push(buyLine(name, i, n)));
      }
    });
    return Array.from(new Set(out));
  }

  return Object.assign({}, base, {
    IDEAS: base.IDEAS.concat(IDEAS), KEYS: base.KEYS.concat(KEYS), GAME_KEYS: base.GAME_KEYS.concat(KEYS), ONCE: base.ONCE.concat(KEYS), WIDE_KEYS: base.WIDE_KEYS.filter((key) => !MEMORY_KEYS.includes(key)),
    MEMORY_KEYS, MEMORY_RULES: RULES, MEMORY_LINES: LINES, ANIMALS, TOYS, COLORS, FOODS, thingName: nameOf, parts, fits, isMemory, isGame,
    make, ask, prompt, askText, turnLine, againLines, watchLine, answer, miss, show, lines,
  });
});
