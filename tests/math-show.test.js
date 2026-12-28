// The answers of 學數學 acted out (js/math-show.js; TY, 2026-12-25: 「全部都加動畫」).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const logic = require("../js/logic-hard.js");
const show = require("../js/math-show.js");
const art = require("../js/math-art.js");

function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Every kind of question at every level, taught ones too.
const steps = [];
const rng = seeded(41);
for (let i = 0; i < 2400; i += 1) {
  const known = i % 2 ? ["add-ok1", "add-ok2", "sub-ok1", "sub-ok2"] : [];
  const deck = i % 3 ? undefined : math.DECKS[i % math.DECKS.length];
  steps.push(...math.makeRound(1 + (i % 3), { met: i % 4 ? math.KEYS : [], known, deck }, rng).steps);
}
const of = (...types) => steps.filter((step) => types.includes(step.type));
const says = (step) => ({ answer: math.answerLines(step), show: math.showLines(step), why: math.whyLines(step) });
const last = (step) => show.last(step, says(step));
const wrongs = (step) => step.options.map((_, i) => i).filter((i) => String(i) !== step.right);

test("every question with an answer to tap acts it out", () => {
  const kinds = new Set(steps.filter((step) => !math.isTouch(step)).map((step) => step.type));
  assert.deepEqual([...kinds].filter((type) => !show.TYPES.includes(type)), []);
  assert.deepEqual(show.TYPES.filter((type) => !kinds.has(type)), []);
  assert.ok(steps.filter(math.isTouch).every((step) => !show.has(step)), "what the child counts by tapping goes on as before");
});

test("each is short, says only recorded lines and ends with the answer", () => {
  const clips = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8")).byText;
  steps.filter((step) => show.has(step)).forEach((step) => {
    assert.ok(show.lasts(step, says(step)) <= 6500, `${step.type} ${show.lasts(step, says(step))} ms after a right answer`);
    [false, true].forEach((slow) => {
      const said = show.movie(step, says(step), slow).flatMap((scene) => scene.say || []);
      assert.ok(said.every((line) => typeof line === "string" && clips[line]), `${step.type}: ${said.join("|")}`);
      assert.equal(said[said.length - 1], math.answerLines(step).slice(-1)[0], step.type);
    });
  });
});

test("缺一塊 and 都不一樣: the row, then the column, leave only the right card, and the line said is true", () => {
  of("gap", "sudo").forEach((step) => {
    assert.deepEqual(last(step).out, wrongs(step));
    const [row, col] = math.whyLines(step);
    const cellsOf = (near) => step.cells.map((cell, i) => (i === step.at ? step.options[Number(step.right)] : cell)).filter((cell, i) => cell && near(step, i));
    const kinds = (cells, by) => new Set(cells.map((cell) => JSON.stringify(by(cell)))).size;
    if (step.type === "sudo") {
      assert.equal(Boolean(row), show.wrongIn(step, show.rowOf).length > 0);
      assert.equal(Boolean(col), show.wrongIn(step, show.rowOf).length < step.options.length - 1, "the column only when the row is not enough");
      // After a wrong tap: first the two that would be alike, nothing crossed out yet; then the same as after a right one.
      step.options.forEach((option, i) => {
        if (String(i) === step.right) return;
        const clash = math.clash(step, String(i));
        const scenes = show.movie(step, Object.assign(says(step), { clash }), true);
        assert.deepEqual([scenes[1].set.pick, scenes[1].say], [i, [clash.line]]);
        assert.ok(show.wrongIn(step, clash.side === "row" ? show.rowOf : show.colOf).includes(i));
        assert.deepEqual(scenes.slice(2).map((scene) => scene.say), show.movie(step, says(step), false).slice(2).map((scene) => scene.say));
      });
      return;
    }
    if (step.two) {
      [show.rowOf, show.colOf].forEach((near) => assert.ok(kinds(cellsOf(near), (c) => c.shape) === step.size && kinds(cellsOf(near), (c) => c.color) === step.size));
      return;
    }
    const shapes = step.cells[0].k === "shape";
    const right = step.options[Number(step.right)];
    assert.deepEqual([row, col], [logic.rowLine(right), logic.colLine(right)]);
    assert.equal(kinds(cellsOf(show.rowOf), (c) => (shapes ? c.color : c.n)), 1);
    assert.equal(kinds(cellsOf(show.colOf), (c) => (shapes ? c.shape : c.pic)), 1);
  });
});

