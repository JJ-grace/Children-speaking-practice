const test = require("node:test");
const assert = require("node:assert/strict");
const stamps = require("../js/day-stamps.js");
const wear = require("../js/wear.js");
const sync = require("../js/sync.js");
const { createStore } = require("../js/store.js");

const DAY0 = Date.UTC(2026, 11, 26);
const dayAt = (n) => new Date(DAY0 + n * 86400000).toISOString().slice(0, 10);
const TODAY = dayAt(0);
const base = () => ({ coins: 0, furniture: [], placed: {}, rooms: [], granted: {} });
const markAll = (rewards, day, units) => units.reduce((r, unit) => stamps.mark(r, day, unit), rewards);

test("three different units a day, 說話練習 always one", () => {
  for (let n = 0; n < 60; n += 1) {
    const three = stamps.wanted(base(), dayAt(n));
    assert.equal(new Set(three).size, 3);
    assert.equal(three[0], "say");
    three.forEach((unit) => assert.ok(stamps.UNITS.includes(unit)));
  }
});

test("a child who plays what the friend wants meets every unit", () => {
  let rewards = base();
  const met = {};
  for (let n = 0; n < 20; n += 1) {
    const three = stamps.wanted(rewards, dayAt(n));
    three.forEach((unit) => { met[unit] = (met[unit] || 0) + 1; });
    rewards = markAll(rewards, dayAt(n), three);
  }
  stamps.UNITS.forEach((unit) => assert.ok(met[unit] >= 4, `${unit} ${met[unit]}`));
});

test("a child who only plays two units is asked for another one every day, not always the same", () => {
  let rewards = base();
  const asked = [];
  for (let n = 0; n < 20; n += 1) {
    const three = stamps.wanted(rewards, dayAt(n));
    if (n > 2) {
      const other = three.slice(1).filter((unit) => unit !== "math" && unit !== "explore");
      assert.ok(other.length, `${dayAt(n)}: ${three}`);
      asked.push(three[1]);
    }
    rewards = markAll(rewards, dayAt(n), ["math", "explore"]);
  }
  assert.ok(new Set(asked).size >= 2);
});

test("playing today does not change today's three", () => {
  const before = stamps.wanted(base(), TODAY);
  assert.deepEqual(stamps.wanted(markAll(base(), TODAY, stamps.UNITS), TODAY), before);
});

test("the gift is ready with the third stamp, opens once, and a new day begins empty", () => {
  let rewards = base();
  const three = stamps.wanted(rewards, TODAY);
  rewards = markAll(rewards, TODAY, three.slice(0, 2));
  assert.equal(stamps.card(rewards, TODAY).gift, "");
  assert.equal(stamps.open(rewards, { day: TODAY, seed: "k" }).did, "none");
  rewards = stamps.mark(rewards, TODAY, three[2]);
  assert.equal(stamps.card(rewards, TODAY).gift, "ready");
  const got = stamps.open(rewards, { day: TODAY, seed: "k" });
  assert.notEqual(got.did, "none");
  assert.equal(stamps.card(got.rewards, TODAY).gift, "open");
  assert.equal(stamps.open(got.rewards, { day: TODAY, seed: "k" }).did, "none");
  assert.deepEqual(stamps.card(got.rewards, dayAt(1)).units.map((row) => row.on), [false, false, false]);
});

test("the gift: coins, clothes and a small thing for the home take turns by day", () => {
  const full = (n, more) => markAll(Object.assign(base(), more), dayAt(n), stamps.UNITS);
  const open = (n, more) => stamps.open(full(n, more), { day: dayAt(n), seed: "k" });
  const turns = [0, 1, 2, 3, 4, 5].map((n) => open(n));
  assert.equal(new Set(turns.slice(0, 3).map((got) => got.did)).size, 3);
  assert.deepEqual(turns.slice(3).map((got) => got.did), turns.slice(0, 3).map((got) => got.did));
  const at = (did) => turns.findIndex((got) => got.did === did);
  const thing = turns[at("thing")];
  assert.ok(thing.item.price <= stamps.PRICE && thing.room === "home" && thing.shown);
  assert.equal(thing.rewards.placed[thing.item.spot], thing.item.id);
  assert.deepEqual(thing.rewards.furniture, [thing.item.id]);
  // Two phones that open it before they meet get the same one.
  assert.equal(open(at("thing")).item.id, thing.item.id);
  assert.equal(open(at("wear")).item.id, turns[at("wear")].item.id);
  assert.equal(turns[at("coins")].rewards.coins, stamps.COINS);
});

