// 學數學's harder logic questions (TY, 2026-12-24: 「數學邏輯要增加更難的」): only at 中等 and 困難, and
// every question has exactly one answer that can be defended.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const logic = require("../js/logic-hard.js");
const base = require("../js/logic.js");
const math = require("../js/math.js");
const { TURN } = require("../js/math-rules.js"); // the games with a turn of their own
const art = require("../js/math-art.js");
const show = require("../js/math-show.js");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const id = (thing) => JSON.stringify(thing);
const HARD = logic.HARD.map((idea) => idea.key);
const fromOf = (key) => logic.HARD.find((idea) => idea.key === key).from;
// Many questions of one kind at the levels it comes at: fn(step, level id, teach).
function many(key, fn, times = 400) {
  const m = math.maker(seeded(23), {});
  math.LEVELS.filter((level) => level.id >= fromOf(key)).forEach((level) => {
    for (let i = 0; i < times; i += 1) fn(logic.make(key, m, level), level.id, false);
    for (let i = 0; i < 60; i += 1) fn(logic.make(key, m, level, true), level.id, true);
  });
}
const right = (step) => step.options[Number(step.right)];

test("the harder kinds come at 中等 and 困難 only, 剪紙 at 困難 only, and 簡單 goes up without them", () => {
  const rng = seeded(3);
  const seen = { 1: new Set(), 2: new Set(), 3: new Set() };
  for (let i = 0; i < 300; i += 1) {
    math.LEVELS.forEach((level) => math.DECKS.forEach((deck) => [[], math.KEYS].forEach((met) => {
      math.makeRound(level.id, { deck, met, known: met }, rng).steps.forEach((step) => { if (HARD.includes(step.key)) seen[level.id].add(step.key); });
    })));
  }
  assert.deepEqual([...seen[1]], []);
  assert.deepEqual([...seen[2]].sort(), HARD.filter((key) => key !== "fold").sort());
  assert.deepEqual([...seen[3]].sort(), HARD.slice().sort());
  const good = { level: 1, right: 6, total: 6 };
  assert.equal(math.nextAutoLevel(1, [good, good], math.KEYS.filter((key) => !HARD.includes(key))), 2);
});

// Since js/math-life.js and js/math-space.js: one of these and three of those, which 困難 asks in their harder form.
test("困難 has at least four harder questions a round once they were met, a game with a turn of its own among them when it comes", () => {
  const rng = seeded(4);
  for (let i = 0; i < 200; i += 1) {
    const round = math.makeRound(3, { met: math.KEYS, known: math.KEYS }, rng);
    assert.equal(round.steps.length, 8);
    const sorts = round.steps.map((step) => math.sortOf(step.key));
    assert.ok(sorts.filter((sort) => sort !== "basic").length >= 4 && ["hard", "life", "space", "start", "wide", "moves", "memory"].filter((sort) => !sorts.includes(sort)).length <= (round.keys.some((key) => TURN.KEYS.includes(key)) ? 4 : 3), round.steps.map((step) => step.key).join());
  }
});

test("the choices are all different, also to the eye, and as many as the level says", () => {
  const draw = (spec) => ({ top: () => art.topView(spec.tops), sheet: () => art.sheet(spec.cells), paper: () => art.paper(spec.holes), bars: () => art.bars(spec.n, spec.color, spec.max), shape: () => art.shape(spec.shape, spec.color), pic: () => spec.pic }[spec.k]());
  HARD.filter((key) => key !== "fill").forEach((key) => many(key, (step, level, teach) => {
    // 翹翹板 and 排隊 have one card fewer (TY, 2026-12-28: too hard).
    const want = teach ? 2 : math.levelOf(level).cards - (["weigh", "line"].includes(key) ? 1 : 0);
    assert.equal(step.options.length, want, id(step));
    assert.equal(new Set(step.options.map(draw)).size, want, id(step));
    assert.ok(right(step), id(step));
  }));
});

test("從上面看: only the right card has every square's top", () => {
  many("view", (step, level) => {
    assert.deepEqual(right(step).tops, step.heights);
    assert.equal(step.options.filter((spec) => id(spec.tops) === id(step.heights)).length, 1);
    // 中等: the floor plans differ, so the colours need not be compared.
    const plans = new Set(step.options.map((spec) => id(spec.tops.map((row) => row.map(Boolean)))));
    // 困難: nothing but the tops tells them apart.
    if (level === 3 && step.options.length === 4) assert.equal(plans.size, 1);
    if (level === 2) assert.equal(new Set(step.options.map((spec) => id(spec.tops.map((row) => row.map(Boolean))))).size, step.options.length);
  });
});

