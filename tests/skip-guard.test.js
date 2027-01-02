const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const guard = require("../js/skip-guard.js");

// TY, 2027-01-02: 「按完就送出 不然很容易誤按下一題的鈕」, 「這個也是 很容易誤按下一題」; 2027-01-03: 「這邊下一題很容易誤按」
function phone() {
  const seen = { time: 1000, lit: 0 };
  seen.holds = guard.create({ now: () => seen.time, light: () => { seen.lit += 1; seen.on = true; }, calm: () => { seen.on = false; } });
  seen.road = (run = { phase: "prompt" }, step = seen.step) => seen.holds("zhuyin", run, step);
  seen.step = { type: "road" };
  return seen;
}

test("a game: the first tap lights up what to play with, the second one skips", () => {
  const p = phone();
  assert.equal(p.road(), true, "also before anything is done");
  assert.equal(p.lit, 1);
  p.time += guard.AGAIN;
  assert.equal(p.on, true);
  assert.equal(p.road(), false);
  assert.deepEqual([p.lit, p.on], [1, false], "and the light is out");
});

test("quick taps one after the other are one slip, however many", () => {
  const p = phone();
  for (let i = 0; i < 6; i += 1) { assert.equal(p.road(), true); p.time += guard.AGAIN - 1; }
  assert.equal(p.lit, 1);
  p.time += 1;
  assert.equal(p.road(), false);
});

test("the child plays on, waits long, or has another question: a first tap again", () => {
  const p = phone();
  p.road();
  p.time += 2000;
  p.holds.touched();
  assert.equal(p.on, false);
  p.time += 2000;
  assert.equal(p.road(), true);
  p.time += guard.FORGET;
  assert.equal(p.road(), true);
  p.time += 2000;
  assert.equal(p.road(undefined, { type: "road" }), true);
  assert.equal(p.lit, 4);
});

test("right after a tap in the game nothing happens, also when it has just ended", () => {
  const p = phone();
  p.holds.touched();
  p.time += guard.JUST - 1;
  assert.equal(p.road(), true);
  assert.equal(p.road({ phase: "feedback" }), true);
  assert.equal(p.lit, 0);
  p.time += 1;
  assert.equal(p.road({ phase: "feedback" }), false, "over: 下一題 goes on at once");
});

test("a question answered by one tap is skipped at once", () => {
  const p = phone();
  p.holds.touched();
  assert.equal(p.road(undefined, { type: "find" }), false);
  assert.equal(p.holds("explore", { phase: "guess" }, { cards: [] }), false);
  assert.equal(p.holds("explore", { phase: "guess" }, null), false);
  assert.equal(p.lit, 0);
  const tone = (off, stage = "ask") => phone().holds("zhuyin", { phase: "prompt", tn: { stage, off } }, { type: "tone" });
  assert.equal(tone([]), false);
  assert.equal(tone([0]), true, "after a miss the child is choosing among the others");
  assert.equal(tone([0], "right"), false);
});

test("the phase in which each unit is played", () => {
  const at = (unit, phase, step) => phone().holds(unit, { phase }, step);
  assert.ok(at("explore", "guess", { order: ["a"] }) && at("explore", "guess", { ends: {} }) && !at("explore", "reveal", { order: ["a"] }));
  assert.ok(at("story", "order", { type: "order" }) && !at("story", "feedback", { type: "order" }) && !at("story", "prompt", { type: "tell" }));
  assert.ok(at("math", "prompt", { type: "till" }) && !at("math", "reveal", { type: "till" }));
  assert.ok(at("english", "prompt", { type: "st-order" }) && !at("english", "feedback", { type: "st-order" }) && at("taigi", "prompt", { type: "market" }));
});

