// Where things are, solids, charts, land, plates and the bus of 學數學 (js/math-more.js; TY, 2026-12-25: 「16 種都做」).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const more = require("../js/math-more.js");
const art = require("../js/math-more-art.js");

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
// Every question of a kind, at every level it has, taught ones too.
function many(key, fn) {
  const rng = seeded(17);
  const from = more.IDEAS.find((idea) => idea.key === key).from || 1;
  math.LEVELS.filter((level) => level.id >= from).forEach((level) => {
    for (let i = 0; i < 400; i += 1) {
      const m = math.maker(rng, {});
      const teach = i % 8 === 0;
      const step = more.make(key, m, level, teach);
      const cards = step.cards || step.options.map((spec) => JSON.stringify(spec));
      assert.equal(new Set(cards).size, teach ? 2 : level.cards, id(step));
      assert.ok(step.cards ? step.cards.filter((card) => card === step.right).length === 1 : step.options[Number(step.right)], id(step));
      fn(step, level.id, teach);
    }
  });
}
const right = (step) => step.options[Number(step.right)];
const wrong = (step) => step.options.filter((_, i) => String(i) !== step.right);
const area = (points) => Math.abs(points.reduce((sum, [x, y], i) => { const [a, b] = points[(i + 1) % points.length]; return sum + x * b - a * y; }, 0)) / 2;

test("在哪裡: every card has the same ones round the same thing, only the place differs; no 左邊 or 右邊", () => {
  many("where", (step, level, teach) => {
    const { thing, who } = right(step);
    const names = (spec) => spec.who.map(([name]) => name).join();
    step.options.forEach((spec) => {
      assert.equal(spec.thing, thing);
      assert.equal(names(spec), names(right(step)));
      spec.who.forEach(([, place]) => assert.ok(more.PLACES[thing][place], id(spec)));
      assert.equal(new Set(spec.who.map(([, place]) => place)).size, spec.who.length, "no two in one place");
    });
    assert.equal(who.length, level === 3 && !teach ? 2 : 1);
    assert.ok(!/左|右/.test(more.ask(step)[0]));
    assert.equal(more.answer(step).length, who.length);
  });
});

test("立體形狀: only one card has the form asked for, and it is another thing", () => {
  const formOf = (spec) => spec.form || more.THINGS.find((row) => row.thing === spec.pic).form;
  many("solid", (step, level, teach) => {
    assert.equal(formOf(right(step)), step.form);
    wrong(step).forEach((spec) => assert.notEqual(formOf(spec), step.form));
    assert.ok(step.options.every((spec) => spec.pic !== step.thing), id(step));
    // The drawn ones differ by form alone.
    if (level === 3 && !teach) assert.equal(new Set(step.options.map((spec) => spec.color)).size, 1);
  });
});

test("顏色和形狀: each wrong card misses exactly one thing, and falls out where that is said", () => {
  many("both", (step) => {
    const sorts = more.sortsOf(step);
    wrong(step).forEach((spec) => assert.equal(sorts.filter((sort) => spec[sort] !== right(step)[sort]).length, 1, id(step)));
    assert.equal(more.outBy(step, sorts.length).length, step.options.length - 1);
    assert.equal(more.show(step).length, sorts.length);
  });
});

test("看圖表: no two rows are as long, and the answer is what the chart shows", () => {
  many("chart", (step) => {
    const n = Object.fromEntries(step.rows.map((row) => [row.food, row.n]));
    assert.equal(new Set(Object.values(n)).size, step.rows.length);
    if (step.way === "how") assert.equal(step.right, String(n[step.it]));
    if (step.way === "more") {
      assert.equal(Number(step.right), n[step.it] - n[step.than]);
      assert.ok(![step.a, step.b].includes(step.n), id(step));
    }
    if (step.way === "most") assert.equal(n[step.it], Math.max(...Object.values(n)));
    if (step.way === "few") assert.equal(n[step.it], Math.min(...Object.values(n)));
    if (step.options) {
      assert.equal(right(step).pic, step.it);
      assert.deepEqual(step.options.map((spec) => spec.pic).sort(), step.rows.map((row) => row.food).sort());
    }
  });
});

test("哪一塊大: the largest is alone in it, and it is not the longest", () => {
  many("land", (step) => {
    const wide = (spec) => Math.max(...spec.cells.map(([x]) => x));
    step.options.forEach((spec) => assert.equal(new Set(spec.cells.map(String)).size, spec.cells.length));
    assert.equal(right(step).cells.length, step.n);
    wrong(step).forEach((spec) => assert.ok(spec.cells.length < step.n, id(step)));
    assert.ok(wrong(step).every((spec) => spec.cells.length <= step.n - 2), "to be seen, not only counted");
    assert.ok(wrong(step).some((spec) => wide(spec) > wide(right(step))));
    assert.equal(new Set(step.options.map((spec) => spec.wide)).size, 1, "all to one scale");
  });
});

