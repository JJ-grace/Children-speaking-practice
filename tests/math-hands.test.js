// The kinds of 學數學 of js/math-hands.js (the sketches 50 to 53, 55, 63 and 64; TY, 2026-12-28: 「不要49」).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const hands = require("../js/math-hands.js");
const art = require("../js/math-hands-art.js");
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
const fromOf = (key) => hands.HANDS.find((idea) => idea.key === key).from || 1;
// Every question of a kind at every level it has, taught ones too.
function many(key, fn, times = 240) {
  const rng = seeded(53);
  math.LEVELS.filter((level) => level.id >= fromOf(key)).forEach((level) => {
    for (let i = 0; i < times; i += 1) {
      const teach = i % 8 === 0;
      const step = hands.make(key, math.maker(rng, {}), level, teach);
      const cards = step.cards || step.options.map((spec) => JSON.stringify(spec));
      assert.equal(new Set(cards).size, teach ? 2 : level.cards, id(step));
      if (step.options) assert.equal(new Set(step.options.map((spec) => art.spec(spec))).size, step.options.length, id(step));
      assert.ok(step.cards ? step.cards.filter((card) => card === step.right).length === 1 && step.cards.every((card) => /^\d+$/.test(card)) : step.options[Number(step.right)], id(step));
      fn(step, level.id, teach);
    }
  });
}
const right = (step) => step.options[Number(step.right)];

test("nothing of js/math-wide.js is taken away by a name that is there twice", () => {
  const base = require("../js/math-wide.js");
  const more = ["IDEAS", "KEYS", "WIDE_KEYS", "make", "ask", "askText", "prompt", "answer", "miss", "show", "lines", "pics"];
  assert.deepEqual(Object.keys(base).filter((name) => base[name] !== hands[name]).sort(), more.slice().sort());
  assert.equal(new Set(math.KEYS).size, math.KEYS.length);
  // A card of an earlier file with the same name would be drawn wrong (the glasses of 哪一杯 were called jar too).
  assert.equal(new Set(art.KINDS).size, art.KINDS.length);
});

