// 學數學's logic questions (TY, 2026-12-24: 「數學除了數字外 也想有邏輯題目」「方向有點像是智力測驗」):
// every question has exactly one answer that can be defended.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const logic = require("../js/logic.js");
const math = require("../js/math.js");
const art = require("../js/math-art.js");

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
// Many questions of one kind: fn(step, level id, teach).
function many(key, fn, times = 400) {
  const m = math.maker(seeded(11), {});
  math.LEVELS.forEach((level) => {
    for (let i = 0; i < times; i += 1) fn(logic.make(key, m, level), level.id, false);
    for (let i = 0; i < 60; i += 1) fn(logic.make(key, m, level, true), level.id, true);
  });
}

test("the choices are all different, the right one is there once, and there are as many as the level says", () => {
  ["gap", "turn", "pattern", "odd", "who"].forEach((key) => many(key, (step, level, teach) => {
    const want = key === "odd" ? 4 : teach ? 2 : key === "who" && level === 3 ? 6 : math.levelOf(level).cards;
    assert.equal(step.options.length, want, id(step));
    assert.ok(step.options[Number(step.right)], id(step));
    if (key !== "odd") assert.equal(new Set(step.options.map(id)).size, want, id(step));
  }));
});

test("數積木: no other pile makes the same picture, and nothing is hidden at 簡單", () => {
  // Every pile of the same mat, also the ones that are never asked.
  const mats = new Map();
  logic.piles().forEach(({ heights }) => mats.set(`${heights.length}x${heights[0].length}`, [heights.length, heights[0].length]));
  mats.forEach(([nx, ny]) => {
    const seen = new Map();
    for (let code = 1; code < (logic.HIGH + 1) ** (nx * ny); code += 1) {
      const heights = Array.from({ length: nx }, (_, x) => Array.from({ length: ny }, (__, y) => Math.floor(code / (logic.HIGH + 1) ** (x * ny + y)) % (logic.HIGH + 1)));
      // Which face, not which block: that is all an eye can see.
      const looks = Object.entries(logic.picture(heights)).map(([at, face]) => `${at}=${face.split(" ")[0]}${face === "floor" ? "" : face.slice(-1)}`).sort().join();
      seen.set(looks, (seen.get(looks) || []).concat(id(heights)));
    }
    logic.piles().filter(({ heights }) => heights.length === nx && heights[0].length === ny).forEach(({ heights }) => {
      const same = [...seen.values()].find((list) => list.includes(id(heights)));
      assert.deepEqual(same, [id(heights)]);
    });
  });
  const counts = { 1: new Set(), 2: new Set(), 3: new Set() };
  many("blocks", (step, level, teach) => {
    const n = step.heights.flat().reduce((a, b) => a + b, 0);
    assert.equal(step.n, n);
    assert.equal(step.hidden, n - logic.seenBlocks(step.heights).size);
    assert.equal(logic.blocksOf(step.heights).length, n);
    if (teach || level === 1) assert.equal(step.hidden, 0);
    if (level === 3 && !teach) assert.ok(step.hidden >= 2);
    if (!teach) counts[level].add(n);
  });
  assert.deepEqual([...counts[1]].sort((a, b) => a - b), [2, 3, 4, 5]);
  assert.deepEqual([...counts[2]].sort((a, b) => a - b), [4, 5, 6, 7]);
  assert.deepEqual([...counts[3]].sort((a, b) => a - b), [7, 8, 9, 10]);
});

test("數積木: the number that shows is among the cards, a wrong tap on it says that some are hidden, then the pile comes apart", () => {
  const rng = seeded(5);
  let asked = 0;
  for (let i = 0; i < 480; i += 1) {
    math.makeRound(3, { met: math.KEYS, known: math.KEYS }, rng).steps.filter((step) => step.type === "blocks").forEach((step) => {
      asked += 1;
      const shows = String(step.n - step.hidden);
      assert.equal(new Set(step.cards).size, 4);
      assert.ok(step.cards.includes(step.right) && step.cards.includes(shows), id(step));
      assert.deepEqual(math.pick(step, shows, 0, 3).lines, ["下面還藏著積木喔。", "有幾塊積木？"]);
      const told = math.pick(step, shows, 5, 3);
      assert.equal(told.hint, true);
      assert.equal(told.lines[0], "我們拿開來看。");
      assert.equal(told.lines.length, step.n + 2);
      const apart = art.apart(step.heights);
      for (let n = 1; n <= step.n; n += 1) assert.ok(apart.includes(`>${n}</text>`), `block ${n} has its number`);
      assert.ok(!apart.includes(`>${step.n + 1}</text>`));
    });
  }
  assert.ok(asked > 20);
});

