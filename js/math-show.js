(function (root, factory) {
  const api = factory(typeof require === "function" ? require("./logic-hard.js") : root.BOBO.logicHard);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathShow = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (logic) {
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
    // Scale by scale the heavier one, then all in a row by weight.
    weigh: (step, says) => [{ set: { scale: 0, rank: false, first: false, pick: false }, ms: 150 }].concat(
      step.scales.map((_, i) => ({ set: { scale: i + 1 }, ms: 550 })),
      { set: { scale: 0, rank: true }, ms: 450 },
      step.second ? { set: { first: true }, ms: 500, say: says.answer.slice(0, 1) } : [],
      { set: { pick: true, first: false }, ms: 200, say: says.answer.slice(-1) },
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

  return { MOVIES, TYPES: Object.keys(MOVIES), has, movie, last, lasts, lights, unitOf, turnsBack, weights, wrongIn, wrongBy, placeOf, rowOf, colOf };
});
