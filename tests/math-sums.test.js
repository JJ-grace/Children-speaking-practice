// 加法 of 學數學 (TY, 2026-12-24: 「數學也可以出加法」「根據小朋友回答狀況也可以出超過10的」).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const sums = require("../js/math-sums.js");
const math = require("../js/math.js");
const art = require("../js/math-art.js");
const { createStore } = require("../js/store.js");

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
const STEADY = ["add-ok1", "add-ok2"];
const BOTH = STEADY.concat("sub-ok1", "sub-ok2");
const isAny = (step) => sums.KEYS.includes(step.key);
const isMinus = (step) => sums.isMinus(step.key);
const isSum = (step) => isAny(step) && !isMinus(step);
function rounds(level, state, times = 200) {
  const rng = seeded(31 + level);
  return Array.from({ length: times }, () => math.makeRound(level, state, rng));
}

test("every addition is right, and its answer is among the choices once", () => {
  [1, 2, 3].forEach((level) => rounds(level, { deck: "add", met: math.KEYS, known: STEADY }).forEach((round) => round.steps.filter(isSum).forEach((step) => {
    assert.equal(step.n, step.a + step.b + (step.c || 0));
    assert.ok(step.a >= 1 && step.b >= 1);
    if (step.type === "join") return;
    assert.equal(step.right, String(step.blank ? step.b : step.n));
    assert.ok(!(step.blank || step.c) || (level === 3 && !step.teach && step.key === "add"), "only at 困難");
    if (step.blank) assert.ok(step.cards.includes(String(step.n)), "the whole is a choice too");
    assert.equal(step.cards.length, step.teach ? 2 : math.levelOf(level).cards);
    assert.equal(new Set(step.cards).size, step.cards.length);
    assert.equal(step.cards.filter((card) => card === step.right).length, 1);
    assert.ok(step.cards.every((card) => Number(card) >= 1 && Number(card) <= 20), step.cards.join());
  })));
});

test("簡單 adds things to 5, 中等 things and numbers to 10, 困難 the numbers alone and past ten in frames", () => {
  const seen = { 1: [], 2: [], 3: [] };
  [1, 2, 3].forEach((level) => rounds(level, { deck: "add", met: math.KEYS, known: STEADY }).forEach((round) => round.steps.filter((step) => step.type === "sum").forEach((step) => seen[level].push(step))));
  const looks = (level) => [...new Set(seen[level].map((step) => step.look))].sort();
  const range = (list) => [Math.min(...list.map((step) => step.n)), Math.max(...list.map((step) => step.n))];
  assert.deepEqual(looks(1), ["pics"]);
  assert.deepEqual(range(seen[1]), [2, 5]);
  assert.deepEqual(looks(2), ["both"]);
  assert.deepEqual(range(seen[2]), [4, 10]);
  assert.deepEqual(looks(3), ["digits", "tens"]);
  assert.deepEqual(range(seen[3].filter((step) => step.key === "add")), [6, 10]);
  assert.deepEqual(range(seen[3].filter((step) => step.key === "addten")), [11, 18]);
});

test("加法 is one of the kinds that take turns at 簡單, and two of eight questions at 中等 and 困難", () => {
  const first = math.makeRound(1, { deck: "add" }, seeded(1));
  assert.deepEqual(first.steps.map((step) => step.type), ["join", "sum", "sum", "join", "sum", "sum", "sum"]);
  assert.equal(math.nextDeck("walk"), "time");
  assert.equal(math.nextDeck("time"), "add");
  assert.equal(math.nextDeck("add"), "count");
  [2, 3].forEach((level) => rounds(level, { met: math.KEYS, known: [] }).forEach((round) => {
    assert.equal(round.steps.length, 8);
    assert.equal(round.steps.filter(isSum).length, 2);
  }));
  // Someone who was past 簡單 before 加法 came gets it shown first.
  const old = math.KEYS.filter((key) => !sums.KEYS.includes(key) && !math.HARD_KEYS.includes(key));
  const steps = math.makeRound(2, { met: old, known: old }, seeded(2)).steps;
  assert.equal(steps.find(isSum).type, "join");
});

