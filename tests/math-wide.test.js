// The kinds of 學數學 from the sketches 50 to 64 (js/math-wide.js; TY, 2026-12-28: 「學數學題型再增加」「不要49」).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const wide = require("../js/math-wide.js");
const art = require("../js/math-wide-art.js");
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
const fromOf = (key) => wide.WIDE.find((idea) => idea.key === key).from || 1;
// Every question of a kind at every level it has, taught ones too.
function many(key, fn, times = 240) {
  const rng = seeded(47);
  math.LEVELS.filter((level) => level.id >= fromOf(key)).forEach((level) => {
    for (let i = 0; i < times; i += 1) {
      const teach = i % 8 === 0;
      const step = wide.make(key, math.maker(rng, {}), level, teach);
      const cards = step.cards || step.options.map((spec) => JSON.stringify(spec));
      assert.equal(new Set(cards).size, teach ? 2 : level.cards, id(step));
      if (step.options) assert.equal(new Set(step.options.map((spec) => (art.KINDS.includes(spec.k) ? art.spec(spec) : spec.pic))).size, step.options.length, id(step));
      assert.ok(step.cards ? step.cards.filter((card) => card === step.right).length === 1 && step.cards.every((card) => /^\d+$/.test(card)) : step.options[Number(step.right)], id(step));
      fn(step, level.id, teach);
    }
  });
}
const right = (step) => step.options[Number(step.right)];

test("nothing of js/math-start.js is taken away by a name that is there twice", () => {
  const base = require("../js/math-start.js");
  const more = ["IDEAS", "KEYS", "make", "ask", "askText", "prompt", "answer", "miss", "show", "lines", "pics"];
  assert.deepEqual(Object.keys(base).filter((name) => base[name] !== wide[name]).sort(), more.slice().sort());
  assert.equal(new Set(math.KEYS).size, math.KEYS.length);
  assert.equal(new Set(art.KINDS).size, art.KINDS.length);
});

test("球滾下來: slow or quick, the ball ends in one cup for sure", () => {
  const cups = new Set();
  many("roll", (step, level, teach) => {
    const n = step.colors.length;
    // Counted here once more, from the boards alone: it leaves a board at the lower end and falls straight down.
    const endOf = (off) => {
      let [x, y] = [step.x, 0];
      const met = [];
      for (;;) {
        const under = step.boards.map(([x1, y1, x2, y2], i) => ({ i, x1, x2, low: y2 > y1 ? 1 : -1, deep: Math.max(y1, y2), on: y1 + ((y2 - y1) * (x - x1)) / (x2 - x1) })).filter((one) => x >= one.x1 && x <= one.x2 && one.on > y).sort((a, b) => a.on - b.on)[0];
        if (!under) break;
        // Never near one of its ends.
        assert.ok(x - under.x1 >= 14 && under.x2 - x >= 14, id(step));
        met.push(under.i);
        // What it fell past on the way was well beside it.
        step.boards.forEach(([x1, y1, x2, y2]) => { if (Math.min(y1, y2) > y && Math.max(y1, y2) < under.on && !(x >= x1 && x <= x2)) assert.ok(x < x1 - 9 || x > x2 + 9, id(step)); });
        x = under.low > 0 ? under.x2 + off : under.x1 - off;
        y = under.deep;
      }
      return { met: met.join(), cup: step.colors.map((_, i) => i).find((i) => Math.abs(wide.cupX(i, n) - x) <= wide.ROLL.cupHalf - 7) };
    };
    const ends = [];
    for (let off = wide.SLOW; off <= wide.QUICK; off += 1) ends.push(endOf(off));
    assert.ok(ends.every((one) => one.cup === Number(step.right) && one.met === ends[0].met), id(step));
    assert.equal(ends[0].met.split(",").length, step.rows);
    assert.equal(step.boards.length, step.rows + (level === 3 && !teach ? 1 : 0));
    // The cards stand as the cups do, and the picture before the answer shows no way.
    assert.deepEqual(step.options.map((spec) => spec.color), step.colors);
    assert.ok(!art.board(step).includes("stroke-dasharray"));
    if (!teach) cups.add(`${n}:${step.right}`);
  });
  assert.equal(cups.size, 7, "every cup comes");
});

test("誰拍的照片: just one of them sees it like that", () => {
  // The front looks to PLACE[turn]; who stands there sees the front, who stands across sees the back. For who stands
  // beside it the front is on the right hand or on the left hand.
  const PLACE = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const seen = new Set();
  many("photo", (step, level, teach) => {
    const front = PLACE[step.turn];
    const view = ({ place }) => {
      const [x, y] = PLACE[place];
      const facing = x * front[0] + y * front[1];
      if (facing) return facing > 0 ? "front" : "back";
      // Looking to the middle, (-x, -y); its right hand is a quarter clockwise on (y down): (y, -x).
      return front[0] * y + front[1] * -x > 0 ? "sideR" : "sideL";
    };
    step.spots.forEach((spot) => assert.equal(spot.view, view(spot), id(step)));
    const found = step.spots.filter((spot) => art.seenFrom(step.thing, spot.view) === art.seenFrom(step.thing, step.view));
    assert.deepEqual(found.map((spot) => spot.who), [right(step).pic], id(step));
    assert.equal(new Set(step.spots.map((spot) => spot.who)).size, step.spots.length);
    assert.equal(step.spots.length, teach ? 2 : level + 1);
    seen.add(`${step.thing} ${step.view}`);
  }, 480);
  assert.equal(seen.size, 16);
  wide.PHOTO_THINGS.forEach((thing) => assert.equal(new Set(["front", "back", "sideL", "sideR"].map((view) => art.seenFrom(thing, view))).size, 4));
});