test("the gift brings all six clothes of the box of before, each once; the first friend wears one when it has nothing on there", () => {
  let rewards = Object.assign(base(), { ownedOutfits: [] });
  const got = [];
  for (let n = 0; n < 40; n += 1) {
    const one = stamps.open(markAll(rewards, dayAt(n), stamps.UNITS), { day: dayAt(n), seed: "k" });
    if (one.did === "wear") {
      const before = wear.on(rewards, "")[one.item.slot];
      assert.equal(one.shown, !before);
      assert.equal(wear.on(one.rewards, "")[one.item.slot], before || one.item.id, "what it has on stays on");
      got.push(one.item.id);
    }
    rewards = one.rewards;
  }
  assert.equal(got.length, 6);
  assert.deepEqual([...got].sort(), wear.items.filter((item) => item.from === "gift").map((item) => item.id).sort());
  assert.deepEqual([...rewards.ownedOutfits].sort(), [...got].sort());
});

test("the gift is never empty: what has run out gives way to the other, then to coins; nothing owned is given again", () => {
  const things = stamps.things(base()).map((item) => item.id);
  const clothes = wear.gifts({}).map((item) => item.id);
  const kinds = (more) => [0, 1, 2].map((n) => stamps.open(markAll(Object.assign(base(), more), dayAt(n), stamps.UNITS), { day: dayAt(n), seed: "k" }).did).sort().join();
  assert.equal(kinds({ ownedOutfits: clothes }), "coins,thing,thing");
  assert.equal(kinds({ furniture: things }), "coins,wear,wear");
  assert.equal(kinds({ furniture: things, ownedOutfits: clothes }), "coins,coins,coins");
  assert.equal(kinds({ ownedOutfits: ["hat", "scarf"], capsules: ["cap-ribbon", "cap-sprout", "room-sunny"] }), "coins,thing,wear", "the old clothes count");
});

test("換一個玩 comes after three rounds in a row, with units not played today", () => {
  let run = null;
  const rewards = stamps.mark(base(), TODAY, "math");
  for (let n = 1; n <= 3; n += 1) {
    assert.deepEqual(stamps.offer(rewards, run, TODAY, "math"), []);
    run = stamps.addRound(run, TODAY, "math");
    assert.equal(run.n, n);
  }
  const two = stamps.offer(rewards, run, TODAY, "math");
  assert.equal(two.length, 2);
  assert.equal(two[0], "say");
  assert.ok(!two.includes("math"));
  assert.deepEqual(stamps.offer(rewards, run, TODAY, "english"), []);
  assert.deepEqual(stamps.offer(rewards, run, dayAt(1), "math"), []);
  // Another unit in between starts the count again, and so does a new day.
  assert.equal(stamps.addRound(run, TODAY, "english").n, 1);
  assert.equal(stamps.addRound(run, dayAt(1), "math").n, 1);
  // One left, then none.
  const most = markAll(rewards, TODAY, ["say", "explore", "zhuyin", "english"]);
  assert.deepEqual(stamps.offer(most, run, TODAY, "math"), ["taigi"]);
  assert.deepEqual(stamps.offer(stamps.mark(most, TODAY, "taigi"), run, TODAY, "math"), []);
});

const others = (unit) => stamps.UNITS.filter((id) => id !== unit);
const asleep = (unit, more) => Object.assign({ [stamps.napKey(unit)]: true, roundRun: { day: TODAY, unit, n: 3 } }, more);

test("only 小小探險家 may sleep until a parent says otherwise, unit by unit", () => {
  assert.deepEqual(stamps.UNITS.filter((unit) => stamps.napOn({}, unit)), ["explore"]);
  assert.deepEqual(stamps.UNITS.filter((unit) => stamps.napOn(null, unit)), ["explore"]);
  stamps.UNITS.forEach((unit) => {
    [true, false].forEach((on) => assert.equal(stamps.napOn({ [stamps.napKey(unit)]: on }, unit), on));
    others(unit).forEach((id) => assert.equal(stamps.napOn({ [stamps.napKey(unit)]: true }, id), id === "explore", "the others stay as they are"));
  });
});

