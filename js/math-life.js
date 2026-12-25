(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./played.js") : root.BOBO.played, inNode ? require("./logic.js") : root.BOBO.logic);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathLife = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (played, logic) {
  // More kinds of 學數學 (TY, 2026-12-25: 「學數學增加題型」, then 「16 種都做」 after seeing the sketches), out of
  // what the 108 curriculum has in 數學 for 小一 and 小二 and the app did not have yet:
  //   figure  認形狀: 圓形, 三角形, 正方形, 長方形, turned and of other sizes; at 困難 among ones that only
  //           look like it. The one kind that 簡單 has too.
  //   clock   幾點鐘: on the hour; at 困難 half past
  //   money   數錢: coins of 1, 5 and 10
  //   tens    十幾和幾十: bundles of ten and single ones
  //   bignum  比數字: the largest or smallest number, first by its bundles, then by the rest
  //   share   分一樣多: dealt out one by one
  //   half    切一樣大: two (at 困難 also four) pieces of one size
  //   route   照箭頭走: where the arrows lead
  // Asked at once in one line. js/math-life-art.js draws them, js/math-show.js acts out the answers.
  const { choose, same } = logic;
  const IDEAS = [
    { key: "figure", name: "形狀", deck: "figure" },
    { key: "clock", name: "時鐘", deck: "life", from: 2 },
    { key: "money", name: "數錢", deck: "life", from: 2 },
    { key: "tens", name: "幾十", deck: "life", from: 2 },
    { key: "bignum", name: "比數字", deck: "life", from: 2 },
    { key: "share", name: "平分", deck: "life", from: 2 },
    { key: "half", name: "切一半", deck: "life", from: 2 },
    { key: "route", name: "走箭頭", deck: "life", from: 2 },
  ];
  const KEYS = IDEAS.map((idea) => idea.key);

  const ONES = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
  // 1 to 99 as they are read.
  function zh(n) {
    if (n < 10) return ONES[n];
    const tens = Math.floor(n / 10);
    return `${tens > 1 ? ONES[tens] : ""}十${ONES[n % 10]}`;
  }
  const zhOf = (n) => (n === 2 ? "兩" : zh(n));
  const LINES = {
    glow: logic.LINES.glow,
    lookAgain: logic.LINES.lookAgain,
    countAgain: logic.LINES.countAgain,
    doneFigure: "你好棒，形狀和位置的題目做完了！",
    clockRead: "現在是幾點？",
    long12: "長針指著十二。",
    long6: "長針指著六。",
    moneyAsk: "一共幾塊錢？",
    five: "一個五塊，和五個一塊一樣多。",
    tensAsk: "一捆有十枝，一共幾枝？",
    tensShow: "你看，十枝綁成一捆。",
    bigAsk: "哪一個數字最大？",
    smallAsk: "哪一個數字最小？",
    bigShow: "你看，二十一有兩捆，九一捆都沒有。",
    byBundles: "先比有幾捆。",
    byRest: "一樣多捆，再比剩下的。",
    shareShow: "你看，一次分一片，輪流分，就會一樣多。",
    two: "哪一個切成一樣大的兩塊？",
    four: "哪一個切成一樣大的四塊？",
    halfShow: "你看，切成兩塊，兩塊一樣大。",
    twoRight: "這個兩塊一樣大。",
    fourRight: "這個四塊一樣大。",
    uneven: "這個一塊大，一塊小。",
    unevenFour: "這個四塊不一樣大。",
    isFour: "這個切成四塊了。",
    isThree: "這個切成三塊了。",
    isTwo: "這個只有兩塊。",
    routeShow: "從旗子出發，箭頭指哪裡，就往哪裡走一格。",
  };

  // One of the rows, the ones asked a moment ago wait (js/played.js) and none comes twice in a round.
  function pickOne(m, rows, nameOf) {
    const names = rows.map(nameOf);
    const name = played.order(names, m.times, m.rand).find((one) => !m.used.includes(one)) || m.shuffle(names)[0];
    m.used.push(name);
    return { row: rows[names.indexOf(name)], name };
  }
  // The answer and the first of the others that are numbers of their own, shuffled.
  function cardsOf(m, right, others, count) {
    const out = [];
    others.concat(right + 1, right - 1, right + 2, right + 3, right + 4).forEach((n) => {
      if (n >= 1 && n !== right && !out.includes(n) && out.length < count - 1) out.push(n);
    });
    return m.shuffle([right].concat(out)).map(String);
  }

  // ---------- 認形狀 ----------
  const FIGURES = { circle: "圓形", triangle: "三角形", square: "正方形", rect: "長方形" };
  const FIGURE_NAMES = Object.keys(FIGURES);
  const SIDES = { circle: 0, triangle: 3, square: 4, rect: 4 };
  // Three looks of a triangle and two of a rectangle.
  const LOOKS = { circle: ["circle"], triangle: ["triangle", "triangle-right", "triangle-tall"], square: ["square"], rect: ["rect", "rect-long"] };
  // Only look like it. A square is a rectangle too, so it never stands beside 長方形.
  const ALMOST = {
    circle: ["oval", "semicircle", "squircle", "sector"], triangle: ["sector", "trapezoid", "kite", "semicircle"],
    square: ["rect", "rhombus", "trapezoid", "squircle"], rect: ["parallelogram", "trapezoid", "oval", "rhombus"],
  };
  const FIGURE_WHY = {
    circle: "圓圓的，沒有角，也不扁，是圓形。",
    triangle: "三個直直的邊，三個角，是三角形。",
    square: "四個邊一樣長，四個角都方方的，是正方形。",
    rect: "兩邊長，兩邊短，四個角都方方的，是長方形。",
  };
  const FIGURE_COLORS = ["red", "blue", "yellow", "green"];
  const figureLine = (name) => `哪一個是${FIGURES[name]}？`;
  function makeFigure(m, level, teach, which) {
    const name = which || pickOne(m, FIGURE_NAMES, (one) => `figure:${one}`).row;
    const color = m.shuffle(FIGURE_COLORS)[0];
    const turnOf = (max) => (level.id === 1 || teach ? 0 : m.int(-max, max));
    const fig = (look) => ({ k: "fig", look, color, turn: turnOf(/^(square|rect)/.test(look) ? 28 : /^(triangle|kite)/.test(look) ? 180 : 20) });
    const looks = level.id === 1 || teach ? LOOKS[name].slice(0, 1) : LOOKS[name];
    const others = level.id === 3 && !teach
      ? m.shuffle(ALMOST[name]).slice(0, level.cards - 1)
      : m.shuffle(FIGURE_NAMES.filter((one) => one !== name && !(name === "rect" && one === "square"))).slice(0, (teach ? 2 : level.cards) - 1);
    return choose(m, { type: "figure", key: "figure", figure: name, sides: SIDES[name], note: `figure:${name}` }, fig(m.shuffle(looks)[0]), others.map(fig));
  }

  // ---------- 幾點鐘 ----------
  const face = (h, min) => ({ k: "clock", h, min });
  const hourOf = (h, half) => `${zhOf(h)}點${half ? "半" : ""}`;
  const clockLine = (h, half) => `${hourOf(h, half)}是哪一個時鐘？`;
  const shortLine = (h, half) => (half ? `短針在${zh(h)}和${zh(h + 1)}的中間，就是${hourOf(h, true)}。` : `短針指著${zh(h)}，就是${hourOf(h)}。`);
  const HOURS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  function makeClock(m, level, teach) {
    const nameOf = (h) => `clock:${h}`;
    if (teach) return choose(m, { type: "clock", key: "clock", h: 3, note: "clock:3" }, face(3, 0), [face(8, 0)]);
    // The clock is shown, the hour is a number card; the 12 the long hand points at is among them.
    if (m.rand() < (level.id === 3 ? 0.3 : 0.5)) {
      const { row: h, name } = pickOne(m, HOURS, nameOf);
      return { type: "clock", key: "clock", h, read: true, note: name, right: String(h), cards: cardsOf(m, h, [12].concat(m.shuffle([h - 1, h + 1].filter((n) => n < 12))), level.cards) };
    }
    // Never an hour that is the number on one of the cards; half past five, six and seven have both
    // hands nearly in one place, and eleven with its hands changed round looks nearly the same.
    const half = level.id === 3;
    const { row: h, name } = pickOne(m, HOURS.filter((n) => n > level.cards && !(half ? [5, 6, 7] : [11]).includes(n)), nameOf);
    const [far] = m.shuffle(HOURS.filter((n) => Math.abs(n - h) >= 2 && !(half && [5, 6, 7].includes(n))));
    // The two hands changed round, another hour, and at 困難 the full hour.
    const others = half ? [face(6, h * 5), face(far, 30), face(h, 0)] : [face(12, h * 5), face(far, 0)];
    return choose(m, { type: "clock", key: "clock", h, half, note: name }, face(h, half ? 30 : 0), others);
  }

  // ---------- 數錢 ----------
  const COINS = {
    2: [[5, 1], [5, 1, 1], [5, 1, 1, 1], [5, 1, 1, 1, 1], [5, 5], [5, 5, 1], [5, 5, 1, 1], [10, 1], [10, 1, 1], [10, 1, 1, 1], [10, 5], [10, 5, 1], [10, 5, 1, 1]],
    3: [[5, 5, 5, 1], [10, 5, 5, 1], [10, 5, 5, 1, 1], [10, 10, 1, 1, 1], [10, 10, 5, 1], [10, 10, 5, 1, 1], [10, 10, 5, 1, 1, 1], [10, 10, 5, 5, 1], [10, 10, 10, 5], [10, 10, 10, 5, 1], [10, 10, 10, 1, 1, 1], [10, 10, 10, 5, 1, 1]],
  };
  const total = (coins) => coins.reduce((a, b) => a + b, 0);
  const moneyLine = (n) => `一共${zh(n)}塊錢。`;
  function makeMoney(m, level, teach) {
    const { row: coins, name } = teach ? { row: [5, 1], name: "money:5-1" } : pickOne(m, COINS[level.id === 3 ? 3 : 2], (row) => `money:${row.join("-")}`);
    const n = total(coins);
    // How many coins there are is always among the cards, and a five taken for something else.
    const others = [coins.length].concat(m.shuffle([n - 1, n + 1]).slice(0, 1), n > 10 ? n - 5 : n + 5, n + 10);
    return { type: "money", key: "money", coins, n, note: name, right: String(n), cards: cardsOf(m, n, others, teach ? 2 : level.cards) };
  }
  const running = (step) => step.coins.map((_, i) => total(step.coins.slice(0, i + 1)));

  // ---------- 十幾和幾十 ----------
  const tensLine = (tens, ones) => `${zh(tens * 10)}和${zh(ones)}，是${zh(tens * 10 + ones)}。`;
  const TENS = { 2: [], 3: [] };
  for (let ones = 1; ones <= 9; ones += 1) {
    TENS[2].push([1, ones]);
    [2, 3, 4].forEach((tens) => { if (tens !== ones) TENS[3].push([tens, ones]); });
  }
  function makeTens(m, level, teach) {
    const { row, name } = teach ? { row: [1, 3], name: "tens:13" } : pickOne(m, TENS[level.id === 3 ? 3 : 2], ([tens, ones]) => `tens:${tens}${ones}`);
    const [tens, ones] = row;
    const n = tens * 10 + ones;
    // The digits changed round, and a bundle counted as one.
    const others = [ones * 10 + tens, tens + ones, n + 10];
    return { type: "tens", key: "tens", tens, ones, n, note: name, right: String(n), cards: cardsOf(m, n, others, teach ? 2 : level.cards) };
  }

  // ---------- 比數字 ----------
  const SETS = {
    2: [[9, 12, 18], [8, 11, 20], [7, 14, 21], [9, 13, 21], [6, 10, 16], [9, 10, 19], [5, 12, 15], [9, 13, 23], [8, 17, 20], [11, 12, 21]],
    3: [[38, 40, 79, 83], [56, 59, 60, 65], [27, 69, 70, 72], [19, 89, 90, 91], [45, 49, 50, 54], [34, 39, 40, 43], [68, 79, 80, 86], [47, 69, 70, 74], [25, 48, 50, 52], [36, 59, 60, 63], [28, 78, 80, 82]],
  };
  const largestLine = (n) => `${zh(n)}最大。`;
  const smallestLine = (n) => `${zh(n)}最小。`;
  function makeBignum(m, level, teach) {
    const { row: set, name } = teach ? { row: [9, 21], name: "bignum:9-21" } : pickOne(m, SETS[level.id === 3 ? 3 : 2], (row) => `bignum:${row.join("-")}`);
    const small = !teach && m.rand() < (level.id === 3 ? 0.5 : 0.35);
    const n = small ? Math.min(...set) : Math.max(...set);
    return { type: "bignum", key: "bignum", n, small, note: name, right: String(n), cards: m.shuffle(set).map(String) };
  }
  // The cards that fall out by their bundles alone; the others are told apart by the rest.
  function outByBundles(step) {
    const tens = step.cards.map((card) => Math.floor(Number(card) / 10));
    const best = step.small ? Math.min(...tens) : Math.max(...tens);
    return tens.map((one, i) => (one === best ? -1 : i)).filter((i) => i >= 0);
  }

  // ---------- 分一樣多 ----------
  const SHARES = { 2: [[4, 2], [6, 2], [8, 2], [6, 3], [9, 3]], 3: [[10, 2], [12, 2], [12, 3], [15, 3], [8, 4], [12, 4]] };
  const PARTIES = [
    { food: "cookie", name: "餅乾", cl: "片", friend: "bear", who: "小熊" },
    { food: "candy", name: "糖果", cl: "顆", friend: "rabbit", who: "小兔子" },
    { food: "strawberry", name: "草莓", cl: "顆", friend: "dog", who: "小狗" },
  ];
  const shareLine = (n, by, party) => `${zhOf(n)}${party.cl}${party.name}，分給${zhOf(by)}隻${party.who}，要一樣多。每隻${party.who}可以分到幾${party.cl}？`;
  const shareShort = (party) => `每隻${party.who}可以分到幾${party.cl}？`;
  const eachLine = (n, party) => `每隻${party.who}分到${zhOf(n)}${party.cl}。`;
  function makeShare(m, level, teach) {
    const { row, name } = teach ? { row: [4, 2], name: "share:4-2" } : pickOne(m, SHARES[level.id === 3 ? 3 : 2], (one) => `share:${one.join("-")}`);
    const [all, by] = row;
    const party = teach ? 0 : m.int(0, PARTIES.length - 1);
    const n = all / by;
    // All of them, and how many there are to share with.
    const others = [all, by].concat(m.shuffle([n + 1, n - 1]));
    return { type: "share", key: "share", all, by, n, party, note: name, right: String(n), cards: cardsOf(m, n, others, teach ? 2 : level.cards) };
  }

  // ---------- 切一樣大 ----------
  // A cake (circle, square) and how it is cut. two: into two of a size, four: into four.
  const cake = (shape, cut) => ({ k: "cake", shape, cut });
  const CAKES = ["circle", "square"];
  const CUTS = { two: ["across", "down"], four: ["cross"] };
  const WHY_NOT = {
    two: { uneven: LINES.uneven, cross: LINES.isFour, three: LINES.isThree },
    four: { unevenFour: LINES.unevenFour, down: LINES.isTwo, across: LINES.isTwo, three: LINES.isThree },
  };
  function makeHalf(m, level, teach) {
    const ask = !teach && level.id === 3 && m.rand() < 0.6 ? "four" : "two";
    const { row: shape, name } = teach ? { row: "circle", name: "half:circle" } : pickOne(m, CAKES, (one) => `half:${one}`);
    const cuts = ask === "four" ? CUTS.four.concat(shape === "square" ? "slants" : []) : CUTS.two.concat(level.id === 3 ? "slant" : []);
    const right = cake(shape, m.shuffle(cuts)[0]);
    const others = ask === "four" ? ["unevenFour", m.shuffle(CUTS.two)[0], "three"] : ["uneven", "cross", "three"];
    return choose(m, { type: "half", key: "half", ask, note: name }, right, others.slice(0, (teach ? 2 : level.cards) - 1).map((cut) => cake(shape, cut)));
  }
  const whyNot = (step, index) => WHY_NOT[step.ask][step.options[index].cut];

  // ---------- 照箭頭走 ----------
  const WAYS = { right: [1, 0, "往右。"], left: [-1, 0, "往左。"], up: [0, -1, "往上。"], down: [0, 1, "往下。"] };
  const WALKERS = { rabbit: "小兔子", dog: "小狗", cat: "小貓", bear: "小熊" };
  const GOALS = { house: "房子", tree: "大樹", carrot: "紅蘿蔔", flower: "花", ball: "球", cake: "蛋糕", gift: "禮物", car: "車子" };
  const routeLine = (walker) => `${WALKERS[walker]}從旗子出發，一個箭頭走一格，會走到哪裡？`;
  const goalLine = (goal) => `走到${GOALS[goal]}了！`;
  const turnsIn = (ways) => ways.filter((way, i) => i && way !== ways[i - 1]).length;
  // Every square on the way, the start first.
  function squares(step) {
    const out = [step.start];
    step.ways.forEach((way) => { const [x, y] = out[out.length - 1]; out.push([x + WAYS[way][0], y + WAYS[way][1]]); });
    return out;
  }
  function makeRoute(m, level, teach) {
    const [cols, rows, long] = teach ? [4, 3, 2] : level.id === 3 ? [5, 4, m.int(5, 6)] : [4, 3, m.int(3, 4)];
    const key = (cell) => cell.join();
    let path = null;
    let ways = [];
    while (!path) {
      const start = [m.int(0, cols - 1), m.int(0, rows - 1)];
      const cells = [start];
      ways = [];
      for (let i = 0; i < long; i += 1) {
        const [x, y] = cells[cells.length - 1];
        const last = ways[ways.length - 1];
        const free = Object.keys(WAYS).filter((way) => {
          const next = [x + WAYS[way][0], y + WAYS[way][1]];
          return next[0] >= 0 && next[1] >= 0 && next[0] < cols && next[1] < rows && !cells.some((cell) => same(cell, next));
        });
        const way = free.includes(last) && m.rand() < 0.45 ? last : m.shuffle(free)[0];
        if (!way) break;
        ways.push(way);
        cells.push([x + WAYS[way][0], y + WAYS[way][1]]);
      }
      const bends = turnsIn(ways);
      const [from, to] = [cells[0], cells[cells.length - 1]];
      // It never ends right beside the start.
      if (ways.length === long && Math.abs(from[0] - to[0]) + Math.abs(from[1] - to[1]) > 1 && (teach ? bends === 0 : level.id === 3 ? bends >= 2 : bends >= 1 && bends <= 2)) path = cells;
    }
    const walker = m.shuffle(Object.keys(WALKERS))[0];
    const goals = m.shuffle(Object.keys(GOALS));
    // The wrong ones stand off the way: first where one more or one turn less would lead, then anywhere.
    const [x, y] = path[path.length - 2];
    const beside = Object.values(WAYS).map(([dx, dy]) => [x + dx, y + dy]);
    const all = m.shuffle(beside).concat(m.shuffle(Array.from({ length: cols * rows }, (_, i) => [i % cols, Math.floor(i / cols)])));
    const taken = path.map(key);
    const spots = [path[path.length - 1]];
    all.forEach((cell) => {
      if (spots.length >= (teach ? 2 : level.cards) || cell[0] < 0 || cell[1] < 0 || cell[0] >= cols || cell[1] >= rows || taken.includes(key(cell))) return;
      taken.push(key(cell));
      spots.push(cell);
    });
    const things = spots.map((cell, i) => ({ pic: goals[i], at: cell }));
    return choose(m, { type: "route", key: "route", cols, rows, start: path[0], ways, walker, things }, logic.pic(goals[0]), things.slice(1).map((thing) => logic.pic(thing.pic)));
  }

  // ---------- all kinds ----------
  const MAKERS = { figure: makeFigure, clock: makeClock, money: makeMoney, tens: makeTens, bignum: makeBignum, share: makeShare, half: makeHalf, route: makeRoute };
  function make(key, m, level, teach, which) {
    const step = MAKERS[key](m, level, teach, which);
    if (teach) step.teach = true;
    return step;
  }
  function ask(step) {
    switch (step.type) {
      case "figure": return [figureLine(step.figure)];
      case "clock": return [step.read ? LINES.clockRead : clockLine(step.h, step.half)];
      case "money": return [LINES.moneyAsk];
      case "tens": return [LINES.tensAsk];
      case "bignum": return [step.small ? LINES.smallAsk : LINES.bigAsk];
      case "share": return [shareLine(step.all, step.by, PARTIES[step.party])];
      case "half": return [LINES[step.ask]];
      default: return [routeLine(step.walker)];
    }
  }
  // On the screen; what is given is only said, and stands there as a picture.
  const askText = (step) => (step.type === "share" ? shareShort(PARTIES[step.party]) : step.type === "route" ? `${WALKERS[step.walker]}從旗子出發，走到哪裡？` : ask(step)[0]);
  // The first time of a kind it is told, and the answer glows.
  const SHOW = { money: LINES.five, tens: LINES.tensShow, bignum: LINES.bigShow, share: LINES.shareShow, half: LINES.halfShow, route: LINES.routeShow };
  function prompt(step) {
    if (!step.teach) return ask(step);
    return (SHOW[step.type] ? [SHOW[step.type]] : []).concat(step.type === "half" ? [] : answer(step), LINES.glow);
  }
  function answer(step) {
    switch (step.type) {
      case "figure": return [FIGURE_WHY[step.figure]];
      case "clock": return [step.half ? LINES.long6 : LINES.long12, shortLine(step.h, step.half)];
      case "money": return [moneyLine(step.n)];
      case "tens": return [tensLine(step.tens, step.ones)];
      case "bignum": return [step.small ? smallestLine(step.n) : largestLine(step.n)];
      case "share": return [eachLine(step.n, PARTIES[step.party])];
      case "half": return [step.ask === "four" ? LINES.fourRight : LINES.twoRight];
      default: return [goalLine(step.options[Number(step.right)].pic)];
    }
  }
  const miss = (step) => [["money", "tens", "share"].includes(step.type) ? LINES.countAgain : LINES.lookAgain].concat(ask(step));
  // Said aloud after a wrong tap while the picture goes through it (js/math-show.js).
  function show(step) {
    switch (step.type) {
      case "figure": return ONES.slice(1, step.sides + 1);
      case "money": return running(step).map(zh);
      case "tens": return Array.from({ length: step.tens + step.ones }, (_, i) => zh(i < step.tens ? (i + 1) * 10 : step.tens * 10 + i + 1 - step.tens));
      case "bignum": return [LINES.byBundles].concat(outByBundles(step).length < step.cards.length - 1 ? LINES.byRest : []);
      case "share": return Array.from({ length: step.n }, (_, i) => zh(i + 1));
      case "half": return step.options.map((_, i) => i).filter((i) => String(i) !== step.right).map((i) => whyNot(step, i));
      case "route": return step.ways.map((way) => WAYS[way][2]);
      default: return [];
    }
  }

  function lines() {
    const out = Object.values(LINES).concat(FIGURE_NAMES.map(figureLine), Object.values(FIGURE_WHY), ONES.slice(1));
    HOURS.forEach((h) => {
      out.push(shortLine(h, false), clockLine(h, false));
      if (h > 7) out.push(shortLine(h, true), clockLine(h, true));
    });
    COINS[2].concat(COINS[3]).forEach((coins) => out.push(moneyLine(total(coins)), ...running({ coins }).map(zh)));
    TENS[2].concat(TENS[3]).forEach(([tens, ones]) => out.push(tensLine(tens, ones), ...show({ type: "tens", tens, ones })));
    SETS[2].concat(SETS[3], [[9, 21]]).forEach((set) => out.push(largestLine(Math.max(...set)), smallestLine(Math.min(...set))));
    SHARES[2].concat(SHARES[3]).forEach(([all, by]) => PARTIES.forEach((party) => out.push(shareLine(all, by, party), eachLine(all / by, party))));
    Object.values(WHY_NOT).forEach((why) => out.push(...Object.values(why)));
    Object.keys(WALKERS).forEach((walker) => out.push(routeLine(walker)));
    Object.keys(GOALS).forEach((goal) => out.push(goalLine(goal)));
    Object.values(WAYS).forEach(([, , said]) => out.push(said));
    return Array.from(new Set(out));
  }
  const pics = () => Array.from(new Set(Object.keys(WALKERS).concat(Object.keys(GOALS), PARTIES.map((party) => party.friend), PARTIES.map((party) => party.food).filter((food) => food !== "cookie"))));

  return {
    IDEAS, KEYS, LINES, FIGURES, FIGURE_NAMES, FIGURE_WHY, SIDES, LOOKS, ALMOST, HOURS, COINS, TENS, SETS, SHARES, PARTIES, WAYS, WALKERS, GOALS, WHY_NOT,
    zh, pickOne, cardsOf, make, ask, askText, prompt, answer, miss, show, lines, pics, running, outByBundles, whyNot, squares, turnsIn, total,
  };
});
