// TY, 2026-12-25: 「吃飽的寵物會送金幣或裝飾品給主人」. The rules in js/gifts.js, and how two phones
// put their gifts together.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const gifts = require("../js/gifts.js");
const capsule = require("../js/capsule.js");
const sync = require("../js/sync.js");

const T = Date.parse("2026-12-25T02:00:00Z");
const kid = { egg: "egg-1", place: "yard", seed: "kid-a" };

test("a gift waits until it is opened, and is opened once", () => {
  let r = gifts.make({ coins: 7, rooms: ["yard"] }, "egg-1");
  assert.equal(gifts.pending(r, "egg-1"), 1);
  assert.equal(gifts.pending(r, ""), 0, "each pet has its own");
  const got = gifts.open(r, kid);
  assert.notEqual(got.did, "none");
  r = got.rewards;
  assert.equal(gifts.pending(r, "egg-1"), 0);
  assert.equal(gifts.open(r, kid).did, "none");
  assert.deepEqual(gifts.open(r, kid).rewards, r, "a second tap gives nothing");
});

test("one of every four gifts is a small thing the child does not have, from the pet's own place first", () => {
  for (const seed of ["kid-a", "kid-b", "kid-c"]) {
    let r = { coins: 0, coinsEarned: 0, rooms: ["yard"], furniture: ["y-mushroom"], giftMade: { "egg-1": 400 } };
    const things = [];
    for (let i = 0; i < 400; i += 1) {
      const coins = r.coins;
      const got = gifts.open(r, Object.assign({}, kid, { seed }));
      r = got.rewards;
      if (got.did === "coins") { assert.equal(r.coins, coins + gifts.COINS); continue; }
      assert.equal(r.coins, coins);
      assert.ok(got.item.price <= gifts.SMALL, `${got.item.name} is a small one`);
      assert.ok(["home", "yard"].includes(got.room), "only places that are open");
      if (got.shown) assert.equal(r.placed[got.item.spot], got.item.id, "it stands in an empty spot at once");
      things.push([i, got]);
    }
    assert.equal(new Set(r.furniture).size, r.furniture.length, "nothing twice");
    const small = capsule.furniture.filter((f) => f.price <= gifts.SMALL && ["home", "yard"].includes(capsule.spotById(f.spot).room));
    assert.equal(things.length, small.length - 1, "all of them come, then only coins");
    things.forEach(([i], k) => assert.equal(Math.floor(i / 4), k, "one in each four"));
    assert.equal(things.findIndex(([, g]) => g.room === "home"), 3, "院子's own four first, then the rest");
  }
});

test("a spot that is taken keeps what the child put there", () => {
  let r = { rooms: ["yard"], furniture: ["y-sun"], placed: { sky: "y-sun" }, giftMade: { me: 40 } };
  const all = capsule.furniture.filter((f) => f.spot === "yard-toy" && f.price <= gifts.SMALL).map((f) => f.id);
  r.furniture.push(...all.slice(1));
  r.placed["yard-toy"] = all[1];
  for (let i = 0; i < 4; i += 1) r = gifts.open(r, { egg: "", place: "yard", seed: "x" }).rewards;
  assert.ok(r.furniture.includes(all[0]));
  assert.equal(r.placed["yard-toy"], all[1]);
});

const doc = (from, plain, dev, at) => sync.absorb("rewards", from, plain, dev, at, 0);

test("two phones that open the same gift get it once; coins spent meanwhile stay spent", () => {
  const made = gifts.make({ coins: 10, coinsEarned: 10, rooms: [], furniture: [] }, "");
  const start = doc(sync.emptyDoc(), made, "aaa", T);
  const opts = { egg: "", place: "home", seed: "kid" };
  const plain = sync.value("rewards", start);
  const a = gifts.open(plain, opts);
  const b = gifts.open(plain, opts);
  assert.equal(a.did, b.did, "the same gift holds the same thing on both");
  const spent = Object.assign({}, b.rewards, { coins: b.rewards.coins - 4, coinsSpent: 4 });
  const both = sync.value("rewards", sync.merge("rewards", doc(start, a.rewards, "aaa", T + 5), doc(start, spent, "bbb", T + 9), T + 10));
  assert.equal(both.coins, 10 + (a.did === "coins" ? gifts.COINS : 0) - 4);
  assert.equal(gifts.pending(both, ""), 0);
  // The merged number goes back to a phone and in again without changing anything.
  const again = doc(sync.merge("rewards", doc(start, a.rewards, "aaa", T + 5), doc(start, spent, "bbb", T + 9), T + 10), both, "aaa", T + 20);
  assert.equal(sync.value("rewards", again).coins, both.coins);
});

test("two phones that each fill the pet while offline lose no gift", () => {
  const base = { coins: 0, coinsEarned: 0, rooms: [], furniture: [] };
  const start = doc(sync.emptyDoc(), base, "aaa", T);
  const opts = { egg: "egg-2", place: "hatch", seed: "kid" };
  const one = () => gifts.open(gifts.make(sync.value("rewards", start), "egg-2"), opts).rewards;
  const merged = sync.value("rewards", sync.merge("rewards", doc(start, one(), "aaa", T + 1), doc(start, one(), "bbb", T + 2), T + 3));
  assert.equal(gifts.pending(merged, "egg-2"), 1, "two were given, one is opened, one waits");
  const last = gifts.open(merged, opts).rewards;
  const alone = gifts.open(gifts.make(gifts.open(gifts.make(base, "egg-2"), opts).rewards, "egg-2"), opts).rewards;
  assert.equal(last.coins, alone.coins, "the same as two gifts on one phone");
});

test("every line has a recording", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "audio", "manifest.json"), "utf8")).byText;
  for (const line of gifts.allLines()) {
    assert.ok(manifest[line], line);
    assert.ok(fs.statSync(path.join(__dirname, "..", manifest[line])).size > 400, line);
  }
  assert.doesNotMatch(Object.values(gifts.lines).join(""), /[！。？].*[！。？].*[！。？].*[！。？]/);
  for (const line of Object.values(gifts.lines)) assert.match(line, /^[^！。？]+！$/, "one breath, no stop in the middle");
});
