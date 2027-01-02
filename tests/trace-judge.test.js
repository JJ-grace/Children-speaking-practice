// 困難 in 描注音, 描字母 and 描數字 (TY, 2027-01-02: 「困難的可以不提示順序，偵測小朋友的筆順判斷」): a right way is never called
// wrong, a wrong order or direction is found, and nothing is done before the whole shape is written.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const trace = require("../js/trace.js");
const judge = require("../js/trace-judge.js");
const zhuyin = require("../js/zhuyin.js");
const english = require("../js/english.js");
const math = require("../js/math.js");
const syms = Object.keys(trace.SHAPES).concat(Array.from("abcdefghijklmnopqrstuvwxyz0123456789")); // what 困難 asks
const units = [0.75, 1.2]; // iPhone SE, a tablet
const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = seeded(3);
// A line as a child draws it: beside the line, wavy, a little short at both ends, with a quick or a slow finger.
function child(pts, unit, { shift = 12, wave = 8, cut = 14 } = {}) {
  if (pts.length === 1) return [[pts[0][0] + (rng() - 0.5) * 30, pts[0][1] + (rng() - 0.5) * 30]];
  const [dx, dy] = [0, 1].map(() => (rng() * 2 - 1) * shift / unit);
  const [a, b, fa, fb] = [rng() * 6, rng() * 6, 0.01 + rng() * 0.03, 0.01 + rng() * 0.03];
  const off = () => (pts.length > 60 ? Math.floor(rng() * cut / unit) : 0);
  const part = pts.slice(off(), pts.length - off());
  const out = [];
  const pace = 3 + rng() * 12;
  for (let i = 0; i < part.length; i += pace) {
    const k = Math.floor(i);
    out.push([part[k][0] + dx + Math.sin(k * fa + a) * wave / unit, part[k][1] + dy + Math.sin(k * fb + b) * wave / unit]);
  }
  out.push(part[part.length - 1].map((v, i) => v + [dx, dy][i]));
  return out;
}
const strokesOf = (sym) => trace.strokesOf(sym).map((row) => row.pts);
function write(sym, lines, unit, how) {
  const one = judge.writing(sym);
  let got = "";
  for (const line of lines) { got = one.add(child(line, unit, how), unit); if (got === "done") break; }
  // What is missing is filled in, as the child sees it beat.
  for (let i = 0; i < 3 && got !== "done"; i += 1) one.left(unit).forEach((s) => { if (got !== "done") got = one.add(child(strokesOf(sym)[s], unit, { shift: 4, wave: 3, cut: 0 }), unit); });
  return got === "done" ? one.judge() : { got };
}
const back = (pts) => pts.slice().reverse();

test("the order of the sources is right, however shaky the line, on a small and a large screen", () => {
  syms.forEach((sym) => units.forEach((unit) => {
    for (let i = 0; i < 4; i += 1) assert.equal(write(sym, strokesOf(sym), unit).ok, true, `${sym} at ${unit}`);
  }));
});

test("where the finger is lifted does not matter: a stroke in two pieces, two strokes in one go, back along the own line", () => {
  const way = (a, b) => Array.from({ length: 30 }, (_, i) => [a[0] + (b[0] - a[0]) * i / 29, a[1] + (b[1] - a[1]) * i / 29]);
  syms.forEach((sym) => units.forEach((unit) => {
    const pieces = strokesOf(sym).flatMap((pts) => (pts.length < 90 ? [pts] : [pts.slice(0, Math.round(pts.length * 0.45)), pts.slice(Math.round(pts.length * 0.42))]));
    assert.equal(write(sym, pieces, unit).ok, true, `${sym} in pieces at ${unit}`);
  }));
  // n without lifting: down, up again, over the arch. The same for h m r b p; a d g q u close the circle and go on.
  Array.from("nhmrbp").concat(Array.from("adgqu")).forEach((sym) => units.forEach((unit) => {
    const line = [];
    strokesOf(sym).forEach((pts) => {
      const last = line[line.length - 1];
      if (last) {
        const near = line.reduce((best, p, i) => (Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]) < Math.hypot(line[best][0] - pts[0][0], line[best][1] - pts[0][1]) ? i : best), 0);
        line.push(...("adgqu".includes(sym) ? way(last, pts[0]) : back(line.slice(near)).concat(way(line[near], pts[0]))));
      }
      line.push(...pts);
    });
    assert.equal(write(sym, [line], unit, { shift: 8, wave: 5, cut: 8 }).ok, true, `${sym} in one go at ${unit}`);
  }));
  assert.equal(write("ㄈ", [strokesOf("ㄈ")[0], strokesOf("ㄈ")[1]], 1).ok, true);
});

test("a stroke from its end, or two in the wrong order, is found", () => {
  const late = (sym, lines) => units.forEach((unit) => { const got = write(sym, lines, unit); assert.equal(got.ok, false, `${sym} at ${unit}: ${JSON.stringify(got)}`); });
  syms.forEach((sym) => {
    const strokes = strokesOf(sym);
    strokes.forEach((pts, k) => {
      if (pts.length === 1 || (sym === "ㄓ" && k === 1) || (sym === "7" && k === 0)) return;
      late(sym, strokes.map((row, i) => (i === k ? back(row) : row)));
    });
    for (let k = 0; k + 1 < strokes.length; k += 1) {
      if (sym === "7") continue;
      const swapped = strokes.slice();
      [swapped[k], swapped[k + 1]] = [swapped[k + 1], swapped[k]];
      late(sym, swapped);
    }
  });
  assert.equal(write("5", back(strokesOf("5")), 1).wrong, "order");
  assert.equal(write("1", [back(strokesOf("1")[0])], 1).wrong, "way");
});