test("past ten waits until two rounds of additions were all right at the first try, also at a fixed 困難", () => {
  rounds(3, { met: math.KEYS, known: ["add"] }).forEach((round) => assert.ok(!round.keys.includes("addten")));
  rounds(2, { met: math.KEYS, known: STEADY }).forEach((round) => assert.ok(!round.keys.includes("addten")));
  rounds(3, { met: math.KEYS, known: STEADY }).forEach((round) => assert.equal(round.steps.filter(isSum).length, 1));
  assert.ok(rounds(3, { met: math.KEYS, known: STEADY }).filter((round) => round.keys.includes("addten")).length > 80);
  const row = (own, teach) => ({ key: "add", own, teach });
  assert.deepEqual(math.marks([], [row(true), row(true), row(false, true)]), ["add-ok1"]);
  assert.deepEqual(math.marks(["add", "add-ok1"], [row(true), row(true)]), ["add-ok2"]);
  assert.deepEqual(math.marks(STEADY, [row(true), row(true)]), []);
  assert.deepEqual(math.marks([], [row(true), row(false)]), []);
  assert.deepEqual(math.marks([], [row(true)]), [], "one question is not enough");
  assert.deepEqual(math.marks([], [{ key: "blocks", own: true }, { key: "odd", own: true }]), []);
  // The first one past ten is shown before it is asked.
  const round = math.makeRound(3, { met: math.KEYS.filter((key) => key !== "addten"), known: STEADY }, seeded(5));
  assert.equal(round.steps.find((step) => step.key === "addten").teach, true);
});

test("the same addition does not come back at once", () => {
  let box = {};
  let now = 1000;
  let last = [];
  let again = 0;
  const rng = seeded(7);
  for (let i = 0; i < 60; i += 1) {
    const notes = math.makeRound(1, { deck: "add", met: math.KEYS, known: [], times: box }, rng).steps.map((step) => step.note);
    const asked = math.makeRound(2, { met: math.KEYS, known: [], times: box }, rng).steps.filter(isSum).map((step) => step.note);
    assert.equal(new Set(asked).size, asked.length);
    again += asked.filter((name) => last.includes(name)).length;
    now += 60;
    asked.concat(notes.slice(0, 1)).forEach((name) => { box = Object.assign({}, box, { [name]: now }); });
    last = asked;
  }
  assert.equal(again, 0);
});

test("what is said is one short line, and all of it is recorded", () => {
  const step = { type: "sum", key: "add", a: 2, b: 3, n: 5, right: "5", cards: ["5", "3"], look: "pics" };
  assert.deepEqual(math.stepPrompt(step), ["兩個加三個，一共幾個？"]);
  assert.deepEqual(math.stepPrompt(Object.assign({}, step, { look: "both" })), ["二加三是多少？"]);
  assert.deepEqual(math.pick(step, "5", 0, 1), { ok: true, lines: ["你答對了！", "二加三是五。"], coin: true });
  assert.deepEqual(math.pick(step, "3", 1, 1).lines, ["一", "二", "三", "四", "五", "二加三是五。"]);
  const ten = { type: "sum", key: "addten", a: 9, b: 4, n: 13, right: "13", cards: ["13", "12"], look: "tens" };
  assert.deepEqual(math.pick(ten, "12", 5, 3).lines, ["湊成十，再加三，是十三。", "九加四是十三。"]);
  assert.deepEqual(math.touchSay({ type: "join", key: "add", a: 1, b: 2, n: 3 }, 3), ["三", "一加二是三。"]);
  const manifest = JSON.parse(read("audio/manifest.json"));
  const all = new Set(math.lines());
  sums.lines().forEach((line) => assert.ok(all.has(line) && manifest.byText[line] && fs.existsSync(path.join(root, manifest.byText[line])), line));
  [1, 2, 3].forEach((level) => rounds(level, { deck: "add", met: [], known: STEADY }, 100).concat(rounds(level, { deck: "add", met: math.KEYS, known: STEADY }, 100)).forEach((round) => round.steps.filter(isSum).forEach((one) => {
    math.stepPrompt(one).concat(sums.answer(one), sums.show(one), sums.miss(one)).forEach((line) => assert.ok(all.has(line), line));
    assert.equal(sums.ask(one).length, 1);
  })));
});

test("the frames of ten: joined, the first one is full and nothing is lost", () => {
  sums.PAST_TEN.forEach(([a, b]) => {
    const dots = (svg) => [...svg.matchAll(/<circle cx="([\d.]+)"/g)].map((m) => Number(m[1]));
    const apart = dots(art.tens(a, b, false));
    const joined = dots(art.tens(a, b, true));
    assert.equal(apart.length, a + b);
    assert.equal(joined.length, a + b);
    assert.equal(apart.filter((x) => x < 138).length, a);
    assert.equal(joined.filter((x) => x < 138).length, 10);
  });
});

test("the page loads it, and whose turn it is survives a refresh", () => {
  const html = read("index.html");
  assert.ok(html.indexOf("js/math-sums.js") > 0 && html.indexOf("js/math-sums.js") < html.indexOf("js/math.js"));
  const box = new Map();
  const storage = { getItem: (k) => (box.has(k) ? box.get(k) : null), setItem: (k, v) => box.set(k, String(v)), removeItem: (k) => box.delete(k), key: (i) => [...box.keys()][i], get length() { return box.size; } };
  const store = createStore(storage);
  store.ensureProfiles();
  store.setActive(store.addProfile("小明", "🍊").id);
  store.saveMeta(Object.assign(store.loadMeta(), { mathNext: "add", mathKnown: STEADY }));
  assert.equal(store.loadMeta().mathNext, "add");
  assert.deepEqual(store.loadMeta().mathKnown, STEADY);
});

