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
  // 減法 (TY: 「加法後接著做減法」) opens the same way once 加法 is steady, in the same steps: things
  // that get eaten, 5 − 2 = ？ within 10, and 十幾減幾 at 困難 once 減法 is steady too.
  const IDEAS = [
    { key: "add", name: "加法", deck: "add" },
    { key: "addten", name: "加到十幾", deck: "add", from: 3, after: "add" },
    { key: "sub", name: "減法", deck: "sub", after: "add" },
    { key: "subten", name: "十幾減幾", deck: "sub", from: 3, after: "sub" },
  ];
  const KEYS = IDEAS.map((idea) => idea.key);
  const isMinus = (key) => key === "sub" || key === "subten";
  const ZH = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八"];
  const zhOf = (n) => (n === 2 ? "兩" : ZH[n]);
  const FOOD = ["apple", "strawberry", "candy", "ball", "donut", "peach"];

  const EATEN = ["apple", "strawberry", "candy", "donut", "peach"];

  // 困難, within ten: a number missing inside the sum, or three numbers (TY, 2026-12-25: 「數學困難的題目
  // 再難一點」). A plain one still comes now and then.
  const THREE = [];
  for (let a = 1; a <= 5; a += 1) for (let b = 1; b <= 5; b += 1) for (let c = 1; c <= 5; c += 1) if (a + b + c >= 6 && a + b + c <= 10) THREE.push([a, b, c]);

  const LINES = {
    doneSub: "你好棒，減法的題目做完了！",
    join: "點一點，加起來有幾個？",
    doneAdd: "你好棒，加法的題目做完了！",
    countAgain: "再數一數。",
    glow: "點一點亮亮的那個。",
  };
  const thingsLine = (a, b) => `${zhOf(a)}個加${zhOf(b)}個，一共幾個？`;
  const askLine = (a, b) => `${ZH[a]}加${ZH[b]}是多少？`;
  const isLine = (a, b) => `${ZH[a]}加${ZH[b]}是${ZH[a + b]}。`;
  const blankLine = (a, b) => `${ZH[a]}加幾會變成${ZH[a + b]}？`;
  const lessBlankLine = (a, b) => `${ZH[a]}減幾會變成${ZH[a - b]}？`;
  const threeLine = ([a, b, c]) => `${ZH[a]}加${ZH[b]}加${ZH[c]}是多少？`;
  const threeIsLine = ([a, b, c]) => `${ZH[a]}加${ZH[b]}加${ZH[c]}是${ZH[a + b + c]}。`;
  const tenLine = (n) => `湊成十，再加${ZH[n - 10]}，是${ZH[n]}。`;

  const eatLine = (b) => `點一點，吃掉${zhOf(b)}個！`;
  const leftLine = (n) => `剩${zhOf(n)}個。`;
  const eatenLine = (a, b) => `${zhOf(a)}個吃掉${zhOf(b)}個，剩幾個？`;
  const lessLine = (a, b) => `${ZH[a]}減${ZH[b]}是多少？`;
  const lessIsLine = (a, b) => `${ZH[a]}減${ZH[b]}是${ZH[a - b]}。`;
  const fromTenLine = (a, b) => `十減${ZH[b]}是${ZH[10 - b]}，再加${ZH[a - 10]}，是${ZH[a - b]}。`;

  // Every pair [a, b] of a kind of question.
  function pairs(low, high, most) {
    const out = [];
    for (let a = 1; a <= most; a += 1) for (let b = 1; b <= most; b += 1) if (a + b >= low && a + b <= high) out.push([a, b]);
    return out;
  }
  const EASY = pairs(2, 5, 4);
  const TO_TEN = pairs(2, 10, 9);
  const PAST_TEN = pairs(11, 18, 9);
  // [a, b] of a − b: something is always left.
  const lessPairs = (low, high, most) => {
    const out = [];
    for (let a = low; a <= high; a += 1) for (let b = 1; b < a; b += 1) if (a - b <= most) out.push([a, b]);
    return out;
  };
  const EAT = lessPairs(2, 5, 4);
  const FROM_TEN = lessPairs(2, 10, 9);
  const FROM_TEENS = lessPairs(11, 18, 9).filter(([, b]) => b <= 9);

  function pairFor(m, list, minus) {
    const names = list.map(([a, b]) => (minus ? `sub:${a}-${b}` : `add:${a}+${b}`));
    // The pairs asked a moment ago wait (js/played.js), never twice in one round, and another
    // answer than the ones of this round while there is one.
    const free = played.order(names, m.times, m.rand).filter((one) => !m.used.includes(one));
    const total = (one) => list[names.indexOf(one)][0] + (minus ? -1 : 1) * list[names.indexOf(one)][1];
    const name = free.find((one) => !m.used.includes(`add=${total(one)}`)) || free.find((one) => m.used[m.used.length - 1] !== `add=${total(one)}`) || free[0] || names[0];
    m.used.push(name, `add=${total(name)}`);
    return { pair: list[names.indexOf(name)], name };
  }

  // The answer and others: far from it at 簡單, else next to it or one of the numbers of the sum.
  function cardsFor(m, right, near, level) {
    const pool = level.id === 1
      ? m.shuffle([1, 2, 3, 4, 5].filter((n) => Math.abs(n - right) > 1))
      : m.shuffle([right - 1, right + 1]).concat(m.shuffle([right - 2, right + 2, near])).filter((n) => n >= 1 && n <= (right > 10 ? 20 : 10));
    const others = Array.from(new Set(pool)).filter((n) => n !== right).slice(0, level.cards - 1);
    for (let n = right + 3; others.length < level.cards - 1; n = n > right ? right - (n - right) : right + (right - n) + 1) {
      if (n >= 1 && n <= 20 && n !== right && !others.includes(n)) others.push(n);
    }
    return m.shuffle([right].concat(others)).map(String);
  }

  // look: how the question is drawn (pics, both, digits, tens).
  function make(key, m, level, teach) {
    if (isMinus(key)) return makeMinus(key, m, level, teach);
    const list = key === "addten" ? PAST_TEN : level.id === 1 || teach ? EASY.filter(([a, b]) => !teach || a + b >= 3) : TO_TEN.filter(([a, b]) => a + b >= (level.id === 3 ? 6 : 4));
    const way = key === "add" && level.id === 3 && !teach ? m.rand() : 1;
    if (way < 0.4) return makeThree(key, m, level);
    const { pair, name } = pairFor(m, list);
    const [a, b] = pair;
    const pic = m.pickPic(FOOD, (one) => one).row;
    if (way < 0.85) return { type: "sum", key, a, b, n: a + b, blank: true, pic, note: name, right: String(b), look: "digits", cards: blankCards(m, b, a + b, level) };
    if (teach && key === "add") return { type: "join", key, a, b, n: a + b, pic, note: name, teach: true };
    const step = { type: "sum", key, a, b, n: a + b, pic, note: name, right: String(a + b), look: key === "addten" ? "tens" : ["", "pics", "both", "digits"][level.id] };
    step.cards = cardsFor(m, a + b, Math.max(a, b), teach ? Object.assign({}, level, { cards: 2 }) : level);
    if (teach) step.teach = true;
    return step;
  }

  // Not inside ＋ ＝: the whole itself is among the cards, for who only reads the numbers.
  function blankCards(m, right, whole, level) {
    const pool = [whole].concat(m.shuffle([right - 1, right + 1]), m.shuffle([right - 2, right + 2]), right + 3);
    const others = Array.from(new Set(pool)).filter((n) => n >= 1 && n <= 10 && n !== right).slice(0, level.cards - 1);
    return m.shuffle([right].concat(others)).map(String);
  }
  function makeThree(key, m, level) {
    const names = THREE.map((three) => `add:${three.join("+")}`);
    const free = played.order(names, m.times, m.rand).filter((one) => !m.used.includes(one));
    const total = (one) => THREE[names.indexOf(one)].reduce((x, y) => x + y, 0);
    const name = free.find((one) => !m.used.includes(`add=${total(one)}`)) || free[0];
    const three = THREE[names.indexOf(name)];
    const n = total(name);
    m.used.push(name, `add=${n}`);
    const pic = m.pickPic(FOOD, (one) => one).row;
    const [a, b, c] = three;
    // Two of the three alone are among the cards.
    return { type: "sum", key, a, b, c, n, pic, note: name, right: String(n), look: "digits", cards: cardsFor(m, n, Math.max(a + b, b + c), level) };
  }

  function makeMinus(key, m, level, teach) {
    const list = key === "subten" ? FROM_TEENS : level.id === 1 || teach ? EAT.filter(([a]) => !teach || a >= 3) : FROM_TEN.filter(([a]) => a >= (level.id === 3 ? 6 : 4));
    const { pair, name } = pairFor(m, list, true);
    const [a, b] = pair;
    const pic = m.pickPic(EATEN, (one) => one).row;
    // Tapped away, one after another: b taps on any of the a things.
    if (teach && key === "sub") return { type: "eat", key, a, b, n: a - b, taps: b, things: a, pic, note: name, teach: true };
    if (key === "sub" && level.id === 3 && !teach && m.rand() < 0.65) return { type: "minus", key, a, b, n: a - b, blank: true, pic, note: name, right: String(b), look: "digits", cards: blankCards(m, b, a - b === b ? a : a - b, level) };
    const step = { type: "minus", key, a, b, n: a - b, pic, note: name, right: String(a - b), look: key === "subten" ? "tens" : ["", "pics", "both", "digits"][level.id] };
    step.cards = cardsFor(m, a - b, b, teach ? Object.assign({}, level, { cards: 2 }) : level);
    if (teach) step.teach = true;
    return step;
  }

  function ask(step) {
    if (step.type === "eat") return [eatLine(step.b)];
    if (step.blank) return [step.type === "minus" ? lessBlankLine(step.a, step.b) : blankLine(step.a, step.b)];
    if (step.c) return [threeLine([step.a, step.b, step.c])];
    if (step.type === "minus") return [step.look === "pics" ? eatenLine(step.a, step.b) : lessLine(step.a, step.b)];
    if (step.type === "join") return [LINES.join];
    return [step.look === "pics" ? thingsLine(step.a, step.b) : askLine(step.a, step.b)];
  }
  function prompt(step) {
    if (step.teach && step.type === "minus") return [fromTenLine(step.a, step.b), LINES.glow];
    return step.teach && step.type === "sum" ? [tenLine(step.n), LINES.glow] : ask(step);
  }
  const answer = (step) => step.c ? [threeIsLine([step.a, step.b, step.c])] : (step.type === "eat" ? [leftLine(step.n), lessIsLine(step.a, step.b)] : [isMinus(step.key) ? lessIsLine(step.a, step.b) : isLine(step.a, step.b)]);
  const miss = (step) => [LINES.countAgain].concat(ask(step));
  // The answer is shown: the things counted together, or the ten filled up.
  function show(step) {
    if (step.key === "subten") return [fromTenLine(step.a, step.b)].concat(answer(step));
    if (step.key === "addten") return [tenLine(step.n)].concat(answer(step));
    return ZH.slice(1, step.n + 1).concat(answer(step));
  }

  function lines() {
    const out = Object.values(LINES).concat(ZH.slice(1), EASY.map(([a, b]) => thingsLine(a, b)));
    TO_TEN.concat(PAST_TEN).forEach(([a, b]) => out.push(askLine(a, b), isLine(a, b)));
    for (let n = 11; n <= 18; n += 1) out.push(tenLine(n));
    EAT.forEach(([a, b]) => out.push(eatLine(b), leftLine(a - b), eatenLine(a, b)));
    FROM_TEN.concat(FROM_TEENS).forEach(([a, b]) => out.push(lessLine(a, b), lessIsLine(a, b)));
    TO_TEN.forEach(([a, b]) => { if (a + b >= 6) out.push(blankLine(a, b)); });
    FROM_TEN.forEach(([a, b]) => { if (a >= 6) out.push(lessBlankLine(a, b)); });
    THREE.forEach((three) => out.push(threeLine(three), threeIsLine(three)));
    FROM_TEENS.forEach(([a, b]) => out.push(fromTenLine(a, b)));
    return Array.from(new Set(out));
  }

  // Steady: two rounds in which every one of at least two additions (or subtractions) was right at
  // the first try. Each such round leaves a mark; marks are only ever added.
  const STEADY = 2;
  const marksOf = (known, op) => (Array.isArray(known) ? known : []).filter((key) => String(key).startsWith(`${op}-ok`)).length;
  const steady = (known, op) => marksOf(known, op) >= STEADY;
  function marks(known, log) {
    return ["add", "sub"].filter((op) => {
      const rows = (Array.isArray(log) ? log : []).filter((row) => !row.teach && KEYS.includes(row.key) && isMinus(row.key) === (op === "sub"));
      return rows.length >= 2 && rows.every((row) => row.own) && !steady(known, op);
    }).map((op) => `${op}-ok${marksOf(known, op) + 1}`);
  }
  // The kinds this child can get now.
  const open = (known, levelId) => IDEAS.filter((idea) => !(idea.from > levelId) && (!idea.after || steady(known, idea.after))).map((idea) => idea.key);

  // The sums of a mixed round out of the kinds it may ask: two, one of each sort once 減法 is
  // open. Until 減法 is steady there is one more of it, so that a round can tell.
  function choose(m, keys, fresh, known) {
    const one = (list) => list.find((key) => fresh.includes(key)) || (list[1] && m.rand() < 0.6 ? list[1] : list[0]);
    const plus = keys.filter((key) => !isMinus(key));
    const minus = keys.filter(isMinus);
    if (!plus.length) return [];
    if (!minus.length) return [plus[0], plus[1] || plus[0]];
    return steady(known, "sub") ? [one(plus), one(minus)] : [one(plus), "sub", "sub"];
  }

  return { IDEAS, KEYS, FOOD, EATEN, LINES, EASY, TO_TEN, THREE, PAST_TEN, EAT, FROM_TEN, FROM_TEENS, STEADY, choose, isMinus, make, ask, prompt, answer, miss, show, lines, marks, steady, open };
});
