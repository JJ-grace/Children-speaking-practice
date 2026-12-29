// Looking and thinking in space, of 學數學 (js/math-space.js; TY, 2026-12-25: 「數學題型再想一些 邏輯 空間 都可以」).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const logic = require("../js/logic.js");
const space = require("../js/math-space.js");
const art = require("../js/math-space-art.js");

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
function many(key, fn, times = 240) {
  const rng = seeded(23);
  const from = space.IDEAS.find((idea) => idea.key === key).from || 1;
  math.LEVELS.filter((level) => level.id >= from).forEach((level) => {
    for (let i = 0; i < times; i += 1) {
      const m = math.maker(rng, {});
      const teach = i % 8 === 0;
      const step = space.make(key, m, level, teach);
      const cards = step.cards || step.options.map((spec) => JSON.stringify(spec));
      assert.equal(new Set(cards).size, teach ? 2 : level.cards, id(step));
      // The cards look different too.
      if (step.options) assert.equal(new Set(step.options.map((spec) => (art.KINDS.includes(spec.k) ? art.spec(spec) : spec.pic))).size, step.options.length, id(step));
      assert.ok(step.cards ? step.cards.filter((card) => card === step.right).length === 1 : step.options[Number(step.right)], id(step));
      fn(step, level.id, teach);
    }
  });
}
const right = (step) => step.options[Number(step.right)];
const wrong = (step) => step.options.filter((_, i) => String(i) !== step.right);

test("一模一樣: the others differ in one place each, and it is said which", () => {
  many("same", (step) => {
    assert.deepEqual(right(step), step.it);
    const parts = wrong(step).map((spec) => Object.keys(step.it).filter((part) => spec[part] !== step.it[part]));
    assert.ok(parts.every((list) => list.length === 1), id(step));
    assert.equal(new Set(parts.flat()).size, parts.length);
    assert.deepEqual(space.show(step), parts.map(([part]) => space.SPACE_LINES[part]));
  });
});

test("找影子: every one has a shadow out of its own picture, a horse and a zebra are never both there", () => {
  space.SHADOW_NAMES.forEach((name) => ["shadow", "zhuyin"].forEach((dir) => assert.ok(fs.existsSync(path.join(__dirname, "../img", dir, `${name}.webp`)), `${dir} ${name}`)));
  many("shadow", (step) => {
    assert.equal(right(step).pic, step.it);
    assert.ok(step.options.filter((spec) => ["horse", "zebra"].includes(spec.pic)).length < 2, id(step));
    assert.ok(art.board(step).includes(`img/shadow/${step.it}.webp`));
  });
});

test("誰在最上面: all sheets overlap, each is seen, and the top one lies anywhere on the page", () => {
  const places = { low: new Set(), top: new Set() };
  many("top", (step) => {
    assert.ok(Math.min(...space.seenShare(step.sheets)) >= 0.2, id(step));
    // Two sheets that do not touch would both be on top.
    step.sheets.forEach((a, i) => step.sheets.slice(i + 1).forEach((b) => assert.ok(space.seenShare([a, b])[0] < 0.97, id(step))));
    const it = step.sheets[step.low ? 0 : step.sheets.length - 1];
    assert.equal(right(step).color, it.color);
    if (!step.low) assert.equal(space.seenShare(step.sheets)[step.sheets.length - 1], 1);
    places[step.low ? "low" : "top"].add(`${step.sheets.length} ${step.sheets.map((sheet) => sheet.at[1]).sort((a, b) => a - b).indexOf(it.at[1])}`);
  });
  assert.ok(places.top.size >= 5 && places.low.size >= 2, id([...places.top]));
}, 60);

test("照鏡子: the one in the mirror is turned to the animal", () => {
  many("mirror", (step) => {
    assert.deepEqual([right(step).flip, right(step).down], [true, false]);
    assert.ok(step.options.every((spec) => spec.who === step.who));
  });
});

test("線連到誰: the string that is asked about crosses others, every crossing is clear", () => {
  many("string", (step) => {
    assert.deepEqual(step.to.slice().sort(), step.to.map((_, i) => i));
    assert.equal(right(step).pic, step.who[step.to[step.at]]);
    assert.notEqual(step.to[step.at], step.at, "never just the one below");
    assert.ok(space.clearStrings(step.to, step.bends));
  }, 80);
});

