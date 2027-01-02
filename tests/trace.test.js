const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const trace = require("../js/trace.js");
const zhuyin = require("../js/zhuyin.js");
const syms = zhuyin.SYMBOLS.map((row) => row.sym);
const capitals = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
const letters = capitals.concat(capitals.map((sym) => sym.toLowerCase()));
const digits = Array.from("0123456789");
const all = syms.concat(letters, digits);
const units = [0.75, 0.95, 1.2]; // iPhone SE, a large iPhone, a tablet

// 教育部《國語注音符號手冊》, 聲符說明表 and 韻符說明表 (read 2026-12-29).
const COUNT = { 1: "ㄅㄋㄑㄟㄣㄥㄧ", 2: "ㄆㄇㄈㄉㄌㄍㄎㄏㄐㄒㄗㄘㄙㄛㄜㄡㄢㄦㄨㄩ", 3: "ㄊㄔㄕㄚㄝㄞㄠㄤ", 4: "ㄓㄖ" };

test("all 37 symbols, each with the strokes of the Ministry's handbook", () => {
  assert.deepEqual(Object.keys(trace.SHAPES).sort(), syms.slice().sort());
  assert.equal(Object.values(COUNT).join("").length, 37);
  Object.keys(COUNT).forEach((n) => Array.from(COUNT[n]).forEach((sym) => assert.equal(trace.strokesOf(sym).length, Number(n), sym)));
});

// Learning Without Tears, Capital and Lowercase Formation Chart (2018); Zaner-Bloser, Manuscript Stroke Descriptions;
// a Taiwanese worksheet (zeroegg.tw 英文字母描寫), all read 2026-12-29. The order is the same in all three.
const LETTER_COUNT = { 1: "CIJLOSUVWZ" + "celosvwz", 2: "BDGKMNPQTXY" + "abdfghijknpqrtuxy", 3: "AFHR" + "m", 4: "E" };

test("all 26 capitals and 26 small letters, each with the strokes the charts agree on", () => {
  assert.deepEqual(Object.keys(trace.LETTERS).sort(), letters.slice().sort());
  assert.equal(Object.values(LETTER_COUNT).join("").length, 52);
  Object.keys(LETTER_COUNT).forEach((n) => Array.from(LETTER_COUNT[n]).forEach((sym) => assert.equal(trace.strokesOf(sym).length, Number(n), sym)));
  // The dot of i and j comes last and is one touch.
  letters.forEach((sym) => trace.strokesOf(sym).forEach(({ long }, i) => assert.equal(long === 0, "ij".includes(sym) && i === 1, `${sym} ${i + 1}`)));
  const run = trace.rules("i");
  run.next();
  assert.ok(run.begin(run.at(0), 1));
  assert.match(trace.finished("i"), /h\.01"/, "Safari draws a dot only when it has a length");
});

// 翰林 and 南一, grade 1 (the numbered arrows of the textbook pages in 教育部 教育大市集, seen 2027-01-02), and zeroegg.tw.
// [strokes, where the first one starts, which way it goes first].
const DIGIT_WAYS = { 0: [1, "top", "left"], 1: [1, "top", "down"], 2: [1, "left", "right"], 3: [1, "left", "right"], 4: [2, "top", "down"],
  5: [2, "left", "down"], 6: [1, "right", "left"], 7: [2, "left", "down"], 8: [1, "right", "left"], 9: [1, "right", "left"] };

test("the ten digits are written as in the school books: strokes, first point and first direction", () => {
  assert.deepEqual(Object.keys(trace.DIGITS), digits);
  digits.forEach((sym) => {
    const [n, from, way] = DIGIT_WAYS[sym];
    const strokes = trace.strokesOf(sym);
    assert.equal(strokes.length, n, sym);
    const { pts } = strokes[0];
    const xs = strokes.flatMap((s) => s.pts.map((p) => p[0]));
    const mid = (Math.min(...xs) + Math.max(...xs)) / 2;
    if (from === "top") assert.ok(pts[0][1] <= 50, sym);
    if (from === "left") assert.ok(pts[0][0] < mid - 50, sym);
    if (from === "right") assert.ok(pts[0][0] > mid + 50, sym);
    assert.ok({ left: pts[60][0] < pts[0][0] - 20, right: pts[60][0] > pts[0][0] + 20, down: pts[60][1] > pts[0][1] + 20 }[way], `${sym} goes ${way} first`);
  });
  // The bar of the 5 and the upright of the 4 come last; the 7 has its short line first.
  assert.ok(trace.strokesOf("5")[1].pts.every((p) => p[1] === 50));
  assert.ok(trace.strokesOf("4")[1].pts.every((p) => p[0] === 222));
  assert.ok(trace.strokesOf("7")[0].long < 100);
});

test("small letters stand on writing lines at one size: a ends on the line, d reaches the top, g and p hang under it", () => {
  capitals.forEach((sym) => {
    assert.equal(trace.rows(sym), null);
    assert.doesNotMatch(trace.finished(sym), /tr-rows/);
    const ys = trace.strokesOf(sym).flatMap((s) => s.pts.map((p) => p[1]));
    assert.ok(Math.min(...ys) <= 50 && Math.max(...ys) >= 306, sym);
  });
  Array.from("abcdefghijklmnopqrstuvwxyz").forEach((sym) => {
    const at = trace.rows(sym);
    assert.equal(at.base - at.mid, 134, sym);
    assert.match(trace.finished(sym), /tr-rows/);
    const ys = trace.strokesOf(sym).filter((s) => s.long).flatMap((s) => s.pts.map((p) => p[1]));
    const [high, low] = [Math.min(...ys), Math.max(...ys)];
    const near = (a, b) => Math.abs(a - b) < 7;
    if ("bdfhkl".includes(sym)) assert.ok(near(high, at.top), sym);
    else if (sym === "t") assert.ok(high > at.top + 20 && high < at.mid - 60);
    else assert.ok(near(high, at.mid), sym);
    assert.ok(near(low, "gjpqy".includes(sym) ? at.under : at.base), sym);
  });
  assert.match(trace.glyph("a"), /currentColor/);
});

test("every stroke stays on the board, away from the screen's edge, and starts at the top or the left", () => {
  all.forEach((sym) => trace.strokesOf(sym).forEach(({ pts }, i) => pts.forEach(([x, y]) => assert.ok(x >= 48 && x <= 312 && y >= 36 && y <= 322, `${sym} ${i + 1}: ${x}, ${y}`))));
  syms.forEach((sym) => trace.strokesOf(sym).forEach(({ pts, long }, i) => {
    assert.ok(long > 70, `${sym} ${i + 1}`);
    pts.forEach(([x, y]) => assert.ok(x >= 48 && x <= 312 && y >= 36 && y <= 322, `${sym} ${i + 1}: ${x}, ${y}`));
    for (let k = 1; k < pts.length; k += 1) assert.ok(Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) < 1.01);
    const [a, b] = [pts[0], pts[long]];
    assert.ok(b[1] > a[1] + 20 || b[0] > a[0] + 60, `${sym} ${i + 1} goes down or to the right`);
  }));
});