test("還缺幾塊: the number is what the box still needs, and with its layers apart every missing block has its number", () => {
  const counts = { 2: new Set(), 3: new Set() };
  many("fill", (step, level, teach) => {
    const [nx, ny] = [step.heights.length, step.heights[0].length];
    assert.equal(step.n, nx * ny * step.high - step.heights.flat().reduce((a, b) => a + b, 0));
    assert.ok(step.heights.flat().every((h) => h <= step.high));
    const svg = art.boxFill(step.heights, step.high, { count: step.n, open: 1 });
    assert.equal((svg.match(/<text/g) || []).length, step.n);
    if (!teach) counts[level].add(step.n);
  });
  assert.deepEqual([...counts[2]].sort(), [1, 2, 3, 4]);
  assert.deepEqual([...counts[3]].sort(), [5, 6, 7, 8]);
  const rng = seeded(8);
  for (let i = 0; i < 100; i += 1) {
    math.makeRound(3, { met: math.KEYS, known: math.KEYS }, rng).steps.filter((step) => step.type === "fill" && !step.teach).forEach((step) => {
      assert.equal(new Set(step.cards).size, 4);
      assert.equal(step.right, String(step.n));
      assert.ok(step.cards.includes(step.right));
      assert.equal(math.pick(step, step.cards.find((card) => card !== step.right), 5, 3).lines.length, step.n + 1);
    });
  }
});

test("疊起來: the right card is all the sheets and nothing else, and no square lies on another", () => {
  many("over", (step, level, teach) => {
    assert.equal(step.sheets.length, level === 3 && !teach ? 3 : 2);
    const all = step.sheets.flatMap((spec) => spec.cells);
    assert.equal(new Set(all.map(([x, y]) => `${x},${y}`)).size, all.length);
    const want = id(all.map(id).sort());
    assert.deepEqual(step.options.map((spec) => id(spec.cells.map(id).sort()) === want).map((ok, i) => (ok ? i : -1)).filter((i) => i >= 0), [Number(step.right)]);
  });
});

test("剪紙: only the right card is the same on both sides of the fold and has the holes that were cut", () => {
  many("fold", (step) => {
    if (step.twice) {
      // Folded twice: the hole of the quarter that shows, and its twin over each fold and over both.
      const [[x, y]] = step.holes;
      assert.ok(x >= 2 && y >= 2);
      const want = id([[x, y], [3 - x, y], [x, 3 - y], [3 - x, 3 - y]].map(id).sort());
      assert.deepEqual(step.options.map((spec) => id(spec.holes.map(id).sort()) === want), step.options.map((_, i) => String(i) === step.right));
      return;
    }
    const has = (spec, x, y) => spec.holes.some(([a, b]) => a === x && b === y);
    const good = step.options.filter((spec) => step.holes.every(([x, y]) => has(spec, x, y) && has(spec, 3 - x, y)) && spec.holes.length === step.holes.length * 2);
    assert.deepEqual(good, [right(step)]);
    assert.ok(step.holes.every(([x]) => x >= 2), "cut in the half that shows");
  });
});

test("會變的: one step all along the row, or shape and colour each repeating and both seen to repeat", () => {
  const kinds = new Set();
  many("grow", (step, level) => {
    if (step.row[0].k === "bars") {
      const n = step.row.map((spec) => spec.n);
      const by = n[1] - n[0];
      n.forEach((value, i) => assert.equal(value, n[0] + i * by));
      assert.ok(Math.min(...n) >= 1 && Math.max(...n) <= 8);
      assert.equal(right(step).n, n[step.at]);
      assert.equal(step.why, `${{ 1: "每次多一個", 2: "每次多兩個", "-1": "每次少一個", "-2": "每次少兩個" }[by]}，所以是這一個。`);
      kinds.add(by);
      return;
    }
    kinds.add("two");
    assert.equal(level, 3);
    // Whatever short part is taken to repeat for the shape and for the colour, it says the same.
    const gap = (list) => {
      for (let period = 1; period < list.length - 1; period += 1) {
        const fits = list.every((thing, i) => i === step.at || i < period || i - period === step.at || list[i - period] === thing);
        const there = [step.at - period, step.at + period].map((i) => list[i]).filter(Boolean);
        if (fits && there.length && new Set(there).size === 1) return there[0];
      }
      return null;
    };
    assert.deepEqual({ shape: right(step).shape, color: right(step).color }, { shape: gap(step.row.map((spec) => spec.shape)), color: gap(step.row.map((spec) => spec.color)) });
  });
  assert.deepEqual([...kinds].map(String).sort(), ["-1", "-2", "1", "2", "two"]);
});