test("a unit sleeps after three rounds in a row, until a round of another one", () => {
  stamps.UNITS.forEach((unit) => {
    const meta = { [stamps.napKey(unit)]: true };
    const play = (id, day = TODAY) => { meta.roundRun = stamps.addRound(meta.roundRun, day, id); };
    const other = others(unit)[0];
    assert.equal(stamps.napping(meta, TODAY), "");
    [unit, unit].forEach((id) => play(id));
    assert.equal(stamps.napping(meta, TODAY), "", "two are fine");
    play(other);
    [unit, unit].forEach((id) => play(id));
    assert.equal(stamps.napping(meta, TODAY), "", "only rounds in a row count");
    play(unit);
    assert.equal(stamps.napping(meta, TODAY), unit);
    assert.equal(stamps.napping(meta, dayAt(1)), "", "awake on a new day");
    assert.equal(stamps.napping(Object.assign({}, meta, { [stamps.napKey(unit)]: false }), TODAY), "", "a parent has switched it off");
    others(unit).forEach((id) => assert.equal(stamps.napping(Object.assign({}, meta, { roundRun: stamps.addRound(meta.roundRun, TODAY, id) }), TODAY), "", `${id} wakes ${unit} up`));
  });
  assert.equal(stamps.napping({ roundRun: { day: TODAY, unit: "math", n: 9 } }, TODAY), "", "a unit that is not picked never sleeps");
});

test("two small tasks of 說話練習 wake another unit up, and count for nothing else", () => {
  others("say").forEach((unit) => {
    const meta = asleep(unit);
    const one = stamps.addTask(meta, TODAY);
    assert.equal(stamps.napping(Object.assign({}, meta, { roundRun: one }), TODAY), unit, "one is not enough");
    assert.deepEqual(meta, asleep(unit));
    const two = stamps.addTask(Object.assign({}, meta, { roundRun: one }), TODAY);
    assert.equal(stamps.napping(Object.assign({}, meta, { roundRun: two }), TODAY), "");
    assert.equal(stamps.addRound(two, TODAY, "say").n, 1, "the round of 說話練習 is still counted as one");
    assert.equal(stamps.addRound(one, TODAY, unit).say, undefined, "a round in between: two tasks again");
    const off = Object.assign({}, meta, { [stamps.napKey(unit)]: false });
    assert.equal(stamps.addTask(off, TODAY), off.roundRun, "換一個玩 counts as before");
    assert.equal(stamps.addTask(meta, dayAt(1)), meta.roundRun);
  });
  const say = asleep("say");
  assert.equal(stamps.addTask(say, TODAY), say.roundRun, "its own tasks do not wake 說話練習");
  assert.equal(stamps.addTask({}, TODAY), undefined);
});

test("there is always something to play: one unit at most sleeps, and three others are held out", () => {
  const all = Object.fromEntries(stamps.UNITS.map((unit) => [stamps.napKey(unit), true]));
  stamps.UNITS.forEach((unit) => {
    assert.equal(stamps.napping(asleep(unit, all), TODAY), unit);
    for (let n = 0; n < 12; n += 1) {
      const day = dayAt(n);
      for (let bits = 0; bits < 32; bits += 1) {
        const done = others(unit).filter((_, i) => bits & (1 << i));
        const rewards = markAll(base(), day, done.concat(unit));
        const three = stamps.napUnits(rewards, day, unit);
        assert.equal(new Set(three).size, 3);
        assert.ok(!three.includes(unit) && (unit === "say" || three.includes("say")));
        const missing = stamps.wanted(rewards, day).filter((id) => !done.includes(id) && id !== unit);
        assert.deepEqual(three.slice(0, missing.length), missing);
        const left = others(unit).filter((id) => id !== "say" && !done.includes(id)).length;
        assert.equal(three.filter((id) => id !== "say" && !done.includes(id)).length, Math.min(unit === "say" ? 3 : 2, left), "not played today before played");
      }
    }
  });
});