// TY, 2026-12-25: 「解釋沒完整」. It says what the row is, what the column is, and so which one it is.
test("缺一塊 says the whole reason, and names the piece", () => {
  assert.equal(logic.rowLine(logic.shape("triangle", "red")), "橫的都是紅色。");
  assert.equal(logic.colLine(logic.shape("triangle", "red")), "直的都是三角形。");
  assert.equal(logic.pieceLine(logic.shape("triangle", "red")), "所以是紅色的三角形。");
  assert.equal(logic.pieceLine(logic.pic("frog", 2)), "所以是兩隻青蛙。");
  const names = logic.SHAPES.flatMap((name) => logic.COLORS.map((color) => logic.shape(name, color))).concat(logic.PATTERN_PICS.flatMap((name) => [1, 2, 3].map((n) => logic.pic(name, n)))).map(logic.pieceLine);
  assert.equal(new Set(names).size, names.length, "every piece has a name of its own");
  assert.ok(!names.join("").includes("undefined"));
  of("gap").forEach((step) => assert.deepEqual(math.answerLines(step), [logic.pieceLine(step.options[Number(step.right)])]));
});

test("猜猜是誰, 翹翹板, 排隊: the clues lead to the right one", () => {
  of("who").forEach((step) => assert.deepEqual(last(step).out, wrongs(step)));
  of("weigh").forEach((step) => {
    const order = show.weights(step);
    step.scales.forEach(({ heavy, light }) => {
      const at = (thing) => order.findIndex((one) => logic.same(one, thing));
      assert.ok(at(heavy) >= 0 && at(heavy) < at(light));
    });
    // One seesaw stays and its end lights up, two end in a row by weight.
    assert.deepEqual([last(step).pick, last(step).rank], [true, step.scales.length > 1]);
    assert.ok(logic.same(order[step.heavy ? 0 : order.length - 1], step.options[Number(step.right)]));
  });
  of("line").forEach((step) => {
    assert.equal(step.order[show.placeOf(step) - 1], step.options[Number(step.right)].pic);
    assert.equal(last(step).count, show.placeOf(step));
  });
});

test("找規律 and 哪個不一樣: what repeats, and what looks the same once turned", () => {
  of("pattern").forEach((step) => {
    const { unit, groups } = last(step);
    assert.ok(unit < step.row.length && groups * unit >= step.row.length);
    step.row.forEach((one, i) => assert.ok(logic.same(one, step.row[i % unit])));
  });
  of("odd").forEach((step) => {
    const back = show.turnsBack(step);
    if (!back) return;
    const turned = step.options.map((option, i) => JSON.stringify(logic.turned(option.cells, back[i])));
    const same = turned.filter((_, i) => String(i) !== step.right);
    assert.equal(new Set(same).size, 1);
    assert.notEqual(turned[Number(step.right)], same[0]);
  });
});

test("數積木, 加法, 減法: at the end everything is counted", () => {
  const numbers = (svg) => [...svg.matchAll(/<text[^>]*>(\d+)</g)].map((m) => Number(m[1])).sort((a, b) => a - b);
  const to = (n) => Array.from({ length: n }, (_, i) => i + 1);
  of("blocks").forEach((step) => assert.deepEqual(numbers(art.pileOpen(step.heights, last(step))), to(step.n)));
  of("count", "match", "nth").forEach((step) => assert.equal(last(step).count, step.n));
  of("sum").forEach((step) => {
    if (step.look !== "tens") { assert.equal(last(step).count, step.n); return; }
    // The first frame is full, the rest is in the second one.
    const x = [...art.tensFrom(step.a, step.b, last(step).moved).matchAll(/<circle cx="([\d.]+)"/g)].map((m) => Number(m[1]));
    assert.equal(x.filter((at) => at < 140).length, 10);
    assert.equal(x.filter((at) => at > 140).length, step.n - 10);
  });
  of("minus").forEach((step) => {
    const end = last(step);
    assert.equal(end.gone, step.b);
    assert.equal(end.count, step.n);
    if (step.look === "tens") assert.deepEqual(numbers(art.tensLess(step.a, step.b, end.gone, end.count)), to(step.n));
  });
});

test("疊起來: the two sheets end on each other", () => {
  assert.equal((art.overFrom([[0, 0, "red"]], [[1, 1, "blue"]], 1).match(/translate\(70 0\)/g) || []).length, 2);
});
