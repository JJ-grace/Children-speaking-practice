const test = require("node:test");
const assert = require("node:assert/strict");
const stamps = require("../js/day-stamps.js");
const sync = require("../js/sync.js");
const { createStore } = require("../js/store.js");

const DAY0 = Date.UTC(2026, 11, 26);
const dayAt = (n) => new Date(DAY0 + n * 86400000).toISOString().slice(0, 10);
const TODAY = dayAt(0);
const base = () => ({ coins: 0, furniture: [], placed: {}, rooms: [], granted: {} });
const markAll = (rewards, day, units) => units.reduce((r, unit) => stamps.mark(r, day, unit), rewards);
const sticker = (rewards) => ({ rewards: Object.assign({}, rewards, { got: true }), sticker: { id: "s", name: "s" }, shiny: false });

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
  assert.equal(stamps.open(rewards, { day: TODAY, seed: "k", sticker }).did, "none");
  rewards = stamps.mark(rewards, TODAY, three[2]);
  assert.equal(stamps.card(rewards, TODAY).gift, "ready");
  const got = stamps.open(rewards, { day: TODAY, seed: "k", sticker });
  assert.notEqual(got.did, "none");
  assert.equal(stamps.card(got.rewards, TODAY).gift, "open");
  assert.equal(stamps.open(got.rewards, { day: TODAY, seed: "k", sticker }).did, "none");
  assert.deepEqual(stamps.card(got.rewards, dayAt(1)).units.map((row) => row.on), [false, false, false]);
});

test("the gift: a small thing in an open place, or a sticker, or coins when all is owned", () => {
  const full = (n, more) => markAll(Object.assign(base(), more), dayAt(n), stamps.UNITS);
  const seen = new Set();
  for (let n = 0; n < 2; n += 1) {
    const got = stamps.open(full(n), { day: dayAt(n), seed: "k", sticker });
    seen.add(got.did);
    if (got.did === "thing") {
      assert.ok(got.item.price <= stamps.PRICE);
      assert.equal(got.room, "home");
      assert.ok(got.shown);
      assert.equal(got.rewards.placed[got.item.spot], got.item.id);
      assert.deepEqual(got.rewards.furniture, [got.item.id]);
      // Two phones that open it before they meet get the same one.
      assert.equal(stamps.open(full(n), { day: dayAt(n), seed: "k", sticker }).item.id, got.item.id);
    }
  }
  assert.deepEqual([...seen].sort(), ["sticker", "thing"]);
  const owned = stamps.things(base()).map((item) => item.id);
  const none = () => ({ rewards: null, sticker: null });
  const last = (rewards) => stamps.open(rewards, { day: TODAY, seed: "k", sticker: (r) => ({ rewards: r, sticker: none().sticker }) });
  const got = last(full(0, { furniture: owned }));
  assert.equal(got.did, "coins");
  assert.equal(got.rewards.coins, stamps.COINS);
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
