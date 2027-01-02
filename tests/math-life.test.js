// Clocks, money, shapes and more of 學數學 (js/math-life.js; TY, 2026-12-25: 「學數學增加題型」「16 種都做」).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const { TURN } = require("../js/math-rules.js"); // the games with a turn of their own
const life = require("../js/math-life.js");
const show = require("../js/math-show.js");
const art = require("../js/math-life-art.js");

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
  const rng = seeded(11);
  const from = life.IDEAS.find((idea) => idea.key === key).from || 1;
  math.LEVELS.filter((level) => level.id >= from).forEach((level) => {
    for (let i = 0; i < 400; i += 1) {
      const m = math.maker(rng, {});
      const teach = i % 8 === 0;
      const step = life.make(key, m, level, teach);
      const cards = step.cards || step.options.map((spec) => JSON.stringify(spec));
      assert.equal(new Set(cards).size, teach ? 2 : level.cards, id(step));
      assert.ok(step.cards ? step.cards.filter((card) => card === step.right).length === 1 : step.options[Number(step.right)], id(step));
      fn(step, level.id, teach);
    }
  });
}
const right = (step) => step.options[Number(step.right)];
const wrong = (step) => step.options.filter((_, i) => String(i) !== step.right);

test("numbers are read as they are said", () => {
  assert.deepEqual([2, 10, 11, 20, 25, 40, 91].map(life.zh), ["二", "十", "十一", "二十", "二十五", "四十", "九十一"]);
});

test("認形狀: one card is that shape; a square never stands beside the question for a 長方形", () => {
  const isIt = { circle: /^circle$/, triangle: /^triangle/, square: /^square$/, rect: /^rect/ };
  many("figure", (step, level, teach) => {
    assert.deepEqual(step.options.map((spec) => isIt[step.figure].test(spec.look)), step.options.map((_, i) => String(i) === step.right), id(step));
    if (step.figure === "rect") assert.ok(step.options.every((spec) => spec.look !== "square"), id(step));
    // Colour and size tell nothing, and 簡單 has them upright.
    assert.equal(new Set(step.options.map((spec) => spec.color)).size, 1);
    if (level === 1 || teach) assert.ok(step.options.every((spec) => spec.turn === 0));
    // Turned, a square still does not stand on its corner like the rhombus.
    if (step.figure === "square") assert.ok(Math.abs(right(step).turn) <= 28);
  });
  // What is said of each shape holds for its corners.
  Object.entries(art.CORNERS).forEach(([look, points]) => {
    const sides = points.map((p, i) => points[(i + 1) % points.length].map((v, k) => v - p[k]));
    const long = sides.map((v) => Math.hypot(...v));
    const square = sides.every((v, i) => Math.abs(v[0] * sides[(i + 1) % sides.length][0] + v[1] * sides[(i + 1) % sides.length][1]) < 0.01);
    if (/^triangle/.test(look)) assert.equal(points.length, 3);
    if (look === "square") assert.ok(square && Math.max(...long) - Math.min(...long) < 0.01);
    if (/^rect/.test(look)) assert.ok(square && long[0] > long[1] * 1.6);
    if (/^(trapezoid|kite|rhombus|parallelogram)$/.test(look)) assert.ok(!square, look);
  });
});

