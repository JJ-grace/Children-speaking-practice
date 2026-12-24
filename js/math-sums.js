(function (root, factory) {
  const api = factory(typeof require === "function" ? require("./played.js") : root.BOBO.played);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathSums = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played) {
  // 加法 of 學數學 (TY, 2026-12-24: 「數學也可以出加法」「根據小朋友回答狀況也可以出超過10的」), in the
  // order of 一年級上學期:
  //   簡單   things only, sums to 5: 三個加兩個，一共幾個？
  //   中等   things and 3 + 2 = ？, sums to 10
  //   困難   the numbers alone, sums to 10; and past 10 (11 to 18) in frames of ten, filled up first
  // Past 10 only comes to a child who adds steadily: in two rounds every addition was right at the
  // first try (marks in meta.mathKnown, so they join across phones). A parent's own pick of 困難
  // does not skip that.
  const IDEAS = [
    { key: "add", name: "加法", deck: "add" },
    { key: "addten", name: "加到十幾", deck: "add", from: 3, after: "add" },
  ];
  const KEYS = IDEAS.map((idea) => idea.key);
  const ZH = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八"];
  const zhOf = (n) => (n === 2 ? "兩" : ZH[n]);
  const FOOD = ["apple", "strawberry", "candy", "ball", "donut", "peach"];

  const LINES = {
    join: "點一點，加起來有幾個？",
    doneAdd: "加法完成了！你好棒！",
    countAgain: "再數一數。",
    glow: "點一點亮亮的那個。",
  };
  const thingsLine = (a, b) => `${zhOf(a)}個加${zhOf(b)}個，一共幾個？`;
  const askLine = (a, b) => `${ZH[a]}加${ZH[b]}是多少？`;
  const isLine = (a, b) => `${ZH[a]}加${ZH[b]}是${ZH[a + b]}。`;
  const tenLine = (n) => `湊成十，再加${ZH[n - 10]}，是${ZH[n]}。`;

  // Every pair [a, b] of a kind of question.
  function pairs(low, high, most) {
    const out = [];
    for (let a = 1; a <= most; a += 1) for (let b = 1; b <= most; b += 1) if (a + b >= low && a + b <= high) out.push([a, b]);
    return out;
  }
  const EASY = pairs(2, 5, 4);
  const TO_TEN = pairs(2, 10, 9);
  const PAST_TEN = pairs(11, 18, 9);

  function pairFor(m, list) {
    const names = list.map(([a, b]) => `add:${a}+${b}`);
    // The pairs asked a moment ago wait (js/played.js), never twice in one round, and another
    // answer than the ones of this round while there is one.
    const free = played.order(names, m.times, m.rand).filter((one) => !m.used.includes(one));
    const total = (one) => list[names.indexOf(one)][0] + list[names.indexOf(one)][1];
    const name = free.find((one) => !m.used.includes(`add=${total(one)}`)) || free.find((one) => m.used[m.used.length - 1] !== `add=${total(one)}`) || free[0] || names[0];
    m.used.push(name, `add=${total(name)}`);
    return { pair: list[names.indexOf(name)], name };
  }

  // The answer and others: far from it at 簡單, else next to it or one of the two numbers added.
  function cardsFor(m, [a, b], level) {
    const right = a + b;
    const pool = level.id === 1
      ? m.shuffle([1, 2, 3, 4, 5].filter((n) => Math.abs(n - right) > 1))
      : m.shuffle([right - 1, right + 1]).concat(m.shuffle([right - 2, right + 2, Math.max(a, b)])).filter((n) => n >= 1 && n <= (right > 10 ? 20 : 10));
    const others = Array.from(new Set(pool)).filter((n) => n !== right).slice(0, level.cards - 1);
    for (let n = right + 3; others.length < level.cards - 1; n = n > right ? right - (n - right) : right + (right - n) + 1) {
      if (n >= 1 && n <= 20 && n !== right && !others.includes(n)) others.push(n);
    }
    return m.shuffle([right].concat(others)).map(String);
  }

  // look: how the question is drawn (pics, both, digits, tens).
  function make(key, m, level, teach) {
    const list = key === "addten" ? PAST_TEN : level.id === 1 || teach ? EASY.filter(([a, b]) => !teach || a + b >= 3) : TO_TEN.filter(([a, b]) => a + b >= (level.id === 3 ? 6 : 4));
    const { pair, name } = pairFor(m, list);
    const [a, b] = pair;
    const pic = m.pickPic(FOOD, (one) => one).row;
    if (teach && key === "add") return { type: "join", key, a, b, n: a + b, pic, note: name, teach: true };
    const step = { type: "sum", key, a, b, n: a + b, pic, note: name, right: String(a + b), look: key === "addten" ? "tens" : ["", "pics", "both", "digits"][level.id] };
    step.cards = cardsFor(m, pair, teach ? Object.assign({}, level, { cards: 2 }) : level);
    if (teach) step.teach = true;
    return step;
  }

  function ask(step) {
    if (step.type === "join") return [LINES.join];
    return [step.look === "pics" ? thingsLine(step.a, step.b) : askLine(step.a, step.b)];
  }
  function prompt(step) {
    return step.teach && step.type === "sum" ? [tenLine(step.n), LINES.glow] : ask(step);
  }
  const answer = (step) => [isLine(step.a, step.b)];
  const miss = (step) => [LINES.countAgain].concat(ask(step));
  // The answer is shown: the things counted together, or the ten filled up.
  function show(step) {
    if (step.key === "addten") return [tenLine(step.n)].concat(answer(step));
    return ZH.slice(1, step.n + 1).concat(answer(step));
  }

  function lines() {
    const out = Object.values(LINES).concat(ZH.slice(1), EASY.map(([a, b]) => thingsLine(a, b)));
    TO_TEN.concat(PAST_TEN).forEach(([a, b]) => out.push(askLine(a, b), isLine(a, b)));
    for (let n = 11; n <= 18; n += 1) out.push(tenLine(n));
    return Array.from(new Set(out));
  }

  // Steady: two rounds in which every one of at least two additions was right at the first try.
  // Each such round leaves a mark; marks are only ever added.
  const STEADY = 2;
  const marksOf = (known, op) => (Array.isArray(known) ? known : []).filter((key) => String(key).startsWith(`${op}-ok`)).length;
  const steady = (known, op) => marksOf(known, op) >= STEADY;
  function marks(known, log) {
    const rows = (Array.isArray(log) ? log : []).filter((row) => !row.teach && KEYS.includes(row.key));
    if (rows.length < 2 || !rows.every((row) => row.own) || steady(known, "add")) return [];
    return [`add-ok${marksOf(known, "add") + 1}`];
  }
  // The kinds this child can get now.
  const open = (known, levelId) => IDEAS.filter((idea) => !(idea.from > levelId) && (!idea.after || steady(known, idea.after))).map((idea) => idea.key);

  return { IDEAS, KEYS, FOOD, LINES, EASY, TO_TEN, PAST_TEN, STEADY, make, ask, prompt, answer, miss, show, lines, marks, steady, open };
});
