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
  assert.match(tap, /S\.route = "nest"/);
  // TY, 2026-12-24: 「拍拍我」 made children pat the phone, so the pet asks them in instead.
  assert.match(tap, /speech\.speak\("來我家玩！"\)/);
  assert.doesNotMatch(src, /拍拍我/);
  assert.equal(barFor("nest").left, "home");
  assert.equal(barFor("nest").label, "回家");
});
