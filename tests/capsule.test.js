const test = require("node:test");
const assert = require("node:assert/strict");
const cap = require("../js/capsule.js");
const storeApi = require("../js/store.js");

test("a spin always gives an item and a duplicate refunds some coins", () => {
  const first = cap.openCapsule([], () => 0);
  assert.ok(first.item && first.item.id);
  assert.equal(first.duplicate, false);
  assert.equal(first.refund, 0);
  assert.deepEqual(first.owned, [first.item.id]);
  const again = cap.openCapsule(first.owned, () => 0);
  assert.equal(again.item.id, first.item.id);
  assert.equal(again.duplicate, true);
  assert.equal(again.refund, cap.REFUND);
  assert.ok(again.refund < cap.SPIN_COST);
  assert.equal(again.owned.length, 1);
  const weights = cap.items.reduce((sum, item) => sum + item.weight, 0);
  let seen = 0;
  for (let i = 0; i < 40; i += 1) {
    const pulled = cap.openCapsule([], () => i / 40);
    assert.ok(pulled.item);
    seen += 1;
  }
  assert.equal(seen, 40);
  assert.ok(weights > 0);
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

test("capsule spins share the daily play cap and old rewards stay owned", () => {
  const gate = cap.playGate({ gameDate: "2026-12-17", gamePlays: 5, coins: 40 }, "2026-12-17", 5);
  assert.equal(gate.reason, "limit");
  const ready = cap.playGate({ gameDate: "2026-12-17", gamePlays: 1, coins: 40 }, "2026-12-17", 5);
  assert.equal(ready.ok, true);
  // Open before any task is done (TY, 2026-12-24: 「扭蛋機不用鎖起來」).
  assert.equal(cap.playGate({ gamePlays: 0, coins: 0 }, "2026-12-17", 5).ok, true);
  assert.equal(cap.playGate({ gameDate: "2026-12-17", gamePlays: 99 }, "2026-12-17", 0).ok, true);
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