test("asleep on one phone is asleep on the other, and so is each switch", () => {
  const now = DAY0 + 3600000;
  const a = sync.absorb("meta", null, { roundRun: { day: TODAY, unit: "explore", n: 3 } }, "a", now);
  const b = sync.merge("meta", a, sync.absorb("meta", null, {}, "b", now), now);
  assert.equal(stamps.napping(sync.value("meta", b), TODAY), "explore");
  const played = sync.absorb("meta", b, Object.assign(sync.value("meta", b), { roundRun: { day: TODAY, unit: "math", n: 1 } }), "b", now + 1000);
  assert.equal(stamps.napping(sync.value("meta", sync.merge("meta", a, played, now + 2000)), TODAY), "", "a round on the other phone wakes it");
  // Another unit picked on each phone: both count.
  const one = sync.absorb("meta", a, Object.assign(sync.value("meta", a), { exploreNap: false }), "a", now + 1000);
  const two = sync.absorb("meta", b, Object.assign(sync.value("meta", b), { mathNap: true }), "b", now + 1000);
  const both = sync.value("meta", sync.merge("meta", one, two, now + 2000));
  assert.deepEqual(stamps.UNITS.filter((unit) => stamps.napOn(both, unit)), ["math"]);
});

test("every way into a unit goes past the sleeping one", () => {
  const app = require("node:fs").readFileSync(require("node:path").join(__dirname, "../js/app.js"), "utf8");
  Object.entries({ say: "onStartDay", math: "openMath", explore: "openExplore", zhuyin: "openZhuyin", english: "openEnglish", taigi: "openTaigi" }).forEach(([unit, open]) => {
    assert.ok(app.includes(`  function ${open}() {\n    if (sleeps("${unit}", ${open})) return;\n`), open);
    assert.ok(app.includes(`againLabel("${unit}")`), `${unit}: the button under a round`);
    ["face", "mood", "told"].forEach((fn) => assert.ok(app.includes(`\${${fn}("${unit}")}`), `${unit}: its button at home, ${fn}`));
  });
  assert.equal(app.split("exploreApi.makeRound(").length, 2);
  assert.equal(app.split("mathApi.makeRound(").length, 2);
});

test("each unit has a picture of its own, asleep and awake", () => {
  const art = require("../js/nap-art.js");
  ["asleep", "awake", "sunny", "scene"].forEach((kind) => {
    const all = stamps.UNITS.map((unit) => art[kind](unit));
    assert.equal(new Set(all).size, 6, kind);
    all.forEach((svg) => { assert.match(svg, /^<svg [^>]*aria-hidden="true"/); assert.doesNotMatch(svg, /undefined|NaN/); });
  });
});

test("the marks survive a reload, and family sync puts two phones together", () => {
  const bag = {};
  const store = createStore({ getItem: (k) => (k in bag ? bag[k] : null), setItem: (k, v) => { bag[k] = String(v); }, removeItem: (k) => { delete bag[k]; } });
  store.ensureProfiles();
  store.setActive(store.addProfile("安安", "🍊").id);
  store.saveRewards(stamps.mark(store.loadRewards(), TODAY, "math"));
  assert.ok(stamps.played(store.loadRewards(), TODAY, "math"));
  store.saveMeta(Object.assign(store.loadMeta(), { roundRun: { day: TODAY, unit: "math", n: 2 } }));
  assert.deepEqual(store.loadMeta().roundRun, { day: TODAY, unit: "math", n: 2 });

  const now = DAY0 + 3600000;
  const a = sync.absorb("rewards", null, stamps.mark(store.loadRewards(), TODAY, "say"), "a", now);
  const b = sync.absorb("rewards", null, stamps.mark(store.loadRewards(), TODAY, "taigi"), "b", now);
  const both = sync.value("rewards", sync.merge("rewards", a, b, now));
  ["math", "say", "taigi"].forEach((unit) => assert.ok(stamps.played(both, TODAY, unit), unit));
  const later = sync.value("rewards", sync.merge("rewards", a, b, now + 20 * 86400000));
  assert.ok(!stamps.played(later, TODAY, "math"), "old marks do not pile up");
});

test("every unit of the app has a stamp", () => {
  const home = require("node:fs").readFileSync(require("node:path").join(__dirname, "../js/app.js"), "utf8");
  stamps.UNITS.forEach((unit) => {
    assert.ok(home.includes(`unitDone("${unit}"`), `${unit} is never marked as played`);
    assert.match(home, new RegExp(`${unit}: \\{ act: "`));
  });
});
