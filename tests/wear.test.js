const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const wear = require("../js/wear.js");
const art = require("../js/wear-art.js");
const mascot = require("../js/mascot.js");
const capsule = require("../js/capsule.js");
const syncApi = require("../js/sync.js");
const storeApi = require("../js/store.js");
const { BABIES } = require("../js/eggs.js");

// 打扮 (TY, 2026-12-28: 「這區我覺得很弱 穿戴效果也不好」, then 「照這樣做」).
test("26 things, six or seven for each place, each with a drawing of its own and a recording of its name", () => {
  assert.equal(wear.items.length, 26);
  // More than eight would not fit on the tray of 打扮, which has two rows of four.
  assert.deepEqual(wear.SLOTS.map((slot) => wear.items.filter((item) => item.slot === slot).length), [7, 6, 6, 7]);
  assert.equal(new Set(wear.items.map((item) => art.thumb(item))).size, 26);
  const clips = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8")).byText;
  wear.items.forEach((item) => {
    assert.ok(clips[item.name], item.name);
    assert.ok(clips[`你拿到${item.name}了！`], item.name);
  });
});

test("twenty come out of the 扭蛋機 and six out of the gift for three stamps, at the same prices as before", () => {
  const inside = capsule.items.filter((item) => item.kind === "wear");
  assert.equal(inside.length, 20);
  assert.ok(inside.every((item) => [1, 2, 3].includes(item.stars)));
  assert.ok(!capsule.items.some((item) => item.kind === "hat" || item.kind === "decor"));
  assert.equal(capsule.SPIN_COST, 20);
  assert.equal(wear.gifts({}).length, 6);
  assert.equal(wear.gifts({ ownedOutfits: wear.items.map((item) => item.id) }).length, 0);
});

test("every pet has its own measures, in all four pictures", () => {
  BABIES.concat([{ id: "bobo" }]).forEach(({ id }) => {
    assert.ok(art.FIT[id] && art.FOOD[id], id);
    mascot.MOODS.forEach((mood) => {
      assert.ok(mood === "happy" || art.MOOD[id][mood], `${id} ${mood}`);
      wear.items.forEach((item) => {
        const { behind, front } = art.layers(id, mood, { [item.slot]: item.id });
        assert.ok(behind || front, `${id} ${mood} ${item.name}`);
        assert.doesNotMatch(behind + front, /NaN|undefined|Infinity/);
      });
    });
  });
  assert.deepEqual(art.layers("nobody", "happy", { head: "w-crown" }), { behind: "", front: "" });
});

// The round buttons of 打扮 (TY, 2026-12-29: 「Tab和下面有點分不清楚」): each pet's own face with the thing on.
test("the close-ups on the round buttons show the pet's face and the place, for every pet", () => {
  BABIES.concat([{ id: "bobo" }]).forEach(({ id }) => {
    const { head: [hx, hy, hw], eyes: [x1, y1, x2, y2], neck: [nx, ny] } = art.FIT[id];
    const place = { head: [hx, hy - hw * 0.3], face: [(x1 + x2) / 2, (y1 + y2) / 2], neck: [nx, ny + 8], back: [nx, ny] };
    wear.SLOTS.forEach((slot) => {
      const [x, y, side] = art.closeUp(id, slot);
      const inside = ([px, py]) => Math.hypot(px - x, py - y) < side / 2;
      assert.equal(wear.byId(art.shown(id, slot)).slot, slot, `${id} ${slot}`);
      assert.ok(side >= 60 && side <= 330, `${id} ${slot} ${side}`);
      assert.ok(inside(place[slot]), `${id} ${slot}: the thing`);
      if (slot !== "back") assert.ok(inside([x1, y1]) && inside([x2, y2]), `${id} ${slot}: both eyes`);
    });
  });
  assert.deepEqual(art.closeUp("nobody", "head"), [128, 128, 256]);
});

test("one thing in a place, different places together, a second tap takes it off, each pet its own", () => {
  let r = { capsules: ["w-fire", "w-knit"], ownedOutfits: ["w-scarf"] };
  const tap = (who, id) => { const got = wear.tap(r, who, id); r = got.rewards; return got.did; };
  assert.equal(tap("", "w-fire"), "on");
  assert.equal(tap("", "w-scarf"), "on");
  assert.deepEqual(wear.on(r, ""), { head: "w-fire", neck: "w-scarf" });
  assert.equal(tap("", "w-knit"), "on");
  assert.deepEqual(wear.on(r, ""), { head: "w-knit", neck: "w-scarf" });
  assert.equal(tap("egg-1", "w-knit"), "on");
  assert.equal(tap("", "w-knit"), "off");
  assert.deepEqual([wear.on(r, ""), wear.on(r, "egg-1")], [{ neck: "w-scarf" }, { head: "w-knit" }]);
  assert.equal(tap("", "w-crown"), "none", "not owned");
  assert.equal(tap("", "constructor"), "none");
});

test("each old thing gives one new thing, all different, and the first friend keeps something on", () => {
  assert.equal(Object.keys(wear.OLD).length, 14);
  assert.equal(new Set(Object.values(wear.OLD)).size, 14);
  const r = { ownedOutfits: ["scarf", "hat", "bow", "cape"], capsules: ["cap-beret", "cap-cloud", "st-bao"], outfit: "cap-cloud" };
  assert.equal(wear.owned(r).size, 6);
  assert.deepEqual(wear.on(r, ""), { head: "w-knit" });
  assert.deepEqual(wear.on(r, "egg-1"), {});
  assert.deepEqual(wear.on(wear.tap(r, "", "w-knit").rewards, ""), {}, "taken off stays off");
});

test("family sync: two phones that dress different places both count; an older version changes nothing of it", () => {
  const T = 1798400000000;
  const base = storeApi.normalizeRewards ? storeApi.normalizeRewards({}) : {};
  const mk = (over) => Object.assign({}, base, { capsules: ["w-fire"], ownedOutfits: ["w-scarf"] }, over);
  const a = syncApi.absorb("rewards", null, mk({ wear: { "me.head": "w-fire" } }), "A", T);
  const b = syncApi.absorb("rewards", syncApi.merge("rewards", a, null, T), mk({ wear: { "me.head": "w-fire", "me.neck": "w-scarf" } }), "B", T + 10);
  const a2 = syncApi.absorb("rewards", a, mk({ wear: { "me.head": "" } }), "A", T + 20);
  const both = syncApi.value("rewards", syncApi.merge("rewards", a2, b, T + 30));
  assert.deepEqual(both.wear, { "me.head": "", "me.neck": "w-scarf" });
  // An older version knows no wear, and still gives old things and sets outfit and decor.
  const old = mk({ outfit: "cap-star", decor: "room-sunny", capsules: ["w-fire", "cap-star", "room-sunny"] });
  delete old.wear;
  const after = syncApi.value("rewards", syncApi.merge("rewards", syncApi.absorb("rewards", b, old, "C", T + 40), a2, T + 50));
  assert.deepEqual(after.wear, { "me.head": "", "me.neck": "w-scarf" });
  assert.deepEqual([...wear.owned(after)].sort(), ["w-fire", "w-round", "w-scarf", "w-star"]);
});
