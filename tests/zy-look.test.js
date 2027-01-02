// The kinds of 認識注音, 簡單, about what a symbol looks like (js/zy-look.js): TY, 2027-01-02, 「簡單的注音可以出找出一樣的
// 把長得像的注音排在一起選，或是走迷宮 或是連連看」.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const K = require("../js/zy-look.js");
const Z = require("../js/zhuyin.js");
const trace = require("../js/trace.js");
const monster = require("../js/zy-monster.js");
const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const clips = JSON.parse(read("audio/manifest.json")).byText;
const has = (line) => assert.ok(clips[line] && fs.existsSync(path.join(root, clips[line])), line);
const ALL = Z.SYMBOLS.map((one) => one.sym);

// How much two symbols differ as they are drawn: for every point of one, how far the other is, the farthest of them.
const gap = (a, b) => {
  const pts = (sym) => trace.strokesOf(sym).flatMap((one) => one.pts.filter((_, i) => i % 6 === 0));
  const far = (from, to) => Math.max(...from.map(([x, y]) => Math.min(...to.map(([u, v]) => Math.hypot(x - u, y - v)))));
  return Math.max(far(pts(a), pts(b)), far(pts(b), pts(a)));
};

test("every symbol has three others that look like it, never itself, and none so close that a small phone hides it", () => {
  assert.deepEqual(Object.keys(K.NEAR).sort(), ALL.slice().sort());
  ALL.forEach((sym) => {
    const list = Array.from(K.NEAR[sym]);
    assert.equal(new Set(list).size, 3, sym);
    list.forEach((other) => {
      assert.ok(ALL.includes(other) && other !== sym, `${sym} ${other}`);
      // 34 of 360: on an iPhone SE, where a block is 72 pixels, still 7 pixels. The closest are ㄛ and ㄜ, then ㄅ and ㄣ.
      assert.ok(gap(sym, other) >= 34, `${sym} ${other}: ${gap(sym, other)}`);
    });
  });
});

test("找一樣的積木: one right block of four, the question never says which symbol, each miss shows its own difference", () => {
  ALL.forEach((sym) => {
    const step = K.twin(sym);
    assert.equal(step.cards.length, 4);
    assert.equal(step.cards.filter((one) => one === sym).length, 1);
    assert.deepEqual(Z.stepPrompt(step), ["哪一塊積木和洞一樣？放進去。"]);
    assert.deepEqual(Z.againLines(step), ["哪一塊積木和洞一樣？放進去。"]);
    const wrong = step.cards.filter((one) => one !== sym);
    const first = K.pick(step, wrong[0], 0);
    const second = K.pick(step, wrong[1], 1);
    const right = K.pick(step, sym, 0);
    assert.ok(!first.ok && !first.hint && !second.ok && second.hint && right.ok && right.coin && !K.pick(step, sym, 1).coin);
    first.lines.concat(second.lines).forEach((line) => assert.doesNotMatch(line, /[ㄅ-ㄩ]/, "the symbol is not said before it is found"));
    assert.deepEqual(right.lines, ["你答對了！", Z.keyLine(sym)]);
    [first, second, right].forEach((res) => res.lines.forEach(has));
    const drawn = wrong.map((one) => K.box(step, "try", one, "x"));
    assert.equal(new Set(drawn).size, 3);
    drawn.concat(K.box(step, "", "", "x"), K.box(step, "in", sym, "x"), K.card(sym, 0)).forEach((svg) => assert.doesNotMatch(svg, /NaN|undefined/, sym));
  });
  K.lines().forEach((line) => has(line.text));
});

test("whose turn: never asked first, then the one left longest; nothing left gives null", () => {
  assert.deepEqual(K.turn({}), K.KINDS);
  const times = Object.fromEntries(K.KINDS.map((id, i) => [id, 100 - i]));
  assert.deepEqual(K.turn(times), K.KINDS.slice().reverse());
  const make = K.maker({});
  const round = Z.pickRound(1);
  const made = K.KINDS.map((_, n) => make(n, round.syms[n % 4], round));
  assert.deepEqual(made.map((one) => one && one.type), K.KINDS);
  assert.equal(make(9, round.syms[0], round), null);
});

test("a round at 簡單: still ten, one or two of these, the fourth symbol traced; other levels have none", () => {
  for (let i = 0; i < 200; i += 1) {
    const round = Z.pickRound(1);
    const steps = Z.randomSteps(round, undefined, 1, [], K.maker({}));
    const looks = steps.filter((one) => K.KINDS.includes(one.type));
    assert.equal(steps.length, 10, "TY, 2026-12-29: 「一輪10題就好」");
    assert.equal(looks.length, Math.min(2, K.KINDS.length));
    assert.equal(new Set(looks.map((one) => one.type)).size, looks.length, "never one kind twice");
    assert.equal(looks.filter((one) => one.must).length, 1);
    assert.equal(steps.filter((one) => one.type === "meet").length, 4);
    assert.equal(steps.filter((one) => one.type === "trace").length, 1);
    assert.equal(steps.filter((one) => one.type === "say").length, 2);
    assert.equal(steps.filter((one) => ["find", "sym2pic"].includes(one.type)).length, 3 - looks.length);
    // With a game it is ten too, and one of these is still there.
    [true, false].forEach((fresh) => {
      const game = monster.into(steps, monster.make(1, round.syms, {}), fresh);
      assert.equal(game.length, 10);
      assert.ok(game.some((one) => one.must));
    });
    [2, 3].forEach((level) => assert.ok(!Z.randomSteps(Z.pickRound(level), undefined, level, [], K.maker({})).some((one) => K.KINDS.includes(one.type))));
  }
});

test("found by the eye: for the coins and 答題正確率, not for the level", () => {
  const log = [{ type: "twin", own: true }, { type: "say", own: false }, { type: "find", own: true }];
  assert.deepEqual(Z.roundScore(log, 1), { level: 1, right: 1, total: 2 });
  const good = { level: 1, right: 4, total: 4 };
  assert.equal(Z.nextAutoLevel(1, [good, good]), 1);
  assert.equal(Z.nextAutoLevel(1, [good, good, good]), 2, "three good rounds");
  const one = { level: 1, right: 3, total: 4 };
  assert.equal(Z.nextAutoLevel(1, [one, good, good]), 2, "one miss in three short rounds");
  assert.equal(Z.nextAutoLevel(1, [one, one, one]), 1, "a miss in each");
  assert.equal(Z.nextAutoLevel(2, [good, good, good].map((row) => ({ ...row, level: 2 }))), 2, "中等 needs fifteen");
  assert.match(read("js/app.js"), /countAnswer\(zy, zy\.at, \[\["zhuyin", `\$\{step\.sym\}\/\$\{step\.type\}`\]\]/);
});

test("it is in the page, and when it was there is kept", () => {
  const html = read("index.html");
  const at = (name) => html.indexOf(`js/${name}.js`);
  assert.ok(at("trace") > 0 && at("trace") < at("zy-look") && at("zhuyin") < at("zy-look") && at("zy-look") < at("app") && html.includes("css/zy-look.css"));
  assert.ok(require("../js/played.js").LISTS.includes("look"));
});
