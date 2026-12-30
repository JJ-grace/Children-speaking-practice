// The kinds of 學數學 that begin at 簡單 (js/math-start.js; TY, 2026-12-25: 「數學題型再新增一些」「16 種都做」).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const start = require("../js/math-start.js");
const art = require("../js/math-start-art.js");
const show = require("../js/math-show.js");

function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const id = (step) => JSON.stringify(step);
// Every question of a kind at every level, taught ones too.
function many(key, fn, times = 240) {
  const rng = seeded(31);
  math.LEVELS.forEach((level) => {
    for (let i = 0; i < times; i += 1) {
      const teach = i % 8 === 0;
      const step = start.make(key, math.maker(rng, {}), level, teach);
      const cards = step.cards || step.options.map((spec) => JSON.stringify(spec));
      assert.equal(new Set(cards).size, teach ? 2 : level.cards, id(step));
      if (step.options) assert.equal(new Set(step.options.map((spec) => (art.KINDS.includes(spec.k) ? art.spec(spec) : spec.pic))).size, step.options.length, id(step));
      assert.ok(step.cards ? step.cards.filter((card) => card === step.right).length === 1 : step.options[Number(step.right)], id(step));
      fn(step, level.id, teach);
    }
  });
}
const right = (step) => step.options[Number(step.right)];

test("nothing of js/math-space.js is taken away by a name that is there twice", () => {
  const base = require("../js/math-space.js");
  const more = ["IDEAS", "KEYS", "make", "ask", "askText", "prompt", "answer", "miss", "show", "lines", "pics"];
  assert.deepEqual(Object.keys(base).filter((name) => base[name] !== start[name]), more.slice().sort((a, b) => Object.keys(base).indexOf(a) - Object.keys(base).indexOf(b)));
});

test("放進哪個洞: the hole of its own shape, turned only when that can be seen", () => {
  const seen = new Set();
  many("hole", (step, level, teach) => {
    assert.equal(right(step).shape, step.it);
    assert.equal(Boolean(step.turn), level === 3 && !teach);
    if (step.turn) assert.ok(!["circle", "square", "cross", "star", "bar"].includes(step.it), id(step));
    seen.add(step.it);
  });
  assert.equal(seen.size, start.BLOCK_NAMES.length);
});

test("另外一半: the other half of the same picture, and only its first half is shown", () => {
  many("rest", (step) => {
    assert.equal(right(step).pic, step.it);
    assert.ok(step.options.every((spec) => spec.side === step.side));
    assert.ok(art.board(step).includes(step.side === "low" ? 'viewBox="0 0 100 50"' : 'viewBox="0 0 50 100"'));
    assert.ok(!art.board(step).includes(step.side === "low" ? 'viewBox="0 50 100 50"' : 'viewBox="50 0 50 100"'));
  });
});

test("躲著的是誰: less than half of the animal looks out", () => {
  Object.values(start.HIDERS).forEach(([, seen]) => assert.ok(seen >= 28 && seen <= 45));
  many("hide", (step) => assert.equal(right(step).pic, step.it));
});

test("圍牆裡面: the wall is one line round all of the yard; just one is inside (or outside)", () => {
  many("fence", (step, level, teach) => {
    const has = new Set(step.yard.map(String));
    const line = art.wallOf(step.yard);
    // As long as all the sides there are, so there is no second line round a hole.
    const sides = step.yard.reduce((sum, cell) => sum + start.beside(cell).filter((one) => !has.has(String(one))).length, 0);
    assert.equal(line.length, sides, id(step));
    assert.equal(new Set(line.map(String)).size, line.length, "it never touches itself");
    step.spots.forEach((spot) => { assert.equal(has.has(String(spot.cell)), spot.in); assert.ok(spot.cell[0] < step.field[0] && spot.cell[1] < step.field[1]); });
    assert.equal(new Set(step.spots.map((spot) => String(spot.cell))).size, step.spots.length);
    const found = step.spots.filter((spot) => spot.in !== Boolean(step.out));
    assert.deepEqual(found.map((spot) => spot.who), [right(step).pic]);
    if (step.out) assert.ok(level === 3 && !teach);
    // Those outside stand in a bend of the wall.
    step.spots.filter((spot) => !spot.in).forEach((spot) => assert.ok(start.beside(spot.cell).filter((one) => has.has(String(one))).length >= 2));
    // Nothing gives it away before the answer.
    assert.ok(art.board(step).includes('fill="none"') && !art.board(step).includes("#cfe9b8"));
  });
});

test("住在幾樓: counted from the ground, up and down", () => {
  many("floor", (step, level, teach) => {
    assert.equal(right(step).pic, step.who[step.n - 1]);
    if (level === 3 && !teach) assert.equal(step.n, step.from + step.by); else assert.ok(step.n >= 2);
    const floors = start.show(step);
    assert.ok(start.answer(step)[0].endsWith(`${floors[floors.length - 1]}。`), id(step));
    assert.equal(show.last(step, { answer: start.answer(step), show: floors, why: [] }).lit, floors.length);
  });
  assert.equal(new Set(start.FLOOR_WAYS.map(String)).size, 10);
});

