(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./played.js") : root.BOBO.played, inNode ? require("./logic-hard.js") : root.BOBO.logicHard, inNode ? require("./math-sums.js") : root.BOBO.mathSums, inNode ? require("./math-till.js") : root.BOBO.mathTill);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.math = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played, logic, sums, life) {
  // 學數學, to get a child ready for primary school (TY, 2026-12-24: 「上小學前的準備」「開始寫」 after
  // seeing the mockups). The order follows 一年級上學期: 1–10 的數, 比一比 (長短, 高矮, 多少), 順序
  // (第幾個, 下一個). Every answer is a tap; HsiaoChen asks in Chinese, and a new thing is
  // always shown before it is asked.
  //
  // Then the logic questions (js/logic.js, and harder ones for 中等 and 困難 in js/logic-hard.js):
  // piles of blocks, a missing piece, turned shapes, patterns, the odd one out and clues. And 加法
  // and 減法 (js/math-sums.js). And clocks, money, shapes and more out of 小一 and 小二 (js/math-life.js, js/math-more.js, js/math-space.js, js/math-start.js, js/math-wide.js, js/math-hands.js, js/math-moves.js, js/math-clock.js). And two games (js/math-games.js).
  //
  // 簡單: one kind a round, the seven kinds take turns, numbers 1–5, 2 cards.
  // 中等: the kinds are mixed at random, 1–10, 3 cards (4 friends in the queue).
  // 困難: mixed, numbers next to each other, things laid out untidily, three to compare, a
  // number missing from the middle of the train, 4 cards.
  // The level is a parent's pick, 自動 by default (like 認識注音 and 學英文).
  //
  // Every round has one digit to trace with a finger (TY, 2027-01-02: 「數學，數字筆順描寫也加入」; the board and the
  // strokes: js/trace.js), one of the numbers the child has met. It comes on top; in a long round it takes the place of a question that is asked twice.

  const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const NUMBER_KEYS = NUMBERS.map(String);
  const ZH = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八"];
  // Counting things says 兩個, not 二個.
  const zhOf = (n) => (n === 2 ? "兩" : ZH[n]);
  // The drawn number cards of 認識注音 (the digit with as many dots).
  const NUMBER_PICS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

  // What the child learns besides the numbers; each has its card on the 學數學 page.
  const IDEAS = [
    { key: "long", name: "長短", deck: "compare" },
    { key: "tall", name: "高矮", deck: "compare" },
    { key: "more", name: "多少", deck: "compare" },
    { key: "nth", name: "第幾個", deck: "order" },
    { key: "next", name: "下一個", deck: "order" },
  ].concat(logic.IDEAS.filter((idea) => !idea.from), sums.IDEAS, logic.IDEAS.filter((idea) => idea.from), life.IDEAS);
  const IDEA_KEYS = IDEAS.map((idea) => idea.key);
  const HARD_KEYS = logic.IDEAS.filter((idea) => idea.from).map((idea) => idea.key);
  const KEYS = NUMBER_KEYS.concat(IDEA_KEYS);
  const isNumber = (key) => NUMBER_KEYS.includes(String(key));

  // Pictures to count: each shows exactly one thing (egg.webp has two eggs, so it is not
  // here), with the word a grown-up counts it by.
  const THINGS = [
    { pic: "apple", cl: "個" }, { pic: "strawberry", cl: "個" }, { pic: "candy", cl: "個" },
    { pic: "ball", cl: "個" }, { pic: "donut", cl: "個" }, { pic: "peach", cl: "個" },
    { pic: "duck", cl: "隻" }, { pic: "cat", cl: "隻" }, { pic: "rabbit", cl: "隻" },
    { pic: "dog", cl: "隻" }, { pic: "frog", cl: "隻" }, { pic: "butterfly", cl: "隻" },
    { pic: "bee", cl: "隻" }, { pic: "penguin", cl: "隻" },
  ];
  const FOOD = THINGS.filter((thing) => thing.cl === "個");
  // Friends in the bus queue.
  const FRIENDS = ["rabbit", "dog", "frog", "cat", "pig", "bear", "panda", "monkey", "elephant", "penguin"];
  // Drawn in js/math-art.js at any length or height.
  const ARTS = {
    long: [{ art: "pencil", cl: "枝" }, { art: "crayon", cl: "枝" }, { art: "snake", cl: "條" }],
    tall: [{ art: "flower", cl: "朵" }, { art: "tree", cl: "棵" }, { art: "tower", cl: "疊" }],
    more: [{ art: "plate", cl: "盤" }],
  };
  const WORDS = { long: { big: "長", small: "短" }, tall: { big: "高", small: "矮" }, more: { big: "多", small: "少" } };
  const COLORS = 4; // how many colours js/math-art.js has for the drawn things

  // again, still, more: 數一數 a second, a third and a fourth time, so that 1 to 10 stay as frequent among all the others.
  const DECKS = ["count", "compare", "fit", "figure", "order", "again", "look", "place", "shape", "row", "still", "hands", "reason", "party", "think", "more", "walk", "time", "add", "sub"];
  const NUMBER_DECKS = ["count", "again", "still", "more"];
  // 減法 is left out until 加法 is steady (js/math-sums.js).
  const deckOpen = (deck, known) => deck !== "sub" || sums.open(known, 1).includes("sub");
  // The kinds of a round of 簡單; those of js/math-space.js and js/math-start.js come three at a time, those of js/math-hands.js and js/math-moves.js two, and the clocks. A game (life.ONCE) comes along once, in place of a question that was asked before.
  const kindsOf = (deck) => (NUMBER_DECKS.includes(deck) ? NUMBER_KEYS.slice(0, LEVELS[0].top) : IDEAS.filter((idea) => idea.deck === deck && !idea.from).map((idea) => idea.key));
  // The next one with something the child has not met yet; when all was met, just the next one. So
  // new kinds come soon for who has seen all the others.
  function nextDeck(deck, known, met) {
    const game = gameWaits(met)[0];
    if (game) return deckOf(game);
    const at = DECKS.indexOf(deck);
    const list = DECKS.map((_, i) => DECKS[(at + 1 + i) % DECKS.length]).filter((next) => deckOpen(next, known));
    return (met && list.find((next) => next !== deck && kindsOf(next).some((key) => !met.includes(key)))) || list[0];
  }

  const LEVELS = [
    { id: 1, name: "簡單", mixed: false, top: 5, cards: 2, showAt: 2, friends: 3 },
    { id: 2, name: "中等", mixed: true, top: 10, cards: 3, showAt: 2, friends: 4 },
    { id: 3, name: "困難", mixed: true, top: 10, cards: 4, showAt: 3, friends: 5, near: true },
  ];
  function levelOf(id) {
    return LEVELS.find((level) => level.id === Number(id)) || LEVELS[0];
  }

  // ---------- what HsiaoChen says ----------
  const LINES = {
    touch: "點一點，一起數！",
    howMany: "有幾個？",
    howManyAnimals: "有幾隻？",
    thisIs: "這是",
    right: "你答對了！",
    countAgain: "再數一數。",
    lookAgain: "再看一看。",
    findAgain: "再找找看。",
    here: "在這裡。",
    busCome: "公車來了，大家在排隊。點一點，一起數！",
    busReady: "大家都排好了！",
    train: "點一點火車，一起數！",
    whatNext: "下一個是幾？",
    whatMissing: "問號那裡是幾？",
    trace: "用手指描描看。",
    write: "自己寫寫看。",
    traced: "你寫得好棒！",
    doneCount: "你好棒，數一數的題目做完了！",
    doneCompare: "你好棒，比一比的題目做完了！",
    doneOrder: "你好棒，排隊的題目做完了！",
    doneShape: "你好棒，積木和拼圖的題目做完了！",
    doneReason: "你好棒，動動腦的題目做完了！",
    doneMixed: "你好棒，這一輪數學做完了！",
  };
  const numberLine = (n) => ZH[n];
  const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
  const digitName = (digit) => (digit === "0" ? "零" : ZH[Number(digit)]);
  const digitLine = (digit) => `這是${digitName(digit)}。`;
  const haveLine = (n, cl) => `有${zhOf(n)}${cl}。`;
  const plateLine = (n) => `哪一盤有${zhOf(n)}個？`;
  const askLine = (cl, word, most) => `哪一${cl}${most ? "最" : "比較"}${word}？`;
  const tellLine = (cl, word, most) => `這${cl}${most ? "最" : "比較"}${word}。`;
  const showLine = (cl, words) => `這${cl}比較${words.big}，那${cl}比較${words.small}。`;
  const nthLine = (n) => `第${ZH[n]}個`;
  // 困難 (TY, 2026-12-25: 「數學困難的題目再難一點」).
  const NAMES = Object.assign({ butterfly: "蝴蝶", penguin: "企鵝" }, logic.PIC_NAMES);
  const someLine = (pic, cl) => `${NAMES[pic]}有幾${cl}？`;
  const moreThanLine = (a, b) => `${NAMES[a]}比${NAMES[b]}多幾個？`;
  const plateIsLine = (n) => `這一盤有${zhOf(n)}個。`;
  const byLine = (n) => `多出來的有${zhOf(n)}個。`;
  const secondLine = (cl, word) => `哪一${cl}第二${word}？`;
  const isSecondLine = (cl, word) => `這${cl}第二${word}。`;
  const backLine = (n) => `從最後一個開始數，第${ZH[n]}個是誰？`;
  const isBackLine = (n) => `從最後一個開始，牠排第${ZH[n]}個。`;
  const RULES = { two: "每次多二", back: "每次少一", ten: "每次多一" };
  const ruleLine = (rule, n) => `${RULES[rule]}，問號是${ZH[n]}。`;
  const whoLine = (n) => `從公車這邊開始，誰排第${ZH[n]}個？`;
  const isNthLine = (n) => `從公車這邊開始，牠排第${ZH[n]}個。`;
  const afterLine = (n) => `${ZH[n - 1]}的下一個是${ZH[n]}。`;

  function lines() {
    const out = Object.values(LINES).concat(NUMBERS.map(numberLine));
    DIGITS.forEach((digit) => out.push(digitName(digit), digitLine(digit)));
    NUMBERS.forEach((n) => { out.push(haveLine(n, "個"), haveLine(n, "隻"), plateLine(n), plateIsLine(n)); });
    IDEAS.filter((idea) => ARTS[idea.key]).forEach(({ key }) => {
      const words = WORDS[key];
      new Set(ARTS[key].map((row) => row.cl)).forEach((cl) => {
        out.push(showLine(cl, words));
        [words.big, words.small].forEach((word) => {
          out.push(secondLine(cl, word), isSecondLine(cl, word));
          [false, true].forEach((most) => out.push(askLine(cl, word, most), tellLine(cl, word, most)));
        });
      });
    });
    for (let n = 1; n <= 5; n += 1) out.push(nthLine(n), whoLine(n), isNthLine(n));
    for (let n = 1; n <= 5; n += 1) out.push(backLine(n), isBackLine(n));
    THINGS.forEach((thing) => out.push(someLine(thing.pic, thing.cl)));
    FOOD.forEach((a) => FOOD.forEach((b) => { if (a !== b) out.push(moreThanLine(a.pic, b.pic)); }));
    for (let n = 1; n <= 6; n += 1) out.push(byLine(n));
    TRAINS.forEach(({ rule, cars }) => [1, 2, 3].forEach((at) => out.push(ruleLine(rule, cars[at]))));
    for (let n = 2; n <= 10; n += 1) out.push(afterLine(n));
    return Array.from(new Set(out.concat(logic.lines(), sums.lines(), life.lines())));
  }

  // ---------- making the questions ----------
  function maker(rng, times) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const int = (low, high) => low + Math.floor(rand() * (high - low + 1));
    function shuffle(list) {
      const out = list.slice();
      for (let i = out.length - 1; i > 0; i -= 1) {
        const j = Math.floor(rand() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    }
    // Pictures wait like the words do (js/played.js): kept as "pic:<name>", and never twice
    // in one round while there are others.
    const used = [];
    function pickPic(list, nameOf) {
      const names = list.map((row) => `pic:${nameOf(row)}`);
      const sorted = played.order(names, times, rand).filter((name) => !used.includes(name));
      const name = sorted[0] || names[int(0, names.length - 1)];
      used.push(name);
      return { row: list[names.indexOf(name)], name };
    }
    return { rand, int, shuffle, pickPic, times, used };
  }

  // The number cards of a question: the answer and others, near it at 困難.
  function numberCards(m, right, level, top) {
    const others = m.shuffle(NUMBERS.filter((n) => n <= top && n !== right));
    if (level.near) others.sort((a, b) => Math.abs(a - right) - Math.abs(b - right));
    else if (level.id === 1) others.sort((a, b) => (Math.abs(a - right) > 1 ? 0 : 1) - (Math.abs(b - right) > 1 ? 0 : 1));
    return m.shuffle([right].concat(others.slice(0, level.cards - 1))).map(String);
  }

  // Places for n things laid out untidily: n of 4 x 3 boxes, each moved a little (in % of the
  // card, so they never touch).
  function scatter(m, n) {
    const boxes = m.shuffle(Array.from({ length: 12 }, (_, i) => i)).slice(0, n).sort((a, b) => a - b);
    return boxes.map((box) => ({ x: (box % 4) * 25 + m.int(2, 7), y: Math.floor(box / 4) * 33 + m.int(1, 5) }));
  }

  function touchStep(m, n) {
    const { row, name } = m.pickPic(THINGS, (thing) => thing.pic);
    return { type: "touch", key: String(n), n, pic: row.pic, cl: row.cl, note: name, teach: true };
  }
  function countStep(m, n, level) {
    const { row, name } = m.pickPic(THINGS, (thing) => thing.pic);
    const step = { type: "count", key: String(n), n, pic: row.pic, cl: row.cl, note: name, right: String(n), cards: numberCards(m, n, level, level.top) };
    // 困難: another kind lies among them, and only the ones asked for count.
    if (level.id === 3) {
      const other = m.pickPic(THINGS.filter((thing) => thing.cl === row.cl && thing.pic !== row.pic), (thing) => thing.pic).row.pic;
      const more = Math.min(12 - n, m.int(3, 4));
      const spots = m.shuffle(scatter(m, n + more));
      Object.assign(step, { spots: spots.slice(0, n), other, more: spots.slice(n) });
      // All of them together is among the cards, for who counts everything.
      if (n + more <= 10 && !step.cards.includes(String(n + more))) step.cards[step.cards.findIndex((card) => card !== step.right)] = String(n + more);
    }
    return step;
  }
  function matchStep(m, n, level) {
    const { row, name } = m.pickPic(FOOD, (thing) => thing.pic);
    return { type: "match", key: String(n), n, pic: row.pic, cl: row.cl, note: name, right: String(n), cards: numberCards(m, n, level, level.top) };
  }

  // 困難: how many more there are of the one than of the other.
  function diffStep(m) {
    const [one, two] = m.shuffle(FOOD);
    const n = m.int(2, 5);
    const few = m.int(2, 9 - n);
    const near = m.shuffle([n - 1, n + 1]).concat(few === n ? few + n : few, few + n, n + 2).filter((k) => k !== n && k >= 1 && k <= 10);
    return { type: "diff", key: "more", n, a: few + n, b: few, pic: one.pic, other: two.pic, right: String(n), cards: m.shuffle([n].concat(Array.from(new Set(near)).slice(0, 3))).map(String) };
  }

  // Things to compare. size: 0–1 of the longest (長短, 高矮) or how many are on the plate.
  function sizesOf(m, key, level) {
    if (key === "more") {
      const gap = level.id === 1 ? m.int(2, 3) : m.int(2, 4);
      const low = m.int(1, (level.id === 1 ? 5 : 9) - gap);
      return [low, low + gap];
    }
    if (level.id === 3) return [0.5, 0.66, 0.82, 0.98].map((size) => size - m.int(0, 1) / 100);
    const big = m.int(86, 98) / 100;
    return [big - (level.id === 1 ? m.int(38, 48) : m.int(22, 32)) / 100, big];
  }
  function compareStep(m, key, level, small, teach) {
    if (key === "more" && level.id === 3 && !teach) return diffStep(m);
    const { row, name } = m.pickPic(ARTS[key], (art) => art.art);
    const sizes = sizesOf(m, key, teach ? LEVELS[0] : level);
    // 困難: four of them, mostly for the second longest (or shortest).
    const second = !teach && sizes.length > 3 && m.rand() < 0.7;
    const target = sizes.slice().sort((a, b) => (small ? a - b : b - a))[second ? 1 : 0];
    const color = m.int(0, COLORS - 1);
    const items = m.shuffle(sizes.map((size, index) => ({ size, color: (color + index) % COLORS })));
    const step = {
      type: teach ? "show" : "compare", key, art: row.art, cl: row.cl, note: name,
      word: small ? WORDS[key].small : WORDS[key].big, most: sizes.length > 2,
      items, right: String(items.findIndex((item) => item.size === target)),
    };
    if (key === "more") step.pic = m.pickPic(FOOD, (thing) => thing.pic).row.pic;
    if (second) step.second = true;
    if (teach) step.teach = true;
    return step;
  }

  function queueStep(m, level, teach, avoid) {
    const friends = m.shuffle(FRIENDS).slice(0, level.friends);
    if (teach) return { type: "queue", key: "nth", n: friends.length, friends, teach: true };
    const places = m.shuffle(friends.map((_, i) => i + 1));
    const n = places.find((place) => place !== avoid);
    // 困難: counted from the back, mostly; never the last one, or the one in the middle (the same from both ends).
    if (level.id === 3 && m.rand() < 0.7) {
      const back = m.shuffle([2, 4, 5].filter((place) => place <= friends.length))[0];
      return { type: "nth", key: "nth", n: back, back: true, friends, right: String(friends.length + 1 - back) };
    }
    return { type: "nth", key: "nth", n, friends, right: String(n) };
  }

  // Four carriages in counting order; the missing one is the last, or any but the first at 困難.
  // 困難: by twos, backwards or past ten.
  const TRAINS = [];
  for (let from = 1; from <= 10; from += 1) TRAINS.push({ rule: "two", cars: [0, 2, 4, 6].map((i) => from + i) });
  for (let from = 6; from <= 14; from += 1) TRAINS.push({ rule: "back", cars: [0, 1, 2, 3].map((i) => from - i) });
  for (let from = 7; from <= 12; from += 1) TRAINS.push({ rule: "ten", cars: [0, 1, 2, 3].map((i) => from + i) });
  function hardTrain(m, avoid) {
    const rule = m.shuffle(["two", "two", "back", "back", "ten"])[0];
    const at = m.int(1, 3);
    const { cars } = m.shuffle(TRAINS.filter((row) => row.rule === rule && row.cars[at] !== avoid))[0];
    const right = cars[at];
    const near = m.shuffle([right - 1, right + 1]).concat(m.shuffle([right - 2, right + 2, right - 3, right + 3]), right + 4, right + 5, right - 4);
    const wrong = near.filter((n) => n >= 1 && n <= 18 && !cars.includes(n)).slice(0, 3);
    return { type: "next", key: "next", n: right, rule, cars, at, right: String(right), cards: m.shuffle([right].concat(wrong)).map(String) };
  }
  function trainStep(m, level, teach, avoid) {
    if (level.id === 3 && !teach) return hardTrain(m, avoid);
    const starts = m.shuffle(Array.from({ length: level.top - 3 }, (_, i) => i + 1));
    const at = level.id === 3 && !teach ? m.int(1, 3) : 3;
    const from = starts.find((start) => start + at !== avoid) || starts[0];
    const cars = [0, 1, 2, 3].map((i) => from + i);
    if (teach) return { type: "train", key: "next", n: 4, cars: [1, 2, 3, 4], teach: true };
    const right = cars[at];
    // Not a number that already shows on the train.
    const free = NUMBERS.filter((n) => n <= Math.max(level.top, right) && !cars.includes(n));
    const wrong = m.shuffle(free.length >= level.cards - 1 ? free : NUMBERS.filter((n) => !cars.includes(n)));
    if (level.near) wrong.sort((a, b) => Math.abs(a - right) - Math.abs(b - right));
    return { type: "next", key: "next", n: right, cars, at, right: String(right), cards: m.shuffle([right].concat(wrong.slice(0, level.cards - 1))).map(String) };
  }

  // A logic question; the number cards of 數積木 are made here, like the other ones. Piles go up to
  // 10 blocks, at 簡單 to 5.
  const isLogic = (key) => logic.KEYS.includes(key);
  const isSum = (key) => sums.KEYS.includes(key);
  const isLife = (key) => life.KEYS.includes(key);
  const isOnce = (key) => life.ONCE.includes(key);
  // The module that makes and words a question that is not one of this file's own.
  const sideOf = (key) => (isLogic(key) ? logic : isSum(key) ? sums : isLife(key) ? life : null);
  function logicStep(m, key, level, teach) {
    const step = logic.make(key, m, level, teach);
    if (step.type === "fill") {
      step.right = String(step.n);
      step.cards = numberCards(m, step.n, teach ? LEVELS[0] : Object.assign({}, LEVELS[2], { cards: level.cards }), teach ? 5 : 10);
    }
    if (step.type === "blocks") {
      step.right = String(step.n);
      step.cards = numberCards(m, step.n, level, level.top);
      // The number of blocks that show is always among the cards, so counting only those is a real choice.
      const seen = String(step.n - step.hidden);
      if (!step.cards.includes(seen)) step.cards[step.cards.findIndex((card) => card !== step.right)] = seen;
    }
    return step;
  }

  // How many of the five ideas of a mixed round are of the first kinds, of js/math-life.js and js/math-more.js, of
  // js/math-space.js, of js/math-start.js, of js/math-wide.js with js/math-hands.js, of js/math-moves.js, of the harder logic ones and of the memory games. That is three more than there is
  // room for: the first kinds are always there, and by lot three of the others wait for the next round.
  const SHARE = ["basic", "hard", "life", "space", "start", "wide", "moves", "memory"];
  const isMemory = (key) => life.MEMORY_KEYS.includes(key);
  const sortOf = (key) => (isMemory(key) ? "memory" : life.MOVE_KEYS.includes(key) ? "moves" : life.WIDE_KEYS.includes(key) ? "wide" : life.START_KEYS.includes(key) ? "start" : life.SPACE_KEYS.includes(key) ? "space" : isLife(key) ? "life" : HARD_KEYS.includes(key) ? "hard" : "basic");

  // Never the same thing twice in a row, when it can be helped.
  function spread(list) {
    const out = [];
    const rest = list.slice();
    while (rest.length) {
      const last = out[out.length - 1];
      const at = rest.findIndex((step) => !last || step.key !== last.key);
      out.push(rest.splice(at < 0 ? 0 : at, 1)[0]);
    }
    return out;
  }

  const listOf = (value) => (Array.isArray(value) ? value : []);

  // The numbers of a round: ones not met yet in counting order, then the ones that wait longest,
  // the ones not answered alone yet first (the half asked last waits, see js/played.js).
  function pickNumbers(m, from, top, count, fresh, state) {
    const pool = NUMBER_KEYS.slice(from - 1, top);
    const met = new Set(listOf(state.met));
    const known = new Set(listOf(state.known));
    const news = pool.filter((key) => !met.has(key)).slice(0, fresh);
    const wait = played.held(pool, state.times);
    const old = played.order(pool, state.times, m.rand).filter((key) => met.has(key));
    const ready = old.filter((key) => !wait.has(key));
    const rest = ready.filter((key) => !known.has(key)).concat(ready.filter((key) => known.has(key)), old.filter((key) => wait.has(key)),
      pool.filter((key) => !met.has(key) && !news.includes(key)));
    return news.concat(rest).slice(0, count).map(Number);
  }

  // The games (ONCE) that this child has not played yet come before every other new kind, one a round: they stand last in
  // the list, and a child with many kinds still to meet waited 10 to 40 rounds for them (TY, 2026-12-29: 「我玩了好多run
  // 都沒玩到」). A child who has met hardly anything yet starts with the first kinds.
  // Those with a turn of their own (life.TURN, the newest first) are the first of them.
  const isTurn = (key) => life.TURN.KEYS.includes(key);
  const turnAt = (key) => (isTurn(key) ? life.TURN.KEYS.indexOf(key) : life.TURN.KEYS.length);
  const gameWaits = (met) => {
    const list = Array.from(met || []);
    return KEYS.filter((key) => list.includes(key)).length < 4 ? [] : IDEA_KEYS.filter((key) => isOnce(key) && !list.includes(key)).sort((a, b) => turnAt(a) - turnAt(b));
  };
  // Among a hundred kinds they would hardly ever come: in one round of a few it is the turn of the one that waits longest.
  function turnGame(m, met, times, more) {
    const mine = life.TURN.KEYS.filter((key) => met.has(key));
    if (!mine.length || m.rand() >= life.TURN.CHANCE[mine.length] * (more || 1)) return null;
    return m.shuffle(mine).sort((a, b) => played.when(times, a) - played.when(times, b))[0];
  }
  // The groups of 簡單 that have a game in every round.
  const GAME_DECKS = ["look", "fit", "place", "row", "hands", "think", "party", "walk", "time"];
  const deckOf = (key) => IDEAS.find((idea) => idea.key === key).deck;

  // One round. state: { met, known, times (played.times), deck (簡單: whose turn it is) }.
  function makeRound(levelId, state, rng) {
    const level = levelOf(levelId);
    const st = state || {};
    const m = maker(rng, st.times);
    m.known = listOf(st.known); // js/math-clock.js: when its harder ones come
    const met = new Set(listOf(st.met));
    // A round has one game at most: a new one, or the one whose turn it is, or another one.
    const waits = gameWaits(met).length > 0;
    let steps = [];
    let deck = "mixed";
    if (!level.mixed) {
      const game = gameWaits(met)[0];
      deck = game ? deckOf(game) : DECKS.includes(st.deck) && deckOpen(st.deck, st.known) ? st.deck : "count";
      if (NUMBER_DECKS.includes(deck)) {
        const numbers = pickNumbers(m, 1, level.top, 3, 3, st);
        steps = numbers.map((n) => touchStep(m, n))
          .concat(spread(m.shuffle(numbers.map((n) => countStep(m, n, level)))), spread(m.shuffle(numbers.map((n) => matchStep(m, n, level)))));
        steps = steps.slice(0, 3).concat(spread(steps.slice(3)));
      } else if (deck === "compare") {
        ["long", "tall", "more"].forEach((key) => { steps.push(compareStep(m, key, level, false, true), compareStep(m, key, level, false)); });
        steps = steps.concat(m.shuffle(["long", "tall", "more"]).map((key) => compareStep(m, key, level, true)));
      } else if (deck === "add" || deck === "sub") {
        const ask = (count) => { for (let i = 0; i < count; i += 1) steps.push(sums.make(deck, m, level)); };
        steps.push(sums.make(deck, m, level, true));
        ask(2);
        steps.push(sums.make(deck, m, level, true));
        ask(3);
      } else if (deck === "figure") {
        // Two shapes and where something is, each shown and asked, then asked again.
        const two = played.order(life.FIGURE_NAMES.map((name) => `figure:${name}`), m.times, m.rand).slice(0, 2).map((name) => name.split(":")[1]);
        two.forEach((name) => { steps.push(life.make("figure", m, level, true, name), life.make("figure", m, level, false, name)); });
        steps.push(life.make("where", m, level, true));
        steps = steps.concat([life.make("where", m, level)], spread(m.shuffle(two.map((name) => life.make("figure", m, level, false, name)).concat(life.make("where", m, level)))));
      } else if (GAME_DECKS.includes(deck)) {
        const keys = kindsOf(deck).filter((key) => !isOnce(key));
        // A deck without a game of its own has a memory game: one that is new, or the one that waits longest.
        const wait = gameWaits(met)[0];
        const own = kindsOf(deck).filter((key) => isOnce(key) && !isMemory(key) && (wait && deckOf(wait) === deck ? key === wait : !isTurn(key)));
        const games = own.length ? own : gameWaits(met).filter(isMemory).concat(life.MEMORY_KEYS.slice().sort((a, b) => played.when(st.times, a) - played.when(st.times, b))).slice(0, 1);
        keys.forEach((key) => { steps.push(life.make(key, m, level, true), life.make(key, m, level)); });
        const more = m.shuffle(keys.length > 2 ? keys : keys.concat(keys));
        steps = steps.concat(spread(m.shuffle(more.slice(games.length).concat(games)).map((key) => life.make(key, m, level))));
      } else if (deck === "shape" || deck === "reason") {
        const keys = logic.IDEAS.filter((idea) => idea.deck === deck && !idea.from).map((idea) => idea.key);
        keys.forEach((key) => { steps.push(logicStep(m, key, level, true), logicStep(m, key, level)); });
        steps = steps.concat(m.shuffle(keys).map((key) => logicStep(m, key, level)));
      } else {
        const first = queueStep(m, level);
        const train = trainStep(m, level);
        const second = queueStep(m, level, false, first.n);
        const train2 = trainStep(m, level, false, train.n);
        steps = [queueStep(m, level, true), first, trainStep(m, level, true), train, second, train2, queueStep(m, level, false, second.n), trainStep(m, level, false, train2.n)];
      }
    } else {
      // 8 questions of every kind. Three new things a round (TY, 2026-12-29: 「改成 3 種」; with two, a child met them all
      // only after 40 rounds), each shown just before it is asked; other new ones wait.
      let budget = 3;
      const oldNumbers = NUMBER_KEYS.some((key) => met.has(key));
      // The kinds of this level; the harder ones have a level they start at (from), some easy ones a last one (to).
      const openSums = sums.open(st.known, level.id);
      const kinds = IDEAS.filter((idea) => (isSum(idea.key) ? openSums.includes(idea.key) : !(idea.from > level.id) && !(idea.to < level.id))).map((idea) => idea.key);
      // New ones: the first kinds, then a harder one, one of js/math-moves.js, js/math-wide.js, js/math-start.js, js/math-life.js and js/math-space.js by turns.
      const unmet = kinds.filter((key) => !met.has(key));
      const turns = (sort) => unmet.filter((key) => !isSum(key) && sortOf(key) === sort);
      // The sort of which least was met yet goes first, so that none waits until another one is through.
      const done = (sort) => { const all = kinds.filter((key) => !isSum(key) && sortOf(key) === sort); return all.filter((key) => met.has(key)).length / all.length; };
      const sorts = ["moves", "wide", "start", "hard", "life", "space"].sort((a, b) => done(a) - done(b)).map(turns);
      const later = sorts.flat().map((_, i) => sorts.map((sort) => sort[i])).flat().filter(Boolean);
      const game = gameWaits(met).slice(0, 1);
      const news = game.concat(unmet.filter((key) => !later.includes(key)), later).filter((key, i, all) => all.indexOf(key) === i && (game.includes(key) || !isOnce(key))).slice(0, budget - (oldNumbers ? 0 : 1));
      // The sums of the round, once 加法 was met.
      const newIdeas = news.filter((key) => !isSum(key));
      const sumKeys = sums.choose(m, openSums.filter((key) => met.has(key) || news.includes(key)), news, st.known);
      budget -= news.length;
      const numbers = pickNumbers(m, level.id === 3 ? 5 : 1, level.top, 4, budget, st)
        .filter((n, index) => met.has(String(n)) || index < budget).map(String);
      // Five ideas a round, the new ones and the ones that wait longest, two sums and a number. Each
      // sort has its share (SHARE), so that the first kinds still come now that there are many.
      const old = played.order(kinds.filter((key) => met.has(key) && !isSum(key) && !isTurn(key)), st.times, m.rand);
      const room = Object.fromEntries(SHARE.slice(0, 1).concat(m.shuffle(SHARE.slice(1))).map((sort) => [sort, 1]));
      newIdeas.forEach((key) => { room[sortOf(key)] -= 1; });
      // The half of a sort that was there last is not taken just to fill its share.
      const due = Object.keys(room).flatMap((sort) => {
        const all = old.filter((key) => sortOf(key) === sort);
        const wait = played.latest(all, st.times, Math.ceil(all.length / 2));
        return all.filter((key) => !wait.includes(key)).slice(0, Math.max(0, room[sort]));
      });
      const turn = waits ? null : turnGame(m, met, st.times);
      const ideas = newIdeas.concat(turn || [], due, old.filter((key) => !due.includes(key)))
        .filter((key, i, all) => !isOnce(key) || i === all.findIndex(isOnce)).slice(0, 5);
      const asks = ideas.concat(sumKeys).map((key) => ({ key }));
      const flip = m.int(0, 1);
      for (let i = 0; asks.length < 8; i += 1) {
        // A game is there once and does not come again.
        const again = ideas.filter((idea) => !isOnce(idea));
        const key = numbers.length && (i < 4 || !again.length) ? numbers[i % numbers.length] : again[i % again.length];
        asks.push(isNumber(key) ? { key, as: (i + flip) % 2 ? "match" : "count" } : { key });
      }
      const small = {};
      const last = {};
      const taught = new Set(met);
      steps = [];
      spread(m.shuffle(asks)).forEach(({ key, as }) => {
        const fresh = !taught.has(key);
        taught.add(key);
        if (isNumber(key)) {
          const n = Number(key);
          if (fresh) steps.push(touchStep(m, n));
          steps.push(as === "match" ? matchStep(m, n, level) : countStep(m, n, level));
        } else if (isSum(key)) {
          if (fresh) steps.push(sums.make(key, m, level, true));
          steps.push(sums.make(key, m, level));
        } else if (isLife(key)) {
          if (fresh && !isOnce(key)) steps.push(life.make(key, m, level, true));
          steps.push(life.make(key, m, level));
        } else if (isLogic(key)) {
          if (fresh) steps.push(logicStep(m, key, level, true));
          steps.push(logicStep(m, key, level));
        } else if (key === "nth") {
          if (fresh) steps.push(queueStep(m, level, true));
          const step = queueStep(m, level, false, last.nth);
          last.nth = step.n;
          steps.push(step);
        } else if (key === "next") {
          if (fresh) steps.push(trainStep(m, level, true));
          const step = trainStep(m, level, false, last.next);
          last.next = step.n;
          steps.push(step);
        } else {
          if (fresh) steps.push(compareStep(m, key, level, false, true));
          small[key] = small[key] === undefined ? !fresh && m.rand() < 0.5 : !small[key];
          steps.push(compareStep(m, key, level, small[key]));
        }
      });
    }
    // At 簡單 it stands for the last question of a round without a game, so that much more often there.
    if (!level.mixed && !waits && !steps.some((step) => isOnce(step.key))) {
      const turn = turnGame(m, met, st.times, DECKS.length / (DECKS.length - GAME_DECKS.length));
      const at = steps.reduce((last, step, i) => (step.teach || isTouch(step) ? last : i), -1);
      if (turn && at >= 0) steps[at] = life.make(turn, m, level);
    }
    if (level.mixed) steps.forEach((step) => { step.mixed = true; });
    return { deck, level: level.id, steps, keys: Array.from(new Set(steps.map((step) => step.key))) };
  }

  // ---------- 描數字 ----------
  // The digit to trace: one of this round's own numbers, else one met before; the ones traced lately wait (kept beside
  // the other times as trace-3). A child who has met 1 to 5 also writes the others and the 0: to write a 7 does not
  // ask for counting to seven. A child who has met no number yet traces nothing.
  const traceKey = (digit) => `trace-${digit}`;
  const isTrace = (step) => !!step && step.type === "trace";
  function pickTrace(steps, state, rng) {
    const st = state || {};
    const has = new Set(listOf(st.met));
    const own = DIGITS.filter((digit) => steps.some((step) => step.key === digit));
    const from = NUMBER_KEYS.slice(0, 5).every((key) => has.has(key)) ? DIGITS : own.length ? own : DIGITS.filter((digit) => has.has(digit));
    const key = played.order(from.map(traceKey), st.times, rng)[0];
    return key ? key.slice(traceKey("").length) : "";
  }
  // The round as the child plays it: makeRound with a digit to trace. It comes on top of the questions, never first or
  // last and never between a new thing and its question. In a round that is long already (LONG) it takes the place of a
  // question whose kind is asked again in the same round. free (困難): the order is not shown, and judged (js/trace-judge.js).
  const LONG = 10;
  function playRound(levelId, state, rng) {
    const round = makeRound(levelId, state, rng);
    const m = maker(rng, {});
    const { steps } = round;
    const digit = pickTrace(steps, state, m.rand);
    if (!digit || steps.length < 3) return round;
    const asked = (step) => !step.teach && !isTouch(step) && !isOnce(step.key);
    const spots = steps.map((_, i) => i).filter((i) => i > 0 && i < steps.length - 1 && (asked(steps[i - 1]) || steps[i - 1].key !== steps[i].key));
    const twice = spots.filter((i) => asked(steps[i]) && !isSum(steps[i].key) && steps.some((step, j) => j !== i && asked(step) && step.key === steps[i].key));
    const full = steps.length >= LONG && twice.length > 0;
    steps.splice(m.shuffle(full ? twice : spots)[0], full ? 1 : 0, Object.assign({ type: "trace", key: traceKey(digit), digit }, levelOf(levelId).id === 3 ? { free: true } : {}));
    return round;
  }

  // ---------- one question ----------
  // The steps where the child taps each thing in turn and hears it counted.
  const isTouch = (step) => !!step && ["touch", "queue", "train", "stack", "join", "eat"].includes(step.type);
  // How many taps a touch step takes, and on how many things.
  const tapsOf = (step) => step.taps || step.n;
  const thingsOf = (step) => step.things || step.n;

  // Always the question, whole and first, also the first time of a kind and after 再聽一次 (TY, 2026-12-26: 「這題沒有念
  // 題目 不知道在說蘋果」, 「他說 你看 一開始是這樣 但這樣完全不知道在問什麼」: the first time it only told how and
  // showed the answer). How it is done comes on the page after the tap.
  function stepPrompt(step) {
    if (!step) return [];
    if (isTrace(step)) return [digitLine(step.digit), step.free ? LINES.write : LINES.trace];
    if (sideOf(step.key)) return sideOf(step.key).prompt(step);
    if (step.type === "touch") return [LINES.touch];
    if (step.type === "queue") return [LINES.busCome];
    if (step.type === "train") return [LINES.train];
    if (step.type === "show") return [askLine(step.cl, step.word)];
    if (step.type === "diff") return [moreThanLine(step.pic, step.other)];
    if (step.type === "compare") return [step.second ? secondLine(step.cl, step.word) : askLine(step.cl, step.word, step.most)];
    if (step.type === "count") return [step.other ? someLine(step.pic, step.cl) : step.cl === "隻" ? LINES.howManyAnimals : LINES.howMany];
    if (step.type === "match") return [plateLine(step.n)];
    if (step.type === "nth") return [step.back ? backLine(step.n) : whoLine(step.n)];
    if (step.at === 3) return step.cars.slice(0, 3).map(numberLine).concat(LINES.whatNext);
    return [LINES.whatMissing];
  }

  // What the screen shows as the question (the same words).
  function askText(step) {
    if (isTrace(step)) return step.free ? LINES.write : LINES.trace;
    if (step.type === "stack") return LINES.touch;
    if (isSum(step.key)) return sums.ask(step)[0];
    if (isLife(step.key)) return life.askText(step);
    // The rule is only said; on a small iPhone the short question leaves room for the pictures.
    if (step.type === "sudo" || step.two) return logic.HARD_LINES.sudoShort;
    if (step.type === "odd") return logic.LINES.oddAsk;
    if (isLogic(step.key)) return logic.ask(step).slice(-1)[0];
    if (step.type === "queue") return LINES.touch;
    if (step.type === "train") return LINES.touch;
    if (step.type === "match") return `哪一盤有 ${step.n} 個？`;
    if (step.type === "nth") return step.back ? `從最後開始數，第 ${step.n} 個是誰？` : `從公車開始，誰排第 ${step.n} 個？`;
    const said = stepPrompt(step);
    return said[said.length - 1];
  }

  // The tap that comes `count`-th in a touch step (1 = the first): what is said, and what is said
  // once all are tapped.
  function touchSay(step, count) {
    const said = [step.type === "queue" ? nthLine(count) : numberLine(step.type === "train" ? step.cars[count - 1] : count)];
    if (count < tapsOf(step)) return said;
    if (step.type === "touch") return said.concat(haveLine(step.n, step.cl));
    if (step.type === "queue") return said.concat(LINES.busReady);
    if (step.type === "stack") return said.concat(logic.haveBlocks(step.n));
    if (step.type === "join" || step.type === "eat") return said.concat(sums.answer(step));
    return said.concat(afterLine(step.cars[3]));
  }

  // What the answer is, said after 你答對了！.
  function answerLines(step) {
    // The second longest: first the longest one, then it.
    if (step.second && step.type === "compare") return [tellLine(step.cl, step.word, true), answerLine(step)];
    return sideOf(step.key) ? sideOf(step.key).answer(step) : [answerLine(step)];
  }
  // The same on the screen of the explanation, on one line.
  function answerText(step) {
    if (step.type === "stage") return life.stageRight(step.story, step.ask, true);
    const said = answerLines(step);
    return (["clock", "pointer", "alarm", "clocks", "dial"].includes(step.type) ? said.slice(0, 1) : step.second || ["photo", "mill", "grab", "snip"].includes(step.type) ? said.slice(-1) : said).join("");
  }
  function answerLine(step) {
    if (step.type === "match") return plateIsLine(step.n);
    if (step.type === "count") return haveLine(step.n, step.cl);
    if (step.type === "nth") return step.back ? isBackLine(step.n) : isNthLine(step.n);
    if (step.type === "next") return step.rule ? ruleLine(step.rule, step.n) : afterLine(step.n);
    if (step.type === "diff") return byLine(step.n);
    if (step.second) return isSecondLine(step.cl, step.word);
    return tellLine(step.cl, step.word, step.most);
  }

  // What is said after a wrong tap: what the child did tap, then the question again.
  function missLines(step, value) {
    if (sideOf(step.key)) return sideOf(step.key).miss(step, value);
    const n = Number(value);
    if (step.type === "count") return [LINES.thisIs, numberLine(n), LINES.countAgain];
    if (step.type === "match") return [plateIsLine(n), plateLine(step.n)];
    if (step.type === "nth") return [step.back ? isBackLine(step.friends.length + 1 - n) : isNthLine(n)].concat(stepPrompt(step));
    if (step.type === "diff") return [LINES.countAgain].concat(stepPrompt(step));
    if (step.type === "next") return [LINES.thisIs, numberLine(n), step.at === 3 ? LINES.whatNext : LINES.whatMissing];
    if (step.most) return [LINES.lookAgain].concat(stepPrompt(step));
    const words = WORDS[step.key];
    return [tellLine(step.cl, step.word === words.big ? words.small : words.big), askLine(step.cl, step.word)];
  }

  // A tap on an answer. coin: right at the first try. At the level's limit the answer is shown.
  function pick(step, value, wrongs, levelId) {
    if (String(value) === step.right) return { ok: true, lines: [LINES.right].concat(answerLines(step)), coin: wrongs === 0 };
    if (wrongs + 1 >= levelOf(levelId).showAt) return { ok: false, lines: (sideOf(step.key) && sideOf(step.key).show(step)) || [LINES.here].concat(answerLines(step)), hint: true };
    return { ok: false, lines: missLines(step, value), hint: false };
  }

  function doneLine(round) {
    return { count: LINES.doneCount, again: LINES.doneCount, still: LINES.doneCount, more: LINES.doneCount, look: life.SPACE_LINES.doneLook, hands: life.GAME_LINES.doneHands, party: life.MOVE_LINES.doneParty, walk: life.MOVE_LINES.doneWalk, time: life.CLOCK_LINES.doneTime, compare: LINES.doneCompare, order: LINES.doneOrder, figure: life.LINES.doneFigure, shape: LINES.doneShape, reason: LINES.doneReason, add: sums.LINES.doneAdd, sub: sums.LINES.doneSub }[round.deck] || LINES.doneMixed;
  }

  // Three stars at the end: how many questions were right at the first try.
  function stars(log) {
    const rows = listOf(log).filter((row) => !row.teach);
    const own = rows.filter((row) => row.own).length;
    const rate = rows.length ? own / rows.length : 0;
    return { own: rate >= 0.8 ? 3 : rate >= 0.5 ? 2 : 1, total: 3 };
  }

  // 自動, the same rule as 學英文: two rounds in a row with 80% or more first-try answers move up
  // a level; a round under 40% moves down. All the kinds of 簡單 have to be met first.
  const AUTO_UP = 0.8;
  const AUTO_DOWN = 0.4;
  const AUTO_KEEP = 10;
  function roundScore(log, levelId) {
    const rows = listOf(log).filter((row) => !row.teach);
    return { level: levelOf(levelId).id, right: rows.filter((row) => row.own).length, total: rows.length };
  }
  function nextAutoLevel(current, rounds, met) {
    const level = levelOf(current).id;
    const list = listOf(rounds);
    const rate = (row) => (row && row.total ? row.right / row.total : 0);
    const latest = list[list.length - 1];
    if (latest && latest.level === level && level > 1 && rate(latest) < AUTO_DOWN) return level - 1;
    const lastTwo = list.slice(-2);
    const seen = new Set(listOf(met));
    if (level === 1 && !IDEAS.every((idea) => idea.from || idea.after || seen.has(idea.key))) return level;
    if (level < 3 && lastTwo.length === 2 && lastTwo.every((row) => row.level === level && rate(row) >= AUTO_UP)) return level + 1;
    return level;
  }
  function addRound(rounds, score) {
    return listOf(rounds).concat([score]).slice(-AUTO_KEEP);
  }

  // A card on the 學數學 page, opened big: what it shows and what is said.
  function look(key) {
    if (isNumber(key)) return { key, lines: [numberLine(Number(key))] };
    const m = maker(() => 0, {});
    if (isSum(key)) {
      const step = sums.make(key, m, LEVELS[2], true);
      return { key, step, lines: step.type === "join" ? sums.show(step) : step.type === "eat" ? sums.answer(step) : sums.ask(step).concat(sums.answer(step)) };
    }
    if (isLogic(key)) {
      const step = logicStep(m, key, LEVELS[0], true);
      return { key, step, lines: step.type === "stack" ? NUMBERS.slice(0, step.n).map(numberLine).concat(logic.haveBlocks(step.n)) : logic.ask(step).concat(logic.answer(step)) };
    }
    if (isLife(key)) {
      const step = life.make(key, m, LEVELS[1], true);
      if (isOnce(key)) return { key, step, lines: life.ask(step) };
      return { key, step, lines: life.ask(step).concat(life.show(step).length && step.key === "bus" ? life.show(step) : [], life.answer(step)) };
    }
    if (key === "nth") {
      const step = queueStep(m, LEVELS[0], true);
      return { key, step, lines: [1, 2, 3].map(nthLine) };
    }
    if (key === "next") {
      const step = trainStep(m, LEVELS[0], true);
      return { key, step, lines: step.cars.map(numberLine).concat(afterLine(4)) };
    }
    const cl = ARTS[key][0].cl;
    const items = key === "more" ? [{ size: 5, color: 0 }, { size: 2, color: 1 }] : [{ size: 0.95, color: 0 }, { size: 0.5, color: 1 }];
    return { key, step: { type: "show", key, art: ARTS[key][0].art, cl, word: WORDS[key].big, items, right: "0", pic: "strawberry", teach: true }, lines: [showLine(cl, WORDS[key])] };
  }

  return {
    NUMBERS, NUMBER_KEYS, NUMBER_PICS, IDEAS, IDEA_KEYS, HARD_KEYS, SHARE, sortOf, KEYS, THINGS, FOOD, FRIENDS, NAMES, TRAINS, ARTS, WORDS, COLORS, DECKS, LEVELS, LINES,
    isNumber, levelOf, nextDeck, lines, makeRound, playRound, isTouch, tapsOf, thingsOf, stepPrompt, numberLine: (n) => life.zh(n), DIGITS, isTrace, pickTrace, digitName, askText, touchSay, answerLines, answerText, pick, doneLine, isLogic, isSum, isLife, sayParts: life.sayParts, isMinus: sums.isMinus, clash: (step, value) => (isLogic(step.key) ? logic.clash(step, value) : null), whyLines: (step) => (isLogic(step.key) ? logic.why(step) : []), showLines: (step) => (sideOf(step.key) && sideOf(step.key).show(step)) || [], marks: sums.marks, steady: sums.steady, maker,
    stars, roundScore, nextAutoLevel, addRound, look,
  };
});
