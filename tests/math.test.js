// 學數學 (TY, 2026-12-24: 「上小學前的準備」「開始寫」): 1–10 的數, 比一比 and 順序, all by tapping.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const life = require("../js/math-till.js");
const art = require("../js/math-art.js");
const played = require("../js/played.js");
const { createStore } = require("../js/store.js");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

// The same "random" numbers every run.
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const STATES = [
  { met: [], known: [] },
  { met: ["1", "2", "3"], known: ["1"] },
  { met: math.KEYS.slice(0, 7).concat("long", "nth"), known: ["1", "2"] },
  { met: math.KEYS.slice(), known: math.KEYS.slice() },
];
// Many rounds of every level, kind and progress.
function everyRound(fn) {
  for (let seed = 1; seed <= 60; seed += 1) {
    const rng = seeded(seed);
    math.LEVELS.forEach((level) => math.DECKS.forEach((deck) => STATES.forEach((state) => {
      fn(math.makeRound(level.id, Object.assign({ deck }, state), rng), level, state);
    })));
  }
}

test("every question has exactly one right answer, and it is among the choices", () => {
  everyRound((round, level) => {
    round.steps.forEach((step) => {
      if (math.isTouch(step)) return;
      const where = JSON.stringify(step);
      if (math.isLogic(step.key) && !["blocks", "fill"].includes(step.type)) return; // tests/logic.test.js, tests/logic-hard.test.js
      if (math.isLife(step.key)) return; // tests/math-life.test.js, tests/math-more.test.js, tests/math-space.test.js, tests/math-start.test.js
      if (step.items) {
        const sizes = step.items.map((item) => item.size);
        const big = [math.WORDS.long.big, math.WORDS.tall.big, math.WORDS.more.big].includes(step.word);
        const target = sizes.slice().sort((a, b) => (big ? b - a : a - b))[step.second ? 1 : 0];
        assert.ok(!step.second || (level.id === 3 && sizes.length === 4), where);
        assert.equal(sizes.filter((size) => size === target).length, 1, where);
        assert.equal(step.items[Number(step.right)].size, target, where);
        assert.equal(step.most, sizes.length > 2, where);
        return;
      }
      if (step.type === "nth") {
        assert.ok(step.n >= 1 && step.n <= step.friends.length, where);
        assert.equal(new Set(step.friends).size, step.friends.length, where);
        // From the back, never the one that is the same place from both ends.
        assert.equal(step.right, String(step.back ? step.friends.length + 1 - step.n : step.n), where);
        assert.ok(!step.back || (level.id === 3 && step.right !== String(step.n)), where);
        return;
      }
      if (step.type === "diff") {
        assert.equal(step.n, step.a - step.b, where);
        assert.ok(step.n >= 2 && step.b >= 2 && step.a <= 9 && step.pic !== step.other, where);
      }
      assert.equal(step.cards.length, level.cards, where);
      assert.equal(new Set(step.cards).size, level.cards, where);
      assert.equal(step.cards.filter((card) => card === step.right).length, 1, where);
      assert.equal(step.right, String(step.blank ? step.b : step.n), where);
      if (step.type === "next") {
        const by = { two: 2, back: -1 }[step.rule] || 1;
        assert.equal(Boolean(step.rule), level.id === 3, where);
        step.cars.forEach((n, i) => assert.equal(n, step.cars[0] + i * by, where));
        assert.equal(step.cars[step.at], step.n, where);
        assert.ok(step.at > 0 && Math.min(...step.cars) >= 1 && Math.max(...step.cars) <= (level.id === 3 ? 18 : 10), where);
        // No wrong card is a number that already shows on the train.
        step.cards.filter((card) => card !== step.right).forEach((card) => assert.ok(!step.cars.includes(Number(card)), where));
      }
    });
  });
});

