// 停在 7 of 學數學 (js/math-lift.js, js/math-lift-art.js, js/math-lift-play.js): TY, 2027-01-02, 「先畫 1 和 3」, then 「兩個都做」.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const game = require("../js/math-lift.js");
const art = require("../js/math-lift-art.js");
const play = require("../js/math-lift-play.js");
const show = require("../js/math-show.js");
const chimes = require("../js/chimes.js");

const W = game.WAITING;
const { CLOCK } = W;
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
const PLAYED = { "lift:lift": 1, "lift:tea": 2, "lift:rocket": 3 };
// One of a dress at a level.
function one(dress, level, seed) {
  for (let n = (seed || 1) * 100; ; n += 1) {
    const step = game.make("lift", math.maker(seeded(n), { [dress === "rocket" ? "lift:tea" : "lift:rocket"]: 9, "lift:lift": 1 }), math.levelOf(level));
    if (step.dress === dress) return step;
  }
}
const every = (fn, seeds = 12) => W.DRESS.forEach((dress) => [1, 2, 3].forEach((level) => { for (let seed = 1; seed <= seeds; seed += 1) fn(one(dress, level, seed), dress, level); }));

test("three different goals a question, small ones at 簡單, and somebody else waits each time", () => {
  every((step, dress, level) => {
    assert.equal(step.dress, dress);
    assert.equal(step.goals.length, W.TIMES);
    assert.equal(new Set(step.goals).size, W.TIMES);
    step.goals.forEach((goal, at) => {
      assert.ok(level === 1 ? goal >= 2 && goal <= 5 : goal >= 4 && goal <= 10, `${dress} ${level}: ${goal}`);
      const last = W.lastOf(step, at);
      assert.ok(last > W.aimOf(step, at), "one can also be too late");
      if (dress === "lift") assert.ok(W.valueAt(step, at, last) <= W.TOP);
      assert.equal(W.valueAt(step, at, W.aimOf(step, at)), W.askedOf(step, at));
      if (level === 3) assert.ok(W.isCovered(step, W.aimOf(step, at)), "at 困難 the right one cannot be seen");
      else for (let i = 0; i <= last; i += 1) assert.ok(!W.isCovered(step, i));
    });
    ["cat", "dog", "penguin", "bobo"].forEach((pet) => {
      const all = [0, 1, 2].map((at) => W.friendOf(step, at, pet));
      assert.equal(new Set(all.concat(pet)).size, 4, all.join());
    });
  });
});

test("the lift comes first, then the two others by turns", () => {
  for (let seed = 1; seed < 20; seed += 1) {
    assert.equal(game.make("lift", math.maker(seeded(seed), {}), math.levelOf(2)).dress, "lift");
    assert.notEqual(game.make("lift", math.maker(seeded(seed), { "lift:lift": 1 }), math.levelOf(2)).dress, "lift");
    assert.notEqual(game.make("lift", math.maker(seeded(seed), PLAYED), math.levelOf(2)).dress, "rocket", "not the one just played");
  }
});

test("a tap is for the number of that moment, with room on both sides of the right one", () => {
  every((step, dress, level) => step.goals.forEach((_, at) => {
    const pace = W.paceOf(step);
    assert.equal(pace, CLOCK.PACE[level]);
    const aim = W.aimOf(step, at);
    const is = (ms, drawn) => W.indexAt(step, at, ms, pace, drawn === undefined ? Math.floor(ms / pace) : drawn);
    // The whole time it stands there, and a little before and after.
    for (let ms = aim * pace - CLOCK.EARLY; ms < (aim + 1) * pace + CLOCK.LATE; ms += 10) assert.equal(is(ms), aim, `${dress} ${level} ${ms}`);
    assert.equal(W.hitOf(step, at, is(aim * pace - CLOCK.EARLY - 20)), "early");
    assert.equal(W.hitOf(step, at, is((aim + 1) * pace + CLOCK.LATE + 20)), "late");
    assert.equal(is(0), 0);
    // Every other moment is for the number that stands there.
    if (aim > 1) assert.equal(is((aim - 1) * pace + 5), aim - 1);
    // A phone that hangs: what was not drawn yet cannot be meant.
    assert.equal(is((aim + 1) * pace + pace / 2, aim), aim);
  }), 3);
  assert.ok(CLOCK.PACE[3] + CLOCK.EARLY + CLOCK.LATE > 1400 && CLOCK.PACE[1] > CLOCK.PACE[2] && CLOCK.PACE[2] > CLOCK.PACE[3]);
});