const walk = (run, pts, unit, step = 7, shift = [0, 0]) => {
  let got = "on";
  for (let i = 0; i < pts.length + step && got === "on"; i += step) {
    const p = pts[Math.min(i, pts.length - 1)];
    got = run.move([p[0] + shift[0], p[1] + shift[1]], unit);
  }
  return got;
};

test("a finger along the dots finishes every stroke, also 25 pixels beside them on any side and also when it is quick", () => {
  const ways = [[7, 0, 0], [30, 0, 0]].concat([0, 1, 2, 3, 4, 5, 6, 7].map((turn) => [7, Math.cos(turn * Math.PI / 4) * 25, Math.sin(turn * Math.PI / 4) * 25]));
  units.forEach((unit) => all.forEach((sym) => ways.forEach(([step, dx, dy]) => {
    const run = trace.rules(sym);
    run.strokes.forEach(({ pts }, i) => {
      const shift = [dx / unit, dy / unit];
      assert.ok(run.begin([pts[0][0] + shift[0], pts[0][1] + shift[1]], unit), `${sym} ${i + 1}`);
      if (pts.length === 1) { run.next(); return; } // a dot
      assert.equal(walk(run, pts, unit, step, shift), "stroke", `${sym} ${i + 1}, step ${step}, beside ${dx}, ${dy}, unit ${unit}`);
      assert.equal(run.next(), i + 1 < run.strokes.length);
    });
  })));
});

test("a stroke cannot be cut short: straight from its start to its end leaves the path, unless it is nearly straight", () => {
  ["ㄅ1", "ㄇ2", "ㄈ2", "ㄋ1", "ㄑ1", "ㄛ2", "ㄥ1", "ㄩ1", "B2", "C1", "D2", "K2", "L1", "M2", "N2", "P2", "S1", "U1", "V1", "W1", "Z1",
    "a1", "b2", "c1", "g2", "h2", "n2", "u1", "v1", "w1", "z1"].forEach((key) => units.forEach((unit) => {
    const run = trace.rules(key[0]);
    for (let i = 1; i < Number(key[1]); i += 1) run.next();
    const { pts, long } = run.strokes[run.now];
    assert.ok(run.begin(pts[0], unit));
    assert.equal(run.move(pts[long], unit), "off", `${key} at ${unit}`);
  }));
});