// TY, 2026-12-28: 「蹺蹺板我覺得太難了 成人都很容易答錯 排隊推理也是」.
test("翹翹板: one seesaw at 中等, two at 困難, one heaviest and one lightest, and a wrong tap is told why", () => {
  const asks = new Set();
  many("weigh", (step, level, teach) => {
    const all = step.options.map(id);
    assert.deepEqual([step.scales.length, all.length], level === 3 && !teach ? [2, 3] : [1, 2]);
    const orders = logic.orders(all).filter((order) => step.scales.every(({ heavy, light }) => order.indexOf(id(heavy)) < order.indexOf(id(light))));
    assert.equal(orders.length, 1, "one order fits");
    assert.equal(id(right(step)), orders[0][step.heavy ? 0 : all.length - 1]);
    // 比較重 of two, 最重 of three.
    const word = `${all.length > 2 ? "最" : "比較"}${step.heavy ? "重" : "輕"}`;
    assert.deepEqual([logic.ask(step), logic.answer(step)], [[`誰${word}？`], [`${step.heavy ? "重的會往下" : "輕的會往上"}，它${word}。`]]);
    asks.add(`${level} ${word}`);
    // 「它翹起來了」 is only said of one that is up (or down) on some scale.
    step.options.forEach((spec, i) => {
      if (String(i) === step.right) return;
      assert.ok(step.scales.some((scale) => id(step.heavy ? scale.light : scale.heavy) === id(spec)));
      assert.equal(logic.miss(step, String(i))[0], step.heavy ? "它翹起來了，比較輕喔。" : "它往下了，比較重喔。");
    });
  });
  assert.deepEqual([...asks].sort(), ["2 比較輕", "2 比較重", "3 最輕", "3 最重", "3 比較重"].sort());
});

test("排隊: two friends and one clue at 中等, three and two at 困難, one queue, and no clue says the answer", () => {
  const asks = new Set();
  many("line", (step, level, teach) => {
    const names = step.options.map((spec) => spec.pic);
    assert.equal(names.length, level === 3 && !teach ? 3 : 2);
    const left = (set) => logic.orders(names).filter((order) => set.every((clue) => logic.holds(order, clue)));
    assert.deepEqual(left(step.clues), [step.order]);
    assert.equal(step.clues.length, names.length - 1);
    const place = { first: 0, middle: 1, last: names.length - 1 }[step.ask];
    assert.equal(right(step).pic, step.order[place]);
    // 「小狗排最前面。」 is never asked back as 「誰排第一個？」.
    assert.ok(!step.clues.some((clue) => clue.is === step.ask));
    if (names.length > 2) {
      step.clues.forEach((clue) => assert.ok(new Set(left([clue]).map((order) => order[place])).size > 1, id(step)));
      // Everyone is named, and the clues never go back to the front.
      const said = step.clues.flatMap((clue) => [clue.a, clue.b]).filter(Boolean);
      assert.deepEqual([...new Set(said)].sort(), names.slice().sort());
      if (step.clues.every((clue) => clue.is === "before")) assert.deepEqual([...new Set(said)], step.order);
      else assert.notEqual(step.clues[0].is, "before", "who stands at one end comes first");
    }
    if (!teach) asks.add(`${level} ${step.ask}`);
  });
  assert.deepEqual([...asks].sort(), ["2 first", "2 last", "3 first", "3 last", "3 middle"]);
});