test("數積木: every block of a tap-and-count pile can be tapped and shows its number", () => {
  many("blocks", (step, level, teach) => {
    if (!teach) return;
    const list = logic.blocksOf(step.heights);
    assert.ok(list.every(({ x, y, z }) => logic.seenBlocks(step.heights).has(`${x},${y},${z}`)));
    const svg = art.pile(step.heights, list, { face: (i) => i + 1, wrap: (i, inner) => `<g data-value="${i}">${inner}</g>` });
    assert.equal((svg.match(/data-value=/g) || []).length, step.n);
    assert.equal((svg.match(/<text/g) || []).length, step.n);
  });
});

test("找規律: only one card carries the row on, whatever part is taken to repeat", () => {
  many("pattern", (step) => {
    const row = step.row.map(id);
    // For each length the repeating part could have (seen whole at least once, and started again),
    // what the gap would be.
    const fits = new Set();
    for (let period = 1; period < row.length; period += 1) {
      let unit = Array(period).fill(null);
      let ok = true;
      let checks = 0;
      row.forEach((thing, i) => {
        if (i === step.at) return;
        if (unit[i % period] === null) unit[i % period] = thing;
        else if (unit[i % period] === thing) checks += 1;
        else ok = false;
      });
      if (ok && checks >= 2 && unit[step.at % period]) { fits.add(unit[step.at % period]); break; }
    }
    assert.deepEqual([...fits], [id(step.options[Number(step.right)])], id(step.row));
  });
});

test("缺哪一塊: the missing piece has its column's shape and its row's colour or number", () => {
  many("gap", (step) => {
    const r = Math.floor(step.at / step.size);
    const c = step.at % step.size;
    const cells = step.cells.map((cell, i) => ({ cell, i })).filter(({ i }) => i !== step.at);
    const col = cells.find(({ i }) => i % step.size === c).cell;
    const row = cells.find(({ i }) => Math.floor(i / step.size) === r).cell;
    const good = step.options.filter((spec) => (spec.k === "pic" ? spec.pic === col.pic && spec.n === row.n : spec.shape === col.shape && spec.color === row.color));
    assert.equal(good.length, 1);
    assert.equal(good[0], step.options[Number(step.right)]);
    assert.equal(new Set(step.cells.map(id)).size, step.cells.length, "no two pieces of a table are the same");
  });
});

// All eight ways a piece can lie.
function ways(cells) {
  const flip = logic.settle(cells.map(([x, y]) => [-x, y]));
  return [cells, flip].flatMap((one) => [0, 1, 2, 3].map((q) => id(logic.turned(one, q))));
}
test("轉一轉: only the right card is the piece turned, and no other card is its mirror", () => {
  many("turn", (step) => {
    const all = new Set(ways(step.piece.cells));
    const good = step.options.map((spec, i) => (all.has(id(logic.settle(spec.cells))) ? i : -1)).filter((i) => i >= 0);
    assert.deepEqual(good, [Number(step.right)]);
    assert.equal(id(logic.turned(step.piece.cells, step.quarters)), id(step.options[good[0]].cells));
    assert.notEqual(id(step.piece.cells), id(step.options[good[0]].cells), "it looks different after the turn");
  });
});

test("哪個不一樣: three go together and one does not, and colour never points at another one", () => {
  const kinds = new Set();
  many("odd", (step) => {
    const right = Number(step.right);
    const rest = step.options.filter((_, i) => i !== right);
    const odd = step.options[right];
    if (odd.k === "piece") {
      // The same piece turned over, or another one.
      const turns = (cells) => [0, 1, 2, 3].map((q) => id(logic.turned(cells, q)));
      const over = turns(logic.flipped(rest[0].cells)).includes(id(logic.settle(odd.cells)));
      assert.equal(step.why, over ? "別的轉一轉都一樣，它是翻過來的。" : "別的轉一轉一樣，它不一樣。");
      kinds.add(over ? "over" : "piece");
      const main = new Set(turns(rest[0].cells));
      assert.ok(rest.every((spec) => main.has(id(logic.settle(spec.cells)))));
      assert.ok(!main.has(id(logic.settle(odd.cells))));
      assert.equal(new Set(step.options.map((spec) => spec.color)).size, 1);
      return;
    }
    if (rest.every((spec) => spec.pic === rest[0].pic)) { kinds.add("same"); assert.notEqual(odd.pic, rest[0].pic); return; }
    kinds.add("group");
    const group = logic.groupOf(rest[0].pic);
    assert.ok(rest.every((spec) => logic.groupOf(spec.pic) === group));
    assert.notEqual(logic.groupOf(odd.pic), group);
    assert.equal(step.why, `別的都是${group}，只有它不是。`);
    step.options.forEach((spec, i) => {
      if (i === right) return;
      const others = step.options.filter((_, j) => j !== i).map((other) => logic.colorOf(other.pic));
      assert.ok(!(new Set(others).size === 1 && logic.colorOf(spec.pic) !== others[0]), id(step.options));
    });
  });
  assert.deepEqual([...kinds].sort(), ["group", "over", "piece", "same"]);
});

