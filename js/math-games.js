(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-moves.js") : root.BOBO.mathMoves, inNode ? require("./friends.js") : root.BOBO.friends);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathGames = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, friends) {
  // js/math-moves.js with three games (TY, 2026-12-29: 「兩個都做」; 2026-12-31: 「數學增加訓練工作記憶的遊戲，記憶亮光的順序」):
  //   uncover  點數字: a board cut into cells; the numbers are tapped in order, each uncovers its part of a
  //            pet, and the last one the whole pet
  //   track    躲蛋裡: pets hide in eggs, the eggs change places, then the child taps where they are
  //   wake     亮燈順序: at night the windows of a house light up one after another and wake the pet behind, then the
  //            child taps them in the same order; twice in a question, the second time with one light more
  // They take longer than the other questions, so a round has at most one of each (ONCE), without the taught one that
  // the other kinds have the first time. js/math-games-art.js draws them, js/app.js mtCell, mtTrack and mtWake play them.
  const { zh, pickOne } = base;
  const IDEAS = [
    { key: "uncover", name: "點數字", deck: "hands", once: true },
    { key: "track", name: "躲蛋裡", deck: "look", once: true },
    { key: "wake", name: "亮燈順序", deck: "think", once: true },
  ];
  const KEYS = IDEAS.map((idea) => idea.key);
  // Everything that sets how hard they are. By level: 簡單, 中等, 困難.
  const RULES = {
    // cells: how many numbers; slips: at how many numbers the child may tap a wrong one first and it still counts as
    // right at the first try, since one question has so many taps; font: how large the numbers are (in a field of WIDE).
    uncover: { 1: { cells: 6, slips: 1, font: 54 }, 2: { cells: 10, slips: 1, font: 44 }, 3: { cells: 20, slips: 2, font: 33 } },
    // eggs, pets; turns: how often eggs change places; two: how many of these turns move two pairs at once; ms: how long a turn takes.
    track: { 1: { eggs: 4, pets: 1, turns: 4, two: 0, ms: 1700 }, 2: { eggs: 6, pets: 2, turns: 5, two: 2, ms: 1400 }, 3: { eggs: 8, pets: 2, turns: 6, two: 5, ms: 1150 } },
    // windows; lights: how many light up the first and the second time; on: how long each is lit alone, gap: the dark after it (ms).
    wake: { 1: { windows: 4, lights: [2, 3], on: 1000, gap: 450 }, 2: { windows: 6, lights: [3, 4], on: 850, gap: 400 }, 3: { windows: 9, lights: [4, 5], on: 750, gap: 350 } },
  };
  // 亮燈順序: how often it may be watched again in a question that still counts as right at the first try. The coin comes always.
  const PEEKS = 1;
  const SLOWER = 1.35; // the same turns once more in the explanation
  const GENTLE = 1.25; // and for a phone that is set to less motion, one pair at a time
  const WIDE = 340;
  const HIGH = 330;

  // Pets that are a plain animal, known by sight.
  const PETS = ["cat", "dog", "rabbit", "bobo", "panda", "penguin", "owl", "seal", "dino"];
  const nameOf = (pet) => friends.byId(pet).name;

  const LINES = {
    uncoverAsk: "照順序點數字，先點一，再點二。",
    here: "在這裡。",
    trackOne: "蛋會動喔，眼睛跟著牠。蛋停下來以後，牠在哪一顆？",
    trackTwo: "蛋會動喔，眼睛跟著牠們。蛋停下來以後，牠們在哪兩顆？",
    whereOne: "牠躲在哪裡？點一顆蛋。",
    whereTwo: "牠們躲在哪裡？點兩顆蛋。",
    oneMore: "找到了！還有一隻，躲在哪裡？",
    watchOne: "再看一次，眼睛跟著牠。",
    watchTwo: "再看一次，眼睛跟著牠們。",
    wakeAsk: "燈會一盞一盞亮起來，記住誰先亮，再照順序點。",
    wakeTurn: "換你了，照順序點。",
    wakeMore: "你答對了，再看一次，這次多一盞燈。",
    wakeWatch: "再看一次燈亮的順序。",
    wakeIs: "燈是照這個順序亮的。",
    doneHands: "你好棒，動動手的題目做完了！",
  };
  const findLine = (n) => `現在找${zh(n)}。`;
  const wholeLine = (pet) => `你點完了，是${nameOf(pet)}！`;
  // Always in the order of PETS, so that two pets have one recording.
  const both = (pets) => pets.map(nameOf).join("和");
  const hideLine = (pets) => `${both(pets)}躲在${pets.length > 1 ? "這兩顆" : "這顆"}蛋裡。`;
  const foundLine = (pets) => `${both(pets)}躲在這裡。`;

  // A small generator of its own, so that a board can be tried again and again also where m.rand always gives the same.
  function seeded(seed) {
    let a = Math.round(seed) || 1;
    return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; };
  }
  const mixed = (rand, list) => { const out = list.slice(); for (let i = out.length - 1; i > 0; i -= 1) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };

  // ---------- 點數字 ----------
  // Each point gets the part of the field that is nearer to it than to any other.
  function cellsOf(points) {
    return points.map(([x, y], i) => {
      let poly = [[0, 0], [WIDE, 0], [WIDE, HIGH], [0, HIGH]];
      points.forEach(([u, v], k) => {
        if (k === i) return;
        const far = ([a, b]) => (a - (x + u) / 2) * (u - x) + (b - (y + v) / 2) * (v - y);
        const out = [];
        poly.forEach((a, at) => {
          const b = poly[(at + 1) % poly.length];
          const [fa, fb] = [far(a), far(b)];
          if (fa <= 0) out.push(a);
          if (fa * fb < 0) out.push([a[0] + ((b[0] - a[0]) * fa) / (fa - fb), a[1] + ((b[1] - a[1]) * fa) / (fa - fb)]);
        });
        poly = out;
      });
      return poly;
    });
  }
  function centre(poly) {
    let [area, x, y] = [0, 0, 0];
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; const k = a[0] * b[1] - b[0] * a[1]; area += k; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; });
    return [x / 3 / area, y / 3 / area];
  }
  // How far a point is from the nearest edge of the cell it is in.
  const roomAt = (poly, [x, y]) => Math.min(...poly.map((a, i) => { const b = poly[(i + 1) % poly.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]) < 1 ? Infinity : ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]); }));
  // Where the largest circle fits: there the number stands.
  function spotOf(poly) {
    let best = centre(poly);
    for (let step = 16; step > 0.4; step /= 2) {
      for (let moved = true; moved;) {
        moved = false;
        [[step, 0], [-step, 0], [0, step], [0, -step], [step, step], [-step, -step], [step, -step], [-step, step]].forEach(([dx, dy]) => {
          const next = [best[0] + dx, best[1] + dy];
          if (roomAt(poly, next) > roomAt(poly, best) + 0.01) { best = next; moved = true; }
        });
      }
    }
    return best;
  }
  // A finger needs 44 points; the board is as wide as the screen, so never drawn much smaller than its field. In every
  // cell a circle of this size fits, and the number with it.
  const ROOM = 24.5;
  const digitWide = (n, font) => (n > 9 ? 1.24 : 0.62) * font;
  const fits = (poly, [x, y], n, font) => [-1, 1].every((a) => [-1, 1].every((b) => roomAt(poly, [x + (a * digitWide(n, font)) / 2, y + b * font * 0.37]) >= 1.5));
  // Two cells with a side in common.
  function besides(a, b) {
    const close = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01;
    const same = a.filter((p) => b.some((q) => close(p, q)));
    return same.length > 1 && Math.hypot(same[0][0] - same[1][0], same[0][1] - same[1][1]) > 6;
  }
  function boardOf(seed, count, font) {
    const rand = seeded(seed);
    const jitter = count > 8 ? 26 : 34;
    let cells = null;
    for (let tries = 0; tries < 200 && !cells; tries += 1) {
      let points = Array.from({ length: count }, () => [rand() * WIDE, rand() * HIGH]);
      for (let i = 0; i < 6; i += 1) points = cellsOf(points).map(centre);
      const now = cellsOf(points.map(([x, y]) => [x + (rand() - 0.5) * jitter, y + (rand() - 0.5) * jitter]));
      if (now.every((poly) => { const at = spotOf(poly); return roomAt(poly, at) >= ROOM && fits(poly, at, count, font); })) cells = now;
    }
    if (!cells) {
      const cols = count > 12 ? 4 : count > 6 ? 2 : 2;
      const rows = Math.ceil(count / cols);
      cells = cellsOf(Array.from({ length: count }, (_, i) => [((i % cols) + 0.5) * (WIDE / cols), (Math.floor(i / cols) + 0.5) * (HIGH / rows)]));
    }
    // Which number goes where: the next one lies beside it only now and then.
    const near = cells.map((a) => cells.map((b) => a !== b && besides(a, b)));
    const most = Math.round(count * 0.3);
    let order = null;
    for (let tries = 0; tries < 60; tries += 1) {
      const now = mixed(rand, cells.map((_, i) => i));
      const steps = now.slice(1).filter((cell, i) => near[now[i]][cell]).length;
      if (!order || steps < order.steps) order = { cells: now, steps };
      if (order.steps <= most) break;
    }
    const r1 = (v) => Math.round(v * 10) / 10;
    return order.cells.map((cell, i) => ({ n: i + 1, at: spotOf(cells[cell]).map(r1), points: cells[cell].map((p) => p.map(r1)) }));
  }
  function makeUncover(m, level, teach) {
    const { row: pet, name } = teach ? { row: "cat", name: "uncover:cat" } : pickOne(m, PETS, (one) => `uncover:${one}`);
    const rule = RULES.uncover[teach ? 1 : level.id];
    return { type: "uncover", key: "uncover", pet, n: rule.cells, slips: rule.slips, font: rule.font, tint: m.int(0, 3), cells: boardOf(teach ? 7 : m.int(1, 1e6), rule.cells, rule.font), note: name, right: "yes" };
  }

  // ---------- 躲蛋裡 ----------
  // Where the eggs stand (their middle), and how wide they are; an egg is 1.3 times as high as wide.
  const NESTS = {
    4: { wide: 72, spots: [[96, 98], [246, 94], [92, 230], [242, 234]] },
    6: { wide: 60, spots: [[68, 98], [172, 90], [274, 98], [66, 232], [168, 226], [272, 233]] },
    8: { wide: 52, spots: [[62, 62], [174, 54], [282, 64], [112, 164], [230, 168], [58, 268], [168, 276], [280, 266]] },
  };
  const TALL = 1.3;
  const nestOf = (step) => NESTS[step.eggs];
  // Two eggs go round each other: half way they are side by side, this far apart (times their size).
  const APART = [1.02, 0.9, 1.15];
  const smooth = (p) => (1 - Math.cos(Math.PI * p)) / 2;
  // Where the two of a pair are at p (0 to 1) of their turn. way: 1 or -1, which way round; apart: how far.
  function pairAt(nest, [a, b, way, apart], p) {
    const [[x1, y1], [x2, y2]] = [nest.spots[a], nest.spots[b]];
    const [mx, my, dx, dy] = [(x1 + x2) / 2, (y1 + y2) / 2, (x1 - x2) / 2, (y1 - y2) / 2];
    const long = Math.hypot(dx, dy);
    const [nx, ny] = [-dy / long, dx / long];
    // The size of an egg along the way they pass each other.
    const half = (apart * nest.wide) / Math.hypot(nx, ny / TALL) / 2;
    const turn = Math.PI * smooth(p);
    const [c, s] = [Math.cos(turn), Math.sin(turn) * half * way];
    return [[mx + dx * c + nx * s, my + dy * c + ny * s], [mx - dx * c - nx * s, my - dy * c - ny * s]];
  }
  // 1: two eggs just touch; under it one lies partly on the other.
  const gapOf = (nest, a, b) => Math.hypot((a[0] - b[0]) / nest.wide, (a[1] - b[1]) / (nest.wide * TALL));
  const EDGE = 5;
  const inside = (nest, [x, y]) => x >= nest.wide / 2 + EDGE && x <= WIDE - nest.wide / 2 - EDGE && y >= (nest.wide * TALL) / 2 + EDGE && y <= HIGH - (nest.wide * TALL) / 2 - EDGE;
  // Nothing leaves the board, and an egg that passes another one covers at most its edge: they stay CLEAR of each other all the way.
  const CLEAR = 0.8;
  function goes(nest, pairs) {
    const still = nest.spots.filter((_, i) => !pairs.some(([a, b]) => a === i || b === i));
    for (let p = 0; p <= 1.0001; p += 0.04) {
      const moving = pairs.flatMap((pair) => pairAt(nest, pair, p));
      if (!moving.every((one, i) => inside(nest, one) && still.concat(moving.slice(i + 1)).every((other) => gapOf(nest, one, other) >= CLEAR))) return false;
    }
    return true;
  }
  const known = {};
  // Every pair that can change places, and every two that can at the same time.
  function turnsOf(eggs) {
    if (known[eggs]) return known[eggs];
    const nest = NESTS[eggs];
    const one = [];
    for (let a = 0; a < eggs; a += 1) for (let b = a + 1; b < eggs; b += 1) [1, -1].forEach((way) => { const apart = APART.find((far) => goes(nest, [[a, b, way, far]])); if (apart) one.push([a, b, way, apart]); });
    const two = [];
    one.forEach((x, i) => one.slice(i + 1).forEach((y) => { if (!y.slice(0, 2).some((v) => x.slice(0, 2).includes(v)) && goes(nest, [x, y])) two.push([x, y]); }));
    known[eggs] = { one: one.map((x) => [x]), two };
    return known[eggs];
  }
  // Where each egg (named by the spot it starts from) stands after the first `count` turns.
  function standsAfter(step, count) {
    const at = Array.from({ length: step.eggs }, (_, i) => i);
    step.moves.slice(0, count).forEach((pairs) => pairs.forEach(([a, b]) => { const [i, k] = [at.indexOf(a), at.indexOf(b)]; [at[i], at[k]] = [b, a]; }));
    return at;
  }
  // The middle of every egg when `go` turns are done (2.5: half of the third one).
  function eggsAt(step, go) {
    const nest = nestOf(step);
    const whole = Math.min(step.moves.length, Math.floor(go + 1e-6));
    const at = standsAfter(step, whole);
    const spots = at.map((spot) => nest.spots[spot]);
    if (go - whole > 1e-6 && step.moves[whole]) {
      step.moves[whole].forEach((pair) => { const [one, two] = pairAt(nest, pair, go - whole); spots[at.indexOf(pair[0])] = one; spots[at.indexOf(pair[1])] = two; });
    }
    return spots;
  }
  function walkOf(seed, rule, homes) {
    const rand = seeded(seed);
    const { one, two } = turnsOf(rule.eggs);
    const same = (x, y) => y && x.some(([a, b]) => y.some(([c, d]) => a === c && b === d));
    let best = null;
    for (let tries = 0; tries < 400; tries += 1) {
      const double = mixed(rand, Array.from({ length: rule.turns }, (_, i) => i < rule.two));
      const moves = [];
      double.forEach((twice) => {
        const list = twice && two.length ? two : one;
        let next = list[Math.floor(rand() * list.length)];
        for (let i = 0; i < 20 && same(next, moves[moves.length - 1]); i += 1) next = list[Math.floor(rand() * list.length)];
        moves.push(next);
      });
      // How often each hidden one was moved: often enough that it has to be followed, and it does not end where it began.
      const step = { eggs: rule.eggs, moves };
      const ends = standsAfter(step, moves.length);
      const moved = homes.map((egg) => moves.filter((pairs, i) => { const at = standsAfter(step, i)[egg]; return pairs.some(([a, b]) => a === at || b === at); }).length);
      const least = Math.min(...moved);
      const away = homes.every((egg) => !homes.includes(ends[egg]));
      const good = (away ? 10 : 0) + Math.min(least, 3);
      if (!best || good > best.good) best = { good, moves };
      if (best.good >= 13 || (best.good >= 12 && tries > 40)) break;
    }
    return best.moves;
  }
  function makeTrack(m, level, teach) {
    const rule = RULES.track[teach ? 1 : level.id];
    const first = teach ? { row: "rabbit", name: "track:rabbit" } : pickOne(m, PETS, (one) => `track:${one}`);
    const pets = [first.row].concat(m.shuffle(PETS.filter((one) => one !== first.row)).slice(0, rule.pets - 1)).sort((a, b) => PETS.indexOf(a) - PETS.indexOf(b));
    const homes = m.shuffle(Array.from({ length: rule.eggs }, (_, i) => i)).slice(0, rule.pets);
    return { type: "track", key: "track", pets, homes, eggs: rule.eggs, ms: rule.ms, moves: walkOf(teach ? 3 : m.int(1, 1e6), rule, homes), note: first.name, right: "yes" };
  }
  // The same question for a phone that is set to less motion: one pair at a time, and slower.
  const gentle = (step) => (step.type !== "track" || step.gentle ? step : Object.assign({}, step, { gentle: true, ms: Math.round(step.ms * GENTLE), moves: step.moves.flatMap((pairs) => pairs.map((pair) => [pair])) }));

  // ---------- 亮燈順序 ----------
  // The pets behind the windows, row by row from the top, and the order they light up in (the first few of it the first
  // time). No window twice, and not simply from the first window to the last or back.
  const COLS = { 4: 2, 6: 3, 9: 3 };
  function makeWake(m, level, teach) {
    const rule = RULES.wake[teach ? 1 : level.id];
    const first = teach ? { row: "cat", name: "wake:cat" } : pickOne(m, PETS, (one) => `wake:${one}`);
    const pets = m.shuffle([first.row].concat(m.shuffle(PETS.filter((one) => one !== first.row)).slice(0, rule.windows - 1)));
    const start = pets.indexOf(first.row);
    const order = [start].concat(m.shuffle(pets.map((_, i) => i).filter((i) => i !== start))).slice(0, rule.lights[1]);
    const row = (way) => order.slice(0, Math.max(3, rule.lights[0])).every((at, i) => !i || (at - order[i - 1]) * way > 0);
    if (row(1) || row(-1)) order.splice(1, 2, order[2], order[1]);
    return { type: "wake", key: "wake", pets, order, lights: rule.lights, n: rule.lights[1], on: rule.on, gap: rule.gap, note: first.name, right: "yes" };
  }
  // The windows that light up in the time (0 or 1) that is played now; n is how many.
  const wakeTime = (step, time) => Object.assign({}, step, { n: step.lights[time] });
  const lit = (step) => step.order.slice(0, step.n);

  // ---------- all kinds ----------
  const MAKERS = { uncover: makeUncover, track: makeTrack, wake: makeWake };
  const isGame = (step) => Boolean(step && MAKERS[step.type]);
  function make(key, m, level, teach, which) {
    if (!MAKERS[key]) return base.make(key, m, level, teach, which);
    const step = MAKERS[key](m, level, teach);
    if (teach) step.teach = true;
    return step;
  }
  const watched = (step) => (step.pets.length > 1 ? "Two" : "One");
  function ask(step) {
    if (step.key === "uncover") return [LINES.uncoverAsk];
    if (step.key === "track") return [hideLine(step.pets), LINES[`track${watched(step)}`]];
    if (step.key === "wake") return [LINES.wakeAsk];
    return base.ask(step);
  }
  const prompt = ask;
  function askText(step) {
    if (step.key === "uncover") return "從 1 開始，照順序點。";
    if (step.key === "track") return `${both(step.pets)}躲在蛋裡。`;
    if (step.key === "wake") return "記住燈亮的順序。";
    return base.askText(step);
  }
  // While the eggs move, and once they stand still.
  const followText = (step) => (step.pets.length > 1 ? "眼睛跟著牠們。" : "眼睛跟著牠。");
  const whereLine = (step) => LINES[`where${watched(step)}`];
  const watchLine = (step) => (step.key === "wake" ? LINES.wakeWatch : LINES[`watch${watched(step)}`]);
  const answer = (step) => (step.key === "uncover" ? [wholeLine(step.pet)] : step.key === "track" ? [foundLine(step.pets)] : step.key === "wake" ? [LINES.wakeIs] : base.answer(step));
  const miss = (step) => (step.key === "track" || step.key === "wake" ? [watchLine(step)] : step.key === "uncover" ? ask(step) : base.miss(step));
  const show = (step) => (step.key === "track" || step.key === "wake" ? [watchLine(step)] : step.key === "uncover" ? [] : base.show(step));

  function lines() {
    const out = base.lines().filter((line) => line !== base.HANDS_LINES.doneHands).concat(Object.values(LINES));
    for (let n = 1; n <= RULES.uncover[3].cells; n += 1) out.push(zh(n), findLine(n));
    PETS.forEach((pet, i) => {
      out.push(wholeLine(pet));
      [[pet]].concat(PETS.slice(i + 1).map((other) => [pet, other])).forEach((pets) => out.push(hideLine(pets), foundLine(pets)));
    });
    return Array.from(new Set(out));
  }

  return Object.assign({}, base, {
    GAMES: IDEAS, IDEAS: base.IDEAS.concat(IDEAS), KEYS: base.KEYS.concat(KEYS), GAME_KEYS: KEYS, GAME_LINES: LINES, WIDE_KEYS: base.WIDE_KEYS.concat(KEYS), ONCE: KEYS,
    GAME_RULES: RULES, GAME_PETS: PETS, PEEKS, COLS, SLOWER, WIDE, HIGH, ROOM, TALL, nestOf, roomAt, digitWide, besides, turnsOf, standsAfter, eggsAt, gapOf, isGame, gentle, wakeTime, lit,
    findLine, followText, whereLine, watchLine,
    make, ask, askText, prompt, answer, miss, show, lines,
  });
});
