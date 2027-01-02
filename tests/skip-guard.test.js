const test = require("node:test");
const assert = require("node:assert/strict");
const guard = require("../js/skip-guard.js");
const life = require("../js/math-till.js");

// TY, 2027-01-02: 「按完就送出 不然很容易誤按下一題的鈕」, 「這個也是 很容易誤按下一題」
function phone() {
  const seen = { time: 1000, lit: 0 };
  seen.holds = guard.create({ now: () => seen.time, light: () => { seen.lit += 1; } });
  return seen;
}

test("nothing put in yet: 下一題 skips at once", () => {
  const p = phone();
  assert.equal(p.holds({}, ""), false);
  assert.equal(p.lit, 0);
});

test("begun: the first tap shows what is next, the second one skips", () => {
  const p = phone();
  const step = {};
  assert.equal(p.holds(step, "[1]"), true);
  p.time += 200;
  assert.equal(p.holds(step, "[1]"), true, "two quick taps are one slip");
  p.time += guard.AGAIN;
  assert.equal(p.holds(step, "[1]"), false);
  assert.equal(p.lit, 1);
});

test("something more is put in, or another question: a first tap again", () => {
  const p = phone();
  const step = {};
  p.holds(step, "[1]");
  p.time += 5000;
  assert.equal(p.holds(step, "[1,2]"), true);
  p.time += 5000;
  assert.equal(p.holds({}, "[1,2]"), true);
  assert.equal(p.lit, 3);
});

test("when a question of 學數學 is begun", () => {
  const at = (type, state) => guard.math({ phase: "prompt", tapped: [], next: 1, ...state }, { type });
  const not = { dial: { enter: { h: null, min: null, at: "h" } }, clocks: { enter: { on: [] } }, bridge: { bridge: { at: 0, stage: "play", on: [], tries: 0 } }, till: { shop: { at: 0, stage: "play", on: [], tries: 0 } }, rules: { sort: { at: 0, to: null } }, lift: { ride: { at: 0, tries: 0 } }, uncover: {}, track: { eggs: { found: [] } }, wake: { recall: { time: 0, on: [] } }, follow: { recall: { peeks: 0, time: 0, on: [] } }, shop: { recall: { time: 0, on: [] } }, touch: {}, sum: {} };
  const yes = { dial: { enter: { h: 1, min: null, at: "min" } }, clocks: { enter: { on: [2] } }, bridge: { bridge: { at: 0, stage: "play", on: [1], tries: 0 } }, till: { shop: { at: 0, stage: "play", on: [0], tries: 0 } }, rules: { sort: { at: 1, to: null } }, lift: { ride: { at: 1, tries: 0 } }, uncover: { next: 2 }, track: { eggs: { found: [0] } }, wake: { recall: { time: 1, on: [] } }, follow: { recall: { time: 0, on: [0] } }, shop: { recall: { time: 0, on: [0] } }, touch: { tapped: [0] } };
  Object.keys(not).forEach((type) => assert.equal(at(type, not[type]), "", type));
  Object.keys(yes).forEach((type) => assert.ok(at(type, yes[type]), type));
  assert.ok(at("bridge", { bridge: { at: 1, stage: "play", on: [], tries: 0 } }), "a river is crossed already");
  assert.ok(at("till", { shop: { at: 2, stage: "play", on: [], tries: 0 } }), "two customers were served");
  assert.equal(at("till", { shop: { at: -1, stage: "open", on: [], tries: 0 } }), "", "no crate picked yet");
  Object.keys(yes).forEach((type) => assert.equal(guard.math({ phase: "reveal", tapped: [], ...yes[type] }, { type }), "", `${type}: explained already`));
  // Every kind that is put in step by step, or has a game of its own, is known here.
  life.ENTRY.types.concat(life.ONCE || [], life.MEMORY_KEYS).forEach((type) => assert.ok(guard.MATH_TYPES.includes(type), type));
});

test("when a question of 認識注音 or 小小探險家 is begun", () => {
  const tone = (off, stage = "ask") => guard.zhuyin({ phase: "prompt", tn: { stage, off } }, { type: "tone" });
  assert.equal(tone([]), "");
  assert.ok(tone([0]), "a miss");
  assert.equal(tone([0], "right"), "");
  const house = (hs) => guard.zhuyin({ phase: "prompt", hs: { stage: "spell", picks: {}, toneOff: [], ...hs } }, { type: "house" });
  assert.equal(house({}), "");
  assert.ok(house({ picks: { ini: "ㄅ" } }) && house({ stage: "tone" }) && house({ stage: "tone", toneOff: ["ˊ"] }));
  assert.equal(guard.zhuyin({ phase: "prompt" }, { type: "see" }), "");
  const order = (placed) => guard.explore({ phase: "guess", placed }, { order: ["a", "b", "c"], given: 1 });
  assert.equal(order(["a"]), "");
  assert.ok(order(["a", "b"]));
  assert.equal(guard.explore({ phase: "guess", placed: [] }, {}), "");
});