test("拼成形狀: the piece fills the hole; the others are seen not to, and make no other shape of that name", () => {
  const whole = { square: 3600, circle: Math.PI * 900, triangle: 1560 };
  more.PUZZLES.forEach((one) => {
    const [base, piece] = [one.base, one.piece].map(area);
    if (whole[one.target]) assert.ok(Math.abs(base + piece - whole[one.target]) / whole[one.target] < 0.01, one.id);
    one.wrong.forEach((points) => assert.ok(Math.abs(area(points) / piece - 1) > 0.12, `${one.id} ${area(points)} ${piece}`));
    // A rectangle against a rectangle: with a side in common it would be one again.
    const sides = (points) => points.map((p, i) => Math.hypot(...points[(i + 1) % points.length].map((v, k) => v - p[k])));
    const upright = (points) => points.length === 4 && points.every((p, i) => { const q = points[(i + 1) % 4]; return p[0] === q[0] || p[1] === q[1]; });
    if (one.target === "rect" && upright(one.base)) one.wrong.filter(upright).forEach((points) => assert.ok(!sides(points).some((side) => sides(one.base).includes(side)), one.id));
  });
  assert.deepEqual([...new Set(more.PUZZLES.map((one) => one.target))].sort(), Object.keys(more.TARGETS).sort());
  // One scale for the gap and the pieces.
  const size = (svg) => svg.match(/viewBox="([^"]+)"/)[1];
  many("patch", (step) => {
    step.options.forEach((spec) => assert.equal(size(art.spec(spec)), size(art.board(step))));
    const one = more.PUZZLES.find((puzzle) => puzzle.id === step.puzzle);
    assert.deepEqual(right(step).points, one.piece);
    assert.ok(step.options.every((spec) => spec.color !== step.color));
  });
});

test("一盤有幾個, 上車下車: the picture and the numbers agree, step by step", () => {
  many("times", (step) => {
    assert.equal(step.n, step.per * step.plates);
    assert.equal((art.board(step).match(/<image/g) || []).length, step.n);
    assert.ok(step.cards.includes(String(step.per + step.plates)) || step.cards.length < 3 || step.per + step.plates === step.n, id(step));
  });
  many("bus", (step) => {
    assert.equal(step.n, step.on - step.off + step.more);
    assert.ok(step.n <= 10 && step.off < step.on);
    // Before, who gets off, who gets on: each is there, and never only the ones left.
    assert.equal((art.board(step).match(/<image/g) || []).length, step.on + step.off + step.more);
    const seats = (now) => (art.scene(step, now).match(/<image/g) || []).length;
    assert.equal(seats({ off: 0, on: 0 }), step.on);
    assert.equal(seats({ off: 1, on: 0 }), step.on - step.off);
    assert.equal(seats({ off: 1, on: 1 }), step.n);
  });
});

test("形狀和位置 come together at 簡單", () => {
  const round = math.makeRound(1, { deck: "figure" }, seeded(3));
  assert.deepEqual(round.keys.slice().sort(), ["figure", "where"]);
  assert.equal(round.steps.length, 9);
  assert.equal(math.doneLine(round), "你好棒，形狀和位置的題目做完了！");
  round.steps.forEach((step, i) => {
    const same = (other) => other.key === step.key && other.figure === step.figure;
    if (!step.teach) assert.ok(round.steps.slice(0, i).some((other) => other.teach && same(other)), "taught before it is asked");
  });
});

test("every line is recorded, every picture is there", () => {
  const clips = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8")).byText;
  const known = new Set(more.lines());
  more.MORE.forEach(({ key }) => many(key, (step) => {
    [more.prompt(step), more.answer(step), more.show(step), more.miss(step)].flat().forEach((line) => assert.ok(known.has(line) && clips[line], line));
    assert.ok(!/比你/.test(more.prompt(step).join("")));
  }));
  more.pics().forEach((name) => assert.ok(fs.existsSync(path.join(__dirname, "../img/zhuyin", `${name}.webp`)), name));
  const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  ["js/logic.js", "js/math-life.js", "js/math-more.js", "js/math.js", "js/math-life-art.js", "js/math-more-art.js", "js/app.js"].reduce((before, file) => { assert.ok(html.indexOf(file) > html.indexOf(before), file); return file; });
});
