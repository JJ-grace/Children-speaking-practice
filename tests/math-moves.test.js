// The kinds of 學數學 of js/math-moves.js (the sketches 65 to 73; TY, 2026-12-29: 「數學邏輯題型多想10種」, 「不要74」).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const moves = require("../js/math-moves.js");
const art = require("../js/math-moves-art.js");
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
const fromOf = (key) => moves.MOVES.find((idea) => idea.key === key).from || 1;
// 怎麼分的 has three plates, and there are three hands to show, at every level.
const cardsOf = (step, level, teach) => (teach ? 2 : step.key === "sorted" || step.shown ? 3 : level.cards);
// Every question of a kind at every level it has, taught ones too.
function many(key, fn, times = 240) {
  const rng = seeded(65);
  math.LEVELS.filter((level) => level.id >= fromOf(key)).forEach((level) => {
    for (let i = 0; i < times; i += 1) {
      const teach = i % 8 === 0;
      const step = moves.make(key, math.maker(rng, {}), level, teach);
      assert.equal(new Set(step.options.map((spec) => JSON.stringify(spec))).size, cardsOf(step, level, teach), id(step));
      const drawn = step.options.filter((spec) => art.KINDS.includes(spec.k)); // an animal ({ k: "pic" }) is drawn by js/logic-art.js
      assert.equal(new Set(drawn.map((spec) => art.spec(spec))).size, drawn.length, id(step));
      assert.ok(right(step), id(step));
      fn(step, level.id, teach);
    }
  });
}
const right = (step) => step.options[Number(step.right)];
// Just the right card is one that fits.
const only = (step, fits) => assert.deepEqual(step.options.map((one, i) => (fits(one, i) ? i : -1)).filter((i) => i >= 0), [Number(step.right)], id(step));

test("nothing of js/math-hands.js is taken away by a name that is there twice", () => {
  const base = require("../js/math-hands.js");
  const more = ["IDEAS", "KEYS", "make", "ask", "askText", "prompt", "answer", "miss", "show", "sayParts", "lines", "pics"];
  assert.deepEqual(Object.keys(base).filter((name) => base[name] !== moves[name]).sort(), more.slice().sort());
  const drawn = require("../js/math-hands-art.js");
  assert.deepEqual(Object.keys(drawn).filter((name) => drawn[name] !== art[name]).sort(), ["KINDS", "board", "idea", "scene", "spec"]);
  assert.equal(new Set(math.KEYS).size, math.KEYS.length);
  assert.equal(new Set(art.KINDS).size, art.KINDS.length);
});

test("都有嗎: the words fit just one of the pictures", () => {
  const seen = new Set();
  many("every", (step, level, teach) => {
    const have = (one) => one.has.filter(Boolean).length;
    only(step, (one) => ({ all: have(one) === one.has.length, none: have(one) === 0, but: have(one) === one.has.length - 1, one: have(one) === 1 })[step.want]);
    // Nothing else is different, and one that is wrong by one animal is there too.
    assert.ok(step.options.every((one) => one.who === step.who && one.what === step.what && one.has.length === (teach ? 3 : level + 2)));
    assert.ok(step.options.some((one) => Math.abs(have(one) - have(right(step))) === 1), id(step));
    if (!teach) seen.add(id([step.want, step.who]));
  });
  assert.equal(seen.size, 16);
});