test("一人一個: so many are missing, the picture shows no empty places before the answer", () => {
  many("lack", (step, level, teach) => {
    assert.equal(step.have + step.n, step.animals * step.each);
    assert.ok(step.have >= 1 && step.n >= 1 && step.n <= 4);
    assert.equal(step.each, level === 3 && !teach ? 2 : 1);
    const [who, food] = start.MEALS[step.at];
    const count = (svg, name) => svg.split(`/${name}.webp`).length - 1;
    [art.board(step), art.scene(step, { fed: step.have, gaps: true, miss: step.n })].forEach((svg) => { assert.equal(count(svg, who), step.animals); assert.equal(count(svg, food), step.have); });
    assert.ok(!art.board(step).includes("stroke-dasharray"));
  });
});

test("從小排到大: just one row fits, and no row would be right from its other end", () => {
  many("sizes", (step, level) => {
    const up = (row) => row.every((n, i) => !i || n > row[i - 1]);
    const down = (row) => row.every((n, i) => !i || n < row[i - 1]);
    assert.ok(level > 1 || !step.down);
    step.options.forEach((spec, i) => {
      assert.equal((step.down ? down : up)(spec.row), String(i) === step.right, id(step));
      if (String(i) !== step.right) assert.ok(!up(spec.row) && !down(spec.row), id(step));
    });
  });
});

test("一開始和最後: the right one of its place, every picture of a story is another one", () => {
  const places = new Set();
  many("stage", (step, level, teach) => {
    const order = step.options.map((spec) => spec.at).sort();
    assert.equal(right(step).at, step.ask === "first" ? order[0] : step.ask === "last" ? order[order.length - 1] : step.ask === "second" ? order[1] : order[2], id(step));
    assert.equal(["second", "third"].includes(step.ask), level === 3 && !teach);
    places.add(`${step.story} ${step.ask}`);
  });
  assert.equal(places.size, Object.keys(start.STORIES).length * 4);
});

test("可以放一起: just one belongs there, and it is not in the basket yet", () => {
  many("basket", (step) => {
    const [, those, others] = start.THINGS_OF[step.kind];
    assert.ok(step.inside.length === 3 && step.inside.every((one) => those[one] && one !== step.it));
    assert.deepEqual(step.options.map((spec) => spec.pic).filter((one) => those[one]), [step.it], id(step));
    assert.ok(others.every((one) => !those[one]));
  });
});

test("哪一杯最多: one has the most (or the least) in it, to be seen at a glance", () => {
  many("water", (step, level, teach) => {
    const much = step.options.map(start.muchOf).sort((a, b) => a - b);
    assert.equal(start.muchOf(right(step)), step.least ? much[0] : much[much.length - 1]);
    much.slice(1).forEach((one, i) => assert.ok(one - much[i] >= 0.1, id(step)));
    if (level === 1 || teach) assert.ok(!step.least);
    assert.equal(new Set(step.options.map((spec) => spec.high)).size === 1, level === 3 && !teach);
  });
});

test("青蛙跳: it lands on a pad that is there, each jump counted", () => {
  many("hop", (step) => {
    assert.equal(step.n, step.from + step.by * step.size);
    assert.ok(step.from >= 1 && step.from <= step.pads && step.n >= 1 && step.n <= step.pads, id(step));
    assert.ok(step.cards.map(Number).every((card) => card >= 1 && card <= step.pads && card !== step.from), id(step));
    assert.equal(start.show(step).length, Math.abs(step.by));
    assert.ok(start.ask(step)[0].startsWith("青蛙從旗子出發，"));
    [art.board(step), art.scene(step, { go: Math.abs(step.by), ok: true })].forEach((svg) => assert.equal(svg.split(`fill="${art.kit.START}"`).length - 1, 1, "the pad it begins on"));
    assert.equal(show.last(step, { answer: start.answer(step), show: start.show(step), why: [] }).go, Math.abs(step.by));
  });
});

test("球在哪裡: what is said leaves one box, and all of it is on the screen too", () => {
  many("boxes", (step) => {
    const said = start.prompt(step).join("");
    if (step.teach) return;
    const left = step.options.filter((spec) => !step.not.includes(spec.color) && (step.size === undefined || spec.size === step.size));
    assert.deepEqual(left, [right(step)], id(step));
    step.not.forEach((color) => assert.ok(said.includes(start.COLOR_NAMES[color]) && start.askText(step).includes(start.COLOR_NAMES[color])));
    assert.ok(!said.includes(start.COLOR_NAMES[step.it]));
  });
});