test("都會走到: only one square is on the way of both", () => {
  const seen = new Set();
  many("meet", (step) => {
    const n = step.size;
    const both = step.cells.filter((_, i) => Math.floor(i / n) === step.row && i % n === step.col);
    assert.deepEqual(both, [right(step)], id(step));
    assert.equal(new Set(step.cells.map(id)).size, n * n, "no two squares alike");
    step.options.forEach((spec) => assert.ok(step.cells.some((cell) => id(cell) === id(spec))));
    seen.add(`${step.side} ${step.end}`);
    const last = show.last(step, { answer: [], show: [] });
    assert.deepEqual([last.a, last.b], [n, n]);
  });
  assert.equal(seen.size, 4);
});

test("猜數字: of all the numbers on the line just one fits", () => {
  const ZH = (n) => wide.zh(n);
  const seen = new Set();
  many("clue", (step, level) => {
    const said = wide.ask(step).join("");
    const fits = Array.from({ length: step.top }, (_, i) => i + 1).filter((n) => n > step.low && n < step.high && !step.not.includes(n));
    assert.deepEqual(fits, [step.n], id(step));
    assert.ok(said.startsWith(`比${ZH(step.low)}大，比${ZH(step.high)}小，`) && step.not.every((n) => said.includes(`不是${ZH(n)}，`)), said);
    assert.ok(step.cards.every((card) => Number(card) >= 1 && Number(card) <= step.top + 1), id(step));
    assert.equal(show.last(step, { answer: wide.answer(step), show: wide.show(step) }).out.length, step.top - 1);
    assert.ok(level === 3 || step.top === 10);
    seen.add(said);
  }, 800);
  assert.ok(seen.size >= 70, String(seen.size));
});

test("數字機器: the two numbers leave only one thing that it can do", () => {
  const all = Object.values(wide.MILL_RULES).map(([does]) => does);
  const seen = new Set();
  many("mill", (step, level) => {
    const could = all.filter((does) => step.rows.every(([a, b]) => does(a) === b));
    assert.equal(could.length, 1, id(step));
    assert.equal(could[0](step.c), step.n);
    // Nor do the two add up to the same (3 to 7, 6 to 4).
    assert.notEqual(step.rows[0][0] + step.rows[0][1], step.rows[1][0] + step.rows[1][1]);
    assert.equal(new Set(step.rows.map(([a]) => a).concat(step.c)).size, 3);
    assert.ok(step.n >= 1 && step.n <= 20 && (level === 3 || step.n <= 10));
    seen.add(`${step.rule} ${step.c}`);
  }, 960);
  assert.ok(seen.size >= 60, String(seen.size));
});

test("兩個圈圈: every place comes, and the picture shows no answer", () => {
  const seen = new Set();
  many("hoops", (step, level, teach) => {
    const inFirst = step.it.color === step.color;
    const inSecond = step.it.shape === step.shape;
    assert.equal(right(step).zone, inFirst ? (inSecond ? "both" : "first") : inSecond ? "second" : "none", id(step));
    step.inside.first.forEach((one) => assert.equal(wide.zoneOf(one, step.color, step.shape), "first"));
    step.inside.second.forEach((one) => assert.equal(wide.zoneOf(one, step.color, step.shape), "second"));
    if (!teach) { assert.deepEqual(step.options.map((spec) => spec.zone), wide.ZONES); seen.add(step.zone); }
    // The same picture whatever place is right, but for the thing itself.
    assert.ok(!art.board(step).includes("#d8f0d3"));
  });
  assert.equal(seen.size, 4);
});

test("圖案是幾: worked out from the sums alone, just one number", () => {
  const seen = new Set();
  many("worth", (step) => {
    const names = Array.from(new Set(step.rows.flatMap((row) => [row.a, row.b])));
    const fits = new Set();
    const go = (i, values) => {
      if (i === names.length) { if (step.rows.every((row) => values[row.a] + values[row.b] === row.n)) fits.add(values[step.it]); return; }
      for (let n = 0; n <= 20; n += 1) go(i + 1, Object.assign({}, values, { [names[i]]: n }));
    };
    go(0, {});
    assert.deepEqual([...fits], [step.n], id(step));
    assert.equal(new Set(Object.values(step.values)).size, names.length, "every picture has another number");
    seen.add(wide.ask(step).join(""));
  }, 400);
  assert.ok(seen.size >= 100, String(seen.size));
});

