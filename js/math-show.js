(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./logic-hard.js") : root.BOBO.logicHard, inNode ? require("./math-till.js") : root.BOBO.mathTill);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathShow = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (logic, life) {
  // The answers of 學數學 explained by a short animation (TY, 2026-12-24 and 25: 「從上面看的解答
  // 可以用動畫解釋嗎」「這個說明也要動畫」「說明加上動畫」「全部都加動畫」). Each one acts out why it is
  // that answer, on a page of its own after any answer (js/app.js mtExplain), then stays on its last
  // picture until ➡️.
  //
  // movie(step, says, slow) is a list of scenes, one after another:
  //   ms    how long the scene moves, rest: how long it then stands still
  //   at    p (0 to 1) => what changes in the state, drawn at every frame (js/app.js mtMoving)
  //   set   or: what changes in the state, drawn once (CSS moves it)
  //   say   the lines said meanwhile; the next scene waits for both
  //   parts i => what changes when the i-th of these lines starts, so that counting and picture go
  //         together; tight: they are said in one breath
  // says: { answer, show, why, clash } the lines of js/math.js (why: the row, then the column; clash: 都不一樣
  // after a wrong tap, where that picture is already). slow: after a wrong tap, or when it is watched
  // again, it is also counted aloud; after a right answer the same goes by quickly. The state after
  // the last scene is what stays.
  const smooth = (p) => (1 - Math.cos(Math.PI * p)) / 2;
  const fall = (p) => Math.max(0.01, p * p);

  const ZH = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八"];
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const part = (p, n) => Math.floor(p * n + 0.0001);
  const wrongs = (step) => step.options.map((_, i) => i).filter((i) => String(i) !== step.right);
  // state[name] goes from `from` to `to`, one after another: aloud (slow), or quickly.
  function counted(name, from, to, slow, word, each) {
    if (to <= from) return [];
    if (!slow) return [{ ms: (to - from) * (each || 120), at: (p) => ({ [name]: from + part(p, to - from) }) }];
    return [{ set: {}, say: Array.from({ length: to - from }, (_, i) => word(from + i + 1)), parts: (i) => ({ [name]: from + i + 1 }), tight: true }];
  }
  const number = (n) => ZH[n];
  const placeWord = (n) => `第${ZH[n]}個`;

  // ---------- why the other cards are wrong ----------
  const rowOf = (step, i) => Math.floor(i / step.size) === Math.floor(step.at / step.size);
  const colOf = (step, i) => i % step.size === step.at % step.size;
  // The cards that do not fit the row (or the column) of the gap: 都不一樣 and the harder 缺一塊 let
  // nothing come twice; in the other 缺一塊 a row shares its colour (or its number), a column its shape.
  function wrongIn(step, near) {
    const line = step.cells.filter((cell, i) => cell && i !== step.at && near(step, i));
    const fits = (option) => {
      if (step.key === "sudo") return line.every((cell) => !same(cell, option));
      if (step.two) return line.every((cell) => cell.shape !== option.shape && cell.color !== option.color);
      if (near === rowOf) return line.every((cell) => (cell.k === "shape" ? cell.color === option.color : cell.n === option.n));
      return line.every((cell) => (cell.k === "shape" ? cell.shape === option.shape : cell.pic === option.pic));
    };
    return step.options.map((option, i) => (fits(option) ? -1 : i)).filter((i) => i >= 0);
  }
  const together = (a, b) => Array.from(new Set(a.concat(b))).sort();
  // How long the part of 找規律 is that repeats.
  function unitOf(row) {
    let size = 1;
    while (!row.every((one, i) => same(one, row[i % size]))) size += 1;
    return size;
  }
  // 哪個不一樣 with turned pieces: how many quarter turns make each of the three look like the first.
  function turnsBack(step) {
    if (step.options[0].k !== "piece") return null;
    const three = step.options.filter((_, i) => String(i) !== step.right);
    return step.options.map((option) => Math.max(0, [0, 1, 2, 3].findIndex((q) => same(logic.turned(option.cells, q), three[0].cells))));
  }
  // 翹翹板: everything from the heaviest to the lightest.
  function weights(step) {
    const order = [];
    let next = step.scales.map((scale) => scale.heavy).find((thing) => !step.scales.some((scale) => same(scale.light, thing)));
    while (next) {
      const here = next;
      order.push(here);
      const scale = step.scales.find((one) => same(one.heavy, here));
      next = scale && scale.light;
    }
    return order;
  }
  // 猜猜是誰: the cards the first clues leave out.
  const wrongBy = (step, clues) => step.options.map((option, i) => (step.clues.slice(0, clues).some((clue) => logic.outBy(option.pic, clue)) ? i : -1)).filter((i) => i >= 0);
  // 排隊: which place is asked, 1 is behind the bus.
  const placeOf = (step) => step.order.indexOf(step.options[Number(step.right)].pic) + 1;

  // The gap in a table: its row, its column, then what is left goes in.
  const table = (step, says) => [
    { set: { row: false, col: false, out: [], in: false }, ms: 150 },
    { set: { row: true, out: wrongIn(step, rowOf) }, ms: 800, say: says.why.slice(0, 1).filter(Boolean) },
    { set: { row: false, col: true, out: together(wrongIn(step, rowOf), wrongIn(step, colOf)) }, ms: 800, say: says.why.slice(1).filter(Boolean) },
    { set: { col: false, in: true }, ms: 400, say: says.answer },
  ];
  // 都不一樣. The rule first, once. After a wrong tap it is shown on the two that would be alike: the one
  // tapped stands in the gap, and
  // the same one in its row (or column) shines. Then what the row has already, and those cards are
  // out (the tapped one is out from the start); the column too when the row leaves more than one; the one that is left goes in.
  const noTwo = (step, says) => {
    const clash = says.clash;
    const [row, col] = says.why;
    const rowOut = together(wrongIn(step, rowOf), clash ? [clash.pick] : []);
    return [
      { set: { row: false, col: false, out: [], left: false, in: false, pick: null, twin: "" }, ms: 150 },
    ].concat(
      clash ? { set: { pick: clash.pick, twin: clash.side, row: clash.side === "row", col: clash.side === "col" }, ms: 900, say: [clash.line] } : { set: { row: true }, ms: 900, say: [logic.HARD_LINES.sudoRow] },
      { set: { pick: null, twin: "", row: true, col: false, out: rowOut }, ms: 900, say: [row] },
      col ? { set: { row: false, col: true, out: together(rowOut, wrongIn(step, colOf)) }, ms: 900, say: [col] } : [],
      // It shines among the cards while 「只剩下糖果」 is said, then goes into the gap.
      { ms: 1000, rest: 200, at: (p) => ({ row: false, col: false, left: true, in: p >= 1 }), say: says.answer },
    );
  };
  // Longest, highest: a line at the end of the one that is meant, across all of them.
  const compare = (step, says, slow) => {
    if (step.key !== "more") return [{ set: { line: 0, first: false }, ms: 150 }].concat(
      // 第二長: the longest one is shown first, then the one after it.
      step.second ? { set: { first: true }, ms: 700, say: says.answer.slice(0, 1) } : [],
      { ms: 550, rest: 100, at: (p) => ({ line: smooth(p) }), say: says.answer.slice(-1) },
    );
    // One from each plate at a time; one plate runs out first.
    const most = Math.max(...step.items.map((item) => item.size));
    return [{ set: { count: 0, extra: false }, ms: 100 }].concat(counted("count", 0, most, slow, number, 140), { set: { extra: true }, ms: 300, say: says.answer });
  };

  // The long hand, then the short one, with what it points at; at twelve both at once.
  const handByHand = (said) => (said.length < 2 ? [{ set: { long: true, short: true }, ms: 400, say: said }]
    : [{ set: { long: true }, ms: 400, say: said.slice(0, 1) }, { set: { long: false, short: true }, ms: 400, say: said.slice(1) }]);
  // The short hand, then the long one: times with minutes.
  const shortFirst = (said) => [{ set: { short: true }, ms: 400, say: said.slice(0, 1) }, { set: { short: false, long: true }, ms: 400, say: said.slice(1, 2) }, { set: { long: false }, ms: 200, say: said.slice(2) }];
  const handsTurn = [{ ms: 0, rest: 150, at: () => ({ turn: 0, long: false, short: false }) }, { ms: 1100, rest: 100, at: (p) => ({ turn: smooth(p) }) }];

  const MOVIES = {
    // The pile tilts until it is seen from above.
    view: (step, says) => [
      { ms: 0, rest: 200, at: () => ({ tilt: 0 }) },
      { ms: 1500, at: (p) => ({ tilt: smooth(p) }), say: says.answer },
    ],
    // The missing blocks go into the box one by one, counted; then its layers side by side, so
    // that every number can be seen.
    fill: (step, says) => {
      const scenes = [{ ms: 250, at: (p) => ({ count: 0, drop: 0, open: 0, room: p }) }];
      for (let count = 0; count < step.n; count += 1) {
        scenes.push({ ms: 360, rest: 40, tight: true, at: (p) => (p < 1 ? { count, drop: fall(p) } : { count: count + 1, drop: 0 }), say: says.show.slice(count, count + 1) });
      }
      if (step.teach) return scenes.concat({ ms: 300, at: (p) => ({ room: 1 - p }), say: says.show.slice(-1) });
      return scenes.concat({ ms: 700, at: (p) => ({ open: smooth(p) }), say: says.show.slice(-1) });
    },
    // 多幾個: one of each goes together, pair by pair; what is left over is counted.
    diff: (step, says, slow) => [{ set: { pairs: 0, count: 0 }, ms: 250 }, { ms: 130 * step.b, rest: 200, at: (p) => ({ pairs: part(p, step.b) }) }]
      .concat(counted("count", 0, step.n, slow, number, 160), { set: {}, ms: 200, say: says.answer }),
    // The folded paper opens along the fold: the other half brings its holes, just as far from it.
    fold: (step, says) => step.twice ? [
      { ms: 0, rest: 150, at: () => ({ open: 0, pair: 0 }) },
      { ms: 900, rest: 200, at: (p) => ({ open: smooth(p) }) },
      { ms: 900, rest: 100, at: (p) => ({ open: 1 + smooth(p) }), say: says.answer },
      { ms: 350, at: (p) => ({ pair: p }) },
    ] : [
      { ms: 0, rest: 150, at: () => ({ open: 0, pair: 0 }) },
      { ms: 1000, rest: 100, at: (p) => ({ open: smooth(p) }), say: says.answer },
      { ms: 450, at: (p) => ({ pair: p }) },
    ],
    // Every thing gets its number.
    count: (step, says, slow) => [{ set: { count: 0 }, ms: 100 }].concat(counted("count", 0, step.n, slow, number), { set: {}, ms: 200, say: says.answer }),
    match: (step, says, slow) => [{ set: { count: 0, tags: false }, ms: 100 }].concat(counted("count", 0, step.n, slow, number), { set: { tags: true }, ms: 300, say: says.answer }),
    compare,
    show: compare,
    // From the bus on, up to the one that is asked.
    nth: (step, says, slow) => [{ set: { count: 0 }, ms: 100 }].concat(counted("count", 0, step.n, slow, placeWord, 220), { set: {}, ms: 200, say: says.answer }),
    // The carriages light up in counting order, then the one with the question mark.
    next: (step, says, slow) => [{ set: { count: 0, in: false }, ms: 100 }].concat(counted("count", 0, step.at, slow, (n) => ZH[step.cars[n - 1]], 220), { set: { in: true, count: 4 }, ms: 300, say: says.answer }),
    // The layers slide apart, so that the hidden blocks come out, and every block gets its number.
    // 「下面還藏了一塊」 is said while it comes out. TY, 2026-12-25: 「數積木的動畫太慢了」.
    blocks: (step, says, slow) => [
      { ms: 0, rest: 100, at: () => ({ open: 0, count: 0 }) },
      { ms: 650, at: (p) => ({ open: smooth(p) }), say: says.answer.slice(0, -1), tight: true },
    ].concat(counted("count", 0, step.n, slow, number, 90), { set: {}, say: says.answer.slice(-1) }),
    gap: table,
    sudo: noTwo,
    // The piece itself turns until it is the one on the card.
    turn: (step, says) => [
      { set: { angle: 0, same: false }, ms: 150 },
      { ms: 300 + 220 * step.quarters, at: (p) => ({ angle: Math.round(step.quarters * 90 * smooth(p)) }), say: says.answer },
      { set: { same: true }, ms: 300 },
    ],
    // The part that repeats, again and again, and with it what is missing.
    pattern: (step, says) => {
      const unit = unitOf(step.row);
      const groups = Math.ceil(step.row.length / unit);
      return [{ set: { groups: 0, unit, in: false }, ms: 100 }].concat(Array.from({ length: groups }, (_, i) => ({ set: { groups: i + 1, in: step.at < (i + 1) * unit }, ms: 340, say: i === groups - 1 ? says.answer : null })));
    },
    // Up (or down) the stairs, what is more (or gone) marked on each; or, with two rules, the
    // shapes alone, the colours alone, then both.
    grow: (step, says) => {
      if (step.row[0].k === "shape") {
        return [{ set: { shapes: false, colors: false, in: false }, ms: 150 }, { set: { shapes: true }, ms: 650 }, { set: { colors: true }, ms: 650 }, { set: { in: true }, ms: 200, say: says.answer }];
      }
      return [{ set: { count: 0, in: false }, ms: 100 }].concat(step.row.map((_, i) => ({ set: { count: i + 1, in: step.at <= i }, ms: 260, say: i === step.row.length - 1 ? says.answer : null })));
    },
    // The ones that are alike nod (turned the same way); the one that is left is it.
    odd: (step, says) => [{ set: { alike: false, odd: false }, ms: 150 }, { set: { alike: true }, ms: 700 }, { set: { odd: true }, ms: 200, say: says.answer }],
    // Clue by clue, whoever does not fit is out.
    who: (step, says, slow) => [{ set: { clue: 0, out: [] }, ms: 150 }].concat(
      step.clues.map((clue, i) => ({ set: { clue: i + 1, out: wrongBy(step, i + 1) }, ms: 600, say: slow ? [logic.clueLine(clue)] : null })),
      { set: { clue: 0 }, ms: 300, say: says.answer },
    ),
    // The clear sheets slide onto each other.
    over: (step, says) => [{ ms: 0, rest: 150, at: () => ({ join: 0 }) }, { ms: 850, rest: 100, at: (p) => ({ join: smooth(p) }), say: says.answer }],
    // One seesaw: it stays, and the end that is down (or up) lights up. Two: one after the other, then
    // all three in a row by weight.
    weigh: (step, says) => [{ set: { scale: 0, rank: false, pick: false }, ms: 150 }].concat(
      step.scales.map((_, i) => ({ set: { scale: i + 1 }, ms: 550 })),
      step.scales.length > 1 ? { set: { scale: 0, rank: true }, ms: 450 } : [],
      { set: { scale: 0, pick: true }, ms: 200, say: says.answer },
    ),
    // Clue by clue, then the queue they make, counted up to the place that is asked.
    line: (step, says, slow) => [{ set: { clue: 0, order: false, count: 0 }, ms: 150 }].concat(
      step.clues.map((clue, i) => ({ set: { clue: i + 1 }, ms: 600, say: slow ? [logic.lineClue(clue)] : null })),
      { set: { clue: 0, order: true }, ms: 350 },
      counted("count", 0, placeOf(step), slow, placeWord, 200),
      { set: {}, ms: 200, say: says.answer },
    ),
    // The first group is known, the others are counted on; past ten the ten is filled up first.
    sum: (step, says, slow) => {
      if (step.look === "tens") {
        return [
          { ms: 0, rest: 150, at: () => ({ moved: 0, in: false }) },
          { ms: 1000, at: (p) => ({ moved: p }), say: slow ? says.show.slice(0, 1) : null },
          { set: { in: true }, ms: 300, say: says.answer },
        ];
      }
      return [{ set: { count: 0, in: false }, ms: 150 }].concat(
        slow ? counted("count", 0, step.n, true, number) : [{ set: { count: step.a }, ms: 350 }].concat(counted("count", step.a, step.n, false, number, 200)),
        { set: { in: true }, ms: 200, say: says.answer },
      );
    },
    // They are eaten one by one, what is left is counted; past ten they all come out of the ten.
    minus: (step, says, slow) => {
      const tens = step.look === "tens";
      return [
        { set: { gone: 0, count: 0, in: false }, ms: 200 },
        { ms: step.b * (tens ? 110 : 180), rest: 120, at: (p) => ({ gone: part(p, step.b) }), say: tens && slow ? says.show.slice(0, 1) : null },
      ].concat(
        counted("count", 0, step.n, slow && !tens, number, 110),
        { set: { in: true }, ms: 200, say: says.answer },
      );
    },

    // ---------- js/math-life.js ----------
    // The sides are counted; a circle is drawn round once.
    figure: (step, says, slow) => [{ set: { count: 0, trace: 0, corners: false }, ms: 150 }].concat(
      step.sides ? counted("count", 0, step.sides, slow, number, 260) : { ms: 800, at: (p) => ({ trace: smooth(p) }) },
      { set: { corners: true }, ms: 300, say: says.answer },
    ),
    // The hands come round to their place; then the long one, then the short one, with what it points at.
    clock: (step, says) => [
      { ms: 0, rest: 150, at: () => ({ turn: 0, long: false, short: false }) },
      { ms: 1100, rest: 100, at: (p) => ({ turn: smooth(p) }) },
    ].concat(handByHand(says.answer)),
    // Coin by coin, how much it is by then.
    money: (step, says, slow) => [{ set: { count: 0, in: false }, ms: 150 }].concat(counted("count", 0, step.coins.length, slow, (i) => says.show[i - 1], 260), { set: { in: true }, ms: 200, say: says.answer }),
    // By tens, then one by one; then how many each are.
    tens: (step, says, slow) => [{ set: { count: 0, in: false }, ms: 150 }].concat(counted("count", 0, step.tens + step.ones, slow, (i) => says.show[i - 1], 150), { set: { in: true }, ms: 200, say: says.answer }),
    // By their bundles; where these are alike, by the rest.
    bignum: (step, says, slow) => {
      const first = life.outByBundles(step);
      const all = step.cards.map((_, i) => i).filter((i) => step.cards[i] !== step.right);
      const scenes = [{ set: { tens: false, ones: false, out: [], in: false }, ms: 250 }, { set: { tens: true }, ms: 500, say: slow ? says.show.slice(0, 1) : null }, { set: { out: first }, ms: 500 }];
      if (first.length < all.length) scenes.push({ set: { tens: false, ones: true }, ms: 500, say: slow ? says.show.slice(1) : null }, { set: { out: all }, ms: 400 });
      return scenes.concat({ set: { tens: false, ones: false, in: true }, ms: 300, say: says.answer });
    },
    // One for each, round after round, until none is left.
    share: (step, says, slow) => [{ ms: 0, rest: 200, at: () => ({ given: 0, in: false }) }].concat(
      slow ? Array.from({ length: step.n }, (_, round) => ({ ms: 320 * step.by, rest: 60, at: (p) => ({ given: (round + p) * step.by }), say: says.show.slice(round, round + 1), tight: true })) : { ms: 230 * step.all, at: (p) => ({ given: p * step.all }) },
      { set: { given: step.all, in: true }, ms: 200, say: says.answer },
    ),
    // Why the others are not it, one card after another; then the right one is folded together and opened again.
    half: (step, says, slow) => {
      const wrong = step.options.map((_, i) => i).filter((i) => String(i) !== step.right);
      return [{ set: { look: -1, out: [], ok: false, fit: 0 }, ms: 200 }].concat(
        wrong.map((at, i) => ({ set: { look: at, out: wrong.slice(0, i + 1) }, ms: 450, say: slow ? says.show.slice(i, i + 1) : null })),
        { ms: 2200, rest: 100, at: (p) => ({ look: -1, ok: true, fit: Math.round(smooth(p < 0.45 ? p / 0.45 : p > 0.6 ? (1 - p) / 0.4 : 1) * 1000) / 1000 }), say: says.answer },
      );
    },
    // Arrow by arrow.
    route: (step, says, slow) => [{ ms: 0, rest: 250, at: () => ({ at: 0, in: false }) }].concat(
      step.ways.map((_, i) => ({ ms: slow ? 520 : 380, rest: 40, at: (p) => ({ at: i + smooth(p) }), say: slow ? says.show.slice(i, i + 1) : null, tight: true })),
      { set: { at: step.ways.length, in: true }, ms: 200, say: says.answer },
    ),

    // ---------- js/math-more.js ----------
    // Where each of them is, one after another.
    where: (step, says) => [{ set: { spot: undefined }, ms: 250 }].concat(says.answer.map((line, i) => ({ set: { spot: i }, ms: 700, say: [line] }))),
    // The two things turn into the plain form they share; then these go round once, both alike.
    solid: (step, says) => [{ ms: 0, rest: 350, at: () => ({ morph: 0 }) }, { ms: 1000, rest: 200, at: (p) => ({ morph: smooth(p) }) }, { ms: 2600, at: (p) => ({ morph: 1, over: smooth(p) }), say: says.answer }],
    // First the colour, then the shape, at 困難 then the size; whatever is not so is out.
    both: (step, says, slow) => [{ set: { out: [], ok: false }, ms: 200 }].concat(
      life.sortsOf(step).map((_, i) => ({ set: { out: life.outBy(step, i + 1) }, ms: 650, say: slow ? says.show.slice(i, i + 1) : null })),
      { set: { ok: true }, ms: 200, say: says.answer },
    ),
    // The row that is asked about, counted; the most or the fewest: row by row, then that one; how many
    // more: the two rows, then what goes past the other one.
    chart: (step, says, slow) => {
      const clear = { set: { row: -1, lit: false, pair: false, count: 0, ok: false }, ms: 150 };
      if (!step.cards) return [clear].concat(step.rows.map((_, i) => ({ set: { row: i }, ms: 380 })), { set: { row: -1, lit: true }, ms: 300 }, { set: { ok: true }, ms: 200, say: says.answer });
      return [clear, { set: { lit: true, pair: step.way === "more" }, ms: 600, say: slow ? says.show.slice(0, 1) : null }].concat(counted("count", 0, step.n, slow, number, 200), { set: { ok: true }, ms: 200, say: says.answer });
    },
    // The squares of all of them are counted at once.
    land: (step, says, slow) => {
      const most = Math.max(...step.options.map((option) => option.cells.length));
      return [{ set: { count: 0, total: false, ok: false }, ms: 200, say: slow ? says.show : null }, { ms: most * 130, rest: 100, at: (p) => ({ count: part(p, most) }) }, { set: { total: true }, ms: 500 }, { set: { ok: true }, ms: 200, say: says.answer }];
    },
    // The piece slides to its place.
    patch: (step, says) => [{ ms: 0, rest: 300, at: () => ({ go: 0, ok: false }) }, { ms: 1100, rest: 100, at: (p) => ({ go: smooth(p) }) }, { set: { ok: true }, ms: 300, say: says.answer }],
    // Plate by plate, how many it is by then.
    times: (step, says, slow) => [{ set: { count: 0 }, ms: 200 }].concat(counted("count", 0, step.plates, slow, (i) => says.show[i - 1], 420), { set: {}, ms: 200, say: says.answer }),
    // They get off, the others get on; then the ones on the bus are counted.
    bus: (step, says, slow) => [
      { ms: 0, rest: 400, at: () => ({ off: 0, on: 0, count: 0 }) },
      { ms: 1100, rest: 150, at: (p) => ({ off: smooth(p) }), say: slow ? says.show.slice(0, 1) : null },
      { ms: 1100, rest: 150, at: (p) => ({ on: smooth(p) }), say: slow ? says.show.slice(1) : null },
      { ms: step.n * 110, at: (p) => ({ count: part(p, step.n) }) },
      { set: { count: step.n }, ms: 200, say: says.answer },
    ],

    // ---------- js/math-space.js ----------
    // One after another the ones that are not the same, and where.
    same: (step, says, slow) => [{ set: { out: [], ok: false }, ms: 300 }].concat(
      wrongs(step).map((_, i) => ({ set: { out: wrongs(step).slice(0, i + 1) }, ms: 650, say: slow ? [says.show[i]] : null })),
      { set: { ok: true }, ms: 200, say: says.answer },
    ),
    // It comes to its shadow, and fits.
    shadow: (step, says) => [{ ms: 0, rest: 350, at: () => ({ go: 0 }) }, { ms: 1300, rest: 150, at: (p) => ({ go: smooth(p) }) }, { set: { go: 1 }, ms: 200, say: says.answer }],
    // The top one is lifted; for the lowest the others are taken away, one by one.
    top: (step, says) => (step.low
      ? [{ ms: 0, rest: 300, at: () => ({ off: 0, ok: false }) }].concat(step.sheets.slice(1).map((_, i) => ({ ms: 650, rest: 100, at: (p) => ({ off: i + smooth(p) }) })))
      : [{ ms: 0, rest: 300, at: () => ({ up: 0, ok: false }) }, { ms: 700, rest: 100, at: (p) => ({ up: smooth(p) }) }]).concat({ set: { ok: true }, ms: 200, say: says.answer }),
    // Its picture folds over into the glass.
    mirror: (step, says) => [{ ms: 0, rest: 350, at: () => ({ go: 0 }) }, { ms: 1400, rest: 100, at: (p) => ({ go: smooth(p) }) }, { set: { go: 1 }, ms: 200, say: says.answer }],
    // Along the string, not too fast.
    string: (step, says) => [{ ms: 0, rest: 300, at: () => ({ go: 0, ok: false }) }, { ms: 2200, rest: 100, at: (p) => ({ go: p }) }, { set: { go: 1, ok: true }, ms: 200, say: says.answer }],
    maze: (step, says) => [{ ms: 0, rest: 300, at: () => ({ go: 0, ok: false }) }, { ms: Math.min(3400, step.maze.path.length * 260), rest: 100, at: (p) => ({ go: p }) }, { set: { go: 1, ok: true }, ms: 200, say: says.answer }],
    // The side the bear looks at lights up, then the pile turns until the child sees it from there too; that is the card.
    front: (step, says) => [{ set: { lit: false, go: 0, ok: false }, ms: 300 }, { set: { lit: true }, ms: 600 }, { ms: 2000, rest: 300, at: (p) => ({ go: smooth(p) }) }, { set: { go: 1, ok: true }, ms: 200, say: says.answer }],
    cup: (step, says) => [{ ms: 0, rest: 350, at: () => ({ go: 0, ok: false }) }, { ms: 1500, rest: 150, at: (p) => ({ go: smooth(p) }) }, { set: { go: 1, ok: true }, ms: 200, say: says.answer }],
    // The first one through the machine, then the one that is asked about.
    change: (step, says) => [{ ms: 0, rest: 300, at: () => ({ go: 0, go2: 0, ok: false }) }, { ms: 1300, rest: 250, at: (p) => ({ go: p }) }, { ms: 1300, rest: 100, at: (p) => ({ go2: p }) }, { set: { go: 1, go2: 1, ok: true }, ms: 200, say: says.answer }],
    pair: (step, says) => [{ set: { up: 0, ok: false }, ms: 500 }, { set: { up: 1 }, ms: 700 }, { set: { up: 2, ok: true }, ms: 200, say: says.answer }],
    net: (step, says) => [{ ms: 0, rest: 500, at: () => ({ fold: 0 }) }, { ms: 2200, rest: 100, at: (p) => ({ fold: smooth(p) }) }, { set: { fold: 1 }, ms: 200, say: says.answer }],
    // Tooth by tooth; the arrow of each comes with its line.
    gear: (step, says) => [{ ms: 0, rest: 300, at: () => ({ turn: 0, known: 0 }) }, { ms: 1500, rest: 100, at: (p) => ({ turn: p * 1.2 }) }]
      .concat(says.answer.map((line, i) => ({ set: { known: i + 1 }, ms: 500, say: [line] }))),
    // Apple by apple, how many sweets it is by then.
    swap: (step, says, slow) => [{ set: { count: 0 }, ms: 250 }].concat(counted("count", 0, step.apples, slow, (i) => says.show[i - 1], 450), { set: {}, ms: 200, say: says.answer }),
    // The block turns and goes into its hole; the other half comes to the first one; the animal comes up.
    hole: (step, says) => [{ ms: 0, rest: 350, at: () => ({ go: 0 }) }, { ms: 1400, rest: 100, at: (p) => ({ go: smooth(p) }) }, { set: { go: 1 }, ms: 200, say: says.answer }],
    rest: (step, says) => [{ ms: 0, rest: 400, at: () => ({ go: 0, ok: false }) }, { ms: 1200, rest: 100, at: (p) => ({ go: smooth(p) }) }, { set: { go: 1, ok: true }, ms: 200, say: says.answer }],
    hide: (step, says) => [{ ms: 0, rest: 400, at: () => ({ go: 0 }) }, { ms: 1300, rest: 100, at: (p) => ({ go: smooth(p) }) }, { set: { go: 1 }, ms: 200, say: says.answer }],
    // The ground inside the wall turns green.
    fence: (step, says) => [{ ms: 0, rest: 350, at: () => ({ fill: 0, ok: false }) }, { ms: 1200, rest: 250, at: (p) => ({ fill: smooth(p) }) }, { set: { fill: 1, ok: true }, ms: 200, say: says.answer }],
    // Floor by floor.
    floor: (step, says, slow) => [{ set: { lit: 0, ok: false }, ms: 300 }].concat(counted("lit", 0, says.show.length, slow, (i) => says.show[i - 1], 420), { set: { ok: true }, ms: 200, say: says.answer }),
    // Each takes what there is, then the empty places are counted.
    lack: (step, says, slow) => [{ ms: 0, rest: 350, at: () => ({ fed: 0, gaps: false, miss: 0 }) }, { ms: Math.min(2400, step.have * 420), rest: 150, at: (p) => ({ fed: p * step.have }) }, { set: { gaps: true }, ms: 500 }]
      .concat(counted("miss", 0, step.n, slow, (i) => says.show[i - 1], 400), { set: {}, ms: 200, say: says.answer }),
    // One after another along the row.
    sizes: (step, says) => [{ set: { up: 0 }, ms: 300 }].concat(step.options[0].row.map((_, i) => ({ set: { up: i + 1 }, ms: 520 })), { set: {}, ms: 200, say: says.answer }),
    stage: (step, says) => [{ set: { up: 0, ok: false }, ms: 250 }].concat(step.all.map((_, i) => ({ set: { up: i + 1 }, ms: 800 })), { set: { ok: true }, ms: 200, say: says.answer }),
    basket: (step, says) => [{ ms: 0, rest: 400, at: () => ({ go: 0 }) }, { ms: 1200, rest: 100, at: (p) => ({ go: smooth(p) }) }, { set: { go: 1 }, ms: 200, say: says.answer }],
    // All of them are poured into tubes that are alike.
    water: (step, says) => [{ ms: 0, rest: 450, at: () => ({ go: 0, ok: false }) }, { ms: 1900, rest: 150, at: (p) => ({ go: smooth(p) }) }, { set: { go: 1, ok: true }, ms: 200, say: says.answer }],
    // Jump by jump, each with its number.
    hop: (step, says, slow) => [{ ms: 0, rest: 350, at: () => ({ go: 0, ok: false }) }].concat(says.show.map((word, i) => ({ ms: 620, rest: 120, at: (p) => ({ go: i + p }), say: slow ? [word] : null })), { set: { ok: true }, ms: 200, say: says.answer }),
    // Those it is not in are crossed, one after another; then the last one opens.
    boxes: (step, says) => {
      const not = step.options.map((one, i) => [one, i]).filter(([one, i]) => String(i) !== step.right);
      // 困難: first the size, then the colour.
      const turns = step.size === undefined ? step.not.map((color) => not.filter(([one]) => one.color === color)) : [not.filter(([one]) => one.size !== step.size), not.filter(([one]) => one.size === step.size)];
      return [{ set: { out: [], open: 0 }, ms: 350 }].concat(turns.map((_, k) => ({ set: { out: turns.slice(0, k + 1).flat().map(([, i]) => i) }, ms: 750 })), { ms: 700, rest: 100, at: (p) => ({ open: smooth(p) }) }, { set: { open: 1 }, ms: 200, say: says.answer });
    },
    topple: (step, says) => [{ ms: 0, rest: 500, at: () => ({ fall: 0, ok: false }) }, { ms: 1100, rest: 200, at: (p) => ({ fall: p }) }, { set: { fall: 1, ok: true }, ms: 200, say: says.answer }],
    ten: (step, says, slow) => [{ set: { had: step.loose ? 0 : step.have, count: 0 }, ms: 350 }].concat(step.loose ? { ms: 1000, rest: 200, at: (p) => ({ had: part(p, step.have) }) } : [], counted("count", 0, step.n, slow, (i) => says.show[i - 1], 260), { set: {}, ms: 200, say: says.answer }),
    code: (step, says, slow) => [{ set: { known: 0 }, ms: 400 }].concat(says.show.map((word, i) => ({ set: { known: i + 1 }, ms: 800, say: slow ? [word] : null })), { set: {}, ms: 200, say: says.answer }),
    // Quarter by quarter, slowly.
    spin: (step, says) => [{ ms: 0, rest: 500, at: () => ({ go: 0, ok: false }) }, { ms: 1100 * step.by + 300, rest: 150, at: (p) => ({ go: step.by * smooth(p) }) }, { set: { go: step.by, ok: true }, ms: 200, say: says.answer }],

    // ---------- js/math-wide.js ----------
    // All the way down, not too fast.
    roll: (step, says) => [{ ms: 0, rest: 350, at: () => ({ go: 0, ok: false }) }, { ms: 900 + step.rows * 700, rest: 100, at: (p) => ({ go: p }) }, { set: { go: 1, ok: true }, ms: 200, say: says.answer }],
    // Where it is seen from lights up; the field turns until whoever stands there is in front, and the eye comes down to
    // that one: what is seen then is the photo (TY, 2026-12-28: 「這題也是」).
    photo: (step, says) => {
      // Whoever stands at the lower edge already need not come round.
      const near = step.spots.find((one) => one.who === step.it).place === 1;
      return [{ ms: 0, rest: 300, at: () => ({ on: 0, turn: 0, down: 0, ok: false }) }, { ms: 500, rest: 100, at: (p) => ({ on: smooth(p) }) }].concat(
        near ? [] : { ms: 1200, rest: 150, at: (p) => ({ turn: smooth(p) }) },
        { ms: 1900, rest: 100, at: (p) => ({ turn: 1, down: smooth(p) }), say: says.answer.slice(0, 1) }, { set: { on: 1, turn: 1, down: 1, ok: true }, ms: 200, say: says.answer.slice(1) },
      );
    },
    // The one walks along its row, then the other along its column, both to the end.
    meet: (step, says) => [{ set: { a: 0, b: 0, ok: false }, ms: 350 }, { ms: step.size * 300, rest: 200, at: (p) => ({ a: part(p, step.size) }) }, { ms: step.size * 300, rest: 250, at: (p) => ({ b: part(p, step.size) }) }, { set: { ok: true }, ms: 200, say: says.answer }],
    // Clue by clue, the numbers that it cannot be fade.
    clue: (step, says, slow) => {
      const all = Array.from({ length: step.top }, (_, i) => i + 1);
      const tests = [[[step.low], (n) => n <= step.low], [[step.high], (n) => n >= step.high]].concat(step.not.map((one) => [[one], (n) => n === one]));
      return [{ set: { out: [], ring: [], ok: false }, ms: 300 }].concat(
        tests.map(([ring], i) => ({ set: { ring, out: all.filter((n) => tests.slice(0, i + 1).some(([, gone]) => gone(n))) }, ms: 800, say: slow ? says.show.slice(i, i + 1) : null })),
        { set: { ring: [], ok: true }, ms: 200, say: says.answer },
      );
    },
    // The two that are known go through; then what the machine does is written on it, and the third one goes through.
    mill: (step, says) => [{ ms: 0, rest: 300, at: () => ({ go: 0, rule: false, ok: false }) }, { ms: 1100, rest: 100, at: (p) => ({ go: p }) }, { ms: 1100, rest: 150, at: (p) => ({ go: 1 + p }) }, { set: { rule: true }, ms: 500, say: says.answer.slice(0, 1) }, { ms: 1200, rest: 50, at: (p) => ({ go: 2 + p }) }, { set: { go: 3, ok: true }, ms: 200, say: says.answer.slice(1) }],
    // Is it one for the first hoop, is it one for the second; then it goes to its place.
    hoops: (step, says, slow) => [{ set: { tested: 0, go: 0, ok: false }, ms: 350 }].concat(
      [1, 2].map((tested) => ({ set: { tested }, ms: 750, say: slow ? says.show.slice(tested - 1, tested) : null })),
      { ms: 900, rest: 50, at: (p) => ({ go: smooth(p) }) }, { set: { go: 1, ok: true }, ms: 200, say: says.answer },
    ),
    // Sum by sum, what is known by then.
    worth: (step, says, slow) => [{ set: { row: -1, known: 0, ok: false }, ms: 300 }].concat(step.rows.map((_, i) => (i < step.rows.length - 1
      ? { set: { row: i, known: i + 1 }, ms: 1000, say: slow ? says.show.slice(2 * i, 2 * i + 2) : null }
      : { set: { row: i }, ms: 800, say: slow ? says.show.slice(2 * i) : null })), { set: { ok: true }, ms: 200, say: says.answer }),
    // From the nearest number that is there, square by square.
    grid: (step, says, slow) => [{ set: { lit: false, walked: 0, ok: false }, ms: 250 }, { set: { lit: true }, ms: 500 }].concat(says.show.map((line, i) => ({ set: { walked: i + 1 }, ms: 850, say: slow ? [line] : null })), { set: { ok: true }, ms: 200, say: says.answer }),

    // ---------- js/math-hands.js ----------
    // From dot to dot; counted when it is slow, and at last back to 1.
    link: (step, says, slow) => {
      const n = step.points.length;
      return [{ set: { go: 0, ok: false }, ms: 250 }, { set: {}, ms: 100, say: slow ? [number(1)] : null }].concat(
        Array.from({ length: n - 1 }, (_, i) => ({ ms: slow ? 420 : 300, at: (p) => ({ go: i + p }), say: slow ? [number(i + 2)] : null })),
        { ms: 500, rest: 150, at: (p) => ({ go: n - 1 + p }) }, { set: { go: n, ok: true }, ms: 200, say: says.answer },
      );
    },
    // It drives to one cave after the other and tries each.
    cave: (step, says) => [{ set: { go: 0, ok: false }, ms: 300 }].concat(
      step.options.flatMap((_, i) => [{ ms: i ? 550 : 200, rest: 250, at: (p) => ({ go: i ? i + smooth(p) * 0.98 : 0.98 }) }, { set: { go: i + 1 }, ms: 450 }]),
      { set: { ok: true }, ms: 200, say: says.answer },
    ),
    // Two by two on every plate at once; then what is left.
    twos: (step, says) => {
      const most = Math.floor(Math.max(...step.options.map((one) => one.many)) / 2);
      return [{ set: { pairs: 0, left: false, ok: false }, ms: 350 }, { ms: most * 420, rest: 250, at: (p) => ({ pairs: part(p, most) }) }, { set: { pairs: most, left: true }, ms: 700 }, { set: { ok: true }, ms: 200, say: says.answer }];
    },
    // How many of that colour are in each jar; then one comes out.
    grab: (step, says) => [{ set: { seen: 0, out: 0, ok: false }, ms: 300 }].concat(
      step.options.map((_, i) => ({ set: { seen: i + 1 }, ms: 600 })),
      { set: { ok: true }, ms: 200, say: says.answer.slice(0, 1) }, { ms: 700, at: (p) => ({ out: smooth(p) }), say: says.answer.slice(1) },
    ),
    // From one end to the other: only the blocks between them count.
    measure: (step, says, slow) => [{ set: { marks: false, count: 0 }, ms: 300 }, { set: { marks: true }, ms: 600 }].concat(counted("count", 0, step.n, slow, number, 220), { set: {}, ms: 200, say: says.answer }),
    // Piece by piece into its place.
    build: (step, says) => {
      const n = step.options[Number(step.right)].pieces.length;
      return [{ ms: 0, rest: 500, at: () => ({ go: 0, ok: false }) }].concat(Array.from({ length: n }, (_, i) => ({ ms: 750, rest: 120, at: (p) => ({ go: i + smooth(p) }) })), { set: { go: n, ok: true }, ms: 200, say: says.answer });
    },
    // The scissors go along the line, then the pieces are counted.
    snip: (step, says, slow) => [{ set: { cut: 0, count: 0, ok: false }, ms: 300 }, { ms: 1100, rest: 250, at: (p) => ({ cut: p }) }, { set: { cut: 1 }, ms: 200 }].concat(counted("count", 0, step.n, slow, number, 260), { set: { ok: true }, ms: 200, say: says.answer }),

    // ---------- js/math-moves.js ----------
    // Picture by picture: who is not like the words has a ring.
    every: (step, says) => [{ set: { seen: 0, ok: false }, ms: 350 }].concat(step.options.map((_, i) => ({ set: { seen: i + 1 }, ms: 900 })), { set: { ok: true }, ms: 200, say: says.answer }),
    // Square by square to the house.
    stars: (step, says) => [{ ms: 0, rest: 400, at: () => ({ go: 0, ok: false }) }, { ms: (step.way.length + 1) * 380, rest: 100, at: (p) => ({ go: p * (step.way.length + 1) }) }, { set: { go: step.way.length + 1, ok: true }, ms: 200, say: says.answer }],
    // The one hand pushes the other one over.
    fist: (step, says) => [{ ms: 0, rest: 450, at: () => ({ hit: 0, ok: false }) }, { ms: 1100, rest: 100, at: (p) => ({ hit: smooth(p) }), say: says.answer.slice(0, 1) }, { set: { hit: 1, ok: true }, ms: 300, say: says.answer.slice(1) }],
    // They really change places, once or twice.
    seats: (step, says, slow) => [{ ms: 0, rest: 450, at: () => ({ go: 0, ok: false }) }].concat(step.swaps.map((_, i) => ({ ms: 1500, rest: 350, at: (p) => ({ go: i + smooth(p) }), say: slow ? says.show.slice(i, i + 1) : null })), { set: { go: step.swaps.length, ok: true }, ms: 200, say: says.answer }),
    // Window by window.
    lamps: (step, says) => [{ set: { count: 0, ok: false }, ms: 500 }].concat(step.on.map((_, i) => ({ set: { count: i + 1 }, ms: step.on.length > 6 ? 380 : 480 })), { set: { ok: true }, ms: 200, say: says.answer }),
    // The whole wheel turns, place by place.
    ferris: (step, says, slow) => [{ ms: 0, rest: 450, at: () => ({ go: 0, ok: false }) }].concat(Array.from({ length: step.by }, (_, i) => ({ ms: 950, rest: 250, at: (p) => ({ go: i + smooth(p) }), say: slow ? [number(i + 1)] : null })), { set: { go: step.by, ok: true }, ms: 200, say: says.answer }),
    // Car by car, each with its line; then the red one drives out.
    park: (step, says) => [{ ms: 0, rest: 450, at: () => ({ go: 0 }) }].concat(step.moves.map((_, i) => ({ ms: 1300, rest: 200, at: (p) => ({ go: i + smooth(p) }), say: says.answer.slice(i, i + 1) })), { ms: 1500, at: (p) => ({ go: step.moves.length + p * p, ok: p >= 1 }) }),
    // The piece comes into its place, then the water runs.
    pipe: (step, says) => [{ ms: 0, rest: 400, at: () => ({ put: 0, flow: 0, ok: false }) }, { ms: 700, rest: 250, at: (p) => ({ put: Math.max(0.01, smooth(p)) }) }, { ms: 700 + step.way.length * 260, rest: 50, at: (p) => ({ flow: p }) }, { set: { put: 1, flow: 1, ok: true }, ms: 200, say: says.answer }],
    // What each plate has in common; then the thing goes to its own.
    sorted: (step, says) => [{ ms: 0, rest: 400, at: () => ({ seen: 0, go: 0, ok: false }) }].concat(step.options.map((_, i) => ({ set: { seen: i + 1 }, ms: 1000 })), { ms: 1100, rest: 50, at: (p) => ({ go: smooth(p) }) }, { set: { go: 1, ok: true }, ms: 200, say: says.answer }),

    // ---------- js/math-games.js ----------
    // All cells are open already: the pet is named.
    uncover: (step, says) => [{ set: { ok: true }, ms: 200, say: says.answer }],
    // After a miss, or when it is watched again, the same turns once more, slower and with see-through eggs.
    track: (step, says, slow) => {
      const n = step.moves.length;
      const last = { set: { go: n, ok: true }, ms: 200, say: says.answer };
      if (!slow) return [{ set: { go: n, see: false, ok: true }, ms: 200 }, { set: {}, ms: 100, say: says.answer }];
      return [{ set: { go: 0, see: true, ok: false }, ms: 700, say: says.show }].concat(
        step.moves.map((_, i) => ({ ms: Math.round(step.ms * life.SLOWER), rest: 80, at: (p) => ({ go: i + p }) })), last,
      );
    },
    // Window by window, each with its number, which stays; after a right answer quickly and without the words.
    wake: (step, says, slow) => [{ set: { count: 0, ok: false }, ms: slow ? 700 : 250, say: slow ? says.show : null }].concat(
      life.lit(step).map((_, i) => ({ set: { count: i + 1 }, ms: slow ? Math.round(step.on * life.SLOWER) : 300, say: slow ? [number(i + 1)] : null })),
      { set: { ok: true }, ms: 200, say: says.answer },
    ),

    // ---------- js/math-memory.js ----------
    // What was said once more, part by part, and with each part its thing.
    follow: (step, says, slow) => [{ set: { count: 0, ok: false }, ms: 250 }].concat(
      step.order.map((_, i) => ({ set: { count: i + 1 }, ms: slow ? 1100 : 300, say: slow ? says.show.slice(i, i + 1) : null })),
      { set: { ok: true }, ms: 200, say: says.answer },
    ),
    shop: (step, says, slow) => MOVIES.follow(step, says, slow),

    // ---------- js/math-bridge.js ----------
    // Every bridge stands already: they all jump into the water.
    bridge: (step, says) => [{ set: { ok: true }, ms: 200, say: says.answer }],

    // ---------- js/math-rules.js ----------
    // What the cookies became stands there already.
    rules: (step, says) => [{ set: { ok: true }, ms: 200, say: says.answer }],

    // ---------- js/math-clock.js ----------
    // Both hands beside each other, and how far each reaches; then what this one does on the clock: the long one goes
    // round once, while the short one gets to the next number.
    pointer: (step, says) => [
      { ms: 0, rest: 300, at: () => ({ part: 0, line: 0, lit: false }) },
      { ms: 800, rest: 100, at: (p) => ({ line: smooth(p) }) },
      { set: { lit: true }, ms: 500, say: says.answer.slice(0, 1) },
      step.long ? { ms: 3000, rest: 100, at: (p) => ({ part: 1, turn: smooth(p) }), say: says.answer.slice(1) } : { set: { part: 1, turn: 0 }, ms: 800, say: says.answer.slice(1) },
    ],
    alarm: (step, says) => handsTurn.concat(says.answer.length > 2 ? shortFirst(says.answer) : handByHand(says.answer)),
    // The hour goes into the red box, then the minutes into the blue one, as they are put in. For minutes the long hand
    // goes there from twelve, by fives.
    dial: (step, says) => {
      const five = step.min / 5;
      const clear = { turn: 0, sweep: 1, five: 0, hour: false, minutes: false, long: false, short: false };
      const begin = [{ ms: 0, rest: 150, at: () => clear }, { ms: 1100, rest: 100, at: (p) => ({ turn: smooth(p) }) }];
      if (says.answer.length < 2) return begin.concat({ set: { long: true, short: true, hour: true, minutes: true }, ms: 400, say: says.answer });
      return begin.concat(
        { set: { short: true, hour: true }, ms: 400, say: says.answer.slice(0, 1) },
        five ? { ms: 400 + five * 190, rest: 150, at: (p) => ({ short: false, five: part(p, five), sweep: part(p, five) / five }) } : [],
        { set: { short: false, long: true, five, minutes: true }, ms: 400, say: says.answer.slice(1, 2) },
        says.answer.length > 2 ? { set: { long: false }, ms: 200, say: says.answer.slice(2) } : [],
      );
    },
    // The hands go on from the first clock to the second; every hour (or five minutes) gets its number.
    lasts: (step, says, slow) => {
      const all = says.show.length;
      return [{ ms: 0, rest: 500, at: () => ({ go: 0 }) }].concat(
        Array.from({ length: all }, (_, i) => ({ ms: step.unit === "min" ? 420 : 1100, rest: 60, at: (p) => ({ go: p < 1 ? i + smooth(p) : i + 1 }), say: slow ? [says.show[i]] : null, tight: true })),
        { set: { go: all }, ms: 200, say: says.answer },
      );
    },
    // They go to their places; then each is named, from the earliest on.
    clocks: (step, says) => {
      const n = step.clocks.length;
      return [{ ms: 0, rest: 400, at: () => ({ go: 0, lit: 0 }) }, { ms: 1400, rest: 150, at: (p) => ({ go: smooth(p) }) }, { set: { go: 1 }, say: says.answer.slice(0, n), parts: (i) => ({ lit: i + 1 }) }, { set: { lit: n }, ms: 200, say: says.answer.slice(n) }];
    },

    // ---------- js/math-lift.js ----------
    // All of them are there already.
    lift: (step, says) => [{ set: { ok: true }, ms: 200, say: says.answer }],

    // ---------- js/math-till.js ----------
    // The customers play together; then the shelf of what was sold for the first time.
    till: (step, says) => [{ set: { ok: true, shelf: false }, ms: 2600, say: says.answer }].concat(step.fresh ? { set: { shelf: true }, ms: 1500, say: [life.SHOP.LINES.shelf] } : []),
  };
  const has = (step) => Boolean(step && MOVIES[step.type]);
  const movie = (step, says, slow) => MOVIES[step.type](step, says, slow);
  // What is on the screen after the last scene.
  function last(step, says) {
    return movie(step, says).reduce((state, scene) => Object.assign(state, scene.at ? scene.at(1) : scene.set, scene.parts && scene.parts(scene.say.length - 1)), {});
  }
  // How long it takes without the voice.
  const lasts = (step, says, slow) => movie(step, says, slow).reduce((sum, scene) => sum + (scene.ms || 0) + (scene.rest || 0), 0);

  // Where to look while the question is said (TY, 2026-12-25: 「題目說明不清楚 小朋友很難理解」):
  // at (ms after it starts, measured in the recordings) the row or the column of the gap lights up.
  // After the last one both keep a soft ground. js/app.js mtLight.
  function lights(step) {
    if (step.type === "sudo") {
      return [{ at: 150, row: true }, { at: 3650, col: true }, { at: 6950 }];
    }
    if (step.type === "gap") return [{ at: 150, row: true }, { at: 700, col: true }, { at: 1400 }];
    return [];
  }

  // How many there are in the row that is read from its first one to its last: once the question is said they
  // light up one after another, only they, so that nothing of the answer is seen. js/app.js mtRow.
  const rowIn = (step) => (step.type === "route" ? step.ways.length : step.type === "code" ? step.lock.length : 0);

  return { MOVIES, TYPES: Object.keys(MOVIES), has, movie, last, lasts, lights, rowIn, unitOf, turnsBack, weights, wrongIn, wrongBy, placeOf, rowOf, colOf };
});
