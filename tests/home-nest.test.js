const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { barFor } = require("../js/flow.js");

test("the home screen can open the pet's home for feeding", () => {
  const src = fs.readFileSync(require("node:path").join(__dirname, "../js/app.js"), "utf8");
  const home = src.slice(src.indexOf("function renderHome"), src.indexOf("function renderSession"));
  assert.match(home, /data-act="nest"/);
  assert.match(home, /aria-label="餵\$\{esc\(pet\.name\)\}/);
  const shelf = src.slice(src.indexOf("function placeShelf("), src.indexOf("function renderPlace("));
  assert.match(shelf, /one\("go-feed", "nest"/, "and so can the place that fills the screen");
  const tap = src.slice(src.indexOf('act === "see-place"'), src.indexOf('act === "open-gift"'));
  // TY, 2026-12-24: 「拍拍我」 made children pat the phone, so the pet asks them in instead.
  assert.match(tap, /goPlace\(el\.dataset\.id, "來我家玩！"\)/);
  assert.doesNotMatch(src, /拍拍我/);
  assert.equal(barFor("nest").left, "home");
  assert.equal(barFor("nest").label, "回家");
});

// TY, 2026-12-24: 「餵食的地方操作有點卡卡 要往下拉 重新思考一下設計」, picked 做法 1 野餐墊.
test("the feeding page keeps every food in its place and has its picture", () => {
  const path = require("node:path");
  const pets = require("../js/pets.js");
  assert.equal(pets.foods.length, 8, "two rows of four");
  for (const food of pets.foods) {
    assert.ok(fs.existsSync(path.join(__dirname, "../img/zhuyin", `${food.pic}.webp`)), food.text);
  }
  const src = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");
  const mouths = src.slice(src.indexOf("const MOUTHS"), src.indexOf("const HEART"));
  for (const pet of [...pets.pets, ...require("../js/eggs.js").BABIES]) assert.match(mouths, new RegExp(`${pet.id}: \\[`), `${pet.name} has a mouth`);
  const feed = src.slice(src.indexOf("function feedFriend("), src.indexOf("function floatHeart("));
  assert.doesNotMatch(feed, /\brender\(\)/, "a tap never draws the page again");
});

test("the first friend keeps the old hearts and each baby has its own", () => {
  const pets = require("../js/pets.js");
  const old = { fullness: 2 };
  assert.equal(pets.fullOf(old, ""), 2);
  assert.equal(pets.fullOf(old, "egg-1"), 0, "a baby starts with none");
  const next = pets.setFull(pets.setFull(old, "egg-1", 1), "egg-2", 9);
  assert.deepEqual([next.fullness, next.babyFull], [2, { "egg-1": 1, "egg-2": 3 }]);
  assert.equal(old.babyFull, undefined, "the old data is not changed in place");
  assert.equal(pets.setFull(next, "", 3).fullness, 3);
});