// Every kind of question there is. A new one fails here until it is in SEVERAL of js/skip-guard.js (it takes more than one tap:
// a game, something to trace, to put in order or to fill in) or in this list (one tap, or the voice, answers it).
const ONE = {
  zhuyin: ["meet", "say", "find", "spell", "sym2pic", "pic2sym", "twin", "tone", "house-end"],
  english: ["meet", "say", "find", "case", "count", "st-meet", "st-end"],
  taigi: ["meet", "say", "find", "st-meet", "st-end"],
  story: ["listen", "tell", "quiz", "ask", "fill", "share"],
  math: ["show", "count", "match", "compare", "nth", "next", "diff", "sum", "minus", "tens", "bignum", "blocks", "fill", "view", "over", "fold", "turn", "grow", "weigh", "line", "sudo", "gap", "odd", "pattern", "who", "figure", "clock", "money", "share", "half", "route", "where", "solid", "both", "chart", "land", "patch", "times", "bus", "same", "shadow", "top", "mirror", "string", "maze", "front", "cup", "change", "pair", "net", "gear", "swap", "hole", "rest", "hide", "fence", "floor", "lack", "sizes", "stage", "water", "basket", "hop", "boxes", "topple", "ten", "code", "spin", "roll", "photo", "meet", "clue", "mill", "hoops", "worth", "grid", "link", "cave", "twos", "grab", "measure", "build", "snip", "every", "fist", "stars", "seats", "lamps", "ferris", "park", "pipe", "sorted", "pointer", "alarm", "lasts"],
};
const FILES = { // which units the steps written in a file are for
  zhuyin: /^(zhuyin|zy-.*|link)\.js$/, english: /^(english|stack.*|bubble.*|link)\.js$/, taigi: /^(taigi.*|stack|stack-zoo)\.js$/, story: /^story-talk\.js$/, math: /^(math.*|logic.*)\.js$/,
};
const OTHER = ["app.js", "judge.js", "store.js"]; // their "type" is something else
const zhuyin = require("../js/zhuyin.js");
const english = require("../js/english.js");
const taigi = require("../js/taigi.js");
const ROUNDS = [
  ["zhuyin", (level) => zhuyin.randomSteps(zhuyin.pickRound(level), undefined, level)],
  ...["letters", "numbers", "words"].map((deck) => ["english", (level) => english.steps(english.nextRound(level, deck, [], []), level)]),
  ["taigi", (level) => taigi.steps(taigi.nextRound(taigi.cleanProgress(null), level), taigi.cleanProgress(null), null, level)],
  ["math", (level) => { return require("../js/math.js").makeRound(level, {}).steps; }],
];
const dir = path.join(__dirname, "../js");

test("every kind of question is known to be one tap or several", () => {
  const known = (unit, type, from) => {
    const [one, several] = [ONE[unit].includes(type), guard.SEVERAL[unit].includes(type)];
    assert.ok(one !== several, `${from}: "${type}" of ${unit} ${one ? "is in both lists" : "takes one tap or several? Put it into SEVERAL of js/skip-guard.js or ONE of this test"}`);
  };
  fs.readdirSync(dir).filter((file) => file.endsWith(".js") && !OTHER.includes(file)).forEach((file) => {
    const types = [...fs.readFileSync(path.join(dir, file), "utf8").matchAll(/\btype: "([a-z0-9-]+)"/g)].map(([, type]) => type);
    if (!types.length) return;
    const units = Object.keys(FILES).filter((unit) => FILES[unit].test(file));
    assert.ok(units.length, `js/${file} makes questions: for which unit? Add it to FILES of this test`);
    types.forEach((type) => units.forEach((unit) => known(unit, type, `js/${file}`)));
  });
  // And the rounds as they are made, for kinds whose name is not written beside "type".
  const math = require("../js/math.js");
  const sides = [require("../js/math-till.js"), require("../js/math-sums.js"), require("../js/logic-hard.js")];
  math.KEYS.forEach((key) => [1, 2, 3].forEach((level) => sides.forEach((side) => {
    if (!side.KEYS.includes(key)) return;
    const m = math.maker(Math.random, {});
    m.known = math.KEYS;
    for (let i = 0; i < 4; i += 1) known("math", side.make(key, m, math.levelOf(level), false).type, key);
  })));
  [1, 2, 3].forEach((level) => { for (let i = 0; i < 40; i += 1) ROUNDS.forEach(([unit, make]) => make(level).forEach(({ type }) => known(unit, type, "a round"))); });
});
