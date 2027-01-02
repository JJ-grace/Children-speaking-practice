// 規則變變變 of 學數學 (js/math-rules.js, js/math-rules-art.js, js/math-rules-play.js): TY, 2027-01-02, 「先畫 1 和 3」, then 「兩個都做」.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const game = require("../js/math-rules.js");
const art = require("../js/math-rules-art.js");
const play = require("../js/math-rules-play.js");
const show = require("../js/math-show.js");
const chimes = require("../js/chimes.js");

const G = game.SORTING;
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
function many(fn, times = 300) {
  const rng = seeded(7);
  math.LEVELS.forEach((level) => { for (let i = 0; i < times; i += 1) fn(game.make("rules", math.maker(rng, {}), level), level.id); });
}
// To whom a cookie goes by a rule, from what stands on the signs.
const sideBy = (step, cookie, rule) => step.wants.findIndex((want) => want[rule] === cookie[rule]);

test("every cookie has one right pet by the rule of its moment, and none looks like a sign", () => {
  many((step, level) => {
    const { kinds, blocks } = G.RULES[level];
    kinds.forEach((kind) => assert.notEqual(step.wants[0][kind], step.wants[1][kind]));
    assert.equal(step.cookies.length, blocks.reduce((a, b) => a + b, 0));
    step.cookies.forEach((cookie) => {
      assert.equal(sideBy(step, cookie, cookie.by), cookie.to);
      assert.ok(!step.wants.some((want) => kinds.every((kind) => want[kind] === cookie[kind])), JSON.stringify(cookie));
      if (level === 1) assert.equal(cookie.many, 0, "no sweets that mean nothing");
    });
  });
});

test("after a change the old rule gives the wrong pet: always for the first cookie, and for three of four at least", () => {
  const share = { 1: [0, 0], 2: [0, 0], 3: [0, 0] };
  many((step, level) => {
    step.cookies.forEach((cookie, i) => {
      if (!cookie.block) return;
      const old = step.cookies.find((one) => one.block === cookie.block - 1).by;
      assert.notEqual(old, cookie.by);
      const other = sideBy(step, cookie, old) !== cookie.to;
      if (step.cookies[i - 1].block !== cookie.block) assert.ok(other, "the first one after the whistle");
      share[level][0] += other ? 1 : 0;
      share[level][1] += 1;
    });
    const blocks = Array.from(new Set(step.cookies.map((cookie) => cookie.block)));
    blocks.forEach((block) => assert.equal(new Set(step.cookies.filter((cookie) => cookie.block === block).map((cookie) => cookie.to)).size, 2, "both pets get some by every rule"));
    for (let i = 2; i < step.cookies.length; i += 1) assert.ok(!(step.cookies[i].to === step.cookies[i - 1].to && step.cookies[i].to === step.cookies[i - 2].to), "never three in a row to the same one");
  });
  [1, 2, 3].forEach((level) => assert.ok(share[level][0] / share[level][1] >= G.CLASH, `${level}: ${share[level]}`));
});

test("簡單 changes once, 中等 has all three rules, 困難 goes back to one that was there", () => {
  const rows = { 1: new Set(), 2: new Set(), 3: new Set() };
  many((step, level) => {
    const row = step.cookies.filter((cookie, i) => !i || step.cookies[i - 1].block !== cookie.block).map((cookie) => cookie.by);
    rows[level].add(row.join());
    assert.equal(row.length, { 1: 2, 2: 3, 3: 6 }[level]);
    assert.equal(new Set(row).size, { 1: 2, 2: 3, 3: 3 }[level], row.join());
    if (level === 3) assert.equal(row[2], row[0]);
  });
  assert.ok(rows[1].size === 2 && rows[2].size === 6 && rows[3].size > 20, "the order differs from game to game");
});

test("colours are a cold and a warm one, never red and green, and the amounts are easy to tell apart at 中等", () => {
  const all = { make: new Set(), friends: new Set() };
  many((step, level) => {
    const colors = step.wants.map((want) => want.color);
    assert.ok(colors.some((color) => G.COLD.includes(color)) && colors.some((color) => G.WARM.includes(color)));
    if (level === 2) assert.ok(Math.abs(step.wants[0].many - step.wants[1].many) >= 2);
    all.make.add(step.make);
    step.friends.forEach((pet) => all.friends.add(pet));
  });
  assert.equal(all.make.size, 3);
  assert.equal(all.friends.size, G.FRIENDS.length);
});