test("things to compare differ enough to see, on the screen too", () => {
  everyRound((round) => round.steps.filter((step) => step.items).forEach((step) => {
    const sizes = step.items.map((item) => item.size).sort((a, b) => a - b);
    for (let i = 1; i < sizes.length; i += 1) {
      const gap = sizes[i] - sizes[i - 1];
      if (step.key === "more") assert.ok(gap >= (round.level === 3 && !step.teach ? 1 : 2), JSON.stringify(sizes));
      else assert.ok(gap >= 0.14, JSON.stringify(sizes));
      // A tower is whole blocks: two sizes never come out as the same number of blocks.
      if (step.art === "tower") assert.ok(art.towerBlocks(sizes[i]) > art.towerBlocks(sizes[i - 1]));
    }
    if (step.key === "more") assert.ok(sizes[0] >= 1 && sizes[sizes.length - 1] <= 10);
    else assert.ok(sizes[0] >= 0.3 && sizes[sizes.length - 1] <= 1);
  }));
});

test("a new number or idea is always shown before it is asked, and only a few are new", () => {
  everyRound((round, level, state) => {
    const seen = new Set(state.met);
    round.steps.forEach((step) => {
      if (step.teach || life.ONCE.includes(step.key)) seen.add(step.key); // a game asks all of it by itself (js/math-games.js)
      assert.ok(seen.has(step.key), `${step.key} asked before it was shown (level ${level.id})`);
    });
    const fresh = round.keys.filter((key) => !state.met.includes(key) && !life.ONCE.includes(key)).length;
    assert.ok(fresh <= 3, `${fresh} new at level ${level.id}`);
    assert.ok(round.steps.length <= 11, `${round.steps.length} steps at level ${level.id}`);
  });
});

test("簡單 is one kind a round, numbers up to 5 in counting order, 2 choices", () => {
  const first = math.makeRound(1, { deck: "count" }, seeded(1));
  assert.deepEqual(first.keys, ["1", "2", "3"]);
  assert.deepEqual(first.steps.map((step) => step.type), ["touch", "touch", "touch", "count", "count", "count", "match", "match", "match"]);
  const second = math.makeRound(1, { deck: "count", met: ["1", "2", "3"] }, seeded(1));
  assert.deepEqual(second.keys.slice(0, 2), ["4", "5"]);
  assert.deepEqual(math.makeRound(1, { deck: "compare" }, seeded(2)).keys, ["long", "tall", "more"]);
  assert.deepEqual(math.makeRound(1, { deck: "order" }, seeded(2)).keys.sort(), ["next", "nth"]);
  assert.deepEqual([0, 1, 2, 3].map((i) => math.nextDeck(math.DECKS[i])), ["compare", "fit", "figure", "order"]);
  assert.equal(math.nextDeck("add"), "count");
  assert.deepEqual(math.makeRound(1, { deck: "shape" }, seeded(2)).keys, ["blocks", "gap", "turn"]);
  assert.deepEqual(math.makeRound(1, { deck: "reason" }, seeded(2)).keys, ["pattern", "odd", "who"]);
  everyRound((round, level) => {
    if (level.id !== 1) return;
    // On a clock the long hand points at 12: that one can be a card too.
    round.steps.forEach((step) => (step.cards || []).forEach((card) => assert.ok(Number(card) <= 5 || (step.type === "clock" && card === "12"), `card ${card}`)));
  });
});