test("都不一樣: one picture is missing from both its row and its column; at 困難 neither is enough alone", () => {
  many("sudo", (step, level, teach) => {
    const { size, at } = step;
    const line = (test_) => step.cells.filter((cell, i) => cell && i !== at && test_(i)).map((cell) => cell.pic);
    const row = line((i) => Math.floor(i / size) === Math.floor(at / size));
    const col = line((i) => i % size === at % size);
    for (let i = 0; i < size; i += 1) {
      [line((j) => Math.floor(j / size) === i), line((j) => j % size === i)].forEach((list) => assert.equal(new Set(list).size, list.length));
    }
    const all = new Set(step.cells.filter((cell, i) => cell && i !== at).map((cell) => cell.pic).concat(right(step).pic));
    assert.equal(all.size, size);
    assert.deepEqual([...all].filter((name) => !row.includes(name) && !col.includes(name)), [right(step).pic]);
    // The explanation names them (TY, 2026-12-25: 「圖案數獨的說明還是很不清楚」), and what it names is there.
    const names = (list) => list.slice().sort((a, b) => logic.PATTERN_PICS.indexOf(a) - logic.PATTERN_PICS.indexOf(b)).map((name) => logic.PIC_NAMES[name]).join("和");
    assert.deepEqual(logic.why(step), [`橫的這排，已經有${names(row)}。`, size === 4 ? `直的這排，已經有${names(col)}。` : null]);
    assert.deepEqual(logic.answer(step), [`只剩下${logic.PIC_NAMES[right(step).pic]}，所以放${logic.PIC_NAMES[right(step).pic]}。`]);
    assert.equal(logic.clash(step, step.right), null);
    assert.ok(step.cells.some((cell, i) => cell && i !== at && cell.pic === right(step).pic), "the answer stands somewhere too");
    if (level === 3 && !teach) { assert.ok(row.length < size - 1); assert.ok(col.length < size - 1); }
    // A wrong tap is told where that picture already is.
    step.options.forEach((spec, i) => {
      if (String(i) === step.right) return;
      assert.equal(logic.miss(step, String(i))[0], `${row.includes(spec.pic) ? "橫的" : "直的"}這排，圖案不能重複出現。`);
      assert.deepEqual([logic.clash(step, i).side, logic.clash(step, String(i)).pick], [row.includes(spec.pic) ? "row" : "col", i]);
      assert.ok(row.includes(spec.pic) || col.includes(spec.pic));
    });
  });
});

test("轉一轉 at 困難: a piece turned over never becomes the answer by turning", () => {
  const m = math.maker(seeded(9), {});
  const turns = (cells) => new Set([0, 1, 2, 3].map((q) => id(logic.turned(cells, q))));
  for (let i = 0; i < 500; i += 1) {
    const step = logic.makeMirror(m);
    assert.equal(new Set(step.options.map(id)).size, 4);
    const all = turns(step.piece.cells);
    assert.deepEqual(step.options.map((spec, at) => (all.has(id(logic.settle(spec.cells))) ? at : -1)).filter((at) => at >= 0), [Number(step.right)]);
    assert.equal(id(logic.turned(step.piece.cells, step.quarters)), id(right(step).cells));
    assert.ok(step.over.length >= 1);
    step.over.forEach((at) => {
      assert.ok(turns(logic.flipped(step.piece.cells)).has(id(logic.settle(step.options[at].cells))));
      assert.equal(logic.miss(step, String(at))[0], "這一個翻過來了，不是用轉的。");
    });
  }
});

test("缺哪一塊 with two rules: only the right card keeps every row and column all different in shape and colour", () => {
  const m = math.maker(seeded(10), {});
  for (let i = 0; i < 500; i += 1) {
    const step = logic.makeTwoRules(m);
    const fits = (spec) => {
      const cells = step.cells.map((cell, at) => (at === step.at ? spec : cell));
      return [0, 1, 2].every((n) => [cells.filter((_, at) => Math.floor(at / 3) === n), cells.filter((_, at) => at % 3 === n)]
        .every((list) => new Set(list.map((cell) => cell.shape)).size === 3 && new Set(list.map((cell) => cell.color)).size === 3));
    };
    assert.deepEqual(step.options.map((spec, at) => (fits(spec) ? at : -1)).filter((at) => at >= 0), [Number(step.right)]);
  }
});

test("every line of the harder kinds is recorded, and the old kinds still work the same", () => {
  const manifest = JSON.parse(read("audio/manifest.json"));
  logic.lines().forEach((line) => assert.ok(manifest.byText[line] && fs.existsSync(path.join(root, manifest.byText[line])), line));
  const all = new Set(math.lines());
  HARD.forEach((key) => many(key, (step) => {
    const said = logic.prompt(step).concat(logic.answer(step), logic.show(step) || []);
    if (step.options) step.options.forEach((_, i) => { if (String(i) !== step.right) said.push(...logic.miss(step, String(i))); });
    said.forEach((line) => assert.ok(all.has(line), line));
  }, 60));
  logic.pics().forEach((name) => assert.ok(fs.existsSync(path.join(root, "img", "zhuyin", `${name}.webp`)), name));
  const step = base.make("odd", math.maker(seeded(1), {}), math.levelOf(2));
  assert.deepEqual(logic.prompt(step), base.prompt(step));
  const html = read("index.html");
  assert.ok(html.indexOf("js/logic.js") < html.indexOf("js/logic-hard.js") && html.indexOf("js/logic-hard.js") < html.indexOf("js/math.js"));
});