test("幾點鐘: one clock shows it, with the hour hand where it belongs; no hour is the number of a card", () => {
  many("clock", (step, level, teach) => {
    if (step.read) {
      assert.equal(step.right, String(step.h));
      assert.ok(step.cards.includes("12"), "the number the long hand points at is a real choice");
      return;
    }
    const times = step.options.map((spec) => `${spec.h}:${spec.min}`);
    assert.equal(times[Number(step.right)], `${step.h}:${step.half ? 30 : 0}`);
    assert.equal(new Set(times).size, times.length);
    if (teach) return;
    assert.ok(step.h > step.options.length, "五點 while a card carries a 5 would mislead");
    // Two cards never look alike: some hand is at least an hour's step away.
    const hands = (spec) => [(spec.h % 12) * 30 + spec.min / 2, spec.min * 6];
    const apart = (a, b) => Math.min(Math.abs(a - b) % 360, 360 - (Math.abs(a - b) % 360));
    wrong(step).forEach((spec) => assert.ok(Math.max(...hands(spec).map((turn, i) => apart(turn, hands(right(step))[i]))) >= 60, id(step)));
    assert.equal(Boolean(step.half), level === 3);
  });
  // The short hand is a good deal shorter, also on a phone.
  const drawn = [...art.spec({ k: "clock", h: 3, min: 0 }).matchAll(/M0 0 L(-?[\d.]+) (-?[\d.]+)" stroke="(#\w+)"/g)].map((m) => [m[3], Math.hypot(Number(m[1]), Number(m[2]))]);
  assert.equal(drawn.length, 2);
  assert.ok(drawn[0][1] > drawn[1][1] * 1.6, id(drawn));
});

test("數錢: the coins make the answer, how many coins there are is among the cards", () => {
  many("money", (step) => {
    assert.equal(step.right, String(life.total(step.coins)));
    assert.ok(step.cards.includes(String(step.coins.length)), id(step));
    assert.ok(step.coins.every((n) => [1, 5, 10].includes(n)));
    assert.equal(math.showLines(step).slice(-1)[0], life.zh(step.n));
  });
  assert.ok(art.COIN[1].r < art.COIN[5].r && art.COIN[5].r < art.COIN[10].r, "larger as they are worth more, like Taiwan's");
});

test("十幾和幾十, 比數字, 分一樣多: the answer is what the picture shows", () => {
  const seen = { tie: 0, plain: 0 };
  many("tens", (step) => {
    assert.equal(step.n, step.tens * 10 + step.ones);
    if (step.tens !== step.ones) assert.ok(step.cards.includes(String(step.ones * 10 + step.tens)), "the digits changed round");
    assert.equal((art.board(step).match(/#d9584f/g) || []).length, step.tens, "as many bands as bundles");
  });
  many("bignum", (step) => {
    const all = step.cards.map(Number);
    assert.equal(step.n, step.small ? Math.min(...all) : Math.max(...all));
    assert.equal(all.filter((n) => n === step.n).length, 1);
    const out = life.outByBundles(step);
    assert.ok(!out.includes(step.cards.indexOf(step.right)), id(step));
    const last = show.last(step, { answer: math.answerLines(step), show: math.showLines(step) });
    assert.deepEqual(last.out.length, step.cards.length - 1);
    seen[out.length < step.cards.length - 1 ? "tie" : "plain"] += 1;
  });
  assert.ok(seen.tie > 50 && seen.plain > 50, id(seen));
  many("share", (step) => {
    assert.equal(step.n * step.by, step.all);
    assert.ok(step.cards.includes(String(step.all)));
    assert.equal((art.board(step).match(new RegExp(`${life.PARTIES[step.party].friend}\\.webp`, "g")) || []).length, step.by);
  });
});

test("切一樣大: only the right card has so many pieces, all of one size", () => {
  // The size of a piece: its outline followed in small steps.
  const area = (d) => {
    const points = [];
    let at = [0, 0];
    [...d.matchAll(/([MLHVAZ])([^MLHVAZ]*)/g)].forEach(([, how, rest]) => {
      const v = (rest.match(/-?[\d.]+/g) || []).map(Number);
      if (how === "A") {
        // An arc round (0, 0), always clockwise.
        const from = Math.atan2(at[1], at[0]);
        let to = Math.atan2(v[6], v[5]);
        while (to < from - 1e-6) to += Math.PI * 2;
        for (let i = 1; i <= 60; i += 1) { const a = from + ((to - from) * i) / 60; points.push([v[0] * Math.cos(a), v[0] * Math.sin(a)]); }
        at = [v[5], v[6]];
      } else if (how === "H") at = [v[0], at[1]];
      else if (how === "V") at = [at[0], v[0]];
      else if (how !== "Z") at = v.slice(0, 2);
      if (how !== "A" && how !== "Z") points.push(at);
    });
    return Math.abs(points.reduce((sum, [x, y], i) => { const [a, b] = points[(i + 1) % points.length]; return sum + x * b - a * y; }, 0)) / 2;
  };
  const fits = (spec, n) => {
    const sizes = art.pieces(spec.shape, spec.cut).map((piece) => area(piece.d));
    return sizes.length === n && Math.max(...sizes) / Math.min(...sizes) < 1.02;
  };
  many("half", (step) => {
    const n = step.ask === "four" ? 4 : 2;
    step.options.forEach((spec, i) => {
      assert.equal(fits(spec, n), String(i) === step.right, id(spec));
      if (String(i) !== step.right) {
        const sizes = art.pieces(spec.shape, spec.cut).map((piece) => area(piece.d));
        assert.ok(sizes.length !== n || Math.max(...sizes) / Math.min(...sizes) > 1.7, "to be seen at a glance");
        assert.ok(life.whyNot(step, i), id(spec));
        assert.equal({ 2: life.LINES.isTwo, 3: life.LINES.isThree, 4: life.LINES.isFour }[sizes.length] === life.whyNot(step, i), sizes.length !== n, "why it is not it, by the number of its pieces");
      }
    });
  });
});

test("照箭頭走: the arrows lead to the right card only and past nothing else", () => {
  many("route", (step, level, teach) => {
    const cells = life.squares(step);
    const key = (cell) => cell.join();
    assert.equal(new Set(cells.map(key)).size, cells.length, "no square twice");
    cells.forEach(([x, y]) => assert.ok(x >= 0 && y >= 0 && x < step.cols && y < step.rows, id(step)));
    const end = step.things.filter((thing) => key(thing.at) === key(cells[cells.length - 1]));
    assert.equal(end.length, 1);
    assert.equal(end[0].pic, right(step).pic);
    step.things.forEach((thing) => assert.ok(thing === end[0] || !cells.map(key).includes(key(thing.at)), id(step)));
    assert.deepEqual(step.things.map((thing) => thing.pic).sort(), step.options.map((spec) => spec.pic).sort());
    // Where it begins has a flag and is yellow, also once it is gone; who begins stands before the arrows, all in one
    // row that is not wider than the picture.
    const says = { answer: life.answer(step), show: life.show(step), why: [] };
    assert.equal(life.ask(step)[0], `${life.WALKERS[step.walker]}從旗子出發，一個箭頭走一格，會走到哪裡？`);
    assert.equal(life.askText(step), life.ask(step)[0], "the screen says how to go too");
    [art.board(step), art.scene(step, show.last(step, says))].forEach((svg) => {
      assert.equal(svg.split(`fill="${art.kit.START}"`).length - 1, 2);
      assert.equal(svg.split(`/${step.walker}.webp`).length - 1, 2);
      const row = [...svg.matchAll(/class="mt-nth"><rect x="([\d.]+)"/g)].map((m) => Number(m[1]));
      assert.equal(row.length, step.ways.length);
      assert.ok(row.every((x, i) => (!i || x - row[i - 1] >= 41) && x + 42 <= 320), row.join());
      const who = Number(svg.match(/<path d="M([\d.]+) [\d.]+ H/)[1]);
      assert.ok(who < row[0] && who - 23 >= 0);
    });
    assert.equal(show.rowIn(step), step.ways.length);
    if (!teach) assert.ok(level === 3 ? step.ways.length >= 5 && life.turnsIn(step.ways) >= 2 : step.ways.length <= 4 && life.turnsIn(step.ways) >= 1);
  });
});

test("認形狀 takes its turn at 簡單; the others start at 中等, and no sort of question crowds out another", () => {
  const first = math.makeRound(1, { deck: "figure" }, seeded(3));
  assert.ok(first.keys.includes("figure"));
  [2, 3].forEach((level) => {
    const rng = seeded(5);
    let times = {};
    let now = 0;
    const count = {};
    let numbers = 0;
    const rounds = 480; // there are more kinds than there were: longer until each had its turn several times
    for (let i = 0; i < rounds; i += 1) {
      const round = math.makeRound(level, { met: math.KEYS, known: ["add-ok1", "add-ok2", "sub-ok1", "sub-ok2"], times }, rng);
      now += 60;
      round.steps.forEach((step) => { times = Object.assign({}, times, { [step.key]: now }); });
      const sorts = round.keys.filter((key) => !math.isNumber(key) && !math.isSum(key) && !TURN.KEYS.includes(key)).map(math.sortOf);
      // One of the first kinds and one each of the others, but for three sorts that wait for the next round.
      // A game with a turn of its own takes the place of one more.
      assert.equal(new Set(sorts).size, math.SHARE.length - 3 - (round.keys.some((key) => TURN.KEYS.includes(key)) ? 1 : 0), `${level}: ${sorts}`);
      assert.ok(sorts.includes("basic"));
      numbers += round.keys.some(math.isNumber) ? 1 : 0;
      round.keys.forEach((key) => { count[key] = (count[key] || 0) + 1; });
    }
    assert.equal(numbers, rounds, "a number from 1 to 10 in every round");
    math.IDEAS.filter((idea) => !(idea.from > level) && !math.isSum(idea.key)).forEach((idea) => assert.ok(count[idea.key] >= 9, `${idea.key}: ${count[idea.key]} of ${rounds} rounds at ${level}`));
  });
});

test("every line is recorded, every picture is there, and nothing compares with 你", () => {
  const clips = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8")).byText;
  const known = new Set(life.lines());
  life.KEYS.forEach((key) => many(key, (step) => {
    [life.prompt(step), life.answer(step), life.show(step), life.miss(step)].flat().forEach((line) => assert.ok(known.has(line) && clips[line], line));
    assert.ok(!/比你/.test(life.prompt(step).join("")));
  }));
  life.pics().forEach((name) => assert.ok(fs.existsSync(path.join(__dirname, "../img/zhuyin", `${name}.webp`)), name));
  const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  ["js/logic.js", "js/math-life.js", "js/math.js", "js/math-life-art.js", "js/app.js"].reduce((before, file) => { assert.ok(html.indexOf(file) > html.indexOf(before), file); return file; });
});