test("猜猜是誰: the clues fit one animal only, every clue is needed, and none can be argued about", () => {
  const who = { 1: new Set(), 2: new Set(), 3: new Set() };
  const clues = new Set();
  const sized = new Set();
  many("who", (step, level, teach) => {
    const names = step.options.map((spec) => spec.pic);
    // Every other animal is surely ruled out by a clue; at 困難 another clue may be unsure for it.
    const left = (set) => names.filter((name) => !set.some((clue) => logic.fact(name, clue.key) === !clue.yes));
    const mine = names[Number(step.right)];
    assert.deepEqual(left(step.clues), [mine], id(step));
    step.clues.forEach((clue) => {
      assert.ok(logic.fits(mine, clue));
      const unsure = names.filter((name) => logic.fact(name, clue.key) === null).length;
      assert.ok(unsure <= (level === 3 && !teach ? 2 : 0), `${names} ${clue.key}`);
    });
    if (level === 3 && !teach) assert.equal(step.clues.length, 3);
    // 「牠比兔子大隻」: never with the rabbit among the cards, never next to 「你」.
    if (step.clues.some((clue) => clue.key === "big")) { sized.add(`${level}${step.clues.find((clue) => clue.key === "big").yes}`); assert.ok(!names.includes("rabbit"), id(step)); }
    assert.ok(!step.clues.map(logic.clueLine).join("").includes("你"));
    if (step.clues.length > 1) step.clues.forEach((clue) => assert.ok(left(step.clues.filter((other) => other !== clue)).length > 1, id(step)));
    if (teach || level === 1) assert.ok(step.clues.length === 1 && step.clues[0].yes);
    else assert.ok(step.clues.length >= 2 && step.clues.some((clue) => !clue.yes));
    // A wrong tap is answered with a clue that this animal does not fit.
    names.forEach((name, i) => {
      if (String(i) === step.right) return;
      const said = logic.miss(step, String(i))[0];
      assert.ok(step.clues.some((clue) => logic.clueLine(clue) === said && logic.fact(name, clue.key) === !clue.yes));
    });
    if (!teach) who[level].add(names[Number(step.right)]);
    clues.add(step.clues.map(logic.clueLine).sort().join(""));
  });
  [1, 2, 3].forEach((level) => assert.ok(who[level].size >= 14, `level ${level}: ${who[level].size} animals`));
  assert.deepEqual([...sized].sort(), ["1true", "2false", "2true", "3false", "3true"], "the clue comes at every level");
  assert.equal(logic.clueLine({ key: "big", yes: true }), "牠比兔子大隻。");
  assert.equal(logic.fact("sheep", "big"), true);
  ["rabbit", "duck", "turtle", "snake", "bird", "monkey"].forEach((name) => assert.equal(logic.fact(name, "big"), null, name));
  assert.ok(clues.size >= 60, `${clues.size} different sets of clues`);
});

test("every logic line is recorded, and every picture is there", () => {
  const manifest = JSON.parse(read("audio/manifest.json"));
  logic.lines().forEach((line) => assert.ok(manifest.byText[line] && fs.existsSync(path.join(root, manifest.byText[line])), line));
  logic.pics().forEach((name) => assert.ok(fs.existsSync(path.join(root, "img", "zhuyin", `${name}.webp`)), name));
  const all = new Set(logic.lines());
  logic.KEYS.forEach((key) => many(key, (step) => {
    const said = logic.prompt(step).concat(logic.answer(step));
    if (step.options) step.options.forEach((_, i) => { if (String(i) !== step.right) said.push(...logic.miss(step, String(i))); });
    said.forEach((line) => assert.ok(all.has(line), line));
  }, 60));
});

test("the page loads the logic questions before 學數學, and the child sees no score or IQ", () => {
  const html = read("index.html");
  assert.ok(html.indexOf("js/logic.js") > 0 && html.indexOf("js/logic.js") < html.indexOf("js/math.js"));
  assert.ok(!logic.lines().concat(math.lines()).some((line) => /智力|智商|IQ|分數/.test(line)));
});