test("踩星星: just one of the homes can be got to, and only one way", () => {
  const seen = new Set();
  many("stars", (step, level, teach) => {
    const { cells, turns, homes, way } = step;
    const [rows, cols] = [cells.length, cells[0].length];
    const next = (form) => (turns ? { star: "moon", moon: "star" }[form] : "star");
    const beside = ([r, c]) => [[r, c + 1], [r + 1, c], [r, c - 1], [r - 1, c]].filter(([y, x]) => cells[y] && cells[y][x]);
    // Written out here once more: every square there is a way to, across the corners too (a child may go on so).
    const corners = ([r, c]) => [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => [r + dy, c + dx])).filter(([y, x]) => (y !== r || x !== c) && cells[y] && cells[y][x]);
    const all = (from, near) => { const on = new Set([`${from}`]); const wait = [from]; while (wait.length) { const it = wait.pop(); near(it).forEach((to) => { if (cells[to[0]][to[1]] === next(cells[it[0]][it[1]]) && !on.has(`${to}`)) { on.add(`${to}`); wait.push(to); } }); } return on; };
    const begin = [step.start, 0];
    assert.equal(cells[step.start][0], "star");
    [beside, corners].forEach((near) => {
      const on = all(begin, near);
      only(step, (one) => { const home = homes.find((it) => it.who === one.pic); return on.has(`${home.row},${home.side ? cols - 1 : 0}`); });
      assert.deepEqual([...on].sort(), way.map(String).sort(), id(step));
    });
    // It goes from square to square, and never comes beside itself again.
    way.forEach((a, i) => way.forEach((b, k) => { if (k > i) assert.equal(Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1, k === i + 1, id(step)); }));
    assert.ok(!turns || (level === 3 && !teach && way.some(([r, c]) => cells[r][c] === "moon")));
    assert.ok(turns || cells.flat().every((form) => form !== "moon"));
    // No home stands where the walk begins, and no two at one place.
    assert.ok(homes.every((home) => home.side || home.row !== step.start) && new Set(homes.map((home) => `${home.row} ${home.side}`)).size === homes.length);
    assert.ok(way.length >= 4 && rows <= 5);
    if (!teach) seen.add(id(cells));
  }, 160);
  assert.ok(seen.size >= 400, String(seen.size));
});

test("猜拳: one wins (or loses) against all the others, or one card is right", () => {
  const beats = { rock: "scissors", scissors: "paper", paper: "rock" };
  const seen = new Set();
  many("fist", (step, level, teach) => {
    if (step.shown) {
      only(step, (one) => (step.want === "lose" ? beats[step.shown] === one.hand : beats[one.hand] === step.shown));
      assert.equal(level, 2);
    } else {
      only(step, (one, i) => step.options.every((other, k) => k === i || (step.want === "last" ? beats[other.hand] === one.hand : beats[one.hand] === other.hand)));
      assert.equal(new Set(step.options.map((one) => one.who)).size, step.options.length);
      assert.equal(new Set(step.options.map((one) => one.hand)).size, 2);
    }
    // The rule said is the one that was looked at.
    assert.equal(moves.answer(step)[0], `${{ rock: "石頭", scissors: "剪刀", paper: "布" }[step.wins]}贏${{ rock: "石頭", scissors: "剪刀", paper: "布" }[beats[step.wins]]}。`);
    if (!teach) seen.add(step.want);
  });
  assert.deepEqual([...seen].sort(), ["beat", "last", "lose", "win", "won"]);
});

test("換位子: the two that are named change places, and all the others stay", () => {
  many("seats", (step, level, teach) => {
    const row = step.row.slice();
    step.swaps.forEach(([a, b]) => { const [i, k] = [row.indexOf(a), row.indexOf(b)]; assert.ok(i >= 0 && k >= 0 && i !== k); [row[i], row[k]] = [row[k], row[i]]; });
    only(step, (one) => id(one.row) === id(row));
    step.options.forEach((one) => assert.equal(one.row.slice().sort().join(), step.row.slice().sort().join()));
    assert.equal(step.swaps.length, level === 3 && !teach ? 2 : 1);
    // As it was is there too, or, after two changes, as it is after one.
    if (step.swaps.length < 2) assert.ok(step.options.some((one) => id(one.row) === id(step.row)), id(step));
  });
});

test("開關燈: every window is the other way round on just one card", () => {
  const seen = new Set();
  many("lamps", (step, level, teach) => {
    only(step, (one) => one.on.every((lit, i) => lit !== step.on[i]));
    assert.ok(step.options.every((one) => one.cols === step.cols && one.on.length === step.on.length));
    assert.ok(step.on.includes(1) && step.on.includes(0));
    assert.ok(step.options.some((one) => id(one.on) === id(step.on)), "as it was is there too");
    if (!teach) seen.add(id(step.on));
  });
  assert.ok(seen.size >= 150, String(seen.size));
});

