(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-memory.js") : root.BOBO.mathMemory);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathBridge = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base) {
  // js/math-memory.js with one more game, 幫寵物搭橋 (TY, 2027-01-02: 「四個都畫」, then 「123」 to build the first three):
  // a river some squares wide and planks of several lengths. They have to fill it exactly, then the child's pet walks
  // over. Too short: it drops into the water. Too long: the last plank will not go down between the posts, so the pet
  // slides back on it. Three rivers a question; after the last one everybody jumps into the water, so that nobody has to
  // go wrong on purpose to see a splash. More than one answer can be right.
  //   簡單  one plank lies there already, one is missing
  //   中等  two planks, the squares of the river can be counted
  //   困難  three planks, mist over the river and the numbers only; after a miss the mist is gone
  // js/math-bridge-art.js draws it, js/app.js mtBridge plays it.
  const IDEAS = [{ key: "bridge", name: "搭橋", deck: "place", once: true }];
  const KEYS = IDEAS.map((idea) => idea.key);
  const zh = (n) => (n === 2 ? "兩" : "零一二三四五六七八九十"[n]);

  const RIVERS = 3;
  // How often the child may go wrong in the three rivers together and still get the coin. Whoever taps anything passes one
  // river in three or so at the first try; right at the first try (js/score.js) is without any miss.
  const SLIPS = 1;
  // At the second miss at a river it is shown how, and the pet goes over.
  const TRIES = 2;
  // About one round in this many has the game again, once it was met.
  const EVERY = 4;
  const PIECES = [1, 2, 3, 4, 5, 6];
  const FRIENDS = ["dog", "cat", "rabbit", "bobo", "panda", "dino"];

  // ---------- how wide things are ----------
  // In parts of the board (WIDE wide). A plank in the tray is as long as it is on the river, so lengths can be compared.
  const WIDE = 340;
  const BANK = 46;
  const TRAY = 264; // what is left of the go button
  const PAD = 8; // around a plank in the tray
  const GAP = 6;
  const FINGER = 46;
  const unitOf = (gap) => Math.min(gap > 5 ? 30 : 36, (WIDE - 2 * BANK) / gap);
  const tileWide = (n, unit) => Math.max(FINGER, n * unit + PAD);
  const rowWide = (list, unit) => list.reduce((sum, n) => sum + tileWide(n, unit), 0) + GAP * (list.length - 1);
  // The planks in two rows, as even as can be: [[index, index], [index, index]].
  function rowsOf(planks, gap) {
    const unit = unitOf(gap);
    let best = null;
    for (let bits = 1; bits < (1 << planks.length) - 1; bits += 1) {
      const rows = [1, 0].map((side) => planks.map((_, i) => i).filter((i) => ((bits >> i) & 1) === side));
      const wide = Math.max(...rows.map((row) => rowWide(row.map((i) => planks[i]), unit)));
      if (!best || wide < best.wide - 0.01) best = { rows, wide };
    }
    return best;
  }

  // ---------- the rivers ----------
  const total = (list) => list.reduce((sum, n) => sum + n, 0);
  // Every set of planks (as indexes) that fills what is open, the ones with the fewest planks first.
  function waysOf(river) {
    const open = river.gap - total(river.laid);
    const out = [];
    for (let bits = 1; bits < 1 << river.planks.length; bits += 1) {
      const set = river.planks.map((_, i) => i).filter((i) => (bits >> i) & 1);
      if (total(set.map((i) => river.planks[i])) === open) out.push(set);
    }
    return out.sort((a, b) => a.length - b.length);
  }
  const picks = (list, count, from = 0) => (count === 0 ? [[]] : list.slice(from).flatMap((one, i) => picks(list, count - 1, from + i + (picks.twice ? 0 : 1)).map((rest) => [one].concat(rest))));
  // All there are, by level, each with the number of planks its level asks for: never one plank where two are wanted.
  function allOf(level) {
    const out = [];
    const add = (gap, laid, planks, need) => {
      const river = { gap, laid, planks };
      const ways = waysOf(river);
      if (ways.length && ways[0].length === need && rowsOf(planks, gap).wide <= TRAY) out.push(river);
    };
    if (level === 1) {
      // One is too short or too long in each tray, mostly one of each.
      [3, 4, 5].forEach((gap) => {
        for (let first = 1; first < gap; first += 1) picks([1, 2, 3, 4, 5], 3).filter((planks) => planks.includes(gap - first)).forEach((planks) => add(gap, [first], planks, 1));
      });
    } else {
      picks.twice = true; // the same length may be there twice
      const [gaps, count, kinds, need] = level === 2 ? [[6, 7, 8], 4, 3, 2] : [[9, 10], 5, 3, 3];
      const sets = picks([2, 3, 4, 5, 6], count).filter((planks) => new Set(planks).size >= kinds && !planks.some((n) => planks.filter((k) => k === n).length > 2));
      picks.twice = false;
      gaps.forEach((gap) => sets.forEach((planks) => add(gap, [], planks, need)));
    }
    return out;
  }
  const known = {};
  const listOf = (level) => { known[level] = known[level] || allOf(level); return known[level]; };

  function makeBridge(m, level, teach) {
    const id = teach ? 1 : level.id;
    const all = listOf(id);
    const gaps = m.shuffle(Array.from(new Set(all.map((river) => river.gap))));
    while (gaps.length < RIVERS) gaps.push(gaps[gaps.length - 2]);
    const rivers = [];
    gaps.slice(0, RIVERS).forEach((gap) => {
      const fresh = all.filter((river) => river.gap === gap && !rivers.some((other) => other.planks.slice().sort().join() === river.planks.slice().sort().join()));
      const river = fresh[m.int(0, fresh.length - 1)];
      rivers.push(Object.assign({}, river, { planks: m.shuffle(river.planks) }));
    });
    const first = teach ? { row: "dog", name: "bridge:dog" } : base.pickOne(m, FRIENDS, (one) => `bridge:${one}`);
    return { type: "bridge", key: "bridge", rivers, fog: id === 3, friend: first.row, note: first.name, right: "yes" };
  }

  // ---------- while it is played ----------
  // on: the indexes of the planks that lie there, in their order.
  const laidOf = (river, on) => river.laid.concat(on.map((i) => river.planks[i]));
  const openOf = (river, on) => river.gap - total(laidOf(river, on));
  const stateOf = (river, on) => { const open = openOf(river, on); return open > 0 ? "short" : open < 0 ? "long" : "fits"; };

  // ---------- what HsiaoChen says ----------
  const LINES = {
    ask: "幫寵物搭一座橋，木板要剛剛好。",
    // Only the first time.
    how: "點木板，它就會鋪到河上。鋪到對面，寵物就會走過去。",
    again: "再試一次。",
    tell: "你看，這樣剛剛好。",
    done: "過了三條河，大家一起跳水！",
  };
  const wideLine = (gap) => `這條河有${zh(gap)}格。`;
  const shortLine = (n) => `太短了，還差${zh(n)}格。`;
  const longLine = (n) => `太長了，多了${zh(n)}格。`;
  // 五格，再兩格，剛好七格。
  const sumLines = (river, on) => laidOf(river, on).map((n, i) => (i ? `再${zh(n)}格，` : `${zh(n)}格，`)).concat(`剛好${zh(river.gap)}格。`);
  const missLine = (river, on) => { const open = openOf(river, on); return open > 0 ? shortLine(open) : longLine(-open); };
  const riverLines = (step, at) => [LINES.ask, wideLine(step.rivers[at].gap)];
  // On the screen.
  function text(step, { at, stage, on }) {
    const river = step.rivers[at];
    const open = openOf(river, on);
    if (stage === "splash") return `還差 ${open} 格。`;
    if (stage === "down") return `多了 ${-open} 格。`;
    if (stage === "over" || stage === "joy") return `${laidOf(river, on).join(" + ")} = ${river.gap}`;
    return `河有 ${river.gap} 格，要剛剛好。`;
  }

  const mine = (step) => Boolean(step && step.type === "bridge");
  const isGame = (step) => mine(step) || base.isGame(step);
  function make(key, m, level, teach, which) {
    if (key !== "bridge") return base.make(key, m, level, teach, which);
    const step = makeBridge(m, level, teach);
    if (teach) step.teach = true;
    return step;
  }
  const ask = (step) => (mine(step) ? riverLines(step, 0) : base.ask(step));
  const askText = (step) => (mine(step) ? text(step, { at: 0, stage: "play", on: [] }) : base.askText(step));
  const answer = (step) => (mine(step) ? [LINES.done] : base.answer(step));
  const miss = (step) => (mine(step) ? ask(step) : base.miss(step));
  const show = (step) => (mine(step) ? [] : base.show(step));

  function lines() {
    const out = base.lines().concat(Object.values(LINES));
    for (let gap = 3; gap <= 10; gap += 1) out.push(wideLine(gap), `剛好${zh(gap)}格。`);
    for (let n = 1; n <= 8; n += 1) out.push(shortLine(n));
    for (let n = 1; n <= 5; n += 1) out.push(longLine(n));
    PIECES.forEach((n) => out.push(`${zh(n)}格，`, `再${zh(n)}格，`));
    return Array.from(new Set(out));
  }

  return Object.assign({}, base, {
    IDEAS: base.IDEAS.concat(IDEAS), KEYS: base.KEYS.concat(KEYS), GAME_KEYS: base.GAME_KEYS.concat(KEYS), ONCE: base.ONCE.concat(KEYS), WIDE_KEYS: base.WIDE_KEYS.concat(KEYS),
    BRIDGE: { RIVERS, SLIPS, TRIES, EVERY, FRIENDS, LINES, WIDE, BANK, TRAY, PAD, GAP, FINGER, unitOf, tileWide, rowWide, rowsOf, waysOf, listOf, laidOf, openOf, stateOf, sumLines, missLine, riverLines, text },
    isGame, make, ask, prompt: (step) => (mine(step) ? ask(step) : base.prompt(step)), askText, answer, miss, show, lines,
  });
});