// The lines of a picture that is drawn from dot to dot and back, without which one is first and which way round.
const linesOf = (points) => points.map((p, i) => [String(p), String(points[(i + 1) % points.length])].sort().join(" ")).sort().join("|");
test("連連看: the dots in the order of the numbers make just one of the cards", () => {
  const seen = new Set();
  many("link", (step, level, teach) => {
    const found = step.options.filter((spec) => linesOf(spec.points) === linesOf(step.points));
    assert.deepEqual(found, [right(step)], id(step));
    assert.ok(step.points.length <= (level === 1 ? 5 : 10));
    // No line goes through another dot, and no two dots are so near that their numbers could be taken for each other.
    step.options.forEach(({ points }) => points.forEach((a, i) => {
      const b = points[(i + 1) % points.length];
      points.forEach((p, k) => {
        if (p === a || p === b) return;
        const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
        const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
        assert.ok(Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy) >= 9, `${k} ${id(points)}`);
      });
    }));
    // Every number stands nearest to its own dot, and none on another one.
    const drawn = art.board(step);
    const dots = [...drawn.matchAll(/cx="([\d.]+)" cy="([\d.]+)" r="5\.4"/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const numbers = [...drawn.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)"[^>]*>(\d+)</g)].map((m) => [Number(m[1]), Number(m[2]) - 21 * 0.36, Number(m[3])]);
    assert.deepEqual(numbers.map((one) => one[2]), step.points.map((_, i) => i + 1));
    numbers.forEach(([x, y], i) => {
      const far = dots.map((dot) => Math.hypot(dot[0] - x, dot[1] - y));
      assert.ok(far.every((one, k) => k === i || one > far[i] + 3), `${i + 1} ${id(step.points)}`);
      assert.ok(x > 8 && x < 312 && y > 6 && y < 208);
      numbers.slice(i + 1).forEach((other) => assert.ok(Math.hypot(other[0] - x, other[1] - y) >= 16, id(step.points)));
    });
    if (!teach) seen.add(`${linesOf(step.points)} ${step.points[0]} ${step.points[1]}`);
  }, 480);
  assert.ok(seen.size >= 100, String(seen.size));
});

test("過山洞: it goes through just one of them (or all but one), with room to see", () => {
  const seen = new Set();
  many("cave", (step, level, teach) => {
    const [, w, h] = hands.CAVE_RIDES[step.ride];
    const goes = step.options.map((one) => one.w >= w + 8 && one.h >= h + 8);
    // What does not is a good deal too low or too narrow: nothing in between.
    step.options.forEach((one, i) => assert.ok(goes[i] || one.w <= w * (level === 3 ? 0.82 : 0.75) || one.h <= h * (level === 3 ? 0.82 : 0.75), id(step)));
    assert.equal(goes.filter((one) => one === !step.not).length, 1, id(step));
    assert.equal(goes.indexOf(!step.not), Number(step.right), id(step));
    assert.ok(!step.not || (level === 3 && !teach));
    // Inside its hill.
    step.options.forEach((one) => assert.ok(one.w <= 80 && one.h <= 82, id(one)));
    if (step.not) assert.equal(hands.answer(step)[0], right(step).h < h ? "這個山洞太矮了。" : "這個山洞太窄了。");
    seen.add(id([step.ride, step.not, right(step)]));
  });
  assert.ok(seen.size >= 40, String(seen.size));
  // The card and the picture above have the same scale.
  const css = fs.readFileSync(path.join(__dirname, "../css/app.css"), "utf8");
  const wide = (name) => css.match(new RegExp(`${name} \\.mt-art \\{ width: min\\(([\\d.]+)px, ([\\d.]+)svh\\)`)).slice(1).map(Number);
  const box = (svg) => Number(svg.match(/viewBox="0 0 (\d+)/)[1]);
  [["cave", "cave"], ["build", "build"]].forEach(([key]) => many(key, (step) => {
    const [board, card] = [wide(`mt-life-${key}`), wide(`mt-options-${key} \\.mt-option`)];
    [0, 1].forEach((k) => assert.ok(Math.abs(board[k] / box(art.board(step)) - card[k] / box(art.spec(right(step)))) < 1e-6, key));
  }, 2));
});

test("兩個一組: just one plate has one left (or none)", () => {
  many("twos", (step, level, teach) => {
    const odd = step.options.map((one) => (art.spec(one).match(/<image/g) || []).length % 2 === 1);
    assert.deepEqual(odd.map((one, i) => (one !== step.none ? i : -1)).filter((i) => i >= 0), [Number(step.right)], id(step));
    assert.ok(step.options.every((one) => one.many >= 3 && one.many <= (level === 3 && !teach ? 13 : 8)));
    // Nothing lies on another one.
    step.options.forEach((one) => {
      const at = [...art.spec(one).matchAll(/<image[^>]*x="([\d.-]+)" y="([\d.-]+)" width="(\d+)"/g)].map((m) => m.slice(1).map(Number));
      at.forEach((a, i) => at.slice(i + 1).forEach((b) => assert.ok(Math.abs(a[0] - b[0]) >= a[2] * 0.75 || Math.abs(a[1] - b[1]) >= a[2] * 0.75, id(one))));
    });
  });
});

test("摸球: the chances leave just one jar", () => {
  const seen = new Set();
  many("grab", (step, level, teach) => {
    const chance = step.options.map((jar) => jar.balls.filter((one) => one === step.color).length / jar.balls.length);
    const best = { sure: 1, never: 0, most: Math.max(...chance) }[step.want];
    assert.deepEqual(chance.map((one, i) => (one === best ? i : -1)).filter((i) => i >= 0), [Number(step.right)], id(step));
    assert.equal(new Set(step.options.map((jar) => jar.balls.length)).size, 1, "as many in every jar");
    if (step.want === "most") {
      // Seen at a glance: two more than in any other jar, and not for sure.
      assert.ok(best < 1 && chance.every((one) => one === best || one <= best - 0.24), id(step));
      assert.ok(right(step).balls.length === 8 && level === 3);
    }
    if (!teach) seen.add(step.want);
  });
  assert.equal(seen.size, 3);
});

test("量一量: it begins and ends just at the edge of a block", () => {
  many("measure", (step, level, teach) => {
    const drawn = art.board(step);
    const blocks = [...drawn.matchAll(/<rect x="([\d.]+)" y="62" width="(\d+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
    assert.equal(blocks.length, step.all);
    const from = Number(drawn.match(/translate\(([\d.]+) 38\)/)[1]);
    assert.ok(blocks.some(([x]) => Math.abs(x - from) < 0.2) && blocks.some(([x, w]) => Math.abs(x + w - from - step.n * w) < 0.2), id(step));
    assert.ok(step.start + step.n <= step.all && (level === 3 && !teach ? step.start >= 1 && step.cards.includes(String(step.start + step.n)) : step.start === 0), id(step));
  });
});

test("哪一組拼得成: the pieces fill the shape, and no part of another set is as large", () => {
  const { BUILDS, areaOf, SLANT } = hands;
  // Is a point inside a piece: written out here once more.
  const inside = ([form, w, h, x, y], px, py) => {
    const [u, v] = [(px - x) / w, (py - y) / h];
    if (u < 0 || u > 1 || v < 0 || v > 1) return false;
    if (form === "tri") return Math.abs(u - 0.5) <= v / 2;
    if (form === "hang") return Math.abs(u - 0.5) <= (1 - v) / 2;
    if (form === "left") return u <= v;
    if (form === "right") return 1 - u <= v;
    if (form === "dome") return (u * 2 - 1) ** 2 + (1 - v) ** 2 <= 1;
    if (form === "hull") return u * w >= SLANT * v && (1 - u) * w >= SLANT * v;
    return true;
  };
  Object.keys(BUILDS).forEach((it) => {
    const all = BUILDS[it][1];
    const [w, h] = art.sizeOf(it);
    let [covered, twice] = [0, 0];
    for (let x = 0.25; x < w; x += 0.5) for (let y = 0.25; y < h; y += 0.5) { const n = all.filter((one) => inside(one, x, y)).length; if (n) covered += 0.25; if (n > 1) twice += 0.25; }
    const sum = all.reduce((total, one) => total + areaOf(one), 0);
    assert.ok(twice < sum * 0.01 && Math.abs(covered - sum) < sum * 0.02, `${it}: no piece lies on another one`);
    // The cards hold every set.
    hands.wrongSets(all).concat([all]).forEach((set) => assert.ok(set.reduce((total, one) => total + one[1] + 8, -8) <= art.PIECES[0] - 2 && Math.max(...set.map((one) => one[2])) <= art.PIECES[1] - 3, `${it} ${id(set)}`));
  });
  many("build", (step) => {
    const sizes = (set) => id(set.pieces.map((one) => one.slice(0, 3)));
    const all = BUILDS[step.it][1];
    const want = all.reduce((total, one) => total + areaOf(one), 0);
    assert.equal(sizes(right(step)), id(all.map((one) => one.slice(0, 3))));
    step.options.filter((set) => set !== right(step)).forEach((set) => {
      for (let bits = 1; bits < 1 << set.pieces.length; bits += 1) {
        const sum = set.pieces.reduce((total, one, i) => total + (bits & (1 << i) ? areaOf(one) : 0), 0);
        assert.ok(Math.abs(sum - want) >= want * 0.08, `${step.it} ${sizes(set)}`);
      }
    });
  });
});

test("剪繩子: as many pieces as are drawn after the cut", () => {
  const seen = new Set();
  many("snip", (step) => {
    const parts = art.ropeParts(step, 9);
    assert.equal(parts.length, step.n, id(step));
    // Every piece is long enough to be seen and counted.
    parts.forEach((one) => assert.ok(one.length >= 8, `${step.rope} ${step.i}: ${one.length}`));
    // The rope never touches itself.
    const way = art.ropeWay(step.rope);
    way.forEach((a, i) => { if (i % 6 === 0) way.forEach((b, k) => { if (k % 6 === 0 && Math.abs(i - k) > 45 && Math.abs(i - k) < way.length - 45) assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 26, step.rope); }); });
    assert.ok(step.n >= 2 && step.n <= 5);
    seen.add(`${step.rope}-${step.i}`);
  }, 80);
  assert.equal(seen.size, hands.CUTS.length);
});

test("連連看和過山洞 are a round of 簡單, with 點數字 once in place of one of them", () => {
  const round = math.makeRound(1, { deck: "hands" }, seeded(3));
  assert.deepEqual(round.keys.slice().sort(), ["cave", "link", "uncover"]);
  assert.equal(round.steps.length, 8);
  assert.deepEqual(round.steps.map((step) => Boolean(step.teach)), [true, false, true, false, false, false, false, false]);
  assert.equal(math.doneLine(round), "你好棒，動動手的題目做完了！");
});

test("the explanation ends with the answer, and the card of every kind opens in 家長角落", () => {
  hands.HANDS_KEYS.forEach((key) => {
    assert.ok(math.look(key).step.teach, key);
    assert.ok(art.idea(key).startsWith("<svg"));
    many(key, (step) => {
      const scenes = show.movie(step, { answer: hands.answer(step), show: hands.show(step) }, false);
      assert.deepEqual(scenes.filter((scene) => scene.say).flatMap((scene) => scene.say), hands.answer(step));
      const last = show.last(step, { answer: hands.answer(step), show: hands.show(step) });
      assert.ok(last.ok || key === "measure", key);
      if ("count" in last) assert.equal(last.count, step.n);
      art.scene(step, last);
    }, 16);
  });
});

test("every line is recorded and on one line, every picture is there", () => {
  const clips = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8")).byText;
  const known = new Set(hands.lines());
  hands.HANDS_KEYS.forEach((key) => many(key, (step) => {
    [hands.prompt(step), hands.answer(step), hands.miss(step)].flat().forEach((line) => assert.ok(known.has(line) && clips[line], line));
    [hands.askText(step), math.answerText(step)].forEach((line) => assert.ok(line.length <= 16, line));
  }, 60));
  hands.pics().forEach((name) => assert.ok(fs.existsSync(path.join(__dirname, "../img/zhuyin", `${name}.webp`)), name));
  const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  ["js/math-wide.js", "js/math-hands.js", "js/math.js", "js/math-wide-art.js", "js/math-hands-art.js", "js/math-show.js", "js/app.js"].reduce((before, file) => { assert.ok(html.indexOf(file) > html.indexOf(before), file); return file; });
});