test("whoever goes on by the first rule, or always taps the same pet, gets no coin; a slip or two still do", () => {
  many((step) => {
    const first = step.cookies[0].by;
    const stuck = step.cookies.filter((cookie) => sideBy(step, cookie, first) !== cookie.to).length;
    const left = step.cookies.filter((cookie) => cookie.to !== 0).length;
    [stuck, left, step.cookies.length - left].forEach((slips) => assert.ok(slips > G.slipsOf(step), `${slips}`));
  });
  const rng = seeded(3);
  [1, 2, 3].forEach((level) => {
    const n = G.RULES[level].blocks.reduce((a, b) => a + b, 0);
    let paid = 0;
    for (let i = 0; i < 4000; i += 1) { let slips = 0; for (let k = 0; k < n; k += 1) slips += rng() < 0.5 ? 1 : 0; paid += slips <= G.RULES[level].slips ? 1 : 0; }
    assert.ok(paid / 4000 < 0.05, `${level}: ${paid / 4000}`);
  });
});

test("everything that can be said is recorded, short, and each rule is named in full, also 1 2 3", () => {
  const clips = JSON.parse(read("audio/manifest.json")).byText;
  const known = new Set(game.lines());
  const said = new Set(Object.values(G.LINES));
  many((step) => {
    game.ask(step).concat(game.answer(step)).forEach((line) => said.add(line));
    step.cookies.forEach((cookie) => [G.askLine(cookie.by), G.swapLine(cookie.by), G.missLine(cookie.by, cookie), G.gotLine(cookie.by, cookie)].forEach((line) => said.add(line)));
  });
  said.forEach((line) => assert.ok(known.has(line) && clips[line] && fs.existsSync(path.join(root, clips[line])), line));
  known.forEach((line) => assert.ok(clips[line], line));
  assert.equal(G.askLine("many"), "看有幾顆糖，餅乾要給誰？");
  assert.equal(G.missLine("shape", { shape: "heart" }), "現在看形狀，愛心的給牠。");
  many((step) => step.cookies.forEach((_, at) => ["roll", "ask", "swap"].forEach((stage) => [false, true].forEach((missed) => assert.ok(G.text(step, { at, stage, missed }).length <= 15)))), 30);
});