test("whoever presses at once, or never, is wrong in all three: no coin for tapping along", () => {
  every((step) => step.goals.forEach((_, at) => {
    assert.equal(W.hitOf(step, at, 0), "early");
    assert.equal(W.hitOf(step, at, W.lastOf(step, at)), "late");
  }));
  assert.ok(CLOCK.SLIPS < W.TIMES);
});

test("everything that can be said is recorded, and the screen shows the numbers as digits", () => {
  const clips = JSON.parse(read("audio/manifest.json")).byText;
  const known = new Set(game.lines());
  const said = new Set(Object.values(W.LINES));
  every((step) => {
    game.ask(step).concat(game.answer(step)).forEach((line) => said.add(line));
    step.goals.forEach((_, at) => {
      said.add(W.askLine(step, at));
      for (let i = 0; i <= W.lastOf(step, at); i += 1) [W.tellLine(step, at, i), W.numberLine(step, at, i)].filter(Boolean).forEach((line) => said.add(line));
    });
  }, 30);
  said.forEach((line) => assert.ok(known.has(line) && clips[line] && fs.existsSync(path.join(root, clips[line])), line));
  const text = (dress, goal, stage, i) => W.text({ dress, level: 2, goals: [goal] }, { at: 0, stage, i });
  assert.equal(text("lift", 7, "go", 0), "到 7 樓，按一下！");
  assert.equal(text("lift", 7, "scene", 5), "這是 6 樓，太早了。");
  assert.equal(text("tea", 2, "go", 0), "要 2 顆珍珠，夠了按一下！");
  assert.equal(text("tea", 9, "scene", 12), "12 顆，太多了。");
  assert.equal(text("rocket", 7, "go", 0), "數到 0，按一下！");
  assert.equal(W.LINES.rocketEarly, "還沒到零，太早了。");
});

