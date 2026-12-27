const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const cap = require("../js/capsule.js");
const toys = require("../js/toys.js");
const toyPlay = require("../js/toy-play.js");
const machine = require("../js/capsule-machine.js");
const pets = require("../js/pets.js");
const syncApi = require("../js/sync.js");
const storeApi = require("../js/store.js");

const root = path.join(__dirname, "..");

const ROOMS = cap.ROOMS.map((room) => room.id).filter((id) => id !== "home");
const dice = (seed) => { let x = seed; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; };

test("twenty things: ten clothes and a toy for each place, with one to three stars", () => {
  assert.equal(cap.items.length, 20);
  assert.equal(cap.items.filter((item) => item.kind === "wear").length, 10);
  assert.deepEqual(toys.items.map((item) => item.room), cap.ROOMS.map((room) => room.id));
  assert.equal(new Set(cap.items.map((item) => item.id)).size, 20);
  assert.equal(new Set(cap.items.map((item) => item.name)).size, 20);
  assert.deepEqual([1, 2, 3].map((stars) => cap.items.filter((item) => item.stars === stars).length), [12, 6, 2]);
  // Nothing the shop sells comes out of the machine (TY asked, 2026-12-28).
  const sold = new Set(cap.furniture.map((item) => item.name));
  toys.items.forEach((item) => assert.ok(!sold.has(item.name), item.name));
});

test("every turn costs 20 coins and gives something new, until nothing is left", () => {
  let r = { coins: 1000, coinsSpent: 0, rooms: ROOMS, capsules: ["st-bao"], ownedOutfits: ["scarf"] };
  const got = [];
  const rng = dice(5);
  for (let i = 0; i < 20; i += 1) {
    assert.equal(cap.pool(r).length, 20 - i);
    const before = r;
    const result = cap.turn(r, rng);
    assert.equal(result.did, "got");
    r = result.rewards;
    assert.equal(before.coins - r.coins, 20);
    assert.ok(!before.capsules.includes(result.item.id));
    got.push(result.item.id);
  }
  assert.equal(new Set(got).size, 20);
  assert.equal(r.coins, 600);
  assert.equal(r.coinsSpent, 400);
  assert.ok(r.capsules.includes("st-bao"));
  const empty = cap.turn(r, rng);
  assert.equal(empty.did, "empty");
  assert.equal(empty.rewards, r); // free
});

test("too few coins: nothing is taken and nothing given", () => {
  const r = { coins: 19, capsules: [] };
  const result = cap.turn(r, () => 0);
  assert.equal(result.did, "short");
  assert.equal(result.short, 1);
  assert.equal(result.rewards, r);
});

test("a toy only comes once its place is open", () => {
  const names = (r) => cap.pool(r).filter((item) => item.kind === "toy").map((item) => item.room);
  assert.deepEqual(names({}), ["home"]);
  assert.equal(cap.waiting({}).length, 9);
  assert.deepEqual(names({ rooms: ["beach"] }), ["home", "beach"]);
  assert.equal(cap.waiting({ rooms: ROOMS }).length, 0);
});

test("a thing the child has for an old one is not drawn again", () => {
  // The old round hat is the fire hat now (js/wear.js).
  assert.ok(!cap.pool({ capsules: ["cap-beret"] }).some((item) => item.id === "w-fire"));
  assert.equal(cap.pool({ capsules: ["cap-beret"] }).length, 10);
});

test("one, two and three stars come 70, 24 and 6 times in 100; an empty level gives its share away", () => {
  const rng = dice(9);
  const count = { 1: 0, 2: 0, 3: 0 };
  for (let i = 0; i < 20000; i += 1) count[cap.pickItem(cap.items, rng).stars] += 1;
  [[1, 70], [2, 24], [3, 6]].forEach(([stars, share]) => assert.ok(Math.abs(count[stars] / 200 - share) < 1.5, `${stars}: ${count[stars]}`));
  const rare = cap.items.filter((item) => item.stars === 3);
  assert.equal(cap.pickItem(rare, () => 0.999).stars, 3);
  assert.equal(cap.pickItem([], rng), null);
});

