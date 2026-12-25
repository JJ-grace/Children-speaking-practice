(function (root, factory) {
  const api = factory(typeof require === "function" ? require("./logic.js") : root.BOBO.logic);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.logicHard = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base) {
  // Harder logic questions (TY, 2026-12-24: 「數學邏輯要增加更難的」題型). They only come at 中等 and
  // 困難 (from), so 簡單 stays as it was:
  //   view    從上面看: the pile seen from above
  //   fill    還缺幾塊: how many more blocks fill the box
  //   over    疊起來: two clear sheets laid on each other
  //   fold    剪紙: folded paper with holes, opened
  //   grow    會變的: a row that grows or shrinks; at 困難 also shape and colour that take turns apart
  //   weigh   翹翹板: who is the heaviest (or lightest)
  //   line    排隊: clues about who stands before whom
  //   sudo    都不一樣: no two alike in a row or a column
  // At 困難 轉一轉 can also have the piece turned over among its cards, and 缺一塊 a table where
  // every row and column has each shape and each colour once.
  // Every question is asked at once and in one short line (TY: 小朋友會沒耐心); the first time a kind
  // comes it is shown instead.
  // This module is js/logic.js with these kinds added: the same functions, more keys.
  const { choose, same, shape, pic, piece, settle, turned, flipped, PATTERN_PICS, SHAPES, COLORS } = base;
  const IDEAS = [
    { key: "view", name: "上面看", deck: "shape", from: 2 },
    { key: "fill", name: "缺幾塊", deck: "shape", from: 2 },
    { key: "over", name: "疊起來", deck: "shape", from: 2 },
    { key: "fold", name: "剪紙", deck: "shape", from: 3 },
    { key: "grow", name: "會變的", deck: "reason", from: 2 },
    { key: "weigh", name: "翹翹板", deck: "reason", from: 2 },
    { key: "line", name: "排隊", deck: "reason", from: 2 },
    { key: "sudo", name: "都不同", deck: "reason", from: 2 },
  ];
  const KEYS = IDEAS.map((idea) => idea.key);
  const ZH = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
  const zhOf = (n) => (n === 2 ? "兩" : ZH[n]);

  const LINES = {
    viewShow: "你看，從上面看，是這個樣子。",
    viewAsk: "小鳥往下看，會看到哪一個？",
    viewRight: "從上面看，就是這樣！",
    fillShow: "你看，盒子裡還缺一塊。",
    fillAsk: "還要放幾塊，盒子才會滿？",
    overShow: "你看，疊在一起會變成這樣。",
    overAsk: "兩張疊在一起，會變成哪一個？",
    overAsk3: "三張疊在一起，會變成哪一個？",
    overRight: "疊起來就是這樣！",
    foldShow: "你看，剪一個洞，打開有兩個。",
    foldAsk: "紙剪了洞，打開來是哪一個？",
    foldTwice: "紙對折，再對折，剪一個洞，打開來是哪一個？",
    foldFour: "打開兩次，一個洞變四個！",
    foldRight: "打開來，兩邊一樣！",
    growShow: "你看，每次多一個。",
    more1: "每次多一個。",
    more2: "每次多兩個。",
    less1: "每次少一個。",
    less2: "每次少兩個。",
    twoTurns: "形狀在輪流，顏色也在輪流。",
    weighShow: "你看，重的會往下。",
    heavyAsk: "誰最重？",
    lightAsk: "誰最輕？",
    secondAsk: "誰第二重？",
    secondRight: "它第二重！",
    heavyRight: "它最重！",
    lightRight: "它最輕！",
    isLight: "它翹起來了，比較輕喔。",
    isHeavy: "它往下了，比較重喔。",
    lineRight: "排好了！",
    // TY's words, 2026-12-25: 「圖案數獨的說明 要用橫的這排圖案不能重複出現」.
    sudoRow: "橫的這排，圖案不能重複出現。",
    sudoCol: "直的這排，圖案不能重複出現。",
    sudoShow: "橫的這排，圖案不能重複出現。直的這排，圖案也不能重複出現。",
    sudoAsk: "橫的這排，圖案不能重複出現。直的這排，圖案也不能重複出現。問號要放哪一個？",
    // On the screen, and after a wrong tap.
    sudoShort: "問號要放哪一個？",
    turnedOver: "這一個翻過來了，不是用轉的。",
    twoAsk: "每一排的形狀和顏色都不一樣，問號要放哪一個？",
    // 缺一塊 with two rules, said while the row and the column of the gap light up.
    rowTwo: "橫的都不一樣。",
    colTwo: "直的也都不一樣。",
  };
  const missingLine = (n) => `還缺${zhOf(n)}塊。`;
  const glow = base.LINES.glow;

  // 都不一樣 is explained with the names of the pictures, one step at a time (TY, 2026-12-25: 「圖案數獨的說明
  // 還是很不清楚」): what the row has already, what the column has already, and the one that is left.
  // Whole sentences, each one recorded, never glued together.
  const PIC_LIST = base.PATTERN_PICS;
  const inOrder = (names) => names.slice().sort((a, b) => PIC_LIST.indexOf(a) - PIC_LIST.indexOf(b));
  const hasLine = (side, names) => `${side === "row" ? "橫的" : "直的"}這排，已經有${inOrder(names).map((name) => base.PIC_NAMES[name]).join("和")}。`;
  const leftLine = (name) => `只剩下${base.PIC_NAMES[name]}，所以放${base.PIC_NAMES[name]}。`;
  // The pictures in the row (or the column) of the gap.
  const beside = (step, side) => step.cells.filter((cell, i) => cell && i !== step.at && (side === "row" ? Math.floor(i / step.size) === Math.floor(step.at / step.size) : i % step.size === step.at % step.size)).map((cell) => cell.pic);
  // A card that was tapped and cannot be it: the row or the column that has the same one already.
  function clash(step, value) {
    if (step.key !== "sudo" || String(value) === step.right || !step.options[Number(value)]) return null;
    const { pic: name } = step.options[Number(value)];
    const side = beside(step, "row").includes(name) ? "row" : "col";
    return { side, pick: Number(value), line: side === "row" ? LINES.sudoRow : LINES.sudoCol };
  }
  const lookAgain = base.LINES.lookAgain;
  const sum = (heights) => heights.reduce((all, row) => all + row.reduce((a, b) => a + b, 0), 0);

  // ---------- 從上面看 ----------
  // A top view is the height of every floor square, drawn with the colour of the block on top
  // (every layer has its own colour), the corner still at the back.
  const top = (tops) => ({ k: "top", tops });
  const foot = (heights) => heights.map((row) => row.map((h) => (h ? 1 : 0)));
  function viewCards(m, heights, level) {
    const out = [];
    const add = (tops) => { if (!same(tops, heights) && sum(tops) && !out.some((one) => same(one, tops))) out.push(tops); };
    const nx = heights.length;
    const ny = heights[0].length;
    const change = (kind) => {
      const next = heights.map((row) => row.slice());
      const x = m.int(0, nx - 1);
      const y = m.int(0, ny - 1);
      if (kind === "foot") next[x][y] = next[x][y] ? 0 : 1;
      else if (next[x][y]) next[x][y] = 1 + ((next[x][y] - 1 + m.int(1, 2)) % 3);
      return next;
    };
    // 中等: another floor plan each. 困難: the same floor plan every time, only the tops differ.
    for (let i = 0; out.length < level.cards - 1 && i < 200; i += 1) {
      const next = change(level.id === 3 && (out.length < 3 && i < 120) ? "top" : "foot");
      if (level.id === 3 || !out.concat([heights]).some((one) => same(foot(one), foot(next)))) add(next);
    }
    return out;
  }
  function makeView(m, level, teach) {
    const fits = (pile) => {
      const high = Math.max(...pile.heights.map((row) => Math.max(...row)));
      if (teach) return pile.n === 4 && high === 2;
      return high >= 2 && (level.id === 3 ? pile.n >= 7 && pile.heights.length * pile.heights[0].length === 6 : pile.n >= 3 && pile.n <= 7);
    };
    const pile = m.shuffle(base.piles().filter(fits))[0];
    const use = teach ? { id: 2, cards: 2 } : level;
    return choose(m, { type: "view", key: "view", heights: pile.heights }, top(pile.heights), viewCards(m, pile.heights, use).map(top));
  }

  // ---------- 還缺幾塊 ----------
  const BOXES = { 2: [[2, 2, 2]], 3: [[3, 2, 2], [2, 3, 2], [2, 2, 3]] };
  function makeFill(m, level, teach) {
    if (teach) return { type: "fill", key: "fill", heights: [[2, 2], [2, 1]], high: 2, n: 1 };
    const boxes = [];
    BOXES[level.id === 3 ? 3 : 2].forEach(([nx, ny, high]) => base.piles().forEach(({ heights, n }) => {
      if (heights.length !== nx || heights[0].length !== ny || heights.some((row) => row.some((h) => h > high))) return;
      const missing = nx * ny * high - n;
      if (level.id === 3 ? missing >= 5 && missing <= 8 : missing >= 1 && missing <= 4) boxes.push({ heights, high, n: missing });
    }));
    // Every answer comes up as often.
    const n = m.shuffle(Array.from(new Set(boxes.map((box) => box.n))))[0];
    return Object.assign({ type: "fill", key: "fill" }, m.shuffle(boxes.filter((box) => box.n === n))[0]);
  }

  // ---------- 兩張疊起來 ----------
  // Sheets of 3 × 3 squares, cells as [x, y, colour], always in reading order.
  const sheet = (cells) => ({ k: "sheet", cells: cells.slice().sort((a, b) => a[1] - b[1] || a[0] - b[0]) });
  function makeOver(m, level, teach) {
    if (level.id === 3 && !teach) return makeOver3(m);
    const each = 2;
    const [one, two] = m.shuffle(COLORS);
    const spots = m.shuffle(Array.from({ length: 9 }, (_, i) => [i % 3, Math.floor(i / 3)]));
    const a = spots.slice(0, each).map(([x, y]) => [x, y, one]);
    const b = spots.slice(each, each * 2).map(([x, y]) => [x, y, two]);
    const free = spots.slice(each * 2);
    const all = a.concat(b);
    // One square gone, one square in another place, two squares with their colours swapped.
    const others = m.shuffle([
      all.slice(1),
      all.slice(0, -1).concat([[free[0][0], free[0][1], two]]),
      all.map(([x, y, color], i) => [x, y, i === 0 ? two : i === each ? one : color]),
    ]);
    return choose(m, { type: "over", key: "over", sheets: [sheet(a), sheet(b)] }, sheet(all), others.slice(0, (teach ? 2 : level.cards) - 1).map(sheet));
  }

  // 困難: three sheets, two or three squares each, never one over another.
  function makeOver3(m) {
    const colors = m.shuffle(COLORS).slice(0, 3);
    const spots = m.shuffle(Array.from({ length: 9 }, (_, i) => [i % 3, Math.floor(i / 3)]));
    const sizes = m.shuffle([2, 2, 3]);
    const sheets = sizes.map((n, i) => spots.splice(0, n).map(([x, y]) => [x, y, colors[i]]));
    const all = m.shuffle(sheets.flat());
    const swap = all.findIndex((cell) => cell[2] !== all[0][2]);
    const others = [
      all.slice(1),
      all.slice(0, -1).concat([[spots[0][0], spots[0][1], all[6][2]]]),
      all.map(([x, y, color], i) => [x, y, i === 0 ? all[swap][2] : i === swap ? all[0][2] : color]),
    ];
    return choose(m, { type: "over", key: "over", sheets: sheets.map(sheet) }, sheet(all), others.map(sheet));
  }

  // ---------- 對折剪洞 ----------
  // The paper has 4 × 4 places. The left half is folded onto the right one and the holes are cut
  // there (x 2 or 3), so opened there is one more at 3 − x, as high.
  const paper = (holes, twice) => Object.assign({ k: "paper", holes: holes.slice().sort((a, b) => a[1] - b[1] || a[0] - b[0]) }, twice ? { twice: true } : {});
  function makeFold(m, level, teach) {
    if (!teach && m.rand() < 0.6) return makeTwice(m);
    const count = teach ? 1 : 2;
    // Two holes are never each other's picture upside down (0 with 3, 1 with 2).
    const ys = m.shuffle([[0, 1], [0, 2], [1, 3], [2, 3]])[0].slice(0, count);
    const holes = ys.map((y) => [m.int(2, 3), y]);
    const right = paper(holes.concat(holes.map(([x, y]) => [3 - x, y])));
    const others = m.shuffle([
      paper(holes.concat(holes.map(([x, y]) => [x - 2, y]))),
      paper(holes.concat(holes.map(([x, y]) => [3 - x, 3 - y]))),
      paper(holes),
    ]);
    return choose(m, { type: "fold", key: "fold", holes }, right, others.slice(0, (teach ? 2 : 4) - 1));
  }

  // Folded twice, to the right and then down: only the quarter at the lower right shows (x and y 2 or
  // 3), and one hole there makes four, each as far from both folds.
  function makeTwice(m) {
    const [x, y] = [m.int(2, 3), m.int(2, 3)];
    const right = paper([[x, y], [3 - x, y], [x, 3 - y], [3 - x, 3 - y]]);
    const others = [
      paper([[x, y], [x - 2, y], [x, y - 2], [x - 2, y - 2]]),
      m.rand() < 0.5 ? paper([[x, y], [3 - x, y], [x, y - 2], [3 - x, y - 2]]) : paper([[x, y], [x - 2, y], [x, 3 - y], [x - 2, 3 - y]]),
      m.rand() < 0.5 ? paper([[x, y], [3 - x, y]]) : paper([[x, y], [3 - x, 3 - y]]),
    ];
    const both = (spec) => paper(spec.holes, true); // with both fold lines
    return choose(m, { type: "fold", key: "fold", holes: [[x, y]], twice: true }, both(right), others.map(both));
  }

  // ---------- 會變的規律 ----------
  // max: the most a pile of this question can have, so that every pile is drawn at one size.
  const bars = (n, color, max) => ({ k: "bars", n, color, max });
  function makeGrow(m, level, teach) {
    const step = { type: "grow", key: "grow" };
    const count = (teach ? 2 : level.cards) - 1;
    if (level.id === 3 && !teach && m.rand() < 0.5) {
      // Shape and colour each repeat, one every two and one every three.
      const shapes = m.shuffle(SHAPES);
      const colors = m.shuffle(COLORS);
      const [a, b] = m.rand() < 0.5 ? [2, 3] : [3, 2];
      const at = m.int(4, 6);
      const row = Array.from({ length: 7 }, (_, i) => shape(shapes[i % a], colors[i % b]));
      const right = row[at];
      const others = [shape(right.shape, colors[(at + 1) % b]), shape(shapes[(at + 1) % a], right.color), shape(shapes[(at + 1) % a], colors[(at + 1) % b])];
      return choose(m, Object.assign(step, { row, at, why: LINES.twoTurns }), right, others.slice(0, count));
    }
    const by = teach ? 1 : level.id === 3 ? m.shuffle([2, -2])[0] : m.shuffle([1, -1])[0];
    const long = teach || Math.abs(by) > 1 ? 4 : 5;
    const reach = Math.abs(by) * (long - 1);
    const low = teach ? 1 : m.int(1, (level.id === 3 ? 8 : 6) - reach);
    const numbers = Array.from({ length: long }, (_, i) => (by > 0 ? low + i * by : low + reach + i * by));
    // At 困難 the gap can be inside the row.
    const at = level.id === 3 && !teach ? m.int(1, long - 1) : long - 1;
    const color = m.shuffle(COLORS)[0];
    const right = numbers[at];
    const max = Math.max(...numbers) + 1;
    const near = m.shuffle([right - 1, right + 1]).concat(m.shuffle([right - 2, right + 2]), right - 3, right + 3).filter((n) => n >= 1 && n <= 10);
    return choose(m, Object.assign(step, { row: numbers.map((n) => bars(n, color, max)), at, why: { 1: LINES.more1, 2: LINES.more2, [-1]: LINES.less1, [-2]: LINES.less2 }[by] }), bars(right, color, max), near.filter((n) => n <= max).slice(0, count).map((n) => bars(n, color, max)));
  }

  // ---------- 翹翹板 ----------
  // Shapes, so nobody knows the answer from real animals. scales: [heavy, light].
  function makeWeigh(m, level, teach) {
    const count = teach ? 2 : level.cards;
    const colors = m.shuffle(COLORS);
    const things = m.shuffle(SHAPES).slice(0, count).map((name, i) => shape(name, colors[i]));
    const scales = things.slice(1).map((thing, i) => ({ heavy: things[i], light: thing, flip: m.rand() < 0.5 }));
    // 困難: mostly the second heaviest, which takes the whole order.
    if (level.id === 3 && !teach && m.rand() < 0.7) return choose(m, { type: "weigh", key: "weigh", scales: m.shuffle(scales), heavy: true, second: true }, things[1], things.filter((_, i) => i !== 1));
    const heavy = teach || level.id === 2 || m.rand() < 0.5;
    return choose(m, { type: "weigh", key: "weigh", scales: m.shuffle(scales), heavy }, things[heavy ? 0 : count - 1], heavy ? things.slice(1) : things.slice(0, -1));
  }

  // ---------- 排隊推理 ----------
  const FRIENDS = { rabbit: "兔子", dog: "小狗", cat: "小貓", bear: "小熊", pig: "小豬" };
  const NAMES = Object.keys(FRIENDS);
  const LINE_ASK = { first: "誰排第一個？", middle: "誰排在中間？", second: "誰排第二個？", third: "誰排第三個？", last: "誰排最後一個？" };
  function clueLine(clue) {
    if (clue.is === "before") return `${FRIENDS[clue.a]}在${FRIENDS[clue.b]}前面。`;
    return `${FRIENDS[clue.a]}排${clue.is === "first" ? "最前面" : "最後面"}。`;
  }
  function orders(names) {
    if (names.length < 2) return [names];
    return names.flatMap((name) => orders(names.filter((other) => other !== name)).map((rest) => [name].concat(rest)));
  }
  function holds(order, clue) {
    if (clue.is === "before") return order.indexOf(clue.a) < order.indexOf(clue.b);
    return order[clue.is === "first" ? 0 : order.length - 1] === clue.a;
  }
  function makeLine(m, level, teach) {
    const count = teach ? 2 : level.cards;
    const order = m.shuffle(NAMES).slice(0, count);
    const every = orders(order);
    const left = (set) => every.filter((one) => set.every((clue) => holds(one, clue)));
    const clues = [];
    order.forEach((a, i) => order.slice(i + 1).forEach((b) => clues.push({ is: "before", a, b })));
    // 困難: only who stands before whom, so the clues have to be put together.
    if (!teach && level.id !== 3) clues.push({ is: "first", a: order[0] }, { is: "last", a: order[count - 1] });
    // As few clues as there are friends less one, every one needed, and only this order fits.
    const sets = [];
    const grow = (set, from) => {
      if (set.length === count - 1) {
        if (left(set).length === 1 && set.every((clue) => count === 2 || left(set.filter((other) => other !== clue)).length > 1)) sets.push(set);
        return;
      }
      for (let i = from; i < clues.length; i += 1) grow(set.concat(clues[i]), i + 1);
    };
    grow([], 0);
    let set = m.shuffle(m.shuffle(sets)[0]);
    // 困難: the clues never come in the order of the queue itself.
    while (level.id === 3 && !teach && set.every((clue, i) => clue.a === order[i])) set = m.shuffle(set);
    // The question is never answered by one clue alone.
    const places = count === 2 ? ["first"] : count === 3 ? ["first", "middle", "last"] : level.id === 3 && m.rand() < 0.7 ? ["", "second", "third", ""] : ["first", "second", "third", "last"];
    const ask = m.shuffle(places.filter((place) => place && !set.some((clue) => clue.is === place)))[0];
    const at = places.indexOf(ask);
    return choose(m, { type: "line", key: "line", clues: set, ask, order }, pic(order[at]), order.filter((_, i) => i !== at).map((name) => pic(name)));
  }

  // ---------- 橫的直的都不一樣 ----------
  // 中等: 3 × 3, only the one gap. 困難: 4 × 4 where the row alone or the column alone is not enough.
  function makeSudo(m, level, teach) {
    const size = level.id === 3 && !teach ? 4 : 3;
    const names = m.shuffle(PATTERN_PICS).slice(0, size);
    const rows = m.shuffle([0, 1, 2, 3].slice(0, size));
    const cols = m.shuffle([0, 1, 2, 3].slice(0, size));
    const full = rows.flatMap((r) => cols.map((c) => names[(r + c) % size]));
    const at = m.int(0, full.length - 1);
    const R = Math.floor(at / size);
    const C = at % size;
    const hide = new Set();
    if (size === 4) {
      // The row has one or two of the others, the column just the rest of them; three more go anywhere else.
      const others = m.shuffle(names.filter((name) => name !== full[at]));
      const some = others.slice(0, m.int(1, 2));
      others.forEach((name) => hide.add(full.findIndex((one, i) => one === name && (some.includes(name) ? i % size === C : Math.floor(i / size) === R))));
      // The answer itself always stands somewhere, so nobody wonders whether it belongs here.
      const away = m.shuffle(full.map((_, i) => i).filter((i) => Math.floor(i / size) !== R && i % size !== C));
      const keep = away.find((i) => full[i] === full[at]);
      away.filter((i) => i !== keep).slice(0, 3).forEach((i) => hide.add(i));
    }
    const cells = full.map((name, i) => (hide.has(i) && i !== at ? null : pic(name)));
    return choose(m, { type: "sudo", key: "sudo", cells, size, at }, pic(full[at]), names.filter((name) => name !== full[at]).slice(0, (teach ? 2 : level.cards) - 1).map((name) => pic(name)));
  }

  // ---------- 轉一轉 with the piece turned over, 缺一塊 with two rules ----------
  const LEFT_RIGHT = [
    [[0, 0], [0, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]],
    [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3]],
  ];
  function makeMirror(m) {
    const cells = turned(m.shuffle(LEFT_RIGHT)[0], m.int(0, 3));
    const color = m.shuffle(COLORS)[0];
    const turnsOf = (one) => [0, 1, 2, 3].map((q) => piece(turned(one, q), color)).filter((spec, i, all) => all.findIndex((other) => same(other, spec)) === i);
    const quarters = m.shuffle([1, 2, 3].filter((q) => !same(settle(turned(cells, q)), settle(cells))))[0];
    const right = piece(turned(cells, quarters), color);
    // Two cards show it turned over, one is another piece with as many squares.
    const over = m.shuffle(turnsOf(flipped(cells))).slice(0, 2);
    const rest = LEFT_RIGHT.concat([[[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [0, 1], [1, 1], [2, 1], [2, 0]]])
      .filter((one) => one.length === cells.length && ![cells, flipped(cells)].some((mine) => [0, 1, 2, 3].some((q) => same(turned(mine, q), settle(one)))));
    const other = m.shuffle(rest).slice(0, 3 - over.length).map((one) => piece(turned(one, m.int(0, 3)), color));
    const step = choose(m, { type: "turn", key: "turn", piece: piece(cells, color), quarters }, right, over.concat(other));
    step.over = step.options.map((option, i) => (over.some((one) => same(one, option)) ? i : -1)).filter((i) => i >= 0);
    return step;
  }
  function makeTwoRules(m) {
    const size = 3;
    const shapes = m.shuffle(SHAPES).slice(0, size);
    const colors = m.shuffle(COLORS).slice(0, size);
    const cell = (r, c) => shape(shapes[(r + c) % size], colors[(r + 2 * c) % size]);
    const cells = Array.from({ length: size * size }, (_, i) => cell(Math.floor(i / size), i % size));
    const at = m.int(0, cells.length - 1);
    const right = cells[at];
    const shape2 = shapes.find((name) => name !== right.shape);
    const color2 = colors.find((color) => color !== right.color);
    return choose(m, { type: "gap", key: "gap", cells, size, at, two: true }, right, [shape(right.shape, color2), shape(shape2, right.color), shape(shape2, color2)]);
  }

  // ---------- all kinds ----------
  const MAKERS = { view: makeView, fill: makeFill, over: makeOver, fold: makeFold, grow: makeGrow, weigh: makeWeigh, line: makeLine, sudo: makeSudo };
  function make(key, m, level, teach) {
    if (MAKERS[key]) {
      const step = MAKERS[key](m, level, teach);
      if (teach) step.teach = true;
      return step;
    }
    if (level.id === 3 && !teach && key === "turn") return makeMirror(m);
    if (level.id === 3 && !teach && key === "gap" && m.rand() < 0.75) return makeTwoRules(m);
    return base.make(key, m, level, teach);
  }
  const isMine = (step) => Boolean(MAKERS[step.key]);

  function ask(step) {
    if (step.two) return [LINES.twoAsk];
    switch (isMine(step) ? step.key : "") {
      case "view": return [LINES.viewAsk];
      case "fill": return [LINES.fillAsk];
      case "over": return [step.sheets.length > 2 ? LINES.overAsk3 : LINES.overAsk];
      case "fold": return [step.twice ? LINES.foldTwice : LINES.foldAsk];
      case "grow": return [step.at === step.row.length - 1 ? base.LINES.patternNext : base.LINES.patternGap];
      case "weigh": return [step.second ? LINES.secondAsk : step.heavy ? LINES.heavyAsk : LINES.lightAsk];
      case "line": return step.clues.map(clueLine).concat(LINE_ASK[step.ask]);
      case "sudo": return [LINES.sudoAsk];
      default: return base.ask(step);
    }
  }
  const SHOW = { view: LINES.viewShow, fill: LINES.fillShow, over: LINES.overShow, fold: LINES.foldShow, grow: LINES.growShow, weigh: LINES.weighShow, sudo: LINES.sudoShow };
  function prompt(step) {
    if (!isMine(step)) return base.prompt(step);
    if (!step.teach) return ask(step);
    if (step.key === "line") return ask(step).concat(glow);
    return [SHOW[step.key], glow];
  }
  function answer(step) {
    switch (isMine(step) ? step.key : "") {
      case "view": return [LINES.viewRight];
      case "fill": return [missingLine(step.n)];
      case "over": return [LINES.overRight];
      case "fold": return [step.twice ? LINES.foldFour : LINES.foldRight];
      case "grow": return [step.why];
      case "weigh": return step.second ? [LINES.heavyRight, LINES.secondRight] : [step.heavy ? LINES.heavyRight : LINES.lightRight];
      case "line": return [LINES.lineRight];
      case "sudo": return [leftLine(step.options[Number(step.right)].pic)];
      default: return base.answer(step);
    }
  }
  function miss(step, value) {
    const at = Number(value);
    if (step.over && step.over.includes(at)) return [LINES.turnedOver].concat(ask(step));
    if (!isMine(step)) return base.miss(step, value);
    if (step.key === "weigh" && !step.second) return [step.heavy ? LINES.isLight : LINES.isHeavy].concat(ask(step));
    if (step.key === "sudo") return [clash(step, at).line, LINES.sudoShort];
    if (step.key === "fill") return [base.LINES.countAgain].concat(ask(step));
    return (step.key === "line" ? [] : [lookAgain]).concat(ask(step));
  }
  // Why the answer fits: a line for the row of the gap and one for its column, null for none.
  function why(step) {
    if (step.key === "gap") {
      if (step.two) return [LINES.rowTwo, LINES.colTwo];
      const right = step.options[Number(step.right)];
      return [base.rowLine(right), base.colLine(right)];
    }
    if (step.key !== "sudo") return [];
    // The column is only looked at when the row leaves more than one.
    const row = beside(step, "row");
    return [hasLine("row", row), row.length === step.size - 1 ? null : hasLine("col", beside(step, "col"))];
  }
  // The answer is shown: a box is taken apart and the missing blocks are counted.
  function show(step) {
    // Counted while they are put in, one after another.
    if (step.key === "fill") return ZH.slice(1, step.n + 1).concat(missingLine(step.n));
    return base.show(step);
  }

  function lines() {
    const out = base.lines().concat(Object.values(LINES), Object.values(LINE_ASK));
    for (let n = 1; n <= 8; n += 1) out.push(missingLine(n));
    PIC_LIST.forEach((a, i) => {
      out.push(leftLine(a));
      ["row", "col"].forEach((side) => out.push(hasLine(side, [a]), ...PIC_LIST.slice(i + 1).map((b) => hasLine(side, [a, b]))));
    });
    NAMES.forEach((a) => {
      out.push(clueLine({ is: "first", a }), clueLine({ is: "last", a }));
      NAMES.forEach((b) => { if (a !== b) out.push(clueLine({ is: "before", a, b })); });
    });
    return Array.from(new Set(out));
  }

  return Object.assign({}, base, {
    clash, hasLine, leftLine, beside,
    HARD: IDEAS, IDEAS: base.IDEAS.concat(IDEAS), KEYS: base.KEYS.concat(KEYS), HARD_LINES: LINES, LINE_ASK,
    make, ask, prompt, answer, miss, show, why, lines, pics: () => Array.from(new Set(base.pics().concat(NAMES))),
    lineClue: clueLine, orders, holds, flipped, makeMirror, makeTwoRules,
  });
});
