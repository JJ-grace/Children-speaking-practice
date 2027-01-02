(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-start.js") : root.BOBO.mathStart, inNode ? require("./logic.js") : root.BOBO.logic);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathWide = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, logic) {
  // js/math-start.js with more kinds for 中等 and 困難 (the sketches 50 to 64; TY, 2026-12-28: 「學數學題型再增加」,
  // 「不要49」). The children had answered nearly every kind right by then, so these have many questions each:
  //   roll   球滾下來: down the boards into a cup; 困難: a board more, and one it never touches
  //   photo  誰拍的照片: from which side a thing looks like that; 困難: from both sides too, turned any way
  //   meet   都會走到: the square on the way of both
  //   clue   猜數字: larger than, smaller than, not; 困難: up to twenty
  //   mill   數字機器: what it does to two numbers it does to the third; 困難: also twice as much, ten more
  //   hoops  兩個圈圈: in one of them, in both, in none              困難
  //   worth  圖案是幾: numbers behind pictures, out of two or three sums  困難
  //   grid   數字表: a piece out of the table of 1 to 100              困難
  // A question said in parts (sayParts) lights up what each part is about while it is said.
  // js/math-wide-art.js draws them.
  const { choose } = logic;
  const { zh, pickOne, cardsOf } = base;
  const zhOf = (n) => (n === 2 ? "兩" : zh(n));
  const IDEAS = [
    { key: "roll", name: "球滾下", deck: "wide", from: 2 },
    { key: "photo", name: "誰拍的", deck: "wide", from: 2 },
    { key: "meet", name: "都走到", deck: "wide", from: 2 },
    { key: "clue", name: "猜數字", deck: "wide", from: 2 },
    { key: "mill", name: "數字變", deck: "wide", from: 2 },
    { key: "hoops", name: "兩個圈", deck: "wide", from: 3 },
    { key: "worth", name: "圖是幾", deck: "wide", from: 3 },
    { key: "grid", name: "數字表", deck: "wide", from: 3 },
  ];
  const KEYS = IDEAS.map((idea) => idea.key);
  const { lookAgain, countAgain } = base.LINES;
  const LINES = {
    rollAsk: "球滾下來，會掉進哪一個杯子？",
    photoAsk: "這張照片是誰拍的？",
    clueAsk: "猜猜看，是幾？",
    hoopBoth: "兩圈都要放，所以放在中間。",
    hoopOne: "只有這一圈可以放。",
    hoopOther: "只有那一圈可以放。", // the second one, by the word the question has for it
    hoopNone: "兩圈都不能放，所以放在外面。",
    gridRule: "往右一格多一，往下一格多十。",
    gridAsk: "問號那格是幾？",
    gridRight: "往右一格，多一。",
    gridLeft: "往左一格，少一。",
    gridDown: "往下一格，多十。",
    gridUp: "往上一格，少十。",
  };
  const TINTS = Object.keys(base.COLOR_NAMES);
  const tint = (color) => base.COLOR_NAMES[color];
  const WHO = { cat: "小貓", dog: "小狗", rabbit: "小兔子", bear: "小熊" };
  const WHO_NAMES = Object.keys(WHO);

  // ---------- 球滾下來 ----------
  // In a field 320 wide. A board is [x1, y1, x2, y2] from its left end to its right one; the ball lies BALL + 4 above it.
  const BALL = 9;
  const ROLL = { first: 42, gap: 46, drop: 19, cupHalf: 27 };
  const cupX = (i, n) => (320 / n) * (i + 0.5);
  const cupTop = (rows) => ROLL.first + rows * ROLL.gap + 4;
  // Where the ball goes when it leaves a board `off` beyond its end (a slow ball drops close to it, a quick one flies
  // on): the corners of its way and the cup it ends in (-1: beside all of them). Also which boards it touched.
  function rollWay(boards, cups, x, off) {
    const way = [[x, 14]];
    const met = [];
    const left = boards.map((board, i) => ({ board, i })).sort((a, b) => a.board[1] - b.board[1]);
    let at = x;
    let y = 14;
    for (;;) {
      const hit = left.map(({ board, i }) => ({ board, i, on: board[1] + ((board[3] - board[1]) * (at - board[0])) / (board[2] - board[0]) }))
        .filter(({ board, on }) => at >= board[0] && at <= board[2] && on > y).sort((a, b) => a.on - b.on)[0];
      if (!hit) break;
      met.push(hit.i);
      const [x1, y1, x2, y2] = hit.board;
      const right = y2 > y1;
      way.push([at, hit.on - BALL - 4]);
      at = right ? x2 + off : x1 - off;
      y = Math.max(y1, y2);
      way.push([at, y - BALL - 4 + off * 0.3]);
    }
    const cup = Array.from({ length: cups }, (_, i) => i).find((i) => Math.abs(cupX(i, cups) - at) <= ROLL.cupHalf - 7);
    way.push([at, 0]);
    return { way, met, cup: cup === undefined ? -1 : cup, x: at };
  }
  const SLOW = 5;
  const QUICK = 25;
  // One end for sure: slow or quick, the same boards and the same cup, and never near the end of a board.
  function sureCup(boards, cups, x) {
    const all = [];
    for (let off = SLOW; off <= QUICK; off += 2) all.push(rollWay(boards, cups, x, off));
    const [first] = all;
    if (all.some((one) => one.cup !== first.cup || String(one.met) !== String(first.met)) || first.cup < 0) return -1;
    const clear = all.every(({ way, met }) => boards.every((board, i) => {
      const falls = way.map((p, k) => (k % 2 ? null : p[0])).filter((v) => v !== null);
      // Where it comes down on a board it is well on it; where it falls past one it is well beside it.
      return falls.every((fall, k) => (met[k] === i ? fall >= board[0] + 14 && fall <= board[2] - 14 : true))
        && (met.includes(i) || falls.every((fall) => fall <= board[0] - 18 || fall >= board[2] + 18));
    }));
    return clear ? first.cup : -1;
  }
  function growRoll(m, rows, cups, spare) {
    for (;;) {
      const x = m.int(60, 260);
      const boards = [];
      let from = x;
      let ways = 0;
      for (let row = 0; row < rows; row += 1) {
        const right = from < 90 ? true : from > 230 ? false : m.rand() < 0.5;
        ways += right ? 1 : -1;
        const long = m.int(96, 150);
        const back = m.int(26, 44); // how far the board goes on behind the ball
        const [a, b] = right ? [from - back, from - back + long] : [from + back - long, from + back];
        const y = ROLL.first + row * ROLL.gap;
        if (a < 10 || b > 310) break;
        boards.push(right ? [a, y, b, y + ROLL.drop] : [a, y + ROLL.drop, b, y]);
        from = right ? b + 15 : a - 15;
      }
      if (boards.length < rows || (rows > 2 && Math.abs(ways) === rows)) continue;
      if (spare) {
        // One it never touches, in the row of another one.
        const row = m.int(1, rows - 1);
        const y = ROLL.first + row * ROLL.gap;
        const long = m.int(56, 84);
        const a = m.int(8, 312 - long);
        const beside = boards[row];
        if (a < beside[2] + 26 && a + long > beside[0] - 26) continue;
        boards.push(m.rand() < 0.5 ? [a, y, a + long, y + ROLL.drop - 6] : [a, y + ROLL.drop - 6, a + long, y]);
      }
      const cup = sureCup(boards, cups, x);
      const way = rollWay(boards, cups, x, 15);
      // Not simply the cup below the ball, and every board of the row of them is used.
      if (cup < 0 || way.met.length !== rows || Math.abs(cupX(cup, cups) - x) < 160 / cups) continue;
      return { x, boards, cup };
    }
  }
  const rollLine = (color) => `最後掉進${tint(color)}的杯子。`;
  function makeRoll(m, level, teach) {
    const cups = teach ? 2 : level.cards;
    const rows = teach ? 2 : level.id === 3 ? 4 : 3;
    const { x, boards, cup } = growRoll(m, rows, cups, level.id === 3 && !teach);
    const colors = m.shuffle(TINTS).slice(0, cups);
    // The cards stand as the cups do.
    return { type: "roll", key: "roll", x, boards, rows, colors, options: colors.map((color) => ({ k: "beaker", color })), right: String(cup), note: `roll:${colors[cup]}` };
  }

  // ---------- 誰拍的照片 ----------
  const THINGS = { car: "車子", duck: "玩具鴨", plane: "飛機", turtle: "烏龜" };
  const THING_NAMES = Object.keys(THINGS);
  // Seen from above, a quarter is 90 degrees clockwise: 0 the front looks right, 1 down, 2 left, 3 up. The places round
  // it: 0 on the right, 1 below, 2 on the left, 3 above. What one who stands at a place sees:
  const VIEWS = ["front", "sideL", "back", "sideR"];
  // Who stands at the side has the front on the left or on the right hand: with the front to the right, seen from
  // below it looks right (sideR), seen from above (the head turned round) left.
  const viewFrom = (turn, place) => [ "front", "sideR", "back", "sideL" ][(place - turn + 4) % 4];
  const partOf = { front: "前面", back: "後面", sideL: "旁邊", sideR: "旁邊" };
  const photoLine = (view) => `照片拍到的是${partOf[view]}。`;
  const standLine = (who, view) => `${WHO[who]}站在${partOf[view]}，是牠拍的。`;
  const sameSide = (who) => `從${WHO[who]}那邊看，才會一樣。`;
  function makePhoto(m, level, teach) {
    const hard = level.id === 3 && !teach;
    const { row: thing, name } = teach ? { row: "car", name: "photo:car" } : pickOne(m, THING_NAMES, (row) => `photo:${row}`);
    const turn = teach ? 0 : hard ? m.int(0, 3) : m.shuffle([0, 2])[0];
    const all = [0, 1, 2, 3].map((place) => ({ place, view: viewFrom(turn, place) }));
    const front = all.find((one) => one.view === "front");
    const back = all.find((one) => one.view === "back");
    const sides = all.filter((one) => /side/.test(one.view));
    const places = teach ? [front, back] : hard ? all : [front, back, m.shuffle(sides)[0]];
    const who = m.shuffle(WHO_NAMES);
    const spots = places.map((one, i) => Object.assign({ who: who[i] }, one));
    // At 困難 mostly from a side: there the way it looks decides.
    const asked = teach ? spots[0] : hard && m.rand() < 0.6 ? m.shuffle(spots.filter((one) => /side/.test(one.view)))[0] : m.shuffle(spots)[0];
    const step = { type: "photo", key: "photo", thing, turn, spots, view: asked.view, it: asked.who, note: name };
    return choose(m, step, logic.pic(asked.who), spots.filter((one) => one !== asked).map((one) => logic.pic(one.who)));
  }

  // ---------- 都會走到 ----------
  const PAIRS = [["dog", "cat"], ["rabbit", "bear"], ["cat", "rabbit"], ["bear", "dog"]];
  const meetAsk = ([a, b]) => `照箭頭走，哪一格${WHO[a]}和${WHO[b]}都會走到？`;
  const meetLine = ([a, b]) => `${WHO[a]}和${WHO[b]}都會走到這裡。`;
  const MARKS = ["circle", "square", "triangle", "star", "heart", "moon"];
  function makeMeet(m, level, teach) {
    const size = level.id === 3 && !teach ? 4 : 3;
    const pair = teach ? PAIRS[0] : m.shuffle(PAIRS)[0];
    // 困難: only four forms in four colours, so that both have to be looked at.
    const forms = m.shuffle(MARKS).slice(0, size === 4 ? 4 : 6);
    const cells = m.shuffle(forms.flatMap((shape) => TINTS.map((color) => ({ k: "mark", shape, color })))).slice(0, size * size);
    const [row, col] = [m.int(0, size - 1), m.int(0, size - 1)];
    // From the left or the right, from above or below.
    const side = teach ? "left" : m.shuffle(["left", "right"])[0];
    const end = teach ? "top" : m.shuffle(["top", "bottom"])[0];
    const at = (r, c) => cells[r * size + c];
    const inRow = m.shuffle(Array.from({ length: size }, (_, i) => i).filter((i) => i !== col)).map((c) => at(row, c));
    const inCol = m.shuffle(Array.from({ length: size }, (_, i) => i).filter((i) => i !== row)).map((r) => at(r, col));
    const step = { type: "meet", key: "meet", size, pair, cells, row, col, side, end, note: `meet:${at(row, col).shape}` };
    return choose(m, step, at(row, col), [inRow[0], inCol[0], m.rand() < 0.5 ? inRow[1] : inCol[1]].slice(0, (teach ? 2 : level.cards) - 1));
  }

  // ---------- 猜數字 ----------
  const TOP = { 1: 10, 2: 10, 3: 20 };
  const overLine = (n) => `比${zh(n)}大，`;
  const underLine = (n) => `比${zh(n)}小，`;
  const notLine = (n) => `不是${zh(n)}，`;
  const isLine = (n) => `答案是${zh(n)}。`;
  const CLUES = { 2: [], 3: [] };
  [2, 3].forEach((id) => {
    for (let low = id === 3 ? 6 : 1; low + 2 <= TOP[id]; low += 1) {
      for (let gap = id === 3 ? 3 : 2; gap <= (id === 3 ? 4 : 3) && low + gap <= TOP[id]; gap += 1) {
        const inside = Array.from({ length: gap - 1 }, (_, i) => low + 1 + i);
        inside.forEach((n) => CLUES[id].push({ low, high: low + gap, not: inside.filter((one) => one !== n), n }));
      }
    }
  });
  function makeClue(m, level, teach) {
    const { row, name } = teach ? { row: CLUES[2][3], name: "clue:easy" } : pickOne(m, CLUES[level.id === 3 ? 3 : 2], (one) => `clue:${one.n}`);
    const pool = teach ? [row] : CLUES[level.id === 3 ? 3 : 2].filter((one) => one.n === row.n);
    const it = pool[m.int(0, pool.length - 1)];
    const { low, high, not, n } = it;
    // Those that forget one of the clues; also the two numbers that were said.
    const near = m.shuffle(not).concat(m.shuffle([low, high]), m.shuffle([low - 1, high + 1])).filter((one) => one >= 1 && one <= TOP[level.id]);
    return { type: "clue", key: "clue", top: teach ? 10 : TOP[level.id], low, high, not, n, note: name, right: String(n), cards: cardsOf(m, n, near, teach ? 2 : level.cards) };
  }

  // ---------- 數字機器 ----------
  // What it can do. Two numbers show which one it is: no two of these make the same out of both.
  const RULES = {
    more1: [(n) => n + 1, "放進去的數字，都會多一。", "+1"], more2: [(n) => n + 2, "放進去的數字，都會多二。", "+2"], more3: [(n) => n + 3, "放進去的數字，都會多三。", "+3"],
    more5: [(n) => n + 5, "放進去的數字，都會多五。", "+5"], more10: [(n) => n + 10, "放進去的數字，都會多十。", "+10"],
    less1: [(n) => n - 1, "放進去的數字，都會少一。", "−1"], less2: [(n) => n - 2, "放進去的數字，都會少二。", "−2"], less3: [(n) => n - 3, "放進去的數字，都會少三。", "−3"],
    twice: [(n) => n * 2, "放進去的數字，都會變兩倍。", "×2"],
  };
  const RULES_OF = { 2: ["more1", "more2", "less1"], 3: ["more3", "more5", "more10", "less2", "less3", "twice"] };
  const intoLine = (n) => `${zh(n)}放進去，`;
  const outLine = (n) => `變成${zh(n)}。`;
  const whatLine = (n) => `${zh(n)}放進去，會變成幾？`;
  const millTop = 10;
  function makeMill(m, level, teach) {
    const { row: rule, name } = teach ? { row: "more1", name: "mill:more1" } : pickOne(m, RULES_OF[level.id === 3 ? 3 : 2], (row) => `mill:${row}`);
    const [does] = RULES[rule];
    const can = Array.from({ length: rule === "twice" ? 6 : millTop }, (_, i) => i + 1).filter((n) => does(n) >= 1 && does(n) <= 20 && (level.id === 3 || does(n) <= 10));
    const [a, b, c] = m.shuffle(can);
    const n = does(c);
    const [first] = m.shuffle([a, b]);
    // Who takes the number itself, one of those that came out, or the other way round.
    const near = m.shuffle([c, does(first), n + 1, n - 1, 2 * c - n]).filter((one) => one >= 1 && one <= 20);
    return { type: "mill", key: "mill", rule, rows: [[a, does(a)], [b, does(b)]], c, n, note: name, right: String(n), cards: cardsOf(m, n, near, teach ? 2 : level.cards) };
  }

  // ---------- 兩個圈圈 ----------
  const FORMS = { circle: "圓形", square: "正方形", triangle: "三角形", star: "星星" };
  const FORM_NAMES = Object.keys(FORMS);
  const hoopColor = (color) => `${tint(color)}的，都要放這一圈。`;
  const hoopForm = (shape) => `${FORMS[shape]}，都要放那一圈。`;
  const hoopAsk = (color, shape) => `${tint(color)}的${FORMS[shape]}放哪裡？`;
  const isColor = (color, yes) => `${yes ? "是" : "不是"}${tint(color)}。`;
  const isForm = (shape, yes) => `${yes ? "是" : "不是"}${FORMS[shape]}。`;
  // The places, as they stand in the picture: in the first hoop alone, in both, in the second one alone, outside.
  const ZONES = ["first", "both", "second", "none"];
  const zoneOf = (one, color, shape) => (one.color === color ? (one.shape === shape ? "both" : "first") : one.shape === shape ? "second" : "none");
  function makeHoops(m, level, teach) {
    const color = teach ? "red" : m.shuffle(TINTS)[0];
    const shape = teach ? "star" : m.shuffle(FORM_NAMES)[0];
    const { row: zone, name } = teach ? { row: "both", name: "hoops:both" } : pickOne(m, ZONES, (row) => `hoops:${row}`);
    const others = (list, not) => m.shuffle(list.filter((one) => one !== not));
    const [c1, c2] = others(TINTS, color);
    const [s1, s2] = others(FORM_NAMES, shape);
    const it = { color: zone === "both" || zone === "first" ? color : m.shuffle([c1, c2])[0], shape: zone === "both" || zone === "second" ? shape : m.shuffle([s1, s2])[0] };
    // Two in each hoop already; the middle is empty, so that nobody just puts it with those alike.
    const inside = { first: [{ color, shape: s1 }, { color, shape: s2 }], second: [{ color: c1, shape }, { color: c2, shape }] };
    const zones = teach ? ["both", "none"] : ZONES;
    return { type: "hoops", key: "hoops", color, shape, it, inside, zone, options: zones.map((one) => ({ k: "zone", zone: one })), right: String(zones.indexOf(zone)), note: name };
  }

  // ---------- 圖案是幾 ----------
  const SIGNS = { star: "星星", moon: "月亮", heart: "愛心" };
  const SIGN_NAMES = Object.keys(SIGNS);
  const WORTHS = { twice: [2, 5], sum: 10 };
  const twiceLine = (a, n) => `兩個${SIGNS[a]}合起來是${zh(2 * n)}。`;
  const plusLine = (a, b, n) => `${SIGNS[a]}加${SIGNS[b]}是${zh(n)}。`;
  const worthAsk = (a) => `${SIGNS[a]}是幾？`;
  const makesLine = (a, b) => `${zh(a)}加${zh(b)}是${zh(a + b)}。`; // recorded for js/math-sums.js
  const worthLine = (a, n) => `${SIGNS[a]}是${zh(n)}。`;
  function makeWorth(m, level, teach) {
    const [a, b, c] = m.shuffle(SIGN_NAMES);
    for (;;) {
      const va = teach ? 2 : m.int(...WORTHS.twice);
      const vb = m.int(1, 7);
      const vc = m.int(1, 7);
      const three = !teach && m.rand() < 0.35;
      if (vb === va || va + vb > WORTHS.sum || (three && (vc === vb || vc === va || vb + vc > WORTHS.sum))) continue;
      const rows = [{ a, b: a, n: 2 * va }, { a, b, n: va + vb }].concat(three ? { a: b, b: c, n: vb + vc } : []);
      const values = Object.assign({ [a]: va, [b]: vb }, three ? { [c]: vc } : {});
      const it = three ? c : b;
      const n = values[it];
      // Who takes a number that was said, or the one of another picture.
      const near = m.shuffle([va, rows[rows.length - 1].n, three ? vb : 2 * va, n + 1, n - 1]).filter((one) => one >= 1);
      return { type: "worth", key: "worth", rows, values, it, n, note: `worth:${it}${three ? "-3" : ""}`, right: String(n), cards: cardsOf(m, n, near, teach ? 2 : level.cards) };
    }
  }

  // ---------- 數字表 ----------
  // Three by three out of the table with ten in a row: from is its number above on the left.
  const cellNo = (from, r, c) => from + r * 10 + c;
  const gridLine = (n) => `所以是${zh(n)}。`;
  function makeGrid(m, level, teach) {
    for (;;) {
      const from = teach ? 12 : 10 * m.int(0, 7) + m.int(1, 8);
      const [r, c] = teach ? [1, 1] : [m.int(0, 2), m.int(0, 2)];
      const n = cellNo(from, r, c);
      // What is to be seen: three or four numbers, none right beside the question mark, one of them two steps away.
      const free = m.shuffle([0, 1, 2].flatMap((y) => [0, 1, 2].map((x) => [y, x])).filter(([y, x]) => Math.abs(y - r) + Math.abs(x - c) > 1));
      const seen = teach ? [[0, 0], [0, 1], [0, 2], [1, 0], [2, 2]] : free.slice(0, m.int(3, 4));
      const start = seen.map((one) => [Math.abs(one[0] - r) + Math.abs(one[1] - c), one]).sort((p, q) => p[0] - q[0])[0];
      if (!teach && start[0] !== 2) continue;
      const shown = seen.map(([y, x]) => cellNo(from, y, x));
      // One step too few or too many, to the side or down; the digits changed round.
      const turned = Number(String(n).split("").reverse().join(""));
      const near = m.shuffle([n + 10, n - 10, n + 1, n - 1]).concat(turned).filter((one) => one >= 1 && one <= 100 && one !== n && !shown.includes(one));
      if (n < 11 || n > 99 || near.length < 3) continue;
      return { type: "grid", key: "grid", from, r, c, seen, start: start[1], n, note: `grid:${Math.floor(n / 10)}`, right: String(n), cards: cardsOf(m, n, near, teach ? 2 : level.cards) };
    }
  }
  // From the nearest number that is there: first across, then up or down.
  function gridWay(step) {
    const [y, x] = step.start;
    const across = Array.from({ length: Math.abs(step.c - x) }, () => (step.c > x ? "right" : "left"));
    const along = Array.from({ length: Math.abs(step.r - y) }, () => (step.r > y ? "down" : "up"));
    return across.concat(along);
  }
  const WAY_LINES = { right: LINES.gridRight, left: LINES.gridLeft, down: LINES.gridDown, up: LINES.gridUp };

  // ---------- all kinds ----------
  const MAKERS = { roll: makeRoll, photo: makePhoto, meet: makeMeet, clue: makeClue, mill: makeMill, hoops: makeHoops, worth: makeWorth, grid: makeGrid };
  function make(key, m, level, teach, which) {
    if (!MAKERS[key]) return base.make(key, m, level, teach, which);
    const step = MAKERS[key](m, level, teach);
    if (teach) step.teach = true;
    return step;
  }
  function ask(step) {
    switch (step.key) {
      case "roll": return [LINES.rollAsk];
      case "photo": return [LINES.photoAsk];
      case "meet": return [meetAsk(step.pair)];
      case "clue": return [overLine(step.low), underLine(step.high)].concat(step.not.map(notLine), LINES.clueAsk);
      case "mill": return step.rows.flatMap(([a, b]) => [intoLine(a), outLine(b)]).concat(whatLine(step.c));
      case "hoops": return [hoopColor(step.color), hoopForm(step.shape), hoopAsk(step.it.color, step.it.shape)];
      case "worth": return step.rows.map((row, i) => (i ? plusLine(row.a, row.b, row.n) : twiceLine(row.a, row.n / 2))).concat(worthAsk(step.it));
      case "grid": return [LINES.gridRule, LINES.gridAsk];
      default: return base.ask(step);
    }
  }
  // Which part of the picture each part of the question is about (the data-say of js/math-wide-art.js).
  function sayParts(step) {
    if (step.key === "clue") return ["over", "under"].concat(step.not.map((n) => `not${n}`), "ask");
    if (step.key === "mill") return ["in0", "out0", "in1", "out1", "in2"];
    if (step.key === "hoops") return ["first", "second", "it"];
    if (step.key === "worth") return step.rows.map((_, i) => `row${i}`).concat("ask");
    if (step.key === "grid") return ["", "ask"];
    return [];
  }
  function askText(step) {
    if (step.key === "roll") return "會掉進哪一個杯子？";
    if (step.key === "meet") return "哪一格兩隻都會走到？";
    if (step.key === "clue") return LINES.clueAsk;
    if (step.key === "mill") return `${step.c} 放進去，變成幾？`;
    return MAKERS[step.key] ? ask(step).slice(-1)[0] : base.askText(step);
  }
  const prompt = ask;
  function answer(step) {
    switch (step.key) {
      case "roll": return [rollLine(step.colors[Number(step.right)])];
      case "photo": return [photoLine(step.view), step.spots.filter((one) => partOf[one.view] === partOf[step.view]).length > 1 ? sameSide(step.it) : standLine(step.it, step.view)];
      case "meet": return [meetLine(step.pair)];
      case "clue": return [isLine(step.n)];
      case "mill": return [RULES[step.rule][1], gridLine(step.n)];
      case "hoops": return [step.zone === "both" ? LINES.hoopBoth : step.zone === "none" ? LINES.hoopNone : step.zone === "second" ? LINES.hoopOther : LINES.hoopOne];
      case "worth": return [worthLine(step.it, step.n)];
      case "grid": return [gridLine(step.n)];
      default: return base.answer(step);
    }
  }
  const miss = (step) => (MAKERS[step.key] ? [step.cards ? countAgain : lookAgain].concat(ask(step)) : base.miss(step));
  // What is said on the way of the explanation.
  function show(step) {
    if (step.key === "clue") return ask(step).slice(0, -1);
    if (step.key === "hoops") return [isColor(step.color, step.it.color === step.color), isForm(step.shape, step.it.shape === step.shape)];
    if (step.key === "worth") return step.rows.flatMap(({ a, b }, i) => [makesLine(step.values[a], step.values[b])].concat(i < step.rows.length - 1 ? worthLine(b, step.values[b]) : []));
    if (step.key === "grid") return gridWay(step).map((way) => WAY_LINES[way]);
    return MAKERS[step.key] ? [] : base.show(step);
  }

  function lines() {
    const out = base.lines().concat(Object.values(LINES));
    TINTS.forEach((color) => {
      out.push(rollLine(color), hoopColor(color), isColor(color, true), isColor(color, false));
      FORM_NAMES.forEach((shape) => out.push(hoopAsk(color, shape)));
    });
    FORM_NAMES.forEach((shape) => out.push(hoopForm(shape), isForm(shape, true), isForm(shape, false)));
    VIEWS.forEach((view) => { out.push(photoLine(view)); WHO_NAMES.forEach((who) => out.push(standLine(who, view))); });
    WHO_NAMES.forEach((who) => out.push(sameSide(who)));
    PAIRS.forEach((pair) => out.push(meetAsk(pair), meetLine(pair)));
    [2, 3].forEach((id) => CLUES[id].forEach((one) => out.push(overLine(one.low), underLine(one.high), isLine(one.n), ...one.not.map(notLine))));
    Object.values(RULES).forEach(([, said]) => out.push(said));
    for (let n = 1; n <= millTop; n += 1) out.push(intoLine(n), whatLine(n));
    for (let n = 1; n <= 20; n += 1) out.push(outLine(n));
    for (let n = 1; n <= 99; n += 1) out.push(gridLine(n));
    SIGN_NAMES.forEach((a) => {
      out.push(worthAsk(a));
      for (let n = WORTHS.twice[0]; n <= WORTHS.twice[1]; n += 1) out.push(twiceLine(a, n));
      for (let n = 1; n <= 7; n += 1) out.push(worthLine(a, n));
      for (let n = 1; n <= 7; n += 1) for (let k = 1; k <= 7 && n + k <= WORTHS.sum; k += 1) out.push(makesLine(n, k));
      SIGN_NAMES.forEach((b) => { if (a !== b) for (let n = 3; n <= WORTHS.sum; n += 1) out.push(plusLine(a, b, n)); });
    });
    return Array.from(new Set(out));
  }
  const pics = () => Array.from(new Set(base.pics().concat(WHO_NAMES)));

  return Object.assign({}, base, {
    WIDE: IDEAS, IDEAS: base.IDEAS.concat(IDEAS), KEYS: base.KEYS.concat(KEYS), WIDE_KEYS: KEYS, WIDE_LINES: LINES,
    ROLL, BALL, SLOW, QUICK, cupX, cupTop, rollWay, sureCup, PHOTO_THINGS: THING_NAMES, viewFrom, MEET_PAIRS: PAIRS, CLUE_ROWS: CLUES, MILL_RULES: RULES, MILL_OF: RULES_OF,
    HOOP_FORMS: FORMS, ZONES, zoneOf, SIGNS, cellNo, gridWay, sayParts,
    make, ask, askText, prompt, answer, miss, show, lines, pics,
  });
});
