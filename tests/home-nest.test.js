const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { barFor } = require("../js/flow.js");

test("the home screen can open the pet's home for feeding", () => {
  const src = fs.readFileSync(require("node:path").join(__dirname, "../js/app.js"), "utf8");
  const home = src.slice(src.indexOf("function renderHome"), src.indexOf("function renderSession"));
  assert.match(home, /data-act="nest"/);
  assert.match(home, /aria-label="餵\$\{esc\(pet\.name\)\}/);
  assert.match(home, /data-act="pet-tap"/);
  const tap = src.slice(src.indexOf('act === "pet-tap"'), src.indexOf('act === "parent-hold"'));
  assert.match(tap, /openNest\(\)/);
  // TY, 2026-12-24: 「拍拍我」 made children pat the phone, so the pet asks them in instead.
  assert.match(tap, /speech\.speak\("來我家玩！"\)/);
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
  for (const pet of pets.pets) assert.match(mouths, new RegExp(`${pet.id}: \\[`), `${pet.name} has a mouth`);
  const feed = src.slice(src.indexOf("function feedFriend("), src.indexOf("function floatHeart("));
  assert.doesNotMatch(feed, /\brender\(\)/, "a tap never draws the page again");
});