test("哪一疊會倒: by where the middle of what lies above is, and never a close call", () => {
  assert.ok(start.falls([0, 0.3, 0.9]) && !start.falls([0, 0.2, 0.4]) && start.falls([0, 0.4, 0.8]));
  many("topple", (step, level, teach) => {
    step.options.forEach((spec, i) => {
      const most = Math.max(...start.overhang(spec.x));
      assert.equal(start.falls(spec.x) !== step.stand, String(i) === step.right, id(step));
      assert.ok(most >= 0.08 || most <= -0.2, id(step));
    });
    if (step.stand) assert.ok(level === 3 && !teach);
  }, 80);
});

test("裝滿十顆: always ten together", () => {
  many("ten", (step, level, teach) => {
    assert.equal(step.have + step.n, 10);
    assert.equal(step.loose, level === 3 && !teach);
    assert.equal(art.board(step).split('fill="#fff6ea"').length - 1, step.have);
  });
});

test("密碼: the numbers of the three signs, in their order", () => {
  many("code", (step) => {
    assert.equal(new Set(step.digits).size, step.signs.length);
    assert.deepEqual(right(step).list, step.lock.map((i) => step.digits[i]));
  });
});

test("轉過來的積木: the same pile from another side, the others are other piles, no block hidden", () => {
  const ways = new Set();
  many("spin", (step) => {
    const way = start.anyWay(step.cells);
    ways.add(way);
    step.options.forEach((spec, i) => { assert.equal(start.anyWay(spec.cells) === way, String(i) === step.right, id(step)); assert.equal(spec.cells.length, step.cells.length); assert.ok(start.seenAll(spec.cells)); });
    assert.ok(step.by >= 1 && step.by <= 3 && start.seenAll(step.cells));
    let cells = step.cells;
    for (let i = 0; i < step.by; i += 1) cells = start.turnPile(cells);
    assert.deepEqual(cells, right(step).cells);
    // Turned to its end in the explanation, it looks as on the card.
    const bare = (svg) => svg.match(/fill="#\w+"/g).sort().join();
    assert.equal(bare(art.startTools.spun(step.cells, step.by, 100)), bare(art.startTools.spun(cells, 0, 100)));
  }, 60);
  assert.ok(ways.size >= 6);
});

test("no kind of card is drawn by two modules", () => {
  const hard = require("../js/logic-hard.js");
  const rng = seeded(9);
  hard.KEYS.forEach((key) => { for (let i = 0; i < 40; i += 1) (hard.make(key, math.maker(rng, {}), math.levelOf(3), i === 0).options || []).forEach((spec) => assert.ok(!art.KINDS.includes(spec.k), `${key}: ${spec.k}`)); });
  assert.equal(new Set(art.KINDS).size, art.KINDS.length);
});

test("at 簡單 three of them make a round, and who has met all the others gets them next", () => {
  const decks = [...new Set(start.START.filter((idea) => !idea.from).map((idea) => idea.deck))];
  decks.forEach((deck) => {
    const keys = start.START.filter((idea) => idea.deck === deck && !idea.from).map((idea) => idea.key);
    const round = math.makeRound(1, { deck }, seeded(3));
    // 放一起 and the two beside it have a memory game with them (js/math-memory.js).
    assert.deepEqual(round.keys.filter((key) => !math.IDEAS.find((idea) => idea.key === key).once), keys);
    assert.ok(round.steps.length >= 8 && round.steps.length <= 9);
    keys.forEach((_, i) => assert.ok(round.steps[2 * i].teach && !round.steps[2 * i + 1].teach));
    assert.equal(math.doneLine(round), math.LINES.doneMixed);
  });
  const known = ["add-ok1", "add-ok2", "sub-ok1", "sub-ok2"];
  let met = math.KEYS.filter((key) => !start.START_KEYS.includes(key));
  let deck = "look";
  const next = [];
  for (let i = 0; i < decks.length; i += 1) {
    deck = math.nextDeck(deck, known, met);
    next.push(deck);
    met = met.concat(math.makeRound(1, { deck, met }, seeded(i)).keys);
  }
  assert.deepEqual(next.slice().sort(), decks.slice().sort());
  assert.equal(math.nextDeck("order", known, met), "again", "then all go on by turns");
});

test("every line is recorded and on one line, every picture is there", () => {
  const clips = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8")).byText;
  const known = new Set(start.lines());
  start.START_KEYS.forEach((key) => many(key, (step) => {
    [start.prompt(step), start.answer(step), start.show(step), start.miss(step)].flat().forEach((line) => assert.ok(known.has(line) && clips[line], line));
    assert.ok(!/比你/.test(start.prompt(step).join("")));
    [start.askText(step), math.answerText(step)].forEach((line) => assert.ok(line.length <= 14, line));
  }, 60));
  start.pics().forEach((name) => assert.ok(fs.existsSync(path.join(__dirname, "../img/zhuyin", `${name}.webp`)), name));
  const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  ["js/math-space.js", "js/math-start.js", "js/math.js", "js/math-space-art.js", "js/math-start-art.js", "js/math-show.js", "js/app.js"].reduce((before, file) => { assert.ok(html.indexOf(file) > html.indexOf(before), file); return file; });
});