test("走迷宮: from exactly one door there is a way home, and the dog walks it through no wall", () => {
  many("maze", (step) => {
    const { cols, rows, doors, links, home, path: way } = step.maze;
    const near = (cell) => links.filter((pair) => pair.some((one) => String(one) === String(cell))).map(([a, b]) => (String(a) === String(cell) ? b : a));
    const reach = (from) => {
      const seen = new Set([String(from)]);
      const todo = [from];
      while (todo.length) near(todo.pop()).forEach((cell) => { if (!seen.has(String(cell))) { seen.add(String(cell)); todo.push(cell); } });
      return seen;
    };
    const home2 = doors.map((x) => reach([x, rows - 1]).has(String(home)));
    assert.deepEqual(home2, doors.map((_, i) => String(i) === step.right), id(step));
    assert.equal(String(way[0]), String([doors[Number(step.right)], rows - 1]));
    assert.equal(String(way[way.length - 1]), String(home));
    way.slice(1).forEach((cell, i) => assert.ok(near(way[i]).some((one) => String(one) === String(cell))));
    links.flat().forEach(([x, y]) => assert.ok(x >= 0 && y >= 0 && x < cols && y < rows));
    assert.deepEqual(step.options.map((spec) => spec.color), step.colors, "the cards in the order of the doors");
  }, 100);
});

test("從前面看: piles that are drawn alike look alike to the bear, so blocks nobody sees do not matter", () => {
  const seen = {};
  logic.piles().filter(({ heights }) => heights.every((row) => row.every((h) => h > 0))).forEach(({ heights }) => ["left", "right"].forEach((side) => {
    // What is in the picture: every block that is seen, and where.
    const key = `${side} ${heights.length} ${heights[0].length} ${[...logic.seenBlocks(heights)].map(String).sort().join("|")}`;
    const cols = String(space.columns(heights, side));
    assert.ok(seen[key] === undefined || seen[key] === cols, key);
    seen[key] = cols;
  }));
  // From the left side the columns go down along x, from the right side they come up along y.
  assert.deepEqual(space.columns([[3, 1], [2, 1], [1, 1]], "left"), [3, 2, 1]);
  assert.deepEqual(space.columns([[3, 1], [2, 1], [1, 1]], "right"), [1, 3]);
  many("front", (step) => {
    assert.deepEqual(right(step).cols, space.columns(step.heights, step.side));
    assert.ok(step.options.every((spec) => Math.min(...spec.cols) >= 1 && Math.max(...spec.cols) <= logic.HIGH && spec.cols.length === right(step).cols.length));
  });
});

test("杯子歪了: only in the right cup the water is level; it is as much in all", () => {
  many("cup", (step) => {
    assert.equal(right(step).slope, 0);
    wrong(step).forEach((spec) => assert.ok(Math.abs(spec.slope) >= 28, id(step)));
    assert.ok(step.options.every((spec) => spec.lean === step.lean && spec.glass === step.glass));
  });
});

test("變變機器: the card is what the machine makes of the next one, and the others are not", () => {
  many("change", (step, level, teach) => {
    assert.deepEqual(right(step), space.changed(step.next, step.size, step.color));
    assert.notEqual(step.first.shape, step.next.shape);
    assert.notEqual(step.first.color, step.next.color);
    // What it does to the colour is to be seen on both.
    if (step.color) assert.ok(![step.first.color, step.next.color].includes(step.color));
    assert.equal(Boolean(step.size && step.color), level === 3 && !teach);
  });
});

test("什麼配什麼: what is right is not in the picture yet, and nothing is there twice", () => {
  const names = space.MATCHES.flatMap(([a, b, c, d, others]) => { assert.equal(new Set([a, b, c, d, ...others]).size, 7); assert.equal(others.length, 3); return [d]; });
  assert.equal(new Set(names).size, space.MATCHES.length);
  assert.ok(space.MATCHES.length >= 10);
  many("pair", (step) => assert.ok(!art.board(step).includes(`/${right(step).pic}.webp`)));
});