test("數字表: ten to a row, the number is worked out from one two steps away", () => {
  const seen = new Set();
  many("grid", (step, level, teach) => {
    const at = (r, c) => step.from + 10 * r + c;
    assert.equal(at(step.r, step.c), step.n);
    // The piece does not go over the edge of the table.
    assert.ok(((step.from - 1) % 10) + 2 <= 9 && at(2, 2) <= 100, id(step));
    const shown = step.seen.map(([r, c]) => at(r, c));
    assert.ok(!shown.includes(step.n) && step.cards.every((card) => !shown.includes(Number(card))), id(step));
    if (!teach) assert.ok(step.seen.every(([r, c]) => Math.abs(r - step.r) + Math.abs(c - step.c) >= 2));
    const by = { right: 1, left: -1, down: 10, up: -10 };
    assert.equal(wide.gridWay(step).reduce((sum, way) => sum + by[way], at(...step.start)), step.n);
    // The number is not in the picture yet.
    assert.ok(!art.board(step).includes(`>${step.n}<`));
    // 一百 is not recorded: never the answer.
    assert.ok(step.n <= 99);
    seen.add(step.n);
  }, 1600);
  assert.ok(seen.size >= 70, String(seen.size));
});

test("a question in parts: every part that lights up is in the picture", () => {
  ["clue", "mill", "hoops", "worth", "grid"].forEach((key) => many(key, (step) => {
    const parts = wide.sayParts(step);
    assert.equal(parts.length, wide.ask(step).length, id(step));
    parts.filter(Boolean).forEach((name) => assert.ok(key === "worth" && name === "ask" ? true : art.board(step).includes(`data-say="${name}"`), `${key} ${name}`));
  }, 40));
  assert.deepEqual(math.sayParts({ key: "hop" }), []);
});

test("中等 and 困難: the new ones come two a round, then every sort has its turn and the first numbers stay", () => {
  const sums = ["add-ok1", "add-ok2", "sub-ok1", "sub-ok2"];
  [2, 3].forEach((level) => {
    const rng = seeded(level);
    const kinds = math.IDEAS.filter((idea) => !(idea.from > level)).map((idea) => idea.key);
    const mine = wide.WIDE_KEYS.filter((key) => kinds.includes(key));
    let met = math.KEYS.filter((key) => !wide.WIDE_KEYS.includes(key));
    let rounds = 0;
    while (mine.some((key) => !met.includes(key)) && rounds < 20) { met = Array.from(new Set(met.concat(math.makeRound(level, { met, known: sums }, rng).keys))); rounds += 1; }
    assert.ok(rounds <= Math.ceil(mine.length / 2), `${level}: ${rounds} rounds`);
    // Who has met all of them. times: when each was asked last.
    const times = {};
    const count = {};
    const total = 200;
    for (let i = 0; i < total; i += 1) {
      const round = math.makeRound(level, { met, known: sums, times }, rng);
      assert.equal(round.steps.length, 8);
      new Set(round.steps.map((step) => (math.isNumber(step.key) ? "number" : math.isSum(step.key) ? "sum" : math.sortOf(step.key)))).forEach((sort) => { count[sort] = (count[sort] || 0) + 1; });
      round.steps.forEach((step, k) => { times[step.key] = 1e6 + i * 1000 + k; });
    }
    assert.ok(count.number >= total * 0.95 && count.basic >= total * 0.95, JSON.stringify(count));
    // A game with a turn of its own takes the place of one of them, and of the memory game, in a round of three.
    ["hard", "life", "space", "start", "wide", "moves", "memory"].forEach((sort) => assert.ok(count[sort] >= total * (sort === "memory" ? 0.28 : 0.42), `${level} ${sort}: ${JSON.stringify(count)}`));
  });
});

test("the card of every kind opens in 家長角落 (it is made without chance)", () => {
  wide.WIDE_KEYS.forEach((key) => assert.ok(math.look(key).step.teach, key));
});

test("every line is recorded and on one line, every picture is there", () => {
  const clips = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8")).byText;
  const known = new Set(wide.lines());
  wide.WIDE_KEYS.forEach((key) => many(key, (step) => {
    [wide.prompt(step), wide.answer(step), wide.show(step), wide.miss(step)].flat().forEach((line) => assert.ok(known.has(line) && clips[line], line));
    [wide.askText(step), math.answerText(step)].forEach((line) => assert.ok(line.length <= 14, line));
  }, 60));
  wide.pics().forEach((name) => assert.ok(fs.existsSync(path.join(__dirname, "../img/zhuyin", `${name}.webp`)), name));
  const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  ["js/math-start.js", "js/math-wide.js", "js/math.js", "js/math-start-art.js", "js/math-wide-art.js", "js/math-show.js", "js/app.js"].reduce((before, file) => { assert.ok(html.indexOf(file) > html.indexOf(before), file); return file; });
});