test("family sync: a phone with an older version keeps the toys, and nothing old comes back", () => {
  const T = 1798400000000;
  const mk = (capsules) => ({ coins: 0, coinsEarned: 0, coinsSpent: 0, capsules });
  const a = syncApi.absorb("rewards", null, mk(["w-fire", "t-whale"]), "A", T);
  const b = syncApi.absorb("rewards", syncApi.merge("rewards", a, null, T), mk(["w-fire", "t-whale", "t-tramp"]), "B", T + 10);
  const both = syncApi.value("rewards", syncApi.merge("rewards", a, b, T + 20));
  assert.deepEqual(toys.owned(both).map((item) => item.id), ["t-tramp", "t-whale"]);
  assert.deepEqual(toys.owned({ capsules: ["st-bao", "t-hat", "w-fire", "t-tramp"] }).map((item) => item.id), ["t-tramp", "t-hat"]);
});

test("every toy has its drawing, a play of its own and its recordings", () => {
  const clips = JSON.parse(fs.readFileSync(path.join(root, "audio/manifest.json"), "utf8")).byText;
  toys.items.forEach((item) => {
    assert.equal(typeof toyPlay.PLAY[item.art], "function", item.name);
    toyPlay.pictures(item.art, []).forEach((src) => assert.ok(fs.existsSync(path.join(root, src)), src));
    [item.name, `你拿到${item.name}了！`].forEach((text) => assert.ok(clips[text], text));
  });
  ["capGuess", "capDone", "capMore", "collToys"].forEach((key) => assert.ok(clips[pets.lines[key]], key));
  // No line of the machine asks a child to shake or pat: it would do that to the phone.
  ["spin", "capGuess", "capDone", "capMore", "collToys"].forEach((key) => assert.doesNotMatch(pets.lines[key], /搖|拍/));
});

test("the glass shows as many capsules as things are left, all inside it", () => {
  [1, 5, 11, 20, 40].forEach((n) => {
    const { r, list } = machine.balls(n);
    assert.equal(list.length, n);
    list.forEach((b) => {
      assert.ok(b.y <= 223 - r + 0.5 && b.x > 30 + r - 4 && b.x < 290 - r + 4, `${n}: ${b.x} ${b.y}`);
    });
  });
});

test("coins only go up from practice and down when something is bought", () => {
  assert.equal(cap.coinsFor("got-it", 0, 0), 3);
  assert.equal(cap.coinsFor("got-it", 2, 0), 2);
  assert.equal(cap.coinsFor("close", 1, 0), 1);
  assert.equal(cap.coinsFor("try", 1, 2), 0);
  const saved = cap.credit({ coins: 4, coinsEarned: 4, ownedOutfits: ["scarf"], basket: { apple: 1 } }, 3);
  assert.equal(saved.rewards.coins, 7);
  assert.equal(saved.rewards.ownedOutfits[0], "scarf");
  const broke = cap.spend(saved.rewards, 20);
  assert.equal(broke.ok, false);
  assert.equal(broke.rewards.coins, 7);
  const paid = cap.spend(saved.rewards, 6);
  assert.equal(paid.ok, true);
  assert.equal(paid.rewards.coins, 1);
  assert.equal(paid.rewards.coinsSpent, 6);
});

test("old capsule rewards stay owned", () => {
  const memory = {
    getItem() { return null; },
    setItem() {},
    removeItem() {},
  };
  const box = storeApi.createStore({
    getItem(key) { return memory[key] || null; },
    setItem(key, value) { memory[key] = String(value); },
    removeItem(key) { delete memory[key]; },
  });
  box.ensureProfiles();
  const child = box.addProfile("安安");
  box.setActive(child.id);
  box.saveRewards({ ownedOutfits: ["hat"], basket: { bun: 2 }, stickers: ["apple"], xp: 15 });
  const loaded = box.loadRewards();
  assert.deepEqual(loaded.ownedOutfits, ["hat"]);
  assert.equal(loaded.basket.bun, 2);
  assert.equal(loaded.stickers[0], "apple");
  assert.equal(loaded.coins, 0);
  assert.deepEqual(loaded.capsules, []);
});