test("what is drawn: two large buttons, a sign with pictures only, the wish on a board of its own, nothing broken", () => {
  many((step) => {
    step.cookies.forEach((cookie, at) => {
      ["roll", "ask", "fly", "got", "no"].concat(at && step.cookies[at - 1].by !== cookie.by ? "swap" : []).forEach((stage) => {
        const html = art.rulesBoard(step, { at, stage, to: cookie.to, missed: stage === "no", count: 2, pet: "cat" });
        assert.ok(!/NaN|undefined/.test(html), stage);
        assert.equal((html.match(/data-act="ck-pet"/g) || []).length, 2);
        assert.equal((html.match(/class="ck-wish"/g) || []).length, 2);
        const sign = html.match(/class="ck-sign.*?<\/button>/)[0];
        assert.ok(!/[一-龥]/.test(sign.replace(/aria-label="[^"]*"/, "")));
      });
    });
    assert.ok(/hinted/.test(art.rulesBoard(step, { at: 0, stage: "ask", missed: true, pet: "cat" })) && !/hinted/.test(art.rulesBoard(step, { at: 0, stage: "ask", pet: "cat" })), "the right one lights up only after a miss");
  }, 12);
});

test("the pets wear what they got, and at the end every cookie of the game is in what was made", () => {
  many((step) => {
    const last = [{}, {}];
    step.cookies.forEach((cookie) => { if (cookie.by !== "many") last[cookie.to][cookie.by] = cookie[cookie.by]; });
    assert.deepEqual(G.looksOf(step, step.cookies.length), last);
    assert.deepEqual(G.looksOf(step, 0), [{}, {}]);
    G.MAKES.forEach((make) => {
      const html = art.rulesParty(Object.assign({}, step, { make }), "penguin");
      assert.ok(!/NaN|undefined/.test(html), make);
      assert.equal((html.match(/stroke-width="17"/g) || []).length, step.cookies.length, make);
    });
  }, 20);
  assert.deepEqual(G.petsOf({ friends: ["cat", "dog"] }, "cat"), ["cat", "dog"]);
  assert.notEqual(G.guardOf("penguin"), "penguin");
  G.FRIENDS.concat("owl", "penguin").forEach((pet) => ["happy", "jump"].forEach((pose) => assert.ok(fs.existsSync(path.join(root, "img/pets", `${pet}-${pose}.webp`)), pet)));
  ["whistle", "rainbow"].forEach((name) => assert.ok(fs.existsSync(path.join(root, "img/zhuyin", `${name}.webp`))));
});

// The game itself, with a clock that runs at once.
async function run(level, { wrongAt = [], twice = false, fresh = true } = {}) {
  const real = global.setTimeout;
  global.setTimeout = (fn) => real(fn, 0);
  try {
    const step = game.make("rules", math.maker(seeded(level * 5), {}), math.levelOf(level));
    const mt = { at: 0, phase: "prompt", slips: [] };
    const S = { mt };
    const said = [];
    const stages = [];
    const dyed = new Set();
    let end = null;
    const app = play.create({
      S, rules: Object.assign({ askLines: game.ask }, G),
      speech: { speakSeq: (lines) => { said.push(...lines); return Promise.resolve(); }, cancel() {}, unlock() {} },
      chime: (kind) => stages.push(kind), missed: (first, lines) => (first ? [chimes.MISSED] : []).concat(lines),
      current: () => ({ mt, step: end ? null : step }), met: () => !fresh, pet: () => "cat", render() {}, dye: (pet, color) => dyed.add(`${pet} ${color}`), draw: () => stages.push(mt.sort.stage),
      reveal: (_mt, _step, value, own, coin) => { end = { value, own, coin }; },
    });
    app.start(mt, step);
    const until = async (ok) => { for (let i = 0; i < 400; i += 1) { if (ok()) return; await new Promise((done) => { real(done, 0); }); } throw new Error(`stuck at ${JSON.stringify(mt.sort)}`); };
    for (let i = 0; i < step.cookies.length; i += 1) {
      await until(() => mt.sort.at === i && mt.sort.stage === "ask");
      const { to } = step.cookies[i];
      if (wrongAt.includes(i)) {
        for (let k = 0; k < (twice ? 2 : 1); k += 1) { app.give(1 - to); await until(() => mt.sort.stage === "ask"); }
        assert.equal(mt.sort.at, i, "the same cookie once more");
        assert.ok(mt.sort.missed);
      }
      app.give(to);
      app.give(1 - to); // a second tap while it flies does nothing
    }
    await until(() => end);
    return { step, mt, said, stages, end, dyed };
  } finally { global.setTimeout = real; }
}

test("a whole game: the rule at the start and at every change, the word of each cookie, and the coin", async () => {
  for (const level of [1, 2, 3]) {
    const { step, said, stages, end, dyed } = await run(level);
    assert.equal(dyed.size, 4, "both pets in both colours, painted ahead");
    assert.deepEqual(end, { value: "yes", own: true, coin: true });
    assert.deepEqual(said.slice(0, 2), [G.askLine(step.cookies[0].by), G.LINES.how]);
    const changes = step.cookies.filter((cookie, i) => i && step.cookies[i - 1].block !== cookie.block);
    assert.deepEqual(said.filter((line) => line.startsWith("換規則")), changes.map((cookie) => G.swapLine(cookie.by)));
    assert.equal(stages.filter((one) => one === "whistle").length, changes.length);
    assert.equal(stages.filter((one) => one === "right").length, step.cookies.length);
    assert.equal(said.filter((line) => step.cookies.some((cookie) => G.gotLine(cookie.by, cookie) === line)).length, step.cookies.length);
  }
  assert.ok(!(await run(1, { fresh: false })).said.includes(G.LINES.how), "the rules of the game only the first time");
});

test("wrong ones: 答錯囉 only the first time, what it is and to whom, and one slip a cookie", async () => {
  const two = await run(2, { wrongAt: [4, 8], twice: true });
  assert.deepEqual(two.mt.slips, [4, 8]);
  assert.deepEqual(two.end, { value: "yes", own: false, coin: true });
  assert.equal(two.said.filter((line) => line === chimes.MISSED).length, 1);
  const cookie = two.step.cookies[4];
  assert.ok(two.said.includes(G.missLine(cookie.by, cookie)));
  assert.equal((await run(2, { wrongAt: [0, 4, 8] })).end.coin, false);
});

test("it waits for nobody: no clock runs out, and every number that sets the pace stands in one place", () => {
  const src = read("js/math-rules-play.js");
  assert.ok(!/await wait\(\d/.test(src));
  assert.match(read("css/app.css"), /ck-roll-0 0\.62s/);
  assert.equal(G.MS.roll, 620);
});

test("the end page only tells the end, its card opens in 學數學, and the app knows all its parts", () => {
  const step = game.make("rules", math.maker(seeded(1), {}), math.levelOf(2));
  const says = { ask: math.stepPrompt(step), answer: math.answerLines(step) };
  assert.ok(show.lasts(step, says, false) < 4500);
  const look = math.look("rules");
  assert.ok(look.step.cookies.length && look.lines.length);
  assert.match(art.idea("rules"), /^<svg/);
  const html = read("index.html");
  const at = (name) => html.indexOf(`js/${name}.js`);
  assert.ok(at("math-bridge") < at("math-rules") && at("math-rules") < at("math-show") && at("wear-art") < at("math-rules-art") && at("math-bridge-art") < at("math-rules-art") && at("math-rules-play") > 0 && at("math-rules-play") < at("app"));
  const src = read("js/app.js");
  ["ck-pet", "ck-sign"].forEach((act) => assert.ok(src.includes(`act === "${act}"`)));
  assert.match(src, /rulesPlay\.away\(document\.visibilityState === "hidden"\)/);
  assert.match(read("css/app.css"), /\.mt-rules \{[^}]*touch-action: manipulation/);
  assert.ok(chimes.PLAYS.whistle.length);
});
