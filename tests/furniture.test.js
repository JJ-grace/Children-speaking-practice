const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const cap = require("../js/capsule.js");
const storeApi = require("../js/store.js");
const art = require("../js/furniture-art.js");

function freshStore() {
  const memory = {};
  const box = storeApi.createStore({
    getItem(key) { return memory[key] || null; },
    setItem(key, value) { memory[key] = String(value); },
    removeItem(key) { delete memory[key]; },
  });
  box.ensureProfiles();
  box.setActive(box.addProfile("安安").id);
  return box;
}
const loadAs = (saved) => { const box = freshStore(); box.saveRewards(saved); return box.loadRewards(); };
const rich = () => loadAs({ coins: 100 });

test("there are 24 pieces across 8 spots, each spot with at least two", () => {
  assert.equal(cap.furniture.length, 24);
  const spots = cap.SPOTS.map((spot) => spot.id);
  assert.equal(spots.length, 8);
  for (const spot of spots) {
    assert.ok(cap.furniture.filter((f) => f.spot === spot).length >= 2, spot);
  }
  const ids = new Set(cap.furniture.map((f) => f.id));
  assert.equal(ids.size, 24);
  for (const f of cap.furniture) {
    assert.ok(f.price > 0 && f.name, f.id);
    if (f.spot === "wall") continue;
    assert.match(art.svg(f.art), /<svg[^>]*viewBox/, `${f.art} has a drawing`);
  }
});

test("wallpapers have a pattern in the stylesheet", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "css", "app.css"), "utf8");
  for (const f of cap.furniture.filter((row) => row.spot === "wall")) {
    assert.match(css, new RegExp(`\\.room-stage\\.${f.art}`), f.art);
  }
});

test("buying spends coins once and puts the piece in its spot", () => {
  const sofa = cap.furniture.find((f) => f.id === "f-sofa");
  const first = cap.tapFurniture(rich(), "f-sofa");
  assert.equal(first.did, "bought");
  assert.equal(first.rewards.coins, 100 - sofa.price);
  assert.deepEqual(first.rewards.furniture, ["f-sofa"]);
  assert.equal(first.rewards.placed[sofa.spot], "f-sofa");
  assert.equal(cap.roomSetup(first.rewards)[sofa.spot].id, "f-sofa");

  const off = cap.tapFurniture(first.rewards, "f-sofa");
  assert.equal(off.did, "removed");
  assert.equal(off.rewards.coins, first.rewards.coins);
  assert.equal(cap.roomSetup(off.rewards)[sofa.spot], undefined);

  const back = cap.tapFurniture(off.rewards, "f-sofa");
  assert.equal(back.did, "placed");
  assert.equal(back.rewards.coins, first.rewards.coins);
});

test("a second piece for the same spot swaps the first one out", () => {
  const a = cap.tapFurniture(rich(), "f-sofa").rewards;
  const b = cap.tapFurniture(a, "f-piano");
  assert.equal(b.did, "bought");
  assert.equal(cap.roomSetup(b.rewards).right.id, "f-piano");
  assert.deepEqual(b.rewards.furniture.sort(), ["f-piano", "f-sofa"]);
});

test("too few coins buys nothing; unknown ids are ignored", () => {
  const poor = loadAs({ coins: 1 });
  const short = cap.tapFurniture(poor, "f-bed");
  assert.equal(short.did, "short");
  assert.equal(short.rewards.coins, 1);
  assert.deepEqual(short.rewards.furniture, []);
  assert.equal(cap.tapFurniture(rich(), "f-nope").did, "unknown");
});

test("the room ignores pieces that were placed but never bought or are in the wrong spot", () => {
  const r = Object.assign(rich(), { furniture: ["f-sofa"], placed: { right: "f-piano", left: "f-sofa" } });
  assert.deepEqual(cap.roomSetup(r), {});
});

test("old saves without furniture still load", () => {
  const r = loadAs({ coins: 5 });
  assert.deepEqual(r.furniture, []);
  assert.deepEqual(r.placed, {});
  const bad = loadAs({ furniture: "x", placed: [1] });
  assert.deepEqual(bad.furniture, []);
  assert.deepEqual(bad.placed, {});
});