// TY, 2026-12-25: 「數學困難的題目再難一點」.
test("困難: three numbers, or the number missing inside, more often than a plain sum", () => {
  const add = rounds(3, { met: math.KEYS, known: BOTH }, 300).flatMap((round) => round.steps).filter((step) => ["sum", "minus"].includes(step.type) && !step.teach);
  const plain = (key) => add.filter((step) => step.key === key && !step.blank && !step.c).length / add.filter((step) => step.key === key).length;
  assert.ok(plain("add") > 0.05 && plain("add") < 0.3, `${plain("add")}`);
  assert.ok(plain("sub") > 0.15 && plain("sub") < 0.5, `${plain("sub")}`);
  assert.ok(plain("addten") === 1 && plain("subten") === 1);
  assert.ok(add.some((step) => step.c) && add.every((step) => !step.c || (step.n >= 6 && step.n <= 10)));
  assert.equal(math.askText({ type: "sum", key: "add", a: 5, b: 5, n: 10, blank: true, look: "digits" }), "五加幾會變成十？");
  assert.equal(math.askText({ type: "minus", key: "sub", a: 8, b: 4, n: 4, blank: true, look: "digits" }), "八減幾會變成四？");
  assert.deepEqual(math.answerLines({ type: "sum", key: "add", a: 4, b: 5, c: 1, n: 10, look: "digits" }), ["四加五加一是十。"]);
});

// 減法 (TY, 2026-12-24: 「加法後接著做減法」).
test("every subtraction is right, something is left, and its answer is among the choices once", () => {
  [1, 2, 3].forEach((level) => rounds(level, { deck: "sub", met: math.KEYS, known: BOTH }).forEach((round) => round.steps.filter(isMinus).forEach((step) => {
    assert.equal(step.n, step.a - step.b);
    assert.ok(step.n >= 1 && step.b >= 1);
    assert.ok(sums.EATEN.includes(step.pic), "only food is eaten");
    if (step.type === "eat") return;
    assert.equal(step.right, String(step.blank ? step.b : step.n));
    assert.ok(!step.blank || (level === 3 && !step.teach && step.key === "sub"), "only at 困難");
    assert.equal(step.cards.length, step.teach ? 2 : math.levelOf(level).cards);
    assert.equal(new Set(step.cards).size, step.cards.length);
    assert.equal(step.cards.filter((card) => card === step.right).length, 1);
    assert.ok(step.cards.every((card) => Number(card) >= 1 && Number(card) <= 10), step.cards.join());
  })));
});

test("減法: things within 5, then things and numbers within 10, then the numbers alone and 十幾減幾 in frames", () => {
  const seen = { 1: [], 2: [], 3: [] };
  [1, 2, 3].forEach((level) => rounds(level, { deck: "sub", met: math.KEYS, known: BOTH }, 600).forEach((round) => round.steps.filter((step) => step.type === "minus").forEach((step) => seen[level].push(step))));
  const looks = (level) => [...new Set(seen[level].map((step) => step.look))].sort();
  const range = (list) => [Math.min(...list.map((step) => step.a)), Math.max(...list.map((step) => step.a))];
  assert.deepEqual([looks(1), looks(2), looks(3)], [["pics"], ["both"], ["digits", "tens"]]);
  assert.deepEqual(range(seen[1]), [2, 5]);
  assert.deepEqual(range(seen[2]), [4, 10]);
  assert.deepEqual(range(seen[3].filter((step) => step.key === "sub")), [6, 10]);
  const teens = seen[3].filter((step) => step.key === "subten");
  assert.deepEqual(range(teens), [11, 18]);
  // Always out of the ten: 13 − 9, never 13 − 2.
  assert.ok(teens.every((step) => step.b > step.a - 10 && step.b <= 9));
});

