(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-moves.js") : root.BOBO.mathMoves, inNode ? require("./logic.js") : root.BOBO.logic, inNode ? require("./played.js") : root.BOBO.played);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathClock = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, logic, played) {
  // js/math-moves.js with the clocks (TY, 2027-01-02: 「數學 出一下時鐘相關的題目 例如 哪一個是長針 這是幾點 5點半的鬧鐘是哪一個
  // 這種」, 「困難的就是給時鐘圖，讓小朋友輸入幾點」, 「或是給兩個時鐘 問差多久時間」, 「排多個時鐘的順序」):
  //   pointer 長針短針: which of the two hands is the long (short) one   簡單, 中等
  //   alarm   找鬧鐘: which alarm clock shows the time that is said      中等 (full and half hours), 困難 (half hours, then minutes)
  //   clocks  排時鐘: clocks of one morning (or afternoon), from the earliest on   中等 three, 困難 four
  //   dial    輸入時間: the clock is shown, the child puts in the hour and the minutes   困難
  //   lasts   過了多久: two clocks, the time between them                困難
  // 這是幾點 with number cards is the kind clock of js/math-life.js (簡單, 中等). js/math-clock-art.js draws them.
  const { choose } = logic;
  const { zh, zhOf, hourOf, clockAnswer, pickOne, cardsOf } = base;
  const IDEAS = [
    { key: "pointer", name: "長針短針", deck: "time", to: 2 },
    { key: "alarm", name: "找鬧鐘", deck: "life", from: 2 },
    { key: "clocks", name: "排時鐘", deck: "life", from: 2 },
    { key: "dial", name: "輸入時間", deck: "life", from: 3 },
    { key: "lasts", name: "過了多久", deck: "life", from: 3 },
  ];
  const KEYS = IDEAS.map((idea) => idea.key);
  // After so many questions of a kind, and one right at the first try, its harder ones come too, every second time.
  const GROWN = 4;
  const grown = (m, key) => (m.known || []).includes(key) && Object.keys(m.times || {}).filter((name) => name.startsWith(`${key}:`) && played.when(m.times, name)).length >= GROWN;
  const harder = (m, key) => grown(m, key) && m.rand() < 0.5;

  const LINES = {
    doneTime: "你好棒，時鐘的題目做完了！",
    longAsk: "哪一個是長針？",
    shortAsk: "哪一個是短針？",
    longIs: "比較長的是長針。",
    shortIs: "比較短的是短針。",
    longDoes: "長針走一圈，就是一個小時。",
    shortDoes: "短針告訴我們，現在是幾點。",
    dialAsk: "現在是幾點幾分？把時間按出來。",
    // Only the first time.
    dialHow: "紅色是短針，先按幾點。藍色是長針，再按幾分。好了，就按綠色的勾勾。",
    rowHow: "按錯了，再按一次，數字就不見了。",
    sharp: "整點。",
    long12sharp: "長針指著十二，剛好是整點。",
    sorted: "從最早排到最晚，排好了。",
  };
  const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  // Times with minutes: each hour twice, each of these minutes three times. Only where the two hands stand 45 degrees
  // or more apart, and not ten or five to, where the short hand already seems to be at the next number.
  const FINE = [[1, 15], [1, 25], [2, 20], [2, 35], [3, 5], [3, 40], [4, 10], [4, 35], [5, 5], [5, 40], [6, 15], [6, 45], [7, 5], [7, 20], [8, 10], [8, 35], [9, 10], [9, 25], [10, 20], [10, 40], [11, 15], [11, 45], [12, 25], [12, 45]];
  const WHOLE = base.HOURS.map((h) => [h, 0]);
  const HALF = base.HOURS.map((h) => [h, 30]);
  const two = (n) => String(n).padStart(2, "0");
  const digital = (h, min) => `${h}:${two(min)}`;
  const nextHour = (h) => (h % 12) + 1;
  // 五點, 五點半, 五點十五分
  const timeOf = (h, min) => (min % 30 ? `${hourOf(h)}${zh(min)}分` : hourOf(h, min === 30));
  const nameOf = (key) => ([h, min]) => `${key}:${h}-${min}`;
  // Where the two hands point, in degrees, and how far two such places are from each other.
  const hands = ({ h, min }) => [(h % 12) * 30 + min / 2, min * 6];
  const apart = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };

  // ---------- 長針短針 ----------
  function makePointer(m, level, teach) {
    const { row: long, name } = teach ? { row: true, name: "pointer:long" } : pickOne(m, [true, false], (one) => `pointer:${one ? "long" : "short"}`);
    // Full hours at which the hands stand well apart.
    const h = teach ? 4 : m.shuffle([2, 3, 4, 5, 7, 8, 9, 10])[0];
    return choose(m, { type: "pointer", key: "pointer", long, h, note: name }, { k: "pointer", long }, [{ k: "pointer", long: !long }]);
  }

  // ---------- 找鬧鐘 ----------
  const alarmOf = (h, min) => ({ k: "alarm", h, min });
  const alarmLine = (h, min) => `${timeOf(h, min)}的鬧鐘是哪一個？`;
  // Every other alarm clock has a hand at least two numbers away from where it is on the right one.
  const unlike = (a, b) => Math.max(...hands(a).map((turn, i) => apart(turn, hands(b)[i]))) >= 60;
  function makeAlarm(m, level, teach) {
    const count = teach ? 2 : level.cards;
    // Never an hour that is the number on one of the cards.
    const free = (rows) => rows.filter(([h]) => h > level.cards);
    const rows = free(level.id === 2 ? WHOLE.concat(HALF) : harder(m, "alarm") ? FINE : HALF);
    const { row: [h, min], name } = teach ? { row: [5, 30], name: "alarm:5-30" } : pickOne(m, rows, nameOf("alarm"));
    const it = alarmOf(h, min);
    // The two hands changed round (the long one where the hour is), the full hour (or half past), other hours.
    const swap = alarmOf(Math.floor(min / 5) || 12, (h % 12) * 5);
    const hours = m.shuffle(base.HOURS.filter((n) => apart(n * 30, h * 30) >= 60));
    const others = teach ? [alarmOf(9, 0)] : [swap, alarmOf(h, min === 30 ? 0 : min < 30 ? min + 30 : min - 30), ...hours.map((n) => alarmOf(n, min))];
    const wrong = [];
    others.forEach((one) => { if (wrong.length < count - 1 && unlike(one, it) && wrong.every((other) => unlike(one, other))) wrong.push(one); });
    return choose(m, { type: "alarm", key: "alarm", h, min, note: name }, it, wrong);
  }

  // ---------- 排時鐘 ----------
  // All within one morning or one afternoon, and no hour twice, so that only one order is right.
  const DAYS = { am: ["早上", [6, 7, 8, 9, 10, 11]], pm: ["下午", [1, 2, 3, 4, 5]] };
  const rowLine = (day) => `${DAYS[day][0]}的時鐘，從最早的時間開始，一個一個按。`;
  function makeRow(m, level, teach) {
    const { row: day, name } = teach ? { row: "am", name: "clocks:am" } : pickOne(m, Object.keys(DAYS), (one) => `clocks:${one}`);
    const count = teach ? 2 : level.id === 3 ? 4 : 3;
    const hours = teach ? [7, 10] : m.shuffle(DAYS[day][1]).slice(0, count);
    // 困難: two of them at half past.
    const times = hours.map((h, i) => [h, level.id === 3 && !teach && i < 2 ? 30 : 0]);
    const clocks = m.shuffle(times);
    const order = clocks.map((_, i) => i).sort((a, b) => clocks[a][0] - clocks[b][0]);
    // Not in order from the start.
    if (order.every((at, i) => at === i)) { clocks.reverse(); order.reverse(); }
    return { type: "clocks", key: "clocks", day, clocks, note: name, right: clocks.map((_, i) => i).sort((a, b) => clocks[a][0] - clocks[b][0]).join() };
  }
  const orderOf = (step) => step.right.split(",").map(Number);

  // ---------- 輸入時間 ----------
  function makeDial(m, level, teach) {
    const { row: [h, min], name } = teach ? { row: [3, 0], name: "dial:3-0" } : pickOne(m, harder(m, "dial") ? FINE : WHOLE.concat(HALF), nameOf("dial"));
    return { type: "dial", key: "dial", h, min, note: name, right: digital(h, min) };
  }
  const minuteLine = (min) => (min ? `${zh(min)}分。` : LINES.sharp);
  const pastLine = (h) => `短針過了${zh(h)}，還沒到${zh(nextHour(h))}，是${hourOf(h)}多。`;
  const longLine = (min) => `長針指著${zh(min / 5)}，是${zh(min)}分。`;
  const halfLine = (h) => `${hourOf(h)}三十分，就是${hourOf(h, true)}。`;
  function dialAnswer(h, min) {
    if (!min) return h === 12 ? [base.LINES.both12] : [`短針指著${zh(h)}，就是${hourOf(h)}。`, LINES.long12sharp];
    return [pastLine(h), longLine(min), min === 30 ? halfLine(h) : `${timeOf(h, min)}。`];
  }
  const alarmAnswer = (h, min) => (min % 30 ? dialAnswer(h, min) : clockAnswer(h, min === 30));

  // ---------- 過了多久 ----------
  // Who, with what, and what is said: of the first clock, of the second one, and the question. A story has a beginning
  // and an end, so it is plain which clock comes first.
  const TALES = {
    out: ["dog", "house", "小狗這時候出門，", "到這時候回家，", "出去了幾個小時？"],
    nap: ["bear", "bed", "小熊這時候睡著，", "到這時候醒來，", "睡了幾個小時？"],
    train: ["rabbit", "train", "小兔子這時候上火車，", "到這時候下車，", "坐了幾個小時？"],
    bath: ["pig", "bathtub", "小豬這時候開始洗澡，", "到這時候洗好，", "洗了幾分鐘？"],
    draw: ["cat", "drawing", "小貓這時候開始畫畫，", "到這時候畫好，", "畫了幾分鐘？"],
    ride: ["panda", "tricycle", "熊貓這時候開始騎車，", "到這時候停下來，", "騎了幾分鐘？"],
  };
  const LONG = ["out", "nap", "train"];
  const BRIEF = ["bath", "draw", "ride"];
  const MOST = 5; // hours
  // From one full hour to another before twelve; then also past twelve and from half to half; and minutes.
  const SPANS = base.HOURS.flatMap((h) => Array.from({ length: MOST }, (_, i) => [h, i + 1]));
  const EASY = SPANS.filter(([h, n]) => h + n < 12);
  const PAST = SPANS.filter(([h, n]) => h < 12 && h + n > 12);
  const BITS = [10, 15, 20, 25, 30];
  const roundsLine = (n) => `長針走了${zhOf(n)}圈，過了${zhOf(n)}個小時。`;
  // Why it is fifteen where the long hand points at the 3.
  const bitLine = (min) => `長針走一大格是五分鐘，走了${zhOf(min / 5)}大格，是${zh(min)}分鐘。`;
  function makeLasts(m, level, teach) {
    const kind = teach || !harder(m, "lasts") ? "easy" : m.shuffle(["past", "half", "bits"])[0];
    if (kind === "bits") {
      const { row: min, name } = pickOne(m, BITS, (one) => `lasts:min-${one}`);
      const h = m.shuffle([2, 3, 4, 7, 8, 9, 10])[0];
      // The number the long hand points at, and five or ten minutes more or less.
      return { type: "lasts", key: "lasts", story: m.shuffle(BRIEF)[0], from: [h, 0], to: [h, min], unit: "min", n: min, note: name, right: String(min), cards: cardsOf(m, min, [min / 5].concat(m.shuffle([min - 5, min + 5]), min + 10), level.cards) };
    }
    const { row: [h, n], name } = teach ? { row: [2, 2], name: "lasts:2-2" } : pickOne(m, kind === "past" ? PAST : EASY, ([from, much]) => `lasts:${from}-${much}`);
    const min = kind === "half" ? 30 : 0;
    const end = ((h + n - 1) % 12) + 1;
    // The number the second clock shows, and the one the first shows.
    const others = [end, h].concat(m.shuffle([n - 1, n + 1]));
    return { type: "lasts", key: "lasts", story: teach ? "out" : m.shuffle(LONG)[0], from: [h, min], to: [end, min], unit: "hour", n, note: name, right: String(n), cards: cardsOf(m, n, others, teach ? 2 : level.cards) };
  }

  // ---------- all kinds ----------
  const MAKERS = { pointer: makePointer, alarm: makeAlarm, clocks: makeRow, dial: makeDial, lasts: makeLasts };
  function make(key, m, level, teach, which) {
    if (!MAKERS[key]) return base.make(key, m, level, teach, which);
    const step = MAKERS[key](m, level, teach);
    if (teach) step.teach = true;
    return step;
  }
  function ask(step) {
    switch (step.key) {
      case "pointer": return [step.long ? LINES.longAsk : LINES.shortAsk];
      case "alarm": return [alarmLine(step.h, step.min)];
      case "clocks": return [rowLine(step.day)];
      case "dial": return [LINES.dialAsk];
      case "lasts": return TALES[step.story].slice(2);
      default: return base.ask(step);
    }
  }
  function askText(step) {
    if (step.key === "clocks") return `${DAYS[step.day][0]}的時鐘，從最早的開始按`;
    if (step.key === "dial") return "現在是幾點幾分？";
    if (step.key === "lasts") return TALES[step.story][4];
    return MAKERS[step.key] ? ask(step)[0] : base.askText(step);
  }
  const prompt = (step) => (MAKERS[step.key] ? ask(step) : base.prompt(step));
  function answer(step) {
    switch (step.key) {
      case "pointer": return step.long ? [LINES.longIs, LINES.longDoes] : [LINES.shortIs, LINES.shortDoes];
      case "alarm": return alarmAnswer(step.h, step.min);
      case "clocks": return orderOf(step).map((i) => `${timeOf(...step.clocks[i])}。`).concat(LINES.sorted);
      case "dial": return dialAnswer(step.h, step.min);
      case "lasts": return [step.unit === "min" ? bitLine(step.n) : roundsLine(step.n)];
      default: return base.answer(step);
    }
  }
  const miss = (step) => (MAKERS[step.key] ? [base.LINES.lookAgain].concat(ask(step)) : base.miss(step));
  // Counted aloud while the hands go round.
  function show(step) {
    if (step.key === "lasts") return step.unit === "min" ? Array.from({ length: step.n / 5 }, (_, i) => zh((i + 1) * 5)) : Array.from({ length: step.n }, (_, i) => zh(i + 1));
    return MAKERS[step.key] ? [] : base.show(step);
  }
  const sayParts = (step) => (step.key === "lasts" ? ["from", "to", "ask"] : base.sayParts(step));

  // What the child puts in, before it counts (mt.enter of js/app.js). dial: { h, min, at }, at: which box the next
  // number goes into. clocks: { on }, the clocks in the order they were tapped.
  const ENTRY = {
    types: ["dial", "clocks"],
    // No green button: with the last clock the answer is given.
    ITSELF: ["clocks"],
    // Said after the question, only the first time of the kind.
    HOW: { dial: LINES.dialHow, clocks: LINES.rowHow },
    start: (step) => (step.type === "dial" ? { h: null, min: null, at: "h" } : { on: [] }),
    // A box that is tapped takes the next number; after the hour the minutes are next, when there are none yet.
    put(step, state, value) {
      if (step.type === "clocks") {
        const on = state.on.includes(value) ? state.on.filter((one) => one !== value) : state.on.concat(value);
        return { on };
      }
      if (value === "h" || value === "min") return Object.assign({}, state, { at: value });
      const next = Object.assign({}, state, { [state.at]: value });
      if (state.at === "h" && state.min === null) next.at = "min";
      else if (state.at === "min" && state.h === null) next.at = "h";
      return next;
    },
    ready: (step, state) => (step.type === "dial" ? state.h !== null && state.min !== null : state.on.length === step.clocks.length),
    valueOf: (step, state) => (step.type === "dial" ? digital(state.h, state.min) : state.on.join()),
    // What was just put in, said back.
    echo: (state, value) => (state.at === "h" ? `${hourOf(value)}。` : minuteLine(value)),
  };

  function lines() {
    const out = base.lines().concat(Object.values(LINES));
    WHOLE.concat(HALF, FINE).forEach(([h, min]) => {
      out.push(`${timeOf(h, min)}。`, ...dialAnswer(h, min), ...alarmAnswer(h, min));
      if (h > 3) out.push(alarmLine(h, min));
    });
    MINUTES.forEach((min) => out.push(minuteLine(min)));
    Object.keys(DAYS).forEach((day) => out.push(rowLine(day)));
    Object.values(TALES).forEach((story) => out.push(...story.slice(2)));
    for (let n = 1; n <= MOST; n += 1) out.push(roundsLine(n), zh(n));
    BITS.forEach((min) => out.push(bitLine(min), ...show({ key: "lasts", unit: "min", n: min })));
    return Array.from(new Set(out));
  }
  const pics = () => Array.from(new Set(base.pics().concat(Object.values(TALES).flatMap((story) => story.slice(0, 2)))));

  return Object.assign({}, base, {
    CLOCKS: IDEAS, IDEAS: base.IDEAS.concat(IDEAS), KEYS: base.KEYS.concat(KEYS), CLOCK_KEYS: KEYS, CLOCK_LINES: LINES,
    MINUTES, FINE, WHOLE, HALF, DAYS, TALES, SPANS, PAST, BITS, GROWN, ENTRY, timeOf, digital, handsAt: hands, handsApart: apart, orderOf, nextHour,
    make, ask, askText, prompt, answer, miss, show, sayParts, lines, pics,
  });
});