test("the other ways that a source gives are right: ㄓ and ㄖ in three strokes, a 7 without the short line, a 0 begun anywhere", () => {
  const [left, right, middle, bottom] = strokesOf("ㄓ");
  assert.equal(write("ㄓ", [left.concat(back(right)), middle, bottom], 1).ok, true);
  const [side, roof, dot, floor] = strokesOf("ㄖ");
  assert.equal(write("ㄖ", [side.concat(floor), roof, dot], 1).ok, true);
  assert.equal(write("ㄖ", [roof, side, dot, floor], 1).ok, false);
  const seven = judge.writing("7");
  assert.equal(seven.add(strokesOf("7")[1], 1), "done");
  assert.equal(seven.judge().ok, true);
  assert.equal(write("7", [back(strokesOf("7")[1])], 1).ok, false);
  ["0", "8", "o"].forEach((sym) => {
    const [pts] = strokesOf(sym);
    [0.2, 0.5, 0.8].forEach((part) => {
      const at = Math.round(pts.length * part);
      const round = pts.slice(at).concat(pts.slice(1, at + 1));
      assert.equal(write(sym, [round], 1, { shift: 8, wave: 5, cut: 6 }).ok, true, `${sym} begun at ${part}`);
      assert.equal(write(sym, [back(round)], 1, { shift: 8, wave: 5, cut: 6 }).ok, false, `${sym} the other way round`);
    });
  });
});

test("nothing is done before every stroke is written, and what is nothing of the shape is forgotten", () => {
  syms.forEach((sym) => units.forEach((unit) => {
    const strokes = strokesOf(sym);
    strokes.forEach((_, k) => {
      if (sym === "7" && k === 0) return;
      const one = judge.writing(sym);
      strokes.forEach((pts, i) => { if (i !== k) assert.notEqual(one.add(child(pts, unit, { cut: 4 }), unit), "done", `${sym} without ${k + 1}`); });
      assert.ok(one.left(unit).includes(k), `${sym}: ${k + 1} is missing`);
    });
  }));
  // A tap, and a scribble all over the board.
  const one = judge.writing("ㄅ");
  assert.equal(one.add([[130, 60]], 1), "stray");
  const scribble = Array.from({ length: 200 }, (_, i) => [i % 2 ? 60 : 300, 50 + i * 1.3]);
  assert.equal(one.add(scribble, 1), "stray");
  assert.equal(one.lines, 0);
});

test("only 困難 hides the order; there it counts like any other question, elsewhere tracing counts nothing", () => {
  [1, 2, 3].forEach((level) => {
    const made = [];
    for (let i = 0; i < 30; i += 1) {
      made.push(...zhuyin.randomSteps(zhuyin.pickRound(level), undefined, level));
      made.push(...english.steps(english.nextRound(level, "letters", english.LETTERS, []), level));
      made.push(...math.playRound(level, { met: math.KEYS, deck: "count" }).steps);
    }
    const traced = made.filter((step) => step.type === "trace");
    assert.ok(traced.length > 60);
    traced.forEach((step) => assert.equal(Boolean(step.free), level === 3));
  });
  const log = [{ type: "trace", free: true, own: true }, { type: "trace", free: true, own: false }, { type: "trace", own: true }];
  assert.deepEqual(zhuyin.roundScore(log, 3), { level: 3, right: 1, total: 2 });
  assert.deepEqual(english.roundScore(log, 3), { level: 3, right: 1, total: 2 });
  const app = read("js/app.js");
  assert.match(app, /teach: Boolean\(step\.teach\) \|\| \(mathApi\.isTrace\(step\) && !step\.free\)/);
  const free = app.slice(app.indexOf("function trFree("), app.indexOf("function trShow("));
  assert.match(free, /countAnswer\(/);
  assert.match(free, /holdNext\(now\.one\)/, "下一題 waits until the right order was shown");
  const guide = app.slice(app.indexOf("function trGuide("), app.indexOf("function trFree("));
  assert.doesNotMatch(guide, /countAnswer/);
});

test("the question names what to write and every line is recorded", () => {
  assert.deepEqual(zhuyin.stepPrompt({ type: "trace", sym: "ㄇ", free: true }), ["這是ㄇ。", "自己寫寫看。"]);
  assert.deepEqual(english.stepPrompt({ type: "trace", sym: "A", glyph: "a", free: true }).slice(-1), ["自己寫寫看。"]);
  assert.deepEqual(math.stepPrompt({ type: "trace", digit: "4", free: true }), ["這是四。", "自己寫寫看。"]);
  assert.deepEqual([0, 1, 2, 3].map((i) => judge.strokeLine(i, 4)), ["先寫這一筆。", "再寫這一筆。", "再寫這一筆。", "最後寫這一筆。"]);
  const clips = JSON.parse(read("audio/manifest.json")).byText;
  judge.lines().concat("自己寫寫看。", "答錯囉，沒關係。").forEach((line) => assert.ok(clips[line] && fs.existsSync(path.join(__dirname, "..", clips[line])), line));
  assert.match(read("index.html"), /trace\.js"><\/script>\s+<script src="js\/trace-judge\.js"/);
});