test("中等 and 困難 mix every kind; 困難 has two kinds to count, near numbers, four to compare and a gap inside the train", () => {
  const types = { 2: new Set(), 3: new Set() };
  const ideas = new Set();
  everyRound((round, level, state) => {
    if (level.id === 1 || state.met.length < math.KEYS.length) return;
    assert.equal(round.deck, "mixed");
    assert.equal(round.steps.length, 8);
    const asked = round.keys.filter((key) => !math.isNumber(key));
    // Five ideas, and two sums (js/math-sums.js).
    assert.equal(asked.filter((key) => !math.isSum(key)).length, 5, round.keys.join());
    assert.equal(round.steps.filter((step) => math.isSum(step.key)).length, 2);
    asked.forEach((key) => ideas.add(key));
    round.steps.forEach((step, index) => {
      types[level.id].add(step.type);
      if (index) assert.ok(!(step.key === round.steps[index - 1].key && step.type === round.steps[index - 1].type && step.n === round.steps[index - 1].n && !step.items), "the same question twice in a row");
      if (level.id === 3 && step.type === "count") {
        assert.equal(step.spots.length, step.n);
        assert.ok(step.cards.every((card) => Math.abs(Number(card) - step.n) <= 4), JSON.stringify(step.cards));
        // Another kind lies among them, called by its own name in the question.
        assert.ok(step.other !== step.pic && step.more.length >= 2 && math.stepPrompt(step)[0].startsWith(math.NAMES[step.pic]));
        if (step.n + step.more.length <= 10) assert.ok(step.cards.includes(String(step.n + step.more.length)));
        // No two pictures (17% wide) lie on each other.
        const all = step.spots.concat(step.more);
        all.forEach((a, i) => all.slice(i + 1).forEach((b) => assert.ok(Math.abs(a.x - b.x) >= 17 || Math.abs(a.y - b.y) >= 28, JSON.stringify([a, b]))));
      }
      if (level.id === 3 && step.type === "compare") assert.equal(step.items.length, 4);
      if (level.id === 3 && ["count", "match"].includes(step.type)) assert.ok(step.n >= 5);
    });
  });
  const hard = { 2: math.HARD_KEYS.filter((key) => key !== "fold"), 3: math.HARD_KEYS };
  [2, 3].forEach((id) => assert.deepEqual([...types[id]].sort(), ["blocks", "compare", "count", "gap", "match", "next", "nth", "odd", "pattern", "sum", "turn", "who"].concat(life.IDEAS.filter((idea) => !(idea.from > id) && !(idea.to < id)).map((idea) => idea.key), id === 3 ? "diff" : [], hard[id]).sort()));
  // Past ten and 減法 wait for a steady child (tests/math-sums.test.js).
  assert.deepEqual([...ideas].sort(), math.IDEA_KEYS.filter((key) => !["addten", "sub", "subten"].includes(key)).sort());
  const gaps = new Set();
  everyRound((round, level) => { if (level.id === 3) round.steps.forEach((step) => { if (step.type === "next") gaps.add(step.at); }); });
  assert.deepEqual([...gaps].sort(), [1, 2, 3]);
});

test("a number asked a moment ago waits (TY: 才剛玩完沒多久 又重複出題)", () => {
  assert.ok(played.LISTS.includes("math"));
  let box = {};
  let now = 1000;
  let repeats = 0;
  let last = [];
  const rng = seeded(7);
  for (let i = 0; i < 60; i += 1) {
    const round = math.makeRound(2, { met: math.KEYS, known: math.KEYS, times: box }, rng);
    const numbers = round.keys.filter(math.isNumber);
    repeats += numbers.filter((key) => last.includes(key)).length;
    now += 60;
    round.steps.forEach((step) => { box = Object.assign({}, box, { [step.key]: now }, step.note ? { [step.note]: now } : {}); });
    last = numbers;
  }
  assert.equal(repeats, 0);
});

test("what is said: one classifier for each thing, 兩個 and not 二個, and the right answer is told", () => {
  const all = math.lines();
  assert.ok(!all.some((line) => /(^|[^十])二(個|隻)/.test(line.replace(/第二個/g, "").replace(/下一個是二/g, ""))));
  assert.deepEqual(math.stepPrompt({ type: "count", cl: "隻" }), ["有幾隻？"]);
  assert.deepEqual(math.stepPrompt({ type: "count", cl: "個" }), ["有幾個？"]);
  const step = { type: "count", key: "2", n: 2, cl: "隻", right: "2", cards: ["2", "4"] };
  assert.deepEqual(math.pick(step, "2", 0, 1), { ok: true, lines: ["你答對了！", "有兩隻。"], coin: true });
  assert.deepEqual(math.pick(step, "4", 0, 1), { ok: false, lines: ["這是", "四", "再數一數。"], hint: false });
  assert.equal(math.pick(step, "4", 1, 1).hint, true);
  assert.equal(math.pick(step, "2", 1, 1).coin, false);
  const longer = { type: "compare", key: "long", cl: "枝", word: "短", most: false, right: "1", items: [{ size: 0.9 }, { size: 0.5 }] };
  assert.deepEqual(math.pick(longer, "0", 0, 2).lines, ["這枝比較長。", "哪一枝比較短？"]);
  assert.deepEqual(math.stepPrompt({ type: "next", cars: [3, 4, 5, 6], at: 3, n: 6 }), ["三", "四", "五", "下一個是幾？"]);
  assert.deepEqual(math.stepPrompt({ type: "next", cars: [3, 4, 5, 6], at: 1, n: 4 }), ["問號那裡是幾？"]);
  assert.deepEqual(math.touchSay({ type: "touch", n: 3, cl: "個" }, 2), ["二"]);
  assert.deepEqual(math.touchSay({ type: "touch", n: 3, cl: "個" }, 3), ["三", "有三個。"]);
});

