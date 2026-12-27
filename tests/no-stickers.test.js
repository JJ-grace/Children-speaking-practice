// The sticker book is gone (TY, 2026-12-28: 「貼紙拿掉」): nothing gives or names a sticker any more, and
// what a phone has saved stays, so a phone of the family with an older version loses nothing.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const cap = require("../js/capsule.js");
const { createStore } = require("../js/store.js");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("no screen and no spoken line of the app gives a sticker", () => {
  const code = read("js/app.js").replace(/^\s*\/\/.*$/gm, "");
  assert.ok(!/貼紙|sticker/i.test(code));
  // 貼紙 is still a word to learn, and an answer in 小小探險家.
  const said = require("../scripts/inventory.js").list.map((line) => line.text).filter((text) => /貼紙/.test(text));
  said.forEach((text) => assert.ok(!/拿到|新貼紙|貼上去|貼紙本/.test(text), text));
  assert.ok(!/sticker/.test(read("index.html")));
});

test("扭蛋 holds clothes and toys, no stickers, and a phone that has old stickers can still open one", () => {
  assert.ok(cap.items.every((item) => ["wear", "toy"].includes(item.kind)));
  const got = cap.turn({ coins: 20, capsules: ["st-bao", "st-tiger"] }, () => 0);
  assert.equal(got.did, "got");
  assert.deepEqual(got.rewards.capsules, ["st-bao", "st-tiger", got.item.id]);
});

test("saved stickers are kept as they were", () => {
  const bag = {};
  const store = createStore({ getItem: (k) => (k in bag ? bag[k] : null), setItem: (k, v) => { bag[k] = String(v); }, removeItem: (k) => { delete bag[k]; } });
  store.ensureProfiles();
  store.setActive(store.addProfile("小明").id);
  const old = { stickers: ["apple", "cat"], stuck: ["apple"], shiny: ["apple"], shinyStuck: [], stickerPages: ["fruit"], capsules: ["st-bao", "cap-beret"] };
  store.saveRewards(old);
  const loaded = store.loadRewards();
  store.saveRewards(loaded);
  Object.keys(old).forEach((key) => assert.deepEqual(store.loadRewards()[key], old[key], key));
});