test("摺盒子: just the right sheet covers all six sides of a box, and it is one when it is folded", () => {
  assert.equal(space.NETS.length, 11, "all there are");
  const shape = (cells) => {
    const all = [];
    for (let i = 0; i < 8; i += 1) {
      const turned = cells.map(([x, y]) => { let p = i & 4 ? [y, x] : [x, y]; if (i & 1) p = [-p[0], p[1]]; if (i & 2) p = [p[0], -p[1]]; return p; });
      const [left, top] = [0, 1].map((k) => Math.min(...turned.map((p) => p[k])));
      all.push(turned.map(([x, y]) => `${x - left},${y - top}`).sort().join(" "));
    }
    return all.sort()[0];
  };
  assert.equal(new Set(space.NETS.concat(space.FALSE_NETS).map(shape)).size, 18);
  space.NETS.concat(space.FALSE_NETS).forEach((cells) => {
    assert.equal(cells.length, 6);
    const middles = art.folded(cells, 1).map(({ mid }) => mid.map((v) => Math.round(v * 2) / 2).join());
    assert.equal(new Set(middles).size === 6 && space.folds(cells), space.NETS.includes(cells), id(cells));
  });
  many("net", (step) => assert.deepEqual(step.options.map((spec) => space.folds(spec.cells)), step.options.map((_, i) => String(i) === step.right)));
});

test("齒輪: two that touch turn against each other", () => {
  many("gear", (step) => {
    const ways = [step.way].concat(right(step).ways);
    ways.slice(1).forEach((way, i) => assert.equal(way, -ways[i]));
    assert.equal(ways.length, step.three ? 3 : 2);
  });
});

test("換一換: as many for each apple", () => {
  many("swap", (step) => {
    assert.equal(step.right, String(step.by * step.apples));
    assert.equal((art.board(step).match(/candy\.webp/g) || []).length, step.by);
    assert.equal((art.board(step).match(/apple\.webp/g) || []).length, 1 + step.apples);
    assert.equal((art.scene(step, { count: step.apples }).match(/candy\.webp/g) || []).length, step.n);
  });
});

test("no kind of card is drawn by two modules (a sheet of 剪紙 once came out as one of 誰在最上面)", () => {
  const hard = require("../js/logic-hard.js");
  const rng = seeded(9);
  hard.KEYS.forEach((key) => { for (let i = 0; i < 40; i += 1) (hard.make(key, math.maker(rng, {}), math.levelOf(3), i === 0).options || []).forEach((spec) => assert.ok(!art.KINDS.includes(spec.k), `${key}: ${spec.k}`)); });
  assert.equal(new Set(art.KINDS).size, art.KINDS.length, "and none twice here");
});

test("看一看 has its turn at 簡單, and 數一數 comes four times before all begins again", () => {
  const round = math.makeRound(1, { deck: "look" }, seeded(3));
  assert.deepEqual(round.keys.slice().sort(), ["same", "shadow", "top", "track"]);
  assert.equal(round.steps.length, 9);
  assert.equal(math.doneLine(round), "你好棒，看一看的題目做完了！");
  assert.ok(round.steps.slice(0, 6).every((step, i) => Boolean(step.teach) === (i % 2 === 0)));
  const again = math.makeRound(1, { deck: "again" }, seeded(3));
  assert.ok(again.keys.every(math.isNumber));
  assert.equal(math.doneLine(again), math.LINES.doneCount);
  let deck = "count";
  const seen = [];
  do { seen.push(deck); deck = math.nextDeck(deck, []); } while (deck !== "count");
  assert.deepEqual(seen, math.DECKS.filter((one) => one !== "sub"));
  // Never more than four other rounds between two of numbers.
  const at = seen.map((one, i) => (["count", "again", "still", "more"].includes(one) ? i : -1)).filter((i) => i >= 0);
  assert.equal(at.length, 4);
  at.forEach((i, k) => assert.ok((at[k + 1] || seen.length) - i <= 5, seen.join()));
});

test("every line is recorded, every picture is there", () => {
  const clips = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8")).byText;
  const known = new Set(space.lines());
  space.SPACE_KEYS.forEach((key) => many(key, (step) => {
    [space.prompt(step), space.answer(step), space.show(step), space.miss(step)].flat().forEach((line) => assert.ok(known.has(line) && clips[line], line));
    assert.ok(!/比你/.test(space.prompt(step).join("")));
    // One line each on an iPhone SE, so that no button moves.
    [space.askText(step)].concat(space.answer(step)).forEach((line) => assert.ok(line.length <= 14, line));
  }, 60));
  space.pics().forEach((name) => assert.ok(fs.existsSync(path.join(__dirname, "../img/zhuyin", `${name}.webp`)), name));
  const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  ["js/logic.js", "js/math-more.js", "js/math-space.js", "js/math.js", "js/math-more-art.js", "js/math-space-art.js", "js/app.js"].reduce((before, file) => { assert.ok(html.indexOf(file) > html.indexOf(before), file); return file; });
});
