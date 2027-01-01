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

test("the explorer sleeps after three rounds in a row, until a round of another unit", () => {
  const meta = {};
  const play = (unit, day = TODAY) => { meta.roundRun = stamps.addRound(meta.roundRun, day, unit); };
  assert.equal(stamps.napping({}, TODAY), false);
  ["explore", "explore"].forEach((unit) => play(unit));
  assert.equal(stamps.napping(meta, TODAY), false, "two are fine");
  play("math");
  ["explore", "explore"].forEach((unit) => play(unit));
  assert.equal(stamps.napping(meta, TODAY), false, "only rounds in a row count");
  play("explore");
  assert.equal(stamps.napping(meta, TODAY), true);
  assert.equal(stamps.napping(meta, dayAt(1)), false, "awake on a new day");
  assert.equal(stamps.napping(Object.assign({ exploreNap: false }, meta), TODAY), false, "a parent has switched it off");
  assert.equal(stamps.napping(Object.assign({ exploreNap: true }, meta), TODAY), true);
  stamps.UNITS.filter((unit) => unit !== "explore").forEach((unit) => {
    assert.equal(stamps.napping({ roundRun: stamps.addRound(meta.roundRun, TODAY, unit) }, TODAY), false, `${unit} wakes it up`);
    assert.equal(stamps.napping({ roundRun: { day: TODAY, unit, n: 9 } }, TODAY), false, `${unit} itself never sleeps`);
  });
});

test("two small tasks of 說話練習 wake the explorer up, and count for nothing else", () => {
  const asleep = { day: TODAY, unit: "explore", n: 3 };
  const one = stamps.addTask(asleep, TODAY);
  assert.equal(stamps.napping({ roundRun: one }, TODAY), true, "one is not enough");
  assert.deepEqual(asleep, { day: TODAY, unit: "explore", n: 3 });
  const two = stamps.addTask(one, TODAY);
  assert.equal(stamps.napping({ roundRun: two }, TODAY), false);
  assert.equal(stamps.addRound(two, TODAY, "say").n, 1, "the round of 說話練習 is still counted as one");
  assert.equal(stamps.addRound(one, TODAY, "explore").say, undefined, "a round in between: two tasks again");
  const math = { day: TODAY, unit: "math", n: 2 };
  assert.equal(stamps.addTask(math, TODAY), math);
  assert.equal(stamps.addTask(null, TODAY), null);
  assert.equal(stamps.addTask(asleep, dayAt(1)), asleep);
});

test("beside the sleeping explorer: three others, the stamps still wanted first, 說話練習 always", () => {
  for (let n = 0; n < 12; n += 1) {
    const day = dayAt(n);
    for (let bits = 0; bits < 32; bits += 1) {
      const done = ["say", "math", "zhuyin", "english", "taigi"].filter((_, i) => bits & (1 << i));
      const rewards = markAll(base(), day, done.concat("explore"));
      const three = stamps.napUnits(rewards, day);
      assert.equal(new Set(three).size, 3);
      assert.ok(three.includes("say") && !three.includes("explore"));
      const missing = stamps.wanted(rewards, day).filter((unit) => !done.includes(unit) && unit !== "explore");
      assert.deepEqual(three.slice(0, missing.length), missing);
      const left = ["math", "zhuyin", "english", "taigi"].filter((unit) => !done.includes(unit)).length;
      assert.equal(three.filter((unit) => unit !== "say" && !done.includes(unit)).length, Math.min(2, left), "not played today before played");
    }
  }
});

test("asleep on one phone is asleep on the other, and so is the parent's switch", () => {
  const now = DAY0 + 3600000;
  const a = sync.absorb("meta", null, { roundRun: { day: TODAY, unit: "explore", n: 3 } }, "a", now);
  const b = sync.merge("meta", a, sync.absorb("meta", null, {}, "b", now), now);
  assert.equal(stamps.napping(sync.value("meta", b), TODAY), true);
  const played = sync.absorb("meta", b, Object.assign(sync.value("meta", b), { roundRun: { day: TODAY, unit: "math", n: 1 } }), "b", now + 1000);
  assert.equal(stamps.napping(sync.value("meta", sync.merge("meta", a, played, now + 2000)), TODAY), false, "a round on the other phone wakes it");
  const off = sync.absorb("meta", b, Object.assign(sync.value("meta", b), { exploreNap: false }), "b", now + 1000);
  assert.equal(stamps.napOn(sync.value("meta", sync.merge("meta", a, off, now + 2000))), false);
});

test("every way into 小小探險家 goes past the sleeping explorer", () => {
  const app = require("node:fs").readFileSync(require("node:path").join(__dirname, "../js/app.js"), "utf8");
  assert.equal(app.split("exploreApi.makeRound(").length, 2, "rounds are made in one place");
  const open = app.slice(app.indexOf("function openExplore()"));
  assert.ok(open.indexOf("openNap()") > 0 && open.indexOf("openNap()") < open.indexOf("exploreApi.makeRound("));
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