test("every kind asks its whole question, also the first time, and no line only points at the answer (TY, 2026-12-26: 「這題沒有念題目 不知道在說蘋果」, 「他說 你看 一開始是這樣 但這樣完全不知道在問什麼」)", () => {
  const seen = new Set();
  for (let i = 0; i < 3000; i += 1) {
    math.makeRound(1 + (i % 3), { met: i % 2 ? math.KEYS : [], known: ["add-ok1", "add-ok2", "sub-ok1", "sub-ok2"], deck: math.DECKS[i % math.DECKS.length] }).steps.filter((step) => !math.isTouch(step)).forEach((step) => {
      seen.add(`${step.key}${step.teach ? " first" : ""}`);
      const said = math.stepPrompt(step);
      // The games have nothing to ask, only to do.
      assert.match(said[said.length - 1], { uncover: /先點一，再點二。$/, wake: /記住誰先亮，再照順序點。$/, dial: /^現在是幾點幾分？把時間按出來。$/, follow: /^最?[再後]點.+。$/, shop: /^和.+。$/, lift: /^(到[二三四五六七八九]樓|要[兩三四五六七八九]顆珍珠，夠了|數到零)，?按一下！$/, bridge: /^這條河有[三四五六七八九十]格。$/, clocks: /^[早下][上午]的時鐘，從最早的時間開始，一個一個按。$/, till: /^今天要賣什麼？$/ }[step.key] || /？$/, `${step.key}: ${said}`);
      assert.deepEqual(math.stepPrompt(Object.assign({}, step, { teach: !step.teach })), said, "the first time as any other time");
      assert.ok(said.concat(math.answerLines(step)).every((line) => !/你看|這樣|樣子|亮亮/.test(line)), said.concat(math.answerLines(step)).join(""));
      if (step.key === "chart") assert.match(math.answerLines(step)[0], /喜歡(蘋果|香蕉|葡萄|甜甜圈)/);
      if (step.key === "stage") assert.ok(math.answerLines(step)[0].startsWith(said[0].slice(0, 2)), "it says which story");
    });
  }
  math.IDEAS.forEach((idea) => assert.ok(seen.has(idea.key), idea.key));
});

test("every line said in any round is recorded in HsiaoChen, and every picture is there (TY: 你新增題目都要連錄音一起做完)", () => {
  const manifest = JSON.parse(read("audio/manifest.json"));
  const known = new Set(math.lines());
  math.lines().forEach((line) => assert.ok(manifest.byText[line] && fs.existsSync(path.join(root, manifest.byText[line])), line));
  const said = new Set();
  everyRound((round) => {
    said.add(math.doneLine(round));
    round.steps.forEach((step) => {
      math.stepPrompt(step).forEach((line) => said.add(line));
      if (life.isGame(step)) { math.answerLines(step).forEach((line) => said.add(line)); return; }
      if (math.isTouch(step)) { for (let i = 1; i <= step.n; i += 1) math.touchSay(step, i).forEach((line) => said.add(line)); return; }
      const values = step.cards || step.options && step.options.map((_, i) => String(i)) || (step.items || step.friends || []).map((_, i) => String(step.items ? i : i + 1));
      values.forEach((value) => [0, 5].forEach((wrongs) => math.pick(step, value, wrongs, round.level).lines.forEach((line) => said.add(line))));
    });
  });
  math.KEYS.forEach((key) => math.look(key).lines.forEach((line) => said.add(line)));
  said.delete("");
  const missing = [...said].filter((line) => !known.has(line));
  assert.deepEqual(missing, []);
  const pics = math.THINGS.map((thing) => thing.pic).concat(math.FRIENDS, math.NUMBER_PICS.slice(1), "bus");
  pics.forEach((pic) => assert.ok(fs.existsSync(path.join(root, "img", "zhuyin", `${pic}.webp`)), pic));
  math.ARTS.long.forEach(({ art: name }) => assert.ok(art.LONG_NAMES.includes(name)));
  math.ARTS.tall.forEach(({ art: name }) => assert.ok(art.TALL_NAMES.includes(name)));
});