test("摩天輪: who comes to the lowest place, where it is drawn", () => {
  many("ferris", (step, level, teach) => {
    const n = step.riders.length;
    assert.equal(new Set(step.riders).size, n);
    only(step, (one) => one.pic === step.riders[step.by]);
    assert.ok(step.by >= 1 && step.by <= (n === 8 ? 4 : 3) && (n === 8) === (level === 3 && !teach));
    // As it is drawn: who is lowest before, and after the wheel has gone round; and it goes the way of the arrow.
    const drawn = (now) => [...art.scene(step, now).matchAll(/zhuyin\/([\w-]+)\.webp" x="([\d.-]+)" y="([\d.-]+)"/g)].map((m) => [m[1], Number(m[2]), Number(m[3])]).sort((a, b) => b[2] - a[2]);
    assert.equal(drawn()[0][0], step.riders[0], id(step));
    assert.equal(drawn({ go: step.by })[0][0], right(step).pic, id(step));
    const x = drawn({ go: 0.5 }).find(([name]) => name === step.riders[0])[1];
    assert.ok(step.way > 0 ? x < drawn()[0][1] : x > drawn()[0][1], "from the lowest place like a clock is to the left");
  });
});

test("車子出去: just one car can go first, and then the red one is free", () => {
  const seen = new Set();
  // The field once more, with a search of its own: the fewest moves (of any length) until the red car's way is clear.
  const [W, H] = moves.LOT;
  const squares = (car) => [0, 1].map((i) => (car.down ? [car.x, car.y + i] : [car.x + i, car.y]));
  const hits = (a, b) => squares(a).some(([x, y]) => squares(b).some(([u, v]) => x === u && y === v));
  const free = (cars) => cars.slice(1).every((car) => squares(car).every(([x, y]) => y !== cars[0].y || x <= cars[0].x));
  const after = (cars) => cars.flatMap((car, i) => (i ? [-1, 1] : []).flatMap((way) => {
    const out = [];
    for (let to = Object.assign({}, car); ;) {
      to = Object.assign({}, to, car.down ? { y: to.y + way } : { x: to.x + way });
      if (squares(to).some(([x, y]) => x < 0 || y < 0 || x >= W || y >= H) || cars.some((other, k) => k !== i && hits(other, to))) return out;
      out.push([car.color, cars.map((other, k) => (k === i ? to : other))]);
    }
  }));
  const firsts = (cars) => {
    const one = after(cars);
    const now = one.filter(([, list]) => free(list));
    if (now.length) return [1, new Set(now.map(([color]) => color))];
    const two = one.filter(([, list]) => after(list).some(([, next]) => free(next)));
    return [two.length ? 2 : 9, new Set(two.map(([color]) => color))];
  };
  many("park", (step, level, teach) => {
    assert.equal(step.cars[0].color, "red");
    assert.ok(!free(step.cars), "something is in the way");
    step.cars.forEach((a, i) => { squares(a).forEach(([x, y]) => assert.ok(x >= 0 && y >= 0 && x < W && y < H)); step.cars.slice(i + 1).forEach((b) => assert.ok(!hits(a, b), id(step))); });
    const [times, colors] = firsts(step.cars);
    assert.equal(times, step.moves.length, id(step));
    only(step, (one) => colors.has(one.color));
    assert.ok(times === 1 || (level === 3 && !teach));
    // What the explanation does is one of those ways.
    let cars = step.cars;
    step.moves.forEach(({ color, to }) => { assert.ok(after(cars).some(([it, list]) => it === color && list.some((car) => id(car) === id(to))), id(step)); cars = cars.map((car) => (car.color === color ? to : car)); });
    assert.ok(free(cars), id(step));
    if (!teach) seen.add(id(step.cars));
  }, 120);
  assert.ok(seen.size >= 180, String(seen.size));
});

test("接水管: only one piece lets the water through to the bucket", () => {
  const to = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
  const back = { l: "r", r: "l", u: "d", d: "u" };
  many("pipe", (step, level, teach) => {
    const [cols, rows] = step.size;
    const need = moves.piecesNeeded(step.way);
    const runs = (piece) => {
      const at = new Map(step.way.map((one, i) => [String(one), i === step.gap ? piece : need[i]]));
      let [x, y, from] = [step.way[0][0], step.way[0][1], "l"];
      for (let i = 0; i < 30; i += 1) {
        const open = at.get(`${x},${y}`);
        if (!open) return `${x},${y - 1}` === String(step.way[step.way.length - 1]);
        if (!open.includes(from)) return false;
        const out = [...open].find((side) => side !== from);
        [x, y, from] = [x + to[out][0], y + to[out][1], back[out]];
      }
      return false;
    };
    only(step, (one) => runs(one.open));
    // Every square of the way is inside, with one below the last for the bucket, and the water never goes up.
    step.way.forEach(([x, y], i) => assert.ok(x >= 0 && x < cols && y >= 0 && y < rows - 1 && (!i || y >= step.way[i - 1][1]), id(step)));
    assert.equal(new Set(step.way.map(String)).size, step.way.length);
    assert.ok(step.way.length >= (level === 3 && !teach ? 6 : 3) && step.gap < step.way.length);
  });
});

test("怎麼分: one thing is the same on each plate, nothing else, and the new one goes on just one", () => {
  const parts = ["color", "shape", "dots"];
  const seen = new Set();
  many("sorted", (step, level, teach) => {
    // What is the same on a plate: just the one thing, and it is the same thing on every plate.
    step.options.forEach((plate) => assert.deepEqual(parts.filter((part) => new Set(plate.things.map((one) => one[part])).size === 1), [step.part], id(step)));
    assert.equal(new Set(step.options.map((plate) => plate.things[0][step.part])).size, step.options.length);
    only(step, (plate) => plate.things[0][step.part] === step.it[step.part]);
    // On its own plate nothing else is like it, so that it cannot be put there for another reason.
    const others = parts.filter((part) => part !== step.part);
    right(step).things.forEach((one) => others.forEach((part) => assert.notEqual(one[part], step.it[part], id(step))));
    assert.equal(step.value, step.it[step.part]);
    if (!teach) seen.add(step.part);
  });
  assert.deepEqual([...seen].sort(), parts.slice().sort());
});

test("都有嗎和猜拳, 踩星星和換位子 are a round of 簡單 each", () => {
  [["party", ["every", "fist"], "你好棒，都有嗎和猜拳的題目做完了！"], ["walk", ["seats", "stars"], "你好棒，踩星星和換位子的題目做完了！"]].forEach(([deck, keys, line]) => {
    const round = math.makeRound(1, { deck }, seeded(3));
    // A game may stand in place of one of the questions (js/math-games.js).
    assert.deepEqual(round.keys.filter((key) => moves.MOVE_KEYS.includes(key)).sort(), keys);
    assert.equal(round.steps.length, 8);
    assert.deepEqual(round.steps.slice(0, 3).map((step) => Boolean(step.teach)), [true, false, true]);
    assert.equal(math.doneLine(round), line);
  });
});

test("the explanation ends with the answer, and the card of every kind opens in 家長角落", () => {
  moves.MOVE_KEYS.forEach((key) => {
    assert.ok(math.look(key).step.teach, key);
    assert.ok(art.idea(key).startsWith("<svg"));
    many(key, (step) => {
      const say = { answer: moves.answer(step), show: moves.show(step) };
      const scenes = show.movie(step, say, false);
      assert.deepEqual(scenes.filter((scene) => scene.say).flatMap((scene) => scene.say), moves.answer(step), key);
      const last = show.last(step, say);
      assert.ok(last.ok, key);
      [false, true].forEach((missed) => show.movie(step, say, missed).forEach((scene) => { if (scene.set) assert.ok(!/NaN|undefined/.test(art.scene(step, Object.assign({}, last, scene.set))), key); }));
      assert.ok(!/NaN|undefined/.test(art.board(step) + art.scene(step, last)), key);
    }, 16);
  });
});

test("every line is recorded and on one line, every picture is there", () => {
  const clips = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8")).byText;
  const known = new Set(moves.lines());
  const before = new Set(require("../js/math-hands.js").lines());
  moves.lines().filter((line) => !before.has(line)).forEach((line) => assert.ok(clips[line] && fs.existsSync(path.join(__dirname, "..", clips[line])), line));
  moves.MOVE_KEYS.forEach((key) => many(key, (step) => {
    [moves.prompt(step), moves.answer(step), moves.miss(step), moves.show(step)].flat().forEach((line) => assert.ok(known.has(line), line));
    [moves.askText(step), math.answerText(step)].forEach((line) => assert.ok(line.length <= 16, line));
  }, 60));
  moves.pics().forEach((name) => assert.ok(fs.existsSync(path.join(__dirname, "../img/zhuyin", `${name}.webp`)), name));
  const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  ["js/math-hands.js", "js/math-moves.js", "js/math-games.js", "js/math.js", "js/math-hands-art.js", "js/math-moves-art.js", "js/math-show.js", "js/math-games-art.js"].reduce((before, file) => { assert.ok(html.indexOf(file) > html.indexOf(before), file); return file; });
});
