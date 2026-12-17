const test = require("node:test");
const assert = require("node:assert/strict");
const { createStore } = require("../js/store.js");

function memoryBox(initial) {
  const bag = Object.assign({}, initial || {});
  return {
    getItem(key) { return Object.prototype.hasOwnProperty.call(bag, key) ? bag[key] : null; },
    setItem(key, value) { bag[key] = String(value); },
    removeItem(key) { delete bag[key]; },
    bag,
  };
}

test("old single-user data becomes the first profile", () => {
  const box = memoryBox({
    "bobo.rewards.v1": JSON.stringify({ xp: 42, stickers: ["apple"], stamps: ["2026-12-16"] }),
    "bobo.daily.v1": JSON.stringify({ date: "2026-12-16", tasks: [{ id: "say1", done: true }] }),
    "bobo.history.v1": JSON.stringify([{ id: "h1", area: "articulation", level: "got-it" }]),
    "bobo.meta.v1": JSON.stringify({ helloSeen: true, petChosen: true, petId: "dog", petName: "旺旺", focusMode: "pick", focusSounds: ["zh"] }),
  });
  const store = createStore(box);
  const book = store.ensureProfiles();
  assert.equal(book.profiles.length, 1);
  assert.equal(book.profiles[0].name, "小朋友");
  assert.equal(box.getItem("bobo.rewards.v1"), null);
  assert.equal(box.getItem("bobo.meta.v1"), null);
  store.setActive(book.profiles[0].id);
  assert.equal(store.loadRewards().xp, 42);
  assert.deepEqual(store.loadRewards().stickers, ["apple"]);
  assert.equal(store.loadHistory().length, 1);
  assert.equal(store.loadMeta().petId, "dog");
  assert.deepEqual(store.loadMeta().focusSounds, ["zh"]);
  assert.equal(store.loadDaily().tasks[0].done, true);
});

test("two profiles do not share rewards, pets, or game plays", () => {
  const store = createStore(memoryBox());
  store.ensureProfiles();
  const ann = store.addProfile("安安", "🍊");
  const bo = store.addProfile("波波", "🐸");
  store.setActive(ann.id);
  const rewards = store.defaultRewards();
  rewards.xp = 15;
  rewards.stickers = ["star"];
  rewards.basket = { pineapple: 2 };
  rewards.gamePlays = 2;
  rewards.gameDate = "2026-12-17";
  rewards.stamps = ["2026-12-17"];
  rewards.streak = 1;
  store.saveRewards(rewards);
  store.saveMeta({ helloSeen: true, petChosen: true, petId: "leopard", petName: "小虎", focusMode: "auto", focusSounds: [] });
  store.saveDaily({ date: "2026-12-17", tasks: [{ id: "say1", done: true, cursor: 2 }] });
  store.addHistory({ area: "expression", level: "got-it" });

  store.setActive(bo.id);
  assert.equal(store.loadRewards().xp, 0);
  assert.deepEqual(store.loadRewards().stickers, []);
  assert.deepEqual(store.loadRewards().basket, {});
  assert.equal(store.loadRewards().gamePlays, 0);
  assert.equal(store.loadMeta().petChosen, false);
  assert.equal(store.loadDaily(), null);
  assert.equal(store.loadHistory().length, 0);

  store.setActive(ann.id);
  assert.equal(store.loadRewards().xp, 15);
  assert.equal(store.loadRewards().basket.pineapple, 2);
  assert.equal(store.loadMeta().petId, "leopard");
  assert.equal(store.loadHistory().length, 1);
  assert.equal(store.loadDaily().tasks[0].done, true);
});

test("a phone holds at most four profiles and delete removes only that child", () => {
  const store = createStore(memoryBox());
  store.ensureProfiles();
  const ids = ["安安", "貝貝", "辰辰", "多多"].map((name) => store.addProfile(name).id);
  assert.equal(store.addProfile("第五個"), null);
  store.setActive(ids[1]);
  store.saveRewards(Object.assign(store.defaultRewards(), { xp: 9 }));
  store.deleteProfile(ids[1]);
  assert.equal(store.listProfiles().length, 3);
  assert.equal(store.listProfiles().some((item) => item.id === ids[1]), false);
  store.setActive(ids[0]);
  assert.equal(store.loadRewards().xp, 0);
});
