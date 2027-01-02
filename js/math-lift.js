(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-rules.js") : root.BOBO.mathRules, inNode ? require("./played.js") : root.BOBO.played);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathLift = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, played) {
  // js/math-rules.js with one more game, 停在 7 (TY, 2027-01-02: 「先畫 1 和 3」, then 「兩個都做」): something counts by
  // itself, and the child presses once, at the right moment. What it practises is to wait, and to count along.
  //   lift    the lift goes up floor by floor; a friend waits at the floor that was asked for
  //   tea     pearls drop into a cup, one by one
  //   rocket  the numbers go down, and at 0 the rocket may go
  // 簡單 says every number, 中等 only rings, and at 困難 the numbers are covered after the first three.
  // Three times a question. Each moment that can be pressed ends in something else, but only the right one with a friend.
  // js/math-lift-art.js draws it, js/math-lift-play.js plays it.
  const IDEAS = [{ key: "lift", name: "停得剛好", deck: "walk", once: true }];
  const KEYS = IDEAS.map((idea) => idea.key);

  // ---------- every number that sets how hard and how fast it is ----------
  const CLOCK = {
    PACE: { 1: 1600, 2: 1300, 3: 1100 }, // ms for one floor, one pearl or one number, by level
    SLOWER: 1.25, // after a miss the same one again, so much slower
    MOVE: 0.36, // this part of it is on the move, half of that before the number changes and half after
    // When the number changes is the middle of the move. At the number that is asked for a tap this much too soon or
    // too late (ms) still counts.
    EARLY: 120,
    LATE: 220,
    LAG: 60, // a phone that draws later than this (ms) gets its clock set back, so nobody misses for a slow phone
    PAST: { lift: 3, tea: 3, rocket: 1 }, // not pressed: it stops by itself so many after the right one
    SEEN: 3, // 困難: so many numbers can be seen
    SLIPS: 1, // so many wrong ones in the three still give the coin
    ASK: 1100, DOORS: 750, RIGHT: 2700, WRONG: 2100,
  };
  const GOALS = {
    lift: { 1: [2, 3, 4, 5], 2: [4, 5, 6, 7, 8, 9], 3: [5, 6, 7, 8, 9] },
    tea: { 1: [2, 3, 4, 5], 2: [4, 5, 6, 7, 8, 9], 3: [5, 6, 7, 8, 9] },
    rocket: { 1: [3, 4, 5], 2: [5, 6, 7, 8], 3: [6, 7, 8, 9, 10] }, // from where it counts down
  };
  const TOP = 10; // floors
  const TIMES = 3;
  const TURN = { KEYS: ["lift"].concat(base.TURN.KEYS), CHANCE: base.TURN.CHANCE.concat(2 / 5) };

  const DRESS = ["lift", "tea", "rocket"];
  const FRIENDS = ["dog", "rabbit", "panda", "bobo", "bear", "penguin"];
  const PLACES = ["moon", "planet", "star"];

  function makeLift(m, level, teach) {
    const id = teach ? 1 : level.id;
    const name = (one) => `lift:${one}`;
    // The lift is the first one; its two others come later.
    const first = teach || !played.when(m.times, name("lift"));
    const dress = first ? { row: "lift", name: name("lift") } : base.pickOne(m, DRESS, name);
    return { type: "lift", key: "lift", level: id, dress: dress.row, goals: m.shuffle(GOALS[dress.row][id]).slice(0, TIMES), friends: m.shuffle(FRIENDS).slice(0, TIMES + 1), places: m.shuffle(PLACES), note: dress.name, right: "yes" };
  }

  // ---------- the count ----------
  // i: how often the number has changed since the start. What is asked for, and what stands there:
  const askedOf = (step, at) => (step.dress === "rocket" ? 0 : step.goals[at]);
  const valueAt = (step, at, i) => (step.dress === "lift" ? i + 1 : step.dress === "tea" ? i : step.goals[at] - i);
  const aimOf = (step, at) => (step.dress === "lift" ? step.goals[at] - 1 : step.goals[at]);
  const lastOf = (step, at) => (step.dress === "lift" ? Math.min(TOP - 1, aimOf(step, at) + CLOCK.PAST.lift) : aimOf(step, at) + CLOCK.PAST[step.dress]);
  const paceOf = (step, slow) => Math.round(CLOCK.PACE[step.level] * (slow ? CLOCK.SLOWER : 1));
  // Which one a tap is for, ms after the start; drawn: the one that stood there when it came.
  function indexAt(step, at, ms, pace, drawn) {
    const aim = aimOf(step, at);
    const i = Math.max(0, Math.min(Math.floor(ms / pace), drawn, lastOf(step, at)));
    if (i === aim - 1 && ms >= aim * pace - CLOCK.EARLY) return aim;
    if (i === aim + 1 && ms < (aim + 1) * pace + CLOCK.LATE) return aim;
    return i;
  }
  const hitOf = (step, at, i) => (i === aimOf(step, at) ? "right" : i < aimOf(step, at) ? "early" : "late");
  // Cannot be seen any more, at 困難.
  const isCovered = (step, i) => step.level === 3 && (step.dress === "tea" ? i > CLOCK.SEEN : i >= CLOCK.SEEN);
  const friendOf = (step, at, pet) => step.friends.filter((one) => one !== pet)[at];

  // ---------- what HsiaoChen says ----------
  const ZH = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"];
  const pearls = (n) => `${n === 2 ? "兩" : ZH[n]}顆`;
  const LINES = {
    // Only the first time.
    howLift: "電梯自己會上樓，先等一等，到了再按。",
    howTea: "珍珠一顆一顆掉下來，先等一等，夠了再按。",
    howRocket: "數字會越來越小，先等一等，到零再按。",
    show: "你看，像這樣。",
    doneLift: "大家都到了，一起開派對！",
    doneTea: "珍珠奶茶都做好了，乾杯！",
    doneRocket: "火箭飛了三次，太空真好玩！",
    teaNone: "還沒有珍珠，太早了。",
    rocketAsk: "數到零，按一下！",
    rocketRight: "火箭起飛囉！",
    rocketEarly: "還沒有數到零，太早了。",
    rocketLate: "太晚了，火箭睡著了。",
  };
  const HOW = { lift: LINES.howLift, tea: LINES.howTea, rocket: LINES.howRocket };
  const DONE = { lift: LINES.doneLift, tea: LINES.doneTea, rocket: LINES.doneRocket };
  const askOf = (dress, n) => (dress === "lift" ? `到${ZH[n]}樓，按一下！` : dress === "tea" ? `要${pearls(n)}珍珠，夠了按一下！` : LINES.rocketAsk);
  const tellOf = (dress, hit, n) => ({
    lift: { right: `${ZH[n]}樓到了！`, early: `這是${ZH[n]}樓，太早了。`, late: `這是${ZH[n]}樓，太晚了。` },
    tea: { right: `${pearls(n)}，剛剛好！`, early: n ? `才${pearls(n)}，太少了。` : LINES.teaNone, late: `${pearls(n)}，太多了。` },
    rocket: { right: LINES.rocketRight, early: LINES.rocketEarly, late: LINES.rocketLate },
  }[dress][hit]);
  const askLine = (step, at) => askOf(step.dress, step.goals[at]);
  const tellLine = (step, at, i) => tellOf(step.dress, hitOf(step, at, i), valueAt(step, at, i));
  // Said while it counts, at 簡單 (and when it is shown how).
  const numberLine = (step, at, i) => { const n = valueAt(step, at, i); return n < 0 || (step.dress === "tea" && !n) ? null : ZH[n]; };
  // On the screen with the numbers as digits.
  const digits = (line) => line.replace(/十[一二]|[零一二三四五六七八九十兩](?=樓|顆|，按)/g, (zh) => ` ${zh === "兩" ? 2 : ZH.indexOf(zh)} `).replace(/^ | (?=，)/g, "");
  function text(step, { at, stage, i }) {
    return digits(stage === "stop" || stage === "scene" ? tellLine(step, at, i) : askLine(step, at));
  }

  const mine = (step) => Boolean(step && step.type === "lift");
  const isGame = (step) => mine(step) || base.isGame(step);
  function make(key, m, level, teach, which) {
    if (key !== "lift") return base.make(key, m, level, teach, which);
    const step = makeLift(m, level, teach);
    if (teach) step.teach = true;
    return step;
  }
  const ask = (step) => (mine(step) ? [askLine(step, 0)] : base.ask(step));
  const askText = (step) => (mine(step) ? digits(askLine(step, 0)) : base.askText(step));
  const answer = (step) => (mine(step) ? [DONE[step.dress]] : base.answer(step));
  const miss = (step) => (mine(step) ? ask(step) : base.miss(step));
  const show = (step) => (mine(step) ? [] : base.show(step));

  // Everything that can be said, from all that can be asked and pressed.
  function lines() {
    const out = base.lines().concat(Object.values(LINES));
    DRESS.forEach((dress) => [1, 2, 3].forEach((level) => GOALS[dress][level].forEach((goal) => {
      const step = { dress, level, goals: [goal] };
      out.push(askLine(step, 0));
      for (let i = 0; i <= lastOf(step, 0); i += 1) out.push(tellLine(step, 0, i), numberLine(step, 0, i));
    })));
    return Array.from(new Set(out.filter(Boolean)));
  }

  return Object.assign({}, base, {
    IDEAS: base.IDEAS.concat(IDEAS), KEYS: base.KEYS.concat(KEYS), GAME_KEYS: base.GAME_KEYS.concat(KEYS), ONCE: base.ONCE.concat(KEYS), WIDE_KEYS: base.WIDE_KEYS.concat(KEYS),
    TURN, WAITING: { CLOCK, GOALS, TOP, TIMES, DRESS, FRIENDS, PLACES, LINES, HOW, ZH, askedOf, valueAt, aimOf, lastOf, paceOf, indexAt, hitOf, isCovered, friendOf, askLine, tellLine, numberLine, text },
    isGame, make, ask, prompt: (step) => (mine(step) ? ask(step) : base.prompt(step)), askText, answer, miss, show, lines,
  });
});