test("the wrong end does not start a stroke, and going the wrong way leaves the path", () => {
  units.forEach((unit) => all.forEach((sym) => {
    const run = trace.rules(sym);
    run.strokes.forEach(({ pts, long }, i) => {
      if (!long) return;
      if (Math.hypot(pts[long][0] - pts[0][0], pts[long][1] - pts[0][1]) * unit > trace.feelOf(sym).start) assert.equal(run.begin(pts[long], unit), false, `${sym} ${i + 1} from its end`);
      // Away from the stroke: against its first direction.
      const go = [pts[0][0] - pts[20][0], pts[0][1] - pts[20][1]].map((d) => d / 20);
      assert.ok(run.begin(pts[0], unit));
      const away = Array.from({ length: 120 }, (_, k) => [pts[0][0] + go[0] * k, pts[0][1] + go[1] * k]);
      assert.equal(walk(run, away, unit, 5), "off", `${sym} ${i + 1} the wrong way`);
      run.next();
    });
  }));
});

test("turning round on the way leaves the path; lifting the finger keeps the place", () => {
  const run = trace.rules("ㄧ");
  const { pts } = run.strokes[0];
  assert.ok(run.begin(pts[0], 1));
  assert.equal(walk(run, pts.slice(0, 150), 1), "on");
  const at = run.done;
  assert.ok(at > 130);
  assert.ok(run.begin(pts[at], 1), "goes on from where it was lifted");
  assert.equal(run.done, at);
  assert.equal(walk(run, pts.slice(0, at).reverse(), 1), "off");
  run.done = 100;
  assert.ok(run.begin(pts[0], 1), "or from the start again");
  assert.equal(run.done, 0);
});

test("a round letter cannot be filled from its middle or half way round", () => {
  units.forEach((unit) => ["O", "Q", "o"].forEach((sym) => {
    const run = trace.rules(sym);
    const { pts, long } = run.strokes[0];
    const box = [0, 1].map((k) => (Math.min(...pts.map((p) => p[k])) + Math.max(...pts.map((p) => p[k]))) / 2);
    assert.ok(run.begin(pts[0], unit));
    const got = walk(run, Array.from({ length: 60 }, (_, k) => [pts[0][0], pts[0][1] + (box[1] - pts[0][1]) * k / 59]), unit, 4);
    assert.notEqual(got, "stroke", `${sym} at ${unit}`);
    const half = trace.rules(sym);
    assert.ok(half.begin(pts[0], unit));
    assert.equal(walk(half, pts.slice(0, Math.round(long / 2)).concat(pts.slice(0, Math.round(long / 2)).reverse()), unit), "off", `${sym} half way and back, ${unit}`);
  }));
});

test("the dots go along the stroke, and the page keeps the finger for itself", () => {
  all.forEach((sym) => trace.strokesOf(sym).forEach(({ long }, i) => {
    if (!long) { assert.equal(trace.marks(sym, i).length, 1); return; }
    const list = trace.marks(sym, i);
    assert.ok(list.length >= 2, `${sym} ${i + 1}`);
    assert.ok(list.some((mark) => mark.html.includes("rotate(")), `${sym} ${i + 1}: an arrow`);
  }));
  const css = fs.readFileSync(path.join(__dirname, "../css/app.css"), "utf8");
  assert.match(css, /\.tr-spot \{[^}]*touch-action: none/);
  const src = fs.readFileSync(path.join(__dirname, "../js/trace.js"), "utf8");
  assert.match(src, /\["touchmove", hold\]/);
  assert.match(src, /passive: false/);
});

test("tracing says the whole question first and does not count as right or wrong", () => {
  const step = { type: "trace", sym: "ㄇ" };
  assert.deepEqual(zhuyin.stepPrompt(step), ["這是ㄇ。", "用手指描描看。"]);
  assert.deepEqual(zhuyin.againLines(step), ["這是ㄇ。", "用手指描描看。"]);
  assert.deepEqual(zhuyin.roundScore([{ type: "trace", own: false }], 1), { level: 1, right: 0, total: 0 });
  const app = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");
  const done = app.slice(app.indexOf("function trDone("), app.indexOf("function zy0Done("));
  assert.doesNotMatch(done, /countAnswer|countSpoken/);
});
