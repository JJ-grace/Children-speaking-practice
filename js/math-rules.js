(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-bridge.js") : root.BOBO.mathBridge);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathRules = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base) {
  // js/math-bridge.js with one more game, 規則變變變 (TY, 2027-01-02: 「先畫 1 和 3」, then 「兩個都做」): cookies come along a
  // belt and go to one of two pets. Each pet has a sign with the cookie it wants. By which rule they are given stands on
  // the sign above the belt: by colour, by shape, or by how many sweets lie on them. A whistle, and the rule is another
  // one. What it practises is to drop a rule that was right a moment ago: the same cookie now goes to the other pet.
  //   簡單  colour and shape, one change, no sweets
  //   中等  all three, two changes
  //   困難  a change every two or three cookies, also back to a rule that was there before
  // Nothing hurries the child. What a pet gets follows the rule: its colour, glasses in that shape, or that many jumps.
  // At the end the cookies become a train, a house or a dinosaur.
  // js/math-rules-art.js draws it, js/math-rules-play.js plays it.
  const IDEAS = [{ key: "rules", name: "換規則", deck: "fit", once: true }];
  const KEYS = IDEAS.map((idea) => idea.key);

  // ---------- every number that sets how hard and how fast it is ----------
  // blocks: how many cookies go by each rule; slips: how many wrong ones still give the coin. Whoever always taps the
  // same pet has about half of them wrong.
  const RULES = {
    1: { kinds: ["color", "shape"], blocks: [4, 4], slips: 1 },
    2: { kinds: ["color", "shape", "many"], blocks: [4, 4, 4], slips: 2, pairs: [[1, 3], [1, 4], [2, 4]] },
    3: { kinds: ["color", "shape", "many"], blocks: [3, 2, 3, 2, 2, 2], slips: 2, pairs: [[1, 2], [2, 3], [2, 4], [3, 4]] },
  };
  // Of the cookies after a change, how many at least go to the other pet than by the old rule (the first one always does).
  const CLASH = 0.75;
  // How long things take (ms): a cookie rolls in, flies to the pet, the pet shows what it got, one jump, the whistle, a shaken head.
  const MS = { roll: 620, fly: 460, look: 900, jump: 430, swap: 1500, no: 900 };
  // Of the games that have a turn of their own in js/math.js one comes in so many rounds, by how many of them were met.
  const TURN = { KEYS: ["rules", "bridge"], CHANCE: [0, 1 / base.BRIDGE.EVERY, 1 / 3] };

  // ---------- the cookies ----------
  // Never two colours in a game that look alike, also to somebody who sees no red or green: one is cold, one is warm.
  const COLD = ["blue", "purple"];
  const WARM = ["yellow", "orange"];
  const SHAPES = ["heart", "star", "circle", "triangle"];
  const MANY = [1, 2, 3, 4];
  const MAKES = ["train", "house", "dino"];
  const FRIENDS = ["dog", "rabbit", "panda", "bobo", "cat", "dino"];
  const WORD = {
    color: { blue: "藍色", purple: "紫色", yellow: "黃色", orange: "橘色" },
    shape: { heart: "愛心", star: "星星", circle: "圓形", triangle: "三角形" },
    many: { 1: "一顆糖", 2: "兩顆糖", 3: "三顆糖", 4: "四顆糖" },
  };
  const wordOf = (rule, cookie) => WORD[rule][cookie[rule]];

  // Which rule each block has: never the same twice in a row; at 困難 the third one is the first one again, and then comes the one that is left.
  function ruleRow(m, { kinds, blocks }) {
    const order = m.shuffle(kinds);
    const out = blocks.length > kinds.length ? [order[0], order[1], order[0], order[2]] : order.slice(0, blocks.length);
    while (out.length < blocks.length) {
      const free = kinds.filter((kind) => kind !== out[out.length - 1]);
      out.push(free[m.int(0, free.length - 1)]);
    }
    return out;
  }
  // To which pet the cookies go, 0 or 1: never three in a row to the same one, and both in every block.
  function sideRow(m, blocks) {
    const out = [];
    blocks.forEach((n) => {
      for (let i = 0; i < n; i += 1) {
        const last = out.slice(-2);
        let side = m.int(0, 1);
        if (last.length === 2 && last[0] === last[1]) side = 1 - last[1];
        if (i === n - 1 && out.slice(-i).every((one) => one === side)) side = 1 - side;
        out.push(side);
      }
    });
    return out;
  }
  function makeRules(m, level, teach) {
    const id = teach ? 1 : level.id;
    const rule = RULES[id];
    const [cold, warm] = [COLD[m.int(0, 1)], WARM[m.int(0, 1)]];
    const colors = m.shuffle([cold, warm]);
    const shapes = m.shuffle(SHAPES).slice(0, 2);
    const many = rule.pairs ? m.shuffle(rule.pairs[m.int(0, rule.pairs.length - 1)]) : [0, 0];
    // The cookies on the signs of the two pets; they differ in everything.
    const wants = [0, 1].map((side) => ({ color: colors[side], shape: shapes[side], many: many[side] }));
    const order = ruleRow(m, rule);
    const sides = sideRow(m, rule.blocks);
    const cookies = [];
    rule.blocks.forEach((n, block) => {
      const by = order[block];
      const old = order[block - 1];
      const others = rule.kinds.filter((kind) => kind !== by);
      let same = 0; // how many of this block went where the old rule has them too
      for (let i = 0; i < n; i += 1) {
        const to = sides[cookies.length];
        const side = { [by]: to };
        // By the old rule it would go to the other pet; now and then it would not, and then the third thing is the other way.
        const agrees = old && others.length > 1 && i > 0 && (same + 1) / n <= 1 - CLASH && m.rand() < 0.5;
        if (agrees) same += 1;
        const turned = old ? (agrees ? others.find((kind) => kind !== old) : old) : others[m.int(0, others.length - 1)];
        others.forEach((kind) => { side[kind] = kind === turned ? 1 - to : agrees ? to : m.int(0, 1); });
        cookies.push({ color: colors[side.color], shape: shapes[side.shape], many: rule.pairs ? many[side.many] : 0, by, to, block });
      }
    });
    const make = base.pickOne(m, MAKES, (one) => `rules:${one}`);
    const friends = m.shuffle(FRIENDS);
    return { type: "rules", key: "rules", level: id, wants, cookies, friends: friends.slice(0, 2), make: make.row, note: make.name, right: "yes" };
  }

  // The child's own pet stands at the left, a friend at the right; who blows the whistle is somebody else.
  function petsOf(step, pet) {
    const mine = pet || "cat";
    return [mine, step.friends.find((one) => one !== mine)];
  }
  const guardOf = (pet) => (pet === "penguin" ? "owl" : "penguin");
  // What the pets look like after so many cookies: the colour and the glasses they got last.
  function looksOf(step, count) {
    const looks = [{}, {}];
    step.cookies.slice(0, count).forEach((cookie) => { if (cookie.by !== "many") looks[cookie.to][cookie.by] = cookie[cookie.by]; });
    return looks;
  }
  const slipsOf = (step) => RULES[step.level].slips;

  // ---------- what HsiaoChen says ----------
  const LINES = {
    // Only the first time.
    how: "點一隻寵物，把餅乾給牠。聽到哨子，規則就換了。",
    doneTrain: "餅乾做成火車，開走囉！",
    doneHouse: "餅乾做成房子，大家一起住！",
    doneDino: "餅乾做成恐龍，吼！",
  };
  const DONE = { train: LINES.doneTrain, house: LINES.doneHouse, dino: LINES.doneDino };
  const LOOK = { color: "看顏色", shape: "看形狀", many: "看有幾顆糖" };
  const askLine = (by) => `${LOOK[by]}，餅乾要給誰？`;
  const swapLine = (by) => `換規則囉，現在${LOOK[by]}。`;
  const missLine = (by, cookie) => `現在${LOOK[by]}，${wordOf(by, cookie)}的給牠。`;
  const gotLine = (by, cookie) => `${wordOf(by, cookie)}。`;
  // On the screen: state { at, stage, missed }.
  function text(step, { at, stage, missed }) {
    const cookie = step.cookies[at];
    if (stage === "swap") return `換！${LOOK[cookie.by]}`;
    if (missed) return `${LOOK[cookie.by]}，${wordOf(cookie.by, cookie)}的給牠。`;
    return askLine(cookie.by);
  }

  const mine = (step) => Boolean(step && step.type === "rules");
  const isGame = (step) => mine(step) || base.isGame(step);
  function make(key, m, level, teach, which) {
    if (key !== "rules") return base.make(key, m, level, teach, which);
    const step = makeRules(m, level, teach);
    if (teach) step.teach = true;
    return step;
  }
  const ask = (step) => (mine(step) ? [askLine(step.cookies[0].by)] : base.ask(step));
  const askText = (step) => (mine(step) ? askLine(step.cookies[0].by) : base.askText(step));
  const answer = (step) => (mine(step) ? [DONE[step.make]] : base.answer(step));
  const miss = (step) => (mine(step) ? ask(step) : base.miss(step));
  const show = (step) => (mine(step) ? [] : base.show(step));

  function lines() {
    const out = base.lines().concat(Object.values(LINES));
    Object.keys(LOOK).forEach((by) => {
      out.push(askLine(by), swapLine(by));
      Object.keys(WORD[by]).forEach((value) => out.push(missLine(by, { [by]: value }), gotLine(by, { [by]: value })));
    });
    return Array.from(new Set(out));
  }

  return Object.assign({}, base, {
    IDEAS: base.IDEAS.concat(IDEAS), KEYS: base.KEYS.concat(KEYS), GAME_KEYS: base.GAME_KEYS.concat(KEYS), ONCE: base.ONCE.concat(KEYS), WIDE_KEYS: base.WIDE_KEYS.concat(KEYS),
    TURN, SORTING: { RULES, CLASH, MS, COLD, WARM, SHAPES, MANY, MAKES, FRIENDS, WORD, LINES, wordOf, petsOf, guardOf, looksOf, slipsOf, askLine, swapLine, missLine, gotLine, text },
    isGame, make, ask, prompt: (step) => (mine(step) ? ask(step) : base.prompt(step)), askText, answer, miss, show, lines,
  });
});