test("自動 goes up after two good rounds once all the kinds were met, and down after a poor one", () => {
  const good = { level: 1, right: 6, total: 6 };
  assert.equal(math.nextAutoLevel(1, [good, good], ["1", "2", "3", "long", "tall", "more"]), 1);
  assert.equal(math.nextAutoLevel(1, [good, good], math.KEYS), 2);
  assert.equal(math.nextAutoLevel(2, [{ level: 2, right: 2, total: 8 }], math.KEYS), 1);
  assert.equal(math.nextAutoLevel(3, [{ level: 3, right: 8, total: 8 }, { level: 3, right: 8, total: 8 }], math.KEYS), 3);
  assert.deepEqual(math.roundScore([{ own: true }, { own: false }, { teach: true, own: false }], 2), { level: 2, right: 1, total: 2 });
});

test("the child's record survives a refresh and joins across phones", () => {
  const box = new Map();
  const storage = { getItem: (k) => (box.has(k) ? box.get(k) : null), setItem: (k, v) => box.set(k, String(v)), removeItem: (k) => box.delete(k), key: (i) => [...box.keys()][i], get length() { return box.size; } };
  const store = createStore(storage);
  store.ensureProfiles();
  store.setActive(store.addProfile("小明", "🍊").id);
  const meta = store.loadMeta();
  assert.deepEqual([meta.mathMet, meta.mathKnown, meta.mathNext, meta.mathLevelPick], [[], [], "count", 0]);
  Object.assign(meta, { mathMet: ["1", "long"], mathKnown: ["1"], mathNext: "order", mathLevelPick: 2, mathAuto: 2, mathRounds: [{ level: 2, right: 7, total: 8 }] });
  store.saveMeta(meta);
  const again = store.loadMeta();
  ["mathMet", "mathKnown", "mathNext", "mathLevelPick", "mathAuto", "mathRounds"].forEach((key) => assert.deepEqual(again[key], meta[key], key));
  // Whichever kind is next, it is still next after a refresh, and no kind that was met is forgotten.
  math.DECKS.forEach((deck) => { store.saveMeta(Object.assign(store.loadMeta(), { mathNext: deck })); assert.equal(store.loadMeta().mathNext, deck); });
  store.saveMeta(Object.assign(store.loadMeta(), { mathMet: math.KEYS, mathKnown: math.KEYS }));
  assert.deepEqual([store.loadMeta().mathMet, store.loadMeta().mathKnown], [math.KEYS, math.KEYS]);
  const sync = require("../js/sync.js");
  const a = sync.absorb("meta", null, { mathMet: ["1", "2"], mathKnown: ["1"], played: { math: { 1: 100 } } }, "A", 1000);
  const b = sync.absorb("meta", null, { mathMet: ["3"], mathKnown: ["3"], played: { math: { 1: 200 } } }, "B", 2000);
  const both = sync.value("meta", sync.merge("meta", a, b, 3000));
  assert.deepEqual(both.mathMet.slice().sort(), ["1", "2", "3"]);
  assert.deepEqual(both.mathKnown.slice().sort(), ["1", "3"]);
  assert.equal(both.played.math["1"], 200);
});