test("減法 waits until 加法 is steady, 十幾減幾 until 減法 is steady, also at a fixed 困難", () => {
  assert.equal(math.nextDeck("add", []), "count");
  assert.equal(math.nextDeck("add", ["add-ok1"]), "count");
  assert.equal(math.nextDeck("add", STEADY), "sub");
  assert.equal(math.nextDeck("sub", STEADY), "count");
  assert.equal(math.makeRound(1, { deck: "sub", met: math.KEYS, known: [] }, seeded(3)).deck, "count");
  assert.deepEqual(math.makeRound(1, { deck: "sub", met: math.KEYS, known: STEADY }, seeded(3)).steps.map((step) => step.type), ["eat", "minus", "minus", "eat", "minus", "minus", "minus"]);
  [2, 3].forEach((level) => {
    rounds(level, { met: math.KEYS, known: ["add", "add-ok1"] }).forEach((round) => assert.ok(!round.steps.some(isMinus)));
    // One more of it until it is steady, so that a round can tell; then one of each and a number.
    rounds(level, { met: math.KEYS, known: STEADY }).forEach((round) => {
      assert.equal(round.steps.length, 8);
      assert.equal(round.steps.filter((step) => step.key === "sub").length, 2);
      assert.ok(!round.keys.includes("subten"));
    });
    rounds(level, { met: math.KEYS, known: BOTH }).forEach((round) => {
      assert.equal(round.steps.filter(isMinus).length, 1);
      assert.equal(round.steps.filter(isSum).length, 1);
      assert.equal(round.steps.filter((step) => math.isNumber(step.key)).length, 1);
    });
  });
  assert.ok(rounds(3, { met: math.KEYS, known: BOTH }).filter((round) => round.keys.includes("subten")).length > 80);
  // Shown first, the first time.
  const fresh = (key, known) => math.makeRound(3, { met: math.KEYS.filter((one) => one !== key), known }, seeded(9)).steps.find((step) => step.key === key);
  assert.equal(fresh("sub", STEADY).type, "eat");
  assert.equal(fresh("subten", BOTH).teach, true);
  const row = (key, own) => ({ key, own });
  assert.deepEqual(math.marks(STEADY, [row("add", false), row("sub", true), row("sub", true)]), ["sub-ok1"]);
  assert.deepEqual(math.marks(STEADY.concat("sub-ok1"), [row("sub", true), row("sub", false)]), []);
  assert.deepEqual(math.marks(BOTH, [row("sub", true), row("subten", true)]), []);
  // 簡單 goes up without them.
  const rows = [1, 2].map(() => ({ level: 1, right: 6, total: 6 }));
  assert.equal(math.nextAutoLevel(1, rows, math.IDEAS.filter((idea) => !idea.from && !idea.after).map((idea) => idea.key)), 2);
});

test("減法: tapping eats as many as it says, any of them, and what is said is short and recorded", () => {
  const eat = { type: "eat", key: "sub", a: 5, b: 2, n: 3, taps: 2, things: 5, teach: true };
  assert.equal(math.isTouch(eat), true);
  assert.deepEqual([math.tapsOf(eat), math.thingsOf(eat)], [2, 5]);
  assert.deepEqual(math.stepPrompt(eat), ["點一點，吃掉兩個！"]);
  assert.deepEqual(math.touchSay(eat, 1), ["一"]);
  assert.deepEqual(math.touchSay(eat, 2), ["二", "剩三個。", "五減二是三。"]);
  const step = { type: "minus", key: "sub", a: 5, b: 2, n: 3, right: "3", cards: ["3", "1"], look: "pics" };
  assert.deepEqual(math.stepPrompt(step), ["五個吃掉兩個，剩幾個？"]);
  assert.deepEqual(math.stepPrompt(Object.assign({}, step, { look: "digits" })), ["五減二是多少？"]);
  assert.deepEqual(math.pick(step, "1", 1, 1).lines, ["一", "二", "三", "五減二是三。"]);
  const ten = { type: "minus", key: "subten", a: 13, b: 9, n: 4, right: "4", cards: ["4", "5"], look: "tens" };
  assert.deepEqual(math.pick(ten, "5", 5, 3).lines, ["十減九是一，再加三，是四。", "十三減九是四。"]);
  assert.equal(math.doneLine({ deck: "sub" }), "你好棒，減法的題目做完了！");
  const all = new Set(math.lines());
  [1, 2, 3].forEach((level) => [[], ["add"], math.KEYS].forEach((met) => rounds(level, { deck: "sub", met, known: BOTH }, 100).forEach((round) => round.steps.filter(isMinus).forEach((one) => {
    math.stepPrompt(one).concat(sums.answer(one), sums.show(one), sums.miss(one)).forEach((line) => assert.ok(all.has(line), line));
  }))));
});

test("the frames of 十幾減幾: b of the ten go, what is left is the answer", () => {
  sums.FROM_TEENS.forEach(([a, b]) => {
    const count = (svg, sel) => (svg.match(sel) || []).length;
    const before = art.tensLess(a, b, false);
    const after = art.tensLess(a, b, true);
    assert.equal(count(before, /<circle/g), a);
    assert.equal(count(before, /class="gone"/g), 0);
    assert.equal(count(after, /class="gone"/g), b);
    assert.equal(count(after, /<circle/g) - count(after, /class="gone"/g), a - b);
  });
});