test("what is drawn: one button with a sign and no words, whom it is for, and nothing broken at any moment", () => {
  every((step, dress, level) => step.goals.forEach((goal, at) => {
    const last = W.lastOf(step, at);
    for (let i = 0; i <= last; i += 1) {
      const aim = W.aimOf(step, at);
      [["ask", null], ["go", null], ["stop", W.hitOf(step, at, i)], ["scene", W.hitOf(step, at, i)]].forEach(([stage, hit]) => {
        const html = art.liftBoard(step, { at, stage, i, pos: i, pace: 1300, hit, pet: "cat" });
        assert.ok(!/NaN|undefined/.test(html), `${dress} ${stage} ${i}`);
        assert.equal((html.match(/data-act="/g) || []).length, 1);
        assert.ok(!/[一-龥]/.test(html.replace(/aria-label="[^"]*"/g, "")), "no words in the picture");
        assert.equal(/lf-stop \w+ off/.test(html), stage === "ask" || stage === "scene", "the button is grey while it does nothing");
        if (stage === "scene") assert.equal(html.includes(`${W.friendOf(step, at, "cat")}-${dress === "tea" ? "eat" : "jump"}`), i === aim, "only the right one ends with the friend");
      });
      if (level === 3 && W.isCovered(step, i) && dress !== "lift") {
        const value = W.valueAt(step, at, i);
        const html = art.liftBoard(step, { at, stage: "go", i, pos: i, pace: 1100, pet: "cat" }).replace(/<b>\d+<\/b>/, "");
        assert.ok(!new RegExp(`<text[^>]*>${value}<`).test(html), "covered");
      }
    }
  }), 3);
  W.FRIENDS.concat("cat").forEach((pet) => ["happy", "jump", "eat", "sleepy"].forEach((mood) => assert.ok(fs.existsSync(path.join(root, "img/pets", `${pet}-${mood}.webp`)), pet)));
  const src = read("js/math-lift-art.js");
  (src.match(/"(?:furniture|zhuyin|toys)\/[\w-]+"/g) || []).forEach((name) => assert.ok(fs.existsSync(path.join(root, "img", `${name.replace(/"/g, "")}.webp`)), name));
});

test("every floor, every amount ends in a picture of its own", () => {
  const step = Object.assign(one("lift", 2), { goals: [7, 4, 8] });
  const scenes = Array.from({ length: 10 }, (_, i) => art.liftBoard(step, { at: 0, stage: "scene", i, pos: i, pace: 1300, hit: W.hitOf(step, 0, i), pet: "cat" }));
  assert.equal(new Set(scenes).size, 10);
  const tea = one("tea", 2);
  const cups = Array.from({ length: W.lastOf(tea, 0) + 1 }, (_, i) => art.liftBoard(tea, { at: 0, stage: "scene", i, pos: i, pace: 1300, hit: W.hitOf(tea, 0, i), pet: "cat" }));
  cups.forEach((html, i) => assert.equal((html.match(/class="lf-pearl /g) || []).length, i, "as many pearls as were counted"));
});

// The game itself on a clock of its own. press(at, tries): ms after the start at which the child taps, or null.
// slow: every timer comes this much too late.
async function run(step, press, { slow = 0, fresh = false } = {}) {
  const real = global.setTimeout;
  let t = 5000;
  let nr = 0;
  const due = [];
  global.setTimeout = (fn, ms) => { nr += 1; due.push({ at: t + Math.max(0, ms || 0) + (ms > 50 ? slow : 0), nr, fn }); return nr; };
  try {
    const mt = { at: 0, phase: "prompt" };
    const S = { mt };
    const log = [];
    let end = null;
    const app = play.create({
      S, lift: W, clock: () => t,
      speech: { speakSeq: (lines) => { lines.forEach((line) => log.push(["say", line, t])); return Promise.resolve(); }, cancel() {}, unlock() {}, warm() {} },
      chime: (kind) => log.push(["chime", kind, t]), missed: (first, lines) => (first ? [chimes.MISSED] : []).concat(lines),
      current: () => ({ mt, step: end ? null : step }), pet: () => "cat", render() {}, draw: () => log.push([mt.ride.stage, mt.ride.i, t, mt.ride.at, mt.ride.hit, mt.ride.shown]),
      reveal: (_mt, _step, value, own, coin) => { end = { value, own, coin }; },
    });
    app.start(mt, step, fresh);
    let went = null;
    for (let n = 0; n < 4000 && !end; n += 1) {
      for (let k = 0; k < 12; k += 1) await Promise.resolve();
      if (mt.ride.stage !== "go") went = null;
      else if (went === null) {
        went = t;
        const ms = press && press(mt.ride.at, mt.ride.tries, mt.ride.pace);
        if (ms !== null && ms !== undefined && !mt.ride.shown) global.setTimeout(() => app.tap(t, true), ms);
      }
      due.sort((a, b) => a.at - b.at || a.nr - b.nr);
      const next = due.shift();
      if (!next) break;
      t = Math.max(t, next.at);
      next.fn();
    }
    assert.ok(end, `stuck at ${JSON.stringify(mt.ride)}`);
    return { mt, log, end, said: log.filter(([kind]) => kind === "say").map(([, line]) => line) };
  } finally { global.setTimeout = real; }
}
const right = (step) => (at, _, pace) => W.aimOf(step, at) * pace + pace * 0.4;

test("three right ones: asked each time, the numbers aloud only at 簡單, and the coin", async () => {
  for (const dress of W.DRESS) for (const level of [1, 2, 3]) {
    const step = one(dress, level);
    const { end, said, log } = await run(step, right(step), { fresh: true });
    assert.deepEqual(end, { value: "yes", own: true, coin: true });
    assert.deepEqual(said.slice(0, 2), [W.askLine(step, 0), W.HOW[dress]], "how it goes only after the question");
    step.goals.forEach((_, at) => assert.ok(said.includes(W.tellLine(step, at, W.aimOf(step, at)))));
    const numbers = said.filter((line) => W.ZH.includes(line));
    if (level === 1) assert.equal(numbers.length, step.goals.reduce((sum, _, at) => sum + W.aimOf(step, at) + (dress === "tea" ? 0 : 1), 0)); else assert.equal(numbers.length, 0);
    if (level > 1) assert.equal(log.filter(([kind, name]) => kind === "chime" && ["floor", "drip", "tick"].includes(name)).length, step.goals.reduce((sum, _, at) => sum + W.aimOf(step, at), 0));
    assert.ok(!said.includes(chimes.MISSED));
  }
  const step = one("lift", 2);
  assert.ok(!(await run(step, right(step))).said.includes(W.HOW.lift));
});

test("the numbers change in time: each one pace after the other", async () => {
  const step = one("tea", 2);
  const { log } = await run(step, right(step));
  const goes = log.filter(([stage, , , at]) => stage === "go" && at === 0);
  const from = goes[0][2];
  for (let i = 1; i <= W.aimOf(step, 0); i += 1) assert.equal(goes.find(([, now]) => now === i)[2] - from, i * CLOCK.PACE[2]);
});

test("one miss: 答錯囉 once, the same one again and slower, still the coin; two misses: shown, and no coin", async () => {
  const step = one("lift", 2);
  const early = await run(step, (at, tries, pace) => (at === 1 && !tries ? 50 : right(step)(at, tries, pace)));
  assert.deepEqual(early.end, { value: "yes", own: false, coin: true });
  assert.equal(early.said.filter((line) => line === chimes.MISSED).length, 1);
  assert.ok(early.said.includes("這是一樓，太早了。"));
  assert.equal(early.said.filter((line) => line === W.askLine(step, 1)).length, 2);
  assert.ok(W.paceOf(step, true) > W.paceOf(step));

  const never = await run(step, (at, tries, pace) => (at === 0 ? null : right(step)(at, tries, pace)));
  assert.deepEqual(never.end, { value: "yes", own: false, coin: false });
  assert.equal(never.said.filter((line) => line === chimes.MISSED).length, 1);
  assert.equal(never.said.filter((line) => line === W.LINES.show).length, 1, "after the second one it is shown");
  assert.ok(never.log.some(([stage, , , at, hit, shown]) => stage === "scene" && at === 0 && hit === "right" && shown), "and the friend is there all the same");
  // While it is shown the numbers are said, at every level.
  assert.ok(never.said.includes(W.ZH[step.goals[0]]));
});

test("a phone that draws late is no miss: its clock waits for the picture", async () => {
  for (const dress of W.DRESS) {
    const step = one(dress, 3);
    const { end, log } = await run(step, null, { slow: 90 });
    assert.ok(end);
    // The child taps 400 ms after the right number came up, however late that was.
    const real = [];
    const late = await run(step, (at, tries, pace) => { real.push(at); return W.aimOf(step, at) * (pace + 180) + 400; }, { slow: 90 });
    assert.deepEqual(late.end, { value: "yes", own: true, coin: true }, `${dress} ${JSON.stringify(late.log.filter(([stage]) => stage === "stop"))}`);
    assert.ok(log.length && real.length === 3);
  }
});

test("the click after the finger is the same tap, and a tap while nothing counts does nothing", async () => {
  const real = global.setTimeout;
  global.setTimeout = () => 0;
  try {
    const step = one("lift", 2);
    const mt = { at: 0, phase: "prompt" };
    const app = play.create({ S: { mt }, lift: W, clock: () => 100, speech: { speakSeq: () => Promise.resolve(), cancel() {}, unlock() {} }, chime() {}, missed: (_, lines) => lines, current: () => ({ mt, step }), pet: () => "cat", render() {}, draw() {}, reveal() {} });
    app.start(mt, step);
    app.tap(100, true);
    assert.equal(mt.ride.stage, "ask");
    Object.assign(mt.ride, { stage: "go" });
    app.tap(100, false); // the finger of before leaves
    assert.equal(mt.ride.stage, "go");
    app.tap(100, false); // a click without a finger, from a keyboard
    assert.equal(mt.ride.stage, "stop");
    app.tap(100, true);
    assert.equal(mt.misses, 1);
  } finally { global.setTimeout = real; }
});

test("every number that sets the pace stands in one place, and the app knows all its parts", () => {
  const src = read("js/math-lift-play.js");
  assert.ok(!/await wait\(\d|PACE\s*[:=]/.test(src));
  const step = one("lift", 2);
  const says = { ask: math.stepPrompt(step), answer: math.answerLines(step) };
  assert.ok(show.lasts(step, says, false) < 4500);
  assert.ok(math.look("lift").step.goals.length);
  assert.match(art.idea("lift"), /^<svg/);
  W.DRESS.forEach((dress) => assert.ok(!/NaN|undefined/.test(art.scene(one(dress, 2), { pet: "dog" }))));
  const html = read("index.html");
  const at = (name) => html.indexOf(`js/${name}.js`);
  assert.ok(at("math-rules") < at("math-lift") && at("math-lift") < at("math-show") && at("math-rules-art") < at("math-lift-art") && at("math-lift-play") > 0 && at("math-lift-play") < at("app"));
  const app = read("js/app.js");
  assert.match(app, /addEventListener\("pointerdown", \(event\) => \{\n\s*if \(event\.target\.closest && event\.target\.closest\('\[data-act="lf-stop"\]'\)\) liftPlay\.tap\(event\.timeStamp, true\)/);
  assert.match(app, /liftPlay\.away\(document\.visibilityState === "hidden"\)/);
  ["floor", "drip", "tick"].forEach((name) => assert.ok(chimes.PLAYS[name].length));
});