test("home: two rows of three, 說話練習, 學數學 and 小小探險家 first, and all of it fits an iPhone SE", () => {
  const src = read("js/app.js");
  const home = src.slice(src.indexOf("    const learn = {"), src.indexOf('data-screen="home"'));
  const acts = [...home.matchAll(/<button type="button" class="home-(\w+)/g)].map((m) => m[1]);
  assert.deepEqual(acts, ["cta", "math", "ex", "zy", "en", "tw"]);
  assert.match(src, /<div class="home-learn">\s*\$\{scoreApi\.SUBJECTS\.map\(\(id\) => learn\[id\]\)/);
  // Its own picture, unless it sleeps or has just woken up (js/nap-art.js).
  assert.match(home, /data-act="math" aria-label="學數學\$\{told\("math"\)\}">\s*\$\{face\("math"\)\}/);
  assert.match(src, /: icons\.svg\(UNIT_LOOK\[unit\]\.icon\)\);/);
  assert.ok(require("../js/icons.js").names.includes("math"));
  const css = read("css/app.css");
  assert.match(home, /data-act="explore" aria-label="小小探險家\$\{told\("explore"\)\}">\s*\$\{face\("explore"\)\}/);
  assert.ok(require("../js/icons.js").names.includes("explore"));
  assert.match(css, /\.home-learn > button \{\s*grid-column: span 2;/);
});

test("描數字: one digit to trace in every round once a number was met, never first, last or between a new thing and its question", () => {
  const seen = new Set();
  for (let seed = 1; seed <= 400; seed += 1) {
    math.LEVELS.forEach((level) => STATES.forEach((state) => {
      const deck = math.DECKS[seed % math.DECKS.length];
      const round = math.playRound(level.id, Object.assign({ deck }, state), seeded(seed));
      const at = round.steps.findIndex(math.isTrace);
      const met = state.met.filter((key) => math.isNumber(key) && key !== "10");
      const numbers = round.steps.some((step) => math.isNumber(step.key));
      assert.equal(round.steps.filter(math.isTrace).length, met.length || numbers ? 1 : 0);
      if (at < 0) return;
      const { digit, key } = round.steps[at];
      seen.add(digit);
      assert.equal(key, `trace-${digit}`);
      assert.ok(at > 0 && at < round.steps.length - 1);
      const [before, after] = [round.steps[at - 1], round.steps[at + 1]];
      assert.ok(!(before.teach && before.key === after.key), `${before.key} is asked right after it was shown`);
      // Who has not met 1 to 5 yet writes only what was met or is in this round.
      if (met.length < 5) assert.ok(met.includes(digit) || round.steps.some((step) => step.key === digit), digit);
      assert.ok(round.steps.length <= 11);
      if (state.met.length === math.KEYS.length && level.id > 1) assert.equal(round.steps.length, 9);
    }));
  }
  assert.deepEqual([...seen].sort(), math.DIGITS);
});

test("描數字: the digits traced lately wait, the whole question is said, and it counts only when written alone", () => {
  let times = {};
  const got = [];
  for (let i = 0; i < 10; i += 1) {
    const digit = math.pickTrace([], { met: math.KEYS, times }, seeded(i + 1));
    got.push(digit);
    times = Object.assign({}, times, { [`trace-${digit}`]: 1000 + i });
  }
  assert.ok(new Set(got).size >= 8, got.join());
  assert.ok(got.slice(1).every((digit, i) => digit !== got[i]), got.join());
  const step = { type: "trace", key: "trace-0", digit: "0" };
  assert.deepEqual(math.stepPrompt(step), ["這是零。", "用手指描描看。"]);
  const app = read("js/app.js");
  const done = app.slice(app.indexOf("function mtTraced("), app.indexOf("// A kind with an animation"));
  assert.match(done, /LINES\.traced/);
  assert.doesNotMatch(done, /countAnswer/);
  assert.match(app, /teach: Boolean\(step\.teach\) \|\| \(mathApi\.isTrace\(step\) && !step\.free\)/);
  assert.match(app, /if \(!mathApi\.isTrace\(step\)\) met\.add/, "to trace a 7 does not mean that seven was met");
});