// TY, 2026-12-24: 「從上面看的解答 可以用動畫解釋嗎」. The pile itself tilts (math-art pileFrom).
test("從上面看: every pile tilts from the picture of the question to the picture of the right card", () => {
  const paths = (svg) => [...svg.matchAll(/<path d="M([^"]+?) Z" fill="(#[0-9a-f]+)"/g)].map((m) => ({ points: m[1].split(" L").map((pair) => pair.split(" ").map(Number)), fill: m[2] }));
  logic.piles().forEach(({ heights }) => {
    const list = logic.blocksOf(heights);
    assert.equal(art.pileFrom(heights, list, 0), art.pile(heights, list), "it starts as the pile of the question");
    // From above: what lies on top of every floor square is the square of the card, in the same place.
    const last = new Map();
    paths(art.pileFrom(heights, list, 1)).forEach((path) => last.set(path.points[0].map((n) => n / 40).join(), path));
    const card = paths(art.topView(heights));
    assert.equal(last.size, card.length);
    card.forEach((path) => {
      const seen = last.get(path.points[0].map((n) => n / 26).join());
      assert.equal(seen.fill, path.fill, JSON.stringify(heights));
      assert.deepEqual(seen.points.map((pair) => pair.map((n) => n / 40)), path.points.map((pair) => pair.map((n) => n / 26)));
    });
    // On the way nothing leaves the picture, and the sides only get lower.
    let side = Infinity;
    [0, 0.2, 0.4, 0.6, 0.8, 0.95].forEach((t) => {
      const svg = art.pileFrom(heights, list, t);
      const [left, top, w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
      const all = paths(svg);
      all.forEach((path) => path.points.forEach(([x, y]) => assert.ok(x >= left && x <= left + w && y >= top && y <= top + h, `${t} ${JSON.stringify(heights)}`)));
      const left0 = all[all.length - 2].points;
      const tall = left0[3][1] - left0[0][1];
      assert.ok(tall < side && tall > 0);
      side = tall;
    });
  });
});

// TY, 2026-12-25: 「這個說明也要動畫」. The missing blocks go in one by one (math-art boxFill).
test("還缺幾塊: the blocks go in one by one, always into a place that can be seen, and nothing leaves the picture", () => {
  const inside = (svg, name) => {
    const [left, top, w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
    const walk = (part, dx, dy) => [...part.matchAll(/<path d="M([^"]+?) Z" fill/g)].forEach((m) => m[1].split(" L").forEach((pair) => {
      const [x, y] = pair.split(" ").map(Number);
      assert.ok(x + dx >= left && x + dx <= left + w && y + dy >= top && y + dy <= top + h, `${name}: ${x + dx},${y + dy}`);
    }));
    const groups = [...svg.matchAll(/<g (?:opacity="[\d.]+" )?transform="translate\((-?[\d.]+) (-?[\d.]+)\)">(.*?)<\/g>/g)];
    groups.forEach((m) => walk(m[3], Number(m[1]), Number(m[2])));
    walk(svg.replace(/<g [^>]*>.*?<\/g>/g, ""), 0, 0);
  };
  const numbers = (svg) => [...svg.matchAll(/<text[^>]*>(\d+)</g)].map((m) => Number(m[1])).sort((a, b) => a - b);
  [2, 3].forEach((high) => logic.piles().filter(({ heights }) => heights.flat().every((h) => h <= high)).forEach(({ heights, n }) => {
    const name = `${JSON.stringify(heights)} ${high}`;
    const [nx, ny] = [heights.length, heights[0].length];
    const gaps = art.gaps(heights, high);
    assert.equal(gaps.length, nx * ny * high - n);
    if (!gaps.length || gaps.length > 7) return;
    const taken = new Set(logic.blocksOf(heights).map(({ x, y, z }) => `${x},${y},${z}`));
    gaps.forEach(({ x, y, z }, count) => {
      assert.ok(z === 0 || taken.has(`${x},${y},${z - 1}`), `${name}: it stands on something`);
      for (let k = 1; k < 4; k += 1) assert.ok(!taken.has(`${x + k},${y},${z}`) && !taken.has(`${x},${y + k},${z}`) && !taken.has(`${x},${y},${z + k}`) && !taken.has(`${x + k},${y + k},${z + k}`), `${name}: seen`);
      [0.01, 0.5, 0.99].forEach((drop) => inside(art.boxFill(heights, high, { count, drop, room: 1 }), name));
      taken.add(`${x},${y},${z}`);
      const now = numbers(art.boxFill(heights, high, { count: count + 1, room: 1 }));
      assert.ok(now.includes(count + 1), `${name}: the number of the one that landed`);
    });
    [0.3, 0.7, 1].forEach((open) => inside(art.boxFill(heights, high, { count: gaps.length, open, room: 1 }), name));
    assert.deepEqual(numbers(art.boxFill(heights, high, { count: gaps.length, open: 1 })), gaps.map((_, i) => i + 1));
  }));
  const step = { type: "fill", key: "fill", heights: [[2, 1], [1, 1]], high: 2, n: 3, right: "3", cards: ["3", "4"] };
  assert.deepEqual(math.showLines(step), ["一", "二", "三", "還缺三塊。"]);
});

// TY, 2026-12-25: 「說明加上動畫」 (剪紙).
test("剪紙: the paper opens to the picture of the right card, each hole and its twin as far from the fold", () => {
  const holesOf = (svg) => [...svg.matchAll(/<(?:circle|ellipse) cx="([\d.]+)" cy="([\d.]+)" r[x]?="7\.5"/g)].map((m) => `${Math.round(m[1])},${Math.round(m[2])}`).sort();
  many("fold", (step) => {
    if (step.twice) {
      const done = art.paperTwice(step.holes, show.last(step, { answer: ["打開兩次，一個洞變四個！"], show: [] }));
      const four = new Set(holesOf(done));
      assert.deepEqual([...four].sort(), holesOf(art.paper(step.options[Number(step.right)].holes)));
      assert.equal((done.match(/r="11"/g) || []).length, 4);
      return;
    }
    assert.equal(art.paperFrom(step.holes, { open: 0 }), art.paper(step.holes, true), "it starts as the paper of the question");
    const end = art.paperFrom(step.holes, show.last(step, { answer: ["打開來，兩邊的洞一樣。"], show: [] }));
    assert.deepEqual(holesOf(end), holesOf(art.paper(step.options[Number(step.right)].holes)));
    step.options.forEach((option, i) => { if (String(i) !== step.right) assert.notDeepEqual(holesOf(end), holesOf(art.paper(option.holes))); });
    assert.equal((end.match(/r="11"/g) || []).length, step.holes.length * 2, "both of each pair are marked");
  });
});

// TY, 2026-12-25: 「題目說明不清楚 小朋友很難理解」 (都不一樣).
test("the questions say what to look at, and the row and the column light up as they are said", () => {
  assert.equal(base.LINES.gapAsk, "看看旁邊，問號要放哪一個？");
  assert.match(logic.HARD_LINES.viewAsk, /小鳥/);
  assert.match(logic.HARD_LINES.fillAsk, /盒子/);
  assert.match(logic.HARD_LINES.overAsk, /兩張/);
  assert.match(logic.HARD_LINES.foldAsk, /紙/);
  assert.match(logic.HARD_LINES.sudoAsk, /^橫的這排，圖案不能重複出現。直的這排，圖案也不能重複出現。/);
  many("sudo", (step, level, teach) => {
    const lit = show.lights(step);
    assert.deepEqual(lit.map(({ row, col }) => (row ? "row" : col ? "col" : "")), ["row", "col", ""]);
    assert.ok(lit[0].at < lit[1].at && lit[1].at < lit[2].at);
    if (!teach) assert.equal(math.askText(step), "問號要放哪一個？", "the screen has only the short question");
    const all = step.cells.map((_, i) => i);
    const row = all.filter((i) => show.rowOf(step, i));
    const col = all.filter((i) => show.colOf(step, i));
    assert.equal(row.length, step.size);
    assert.equal(col.length, step.size);
    assert.deepEqual(row.filter((i) => col.includes(i)), [step.at]);
    // What the rule needs is in sight: every other card is in the lit row or column.
    if (!teach) step.options.forEach((option, i) => {
      if (String(i) === step.right) return;
      assert.ok(row.concat(col).some((at) => at !== step.at && id(step.cells[at]) === id(option)), "a wrong card is there already, in the row or the column");
    });
  });
});
